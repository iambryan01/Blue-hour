//! Rdzeń DSP uruchamiany w callbacku audio.
//!
//! Zasady czasu rzeczywistego: brak alokacji, blokad, I/O i logowania w `process`.
//! Komendy przychodzą przez bufory pierścieniowe (rtrb). Zwalnianie pamięci odbywa się
//! poza wątkiem audio – obiekty wracają przez pierścień `garbage`.
//! Nuta jest renderowana od pierwszej próbki najbliższego bufora po jej odebraniu
//! (żadnego ukrytego look-ahead ani opóźniania dla wyrównania jittera).
use crate::bank::Bank;
use crate::stats::{ns_since_epoch, Stats, Transport, TransportCell};
use crate::types::{part, Bus, Cmd, Garbage, Owner, Pattern};
use rtrb::{Consumer, Producer};
use std::sync::atomic::Ordering::Relaxed;
use std::sync::{Arc, LazyLock};
use std::time::Instant;

pub const MAX_FRAMES: usize = 2048;
pub const USER_VOICES: usize = 96;
pub const SEQ_VOICES: usize = 64;
const SINE_N: usize = 4096;

static SINE: LazyLock<Box<[f32; SINE_N + 1]>> = LazyLock::new(|| {
    let mut t = Box::new([0f32; SINE_N + 1]);
    for (i, v) in t.iter_mut().enumerate() {
        *v = (i as f64 / SINE_N as f64 * std::f64::consts::TAU).sin() as f32;
    }
    t
});

/// sinus z tablicy; faza w cyklach [0,1)
#[inline(always)]
fn sin_c(phase: f32) -> f32 {
    let p = (phase - phase.floor()) * SINE_N as f32;
    let i = p as usize;
    let f = p - i as f32;
    let t = &**SINE;
    t[i] + (t[i + 1] - t[i]) * f
}

#[inline(always)]
fn soft_clip(x: f32) -> f32 {
    let x = x.clamp(-3.0, 3.0);
    x * (27.0 + x * x) / (27.0 + 9.0 * x * x)
}

#[inline(always)]
fn coef_for_tau(tau_s: f32, sr: f32) -> f32 {
    if tau_s <= 0.0 {
        0.0
    } else {
        (-1.0 / (tau_s * sr)).exp()
    }
}

#[inline(always)]
fn midi_hz(n: f32) -> f32 {
    440.0 * (2f32).powf((n - 69.0) / 12.0)
}

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum Kind {
    Off,
    Sample,
    PianoSynth,
    Fm,
    Comp,
    Bass,
    Ride,
    Hat,
    Kick,
    Click,
}

#[derive(Clone, Copy)]
struct Voice {
    kind: Kind,
    owner: Owner,
    note: u8,
    key_down: bool,
    sustained: bool,
    releasing: bool,
    age: u64,
    gain: f32,
    pan_l: f32,
    pan_r: f32,
    env: f32,
    decay: f32,
    rel: f32,
    attack: f32,
    atk_step: f32,
    // sampler
    sa: u16,
    sb: u16,
    wb: f32,
    pos: f64,
    step: f64,
    soft: bool,
    lp: [f32; 4],
    lpc: f32,
    // synteza
    freq: f32,
    ph: [f32; 4],
    idx1: f32,
    idx1c: f32,
    idx2: f32,
    idx2c: f32,
    t: u32,
    noise: u32,
    hp: [f32; 2],
    remaining: f64,
    part: u8,
}

impl Default for Voice {
    fn default() -> Self {
        Voice {
            kind: Kind::Off,
            owner: Owner::User,
            note: 0,
            key_down: false,
            sustained: false,
            releasing: false,
            age: 0,
            gain: 0.0,
            pan_l: 1.0,
            pan_r: 1.0,
            env: 0.0,
            decay: 1.0,
            rel: 1.0,
            attack: 1.0,
            atk_step: 1.0,
            sa: 0,
            sb: 0,
            wb: 0.0,
            pos: 0.0,
            step: 1.0,
            soft: false,
            lp: [0.0; 4],
            lpc: 0.0,
            freq: 0.0,
            ph: [0.0; 4],
            idx1: 0.0,
            idx1c: 1.0,
            idx2: 0.0,
            idx2c: 1.0,
            t: 0,
            noise: 0x1234_5678,
            hp: [0.0; 2],
            remaining: -1.0,
            part: 0,
        }
    }
}

#[inline(always)]
fn hermite(d: &[i16], frames: usize, idx: usize, ch: usize, f: f32) -> f32 {
    let g = |i: isize| -> f32 {
        if i < 0 || i as usize >= frames {
            0.0
        } else {
            d[i as usize * 2 + ch] as f32
        }
    };
    let i = idx as isize;
    let (xm1, x0, x1, x2) = (g(i - 1), g(i), g(i + 1), g(i + 2));
    let c1 = 0.5 * (x1 - xm1);
    let c2 = xm1 - 2.5 * x0 + 2.0 * x1 - 0.5 * x2;
    let c3 = 0.5 * (x2 - xm1) + 1.5 * (x0 - x1);
    ((c3 * f + c2) * f + c1) * f + x0
}

pub struct CoreConfig {
    pub sample_rate: f32,
}

/// Stan wątku audio. Tworzony poza wątkiem audio i przenoszony do callbacku.
pub struct Core {
    sr: f32,
    voices: Box<[Voice; USER_VOICES + SEQ_VOICES]>,
    age: u64,
    bank: Option<Arc<Bank>>,
    instrument: u8,
    monitor_external: bool,
    pedal: bool,
    replay_pedal: bool,
    down_count: [u8; 128],
    gains: [f32; 4],
    gains_smooth: [f32; 4],
    mutes: [bool; part::COUNT],
    // sekwencer
    pattern: Option<Box<Pattern>>,
    playing: bool,
    beat: f64,
    next_ev: usize,
    bpm: f64,
    swing: f32,
    loops: u32,
    // bufory robocze
    buf_l: Box<[f32; MAX_FRAMES]>,
    buf_r: Box<[f32; MAX_FRAMES]>,
    bus_l: Box<[[f32; MAX_FRAMES]; 3]>,
    bus_r: Box<[[f32; MAX_FRAMES]; 3]>,
    // komunikacja
    rx_midi: Consumer<Cmd>,
    rx_ctl: Consumer<Cmd>,
    garbage: Producer<Garbage>,
    stats: Arc<Stats>,
    transport: Arc<TransportCell>,
    last_cb: Option<Instant>,
    cb_count: u64,
    noise: u32,
}

impl Core {
    pub fn new(
        cfg: CoreConfig,
        rx_midi: Consumer<Cmd>,
        rx_ctl: Consumer<Cmd>,
        garbage: Producer<Garbage>,
        stats: Arc<Stats>,
        transport: Arc<TransportCell>,
        bank: Option<Arc<Bank>>,
    ) -> Core {
        LazyLock::force(&SINE);
        Core {
            sr: cfg.sample_rate,
            voices: Box::new([Voice::default(); USER_VOICES + SEQ_VOICES]),
            age: 0,
            bank,
            instrument: 0,
            monitor_external: false,
            pedal: false,
            replay_pedal: false,
            down_count: [0; 128],
            gains: [0.8, 0.5, 0.6, 0.9],
            gains_smooth: [0.8, 0.5, 0.6, 0.9],
            mutes: [false; part::COUNT],
            pattern: None,
            playing: false,
            beat: 0.0,
            next_ev: 0,
            bpm: 120.0,
            swing: 0.5,
            loops: 0,
            buf_l: Box::new([0.0; MAX_FRAMES]),
            buf_r: Box::new([0.0; MAX_FRAMES]),
            bus_l: Box::new([[0.0; MAX_FRAMES]; 3]),
            bus_r: Box::new([[0.0; MAX_FRAMES]; 3]),
            rx_midi,
            rx_ctl,
            garbage,
            stats,
            transport,
            last_cb: None,
            cb_count: 0,
            noise: 0x9E37_79B9,
        }
    }

    pub fn set_initial(&mut self, instrument: u8, gains: [f32; 4], monitor_external: bool) {
        self.instrument = instrument;
        self.gains = gains;
        self.gains_smooth = gains;
        self.monitor_external = monitor_external;
    }

    fn dispose(&mut self, g: Garbage) {
        if let Err(rtrb::PushError::Full(g)) = self.garbage.push(g) {
            // pierścień pełny: lepiej wyciek niż zwalnianie w wątku audio
            std::mem::forget(g);
        }
    }

    // ---------- głosy ----------

    fn alloc(&mut self, range: std::ops::Range<usize>) -> usize {
        let mut best = range.start;
        let mut best_score = f32::MAX;
        for i in range {
            let v = &self.voices[i];
            if v.kind == Kind::Off {
                return i;
            }
            // kradnij najcichszy wybrzmiewający, potem najstarszy
            let score = v.env * v.gain * if v.releasing || v.sustained { 0.25 } else { 1.0 } + (v.age as f32) * 1e-9;
            if score < best_score {
                best_score = score;
                best = i;
            }
        }
        best
    }

    fn start_piano(&mut self, owner: Owner, note: u8, vel: u8, instrument: u8, part_: u8) {
        let range = if owner == Owner::User { 0..USER_VOICES } else { USER_VOICES..USER_VOICES + SEQ_VOICES };
        // ponowne uderzenie tego samego klawisza: poprzedni głos szybko wygasa (bez twardego cięcia)
        for v in self.voices[range.clone()].iter_mut() {
            if v.kind != Kind::Off && v.owner == owner && v.note == note && !v.releasing {
                v.releasing = true;
                v.rel = coef_for_tau(0.045, self.sr);
            }
        }
        let i = self.alloc(range);
        self.age += 1;
        let sr = self.sr;
        let mut v = Voice { owner, note, key_down: true, age: self.age, part: part_, ..Voice::default() };
        let vf = vel.max(1) as f32 / 127.0;
        let pan = ((note as f32 - 64.0) / 64.0).clamp(-1.0, 1.0) * 0.35;
        v.pan_l = (1.0 - pan).min(1.0);
        v.pan_r = (1.0 + pan).min(1.0);
        let damperless = note >= 89;
        match instrument {
            0 | 1 if self.bank.is_some() => {
                let bank = self.bank.as_ref().unwrap();
                let layers = &bank.map[note as usize];
                if layers.is_empty() {
                    return;
                }
                let soft = instrument == 1;
                let lv = if soft { vf * 0.78 } else { vf };
                let x = (lv * layers.len() as f32 - 0.5).clamp(0.0, (layers.len() - 1) as f32);
                let a = x.floor() as usize;
                let b = (a + 1).min(layers.len() - 1);
                v.sa = layers[a];
                v.sb = layers[b];
                v.wb = x - a as f32;
                let s = &bank.samples[v.sa as usize];
                v.step = 2f64.powf((note as f64 - s.note as f64) / 12.0) * bank.rate as f64 / sr as f64;
                v.pos = s.start as f64;
                v.kind = Kind::Sample;
                v.soft = soft;
                v.gain = (0.28 + 0.72 * vf) * if soft { 0.95 } else { 0.85 } / 32768.0;
                if soft {
                    let fc = 500.0 + 2800.0 * vf * vf + (note as f32 - 60.0).max(0.0) * 25.0;
                    v.lpc = 1.0 - (-std::f32::consts::TAU * fc / sr).exp();
                }
                v.env = 1.0;
                v.decay = 1.0;
                v.rel = coef_for_tau(if damperless { 1.2 } else if soft { 0.16 } else { 0.11 }, sr);
            }
            2 => {
                v.kind = Kind::Fm;
                v.freq = midi_hz(note as f32);
                v.gain = 0.16 * (0.25 + 0.75 * vf);
                v.idx1 = 0.4 + 2.4 * vf;
                v.idx1c = coef_for_tau(0.9, sr);
                v.idx2 = 1.2 + 4.0 * vf * vf;
                v.idx2c = coef_for_tau(0.018, sr);
                let tau = (2.8 - (note as f32 - 36.0) * 0.03).clamp(0.6, 3.2);
                v.decay = coef_for_tau(tau, sr);
                v.rel = coef_for_tau(0.07, sr);
                v.attack = 0.0;
                v.atk_step = 1.0 / (0.0015 * sr);
                v.env = 1.0;
            }
            _ => {
                // fortepian syntetyczny (gdy sample jeszcze się wczytują)
                v.kind = Kind::PianoSynth;
                v.freq = midi_hz(note as f32);
                v.gain = 0.13 * (0.25 + 0.75 * vf);
                let tau = (3.0 - (note as f32 - 40.0) * 0.035).clamp(0.5, 3.5);
                v.decay = coef_for_tau(tau, sr);
                v.rel = coef_for_tau(if damperless { 1.0 } else { 0.1 }, sr);
                v.attack = 0.0;
                v.atk_step = 1.0 / (0.0008 * sr);
                v.env = 1.0;
                v.idx1 = vf;
            }
        }
        self.voices[i] = v;
    }

    fn release_user(&mut self, note: u8) {
        let c = &mut self.down_count[note as usize];
        if *c > 1 {
            *c -= 1;
            return;
        }
        *c = 0;
        let pedal = self.pedal;
        let sr = self.sr;
        for v in self.voices[..USER_VOICES].iter_mut() {
            if v.kind != Kind::Off && v.note == note && v.key_down {
                v.key_down = false;
                if pedal {
                    v.sustained = true;
                } else if !v.releasing {
                    v.releasing = true;
                    let _ = sr;
                }
            }
        }
    }

    fn set_pedal(&mut self, on: bool) {
        self.pedal = on;
        if !on {
            for v in self.voices[..USER_VOICES].iter_mut() {
                if v.kind != Kind::Off && v.sustained && !v.key_down {
                    v.sustained = false;
                    v.releasing = true;
                }
            }
        }
    }

    fn user_all_off(&mut self, hard: bool) {
        self.down_count = [0; 128];
        self.pedal = false;
        let fast = coef_for_tau(0.02, self.sr);
        for v in self.voices[..USER_VOICES].iter_mut() {
            if v.kind != Kind::Off {
                v.key_down = false;
                v.sustained = false;
                v.releasing = true;
                if hard {
                    v.rel = fast;
                }
            }
        }
    }

    fn seq_all_off(&mut self) {
        let fast = coef_for_tau(0.03, self.sr);
        self.replay_pedal = false;
        for v in self.voices[USER_VOICES..].iter_mut() {
            if v.kind != Kind::Off {
                v.releasing = true;
                v.rel = v.rel.min(fast);
                v.remaining = -1.0;
            }
        }
    }

    fn start_seq_voice(&mut self, p: u8, note: u8, vel: u8, dur: f64) {
        if self.mutes[p as usize] {
            return;
        }
        let sr = self.sr;
        let vf = vel.max(1) as f32 / 127.0;
        match p {
            part::DEMO | part::REPLAY => {
                let owner = if p == part::DEMO { Owner::Demo } else { Owner::Replay };
                let inst = self.instrument;
                self.start_piano(owner, note, vel, inst, p);
                // ostatnio przydzielony głos ma najwyższy wiek
                let age = self.age;
                if let Some(v) = self.voices[USER_VOICES..].iter_mut().find(|v| v.age == age) {
                    v.remaining = dur;
                }
                return;
            }
            _ => {}
        }
        let i = self.alloc(USER_VOICES..USER_VOICES + SEQ_VOICES);
        self.age += 1;
        self.noise = self.noise.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        let mut v = Voice { owner: Owner::Band, note, key_down: true, age: self.age, part: p, remaining: dur, noise: self.noise | 1, ..Voice::default() };
        v.env = 1.0;
        match p {
            part::BASS => {
                v.kind = Kind::Bass;
                v.freq = midi_hz(note as f32);
                v.gain = 0.36 * (0.4 + 0.6 * vf);
                v.decay = coef_for_tau(1.6, sr);
                v.rel = coef_for_tau(0.05, sr);
                v.attack = 0.0;
                v.atk_step = 1.0 / (0.004 * sr);
                v.idx1 = 1.0;
                v.idx1c = coef_for_tau(0.18, sr);
                v.lpc = 1.0 - (-std::f32::consts::TAU * 900.0 / sr).exp();
            }
            part::CHORDS => {
                v.kind = Kind::Comp;
                v.freq = midi_hz(note as f32);
                v.gain = 0.075 * (0.3 + 0.7 * vf);
                v.idx1 = 0.3 + 1.2 * vf;
                v.idx1c = coef_for_tau(0.7, sr);
                v.idx2 = 0.6 + 1.5 * vf;
                v.idx2c = coef_for_tau(0.015, sr);
                v.decay = coef_for_tau(2.0, sr);
                v.rel = coef_for_tau(0.09, sr);
                v.attack = 0.0;
                v.atk_step = 1.0 / (0.003 * sr);
                let pan = 0.25;
                v.pan_l = 1.0 - pan;
                v.pan_r = 1.0;
            }
            part::DRUMS => {
                match note {
                    1 => {
                        v.kind = Kind::Hat;
                        v.gain = 0.10 * vf;
                        v.decay = coef_for_tau(0.028, sr);
                        v.pan_l = 0.8;
                        v.pan_r = 1.0;
                    }
                    2 => {
                        v.kind = Kind::Kick;
                        v.gain = 0.30 * vf;
                        v.decay = coef_for_tau(0.12, sr);
                        v.freq = 52.0;
                    }
                    _ => {
                        v.kind = Kind::Ride;
                        v.gain = 0.045 * vf;
                        v.decay = coef_for_tau(0.55, sr);
                        v.pan_l = 1.0;
                        v.pan_r = 0.75;
                    }
                }
                v.remaining = -1.0;
                v.rel = coef_for_tau(0.05, sr);
            }
            part::CLICK => {
                v.kind = Kind::Click;
                v.freq = if note > 0 { 2093.0 } else { 1568.0 };
                v.gain = if note > 0 { 0.32 } else { 0.22 } * (0.5 + 0.5 * vf);
                v.decay = coef_for_tau(0.010, sr);
                v.remaining = -1.0;
                v.rel = coef_for_tau(0.005, sr);
            }
            _ => return,
        }
        self.voices[i] = v;
    }

    // ---------- komendy ----------

    fn handle(&mut self, c: Cmd, cb_start: Instant) {
        match c {
            Cmd::NoteOn { note, vel, t } => {
                let wait = cb_start.saturating_duration_since(t).as_micros().min(u32::MAX as u128) as u32;
                self.stats.record_event_wait(wait);
                if vel == 0 {
                    self.release_user(note);
                    return;
                }
                let n = &mut self.down_count[note as usize & 127];
                *n = n.saturating_add(1);
                if !self.monitor_external {
                    let inst = self.instrument;
                    self.start_piano(Owner::User, note & 127, vel, inst, 0);
                }
            }
            Cmd::NoteOff { note } => self.release_user(note & 127),
            Cmd::Sustain(on) => self.set_pedal(on),
            Cmd::AllNotesOff => self.user_all_off(false),
            Cmd::Panic => {
                self.user_all_off(true);
                self.seq_all_off();
                self.playing = false;
            }
            Cmd::SetInstrument(i) => self.instrument = i.min(2),
            Cmd::SetGain(b, g) => {
                let i = match b {
                    Bus::Instrument => 0,
                    Bus::Metronome => 1,
                    Bus::Band => 2,
                    Bus::Master => 3,
                };
                self.gains[i] = g.clamp(0.0, 1.5);
            }
            Cmd::SetMonitorExternal(on) => {
                self.monitor_external = on;
                if on {
                    // wycisz tylko nuty grane przez użytkownika
                    let fast = coef_for_tau(0.02, self.sr);
                    for v in self.voices[..USER_VOICES].iter_mut() {
                        if v.kind != Kind::Off {
                            v.releasing = true;
                            v.rel = fast;
                        }
                    }
                }
            }
            Cmd::SetBank(b) => {
                // głosy sampla ze starego banku – natychmiast wyłącz
                for v in self.voices.iter_mut() {
                    if v.kind == Kind::Sample {
                        v.kind = Kind::Off;
                    }
                }
                if let Some(old) = self.bank.replace(b) {
                    self.dispose(Garbage::Bank(old));
                }
            }
            Cmd::Play(p) => {
                self.seq_all_off();
                self.bpm = p.bpm.clamp(20.0, 400.0);
                self.swing = p.swing.clamp(0.5, 0.75);
                self.beat = 0.0;
                self.next_ev = 0;
                self.loops = 0;
                self.playing = true;
                if let Some(old) = self.pattern.replace(p) {
                    self.dispose(Garbage::Pattern(old));
                }
            }
            Cmd::StopSeq => {
                self.playing = false;
                self.seq_all_off();
            }
            Cmd::SetTempo(b) => self.bpm = b.clamp(20.0, 400.0),
            Cmd::SetSwing(s) => self.swing = s.clamp(0.5, 0.75),
            Cmd::SetMute(p, m) => {
                if (p as usize) < part::COUNT {
                    self.mutes[p as usize] = m;
                    if m {
                        for v in self.voices[USER_VOICES..].iter_mut() {
                            if v.kind != Kind::Off && v.part == p {
                                v.releasing = true;
                            }
                        }
                    }
                }
            }
            Cmd::SetLooping(l) => {
                if let Some(p) = self.pattern.as_mut() {
                    p.looping = l;
                }
            }
        }
    }

    // ---------- sekwencer ----------

    #[inline]
    fn swung(&self, beat: f64, p: u8) -> f64 {
        if p > part::CHORDS || self.swing <= 0.5 {
            return beat;
        }
        let s = self.swing as f64;
        let b = beat.floor();
        let x = beat - b;
        b + if x < 0.5 { x * 2.0 * s } else { s + (x - 0.5) * 2.0 * (1.0 - s) }
    }

    fn ev_beat(&self, i: usize) -> Option<f64> {
        let p = self.pattern.as_ref()?;
        let e = p.events.get(i)?;
        Some(self.swung(e.beat, e.part))
    }

    /// Ile ramek do najbliższego zdarzenia sekwencera (lub do końca bloku).
    fn frames_to_next(&self, max: usize) -> usize {
        if !self.playing {
            return max;
        }
        let Some(p) = self.pattern.as_ref() else { return max };
        let bps = self.bpm / 60.0 / self.sr as f64;
        let mut target = p.length;
        if let Some(b) = self.ev_beat(self.next_ev) {
            target = target.min(b);
        }
        for v in self.voices[USER_VOICES..].iter() {
            if v.kind != Kind::Off && v.remaining >= 0.0 {
                target = target.min(self.beat + v.remaining);
            }
        }
        let frames = ((target - self.beat) / bps).ceil();
        if frames <= 0.0 {
            0
        } else {
            (frames as usize).min(max)
        }
    }

    fn fire_due(&mut self) {
        if !self.playing {
            return;
        }
        // nuty z określonym czasem trwania
        let mut i = USER_VOICES;
        while i < USER_VOICES + SEQ_VOICES {
            let v = &mut self.voices[i];
            if v.kind != Kind::Off && v.remaining >= 0.0 && v.remaining <= 1e-9 {
                v.remaining = -1.0;
                if !(v.owner == Owner::Replay && self.replay_pedal) {
                    v.releasing = true;
                } else {
                    v.sustained = true;
                    v.key_down = false;
                }
            }
            i += 1;
        }
        loop {
            let Some(b) = self.ev_beat(self.next_ev) else { break };
            if b > self.beat + 1e-9 {
                break;
            }
            let e = self.pattern.as_ref().unwrap().events[self.next_ev];
            self.next_ev += 1;
            if e.kind == 1 {
                if e.part == part::REPLAY {
                    let on = e.vel >= 64;
                    self.replay_pedal = on;
                    if !on {
                        for v in self.voices[USER_VOICES..].iter_mut() {
                            if v.owner == Owner::Replay && v.sustained {
                                v.sustained = false;
                                v.releasing = true;
                            }
                        }
                    }
                }
                continue;
            }
            self.start_seq_voice(e.part, e.note, e.vel, e.dur);
        }
        let (len, looping, ls) = {
            let p = self.pattern.as_ref().unwrap();
            (p.length, p.looping, p.loop_start)
        };
        if self.beat >= len - 1e-9 {
            if looping && len - ls > 0.0 {
                self.beat -= len - ls;
                self.loops += 1;
                let p = self.pattern.as_ref().unwrap();
                self.next_ev = p.events.iter().position(|e| e.beat >= ls - 1e-9).unwrap_or(p.events.len());
            } else {
                self.playing = false;
                for v in self.voices[USER_VOICES..].iter_mut() {
                    if v.kind != Kind::Off && v.owner != Owner::Band {
                        v.releasing = true;
                    }
                }
            }
        }
    }

    // ---------- render ----------

    fn render_voices(&mut self, off: usize, n: usize) {
        let bank = self.bank.as_deref();
        let sr = self.sr;
        let mut active = 0u32;
        for v in self.voices.iter_mut() {
            if v.kind == Kind::Off {
                continue;
            }
            active += 1;
            let bus = match v.owner {
                Owner::Band => {
                    if v.kind == Kind::Click {
                        1
                    } else {
                        2
                    }
                }
                _ => 0,
            };
            let (ol, or) = (&mut self.bus_l[bus][off..off + n], &mut self.bus_r[bus][off..off + n]);
            let dead = render_voice(v, bank, sr, ol, or);
            if dead {
                v.kind = Kind::Off;
            }
        }
        self.stats.active_voices.store(active, Relaxed);
    }

    /// Główna funkcja – wypełnia przeplatany bufor `out` (kanały `ch`).
    pub fn process(&mut self, out: &mut [f32], ch: usize, driver_latency_us: Option<u32>) {
        let cb_start = Instant::now();
        let frames_total = out.len() / ch.max(1);
        // 1) komendy – najpierw MIDI (najmniejsze opóźnienie), potem sterowanie
        while let Ok(c) = self.rx_midi.pop() {
            self.handle(c, cb_start);
        }
        while let Ok(c) = self.rx_ctl.pop() {
            self.handle(c, cb_start);
        }
        // 2) statystyki czasu
        let sr = self.sr;
        let buf_dur = frames_total as f64 / sr as f64;
        if let Some(prev) = self.last_cb {
            let gap = cb_start.saturating_duration_since(prev).as_secs_f64();
            if self.cb_count > 8 && gap > buf_dur * 1.9 + 0.002 {
                self.stats.gaps.fetch_add(1, Relaxed);
            }
        }
        self.last_cb = Some(cb_start);
        self.cb_count += 1;
        if let Some(l) = driver_latency_us {
            self.stats.driver_latency_us.store(l, Relaxed);
        }
        let start_beat = self.beat;

        // 3) render w kawałkach do MAX_FRAMES, dzielonych na granicach zdarzeń
        let mut done = 0;
        while done < frames_total {
            let chunk = (frames_total - done).min(MAX_FRAMES);
            for b in 0..3 {
                self.bus_l[b][..chunk].fill(0.0);
                self.bus_r[b][..chunk].fill(0.0);
            }
            let mut pos = 0;
            let mut guard = 0;
            while pos < chunk {
                self.fire_due();
                let n = self.frames_to_next(chunk - pos).max(if guard > 64 { 1 } else { 0 });
                if n == 0 {
                    guard += 1;
                    continue;
                }
                guard = 0;
                self.render_voices(pos, n);
                if self.playing {
                    let adv = n as f64 * self.bpm / 60.0 / sr as f64;
                    self.beat += adv;
                    for v in self.voices[USER_VOICES..].iter_mut() {
                        if v.kind != Kind::Off && v.remaining >= 0.0 {
                            v.remaining = (v.remaining - adv).max(0.0);
                        }
                    }
                }
                pos += n;
            }
            // miks szyn z wygładzaniem głośności
            let mut gs = self.gains_smooth;
            let k = 1.0 - (-1.0 / (0.01 * sr)).exp();
            for f in 0..chunk {
                for b in 0..4 {
                    gs[b] += (self.gains[b] - gs[b]) * k;
                }
                let l = self.bus_l[0][f] * gs[0] + self.bus_l[1][f] * gs[1] + self.bus_l[2][f] * gs[2];
                let r = self.bus_r[0][f] * gs[0] + self.bus_r[1][f] * gs[1] + self.bus_r[2][f] * gs[2];
                self.buf_l[f] = soft_clip(l * gs[3]);
                self.buf_r[f] = soft_clip(r * gs[3]);
            }
            self.gains_smooth = gs;
            for f in 0..chunk {
                let o = (done + f) * ch;
                if ch >= 2 {
                    out[o] = self.buf_l[f];
                    out[o + 1] = self.buf_r[f];
                    for c in 2..ch {
                        out[o + c] = 0.0;
                    }
                } else if ch == 1 {
                    out[o] = 0.5 * (self.buf_l[f] + self.buf_r[f]);
                }
            }
            done += chunk;
        }

        // 4) transport i obciążenie
        self.transport.write(&Transport {
            playing: self.playing,
            pattern_id: self.pattern.as_ref().map(|p| p.id).unwrap_or(0),
            beat: start_beat,
            bpm: self.bpm,
            anchor_ns: ns_since_epoch(cb_start),
            loops: self.loops,
        });
        let el = cb_start.elapsed().as_secs_f64();
        let load = (el / buf_dur * 1000.0) as u32;
        self.stats.load_permille.store(load, Relaxed);
        self.stats.load_max_permille.fetch_max(load, Relaxed);
        if el > buf_dur {
            self.stats.overloads.fetch_add(1, Relaxed);
        }
        self.stats.frames.store(frames_total as u32, Relaxed);
        self.stats.callbacks.fetch_add(1, Relaxed);
    }

    pub fn active_user_voices(&self) -> usize {
        self.voices[..USER_VOICES].iter().filter(|v| v.kind != Kind::Off).count()
    }
}

#[inline(always)]
fn xorshift(s: &mut u32) -> f32 {
    *s ^= *s << 13;
    *s ^= *s >> 17;
    *s ^= *s << 5;
    (*s as i32) as f32 / i32::MAX as f32
}

/// Renderuje jeden głos (dodaje do ol/or). Zwraca true, gdy głos wygasł.
fn render_voice(v: &mut Voice, bank: Option<&Bank>, sr: f32, ol: &mut [f32], or: &mut [f32]) -> bool {
    let n = ol.len();
    let rel_c = if v.releasing { v.rel } else { 1.0 };
    match v.kind {
        Kind::Sample => {
            let Some(bank) = bank else { return true };
            let (Some(a), Some(b)) = (bank.samples.get(v.sa as usize), bank.samples.get(v.sb as usize)) else { return true };
            let wb = v.wb;
            let wa = 1.0 - wb;
            for f in 0..n {
                let p = v.pos;
                let i = p as usize;
                if i + 1 >= a.frames && (wb == 0.0 || i + 1 >= b.frames) {
                    return true;
                }
                let fr = (p - i as f64) as f32;
                let mut l = hermite(&a.data, a.frames, i, 0, fr) * wa;
                let mut r = hermite(&a.data, a.frames, i, 1, fr) * wa;
                if wb > 0.0 {
                    l += hermite(&b.data, b.frames, i, 0, fr) * wb;
                    r += hermite(&b.data, b.frames, i, 1, fr) * wb;
                }
                if v.soft {
                    v.lp[0] += (l - v.lp[0]) * v.lpc;
                    v.lp[1] += (v.lp[0] - v.lp[1]) * v.lpc;
                    v.lp[2] += (r - v.lp[2]) * v.lpc;
                    v.lp[3] += (v.lp[2] - v.lp[3]) * v.lpc;
                    l = v.lp[1];
                    r = v.lp[3];
                }
                v.env *= rel_c;
                let g = v.gain * v.env;
                ol[f] += l * g * v.pan_l;
                or[f] += r * g * v.pan_r;
                v.pos += v.step;
            }
        }
        Kind::PianoSynth => {
            let inc = v.freq / sr;
            let bright = v.idx1;
            for f in 0..n {
                if v.attack < 1.0 {
                    v.attack = (v.attack + v.atk_step).min(1.0);
                }
                v.ph[0] = (v.ph[0] + inc).fract();
                let p = v.ph[0];
                let s = 0.73 * sin_c(p) + 0.32 * sin_c(2.001 * p) * bright + 0.17 * sin_c(3.008 * p) * bright + 0.05 * sin_c(4.015 * p);
                v.env *= v.decay * rel_c;
                let g = v.gain * v.env * v.attack;
                ol[f] += s * g * v.pan_l;
                or[f] += s * g * v.pan_r;
            }
        }
        Kind::Fm | Kind::Comp => {
            let inc = v.freq / sr;
            let inc2 = v.freq * 14.0 / sr;
            for f in 0..n {
                if v.attack < 1.0 {
                    v.attack = (v.attack + v.atk_step).min(1.0);
                }
                v.ph[0] = (v.ph[0] + inc).fract();
                v.ph[1] = (v.ph[1] + inc).fract();
                v.ph[2] = (v.ph[2] + inc2).fract();
                let m = sin_c(v.ph[1]) * v.idx1 * 0.16 + sin_c(v.ph[2]) * v.idx2 * 0.08;
                let c = sin_c(v.ph[0] + m);
                let s = if v.kind == Kind::Fm { soft_clip(c * (1.0 + v.idx1 * 0.5)) } else { c };
                v.idx1 *= v.idx1c;
                v.idx2 *= v.idx2c;
                v.env *= v.decay * rel_c;
                let g = v.gain * v.env * v.attack;
                ol[f] += s * g * v.pan_l;
                or[f] += s * g * v.pan_r;
            }
        }
        Kind::Bass => {
            let inc = v.freq / sr;
            for f in 0..n {
                if v.attack < 1.0 {
                    v.attack = (v.attack + v.atk_step).min(1.0);
                }
                v.ph[0] = (v.ph[0] + inc).fract();
                let p = v.ph[0];
                let raw = sin_c(p) + 0.35 * sin_c(2.0 * p) * (0.3 + v.idx1) + 0.12 * sin_c(3.0 * p) * v.idx1;
                v.idx1 *= v.idx1c;
                v.lp[0] += (raw - v.lp[0]) * v.lpc;
                v.env *= v.decay * rel_c;
                let g = v.gain * v.env * v.attack * (0.55 + 0.45 * v.idx1.min(1.0));
                ol[f] += v.lp[0] * g;
                or[f] += v.lp[0] * g;
            }
        }
        Kind::Ride => {
            for f in 0..n {
                v.t += 1;
                let t = v.t as f32 / sr;
                let x = xorshift(&mut v.noise);
                let metal = sin_c(t * 3135.0) * sin_c(t * 4728.0) + 0.6 * sin_c(t * 6227.0) * sin_c(t * 5130.0);
                let raw = 0.6 * x + 0.8 * metal;
                // filtr górnoprzepustowy
                let y = 0.92 * (v.hp[0] + raw - v.hp[1]);
                v.hp[1] = raw;
                v.hp[0] = y;
                v.env *= v.decay * rel_c;
                let g = v.gain * v.env;
                ol[f] += y * g * v.pan_l;
                or[f] += y * g * v.pan_r;
            }
        }
        Kind::Hat => {
            for f in 0..n {
                let raw = xorshift(&mut v.noise);
                let y = 0.8 * (v.hp[0] + raw - v.hp[1]);
                v.hp[1] = raw;
                v.hp[0] = y;
                v.env *= v.decay * rel_c;
                let g = v.gain * v.env;
                ol[f] += y * g * v.pan_l;
                or[f] += y * g * v.pan_r;
            }
        }
        Kind::Kick => {
            for f in 0..n {
                v.t += 1;
                let t = v.t as f32 / sr;
                let fr = v.freq + 70.0 * (-t * 35.0).exp();
                v.ph[0] = (v.ph[0] + fr / sr).fract();
                v.env *= v.decay * rel_c;
                let s = sin_c(v.ph[0]) * v.gain * v.env;
                ol[f] += s;
                or[f] += s;
            }
        }
        Kind::Click => {
            let inc = v.freq / sr;
            for f in 0..n {
                v.ph[0] = (v.ph[0] + inc).fract();
                v.env *= v.decay * rel_c;
                let s = sin_c(v.ph[0]) * v.gain * v.env;
                ol[f] += s;
                or[f] += s;
            }
        }
        Kind::Off => return true,
    }
    v.env < 1.5e-4
}
