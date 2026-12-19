// Moduł 14 – praktyczna gra dwiema rękami: akompaniament, walking bass, chord melody, intro i zakończenia.
import { mod, L, S } from './build.js';

mod('pl', 'Praktyczna gra dwiema rękami', 'Dwie ręce', { level: 4, legacy: 12,
  intro: 'Wszystko, czego się nauczyłeś, w prawdziwym graniu: obie ręce, akompaniament, melodia, początek i koniec utworu.' });

L({ key: 'pl-bass-chord', title: 'Bas w lewej, akord w prawej', grade: 'exact',
  learn: 'Nauczysz się podstawowego podziału ról: lewa ręka gra bas (pryma, czasem kwinta), prawa – akordy.',
  needs: 'Znasz akordy septymowe i shell voicings.',
  why: 'To najprostszy pełny akompaniament na fortepianie solo – do śpiewu, do melodii, do ćwiczenia z nagraniem.',
  steps: [
    S('Lewa ręka: pryma na „raz”, kwinta na „trzy”. Prawa: akord na „dwa” i „cztery”, krótko. To prosty „stride” w wersji dla początkujących.', '-12|0,4,7,11|-5|0,4,7,11', 'a'),
    S('Najpierw zagraj tylko ruch lewej ręki przez dwa akordy. Potem dołóż prawą.'),
    S('Pedał sustain na razie pomiń – w tej technice bas i akord mają być wyraźnie rozdzielone.'),
  ],
  listen: 'Słuchaj rozmowy: bas – akord – bas – akord.',
  seq: '0:maj7:-12 0:maj7:0,4,7,11 0:maj7:-5 0:maj7:0,4,7,11 5:maj7:-7 5:maj7:4,5,9,12 5:maj7:0 5:maj7:4,5,9,12',
  rhythm: [0, 1, 2, 3, 4, 5, 6, 7],
  goal: 'Grasz bas lewą ręką i akordy prawą na zmianę, w równym rytmie.',
  apply: 'Zagraj w ten sposób całą progresję I–vi–ii–V w tempie 80.',
  tags: ['dwie ręce', 'akompaniament'], covers: ['bas w lewej ręce i akordy w prawej', 'gra obiema rękami', 'niezależność rąk'] });

L({ key: 'pl-melody', title: 'Akordy w lewej, melodia w prawej (chord melody)',
  learn: 'Nauczysz się grać melodię prawą ręką, a akordy (shell voicings) lewą – podstawa grania tematów solo.',
  needs: 'Znasz shell voicings i potrafisz grać prostą melodię.',
  why: 'Chord melody to sposób, w jaki pianista gra standard bez zespołu. Melodia na górze, harmonia pod spodem – jak wokalista z pianistą w jednej osobie.',
  steps: [
    S('Lewa ręka: pryma, tercja i septyma (shell) poniżej środkowego C. Prawa: melodia wyżej.'),
    S('Każdą nutę melodii zagraj razem z akordem tylko na początku taktu, kolejne nuty – samą prawą ręką.'),
    S('Melodia w ćwiczeniu: E – D – C nad Dm9 – G7 – Cmaj7. Aplikacja sprawdza akord razem z melodią.', '-10,-7,0,16|-17,-7,-1,14|-12,-8,-1,12'),
  ],
  listen: 'Słuchaj, czy melodia jest wyraźnie głośniejsza niż akordy.',
  seq: '2:m9:-10,-7,0,16 7:7:-17,-7,-1,14 0:maj7:-12,-8,-1,12', grade: 'exact',
  goal: 'Grasz melodię prawą ręką nad akordami lewej ręki.',
  apply: 'Weź dowolną prostą melodię i zagraj ją prawą ręką nad shellami ii–V–I.',
  tags: ['dwie ręce', 'melodia'], covers: ['akordy w lewej ręce i melodia w prawej', 'chord melody', 'gra solowa', 'interpretowanie zapisu akordowego'] });

L({ key: 'pl-walking', title: 'Walking bass', kind: 'line',
  learn: 'Nauczysz się podstaw walking bassu: linii basowej na każde uderzenie, która prowadzi od akordu do akordu.',
  needs: 'Znasz arpeggia, podejście półtonem i ii–V–I.',
  why: 'Walking bass to puls swingu. Gdy grasz solo, lewa ręka może zastąpić basistę.',
  steps: [
    S('Reguła na każdy takt: na „raz” pryma akordu, na „dwa” i „trzy” dźwięki akordu albo skali, na „cztery” – dźwięk tuż obok prymy następnego akordu (półton wyżej lub niżej).'),
    S('Dm7 → G7: D – F – A – A♭ → G. A♭ to podejście chromatyczne z góry do G.', '-22|-19|-15|-16|-17', 'a'),
    S('G7 → Cmaj7: G – B – D – C♯? Nie – do C podejdź od B (półton niżej): G – A – B – B → C. Ważne, żeby czwarta nuta „prowadziła”.'),
  ],
  listen: 'Słuchaj, jak czwarta nuta każdego taktu zapowiada następny akord.',
  seq: '2:m7:-22 2:m7:-19 2:m7:-15 2:m7:-16 7:7:-17 7:7:-15 7:7:-13 7:7:-13 0:maj7:-12', grade: 'line', rhythm: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  goal: 'Grasz linię walking bassu przez ii–V–I z podejściem do każdego akordu.',
  apply: 'W jamie ii–V–I wycisz bas podkładu i graj walking bass lewą ręką.',
  tags: ['bas', 'dwie ręce'], covers: ['walking bass'] });

L({ key: 'pl-arp', title: 'Rozkładanie akordów, dynamika i pedał',
  learn: 'Nauczysz się grać akordy rozłożone (arpeggia), kontrolować dynamikę i artykulację oraz używać pedału sustain.',
  needs: 'Umiesz grać akordy obiema rękami.',
  why: 'Akord rozłożony brzmi zupełnie inaczej niż uderzony razem. Dynamika i pedał to różnica między „zagraniem nut” a muzyką.',
  steps: [
    S('Arpeggio: dźwięki akordu jeden po drugim. W balladzie lewa ręka może rozkładać akord od dołu: pryma – kwinta – tercja oktawę wyżej.', '-24|-17|-8|-5|0', 'a'),
    S('Dynamika to głośność: od pp (bardzo cicho) do ff (bardzo głośno). Grasz ją siłą uderzenia klawisza – na klawiaturze MIDI aplikacja rejestruje velocity.'),
    S('Artykulacja to długość i charakter dźwięku: legato (płynnie, bez przerw), staccato (krótko), akcent. W jazzie krótkie akordy compingu kontrastują z długimi dźwiękami melodii.'),
    S('Pedał sustain przedłuża dźwięki. Zasada: zmieniaj pedał przy każdej zmianie akordu – puść i naciśnij tuż po zagraniu nowego akordu – inaczej akordy się zleją.'),
  ],
  listen: 'Posłuchaj rozłożonego akordu Cmaj9 – płynie jak fala.',
  line: '-24 -17 -8 -5 0 -5 -8 -17', q: 'maj9',
  goal: 'Rozkładasz akordy, kontrolujesz dynamikę i artykulację i używasz pedału przy zmianie akordu.',
  apply: 'Zagraj ii–V–I w balladzie: lewa rozkłada akordy, prawa trzyma melodię, pedał zmieniasz przy każdym akordzie.',
  tags: ['technika'], covers: ['rozkładanie akordów', 'dynamika', 'artykulacja', 'pedał sustain', 'kontrolowanie długości dźwięków'] });

L({ key: 'pl-intro-outro', title: 'Intro, zakończenie i przejścia',
  learn: 'Nauczysz się, jak zacząć i skończyć utwór oraz jak przejść płynnie między jego częściami.',
  needs: 'Znasz turnaround, backdoor i ii–V–I.',
  why: 'Dobre intro wprowadza słuchacza, dobre zakończenie zostaje w pamięci. To pierwsze i ostatnie, co słyszy publiczność.',
  steps: [
    S('Intro najczęściej to ostatnie 4 takty utworu albo turnaround I–vi–ii–V grany 2 razy. Wtedy zespół wie, kiedy wchodzi temat.'),
    S('Zakończenia: tag (powtórzenie ostatniej frazy 3 razy z ii–V), backdoor (iv – ♭VII7 – I), albo zakończenie na akordzie 6/9 lub maj7♯11 z chromatycznym zejściem.'),
    S('Typowe zakończenie: ii–V–I, a potem ♭VI maj7 → ♭II maj7 → I – „schodząca” elegancka kadencja.', '-10,5,12|-17,5,11|-16,3,7,12|-11,5,8,12|-12,4,9,14'),
    S('Przejście między częściami: dominanta albo ii–V do pierwszego akordu nowej części, albo chromatyczny akord przejściowy.'),
  ],
  listen: 'Posłuchaj zakończenia z A♭maj7 → D♭maj7 → C6/9.',
  seq: '2:m7:-10,5,12 7:7:-17,5,11 8:maj7:-16,3,7,12 1:maj7:-11,5,8,12 0:6/9:-12,4,9,14',
  goal: 'Grasz intro z turnaroundu i jedno z typowych zakończeń.',
  apply: 'Dodaj do swojego ulubionego standardu 4-taktowe intro i zakończenie typu tag.',
  tags: ['forma'], covers: ['budowanie intro', 'budowanie zakończeń', 'przejścia pomiędzy sekcjami utworu'] });

L({ key: 'pl-singer', title: 'Akompaniament wokaliście i gra z zespołem', task: 'explore',
  learn: 'Nauczysz się akompaniować wokaliście i grać w zespole: kiedy grać mniej, jak zostawić miejsce i jak wspierać melodię.',
  needs: 'Znasz comping, rootless i rejestry.',
  why: 'Akompaniament to służba melodii. Najlepsi pianiści grają mniej, niż potrafią.',
  steps: [
    S('Zasada nr 1: nie dubluj melodii wokalisty w najwyższym głosie – zostaw mu jego rejestr. Graj akordy niżej albo wyżej niż głos.'),
    S('Zasada nr 2: graj więcej w pauzach melodii (wypełnienia, „fills”), mniej, gdy wokalista śpiewa.'),
    S('Zasada nr 3: w zespole z basistą graj rootless, z perkusistą – nie zagęszczaj rytmu, który już gra.'),
  ],
  listen: 'Porównaj gęsty i oszczędny akompaniament pod tą samą melodią.',
  explore: {
    start: { sym: 'Cmaj7', n: '-12,4,7,11' },
    paths: [
      { name: 'Za gęsto: akord dubluje melodię', n: '4,7,11,16|5,9,12,17', why: 'Akord gra w tym samym rejestrze co melodia i zagłusza ją.' },
      { name: 'Oszczędnie: rootless poniżej melodii', n: '-8,-1,2|-7,0,4', why: 'Akordy niżej, mało dźwięków. Melodia ma przestrzeń.' },
    ],
    goals: [
      { t: 'Zagraj akord bez prymy w basie, którego najwyższy dźwięk jest poniżej środkowego C (miejsce dla wokalu).', test: 'rootless&below:60', hint: 'Np. E–B poniżej C4.' },
    ],
  },
  goal: 'Akompaniujesz, zostawiając miejsce melodii i innym muzykom.',
  apply: 'Nagraj w swobodnej grze akompaniament do melodii, którą sam zaśpiewasz. Odsłuchaj, czy słychać głos.',
  tags: ['akompaniament', 'zespół'], covers: ['akompaniowanie wokaliście', 'gra z zespołem'] });

L({ key: 'pl-project', title: 'Projekt 9: akompaniament obiema rękami', task: 'create',
  learn: 'Stworzysz akompaniament do melodii z wykorzystaniem obu rąk: bas w lewej, akordy z melodią w prawej.',
  needs: 'Znasz bas w lewej ręce, chord melody i dobieranie akordów do melodii.',
  why: 'To samodzielne połączenie techniki i harmonii: Twoja aranżacja, Twoje decyzje.',
  steps: [
    S('Melodia: G – A – G – E (po jednej nucie na akord). Dobierz akord do każdej nuty.', '7|9|7|4', 'a'),
    S('Każdy akord zagraj obiema rękami: lewa – pryma w basie, prawa – akord z nutą melodii na górze.'),
    S('Kryteria: 4 akordy, każdy zawiera nutę melodii, co najmniej trzy z septymą, pryma w basie.'),
  ],
  listen: 'Zanuć melodię, zanim zaczniesz.',
  create: {
    t: 'Zagraj 4 akordy obiema rękami – po jednym pod każdą nutą melodii G – A – G – E.',
    melody: [7, 9, 7, 4],
    criteria: ['count:4', 'melody', 'sevenths:3', 'rootBassAll'],
    examples: [{ name: 'Cmaj7 – Dm7 – G7 – Cmaj7', n: '-12,4,11,19|-10,5,12,21|-17,5,11,19|-12,7,11,16' }],
  },
  goal: 'Tworzysz akompaniament obiema rękami do podanej melodii.',
  apply: 'Weź melodię z ulubionej piosenki i zaaranżuj pierwsze cztery takty w ten sam sposób.',
  tags: ['dwie ręce', 'aranżacja'], covers: ['projekt: akompaniament obiema rękami'] });
