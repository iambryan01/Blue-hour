// Postęp, migracja z Blue Hour 1.3, powtórki (1/3/7/14/30 dni), biegłość per tonacja
// i technika, egzaminy, sesja dnia.
import { LESSONS, GROUPS, LEVELS } from './lessons.js';
import { CIRCLE } from './theory.js';

export const SCHEMA = 2;
export const DAY = 86400000;
export const INTERVALS = [1, 3, 7, 14, 30];

export function emptyProgress() {
  return {
    schema: SCHEMA, app: 'Blue Hour 2.0',
    profile: { level: -1, theory: 1, tempo: 1, tech: 1, chosen: false },
    current: 0,
    lessons: {}, // id → LessonState
    exams: {}, // g → { passed, attempts, last, failed: [lessonId…] }
    techniques: {}, // tag → { ok, err }
    days: {}, // 'RRRR-MM-DD' → minuty
    sound: 0, bpm: 72, jams: 0,
    settings: {},
    calibrationMs: 0,
    takes: 0,
    legacy: null,
  };
}

export function lessonState(P, id) {
  if (!P.lessons[id]) P.lessons[id] = { done: false, n: 0, due: 0, phases: {}, keys: {}, errors: 0, clean: 0, last: 0 };
  return P.lessons[id];
}

export const isDone = (P, id) => !!P.lessons[id]?.done;
export const passed = (P, g) => !!P.exams[g]?.passed;
export const levelOf = P => LEVELS[P.profile.level] || LEVELS[1];
export const groupOpen = (P, g) => g <= levelOf(P).start || passed(P, g - 1);
export const groupReady = (P, g) => GROUPS[g].ids.every(i => isDone(P, i));

// biegłość: opanowane, gdy zaliczone bez podpowiedzi w ≥3 tonacjach i w ≥2 różnych dniach
export function mastery(P, id) {
  const s = P.lessons[id];
  if (!s) return { level: 0, label: 'nowa' };
  const keys = Object.values(s.keys || {});
  const cleanKeys = keys.filter(k => k.clean > 0).length;
  const days = new Set(keys.flatMap(k => k.cleanDays || [])).size;
  if (cleanKeys >= 3 && days >= 2) return { level: 3, label: 'opanowana', cleanKeys, days };
  if (s.done) return { level: 2, label: cleanKeys ? `zaliczona • bez podpowiedzi w ${cleanKeys} ton.` : 'zaliczona', cleanKeys, days };
  if (s.n || Object.keys(s.phases).length) return { level: 1, label: 'w trakcie', cleanKeys, days };
  return { level: 0, label: 'nowa', cleanKeys, days };
}

const today = (now = Date.now()) => new Date(now).toLocaleDateString('sv-SE');

export function markDay(P, minutes = 0, now = Date.now()) {
  const d = today(now);
  P.days[d] = (P.days[d] || 0) + minutes;
}

/**
 * Wynik jednej próby fazy lekcji.
 * phase: 'guided' | 'memory' | 'transpose' | 'review' | 'exam' | 'ear'
 */
export function recordAttempt(P, id, { phase, key, ok, errors = 0, hints = false, now = Date.now() }) {
  const s = lessonState(P, id);
  const k = (s.keys[key] ||= { ok: 0, err: 0, clean: 0, cleanDays: [], last: 0 });
  if (ok) k.ok++;
  k.err += errors;
  if (ok && !hints && errors === 0) {
    k.clean++;
    const d = today(now);
    if (!k.cleanDays.includes(d)) k.cleanDays.push(d);
    if (k.cleanDays.length > 10) k.cleanDays.shift();
    s.clean++;
  }
  k.last = now;
  s.errors += errors;
  s.last = now;
  if (ok) s.phases[phase] = (s.phases[phase] || 0) + 1;
  for (const tag of LESSONS[id].tags) {
    const t = (P.techniques[tag] ||= { ok: 0, err: 0, clean: 0 });
    if (ok) t.ok++;
    t.err += errors;
    if (ok && !hints && !errors) t.clean++;
  }
  // zaliczenie lekcji: z podpowiedzią + z pamięci + w innej tonacji
  if (!s.done && s.phases.guided && s.phases.memory && s.phases.transpose) completeLesson(P, id, now);
  return s;
}

export function completeLesson(P, id, now = Date.now()) {
  const s = lessonState(P, id);
  s.done = true;
  s.n = Math.max(1, s.n);
  s.due = now + DAY * INTERVALS[0];
  s.firstDone ||= now;
}

// powtórka: dobra (bez błędów i podpowiedzi) wydłuża odstęp, błąd skraca
export function scheduleReview(P, id, { clean, now = Date.now() }) {
  const s = lessonState(P, id);
  if (clean) s.n = Math.min(s.n + 1, INTERVALS.length);
  else s.n = Math.max(0, s.n - 2);
  s.due = now + DAY * (s.n ? INTERVALS[s.n - 1] : 0.25);
}

export const due = (P, now = Date.now()) =>
  LESSONS.filter(l => isDone(P, l.id) && (P.lessons[l.id].due || 0) <= now)
    .sort((a, b) => (P.lessons[a.id].due - P.lessons[b.id].due) || (P.lessons[b.id].errors - P.lessons[a.id].errors));

// najsłabsza tonacja danej lekcji (do ćwiczenia transpozycji)
export function weakKey(P, id, exclude = 0) {
  const s = P.lessons[id];
  let best = null;
  for (const k of CIRCLE) {
    if (k === exclude) continue;
    const st = s?.keys?.[k];
    const score = st ? st.clean * 2 - st.err : -1;
    if (best === null || score < best.score) best = { k, score };
  }
  return best ? best.k : CIRCLE[1];
}

export function nextLesson(P) {
  for (const g of GROUPS) {
    if (!groupOpen(P, g.id)) break;
    const id = g.ids.find(i => !isDone(P, i));
    if (id !== undefined) return { type: 'lesson', id };
    if (!passed(P, g.id)) return { type: 'exam', g: g.id };
  }
  return { type: 'final' };
}

/** Sesja dnia: bloki z czasem. minutes ∈ {10, 20, 40} */
export function dailySession(P, minutes = 20, now = Date.now()) {
  const unit = minutes / 4;
  const reviews = due(P, now);
  const nl = nextLesson(P);
  const done = LESSONS.filter(l => isDone(P, l.id));
  const blocks = [];
  blocks.push(reviews.length
    ? { kind: 'review', min: unit, items: reviews.slice(0, Math.max(1, Math.round(unit / 2.5))).map(l => ({ id: l.id, key: weakKey(P, l.id) })), title: 'Powtórka' }
    : { kind: 'review', min: unit, items: done.slice(-2).map(l => ({ id: l.id, key: weakKey(P, l.id) })), title: done.length ? 'Utrwalenie' : 'Rozgrzewka: klawiatura', fallback: !done.length });
  blocks.push(nl.type === 'lesson' ? { kind: 'new', min: unit, id: nl.id, title: 'Nowa lekcja' } : nl.type === 'exam' ? { kind: 'exam', min: unit, g: nl.g, title: 'Egzamin modułu' } : { kind: 'final', min: unit, title: 'Finał praktyczny' });
  const tr = done.length ? done[(Math.floor(now / DAY)) % done.length] : LESSONS[nl.id ?? 0];
  blocks.push({ kind: 'transpose', min: unit, id: tr.id, key: weakKey(P, tr.id), title: 'Inna tonacja' });
  blocks.push({ kind: 'solo', min: unit, track: done.some(l => l.g >= 6) ? 1 : 0, title: 'Swobodne solo' });
  if (minutes >= 40) blocks.splice(2, 0, { kind: 'ear', min: 0, title: 'Słuch: maj7 / 7 / m7', note: 'w ramach bloku „Nowa lekcja”' });
  return { minutes, blocks };
}

// po przerwie: jeden sensowny krok
export function comeback(P, now = Date.now()) {
  const days = Object.keys(P.days).sort();
  if (!days.length) return null;
  const last = new Date(days.at(-1)).getTime();
  const gap = Math.floor((now - last) / DAY);
  if (gap < 4) return null;
  const r = due(P, now)[0];
  return { gap, step: r ? { type: 'review', id: r.id } : nextLesson(P) };
}

// ───────────── egzamin ─────────────
export function makeExam(P, g, rnd = Math.random) {
  const lv = levelOf(P);
  const ids = GROUPS[g].ids;
  const tasks = [];
  for (let round = 0; round < lv.examRounds; round++) {
    const order = ids.slice();
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    order.forEach((id, j) => tasks.push({ id, key: CIRCLE[(round * 4 + j + g + Math.floor(rnd() * 12)) % lv.examKeys], type: LESSONS[id].exam }));
  }
  return { g, tasks, maxErrors: 1, round: 0, errors: 0, failed: [] };
}

export function finishExam(P, ex, now = Date.now()) {
  const e = (P.exams[ex.g] ||= { passed: false, attempts: 0, last: 0, failed: [] });
  e.attempts++;
  e.last = now;
  const ok = ex.errors <= ex.maxErrors;
  e.failed = [...new Set(ex.failed)];
  if (ok) e.passed = true;
  return ok;
}

// ───────────── import / eksport / migracja ─────────────
export function exportProgress(P) {
  return JSON.stringify({ format: 'blue-hour-progress', schema: SCHEMA, exported: new Date().toISOString(), data: P }, null, 1);
}

const isObj = x => x && typeof x === 'object' && !Array.isArray(x);

/** Rozpoznaje i waliduje plik. Nigdy nie modyfikuje bieżących danych. Rzuca Error z opisem po polsku. */
export function importProgress(text) {
  let raw;
  try { raw = JSON.parse(text); } catch { throw new Error('To nie jest poprawny plik JSON.'); }
  if (isObj(raw) && raw.format === 'blue-hour-progress') {
    const d = raw.data;
    if (!isObj(d) || !isObj(d.lessons) || !isObj(d.exams) || !isObj(d.profile)) throw new Error('Plik Blue Hour 2 jest niekompletny.');
    if (raw.schema > SCHEMA) throw new Error('Plik pochodzi z nowszej wersji aplikacji.');
    const P = Object.assign(emptyProgress(), d);
    for (const id of Object.keys(P.lessons)) if (!LESSONS[+id]) delete P.lessons[id];
    return { P, source: '2.x' };
  }
  return { P: migrate13(raw), source: '1.3' };
}

/** Odczyt własnego zapisu (surowy obiekt schema 2), eksportu 2.x lub danych 1.3. */
export function loadStored(text) {
  let raw;
  try { raw = JSON.parse(text); } catch { throw new Error('Uszkodzony plik postępu.'); }
  if (isObj(raw) && raw.schema >= 2 && isObj(raw.lessons) && isObj(raw.profile)) {
    const P = Object.assign(emptyProgress(), raw);
    for (const id of Object.keys(P.lessons)) if (!LESSONS[+id]) delete P.lessons[id];
    return P;
  }
  return importProgress(text).P;
}

/** Eksport z Blue Hour 1.3 (localStorage.blueHour1): level, id, done, ex, days, sound, bpm, jams. */
export function migrate13(q) {
  if (!isObj(q)) throw new Error('Nieznany format pliku.');
  const bad = [];
  if (!Number.isInteger(q.level) || q.level < -1 || q.level > 3) bad.push('level');
  if (!Number.isInteger(q.id) || !LESSONS[q.id]) bad.push('id');
  if (!isObj(q.done)) bad.push('done');
  if (!isObj(q.ex)) bad.push('ex');
  if (!isObj(q.days)) bad.push('days');
  if (q.sound !== undefined && ![0, 1, 2].includes(q.sound)) bad.push('sound');
  if (q.bpm !== undefined && !(q.bpm >= 40 && q.bpm <= 220)) bad.push('bpm');
  if (bad.length) throw new Error('Plik 1.3 ma nieprawidłowe pola: ' + bad.join(', ') + '.');
  const P = emptyProgress();
  P.profile.level = q.level;
  P.profile.chosen = q.level >= 0;
  P.current = q.id;
  for (const [k, v] of Object.entries(q.done)) {
    const id = +k;
    if (!LESSONS[id] || !isObj(v)) continue;
    // 1.3 nie zapisywało tonacji ani faz – nie zgadujemy historii per tonacja
    P.lessons[id] = { done: true, n: Math.max(1, Math.min(5, v.n | 0)), due: Number(v.due) || Date.now(), phases: { legacy: 1 }, keys: {}, errors: 0, clean: 0, last: 0 };
  }
  for (const [k, v] of Object.entries(q.ex)) if (v && GROUPS[+k]) P.exams[+k] = { passed: true, attempts: 1, last: 0, failed: [] };
  for (const d of Object.keys(q.days)) if (/^\d{4}-\d{2}-\d{2}$/.test(d)) P.days[d] = 0;
  P.sound = q.sound ?? 0;
  P.bpm = q.bpm ?? 72;
  P.jams = Number.isFinite(q.jams) ? q.jams : 0;
  P.legacy = { from: '1.3', original: q, migrated: new Date().toISOString() };
  return P;
}
