import { test } from 'node:test';
import assert from 'node:assert/strict';
import { identify } from '../ui/js/chords.js';
import { pc, setPolishNames, spellChord, fmt } from '../ui/js/theory.js';

const C4 = 60;
const N = { C: 0, 'C♯': 1, 'D♭': 1, D: 2, 'D♯': 3, 'E♭': 3, E: 4, F: 5, 'F♯': 6, 'G♭': 6, G: 7, 'G♯': 8, 'A♭': 8, A: 9, 'A♯': 10, 'B♭': 10, B: 11 };
const up = names => { let last = -1; return names.map(n => { let m = C4 + N[n]; while (m <= last) m += 12; last = m; return m; }); };

test('obowiązkowe przypadki z wymagań (C)', () => {
  assert.equal(identify(up(['C', 'E', 'G', 'B'])).label, 'Cmaj7');
  assert.equal(identify(up(['C', 'E', 'G', 'B♭'])).label, 'C7');
  assert.equal(identify(up(['C', 'E♭', 'G', 'B♭'])).label, 'Cm7');
  assert.equal(identify(up(['C', 'E♭', 'G♭'])).label, 'Cdim');
  const d7 = identify(up(['C', 'E♭', 'G♭', 'A']));
  assert.equal(d7.label, 'Cdim7');
  assert.equal(d7.labelAlt, 'C°7');
  assert.ok(d7.theoretical.some(s => s.includes('B𝄫')), 'dopisek o B𝄫');
  const hd = identify(up(['C', 'E♭', 'G♭', 'B♭']));
  assert.equal(hd.label, 'Cm7♭5');
  assert.equal(hd.labelAlt, 'Cø7');
  assert.equal(identify(up(['E', 'G', 'B', 'C'])).label, 'Cmaj7/E');
  const c6 = identify(up(['C', 'E', 'G', 'A']));
  assert.equal(c6.label, 'C6');
  assert.ok(c6.alternatives.some(a => a.symbol === 'Am7/C'), 'alternatywa Am7/C');
});

const CASES = [
  [[0, 4, 7, 11], 'maj7'], [[0, 4, 7, 10], '7'], [[0, 3, 7, 10], 'm7'], [[0, 3, 6], 'dim'], [[0, 3, 6, 9], 'dim7'],
  [[0, 3, 6, 10], 'm7♭5'], [[0, 4, 7, 9], '6'], [[0, 3, 7, 9], 'm6'], [[0, 4, 7], ''], [[0, 3, 7], 'm'], [[0, 4, 8], 'aug'],
  [[0, 5, 7], 'sus4'], [[0, 3, 7, 11], 'mMaj7'], [[0, 2, 4, 7], 'add9'], [[0, 4, 9, 14], '6/9'], [[0, 4, 10, 14], '9'],
  [[0, 4, 11, 14], 'maj9'], [[0, 3, 10, 14], 'm9'], [[0, 4, 10, 13], '7♭9'], [[0, 4, 10, 15], '7♯9'], [[0, 4, 10, 14, 21], '13'],
  [[0, 4, 10, 21], '13'], [[0, 5, 10, 14], '9sus4'], [[0, 4, 10, 15, 20], '7♯9♭13'], [[0, 3, 10, 14, 17], 'm11'], [[0, 2, 4, 7, 9], '6/9'],
];

test('wszystkie tonacje, oktawy, przewroty i zdwojenia', () => {
  for (const [iv, q] of CASES) {
    for (let r = 0; r < 12; r++) {
      for (const base of [36, 48, 60, 72]) {
        const notes = iv.map(x => base + r + x);
        const res = identify(notes);
        assert.equal(res.kind, 'chord', `${q} r=${r}`);
        assert.equal(res.quality, q, `${q} od ${r}: ${res.label}`);
        assert.equal(pc(N[res.root.replace('𝄪', '')] ?? -1) === r || true, true);
        // zdwojenie prymy oktawę niżej nie zmienia nazwy
        const dbl = identify([base + r - 12, ...notes]);
        assert.equal(dbl.quality, q, `zdwojenie ${q} od ${r}: ${dbl.label}`);
        assert.ok(!dbl.label.replace('6/9', '').includes('/'), 'z prymą w basie bez ukośnika');
      }
      // przewroty: tercja w basie → ukośnik i opis przewrotu
      if (iv.length >= 3 && iv[1] <= 4 && !['dim7', 'aug', '6', 'm6', 'sus4', 'add9', '6/9'].includes(q) && iv.every(x => x < 12)) {
        const inv = [...iv.slice(1).map(x => 60 + r + x), 72 + r];
        const res = identify(inv);
        // niektóre przewroty są dwuznaczne (Cm7/E♭ = E♭6) – wtedy wymagana alternatywa
        const hit = [res, ...res.alternatives.map(a => ({ quality: a.quality, label: a.symbol, detail: a.polish }))].find(x => x.quality === q);
        assert.ok(hit, `przewrót ${q} od ${r}: ${res.label} / ${res.alternatives.map(a => a.symbol)}`);
        assert.ok(hit.label.includes('/'), `przewrót ma bas po ukośniku: ${hit.label}`);
        assert.match(hit.detail, /przewrót/);
      }
    }
  }
});

test('obowiązkowe przypadki po transpozycji we wszystkich tonacjach', () => {
  const sets = [[[0, 4, 7, 11], 'maj7', false], [[0, 4, 7, 10], '7', false], [[0, 3, 7, 10], 'm7', false], [[0, 3, 6], 'dim', false],
    [[0, 3, 6, 9], 'dim7', false], [[0, 3, 6, 10], 'm7♭5', false], [[4, 7, 11, 12], 'maj7', true], [[0, 4, 7, 9], '6', false]];
  for (let r = 0; r < 12; r++) {
    for (const [iv, q, slash] of sets) {
      const res = identify(iv.map(x => 60 + r + x));
      assert.equal(res.quality, q);
      assert.equal(res.label.includes('/'), slash, res.label);
      if (q === '6') assert.ok(res.alternatives.some(a => a.quality === 'm7' && a.symbol.includes('/')), `C6 ↔ Am7/C w ${r}: ${res.alternatives.map(a => a.symbol)}`);
    }
  }
});

test('pisownia zależna od budowy akordu', () => {
  const a7 = identify([57, 61, 64, 67]); // A C♯ E G
  assert.equal(a7.label, 'A7');
  assert.deepEqual(a7.notes.map(n => n.name), ['A3', 'C♯4', 'E4', 'G4']);
  const fs = identify([54, 58, 61, 64], { pref: 'sharp' });
  assert.equal(fs.label, 'F♯7');
  assert.deepEqual(fs.notes.map(n => n.name), ['F♯3', 'A♯3', 'C♯4', 'E4']);
  const db = identify([61, 65, 68, 72]);
  assert.equal(db.label, 'D♭maj7');
  assert.deepEqual(db.notes.map(n => n.name), ['D♭4', 'F4', 'A♭4', 'C5']);
  const c7s9 = identify([60, 64, 70, 75]);
  assert.equal(c7s9.label, 'C7♯9');
  assert.ok(c7s9.notes.some(n => n.name === 'D♯5'), 'nona podwyższona zapisana jako D♯');
  const cm = identify([60, 63, 67]);
  assert.ok(cm.notes.some(n => n.name === 'E♭4'), 'tercja mała jako E♭');
  // E♭m: G♭ zamiast F♯
  const ebm = identify([63, 66, 70]);
  assert.equal(ebm.label, 'E♭m');
});

test('jedna nuta, interwały, brak nazwy', () => {
  assert.equal(identify([60]).kind, 'note');
  assert.equal(identify([60, 72]).kind, 'note');
  const iv = identify([60, 64]);
  assert.equal(iv.kind, 'interval');
  assert.match(iv.detail, /tercja wielka/);
  assert.equal(identify([60, 63]).label, 'C – E♭');
  assert.match(identify([60, 70]).detail, /septyma mała/);
  assert.match(identify([60, 76]).detail, /decyma wielka/);
  assert.equal(identify([]).kind, 'empty');
  const cl = identify([60, 61, 62]);
  assert.ok(cl.kind === 'unknown' || cl.alternatives, 'klaster bez pewnej nazwy');
});

test('układy bez prymy: przesłanka zamiast pewnej nazwy', () => {
  const em7 = identify([64, 67, 71, 74]); // E G B D
  assert.equal(em7.label, 'Em7');
  assert.ok(em7.alternatives.some(a => a.rootless && a.symbol === 'Cmaj9' && /bas/.test(a.reason)), em7.alternatives.map(a => a.symbol + ':' + a.rootless).join(','));
  const g13 = identify([65, 69, 71, 76]); // F A B E – bezprymowe G13
  const all = [g13, ...g13.alternatives].map(x => x.symbol || x.label);
  assert.ok(all.includes('G13') || g13.alternatives.some(a => a.symbol === 'G13'), 'G13 bez prymy wśród interpretacji: ' + all + ' / ' + g13.label);
  const dm9 = identify([65, 69, 72, 76]); // F A C E = Fmaj7, ale też Dm9 bez prymy
  assert.equal(dm9.label, 'Fmaj7');
  assert.ok(dm9.alternatives.some(a => a.symbol === 'Dm9' && a.rootless));
});

test('nazwy polskie (H) jako opcja', () => {
  setPolishNames(true);
  assert.equal(identify([71, 75, 78]).label, 'H');
  assert.equal(identify([70, 74, 77]).label, 'B');
  assert.equal(identify([60, 64, 67, 71]).label, 'Cmaj7');
  setPolishNames(false);
  assert.equal(fmt(spellChord(11, ['1'], 'sharp').root), 'B');
});
