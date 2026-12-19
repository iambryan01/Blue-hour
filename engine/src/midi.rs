//! Wejście MIDI (midir: CoreMIDI / WinMM / ALSA). Wybór portu, kanału, wykrywanie
//! podłączania i odłączania w trakcie pracy.
//!
//! Callback MIDI najpierw wkłada zdarzenie do pierścienia wątku audio (dźwięk),
//! dopiero potem przekazuje je dalej do analizy i interfejsu.
use crate::types::{Cmd, InEvent, Source};
use crossbeam_channel::Sender;
use midir::{Ignore, MidiInput, MidiInputConnection};
use parking_lot::Mutex;
use rtrb::Producer;
use serde::Serialize;
use std::sync::atomic::{AtomicBool, AtomicU8, Ordering::Relaxed};
use std::sync::Arc;
use std::time::{Duration, Instant};

#[derive(Clone, Debug, Serialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct MidiStatus {
    pub ports: Vec<String>,
    pub selected: Option<String>,
    pub connected: Option<String>,
    /// 0 = wszystkie kanały, 1..16 = wybrany kanał
    pub channel: u8,
    pub message: String,
}

pub struct MidiCtx {
    pub audio_tx: Arc<Mutex<Option<Producer<Cmd>>>>,
    pub fwd: Sender<InEvent>,
    pub channel: AtomicU8,
}

impl MidiCtx {
    /// Parsowanie jednej wiadomości. Publiczne – używane w testach symulacyjnych.
    pub fn handle(&self, msg: &[u8], t: Instant) {
        if msg.is_empty() || msg[0] < 0x80 || msg[0] >= 0xF0 {
            return;
        }
        let st = msg[0] & 0xF0;
        let ch = msg[0] & 0x0F;
        let want = self.channel.load(Relaxed);
        if want != 0 && ch + 1 != want {
            return;
        }
        let d1 = *msg.get(1).unwrap_or(&0) & 0x7F;
        let d2 = *msg.get(2).unwrap_or(&0) & 0x7F;
        let (cmd, ev) = match st {
            0x90 if d2 > 0 => (Cmd::NoteOn { note: d1, vel: d2, t }, InEvent::Note { on: true, note: d1, vel: d2, src: Source::Midi, t }),
            0x80 | 0x90 => (Cmd::NoteOff { note: d1 }, InEvent::Note { on: false, note: d1, vel: 0, src: Source::Midi, t }),
            0xB0 => match d1 {
                64 => (Cmd::Sustain(d2 >= 64), InEvent::Sustain { on: d2 >= 64, t }),
                120 | 123 => (Cmd::AllNotesOff, InEvent::AllOff),
                _ => return,
            },
            _ => return,
        };
        // 1) dźwięk
        if let Some(p) = self.audio_tx.lock().as_mut() {
            let _ = p.push(cmd);
        }
        // 2) analiza / UI (nieblokujące)
        let _ = self.fwd.try_send(ev);
    }

    fn all_off(&self) {
        if let Some(p) = self.audio_tx.lock().as_mut() {
            let _ = p.push(Cmd::AllNotesOff);
        }
        let _ = self.fwd.try_send(InEvent::AllOff);
    }
}

struct Inner {
    selected: Option<String>,
    conn: Option<(String, MidiInputConnection<()>)>,
    scanner: Option<MidiInput>,
    ports: Vec<String>,
    message: String,
}

pub struct MidiManager {
    inner: Arc<Mutex<Inner>>,
    pub ctx: Arc<MidiCtx>,
    on_status: Arc<dyn Fn(MidiStatus) + Send + Sync>,
    stop: Arc<AtomicBool>,
}

impl MidiManager {
    pub fn new(ctx: Arc<MidiCtx>, on_status: Arc<dyn Fn(MidiStatus) + Send + Sync>) -> Arc<MidiManager> {
        let scanner = MidiInput::new("Blue Hour scan").ok();
        let m = Arc::new(MidiManager {
            inner: Arc::new(Mutex::new(Inner { selected: None, conn: None, scanner, ports: vec![], message: String::new() })),
            ctx,
            on_status,
            stop: Arc::new(AtomicBool::new(false)),
        });
        let w = Arc::downgrade(&m);
        let stop = m.stop.clone();
        std::thread::Builder::new()
            .name("bluehour-midi-scan".into())
            .spawn(move || {
                while !stop.load(Relaxed) {
                    match w.upgrade() {
                        Some(m) => m.scan(),
                        None => break,
                    }
                    std::thread::sleep(Duration::from_millis(700));
                }
            })
            .ok();
        m
    }

    fn list(inner: &Inner) -> Vec<String> {
        let Some(s) = inner.scanner.as_ref() else { return vec![] };
        s.ports().iter().filter_map(|p| s.port_name(p).ok()).collect()
    }

    /// Okresowe skanowanie: odłączenie → wyciszenie; ponowne pojawienie → automatyczne połączenie.
    pub fn scan(&self) {
        let mut changed = false;
        {
            let mut g = self.inner.lock();
            let ports = Self::list(&g);
            if ports != g.ports {
                g.ports = ports.clone();
                changed = true;
            }
            if let Some((name, _)) = g.conn.as_ref() {
                if !ports.contains(name) {
                    let name = name.clone();
                    if let Some((_, c)) = g.conn.take() {
                        // close może blokować na niektórych sterownikach – poza wątkiem audio, OK
                        let _ = c.close();
                    }
                    self.ctx.all_off();
                    g.message = format!("Odłączono „{name}”. Nuty wyciszone. Podłącz ponownie – połączę automatycznie.");
                    changed = true;
                }
            }
            if g.conn.is_none() {
                let want = g.selected.clone().or_else(|| ports.first().cloned());
                if let Some(w) = want {
                    if ports.contains(&w) {
                        match Self::open(&w, self.ctx.clone()) {
                            Ok(c) => {
                                g.message = format!("Połączono: {w}");
                                g.conn = Some((w, c));
                            }
                            Err(e) => g.message = format!("Nie można otworzyć „{w}”: {e}. Zamknij inne programy, które mogą zajmować port (np. DAW na Windows)."),
                        }
                        changed = true;
                    }
                }
            }
        }
        if changed {
            (self.on_status)(self.status());
        }
    }

    fn open(name: &str, ctx: Arc<MidiCtx>) -> Result<MidiInputConnection<()>, String> {
        let mut input = MidiInput::new("Blue Hour").map_err(|e| e.to_string())?;
        input.ignore(Ignore::All);
        let ports = input.ports();
        let port = ports
            .iter()
            .find(|p| input.port_name(p).map(|n| n == name).unwrap_or(false))
            .ok_or_else(|| "port zniknął".to_string())?
            .clone();
        input
            .connect(
                &port,
                "blue-hour-in",
                move |_stamp, msg, _| {
                    let t = Instant::now();
                    ctx.handle(msg, t);
                },
                (),
            )
            .map_err(|e| e.to_string())
    }

    pub fn select(&self, name: Option<String>) {
        {
            let mut g = self.inner.lock();
            if let Some((_, c)) = g.conn.take() {
                let _ = c.close();
            }
            self.ctx.all_off();
            g.selected = name;
            g.message = "Łączenie…".into();
        }
        self.scan();
        (self.on_status)(self.status());
    }

    pub fn set_channel(&self, ch: u8) {
        self.ctx.channel.store(ch.min(16), Relaxed);
        self.ctx.all_off();
        (self.on_status)(self.status());
    }

    pub fn status(&self) -> MidiStatus {
        let g = self.inner.lock();
        MidiStatus {
            ports: g.ports.clone(),
            selected: g.selected.clone(),
            connected: g.conn.as_ref().map(|(n, _)| n.clone()),
            channel: self.ctx.channel.load(Relaxed),
            message: if g.scanner.is_none() { "System MIDI niedostępny".into() } else { g.message.clone() },
        }
    }
}

impl Drop for MidiManager {
    fn drop(&mut self) {
        self.stop.store(true, Relaxed);
    }
}
