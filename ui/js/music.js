// Wzorce dla sekwencera silnika: podkład jam, demo lekcji, odtworzenie nagrania;
// ocena rytmu; analiza improwizacji; zapis Standard MIDI File.
import { pc } from './theory.js';
import { LESSONS } from './lessons.js';
import { chordPcs } from './chords.js';

export const PART = { BASS: 0, DRUMS: 1, CHORDS: 2, CLICK: 3, DEMO: 4, REPLAY: 5 };
export const trans = k => (k > 5 ? k - 12 : k);
export const targetNotes = (step, k) => step.ns.map(n => 60 + n + trans(k));

let nextId = 1;
const id = () => nextId++;

// ───────── demo lekcji ─────────
export function demoPattern(frames, { bpm = 72, melodic = false, swing = 0.5 } = {}) {
  const ev = [];
  let length = 0;
  frames.forEach((notes, i) => {
    let at, dur;
    if (!melodic) { at = i * 2; dur = 1.8; }
    else if (swing > 0.5) { at = Math.floor(i / 2) + (i % 2 ? swing : 0); dur = (i % 2 ? 1 - swing : swing) * 0.95; }
    else { at = i; dur = 0.9; }
    notes.forEach(n => ev.push({ beat: at, part: PART.DEMO, kind: 0, note: n, vel: 86, dur }));
    length = Math.max(length, at + dur + 0.2);
  });
  return { id: id(), events: ev, length, loop_start: 0, looping: false, bpm, swing: 0.5, frameBeats: frames.map((_, i) => (!melodic ? i * 2 : swing > 0.5 ? Math.floor(i / 2) + (i % 2 ? swing : 0) : i)) };
}

// ───────── podkład ─────────
function voicingFor(step, k) {
  let v = targetNotes(step, k).slice().sort((a, b) => a - b);
  if (v.length >= 3 && v[1] - v[0] >= 7) v = v.slice(1); // pryma w lewej – bas ją gra
  while (v[0] < 52) v = v.map(n => n + 12);
  while (v.at(-1) > 79) v = v.map(n => n - 12);
  return v;
}

// style podkładu do lekcji o stylach: bas (pryma, kwinta, septyma), perkusja [uderzenie, instrument 0 ride/hihat, 1 werbel, 2 stopa], akordy
const e8 = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
export const STYLES = {
  bossa: { swing: 0.5, bass: (r, f) => [[0, r, 1.4], [1.5, f, 0.4], [2, f, 1.4], [3.5, r, 0.4]],
    drums: [...e8.map(b => [b, 0, b % 1 ? 70 : 92]), [0, 2, 80], [1.5, 2, 70], [2, 2, 80], [3.5, 2, 70], [0.75, 1, 60], [2, 1, 60], [3.25, 1, 60]],
    comp: [[[0, 0.4], [1.5, 0.4], [2.5, 0.4], [3, 0.8]], [[0.5, 0.4], [1.5, 0.4], [3, 0.8]]] },
  ballad: { swing: 0.6, bass: (r, f) => [[0, r, 1.9], [2, f, 1.9]],
    drums: [[0, 0, 50], [1, 0, 60], [2, 0, 50], [3, 0, 60], [1, 1, 40], [3, 1, 40]],
    comp: [[[0, 3.8]], [[0, 1.8], [2, 1.8]]] },
  funk: { swing: 0.5, bass: (r, f, s) => [[0, r, 0.4], [0.75, r, 0.2], [1.5, r + 12, 0.3], [2.5, f, 0.3], [3.25, s, 0.2], [3.5, r, 0.3]],
    drums: [...e8.map(b => [b, 0, b % 1 ? 60 : 90]), [1, 1, 112], [3, 1, 112], [0, 2, 110], [1.75, 2, 80], [2.5, 2, 96]],
    comp: [[[0.5, 0.2], [1.5, 0.2], [2.75, 0.2], [3.5, 0.2]]] },
  gospel: { swing: 0.667, bass: (r, f, s) => [[0, r, 0.9], [1, r, 0.6], [2, f, 0.9], [3, s, 0.6]],
    drums: [[0, 0, 80], [0.667, 0, 60], [1, 0, 80], [1.667, 0, 60], [2, 0, 80], [2.667, 0, 60], [3, 0, 80], [3.667, 0, 60], [1, 1, 108], [3, 1, 108], [0, 2, 100], [2, 2, 92]],
    comp: [[[0, 0.6], [1, 0.6], [1.667, 0.3], [2, 0.6], [3, 0.6], [3.667, 0.3]]] },
};

const COMP = [[[0, 0.9], [1.5, 0.45]], [[1, 0.45], [2.5, 1.2]], [[0, 1.8], [3.5, 0.4]], [[0.5, 0.45], [2, 0.9]]];

export function bandPattern(seq, k, { bpm = 120, swing = 0.62, click = false, countIn = true, choruses = 0, style = 'swing', mute = {} } = {}) {
  const ev = [];
  const off = countIn ? 4 : 0;
  if (countIn) for (let b = 0; b < 4; b++) ev.push({ beat: b, part: PART.CLICK, kind: 0, note: b === 0 ? 1 : 0, vel: 120, dur: 0 });
  const reps = choruses || 1;
  const bars = seq.length * reps;
  for (let bar = 0; bar < bars; bar++) {
    const s = seq[bar % seq.length], nxt = seq[(bar + 1) % seq.length];
    const t0 = off + bar * 4;
    const root = pc(s.r + k), nroot = pc(nxt.r + k);
    const q = s.q && !s.q.startsWith('/') ? s.q : '';
    const tones = chordPcs(root, q) || [root, pc(root + 4), pc(root + 7)];
    const fifth = tones.find(x => pc(x - root) === 7 || pc(x - root) === 6 || pc(x - root) === 8) ?? pc(root + 7);
    const third = tones.find(x => [3, 4].includes(pc(x - root))) ?? pc(root + 4);
    const B = p => { let n = 28 + pc(p - 4); while (n < 33) n += 12; while (n > 50) n -= 12; return n; };
    const rootN = B(root);
    const sev = tones.find(x => [10, 11].includes(pc(x - root)));
    const STY = STYLES[style];
    if (STY) {
      STY.bass(rootN, B(fifth), sev != null ? B(sev) : rootN + 12, bar).forEach(([b, n, d]) => ev.push({ beat: t0 + b, part: PART.BASS, kind: 0, note: n, vel: b === 0 ? 104 : 84, dur: d }));
    } else if (style === 'straight') {
      [[0, rootN, 1.8], [2, B(fifth), 1.4], [3.5, rootN + 12 > 52 ? rootN : rootN + 12, 0.4]].forEach(([b, n, d]) => ev.push({ beat: t0 + b, part: PART.BASS, kind: 0, note: n, vel: b === 0 ? 104 : 86, dur: d }));
    } else {
      const target = B(nroot);
      const approach = target + (bar % 2 ? 1 : -1);
      [rootN, B(bar % 3 === 1 ? third : fifth), bar % 2 ? B(third) : B(fifth) + (B(fifth) < rootN ? 12 : 0), approach].forEach((n, b) =>
        ev.push({ beat: t0 + b, part: PART.BASS, kind: 0, note: n, vel: b === 0 ? 104 : 88, dur: 0.92 }));
    }
    // perkusja
    if (STY) STY.drums.forEach(([b, note, vel]) => ev.push({ beat: t0 + b, part: PART.DRUMS, kind: 0, note, vel, dur: 0 }));
    else {
      const ride = style === 'straight' ? [0, 1, 2, 2.5, 3] : [0, 1, 1.5, 2, 3, 3.5];
      ride.forEach(b => ev.push({ beat: t0 + b, part: PART.DRUMS, kind: 0, note: 0, vel: b % 2 === 1 ? 118 : 92, dur: 0 }));
      [1, 3].forEach(b => ev.push({ beat: t0 + b, part: PART.DRUMS, kind: 0, note: 1, vel: 100, dur: 0 }));
      [0, 1, 2, 3].forEach(b => ev.push({ beat: t0 + b, part: PART.DRUMS, kind: 0, note: 2, vel: 38, dur: 0 }));
    }
    // akordy
    const v = voicingFor(s, k);
    const pat = STY ? STY.comp[bar % STY.comp.length] : style === 'straight' ? [[0, 1.6], [2.5, 1.2]] : COMP[bar % COMP.length];
    pat.forEach(([b, d]) => v.forEach(n => ev.push({ beat: t0 + b, part: PART.CHORDS, kind: 0, note: n, vel: 70, dur: d })));
    if (click) for (let b = 0; b < 4; b++) ev.push({ beat: t0 + b, part: PART.CLICK, kind: 0, note: b === 0 ? 1 : 0, vel: 90, dur: 0 });
  }
  const filtered = ev.filter(e => !mute[e.part]);
  return { id: id(), events: filtered, length: off + bars * 4, loop_start: off, looping: !choruses, bpm, swing: STYLES[style] ? STYLES[style].swing : style === 'straight' ? 0.5 : swing, bars: seq.length, countIn: off };
}

// metronom (sam klik) z odliczeniem
export function clickPattern(bpm, { bars = 64, countIn = false } = {}) {
  const ev = [];
  for (let b = 0; b < bars * 4; b++) ev.push({ beat: b, part: PART.CLICK, kind: 0, note: b % 4 === 0 ? 1 : 0, vel: 110, dur: 0 });
  return { id: id(), events: ev, length: bars * 4, loop_start: countIn ? 4 : 0, looping: true, bpm, swing: 0.5 };
}

// zadanie rytmiczne: odliczenie + klik + (opcjonalnie) dwa obiegi celu
export function rhythmPattern(bpm, beats) {
  const total = 4 + Math.ceil(beats / 4) * 4;
  const ev = [];
  for (let b = 0; b < total; b++) ev.push({ beat: b, part: PART.CLICK, kind: 0, note: b % 4 === 0 ? 1 : 0, vel: b < 4 ? 125 : 95, dur: 0 });
  return { id: id(), events: ev, length: total + 0.5, loop_start: 0, looping: false, bpm, swing: 0.5, countIn: 4 };
}

// ───────── nagranie ─────────
/** take: [{type:'on'|'off'|'sus', note, vel, t(ms), beat|null}] → zdarzenia REPLAY w ćwierćnutach */
export function takeToEvents(take, bpm, { beatOrigin = 0 } = {}) {
  const useBeat = take.some(e => e.beat != null);
  const t0 = take.length ? take[0].t : 0;
  const pos = e => (useBeat && e.beat != null ? e.beat - beatOrigin : (e.t - t0) * bpm / 60000);
  const out = [];
  const open = new Map();
  for (const e of take) {
    const b = Math.max(0, pos(e));
    if (e.type === 'on') {
      if (open.has(e.note)) { const o = open.get(e.note); o.dur = Math.max(0.01, b - o.beat); }
      const ev = { beat: b, part: PART.REPLAY, kind: 0, note: e.note, vel: e.vel, dur: 0 };
      open.set(e.note, ev);
      out.push(ev);
    } else if (e.type === 'off') {
      const o = open.get(e.note);
      if (o) { o.dur = Math.max(0.01, b - o.beat); open.delete(e.note); }
    } else if (e.type === 'sus') {
      out.push({ beat: b, part: PART.REPLAY, kind: 1, note: 64, vel: e.vel, dur: 0 });
    }
  }
  const end = out.reduce((m, e) => Math.max(m, e.beat + e.dur), 0);
  for (const o of open.values()) o.dur = Math.max(0.05, end - o.beat);
  return out;
}

// ───────── ocena rytmu ─────────
export function gradeRhythm(onsets, targets, bpm, { toleranceMs = 75, calibrationMs = 0 } = {}) {
  const ms = 60000 / bpm;
  const used = new Set();
  const dev = [];
  const missing = [];
  for (const t of targets) {
    let best = -1, bd = Infinity;
    onsets.forEach((o, i) => { if (used.has(i)) return; const d = (o - t) * ms - calibrationMs; if (Math.abs(d) < Math.abs(bd)) { bd = d; best = i; } });
    if (best >= 0 && Math.abs(bd) <= Math.max(toleranceMs * 2.5, 140)) { used.add(best); dev.push(bd); } else missing.push(t);
  }
  const extra = onsets.length - used.size;
  const late = dev.filter(d => d > toleranceMs).length, early = dev.filter(d => d < -toleranceMs).length;
  const mean = dev.length ? dev.reduce((a, b) => a + b, 0) / dev.length : 0;
  const ok = !missing.length && extra === 0 && late === 0 && early === 0;
  let message;
  if (ok) message = `Równo z pulsem • średnio ${mean >= 0 ? '+' : ''}${mean.toFixed(0)} ms`;
  else if (missing.length) message = `Brakuje ${missing.length} wejść. Licz na głos „raz i dwa i…”.`;
  else if (extra) message = `Za dużo uderzeń (${extra}). Graj tylko w zaznaczonych miejscach.`;
  else message = (late > early ? 'Spóźniasz się' : 'Wyprzedzasz puls') + ` (${Math.abs(mean).toFixed(0)} ms średnio). Słuchaj kliku na 2 i 4.`;
  return { ok, deviations: dev, mean, missing, extra, message };
}

// ───────── analiza improwizacji (podpowiedzi, nie „ocena muzykalności”) ─────────
export function analyzeTake(take, { bpm, bars, seq, k, countIn = 4, calibrationMs = 0 }) {
  const notes = take.filter(e => e.type === 'on' && e.beat != null).map(e => ({ ...e, b: e.beat - countIn - calibrationMs * bpm / 60000 }));
  if (!notes.length) return { notes: 0, tips: ['Nie zarejestrowano nut z pulsem. Nagrywaj z włączonym podkładem.'] };
  const spanBars = Math.max(1, Math.ceil((notes.at(-1).b + 0.01) / 4));
  // frazy: przerwa ≥ 1 ćwierćnuty
  const phrases = [];
  let cur = [notes[0]];
  for (let i = 1; i < notes.length; i++) {
    if (notes[i].b - notes[i - 1].b >= 1.0) { phrases.push(cur); cur = []; }
    cur.push(notes[i]);
  }
  phrases.push(cur);
  const restRatio = 1 - Math.min(1, phrases.reduce((a, p) => a + (p.at(-1).b - p[0].b + 0.5), 0) / (spanBars * 4));
  // motywy: powtórzone kontury interwałowe (3 interwały)
  const contour = p => p.slice(0, 4).map((n, i, a) => (i ? Math.sign(n.note - a[i - 1].note) * Math.min(3, Math.abs(n.note - a[i - 1].note)) : null)).slice(1).join(',');
  const cs = phrases.filter(p => p.length >= 4).map(contour);
  const repeats = cs.length - new Set(cs).size;
  // trafienia w nuty akordu na mocnych częściach
  let strong = 0, hits = 0, guide = 0, approach = 0;
  for (let i = 0; i < notes.length; i++) {
    const n = notes[i];
    const bar = Math.floor(n.b / 4);
    const s = seq[((bar % seq.length) + seq.length) % seq.length];
    const root = pc(s.r + k);
    const tones = chordPcs(root, s.q && !s.q.startsWith('/') ? s.q : '') || [root];
    const inBeat = n.b - Math.floor(n.b);
    if ((Math.floor(n.b) % 2 === 0) && (inBeat < 0.18 || inBeat > 0.88)) {
      strong++;
      if (tones.includes(pc(n.note))) hits++;
      const rel = pc(n.note - root);
      if ([3, 4, 10, 11].includes(rel)) guide++;
    }
    if (i > 0 && Math.abs(n.note - notes[i - 1].note) === 1 && tones.includes(pc(n.note)) && !tones.includes(pc(notes[i - 1].note))) approach++;
  }
  const lo = Math.min(...notes.map(n => n.note)), hi = Math.max(...notes.map(n => n.note));
  // puls: odchylenie od siatki ósemek swingowych
  const grid = [0, 2 / 3];
  const devs = notes.map(n => { const f = n.b - Math.floor(n.b); const g = grid.reduce((a, x) => (Math.abs(f - x) < Math.abs(f - a) ? x : a), 1); const near = Math.abs(f - 1) < Math.abs(f - g) ? 1 : g; return (f - near) * 60000 / bpm; });
  const med = devs.slice().sort((a, b) => a - b)[Math.floor(devs.length / 2)] || 0;
  const tips = [];
  if (phrases.length < spanBars / 2) tips.push(`Grasz długimi ciągami (${phrases.length} fraz na ${spanBars} taktów). Spróbuj fraz 1–2-taktowych i pauzy jak oddech wokalisty.`);
  else tips.push(`Dobry podział na frazy: ${phrases.length} fraz w ${spanBars} taktach.`);
  if (restRatio < 0.2) tips.push('Mało ciszy. Zostaw cały takt pusty co kilka fraz – pauza też jest częścią solo.');
  if (repeats > 0) tips.push(`Słychać powracający motyw (${repeats}×) – to buduje spójność. Spróbuj go zmienić rytmicznie.`);
  else if (phrases.length >= 3) tips.push('Każda fraza jest inna. Spróbuj powtórzyć jeden motyw z małą zmianą (inna ostatnia nuta, przesunięcie o ósemkę).');
  if (strong >= 4) tips.push(`Na mocnych częściach taktu ${hits} z ${strong} nut to dźwięki akordu (${guide} to tercje lub septymy). Nuty spoza akordu nie są błędem – ważne, dokąd prowadzą.`);
  if (approach) tips.push(`Podejścia chromatyczne do nut akordu: ${approach}.`);
  if (hi - lo < 7) tips.push('Wąski zakres (mniej niż kwinta). Spróbuj jednej frazy wyżej albo niżej.');
  if (Math.abs(med) > 25) tips.push(`Względem pulsu grasz średnio ${med > 0 ? 'później' : 'wcześniej'} o ok. ${Math.abs(med).toFixed(0)} ms (po kalibracji). ${med > 0 ? 'Swing lubi „laid back”, ale pilnuj, żeby nie zwalniać.' : 'Spróbuj usiąść głębiej w pulsie.'}`);
  return { notes: notes.length, bars: spanBars, phrases: phrases.length, restRatio, repeats, strong, hits, guide, approach, range: [lo, hi], medianDevMs: med, tips };
}

// ───────── Standard MIDI File ─────────
function vlq(n) {
  const b = [n & 127];
  while ((n >>= 7)) b.unshift(128 | (n & 127));
  return b;
}
const str = s => [...new TextEncoder().encode(s)];
function track(events) {
  const body = [];
  let last = 0;
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);
  for (const e of events) { body.push(...vlq(Math.max(0, e.tick - last)), ...e.bytes); last = e.tick; }
  body.push(0, 0xff, 0x2f, 0);
  const n = body.length;
  return [0x4d, 0x54, 0x72, 0x6b, (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255, ...body];
}

/**
 * Plik formatu 1: ścieżka tempa (tempo, metrum, znaczniki akordów) + ścieżka fortepianu
 * (nuty z oryginalną dynamiką i czasem, CC64). Bez kwantyzacji – 960 PPQ.
 */
export function writeMidi(take, { bpm, markers = [], name = 'Blue Hour – fortepian', beatOrigin = 0 }) {
  const PPQ = 960;
  const useBeat = take.some(e => e.beat != null);
  const t0 = take.length ? take[0].t : 0;
  const tickOf = e => Math.max(0, Math.round((useBeat && e.beat != null ? e.beat - beatOrigin : (e.t - t0) * bpm / 60000) * PPQ));
  const us = Math.round(60000000 / bpm);
  const meta = [
    { tick: 0, order: 0, bytes: [0xff, 0x03, ...vlq(str('Blue Hour').length), ...str('Blue Hour')] },
    { tick: 0, order: 1, bytes: [0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255] },
    { tick: 0, order: 2, bytes: [0xff, 0x58, 4, 4, 2, 24, 8] },
    ...markers.map((m, i) => ({ tick: Math.round(m.beat * PPQ), order: 3 + i, bytes: [0xff, 0x06, ...vlq(str(m.text).length), ...str(m.text)] })),
  ];
  const evs = [{ tick: 0, order: 0, bytes: [0xff, 0x03, ...vlq(str(name).length), ...str(name)] }, { tick: 0, order: 1, bytes: [0xc0, 0] }];
  let order = 2;
  const open = new Set();
  for (const e of take) {
    const tick = tickOf(e);
    if (e.type === 'on') { evs.push({ tick, order: order++, bytes: [0x90, e.note & 127, Math.max(1, Math.min(127, e.vel | 0))] }); open.add(e.note); }
    else if (e.type === 'off') { evs.push({ tick, order: order++, bytes: [0x80, e.note & 127, 0] }); open.delete(e.note); }
    else if (e.type === 'sus') evs.push({ tick, order: order++, bytes: [0xb0, 64, e.vel >= 64 ? 127 : 0] });
  }
  const end = evs.reduce((m, e) => Math.max(m, e.tick), 0) + PPQ / 4;
  for (const n of open) evs.push({ tick: end, order: order++, bytes: [0x80, n & 127, 0] });
  const header = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, 2, (PPQ >> 8) & 255, PPQ & 255];
  return new Uint8Array([...header, ...track(meta), ...track(evs)]);
}

// minimalny parser SMF (do testów i podglądu)
export function readMidi(bytes) {
  const d = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let p = 0;
  const u32 = () => (d[p++] << 24 | d[p++] << 16 | d[p++] << 8 | d[p++]) >>> 0, u16 = () => d[p++] << 8 | d[p++];
  const tag = () => String.fromCharCode(d[p++], d[p++], d[p++], d[p++]);
  if (tag() !== 'MThd') throw new Error('brak MThd');
  u32(); const format = u16(), ntr = u16(), ppq = u16();
  const tracks = [];
  for (let t = 0; t < ntr; t++) {
    if (tag() !== 'MTrk') throw new Error('brak MTrk');
    const len = u32(), end = p + len;
    let tick = 0, run = 0;
    const ev = [];
    while (p < end) {
      let v = 0, c;
      do { c = d[p++]; v = (v << 7) | (c & 127); } while (c & 128);
      tick += v;
      let st = d[p];
      if (st & 128) p++; else st = run;
      if (st === 0xff) { const type = d[p++]; let l = 0; do { c = d[p++]; l = (l << 7) | (c & 127); } while (c & 128); ev.push({ tick, meta: type, data: d.slice(p, p + l) }); p += l; }
      else { run = st; const hi = st & 0xf0; const n = hi === 0xc0 || hi === 0xd0 ? 1 : 2; ev.push({ tick, status: st, data: [...d.slice(p, p + n)] }); p += n; }
    }
    tracks.push(ev);
  }
  return { format, ppq, tracks };
}

export function chordMarkers(seq, k, nameOf, countIn = 4, choruses = 1) {
  const m = [];
  for (let c = 0; c < choruses; c++) seq.forEach((s, i) => m.push({ beat: countIn + (c * seq.length + i) * 4, text: nameOf(s) }));
  return m;
}

export { LESSONS };
