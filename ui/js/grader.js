// Ocena zagranego chwytu względem celu i konkretne, słowne korekty.
import { pc, spellChord, defaultSpell, fmt, keyInfo } from './theory.js';
import { qualityBySymbol } from './chords.js';

const uniq = a => [...new Set(a)];
const pcsOf = a => uniq(a.map(pc)).sort((x, y) => x - y);
const sameSet = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// mapa pc → nazwa zgodna z akordem celu (pryma + jakość) lub tonacją
export function speller(rootPc, q, keyPc = 0) {
  const pref = keyInfo(keyPc).pref;
  const t = qualityBySymbol(q);
  const map = new Map();
  if (t && rootPc != null) {
    const sp = spellChord(rootPc, t.all, pref);
    sp.tones.forEach(x => { if (Math.abs(x.sp.acc) < 2) map.set(x.pc, fmt(x.sp)); });
  }
  return n => map.get(pc(n)) || fmt(defaultSpell(n, pref));
}

const listPl = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' i ' + a.at(-1);
const klaw = d => { const n = Math.abs(d); return (n === 1 ? 'o klawisz' : n === 2 ? 'o dwa klawisze' : n === 3 ? 'o trzy klawisze' : n === 4 ? 'o cztery klawisze' : `o ${n} klawiszy`) + (d > 0 ? ' w prawo' : ' w lewo'); };

/**
 * @param {number[]} played – wciśnięte klawisze (MIDI)
 * @param {number[]} target – oczekiwane nuty (MIDI)
 * @param {'any'|'inversion'|'exact'|'line'} mode
 * @param {{rootPc?:number, q?:string, keyPc?:number, hints?:boolean}} ctx
 */
export function grade(played, target, mode, ctx = {}) {
  const name = speller(ctx.rootPc, ctx.q, ctx.keyPc);
  const p = uniq(played).sort((a, b) => a - b);
  const t = uniq(target).sort((a, b) => a - b);
  if (!p.length) return { ok: false, empty: true, message: '' };

  if (mode === 'line') {
    const ok = p.length === 1 && pc(p[0]) === pc(t[0]);
    if (ok) return { ok: true, message: '' };
    if (p.length > 1) return { ok: false, message: 'Tu gramy po jednej nucie.' };
    let d = pc(t[0] - p[0]);
    if (d > 6) d -= 12;
    return { ok: false, message: ctx.hints === false ? `To ${name(p[0])} – spróbuj jeszcze raz.` : `To ${name(p[0])}. Cel jest ${klaw(d)}: ${name(t[0])}.`, delta: d };
  }

  const pp = pcsOf(p), tp = pcsOf(t);
  const missing = tp.filter(x => !pp.includes(x));
  const extra = pp.filter(x => !tp.includes(x));
  const kept = pp.filter(x => tp.includes(x));
  const setOk = !missing.length && !extra.length;

  if (setOk) {
    if (mode === 'any') return { ok: true, message: '' };
    if (mode === 'inversion') {
      if (pc(p[0]) === pc(t[0])) return { ok: true, message: '' };
      return { ok: false, near: true, message: `Dobre nuty, ale w basie jest ${name(p[0])}. Tu na dole ma być ${name(t[0])}${ctx.hints === false ? '.' : ` – przenieś ${name(p[0])} oktawę wyżej albo dodaj ${name(t[0])} pod spodem.`}` };
    }
    // exact: te same odstępy od basu (dowolna oktawa)
    const rel = a => a.map(n => n - a[0]);
    const ok = p.length === t.length && pc(p[0]) === pc(t[0]) && rel(p).every((v, i) => v === rel(t)[i]);
    if (ok) return { ok: true, message: '' };
    return { ok: false, near: true, message: ctx.hints === false ? 'Dobre nuty, inny układ.' : `Dobre nuty, inny układ. Grasz od dołu: ${p.map(name).join(' ')}. Cel od dołu: ${t.map(name).join(' ')}.` };
  }

  if (ctx.hints === false) {
    // egzamin / próba bez podpowiedzi – bez zdradzania rozwiązania
    return { ok: false, message: missing.length && !extra.length ? 'Czegoś brakuje.' : 'To nie ten akord.' };
  }
  if (missing.length === 1 && extra.length === 1) {
    let d = missing[0] - extra[0];
    if (d > 6) d -= 12;
    if (d < -6) d += 12;
    const wrong = p.find(n => pc(n) === extra[0]);
    const keepTxt = kept.length ? `Zostaw ${listPl(kept.map(name))}, przesuń` : 'Przesuń';
    return { ok: false, near: Math.abs(d) <= 2, message: `Masz ${name(wrong)}. ${keepTxt} ${name(wrong)} ${klaw(d)} na ${name(wrong + d)}.`, move: { from: wrong, to: wrong + d } };
  }
  if (!extra.length) return { ok: false, near: true, message: `Brakuje ${listPl(missing.map(name))}. Dodaj ${missing.length > 1 ? 'je' : 'ją'} do chwytu.` };
  if (!missing.length) return { ok: false, near: true, message: `Za dużo: ${listPl(extra.map(name))}. Puść ${extra.length > 1 ? 'te klawisze' : 'ten klawisz'}.` };
  return { ok: false, message: `Słychać ${p.map(name).join(' · ')}. Cel: ${t.map(name).join(' · ')}.` };
}

/**
 * Śledzenie próby chwytu: jeden werdykt na próbę (od pierwszego wciśnięcia do puszczenia
 * wszystkich klawiszy). Błędny chwyt można poprawić bez puszczania – liczy się jako jeden błąd.
 */
export class Attempt {
  constructor({ need, settleMs = 90, onVerdict }) {
    this.need = need; // ile różnych dźwięków (lub klas) potrzeba
    this.settleMs = settleMs;
    this.onVerdict = onVerdict;
    this.held = new Set();
    this.peak = [];
    this.verdict = null; // null | 'ok' | 'wrong'
    this.timer = null;
  }
  reset() { clearTimeout(this.timer); this.held.clear(); this.peak = []; this.verdict = null; }
  down(n, now = 0) {
    this.held.add(n);
    if (this.held.size >= this.peak.length) this.peak = [...this.held].sort((a, b) => a - b);
    clearTimeout(this.timer);
    if (this.held.size >= this.need) this.timer = setTimeout(() => this.evaluate('settle'), this.settleMs);
  }
  up(n) {
    clearTimeout(this.timer);
    if (this.held.has(n) && this.verdict === null && this.peak.length) this.evaluate('release');
    this.held.delete(n);
    if (!this.held.size) { this.verdict = null; this.peak = []; return 'ended'; }
    return null;
  }
  evaluate(why) {
    const notes = why === 'release' ? this.peak : [...this.held].sort((a, b) => a - b);
    if (!notes.length) return;
    const r = this.onVerdict(notes, { first: this.verdict === null, why });
    if (r && r.ok) this.verdict = 'ok';
    else if (this.verdict === null) this.verdict = 'wrong';
  }
}

// Wyjaśnienie błędu bez zdradzania klawiszy: nazywa, który składnik akordu się nie zgadza.
const DEG_NAME = ['prymy', 'nony małej', 'sekundy/nony', 'tercji małej', 'tercji wielkiej', 'kwarty', 'kwinty zmniejszonej', 'kwinty', 'kwinty zwiększonej / seksty małej', 'seksty', 'septymy małej', 'septymy wielkiej'];
const DEG_NOM = ['pryma', 'nona mała', 'sekunda/nona', 'tercja mała', 'tercja wielka', 'kwarta', 'kwinta zmniejszona', 'kwinta', 'kwinta zwiększona / seksta mała', 'seksta', 'septyma mała', 'septyma wielka'];
export function explainWrong(played, target, rootPc, mode) {
  const rel = a => [...new Set(a.map(n => pc(n - rootPc)))];
  const p = rel(played), t = rel(target);
  const missing = t.filter(x => !p.includes(x)), extra = p.filter(x => !t.includes(x));
  if (mode === 'line') return 'To inny dźwięk. Posłuchaj frazy jeszcze raz i zaśpiewaj ją, zanim zagrasz.';
  if (!missing.length && !extra.length) {
    if (mode === 'inversion') return 'Dobre dźwięki, ale w basie leży inny składnik niż w zadaniu.';
    return 'Dobre dźwięki, ale układ jest inny niż w zadaniu (kolejność od dołu).';
  }
  const parts = [];
  // pary typu: jest septyma wielka zamiast małej
  for (const m of missing) {
    const near = extra.find(x => Math.abs(x - m) === 1 || Math.abs(x - m) === 11);
    if (near !== undefined) { parts.push(`jest ${DEG_NOM[near]}, a powinna być ${DEG_NOM[m]}`); extra.splice(extra.indexOf(near), 1); }
    else parts.push(`brakuje ${DEG_NAME[m]}`);
  }
  for (const e of extra) parts.push(`zbędna ${DEG_NOM[e]}`);
  const s = parts.join('; ');
  return s.charAt(0).toUpperCase() + s.slice(1) + '.';
}
