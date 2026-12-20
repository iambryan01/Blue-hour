// Blue Hour – informacja zwrotna po ćwiczeniu: krótki dźwięk i mała pochwała.
// Dźwięki robi Web Audio w interfejsie, osobno od silnika MIDI w Rust – nie dotykają ścieżki klawiatura → dźwięk.
// Zasady (na podstawie przeglądu aplikacji do nauki, docs/RAPORT.md §2.3):
//  • sukces: krótki, jasny akord durowy (≤ 0,5 s), zawsze ten sam – staje się sygnałem postępu,
//  • niepowodzenie: cichy, miękki, dwudźwiękowy spadek o tercję, bez zgrzytu i bez „buczka”,
//  • pochwała krótka i dorosła, bez wykrzykników i fajerwerków; przy błędzie – co dalej, nie „ŹLE”.

let ctx = null, prefs = () => ({});
export function setupFeedback(getPrefs) { prefs = getPrefs; }

const PRAISE = {
  step: ['Dobrze', 'Tak', 'Czysto'],
  round: ['Dobrze zagrane', 'Czysto', 'Tak trzymaj', 'Właśnie tak', 'Pewna ręka', 'Ładnie to brzmi'],
  ear: ['Dobre ucho', 'Trafione', 'Dobrze słyszysz'],
  lesson: ['Lekcja zaliczona', 'Kolejna lekcja za Tobą', 'Zaliczone – idziemy dalej'],
  exam: ['Moduł zaliczony'],
};
const MISS = ['Prawie. Spróbuj jeszcze raz', 'Jeszcze raz – spokojnie', 'Blisko. Posłuchaj i spróbuj ponownie'];
let last = '';
export function praise(kind = 'round') {
  const list = PRAISE[kind] || PRAISE.round;
  let p = list[Math.floor(Math.random() * list.length)];
  if (p === last && list.length > 1) p = list[(list.indexOf(p) + 1) % list.length];
  return (last = p);
}
export function missText() { return MISS[Math.floor(Math.random() * MISS.length)]; }

function ac() {
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    try { ctx = new A({ latencyHint: 'interactive' }); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
// jeden ton: sinus + odrobina drugiej harmonicznej, miękki atak, wykładnicze wybrzmienie
function tone(c, at, freq, dur, gain) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  g.connect(c.destination);
  for (const [mul, amp] of [[1, 1], [2, 0.18]]) {
    const o = c.createOscillator(), og = c.createGain();
    o.type = 'sine'; o.frequency.value = freq * mul; og.gain.value = amp;
    o.connect(og).connect(g);
    o.start(at); o.stop(at + dur + 0.02);
  }
}
const F = m => 440 * 2 ** ((m - 69) / 12);
const SOUNDS = {
  step: [[84, 0, 0.12, 0.035]],                                        // ledwie słyszalne „tik” (C6)
  ok: [[79, 0, 0.32, 0.07], [84, 0.07, 0.42, 0.06]],                   // G5 → C6: krótki, jasny
  lesson: [[72, 0, 0.5, 0.06], [76, 0.08, 0.5, 0.055], [79, 0.16, 0.55, 0.05], [84, 0.24, 0.7, 0.05]], // C E G C
  miss: [[64, 0, 0.22, 0.045], [60, 0.11, 0.3, 0.04]],                 // E4 → C4: miękki, niski spadek o tercję wielką
};
export function sound(kind) {
  if (prefs().fxSound === false) return false;
  const c = ac(); if (!c) return false;
  const t0 = c.currentTime + 0.01;
  // głośność z „Audio i MIDI” (0–100%, domyślnie 60%); 60% ≈ 1,5× głośniej niż w 2.3
  const v = prefs().fxVol ?? 0.6, k = v * 2.5;
  if (k <= 0) return false;
  for (const [m, dt, dur, g] of SOUNDS[kind] || []) tone(c, t0 + dt, F(m), dur, Math.min(0.4, g * k));
  return true;
}

// mała pochwała: odhaczenie rysowane kreską + jedno zdanie, znika po ~1,6 s
let el = null, hideT = 0;
export function celebrate(text, { big = false, anchor = null } = {}) {
  if (prefs().fxAnim === false) return null;
  if (!el) {
    el = document.createElement('div');
    el.id = 'cheer';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  clearTimeout(hideT);
  el.className = big ? 'big' : '';
  el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M7 12.5l3.2 3.2L17 9"/></svg><span></span>`;
  el.querySelector('span').textContent = text;
  const a = anchor?.getBoundingClientRect?.();
  el.style.top = a ? Math.max(64, a.top - 8) + 'px' : '';
  const m = document.getElementById('main')?.getBoundingClientRect();   // środek obszaru lekcji, nie całego okna
  el.style.left = m && m.width ? m.left + m.width / 2 + 'px' : '';
  el.hidden = false;
  void el.offsetWidth;
  el.classList.add('on');
  hideT = setTimeout(() => { el.classList.remove('on'); hideT = setTimeout(() => { el.hidden = true; }, 260); }, big ? 2200 : 1500);
  return el;
}

/** Jedno wywołanie na zdarzenie w ćwiczeniu. kind: step | round | ear | lesson | exam | miss */
export function feedback(kind, opts = {}) {
  if (kind === 'miss') { sound('miss'); return; }
  if (kind === 'step') { sound('step'); return; }
  if (kind === 'ear') { sound('ok'); return; }   // przy słuchu wynik i „co dalej” pokazuje karta pod odpowiedziami
  const big = kind === 'lesson' || kind === 'exam';
  sound(big ? 'lesson' : 'ok');
  return celebrate(opts.text || praise(kind), { big, anchor: opts.anchor });
}
