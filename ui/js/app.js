// Blue Hour 2.0 – interfejs. Silnik audio/MIDI jest natywny (Rust); tu: nauka, ocena, widoki.
import { api, on, native } from './engine.js';
import { Keys } from './keyboard.js';
import { identify, qualityBySymbol } from './chords.js';
import { grade, Attempt, speller } from './grader.js';
import { LESSONS, GROUPS, TRACKS, trackSeq, WORDS, LEVELS } from './lessons.js';
import * as C from './course.js';
import { pc, CIRCLE, keyInfo, spellChord, fmt, setPolishNames, defaultSpell, nameWithOctave } from './theory.js';
import { PART, targetNotes, trans, demoPattern, bandPattern, clickPattern, rhythmPattern, takeToEvents, gradeRhythm, analyzeTake, writeMidi, chordMarkers } from './music.js';

const $ = id => document.getElementById(id);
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
  if (c === 'escape') { stopAll(); return; }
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
  $('kbdInfo').innerHTML = `Klawiatura komputera: <kbd>A</kbd>…<kbd>K</kbd> od ${nameWithOctave(o, defaultSpell(o))} • <kbd>Z</kbd>/<kbd>X</kbd> oktawa • <kbd>Spacja</kbd> pedał • C4 = środkowe C`;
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
    $('playLabel').textContent = prefix ? `Grasz • ${prefix.toLowerCase()}` : 'Grasz';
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
    if (r.kind === 'chord' && r.labelAlt) detail = `${r.labelAlt} • ${detail}`;
    if (r.kind === 'chord') detail += ` • bas ${r.bass}`;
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
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => {
  stopAll();
  if (b.dataset.view === 'learn') openLesson(P.current ?? 0);
  else if (b.dataset.view === 'daily') openDaily();
  else if (b.dataset.view === 'jam') openJam();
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
  updateTarget();
}

// ───────────── panel boczny ─────────────
function renderSide() {
  const done = LESSONS.filter(l => C.isDone(P, l.id)).length;
  const curG = L ? LESSONS[L.id].g : LESSONS[P.current || 0].g;
  let h = `<div class="side-head"><div class="tag">Twój kurs • ${done} / 52</div><progress max="52" value="${done}"></progress>
    <div class="dim" style="font-size:12px;margin-top:4px">${Object.values(P.exams).filter(e => e.passed).length} / 13 egzaminów • poziom: ${esc(C.levelOf(P).name)}</div></div>`;
  for (const g of GROUPS) {
    const open = C.groupOpen(P, g.id), pass = C.passed(P, g.id);
    const n = g.ids.filter(i => C.isDone(P, i)).length;
    h += `<details class="mod ${open ? '' : 'locked'}" ${g.id === curG ? 'open' : ''}><summary><span class="n">${String(g.id + 1).padStart(2, '0')}</span>${esc(g.t)}<span class="st">${pass ? '✓ zdany' : open ? n + '/4' : '🔒'}</span></summary><div class="items">`;
    for (const id of g.ids) {
      const m = C.mastery(P, id);
      const ic = ['○', '◐', '✓', '★'][m.level];
      const cur = L && L.id === id && (view === 'learn' || view === 'review');
      h += `<button class="item ${cur ? 'current' : ''}" data-act="lesson" data-id="${id}" ${open ? '' : 'disabled'} title="${esc(m.label)}"><span class="ic m${m.level}">${ic}</span>${String(id + 1).padStart(2, '0')} ${esc(LESSONS[id].title)}</button>`;
    }
    const ready = C.groupReady(P, g.id);
    h += `<button class="item exam" data-act="exam" data-g="${g.id}" ${open && (ready || pass) ? '' : 'disabled'} title="${ready ? '' : 'Zalicz wszystkie lekcje modułu'}"><span class="ic">◇</span>Egzamin ${pass ? '✓' : ''}</button></div></details>`;
  }
  $('side').innerHTML = h;
}

// ───────────── lekcja ─────────────
const PHASES = [['listen', 'Posłuchaj'], ['guided', 'Z podpowiedzią'], ['memory', 'Z pamięci'], ['transpose', 'Inna tonacja'], ['apply', 'W muzyce']];

function openLesson(id, opts = {}) {
  stopAll();
  const l = LESSONS[id];
  if (!C.groupOpen(P, l.g) && !opts.force) { toast('Ten moduł otworzy się po zdaniu poprzedniego egzaminu.'); return; }
  P.current = id; save();
  L = { id, k: opts.k ?? 0, phase: opts.phase || 'listen', pos: 0, errors: 0, mode: opts.mode || 'lesson', hints: true, msg: '', bad: false, daily: opts.daily || null, ear: null };
  if (L.mode === 'review') { L.phase = 'review'; L.hints = false; }
  view = L.mode === 'review' ? 'review' : 'learn';
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('active', b.dataset.view === (L.daily ? 'daily' : 'learn')));
  newAttempt();
  render();
}

function seq() { return LESSONS[L.id].seq; }
function step() { return seq()[L.pos]; }
function target() { return L.pos < seq().length ? targetNotes(step(), L.k) : []; }
function hintsOn() { return L && (L.phase === 'guided' || L.phase === 'listen') && L.mode !== 'exam'; }

function newAttempt() {
  if (!L) return;
  L.attempt?.reset();
  const t = target();
  if (!t.length) { L.attempt = null; return; }
  const l = LESSONS[L.id];
  const need = l.grade === 'exact' || l.grade === 'inversion' ? new Set(t).size : new Set(t.map(pc)).size;
  const settle = L.mode === 'exam' ? 70 : [150, 120, 100, 80][P.profile.tech ?? 1];
  L.attempt = new Attempt({ need, settleMs: settle, onVerdict: (notes, info) => verdict(notes, info) });
  updateTarget();
}

function ctx() {
  const s = step();
  return { rootPc: pc(s.r + L.k), q: stepQ(s), keyPc: L.k, hints: L.mode !== 'exam' };
}

function taskDown(n) {
  if (!L || view === 'jam' || view === 'free' || view === 'daily' && !L) return;
  if (L.phase === 'apply' || L.done || L.rhythmRunning) return;
  if (L.phase === 'listen') { if (demoPat) return; L.phase = 'guided'; L.pos = 0; newAttempt(); render(); }
  if (L.ear) return;
  const l = LESSONS[L.id];
  if (l.kind === 'line' || l.grade === 'line') { verdict([n], { first: true, why: 'note' }); return; }
  if (!latch) L.attempt?.down(n);
}
function taskUp(n) {
  if (!L || !L.attempt || latch) return;
  if (L.ear || L.phase === 'apply' || L.rhythmRunning) return;
  const l = LESSONS[L.id];
  if (l.kind === 'line') return;
  L.attempt.up(n);
}

function verdict(notes, info) {
  if (!L || L.pos >= seq().length) return { ok: true };
  const l = LESSONS[L.id];
  const r = grade(notes, target(), l.grade, ctx());
  if (r.empty) return r;
  if (r.ok) stepOk(); else stepWrong(r, info.first);
  return r;
}

function stepOk() {
  L.pos++;
  L.msg = L.mode === 'exam' ? '✓' : ['✓ Dobrze', '✓ Tak!', '✓ Brawo', '✓ Jest'][L.pos % 4]; L.bad = false;
  if (L.pos >= seq().length) { phaseDone(); return; }
  newAttempt();
  renderTaskOnly();
}

function stepWrong(r, first) {
  if (first) {
    L.errors++;
    if (L.mode === 'exam') {
      EX.errors++; EX.failed.push(L.id);
      L.msg = `Błąd ${EX.errors}/${EX.maxErrors + 1}`; L.bad = true;
      if (EX.errors > EX.maxErrors) { examEnd(); return; }
      renderTaskOnly(); return;
    }
  }
  if (L.mode === 'exam') return;
  L.msg = r.message || 'Spróbuj jeszcze raz.'; L.bad = true;
  renderTaskOnly();
  if (r.move) { keys.labels.set(r.move.from, '✕'); keys.dirty = true; }
}

function phaseDone() {
  const l = LESSONS[L.id];
  const now = Date.now();
  if (L.mode === 'exam') { examNext(); return; }
  if (L.mode === 'review') {
    const clean = L.errors === 0;
    C.recordAttempt(P, L.id, { phase: 'review', key: L.k, ok: true, errors: L.errors, hints: false, now });
    C.scheduleReview(P, L.id, { clean, now });
    L.done = true; L.msg = clean ? '✓ Czysto, bez podpowiedzi. Następna powtórka później.' : `Zrobione z błędami (${L.errors}). Ta lekcja wróci szybciej.`; L.bad = !clean;
    save(); render();
    if (L.daily) dailyItemDone();
    return;
  }
  if (L.phase === 'guided') {
    C.recordAttempt(P, L.id, { phase: 'guided', key: L.k, ok: true, hints: true, now });
    L.phase = 'memory'; L.msg = '✓ Teraz to samo z pamięci – bez podświetlenia.';
  } else if (L.phase === 'memory') {
    C.recordAttempt(P, L.id, { phase: 'memory', key: L.k, ok: true, errors: L.errors, hints: false, now });
    L.phase = 'transpose';
    L.k = C.weakKey(P, L.id, L.k);
    L.msg = `✓ Z pamięci${L.errors ? ` (błędy: ${L.errors})` : ', bez błędów'}. Teraz ${keyName(L.k)}: te same ruchy od innej nuty.`;
  } else if (L.phase === 'transpose') {
    const was = C.isDone(P, L.id);
    C.recordAttempt(P, L.id, { phase: 'transpose', key: L.k, ok: true, errors: L.errors, hints: false, now });
    L.phase = 'apply';
    L.msg = !was && C.isDone(P, L.id) ? '✓ Lekcja zaliczona! Zastosuj ją w muzyce albo przejdź dalej.' : '✓ Zrobione w innej tonacji.';
  }
  L.pos = 0; L.errors = 0; L.bad = false;
  C.markDay(P, 0);
  save();
  newAttempt();
  render();
  if (L.daily && L.phase === 'apply') dailyItemDone();
}

function nextAfterLesson() {
  const l = LESSONS[L.id];
  if (C.groupReady(P, l.g) && !C.passed(P, l.g)) { openExamIntro(l.g); return; }
  const n = C.nextLesson(P);
  if (n.type === 'lesson') openLesson(n.id);
  else if (n.type === 'exam') openExamIntro(n.g);
  else openFinal();
}

function phaseBar() {
  const s = P.lessons[L.id]?.phases || {};
  return `<div class="phases">${PHASES.map(([id, t]) => `<span class="phase ${L.phase === id ? 'now' : s[id] ? 'done' : ''}" data-act="phase" data-p="${id}">${t}</span>`).join('')}</div>`;
}

function stepsHtml() {
  const l = LESSONS[L.id];
  const showNotes = hintsOn();
  return `<div class="steps">${seq().map((s, i) => {
    const cls = i === L.pos ? 'now' : i < L.pos ? 'past' : '';
    let label;
    if (l.kind === 'line') label = showNotes || i < L.pos ? speller(pc(s.r + L.k), stepQ(s), L.k)(targetNotes(s, L.k)[0]) : '♪';
    else if (L.mode === 'exam' && l.exam === 'ear') label = '♪';
    else label = symbolOf(s, L.k, l, { showBass: l.grade === 'inversion' && !hintsOn() });
    return `<div class="ch ${cls}"><small>${i + 1}</small>${esc(label)}</div>`;
  }).join('')}</div>`;
}

function taskLine() {
  const l = LESSONS[L.id];
  if (L.pos >= seq().length) return '';
  const nm = speller(pc(step().r + L.k), stepQ(step()), L.k);
  const t = target();
  if (hintsOn()) return `${l.kind === 'line' ? 'Zagraj nutę' : 'Zagraj razem'}: <b>${t.map(n => nameWithOctave(n, spellOf(n))).join('  ')}</b>${l.kind !== 'line' ? ' • możesz w innej oktawie' : ''}`;
  if (l.kind === 'line') return `Nuta ${L.pos + 1} z ${t.length && seq().length}. ${L.mode === 'exam' ? 'Powtórz ze słuchu.' : 'Posłuchaj i zagraj z pamięci.'}`;
  const what = { any: 'dowolny układ i przewrót', inversion: 'pilnuj nuty w basie', exact: 'dokładny układ jak w lekcji' }[l.grade];
  return `Zagraj <b>${esc(symbolOf(step(), L.k, l, { showBass: l.grade === 'inversion' }))}</b> • ${what}`;
}
function spellOf(n) {
  const s = step();
  const t = qualityBySymbol(stepQ(s));
  if (!t) return defaultSpell(n, keyInfo(L.k).pref);
  const sp = spellChord(pc(s.r + L.k), t.all, keyInfo(L.k).pref);
  const f = sp.tones.find(x => x.pc === pc(n));
  return f && Math.abs(f.sp.acc) < 2 ? f.sp : defaultSpell(n, keyInfo(L.k).pref);
}

function renderLesson() {
  const l = LESSONS[L.id];
  const g = GROUPS[l.g];
  const title = l.special === 'oneNote' && L.mode !== 'exam' ? 'Co zmienia jedna nuta?' : l.title;
  const theoryOpen = (P.profile.theory ?? 1) <= 1;
  let body = '';
  if (L.mode === 'review') {
    body = `<p class="plain">Powtórka bez podpowiedzi w tonacji ${keyName(L.k)}. ${esc(l.goal)}</p>`;
  } else if (L.phase === 'listen') {
    body = l.special === 'oneNote' ? oneNoteHtml() : `<p class="plain">${esc(l.plain)}</p>${listenHtml()}`;
  } else if (L.phase === 'apply') {
    body = `<p class="plain">${esc(l.plain)}</p>${applyHtml()}`;
  } else {
    const guide = l.special === 'oneNote' && L.phase === 'guided' ? ['1. Zagraj cztery nuty razem.', '2. Puść akord. Zagraj ponownie z górną nutą o klawisz niżej.', '3. Wróć do pierwszego chwytu. Słyszysz różnicę?'][L.pos] || '' : '';
    body = `<p class="plain">${esc(L.phase === 'guided' ? l.plain : L.phase === 'memory' ? 'Zagraj z pamięci. Podświetlenie wyłączone – możesz posłuchać przykładu.' : `Tonacja ${keyName(L.k)}. Te same odległości, inne klawisze. Bez podpowiedzi.`)}</p>${guide ? `<p class="task">${guide}</p>` : ''}`;
  }
  main.innerHTML = `
    <div class="lbl"><span class="tag">${L.mode === 'review' ? 'Powtórka' : 'Lekcja ' + (l.id + 1)} / ${esc(g.t)}${L.daily ? ' • sesja dnia' : ''}</span>
      <span class="push"></span>
      <label class="dim">Tonacja <select id="keySel" ${L.phase === 'transpose' || L.mode === 'review' ? 'disabled' : ''}>${CIRCLE.map(k => `<option value="${k}" ${k === L.k ? 'selected' : ''}>${keyName(k)}</option>`).join('')}</select></label>
      <label class="dim">BPM <input id="bpmIn" type="number" min="40" max="220" value="${P.bpm}" style="width:60px"></label>
    </div>
    <h1>${esc(title)}</h1>
    ${L.mode === 'review' ? '' : phaseBar()}
    ${keyMapHtml()}
    ${body}
    <div id="taskArea">${taskAreaHtml()}</div>
    <details class="more" ${theoryOpen ? '' : ''}><summary>Dlaczego to działa? • Jak mówi się o tym w jazzie</summary>
      <div class="card soft"><p>${esc(l.desc)}</p><p><b>Kiedy tego użyć:</b> ${esc(l.when)}</p><p><b>Cel:</b> ${esc(l.goal)}</p><p class="dim">Kryterium zaliczenia: przejście z podpowiedzią, z pamięci i w innej tonacji. „Opanowana” – bez podpowiedzi w co najmniej 3 tonacjach, w 2 różnych dniach.</p></div></details>`;
  bindLessonControls();
  maybeNamesIntro();
}

// tekst lekcji podaje przykłady od C – w innej tonacji pokaż ich odpowiedniki
function keyMapHtml() {
  if (!L || L.k === 0 || LESSONS[L.id].kind === 'line') return '';
  const l = LESSONS[L.id];
  const pairs = [...new Map(seq().map(s => [symbolOf(s, 0, l), symbolOf(s, L.k, l)])).entries()].filter(([a, b]) => a !== b);
  if (!pairs.length) return '';
  return `<p class="dim" style="margin:2px 0 6px">Przykłady w opisie są od C. W tonacji ${keyName(L.k)}: ${pairs.map(([a, b]) => `${esc(a)} → <b style="color:var(--mint)">${esc(b)}</b>`).join(' • ')}</p>`;
}

function taskAreaHtml() {
  const l = LESSONS[L.id];
  if (L.phase === 'listen' && L.mode !== 'review') return `<div class="btns"><button class="cta" data-act="startGuided">Zagraj z podpowiedzią →</button><button data-act="dict">Słownik • co to znaczy?</button></div>`;
  if (L.phase === 'apply') return `<div class="msg ${L.bad ? 'bad' : ''}">${esc(L.msg)}</div><div class="btns"><button class="cta2" data-act="next">Dalej →</button><button data-act="phase" data-p="guided">Powtórz lekcję</button><button data-act="dict">Słownik</button></div>`;
  if (L.done) return `<div class="msg ${L.bad ? 'bad' : ''}">${esc(L.msg)}</div><div class="btns">${L.daily ? '<button class="cta2" data-act="dailyBack">Wróć do sesji dnia</button>' : `<button class="cta2" data-act="openLesson" data-id="${L.id}">Otwórz lekcję</button>`}</div>`;
  const rhythm = l.rhythm && L.mode !== 'exam' ? `<button data-act="rhythm">♩ Sprawdź rytm z klikiem</button>` : '';
  return `${stepsHtml()}<div class="task">${taskLine()}</div><div class="msg ${L.bad ? 'bad' : ''}" role="status">${esc(L.msg)}</div>
    <div class="btns"><button class="cta" data-act="demo">${demoPat ? '■ Stop' : '▶ Posłuchaj'}</button>${L.pos ? `<button data-act="demoStep">▷ Tylko ten krok</button>` : ''}<button data-act="restart">↺ Od nowa</button>${rhythm}
    ${L.phase === 'memory' || L.phase === 'transpose' ? `<button data-act="peek" title="Pokaż na chwilę – nie liczy się jako czyste zaliczenie">Podpowiedz</button>` : ''}
    <button data-act="dict">Słownik</button></div>`;
}

function renderTaskOnly() {
  if (view !== 'learn' && view !== 'review' && view !== 'exam') return;
  const ta = $('taskArea');
  if (!ta) { render(); return; }
  ta.innerHTML = view === 'exam' ? examTaskHtml() : taskAreaHtml();
  updateTarget();
}

function listenHtml() {
  const l = LESSONS[L.id];
  const frames = seq().map(s => targetNotes(s, L.k));
  const ch = l.kind !== 'line';
  const distinct = [...new Set(seq().map(s => symbolOf(s, L.k, l)))];
  let h = `<div class="card"><h3>Najpierw usłysz różnicę</h3><div class="row">
    <button class="cta" data-act="demo">▶ ${ch ? 'Cała progresja' : 'Cała fraza'}</button>`;
  if (ch) seq().forEach((s, i) => h += `<button data-act="demoFrame" data-i="${i}">▷ ${esc(symbolOf(s, L.k, l))}</button>`);
  if (ch) h += `<button data-act="demoArp">▷ Po jednej nucie</button>`;
  h += `</div><p class="dim" style="margin:6px 0 0">Demo podświetla klawisze na fioletowo i nie wpływa na ocenę.</p></div>`;
  if (ch && distinct.length >= 2) h += `<div class="card soft"><h3>Rozpoznaj ze słuchu</h3>${earHtml(distinct)}</div>`;
  return h;
}

function earHtml(distinct) {
  if (!L.ear) return `<button data-act="earStart">Sprawdź ucho (3 rundy)</button>`;
  const e = L.ear;
  if (e.round >= 3) return `<p>Wynik: ${e.ok} / 3. ${e.ok === 3 ? 'Świetne ucho!' : 'Posłuchaj jeszcze raz różnicy i spróbuj ponownie.'}</p><button data-act="earStart">Jeszcze raz</button>`;
  return `<p>Runda ${e.round + 1}/3: co słyszysz? <button class="mini" data-act="earPlay">▶ Odtwórz</button></p><div class="row">${distinct.map(d => `<button data-act="earAnswer" data-v="${esc(d)}">${esc(d)}</button>`).join('')}</div>${e.last ? `<p class="${e.last.ok ? '' : 'dim'}">${e.last.ok ? '✓ Tak' : '✗ To było ' + esc(e.last.want)}</p>` : ''}`;
}

function oneNoteHtml() {
  const k = L.k, r = 60 + trans(k);
  const pref = keyInfo(k).pref;
  const scale = [0, 2, 4, 5, 7, 9, 11, 12].map(x => r + x);
  const nm = speller(pc(r), 'maj7', k), nm7 = speller(pc(r), '7', k);
  const sp = spellChord(pc(r), ['1', '9', '3', '4', '5', '6', '7'], pref).tones.map(t => fmt(t.sp));
  const ladder = scale.map((n, i) => `<span class="${i === 6 ? 'seven' : ''}"><small>${i + 1}</small>${esc(sp[i % 7])}</span>`).join('');
  const R = nm(r), M7 = nm(r + 11), m7 = nm7(r + 10), F = fmt(spellChord(pc(r + 5), ['1', '3', '6'], pref).root);
  const E = nm(r + 4), A = speller(pc(r + 5), '', k)(r + 9);
  return `<p class="plain">Jedna nuta zmienia charakter akordu. Słuchaj, potem patrz na klawisze, na końcu poznasz nazwę.</p>
  <div class="card"><h3>1. Posłuchaj</h3><div class="row">
    <button data-act="oneN" data-v="tri">▷ ${R}</button><button data-act="oneN" data-v="maj">▷ ${R}maj7</button><button data-act="oneN" data-v="dom">▷ ${R}7</button>
    <button class="cta" data-act="oneN" data-v="cmp">▶ Porównaj</button><button data-act="oneN" data-v="arp">▷ Po jednej nucie</button><button data-act="oneN" data-v="res">▷ ${R}7 → ${F}</button></div>
    <p class="dim" style="margin:6px 0 0">Zmieniający się klawisz miga na klawiaturze.</p></div>
  <div class="card soft"><h3>2. Skąd ta siódemka?</h3>Policz nazwy nut od ${R} – pierwsza też się liczy:<div class="ladder">${ladder}</div>
    ${M7} jest <b>siódme</b>. Od ${R} do ${M7} wykonujesz <b>11 kroków</b> po sąsiednich klawiszach (czarne też się liczą). Tę odległość nazywamy <b>septymą wielką</b>. Zagrałeś ${R}maj7. Siódemka nie oznacza siedmiu palców.
    ${k === 0 ? '<p class="dim">Uwaga: B to polskie H, a B♭ to polskie B (czarny klawisz między A i B).</p>' : ''}</div>
  <div class="card soft"><h3>3. Jeden klawisz w lewo</h3>Zostaw ${R}, ${E} i ${nm(r + 7)}. Przesuń ${M7} o jeden klawisz w lewo – na ${m7}. Teraz od ${R} jest <b>10 półtonów</b>, czyli <b>septyma mała</b>. Słyszysz ${R}7.
    <div class="compare"><div><b>${R}maj7</b> ${R} – ${E} – ${nm(r + 7)} – <span class="key-hl">${M7}</span></div><div><b>${R}7</b> ${R} – ${E} – ${nm(r + 7)} – <span class="key-hl">${m7}</span></div></div></div>
  <details class="more"><summary>4. Dlaczego mówi się „dominanta”?</summary><div class="card soft">Posłuchaj ${R}7 → ${F} (przycisk wyżej). ${E} idzie o klawisz w prawo na ${F}, a ${m7} o klawisz w lewo na ${A}. Te dwa małe ruchy domykają frazę. W tonacji ${F}-dur akord ${R}7 pełni rolę <b>dominanty</b> – zapowiada powrót do domu. W bluesie ten sam chwyt może być już domem: tam ${R}7 to stabilny akord tonacji.</div></details>
  <div class="card soft"><h3>5. Twoja kolej</h3>Za chwilę: rozpoznanie ze słuchu, zagranie z pamięci, zbudowanie tych akordów od innej nuty i użycie ich we własnej frazie. Jeśli zagrasz ${R}7 zamiast ${R}maj7, usłyszysz dokładnie, który klawisz przesunąć – bez puszczania pozostałych.</div>
  <div class="card soft"><h3>Rozpoznaj ze słuchu</h3>${earHtml([R + 'maj7', R + '7'])}</div>`;
}

function applyHtml() {
  const l = LESSONS[L.id];
  const jam = l.jam != null ? `<button class="cta" data-act="toJam" data-t="${l.jam}">Graj z podkładem: ${esc(TRACKS[l.jam].t)}</button>` : '';
  const m = C.mastery(P, L.id);
  return `<div class="card"><h3>W muzyce</h3><p>${esc(l.apply)}</p><p class="dim">Kiedy: ${esc(l.when)}</p><div class="row">${jam}<button data-act="toFree">Swobodna gra</button></div>
    <p class="dim" style="margin-top:8px">Stan: ${esc(m.label)}. ${m.level < 3 ? 'Do „opanowana”: bez podpowiedzi w 3 tonacjach, w 2 różnych dniach (powtórki zrobią to za Ciebie).' : ''}</p></div>`;
}

function bindLessonControls() {
  const ks = $('keySel');
  if (ks) ks.onchange = () => { L.k = +ks.value; L.pos = 0; L.msg = ''; stopDemo(); newAttempt(); render(); };
  const b = $('bpmIn');
  if (b) b.onchange = () => { P.bpm = Math.min(220, Math.max(40, +b.value || 72)); save(); };
}

function updateTarget() {
  const box = $('targetBox');
  keys.labels = new Map();
  let tgt = [], sym = '—', notes = '';
  if (L && (view === 'learn' || view === 'review' || view === 'exam') && L.pos < seq().length && L.phase !== 'apply' && !L.done) {
    const l = LESSONS[L.id];
    tgt = target();
    const exam = view === 'exam';
    sym = l.kind === 'line' ? (hintsOn() ? speller(pc(step().r + L.k), stepQ(step()), L.k)(tgt[0]) : '♪') : exam && l.exam === 'ear' ? '♪' : symbolOf(step(), L.k, l, { showBass: l.grade === 'inversion' && !hintsOn() });
    notes = hintsOn() ? tgt.map(n => nameWithOctave(n, spellOf(n))).join(' ') : exam ? 'bez podpowiedzi' : 'z pamięci';
    if (hintsOn()) tgt.forEach(n => keys.labels.set(n, fmt(spellOf(n))));
  } else if (view === 'jam' && J.nowChord) {
    sym = J.nowChord; notes = 'akord podkładu';
  }
  box.hidden = view === 'free';
  $('tgtSym').textContent = sym;
  $('tgtNotes').textContent = notes;
  keys.target = new Set(hintsOn() ? tgt : []);
  keys.autoRange(tgt);
  keys.dirty = true;
}

// ───────────── demo (silnik gra, UI tylko podświetla) ─────────────
function playDemo(frames, { melodic = false, swing = 0.5 } = {}) {
  stopDemo();
  const p = demoPattern(frames, { bpm: Math.max(50, P.bpm), melodic, swing });
  demoPat = { p, frames };
  api.play(p);
  if (view !== 'jam') renderTaskOnly();
}
function stopDemo() {
  if (!demoPat) return;
  demoPat = null; keys.demo = new Set(); keys.dirty = true;
  api.stopSeq();
}
on('transport', t => {
  if (demoPat && t.patternId === demoPat.p.id) {
    if (!t.playing) { demoPat = null; keys.demo = new Set(); keys.dirty = true; if (L) renderTaskOnly(); return; }
    const fb = demoPat.p.frameBeats;
    let i = -1;
    fb.forEach((b, j) => { if (t.beat >= b) i = j; });
    const cur = i >= 0 ? demoPat.frames[i] : [];
    const next = new Set(cur);
    if ([...next].join() !== [...keys.demo].join()) {
      keys.demo.forEach(n => keys.noteOff(n, 'demo'));
      next.forEach(n => keys.noteOn(n, 'demo'));
      keys.demo = next; keys.autoRange(); keys.dirty = true;
    }
  }
  if (J.pattern && t.patternId === J.pattern.id) jamTransport(t);
  if (rhythmPat && t.patternId === rhythmPat.id && !t.playing) rhythmFinish();
});

// ───────────── akcje (delegacja kliknięć) ─────────────
const actions = {
  lesson: d => openLesson(+d.id),
  openLesson: d => openLesson(+d.id),
  exam: d => openExamIntro(+d.g),
  startGuided: () => { L.phase = 'guided'; L.pos = 0; L.msg = ''; newAttempt(); render(); },
  phase: d => { if (L.mode !== 'lesson') return; L.phase = d.p; L.pos = 0; L.errors = 0; L.msg = ''; stopDemo(); newAttempt(); render(); },
  next: () => nextAfterLesson(),
  demo: () => {
    if (demoPat) { stopDemo(); renderTaskOnly(); return; }
    const l = LESSONS[L.id];
    playDemo(seq().map(s => targetNotes(s, L.k)), { melodic: l.kind === 'line', swing: l.swing });
  },
  demoStep: () => playDemo([target().length ? target() : targetNotes(seq()[0], L.k)]),
  demoFrame: d => playDemo([targetNotes(seq()[+d.i], L.k)]),
  demoArp: () => playDemo(seq().flatMap(s => targetNotes(s, L.k).map(n => [n])), { melodic: true }),
  restart: () => { if (L.mode === 'exam') return; L.pos = 0; L.errors = 0; L.msg = ''; newAttempt(); renderTaskOnly(); },
  peek: () => { const t = target(); keys.target = new Set(t); t.forEach(n => keys.labels.set(n, fmt(spellOf(n)))); keys.dirty = true; L.errors++; L.msg = 'Podpowiedź pokazana – ta próba nie będzie „czysta”.'; renderTaskOnly(); setTimeout(() => { keys.target = new Set(); keys.dirty = true; }, 1600); },
  dict: () => openDict(),
  rhythm: () => startRhythm(false),
  earStart: () => { L.ear = { round: 0, ok: 0, want: null, last: null }; earPlay(); },
  earPlay: () => earPlay(),
  earAnswer: d => {
    const e = L.ear; if (!e || !e.want) return;
    const ok = d.v === e.want;
    e.ok += ok ? 1 : 0; e.last = { ok, want: e.want }; e.round++; e.want = null;
    const t = (P.techniques['słuch'] ||= { ok: 0, err: 0, clean: 0 }); if (ok) t.ok++; else t.err++;
    save(); render();
    if (e.round < 3) setTimeout(earPlay, 600);
  },
  oneN: d => {
    const r = 60 + trans(L.k);
    const tri = [r, r + 4, r + 7], maj = [...tri, r + 11], dom = [...tri, r + 10], F = [r + 5, r + 9, r + 12, r - 7 + 12];
    const map = { tri: [tri], maj: [maj], dom: [dom], cmp: [tri, maj, dom], arp: [...maj.map(n => [n]), [r + 10]], res: [dom, [r + 5 - 12, r + 5, r + 9, r + 12]] };
    playDemo(map[d.v], { melodic: d.v === 'arp' });
    if (d.v === 'cmp' || d.v === 'dom' || d.v === 'maj') { keys.labels.set(r + 11, '7'); keys.labels.set(r + 10, '♭7'); keys.hint = new Set([pc(r + 10), pc(r + 11)]); setTimeout(() => { keys.hint = new Set(); keys.dirty = true; }, 4000); }
    if (d.v === 'res') { keys.hint = new Set([pc(r + 4), pc(r + 5), pc(r + 10), pc(r + 9)]); setTimeout(() => { keys.hint = new Set(); keys.dirty = true; }, 4000); }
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
  // demo bez podświetlania klawiszy (żeby nie zdradzić odpowiedzi)
  const p = demoPattern([e.notes], { bpm: P.bpm });
  api.play(p);
  render();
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
    L.msg = (ok ? '✓ ' : '✗ ') + res.message + (harmonyOk ? '' : ' • nie te dźwięki');
    L.bad = !ok;
    if (EX.errors > EX.maxErrors) { examEnd(); return; }
    L.pos = seq().length; renderTaskOnly();
    setTimeout(() => examNext(), 1400);
    return;
  }
  L.msg = (ok ? '✓ ' : '') + res.message + (harmonyOk ? '' : ' Sprawdź też dźwięki.');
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
  main.innerHTML = `<div class="tag">Egzamin • moduł ${g + 1}</div><h1>${esc(GROUPS[g].t)}</h1>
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
  const rhythmBtn = t.type === 'rhythm' ? `<button class="cta" data-act="exRhythm">♩ Start z odliczeniem</button>` : '';
  const demoBtn = t.type === 'ear' ? `<button class="cta" data-act="demo">${demoPat ? '■ Stop' : '▶ Posłuchaj'}</button>` : '';
  return `${stepsHtml()}<div class="task">${t.type === 'rhythm' ? `Rytm: ${l.rhythm.map(b => (b + 1).toFixed(b % 1 ? 2 : 0)).join(' · ')} (licząc od „raz”, takt 4/4)` : taskLine()}</div>
   <div class="msg ${L.bad ? 'bad' : ''}">${esc(L.msg)}</div><div class="btns">${demoBtn}${rhythmBtn}<span class="dim">${kind} • tonacja ${keyName(L.k)}</span></div>`;
}
actions.exRhythm = () => startRhythm(true);
function renderExam() {
  if (!L) return;
  const l = LESSONS[L.id];
  main.innerHTML = `<div class="lbl"><span class="tag">Egzamin • moduł ${EX.g + 1} • zadanie ${EX.round + 1} / ${EX.tasks.length}</span><span class="push"></span><span class="dim">Błędy: ${EX.errors} / ${EX.maxErrors + 1}</span></div>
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
    ? `<div class="tag">Egzamin zdany</div><h1>Moduł ${g + 1} zaliczony ✓</h1><p class="plain">Błędy: ${EX.errors}. ${g === 12 ? 'Czas na finał praktyczny – trzy obiegi „Nocnej zmiany”.' : 'Kolejny moduł jest otwarty.'}</p>
       <div class="btns"><button class="cta" id="exNext">${g === 12 ? 'Finał praktyczny →' : 'Następny moduł →'}</button></div>`
    : `<div class="tag">Egzamin niezdany</div><h1>${quit ? 'Przerwano' : 'Jeszcze nie tym razem'}</h1><p class="plain">${quit ? '' : `Błędy: ${EX.errors} (dopuszczalny ${EX.maxErrors}).`} Twoje wyniki lekcji zostają.</p>
       ${failed.length ? `<div class="card"><h3>Do powtórki</h3>${failed.map(id => `<button data-act="lesson" data-id="${id}">${String(id + 1).padStart(2, '0')} ${esc(LESSONS[id].title)} • ${({ build: 'budowa akordu', inversion: 'przewroty', ear: 'słuch', rhythm: 'rytm' })[LESSONS[id].exam]}</button> `).join('')}</div>` : ''}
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
  view = 'daily'; L = null;
  setView('daily');
}
function renderDaily() {
  const back = C.comeback(P);
  const elapsed = Math.round((Date.now() - D.startedAt) / 60000);
  const blk = D.blocks.filter(b => b.min);
  main.innerHTML = `<div class="tag">Sesja dnia</div><h1>Plan na ${D.minutes} minut</h1>
    <div class="row" style="margin:4px 0 10px">${[10, 20, 40].map(m => `<button class="${D.minutes === m ? 'active' : ''}" data-dm="${m}">${m} min</button>`).join('')}<span class="dim">Minęło: ${elapsed} min</span></div>
    ${back ? `<div class="card"><h3>Witaj z powrotem po ${back.gap} dniach</h3><p>Jeden sensowny krok: ${back.step.type === 'review' ? `powtórz „${esc(LESSONS[back.step.id].title)}”` : back.step.type === 'lesson' ? `lekcja „${esc(LESSONS[back.step.id].title)}”` : 'egzamin modułu'}.</p></div>` : ''}
    ${blk.map((b, i) => `<div class="card ${D.doneBlocks.has(i) ? 'soft' : ''}"><div class="row"><h3 style="margin:0">${D.doneBlocks.has(i) ? '✓ ' : ''}${b.min} min • ${esc(b.title)}</h3><span class="push"></span><button class="${D.doneBlocks.has(i) ? '' : 'cta'}" data-blk="${i}">${D.doneBlocks.has(i) ? 'Jeszcze raz' : 'Start'}</button></div>
      <p class="dim" style="margin:4px 0 0">${blockDesc(b)}</p></div>`).join('')}
    <p class="dim">Powtórki wracają po 1, 3, 7, 14 i 30 dniach; błąd skraca odstęp. Opanowanie liczy się tylko bez podpowiedzi.</p>`;
  main.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => openDaily(+b.dataset.dm));
  main.querySelectorAll('[data-blk]').forEach(b => b.onclick = () => startBlock(+b.dataset.blk));
}
function blockDesc(b) {
  if (b.kind === 'review') return b.items.length ? b.items.map(it => `${esc(LESSONS[it.id].title)} (${keyName(it.key)})`).join(' • ') : 'Klawiatura i interwały – rozgrzewka.';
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
  toast('Blok sesji zaliczony ✓');
}

// ───────────── jam session ─────────────
function openJam() {
  stopAll();
  L = null; view = 'jam';
  J.final = null;
  setView('jam');
}
function jamSeq() { return trackSeq(J.track); }
function chordName(s, k) { return symbolOf(s, k, null); }
function renderJam() {
  const t = TRACKS[J.track];
  const fin = J.final;
  main.innerHTML = `<div class="lbl"><span class="tag">${fin ? 'Finał praktyczny' : 'Studio • 4/4'}</span></div>
    <h1>${fin ? 'Własny chorus • „Nocna zmiana”' : esc(t.t)}</h1>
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
      <button class="cta" id="jPlay">${J.playing ? '■ Stop' : '▶ Graj podkład'}</button>
      <button id="jRec" class="${J.recording ? 'active' : ''}">${J.recording ? '■ Zakończ nagranie' : '● Nagraj'}</button>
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
  J.report = `${a.notes} nut • ${a.bars} taktów • ${a.phrases} fraz\n• ` + a.tips.join('\n• ');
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
  L = null; view = 'jam';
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
  L = null; view = 'free';
  setView('free');
}
function renderFree() {
  main.innerHTML = `<div class="tag">Swobodna gra</div><h1>Graj bez ocen i podpowiedzi</h1>
    <p class="plain">Odczyt akordu pokazuje, co grasz. Nic nie jest oceniane. Możesz włączyć metronom i nagrać pomysł do pliku MIDI.</p>
    <div class="card"><div class="controls">
      <label>BPM <input id="fBpm" type="number" min="40" max="300" value="${J.bpm}"></label>
      <button id="fMet">${J.playing ? '■ Stop' : '♩ Metronom'}</button>
      <button id="fRec" class="${J.recording ? 'active' : ''}">${J.recording ? '■ Zakończ nagranie' : '● Nagraj (z klikiem)'}</button>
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

// ───────────── słownik (szuflada – nie przerywa lekcji) ─────────────
function openDict() {
  if (view === 'exam') { toast('Słownik jest niedostępny podczas egzaminu.'); return; }
  $('drawer').hidden = false;
  const draw = q => {
    const f = q ? WORDS.filter(([a, b]) => (a + b).toLowerCase().includes(q.toLowerCase())) : WORDS;
    $('dictBody').innerHTML = f.map(([a, b]) => `<details ${q ? 'open' : ''}><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join('') || '<p class="dim">Brak wyników.</p>';
  };
  $('dictSearch').oninput = e => draw(e.target.value);
  draw('');
}
$('drawerClose').onclick = () => { $('drawer').hidden = true; };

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
  const m = modal(`<div class="tag">Blue Hour • punkt startu</div><h1>${first ? 'Cześć! Jak dziś grasz?' : 'Poziom i tempo nauki'}</h1>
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
        const m = modal(`<div class="tag">Test • ${i + 1}/4</div><h1>${q.q}</h1><div class="btns"><button id="tPlay" class="cta">▶ Odtwórz</button></div><div class="btns">${q.opts.map((o, j) => `<button data-a="${j}">${o}</button>`).join('')}<button data-a="-1" class="ghost">Nie wiem</button></div>`);
        const play = () => api.play(demoPattern([q.ear[pick]], { bpm: 60 }));
        $('tPlay').onclick = play; play();
        m.querySelectorAll('[data-a]').forEach(b => b.onclick = () => res(+b.dataset.a === pick));
      } else {
        modal(`<div class="tag">Test • ${i + 1}/4</div><h1>${q.q}</h1><p class="plain">Graj na klawiaturze MIDI, myszą albo klawiaturą komputera.</p><div class="btns"><button id="tSkip" class="ghost">Pomiń</button></div>`);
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
    <div class="grid3"><div class="stat card"><b>${days}</b>dni gry</div><div class="stat card"><b>${done} / 52</b>lekcji zaliczonych • ${mastered} opanowanych</div><div class="stat card"><b>${Object.values(P.exams).filter(e => e.passed).length} / 13</b>egzaminów</div></div>
    <h2>Moduły</h2>${GROUPS.map(g => { const n = g.ids.filter(i => C.isDone(P, i)).length; const mm = g.ids.filter(i => C.mastery(P, i).level === 3).length; return `<div class="row" style="font-size:12.5px"><span style="width:210px">${g.id + 1}. ${esc(g.t)}</span><div class="bar" style="flex:1"><i style="width:${n * 25}%"></i></div><span class="dim" style="width:150px">${n}/4 • opanowane ${mm} ${C.passed(P, g.id) ? '• ✓ egzamin' : ''}</span></div>`; }).join('')}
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
    try { await api.startAudio(c); S.audio = c; save(); msg('✓ Działa'); }
    catch (e) { msg('✗ ' + e); }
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
  return `${s.running ? '● działa' : '○ zatrzymane'} • ${s.message || ''}
bufor: ${x.frames} próbek = ${(x.bufferMs || 0).toFixed(2)} ms przy ${x.sampleRate} Hz
opóźnienie wyjścia raportowane przez sterownik: ${x.driverLatencyMs ? x.driverLatencyMs.toFixed(2) + ' ms' : 'brak danych'}
oczekiwanie zdarzenia MIDI na bufor: śr. ${(x.eventWaitAvgMs || 0).toFixed(2)} ms, maks. ${(x.eventWaitMaxMs || 0).toFixed(2)} ms (${x.events || 0} zdarzeń)
szacunek MIDI → wyjście (bez czasu przetworników i USB): ${((x.eventWaitAvgMs || 0) + (x.driverLatencyMs || x.bufferMs * 2 || 0)).toFixed(1)} ms – NIEZWERYFIKOWANY sprzętowo
przerwy audio (wykryte luki): ${x.gaps || 0} • przeciążenia DSP: ${x.overloads || 0} • obciążenie: ${(x.dspLoad || 0).toFixed(1)}% (maks. ${(x.dspLoadMax || 0).toFixed(1)}%) • głosy: ${x.voices || 0}`;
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
  <p class="dim">Wersja ${esc(info.version)} • dane: ${esc(info.dataDir || '')}</p>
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
    keys.hint = new Set(); keys.demo = new Set(); keys.dirty = true;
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
  $('latChip').textContent = !native ? 'podgląd – bez dźwięku' : s.running ? `${x.frames || '?'} pr. • ${(x.bufferMs || 0).toFixed(1)} ms${x.gaps ? ` • przerwy: ${x.gaps}` : ''}` : 'audio zatrzymane';
  $('latChip').style.color = s.running ? '' : 'var(--warn)';
}
on('audio', renderAudio);
on('bank', b => {
  if (b.ready) toast('Fortepian Salamander wczytany do pamięci.');
  else if (b.error) toast('Nie wczytano sampli: ' + b.error + ' Gra synteza.', 6000);
});

// ───────────── start ─────────────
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
boot();
