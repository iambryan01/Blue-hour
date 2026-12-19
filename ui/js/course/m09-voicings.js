// Moduł 9 – voicingi i prowadzenie głosów: jak sprawić, żeby prosta progresja brzmiała profesjonalnie.
import { mod, L, S } from './build.js';

mod('vo', 'Voicingi i prowadzenie głosów', 'Voicingi', { level: 4, legacy: 3,
  intro: 'Ten sam akord można zagrać na dziesiątki sposobów. Tu nauczysz się wybierać ten najlepszy.' });

L({ key: 'vo-what', title: 'Voicing: ten sam akord na wiele sposobów', grade: 'exact',
  learn: 'Nauczysz się, czym jest voicing, i usłyszysz różnicę między układem zwartym (close) a rozłożonym (open).',
  needs: 'Znasz akordy septymowe i przewroty.',
  why: 'Voicing to decyzja: które dźwięki akordu zagrać i na jakiej wysokości. To właśnie odróżnia amatorskie granie od profesjonalnego.',
  steps: [
    S('Cmaj7 to cztery dźwięki: C, E, G, B. Ale możesz je ułożyć na wiele sposobów – każdy taki wybór to voicing.', '0,4,7,11'),
    S('Układ zwarty (close voicing): wszystkie dźwięki w obrębie jednej oktawy, tuż obok siebie. Brzmi gęsto i zwarcie.', '0,4,7,11'),
    S('Układ rozłożony (open voicing): dźwięki rozsunięte na więcej niż oktawę, np. C w lewej, G i E w prawej wyżej. Brzmi przestrzennie, jak orkiestra.', '-12,-5,4,11'),
    S('Ten sam akord, inne brzmienie. W ćwiczeniu zagrasz dokładnie oba układy – aplikacja sprawdza układ, nie tylko nazwy dźwięków.'),
  ],
  listen: 'Porównaj zwarty i rozłożony Cmaj7. Który brzmi „drożej”?',
  seq: '0:maj7:0,4,7,11 0:maj7:-12,-5,4,11 2:m7:2,5,9,12 2:m7:-10,-3,5,12',
  goal: 'Grasz ten sam akord w układzie zwartym i rozłożonym.',
  apply: 'Weź dowolny akord i znajdź trzy różne voicingi. Który najlepiej pasuje pod Twoją melodię?',
  tags: ['voicingi'], covers: ['voicing – czym jest', 'różne sposoby zagrania tego samego akordu', 'close voicings', 'open voicings'] });

L({ key: 'vo-guide', legacy: 12, title: 'Dwa głosy wystarczą: tercja i septyma', grade: 'exact', jam: 0,
  learn: 'Nauczysz się łączyć akordy ii–V–I samymi tercjami i septymami, ruszając za każdym razem tylko jednym palcem.',
  needs: 'Znasz ii–V–I.',
  why: 'Tercja i septyma (guide tones) mówią, jaki to akord. Gdy basista gra prymy, to wystarczy na lekki, przejrzysty akompaniament.',
  steps: [
    S('Z Dm7 zostaw tylko F (tercję) i C (septymę). Z G7 – B (tercję) i F (septymę). Z Cmaj7 – E i B.', '5,12|5,11|4,11'),
    S('Zobacz, co się dzieje: F zostaje z Dm7 do G7, a C schodzi o półton na B. Potem B zostaje, a F schodzi na E.'),
    S('To voice leading – prowadzenie głosów: każdy palec to osobna melodia, która rusza się jak najmniej.'),
  ],
  listen: 'Słuchaj, jak raz jeden, raz drugi palec schodzi o klawisz.',
  seq: '2:m7:5,12 7:7:5,11 0:maj7:4,11',
  goal: 'Grasz guide tones (3 i 7) przez ii–V–I, ruszając za każdym razem tylko jeden palec.',
  apply: 'W jamie ii–V–I graj tylko te dwudźwięki, krótko, na „2” i „4”.',
  tags: ['prowadzenie głosów', 'shell'], covers: ['guide tones', 'voice leading', 'prowadzenie tercji i septym', 'shell voicings'] });

L({ key: 'vo-swap', legacy: 13, title: 'Drugi układ: od septymy', grade: 'exact',
  learn: 'Nauczysz się drugiego układu tercji i septymy, żeby zawsze wybrać ten bliższy ręce.',
  needs: 'Znasz guide tones w układzie 3–7.',
  why: 'Na zmianę obu układów prowadzisz akordy w jednym miejscu klawiatury przez całą piosenkę.',
  steps: [
    S('Teraz zaczynasz od septymy na dole: Dm7 = C–F, G7 = B–F, Cmaj7 = B–E.', '0,5|-1,5|-1,4'),
    S('Każdy palec może prowadzić własną krótką melodię. Zanuć dolny głos: C – B – B.'),
  ],
  listen: 'Spróbuj zaśpiewać ruch dolnego głosu, a potem górnego.',
  seq: '2:m7:0,5 7:7:-1,5 0:maj7:-1,4',
  goal: 'Znasz obie pozycje 3–7 i 7–3 i wybierasz tę bliższą.',
  apply: 'Przejdź ii–V–I dwa razy: raz od układu 3–7, raz od 7–3.',
  tags: ['prowadzenie głosów', 'shell'], covers: ['minimalizowanie ruchów dłoni', 'prowadzenie głosów wewnętrznych'] });

L({ key: 'vo-lh', legacy: 14, title: 'Bas w lewej, shell w prawej', grade: 'exact',
  learn: 'Nauczysz się pełnego akompaniamentu trzema palcami: pryma w lewej ręce, tercja i septyma w prawej.',
  needs: 'Znasz guide tones.',
  why: 'Gdy grasz solo, bez basisty – to najprostszy pełny akompaniament jazzowy.',
  steps: [
    S('Lewa gra same prymy: D, G, C. Prawa prowadzi tercje i septymy jak przed chwilą.', '-22,5,12|-17,5,11|-24,4,11'),
    S('Ćwicz bez pedału, żeby usłyszeć każdą zmianę.'),
  ],
  listen: 'Porównaj samą prawą rękę i obie ręce.',
  seq: '2:m7:-10,5,12 7:7:-5,5,11 0:maj7:-12,4,11',
  goal: 'Lewa: pryma, prawa: 3 i 7 – pełny akord trzema palcami.',
  apply: 'Wycisz bas w jamie ii–V–I i zastąp go swoją lewą ręką.',
  tags: ['prowadzenie głosów', 'bas'], covers: ['voicingi na lewą rękę', 'rozkładanie akordów pomiędzy dłonie'] });

L({ key: 'vo-root-a', legacy: 29, title: 'Bez prymy – układ A', grade: 'exact', jam: 0,
  learn: 'Nauczysz się grać ii–V–I bez prymy w układzie A, czyli od tercji – tak, jak gra się z basistą.',
  needs: 'Znasz akordy nonowe i 13.',
  why: 'Gdy gra basista, prymę zostawiasz jemu, a Ty grasz kolory. To podstawowy język pianistów jazzowych.',
  steps: [
    S('Rootless voicing to układ bez prymy. Na Dm9 ułóż: F – A – C – E (3, 5, 7, 9).', '5,9,12,16'),
    S('Na G13 przesuń tylko C o półton w dół na B: F – A – B – E. Teraz to 7, 9, 3, 13 nad G.', '5,9,11,16'),
    S('Na Cmaj9: E – G – B – D (3, 5, 7, 9). Znów od tercji.', '4,7,11,14'),
  ],
  listen: 'Przy pierwszej zmianie porusza się tylko jeden palec, choć nazwa akordu się zmienia.',
  seq: '2:m9:5,9,12,16 7:13:5,9,11,16 0:maj9:4,7,11,14',
  goal: 'Grasz bezprymowe ii–V–I (układ A: od tercji) jedną ręką.',
  apply: 'W jamie ii–V–I (bas włączony) graj tylko te układy na „2 i” każdego taktu.',
  tags: ['rootless', 'rozszerzenia'], covers: ['rootless voicings', 'rootless typu a i b'] });

L({ key: 'vo-root-b', legacy: 30, title: 'Bez prymy – układ B', grade: 'exact', jam: 0,
  learn: 'Nauczysz się drugiego układu bez prymy (B, od septymy) i wybierania układu po górnej nucie.',
  needs: 'Znasz układ A.',
  why: 'Układy A i B zmieniasz zależnie od rejestru – żeby akordy nie wędrowały za wysoko lub za nisko.',
  steps: [
    S('Te same kolory w innej kolejności: Dm9 = C – E – F – A (7, 9, 3, 5).', '0,4,5,9'),
    S('G13 = B – E – F – A, Cmaj9 = B – D – E – G.', '-1,4,5,9|-1,2,4,7'),
    S('Porównaj najwyższy głos z układem A. To gotowa melodia nad akordami.'),
  ],
  listen: 'Posłuchaj najwyższej nuty w obu wersjach.',
  seq: '2:m9:0,4,5,9 7:13:-1,4,5,9 0:maj9:-1,2,4,7',
  goal: 'Grasz bezprymowe ii–V–I w układzie B i odróżniasz je od układu A.',
  apply: 'Graj ii–V–I na przemian: raz A, raz B. Słuchaj górnej nuty jak melodii.',
  tags: ['rootless', 'rozszerzenia'], covers: ['rootless typu a i b', 'prowadzenie najwyższego głosu'] });

L({ key: 'vo-drop2', legacy: 48, title: 'Drop 2', grade: 'exact',
  learn: 'Nauczysz się zamieniać zwarty czterodźwięk na szerszy układ Drop 2.',
  needs: 'Znasz układ zwarty i otwarty.',
  why: 'Drop 2 daje pełne, „orkiestrowe” brzmienie z melodią na górze – jak sekcja dęta.',
  steps: [
    S('Weź zwarty Cmaj7: C, E, G, B. Policz od góry: B (1), G (2), E (3), C (4).', '0,4,7,11'),
    S('Drugi głos od góry (G) przenieś o oktawę w dół. Masz G – C – E – B: Drop 2.', '-5,0,4,11'),
    S('Ten sam zabieg z Dm7: D – F – A – C → A – D – F – C.', '2,5,9,12|-3,2,5,12'),
  ],
  listen: 'Porównaj zwarty i Drop 2. Drugi brzmi szerzej.',
  seq: '0:maj7:0,4,7,11 0:maj7:-5,0,4,11 2:m7:2,5,9,12 2:m7:-3,2,5,12',
  goal: 'Zamieniasz zwarty czterodźwięk na Drop 2.',
  apply: 'Zagraj ii–V–I w Drop 2 z melodią w najwyższym głosie.',
  tags: ['drop 2', 'dwie ręce'], covers: ['drop 2'] });

L({ key: 'vo-drop3', title: 'Drop 3 i rozkład na dwie ręce', grade: 'exact',
  learn: 'Nauczysz się układu Drop 3 i dzielenia akordu między dwie ręce.',
  needs: 'Znasz Drop 2.',
  why: 'Drop 3 jest jeszcze szerszy – idealny do grania dwiema rękami z basem i melodią daleko od siebie.',
  steps: [
    S('Z zwartego Cmaj7 (C, E, G, B) przenieś trzeci głos od góry (E) o oktawę w dół: E – C – G – B.', '-8,0,7,11'),
    S('Lewa ręka bierze dwa dolne dźwięki, prawa dwa górne. Ręce są daleko od siebie, a brzmienie – szerokie.'),
    S('Zasada rejestru: im niżej, tym szerzej. Dwa dźwięki blisko siebie w niskim rejestrze brzmią mętnie, więc w dole zostawiaj duże odstępy.'),
  ],
  listen: 'Posłuchaj, jak przestrzennie brzmi Drop 3 w porównaniu z układem zwartym.',
  seq: '0:maj7:-8,0,7,11 2:m7:-7,2,9,12 7:7:-1,7,14,17',
  goal: 'Grasz Drop 3 i dzielisz akord między ręce.',
  apply: 'Zagraj ii–V–I w Drop 3 i porównaj z Drop 2.',
  tags: ['voicingi', 'dwie ręce'], covers: ['drop 3', 'voicingi oburęczne'] });

L({ key: 'vo-quartal', legacy: 47, title: 'Układy kwartowe i So What', grade: 'exact', jam: 3,
  learn: 'Nauczysz się układów kwartowych przesuwanych po skali doryckiej nad stałym basem – i słynnego voicingu „So What”.',
  needs: 'Znasz kwartę i skalę dorycką (pojęcie z modułu skal – tu wystarczą białe klawisze od D).',
  why: 'Modal jazz (McCoy Tyner, Bill Evans) – otwarte, nowoczesne brzmienie bez wyraźnej tercji.',
  steps: [
    S('Zamiast układać akord co tercję, ułóż go co kwartę: D – G – C – F.', '2,7,12,17'),
    S('„So What” voicing: trzy kwarty i tercja wielka na górze: E – A – D – G – B nad D w basie.', '-22,4,9,14,19,23'),
    S('Przesuwaj ten układ po białych klawiszach nad stałym basem D. Każdy chwyt to inny kolor tego samego trybu.', '-22,2,7,12|-22,4,9,14|-22,5,10,15'),
  ],
  listen: 'Lewa ręka trzyma jeden bas, a prawa przenosi układ wyżej.',
  seq: '0:m11:-12,2,7,12 0:m11:-12,3,9,14 0:m11:-12,5,10,15',
  goal: 'Przesuwasz kwartowy układ po skali doryckiej nad stałym basem.',
  apply: 'W jamie „Dorian • vamp” przesuwaj ten układ w rytmie, a między nimi graj krótkie motywy.',
  tags: ['kwarty', 'modalne'], covers: ['quartal voicings', 'so what voicings', 'harmonia kwartowa'] });

L({ key: 'vo-ust', legacy: 45, title: 'Upper structure', grade: 'exact',
  learn: 'Nauczysz się grać bogatą dominantę alterowaną jako szkielet w lewej ręce i zwykły trójdźwięk w prawej.',
  needs: 'Znasz alteracje i guide tones.',
  why: 'Gdy chcesz bogatej dominanty bez myślenia o pięciu alteracjach naraz – grasz prosty trójdźwięk nad shellem.',
  steps: [
    S('Lewa: tercja i septyma G7 (B i F). Prawa: trójdźwięk E♭-dur (E♭, G, B♭) wysoko.', '-1,5|15,19,22'),
    S('Razem: E♭ to ♭13, G – pryma, B♭ – ♯9 nad G. Prosty trójdźwięk daje złożone alteracje.', '-1,5,15,19,22'),
    S('Rozwiąż na Cmaj9 – napięcia schodzą do najbliższych dźwięków toniki.', '-1,5,15,19,22|0,4,14,19,23'),
  ],
  listen: 'Usłysz osobno każdą rękę, potem połącz.',
  seq: '7:7alt:-1,5,15,19,22 0:maj9:0,4,14,19,23',
  goal: 'Grasz G7alt jako shell 3–7 + trójdźwięk E♭ (upper structure).',
  apply: 'Zagraj w jamie ii–V–I na G7 ten układ, a na I rozwiąż na Cmaj9.',
  tags: ['alteracje', 'upper structure'], covers: ['upper structure triads', 'polychords'] });

L({ key: 'vo-top', legacy: 49, title: 'Melodia na górze i block chords', grade: 'exact',
  learn: 'Nauczysz się wyodrębniać melodię dynamiką i harmonizować ją pod spodem – aż po technikę block chords.',
  needs: 'Znasz rootless i Drop 2.',
  why: 'Granie tematu z własnym akompaniamentem: melodia musi być słyszalna jak wokal w miksie.',
  steps: [
    S('Najwyższy dźwięk potraktuj jak wokal. Reszta to podkład. Zagraj górę wyraźnie, dół ciszej.', '0,5,16|-1,5,16|-1,4,14'),
    S('Block chords: każdą nutę melodii harmonizujesz pełnym akordem tuż pod nią, a melodię dublujesz oktawę niżej w lewej ręce. Tak grali George Shearing i Red Garland.'),
    S('Dobór voicingu do melodii: najpierw ustal dźwięk melodii, potem dobierz układ akordu, który ma ten dźwięk na górze.'),
  ],
  listen: 'Sprawdź, czy umiesz zanucić samą górę po zakończeniu.',
  seq: '2:m9:0,5,16 7:13:-1,5,16 0:maj9:-1,4,14 0:maj7:-1,4,12',
  goal: 'Wyodrębniasz melodię dynamiką i dobierasz voicing do dźwięku melodii.',
  apply: 'Nagraj w jamie temat z tą techniką i odsłuchaj – czy melodia jest wyraźna?',
  tags: ['dwie ręce', 'melodia'], covers: ['block chords', 'dobieranie voicingów do melodii'] });

L({ key: 'vo-register', title: 'Rejestr: solo i z basistą', task: 'explore',
  learn: 'Nauczysz się dobierać rejestr akordu: dlaczego akord grany za nisko brzmi mętnie i czym różni się granie solo od grania z basistą.',
  needs: 'Znasz rootless i układy rozłożone.',
  why: 'Ten sam voicing może brzmieć świetnie albo fatalnie zależnie od wysokości. To samo dotyczy produkcji muzyki: niskie akordy zamulają miks.',
  steps: [
    S('Zagraj Cmaj7 zwarcie w niskim rejestrze. Dźwięki blisko siebie w dole zlewają się w „błoto”.', '-24,-20,-17,-13'),
    S('Ten sam akord w środku klawiatury brzmi przejrzyście.', '0,4,7,11'),
    S('Zasada: poniżej środkowego C unikaj tercji i ciasnych odstępów – zostaw tam prymę, kwintę albo oktawę.'),
    S('Z basistą: graj rootless w okolicy środkowego C (mniej więcej od C3 do C5). Solo: lewa ręka gra bas (pryma) albo prymę z septymą, prawa – akordy wyżej.'),
  ],
  listen: 'Porównaj ten sam akord w trzech rejestrach.',
  explore: {
    start: { sym: 'Cmaj7', n: '0,4,7,11' },
    paths: [
      { name: 'Za nisko (błoto)', n: '-24,-20,-17,-13', why: 'Tercja i septyma w głębokim basie zlewają się. Słychać szum zamiast akordu.' },
      { name: 'Solo: bas + akord', n: '-24,-12,4,7,11', why: 'Lewa ręka gra prymę w oktawach, prawa – akord w środku. Pełne, czytelne brzmienie bez basisty.' },
      { name: 'Z basistą: rootless w środku', n: '4,7,11,14', why: 'Bez prymy, okolice środkowego C. Zostawiasz miejsce basiście.' },
    ],
    goals: [
      { t: 'Zagraj dowolny akord tak, żeby najniższy dźwięk był prymą (wersja solo).', test: 'rootBass', hint: 'Lewa ręka: pryma.' },
      { t: 'Zagraj dowolny akord bez prymy w basie (wersja z basistą).', test: 'rootless', hint: 'Zacznij od tercji albo septymy.' },
    ],
  },
  goal: 'Dobierasz rejestr i układ akordu do sytuacji: solo albo z basistą.',
  apply: 'W swojej produkcji przesuń akordy padu o oktawę w górę i posłuchaj, czy bas zrobił się czytelniejszy.',
  tags: ['voicingi', 'rejestr'], covers: ['dobór rejestru', 'unikanie nieczytelnego brzmienia w niskich rejestrach', 'różnice pomiędzy graniem solo i graniem z basistą'] });

L({ key: 'vo-project', title: 'Projekt 5: progresja rootless z płynnym prowadzeniem', task: 'create',
  learn: 'Zagrasz progresję co najmniej czterech akordów w układach bez prymy, prowadząc głosy tak, żeby żaden nie skakał.',
  needs: 'Znasz rootless A i B oraz guide tones.',
  why: 'To sprawdzian, czy umiesz zastosować voice leading samodzielnie, a nie tylko powtórzyć gotowy układ.',
  steps: [
    S('Wybierz progresję, np. Dm9 – G13 – Cmaj9 – A7 albo Em7 – A7 – Dm9 – G13.'),
    S('Każdy akord zagraj bez prymy w basie. Przed każdym przejściem sprawdź, czy możesz zostawić wspólne dźwięki.'),
    S('Kryterium: żaden głos nie przesuwa się dalej niż o 2 półtony między kolejnymi akordami.'),
  ],
  listen: 'Odsłuchaj swoją progresję: czy brzmi jak jedna płynna całość?',
  create: {
    t: 'Zagraj co najmniej 4 akordy septymowe bez prymy w basie, prowadząc głosy płynnie.',
    criteria: ['count:4', 'sevenths:4', 'rootless:4', 'smooth:2'], anyKey: true,
    examples: [{ name: 'Dm9 – G13 – Cmaj9 – A7♭9', n: '5,9,12,16|5,9,11,16|4,7,11,14|4,7,10,13' }],
  },
  goal: 'Grasz progresję rootless z płynnym prowadzeniem głosów.',
  apply: 'Zagraj tę samą progresję w innej tonacji – z tą samą zasadą najmniejszych ruchów.',
  tags: ['rootless', 'prowadzenie głosów'], covers: ['projekt: rootless i prowadzenie głosów', 'prowadzenie głosów'] });
