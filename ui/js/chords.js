// Rozpoznawanie akordu z nut granych przez użytkownika.
// Wynik zależy wyłącznie od wejścia (nie od celu lekcji).
import { pc, spellChord, nameWithOctave, fmt, defaultSpell, intervalName, DEGREES } from './theory.js';

// req – stopnie wymagane, opt – mogą wystąpić lub zostać pominięte (np. kwinta)
// base – „koszt” rzadkości (mniej = częstsze w jazzie)
export const QUALITIES = [
  { q: '', pl: 'durowy', req: ['1', '3', '5'], base: 0 },
  { q: 'm', pl: 'molowy', req: ['1', '♭3', '5'], base: 0 },
  { q: 'dim', pl: 'zmniejszony', req: ['1', '♭3', '♭5'], base: 0.6 },
  { q: 'aug', pl: 'zwiększony', req: ['1', '3', '♯5'], base: 0.9 },
  { q: 'sus2', pl: 'z sekundą zamiast tercji', req: ['1', '2', '5'], base: 1.4 },
  { q: 'sus4', pl: 'z kwartą zamiast tercji', req: ['1', '4', '5'], base: 1.1 },
  { q: '6', pl: 'durowy z sekstą', req: ['1', '3', '6'], opt: ['5'], base: 0.3 },
  { q: 'm6', pl: 'molowy z sekstą', req: ['1', '♭3', '6'], opt: ['5'], base: 0.5 },
  { q: 'maj7', pl: 'durowy z septymą wielką', req: ['1', '3', '7'], opt: ['5'], base: 0 },
  { q: '7', pl: 'dominantowy – dur z septymą małą', req: ['1', '3', '♭7'], opt: ['5'], base: 0 },
  { q: 'm7', pl: 'molowy z septymą małą', req: ['1', '♭3', '♭7'], opt: ['5'], base: 0 },
  { q: 'mMaj7', pl: 'molowy z septymą wielką', req: ['1', '♭3', '7'], opt: ['5'], base: 0.8 },
  { q: 'm7♭5', alt: 'ø7', pl: 'półzmniejszony (ø7)', req: ['1', '♭3', '♭5', '♭7'], base: 0.2 },
  { q: 'dim7', alt: '°7', pl: 'zmniejszony septymowy (°7)', req: ['1', '♭3', '♭5', '𝄫7'], base: 0.3 },
  { q: '7♯5', pl: 'dominantowy z podwyższoną kwintą', req: ['1', '3', '♯5', '♭7'], base: 0.9 },
  { q: '7♭5', pl: 'dominantowy z obniżoną kwintą', req: ['1', '3', '♭5', '♭7'], base: 1.0 },
  { q: 'maj7♯5', pl: 'zwiększony z septymą wielką', req: ['1', '3', '♯5', '7'], base: 1.1 },
  { q: '7sus4', pl: 'dominantowy z kwartą zamiast tercji', req: ['1', '4', '♭7'], opt: ['5'], base: 0.6 },
  { q: 'add9', pl: 'durowy z dodaną noną', req: ['1', '3', '5', '9'], base: 0.6 },
  { q: 'madd9', pl: 'molowy z dodaną noną', req: ['1', '♭3', '5', '9'], base: 0.7 },
  { q: '6/9', pl: 'durowy z sekstą i noną', req: ['1', '3', '6', '9'], opt: ['5'], base: 0.4 },
  { q: 'm6/9', pl: 'molowy z sekstą i noną', req: ['1', '♭3', '6', '9'], opt: ['5'], base: 0.7 },
  { q: 'maj9', pl: 'durowy z septymą wielką i noną', req: ['1', '3', '7', '9'], opt: ['5'], base: 0.2 },
  { q: '9', pl: 'dominantowy z noną', req: ['1', '3', '♭7', '9'], opt: ['5'], base: 0.2 },
  { q: 'm9', pl: 'molowy z noną', req: ['1', '♭3', '♭7', '9'], opt: ['5'], base: 0.2 },
  { q: 'mMaj9', pl: 'molowy z septymą wielką i noną', req: ['1', '♭3', '7', '9'], opt: ['5'], base: 1.0 },
  { q: '9sus4', pl: 'dominantowy zawieszony z noną', req: ['1', '4', '♭7', '9'], opt: ['5'], base: 0.4 },
  { q: '7♭9', pl: 'dominantowy z noną małą', req: ['1', '3', '♭7', '♭9'], opt: ['5'], base: 0.4 },
  { q: '7♯9', pl: 'dominantowy z noną podwyższoną', req: ['1', '3', '♭7', '♯9'], opt: ['5'], base: 0.5 },
  { q: '7♯11', pl: 'dominantowy z podwyższoną undecymą', req: ['1', '3', '♭7', '♯11'], opt: ['5', '9'], base: 0.8 },
  { q: 'maj7♯11', pl: 'durowy z septymą wielką i ♯11 (lidyjski)', req: ['1', '3', '7', '♯11'], opt: ['5', '9'], base: 1.0 },
  { q: 'm11', pl: 'molowy z undecymą', req: ['1', '♭3', '♭7', '11'], opt: ['5', '9'], base: 0.5 },
  { q: '11', pl: 'dominantowy z undecymą', req: ['1', '3', '♭7', '9', '11'], opt: ['5'], base: 1.2 },
  { q: '13', pl: 'dominantowy z tercdecymą', req: ['1', '3', '♭7', '13'], opt: ['5', '9'], base: 0.3 },
  { q: 'maj13', pl: 'durowy z tercdecymą', req: ['1', '3', '7', '13'], opt: ['5', '9'], base: 0.7 },
  { q: 'm13', pl: 'molowy z tercdecymą', req: ['1', '♭3', '♭7', '13'], opt: ['5', '9'], base: 0.7 },
  { q: '13sus4', pl: 'dominantowy zawieszony z tercdecymą', req: ['1', '4', '♭7', '13'], opt: ['5', '9'], base: 0.9 },
  { q: '7♭13', pl: 'dominantowy z obniżoną tercdecymą', req: ['1', '3', '♭7', '♭13'], opt: ['5', '9'], base: 0.8 },
  { q: '7♭9♭13', pl: 'dominantowy z ♭9 i ♭13', req: ['1', '3', '♭7', '♭9', '♭13'], opt: ['5'], base: 0.7 },
  { q: '7♯9♭13', alt: '7alt', pl: 'alterowany (♯9, ♭13)', req: ['1', '3', '♭7', '♯9', '♭13'], opt: ['5'], base: 0.6 },
  { q: '13♭9', pl: 'dominantowy 13 z noną małą', req: ['1', '3', '♭7', '♭9', '13'], opt: ['5'], base: 0.9 },
  { q: '7♭9♯9', pl: 'dominantowy z ♭9 i ♯9', req: ['1', '3', '♭7', '♭9', '♯9'], opt: ['5'], base: 1.0 },
];

const semis = d => DEGREES[d][0];
QUALITIES.forEach(t => {
  t.reqS = t.req.map(semis);
  t.optS = (t.opt || []).map(semis);
  t.all = [...t.req, ...(t.opt || [])];
});

export function qualityBySymbol(q) {
  const norm = { 'ø7': 'm7♭5', '°7': 'dim7', '7alt': '7♯9♭13', 'maj': '', 'M': '' }[q] ?? q;
  return QUALITIES.find(t => t.q === norm);
}

const INVERSION = { '3': '1. przewrót (tercja w basie)', '♭3': '1. przewrót (tercja w basie)', '5': '2. przewrót (kwinta w basie)', '♭5': '2. przewrót (kwinta w basie)', '♯5': '2. przewrót (kwinta w basie)', '♭7': '3. przewrót (septyma w basie)', '7': '3. przewrót (septyma w basie)', '𝄫7': '3. przewrót (septyma w basie)', '6': 'seksta w basie' };

// wszystkie dopasowania z prymą obecną albo (dla układów bez prymy) dodaną
function candidates(set, bassPc, allowRootless) {
  const out = [];
  for (let r = 0; r < 12; r++) {
    const rel = new Set([...set].map(p => pc(p - r)));
    const hasRoot = rel.has(0);
    if (!hasRoot && !allowRootless) continue;
    if (!hasRoot) rel.add(0);
    for (const t of QUALITIES) {
      if (!t.reqS.every(s => rel.has(s))) continue;
      const allowed = new Set([...t.reqS, ...t.optS]);
      if (![...rel].every(s => allowed.has(s))) continue;
      if (!hasRoot && t.req.length < 4) continue; // bez prymy tylko czterodźwięki i bogatsze
      const omitted = t.optS.filter(s => !rel.has(s)).length;
      const omitFifth = (t.opt || []).includes('5') && !rel.has(7);
      let score = t.base + (r === bassPc ? 0 : 1.2) + (omitFifth ? 0.35 : 0) + omitted * 0.05;
      if (!hasRoot) score += 2.2;
      out.push({ root: r, t, hasRoot, omitFifth, score });
    }
  }
  out.sort((a, b) => a.score - b.score);
  return out;
}

function describe(c, bassPc, pref) {
  const degs = c.t.all.filter(d => d === '1' || c.hasRoot || true);
  const sp = spellChord(c.root, c.t.all, pref);
  const rootName = fmt(sp.root);
  const bassTone = sp.tones.find(x => x.pc === bassPc);
  const slash = c.hasRoot && c.root !== bassPc && bassTone ? '/' + fmt(bassTone.sp) : '';
  const sym = rootName + c.t.q + slash;
  const symAlt = c.t.alt ? rootName + c.t.alt + slash : null;
  let detail = c.t.pl;
  if (c.omitFifth) detail += ' · bez kwinty';
  if (c.hasRoot && c.root !== bassPc && bassTone) detail += ' · ' + (INVERSION[bassTone.deg] || 'bas ' + fmt(bassTone.sp));
  let reason = null;
  if (!c.hasRoot) {
    reason = `układ bez prymy – brzmi jak ${sym}, jeśli bas (np. basista) gra ${rootName}`;
    detail += ' · bez prymy';
  }
  return { symbol: sym, symbolAlt: symAlt, root: rootName, rootPc: c.root, quality: c.t.q, polish: detail, rootless: !c.hasRoot, reason, spelling: sp, degs };
}

/**
 * @param {number[]} notes – numery MIDI (dowolna kolejność, mogą się powtarzać)
 * @param {{pref?: 'flat'|'sharp'}} opts
 */
export function identify(notes, opts = {}) {
  const pref = opts.pref || 'flat';
  const a = [...new Set(notes)].sort((x, y) => x - y);
  if (!a.length) return { kind: 'empty', label: '—', detail: 'Zagraj akord', notes: [], alternatives: [] };
  const bassPc = pc(a[0]);
  const set = new Set(a.map(pc));
  const named = (sp) => a.map(n => ({ midi: n, name: nameWithOctave(n, sp(n)) }));
  if (set.size === 1) {
    const sp = defaultSpell(bassPc, pref);
    return { kind: 'note', label: fmt(sp), detail: a.length === 1 ? 'pojedyncza nuta' : 'ta sama nuta w oktawach', notes: named(() => sp), bass: fmt(sp), alternatives: [] };
  }
  if (set.size === 2) {
    const top = a.find(n => pc(n) !== bassPc);
    const semi = top - a[0];
    const iv = intervalName(semi);
    const s1 = defaultSpell(bassPc, pref);
    // druga nuta zapisana zgodnie z interwałem (np. tercja mała C–E♭, nie C–D♯)
    const deg = [null, '♭9', '9', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'][pc(semi)];
    const sp2 = deg ? spellChord(bassPc, ['1', deg], pref).tones[1].sp : defaultSpell(top, pref);
    const sp1 = deg ? spellChord(bassPc, ['1', deg], pref).root : s1;
    return { kind: 'interval', label: fmt(sp1) + ' – ' + fmt(sp2), detail: 'interwał: ' + iv, interval: { semis: semi, name: iv }, notes: named(n => (pc(n) === bassPc ? sp1 : sp2)), bass: fmt(sp1), alternatives: [] };
  }
  const withRoot = candidates(set, bassPc, false);
  let list = withRoot.slice();
  // interpretacje bez prymy jako alternatywy (lub jedyna przesłanka)
  if (set.size >= 3) {
    const rl = candidates(set, bassPc, true).filter(c => !c.hasRoot && ['13', '9', 'maj9', 'm9', '7♭9', '7♯9♭13', '13♭9', 'maj7', '7', 'm7', '6/9'].includes(c.t.q));
    list = list.concat(rl.slice(0, 2));
    list.sort((x, y) => x.score - y.score);
  }
  if (!list.length) {
    const sp = n => defaultSpell(n, pref);
    return { kind: 'unknown', label: '?', detail: 'Brak typowej nazwy akordu – to może być klaster lub fragment melodii', notes: named(sp), bass: fmt(sp(a[0])), alternatives: [] };
  }
  const best = describe(list[0], bassPc, pref);
  const seen = new Set([best.symbol]);
  const alternatives = [];
  for (const c of list.slice(1)) {
    const d = describe(c, bassPc, pref);
    if (seen.has(d.symbol)) continue;
    seen.add(d.symbol);
    alternatives.push(d);
    if (alternatives.length >= 3) break;
  }
  // pisownia granych nut według najlepszej interpretacji
  const byPc = new Map(best.spelling.tones.map(t => [t.pc, t.sp]));
  const theoretical = [];
  const notesOut = a.map(n => {
    let sp = byPc.get(pc(n)) || defaultSpell(n, pref);
    if (Math.abs(sp.acc) === 2) {
      // podwójne znaki – pokazujemy prostszą nazwę klawisza, teoretyczną w dopisku
      theoretical.push(`${fmt(defaultSpell(n, pref))} (teoretycznie ${fmt(sp)})`);
      sp = defaultSpell(n, pref);
    }
    return { midi: n, name: nameWithOctave(n, sp) };
  });
  const bassSp = byPc.get(bassPc) || defaultSpell(bassPc, pref);
  return {
    kind: 'chord',
    label: best.symbol,
    labelAlt: best.symbolAlt,
    detail: best.polish,
    reason: best.reason,
    rootless: best.rootless,
    root: best.root,
    rootPc: best.rootPc,
    quality: best.quality,
    bass: fmt(Math.abs(bassSp.acc) === 2 ? defaultSpell(bassPc, pref) : bassSp),
    notes: notesOut,
    theoretical: [...new Set(theoretical)],
    ambiguous: alternatives.length > 0 && list[1] && list[1].score - list[0].score < 0.75,
    alternatives,
  };
}

// czy zestaw klas wysokości pasuje do akordu (pryma + jakość)
export function chordPcs(rootPc, q) {
  const t = qualityBySymbol(q);
  if (!t) return null;
  return t.reqS.map(s => pc(rootPc + s));
}
