//! Statystyki i stan transportu publikowane z wątku audio przez atomiki (bez blokad).
use serde::Serialize;
use std::sync::atomic::{AtomicBool, AtomicU32, AtomicU64, Ordering::*};
use std::sync::OnceLock;
use std::time::Instant;

static EPOCH: OnceLock<Instant> = OnceLock::new();

pub fn epoch() -> Instant {
    *EPOCH.get_or_init(Instant::now)
}

/// Nanosekundy od startu silnika.
#[inline]
pub fn ns_since_epoch(t: Instant) -> u64 {
    t.saturating_duration_since(epoch()).as_nanos() as u64
}

#[derive(Default)]
pub struct Stats {
    pub callbacks: AtomicU64,
    pub frames: AtomicU32,
    pub sample_rate: AtomicU32,
    /// opóźnienie wyjścia raportowane przez sterownik/host (playback - callback), µs
    pub driver_latency_us: AtomicU32,
    /// callback trwał dłużej niż czas bufora
    pub overloads: AtomicU64,
    /// odstęp między callbackami > 1,9 × czas bufora (prawdopodobna przerwa)
    pub gaps: AtomicU64,
    /// czas oczekiwania zdarzenia na callback: od odebrania do początku renderu, µs
    pub ev_last_us: AtomicU32,
    pub ev_max_us: AtomicU32,
    pub ev_sum_us: AtomicU64,
    pub ev_count: AtomicU64,
    /// obciążenie DSP w promilach (ostatni callback)
    pub load_permille: AtomicU32,
    pub load_max_permille: AtomicU32,
    pub active_voices: AtomicU32,
    pub running: AtomicBool,
    pub error: AtomicBool,
}

impl Stats {
    pub fn reset_counters(&self) {
        for a in [&self.overloads, &self.gaps, &self.ev_sum_us, &self.ev_count, &self.callbacks] {
            a.store(0, Relaxed);
        }
        self.ev_max_us.store(0, Relaxed);
        self.load_max_permille.store(0, Relaxed);
    }

    #[inline]
    pub fn record_event_wait(&self, us: u32) {
        self.ev_last_us.store(us, Relaxed);
        self.ev_max_us.fetch_max(us, Relaxed);
        self.ev_sum_us.fetch_add(us as u64, Relaxed);
        self.ev_count.fetch_add(1, Relaxed);
    }

    pub fn snapshot(&self) -> StatsSnapshot {
        let frames = self.frames.load(Relaxed);
        let sr = self.sample_rate.load(Relaxed).max(1);
        let n = self.ev_count.load(Relaxed);
        StatsSnapshot {
            frames,
            sample_rate: sr,
            buffer_ms: frames as f64 * 1000.0 / sr as f64,
            driver_latency_ms: self.driver_latency_us.load(Relaxed) as f64 / 1000.0,
            overloads: self.overloads.load(Relaxed),
            gaps: self.gaps.load(Relaxed),
            event_wait_last_ms: self.ev_last_us.load(Relaxed) as f64 / 1000.0,
            event_wait_max_ms: self.ev_max_us.load(Relaxed) as f64 / 1000.0,
            event_wait_avg_ms: if n > 0 { self.ev_sum_us.load(Relaxed) as f64 / n as f64 / 1000.0 } else { 0.0 },
            events: n,
            dsp_load: self.load_permille.load(Relaxed) as f64 / 10.0,
            dsp_load_max: self.load_max_permille.load(Relaxed) as f64 / 10.0,
            voices: self.active_voices.load(Relaxed),
            callbacks: self.callbacks.load(Relaxed),
        }
    }
}

#[derive(Clone, Debug, Serialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct StatsSnapshot {
    pub frames: u32,
    pub sample_rate: u32,
    pub buffer_ms: f64,
    pub driver_latency_ms: f64,
    pub overloads: u64,
    pub gaps: u64,
    pub event_wait_last_ms: f64,
    pub event_wait_max_ms: f64,
    pub event_wait_avg_ms: f64,
    pub events: u64,
    pub dsp_load: f64,
    pub dsp_load_max: f64,
    pub voices: u32,
    pub callbacks: u64,
}

/// Stan transportu – zapis przez seqlock (wątek audio pisze, inni czytają bez blokad).
#[derive(Default)]
pub struct TransportCell {
    seq: AtomicU64,
    playing: AtomicBool,
    pattern_id: AtomicU32,
    beat_bits: AtomicU64,
    bpm_bits: AtomicU64,
    anchor_ns: AtomicU64,
    loops: AtomicU32,
}

#[derive(Clone, Copy, Debug, Serialize, Default, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Transport {
    pub playing: bool,
    pub pattern_id: u32,
    /// pozycja (ćwierćnuty) wyrenderowana na początku ostatniego callbacku
    pub beat: f64,
    pub bpm: f64,
    /// czas początku ostatniego callbacku (ns od startu silnika)
    pub anchor_ns: u64,
    pub loops: u32,
}

impl TransportCell {
    pub fn write(&self, t: &Transport) {
        let s = self.seq.load(Relaxed);
        self.seq.store(s.wrapping_add(1), Release);
        std::sync::atomic::fence(Release);
        self.playing.store(t.playing, Relaxed);
        self.pattern_id.store(t.pattern_id, Relaxed);
        self.beat_bits.store(t.beat.to_bits(), Relaxed);
        self.bpm_bits.store(t.bpm.to_bits(), Relaxed);
        self.anchor_ns.store(t.anchor_ns, Relaxed);
        self.loops.store(t.loops, Relaxed);
        self.seq.store(s.wrapping_add(2), Release);
    }

    pub fn read(&self) -> Transport {
        loop {
            let s1 = self.seq.load(Acquire);
            if s1 & 1 == 1 {
                std::hint::spin_loop();
                continue;
            }
            let t = Transport {
                playing: self.playing.load(Relaxed),
                pattern_id: self.pattern_id.load(Relaxed),
                beat: f64::from_bits(self.beat_bits.load(Relaxed)),
                bpm: f64::from_bits(self.bpm_bits.load(Relaxed)),
                anchor_ns: self.anchor_ns.load(Relaxed),
                loops: self.loops.load(Relaxed),
            };
            std::sync::atomic::fence(Acquire);
            if self.seq.load(Relaxed) == s1 {
                return t;
            }
        }
    }

    /// Pozycja w pulsie, który użytkownik SŁYSZAŁ w chwili `t` (uwzględnia opóźnienie wyjścia).
    pub fn heard_beat_at(&self, t: Instant, output_latency_ns: u64) -> Option<f64> {
        let tr = self.read();
        if !tr.playing || tr.bpm <= 0.0 {
            return None;
        }
        let now = ns_since_epoch(t) as f64;
        let dt = (now - output_latency_ns as f64 - tr.anchor_ns as f64) / 1e9;
        Some(tr.beat + dt * tr.bpm / 60.0)
    }
}
