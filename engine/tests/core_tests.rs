//! Testy symulacyjne rdzenia (bez sprzętu). Uruchom: cargo test --release -- --nocapture
use bluehour_engine::bank::{self, test_bank};
use bluehour_engine::core::{Core, CoreConfig, USER_VOICES};
use bluehour_engine::midi::MidiCtx;
use bluehour_engine::stats::{Stats, TransportCell};
use bluehour_engine::types::*;
use rtrb::{Producer, RingBuffer};
use std::alloc::{GlobalAlloc, Layout, System};
use std::cell::Cell;
use std::sync::atomic::{AtomicU8, Ordering};
use std::sync::Arc;
use std::time::Instant;

// ---- licznik alokacji (dla bieżącego wątku) ----
struct Counting;
thread_local! {
    static TRACK: Cell<bool> = const { Cell::new(false) };
    static COUNT: Cell<usize> = const { Cell::new(0) };
}
unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, l: Layout) -> *mut u8 {
        let _ = TRACK.try_with(|t| if t.get() { COUNT.with(|c| c.set(c.get() + 1)) });
        System.alloc(l)
    }
    unsafe fn dealloc(&self, p: *mut u8, l: Layout) {
        let _ = TRACK.try_with(|t| if t.get() { COUNT.with(|c| c.set(c.get() + 1)) });
        System.dealloc(p, l)
    }
}
#[global_allocator]
static A: Counting = Counting;

const SR: f32 = 48000.0;

struct Rig {
    core: Core,
    midi: Producer<Cmd>,
    ctl: Producer<Cmd>,
    stats: Arc<Stats>,
    transport: Arc<TransportCell>,
}

fn rig() -> Rig {
    let (mtx, mrx) = RingBuffer::new(4096);
    let (ctx, crx) = RingBuffer::new(4096);
    let (gtx, _grx) = RingBuffer::new(64);
    std::mem::forget(_grx);
    let stats = Arc::new(Stats::default());
    let transport = Arc::new(TransportCell::default());
    let core = Core::new(CoreConfig { sample_rate: SR }, mrx, crx, gtx, stats.clone(), transport.clone(), Some(test_bank(48000)));
    Rig { core, midi: mtx, ctl: ctx, stats, transport }
}

fn on(r: &mut Rig, note: u8, vel: u8) {
    r.midi.push(Cmd::NoteOn { note, vel, t: Instant::now() }).ok().unwrap();
}
fn off(r: &mut Rig, note: u8) {
    r.midi.push(Cmd::NoteOff { note }).ok().unwrap();
}
fn run(r: &mut Rig, frames: usize) -> Vec<f32> {
    let mut out = vec![0f32; frames * 2];
    r.core.process(&mut out, 2, None);
    out
}
fn rms(x: &[f32]) -> f32 {
    (x.iter().map(|v| v * v).sum::<f32>() / x.len().max(1) as f32).sqrt()
}

#[test]
fn no_allocations_in_process() {
    let mut r = rig();
    let mut out = vec![0f32; 256 * 2];
    // rozgrzewka
    r.core.process(&mut out, 2, None);
    let pattern = Pattern {
        id: 1,
        events: (0..64).map(|i| SeqEvent { beat: i as f64 * 0.25, part: (i % 4) as u8, kind: 0, note: 40 + (i % 24) as u8, vel: 90, dur: 0.5 }).collect(),
        length: 16.0,
        loop_start: 0.0,
        looping: true,
        bpm: 140.0,
        swing: 0.62,
    };
    r.ctl.push(Cmd::Play(Box::new(pattern))).ok().unwrap(); // Box przydzielony poza wątkiem audio
    for i in 0..80u8 {
        on(&mut r, 30 + i, 40 + i);
    }
    r.midi.push(Cmd::Sustain(true)).ok().unwrap();
    TRACK.with(|t| t.set(true));
    for k in 0..2000 {
        if k % 50 == 0 {
            // komendy wkładane poza śledzeniem nie alokują w process; tu i tak nie alokują (Copy)
        }
        r.core.process(&mut out, 2, Some(3000));
    }
    TRACK.with(|t| t.set(false));
    let n = COUNT.with(|c| c.get());
    assert_eq!(n, 0, "process() alokował {n} razy");
}

#[test]
fn note_sounds_in_first_buffer_no_lookahead() {
    for buf in [32usize, 64, 128] {
        let mut r = rig();
        run(&mut r, buf); // pusty
        on(&mut r, 60, 100);
        let out = run(&mut r, buf);
        let first = out.chunks(2).position(|f| f[0].abs() > 1e-4);
        assert!(first.is_some(), "brak dźwięku w pierwszym buforze ({buf})");
        assert!(first.unwrap() <= 2, "dźwięk zaczął się dopiero w ramce {:?}", first);
    }
}

#[test]
fn velocity_zero_is_note_off_and_sustain_holds() {
    let mut r = rig();
    on(&mut r, 60, 100);
    run(&mut r, 256);
    on(&mut r, 60, 0); // Note On z velocity 0
    run(&mut r, 48000 * 2);
    assert_eq!(r.core.active_user_voices(), 0, "vel 0 powinno zwolnić nutę");

    r.midi.push(Cmd::Sustain(true)).ok().unwrap();
    on(&mut r, 64, 100);
    run(&mut r, 256);
    off(&mut r, 64);
    let a = run(&mut r, 4800);
    assert!(rms(&a) > 1e-3, "pedał powinien podtrzymać dźwięk");
    r.midi.push(Cmd::Sustain(false)).ok().unwrap();
    run(&mut r, 48000);
    assert_eq!(r.core.active_user_voices(), 0, "po zwolnieniu pedału dźwięk wygasa");
}

#[test]
fn fast_repetition_not_cut_by_late_note_off() {
    let mut r = rig();
    // dwa Note On bez Note Off (np. szybkie powtórzenie / dwa źródła), potem spóźniony Note Off pierwszego
    on(&mut r, 67, 100);
    run(&mut r, 64);
    on(&mut r, 67, 110);
    run(&mut r, 64);
    off(&mut r, 67); // dotyczy pierwszego uderzenia
    let a = run(&mut r, 9600);
    assert!(rms(&a[9600..]) > 1e-3, "druga nuta nie może zostać ucięta spóźnionym Note Off");
    off(&mut r, 67);
    run(&mut r, 48000);
    assert_eq!(r.core.active_user_voices(), 0);
    // sekwencja on/off/on/off w jednym buforze 64 ramek
    on(&mut r, 72, 90);
    off(&mut r, 72);
    on(&mut r, 72, 90);
    let b = run(&mut r, 2400);
    assert!(rms(&b[2000..]) > 1e-3, "ostatnie uderzenie musi brzmieć");
}

#[test]
fn polyphony_at_least_64() {
    let mut r = rig();
    r.midi.push(Cmd::Sustain(true)).ok().unwrap();
    for n in 21..=108u8 {
        on(&mut r, n, 80);
        off(&mut r, n);
    }
    run(&mut r, 128);
    let v = r.core.active_user_voices();
    assert!(v >= 64 && v <= USER_VOICES, "aktywne głosy: {v}");
    let out = run(&mut r, 4800);
    assert!(out.iter().all(|x| x.is_finite() && x.abs() <= 1.0));
}

#[test]
fn external_monitor_mutes_only_user() {
    let mut r = rig();
    r.ctl.push(Cmd::SetMonitorExternal(true)).ok().unwrap();
    run(&mut r, 64);
    on(&mut r, 60, 120);
    let a = run(&mut r, 4800);
    assert!(rms(&a) < 1e-6, "odsłuch zewnętrzny: nuty użytkownika wyciszone");
    let p = Pattern { id: 2, events: vec![SeqEvent { beat: 0.0, part: part::BASS, kind: 0, note: 36, vel: 100, dur: 1.0 }], length: 4.0, loop_start: 0.0, looping: false, bpm: 120.0, swing: 0.5 };
    r.ctl.push(Cmd::Play(Box::new(p))).ok().unwrap();
    let b = run(&mut r, 4800);
    assert!(rms(&b) > 1e-3, "podkład gra dalej");
}

fn onsets(x: &[f32], thr: f32) -> Vec<usize> {
    let mut v = vec![];
    let mut quiet = 1000;
    for (i, f) in x.chunks(2).enumerate() {
        if f[0].abs() > thr {
            if quiet > 400 {
                v.push(i);
            }
            quiet = 0;
        } else {
            quiet += 1;
        }
    }
    v
}

#[test]
fn sequencer_is_sample_accurate_and_swings() {
    let mut r = rig();
    let p = Pattern {
        id: 3,
        events: (0..8).map(|b| SeqEvent { beat: b as f64, part: part::CLICK, kind: 0, note: (b % 4 == 0) as u8, vel: 127, dur: 0.0 }).collect(),
        length: 8.0,
        loop_start: 0.0,
        looping: false,
        bpm: 120.0,
        swing: 0.5,
    };
    r.ctl.push(Cmd::Play(Box::new(p))).ok().unwrap();
    let mut all = vec![];
    for _ in 0..(4 * 48000 / 64 + 10) {
        all.extend(run(&mut r, 64)); // bufor 64 ramek – zdarzenia i tak w dokładnej próbce
    }
    let o = onsets(&all, 0.01);
    assert!(o.len() >= 8, "znaleziono {} kliknięć", o.len());
    for (i, x) in o.iter().take(8).enumerate() {
        let want = i * 24000;
        assert!((*x as i64 - want as i64).abs() <= 2, "klik {i}: {x} zamiast {want}");
    }
    // swing: ósemka na 0.5 przy swing=2/3 → 0.6667 bita
    let mut r = rig();
    let p = Pattern { id: 4, events: vec![SeqEvent { beat: 0.5, part: part::BASS, kind: 0, note: 48, vel: 120, dur: 0.1 }], length: 2.0, loop_start: 0.0, looping: false, bpm: 60.0, swing: 2.0 / 3.0 };
    r.ctl.push(Cmd::Play(Box::new(p))).ok().unwrap();
    let mut all = vec![];
    for _ in 0..(48000 / 128 + 2) {
        all.extend(run(&mut r, 128));
    }
    let first = all.chunks(2).position(|f| f[0].abs() > 1e-5).unwrap();
    assert!((first as i64 - 32000).abs() <= 3, "swingowana ósemka w {first}, oczekiwano 32000");
}

#[test]
fn loop_and_transport() {
    let mut r = rig();
    let p = Pattern {
        id: 9,
        events: vec![
            SeqEvent { beat: 0.0, part: part::CLICK, kind: 0, note: 1, vel: 100, dur: 0.0 },
            SeqEvent { beat: 4.0, part: part::CLICK, kind: 0, note: 0, vel: 100, dur: 0.0 },
        ],
        length: 8.0,
        loop_start: 4.0,
        looping: true,
        bpm: 240.0,
        swing: 0.5,
    };
    r.ctl.push(Cmd::Play(Box::new(p))).ok().unwrap();
    for _ in 0..(48000 * 3 / 256) {
        run(&mut r, 256);
    }
    let t = r.transport.read();
    assert!(t.playing);
    assert!(t.loops >= 1, "pętla: {}", t.loops);
    assert!(t.beat >= 4.0 && t.beat < 8.0, "pozycja w pętli {}", t.beat);
    r.ctl.push(Cmd::Panic).ok().unwrap();
    run(&mut r, 64);
    run(&mut r, 48000);
    assert!(!r.transport.read().playing);
    assert_eq!(r.core.active_user_voices(), 0);
}

#[test]
fn midi_parsing_channels_cc() {
    let (tx, mut rx) = RingBuffer::<Cmd>::new(64);
    let (ftx, frx) = crossbeam_channel::bounded(64);
    let ctx = MidiCtx { audio_tx: Arc::new(parking_lot::Mutex::new(Some(tx))), fwd: ftx, channel: AtomicU8::new(0) };
    let t = Instant::now();
    ctx.handle(&[0x90, 60, 100], t);
    ctx.handle(&[0x93, 62, 0], t); // vel 0 → off
    ctx.handle(&[0xB0, 64, 127], t);
    ctx.handle(&[0xB0, 123, 0], t);
    ctx.handle(&[0xF8], t); // zegar – ignoruj
    let mut kinds = vec![];
    while let Ok(c) = rx.pop() {
        kinds.push(match c {
            Cmd::NoteOn { note, vel, .. } => format!("on{note}/{vel}"),
            Cmd::NoteOff { note } => format!("off{note}"),
            Cmd::Sustain(b) => format!("sus{b}"),
            Cmd::AllNotesOff => "alloff".into(),
            _ => "?".into(),
        });
    }
    assert_eq!(kinds, vec!["on60/100", "off62", "sustrue", "alloff"]);
    assert_eq!(frx.len(), 4);
    ctx.channel.store(2, Ordering::Relaxed); // tylko kanał 2
    ctx.handle(&[0x90, 60, 100], t); // kanał 1 – odrzuć
    ctx.handle(&[0x91, 61, 100], t); // kanał 2 – przyjmij
    let mut got = vec![];
    while let Ok(Cmd::NoteOn { note, .. }) = rx.pop() {
        got.push(note);
    }
    assert_eq!(got, vec![61]);
}

#[test]
fn stress_long_run_is_stable() {
    let mut r = rig();
    let mut seed = 12345u32;
    let mut rnd = || {
        seed ^= seed << 13;
        seed ^= seed >> 17;
        seed ^= seed << 5;
        seed
    };
    let mut peak = 0f32;
    // 120 s audio, bufor 128, losowe nuty, pedał, zmiany instrumentu
    for i in 0..(120 * 48000 / 128) {
        if rnd() % 3 == 0 {
            on(&mut r, 21 + (rnd() % 88) as u8, 1 + (rnd() % 127) as u8);
        }
        if rnd() % 3 == 0 {
            off(&mut r, 21 + (rnd() % 88) as u8);
        }
        if i % 500 == 0 {
            r.midi.push(Cmd::Sustain(rnd() % 2 == 0)).ok();
            r.ctl.push(Cmd::SetInstrument((rnd() % 3) as u8)).ok();
        }
        let out = run(&mut r, 128);
        for x in out {
            assert!(x.is_finite());
            peak = peak.max(x.abs());
        }
    }
    assert!(peak <= 1.0, "szczyt {peak}");
}

#[test]
fn bench_dsp_load_64_voices() {
    let mut r = rig();
    let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../assets/samples/grand");
    if dir.join("manifest.json").exists() {
        let p = std::sync::atomic::AtomicUsize::new(0);
        r.ctl.push(Cmd::SetBank(bank::load_bank(&dir, &p, 2).unwrap())).ok().unwrap();
        run(&mut r, 64);
    }
    r.midi.push(Cmd::Sustain(true)).ok().unwrap();
    for n in 0..64u8 {
        on(&mut r, 30 + n, 100);
    }
    let mut out = vec![0f32; 64 * 2];
    r.core.process(&mut out, 2, None);
    let iters = 2000;
    let t = Instant::now();
    for _ in 0..iters {
        r.core.process(&mut out, 2, None);
        // podtrzymaj głosy
    }
    let per = t.elapsed().as_secs_f64() / iters as f64;
    let budget = 64.0 / SR as f64;
    println!("DSP: 64 głosy sampli, bufor 64 → {:.1} µs na callback ({:.1}% budżetu {:.0} µs)", per * 1e6, per / budget * 100.0, budget * 1e6);
    assert!(r.stats.snapshot().voices >= 64);
    if !cfg!(debug_assertions) {
        assert!(per < budget * 0.5, "za wolno: {:.1} µs", per * 1e6);
    }
}

#[test]
fn real_salamander_bank_if_present() {
    let dir = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../assets/samples/grand");
    if !dir.join("manifest.json").exists() {
        eprintln!("brak banku – pominięto");
        return;
    }
    let p = std::sync::atomic::AtomicUsize::new(0);
    let t = Instant::now();
    let b = bank::load_bank(&dir, &p, 2).expect("bank");
    let mem: usize = b.samples.iter().map(|s| s.data.len() * 2).sum();
    println!("Salamander: {} sampli, {:.0} MB RAM, wczytanie {:.1} s", b.samples.len(), mem as f64 / 1e6, t.elapsed().as_secs_f64());
    let max_onset_ms = b.samples.iter().map(|s| s.start as f64 / 48.0).fold(0.0, f64::max);
    println!("największy pozostały początek przed atakiem: {:.2} ms", max_onset_ms);
    // runtime i tak startuje od wykrytego ataku (Sample::start); tu sprawdzamy, że przycięcie zadziałało
    assert!(max_onset_ms <= 6.0, "cisza na początku sampla: {max_onset_ms} ms");
    // każda nuta 21..108 ma 4 warstwy
    for n in 21..=108 {
        assert_eq!(b.map[n].len(), 4, "nuta {n}");
    }
}
