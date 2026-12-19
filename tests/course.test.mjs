import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, GROUPS, TRACKS, trackSeq, WORDS, LEVELS, LEGACY_LESSON, lessonId } from '../ui/js/lessons.js';
import * as K from '../ui/js/kinds.js';
import { grade, Attempt } from '../ui/js/grader.js';
import { identify } from '../ui/js/chords.js';
import { CIRCLE, pc } from '../ui/js/theory.js';
import * as C from '../ui/js/course.js';
import { targetNotes, bandPattern, demoPattern, takeToEvents, writeMidi, readMidi, gradeRhythm, analyzeTake, rhythmPattern } from '../ui/js/music.js';

test('struktura kursu: 15 modułów, trwałe klucze, wszystkie 52 dawne lekcje mają nowe miejsce', () => {
  assert.equal(GROUPS.length, 15);
  assert.ok(LESSONS.length >= 140, `lekcji: ${LESSONS.length}`);
  assert.equal(new Set(LESSONS.map(l => l.key)).size, LESSONS.length, 'unikalne klucze lekcji');
  assert.equal(new Set(GROUPS.map(g => g.key)).size, GROUPS.length, 'unikalne klucze modułów');
  LESSONS.forEach((l, i) => {
    assert.equal(l.id, i);
    assert.match(l.key, /^[a-z0-9-]+$/);
    for (const f of ['title', 'learn', 'goal', 'apply']) assert.ok(l[f] && l[f].length > (f === 'title' ? 3 : 10), `${l.key}.${f}`);
    assert.ok(l.steps.length || l.special === 'oneNote', `${l.key}: teoria krok po kroku`);
    assert.ok(l.why && l.listen && l.needs, `${l.key}: po co / na co zwrócić uwagę / co musisz umieć`);
    assert.ok(['play', 'ear', 'explore', 'transform', 'create'].includes(l.task));
    if (l.task === 'play' || l.task === 'transform') assert.ok(l.seq.length, `${l.key}: ćwiczenie`);
    assert.ok(['any', 'inversion', 'exact', 'line'].includes(l.grade));
  });
  for (let i = 0; i < 52; i++) assert.ok(LEGACY_LESSON.has(i), `dawna lekcja ${i}`);
  assert.equal(LESSONS[lessonId('sv-maj7-7')].legacy, 8);
  assert.equal(LESSONS[lessonId('pr-blues')].legacy, 26);
  assert.equal(LEVELS.length, 4);
  assert.ok(TRACKS.length >= 5);
  assert.ok(WORDS.length >= 13);
});

test('lekcje otwarte: kompletne cele, kryteria i poziomy', () => {
  for (const l of LESSONS) {
    if (l.task === 'ear') { assert.ok(l.ear.items.length >= 2 && l.ear.items.every(it => it.label && it.n.length), l.key); }
    if (l.task === 'explore') { assert.ok(l.explore.start.n && l.explore.paths.length >= 2 && l.explore.goals.length >= 1, l.key); l.explore.paths.forEach(p => assert.ok(p.why && p.n, l.key)); }
    if (l.task === 'transform') { assert.ok(l.levels.length >= 5 && l.checkSeq && l.checkLabels.length === l.checkSeq.length, l.key); }
    if (l.task === 'create') { const c = l.create; assert.ok(c.t && (c.criteria || c.rounds) && c.examples.length, l.key); }
  }
});

test('wszystkie lekcje w 12 tonacjach: zakres klawiatury, poprawna odpowiedź zaliczona, błędna nie', () => {
  for (const l of LESSONS) {
    for (const k of CIRCLE) {
      [...l.seq, ...(l.checkSeq || [])].forEach((s, i) => {
        const t = targetNotes(s, k);
        assert.ok(t.every(n => n >= 21 && n <= 108), `${l.key} k=${k} krok ${i}`);
        const ctx = { rootPc: pc(s.r + k), q: s.q, keyPc: k };
        assert.ok(grade(t, t, l.grade, ctx).ok, `${l.key} k=${k} krok ${i}: poprawna odpowiedź`);
        // ta sama odpowiedź oktawę wyżej
        assert.ok(grade(t.map(n => n + 12), t, l.grade, ctx).ok, `${l.key} oktawa wyżej`);
        // błędna: przesuń najwyższą nutę o półton
        const bad = t.slice(); bad[bad.length - 1] += 1;
        assert.ok(!grade(bad, t, l.grade, ctx).ok, `${l.key} k=${k} krok ${i}: błąd wykryty`);
      });
    }
  }
});

test('teoria lekcji: nazwa jakości zgodna z rozpoznaniem nut celu (we wszystkich tonacjach)', () => {
  // wyjątki uzasadnione (pozostawione świadomie): układy kwartowe i szkieletowe bez tercji/septymy
  const allowed = new Set(['vo-quartal', 'st-modal']);
  const issues = [];
  for (const l of LESSONS.filter(x => x.kind === 'chord')) {
    for (const k of CIRCLE) {
      for (const s of [...l.seq, ...(l.checkSeq || []), ...(l.levels || []).flatMap(v => v.steps)]) {
        if (!s.q || s.q.startsWith('/')) continue;
        const t = targetNotes(s, k);
        if (new Set(t.map(pc)).size < 3) continue;
        const id = identify(t);
        const all = [{ rootPc: null, quality: id.quality, root: id.root }, ...id.alternatives.map(a => ({ quality: a.quality, rootPc: a.rootPc }))];
        const norm = q => ({ 'ø7': 'm7♭5', '°7': 'dim7', '7alt': '7♯9♭13' }[q] ?? q);
        const want = norm(s.q);
        const okQ = [id, ...id.alternatives].some(x => {
          const rp = x.rootPc ?? (x.root ? null : null);
          return (x.quality === want || (want === '13' && x.quality === '13') || (want === '7' && ['7', '13', '9'].includes(x.quality)) || (want === 'maj9' && x.quality === 'maj9') || (want === 'm11' && x.quality === 'm11'));
        });
        if (!okQ && !allowed.has(l.key)) issues.push(`${l.key} ${s.q} k=${k}: rozpoznano ${id.label} [${id.alternatives.map(a => a.symbol)}]`);
      }
    }
  }
  assert.deepEqual([...new Set(issues.map(x => x.replace(/ k=\d+.*/, '')))], []);
});

test('korekta słowna jak w lekcji wzorcowej', () => {
  const r = grade([60, 64, 67, 70], [60, 64, 67, 71], 'any', { rootPc: 0, q: 'maj7', keyPc: 0 });
  assert.equal(r.ok, false);
  assert.equal(r.message, 'Masz B♭. Zostaw C, E i G, przesuń B♭ o klawisz w prawo na B.');
  const miss = grade([60, 64, 67], [60, 64, 67, 71], 'any', { rootPc: 0, q: 'maj7' });
  assert.match(miss.message, /Brakuje B/);
  const inv = grade([64, 67, 72], [67, 72, 76], 'inversion', { rootPc: 0, q: '' });
  assert.match(inv.message, /w basie jest E/);
  // dowolny Cmaj7: przewroty i zdwojenia OK
  assert.ok(grade([52, 60, 67, 71, 76], [60, 64, 67, 71], 'any', { rootPc: 0, q: 'maj7' }).ok);
  // konkretny przewrót pilnuje basu
  assert.ok(!grade([60, 64, 67, 71], [64, 67, 71, 72], 'inversion', {}).ok);
  // dokładny układ ocenia rozstaw
  assert.ok(!grade([60, 64, 67, 71], [55, 60, 64, 71], 'exact', {}).ok);
  assert.ok(grade([67, 72, 76, 83], [55, 60, 64, 71], 'exact', {}).ok);
  // bez podpowiedzi nie zdradza rozwiązania
  assert.ok(!/B/.test(grade([60, 64, 67, 70], [60, 64, 67, 71], 'any', { hints: false, rootPc: 0, q: 'maj7' }).message));
});

test('próba chwytu: jeden błąd na próbę, poprawka bez puszczania', async () => {
  const verdicts = [];
  const target = [60, 64, 67, 71];
  const a = new Attempt({ need: 4, settleMs: 5, onVerdict: (n, info) => { const r = grade(n, target, 'any', {}); verdicts.push([r.ok, info.first]); return r; } });
  [60, 64, 67, 70].forEach(n => a.down(n));
  await new Promise(r => setTimeout(r, 20));
  a.up(70); // przesuwa palec
  a.down(71);
  await new Promise(r => setTimeout(r, 20));
  assert.deepEqual(verdicts, [[false, true], [true, false]]);
  // akord z niewielkim rozrzutem czasowym: werdykt dopiero po komplecie
  const v2 = [];
  const b = new Attempt({ need: 4, settleMs: 10, onVerdict: n => { v2.push(n.length); return grade(n, target, 'any', {}); } });
  b.down(60); await new Promise(r => setTimeout(r, 15)); b.down(64); b.down(67); await new Promise(r => setTimeout(r, 15));
  assert.equal(v2.length, 0, 'brak przedwczesnej oceny przy 3 z 4 nut');
  b.down(71); await new Promise(r => setTimeout(r, 25));
  assert.deepEqual(v2, [4]);
});

test('migracja z Blue Hour 1.3 i ochrona przed uszkodzonym plikiem', () => {
  const old = { level: 1, id: 9, done: { 8: { n: 2, due: 1700000000000 }, 9: { n: 1, due: 1700000000001 } }, ex: { 0: true, 1: true }, days: { '2024-05-01': 1, '2024-05-02': 1 }, sound: 2, bpm: 80, jams: 3 };
  const { P, source } = C.importProgress(JSON.stringify(old));
  assert.equal(source, '1.3');
  assert.equal(P.profile.level, 1);
  const L8 = lessonId('sv-maj7-7'), L9 = lessonId('sv-m7'), L10 = lessonId('sv-hd');
  assert.equal(P.current, 'sv-m7');
  assert.ok(C.isDone(P, L8) && C.isDone(P, L9) && !C.isDone(P, L10));
  assert.equal(P.lessons['sv-maj7-7'].n, 2);
  assert.deepEqual(P.lessons['sv-maj7-7'].keys, {}, 'brak zgadywania historii per tonacja');
  assert.ok(P.exams['legacy-0'].passed && P.exams['legacy-1'].passed, 'stare egzaminy zachowane');
  // moduły z materiałem zdanych egzaminów są otwarte
  assert.ok(C.groupOpen(P, LESSONS[lessonId('ch-majmin')].g) && C.groupOpen(P, LESSONS[L8].g));
  assert.equal(P.sound, 2); assert.equal(P.bpm, 80); assert.equal(P.jams, 3);
  assert.equal(Object.keys(P.days).length, 2);
  assert.deepEqual(P.legacy.original, old);
  // rundtrip 2.x
  const again = C.importProgress(C.exportProgress(P));
  assert.equal(again.source, '2.x');
  assert.ok(C.isDone(again.P, L9));
  assert.throws(() => C.importProgress('{nie json'), /JSON/);
  assert.throws(() => C.importProgress(JSON.stringify({ level: 9, id: 0, done: {}, ex: {}, days: {} })), /level/);
  assert.throws(() => C.importProgress(JSON.stringify({ format: 'blue-hour-progress', schema: 2, data: { lessons: 1 } })), /niekompletny/);
});

test('zapis i ponowne wczytanie (restart aplikacji) zachowuje postęp', () => {
  const P = C.emptyProgress(); P.profile.level = 2; C.setCur(P, 13); C.completeLesson(P, 12);
  P.pos = { key: LESSONS[13].key, stage: 'exercise', phase: 'memory', step: 2, k: 5, at: 1 };
  const back = C.loadStored(JSON.stringify(P));
  assert.equal(back.profile.level, 2); assert.equal(C.curId(back), 13); assert.ok(C.isDone(back, 12));
  assert.deepEqual(back.pos, P.pos, 'miejsce w lekcji zachowane');
  // stary zapis 1.3 też da się wczytać tą samą ścieżką
  assert.ok(C.isDone(C.loadStored(JSON.stringify({ level: 0, id: 1, done: { 0: { n: 1, due: 0 } }, ex: {}, days: {} })), lessonId('start-names')));
  // zapis 2.0/2.1 (klucze liczbowe) → trwałe klucze
  const v2 = { schema: 2, profile: { level: 1 }, current: 11, lessons: { 11: { done: true, n: 1, due: 0, phases: {}, keys: {}, errors: 0, clean: 0, last: 0 } }, exams: { 2: { passed: true } } };
  const up = C.loadStored(JSON.stringify(v2));
  assert.equal(up.schema, 3); assert.equal(up.current, 'pr-251'); assert.ok(up.lessons['pr-251'].done);
  // lekcja dodana w środku programu nie przesuwa postępu: klucze, nie pozycje
  const P3 = C.emptyProgress(); C.completeLesson(P3, lessonId('pr-251'));
  const raw = JSON.parse(JSON.stringify(P3)); assert.ok(raw.lessons['pr-251'].done && !('11' in raw.lessons));
  // nieznany klucz (lekcja usunięta w przyszłej wersji) trafia do „orphans”, nie do innej lekcji
  raw.lessons['nie-ma-takiej'] = { done: true };
  const again3 = C.loadStored(JSON.stringify(raw));
  assert.ok(again3.orphans['nie-ma-takiej'] && !again3.lessons['nie-ma-takiej']);
  assert.throws(() => C.loadStored('{"x":'), /Uszkodzony/);
});

test('zaliczenie, biegłość i powtórki 1/3/7/14/30', () => {
  const P = C.emptyProgress();
  P.profile.level = 1;
  const t0 = Date.UTC(2026, 0, 1, 12);
  C.recordAttempt(P, 8, { phase: 'guided', key: 0, ok: true, hints: true, now: t0 });
  assert.ok(!C.isDone(P, 8));
  C.recordAttempt(P, 8, { phase: 'memory', key: 0, ok: true, now: t0 });
  C.recordAttempt(P, 8, { phase: 'transpose', key: 7, ok: true, now: t0 });
  assert.ok(C.isDone(P, 8));
  assert.equal(C.mastery(P, 8).level, 2, 'pojedyncze dni nie dają opanowania');
  C.recordAttempt(P, 8, { phase: 'review', key: 5, ok: true, now: t0 + C.DAY });
  assert.equal(C.mastery(P, 8).level, 3);
  // trafienie z podpowiedzią nie liczy się jako czyste
  const Q = C.emptyProgress();
  C.recordAttempt(Q, 4, { phase: 'guided', key: 0, ok: true, hints: true, now: t0 });
  assert.equal(C.st(Q, 4).clean, 0);
  // harmonogram
  C.completeLesson(P, 9, t0);
  const seen = [];
  for (let i = 0; i < 5; i++) { C.scheduleReview(P, 9, { clean: true, now: t0 }); seen.push(Math.round((C.st(P, 9).due - t0) / C.DAY)); }
  assert.deepEqual(seen, [3, 7, 14, 30, 30]);
  C.scheduleReview(P, 9, { clean: false, now: t0 });
  assert.ok(C.st(P, 9).due - t0 < 15 * C.DAY);
});

test('egzaminy: maks. 1 błąd, odblokowanie, wskazanie zadań do powtórki', () => {
  const P = C.emptyProgress();
  P.profile.level = 0;
  assert.ok(C.groupOpen(P, 0) && !C.groupOpen(P, 1));
  const ex = C.makeExam(P, 0, () => 0.3);
  const playable = GROUPS[0].ids.filter(i => LESSONS[i].task === 'play');
  assert.equal(ex.tasks.length, playable.length, 'egzamin z lekcji do zagrania');
  ex.errors = 2; ex.failed = [playable[0], playable[0], playable[1]];
  assert.equal(C.finishExam(P, ex), false);
  assert.deepEqual(C.examState(P, 0).failed, [LESSONS[playable[0]].key, LESSONS[playable[1]].key]);
  assert.ok(!C.groupOpen(P, 1));
  const ex2 = C.makeExam(P, 0); ex2.errors = 1;
  assert.equal(C.finishExam(P, ex2), true);
  assert.ok(C.groupOpen(P, 1));
  P.profile.level = 3;
  const g = LESSONS[lessonId('vo-root-a')].g;
  const e3 = C.makeExam(P, g);
  assert.equal(e3.tasks.length, 3 * GROUPS[g].ids.filter(i => LESSONS[i].task === 'play').length, 'trzy rundy');
  assert.ok(new Set(e3.tasks.map(t => t.key)).size > 1);
  // „Gram ze słuchu”: moduły do „Akordy od podstaw” otwarte od startu
  const R = C.emptyProgress(); R.profile.level = 1;
  const chG = LESSONS[lessonId('ch-what')].g;
  assert.ok(C.groupOpen(R, 0) && C.groupOpen(R, chG) && !C.groupOpen(R, chG + 1));
});

test('sesja dnia 10/20/40 i powrót po przerwie', () => {
  const P = C.emptyProgress(); P.profile.level = 1;
  for (const m of [10, 20, 40]) {
    const s = C.dailySession(P, m);
    assert.equal(s.blocks.filter(b => b.min).reduce((a, b) => a + b.min, 0), m);
    assert.deepEqual(s.blocks.filter(b => b.min).map(b => b.kind), ['review', 'new', 'transpose', 'solo']);
  }
  const t0 = Date.UTC(2026, 0, 1);
  C.completeLesson(P, lessonId('sv-maj7-7'), t0);
  C.markDay(P, 20, t0);
  const back = C.comeback(P, t0 + 10 * C.DAY);
  assert.equal(back.gap, 10);
  assert.equal(back.step.type, 'review');
});

test('podkład: długość, odliczenie, wyciszanie partii, pętla', () => {
  for (let i = 0; i < TRACKS.length; i++) {
    const seq = trackSeq(i);
    for (const k of CIRCLE) {
      const p = bandPattern(seq, k, { bpm: 120 });
      assert.equal(p.length, 4 + seq.length * 4);
      assert.equal(p.loop_start, 4);
      assert.ok(p.events.every(e => e.beat >= 0 && e.beat < p.length && e.note >= 0 && e.note <= 127));
      assert.equal(p.events.filter(e => e.beat < 4 && e.part === 3).length, 4, 'odliczenie 4 klików');
      const bass = p.events.filter(e => e.part === 0);
      assert.ok(bass.every(e => e.note >= 28 && e.note <= 52), 'bas w zakresie');
      // bas na „raz” każdego taktu = pryma akordu
      if (!['bossa', 'gospel', 'funk', 'ballad'].includes(TRACKS[i].style)) seq.forEach((s, bar) => { const b = bass.find(e => e.beat === 4 + bar * 4); assert.equal(pc(b.note), pc(s.r + k)); });
    }
  }
  const muted = bandPattern(trackSeq(0), 0, { mute: { 0: true, 1: true } });
  assert.ok(!muted.events.some(e => e.part === 0 || e.part === 1));
  const three = bandPattern(trackSeq(4), 0, { choruses: 3 });
  assert.equal(three.looping, false);
  assert.equal(three.length, 4 + 8 * 4 * 3);
});

test('nagranie → odtworzenie i eksport MIDI z tempem, dynamiką i CC64', () => {
  const take = [
    { type: 'sus', vel: 127, t: 0, beat: 4.0 },
    { type: 'on', note: 60, vel: 100, t: 10, beat: 4.02 },
    { type: 'on', note: 64, vel: 63, t: 260, beat: 4.53 },
    { type: 'off', note: 60, t: 500, beat: 5.0 },
    { type: 'sus', vel: 0, t: 900, beat: 5.8 },
    { type: 'off', note: 64, t: 1000, beat: 6.0 },
    { type: 'on', note: 67, vel: 120, t: 1100, beat: 6.2 },
  ];
  const ev = takeToEvents(take, 120, { beatOrigin: 4 });
  assert.equal(ev.filter(e => e.kind === 0).length, 3);
  assert.ok(Math.abs(ev.find(e => e.note === 60).dur - 0.98) < 1e-9);
  assert.equal(ev.filter(e => e.kind === 1).length, 2);
  const bytes = writeMidi(take, { bpm: 120, beatOrigin: 4, markers: [{ beat: 0, text: 'Dm7' }] });
  const m = readMidi(bytes);
  assert.equal(m.format, 1);
  assert.equal(m.ppq, 960);
  const tempo = m.tracks[0].find(e => e.meta === 0x51);
  assert.equal((tempo.data[0] << 16) | (tempo.data[1] << 8) | tempo.data[2], 500000);
  const notes = m.tracks[1].filter(e => (e.status & 0xf0) === 0x90);
  assert.deepEqual(notes.map(e => e.data), [[60, 100], [64, 63], [67, 120]]);
  assert.equal(notes[0].tick, Math.round(0.02 * 960), 'bez kwantyzacji');
  const cc = m.tracks[1].filter(e => (e.status & 0xf0) === 0xb0);
  assert.deepEqual(cc.map(e => e.data), [[64, 127], [64, 0]]);
  const offs = m.tracks[1].filter(e => (e.status & 0xf0) === 0x80);
  assert.equal(offs.length, 3, 'wiszące nuty zamknięte na końcu');
  // bez pozycji w pulsie – czas w ms
  const raw = writeMidi(take.map(e => ({ ...e, beat: null })), { bpm: 60 });
  assert.equal(readMidi(raw).tracks[1].filter(e => (e.status & 0xf0) === 0x90)[1].tick, Math.round(0.26 * 960));
});

test('rytm: kalibracja i tolerancja; analiza improwizacji bez „oceny muzykalności”', () => {
  const targets = [0.5, 2, 4.5, 6];
  assert.ok(gradeRhythm([0.52, 2.01, 4.49, 6.03], targets, 100).ok);
  const late = gradeRhythm([0.7, 2.2, 4.7, 6.2], targets, 100);
  assert.ok(!late.ok);
  assert.match(late.message, /Spóźniasz/);
  // stałe opóźnienie toru (np. 120 ms) kompensuje kalibracja
  assert.ok(gradeRhythm([0.7, 2.2, 4.7, 6.2], targets, 100, { calibrationMs: 120 }).ok);
  assert.ok(!gradeRhythm([0.5, 2, 4.5], targets, 100).ok);
  const p = rhythmPattern(100, 8);
  assert.equal(p.countIn, 4);
  const seq = trackSeq(0);
  const take = [];
  const notes = [65, 67, 69, 71, 72, 71, 69, 67];
  notes.forEach((n, i) => take.push({ type: 'on', note: n, vel: 90, t: i * 300, beat: 4 + i * 0.5 }));
  notes.forEach((n, i) => take.push({ type: 'on', note: n, vel: 90, t: 4000 + i * 300, beat: 12 + i * 0.5 }));
  const a = analyzeTake(take, { bpm: 120, bars: 4, seq, k: 0, countIn: 4 });
  assert.equal(a.phrases, 2);
  assert.ok(a.repeats >= 1);
  assert.ok(a.tips.length >= 3);
  assert.ok(!a.tips.some(t => /punkt|ocena \d|\/10/.test(t)), 'bez punktowej oceny muzykalności');
});

test('demo lekcji nie zawiera nut użytkownika i ma prawidłowy czas', () => {
  const p = demoPattern([[60, 64, 67], [60, 64, 67, 71]], { bpm: 60 });
  assert.ok(p.events.every(e => e.part === 4));
  assert.deepEqual(p.frameBeats, [0, 2]);
  const sw = demoPattern([[60], [62], [64], [65]], { melodic: true, swing: 2 / 3 });
  assert.deepEqual(sw.frameBeats.map(x => +x.toFixed(3)), [0, 0.667, 1, 1.667]);
});

test('moduły bez dziur: lekcja zaliczona w dalszym module otwiera też wszystkie wcześniejsze', () => {
  const P = C.emptyProgress(); P.profile.level = 1;
  const g7 = LESSONS[lessonId('sv-maj7-7')].g;
  C.completeLesson(P, lessonId('sv-maj7-7'));
  for (let g = 0; g <= g7; g++) assert.ok(C.groupOpen(P, g), `moduł ${g + 1}`);
  assert.ok(!C.groupOpen(P, g7 + 1));
});
