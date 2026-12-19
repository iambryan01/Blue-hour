//! Urządzenia audio: CoreAudio (macOS), WASAPI współdzielony (Windows, cpal),
//! WASAPI wyłączny (Windows, własny backend), ASIO (opcjonalna cecha `asio`), ALSA (Linux, deweloperskie).
//!
//! Strumień żyje w osobnym wątku-właścicielu (niektóre strumienie nie są `Send`).
//! Po błędzie wracamy do ostatniej działającej konfiguracji, potem do urządzenia domyślnego.
use crate::core::{Core, CoreConfig};
use crate::stats::{Stats, StatsSnapshot, TransportCell};
use crate::types::{Cmd, Garbage};
use crate::bank::Bank;
use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use crossbeam_channel::{bounded, Receiver, Sender};
use parking_lot::Mutex;
use rtrb::{Consumer, Producer, RingBuffer};
use serde::{Deserialize, Serialize};
use std::sync::atomic::Ordering::Relaxed;
use std::sync::Arc;
use std::time::{Duration, Instant};

pub const RATES: [u32; 2] = [44100, 48000];
pub const BUFFERS: [u32; 6] = [32, 64, 128, 256, 512, 1024];
pub const EXCLUSIVE_ID: &str = "wasapi-exclusive";

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Default)]
#[serde(rename_all = "camelCase")]
pub struct AudioConfig {
    /// identyfikator backendu: nazwa hosta cpal (np. "WASAPI", "CoreAudio", "ASIO", "ALSA") albo "wasapi-exclusive"
    pub backend: String,
    /// nazwa urządzenia; None = domyślne
    pub device: Option<String>,
    pub sample_rate: u32,
    /// rozmiar bufora w próbkach; None = domyślny sterownika
    pub buffer: Option<u32>,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct BackendInfo {
    pub id: String,
    pub name: String,
}

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct DeviceInfo {
    pub name: String,
    pub is_default: bool,
    pub sample_rates: Vec<u32>,
    /// puste = sterownik nie pozwala wybrać (tylko „Domyślny”)
    pub buffers: Vec<u32>,
    pub channels: u16,
}

#[derive(Serialize, Clone, Debug, Default)]
#[serde(rename_all = "camelCase")]
pub struct AudioStatus {
    pub running: bool,
    pub config: Option<AudioConfig>,
    pub last_good: Option<AudioConfig>,
    pub message: String,
    pub stats: StatsSnapshot,
}

/// Wspólny stan po stronie nie-RT.
pub struct AudioShared {
    pub midi_tx: Arc<Mutex<Option<Producer<Cmd>>>>,
    pub ctl_tx: Mutex<Option<Producer<Cmd>>>,
    pub garbage_rx: Mutex<Vec<Consumer<Garbage>>>,
    pub stats: Arc<Stats>,
    pub transport: Arc<TransportCell>,
    pub bank: Mutex<Option<Arc<Bank>>>,
    pub initial: Mutex<(u8, [f32; 4], bool)>,
    pub status: Mutex<AudioStatus>,
    pub output_latency_ns: std::sync::atomic::AtomicU64,
}

impl AudioShared {
    pub fn new() -> Arc<AudioShared> {
        Arc::new(AudioShared {
            midi_tx: Arc::new(Mutex::new(None)),
            ctl_tx: Mutex::new(None),
            garbage_rx: Mutex::new(Vec::new()),
            stats: Arc::new(Stats::default()),
            transport: Arc::new(TransportCell::default()),
            bank: Mutex::new(None),
            initial: Mutex::new((0, [0.8, 0.5, 0.6, 0.9], false)),
            status: Mutex::new(AudioStatus::default()),
            output_latency_ns: Default::default(),
        })
    }

    pub fn send(&self, c: Cmd) -> bool {
        match self.ctl_tx.lock().as_mut() {
            Some(p) => p.push(c).is_ok(),
            None => false,
        }
    }

    /// Tworzy nowy rdzeń z nowymi pierścieniami. Producenci są podmieniani dopiero po
    /// udanym starcie strumienia (`commit`).
    pub fn make_core(&self, sample_rate: f32) -> (Core, Producer<Cmd>, Producer<Cmd>) {
        let (mtx, mrx) = RingBuffer::<Cmd>::new(4096);
        let (ctx, crx) = RingBuffer::<Cmd>::new(4096);
        let (gtx, grx) = RingBuffer::<Garbage>::new(64);
        self.garbage_rx.lock().push(grx);
        let mut core = Core::new(
            CoreConfig { sample_rate },
            mrx,
            crx,
            gtx,
            self.stats.clone(),
            self.transport.clone(),
            self.bank.lock().clone(),
        );
        let (inst, gains, ext) = *self.initial.lock();
        core.set_initial(inst, gains, ext);
        (core, mtx, ctx)
    }

    pub fn commit(&self, mtx: Producer<Cmd>, ctx: Producer<Cmd>) {
        *self.midi_tx.lock() = Some(mtx);
        *self.ctl_tx.lock() = Some(ctx);
    }

    /// Zwalnianie obiektów zwróconych z wątku audio.
    pub fn collect_garbage(&self) {
        let mut g = self.garbage_rx.lock();
        for c in g.iter_mut() {
            while let Ok(x) = c.pop() {
                drop(x);
            }
        }
        g.retain(|c| !c.is_abandoned() || !c.is_empty());
    }
}

pub fn backends() -> Vec<BackendInfo> {
    let mut v: Vec<BackendInfo> = cpal::available_hosts()
        .into_iter()
        .map(|h| {
            let id = h.name().to_string();
            let name = match id.as_str() {
                "WASAPI" => "WASAPI – tryb współdzielony".to_string(),
                "CoreAudio" => "Core Audio".to_string(),
                "ASIO" => "ASIO".to_string(),
                "ALSA" => "ALSA".to_string(),
                o => o.to_string(),
            };
            BackendInfo { id, name }
        })
        .collect();
    if cfg!(windows) {
        v.insert(1.min(v.len()), BackendInfo { id: EXCLUSIVE_ID.into(), name: "WASAPI – tryb wyłączny".into() });
    }
    v
}

fn host_for(backend: &str) -> Result<cpal::Host, String> {
    let id = if backend == EXCLUSIVE_ID { "WASAPI" } else { backend };
    let hid = cpal::available_hosts()
        .into_iter()
        .find(|h| h.name() == id)
        .ok_or_else(|| format!("Backend {backend} niedostępny"))?;
    cpal::host_from_id(hid).map_err(|e| e.to_string())
}

fn dev_name(d: &cpal::Device) -> String {
    d.description().map(|x| x.name().to_string()).unwrap_or_else(|_| "?".into())
}

pub fn devices(backend: &str) -> Vec<DeviceInfo> {
    #[cfg(windows)]
    if backend == EXCLUSIVE_ID {
        return crate::wasapi_excl::devices();
    }
    let Ok(host) = host_for(backend) else { return vec![] };
    let def = host.default_output_device().map(|d| dev_name(&d));
    let Ok(devs) = host.output_devices() else { return vec![] };
    devs.map(|d| {
        let name = dev_name(&d);
        let mut rates = vec![];
        let mut bufs: Vec<u32> = vec![];
        let mut channels = 2;
        if let Ok(cfgs) = d.supported_output_configs() {
            for c in cfgs {
                channels = channels.max(c.channels());
                for r in RATES {
                    if c.min_sample_rate() <= r && r <= c.max_sample_rate() && !rates.contains(&r) {
                        rates.push(r);
                    }
                }
                if let cpal::SupportedBufferSize::Range { min, max } = c.buffer_size() {
                    for b in BUFFERS {
                        if *min <= b && b <= *max && !bufs.contains(&b) {
                            bufs.push(b);
                        }
                    }
                }
            }
        }
        rates.sort();
        bufs.sort();
        DeviceInfo { is_default: Some(&name) == def.as_ref(), name, sample_rates: rates, buffers: bufs, channels }
    })
    .collect()
}

pub fn default_config() -> AudioConfig {
    let backend = if cfg!(target_os = "macos") {
        "CoreAudio"
    } else if cfg!(windows) {
        "WASAPI"
    } else {
        "ALSA"
    };
    AudioConfig { backend: backend.into(), device: None, sample_rate: 48000, buffer: Some(128) }
}

enum Req {
    Start(AudioConfig, Sender<Result<String, String>>),
    Stop,
}

/// Wątek-właściciel strumienia.
pub struct AudioOwner {
    tx: Sender<Req>,
    pub shared: Arc<AudioShared>,
}

pub enum Running {
    Cpal(cpal::Stream),
    #[cfg(windows)]
    Exclusive(crate::wasapi_excl::ExclusiveStream),
}

impl AudioOwner {
    pub fn new(shared: Arc<AudioShared>, err_tx: Sender<String>) -> AudioOwner {
        let (tx, rx): (Sender<Req>, Receiver<Req>) = bounded(8);
        let sh = shared.clone();
        std::thread::Builder::new()
            .name("bluehour-audio-owner".into())
            .spawn(move || {
                let mut current: Option<Running> = None;
                while let Ok(r) = rx.recv() {
                    match r {
                        Req::Stop => {
                            current = None;
                            sh.stats.running.store(false, Relaxed);
                        }
                        Req::Start(cfg, reply) => {
                            current = None; // najpierw zwolnij stare urządzenie
                            sh.stats.running.store(false, Relaxed);
                            match start_stream(&sh, &cfg, err_tx.clone()) {
                                Ok((s, msg)) => {
                                    current = Some(s);
                                    let _ = reply.send(Ok(msg));
                                }
                                Err(e) => {
                                    let _ = reply.send(Err(e));
                                }
                            }
                        }
                    }
                }
                drop(current);
            })
            .expect("audio thread");
        AudioOwner { tx, shared }
    }

    pub fn start(&self, cfg: AudioConfig) -> Result<String, String> {
        let (rtx, rrx) = bounded(1);
        self.tx.send(Req::Start(cfg, rtx)).map_err(|e| e.to_string())?;
        rrx.recv_timeout(Duration::from_secs(10)).map_err(|_| "Brak odpowiedzi urządzenia audio".to_string())?
    }

    pub fn stop(&self) {
        let _ = self.tx.send(Req::Stop);
    }
}

fn start_stream(sh: &Arc<AudioShared>, cfg: &AudioConfig, err_tx: Sender<String>) -> Result<(Running, String), String> {
    #[cfg(windows)]
    if cfg.backend == EXCLUSIVE_ID {
        return crate::wasapi_excl::start(sh, cfg, err_tx).map(|(s, m)| (Running::Exclusive(s), m));
    }
    let host = host_for(&cfg.backend)?;
    let device = match &cfg.device {
        Some(n) => host
            .output_devices()
            .map_err(|e| e.to_string())?
            .find(|d| &dev_name(d) == n)
            .ok_or_else(|| format!("Nie znaleziono urządzenia „{n}”"))?,
        None => host.default_output_device().ok_or("Brak domyślnego urządzenia wyjściowego")?,
    };
    let sup = device
        .supported_output_configs()
        .map_err(|e| e.to_string())?
        .filter(|c| c.min_sample_rate() <= cfg.sample_rate && cfg.sample_rate <= c.max_sample_rate())
        .max_by_key(|c| {
            let fmt_score = match c.sample_format() {
                cpal::SampleFormat::F32 => 4,
                cpal::SampleFormat::I32 => 3,
                cpal::SampleFormat::I16 => 2,
                _ => 0,
            };
            (fmt_score, if c.channels() == 2 { 1 } else { 0 })
        })
        .ok_or_else(|| format!("Urządzenie nie obsługuje {} Hz", cfg.sample_rate))?;
    let fmt = sup.sample_format();
    let ch = sup.channels() as usize;
    let mut sc = sup.with_sample_rate(cfg.sample_rate).config();
    sc.buffer_size = match cfg.buffer {
        Some(b) => cpal::BufferSize::Fixed(b),
        None => cpal::BufferSize::Default,
    };
    let (core, mtx, ctx) = sh.make_core(cfg.sample_rate as f32);
    sh.stats.sample_rate.store(cfg.sample_rate, Relaxed);
    sh.stats.reset_counters();
    let stats = sh.stats.clone();
    let e2 = err_tx.clone();
    let on_err = move |e: cpal::Error| {
        stats.error.store(true, Relaxed);
        let _ = e2.try_send(e.to_string());
    };
    let stream = match fmt {
        cpal::SampleFormat::F32 => build::<f32>(&device, sc, core, ch, on_err),
        cpal::SampleFormat::I32 => build::<i32>(&device, sc, core, ch, on_err),
        cpal::SampleFormat::I16 => build::<i16>(&device, sc, core, ch, on_err),
        cpal::SampleFormat::U16 => build::<u16>(&device, sc, core, ch, on_err),
        f => return Err(format!("Nieobsługiwany format próbek {f:?}")),
    }?;
    stream.play().map_err(|e| e.to_string())?;
    // czekamy na pierwsze callbacki – potwierdzenie, że urządzenie naprawdę gra
    let t0 = Instant::now();
    while sh.stats.callbacks.load(Relaxed) < 3 {
        if t0.elapsed() > Duration::from_millis(1500) {
            return Err("Urządzenie nie wywołuje callbacków audio".into());
        }
        std::thread::sleep(Duration::from_millis(5));
    }
    sh.stats.error.store(false, Relaxed);
    sh.stats.running.store(true, Relaxed);
    sh.commit(mtx, ctx);
    Ok((Running::Cpal(stream), format!("{} • {} • {:?}", cfg.backend, dev_name(&device), fmt)))
}

fn build<T>(device: &cpal::Device, sc: cpal::StreamConfig, mut core: Core, ch: usize, on_err: impl FnMut(cpal::Error) + Send + 'static) -> Result<cpal::Stream, String>
where
    T: cpal::SizedSample + cpal::FromSample<f32> + Send + 'static,
{
    // bufor roboczy przydzielony z góry (nie w callbacku)
    let mut scratch = vec![0f32; 8192 * ch.max(1)];
    device
        .build_output_stream::<T, _, _>(
            sc,
            move |data: &mut [T], info: &cpal::OutputCallbackInfo| {
                let ts = info.timestamp();
                let lat = ts.playback.duration_since(ts.callback).as_micros().min(u32::MAX as u128) as u32;
                let lat = if lat > 0 { Some(lat) } else { None };
                if std::any::TypeId::of::<T>() == std::any::TypeId::of::<f32>() {
                    // SAFETY: T == f32 sprawdzone powyżej
                    let out = unsafe { std::slice::from_raw_parts_mut(data.as_mut_ptr() as *mut f32, data.len()) };
                    core.process(out, ch, lat);
                } else {
                    for chunk in data.chunks_mut(scratch.len()) {
                        let s = &mut scratch[..chunk.len()];
                        core.process(s, ch, lat);
                        for (o, x) in chunk.iter_mut().zip(s.iter()) {
                            *o = T::from_sample(*x);
                        }
                    }
                }
            },
            on_err,
            None,
        )
        .map_err(|e| e.to_string())
}
