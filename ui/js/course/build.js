// Budowanie programu kursu. Każdy moduł i każda lekcja ma trwały identyfikator tekstowy (key).
// Postęp jest zapisywany po kluczach, więc dodanie lekcji w środku albo zmiana kolejności
// nie przypisze postępu do niewłaściwej lekcji. Indeks (id) to tylko pozycja w bieżącym programie.
//
// Wzorzec kroków ćwiczenia (jak w 1.3): "pryma:jakość:nuty" – pryma i nuty w półtonach od C,
// nuty względem C4 (60). Dla lekcji melodycznych (line) każdy krok to jedna nuta.
// grade: any | inversion | exact | line (patrz grader.js)
//
// Teoria krok po kroku (steps): S(tekst, nuty, opcje) – nuty jak wyżej, kilka akordów po kolei
// rozdziela „|”. Opcje: 'a' – zagraj po kolei (arpeggio), 's' – pokaż na pięciolinii.

export const GROUPS = [];
export const LESSONS = [];
export const BY_KEY = new Map();
export const GROUP_BY_KEY = new Map();

export function mod(key, t, short, o = {}) {
  if (GROUP_BY_KEY.has(key)) throw new Error('Powtórzony klucz modułu ' + key);
  const g = { id: GROUPS.length, key, t, short, ids: [], level: o.level ?? 0, intro: o.intro || '', legacy: o.legacy ?? null };
  GROUPS.push(g);
  GROUP_BY_KEY.set(key, g);
}

export function parse(pattern) {
  return pattern.trim().split(/\s+/).map(item => {
    const [r, q, ns] = item.split(':');
    return { r: +r, q, ns: ns.split(',').map(Number) };
  });
}

export const S = (t, n = null, o = '') => ({ t, n, arp: o.includes('a'), staff: o.includes('s') });

export function L(o) {
  if (!o.key) throw new Error('Lekcja bez klucza: ' + o.title);
  if (BY_KEY.has(o.key)) throw new Error('Powtórzony klucz lekcji ' + o.key);
  const g = GROUPS.length - 1, id = LESSONS.length;
  const task = o.task || 'play';
  let seq = [];
  if (o.levels) o.levels.forEach(lv => { lv.steps = parse(lv.seq); });
  if (o.seq) seq = parse(o.seq);
  else if (o.levels) seq = o.levels.filter((_, i) => (o.play || o.levels.map((__, j) => j)).includes(i)).flatMap(lv => lv.steps);
  else if (o.line) seq = o.line.trim().split(/\s+/).map(n => ({ r: o.r || 0, q: o.q ?? '', ns: [+n] }));
  const isLine = !!o.line || o.kind === 'line';
  const grade = o.grade || (isLine ? 'line' : 'any');
  const lesson = {
    id, key: o.key, legacy: o.legacy ?? null, g,
    kind: isLine ? 'line' : 'chord', task,
    title: o.title,
    learn: o.learn, needs: o.needs || '', why: o.why || '', steps: o.steps || [], listen: o.listen || '',
    // pola z 2.0 (używane jako zapas w starszych widokach)
    plain: o.plain || '', desc: o.desc || '', when: o.why || o.when || '',
    goal: o.goal, apply: o.apply || '',
    seq, grade, byEar: !!o.byEar, hands: o.hands || null, dirs: o.dirs || null, staff: !!o.staff, checkSeq: o.checkSeq ? parse(o.checkSeq) : null,
    exam: o.exam || (o.rhythm ? 'rhythm' : grade === 'line' ? 'ear' : grade === 'inversion' ? 'inversion' : 'build'),
    rhythm: o.rhythm || null, rhythmRequired: !!o.rhythmRequired, swing: o.swing || 0.5,
    tags: o.tags || [], covers: o.covers || [], jam: o.jam ?? null, special: o.special || null,
    band: o.band ? { ...o.band, steps: parse(o.band.seq) } : null, ear: o.ear || null, roman: !!o.roman, play: o.play || null, checkLabels: o.checkLabels || null, checkText: o.checkText || '', explore: o.explore || null, levels: o.levels || null, create: o.create || null,
    minutes: o.minutes || (task === 'create' ? 15 : 8),
  };
  if (task === 'play' && !seq.length) throw new Error('Lekcja bez ćwiczenia: ' + o.key);
  LESSONS.push(lesson);
  BY_KEY.set(o.key, lesson);
  GROUPS[g].ids.push(id);
  return lesson;
}
