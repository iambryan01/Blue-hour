// Łączenie postępu z dwóch urządzeń (lokalny zapis i chmura). Funkcja jest przemienna
// i idempotentna: merge(a, b) = merge(b, a) i merge(a, merge(a, b)) = merge(a, b) – dzięki temu
// kolejność synchronizacji i ponowienia po zerwanym połączeniu niczego nie psują.
//
// Zasady:
//  • zaliczenia (lekcje, egzaminy, projekty) się sumują – nic, co raz zaliczone, nie znika;
//  • liczniki (próby, błędy, czyste wykonania) – maksimum, nigdy suma (bez podwójnego naliczania);
//  • miejsce nauki, poziom i preferencje – nowszy wpis wygrywa (znacznik czasu działania ucznia);
//  • historia sesji – suma zbiorów po identyfikatorze sesji.

const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
const max = (a, b) => Math.max(Number(a) || 0, Number(b) || 0);
const minPos = (a, b) => (a && b ? Math.min(a, b) : a || b || 0);

function mergeKeyStats(a = {}, b = {}) {
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k] || {}, y = b[k] || {};
    out[k] = {
      ok: max(x.ok, y.ok), err: max(x.err, y.err), clean: max(x.clean, y.clean), last: max(x.last, y.last),
      cleanDays: [...new Set([...(x.cleanDays || []), ...(y.cleanDays || [])])].sort().slice(-10),
    };
  }
  return out;
}

export function mergeLesson(x, y) {
  if (!x) return structuredClone(y);
  if (!y) return structuredClone(x);
  const newer = (y.last || 0) > (x.last || 0) ? y : x;
  const phases = {};
  for (const k of new Set([...Object.keys(x.phases || {}), ...Object.keys(y.phases || {})])) phases[k] = max(x.phases?.[k], y.phases?.[k]);
  const done = !!(x.done || y.done);
  return {
    ...x, ...y,
    done, phases,
    n: max(x.n, y.n),
    // termin powtórki z urządzenia, na którym ćwiczono później
    due: done ? (newer.due || max(x.due, y.due)) : 0,
    firstDone: minPos(x.firstDone, y.firstDone) || undefined,
    keys: mergeKeyStats(x.keys, y.keys),
    errors: max(x.errors, y.errors), clean: max(x.clean, y.clean), last: max(x.last, y.last),
  };
}

function lww(a, b, field = 'at') {
  if (!a) return b ? structuredClone(b) : a;
  if (!b) return structuredClone(a);
  return (b[field] || 0) > (a[field] || 0) ? structuredClone(b) : structuredClone(a);
}

function mergeFlags(a = {}, b = {}) { // klucz → { on, at }
  const out = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = lww(a[k], b[k]);
  return out;
}

export function mergeProgress(A, B) {
  if (!isObj(A)) return structuredClone(B);
  if (!isObj(B)) return structuredClone(A);
  const out = structuredClone(A);
  const report = { fromOther: 0, merged: 0 };

  // lekcje
  out.lessons = {};
  for (const k of new Set([...Object.keys(A.lessons || {}), ...Object.keys(B.lessons || {})])) {
    const x = A.lessons?.[k], y = B.lessons?.[k];
    if (y && (!x || (!x.done && y.done))) report.fromOther++;
    if (x && y) report.merged++;
    out.lessons[k] = mergeLesson(x, y);
  }
  // egzaminy
  out.exams = {};
  for (const k of new Set([...Object.keys(A.exams || {}), ...Object.keys(B.exams || {})])) {
    const x = A.exams?.[k] || {}, y = B.exams?.[k] || {};
    const newer = (y.last || 0) > (x.last || 0) ? y : x;
    out.exams[k] = { passed: !!(x.passed || y.passed), attempts: max(x.attempts, y.attempts), last: max(x.last, y.last), failed: newer.failed || [] };
  }
  // techniki
  out.techniques = {};
  for (const k of new Set([...Object.keys(A.techniques || {}), ...Object.keys(B.techniques || {})])) {
    const x = A.techniques?.[k] || {}, y = B.techniques?.[k] || {};
    out.techniques[k] = { ok: max(x.ok, y.ok), err: max(x.err, y.err), clean: max(x.clean, y.clean) };
  }
  // dni nauki: minuty w danym dniu – maksimum (każde urządzenie liczy swoje minuty w sesjach)
  out.days = {};
  for (const k of new Set([...Object.keys(A.days || {}), ...Object.keys(B.days || {})])) out.days[k] = max(A.days?.[k], B.days?.[k]);
  // sesje: suma po id
  const sess = new Map();
  for (const s of [...(A.stats?.sessions || []), ...(B.stats?.sessions || [])]) {
    const p = sess.get(s.id);
    sess.set(s.id, p ? { ...p, end: max(p.end, s.end), minutes: max(p.minutes, s.minutes) } : { ...s });
  }
  const sessions = [...sess.values()].sort((a, b) => (a.start || 0) - (b.start || 0)).slice(-300);
  out.stats = {
    attempts: max(A.stats?.attempts, B.stats?.attempts), ok: max(A.stats?.ok, B.stats?.ok), errors: max(A.stats?.errors, B.stats?.errors),
    ms: sessions.reduce((s, x) => s + (x.minutes || 0) * 60000, 0), sessions,
  };
  // moduły otwarte poza kolejnością, zachowane osierocone lekcje
  out.open = [...new Set([...(A.open || []), ...(B.open || [])])];
  if (A.orphans || B.orphans) out.orphans = { ...(B.orphans || {}), ...(A.orphans || {}) };
  // miejsce nauki: nowszy wpis wygrywa – starsza karta nie cofnie postępu
  out.pos = lww(A.pos, B.pos);
  const curA = A.currentAt || 0, curB = B.currentAt || 0;
  out.current = curB > curA ? B.current : A.current;
  out.currentAt = max(curA, curB);
  // poziom i preferencje
  const pa = A.profile || {}, pb = B.profile || {};
  out.profile = (pb.at || 0) > (pa.at || 0) ? structuredClone(pb) : structuredClone(pa);
  if (!out.profile.chosen && (pa.chosen || pb.chosen)) out.profile = structuredClone(pa.chosen ? pa : pb);
  out.prefs = lww(A.prefs, B.prefs);
  out.favorites = mergeFlags(A.favorites, B.favorites);
  out.savedTerms = mergeFlags(A.savedTerms, B.savedTerms);
  out.notes = mergeFlags(A.notes, B.notes);
  for (const f of ['jams', 'takes']) out[f] = max(A[f], B[f]);
  out.schema = Math.max(A.schema || 0, B.schema || 0);
  out.updatedAt = max(A.updatedAt, B.updatedAt);
  Object.defineProperty(out, '_report', { value: report, enumerable: false });
  return out;
}

// porównanie bez znaczników czasu – czy jest coś nowego do wysłania
export function canonical(x) {
  return JSON.stringify(x, (k, v) => (k === 'updatedAt' || k === 'owner' ? undefined : isObj(v) ? Object.fromEntries(Object.keys(v).sort().map(key => [key, v[key]])) : v));
}
export function sameProgress(a, b) { return canonical(a) === canonical(b); }
