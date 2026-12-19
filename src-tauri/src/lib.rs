//! Blue Hour 2.2 – warstwa aplikacji (Tauri): komendy dla interfejsu, zapis postępu,
//! start urządzeń z zapisanych ustawień. Dźwięk i MIDI obsługuje `bluehour-engine`.
use bluehour_engine::audio::{self, AudioConfig, AudioStatus, BackendInfo, DeviceInfo};
use bluehour_engine::midi::MidiStatus;
use bluehour_engine::stats::Transport;
use bluehour_engine::types::{Bus, Pattern};
use bluehour_engine::Engine;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_dialog::DialogExt;

struct App {
    engine: Arc<Engine>,
    data_dir: PathBuf,
}

type S<'a> = State<'a, App>;

#[tauri::command]
fn engine_ready(s: S) -> serde_json::Value {
    let (l, t, r) = s.engine.bank_state();
    serde_json::json!({ "native": true, "bankLoaded": l, "bankTotal": t, "bankReady": r })
}
#[tauri::command]
fn note_on(s: S, note: u8, vel: u8) {
    s.engine.note_on(note, vel);
}
#[tauri::command]
fn note_off(s: S, note: u8) {
    s.engine.note_off(note);
}
#[tauri::command]
fn sustain(s: S, on: bool) {
    s.engine.sustain(on);
}
#[tauri::command]
fn panic(s: S) {
    s.engine.panic();
}
#[tauri::command]
fn set_instrument(s: S, i: u8) {
    s.engine.set_instrument(i);
}
#[tauri::command]
fn set_gain(s: S, bus: Bus, gain: f32) {
    s.engine.set_gain(bus, gain);
}
#[tauri::command]
fn set_monitor_external(s: S, on: bool) {
    s.engine.set_monitor_external(on);
}
#[tauri::command]
fn play_pattern(s: S, pattern: Pattern) {
    s.engine.play(pattern);
}
#[tauri::command]
fn stop_seq(s: S) {
    s.engine.stop_seq();
}
#[tauri::command]
fn set_tempo(s: S, bpm: f64) {
    s.engine.set_tempo(bpm);
}
#[tauri::command]
fn set_swing(s: S, swing: f32) {
    s.engine.set_swing(swing);
}
#[tauri::command]
fn set_mute(s: S, part: u8, muted: bool) {
    s.engine.set_mute(part, muted);
}
#[tauri::command]
fn set_looping(s: S, looping: bool) {
    s.engine.set_looping(looping);
}
#[tauri::command]
fn transport(s: S) -> Transport {
    s.engine.transport()
}
#[tauri::command]
fn now_ms(s: S) -> f64 {
    s.engine.now_ms()
}
#[tauri::command]
fn audio_backends() -> Vec<BackendInfo> {
    audio::backends()
}
#[tauri::command]
async fn audio_devices(backend: String) -> Vec<DeviceInfo> {
    audio::devices(&backend)
}
#[tauri::command]
async fn start_audio(s: S<'_>, cfg: AudioConfig) -> Result<AudioStatus, String> {
    s.engine.start_audio(cfg)
}
#[tauri::command]
fn audio_status(s: S) -> AudioStatus {
    s.engine.audio_status()
}
#[tauri::command]
fn midi_status(s: S) -> MidiStatus {
    s.engine.midi.status()
}
#[tauri::command]
async fn select_midi(s: S<'_>, name: Option<String>) -> Result<(), String> {
    s.engine.midi.select(name);
    Ok(())
}
#[tauri::command]
fn set_midi_channel(s: S, ch: u8) {
    s.engine.midi.set_channel(ch);
}

// ───────────── zapis stanu ─────────────

#[derive(Serialize)]
struct Loaded {
    progress: Option<String>,
    settings: Option<String>,
    path: String,
}

/// Zapis atomowy: plik tymczasowy + zmiana nazwy (brak utraty danych przy awarii).
fn write_atomic(path: &Path, data: &str) -> Result<(), String> {
    let tmp = path.with_extension("tmp");
    fs::write(&tmp, data).map_err(|e| e.to_string())?;
    fs::rename(&tmp, path).map_err(|e| e.to_string())
}

fn valid_json(s: &str) -> bool {
    serde_json::from_str::<serde_json::Value>(s).is_ok()
}

#[tauri::command]
fn load_state(s: S) -> Loaded {
    let p = s.data_dir.join("progress.json");
    let mut progress = fs::read_to_string(&p).ok().filter(|x| valid_json(x));
    if progress.is_none() {
        // uszkodzony lub brak – spróbuj najnowszej kopii dziennej
        if let Ok(rd) = fs::read_dir(s.data_dir.join("backups")) {
            let mut v: Vec<PathBuf> = rd.filter_map(|e| e.ok().map(|e| e.path())).filter(|p| p.extension().map(|x| x == "json").unwrap_or(false)).collect();
            v.sort();
            for b in v.iter().rev() {
                if let Some(t) = fs::read_to_string(b).ok().filter(|x| valid_json(x)) {
                    progress = Some(t);
                    break;
                }
            }
        }
    }
    Loaded { progress, settings: fs::read_to_string(s.data_dir.join("settings.json")).ok().filter(|x| valid_json(x)), path: s.data_dir.display().to_string() }
}

fn backup(dir: &Path, reason: &str) -> Result<String, String> {
    let src = dir.join("progress.json");
    if !src.exists() {
        return Ok(String::new());
    }
    let bdir = dir.join("backups");
    fs::create_dir_all(&bdir).map_err(|e| e.to_string())?;
    let stamp = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0);
    let dst = bdir.join(format!("progress-{stamp}-{reason}.json"));
    fs::copy(&src, &dst).map_err(|e| e.to_string())?;
    // zostaw ostatnie 30 kopii
    if let Ok(rd) = fs::read_dir(&bdir) {
        let mut v: Vec<PathBuf> = rd.filter_map(|e| e.ok().map(|e| e.path())).collect();
        v.sort();
        while v.len() > 30 {
            let _ = fs::remove_file(v.remove(0));
        }
    }
    Ok(dst.display().to_string())
}

#[tauri::command]
fn save_state(s: S, progress: String, settings: String) -> Result<bool, String> {
    if !valid_json(&progress) || !valid_json(&settings) {
        return Err("Nieprawidłowe dane – zapis pominięty".into());
    }
    fs::create_dir_all(&s.data_dir).map_err(|e| e.to_string())?;
    // jedna kopia dziennie przed pierwszym zapisem danego dnia
    let marker = s.data_dir.join("backups").join(format!("day-{}", std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map(|d| d.as_secs() / 86400).unwrap_or(0)));
    if !marker.exists() {
        let _ = backup(&s.data_dir, "dzienna");
        let _ = fs::create_dir_all(s.data_dir.join("backups"));
        let _ = fs::write(&marker, b"");
    }
    write_atomic(&s.data_dir.join("progress.json"), &progress)?;
    write_atomic(&s.data_dir.join("settings.json"), &settings)?;
    Ok(true)
}

#[tauri::command]
fn backup_state(s: S, reason: String) -> Result<String, String> {
    let r: String = reason.chars().filter(|c| c.is_alphanumeric() || *c == '-').take(30).collect();
    backup(&s.data_dir, &r)
}

#[tauri::command]
async fn save_file(app: AppHandle, name: String, data: Vec<u8>, kind: String) -> Result<Option<String>, String> {
    let mut d = app.dialog().file().set_file_name(&name);
    d = match kind.as_str() {
        "midi" => d.add_filter("Plik MIDI", &["mid", "midi"]),
        "json" => d.add_filter("Postęp Blue Hour (JSON)", &["json"]),
        _ => d,
    };
    let Some(fp) = d.blocking_save_file() else { return Ok(None) };
    let path = fp.into_path().map_err(|e| e.to_string())?;
    fs::write(&path, data).map_err(|e| e.to_string())?;
    Ok(Some(path.display().to_string()))
}

#[tauri::command]
fn app_info(s: S, app: AppHandle) -> serde_json::Value {
    serde_json::json!({ "version": app.package_info().version.to_string(), "native": true, "dataDir": s.data_dir.display().to_string(), "os": std::env::consts::OS, "arch": std::env::consts::ARCH })
}

// ───────────── start ─────────────

#[derive(Deserialize, Default)]
#[serde(rename_all = "camelCase", default)]
struct StartSettings {
    audio: Option<AudioConfig>,
    midi: Option<String>,
    channel: u8,
    instrument: u8,
    monitor_external: bool,
    gains: Option<std::collections::HashMap<String, f32>>,
}

// ───────── logowanie Google: przeglądarka systemowa + jednorazowy odbiór kodu na 127.0.0.1 ─────────
// Supabase (PKCE) przekierowuje na http://127.0.0.1:<port>/callback?code=…; kod trafia do interfejsu
// zdarzeniem „bh-oauth”. Wymiana kodu na sesję odbywa się w interfejsie (supabase-js), bez sekretów w aplikacji.
#[tauri::command]
fn oauth_listen(app: AppHandle) -> Result<u16, String> {
    use std::io::{Read, Write};
    use std::net::TcpListener;
    let mut listener = None;
    for port in [53682u16, 53683, 53684, 53685] {
        if let Ok(l) = TcpListener::bind(("127.0.0.1", port)) { listener = Some((l, port)); break; }
    }
    let (l, port) = listener.ok_or("Nie udało się otworzyć portu logowania (53682–53685)")?;
    std::thread::spawn(move || {
        let _ = l.set_nonblocking(false);
        let deadline = std::time::Instant::now() + std::time::Duration::from_secs(300);
        for stream in l.incoming() {
            if std::time::Instant::now() > deadline { break; }
            let Ok(mut st) = stream else { continue };
            let _ = st.set_read_timeout(Some(std::time::Duration::from_secs(5)));
            let mut buf = [0u8; 8192];
            let n = st.read(&mut buf).unwrap_or(0);
            let req = String::from_utf8_lossy(&buf[..n]).to_string();
            let line = req.lines().next().unwrap_or("").to_string();
            let path = line.split_whitespace().nth(1).unwrap_or("").to_string();
            if !path.starts_with("/callback") {
                let _ = st.write_all(b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\n\r\n");
                continue;
            }
            let body = "<!doctype html><meta charset=utf-8><title>Blue Hour</title><body style=\"font:16px system-ui;background:#0b0d14;color:#eef0f5;display:grid;place-items:center;height:90vh\"><p>Logowanie zakończone. Możesz zamknąć tę kartę i wrócić do Blue Hour.</p>";
            let resp = format!("HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}", body.len(), body);
            let _ = st.write_all(resp.as_bytes());
            let query = path.split_once('?').map(|x| x.1.to_string()).unwrap_or_default();
            let _ = app.emit("bh-oauth", serde_json::json!({ "query": query }));
            break;
        }
    });
    Ok(port)
}

#[tauri::command]
fn open_url(url: String) -> Result<(), String> {
    if !(url.starts_with("https://") || url.starts_with("http://127.0.0.1")) { return Err("Niedozwolony adres".into()); }
    #[cfg(target_os = "macos")]
    let r = std::process::Command::new("open").arg(&url).spawn();
    #[cfg(target_os = "windows")]
    let r = std::process::Command::new("rundll32").args(["url.dll,FileProtocolHandler", &url]).spawn();
    #[cfg(all(unix, not(target_os = "macos")))]
    let r = std::process::Command::new("xdg-open").arg(&url).spawn();
    r.map(|_| ()).map_err(|e| e.to_string())
}

fn find_samples(app: &AppHandle) -> Option<PathBuf> {
    let mut c = vec![];
    if let Ok(r) = app.path().resource_dir() {
        c.push(r.join("samples").join("grand"));
        c.push(r.join("_up_").join("assets").join("samples").join("grand"));
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(d) = exe.parent() {
            c.push(d.join("samples").join("grand"));
            c.push(d.join("../../../assets/samples/grand"));
        }
    }
    c.push(PathBuf::from("../assets/samples/grand"));
    c.push(PathBuf::from("assets/samples/grand"));
    c.into_iter().find(|p| p.join("manifest.json").exists())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let handle = app.handle().clone();
            let data_dir = app.path().app_data_dir().unwrap_or_else(|_| PathBuf::from("."));
            let _ = fs::create_dir_all(&data_dir);
            let h2 = handle.clone();
            let engine = Engine::new(Arc::new(move |ev| {
                let _ = h2.emit("bh-event", ev);
            }));
            // ustawienia startowe (zapisane przez interfejs)
            let st: StartSettings = fs::read_to_string(data_dir.join("settings.json")).ok().and_then(|s| serde_json::from_str(&s).ok()).unwrap_or_default();
            engine.set_instrument(st.instrument);
            engine.set_monitor_external(st.monitor_external);
            if let Some(g) = &st.gains {
                for (k, v) in g {
                    let bus = match k.as_str() {
                        "instrument" => Bus::Instrument,
                        "metronome" => Bus::Metronome,
                        "band" => Bus::Band,
                        _ => Bus::Master,
                    };
                    engine.set_gain(bus, *v);
                }
            }
            let e2 = engine.clone();
            let cfg = st.audio.clone();
            std::thread::spawn(move || {
                let first = cfg.unwrap_or_else(audio::default_config);
                if e2.start_audio(first.clone()).is_err() {
                    let d = audio::default_config();
                    if e2.start_audio(d.clone()).is_err() {
                        let _ = e2.start_audio(AudioConfig { buffer: None, ..d });
                    }
                }
            });
            match find_samples(&handle) {
                Some(dir) => engine.load_bank_async(dir),
                None => {
                    let _ = handle.emit("bh-event", serde_json::json!({"type":"bank","loaded":0,"total":0,"ready":false,"error":"brak katalogu samples/grand"}));
                }
            }
            engine.midi.set_channel(st.channel);
            if st.midi.is_some() {
                engine.midi.select(st.midi.clone());
            }
            app.manage(App { engine, data_dir });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            engine_ready, note_on, note_off, sustain, panic, set_instrument, set_gain, set_monitor_external,
            play_pattern, stop_seq, set_tempo, set_swing, set_mute, set_looping, transport, now_ms,
            audio_backends, audio_devices, start_audio, audio_status, midi_status, select_midi, set_midi_channel,
            load_state, save_state, backup_state, save_file, app_info, oauth_listen, open_url
        ])
        .on_window_event(|w, ev| {
            if let tauri::WindowEvent::CloseRequested { .. } = ev {
                if let Some(a) = w.try_state::<App>() {
                    a.engine.panic();
                    a.engine.stop_audio();
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("Blue Hour nie uruchomił się");
}
