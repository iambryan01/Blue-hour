// Moduł 10 – rytm i groove. Ćwiczenia sprawdzają moment zagrania, nie tylko wysokość dźwięku.
import { mod, L, S } from './build.js';

mod('rh', 'Rytm i groove', 'Rytm', { level: 2, legacy: 6,
  intro: 'Jazz to przede wszystkim rytm. Te ćwiczenia mierzą, kiedy grasz – z dokładnością do milisekund.' });

L({ key: 'rh-values', title: 'Wartości rytmiczne i pauzy',
  learn: 'Nauczysz się długości dźwięków – całej nuty, półnuty i ćwierćnuty – oraz pauz, czyli zaplanowanej ciszy.',
  needs: 'Umiesz grać równo z klikiem na cztery.',
  why: 'Rytm to nie tylko „kiedy zacząć”, ale też „jak długo trzymać” i „kiedy milczeć”. Pauza jest tak samo ważna jak dźwięk.',
  steps: [
    S('Cała nuta trwa cały takt – cztery uderzenia. Półnuta – dwa. Ćwierćnuta – jedno.'),
    S('Pauza to cisza o określonej długości. Pauza ćwierćnutowa to jedno uderzenie bez grania – ale liczysz dalej.'),
    S('W ćwiczeniu: zagraj na „raz”, przytrzymaj dwa uderzenia (półnuta), zagraj na „trzy”, potem pauza na „cztery”, i znów na „raz” następnego taktu.'),
  ],
  listen: 'Licz na głos. Cisza na „cztery” też jest częścią rytmu.',
  line: '0 4 7 4', q: '', rhythm: [0, 2, 4, 5], rhythmRequired: true,
  goal: 'Grasz półnuty, ćwierćnuty i pauzy równo z klikiem.',
  apply: 'Zagraj prostą melodię, celowo robiąc pauzę na każde „cztery”.',
  tags: ['rytm'], covers: ['wartości rytmiczne', 'pauzy', 'liczenie rytmu'] });

L({ key: 'rh-eighths', title: 'Ósemki i liczenie „i”',
  learn: 'Nauczysz się ósemek – dzielenia uderzenia na dwie części – i liczenia „raz i dwa i”.',
  needs: 'Znasz ćwierćnuty i pauzy.',
  why: 'Ósemki to podstawowa wartość w melodiach jazzowych i popowych. Bez nich nie zagrasz żadnej frazy.',
  steps: [
    S('Ósemka to połowa ćwierćnuty. Na każde uderzenie przypadają dwie ósemki. Licz: „raz i dwa i trzy i cztery i”.'),
    S('„Raz, dwa, trzy, cztery” to mocne części (na uderzeniu), „i” to słabe części (pomiędzy).'),
    S('W ćwiczeniu zagraj osiem równych ósemek – po dwie na każde uderzenie kliku.'),
  ],
  listen: 'Mów „raz i dwa i” razem z klikiem. Każde „i” wypada dokładnie w połowie między uderzeniami.',
  line: '0 2 4 5 7 5 4 2', q: '', rhythm: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], rhythmRequired: true,
  goal: 'Grasz równe ósemki z klikiem i liczysz „raz i dwa i”.',
  apply: 'Zagraj gamę C-dur ósemkami w tempie 70, a potem 90 BPM.',
  tags: ['rytm'], covers: ['podziały rytmiczne', 'straight'] });

L({ key: 'rh-swing', legacy: 24, title: 'Swing: długa i krótka', swing: 0.667,
  learn: 'Nauczysz się grać ósemki swingowe: długa–krótka, równo z pulsem.',
  needs: 'Umiesz grać równe ósemki.',
  why: 'Swing to podstawowy puls jazzu. Te same nuty zagrane równo i swingująco brzmią jak dwa różne style.',
  steps: [
    S('W swingu parę ósemek gra się nierówno: pierwsza dłuższa, druga krótsza – mniej więcej w proporcji 2:1. Mów „DAaa-da, DAaa-da”.'),
    S('Równe ósemki to straight (pop, rock, bossa nova). Swingowe – jazz, blues. Shuffle to mocno zaakcentowany swing (blues, rock’n’roll).'),
    S('Perkusista w swingu akcentuje 2 i 4 (hi-hat). Klaszcz na 2 i 4, a nie na 1 i 3.'),
  ],
  listen: 'Odtwórz demo. Druga ósemka wpada tuż przed następnym uderzeniem.',
  line: '0 3 5 6 7 10 7 5', q: '7', rhythm: [0, 0.667, 1, 1.667, 2, 2.667, 3, 3.667], rhythmRequired: true, jam: 1,
  goal: 'Grasz ósemki swingowe (długa–krótka) równo z metronomem.',
  apply: 'Włącz klik na 2 i 4 i zagraj frazę kilka razy. Aplikacja zmierzy odchylenia od pulsu.',
  tags: ['rytm', 'swing'], covers: ['swing', 'shuffle', 'straight'] });

L({ key: 'rh-triplets', title: 'Triole',
  learn: 'Nauczysz się trioli – podziału uderzenia na trzy równe części – i zobaczysz, jak wiąże się ze swingiem.',
  needs: 'Znasz ósemki i swing.',
  why: 'Triole są podstawą feelingu swingowego i bluesowego. Swingowe ósemki to w uproszczeniu triola z połączonymi dwiema pierwszymi nutami.',
  steps: [
    S('Triola ósemkowa to trzy równe nuty na jedno uderzenie. Licz: „raz-i-a, dwa-i-a”.'),
    S('Swing to triola, w której grasz pierwszą i trzecią nutę: „raz – a, dwa – a”. Dlatego proporcja to 2:1.'),
    S('W ćwiczeniu zagraj triole na dwa uderzenia, a potem swingowe ósemki.'),
  ],
  listen: 'Słuchaj trzech równych dźwięków na każde uderzenie.',
  line: '0 4 7 12 7 4 0 4 7 4', q: '', rhythm: [0, 0.333, 0.667, 1, 1.333, 1.667, 2, 2.667, 3, 3.667], rhythmRequired: true,
  goal: 'Grasz triole i rozumiesz ich związek ze swingiem.',
  apply: 'Zagraj arpeggio C-dur triolami w górę i w dół.',
  tags: ['rytm'], covers: ['triole'] });

L({ key: 'rh-sync', legacy: 27, title: 'Synkopa w lewej ręce', jam: 1,
  learn: 'Nauczysz się synkopowanego akompaniamentu lewą ręką: akord na „i” po 1 i na 3, równo z klikiem.',
  needs: 'Znasz ósemki i swing.',
  why: 'Synkopowany akompaniament (rytm Charleston) napędza swing. To podstawowa figura compingu.',
  steps: [
    S('Synkopa to akcent pomiędzy uderzeniami – na „i” zamiast na „raz”. Noga nadal wybija równy puls, a ręka „ucieka” przed nim.'),
    S('Rytm Charleston: akord na „raz”, drugi na „dwa i”. Wariant w tym ćwiczeniu: na „raz i” i na „trzy”.'),
    S('Aplikacja sprawdza harmonię i czas wejścia względem pulsu.'),
  ],
  listen: 'Powiedz „raz i dwa i trzy i cztery i”. Zagraj na pierwsze „i”, potem na „trzy”.',
  seq: '0:7:-8,-2 0:7:-8,-2 5:7:-9,-3 5:7:-9,-3', rhythm: [0.5, 2, 4.5, 6], rhythmRequired: true,
  goal: 'Grasz akordy lewą ręką na „i po 1” i na „3” równo z klikiem.',
  apply: 'W jamie blues graj lewą ręką ten rytm, prawą – jedną nutę bluesową.',
  tags: ['rytm', 'akompaniament'], covers: ['synkopa', 'offbeat', 'comping'] });

L({ key: 'rh-antic', title: 'Antycypacja: akord przed czasem',
  learn: 'Nauczysz się antycypacji – zagrania akordu o ósemkę przed „raz” następnego taktu – i akcentów na słabych częściach.',
  needs: 'Znasz synkopę.',
  why: 'Antycypacja („push”) to jeden z najczęstszych zabiegów w jazzie, funku i R&B. Daje utworowi pęd do przodu.',
  steps: [
    S('Normalnie nowy akord wchodzi na „raz”. W antycypacji grasz go wcześniej – na „cztery i” poprzedniego taktu – i trzymasz przez kreskę taktową.'),
    S('Akcent to mocniejsze zagranie wybranego dźwięku. Akcent na „i” sprawia, że rytm „podskakuje”.'),
    S('Przeciwieństwem jest opóźnienie – zagranie odrobinę po czasie. Celowe opóźnienie (playing behind the beat) brzmi leniwie i ciężko, granie przed (ahead of the beat) – nerwowo i do przodu.'),
    S('W ćwiczeniu: C na „raz”, F na „trzy”, a G już na „cztery i” – przed czasem.'),
  ],
  listen: 'Posłuchaj, jak akord wpadający przed „raz” ciągnie muzykę do przodu.',
  seq: '0::0,4,7 5::0,5,9 7::-1,2,7 0::0,4,7', rhythm: [0, 2, 3.5, 6], rhythmRequired: true,
  goal: 'Grasz akord z antycypacją, równo z klikiem.',
  apply: 'Weź progresję C – Am – F – G i każdy akord zagraj o ósemkę wcześniej niż zwykle.',
  tags: ['rytm', 'akompaniament'], covers: ['antycypacja rytmiczna', 'akcenty', 'opóźnianie dźwięków', 'playing behind the beat', 'playing ahead of the beat'] });

L({ key: 'rh-comp', title: 'Comping i niezależność rąk',
  learn: 'Nauczysz się compingu – rytmicznego akompaniamentu akordami – z lewą ręką grającą bas na każde uderzenie.',
  needs: 'Znasz synkopę i shell voicings.',
  why: 'Comping to główna rola pianisty w zespole jazzowym. Niezależność rąk pozwala grać bas i akordy jednocześnie.',
  steps: [
    S('Comping (od „accompanying”) to granie akordów w nieregularnym, rozmownym rytmie – tak, żeby wspierać solistę, a nie zagłuszać.'),
    S('Ćwiczenie niezależności: lewa ręka gra bas na każde uderzenie (raz, dwa, trzy, cztery), prawa – akord tylko na „dwa i”.'),
    S('Zacznij bardzo wolno. Jeśli ręce się „sklejają”, zagraj tylko lewą przez dwa takty, potem dołącz prawą.'),
  ],
  listen: 'Słuchaj, jak akord na „dwa i” odpowiada równemu basowi.',
  seq: '2:m7:-22 2:m7:-22 2:m7:5,12 2:m7:-22 2:m7:-22 7:7:-17 7:7:-17 7:7:5,11 7:7:-17 7:7:-17', grade: 'any',
  rhythm: [0, 1, 1.5, 2, 3, 4, 5, 5.5, 6, 7], rhythmRequired: true,
  goal: 'Grasz bas lewą ręką na każde uderzenie i akord prawą na „dwa i”.',
  apply: 'W jamie ii–V–I wycisz bas i akordy podkładu. Graj sam bas i comping.',
  tags: ['rytm', 'dwie ręce', 'akompaniament'], covers: ['comping', 'niezależność obu rąk', 'gra z sekcją rytmiczną'] });

L({ key: 'rh-feel', title: 'Groove: swing, straight, shuffle', task: 'ear',
  learn: 'Nauczysz się rozpoznawać ze słuchu, czy muzyka gra swingowo, równo (straight), czy shuffle.',
  needs: 'Znasz ósemki, swing i triole.',
  why: 'Groove to sposób, w jaki rytm „płynie”. Rozpoznając go, wiesz, jak akompaniować i jak frazować solo.',
  steps: [
    S('Straight: wszystkie ósemki równe. Pop, rock, bossa nova, funk.', '0|4|7|4|0|4|7|4', 'a'),
    S('Swing: długa–krótka, lekko i miękko. Jazz.'),
    S('Shuffle: jeszcze mocniej rozdzielona długa–krótka, z wyraźnym akcentem. Blues, rock’n’roll.'),
  ],
  listen: 'Skup się na parach dźwięków: czy są równe?',
  ear: { q: 'Jaki to groove?', rounds: 6, transpose: true, melodic: true, rhythmic: true, items: [
    { label: 'Straight', n: ['0|4|7|4|0|4|7|4'], swing: 0.5 },
    { label: 'Swing', n: ['0|4|7|4|0|4|7|4'], swing: 0.64 },
    { label: 'Shuffle', n: ['0|4|7|4|0|4|7|4'], swing: 0.75 }] },
  goal: 'Rozpoznajesz ze słuchu straight, swing i shuffle.',
  apply: 'Posłuchaj ulubionych utworów i określ, czy ósemki są równe, czy swingowane.',
  tags: ['rytm', 'słuch'], covers: ['groove', 'rozpoznawanie rytmów'] });

L({ key: 'rh-odd', title: 'Polirytmia 3:2 i metrum 5/4',
  learn: 'Nauczysz się prostej polirytmii (trzy na dwa) i usłyszysz, jak liczy się metrum nieregularne, np. 5/4.',
  needs: 'Znasz triole i niezależność rąk.',
  why: 'Polirytmia i nieregularne metrum to narzędzia nowoczesnego jazzu i neo-soulu – dodają napięcia i zaskoczenia.',
  steps: [
    S('Polirytmia: dwie warstwy rytmiczne naraz. 3:2 – trzy równe dźwięki w czasie, w którym druga warstwa gra dwa. Powiedz „Nie-pij-zim-nej-ka-wy”: na „Nie” obie ręce, na „zim” lewa, na „ka” prawa.'),
    S('Metrum 5/4 ma pięć uderzeń w takcie. Zwykle dzieli się je na 3+2: „raz dwa trzy, raz dwa”. Słynny przykład to „Take Five”.'),
    S('W ćwiczeniu zagrasz akcenty w 5/4: na 1 i na 4.'),
  ],
  listen: 'Licz pięć uderzeń, z akcentami na 1 i 4.',
  line: '0 7 0 7', q: '', rhythm: [0, 3, 5, 8], rhythmRequired: true,
  goal: 'Grasz akcenty w metrum 5/4 i rozumiesz polirytmię 3:2.',
  apply: 'Wystukaj dłońmi 3:2 na udach w tempie 60, a potem 80.',
  tags: ['rytm'], covers: ['polirytmia', 'metrum nieregularne', 'budowanie własnych schematów rytmicznych'] });
