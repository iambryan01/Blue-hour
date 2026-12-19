// Teoria: nazwy nut, pisownia zależna od tonacji i budowy akordu, interwały.
// Zapis domyślny: międzynarodowy (B = polskie H, B♭ = polskie B).

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
export const pc = n => ((n % 12) + 12) % 12;

// stopnie akordu: półtony + przesunięcie litery względem prymy
export const DEGREES = {
  '1': [0, 0], '♭9': [1, 1], '9': [2, 1], '2': [2, 1], '♯9': [3, 1], '♭3': [3, 2], '3': [4, 2],
  '4': [5, 3], '11': [5, 3], '♯11': [6, 3], '♭5': [6, 4], '5': [7, 4], '♯5': [8, 4], '♭13': [8, 5],
  '♭6': [8, 5], '6': [9, 5], '13': [9, 5], '𝄫7': [9, 6], '♭7': [10, 6], '7': [11, 6],
};

// tonacje: pryma (pc) → preferencja znaków i pisownia prymy
export const KEYS = [
  { pc: 0, name: 'C', pref: 'flat' }, { pc: 7, name: 'G', pref: 'sharp' }, { pc: 2, name: 'D', pref: 'sharp' },
  { pc: 9, name: 'A', pref: 'sharp' }, { pc: 4, name: 'E', pref: 'sharp' }, { pc: 11, name: 'B', pref: 'sharp' },
  { pc: 6, name: 'G♭', pref: 'flat' }, { pc: 1, name: 'D♭', pref: 'flat' }, { pc: 8, name: 'A♭', pref: 'flat' },
  { pc: 3, name: 'E♭', pref: 'flat' }, { pc: 10, name: 'B♭', pref: 'flat' }, { pc: 5, name: 'F', pref: 'flat' },
];
// kolejność z prototypu 1.3 (koło kwartowe od C)
export const CIRCLE = [0, 5, 10, 3, 8, 1, 6, 11, 4, 9, 2, 7];
export const keyInfo = k => KEYS.find(x => x.pc === pc(k)) || KEYS[0];

let polishNames = false;
export function setPolishNames(on) { polishNames = !!on; }
export function usesPolishNames() { return polishNames; }

const ACC = { '-2': '𝄫', '-1': '♭', '0': '', '1': '♯', '2': '𝄪' };

export function spell(p, letterIdx) {
  const L = ((letterIdx % 7) + 7) % 7;
  let acc = pc(p) - LETTER_PC[L];
  if (acc > 6) acc -= 12;
  if (acc < -6) acc += 12;
  return { letter: L, acc };
}

export function fmt(sp) {
  if (!sp) return '?';
  const base = LETTERS[sp.letter] + (ACC[sp.acc] ?? '?');
  if (!polishNames) return base;
  if (base === 'B') return 'H';
  if (base === 'B♭') return 'B';
  return base;
}

// domyślna pisownia pojedynczej klasy wysokości: według tonacji
export function defaultSpell(p, pref = 'flat') {
  p = pc(p);
  const white = LETTER_PC.indexOf(p);
  if (white >= 0) return { letter: white, acc: 0 };
  if (pref === 'sharp') return spell(p, LETTER_PC.indexOf(p - 1));
  return spell(p, LETTER_PC.indexOf(p + 1));
}

export function noteName(n, pref = 'flat') { return fmt(defaultSpell(n, pref)); }

// nazwa z oktawą (C4 = środkowe C = MIDI 60); poprawka dla B♯ / C♭
export function octaveOf(midi, sp) {
  let o = Math.floor(midi / 12) - 1;
  if (sp.letter === 0 && sp.acc < 0) o += 1; // C♭ brzmi jak B poniżej
  if (sp.letter === 6 && sp.acc > 0) o -= 1; // B♯ brzmi jak C powyżej
  return o;
}
export function nameWithOctave(midi, sp) { return fmt(sp) + octaveOf(midi, sp); }

const accCount = sp => Math.abs(sp.acc) + (Math.abs(sp.acc) === 2 ? 3 : 0);

// możliwe pisownie prymy
export function rootSpellings(p) {
  p = pc(p);
  const white = LETTER_PC.indexOf(p);
  if (white >= 0) return [{ letter: white, acc: 0 }];
  const out = [];
  for (let L = 0; L < 7; L++) {
    const s = spell(p, L);
    if (Math.abs(s.acc) <= 1) out.push(s);
  }
  return out;
}

// pisownia akordu: wybierz pisownię prymy z najmniejszą liczbą znaków (remis → preferencja tonacji)
export function spellChord(rootPc, degrees, pref = 'flat') {
  let best = null;
  for (const r of rootSpellings(rootPc)) {
    const tones = degrees.map(d => {
      const [semi, off] = DEGREES[d];
      return { deg: d, pc: pc(rootPc + semi), sp: spell(rootPc + semi, r.letter + off) };
    });
    let cost = accCount(r) * 1.2 + tones.reduce((a, t) => a + accCount(t.sp), 0);
    if (r.acc !== 0 && ((pref === 'sharp') !== (r.acc > 0))) cost += 0.5;
    if (!best || cost < best.cost) best = { root: r, tones, cost };
  }
  return best;
}

export const INTERVALS = ['pryma (unison)', 'sekunda mała', 'sekunda wielka', 'tercja mała', 'tercja wielka', 'kwarta czysta',
  'tryton', 'kwinta czysta', 'seksta mała', 'seksta wielka', 'septyma mała', 'septyma wielka'];
export const INTERVAL_SHORT = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];

export function intervalName(semis) {
  const s = Math.abs(semis);
  if (s === 0) return 'pryma (ten sam dźwięk)';
  if (s === 12) return 'oktawa';
  const base = INTERVALS[s % 12];
  if (s > 12) {
    const comp = { 13: 'nona mała', 14: 'nona wielka', 15: 'decyma mała', 16: 'decyma wielka', 17: 'undecyma', 18: 'undecyma zwiększona', 19: 'duodecyma', 21: 'tercdecyma' }[s];
    return comp ? `${comp} (${base} + oktawa)` : `${base} + ${Math.floor(s / 12)} okt.`;
  }
  return base;
}
