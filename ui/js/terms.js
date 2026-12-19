// Klikalne pojęcia: rozpoznawanie terminów w tekście, okno definicji z historią, mini pianino.
// Jedno źródło wiedzy: glossary.js. Tekst dzielony jest na fragmenty według dopasowań
// (najdłuższe wyrażenie wygrywa), a nie przez zamianę napisów – dzięki temu „septyma wielka”
// jest jednym terminem, a nie słowem „septyma” z doklejonym „wielka”.
import { TERMS, TERM_BY_ID, CATEGORIES } from './glossary.js';
import { LESSONS, LEGACY_LESSON, BY_KEY } from './lessons.js';
import { identify, qualityBySymbol } from './chords.js';
import { spellChord, fmt, pc } from './theory.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const L_ = '\\p{L}';

// ───────────── odmiana polska ─────────────
// Słowo ≥4 litery kończące się samogłoską → temat bez samogłoski + do 4 liter końcówki
// (septyma → septym-a/-y/-ą/-ie). Kończące się spółgłoską → słowo + do 4 liter (akord-u/-em/-ach).
// Krótsze słowa (dur, bas, ton) – tylko dokładnie.
function wordRe(w) {
  if (!/^\p{L}+$/u.test(w)) return reEsc(w);
  if (w.length <= 3) return reEsc(w);
  const stem = w.replace(/[aąeęioóuy]+$/u, '');
  if (stem.length >= 3 && stem !== w) return reEsc(stem) + `${L_}{0,4}`;
  return reEsc(w) + `${L_}{0,4}`;
}
const phraseRe = ph => ph.trim().split(/\s+/).map(wordRe).join('\\s+');

const entries = [];
for (const t of TERMS) {
  for (const m of t.match) entries.push({ id: t.id, src: phraseRe(m), len: m.length, ci: true });
  for (const a of t.alias) entries.push({ id: t.id, src: reEsc(a), len: a.length + 0.5, ci: !/[A-Z]/.test(a.slice(1)) && a.length > 3 });
}
entries.sort((a, b) => b.len - a.len);
const B0 = '(?<![\\p{L}\\d♭♯#-])', B1 = '(?![\\p{L}\\d♭♯#])';
const termRes = entries.map(e => ({ ...e, re: new RegExp(B0 + '(?:' + e.src + ')' + B1, 'gu' + (e.ci ? 'i' : '')) }));

// symbole akordów: litera + jakość albo ukośnik (sama litera to nazwa nuty – nie linkujemy)
const Q = ['maj7♯11', 'maj13', 'maj9', 'maj7', 'mMaj7', 'm7♭5', 'm11', 'm13', 'm9', 'm7', 'm6/9', 'm6', 'ø7', '°7', 'dim7', 'dim', 'aug', '7alt', '7♯9♭13', '7♭9♭13', '7♯9', '7♭9', '7♭13', '7♯11', '7♯5', '7♭5', '7sus4', '9sus4', '13sus4', '13♭9', '13', '11', '9', '7', '6/9', '6', 'sus2', 'sus4', 'add9', 'm'];
const chordRe = new RegExp(`(?<![\\p{L}\\d♭♯#])([A-G](?:♭|♯)?)(${Q.map(reEsc).join('|')})?(?:\\/([A-G](?:♭|♯)?))?(?![\\p{L}\\d♭♯#])`, 'gu');

/** Znajduje dopasowania w tekście: [{start, end, id?, chord?}] bez nakładania. */
export function findTerms(text, { exclude = null } = {}) {
  const hits = [];
  for (const t of termRes) {
    if (t.id === exclude) continue;
    t.re.lastIndex = 0;
    let m;
    while ((m = t.re.exec(text))) hits.push({ start: m.index, end: m.index + m[0].length, id: t.id });
  }
  chordRe.lastIndex = 0;
  let m;
  while ((m = chordRe.exec(text))) {
    if (!m[2] && !m[3]) continue;
    hits.push({ start: m.index, end: m.index + m[0].length, chord: m[0] });
  }
  // najwcześniejsze, przy remisie najdłuższe; bez nakładania
  hits.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
  const out = [];
  let pos = 0;
  for (const h of hits) if (h.start >= pos) { out.push(h); pos = h.end; }
  return out;
}

/** HTML z klikalnymi pojęciami. Domyślnie linkowane jest tylko pierwsze wystąpienie terminu w bloku. */
export function linkify(text, { exclude = null, all = false, seen = new Set() } = {}) {
  const hits = findTerms(text, { exclude });
  let h = '', pos = 0;
  for (const x of hits) {
    const key = x.id || 'chord:' + x.chord;
    h += esc(text.slice(pos, x.start));
    const word = text.slice(x.start, x.end);
    if (!all && seen.has(key)) h += esc(word);
    else {
      seen.add(key);
      h += x.id ? `<button type="button" class="term" data-term="${x.id}">${esc(word)}</button>` : `<button type="button" class="term chordsym" data-chord="${esc(x.chord)}">${esc(word)}</button>`;
    }
    pos = x.end;
  }
  return h + esc(text.slice(pos));
}

// ───────────── lekcje powiązane z pojęciem (z treści kursu + ręcznie) ─────────────
const lessonText = l => [l.title, l.plain, l.desc, l.goal, l.when, l.apply, l.learn, l.listen].join(' \n ');
const termLessons = new Map(TERMS.map(t => [t.id, new Set(t.lessons)]));
LESSONS.forEach(l => {
  for (const h of findTerms(lessonText(l))) if (h.id) termLessons.get(h.id).add(l.id);
});
export function lessonsFor(id, max = 5) {
  const t = TERM_BY_ID.get(id);
  // numery w słowniku pochodzą z programu 2.1 (0–51) – tłumaczymy je na lekcje nowego programu
  const explicit = t.lessons.map(n => BY_KEY.get(LEGACY_LESSON.get(n))?.id).filter(i => i != null);
  const rest = [...termLessons.get(id)].filter(i => !explicit.includes(i)).sort((a, b) => a - b);
  return [...explicit, ...rest].slice(0, max);
}

// ───────────── nuty: "C4 E♭4" → midi ─────────────
const LET = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function parseNotes(s) {
  if (!s) return [];
  return s.trim().split(/\s+/).map(tok => {
    const m = tok.match(/^([A-G])(𝄫|♭|♯|𝄪|b|#)?(-?\d)$/u);
    if (!m) return null;
    const acc = { '𝄫': -2, '♭': -1, b: -1, '♯': 1, '#': 1, '𝄪': 2 }[m[2]] || 0;
    return { midi: 12 * (+m[3] + 1) + LET[m[1]] + acc, label: m[1] + (m[2] ? m[2].replace('b', '♭').replace('#', '♯') : '') };
  }).filter(Boolean);
}

// mini pianino (SVG) – zakres od C najniższej do B najwyższej oktawy
export function miniPiano(notes, { compare = [] } = {}) {
  if (!notes.length) return '';
  const all = [...notes, ...compare].map(n => n.midi);
  const lo = Math.floor(Math.min(...all) / 12) * 12, hi = Math.max(Math.ceil((Math.max(...all) + 1) / 12) * 12 - 1, lo + 11);
  const on = new Map(notes.map(n => [n.midi, n.label]));
  const diff = new Set(compare.map(n => n.midi).filter(m => !on.has(m)));
  const W = 20, H = 76, BH = 46;
  const whites = [];
  for (let m = lo; m <= hi; m++) if (![1, 3, 6, 8, 10].includes(pc(m))) whites.push(m);
  const xOf = new Map();
  whites.forEach((m, i) => xOf.set(m, i * W));
  let s = `<svg class="mini-piano" viewBox="0 0 ${whites.length * W} ${H + 18}" role="img" aria-label="Klawisze: ${esc(notes.map(n => n.label).join(' '))}">`;
  for (const m of whites) {
    const lit = on.has(m), x = xOf.get(m);
    s += `<rect x="${x + 0.5}" y="0.5" width="${W - 1}" height="${H}" rx="2.5" class="wk${lit ? ' lit' : ''}${diff.has(m) ? ' alt' : ''}"/>`;
    if (lit) s += `<text x="${x + W / 2}" y="${H - 8}" class="kl">${esc(on.get(m))}</text>`;
  }
  for (let m = lo; m <= hi; m++) {
    if (![1, 3, 6, 8, 10].includes(pc(m))) continue;
    const x = xOf.get(m - 1) + W - 6, lit = on.has(m);
    s += `<rect x="${x}" y="0" width="12" height="${BH}" rx="2" class="bk${lit ? ' lit' : ''}${diff.has(m) ? ' alt' : ''}"/>`;
    if (lit) s += `<text x="${x + 6}" y="${H + 14}" class="kl below">${esc(on.get(m))}</text>`;
  }
  return s + '</svg>';
}

// ───────────── symbol akordu jako „pojęcie” ─────────────
function chordEntry(sym) {
  const m = sym.match(/^([A-G])(♭|♯)?(.*?)(?:\/([A-G](?:♭|♯)?))?$/u);
  const rootPc = pc(LET[m[1]] + (m[2] === '♭' ? -1 : m[2] === '♯' ? 1 : 0));
  const qs = m[3] || '';
  const t = qualityBySymbol(qs === '+' ? 'aug' : qs);
  if (!t) return null;
  const sp = spellChord(rootPc, t.all, m[2] === '♯' ? 'sharp' : 'flat');
  let base = 48 + rootPc;
  if (base < 53) base += 12;
  const notes = t.all.filter(d => t.req.includes(d) || d === '5').map(d => {
    const tone = sp.tones.find(x => x.deg === d);
    const semi = { '1': 0, '♭9': 13, '9': 14, '♯9': 15, '2': 2, '♭3': 3, '3': 4, '4': 5, '11': 17, '♯11': 18, '♭5': 6, '5': 7, '♯5': 8, '♭13': 20, '♭6': 8, '6': 9, '13': 21, '𝄫7': 9, '♭7': 10, '7': 11 }[d];
    return { midi: base + semi, label: Math.abs(tone.sp.acc) < 2 ? fmt(tone.sp) : fmt(tone.sp) };
  }).sort((a, b) => a.midi - b.midi);
  if (m[4]) {
    const bp = pc(LET[m[4][0]] + (m[4][1] === '♭' ? -1 : m[4][1] === '♯' ? 1 : 0));
    let b = 36 + bp; if (b >= 48) b -= 12;
    notes.unshift({ midi: b, label: m[4] });
  }
  const typeId = { maj7: 'akord-maj7', '7': 'akord-dominantowy', m7: 'akord-m7', 'm7♭5': 'akord-polzmniejszony', dim7: 'akord-zmniejszony-septymowy', dim: 'akord-zmniejszony', aug: 'akord-zwiekszony', '': 'akord-durowy', m: 'akord-molowy', mMaj7: 'akord-mmaj7', '6': 'akord-6', m6: 'akord-6', '6/9': 'akord-6', sus2: 'sus', sus4: 'sus', '9sus4': 'sus', '7sus4': 'sus', add9: 'add9' }[t.q] || (/♭|♯|alt/.test(t.q) ? 'alteracje' : 'akord-9');
  return { sym, title: sym, sub: t.pl, notes, typeId, names: notes.map(n => n.label).join(' – ') };
}

// ───────────── okno definicji z historią ─────────────
let pop = null, stack = [], originEl = null, originLabel = 'Lekcja', opts = { play: () => {}, openLesson: () => {} };
export function setupTerms(o) {
  opts = { ...opts, ...o };
  pop = document.createElement('aside');
  pop.id = 'termPop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-modal', 'false');
  pop.setAttribute('aria-labelledby', 'termTitle');
  pop.hidden = true;
  document.body.appendChild(pop);
  document.addEventListener('click', e => {
    const b = e.target.closest('.term');
    if (b) {
      e.preventDefault();
      const inPop = pop.contains(b);
      const entry = b.dataset.term ? { type: 'term', id: b.dataset.term } : { type: 'chord', sym: b.dataset.chord };
      if (inPop) push(entry);
      else open(entry, b);
      return;
    }
    if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('#keys, #roll, #dock, dialog')) close();
  });
  pop.addEventListener('click', e => {
    const a = e.target.closest('[data-pop]');
    if (!a) return;
    const act = a.dataset.pop;
    if (act === 'back') back();
    else if (act === 'close') close();
    else if (act === 'crumb') { stack = stack.slice(0, +a.dataset.i + 1); render(); }
    else if (act === 'more') { stack.at(-1).more = !stack.at(-1).more; render(); }
    else if (act === 'play') playEntry(a.dataset.mode, a.dataset.set);
    else if (act === 'show') { stack.at(-1).set = a.dataset.set; render(); playEntry('chord', a.dataset.set); }
    else if (act === 'lesson') { close(); opts.openLesson(+a.dataset.id); }
  });
  pop.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if ((e.key === 'ArrowLeft' && e.altKey) || (e.key === 'Backspace' && !/INPUT|TEXTAREA/.test(e.target.tagName))) { e.preventDefault(); back(); }
  });
  window.addEventListener('resize', () => { if (!pop.hidden) place(); });
  setupTip();
}

// ───────────── dymek po najechaniu (ok. 0,2 s) – tylko definicja ─────────────
export const TIP_DELAY = 200;
let tip = null, tipFor = null, tipTimer = 0;
function tipText(b) {
  if (b.dataset.term) return TERM_BY_ID.get(b.dataset.term)?.simple || '';
  const c = chordEntry(b.dataset.chord);
  return c ? `${c.sub}: ${c.names}` : '';
}
function hideTip() { clearTimeout(tipTimer); tipFor = null; if (tip) tip.hidden = true; }
function showTip(b) {
  const text = tipText(b);
  if (!text || !document.contains(b)) return;
  tip.textContent = text;
  tip.hidden = false;
  const r = b.getBoundingClientRect();
  const w = Math.min(320, innerWidth - 24);
  tip.style.maxWidth = w + 'px';
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  tip.style.left = Math.min(Math.max(12, r.left + r.width / 2 - tw / 2), innerWidth - tw - 12) + 'px';
  tip.style.top = (r.top - th - 8 >= 8 ? r.top - th - 8 : r.bottom + 8) + 'px';
}
function setupTip() {
  tip = document.createElement('div');
  tip.id = 'termTip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.appendChild(tip);
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const b = e.target.closest?.('.term');
    if (!b || b === tipFor) return;
    hideTip();
    tipFor = b;
    tipTimer = setTimeout(() => { if (tipFor === b) showTip(b); }, TIP_DELAY);
  });
  document.addEventListener('pointerout', e => {
    if (!tipFor) return;
    const to = e.relatedTarget;
    if (to && tipFor.contains(to)) return;
    if (e.target.closest?.('.term') === tipFor) hideTip();
  });
  document.addEventListener('pointerdown', hideTip, true);
  document.addEventListener('scroll', hideTip, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
}

function open(entry, anchor) {
  originEl = anchor;
  originLabel = anchor.closest('[data-origin]')?.dataset.origin || 'Lekcja';
  stack = [entry];
  render();
  pop.hidden = false;
  place();
  requestAnimationFrame(() => pop.querySelector('#termTitle')?.focus());
}
function push(entry) { stack.push(entry); render(); pop.querySelector('#termTitle')?.focus(); }
function back() { if (stack.length > 1) { stack.pop(); render(); pop.querySelector('#termTitle')?.focus(); } else close(); }
export function close() {
  if (!pop || pop.hidden) return;
  pop.hidden = true;
  stack = [];
  if (originEl && document.contains(originEl)) originEl.focus({ preventScroll: true });
  originEl = null;
}
export function isOpen() { return pop && !pop.hidden; }
export function openTerm(id, anchor) { open({ type: 'term', id }, anchor || document.activeElement); }

function place() {
  if (!originEl || !document.contains(originEl)) { pop.style.left = '50%'; pop.style.top = '80px'; pop.style.transform = 'translateX(-50%)'; return; }
  pop.style.transform = '';
  const r = originEl.getBoundingClientRect();
  const w = Math.min(440, innerWidth - 32);
  pop.style.width = w + 'px';
  const left = Math.min(Math.max(16, r.left), innerWidth - w - 16);
  pop.style.left = left + 'px';
  const dock = document.getElementById('dock')?.getBoundingClientRect().top ?? innerHeight;
  const h = pop.offsetHeight;
  const below = r.bottom + 8, above = r.top - 8 - h;
  pop.style.top = (below + h <= dock - 8 || above < 56 ? Math.max(56, Math.min(below, dock - h - 8)) : above) + 'px';
}

function entryData(e) {
  if (e.type === 'chord') {
    const c = chordEntry(e.sym);
    return c ? { title: c.title, sub: c.sub, kind: 'chord', c } : { title: e.sym, sub: 'symbol akordu', kind: 'unknown' };
  }
  const t = TERM_BY_ID.get(e.id);
  return { title: t.pl, sub: [t.en, ...t.abbr].filter(Boolean).join(' · '), kind: 'term', t };
}

function playEntry(mode, set) {
  const e = stack.at(-1);
  const d = entryData(e);
  let notes = d.kind === 'chord' ? d.c.notes : parseNotes(set === 'b' ? d.t.compare : d.t.piano);
  if (!notes.length) return;
  const midis = notes.map(n => n.midi);
  opts.play(mode === 'seq' ? midis.map(m => [m]) : [midis], { melodic: mode === 'seq' });
}

/** Treść wpisu – wspólna dla okna definicji i strony Słownika. */
export function entryHtml(e, { full = false } = {}) {
  const d = entryData(e);
  if (d.kind === 'unknown') return `<p>Brak opisu tego symbolu.</p>`;
  if (d.kind === 'chord') {
    const c = d.c;
    const t = TERM_BY_ID.get(c.typeId);
    return `<p class="pop-simple">Akord ${esc(c.sym)} składa się z dźwięków ${c.notes.map(n => esc(n.label)).join(', ')}. Rodzaj: ${esc(c.sub)}.</p>
      ${miniPiano(c.notes)}
      <div class="pop-actions"><button type="button" class="btn small" data-pop="play" data-mode="seq">Posłuchaj kolejno</button><button type="button" class="btn small" data-pop="play" data-mode="chord">Posłuchaj razem</button></div>
      <p class="pop-label">Rodzaj akordu</p><p>${linkify(t.simple)}</p><p><button type="button" class="btn small term" data-term="${t.id}">Więcej o: ${esc(t.pl)}</button></p>`;
  }
  const t = d.t;
  const notes = parseNotes(t.piano), cmp = parseNotes(t.compare);
  const set = e.set || 'a';
  const shown = set === 'b' && cmp.length ? cmp : notes;
  const seen = new Set();
  const showMore = full || e.more;
  const lessons = lessonsFor(t.id);
  return `<p class="pop-simple">${linkify(t.simple, { exclude: t.id, seen })}</p>
    ${cmp.length ? `<div class="pop-sets"><button type="button" class="seg${set === 'a' ? ' on' : ''}" data-pop="show" data-set="a">${esc(notes.map(n => n.label).join(' '))}</button><button type="button" class="seg${set === 'b' ? ' on' : ''}" data-pop="show" data-set="b">${esc(cmp.map(n => n.label).join(' '))}</button></div>` : ''}
    ${miniPiano(shown, { compare: set === 'b' ? notes : cmp })}
    ${notes.length ? `<div class="pop-actions">${t.play !== 'chord' ? `<button type="button" class="btn small" data-pop="play" data-mode="seq" data-set="${set}">Posłuchaj kolejno</button>` : ''}${t.play !== 'seq' && shown.length > 1 ? `<button type="button" class="btn small" data-pop="play" data-mode="chord" data-set="${set}">Posłuchaj razem</button>` : ''}</div>` : ''}
    <p class="pop-label">Przykład</p><p>${linkify(t.example, { exclude: t.id, seen })}</p>
    ${showMore ? `<p class="pop-label">Dokładniej</p><p>${linkify(t.more, { exclude: t.id, seen })}</p>` : ''}
    <p class="pop-label">Gdzie to spotkasz</p><p>${linkify(t.usage, { exclude: t.id, seen })}</p>
    ${t.related.length ? `<p class="pop-label">Powiązane pojęcia</p><p class="related">${t.related.map(r => `<button type="button" class="term" data-term="${r}">${esc(TERM_BY_ID.get(r).pl)}</button>`).join('<span class="sep">·</span>')}</p>` : ''}
    ${lessons.length ? `<p class="pop-label">W lekcjach</p><p class="related">${lessons.map(i => `<button type="button" class="lessonlink" data-pop="lesson" data-id="${i}">${String(i + 1).padStart(2, '0')} ${esc(LESSONS[i].title)}</button>`).join('')}</p>` : ''}`;
}

function render() {
  const e = stack.at(-1);
  const d = entryData(e);
  const crumbs = [originLabel, ...stack.map(x => entryData(x).title)];
  pop.innerHTML = `<div class="pop-head">
      ${stack.length > 1 ? `<button type="button" class="icon-btn" data-pop="back" aria-label="Wstecz (Alt+←)">${ICON.back}</button>` : ''}
      <nav class="crumbs" aria-label="Historia">${crumbs.map((c, i) => i === 0 ? `<span>${esc(c)}</span>` : i === crumbs.length - 1 ? `<span aria-current="true">${esc(c)}</span>` : `<button type="button" data-pop="crumb" data-i="${i - 1}">${esc(c)}</button>`).join('<span class="sep">›</span>')}</nav>
      <button type="button" class="icon-btn" data-pop="close" aria-label="Zamknij (Esc)">${ICON.x}</button></div>
    <h3 id="termTitle" tabindex="-1">${esc(d.title)}</h3>
    ${d.sub ? `<p class="pop-sub">${esc(d.sub)}</p>` : ''}
    <div class="pop-body">${entryHtml(e)}</div>
    <div class="pop-foot">${d.kind === 'term' ? `<button type="button" class="btn small ghost" data-pop="more">${e.more ? 'Mniej' : 'Dokładniej'}</button>` : '<span></span>'}<button type="button" class="btn small primary" data-pop="close">Rozumiem</button></div>`;
  place();
}

export const ICON = {
  back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
};

// ───────────── strona Słownika ─────────────
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/♭/g, 'b').replace(/♯/g, '#').replace(/[–—]/g, '-');
const searchIndex = TERMS.map(t => ({ t, hay: norm([t.pl, t.en, ...t.abbr, ...t.alias, ...t.match].join(' | ')) }));
export function searchTerms(q, cat = '') {
  const n = norm(q.trim());
  let r = searchIndex.filter(x => (!cat || x.t.cat === cat) && (!n || x.hay.includes(n)));
  if (n) r.sort((a, b) => (norm(a.t.pl).startsWith(n) ? 0 : 1) - (norm(b.t.pl).startsWith(n) ? 0 : 1) || a.t.pl.localeCompare(b.t.pl, 'pl'));
  else r.sort((a, b) => a.t.pl.localeCompare(b.t.pl, 'pl'));
  return r.map(x => x.t);
}
export { CATEGORIES, TERMS, TERM_BY_ID };
