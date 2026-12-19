//! WASAPI w trybie wyłącznym (event-driven). Tylko Windows.
//! Aplikacja przejmuje urządzenie na wyłączność: mniejsza latencja, ale inne programy
//! (np. przeglądarka, Ableton na tym samym wyjściu) nie zagrają w tym czasie.
use crate::audio::{AudioConfig, AudioShared, DeviceInfo, BUFFERS, RATES};
use crossbeam_channel::Sender;
use std::sync::atomic::{AtomicBool, Ordering::Relaxed};
use std::sync::Arc;
use std::time::{Duration, Instant};
use wasapi::*;

pub struct ExclusiveStream {
    stop: Arc<AtomicBool>,
    handle: Option<std::thread::JoinHandle<()>>,
}

impl Drop for ExclusiveStream {
    fn drop(&mut self) {
        self.stop.store(true, Relaxed);
        if let Some(h) = self.handle.take() {
            let _ = h.join();
        }
    }
}

pub fn devices() -> Vec<DeviceInfo> {
    let _ = initialize_mta();
    let Ok(en) = DeviceEnumerator::new() else { return vec![] };
    let def = en.get_default_device(Direction::Render).ok().and_then(|d| d.get_friendlyname().ok());
    let Ok(col) = en.get_device_collection(Direction::Render) else { return vec![] };
    let mut out = vec![];
    let n = col.get_nbr_devices().unwrap_or(0);
    for i in 0..n {
        let Ok(d) = col.get_device_at_index(i) else { continue };
        let Ok(name) = d.get_friendlyname() else { continue };
        let mut rates = vec![];
        if let Ok(c) = d.get_iaudioclient() {
            for r in RATES {
                for (bits, vbits, st) in [(32, 32, SampleType::Float), (32, 24, SampleType::Int), (16, 16, SampleType::Int)] {
                    let f = WaveFormat::new(bits, vbits, st.clone(), r as usize, 2, None);
                    if c.is_supported_exclusive_with_quirks(&f).is_ok() {
                        rates.push(r);
                        break;
                    }
                }
            }
        }
        out.push(DeviceInfo { is_default: Some(&name) == def.as_ref(), name, sample_rates: rates, buffers: BUFFERS.to_vec(), channels: 2 });
    }
    out
}

pub fn start(sh: &Arc<AudioShared>, cfg: &AudioConfig, err_tx: Sender<String>) -> Result<(ExclusiveStream, String), String> {
    let stop = Arc::new(AtomicBool::new(false));
    let (rtx, rrx) = crossbeam_channel::bounded::<Result<String, String>>(1);
    let sh2 = sh.clone();
    let cfg2 = cfg.clone();
    let stop2 = stop.clone();
    let (core, mtx, ctx) = sh.make_core(cfg.sample_rate as f32);
    let handle = std::thread::Builder::new()
        .name("bluehour-wasapi-excl".into())
        .spawn(move || {
            let mut core = core;
            let r = (|| -> Result<(), String> {
                let _ = initialize_mta();
                let en = DeviceEnumerator::new().map_err(|e| e.to_string())?;
                let dev = match &cfg2.device {
                    Some(n) => en.get_device_collection(Direction::Render).and_then(|c| c.get_device_with_name(n)).map_err(|e| e.to_string())?,
                    None => en.get_default_device(Direction::Render).map_err(|e| e.to_string())?,
                };
                let mut client = dev.get_iaudioclient().map_err(|e| e.to_string())?;
                let mut chosen = None;
                for (bits, vbits, st) in [(32, 32, SampleType::Float), (32, 24, SampleType::Int), (16, 16, SampleType::Int)] {
                    let f = WaveFormat::new(bits, vbits, st.clone(), cfg2.sample_rate as usize, 2, None);
                    if let Ok(f) = client.is_supported_exclusive_with_quirks(&f) {
                        chosen = Some((f, st, bits));
                        break;
                    }
                }
                let (fmt, st, bits) = chosen.ok_or("Urządzenie nie przyjmuje formatu w trybie wyłącznym")?;
                let frames = cfg2.buffer.unwrap_or(128) as i64;
                let want = calculate_period_100ns(frames, cfg2.sample_rate as i64);
                let period = client.calculate_aligned_period_near(want, Some(128), &fmt).map_err(|e| e.to_string())?;
                let mode = StreamMode::EventsExclusive { period_hns: period };
                if client.initialize_client(&fmt, Direction::Render, mode, None).is_err() {
                    // ponowna próba z wyrównanym rozmiarem bufora (wymóg części sterowników)
                    let aligned = client.get_buffer_size().map_err(|e| e.to_string())? as i64;
                    let p2 = calculate_period_100ns(aligned, cfg2.sample_rate as i64);
                    client = dev.get_iaudioclient().map_err(|e| e.to_string())?;
                    client
                        .initialize_client(&fmt, Direction::Render, StreamMode::EventsExclusive { period_hns: p2 }, None)
                        .map_err(|e| format!("Inicjalizacja trybu wyłącznego: {e}"))?;
                }
                let ev = client.set_get_eventhandle().map_err(|e| e.to_string())?;
                let render = client.get_audiorenderclient().map_err(|e| e.to_string())?;
                let buf_frames = client.get_buffer_size().map_err(|e| e.to_string())? as usize;
                let bpf = fmt.get_blockalign() as usize;
                let mut fbuf = vec![0f32; buf_frames * 2];
                let mut bytes = vec![0u8; buf_frames * bpf];
                let lat_us = client.get_stream_latency().map(|x| (x / 10) as u32).unwrap_or(0);
                let fill = |core: &mut crate::core::Core, n: usize, fbuf: &mut [f32], bytes: &mut [u8]| {
                    let fb = &mut fbuf[..n * 2];
                    core.process(fb, 2, if lat_us > 0 { Some(lat_us) } else { None });
                    let out = &mut bytes[..n * bpf];
                    let ss = bpf / 2;
                    for (i, x) in fb.iter().enumerate() {
                        let o = &mut out[i * ss..i * ss + ss];
                        match (&st, bits) {
                            (SampleType::Float, _) => o.copy_from_slice(&x.to_le_bytes()),
                            (SampleType::Int, 32) => o.copy_from_slice(&(((*x as f64).clamp(-1.0, 1.0) * 2147483647.0) as i32).to_le_bytes()),
                            _ => o.copy_from_slice(&(((x.clamp(-1.0, 1.0)) * 32767.0) as i16).to_le_bytes()),
                        }
                    }
                };
                // wypełnij bufor przed startem (cisza) i uruchom
                let n0 = client.get_available_space_in_frames().map_err(|e| e.to_string())? as usize;
                fill(&mut core, n0.min(buf_frames), &mut fbuf, &mut bytes);
                render.write_to_device(&bytes[..n0.min(buf_frames) * bpf], None).map_err(|e| e.to_string())?;
                client.start_stream().map_err(|e| e.to_string())?;
                let _ = rtx.send(Ok(format!("WASAPI wyłączny • {} ramek", buf_frames)));
                while !stop2.load(Relaxed) {
                    if ev.wait_for_event(500).is_err() {
                        return Err("Urządzenie przestało odpowiadać".into());
                    }
                    let n = client.get_available_space_in_frames().map_err(|e| e.to_string())? as usize;
                    if n == 0 {
                        continue;
                    }
                    let n = n.min(buf_frames);
                    fill(&mut core, n, &mut fbuf, &mut bytes);
                    render.write_to_device(&bytes[..n * bpf], None).map_err(|e| e.to_string())?;
                }
                let _ = client.stop_stream();
                Ok(())
            })();
            if let Err(e) = r {
                sh2.stats.error.store(true, Relaxed);
                let _ = rtx.try_send(Err(e.clone()));
                let _ = err_tx.try_send(e);
            }
        })
        .map_err(|e| e.to_string())?;
    let msg = rrx.recv_timeout(Duration::from_secs(5)).map_err(|_| "Brak odpowiedzi trybu wyłącznego".to_string())??;
    let t0 = Instant::now();
    while sh.stats.callbacks.load(Relaxed) < 3 && t0.elapsed() < Duration::from_millis(1500) {
        std::thread::sleep(Duration::from_millis(5));
    }
    sh.stats.sample_rate.store(cfg.sample_rate, Relaxed);
    sh.stats.running.store(true, Relaxed);
    sh.commit(mtx, ctx);
    Ok((ExclusiveStream { stop, handle: Some(handle) }, msg))
}
