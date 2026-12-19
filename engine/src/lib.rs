//! Blue Hour – natywny silnik audio i MIDI.
//!
//! Ścieżka nuty: callback MIDI → pierścień (bez blokad) → callback audio → dźwięk.
//! Równolegle (i dopiero po włożeniu do pierścienia) zdarzenie trafia do wątku
//! przekazującego, który oznacza je pozycją w pulsie i wysyła do interfejsu.
pub mod audio;
pub mod bank;
pub mod core;
pub mod midi;
pub mod selftest;
pub mod stats;
pub mod types;
#[cfg(windows)]
pub mod wasapi_excl;

use audio::{AudioConfig, AudioOwner, AudioShared, AudioStatus};
use crossbeam_channel::{bounded, Receiver, Sender};
use midi::{MidiCtx, MidiManager};
use parking_lot::Mutex;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicU8, AtomicUsize, Ordering::Relaxed};
use std::sync::Arc;
use std::time::{Duration, Instant};
use types::*;

pub type EventSink = Arc<dyn Fn(OutEvent) + Send + Sync>;

pub struct Engine {
    pub shared: Arc<AudioShared>,
    owner: AudioOwner,
    pub midi: Arc<MidiManager>,
    fwd_tx: Sender<InEvent>,
    sink: EventSink,
    current: Mutex<Option<AudioConfig>>,
    last_good: Mutex<Option<AudioConfig>>,
    bank_progress: Arc<AtomicUsize>,
    bank_total: AtomicUsize,
    bank_ready: AtomicBool,
    instrument: AtomicU8,
    stop: Arc<AtomicBool>,
}

impl Engine {
    pub fn new(sink: EventSink) -> Arc<Engine> {
        stats::epoch();
        let shared = AudioShared::new();
        let (fwd_tx, fwd_rx) = bounded::<InEvent>(4096);
        let (err_tx, err_rx) = bounded::<String>(16);
        let ctx = Arc::new(MidiCtx { audio_tx: shared.midi_tx.clone(), fwd: fwd_tx.clone(), channel: AtomicU8::new(0) });
        let s2 = sink.clone();
        let midi = MidiManager::new(ctx, Arc::new(move |st| s2(OutEvent::Midi(st))));
        let owner = AudioOwner::new(shared.clone(), err_tx);
        let e = Arc::new(Engine {
            shared,
            owner,
            midi,
            fwd_tx,
            sink,
            current: Mutex::new(None),
            last_good: Mutex::new(None),
            bank_progress: Arc::new(AtomicUsize::new(0)),
            bank_total: AtomicUsize::new(0),
            bank_ready: AtomicBool::new(false),
            instrument: AtomicU8::new(0),
            stop: Arc::new(AtomicBool::new(false)),
        });
        Self::spawn_forwarder(&e, fwd_rx);
        Self::spawn_housekeeping(&e, err_rx);
        e
    }

    fn spawn_forwarder(e: &Arc<Engine>, rx: Receiver<InEvent>) {
        let w = Arc::downgrade(e);
        std::thread::Builder::new()
            .name("bluehour-forward".into())
            .spawn(move || {
                while let Ok(ev) = rx.recv() {
                    let Some(e) = w.upgrade() else { break };
                    let lat = e.shared.output_latency_ns.load(Relaxed);
                    let tr = &e.shared.transport;
                    let ms = |t: Instant| stats::ns_since_epoch(t) as f64 / 1e6;
                    let out = match ev {
                        InEvent::Note { on, note, vel, src, t } => OutEvent::Note(NoteEvent { on, note, vel, src, beat: tr.heard_beat_at(t, lat), t: ms(t) }),
                        InEvent::Sustain { on, t } => OutEvent::Sustain { on, beat: tr.heard_beat_at(t, lat), t: ms(t) },
                        InEvent::AllOff => OutEvent::AllNotesOff { reason: "MIDI".into() },
                    };
                    (e.sink)(out);
                }
            })
            .expect("forward thread");
    }

    fn spawn_housekeeping(e: &Arc<Engine>, err_rx: Receiver<String>) {
        let w = Arc::downgrade(e);
        let stop = e.stop.clone();
        std::thread::Builder::new()
            .name("bluehour-house".into())
            .spawn(move || {
                let mut last_tr = stats::Transport::default();
                let mut tick = 0u64;
                while !stop.load(Relaxed) {
                    std::thread::sleep(Duration::from_millis(33));
                    let Some(e) = w.upgrade() else { break };
                    e.shared.collect_garbage();
                    // opóźnienie wyjścia do znakowania pulsu
                    let snap = e.shared.stats.snapshot();
                    let lat_ms = if snap.driver_latency_ms > 0.0 { snap.driver_latency_ms } else { snap.buffer_ms * 2.0 };
                    e.shared.output_latency_ns.store((lat_ms * 1e6) as u64, Relaxed);
                    let tr = e.shared.transport.read();
                    if tr.playing || tr.playing != last_tr.playing {
                        (e.sink)(OutEvent::Transport(tr));
                    }
                    last_tr = tr;
                    if let Ok(msg) = err_rx.try_recv() {
                        e.recover(msg);
                    }
                    tick += 1;
                    if tick % 15 == 0 {
                        (e.sink)(OutEvent::Audio(e.audio_status()));
                    }
                }
            })
            .expect("house thread");
    }

    /// Po błędzie urządzenia: ta sama konfiguracja → ostatnia działająca → domyślna.
    fn recover(&self, msg: String) {
        let cur = self.current.lock().clone();
        let good = self.last_good.lock().clone();
        let mut tried = vec![];
        for c in [cur, good, Some(audio::default_config()), Some(AudioConfig { buffer: None, ..audio::default_config() })].into_iter().flatten() {
            if tried.contains(&c) {
                continue;
            }
            tried.push(c.clone());
            std::thread::sleep(Duration::from_millis(400));
            if let Ok(m) = self.owner.start(c.clone()) {
                *self.current.lock() = Some(c.clone());
                self.set_status(true, format!("Przywrócono dźwięk po błędzie ({msg}). {m}"));
                (self.sink)(OutEvent::AllNotesOff { reason: "audio".into() });
                return;
            }
        }
        self.set_status(false, format!("Urządzenie audio niedostępne: {msg}"));
    }

    fn set_status(&self, running: bool, message: String) {
        let mut s = self.shared.status.lock();
        s.running = running;
        s.message = message;
        drop(s);
        (self.sink)(OutEvent::Audio(self.audio_status()));
    }

    /// Start (lub zmiana) urządzenia. Przy błędzie wraca do ostatniej działającej konfiguracji.
    pub fn start_audio(&self, cfg: AudioConfig) -> Result<AudioStatus, String> {
        match self.owner.start(cfg.clone()) {
            Ok(m) => {
                *self.current.lock() = Some(cfg.clone());
                *self.last_good.lock() = Some(cfg);
                self.set_status(true, m);
                Ok(self.audio_status())
            }
            Err(e) => {
                let fallback = self.last_good.lock().clone();
                let mut note = String::new();
                if let Some(f) = fallback.filter(|f| f != &cfg) {
                    if self.owner.start(f.clone()).is_ok() {
                        *self.current.lock() = Some(f);
                        note = " Przywrócono poprzednie ustawienia.".into();
                    }
                }
                self.set_status(!note.is_empty(), format!("Nie udało się uruchomić: {e}.{note}"));
                Err(format!("{e}.{note}"))
            }
        }
    }

    pub fn stop_audio(&self) {
        self.owner.stop();
    }

    pub fn audio_status(&self) -> AudioStatus {
        let mut s = self.shared.status.lock().clone();
        s.config = self.current.lock().clone();
        s.last_good = self.last_good.lock().clone();
        s.stats = self.shared.stats.snapshot();
        s.running = self.shared.stats.running.load(Relaxed) && !self.shared.stats.error.load(Relaxed);
        s
    }

    // ---------- bank ----------

    pub fn load_bank_async(self: &Arc<Self>, dir: PathBuf) {
        let w = Arc::downgrade(self);
        let total = std::fs::read_to_string(dir.join("manifest.json"))
            .ok()
            .and_then(|s| serde_json::from_str::<serde_json::Value>(&s).ok())
            .and_then(|v| v["samples"].as_array().map(|a| a.len()))
            .unwrap_or(0);
        self.bank_total.store(total, Relaxed);
        let progress = self.bank_progress.clone();
        std::thread::Builder::new()
            .name("bluehour-bank".into())
            .spawn(move || {
                let threads = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(2).clamp(1, 4);
                let r = bank::load_bank(&dir, &progress, threads);
                let Some(e) = w.upgrade() else { return };
                match r {
                    Ok(b) => {
                        *e.shared.bank.lock() = Some(b.clone());
                        e.shared.send(Cmd::SetBank(b));
                        e.bank_ready.store(true, Relaxed);
                        (e.sink)(OutEvent::Bank { loaded: total, total, ready: true, error: None });
                    }
                    Err(m) => (e.sink)(OutEvent::Bank { loaded: 0, total, ready: false, error: Some(m) }),
                }
            })
            .ok();
    }

    pub fn bank_state(&self) -> (usize, usize, bool) {
        (self.bank_progress.load(Relaxed), self.bank_total.load(Relaxed), self.bank_ready.load(Relaxed))
    }

    // ---------- gra z interfejsu (mysz / klawiatura komputera) ----------

    pub fn note_on(&self, note: u8, vel: u8) {
        let t = Instant::now();
        self.shared.send(Cmd::NoteOn { note: note & 127, vel: vel.clamp(1, 127), t });
        let _ = self.fwd_tx.try_send(InEvent::Note { on: true, note: note & 127, vel, src: Source::Ui, t });
    }

    pub fn note_off(&self, note: u8) {
        let t = Instant::now();
        self.shared.send(Cmd::NoteOff { note: note & 127 });
        let _ = self.fwd_tx.try_send(InEvent::Note { on: false, note: note & 127, vel: 0, src: Source::Ui, t });
    }

    pub fn sustain(&self, on: bool) {
        let t = Instant::now();
        self.shared.send(Cmd::Sustain(on));
        let _ = self.fwd_tx.try_send(InEvent::Sustain { on, t });
    }

    pub fn panic(&self) {
        self.shared.send(Cmd::Panic);
        (self.sink)(OutEvent::AllNotesOff { reason: "panic".into() });
    }

    pub fn set_instrument(&self, i: u8) {
        self.instrument.store(i, Relaxed);
        self.shared.initial.lock().0 = i;
        self.shared.send(Cmd::SetInstrument(i));
    }

    pub fn set_gain(&self, bus: Bus, g: f32) {
        let idx = match bus {
            Bus::Instrument => 0,
            Bus::Metronome => 1,
            Bus::Band => 2,
            Bus::Master => 3,
        };
        self.shared.initial.lock().1[idx] = g;
        self.shared.send(Cmd::SetGain(bus, g));
    }

    pub fn set_monitor_external(&self, on: bool) {
        self.shared.initial.lock().2 = on;
        self.shared.send(Cmd::SetMonitorExternal(on));
    }

    // ---------- sekwencer ----------

    pub fn play(&self, mut p: Pattern) {
        p.sort();
        self.shared.send(Cmd::Play(Box::new(p)));
    }
    pub fn stop_seq(&self) {
        self.shared.send(Cmd::StopSeq);
    }
    pub fn set_tempo(&self, bpm: f64) {
        self.shared.send(Cmd::SetTempo(bpm));
    }
    pub fn set_swing(&self, s: f32) {
        self.shared.send(Cmd::SetSwing(s));
    }
    pub fn set_mute(&self, part: u8, m: bool) {
        self.shared.send(Cmd::SetMute(part, m));
    }
    pub fn set_looping(&self, l: bool) {
        self.shared.send(Cmd::SetLooping(l));
    }
    pub fn transport(&self) -> stats::Transport {
        self.shared.transport.read()
    }
    pub fn now_ms(&self) -> f64 {
        stats::ns_since_epoch(Instant::now()) as f64 / 1e6
    }
}

impl Drop for Engine {
    fn drop(&mut self) {
        self.stop.store(true, Relaxed);
    }
}
