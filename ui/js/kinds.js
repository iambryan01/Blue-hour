// Analiza harmoniczna dla lekcji otwartych: „Dokąd dalej?”, projekty twórcze i quizy słuchowe.
// Tylko kryteria, które da się sprawdzić z nut MIDI (wspólne dźwięki, stopień, rodzaj akordu,
// ruch głosów, przynależność do tonacji). Niczego nie oceniamy jako „ładne” – to zostaje uczniowi.
import { identify } from './chords.js';
import { pc } from './theory.js';

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const ROMAN = ['I', '♭II', 'II', '♭III', 'III', 'IV', '♯IV', 'V', '♭VI', 'VI', '♭VII', 'VII'];
const MINOR_Q = /^(m(?!aj)|dim|m7♭5|ø|°)/;
const DOM_Q = /^(7|9|13|11)(?!.*maj)|^7/;

export const isDominant = q => q != null && (/^(7|9|11|13)/.test(q)) && !/sus/.test(q);
export const isMinorQ = q => q != null && MINOR_Q.test(q);
export const hasSeventh = q => q != null && /7|9|11|13|ø|°/.test(q) && !/^6|add9|^m6/.test(q);
export const hasExtension = q => q != null && /9|11|13/.test(q);

export function analyze(notes, keyPc = 0, pref = 'flat') {
  const id = identify(notes, { pref });
  const pcs = [...new Set(notes.map(pc))];
  const outside = pcs.filter(p => !MAJOR.includes(pc(p - keyPc)));
  if (id.kind !== 'chord') return { id, sym: id.label, pcs, outside, chord: false, notes: notes.slice().sort((a, b) => a - b) };
  const deg = pc(id.rootPc - keyPc);
  const q = id.quality;
  let r = ROMAN[deg];
  if (isMinorQ(q)) r = r.toLowerCase();
  const suf = q === '' ? '' : q === 'm' ? '' : q === 'm7♭5' ? 'ø7' : q === 'dim7' ? '°7' : q === 'dim' ? '°' : q.replace(/^m(?!aj)/, '');
  const func = deg === 0 || deg === 4 || deg === 9 ? 'T' : deg === 2 || deg === 5 ? 'S' : deg === 7 || deg === 11 ? 'D' : '–';
  return {
    id, chord: true, sym: id.label, rootPc: id.rootPc, q, deg, roman: r + suf, func, pcs, outside,
    diatonic: outside.length === 0, dominant: isDominant(q), notes: notes.slice().sort((a, b) => a - b),
    bassIsRoot: pc(Math.min(...notes)) === id.rootPc,
  };
}

export function common(a, b) {
  const B = new Set(b.map(pc));
  return [...new Set(a.map(pc))].filter(p => B.has(p));
}

// najmniejszy ruch: każdy dźwięk nowego akordu łączymy z najbliższym dźwiękiem poprzedniego
// bas liczymy osobno (skacze naturalnie, np. o kwintę) – ruch głosów to górne dźwięki
export function movement(a0, b0) {
  if (!a0.length || !b0.length) return { total: 0, max: 0, moves: [], bass: 0 };
  const A = a0.slice().sort((x, y) => x - y), B = b0.slice().sort((x, y) => x - y);
  const split = A.length >= 3 && B.length >= 3;
  const a = split ? A.slice(1) : A, b = split ? B.slice(1) : B;
  const bass = B[0] - A[0];
  const moves = b.map(t => {
    let best = null;
    for (const f of a) { const d = t - f; if (!best || Math.abs(d) < Math.abs(best.d)) best = { from: f, to: t, d }; }
    return best;
  });
  return { total: moves.reduce((s, m) => s + Math.abs(m.d), 0), max: Math.max(...moves.map(m => Math.abs(m.d))), moves, bass };
}

// napięcie – opis, nie ocena: dominanta i dźwięki spoza tonacji podnoszą napięcie
export function tension(an) {
  if (!an.chord) return 0;
  let t = an.dominant ? 2 : an.func === 'S' ? 1 : an.func === 'T' ? 0 : 1;
  if (/♭9|♯9|♭13|♯11|alt|♭5|♯5|dim|°|ø/.test(an.q)) t += 1;
  t += Math.min(1, an.outside.length);
  return Math.min(3, t);
}
export const TENSION_PL = ['spokój', 'lekki ruch', 'wyraźne napięcie', 'mocne napięcie'];

// czy akord a jest dominantą prowadzącą do b (pryma a jest kwintę nad prymą b), np. A7 → Dm7
export const resolvesTo = (a, b) => a.chord && b.chord && a.dominant && pc(a.rootPc - b.rootPc) === 7;
// substytut trytonowy: dominanta półton nad celem, np. D♭7 → C
export const tritoneTo = (a, b) => a.chord && b.chord && a.dominant && pc(a.rootPc - b.rootPc) === 1;

/** Pojedynczy cel w lekcji „Dokąd dalej?”: test na akordzie granym po akordzie startowym. */
export function goalCheck(test, cur, prev, keyPc) {
  const [kind, arg] = test.split(':');
  const n = +arg;
  const cm = prev ? common(prev.notes, cur.notes).length : 0;
  switch (kind) {
    case 'common': return { ok: cm >= n, why: `wspólne dźwięki z poprzednim akordem: ${cm}` };
    case 'diatonic': return { ok: cur.chord && cur.diatonic, why: cur.outside.length ? `dźwięki spoza tonacji: ${cur.outside.length}` : 'wszystkie dźwięki z tonacji' };
    case 'outside': return { ok: cur.chord && cur.outside.length >= (n || 1), why: `dźwięki spoza tonacji: ${cur.outside.length}` };
    case 'dominant': return { ok: cur.chord && cur.dominant, why: cur.chord ? (cur.dominant ? 'to akord dominantowy' : 'to nie jest akord dominantowy (dur z septymą małą)') : 'nie rozpoznano akordu' };
    case 'minor': return { ok: cur.chord && isMinorQ(cur.q), why: cur.chord && isMinorQ(cur.q) ? 'akord molowy' : 'akord nie jest molowy' };
    case 'deg': return { ok: cur.chord && cur.deg === n, why: cur.chord ? `stopień: ${cur.roman}` : 'nie rozpoznano akordu' };
    case 'seventh': return { ok: cur.chord && hasSeventh(cur.q), why: cur.chord && hasSeventh(cur.q) ? 'akord ma septymę' : 'brak septymy' };
    case 'calmer': return { ok: !!prev && tension(cur) < tension(prev), why: `napięcie: ${TENSION_PL[tension(prev || cur)]} → ${TENSION_PL[tension(cur)]}` };
    case 'tenser': return { ok: !!prev && tension(cur) > tension(prev), why: `napięcie: ${TENSION_PL[tension(prev || cur)]} → ${TENSION_PL[tension(cur)]}` };
    case 'move': { const m = prev ? movement(prev.notes, cur.notes) : { max: 99 }; return { ok: m.max <= n, why: `największy ruch jednego głosu: ${m.max} ${m.max === 1 ? 'półton' : 'półtony'}` }; }
    case 'resolve': return { ok: !!prev && (resolvesTo(prev, cur) || tritoneTo(prev, cur)), why: prev && prev.dominant ? (resolvesTo(prev, cur) || tritoneTo(prev, cur) ? 'dominanta rozwiązała się' : 'dominanta poszła gdzie indziej') : 'poprzedni akord nie był dominantą' };
    case 'tonic': return { ok: cur.chord && cur.deg === 0, why: cur.chord ? `stopień: ${cur.roman}` : 'nie rozpoznano akordu' };
    default: return { ok: false, why: 'nieznany test ' + kind };
  }
}

/** Kryteria projektu twórczego: lista akordów (wyniki analyze), tonacja, opcjonalna melodia. */
export function criteria(tests, chords, keyPc, extra = {}) {
  const ch = chords.filter(c => c.chord);
  const out = [];
  for (const test of tests) {
    const [kind, arg, arg2] = test.split(':');
    const n = +arg;
    let ok = false, info = '';
    switch (kind) {
      case 'count': ok = ch.length >= n && (!arg2 || ch.length <= +arg2); info = `akordów: ${ch.length}`; break;
      case 'diatonic': { const bad = ch.filter(c => !c.diatonic).length; ok = ch.length > 0 && bad === 0; info = bad ? `spoza tonacji: ${bad}` : 'wszystkie z tonacji'; break; }
      case 'startTonic': ok = ch.length > 0 && ch[0].deg === 0; info = ch[0] ? `pierwszy: ${ch[0].roman}` : ''; break;
      case 'endTonic': ok = ch.length > 0 && ch.at(-1).deg === 0; info = ch.length ? `ostatni: ${ch.at(-1).roman}` : ''; break;
      case 'cadence': { const i = ch.findIndex((c, j) => j > 0 && c.deg === 0 && ch[j - 1].deg === 7); ok = i > 0; info = ok ? `V → I w akordach ${i} i ${i + 1}` : 'brak przejścia V → I'; break; }
      case 'sevenths': { const k = ch.filter(c => hasSeventh(c.q)).length; ok = k >= n; info = `z septymą: ${k}`; break; }
      case 'extensions': { const k = ch.filter(c => hasExtension(c.q)).length; ok = k >= n; info = `z rozszerzeniem (9, 11, 13): ${k}`; break; }
      case 'secondary': { const k = ch.filter((c, j) => j < ch.length - 1 && resolvesTo(c, ch[j + 1]) && ch[j + 1].deg !== 0).length; ok = k >= (n || 1); info = `dominanty wtrącone: ${k}`; break; }
      case 'tritone': { const k = ch.filter((c, j) => j < ch.length - 1 && tritoneTo(c, ch[j + 1])).length; ok = k >= (n || 1); info = `substytuty trytonowe: ${k}`; break; }
      case 'outside': { const k = ch.filter(c => !c.diatonic).length; ok = k >= (n || 1); info = `akordy spoza tonacji: ${k}`; break; }
      case 'distinct': { const k = new Set(ch.map(c => c.sym)).size; ok = k >= n; info = `różnych akordów: ${k}`; break; }
      case 'smooth': { const ms = ch.slice(1).map((c, j) => movement(ch[j].notes, c.notes).max); const worst = ms.length ? Math.max(...ms) : 0; ok = ch.length > 1 && worst <= n; info = `największy skok głosu: ${worst} półt.`; break; }
      case 'rootless': { const k = ch.filter(c => !c.bassIsRoot).length; ok = k >= n; info = `bez prymy w basie: ${k}`; break; }
      case 'minorKey': ok = ch.length > 0 && ch.at(-1).deg === 0 && isMinorQ(ch.at(-1).q); info = ch.length ? `ostatni: ${ch.at(-1).roman}` : ''; break;
      case 'melody': { const mel = extra.melody || []; const k = mel.filter((m, j) => ch[j] && ch[j].pcs.includes(pc(m + keyPc))).length; ok = mel.length > 0 && k === mel.length && ch.length >= mel.length; info = `akordy z nutą melodii: ${k} z ${mel.length}`; break; }
      case 'keys251': { const keys = new Set(); for (let j = 2; j < ch.length; j++) { const a = ch[j - 2], b = ch[j - 1], c = ch[j]; if (isMinorQ(a.q) && b.dominant && pc(a.rootPc - b.rootPc) === 7 && pc(b.rootPc - c.rootPc) === 7 && !isMinorQ(c.q)) keys.add(c.rootPc); } ok = keys.size >= n; info = `ii–V–I w różnych tonacjach: ${keys.size}`; break; }
      default: info = 'nieznane kryterium';
    }
    out.push({ test, ok, info });
  }
  return out;
}

/** Zbieranie akordów z gry: akord to moment, gdy po co najmniej 3 dźwiękach puszczasz wszystkie klawisze. */
export class Capture {
  constructor(onChord, { minNotes = 3, minMs = 120 } = {}) { this.onChord = onChord; this.minNotes = minNotes; this.minMs = minMs; this.held = new Set(); this.peak = []; this.t0 = 0; }
  down(n, now = performance.now()) {
    if (!this.held.size) { this.peak = []; this.t0 = now; }
    this.held.add(n);
    if (this.held.size >= this.peak.length) this.peak = [...this.held].sort((a, b) => a - b);
  }
  up(n, now = performance.now()) {
    this.held.delete(n);
    if (this.held.size) return;
    if (this.peak.length >= this.minNotes && now - this.t0 >= this.minMs) this.onChord(this.peak.slice());
    this.peak = [];
  }
  reset() { this.held.clear(); this.peak = []; }
}

/** Ramki „0,4,7|7,11,14,17” → tablice nut MIDI w danej tonacji. */
export function frames(str, k = 0) {
  const t = k > 5 ? k - 12 : k;
  return String(str).split('|').map(f => f.split(',').filter(Boolean).map(x => 60 + Number(x) + t));
}

export function shuffle(a, rnd = Math.random) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** Losowanie bez nudnych powtórek: każde wylosowanie w tej rundzie zmniejsza szansę na ten sam wynik,
 *  ten sam co przed chwilą jest rzadki, a trzy razy z rzędu – nigdy. hist = indeksy wylosowane w tej rundzie.
 *  Przy dwóch odpowiedziach kara jest łagodniejsza, żeby nie dało się zgadywać przez eliminację. */
export function pickFresh(n, hist = [], rnd = Math.random) {
  if (n <= 1) return 0;
  const two = n <= 2, last = hist[hist.length - 1], prev = hist[hist.length - 2];
  const w = [];
  for (let i = 0; i < n; i++) {
    const c = hist.reduce((a, h) => a + (h === i), 0);
    let x = 1 / (1 + c) ** (two ? 1 : 2);
    if (i === last) x *= two ? 0.5 : 0.25;
    if (i === last && i === prev) x = 0;
    w.push(x);
  }
  let r = rnd() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < n; i++) { r -= w[i]; if (r < 0) return i; }
  return w.findLastIndex(x => x > 0);
}
