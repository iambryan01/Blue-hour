// Synchronizacja między urządzeniami – algorytm z sync.js (reconcile) z serwerem o tej samej
// semantyce co funkcja SQL save_progress (zapis warunkowy po wersji). To SYMULACJA serwera:
// prawdziwa baza Supabase jest testowana osobno (tests/sql/run.sh – PostgreSQL + RLS).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeProgress, sameProgress, canonical } from '../ui/js/merge.js';
import { reconcile } from '../ui/js/sync.js';
import * as C from '../ui/js/course.js';
import { LESSONS, lessonId } from '../ui/js/lessons.js';

function server() {
  const row = { doc: null, version: 0 };
  return {
    row,
    api: {
      pull: async () => ({ doc: row.doc && structuredClone(row.doc), version: row.version }),
      push: async (doc, base) => {
        if (row.version !== base) return { ok: false, version: row.version, doc: structuredClone(row.doc) };
        row.doc = structuredClone(doc); row.version++;
        return { ok: true, version: row.version };
      },
    },
  };
}
async function sync(device, srv) { const r = await reconcile(device.P, srv.api); device.P = C.loadStored(JSON.stringify(r.merged)); return r; }
const finish = (P, key, k = 0, now = Date.now()) => { const id = lessonId(key); for (const phase of ['guided', 'memory', 'transpose']) C.recordAttempt(P, id, { phase, key: phase === 'transpose' ? 7 : k, ok: true, hints: phase === 'guided', now }); };
const keys = LESSONS.map(l => l.key);

test('scenariusz: komputer A → komputer B → komputer A (lekcje i dokładne miejsce w ćwiczeniu)', async () => {
  const srv = server();
  const A = { P: C.emptyProgress() }, B = { P: C.emptyProgress() };
  // 1–2: konto na A, kilka ukończonych lekcji
  for (const k of keys.slice(0, 7)) finish(A.P, k);
  await sync(A, srv);
  // 3: zaczynam ósmą lekcję, trzy z pięciu kroków ćwiczenia
  const eighth = keys[7];
  C.recordAttempt(A.P, lessonId(eighth), { phase: 'guided', key: 0, ok: true, hints: true });
  A.P.pos = { key: eighth, stage: 'exercise', phase: 'memory', step: 3, k: 0, at: Date.now() };
  C.setCur(A.P, lessonId(eighth));
  await sync(A, srv);
  // 4–6: logowanie na B – ten sam postęp
  await sync(B, srv);
  assert.equal(keys.slice(0, 7).filter(k => C.isDone(B.P, lessonId(k))).length, 7);
  assert.deepEqual(B.P.pos, A.P.pos, 'B kontynuuje od 4. kroku ósmej lekcji');
  assert.equal(B.P.current, eighth);
  // 7–8: B kończy lekcję
  C.recordAttempt(B.P, lessonId(eighth), { phase: 'memory', key: 0, ok: true });
  C.recordAttempt(B.P, lessonId(eighth), { phase: 'transpose', key: 5, ok: true });
  B.P.pos = { key: eighth, stage: 'check', phase: 'summary', step: 0, k: 5, at: Date.now() + 10 };
  await sync(B, srv);
  // 9–10: A widzi zaktualizowany postęp
  await sync(A, srv);
  assert.ok(C.isDone(A.P, lessonId(eighth)));
  assert.equal(A.P.pos.phase, 'summary');
});

test('praca offline na dwóch komputerach: A ma 1–10, B offline 8–12 → konto ma 1–12', async () => {
  const srv = server();
  const A = { P: C.emptyProgress() }, B = { P: C.emptyProgress() };
  await sync(B, srv); // B zalogowany wcześniej, potem traci internet
  for (const k of keys.slice(0, 10)) finish(A.P, k);
  await sync(A, srv);
  for (const k of keys.slice(7, 12)) finish(B.P, k); // offline – bez synchronizacji
  await sync(B, srv); // powrót internetu
  await sync(A, srv);
  for (const d of [A, B]) assert.deepEqual(keys.slice(0, 12).filter(k => C.isDone(d.P, lessonId(k))).length, 12);
  assert.equal(canonical(A.P.lessons), canonical(B.P.lessons), 'oba komputery mają identyczny postęp');
});

test('konflikt wersji w trakcie zapisu: ponowienie łączy obie zmiany', async () => {
  const srv = server();
  const A = { P: C.emptyProgress() }, B = { P: C.emptyProgress() };
  finish(A.P, keys[0]); await sync(A, srv);
  await sync(B, srv);
  finish(A.P, keys[1]); finish(B.P, keys[2]);
  // B pobrał wersję 1; zanim wyśle, A zapisuje wersję 2
  const api = { ...srv.api, pull: async () => { const r = await srv.api.pull(); await sync(A, srv); return r; } };
  const r = await reconcile(B.P, api);
  assert.ok(r.pushed);
  const final = srv.row.doc;
  for (const k of keys.slice(0, 3)) assert.ok(final.lessons[k].done, k);
});

test('stara, pozostawiona karta nie cofa miejsca nauki; powtarzanie lekcji nie kasuje postępu', async () => {
  const srv = server();
  const A = { P: C.emptyProgress() };
  for (const k of keys.slice(0, 5)) finish(A.P, k);
  A.P.pos = { key: keys[5], stage: 'exercise', phase: 'guided', step: 1, k: 0, at: 2000 };
  await sync(A, srv);
  const oldTab = { P: C.loadStored(JSON.stringify(A.P)) };
  oldTab.P.pos = { key: keys[2], stage: 'theory', phase: 'listen', step: 0, k: 0, at: 1000 }; // starszy znacznik
  A.P.pos = { key: keys[6], stage: 'example', phase: 'listen', step: 0, k: 0, at: 3000 };
  await sync(A, srv);
  await sync(oldTab, srv);
  assert.equal(srv.row.doc.pos.key, keys[6], 'nowsza pozycja zostaje');
  // celowe powtórzenie wcześniejszej lekcji: nowe miejsce, ale zaliczenia zostają
  A.P.pos = { key: keys[0], stage: 'exercise', phase: 'guided', step: 0, k: 0, at: 4000 };
  await sync(A, srv);
  assert.equal(srv.row.doc.pos.key, keys[0]);
  for (const k of keys.slice(0, 5)) assert.ok(srv.row.doc.lessons[k].done);
});

test('statystyki nie są naliczane podwójnie, wyniki egzaminów się nie gubią', async () => {
  const srv = server();
  const A = { P: C.emptyProgress() }, B = { P: C.emptyProgress() };
  finish(A.P, keys[0]);
  A.P.stats.sessions.push({ id: 's1', start: 1, end: 2, minutes: 12 });
  A.P.exams['start'] = { passed: true, attempts: 2, last: 5, failed: [] };
  await sync(A, srv); await sync(B, srv);
  const before = canonical(srv.row.doc.lessons);
  const v0 = srv.row.version;
  for (let i = 0; i < 5; i++) { await sync(A, srv); await sync(B, srv); }
  assert.equal(canonical(srv.row.doc.lessons), before, 'wielokrotna synchronizacja niczego nie dodaje');
  assert.ok(srv.row.version - v0 <= 1, 'bez zmian nie ma kolejnych zapisów na serwerze');
  assert.equal(srv.row.doc.stats.sessions.length, 1);
  assert.equal(B.P.stats.ms, 12 * 60000);
  B.P.exams['start'] = { passed: false, attempts: 3, last: 9, failed: [keys[1]] };
  await sync(B, srv);
  assert.equal(srv.row.doc.exams['start'].passed, true, 'zdany egzamin zostaje zdany');
  assert.equal(srv.row.doc.exams['start'].attempts, 3);
});

test('łączenie jest przemienne i idempotentne', () => {
  const a = C.emptyProgress(), b = C.emptyProgress();
  finish(a, keys[0], 0, 1000); finish(b, keys[1], 2, 2000); finish(b, keys[0], 5, 3000);
  a.pos = { key: keys[3], at: 10 }; b.pos = { key: keys[4], at: 20 };
  const ab = mergeProgress(a, b), ba = mergeProgress(b, a);
  assert.deepEqual(JSON.parse(JSON.stringify(ab.lessons)), JSON.parse(JSON.stringify(ba.lessons)));
  assert.equal(ab.pos.key, keys[4]); assert.equal(ba.pos.key, keys[4]);
  assert.deepEqual(JSON.parse(JSON.stringify(mergeProgress(a, ab).lessons)), JSON.parse(JSON.stringify(ab.lessons)));
});
