//! Bank sampli fortepianu: wczytywany w tle do RAM (i16, stereo przeplatane).
use serde::Deserialize;
use std::fs::File;
use std::io::BufReader;
use std::path::Path;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;

pub struct Sample {
    pub note: u8,
    pub layer: u8,
    pub data: Vec<i16>,
    /// liczba ramek (stereo)
    pub frames: usize,
    /// wykryty początek ataku (ramki) – po przycięciu ciszy zwykle 0..48
    pub start: usize,
}

pub struct Bank {
    pub samples: Vec<Sample>,
    pub rate: f32,
    /// dla każdej nuty MIDI: indeksy sampli warstw (od najcichszej) dla najbliższej nuty bazowej
    pub map: Vec<Vec<u16>>,
    pub layers: usize,
}

#[derive(Deserialize)]
struct Manifest {
    samplerate: u32,
    layers: Vec<u8>,
    samples: Vec<Entry>,
}

#[derive(Deserialize)]
struct Entry {
    file: String,
    note: u8,
    layer: u8,
}

/// Wykrywa ciszę na początku: zwraca indeks ramki 1 ms przed przekroczeniem progu
/// (2% szczytu z pierwszych 150 ms). Atak zostaje nienaruszony.
pub fn detect_onset(data: &[i16], rate: u32) -> usize {
    let frames = data.len() / 2;
    let head = frames.min((rate as usize) * 15 / 100);
    let mut peak = 0i32;
    for i in 0..head * 2 {
        peak = peak.max((data[i] as i32).abs());
    }
    if peak == 0 {
        return 0;
    }
    let thr = ((peak as f32) * 0.02).max(33.0) as i32;
    for f in 0..head {
        if (data[2 * f] as i32).abs() >= thr || (data[2 * f + 1] as i32).abs() >= thr {
            return f.saturating_sub(rate as usize / 1000);
        }
    }
    0
}

fn decode(path: &Path) -> Result<(Vec<i16>, u32), String> {
    let f = File::open(path).map_err(|e| format!("{}: {e}", path.display()))?;
    let mut r = lewton::inside_ogg::OggStreamReader::new(BufReader::new(f)).map_err(|e| format!("{}: {e}", path.display()))?;
    let ch = r.ident_hdr.audio_channels as usize;
    let rate = r.ident_hdr.audio_sample_rate;
    let mut out = Vec::with_capacity(rate as usize * 8 * 2);
    while let Some(p) = r.read_dec_packet_itl().map_err(|e| format!("{}: {e}", path.display()))? {
        if ch == 2 {
            out.extend_from_slice(&p);
        } else {
            for chunk in p.chunks(ch) {
                out.push(chunk[0]);
                out.push(*chunk.get(1).unwrap_or(&chunk[0]));
            }
        }
    }
    Ok((out, rate))
}

/// Wczytuje bank z katalogu (manifest.json + OGG). `progress` rośnie o 1 po każdym pliku.
pub fn load_bank(dir: &Path, progress: &AtomicUsize, threads: usize) -> Result<Arc<Bank>, String> {
    let man: Manifest = serde_json::from_reader(
        File::open(dir.join("manifest.json")).map_err(|e| format!("manifest.json: {e}"))?,
    )
    .map_err(|e| format!("manifest.json: {e}"))?;
    let entries = Arc::new(man.samples);
    let next = Arc::new(AtomicUsize::new(0));
    let results = Arc::new(parking_lot::Mutex::new(Vec::<(usize, Sample)>::new()));
    let err = Arc::new(parking_lot::Mutex::new(None::<String>));
    std::thread::scope(|s| {
        for _ in 0..threads.max(1) {
            let (entries, next, results, err) = (entries.clone(), next.clone(), results.clone(), err.clone());
            s.spawn(move || loop {
                let i = next.fetch_add(1, Ordering::Relaxed);
                if i >= entries.len() {
                    break;
                }
                let e = &entries[i];
                match decode(&dir.join(&e.file)) {
                    Ok((data, rate)) => {
                        let start = detect_onset(&data, rate);
                        let frames = data.len() / 2;
                        results.lock().push((i, Sample { note: e.note, layer: e.layer, data, frames, start }));
                    }
                    Err(m) => *err.lock() = Some(m),
                }
                progress.fetch_add(1, Ordering::Relaxed);
            });
        }
    });
    if let Some(e) = err.lock().take() {
        return Err(e);
    }
    let mut v = std::mem::take(&mut *results.lock());
    v.sort_by_key(|(i, _)| *i);
    let samples: Vec<Sample> = v.into_iter().map(|(_, s)| s).collect();
    Ok(Arc::new(build(samples, man.samplerate as f32, man.layers.len())))
}

pub fn build(samples: Vec<Sample>, rate: f32, layers: usize) -> Bank {
    let mut notes: Vec<u8> = samples.iter().map(|s| s.note).collect();
    notes.sort();
    notes.dedup();
    let mut map = vec![Vec::new(); 128];
    for m in 0..128u8 {
        // najbliższa nuta bazowa (przy remisie wybierz niższą – transpozycja w górę brzmi naturalniej)
        let base = *notes
            .iter()
            .min_by_key(|&&b| ((b as i32 - m as i32).abs() * 2, b as i32 > m as i32))
            .unwrap_or(&60);
        let mut idx: Vec<(u8, u16)> = samples
            .iter()
            .enumerate()
            .filter(|(_, s)| s.note == base)
            .map(|(i, s)| (s.layer, i as u16))
            .collect();
        idx.sort();
        map[m as usize] = idx.into_iter().map(|(_, i)| i).collect();
    }
    Bank { samples, rate, map, layers }
}

/// Bank syntetyczny do testów (sinusy z wybrzmieniem) – bez plików.
pub fn test_bank(rate: u32) -> Arc<Bank> {
    let mut samples = Vec::new();
    for note in (21..=108).step_by(3) {
        for layer in [4u8, 8, 12, 16] {
            let f = 440.0 * 2f32.powf((note as f32 - 69.0) / 12.0);
            let frames = rate as usize * 4;
            let amp = layer as f32 / 16.0 * 20000.0;
            let mut data = Vec::with_capacity(frames * 2);
            for i in 0..frames {
                let t = i as f32 / rate as f32;
                let v = (amp * (std::f32::consts::TAU * f * t).sin() * (-t * 3.0).exp()) as i16;
                data.push(v);
                data.push(v);
            }
            samples.push(Sample { note, layer, frames, start: 0, data });
        }
    }
    Arc::new(build(samples, rate as f32, 4))
}
