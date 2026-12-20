import test from 'node:test';
import assert from 'node:assert/strict';
import { pickFresh } from '../ui/js/kinds.js';

function sim(n, rounds, trials = 20000) {
  let same = 0, pairs = 0, triple = 0, maxShare = 0;
  for (let t = 0; t < trials; t++) {
    const h = [];
    for (let r = 0; r < rounds; r++) h.push(pickFresh(n, h));
    for (let i = 1; i < h.length; i++) { pairs++; if (h[i] === h[i - 1]) same++; if (i > 1 && h[i] === h[i - 1] && h[i] === h[i - 2]) triple++; }
    const c = Array(n).fill(0); h.forEach(x => c[x]++); maxShare = Math.max(maxShare, Math.max(...c) / rounds);
  }
  return { rep: same / pairs, triple, maxShare };
}

test('losowanie: nigdy trzy razy z rzędu ten sam akord', () => {
  for (const n of [2, 3, 4, 6]) assert.equal(sim(n, 8).triple, 0, `n=${n}`);
});
test('losowanie: powtórka zaraz po sobie jest rzadka (4 odpowiedzi < 8%, czysty los = 25%)', () => {
  const r = sim(4, 6); assert.ok(r.rep < 0.08, r.rep);
});
test('losowanie: przy dwóch odpowiedziach powtórka możliwa, ale rzadsza niż 50% (nie da się zgadywać eliminacją)', () => {
  const r = sim(2, 6); assert.ok(r.rep > 0.1 && r.rep < 0.35, r.rep);
});
test('losowanie: każda odpowiedź się pojawia, w rundzie 6 z 3 odpowiedzi żadna nie dominuje', () => {
  const seen = new Set(); const h = [];
  for (let i = 0; i < 60; i++) { const x = pickFresh(5, h.slice(-6)); seen.add(x); h.push(x); }
  assert.equal(seen.size, 5);
  assert.ok(sim(3, 6, 5000).maxShare <= 4 / 6);
});
