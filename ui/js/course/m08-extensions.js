// Moduł 8 – rozszerzenia i alteracje: kolory ponad septymą.
import { mod, L, S } from './build.js';

mod('ex', 'Rozszerzenia i alteracje', 'Rozszerzenia', { level: 4, legacy: 7,
  intro: '9, 11 i 13 to kolory dodawane nad akordem septymowym. Nauczysz się, kiedy który pasuje.' });

L({ key: 'ex-9', legacy: 28, title: 'Akordy nonowe: maj9, m9, 9',
  learn: 'Nauczysz się dodawać nonę do akordów maj7, m7 i 7 – i pomijać kwintę, żeby akord nie był za gęsty.',
  needs: 'Znasz akordy septymowe i nonę.',
  why: 'Nona to najbezpieczniejsze jazzowe rozszerzenie – miękki, nowoczesny kolor, typowy dla jazzu i neo-soulu.',
  steps: [
    S('Rozszerzenie (napięcie) to dźwięk nad septymą: 9, 11 albo 13. Nie zmienia funkcji akordu, tylko jego barwę.'),
    S('Cmaj9: lewa ręka C, prawa E, B, D. Kwintę (G) pomijamy – i tak jest słyszalna jako naturalny alikwot prymy, a bez niej akord brzmi przejrzyściej.', '-12,4,11,14'),
    S('Cm9: lewa C, prawa E♭, B♭, D. C9: lewa C, prawa E, B♭, D.', '-12,3,10,14|-12,4,10,14'),
    S('Najważniejsze dźwięki akordu to tercja i septyma – mówią, jaki to akord. Rozszerzenia dodajesz zamiast kwinty, nie zamiast tercji.'),
  ],
  listen: 'Posłuchaj Cmaj7, a potem Cmaj9. To ten sam akord z dodatkowym światłem.',
  seq: '0:maj9:-12,4,11,14 0:m9:-12,3,10,14 0:9:-12,4,10,14 5:maj9:-7,4,7,9',
  goal: 'Dodajesz nonę do maj7, m7 i 7, pomijając kwintę.',
  apply: 'Zamień w jamie ii–V–I Cmaj7 na Cmaj9 (lewa C, prawa E–B–D).',
  tags: ['rozszerzenia'], covers: ['akordy nonowe', 'maj9, m9, 9', 'rozszerzenia akordów', 'pomijanie składników'] });

L({ key: 'ex-11-13', title: 'Undecyma i tercdecyma: 11 i 13',
  learn: 'Nauczysz się akordów z 11 i 13 i tego, który akord lubi który dźwięk.',
  needs: 'Znasz akordy nonowe.',
  why: 'm11 to brzmienie modal jazzu i neo-soulu, a 13 – pełna, bogata dominanta. To kolejne stopnie koloru.',
  steps: [
    S('11 to kwarta oktawę wyżej. Na akordzie molowym brzmi pięknie: Cm11 = C, E♭, B♭, D, F.', '-12,3,10,14,17'),
    S('Na akordzie durowym zwykła 11 (F nad C–E) gryzie się z tercją. Dlatego na maj7 używa się ♯11 (F♯) – brzmienie lidyjskie.', '-12,4,11,18'),
    S('13 to seksta oktawę wyżej. Najczęściej na dominancie: C13 = C, E, B♭, D, A. Zwykle bez kwinty i bez 11.', '-12,4,10,14,21'),
    S('Teoria a praktyka: w teorii C13 to siedem dźwięków (1-3-5-7-9-11-13). W praktyce grasz 4–5 z nich: 3, 7 i 13 wystarczą, żeby ucho usłyszało C13.', '-12,4,10,21'),
  ],
  listen: 'Porównaj Cm7 i Cm11 – 11 otwiera akord. Potem C7 i C13 – 13 dodaje blasku.',
  seq: '0:m11:-12,3,10,14,17 0:13:-12,4,10,14,21 0:maj7♯11:-12,4,11,18 0:m13:-12,3,10,21',
  goal: 'Grasz m11, maj7♯11 i 13 i wiesz, które dźwięki można pominąć.',
  apply: 'Zagraj Dm11 – G13 – Cmaj9. To ii–V–I w pełnych kolorach.',
  tags: ['rozszerzenia'], covers: ['akordy undecymowe', 'akordy tercdecymowe', 'maj13, m13, 13', 'różnica między teoretyczną budową akordu a jego praktycznym wykonaniem'] });

L({ key: 'ex-sus', legacy: 31, title: 'Zawieszone dominanty: 7sus4, 9sus4, 13sus',
  learn: 'Nauczysz się zawieszonej dominanty 9sus4, jej rozwiązania na G9 i zakończenia na spokojnym akordzie 6/9.',
  needs: 'Znasz akordy sus i dominanty.',
  why: 'Akordy sus dają „unoszący się” kolor – typowy dla modal jazzu, neo-soulu i gospelu.',
  steps: [
    S('G7sus4: zamiast tercji B grasz kwartę C. Akord jest zawieszony między subdominantą a dominantą.', '-5,0,2,5'),
    S('G9sus4 to F-dur nad G w basie (zapisywane też F/G). Bardzo częste w gospelu i soulu.', '-5,0,5,9'),
    S('Rozwiąż: C schodzi na B i dostajesz G9. Potem do domu: C6/9.', '-5,0,5,9|-5,-1,5,9|-12,4,9,14'),
    S('13sus4 dodaje E na górze – jeszcze więcej przestrzeni.'),
  ],
  listen: 'W pierwszym chwycie jedna nuta brzmi jak zawieszone pytanie. Słuchaj, jak schodzi o klawisz.',
  seq: '7:9sus4:-5,0,5,9 7:9:-5,-1,5,9 0:6/9:-12,4,9,14',
  goal: 'Rozwiązujesz sus4 → 3 i kończysz na 6/9.',
  apply: 'Zakończ swoją frazę w jamie na C6/9 zamiast Cmaj7.',
  tags: ['rozszerzenia', 'sus'], covers: ['7sus4, 9sus4 i 13sus'] });

L({ key: 'ex-b9', legacy: 33, title: 'Nona mała w molu', jam: 2,
  learn: 'Nauczysz się dodawać do dominanty w molu nonę małą (♭9) i rozwiązywać ją w dół.',
  needs: 'Znasz molowe ii–V–i.',
  why: 'V7♭9 to typowa dominanta w tonacji molowej – ostry, „filmowy” kolor.',
  steps: [
    S('Nad G7 znajdź G oktawę wyżej i idź o półton w górę: A♭. To nona mała, ♭9.', '-5,-1,5,8'),
    S('Dlaczego pasuje w c-moll? A♭ należy do gamy c-moll. Dominanta „pożycza” kolor z tonacji, do której prowadzi.'),
    S('Rozwiązanie: A♭ schodzi o półton na G – kwintę toniki Cm6.', '-5,-1,5,8|-12,3,7,9'),
  ],
  listen: 'Słuchaj najwyższego głosu: A♭ → G.',
  seq: '2:ø7:-10,0,5,8 7:7♭9:-5,-1,5,8 0:m6:-12,3,7,9',
  goal: 'Dodajesz ♭9 do dominanty w molu i rozwiązujesz ją w dół.',
  apply: 'W jamie molowym graj na V7♭9 nutę ♭9 i rozwiązuj ją na kwintę toniki.',
  tags: ['moll', 'alteracje'], covers: ['b9'] });

L({ key: 'ex-alt', title: 'Alteracje: ♭9, ♯9, ♯11, ♭13 i 7alt',
  learn: 'Nauczysz się, czym są alteracje – zmienione rozszerzenia dominanty – i jak brzmi akord 7alt.',
  needs: 'Znasz rozszerzenia 9, 11, 13 i nonę małą.',
  why: 'Alteracje dają dominancie maksymalne napięcie, które potem rozwiązujesz w tonice. To brzmienie nowoczesnego jazzu.',
  steps: [
    S('Alteracja to rozszerzenie podwyższone albo obniżone o półton: ♭9 i ♯9 (zamiast 9), ♯11 (zamiast 11), ♭13 (zamiast 13). Kwinta może być ♭5 lub ♯5.'),
    S('G7♯9: G, B, F, A♯ – ten słynny „bluesowo-rockowy” akord. ♯9 brzmi jak tercja mała nad tercją wielką.', '-5,-1,5,10'),
    S('G7♭13: G, B, F, E♭ – ciemne, ciągnące w dół napięcie.', '-5,-1,5,15'),
    S('7alt oznacza: wybierz alteracje (♭9, ♯9, ♭13, ♭5) – zwykle dwie z nich. Na przykład G7alt = G, B, F, A♯, E♭.', '-5,-1,5,10,15'),
    S('Ważne: alteracje mają sens głównie na dominancie, która się rozwiązuje. Posłuchaj G7alt → Cmaj9.', '-5,-1,5,10,15|-12,4,11,14,19'),
  ],
  listen: 'Słuchaj, jak ostre napięcie G7alt znika w Cmaj9.',
  seq: '7:7♯9:-5,-1,5,10 7:7♭13:-5,-1,5,15 7:7alt:-5,-1,5,10,15 0:maj9:-12,4,11,14',
  goal: 'Budujesz dominanty z alteracjami i rozwiązujesz je na tonikę.',
  apply: 'W ii–V–I zamień G7 na G7alt i porównaj napięcie.',
  tags: ['alteracje'], covers: ['napięcia harmoniczne', 'alteracje', 'b5, #5, b9, #9, #11, b13', 'akordy dominantowe alterowane', 'akordy typu 7alt'] });

L({ key: 'ex-context', title: 'Które rozszerzenie wybrać?', task: 'explore',
  learn: 'Nauczysz się dobierać rozszerzenia do sytuacji: inne kolory pasują do toniki, inne do dominanty, która rozwiązuje się do dur, a inne do molu.',
  needs: 'Znasz 9, 11, 13 i alteracje.',
  why: 'Rozszerzenia nie są dodatkiem „im więcej, tym lepiej”. Złe rozszerzenie gryzie się z melodią albo tonacją. Dobre – podkreśla kierunek harmonii.',
  steps: [
    S('Prosta reguła na start: dźwięki rozszerzeń najlepiej brać z tonacji, w której jesteś. W C-dur G7 lubi 9 (A) i 13 (E) – oba są w C-dur.', '-5,-1,5,9,16'),
    S('W c-moll G7 lubi ♭9 (A♭) i ♭13 (E♭) – bo te dźwięki są w c-moll.', '-5,-1,5,8,15'),
    S('Toniki maj7 lubią 9 i ♯11, unikają zwykłej 11. Akordy m7 lubią 9 i 11.'),
    S('Melodia ma pierwszeństwo: jeśli melodia gra E, nie dodawaj E♭ (♭13) w akordzie. W ćwiczeniu dobierzesz rozszerzenia do celu.'),
  ],
  listen: 'Porównaj G13 → Cmaj9 (jasno) i G7♭13 → Cm9 (ciemno).',
  explore: {
    start: { sym: 'Dm9', n: '-10,5,12,16' },
    paths: [
      { name: 'Dm9 → G13 → Cmaj9', n: '-10,5,12,16|-17,5,11,16|-12,4,11,14', why: 'Rozszerzenia z C-dur: 9 i 13. Nona Dm9 (E) zostaje jako 13 nad G – wspólny dźwięk, bardzo gładko.' },
      { name: 'Dm9 → G7♭13 → Cm9', n: '-10,5,12,16|-17,5,11,15|-12,3,10,14', why: 'E♭ (♭13) zapowiada c-moll. Zmiana barwy z jasnej na ciemną zaczyna się już na dominancie.' },
      { name: 'Dm9 → G7alt → Cmaj9', n: '-10,5,12,16|-17,5,10,15|-12,4,11,14', why: 'Maksymalne napięcie (♯9, ♭13) i nagła ulga. Kontrast jest efektem – działa, gdy chcesz dramatyzmu.' },
    ],
    goals: [
      { t: 'Zagraj dominantę G z rozszerzeniem, które należy do C-dur (spokojniejszy kolor).', test: 'deg:7&dominant&diatonic', hint: 'G9 albo G13.' },
      { t: 'Zagraj dominantę G z co najmniej jednym dźwiękiem spoza C-dur (alteracją).', test: 'deg:7&dominant&outside', hint: 'G7♭9, G7♯9, G7♭13.' },
    ],
  },
  goal: 'Dobierasz rozszerzenia do tonacji, funkcji akordu i melodii.',
  apply: 'Zagraj ii–V–I w C-dur raz z G13, raz z G7alt. Która wersja pasuje do spokojnej ballady?',
  tags: ['rozszerzenia', 'decyzje'], covers: ['dobieranie rozszerzeń w zależności od kontekstu'] });

L({ key: 'ex-ear', title: 'Słuch: czyste czy napięte rozszerzenia?', task: 'ear',
  learn: 'Nauczysz się słyszeć różnicę między dominantą z „czystymi” rozszerzeniami (9, 13) a alterowaną (♭9, ♯9, ♭13).',
  needs: 'Znasz rozszerzenia i alteracje.',
  why: 'Gdy to słyszysz, wiesz, jakiej skali użyć w solówce i jakiego układu w akompaniamencie.',
  steps: [S('Czyste rozszerzenia brzmią jasno i otwarcie. Alteracje – ostro, ciemno, „ciągnie” w dół.', '-5,-1,5,9,16|-5,-1,5,10,15')],
  listen: 'Zapytaj siebie: czy ten akord brzmi jasno, czy zgrzytliwie?',
  ear: { q: 'Jakie rozszerzenia słyszysz?', rounds: 6, transpose: true, items: [
    { label: 'Czyste (9, 13)', n: ['-5,-1,5,9', '-5,-1,5,9,16', '-5,-1,5,16'] },
    { label: 'Alterowane (♭9, ♯9, ♭13)', n: ['-5,-1,5,8', '-5,-1,5,10', '-5,-1,5,10,15'] }] },
  goal: 'Rozpoznajesz ze słuchu czyste i alterowane rozszerzenia dominanty.',
  apply: 'Słuchając jazzowej ballady, zwróć uwagę na dominanty przed końcem fraz – czy brzmią ostro?',
  tags: ['słuch', 'rozszerzenia'], covers: ['rozpoznawanie rozszerzeń akordów'] });
