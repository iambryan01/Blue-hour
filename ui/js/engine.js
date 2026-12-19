// Most do natywnego silnika (Tauri). W przeglądarce (testy, podgląd) działa tryb symulacji
// bez dźwięku – NIE jest to wersja do grania.
const T = window.__TAURI__;
export const native = !!(T && T.core);

const handlers = {};
export function on(type, fn) { (handlers[type] ||= []).push(fn); }
function emit(type, payload) { (handlers[type] || []).forEach(f => { try { f(payload); } catch (e) { console.error(e); } }); }

let invoke;
if (native) {
  invoke = (cmd, args) => T.core.invoke(cmd, args);
  T.event.listen('bh-event', e => emit(e.payload.type, e.payload));
} else {
  invoke = mockInvoke;
}

export const api = {
  ready: () => invoke('engine_ready'),
  noteOn: (note, vel = 90) => invoke('note_on', { note, vel }),
  noteOff: note => invoke('note_off', { note }),
  sustain: on => invoke('sustain', { on }),
  panic: () => invoke('panic'),
  setInstrument: i => invoke('set_instrument', { i }),
  setGain: (bus, gain) => invoke('set_gain', { bus, gain }),
  setMonitorExternal: on => invoke('set_monitor_external', { on }),
  play: pattern => invoke('play_pattern', { pattern }),
  stopSeq: () => invoke('stop_seq'),
  setTempo: bpm => invoke('set_tempo', { bpm }),
  setSwing: swing => invoke('set_swing', { swing }),
  setMute: (part, muted) => invoke('set_mute', { part, muted }),
  setLooping: looping => invoke('set_looping', { looping }),
  transport: () => invoke('transport'),
  backends: () => invoke('audio_backends'),
  devices: backend => invoke('audio_devices', { backend }),
  startAudio: cfg => invoke('start_audio', { cfg }),
  audioStatus: () => invoke('audio_status'),
  midiStatus: () => invoke('midi_status'),
  selectMidi: name => invoke('select_midi', { name }),
  setMidiChannel: ch => invoke('set_midi_channel', { ch }),
  loadState: () => invoke('load_state'),
  saveState: (progress, settings) => invoke('save_state', { progress, settings }),
  backupState: reason => invoke('backup_state', { reason }),
  saveFile: (name, data, kind) => invoke('save_file', { name, data: Array.from(data), kind }),
  appInfo: () => invoke('app_info'),
  nowMs: () => invoke('now_ms'),
};

// ───────────── symulacja (przeglądarka) ─────────────
const mock = {
  t0: performance.now(), transport: { playing: false, patternId: 0, beat: 0, bpm: 120, anchorNs: 0, loops: 0 },
  pattern: null, start: 0, timer: null,
  midi: { ports: ['Symulowana klawiatura MIDI'], selected: null, connected: 'Symulowana klawiatura MIDI', channel: 0, message: 'Tryb symulacji (przeglądarka)' },
};
const nowMs = () => performance.now() - mock.t0;
function mockBeat() {
  const p = mock.pattern;
  if (!p || !mock.transport.playing) return null;
  let b = (nowMs() - mock.start) * mock.transport.bpm / 60000;
  if (b >= p.length) {
    if (p.looping && p.length > p.loop_start) { const L = p.length - p.loop_start; b = p.loop_start + ((b - p.loop_start) % L); mock.transport.loops = Math.floor(((nowMs() - mock.start) * mock.transport.bpm / 60000 - p.loop_start) / L); }
    else { mock.transport.playing = false; emit('transport', { ...mock.transport }); return null; }
  }
  return b;
}
function mockTick() {
  const b = mockBeat();
  if (b != null) { mock.transport.beat = b; emit('transport', { type: 'transport', ...mock.transport }); }
  if (mock.transport.playing) mock.timer = setTimeout(mockTick, 33);
}
async function mockInvoke(cmd, a = {}) {
  switch (cmd) {
    case 'engine_ready': return { native: false };
    case 'note_on': emit('note', { type: 'note', on: true, note: a.note, vel: a.vel, src: 'Ui', beat: mockBeat(), t: nowMs() }); return;
    case 'note_off': emit('note', { type: 'note', on: false, note: a.note, vel: 0, src: 'Ui', beat: mockBeat(), t: nowMs() }); return;
    case 'sustain': emit('sustain', { type: 'sustain', on: a.on, beat: mockBeat(), t: nowMs() }); return;
    case 'panic': mock.transport.playing = false; emit('allNotesOff', { reason: 'panic' }); return;
    case 'play_pattern': mock.pattern = a.pattern; mock.start = nowMs(); Object.assign(mock.transport, { playing: true, beat: 0, bpm: a.pattern.bpm, patternId: a.pattern.id, loops: 0 }); clearTimeout(mock.timer); mockTick(); return;
    case 'stop_seq': mock.transport.playing = false; emit('transport', { type: 'transport', ...mock.transport }); return;
    case 'set_tempo': mock.transport.bpm = a.bpm; return;
    case 'transport': return { ...mock.transport, beat: mockBeat() ?? mock.transport.beat };
    case 'audio_backends': return [{ id: 'Mock', name: 'Symulacja (brak dźwięku)' }];
    case 'audio_devices': return [{ name: 'Brak urządzenia – przeglądarka', isDefault: true, sampleRates: [44100, 48000], buffers: [32, 64, 128, 256, 512], channels: 2 }];
    case 'start_audio': return mockInvoke('audio_status');
    case 'audio_status': return { running: false, config: { backend: 'Mock', device: null, sampleRate: 48000, buffer: 128 }, message: 'Tryb przeglądarki: silnik natywny niedostępny, dźwięk wyłączony.', stats: { frames: 128, sampleRate: 48000, bufferMs: 2.67, driverLatencyMs: 0, overloads: 0, gaps: 0, eventWaitAvgMs: 0, eventWaitMaxMs: 0, eventWaitLastMs: 0, events: 0, dspLoad: 0, dspLoadMax: 0, voices: 0, callbacks: 0 } };
    case 'midi_status': return mock.midi;
    case 'select_midi': mock.midi.selected = a.name; emit('midi', { type: 'midi', ...mock.midi }); return;
    case 'set_midi_channel': mock.midi.channel = a.ch; return;
    case 'load_state': { try { return { progress: localStorage.bh2progress || null, settings: localStorage.bh2settings || null, path: 'localStorage (przeglądarka)' }; } catch { return { progress: null, settings: null }; } }
    case 'save_state': try { localStorage.bh2progress = a.progress; localStorage.bh2settings = a.settings; } catch {} return true;
    case 'backup_state': try { localStorage['bh2backup-' + Date.now()] = localStorage.bh2progress || ''; } catch {} return 'localStorage';
    case 'save_file': { const blob = new Blob([new Uint8Array(a.data)]); const el = document.createElement('a'); el.href = URL.createObjectURL(blob); el.download = a.name; el.click(); return a.name; }
    case 'app_info': return { version: '2.3.0 (podgląd w przeglądarce)', native: false, dataDir: 'localStorage' };
    case 'now_ms': return nowMs();
    default: return null;
  }
}

// haki testowe: symulacja wejścia MIDI (używane w testach automatycznych UI)
window.blueHourTest = {
  midi(note, on = true, vel = 96) { return native ? (on ? api.noteOn(note, vel) : api.noteOff(note)) : emit('note', { type: 'note', on, note, vel: on ? vel : 0, src: 'Midi', beat: mockBeat(), t: nowMs() }); },
  pedal(on) { emit('sustain', { type: 'sustain', on, beat: mockBeat(), t: nowMs() }); },
  emit,
};
