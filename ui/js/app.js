// Blue Hour 2.0 – interfejs. Silnik audio/MIDI jest natywny (Rust); tu: nauka, ocena, widoki.
import { api, on, native } from './engine.js';
import { Keys } from './keyboard.js';
import { identify, qualityBySymbol } from './chords.js';
import { grade, Attempt, speller, explainWrong } from './grader.js';
import { linkify, findTerms, setupTerms, close as closeTerm, isOpen as termOpen, entryHtml, searchTerms, CATEGORIES, TERM_BY_ID, TERMS, ICON } from './terms.js';
import { LESSONS, GROUPS, TRACKS, trackSeq, WORDS, LEVELS } from './lessons.js';
import * as C from './course.js';
import { pc, CIRCLE, keyInfo, spellChord, fmt, setPolishNames, defaultSpell, nameWithOctave } from './theory.js';
import { PART, targetNotes, trans, demoPattern, bandPattern, clickPattern, rhythmPattern, takeToEvents, gradeRhythm, analyzeTake, writeMidi, chordMarkers } from './music.js';

const $ = id => document.getElementById(id);
// ikony: lucide (ISC), 16 px, kreska 1,5
const svg = d => `<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  check: svg('<path d="M20 6 9 17l-5-5"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  circle: svg('<circle cx="12" cy="12" r="8"/>'),
  half: svg('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>'),
  done: svg('<circle cx="12" cy="12" r="8"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
  star: svg('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>'),
  exam: svg('<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M9 12l2 2 4-4"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  sidebar: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'),
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ───────────────────────── stan ─────────────────────────
let P = C.emptyProgress();
const DEFAULT_SETTINGS = {
  audio: null, midi: null, channel: 0, instrument: 0,
  gains: { instrument: 0.8, metronome: 0.5, band: 0.6, master: 0.9 },
  monitorExternal: false, polishNames: false, hideReadoutInExam: true, full88: false,
  octave: 60, sessionMinutes: 20, namesSeen: false, swing: 0.62,
};
let S = structuredClone(DEFAULT_SETTINGS);
let view = 'learn';
let L = null; // aktywne zadanie (lekcja / powtórka / egzamin)
let parkedL = null; // lekcja odłożona na czas innego widoku – wraca z etapem i postępem
function parkLesson() { if (L && L.mode === 'lesson' && !L.daily) parkedL = L; L = null; }
let EX = null; // egzamin
let D = null; // sesja dnia
const J = { track: 0, k: 0, bpm: 120, swing: 0.62, click: false, countIn: true, loop: true, mute: {}, hint: false, playing: false, recording: false, take: [], takeInfo: null, pattern: null, report: null, final: null, lastAbs: 0, lastT: 0 };
let demoPat = null;
let latch = false;
const pressed = new Set(), pedalHeld = new Set();
let sustain = false;
let saveTimer = null;
let audioSt = null, midiSt = null;
let sessionStart = Date.now();

function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => api.saveState(JSON.stringify(P), JSON.stringify(S)).catch(e => toast('Nie udało się zapisać: ' + e)), 400);
}
function toast(t, ms = 2600) {
  const el = $('toast'); el.textContent = t; el.classList.add('show');
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), ms);
}

// ───────────────────────── klawiatura ─────────────────────────
const keys = new Keys($('roll'), $('keys'), {
  onDown: (n, v) => { if (latch) { pressed.has(n) ? api.noteOff(n) : api.noteOn(n, v); } else api.noteOn(n, v); },
  onUp: n => { if (!latch) api.noteOff(n); },
});

const LETTERS = 'awsedftgyhujkolp';
const downKeys = {};
window.addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || $('modal').open || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
  const c = e.key.toLowerCase();
  if (c === ' ') { e.preventDefault(); api.sustain(true); return; }
  if (c === 'z' || c === 'x') { S.octave = Math.min(84, Math.max(24, S.octave + (c === 'x' ? 12 : -12))); updateKbdInfo(); save(); return; }
  if (c === 'escape') { if (termOpen()) { closeTerm(); return; } stopAll(); return; }
  const i = LETTERS.indexOf(c);
  if (i >= 0 && c.length === 1) {
    const n = S.octave + i;
    downKeys[e.code] = n;
    if (latch) { pressed.has(n) ? api.noteOff(n) : api.noteOn(n, 90); } else api.noteOn(n, 90);
  }
});
window.addEventListener('keyup', e => {
  if (e.key === ' ') { api.sustain(false); return; }
  const n = downKeys[e.code];
  if (n !== undefined) { delete downKeys[e.code]; if (!latch) api.noteOff(n); }
});
window.addEventListener('blur', () => { for (const k in downKeys) { api.noteOff(downKeys[k]); delete downKeys[k]; } });

function updateKbdInfo() {
  const o = S.octave;
  $('kbdInfo').innerHTML = `Klawiatura komputera: <kbd>A</kbd>…<kbd>K</kbd> od ${nameWithOctave(o, defaultSpell(o))} · <kbd>Z</kbd>/<kbd>X</kbd> oktawa · <kbd>Spacja</kbd> pedał · C4 = środkowe C`;
}

// ───────────────────────── wejście użytkownika ─────────────────────────
on('note', e => {
  if (e.on) userDown(e.note, e.vel, e);
  else userUp(e.note, e);
});
on('sustain', e => {
  sustain = e.on;
  if (!e.on) { pedalHeld.clear(); keys.pedal = new Set(); readout.update(); }
  record({ type: 'sus', vel: e.on ? 127 : 0, t: e.t, beat: e.beat });
});
on('allNotesOff', () => { pressed.clear(); pedalHeld.clear(); sustain = false; syncKeys(); readout.reset(); L?.attempt?.reset(); });

function syncKeys() { keys.pressed = new Set(pressed); keys.pedal = new Set(pedalHeld); keys.autoRange(); keys.dirty = true; }

function userDown(n, vel, e) {
  if (pressed.has(n)) return;
  pressed.add(n); pedalHeld.delete(n);
  keys.noteOn(n); syncKeys();
  readout.down(n);
  record({ type: 'on', note: n, vel, t: e.t, beat: e.beat });
  if (rhythmCapture) rhythmCapture.push({ note: n, beat: e.beat, t: e.t });
  if (placementCapture) placementCapture(n, true);
  taskDown(n);
}
function userUp(n, e) {
  if (!pressed.has(n)) return;
  pressed.delete(n);
  if (sustain) pedalHeld.add(n);
  keys.noteOff(n); syncKeys();
  readout.up(n);
  record({ type: 'off', note: n, vel: 0, t: e.t, beat: e.beat });
  if (placementCapture) placementCapture(n, false);
  taskUp(n);
}

// ───────────────────────── odczyt akordu ─────────────────────────
const readout = {
  grip: [], adding: true, timer: null, lastTimer: null, hidden: false,
  reset() { this.grip = []; this.adding = true; clearTimeout(this.lastTimer); this.render([], ''); },
  down() { this.adding = true; clearTimeout(this.lastTimer); this.schedule(); },
  up() {
    // przy puszczaniu nie pokazuj przypadkowych częściowych układów
    this.adding = false;
    this.schedule();
  },
  update() { this.schedule(); },
  schedule() { if (this.timer) return; this.timer = setTimeout(() => { this.timer = null; this.compute(); }, 28); },
  compute() {
    const hold = [...pressed].sort((a, b) => a - b);
    if (this.adding && hold.length) {
      if (new Set(hold.map(pc)).size >= 3) this.grip = hold.slice();
      this.render(hold, '');
      return;
    }
    if (hold.length && !this.adding) { if (this.grip.length) return; this.render(hold, ''); return; }
    if (pedalHeld.size) { this.render([...pedalHeld].sort((a, b) => a - b), 'Pedał'); return; }
    if (this.grip.length) {
      const g = this.grip; this.grip = [];
      this.render(g, 'Ostatni');
      clearTimeout(this.lastTimer);
      this.lastTimer = setTimeout(() => { if (!pressed.size && !pedalHeld.size) this.render([], ''); }, 1800);
      return;
    }
    if (!hold.length) this.render([], '');
  },
  render(notes, prefix) {
    const box = $('playBox');
    box.classList.toggle('last', prefix === 'Ostatni');
    const hide = this.hidden;
    box.classList.toggle('hidden', hide);
    $('playLabel').textContent = prefix ? `Grasz · ${prefix.toLowerCase()}` : 'Grasz';
    if (hide) {
      $('playSym').textContent = notes.length ? `${notes.length} dźw.` : '—';
      $('playDetail').textContent = 'Odczyt ukryty podczas egzaminu';
      $('playNotes').textContent = ''; $('playAlt').textContent = '';
      return;
    }
    const k = L ? L.k : view === 'jam' ? J.k : 0;
    const r = identify(notes, { pref: keyInfo(k).pref });
    $('playSym').textContent = r.label + (r.labelAlt ? '' : '');
    let detail = r.detail;
    if (r.kind === 'chord' && r.labelAlt) detail = `${r.labelAlt} · ${detail}`;
    if (r.kind === 'chord') detail += ` · bas ${r.bass}`;
    $('playDetail').textContent = detail;
    $('playNotes').textContent = r.notes.map(x => x.name).join(' ') + (r.theoretical?.length ? `  (${r.theoretical.join(', ')})` : '');
    $('playAlt').textContent = r.reason ? r.reason : r.alternatives?.length ? 'Także: ' + r.alternatives.map(a => a.symbol + (a.rootless ? ' (bez prymy)' : '')).join(' · ') : '';
    if (!notes.length) $('playDetail').textContent = 'Zagraj akord';
  },
};

// ───────────────────────── nagrywanie (jam / swobodna gra) ─────────────────────────
function record(ev) {
  if (!J.recording) return;
  let beat = ev.beat;
  if (beat != null && J.pattern) {
    const p = J.pattern;
    if (p.looping) {
      const Lb = p.length - p.loop_start;
      const est = J.lastT ? J.lastAbs + (ev.t - J.lastT) * J.bpm / 60000 : beat;
      if (beat >= p.loop_start - 0.5) { const n = Math.round((est - beat) / Lb); beat = beat + Math.max(0, n) * Lb; }
    }
    J.lastAbs = beat; J.lastT = ev.t;
  }
  J.take.push({ ...ev, beat });
}

// ───────────────────────── nazwy i symbole ─────────────────────────
const stepQ = s => (s.q === '/3' || s.q === '/5' ? '' : s.q);
function rootName(s, k) {
  const t = qualityBySymbol(stepQ(s));
  const sp = spellChord(pc(s.r + k), t ? t.all : ['1'], keyInfo(k).pref);
  return fmt(sp.root);
}
function symbolOf(s, k, lesson, { showBass = false } = {}) {
  const nm = speller(pc(s.r + k), stepQ(s), k);
  let sym = rootName(s, k) + stepQ(s);
  const notes = targetNotes(s, k);
  if (s.q === '/3' || s.q === '/5' || (showBass && pc(Math.min(...notes)) !== pc(s.r + k))) sym += '/' + nm(Math.min(...notes));
  return sym;
}
const keyName = k => keyInfo(k).name;

// ───────────────────────── widoki ─────────────────────────
const main = $('main');
function setView(v) {
  view = v;
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  render();
}
let learnScroll = 0;
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => {
  if (view === 'learn') learnScroll = main.scrollTop;
  stopAll();
  if (b.dataset.view === 'learn') {
    // wracamy do tej samej lekcji, etapu, rundy i miejsca na stronie
    if (!L && parkedL) L = parkedL;
    parkedL = null;
    if (L && L.mode === 'lesson' && !L.daily && L.id === (P.current ?? 0)) { newAttempt(); setView('learn'); main.scrollTop = learnScroll; }
    else openLesson(P.current ?? 0);
  }
  else if (b.dataset.view === 'daily') openDaily();
  else if (b.dataset.view === 'jam') openJam();
  else if (b.dataset.view === 'dict') openDictView();
  else openFree();
});

function render() {
  readout.hidden = view === 'exam' && S.hideReadoutInExam;
  readout.compute();
  renderSide();
  if (view === 'learn' || view === 'review') renderLesson();
  else if (view === 'exam') renderExam();
  else if (view === 'daily') renderDaily();
  else if (view === 'jam') renderJam();
  else if (view === 'free') renderFree();
  else if (view === 'dict') renderDict();
  document.body.classList.toggle('focus', !!L && view === 'learn' && (L.stage === 'exercise' || L.stage === 'check') && !sideOpen);
  updateTarget();
}

// ───────────── panel boczny ─────────────
let sideOpen = false; // w trybie skupienia (ćwiczenie, sprawdzian) panel jest zwinięty, chyba że go otworzysz
function renderSide() {
  const done = LESSONS.filter(l => C.isDone(P, l.id)).length;
  const curG = L ? LESSONS[L.id].g : LESSONS[P.current || 0].g;
  const exams = Object.values(P.exams).filter(e => e.passed).length;
  let h = `<div class="side-head"><p class="side-title">Kurs</p><p class="side-meta"><span class="mono">${done}/52</span> lekcji · <span class="mono">${exams}/13</span> egzaminów</p>
    <div class="bar"><i style="width:${(done / 52 * 100).toFixed(1)}%"></i></div><p class="side-meta">Poziom: ${esc(C.levelOf(P).name)}</p></div>`;
  for (const g of GROUPS) {
    const open = C.groupOpen(P, g.id), pass = C.passed(P, g.id);
    const n = g.ids.filter(i => C.isDone(P, i)).length;
    h += `<details class="mod ${open ? '' : 'locked'}" ${g.id === curG ? 'open' : ''}><summary><span class="n mono">${String(g.id + 1).padStart(2, '0')}</span><span class="t">${esc(g.t)}</span><span class="st">${pass ? ICONS.check : open ? `<span class="mono">${n}/4</span>` : ICONS.lock}</span></summary><div class="items">`;
    for (const id of g.ids) {
      const m = C.mastery(P, id);
      const ic = [ICONS.circle, ICONS.half, ICONS.done, ICONS.star][m.level];
      const cur = L && L.id === id && (view === 'learn' || view === 'review');
      h += `<button type="button" class="item ${cur ? 'current' : ''} m${m.level}" data-act="lesson" data-id="${id}" ${open ? '' : 'disabled'} title="${esc(m.label)}">${ic}<span class="mono num">${String(id + 1).padStart(2, '0')}</span><span class="t">${esc(LESSONS[id].title)}</span></button>`;
    }
    const ready = C.groupReady(P, g.id);
    h += `<button type="button" class="item exam" data-act="exam" data-g="${g.id}" ${open && (ready || pass) ? '' : 'disabled'} title="${ready || pass ? '' : 'Zalicz wszystkie lekcje modułu'}">${ICONS.exam}<span class="mono num"></span><span class="t">Egzamin${pass ? ' · zdany' : ''}</span></button></div></details>`;
  }
  $('side').innerHTML = h;
}
$('sideToggle').onclick = () => { const f = document.body.classList.toggle('focus'); sideOpen = !f; };

// ───────────── lekcja ─────────────
// Etapy: 01 Teoria → 02 Przykład → 03 Ćwiczenie (runda z podpowiedziami + z pamięci) → 04 Sprawdź się
// (inna tonacja bez podpowiedzi, rozpoznanie ze słuchu, podsumowanie). Zapis postępu bez zmian:
// fazy guided / memory / transpose (course.js).
const STAGES = [['theory', 'Teoria'], ['example', 'Przykład'], ['exercise', 'Ćwiczenie'], ['check', 'Sprawdź się']];

function openLesson(id, opts = {}) {
  stopAll();
  const l = LESSONS[id];
  if (!C.groupOpen(P, l.g) && !opts.force) { toast('Ten moduł otworzy się po zdaniu poprzedniego egzaminu'); return; }
  P.current = id; save(); parkedL = null;
  L = { id, k: opts.k ?? 0, stage: opts.stage || 'theory', phase: 'listen', pos: 0, errors: 0, mode: opts.mode || 'lesson', hintsShown: true, usedHints: false, msg: '', bad: false, daily: opts.daily || null, ear: null, showNotes: [], visited: new Set(['theory']), part: null };
  if (L.mode === 'review') { L.phase = 'review'; L.stage = 'check'; L.hintsShown = false; }
  if (opts.stage) setStage(opts.stage, { silent: true });
  view = L.mode === 'review' ? 'review' : 'learn';
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('active', b.dataset.view === (L.daily ? 'daily' : 'learn')));
  newAttempt();
  render();
  main.scrollTop = 0;
}

// przejście między etapami – stan ćwiczenia (krok, błędy, runda) zostaje
function setStage(stage, { silent = false } = {}) {
  if (!L) return;
  stopDemo();
  L.stage = stage;
  L.visited.add(stage);
  L.showNotes = [];
  if (stage === 'exercise' && !['guided', 'memory'].includes(L.phase)) {
    const ph = P.lessons[L.id]?.phases || {};
    L.phase = ph.guided && !ph.memory ? 'memory' : 'guided';
    L.hintsShown = L.phase === 'guided';
    L.pos = 0; L.errors = 0; L.msg = ''; L.bad = false; L.usedHints = false;
  }
  if (stage === 'check' && L.mode !== 'review' && !['transpose', 'ear', 'summary'].includes(L.phase)) {
    L.phase = 'transpose';
    if (!L.checkKey) L.checkKey = C.weakKey(P, L.id, L.k);
    L.k = L.checkKey;
    L.pos = 0; L.errors = 0; L.msg = ''; L.bad = false; L.hintsShown = false;
  }
  if ((stage === 'theory' || stage === 'example') && ['transpose', 'ear', 'summary'].includes(L.phase)) {
    // wracamy do treści – sprawdzian zostaje przerwany, kolejne wejście zacznie go od nowa
    L.phase = 'listen'; L.k = L.baseK ?? L.k;
  }
  if (stage !== 'check') L.baseK = L.k;
  document.body.classList.toggle('focus', (stage === 'exercise' || stage === 'check') && !sideOpen);
  newAttempt();
  if (!silent) { render(); main.scrollTop = 0; }
}

function seq() { return LESSONS[L.id].seq; }
function step() { return seq()[L.pos]; }
function target() { return L.pos < seq().length ? targetNotes(step(), L.k) : []; }
const gradingActive = () => L && (['guided', 'memory', 'transpose', 'review'].includes(L.phase) || L.mode === 'exam');
function hintsOn() { return !!L && L.mode !== 'exam' && L.stage === 'exercise' && L.hintsShown; }

function newAttempt() {
  if (!L) return;
  L.attempt?.reset();
  const t = target();
  if (!t.length || !gradingActive()) { L.attempt = null; updateTarget(); return; }
  const l = LESSONS[L.id];
  const need = l.grade === 'exact' || l.grade === 'inversion' ? new Set(t).size : new Set(t.map(pc)).size;
  const settle = L.mode === 'exam' ? 70 : [150, 120, 100, 80][P.profile.tech ?? 1];
  L.attempt = new Attempt({ need, settleMs: settle, onVerdict: (notes, info) => verdict(notes, info) });
  updateTarget();
}

function ctx() {
  const s = step();
  return { rootPc: pc(s.r + L.k), q: stepQ(s), keyPc: L.k, hints: L.mode !== 'exam' && L.phase !== 'transpose' };
}

function taskDown(n) {
  if (!L || view === 'jam' || view === 'free' || view === 'dict' || (view === 'daily' && !L)) return;
  if (!gradingActive() || L.done || L.rhythmRunning || L.ear) return;
  const l = LESSONS[L.id];
  if (l.kind === 'line' || l.grade === 'line') { verdict([n], { first: true, why: 'note' }); return; }
  if (!latch) L.attempt?.down(n);
}
function taskUp(n) {
  if (!L || !L.attempt || latch) return;
  if (!gradingActive() || L.ear || L.rhythmRunning) return;
  if (LESSONS[L.id].kind === 'line') return;
  L.attempt.up(n);
}

function verdict(notes, info) {
  if (!L || L.pos >= seq().length) return { ok: true };
  const l = LESSONS[L.id];
  const r = grade(notes, target(), l.grade, ctx());
  if (r.empty) return r;
  if (r.ok) stepOk(); else {
    if (L.phase === 'transpose' || L.mode === 'review') {
      const what = l.kind === 'line' ? '' : `Grasz ${identify(notes, { pref: keyInfo(L.k).pref }).label}. `;
      r.message = what + explainWrong(notes, target(), pc(step().r + L.k), l.grade);
    }
    stepWrong(r, info.first);
  }
  return r;
}

function stepOk() {
  L.pos++;
  L.msg = L.mode === 'exam' ? 'Dobrze' : L.pos >= seq().length ? 'Dobrze' : `Dobrze – krok ${L.pos} z ${seq().length}`; L.bad = false;
  if (L.pos >= seq().length) { phaseDone(); return; }
  newAttempt();
  renderTaskOnly();
}

function stepWrong(r, first) {
  if (first) {
    L.errors++;
    if (L.mode === 'exam') {
      EX.errors++; EX.failed.push(L.id);
      L.msg = `Błąd ${EX.errors} z dopuszczalnych ${EX.maxErrors}`; L.bad = true;
      if (EX.errors > EX.maxErrors) { examEnd(); return; }
      renderTaskOnly(); return;
    }
  }
  if (L.mode === 'exam') return;
  L.msg = r.message || 'Spróbuj jeszcze raz'; L.bad = true;
  renderTaskOnly();
  if (r.move && L.phase === 'guided') { keys.labels.set(r.move.from, '✕'); keys.dirty = true; }
}

const earApplies = () => LESSONS[L.id].kind !== 'line' && new Set(seq().map(s => stepQ(s))).size >= 2;

function phaseDone() {
  const now = Date.now();
  if (L.mode === 'exam') { examNext(); return; }
  if (L.mode === 'review') {
    const clean = L.errors === 0;
    C.recordAttempt(P, L.id, { phase: 'review', key: L.k, ok: true, errors: L.errors, hints: false, now });
    C.scheduleReview(P, L.id, { clean, now });
    L.done = true; L.msg = clean ? 'Czysto, bez podpowiedzi. Następna powtórka za kilka dni' : `Zrobione z błędami (${L.errors}). Ta lekcja wróci szybciej`; L.bad = !clean;
    save(); render();
    if (L.daily) dailyItemDone();
    return;
  }
  if (L.phase === 'guided') {
    C.recordAttempt(P, L.id, { phase: 'guided', key: L.k, ok: true, hints: true, now });
    L.phase = 'memory'; L.hintsShown = false; L.usedHints = false;
    L.msg = 'Runda 1 zaliczona. Teraz to samo z pamięci – bez podświetlenia klawiszy';
  } else if (L.phase === 'memory') {
    C.recordAttempt(P, L.id, { phase: 'memory', key: L.k, ok: true, errors: L.errors, hints: L.usedHints, now });
    L.exerciseDone = true;
    L.msg = `Ćwiczenie zaliczone${L.errors ? ` (błędy: ${L.errors})` : ' bez błędów'}. Sprawdź się w innej tonacji`;
  } else if (L.phase === 'transpose') {
    const was = C.isDone(P, L.id);
    C.recordAttempt(P, L.id, { phase: 'transpose', key: L.k, ok: true, errors: L.errors, hints: false, now });
    L.justCompleted = !was && C.isDone(P, L.id);
    L.checkErrors = L.errors;
    L.phase = earApplies() ? 'ear' : 'summary';
    if (L.phase === 'ear') L.ear = { round: 0, ok: 0, want: null, last: null };
    L.msg = '';
    if (L.daily && L.phase === 'summary') dailyItemDone();
  }
  L.pos = 0; L.errors = 0; L.bad = false;
  C.markDay(P, 0);
  save();
  newAttempt();
  render();
}

function nextAfterLesson() {
  const l = LESSONS[L.id];
  if (C.groupReady(P, l.g) && !C.passed(P, l.g)) { openExamIntro(l.g); return; }
  const n = C.nextLesson(P);
  if (n.type === 'lesson') openLesson(n.id);
  else if (n.type === 'exam') openExamIntro(n.g);
  else openFinal();
}

function stageDone(st) {
  const ph = P.lessons[L.id]?.phases || {};
  if (st === 'theory') return L.visited.has('example') || !!ph.guided;
  if (st === 'example') return L.visited.has('exercise') || !!ph.guided;
  if (st === 'exercise') return !!(ph.guided && ph.memory);
  return !!ph.transpose;
}

function stageNav() {
  return `<nav class="stages" aria-label="Etapy lekcji">${STAGES.map(([id, t], i) => `<button type="button" class="stage ${L.stage === id ? 'now' : ''} ${stageDone(id) ? 'done' : ''}" data-act="stage" data-s="${id}" ${L.stage === id ? 'aria-current="step"' : ''}><span class="num">0${i + 1}</span>${t}${stageDone(id) && L.stage !== id ? ICONS.check : ''}</button>`).join('')}</nav>`;
}

const noteChips = (notes, mark = new Set()) => `<span class="notechips">${notes.map(n => `<span class="notechip${mark.has(n) ? ' mark' : ''}">${esc(nameOf(n))}</span>`).join('')}</span>`;
function nameOf(n) { return fmt(spellOf(n)); }
function spellOf(n, s = L && L.pos < seq().length ? step() : seq()[0]) {
  const t = qualityBySymbol(stepQ(s));
  if (!t) return defaultSpell(n, keyInfo(L.k).pref);
  const sp = spellChord(pc(s.r + L.k), t.all, keyInfo(L.k).pref);
  const f = sp.tones.find(x => x.pc === pc(n));
  return f && Math.abs(f.sp.acc) < 2 ? f.sp : defaultSpell(n, keyInfo(L.k).pref);
}
const chipsFor = (s, mark) => { const t = targetNotes(s, L.k); return `<span class="notechips">${t.map(n => `<span class="notechip${mark && mark.has(n) ? ' mark' : ''}">${esc(fmt(spellOf(n, s)))}</span>`).join('')}</span>`; };

// różnica między kolejnymi akordami: co zostaje, co się rusza
function voiceDiff(a, b) {
  const A = targetNotes(a, L.k), B = targetNotes(b, L.k);
  const keepPc = A.map(pc).filter(x => B.map(pc).includes(x));
  const movers = A.filter(n => !B.map(pc).includes(pc(n)));
  const arrivals = B.filter(n => !A.map(pc).includes(pc(n)));
  const moves = movers.map(m => {
    let best = null;
    for (const t of arrivals) { let d = pc(t - m); if (d > 6) d -= 12; if (!best || Math.abs(d) < Math.abs(best.d)) best = { t, d }; }
    return best ? `${fmt(spellOf(m, a))} → ${fmt(spellOf(best.t, b))} (${Math.abs(best.d) === 1 ? 'półton' : Math.abs(best.d) === 2 ? 'cały ton' : Math.abs(best.d) + ' półtony'} ${best.d > 0 ? 'w górę' : 'w dół'})` : `${fmt(spellOf(m, a))} znika`;
  });
  const keep = [...new Set(keepPc)].map(p => fmt(spellOf(A.find(n => pc(n) === p), a)));
  const parts = [];
  if (keep.length) parts.push(`${keep.join(', ')} ${keep.length > 1 ? 'zostają' : 'zostaje'}`);
  if (moves.length) parts.push(moves.join(', '));
  if (arrivals.length > movers.length) parts.push('dochodzi ' + arrivals.slice(movers.length).map(n => fmt(spellOf(n, b))).join(', '));
  return parts.join(' · ') || 'te same dźwięki, inny układ';
}

function renderLesson() {
  const l = LESSONS[L.id];
  const g = GROUPS[l.g];
  if (L.mode === 'review') { renderReview(); return; }
  const head = `<header class="lesson-head" data-origin="Lekcja ${l.id + 1}">
      <div class="meta"><span>Lekcja ${String(l.id + 1).padStart(2, '0')}</span><span class="sep">·</span><span>Moduł ${String(l.g + 1).padStart(2, '0')} ${esc(g.t)}</span>${L.daily ? '<span class="sep">·</span><span>sesja dnia</span>' : ''}
        <span class="push"></span>
        <label class="inline">Tonacja <select id="keySel" ${L.stage === 'check' ? 'disabled' : ''}>${CIRCLE.map(k => `<option value="${k}" ${k === L.k ? 'selected' : ''}>${keyName(k)}</option>`).join('')}</select></label>
        <label class="inline">Tempo <input id="bpmIn" type="number" min="40" max="220" value="${P.bpm}"> BPM</label></div>
      <h1>${esc(l.title)}</h1>
      <p class="learn">${linkify(l.learn)}</p>
      ${stageNav()}
    </header>`;
  let body = '';
  if (L.stage === 'theory') body = l.special === 'oneNote' ? oneNoteTheory() : theoryHtml();
  else if (L.stage === 'example') body = exampleHtml();
  else body = `<div id="taskArea">${taskAreaHtml()}</div>`;
  main.innerHTML = `<article class="lesson stage-${L.stage}" data-origin="Lekcja ${l.id + 1}">${head}<div class="stage-body">${body}</div></article>`;
  bindLessonControls();
  maybeNamesIntro();
}

function renderReview() {
  const l = LESSONS[L.id];
  main.innerHTML = `<article class="lesson stage-check" data-origin="Powtórka"><header class="lesson-head"><div class="meta"><span>Powtórka</span><span class="sep">·</span><span>Lekcja ${String(l.id + 1).padStart(2, '0')}</span><span class="sep">·</span><span>tonacja ${keyName(L.k)}</span></div>
    <h1>${esc(l.title)}</h1><p class="learn">${linkify(l.goal)}</p></header>
    <div class="stage-body"><div id="taskArea">${taskAreaHtml()}</div></div></article>`;
}

// tekst lekcji podaje przykłady od C – w innej tonacji pokaż odpowiedniki
function keyMapHtml() {
  if (!L || L.k === 0 || LESSONS[L.id].kind === 'line') return '';
  const l = LESSONS[L.id];
  const pairs = [...new Map(seq().map(s => [symbolOf(s, 0, l), symbolOf(s, L.k, l)])).entries()].filter(([a, b]) => a !== b);
  if (!pairs.length) return '';
  return `<p class="keymap">Przykłady w opisie są podane od C. W tonacji ${keyName(L.k)}: ${pairs.map(([a, b]) => `${esc(a)} → <b>${esc(b)}</b>`).join(', ')}</p>`;
}

// ── 01 Teoria ──
function theoryHtml() {
  const l = LESSONS[L.id];
  const seen = new Set();
  const distinct = [];
  const keysSeen = new Set();
  seq().forEach((s, i) => { const sym = l.kind === 'line' ? null : symbolOf(s, L.k, l); const key = sym || 'line'; if (!keysSeen.has(key)) { keysSeen.add(key); distinct.push({ s, i, sym }); } });
  const rows = l.kind === 'line'
    ? `<div class="concept-row"><div class="concept-name">Fraza</div><div class="concept-notes"><span class="notechips">${seq().map(s => `<span class="notechip">${esc(fmt(spellOf(targetNotes(s, L.k)[0], s)))}</span>`).join('')}</span></div>
        <div class="concept-act"><button type="button" class="btn" data-act="showLine">Zobacz na pianinie</button><button type="button" class="btn" data-act="demo">Posłuchaj</button></div></div>`
    : distinct.map(({ s, i, sym }) => `<div class="concept-row"><div class="concept-name"><button type="button" class="term chordsym" data-chord="${esc(sym.split('/')[0] === sym ? sym : sym)}">${esc(sym)}</button></div><div class="concept-notes">${chipsFor(s)}</div>
        <div class="concept-act"><button type="button" class="btn" data-act="showFrame" data-i="${i}">Zobacz na pianinie</button><button type="button" class="btn" data-act="demoFrame" data-i="${i}">Posłuchaj</button></div></div>`).join('');
  return `${keyMapHtml()}
    <section class="block"><h2>Po co to?</h2><p>${linkify(l.when, { seen })}</p></section>
    <section class="block"><h2>Jak to działa</h2><p>${linkify(l.plain, { seen })}</p><p>${linkify(l.desc, { seen })}</p></section>
    <section class="block"><h2>${l.kind === 'line' ? 'Dźwięki tej lekcji' : 'Akordy tej lekcji'}</h2><div class="concepts">${rows}</div>
      <p class="hint">„Zobacz na pianinie” podświetla klawisze na dole na miętowo. Możesz od razu spróbować je zagrać – w teorii nic nie jest oceniane.</p></section>
    <section class="block"><h2>W prawdziwej muzyce</h2><p>${linkify(l.apply, { seen })}</p></section>
    <div class="stage-next"><button type="button" class="btn primary large" data-act="stage" data-s="example">Przejdź do przykładu</button></div>`;
}

// lekcja wzorcowa: „maj7 kontra 7” – teoria krok po kroku
function oneNoteTheory() {
  const k = L.k, r = 60 + trans(k);
  const nm = speller(pc(r), 'maj7', k), nm7 = speller(pc(r), '7', k);
  const R = nm(r), E = nm(r + 4), G = nm(r + 7), M7 = nm(r + 11), m7 = nm7(r + 10);
  const Fk = spellChord(pc(r + 5), ['1', '3', '6'], keyInfo(k).pref);
  const F = fmt(Fk.root), A = speller(pc(r + 5), '', k)(r + 9);
  const chips = (arr, mark) => `<span class="notechips">${arr.map((x, i) => `<span class="notechip${mark === i ? ' mark' : ''}">${esc(x)}</span>`).join('')}</span>`;
  const row = (id, chipsHtml, txt) => `<div class="concept-row"><div class="concept-notes">${chipsHtml}</div><div class="concept-act"><button type="button" class="btn" data-act="oneShow" data-v="${id}">Zobacz na pianinie</button><button type="button" class="btn" data-act="oneN" data-v="${id}">Posłuchaj</button></div>${txt ? `<p class="concept-note">${txt}</p>` : ''}</div>`;
  return `${k ? `<p class="keymap">Lekcja w tonacji ${keyName(k)}: wszystkie przykłady są przeliczone od ${esc(R)}.</p>` : ''}
    <section class="block"><h2>Zacznijmy od zwykłego akordu ${esc(R)}-dur</h2>
      <p>${linkify(`Składa się on z trzech dźwięków. To ${R}-dur, czyli akord durowy: pryma, tercja wielka i kwinta.`)}</p>
      ${row('tri', chips([R, E, G]))}</section>
    <section class="block"><h2>Dodajemy czwarty dźwięk</h2>
      <p>${linkify(`Jeżeli dodamy do niego dźwięk ${M7}${M7 === 'B' ? ' (H w polskim nazewnictwie)' : ''}, otrzymamy akord ${R}maj7.`)}</p>
      ${row('maj', chips([R, E, G, M7], 3))}
      <p>${linkify(`Ten dodatkowy dźwięk znajduje się 11 półtonów powyżej prymy. Taki interwał nazywamy septymą wielką. Licząc nazwy nut od ${R}, ${M7} jest siódme – stąd „septyma”. Siódemka w nazwie nie oznacza siedmiu klawiszy.`)}</p></section>
    <section class="block"><h2>Jeden klawisz w lewo</h2>
      <p>${linkify(`Jeżeli teraz obniżymy ostatni dźwięk o jeden półton, z ${M7} do ${m7}, otrzymamy ${R}7.`)}</p>
      ${row('dom', chips([R, E, G, m7], 3))}
      <p>${linkify(`Teraz pomiędzy prymą a dodatkowym dźwiękiem jest 10 półtonów. To septyma mała. Akord ${R}7 to akord dominantowy septymowy.`)}</p></section>
    <section class="block"><h2>Porównaj</h2>
      <div class="compare2">
        <div><p class="compare-sym">${esc(R)}maj7</p>${chips([R, E, G, M7], 3)}<button type="button" class="btn" data-act="oneN" data-v="maj">Posłuchaj ${esc(R)}maj7</button></div>
        <div><p class="compare-sym">${esc(R)}7</p>${chips([R, E, G, m7], 3)}<button type="button" class="btn" data-act="oneN" data-v="dom">Posłuchaj ${esc(R)}7</button></div>
      </div>
      <p><button type="button" class="btn primary" data-act="oneN" data-v="cmp">Porównaj oba akordy</button> <span class="hint">Na klawiaturze zmienia się tylko jeden dźwięk – oznaczony w kolejnych krokach. ${esc(R)}, ${esc(E)} i ${esc(G)} zostają na miejscu.</span></p>
      <p>${linkify(`${R}maj7 brzmi spokojnie i miękko – to typowy akord „domu”, czyli toniki: na nim kończą się frazy w tonacji ${R}-dur. ${R}7 brzmi napięcie i chce iść dalej. W tonacji ${F}-dur pełni rolę dominanty: ${E} idzie o półton w górę na ${F}, a ${m7} o półton w dół na ${A}. W bluesie ten sam akord ${R}7 bywa stabilnym domem.`)}</p>
      <p><button type="button" class="btn" data-act="oneN" data-v="res">Posłuchaj ${esc(R)}7 → ${esc(F)}</button></p></section>
    <div class="stage-next"><button type="button" class="btn primary large" data-act="stage" data-s="example">Przejdź do przykładu</button></div>`;
}

// ── 02 Przykład ──
function exampleHtml() {
  const l = LESSONS[L.id];
  const seen = new Set();
  let rows;
  if (l.kind === 'line') {
    rows = `<div class="demo-row"><div class="demo-sym">Cała fraza</div><div>${`<span class="notechips">${seq().map(s => `<span class="notechip">${esc(fmt(spellOf(targetNotes(s, L.k)[0], s)))}</span>`).join('')}</span>`}</div>
      <div class="concept-act"><button type="button" class="btn" data-act="demo">Odtwórz</button><button type="button" class="btn" data-act="demoSlow">Nuta po nucie</button></div></div>`;
  } else {
    rows = seq().map((s, i) => {
      const diff = i ? `<div class="demo-diff">${esc(voiceDiff(seq()[i - 1], s))}</div>` : '';
      return `${diff}<div class="demo-row"><div class="demo-sym"><span class="num">${i + 1}</span>${esc(symbolOf(s, L.k, l))}</div><div>${chipsFor(s)}</div>
        <div class="concept-act"><button type="button" class="btn" data-act="demoFrame" data-i="${i}">Razem</button><button type="button" class="btn" data-act="demoFrameArp" data-i="${i}">Po kolei</button></div></div>`;
    }).join('');
  }
  return `${keyMapHtml()}
    <section class="block"><h2>Na co zwrócić uwagę</h2><p>${linkify(l.listen, { seen })}</p></section>
    <section class="block demo"><div class="demo-top"><button type="button" class="btn primary" data-act="demo">${demoPat ? 'Zatrzymaj' : 'Odtwórz demonstrację'}</button><button type="button" class="btn" data-act="demoArp">Wszystko po jednej nucie</button><span class="hint">Klawisze demonstracji świecą na bursztynowo i nie są oceniane.</span></div>
      <div class="demo-list">${rows}</div></section>
    <div class="stage-next"><button type="button" class="btn ghost" data-act="stage" data-s="theory">Wróć do teorii</button><button type="button" class="btn primary large" data-act="stage" data-s="exercise">Zacznij ćwiczenie</button></div>`;
}

// ── 03 Ćwiczenie / 04 Sprawdź się / powtórka ──
function bigTarget() {
  const l = LESSONS[L.id];
  if (L.pos >= seq().length) return '';
  const t = target();
  if (l.kind === 'line') {
    const shown = hintsOn();
    return `<div class="big-task"><p class="big-label">${shown ? 'Zagraj nutę' : 'Zagraj następną nutę frazy'}</p><p class="big-sym">${shown ? esc(nameOf(t[0])) : '♪'}</p><p class="big-sub">Nuta ${L.pos + 1} z ${seq().length}${shown ? '' : ' · posłuchaj, jeśli nie pamiętasz'}</p></div>`;
  }
  const sym = symbolOf(step(), L.k, l, { showBass: l.grade === 'inversion' });
  const what = { any: 'dowolny przewrót i oktawa', inversion: 'pilnuj dźwięku w basie', exact: 'dokładny układ jak w przykładzie' }[l.grade];
  return `<div class="big-task"><p class="big-label">Zagraj</p><p class="big-sym"><button type="button" class="term chordsym" data-chord="${esc(sym)}">${esc(sym)}</button></p><p class="big-sub">${what}${hintsOn() ? ` · ${noteChips(t)}` : ''}</p></div>`;
}

function progressHtml() {
  const n = seq().length;
  return `<ol class="progress" aria-label="Postęp: krok ${Math.min(L.pos + 1, n)} z ${n}">${seq().map((s, i) => `<li class="${i < L.pos ? 'done' : i === L.pos ? 'now' : ''}" title="Krok ${i + 1}"></li>`).join('')}</ol>`;
}

function taskAreaHtml() {
  const l = LESSONS[L.id];
  if (L.mode === 'review' && L.done) return `<p class="feedback ${L.bad ? 'bad' : 'ok'}">${esc(L.msg)}</p><div class="stage-next">${L.daily ? '<button type="button" class="btn primary" data-act="dailyBack">Wróć do sesji dnia</button>' : `<button type="button" class="btn primary" data-act="openLesson" data-id="${L.id}">Otwórz lekcję</button>`}</div>`;
  if (L.stage === 'check' && L.phase === 'ear') return earStageHtml();
  if (L.stage === 'check' && L.phase === 'summary') return summaryHtml();
  if (L.stage === 'exercise' && L.exerciseDone && L.phase === 'memory' && L.pos === 0 && !L.attempt?.held.size && /zaliczone/.test(L.msg)) {
    return `<p class="feedback ok">${esc(L.msg)}</p><div class="stage-next"><button type="button" class="btn ghost" data-act="exAgain">Powtórz ćwiczenie</button><button type="button" class="btn primary large" data-act="stage" data-s="check">Sprawdź się</button></div>`;
  }
  const isCheck = L.stage === 'check' || L.mode === 'review';
  const round = isCheck ? `<p class="round">${L.mode === 'review' ? 'Powtórka' : 'Sprawdzian'} · tonacja ${keyName(L.k)} · bez podpowiedzi${L.mode === 'review' ? '' : ' · potem rozpoznanie ze słuchu i podsumowanie'}</p>`
    : `<div class="round"><span>Runda ${L.phase === 'guided' ? 1 : 2} z 2 · ${L.phase === 'guided' ? 'z podpowiedziami' : 'z pamięci'}</span>
        <label class="switch"><input type="checkbox" id="hintToggle" ${L.hintsShown ? 'checked' : ''}><span>Podpowiedzi na klawiaturze</span></label></div>`;
  const rhythm = l.rhythm && L.mode !== 'exam' ? `<button type="button" class="btn" data-act="rhythm">Sprawdź rytm z klikiem</button>` : '';
  return `${round}${progressHtml()}${bigTarget()}
    <p class="feedback ${L.bad ? 'bad' : L.msg ? 'ok' : ''}" role="status" aria-live="polite">${L.msg ? esc(L.msg) : isCheck ? 'Zagraj na klawiaturze. Po błędzie zobaczysz, który składnik się nie zgadza.' : 'Zagraj na klawiaturze MIDI, myszą albo klawiaturą komputera.'}</p>
    <div class="task-actions">
      <button type="button" class="btn" data-act="demoStep">${demoPat ? 'Zatrzymaj' : l.kind === 'line' ? 'Posłuchaj frazy' : 'Posłuchaj tego kroku'}</button>
      <button type="button" class="btn ghost" data-act="restart">Od początku</button>${rhythm}
      <span class="push"></span>
      ${L.mode === 'review' ? '' : `<button type="button" class="btn ghost" data-act="stage" data-s="theory">Wróć do teorii</button>`}
    </div>`;
}

function earStageHtml() {
  const l = LESSONS[L.id];
  const opts = [...new Set(seq().map(s => symbolOf(s, L.k, l)))];
  const e = L.ear;
  if (e.round >= 3) {
    return `<p class="round">Rozpoznanie ze słuchu</p><p class="big-sym small">${e.ok} / 3</p><p class="feedback ${e.ok === 3 ? 'ok' : 'bad'}">${e.ok === 3 ? 'Wszystkie trzy rozpoznane' : `${e.last && !e.last.ok ? `Ostatnio: to był ${esc(e.last.want)}. ${esc(earWhy(e.last.want, e.last.got))} ` : ''}Wróć do przykładu i posłuchaj różnicy jeszcze raz – potem spróbuj ponownie`}</p>
      <div class="stage-next"><button type="button" class="btn ghost" data-act="earStart">Jeszcze raz</button><button type="button" class="btn primary large" data-act="toSummary">Podsumowanie</button></div>`;
  }
  return `<p class="round">Rozpoznanie ze słuchu · runda ${e.round + 1} z 3</p>
    <div class="big-task"><p class="big-label">Co słyszysz?</p><p><button type="button" class="btn primary large" data-act="earPlay">Odtwórz akord</button></p></div>
    <div class="answers">${opts.map(d => `<button type="button" class="btn answer" data-act="earAnswer" data-v="${esc(d)}">${esc(d)}</button>`).join('')}</div>
    <p class="feedback ${e.last ? (e.last.ok ? 'ok' : 'bad') : ''}">${e.last ? (e.last.ok ? 'Tak' : `To był ${esc(e.last.want)}. ${esc(earWhy(e.last.want, e.last.got))}`) : 'Klawisze się nie podświetlają – odpowiedz po samym brzmieniu.'}</p>`;
}
function earWhy(want, got) {
  const q = s => qualityBySymbol((s.match(/^[A-G](?:♭|♯)?(.*)$/) || [])[1] || '');
  const a = q(want), b = got ? q(got) : null;
  if (!a) return '';
  return b && b !== a ? `${want} to akord ${a.pl}, a ${got} to akord ${b.pl}.` : `To akord ${a.pl}.`;
}

function summaryHtml() {
  const l = LESSONS[L.id];
  const m = C.mastery(P, L.id);
  const hits = findTerms([l.title, l.plain, l.desc, l.learn].join(' ')).filter(h => h.id);
  const ids = [...new Set(hits.map(h => h.id))].slice(0, 8);
  const nextBtn = `<button type="button" class="btn primary large" data-act="next">${C.groupReady(P, l.g) && !C.passed(P, l.g) ? 'Przejdź do egzaminu modułu' : 'Następna lekcja'}</button>`;
  return `<p class="round">Podsumowanie</p>
    <h2 class="summary-title">${L.justCompleted ? 'Lekcja zaliczona' : 'Lekcja powtórzona'}</h2>
    <p class="learn">${linkify(l.goal)}</p>
    <section class="block"><h2>Pojęcia z tej lekcji</h2><p class="related">${ids.map(i => `<button type="button" class="term" data-term="${i}">${esc(TERM_BY_ID.get(i).pl)}</button>`).join('<span class="sep">·</span>')}</p></section>
    <section class="block"><h2>Twój wynik</h2><p>Sprawdzian w tonacji ${keyName(L.k)}: ${L.checkErrors ? `${L.checkErrors} ${L.checkErrors === 1 ? 'błąd' : 'błędy'}` : 'bez błędów'}${L.ear && L.ear.round >= 3 ? ` · słuch: ${L.ear.ok} z 3` : ''}. Stan lekcji: ${esc(m.label)}.</p>
      <p class="hint">${m.level < 3 ? 'Lekcja będzie „opanowana” po zagraniu bez podpowiedzi w co najmniej 3 tonacjach, w 2 różnych dniach. Powtórki w Sesji dnia zrobią to za Ciebie.' : 'Opanowana – wróci w powtórkach coraz rzadziej.'}</p></section>
    <section class="block"><h2>Zastosuj</h2><p>${linkify(l.apply)}</p></section>
    <div class="stage-next"><button type="button" class="btn ghost" data-act="exAgain">Powtórz ćwiczenie</button>${l.jam != null ? `<button type="button" class="btn" data-act="toJam" data-t="${l.jam}">Graj z podkładem: ${esc(TRACKS[l.jam].t)}</button>` : ''}${nextBtn}</div>`;
}

function renderTaskOnly() {
  if (view !== 'learn' && view !== 'review' && view !== 'exam') return;
  const ta = $('taskArea');
  if (!ta) { if (view === 'learn' && (L.stage === 'theory' || L.stage === 'example')) { updateTarget(); syncDemoButtons(); return; } render(); return; }
  ta.innerHTML = view === 'exam' ? examTaskHtml() : taskAreaHtml();
  bindTaskControls();
  updateTarget();
}
function syncDemoButtons() {
  main.querySelectorAll('[data-act="demo"]').forEach(b => { if (b.classList.contains('primary')) b.textContent = demoPat ? 'Zatrzymaj' : 'Odtwórz demonstrację'; });
}

function bindLessonControls() {
  const ks = $('keySel');
  if (ks) ks.onchange = () => { L.k = +ks.value; L.baseK = L.k; L.pos = 0; L.msg = ''; stopDemo(); newAttempt(); render(); };
  const b = $('bpmIn');
  if (b) b.onchange = () => { P.bpm = Math.min(220, Math.max(40, +b.value || 72)); save(); };
  bindTaskControls();
}
function bindTaskControls() {
  const h = $('hintToggle');
  if (h) h.onchange = () => { L.hintsShown = h.checked; if (h.checked && L.phase === 'memory') L.usedHints = true; renderTaskOnly(); };
}

function updateTarget() {
  const box = $('targetBox');
  keys.labels = new Map();
  let tgt = [], sym = '—', notes = '', show = [];
  if (L && (view === 'learn' || view === 'review' || view === 'exam') && gradingActive() && L.pos < seq().length && !L.done) {
    const l = LESSONS[L.id];
    tgt = target();
    const exam = view === 'exam';
    sym = l.kind === 'line' ? (hintsOn() ? nameOf(tgt[0]) : '♪') : exam && l.exam === 'ear' ? '♪' : symbolOf(step(), L.k, l, { showBass: l.grade === 'inversion' && !hintsOn() });
    notes = hintsOn() ? tgt.map(n => nameWithOctave(n, spellOf(n))).join(' ') : exam || L.phase === 'transpose' ? 'bez podpowiedzi' : 'z pamięci';
    if (hintsOn()) { show = tgt; tgt.forEach(n => keys.labels.set(n, fmt(spellOf(n)))); }
  } else if (L && view === 'learn' && L.showNotes.length) {
    show = L.showNotes.map(x => x.n);
    L.showNotes.forEach(x => keys.labels.set(x.n, x.label));
    sym = L.showSym || '—'; notes = 'pokazane na klawiaturze';
  } else if (view === 'jam' && J.nowChord) {
    sym = J.nowChord; notes = 'akord podkładu';
  }
  box.hidden = view === 'free' || view === 'dict';
  $('tgtSym').textContent = sym;
  $('tgtNotes').textContent = notes;
  keys.target = new Set(show);
  keys.autoRange(show.length ? show : tgt);
  keys.dirty = true;
}

// ───────────── demo (silnik gra, UI tylko podświetla) ─────────────
function playDemo(frames, { melodic = false, swing = 0.5, quiet = false, bpm = null } = {}) {
  if (J.playing || rhythmPat) { toast('Najpierw zatrzymaj podkład lub ćwiczenie rytmu'); return; }
  stopDemo();
  const p = demoPattern(frames, { bpm: bpm || Math.max(50, P.bpm), melodic, swing });
  demoPat = { p, frames };
  api.play(p);
  if (!quiet && view !== 'jam') renderTaskOnly();
}
function clearDemoKeys() { keys.demo.forEach(n => keys.noteOff(n, 'demo')); keys.demo = new Set(); keys.dirty = true; }
function stopDemo() {
  if (!demoPat) return;
  demoPat = null; clearDemoKeys();
  api.stopSeq();
}
on('transport', t => {
  if (demoPat && t.patternId === demoPat.p.id) {
    if (!t.playing) { demoPat = null; clearDemoKeys(); if (L) renderTaskOnly(); return; }
    const fb = demoPat.p.frameBeats;
    let i = -1;
    fb.forEach((b, j) => { if (t.beat >= b) i = j; });
    const cur = i >= 0 ? demoPat.frames[i] : [];
    // egzamin ze słuchu: dźwięk bez podświetlania klawiszy (inaczej klawiatura zdradza odpowiedź)
    const next = new Set(view === 'exam' ? [] : cur);
    if ([...next].join() !== [...keys.demo].join()) {
      keys.demo.forEach(n => keys.noteOff(n, 'demo'));
      next.forEach(n => keys.noteOn(n, 'demo'));
      keys.demo = next; keys.autoRange(); keys.dirty = true;
    }
  }
  if (J.pattern && t.patternId === J.pattern.id) jamTransport(t);
  if (rhythmPat && t.patternId === rhythmPat.id && !t.playing) rhythmFinish();
});

function showOnKeys(notes, sym) {
  L.showNotes = notes.map(n => ({ n, label: typeof n === 'number' ? '' : '' }));
  updateTarget();
}

// ───────────── akcje (delegacja kliknięć) ─────────────
const actions = {
  lesson: d => openLesson(+d.id),
  openLesson: d => openLesson(+d.id),
  exam: d => openExamIntro(+d.g),
  stage: d => setStage(d.s),
  next: () => nextAfterLesson(),
  exAgain: () => { L.phase = 'listen'; L.exerciseDone = false; L.checkKey = null; L.k = L.baseK ?? L.k; setStage('exercise'); },
  toSummary: () => { L.phase = 'summary'; if (L.daily) dailyItemDone(); render(); },
  demo: () => {
    if (demoPat) { stopDemo(); renderTaskOnly(); return; }
    const l = LESSONS[L.id];
    playDemo(seq().map(s => targetNotes(s, L.k)), { melodic: l.kind === 'line', swing: l.swing });
  },
  demoSlow: () => playDemo(seq().map(s => targetNotes(s, L.k)), { melodic: true, bpm: 50 }),
  demoStep: () => {
    if (demoPat) { stopDemo(); renderTaskOnly(); return; }
    const l = LESSONS[L.id];
    if (l.kind === 'line') playDemo(seq().map(s => targetNotes(s, L.k)), { melodic: true, swing: l.swing });
    else playDemo([target().length ? target() : targetNotes(seq()[0], L.k)]);
  },
  demoFrame: d => playDemo([targetNotes(seq()[+d.i], L.k)]),
  demoFrameArp: d => playDemo(targetNotes(seq()[+d.i], L.k).map(n => [n]), { melodic: true }),
  demoArp: () => playDemo(seq().flatMap(s => targetNotes(s, L.k).map(n => [n])), { melodic: true }),
  showFrame: d => { const s = seq()[+d.i]; const t = targetNotes(s, L.k); L.showNotes = t.map(n => ({ n, label: fmt(spellOf(n, s)) })); L.showSym = symbolOf(s, L.k, LESSONS[L.id]); updateTarget(); },
  showLine: () => { L.showNotes = seq().map(s => { const n = targetNotes(s, L.k)[0]; return { n, label: fmt(spellOf(n, s)) }; }); L.showSym = 'fraza'; updateTarget(); },
  restart: () => { if (L.mode === 'exam') return; L.pos = 0; L.errors = 0; L.msg = ''; L.bad = false; newAttempt(); renderTaskOnly(); },
  dict: () => setView('dict'),
  rhythm: () => startRhythm(false),
  earStart: () => { L.ear = { round: 0, ok: 0, want: null, last: null }; render(); },
  earPlay: () => earPlay(),
  earAnswer: d => {
    const e = L.ear; if (!e) return;
    if (!e.want) { toast('Najpierw odtwórz akord'); return; }
    const ok = d.v === e.want;
    e.ok += ok ? 1 : 0; e.last = { ok, want: e.want, got: d.v }; e.round++; e.want = null;
    const t = (P.techniques['słuch'] ||= { ok: 0, err: 0, clean: 0 }); if (ok) t.ok++; else t.err++;
    save(); renderTaskOnly();
  },
  oneN: d => {
    const r = 60 + trans(L.k);
    const tri = [r, r + 4, r + 7], maj = [...tri, r + 11], dom = [...tri, r + 10];
    const map = { tri: [tri], maj: [maj], dom: [dom], cmp: [maj, dom, maj, dom], res: [dom, [r + 5 - 12, r + 5, r + 9, r + 12]] };
    playDemo(map[d.v], { quiet: true });
    if (d.v === 'cmp' || d.v === 'dom' || d.v === 'maj') { keys.hint = new Set([pc(r + 10), pc(r + 11)]); setTimeout(() => { keys.hint = new Set(); keys.dirty = true; }, 5000); }
    if (d.v === 'res') { keys.hint = new Set([pc(r + 4), pc(r + 5), pc(r + 10), pc(r + 9)]); setTimeout(() => { keys.hint = new Set(); keys.dirty = true; }, 4000); }
  },
  oneShow: d => {
    const r = 60 + trans(L.k);
    const nm = speller(pc(r), d.v === 'dom' ? '7' : 'maj7', L.k);
    const notes = { tri: [r, r + 4, r + 7], maj: [r, r + 4, r + 7, r + 11], dom: [r, r + 4, r + 7, r + 10] }[d.v];
    L.showNotes = notes.map(n => ({ n, label: nm(n) }));
    L.showSym = rootName({ r: 0, q: 'maj7' }, L.k) + { tri: '', maj: 'maj7', dom: '7' }[d.v];
    updateTarget();
  },
  toJam: d => { J.track = +d.t; J.k = L ? L.k : 0; openJam(); },
  toFree: () => openFree(),
  dailyBack: () => openDaily(),
};
main.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (a && actions[a.dataset.act]) actions[a.dataset.act](a.dataset, a);
});
$('side').addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (a && actions[a.dataset.act] && !a.disabled) { e.preventDefault(); actions[a.dataset.act](a.dataset, a); }
});

function earPlay() {
  const e = L.ear; if (!e) return;
  const l = LESSONS[L.id];
  const opts = seq().map(s => [symbolOf(s, L.k, l), targetNotes(s, L.k)]);
  const uniq = [...new Map(opts).entries()];
  if (!e.want) { const pick = uniq[Math.floor(Math.random() * uniq.length)]; e.want = pick[0]; e.notes = pick[1]; }
  // bez podświetlania klawiszy – żeby nie zdradzić odpowiedzi
  if (J.playing || rhythmPat) { toast('Najpierw zatrzymaj podkład'); return; }
  api.play(demoPattern([e.notes], { bpm: P.bpm }));
}


// zadanie egzaminu: kroki i polecenie (bez podpowiedzi)
function stepsHtml() {
  const l = LESSONS[L.id];
  return `<ol class="steps">${seq().map((s, i) => {
    const cls = i === L.pos ? 'now' : i < L.pos ? 'past' : '';
    const label = l.kind === 'line' || l.exam === 'ear' ? (i < L.pos ? fmt(spellOf(targetNotes(s, L.k)[0], s)) : '♪') : symbolOf(s, L.k, l, { showBass: l.grade === 'inversion' });
    return `<li class="${cls}"><span class="num">${i + 1}</span>${esc(label)}</li>`;
  }).join('')}</ol>`;
}
function taskLine() {
  const l = LESSONS[L.id];
  if (L.pos >= seq().length) return '';
  if (l.kind === 'line') return `Nuta ${L.pos + 1} z ${seq().length}. Powtórz frazę ze słuchu`;
  const what = { any: 'dowolny układ i przewrót', inversion: 'pilnuj dźwięku w basie', exact: 'dokładny układ jak w lekcji' }[l.grade];
  return `Zagraj <b>${esc(symbolOf(step(), L.k, l, { showBass: l.grade === 'inversion' }))}</b> · ${what}`;
}

// ───────────── rytm ─────────────
let rhythmCapture = null, rhythmPat = null;
function startRhythm(exam) {
  const l = LESSONS[L.id];
  const bpm = Math.min(P.bpm, exam ? 100 : P.bpm);
  const beats = Math.max(...l.rhythm) + 1;
  rhythmPat = rhythmPattern(bpm, beats);
  rhythmCapture = [];
  L.rhythmRunning = true;
  L.msg = 'Odliczanie: 1, 2, 3, 4 – potem graj w rytmie.'; L.bad = false;
  api.play(rhythmPat);
  renderTaskOnly();
}
function rhythmFinish() {
  const l = LESSONS[L.id];
  const bpm = rhythmPat.bpm;
  const cap = rhythmCapture || [];
  rhythmPat = null; rhythmCapture = null; L.rhythmRunning = false;
  // zgrupuj nuty akordu w jedno wejście (rozrzut < 0,15 ćwierćnuty)
  const ons = [];
  for (const c of cap.filter(x => x.beat != null)) {
    const b = c.beat - 4;
    const last = ons.at(-1);
    if (last && b - last.b < 0.15) last.notes.push(c.note); else ons.push({ b, notes: [c.note] });
  }
  const res = gradeRhythm(ons.map(o => o.b), l.rhythm, bpm, { calibrationMs: P.calibrationMs || 0 });
  // harmonia w kolejnych wejściach
  let harmonyOk = ons.length >= l.rhythm.length;
  ons.slice(0, l.rhythm.length).forEach((o, i) => {
    const s = seq()[Math.min(i, seq().length - 1)];
    const g = grade(o.notes, targetNotes(l.kind === 'line' ? s : seq()[Math.min(Math.floor(i / (l.rhythm.length / seq().length)), seq().length - 1)], L.k), l.grade, { hints: false });
    if (!g.ok) harmonyOk = false;
  });
  const ok = res.ok && harmonyOk;
  if (L.mode === 'exam') {
    if (!ok) { EX.errors++; EX.failed.push(L.id); }
    L.msg = (ok ? '' : 'Nie tym razem. ') + res.message + (harmonyOk ? '' : ' · nie te dźwięki');
    L.bad = !ok;
    if (EX.errors > EX.maxErrors) { examEnd(); return; }
    L.pos = seq().length; renderTaskOnly();
    setTimeout(() => examNext(), 1400);
    return;
  }
  L.msg = res.message + (harmonyOk ? '' : ' Sprawdź też dźwięki.');
  L.bad = !ok;
  const t = (P.techniques['rytm'] ||= { ok: 0, err: 0, clean: 0 });
  if (ok) t.ok++; else t.err++;
  save();
  renderTaskOnly();
}

// ───────────── egzamin ─────────────
function openExamIntro(g) {
  stopAll();
  if (!C.groupReady(P, g) && !C.passed(P, g)) { toast('Najpierw zalicz wszystkie lekcje modułu.'); return; }
  EX = C.makeExam(P, g);
  view = 'exam'; L = null;
  const types = [...new Set(EX.tasks.map(t => ({ build: 'budowa akordów', inversion: 'przewroty', ear: 'ze słuchu', rhythm: 'rytm' }[t.type])))];
  readout.hidden = false;
  renderSide();
  main.innerHTML = `<div class="tag">Egzamin · moduł ${g + 1}</div><h1>${esc(GROUPS[g].t)}</h1>
    <div class="card"><h3>Warunki</h3><p>${EX.tasks.length} zadań w zmieniających się tonacjach i losowej kolejności. Rodzaje: ${types.join(', ')}.</p>
    <p>Bez podświetlania klawiszy i bez słownika. ${S.hideReadoutInExam ? 'Odczyt akordu jest ukryty.' : ''} Dopuszczalny <b>jeden błąd</b> na cały egzamin. Błędny chwyt liczy się raz – możesz go poprawić bez puszczania klawiszy.</p>
    <p>Zadania ze słuchu: możesz odsłuchać przykład dowolnie wiele razy. Zadania rytmiczne: po odliczeniu graj równo z klikiem.</p></div>
    <div class="btns"><button class="cta" id="exStart">Zaczynam egzamin</button><button id="exBack">Wróć do lekcji</button></div>`;
  $('exStart').onclick = () => { EX.round = 0; examLoad(); };
  $('exBack').onclick = () => openLesson(GROUPS[g].ids[0]);
  updateTarget();
}
function examLoad() {
  const t = EX.tasks[EX.round];
  L = { id: t.id, k: t.key, phase: 'exam', pos: 0, errors: 0, mode: 'exam', hints: false, msg: '', bad: false };
  view = 'exam';
  newAttempt();
  render();
  if (LESSONS[t.id].exam === 'ear') setTimeout(() => actions.demo(), 400);
}
function examNext() {
  EX.round++;
  if (EX.round >= EX.tasks.length) { examEnd(); return; }
  examLoad();
}
function examTaskHtml() {
  const l = LESSONS[L.id];
  const t = EX.tasks[EX.round];
  const kind = { build: 'Zbuduj akordy', inversion: 'Zagraj przewroty (pilnuj basu)', ear: 'Powtórz ze słuchu', rhythm: 'Zagraj w rytmie' }[t.type];
  const rhythmBtn = t.type === 'rhythm' ? `<button class="cta" data-act="exRhythm">Start z odliczeniem</button>` : '';
  const demoBtn = t.type === 'ear' ? `<button class="cta" data-act="demo">${demoPat ? 'Zatrzymaj' : 'Posłuchaj'}</button>` : '';
  return `${stepsHtml()}<div class="task">${t.type === 'rhythm' ? `Rytm: ${l.rhythm.map(b => (b + 1).toFixed(b % 1 ? 2 : 0)).join(' · ')} (licząc od „raz”, takt 4/4)` : taskLine()}</div>
   <div class="msg ${L.bad ? 'bad' : ''}">${esc(L.msg)}</div><div class="btns">${demoBtn}${rhythmBtn}<span class="dim">${kind} · tonacja ${keyName(L.k)}</span></div>`;
}
actions.exRhythm = () => startRhythm(true);
function renderExam() {
  if (!L) return;
  const l = LESSONS[L.id];
  main.innerHTML = `<div class="lbl"><span class="tag">Egzamin · moduł ${EX.g + 1} · zadanie ${EX.round + 1} / ${EX.tasks.length}</span><span class="push"></span><span class="dim">Błędy: ${EX.errors} / ${EX.maxErrors + 1}</span></div>
    <h1>${esc(l.title)}</h1><div id="taskArea">${examTaskHtml()}</div>
    <div class="btns"><button id="exQuit" class="ghost">Przerwij egzamin</button></div>`;
  $('exQuit').onclick = () => { EX.errors = 99; examEnd(true); };
}
function examEnd(quit = false) {
  stopAll();
  const ok = C.finishExam(P, EX);
  save();
  view = 'exam';
  const g = EX.g;
  const failed = [...new Set(EX.failed)];
  L = null;
  renderSide();
  readout.hidden = false; readout.compute();
  main.innerHTML = ok
    ? `<div class="tag">Egzamin zdany</div><h1>Moduł ${g + 1} zaliczony</h1><p class="plain">Błędy: ${EX.errors}. ${g === 12 ? 'Czas na finał praktyczny – trzy obiegi „Nocnej zmiany”.' : 'Kolejny moduł jest otwarty.'}</p>
       <div class="btns"><button class="cta" id="exNext">${g === 12 ? 'Finał praktyczny →' : 'Następny moduł →'}</button></div>`
    : `<div class="tag">Egzamin niezdany</div><h1>${quit ? 'Przerwano' : 'Jeszcze nie tym razem'}</h1><p class="plain">${quit ? '' : `Błędy: ${EX.errors} (dopuszczalny ${EX.maxErrors}).`} Twoje wyniki lekcji zostają.</p>
       ${failed.length ? `<div class="card"><h3>Do powtórki</h3>${failed.map(id => `<button data-act="lesson" data-id="${id}">${String(id + 1).padStart(2, '0')} ${esc(LESSONS[id].title)} · ${({ build: 'budowa akordu', inversion: 'przewroty', ear: 'słuch', rhythm: 'rytm' })[LESSONS[id].exam]}</button> `).join('')}</div>` : ''}
       <div class="btns"><button class="cta" id="exRetry">Powtórz egzamin</button></div>`;
  if ($('exNext')) $('exNext').onclick = () => (g === 12 ? openFinal() : openLesson(GROUPS[g + 1].ids[0]));
  if ($('exRetry')) $('exRetry').onclick = () => openExamIntro(g);
  updateTarget();
}

// ───────────── sesja dnia ─────────────
function openDaily(minutes) {
  stopAll();
  if (minutes) S.sessionMinutes = minutes;
  if (!D || minutes || D.date !== new Date().toDateString()) D = { ...C.dailySession(P, S.sessionMinutes), date: new Date().toDateString(), doneBlocks: new Set(), startedAt: Date.now(), active: null, queue: [] };
  view = 'daily'; parkLesson();
  setView('daily');
}
function renderDaily() {
  const back = C.comeback(P);
  const elapsed = Math.round((Date.now() - D.startedAt) / 60000);
  const blk = D.blocks.filter(b => b.min);
  main.innerHTML = `<div class="tag">Sesja dnia</div><h1>Plan na ${D.minutes} minut</h1>
    <div class="row" style="margin:4px 0 10px">${[10, 20, 40].map(m => `<button class="${D.minutes === m ? 'active' : ''}" data-dm="${m}">${m} min</button>`).join('')}<span class="dim">Minęło: ${elapsed} min</span></div>
    ${back ? `<div class="card"><h3>Witaj z powrotem po ${back.gap} dniach</h3><p>Jeden sensowny krok: ${back.step.type === 'review' ? `powtórz „${esc(LESSONS[back.step.id].title)}”` : back.step.type === 'lesson' ? `lekcja „${esc(LESSONS[back.step.id].title)}”` : 'egzamin modułu'}.</p></div>` : ''}
    ${blk.map((b, i) => `<div class="card ${D.doneBlocks.has(i) ? 'soft' : ''}"><div class="row"><h3 style="margin:0">${D.doneBlocks.has(i) ? ICONS.check + ' ' : ''}${b.min} min · ${esc(b.title)}</h3><span class="push"></span><button class="${D.doneBlocks.has(i) ? '' : 'cta'}" data-blk="${i}">${D.doneBlocks.has(i) ? 'Jeszcze raz' : 'Start'}</button></div>
      <p class="dim" style="margin:4px 0 0">${blockDesc(b)}</p></div>`).join('')}
    <p class="dim">Powtórki wracają po 1, 3, 7, 14 i 30 dniach; błąd skraca odstęp. Opanowanie liczy się tylko bez podpowiedzi.</p>`;
  main.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => openDaily(+b.dataset.dm));
  main.querySelectorAll('[data-blk]').forEach(b => b.onclick = () => startBlock(+b.dataset.blk));
}
function blockDesc(b) {
  if (b.kind === 'review') return b.items.length ? b.items.map(it => `${esc(LESSONS[it.id].title)} (${keyName(it.key)})`).join(' · ') : 'Klawiatura i interwały – rozgrzewka.';
  if (b.kind === 'new') return esc(LESSONS[b.id].title) + ' – ' + esc(LESSONS[b.id].goal);
  if (b.kind === 'exam') return 'Egzamin modułu ' + (b.g + 1) + ': ' + esc(GROUPS[b.g].t);
  if (b.kind === 'transpose') return `${esc(LESSONS[b.id].title)} w tonacji ${keyName(b.key)} – najsłabszej dla tej lekcji.`;
  if (b.kind === 'solo') return `Jam „${esc(TRACKS[b.track].t)}”: nagraj frazy, odsłuchaj podpowiedzi.`;
  if (b.kind === 'final') return 'Trzy obiegi „Nocnej zmiany” z nagraniem.';
  return '';
}
function startBlock(i) {
  const b = D.blocks.filter(x => x.min)[i];
  D.active = i;
  if (b.kind === 'review') {
    D.queue = b.items.length ? b.items.slice() : [{ id: 0, key: CIRCLE[Math.floor(Math.random() * 12)] }];
    const it = D.queue.shift();
    openLesson(it.id, { k: it.key, mode: b.items.length ? 'review' : 'lesson', daily: true, force: true });
  } else if (b.kind === 'new') openLesson(b.id, { daily: true });
  else if (b.kind === 'transpose') openLesson(b.id, { k: b.key, mode: 'review', daily: true, force: true });
  else if (b.kind === 'exam') { D.doneBlocks.add(i); openExamIntro(b.g); }
  else if (b.kind === 'solo') { D.doneBlocks.add(i); J.track = b.track; openJam(); }
  else if (b.kind === 'final') { D.doneBlocks.add(i); openFinal(); }
}
function dailyItemDone() {
  if (!D || D.active == null) return;
  if (D.queue.length) { const it = D.queue.shift(); setTimeout(() => openLesson(it.id, { k: it.key, mode: 'review', daily: true, force: true }), 1200); return; }
  D.doneBlocks.add(D.active);
  C.markDay(P, D.blocks.filter(x => x.min)[D.active].min);
  save();
  toast('Blok sesji zaliczony');
}

// ───────────── jam session ─────────────
function openJam() {
  stopAll();
  parkLesson(); view = 'jam';
  J.final = null;
  setView('jam');
}
function jamSeq() { return trackSeq(J.track); }
function chordName(s, k) { return symbolOf(s, k, null); }
function renderJam() {
  const t = TRACKS[J.track];
  const fin = J.final;
  main.innerHTML = `<div class="lbl"><span class="tag">${fin ? 'Finał praktyczny' : 'Studio · 4/4'}</span></div>
    <h1>${fin ? 'Własny chorus · „Nocna zmiana”' : esc(t.t)}</h1>
    <p class="plain">${fin ? 'Trzy pełne obiegi z podkładem, bez prowadzenia za rękę. Obieg 1: przedstaw temat (krótka melodia). Obieg 2: rozwiń – zmień rytm, dodaj napięcie. Obieg 3: wróć do tematu. Naciśnij „● Nagraj” – po odliczeniu zespół gra dokładnie trzy obiegi, potem odsłuchasz nagranie i ocenisz je według kryteriów.' : esc(t.d)}</p>
    <div class="jamtop"><div class="now-chord"><div><small>Teraz</small><div class="big" id="jNow">—</div></div><div><small>Następny</small><div class="next" id="jNext">—</div></div>
      <div><small id="jBar">takt –</small><div class="beats" id="jBeats"><i></i><i></i><i></i><i></i></div><small id="jChorus"></small></div></div></div>
    <div class="card"><div class="controls">
      ${fin ? '' : `<select id="jTrack">${TRACKS.map((x, i) => `<option value="${i}" ${i === J.track ? 'selected' : ''}>${esc(x.t)}</option>`).join('')}</select>`}
      <label>Tonacja <select id="jKey">${CIRCLE.map(k => `<option value="${k}" ${k === J.k ? 'selected' : ''}>${keyName(k)}</option>`).join('')}</select></label>
      <label>BPM <input id="jBpm" type="number" min="40" max="300" value="${J.bpm}"></label>
      <label>Swing <input id="jSwing" type="range" min="0.5" max="0.72" step="0.01" value="${J.swing}" style="width:90px"><span id="jSwingV">${J.swing <= 0.5 ? 'równo' : Math.round(J.swing * 100) + '%'}</span></label>
      <label><input type="checkbox" id="jClick" ${J.click ? 'checked' : ''}> Metronom</label>
      <label><input type="checkbox" id="jCount" ${J.countIn ? 'checked' : ''}> Odliczanie</label>
      ${fin ? '' : `<label><input type="checkbox" id="jLoop" ${J.loop ? 'checked' : ''}> Pętla</label>`}
      <label><input type="checkbox" id="jHint" ${J.hint ? 'checked' : ''}> Dźwięki akordu na klawiaturze</label>
    </div><div class="controls" style="margin-top:8px">
      <span class="dim">Wycisz:</span>
      ${[['0', 'bas'], ['1', 'perkusja'], ['2', 'akordy']].map(([p, n]) => `<label><input type="checkbox" data-mute="${p}" ${J.mute[p] ? 'checked' : ''}> ${n}</label>`).join('')}
      <span class="push"></span>
      <label>Zespół <input id="jBand" type="range" min="0" max="120" value="${Math.round(S.gains.band * 100)}" style="width:80px"></label>
      <label>Metronom <input id="jMet" type="range" min="0" max="120" value="${Math.round(S.gains.metronome * 100)}" style="width:80px"></label>
    </div></div>
    <div class="btns">
      <button class="cta" id="jPlay">${J.playing ? 'Zatrzymaj podkład' : 'Graj podkład'}</button>
      <button id="jRec" class="${J.recording ? 'active' : ''}">${J.recording ? 'Zakończ nagranie' : 'Nagraj'}</button>
      <button id="jReplay" ${J.take.length ? '' : 'disabled'}>Odsłuch solo</button>
      <button id="jReplayBand" ${J.take.length && J.takeInfo?.band ? '' : 'disabled'}>Odsłuch z zespołem</button>
      <button id="jMidi" ${J.take.length ? '' : 'disabled'}>Zapisz .mid</button>
      ${fin ? '' : `<button id="jFinal">Finał praktyczny</button>`}
    </div>
    <div class="card soft report" id="jReport">${J.report ? esc(J.report) : 'Nagraj frazę z podkładem – po zakończeniu zobaczysz podpowiedzi o frazach, pauzach, motywach, trafieniach w dźwięki akordu i pulsie. To wskazówki, nie ocena muzykalności.'}</div>
    ${fin && fin.done ? finalAfterHtml() : ''}`;
  bindJam();
  jamTransport(null);
}
function bindJam() {
  const set = (id, fn) => { const el = $(id); if (el) el.onchange = fn; };
  set('jTrack', e => { J.track = +e.target.value; restartJamIfPlaying(); render(); });
  set('jKey', e => { J.k = +e.target.value; restartJamIfPlaying(); render(); });
  set('jBpm', e => { J.bpm = Math.min(300, Math.max(40, +e.target.value || 120)); api.setTempo(J.bpm); if (J.pattern) J.pattern.bpm = J.bpm; });
  $('jSwing').oninput = e => { J.swing = +e.target.value; S.swing = J.swing; api.setSwing(J.swing); $('jSwingV').textContent = J.swing <= 0.5 ? 'równo' : Math.round(J.swing * 100) + '%'; };
  set('jClick', e => { J.click = e.target.checked; restartJamIfPlaying(); });
  set('jCount', e => { J.countIn = e.target.checked; });
  set('jLoop', e => { J.loop = e.target.checked; api.setLooping(J.loop); });
  set('jHint', e => { J.hint = e.target.checked; jamTransport(null); });
  main.querySelectorAll('[data-mute]').forEach(c => c.onchange = () => { J.mute[c.dataset.mute] = c.checked; api.setMute(+c.dataset.mute, c.checked); });
  $('jBand').oninput = e => { S.gains.band = e.target.value / 100; api.setGain('band', S.gains.band); save(); };
  $('jMet').oninput = e => { S.gains.metronome = e.target.value / 100; api.setGain('metronome', S.gains.metronome); save(); };
  $('jPlay').onclick = () => (J.playing ? jamStop() : jamPlay(false));
  $('jRec').onclick = () => (J.recording ? jamStop() : jamPlay(true));
  $('jReplay').onclick = () => replay(false);
  $('jReplayBand').onclick = () => replay(true);
  $('jMidi').onclick = () => exportMidi();
  if ($('jFinal')) $('jFinal').onclick = () => openFinal();
}
function restartJamIfPlaying() { if (J.playing && !J.recording) jamPlay(false); }
function jamPlay(rec) {
  stopDemo();
  const seq = jamSeq();
  const style = TRACKS[J.track].style;
  const opts = { bpm: J.bpm, swing: J.swing, click: J.click, countIn: J.countIn || rec, style, mute: {}, choruses: J.final ? 3 : J.loop ? 0 : 1 };
  const p = bandPattern(seq, J.k, opts);
  for (const [part, m] of Object.entries(J.mute)) if (m) api.setMute(+part, true); else api.setMute(+part, false);
  J.pattern = p; J.playing = true;
  if (rec) { J.recording = true; J.take = []; J.lastAbs = 0; J.lastT = 0; J.takeInfo = { bpm: J.bpm, k: J.k, track: J.track, countIn: p.countIn, bars: seq.length, band: true, style, swing: J.swing }; J.report = 'Nagrywanie… graj po odliczeniu.'; }
  api.play(p);
  render();
}
function jamStop() {
  const wasRec = J.recording;
  J.playing = false; J.recording = false;
  api.stopSeq();
  for (const n of [...pressed]) J.take.push({ type: 'off', note: n, vel: 0, t: performance.now(), beat: J.lastAbs });
  if (wasRec) finishTake();
  keys.hint = new Set(); keys.dirty = true;
  J.nowChord = null;
  render();
}
function finishTake() {
  P.takes = (P.takes || 0) + 1; P.jams = (P.jams || 0) + 1; save();
  const info = J.takeInfo;
  if (!J.take.some(e => e.type === 'on')) { J.report = 'Nie zarejestrowano nut.'; return; }
  const a = analyzeTake(J.take, { bpm: info.bpm, bars: info.bars, seq: trackSeq(info.track), k: info.k, countIn: info.countIn, calibrationMs: P.calibrationMs || 0 });
  J.report = `${a.notes} nut · ${a.bars} taktów · ${a.phrases} fraz\n• ` + a.tips.join('\n• ');
  if (J.final) { J.final.done = true; }
}
function jamTransport(t) {
  const seq = jamSeq();
  const p = J.pattern;
  if (t && !t.playing && J.playing) {
    if (J.recording) { J.playing = false; J.recording = false; finishTake(); }
    J.playing = false; J.nowChord = null; keys.hint = new Set(); render(); return;
  }
  if (!p || !t || !t.playing) { if ($('jNow') && !J.playing) { $('jNow').textContent = chordName(seq[0], J.k); $('jNext').textContent = chordName(seq[1 % seq.length], J.k); } return; }
  const beat = t.beat;
  const inCount = beat < p.countIn;
  const rel = Math.max(0, beat - p.countIn);
  const bar = Math.floor(rel / 4);
  const s = seq[bar % seq.length], n = seq[(bar + 1) % seq.length];
  J.nowChord = inCount ? '…' : chordName(s, J.k);
  if ($('jNow')) {
    $('jNow').textContent = inCount ? String(Math.floor(beat) + 1) : J.nowChord;
    $('jNext').textContent = chordName(inCount ? seq[0] : n, J.k);
    $('jBar').textContent = inCount ? 'odliczanie' : `takt ${bar % seq.length + 1} / ${seq.length}`;
    $('jChorus').textContent = inCount ? '' : `obieg ${Math.floor(bar / seq.length) + 1 + (p.looping ? t.loops * 0 : 0)}${J.final ? ' / 3' : ''}`;
    [...$('jBeats').children].forEach((el, i) => { el.className = Math.floor(beat % 4) === i ? (inCount ? 'ci' : 'on') : ''; });
  }
  const tones = J.hint && !inCount ? new Set(targetNotes(s, J.k).map(pc)) : new Set();
  if ([...tones].join() !== [...keys.hint].join()) { keys.hint = tones; keys.dirty = true; }
  $('tgtSym').textContent = J.nowChord || '—';
}
function replay(withBand) {
  const info = J.takeInfo;
  if (!info || !J.take.length) return;
  stopDemo();
  const rep = takeToEvents(J.take, info.bpm, { beatOrigin: withBand ? 0 : info.countIn });
  let events = rep, length = rep.reduce((m, e) => Math.max(m, e.beat + e.dur), 0) + 1;
  if (withBand) {
    const bars = Math.ceil(Math.max(1, length - info.countIn) / (info.bars * 4));
    const band = bandPattern(trackSeq(info.track), info.k, { bpm: info.bpm, swing: info.swing, countIn: true, choruses: bars, style: info.style });
    events = band.events.filter(e => e.part !== PART.CLICK).concat(rep);
    length = Math.max(length, band.length);
  }
  const p = { id: Date.now() % 1e9, events, length, loop_start: 0, looping: false, bpm: info.bpm, swing: info.swing };
  J.pattern = null;
  api.play(p);
  toast(withBand ? 'Odsłuch z zespołem' : 'Odsłuch solo');
}
async function exportMidi() {
  const info = J.takeInfo;
  if (!info) return;
  const seq = trackSeq(info.track);
  const lastBeat = J.take.reduce((m, e) => Math.max(m, e.beat ?? 0), 0);
  const choruses = Math.max(1, Math.ceil((lastBeat - info.countIn) / (seq.length * 4)));
  const bytes = writeMidi(J.take, { bpm: info.bpm, beatOrigin: info.countIn, markers: chordMarkers(seq, info.k, s => chordName(s, info.k), 0, choruses) });
  const name = `Blue-Hour-${TRACKS[info.track].id}-${keyName(info.k).replace('♭', 'b')}-${info.bpm}bpm-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.mid`;
  try { const r = await api.saveFile(name, bytes, 'midi'); if (r) toast('Zapisano: ' + r); } catch (e) { toast('Nie zapisano pliku: ' + e); }
}
function openFinal() {
  stopAll();
  parkLesson(); view = 'jam';
  J.track = 4; J.final = { done: false, keys: [J.k] }; J.loop = false;
  setView('jam');
  J.final = { done: false };
  render();
}
function finalAfterHtml() {
  return `<div class="card"><h3>Samoocena</h3><div class="checklist">
    ${['Pierwszy obieg przedstawia rozpoznawalny temat.', 'W drugim obiegu słychać zmianę rytmu lub napięcia.', 'Trzeci obieg wraca do tematu – da się to usłyszeć.', 'Frazy mają oddech (pauzy).', 'Na zmianach akordów trafiam w ich dźwięki (zwłaszcza 3 i 7).', 'Puls jest stabilny do końca.'].map((t, i) => `<label><input type="checkbox" data-self="${i}"> ${t}</label>`).join('')}</div>
    <div class="btns"><button class="cta2" id="fAgain">Powtórz w innej tonacji</button></div>
    <p class="dim">Dalszy plan: tydzień 1–2 – ten sam chorus w 3 tonacjach; tydzień 3 – transkrybuj 2 takty ulubionego solo i wpleć je w obieg 2; tydzień 4 – nagraj w tempie +10 BPM i porównaj z pierwszym nagraniem.</p></div>`;
}
document.addEventListener('click', e => {
  if (e.target.id === 'fAgain') { const ks = CIRCLE.filter(k => k !== J.k); J.k = ks[Math.floor(Math.random() * ks.length)]; J.final = { done: false }; J.report = null; render(); toast('Nowa tonacja: ' + keyName(J.k)); }
});

// ───────────── swobodna gra ─────────────
function openFree() {
  stopAll();
  parkLesson(); view = 'free';
  setView('free');
}
function renderFree() {
  main.innerHTML = `<div class="tag">Swobodna gra</div><h1>Graj bez ocen i podpowiedzi</h1>
    <p class="plain">Odczyt akordu pokazuje, co grasz. Nic nie jest oceniane. Możesz włączyć metronom i nagrać pomysł do pliku MIDI.</p>
    <div class="card"><div class="controls">
      <label>BPM <input id="fBpm" type="number" min="40" max="300" value="${J.bpm}"></label>
      <button id="fMet">${J.playing ? 'Zatrzymaj metronom' : 'Metronom'}</button>
      <button id="fRec" class="${J.recording ? 'active' : ''}">${J.recording ? 'Zakończ nagranie' : 'Nagraj z klikiem'}</button>
      <button id="fMidi" ${J.take.length ? '' : 'disabled'}>Zapisz .mid</button>
      <button id="fRep" ${J.take.length ? '' : 'disabled'}>Odsłuch</button>
    </div></div>
    <div class="card soft"><h3>Pomysły</h3><p>Zagraj dowolny akord i przesuń jedną nutę o klawisz – obserwuj, jak zmienia się nazwa. Spróbuj znaleźć ze słuchu akordy ulubionej piosenki i sprawdź ich nazwy tutaj.</p></div>`;
  $('fBpm').onchange = e => { J.bpm = Math.min(300, Math.max(40, +e.target.value || 100)); };
  $('fMet').onclick = () => { if (J.playing) { jamStop(); renderFree(); return; } J.pattern = clickPattern(J.bpm); J.playing = true; api.play(J.pattern); renderFree(); };
  $('fRec').onclick = () => {
    if (J.recording) { J.recording = false; J.playing = false; api.stopSeq(); renderFree(); return; }
    J.pattern = { ...clickPattern(J.bpm, { countIn: true }), countIn: 4 }; J.pattern.loop_start = 4; J.playing = true; J.recording = true; J.take = []; J.lastAbs = 0; J.lastT = 0;
    J.takeInfo = { bpm: J.bpm, k: 0, track: 0, countIn: 4, bars: 4, band: false, style: 'straight', swing: 0.5 };
    api.play(J.pattern); renderFree();
  };
  $('fMidi').onclick = () => exportMidi();
  $('fRep').onclick = () => replay(false);
}

// ───────────── słownik (zakładka) ─────────────
const DICT = { q: '', cat: '', sel: 'septyma-wielka', more: false };
function openDictView(id) { if (id) DICT.sel = id; stopAll(); parkLesson(); view = 'dict'; setView('dict'); }
function renderDict() {
  document.body.classList.remove('focus');
  main.innerHTML = `<div class="dict" data-origin="Słownik">
    <div class="dict-list">
      <div class="dict-search">${ICONS.search}<input id="dictQ" type="search" placeholder="Szukaj" value="${esc(DICT.q)}" aria-label="Szukaj pojęcia (polska lub angielska nazwa, symbol)"></div>
      <div class="dict-cats" role="tablist"><button type="button" class="seg ${DICT.cat ? '' : 'on'}" data-cat="">Wszystkie</button>${CATEGORIES.map(([id, n]) => `<button type="button" class="seg ${DICT.cat === id ? 'on' : ''}" data-cat="${id}">${n}</button>`).join('')}</div>
      <div id="dictItems" class="dict-items"></div>
    </div>
    <div class="dict-entry" id="dictEntry"></div>
  </div>`;
  drawDictList();
  drawDictEntry();
  const q = $('dictQ');
  q.oninput = () => { DICT.q = q.value; drawDictList(); };
  main.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { DICT.cat = b.dataset.cat; main.querySelectorAll('[data-cat]').forEach(x => x.classList.toggle('on', x === b)); drawDictList(); });
}
function drawDictList() {
  const list = searchTerms(DICT.q, DICT.cat);
  let h = `<p class="dict-count">${list.length} ${list.length === 1 ? 'pojęcie' : list.length < 5 && list.length > 1 ? 'pojęcia' : 'pojęć'}</p>`;
  let letter = '';
  for (const t of list) {
    const L0 = t.pl[0].toUpperCase();
    if (!DICT.q && L0 !== letter) { letter = L0; h += `<p class="dict-letter">${esc(letter)}</p>`; }
    h += `<button type="button" class="dict-item ${t.id === DICT.sel ? 'on' : ''}" data-sel="${t.id}"><span>${esc(t.pl)}</span><span class="en">${esc(t.en.split(',')[0])}</span></button>`;
  }
  if (!list.length) h += '<p class="hint">Brak pojęć. Spróbuj innej nazwy, angielskiej albo symbolu (np. maj7, ø7, ii–V–I).</p>';
  $('dictItems').innerHTML = h;
  $('dictItems').querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { DICT.sel = b.dataset.sel; DICT.more = false; $('dictItems').querySelectorAll('.dict-item').forEach(x => x.classList.toggle('on', x === b)); drawDictEntry(); });
}
function drawDictEntry() {
  const t = TERM_BY_ID.get(DICT.sel);
  const cat = CATEGORIES.find(c => c[0] === t.cat)[1];
  $('dictEntry').innerHTML = `<article id="termPopInline" class="entry" data-origin="Słownik"><p class="meta"><span>${esc(cat)}</span></p><h1>${esc(t.pl)}</h1><p class="pop-sub">${esc([t.en, ...t.abbr].filter(Boolean).join(' · '))}</p>
    <div class="entry-body">${entryHtml({ type: 'term', id: t.id }, { full: true })}</div></article>`;
  $('dictEntry').scrollTop = 0;
}
// przyciski odsłuchu i lekcji w pełnym wpisie (strona Słownika)
main.addEventListener('click', e => {
  const a = e.target.closest('#termPopInline [data-pop]');
  if (!a) return;
  const t = TERM_BY_ID.get(DICT.sel);
  if (a.dataset.pop === 'lesson') { openLesson(+a.dataset.id); return; }
  if (a.dataset.pop === 'play' || a.dataset.pop === 'show') {
    const set = a.dataset.set || 'a';
    const notes = (set === 'b' ? t.compare : t.piano).trim().split(/\s+/);
    import('./terms.js').then(({ parseNotes }) => {
      const m = parseNotes(set === 'b' ? t.compare : t.piano).map(n => n.midi);
      if (a.dataset.pop === 'show') { const box = a.closest('.entry'); box.querySelector('.entry-body').innerHTML = entryHtml({ type: 'term', id: t.id, set }, { full: true }); }
      playDemo(a.dataset.mode === 'seq' ? m.map(x => [x]) : [m], { melodic: a.dataset.mode === 'seq', quiet: true });
    });
  }
});

// pierwsze użycie nazw B/H
function maybeNamesIntro() {
  if (S.namesSeen || !L) return;
  S.namesSeen = true; save();
  toast('Zapis międzynarodowy: B = polskie H, B♭ = polskie B. Możesz to zmienić w „Audio i MIDI”.', 7000);
}

// ───────────── okna ─────────────
function modal(html, { wide = false } = {}) {
  const m = $('modal');
  m.innerHTML = html;
  m.style.maxWidth = wide ? 'min(900px, 95vw)' : '';
  if (!m.open) m.showModal();
  m.querySelectorAll('[data-close]').forEach(b => b.onclick = () => m.close());
  return m;
}
$('modal').addEventListener('cancel', e => { if (P.profile.level < 0) e.preventDefault(); });

// poziom + test wstępny
let placementCapture = null;
function chooseLevel(first = false) {
  const sug = 1;
  const m = modal(`<div class="tag">Blue Hour · punkt startu</div><h1>${first ? 'Cześć! Jak dziś grasz?' : 'Poziom i tempo nauki'}</h1>
    <p class="plain">Poziom zmienia początek kursu, tempo i liczbę rund na egzaminie. Zmiana poziomu nie usuwa wyników.</p>
    <div class="levels">${LEVELS.map((l, i) => `<button data-lv="${i}" class="${i === sug ? 'sug' : ''} ${P.profile.level === i ? 'active' : ''}"><b>${l.name}${i === sug ? '<span class="badge">proponowane</span>' : ''}</b><small>${l.sub}</small></button>`).join('')}</div>
    <div class="form">
      <label>Znajomość teorii</label><input type="range" id="pTheory" min="0" max="3" value="${P.profile.theory}">
      <label>Tempo pracy</label><input type="range" id="pTempo" min="0" max="3" value="${P.profile.tempo}">
      <label>Sprawność techniczna</label><input type="range" id="pTech" min="0" max="3" value="${P.profile.tech}">
    </div>
    <p class="dim">Teoria: ile objaśnień jest rozwiniętych. Tempo: domyślne BPM. Technika: ile czasu masz na złożenie akordu (bez limitu w trybie ćwiczeń).</p>
    <div class="btns"><button id="pTest">Krótki test ze słuchu i gry (2 min, opcjonalny)</button>${first ? '' : '<button data-close>Zamknij</button>'}</div>`);
  ['pTheory', 'pTempo', 'pTech'].forEach(id => $(id).onchange = e => { P.profile[{ pTheory: 'theory', pTempo: 'tempo', pTech: 'tech' }[id]] = +e.target.value; save(); });
  m.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => {
    const i = +b.dataset.lv;
    P.profile.level = i; P.profile.chosen = true;
    P.bpm = [56, 72, 88, 108][Math.min(3, Math.max(0, P.profile.tempo + i - 1))] || LEVELS[i].tempo;
    save(); m.close();
    const start = GROUPS[LEVELS[i].start].ids[0];
    const id = first || !P.lessons[P.current]?.n ? start : P.current;
    openLesson(id);
  });
  $('pTest').onclick = () => placementTest();
}
async function placementTest() {
  let score = 0;
  const qs = [
    { ear: [[60, 64, 67], [60, 63, 67]], opts: ['Jasno (dur)', 'Ciemno (moll)'], q: 'Posłuchaj akordu. Jak brzmi?' },
    { ear: [[60, 64, 67, 71], [60, 64, 67, 70]], opts: ['Spokojnie (maj7)', 'Z napięciem (7)'], q: 'A ten?' },
    { play: [60, 64, 67], q: 'Zagraj akord C-dur (C E G) – dowolny układ.' },
    { play: [60, 64, 67, 71], q: 'Zagraj Cmaj7 (C-dur z septymą wielką) – jeśli nie wiesz, pomiń.' },
  ];
  for (let i = 0; i < qs.length; i++) {
    const q = qs[i];
    const r = await new Promise(res => {
      if (q.ear) {
        const pick = Math.random() < 0.5 ? 0 : 1;
        const m = modal(`<div class="tag">Test · ${i + 1}/4</div><h1>${q.q}</h1><div class="btns"><button id="tPlay" class="cta">Odtwórz</button></div><div class="btns">${q.opts.map((o, j) => `<button data-a="${j}">${o}</button>`).join('')}<button data-a="-1" class="ghost">Nie wiem</button></div>`);
        const play = () => api.play(demoPattern([q.ear[pick]], { bpm: 60 }));
        $('tPlay').onclick = play; play();
        m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => res(+b.dataset.a === pick));
      } else {
        modal(`<div class="tag">Test · ${i + 1}/4</div><h1>${q.q}</h1><p class="plain">Graj na klawiaturze MIDI, myszą albo klawiaturą komputera.</p><div class="btns"><button id="tSkip" class="ghost">Pomiń</button></div>`);
        const held = new Set();
        let tm = null;
        placementCapture = (n, down) => {
          if (down) held.add(n); else held.delete(n);
          clearTimeout(tm);
          if (held.size >= q.play.length) tm = setTimeout(() => { if (grade([...held], q.play, 'any', {}).ok) { placementCapture = null; res(true); } }, 150);
        };
        $('tSkip').onclick = () => { placementCapture = null; res(false); };
      }
    });
    if (r) score++;
  }
  placementCapture = null;
  const lv = score <= 1 ? 0 : score === 2 ? 1 : score === 3 ? 2 : 2;
  P.profile.theory = Math.min(3, Math.max(0, score - 1));
  P.profile.tech = score >= 3 ? 2 : 1;
  save();
  const m = modal(`<div class="tag">Wynik testu</div><h1>${score} / 4</h1><p class="plain">Proponuję poziom <b>${LEVELS[lv].name}</b>. ${lv === 1 ? 'Wejście w septymy, z dostępem do wszystkich podstaw.' : ''} Możesz wybrać inny – wyniki zostaną.</p>
    <div class="btns"><button class="cta" id="tUse">Wybieram ${LEVELS[lv].name}</button><button id="tOther">Wybiorę sam</button></div>`);
  $('tUse').onclick = () => { m.close(); P.profile.level = lv; P.profile.chosen = true; save(); openLesson(GROUPS[LEVELS[lv].start].ids[0]); };
  $('tOther').onclick = () => chooseLevel(P.profile.level < 0);
}
$('levelBtn').onclick = () => chooseLevel(false);

// postępy
$('progressBtn').onclick = () => {
  const days = Object.keys(P.days).length;
  const done = LESSONS.filter(l => C.isDone(P, l.id)).length;
  const mastered = LESSONS.filter(l => C.mastery(P, l.id).level === 3).length;
  const keyAgg = {};
  for (const s of Object.values(P.lessons)) for (const [k, v] of Object.entries(s.keys || {})) keyAgg[k] = (keyAgg[k] || 0) + v.clean;
  const techs = Object.entries(P.techniques).sort((a, b) => b[1].ok - a[1].ok);
  const m = modal(`<div class="tag">Twój dziennik</div><h1>Moje postępy</h1>
    <div class="grid3"><div class="stat card"><b>${days}</b>dni gry</div><div class="stat card"><b>${done} / 52</b>lekcji zaliczonych · ${mastered} opanowanych</div><div class="stat card"><b>${Object.values(P.exams).filter(e => e.passed).length} / 13</b>egzaminów</div></div>
    <h2>Moduły</h2>${GROUPS.map(g => { const n = g.ids.filter(i => C.isDone(P, i)).length; const mm = g.ids.filter(i => C.mastery(P, i).level === 3).length; return `<div class="row" style="font-size:12.5px"><span style="width:210px">${g.id + 1}. ${esc(g.t)}</span><div class="bar" style="flex:1"><i style="width:${n * 25}%"></i></div><span class="dim" style="width:150px">${n}/4 · opanowane ${mm} ${C.passed(P, g.id) ? '• ✓ egzamin' : ''}</span></div>`; }).join('')}
    <h2>Biegłość w tonacjach (czyste zaliczenia)</h2><div class="keystrip">${CIRCLE.map(k => { const v = keyAgg[k] || 0; return `<span class="k${v >= 8 ? 3 : v >= 3 ? 2 : v ? 1 : 0}" title="${v}">${keyName(k)}<br>${v}</span>`; }).join('')}</div>
    <h2>Techniki</h2>${techs.length ? `<table class="mini"><tr><th>Technika</th><th>zaliczenia</th><th>bez podpowiedzi</th><th>błędy</th></tr>${techs.map(([t, v]) => `<tr><td>${esc(t)}</td><td>${v.ok}</td><td>${v.clean || 0}</td><td>${v.err}</td></tr>`).join('')}</table>` : '<p class="dim">Jeszcze brak danych.</p>'}
    <h2>Kopia i przeniesienie</h2><p class="dim">Dane zapisują się lokalnie po każdej zmianie. Plik JSON przeniesie postęp na inny komputer. Import z Blue Hour 1.3: w starej wersji kliknij „Moje postępy → Eksportuj” i wczytaj ten plik tutaj. Przed importem robię kopię bieżących danych.</p>
    <div class="btns"><button id="pExport">Eksportuj JSON</button><label class="btnlike"><button id="pImportBtn">Wczytaj plik…</button><input type="file" id="pImport" accept=".json,application/json" hidden></label><button data-close class="cta">Gotowe</button></div><p id="pErr" class="warnbox" hidden></p>`, { wide: true });
  $('pExport').onclick = async () => { const name = `Blue-Hour-postep-${new Date().toISOString().slice(0, 10)}.json`; try { const r = await api.saveFile(name, new TextEncoder().encode(C.exportProgress(P)), 'json'); if (r) toast('Zapisano: ' + r); } catch (e) { toast('Błąd zapisu: ' + e); } };
  $('pImportBtn').onclick = () => $('pImport').click();
  $('pImport').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const { P: np, source } = C.importProgress(await f.text());
      const n = Object.values(np.lessons).filter(s => s.done).length;
      if (!confirm(`Plik ${source === '1.3' ? 'z Blue Hour 1.3' : 'Blue Hour 2'}: ${n} zaliczonych lekcji, ${Object.keys(np.exams).length} egzaminów. Zastąpić bieżące postępy? (Kopia bieżących danych zostanie zapisana.)`)) return;
      await api.backupState('przed-importem');
      P = np; save(); m.close(); toast('Wczytano postępy' + (source === '1.3' ? ' z wersji 1.3' : ''));
      boot2();
    } catch (err) { $('pErr').hidden = false; $('pErr').textContent = 'Nie wczytano: ' + err.message + ' Bieżące dane są nietknięte.'; }
  };
};

// ustawienia audio / MIDI
$('settingsBtn').onclick = () => openSettings();
$('latChip').onclick = () => openSettings();
async function openSettings() {
  const backends = await api.backends();
  const st = await api.audioStatus();
  const cfg = st.config || S.audio || { backend: backends[0]?.id, device: null, sampleRate: 48000, buffer: 128 };
  const ms = await api.midiStatus();
  const m = modal(`<div class="tag">Ustawienia</div><h1>Audio i MIDI</h1>
    ${native ? '' : '<div class="warnbox">Tryb podglądu w przeglądarce: silnik natywny niedostępny, brak dźwięku. Uruchom zainstalowaną aplikację.</div>'}
    <h2>Wyjście audio</h2><div class="form">
      <label>Sterownik</label><select id="sBackend">${backends.map(b => `<option value="${esc(b.id)}" ${b.id === cfg.backend ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>
      <label>Urządzenie</label><select id="sDevice"></select>
      <label>Częstotliwość</label><select id="sRate"></select>
      <label>Bufor</label><select id="sBuf"></select>
      <label></label><div class="row"><button class="cta" id="sApply">Zastosuj</button><span id="sMsg" class="dim"></span></div>
    </div>
    <div class="stats" id="sStats">…</div>
    <p class="dim">Bufor i opóźnienie sterownika to składniki opóźnienia, nie pomiar od klawisza do ucha. Pełną latencję zmierzysz tylko sprzętowo (instrukcja w pomocy). Mniejszy bufor = mniejsze opóźnienie, ale większe ryzyko trzasków. Na Windows tryb wyłączny WASAPI zwykle daje najmniej, ale blokuje urządzenie dla innych programów.</p>
    <h2>MIDI</h2><div class="form">
      <label>Wejście</label><select id="sMidi"><option value="">Automatycznie (pierwsze dostępne)</option>${ms.ports.map(p => `<option ${p === (ms.selected || '') ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
      <label>Kanał</label><select id="sChan"><option value="0">Wszystkie</option>${Array.from({ length: 16 }, (_, i) => `<option value="${i + 1}" ${ms.channel === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select>
      <label>Odsłuch</label><select id="sMon"><option value="0">Aplikacja gra dźwięk</option><option value="1" ${S.monitorExternal ? 'selected' : ''}>Zewnętrzny (np. Ableton) – wycisz moje nuty</option></select>
      <label></label><span class="dim" id="sMidiMsg">${esc(ms.message || '')}</span>
    </div>
    <h2>Głośność i brzmienie</h2><div class="form">
      ${[['instrument', 'Instrument'], ['band', 'Zespół'], ['metronome', 'Metronom'], ['master', 'Całość']].map(([k, n]) => `<label>${n}</label><input type="range" min="0" max="120" value="${Math.round(S.gains[k] * 100)}" data-gain="${k}">`).join('')}
    </div>
    <h2>Nauka</h2><div class="form">
      <label>Nazwy nut</label><select id="sNames"><option value="0">Międzynarodowe (B = polskie H)</option><option value="1" ${S.polishNames ? 'selected' : ''}>Polskie (H, B)</option></select>
      <label>Egzamin</label><label><input type="checkbox" id="sHide" ${S.hideReadoutInExam ? 'checked' : ''}> ukryj odczyt akordu podczas egzaminu</label>
      <label>Kalibracja rytmu</label><div class="row"><button id="sCal">Kalibruj (8 uderzeń z klikiem)</button><span class="dim">obecnie ${P.calibrationMs || 0} ms</span></div>
    </div>
    <div class="btns"><button data-close class="cta">Gotowe</button></div>`, { wide: true });
  const fillDevices = async () => {
    const devs = await api.devices($('sBackend').value);
    $('sDevice').innerHTML = `<option value="">Domyślne systemowe</option>` + devs.map(d => `<option ${d.name === cfg.device ? 'selected' : ''}>${esc(d.name)}</option>`).join('');
    const fillOpts = () => {
      const d = devs.find(x => x.name === $('sDevice').value) || devs.find(x => x.isDefault) || devs[0] || { sampleRates: [48000], buffers: [] };
      $('sRate').innerHTML = (d.sampleRates.length ? d.sampleRates : [48000]).map(r => `<option value="${r}" ${r === cfg.sampleRate ? 'selected' : ''}>${(r / 1000).toFixed(1).replace('.', ',')} kHz</option>`).join('');
      $('sBuf').innerHTML = `<option value="">Domyślny sterownika</option>` + d.buffers.map(b => `<option value="${b}" ${b === cfg.buffer ? 'selected' : ''}>${b} próbek</option>`).join('');
    };
    $('sDevice').onchange = fillOpts; fillOpts();
  };
  $('sBackend').onchange = fillDevices; fillDevices();
  $('sApply').onclick = async () => {
    const c = { backend: $('sBackend').value, device: $('sDevice').value || null, sampleRate: +$('sRate').value, buffer: $('sBuf').value ? +$('sBuf').value : null };
    const msg = t => { const el = $('sMsg'); if (el) el.textContent = t; };
    msg('Uruchamiam…');
    try { await api.startAudio(c); S.audio = c; save(); msg('Działa'); }
    catch (e) { msg('Błąd: ' + e); }
  };
  $('sMidi').onchange = e => { S.midi = e.target.value || null; api.selectMidi(S.midi); save(); };
  $('sChan').onchange = e => { S.channel = +e.target.value; api.setMidiChannel(S.channel); save(); };
  $('sMon').onchange = e => { S.monitorExternal = e.target.value === '1'; api.setMonitorExternal(S.monitorExternal); save(); };
  m.querySelectorAll('[data-gain]').forEach(r => r.oninput = () => { S.gains[r.dataset.gain] = r.value / 100; api.setGain(r.dataset.gain, S.gains[r.dataset.gain]); if (r.dataset.gain === 'instrument') $('volInst').value = r.value; save(); });
  $('sNames').onchange = e => { S.polishNames = e.target.value === '1'; setPolishNames(S.polishNames); save(); render(); };
  $('sHide').onchange = e => { S.hideReadoutInExam = e.target.checked; save(); };
  $('sCal').onclick = () => { m.close(); calibrate(); };
  const tick = async () => { if (!m.open || !$('sStats')) return; const s = await api.audioStatus(); const el = $('sStats'); if (!el) return; el.textContent = statsText(s); setTimeout(tick, 500); };
  tick();
}
function statsText(s) {
  const x = s.stats || {};
  return `${s.running ? 'działa' : 'zatrzymane'} · ${s.message || ''}
bufor: ${x.frames} próbek = ${(x.bufferMs || 0).toFixed(2)} ms przy ${x.sampleRate} Hz
opóźnienie wyjścia raportowane przez sterownik: ${x.driverLatencyMs ? x.driverLatencyMs.toFixed(2) + ' ms' : 'brak danych'}
oczekiwanie zdarzenia MIDI na bufor: śr. ${(x.eventWaitAvgMs || 0).toFixed(2)} ms, maks. ${(x.eventWaitMaxMs || 0).toFixed(2)} ms (${x.events || 0} zdarzeń)
szacunek MIDI → wyjście (bez czasu przetworników i USB): ${((x.eventWaitAvgMs || 0) + (x.driverLatencyMs || x.bufferMs * 2 || 0)).toFixed(1)} ms – NIEZWERYFIKOWANY sprzętowo
przerwy audio (wykryte luki): ${x.gaps || 0} · przeciążenia DSP: ${x.overloads || 0} · obciążenie: ${(x.dspLoad || 0).toFixed(1)}% (maks. ${(x.dspLoadMax || 0).toFixed(1)}%) · głosy: ${x.voices || 0}`;
}

async function calibrate() {
  const bpm = 90;
  const p = clickPattern(bpm, { bars: 3 });
  p.looping = false;
  const taps = [];
  rhythmCapture = taps;
  modal(`<div class="tag">Kalibracja</div><h1>Uderzaj razem z klikiem</h1><p class="plain">Po pierwszym takcie (4 kliki) zagraj dowolny klawisz na każdy klik – 8 razy. Słuchaj dźwięku, nie patrz na ekran.</p><p id="calMsg" class="dim">…</p><div class="btns"><button data-close>Anuluj</button></div>`);
  api.play(p);
  await sleep(60000 / bpm * 12 + 400);
  rhythmCapture = null;
  const offs = taps.filter(t => t.beat != null && t.beat >= 3.5).map(t => (t.beat - Math.round(t.beat)) * 60000 / bpm);
  const cm = $('calMsg') || { };
  if (offs.length < 5) { cm.textContent = 'Za mało uderzeń. Spróbuj ponownie.'; return; }
  offs.sort((a, b) => a - b);
  const med = Math.round(offs[Math.floor(offs.length / 2)]);
  P.calibrationMs = med; save();
  cm.textContent = `Twoje uderzenia są średnio ${med >= 0 ? 'później' : 'wcześniej'} o ${Math.abs(med)} ms. Uwzględnię to w ocenie rytmu.`;
}

// pomoc
$('helpBtn').onclick = async () => {
  const info = await api.appInfo();
  modal(`<div class="tag">Pomoc</div><h1>Jak ćwiczyć?</h1>
  <p><b>Codziennie krótko.</b> „Sesja dnia” układa plan: powtórka, nowa lekcja, inna tonacja, solo. Każda lekcja ma fazy: posłuchaj → z podpowiedzią → z pamięci → w innej tonacji → w muzyce.</p>
  <p><b>Odczyt „Grasz”</b> obok „Wycisz nuty” pokazuje nazwę akordu wynikającą tylko z klawiszy, które naciskasz (demo i zespół nie są liczone). „Pedał” – nuty trzymane pedałem; „Ostatni” – ostatni pełny chwyt przez 1,8 s po puszczeniu. Gdy akord ma kilka nazw (np. C6 = Am7/C), widzisz je wszystkie.</p>
  <p><b>Niska latencja.</b> Podłącz słuchawki kablem do interfejsu audio. W „Audio i MIDI” wybierz najmniejszy bufor bez trzasków (zwykle 64–128 próbek). Windows: spróbuj WASAPI w trybie wyłącznym. macOS: Core Audio. Gdy słuchasz pianina z Abletona, wybierz odsłuch „Zewnętrzny” – aplikacja wyciszy tylko Twoje nuty, a ocena, nagrywanie i zespół działają dalej.</p>
  <p><b>Pomiar sprzętowy latencji</b> (do samodzielnego wykonania): nagraj jednocześnie mikrofonem stuk klawisza i dźwięk ze słuchawek (lub wejściem interfejsu: wyjście aplikacji + stuk), potem zmierz w DAW odstęp między stukiem a początkiem dźwięku. Odejmij ok. 1–3 ms na ruch klawisza.</p>
  <p><b>Klawiatura komputera:</b> A W S E D F T G Y H U J K O L P = klawisze od C; Z/X – oktawa; spacja – pedał; Esc – zatrzymaj wszystko.</p>
  <h2>Źródła teorii i metodyki</h2><p class="dim">Mark Levine, „The Jazz Piano Book” (Sher Music, 1989) – voicingi bez prymy A/B, upper structures, kwarty. Mark Levine, „The Jazz Theory Book” (1995) – skale, reharmonizacja, substytut trytonowy. Phil DeGreg, „Jazz Keyboard Harmony” (Jamey Aebersold) – prowadzenie głosów 3–7. Jerry Coker, „Elements of the Jazz Language for the Developing Improvisor” – okrążenia, bebop. Hal Crook, „How to Improvise” – motyw, pauza, pytanie i odpowiedź. Barry Harris – skala dominantowa bebop. Ćwiczenia w aplikacji są autorskie.</p>
  <h2>Licencje i autorstwo</h2>
  <p class="dim">Grand Piano i Soft Piano: <b>Salamander Grand Piano V3</b>, autor <b>Alexander Holm</b>, licencja <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank">CC BY 3.0</a> (źródło: archive.org/details/SalamanderGrandPianoV3; konwersja OGG: Jan Forst, pakiety @audio-samples/piano-velocity*). Zmiany: przycięcie ciszy na początku, skrócenie wybrzmienia z wyciszeniem, ponowne kodowanie OGG, 4 warstwy dynamiki. Soft Piano to te same sample z filtrem dolnoprzepustowym w silniku. <b>Rhodes</b> to synteza FM (nie sample). Zespół i metronom – synteza.</p>
  <p class="dim">Silnik: Rust, cpal (Apache-2.0), midir (MIT), rtrb (MIT/Apache-2.0), lewton (MIT/Apache-2.0), wasapi (MIT). Okno: Tauri (MIT/Apache-2.0). Pełne teksty: plik LICENSES w katalogu instalacji.</p>
  <p class="dim">Wersja ${esc(info.version)} · dane: ${esc(info.dataDir || '')}</p>
  <div class="btns"><button data-close class="cta">Gotowe</button></div>`, { wide: true });
};

// ───────────── dok: urządzenia, panic, przełączniki ─────────────
$('panicBtn').onclick = () => stopAll(true);
function stopAll(panic = false) {
  stopDemo();
  if (J.playing || J.recording) { const wasRec = J.recording; J.playing = false; J.recording = false; api.stopSeq(); if (wasRec) finishTake(); }
  if (rhythmPat) { rhythmPat = null; rhythmCapture = null; if (L) L.rhythmRunning = false; api.stopSeq(); }
  if (panic) {
    api.panic();
    pressed.clear(); pedalHeld.clear(); sustain = false; syncKeys(); readout.reset();
    L?.attempt?.reset();
    keys.hint = new Set(); clearDemoKeys();
    if (view === 'jam' || view === 'free') render();
  }
}
$('instSel').onchange = e => { S.instrument = +e.target.value; P.sound = S.instrument; api.setInstrument(S.instrument); save(); };
$('volInst').oninput = e => { S.gains.instrument = e.target.value / 100; api.setGain('instrument', S.gains.instrument); save(); };
$('midiSel').onchange = e => { S.midi = e.target.value || null; api.selectMidi(S.midi); save(); };
$('fullBtn').onclick = () => { S.full88 = !S.full88; keys.full = S.full88; $('fullBtn').classList.toggle('active', S.full88); keys.autoRange(); save(); };
$('latchBtn').onclick = () => {
  latch = !latch;
  for (const n of [...pressed]) api.noteOff(n);
  $('latchBtn').classList.toggle('active', latch);
  $('checkBtn').hidden = !latch;
};
$('checkBtn').onclick = () => {
  if (L && L.attempt && pressed.size) {
    const l = LESSONS[L.id];
    if (l.kind === 'line') verdict([...pressed], { first: true });
    else verdict([...pressed].sort((a, b) => a - b), { first: true });
  }
  for (const n of [...pressed]) api.noteOff(n);
};

function renderMidi(ms) {
  midiSt = ms;
  const sel = $('midiSel');
  sel.innerHTML = `<option value="">${ms.connected ? 'MIDI: ' + esc(ms.connected) : ms.ports.length ? 'MIDI: auto' : 'Brak wejścia MIDI'}</option>` + ms.ports.map(p => `<option ${p === ms.selected ? 'selected' : ''}>${esc(p)}</option>`).join('');
  $('midiDot').className = 'dot ' + (ms.connected ? 'ok' : 'warn');
  $('midiDot').title = ms.message || '';
  if (ms.message && /Odłączono/.test(ms.message)) toast(ms.message, 5000);
}
on('midi', renderMidi);
function renderAudio(s) {
  audioSt = s;
  const x = s.stats || {};
  $('latChip').textContent = !native ? 'podgląd – bez dźwięku' : s.running ? `${x.frames || '?'} pr. · ${(x.bufferMs || 0).toFixed(1)} ms${x.gaps ? ` · przerwy: ${x.gaps}` : ''}` : 'audio zatrzymane';
  $('latChip').style.color = s.running ? '' : 'var(--warn)';
}
on('audio', renderAudio);
on('bank', b => {
  if (b.ready) toast('Fortepian Salamander wczytany do pamięci.');
  else if (b.error) toast('Nie wczytano sampli: ' + b.error + ' Gra synteza.', 6000);
});

// ───────────── start ─────────────
setupTerms({
  play: (frames, o) => playDemo(frames, { ...o, quiet: true }),
  openLesson: id => openLesson(id),
});

async function boot() {
  try {
    const st = await api.loadState();
    if (st?.settings) { try { S = Object.assign(structuredClone(DEFAULT_SETTINGS), JSON.parse(st.settings)); } catch {} }
    if (st?.progress) {
      try { P = C.loadStored(st.progress); } catch (e) { toast('Plik postępu uszkodzony – zaczynam od kopii zapasowej lub od nowa. ' + e.message, 8000); await api.backupState('uszkodzony'); }
    }
  } catch (e) { console.warn(e); }
  setPolishNames(S.polishNames);
  keys.full = S.full88; $('fullBtn').classList.toggle('active', S.full88);
  $('instSel').value = String(S.instrument);
  $('volInst').value = Math.round(S.gains.instrument * 100);
  J.swing = S.swing ?? 0.62;
  updateKbdInfo();
  api.ready().then(async () => {
    api.setInstrument(S.instrument);
    for (const [k, v] of Object.entries(S.gains)) api.setGain(k, v);
    api.setMonitorExternal(S.monitorExternal);
    renderMidi(await api.midiStatus());
    renderAudio(await api.audioStatus());
  }).catch(() => {});
  setInterval(async () => { try { renderAudio(await api.audioStatus()); } catch {} }, 2000);
  setInterval(() => { if (document.visibilityState === 'visible') { C.markDay(P, 1); save(); } }, 60000);
  boot2();
}
function boot2() {
  if (P.profile.level < 0) { openLesson(GROUPS[LEVELS[1].start].ids[0], { force: true }); chooseLevel(true); return; }
  const back = C.comeback(P);
  openLesson(P.current ?? 0, { force: true });
  if (back) toast(`Witaj po ${back.gap} dniach! Proponuję zacząć od „Sesji dnia”.`, 6000);
}
// haki testowe (tylko odczyt stanu i otwarcie lekcji) – używane przez testy UI
if (window.blueHourTest) Object.assign(window.blueHourTest, { openLesson, state: () => L && { id: L.id, stage: L.stage, phase: L.phase, pos: L.pos, earWant: L.ear?.want || null, hints: !!L.hintsShown, mode: L.mode } });
boot();
