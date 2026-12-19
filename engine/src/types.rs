//! Typy wspólne dla wątków: komendy do wątku audio, zdarzenia dla UI, wzorce sekwencera.
use serde::{Deserialize, Serialize};
use std::sync::Arc;
use std::time::Instant;

use crate::bank::Bank;

/// Kto wygenerował nutę. Tylko `User` trafia do oceny i nagrania.
#[derive(Clone, Copy, PartialEq, Eq, Debug, Serialize, Deserialize)]
#[repr(u8)]
pub enum Source {
    Midi = 0,
    Ui = 1,
}

/// Właściciel głosu w silniku – decyduje o szynie i o wyciszaniu przy odsłuchu zewnętrznym.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
#[repr(u8)]
pub enum Owner {
    User = 0,
    Demo = 1,
    Replay = 2,
    Band = 3,
}

/// Szyny głośności.
#[derive(Clone, Copy, PartialEq, Eq, Debug, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Bus {
    Instrument,
    Metronome,
    Band,
    Master,
}

/// Części wzorca sekwencera.
pub mod part {
    pub const BASS: u8 = 0;
    pub const DRUMS: u8 = 1;
    pub const CHORDS: u8 = 2;
    pub const CLICK: u8 = 3;
    pub const DEMO: u8 = 4;
    pub const REPLAY: u8 = 5;
    pub const COUNT: usize = 6;
}

/// Pojedyncze zdarzenie wzorca. `beat` w ćwierćnutach od początku wzorca.
#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq)]
pub struct SeqEvent {
    pub beat: f64,
    pub part: u8,
    /// 0 = nuta, 1 = pedał (vel >= 64 wciśnięty)
    #[serde(default)]
    pub kind: u8,
    #[serde(default)]
    pub note: u8,
    #[serde(default)]
    pub vel: u8,
    /// długość w ćwierćnutach (dla nut)
    #[serde(default)]
    pub dur: f64,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Pattern {
    #[serde(default)]
    pub id: u32,
    pub events: Vec<SeqEvent>,
    /// długość wzorca w ćwierćnutach
    pub length: f64,
    /// początek pętli (po odliczeniu)
    #[serde(default)]
    pub loop_start: f64,
    #[serde(default)]
    pub looping: bool,
    pub bpm: f64,
    /// 0.5 = równe ósemki, 0.667 = triolowe
    #[serde(default = "default_swing")]
    pub swing: f32,
}

fn default_swing() -> f32 {
    0.5
}

impl Pattern {
    pub fn sort(&mut self) {
        self.events
            .sort_by(|a, b| a.beat.partial_cmp(&b.beat).unwrap_or(std::cmp::Ordering::Equal));
    }
}

/// Komendy przesyłane do wątku audio przez bufor pierścieniowy (bez blokad).
pub enum Cmd {
    NoteOn { note: u8, vel: u8, t: Instant },
    NoteOff { note: u8 },
    Sustain(bool),
    /// CC120/CC123/odłączenie urządzenia – wycisza nuty użytkownika
    AllNotesOff,
    /// Wycisza wszystko, łącznie z sekwencerem
    Panic,
    SetInstrument(u8),
    SetGain(Bus, f32),
    SetMonitorExternal(bool),
    SetBank(Arc<Bank>),
    Play(Box<Pattern>),
    StopSeq,
    SetTempo(f64),
    SetSwing(f32),
    SetMute(u8, bool),
    SetLooping(bool),
}

/// Rzeczy do zwolnienia poza wątkiem audio.
pub enum Garbage {
    Pattern(Box<Pattern>),
    Bank(Arc<Bank>),
}

/// Zdarzenie gry użytkownika przekazywane do UI (poza wątkiem audio).
#[derive(Clone, Debug, Serialize)]
pub struct NoteEvent {
    pub on: bool,
    pub note: u8,
    pub vel: u8,
    pub src: Source,
    /// pozycja w ćwierćnutach względem słyszanego pulsu (jeśli sekwencer gra)
    pub beat: Option<f64>,
    /// czas w ms od startu silnika
    pub t: f64,
}

#[derive(Clone, Debug, Serialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum OutEvent {
    Note(NoteEvent),
    Sustain { on: bool, beat: Option<f64>, t: f64 },
    AllNotesOff { reason: String },
    Midi(crate::midi::MidiStatus),
    Audio(crate::audio::AudioStatus),
    Bank { loaded: usize, total: usize, ready: bool, error: Option<String> },
    Transport(crate::stats::Transport),
}

/// Wewnętrzna wiadomość od wątku MIDI do wątku przekazującego.
#[derive(Clone, Copy, Debug)]
pub enum InEvent {
    Note { on: bool, note: u8, vel: u8, src: Source, t: Instant },
    Sustain { on: bool, t: Instant },
    AllOff,
}
