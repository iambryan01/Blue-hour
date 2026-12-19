//! Autotest silnika na prawdziwym sprzęcie: `blue-hour --selftest [backend] [bufor]`.
//! Zapisuje raport do pliku tekstowego (na Windows aplikacja nie ma konsoli).
use crate::audio::{self, AudioConfig};
use crate::Engine;
use std::fmt::Write;
use std::sync::Arc;
use std::time::{Duration, Instant};

pub fn run(args: &[String]) -> String {
    let mut r = String::new();
    let _ = writeln!(r, "Blue Hour – autotest silnika ({} {})", std::env::consts::OS, std::env::consts::ARCH);
    let _ = writeln!(r, "Czas: {:?}", std::time::SystemTime::now());
    for b in audio::backends() {
        let _ = writeln!(r, "\n[{}] {}", b.id, b.name);
        for d in audio::devices(&b.id) {
            let _ = writeln!(r, "  {} {} • {:?} Hz • bufory {:?} • kanały {}", if d.is_default { "*" } else { "-" }, d.name, d.sample_rates, d.buffers, d.channels);
        }
    }
    let engine = Engine::new(Arc::new(|_| {}));
    let mut cfg = audio::default_config();
    if let Some(b) = args.get(0) {
        cfg.backend = b.clone();
    }
    if let Some(n) = args.get(1).and_then(|x| x.parse().ok()) {
        cfg.buffer = Some(n);
    }
    let _ = writeln!(r, "\nStart: {:?}", cfg);
    match engine.start_audio(cfg.clone()) {
        Ok(s) => {
            let _ = writeln!(r, "OK: {}", s.message);
        }
        Err(e) => {
            let _ = writeln!(r, "BŁĄD: {e} – próba bez wymuszonego bufora");
            if let Err(e2) = engine.start_audio(AudioConfig { buffer: None, ..cfg }) {
                let _ = writeln!(r, "BŁĄD: {e2}");
                return r;
            }
        }
    }
    std::thread::sleep(Duration::from_millis(500));
    engine.shared.stats.reset_counters();
    // 400 zdarzeń: pojedyncze nuty, akordy z rozrzutem 5–15 ms, szybkie repetycje
    let t0 = Instant::now();
    for i in 0..100u32 {
        let n = 48 + (i % 24) as u8;
        engine.note_on(n, 60 + (i % 60) as u8);
        std::thread::sleep(Duration::from_millis(7));
        engine.note_off(n);
        for (j, m) in [60u8, 64, 67].iter().enumerate() {
            std::thread::sleep(Duration::from_millis(5 + j as u64 * 5));
            engine.note_on(*m, 80);
        }
        std::thread::sleep(Duration::from_millis(25));
        for m in [60u8, 64, 67] {
            engine.note_off(m);
        }
    }
    std::thread::sleep(Duration::from_millis(300));
    let s = engine.audio_status();
    let x = &s.stats;
    let _ = writeln!(r, "\nWyniki ({} s):", t0.elapsed().as_secs());
    let _ = writeln!(r, "  bufor: {} próbek = {:.2} ms przy {} Hz", x.frames, x.buffer_ms, x.sample_rate);
    let _ = writeln!(r, "  opóźnienie wyjścia raportowane przez sterownik: {:.2} ms", x.driver_latency_ms);
    let _ = writeln!(r, "  oczekiwanie zdarzenia na callback: śr. {:.3} ms, maks. {:.3} ms ({} zdarzeń)", x.event_wait_avg_ms, x.event_wait_max_ms, x.events);
    let _ = writeln!(r, "  szacunek zdarzenie → wyjście (bez przetworników, USB, klawiatury): {:.2} ms", x.event_wait_avg_ms + if x.driver_latency_ms > 0.0 { x.driver_latency_ms } else { x.buffer_ms * 2.0 });
    let _ = writeln!(r, "  przerwy (luki między callbackami): {} • przeciążenia DSP: {} • obciążenie maks.: {:.1}%", x.gaps, x.overloads, x.dsp_load_max);
    let _ = writeln!(r, "\nUWAGA: to pomiar programowy. Pełna latencja od klawisza do ucha wymaga pomiaru sprzętowego (mikrofon/wejście audio + DAW).");
    engine.stop_audio();
    r
}
