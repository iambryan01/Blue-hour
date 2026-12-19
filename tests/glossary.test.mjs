// Słownik i lekcje: kompletność haseł, spójność odnośników, rozpoznawanie pojęć w tekście (odmiana, frazy wielowyrazowe).
import test from 'node:test';
import assert from 'node:assert/strict';

// terms.js dotyka DOM tylko w setupTerms(); do testów wystarczy minimalny stub
globalThis.document ??= { getElementById: () => null, createElement: () => ({ setAttribute() {}, addEventListener() {}, classList: { add() {} }, style: {} }), body: { appendChild() {} }, addEventListener() {} };
const { TERMS, TERM_BY_ID, CATEGORIES } = await import('../ui/js/glossary.js');
const { findTerms, linkify, lessonsFor, parseNotes, searchTerms } = await import('../ui/js/terms.js');
const { LESSONS } = await import('../ui/js/lessons.js');

test('każde hasło ma wszystkie pola (PL, EN, definicja prosta i szczegółowa, przykład, użycie, pianino)', () => {
  assert.ok(TERMS.length >= 150, `haseł: ${TERMS.length}`);
  const cats = new Set(CATEGORIES.map(c => c[0]));
  for (const t of TERMS) {
    for (const f of ['id', 'pl', 'en', 'cat', 'simple', 'more', 'example', 'usage']) assert.ok(t[f] && String(t[f]).trim(), `${t.id}: brak ${f}`);
    assert.ok(cats.has(t.cat), `${t.id}: zła kategoria ${t.cat}`);
    assert.match(t.id, /^[a-z0-9-]+$/, `${t.id}: identyfikator z polskimi znakami`);
    if (t.piano) assert.ok(parseNotes(t.piano).length > 0, `${t.id}: nieczytelne nuty ${t.piano}`);
  }
});

test('identyfikatory unikalne, powiązania i lekcje wskazują istniejące elementy', () => {
  assert.equal(new Set(TERMS.map(t => t.id)).size, TERMS.length);
  for (const t of TERMS) {
    for (const r of t.related || []) { assert.ok(TERM_BY_ID.has(r), `${t.id} → ${r}`); assert.notEqual(r, t.id, `${t.id} wskazuje sam siebie`); }
    for (const l of t.lessons || []) assert.ok(LESSONS[l], `${t.id} → lekcja ${l}`);
    for (const l of lessonsFor(t.id)) assert.ok(LESSONS[l], `${t.id} → lekcja ${l}`);
  }
});

test('wymagane kategorie i pojęcia są w słowniku', () => {
  const need = ['polton', 'caly-ton', 'interwal', 'pryma', 'tercja-mala', 'tercja-wielka', 'kwinta-czysta', 'septyma-mala', 'septyma-wielka', 'trojdzwiek', 'akord-durowy', 'akord-molowy', 'akord-zmniejszony', 'akord-polzmniejszony', 'akord-dominantowy', 'przewrot', 'voicing', 'rootless', 'shell', 'root-position', 'tonacja', 'skala', 'ii-v-i', 'tonika', 'dominanta', 'swing', 'blues', 'bebop', 'prowadzenie-glosow', 'bas'];
  const missing = need.filter(id => !TERM_BY_ID.has(id));
  assert.deepEqual(missing, []);
});

test('rozpoznawanie: odmiana, frazy wielowyrazowe mają pierwszeństwo, brak fałszywych trafień', () => {
  const id = s => findTerms(s).filter(h => h.id).map(h => h.id);
  assert.deepEqual(id('To jest septyma wielka.'), ['septyma-wielka']);
  assert.deepEqual(id('Gramy septymą małą.'), ['septyma-mala']);
  assert.deepEqual(id('W septymie słychać napięcie'), ['septyma', 'napiecie']);
  assert.ok(id('Dwa przewroty i bas w basie').includes('przewrot'));
  assert.deepEqual(id('Poczekaj na sekundę. Kliknij przycisk.'), []);
  assert.ok(!id('Tonacja F-dur').includes('dur'));
  assert.ok(id('kadencja ii–V–I w durze').includes('ii-v-i'));
});

test('symbole akordów: tylko z jakością lub ukośnikiem; pojedyncza litera nie jest linkiem', () => {
  const ch = s => findTerms(s).filter(h => h.chord).map(h => h.chord);
  assert.deepEqual(ch('Zagraj Cmaj7, potem Dm7 i C/E oraz Bø7'), ['Cmaj7', 'Dm7', 'C/E', 'Bø7']);
  assert.deepEqual(ch('Nuta C i nuta A'), []);
});

test('linkify: tylko pierwsze wystąpienie w bloku, bez linku do bieżącego hasła', () => {
  const h = linkify('półton i jeszcze raz półton', {});
  assert.equal((h.match(/data-term="polton"/g) || []).length, 1);
  const own = linkify('Septyma wielka to jedenaście półtonów', { exclude: 'septyma-wielka' });
  assert.ok(!own.includes('data-term="septyma-wielka"'));
  assert.ok(own.includes('data-term="polton"'));
});

test('wyszukiwanie: PL, EN, bez polskich znaków, skrót i symbol', () => {
  const ids = q => searchTerms(q, '').map(t => t.id);
  assert.ok(ids('septyma wielka').includes('septyma-wielka'));
  assert.ok(ids('half-diminished').includes('akord-polzmniejszony'));
  assert.ok(ids('polton').includes('polton'));
  assert.ok(ids('m7b5').includes('akord-polzmniejszony'));
  assert.ok(ids('maj7').length > 0);
});

test('poprawność teorii w kluczowych hasłach', () => {
  const t = id => TERM_BY_ID.get(id);
  assert.match(t('septyma-wielka').simple, /jedenaście półtonów/);
  assert.match(t('septyma-mala').simple, /dziesięć półtonów/);
  const iv = id => { const n = parseNotes(t(id).piano).map(x => x.midi); return n.map(m => m - n[0]); };
  assert.deepEqual(iv('akord-polzmniejszony'), [0, 3, 6, 10]);   // ø7: septyma mała
  assert.deepEqual(iv('akord-zmniejszony-septymowy'), [0, 3, 6, 9]); // °7: septyma zmniejszona
  assert.equal(parseNotes(t('akord-zmniejszony-septymowy').piano)[3].label, 'B𝄫');
  assert.deepEqual(iv('akord-zmniejszony'), [0, 3, 6]);
  assert.deepEqual(iv('septyma-wielka'), [0, 11]);
  assert.deepEqual(iv('septyma-mala'), [0, 10]);
  assert.match(t('septyma').more + t('septyma').simple, /interwał/);
});

test('każda lekcja ma cel, „co musisz umieć” i „na co zwrócić uwagę”', () => {
  assert.ok(LESSONS.length >= 140);
  for (const l of LESSONS) {
    assert.ok(/^(Nauczysz się|Zbudujesz|Zagrasz|Stworzysz|Nagrasz|Przekształcisz|Zobaczysz|Zharmonizujesz)/.test(l.learn), `lekcja ${l.key}: learn`);
    assert.ok(l.listen?.length > 20, `lekcja ${l.key}: listen`);
    assert.ok(l.needs?.length > 2, `lekcja ${l.key}: needs`);
  }
});
