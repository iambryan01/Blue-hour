// Moduł 1 – pierwsze kroki: klawiatura, nazwy, półton, palce, puls, pierwsze nuty, słuch.
import { mod, L, S } from './build.js';

mod('start', 'Pierwsze kroki przy pianinie', 'Start', { level: 0, legacy: 0,
  intro: 'Nie musisz nic umieć. Zaczynamy od tego, jak zbudowana jest klawiatura.' });

L({ key: 'start-keys', title: 'Klawiatura: wysoko i nisko',
  learn: 'Nauczysz się, jak działa klawiatura: gdzie są dźwięki niskie, gdzie wysokie i jak się w niej odnaleźć po czarnych klawiszach.',
  needs: 'Nic. To pierwsza lekcja.',
  why: 'Każda kolejna rzecz w kursie – melodia, akord, solówka – to wybieranie klawiszy. Najpierw musisz wiedzieć, gdzie jesteś.',
  steps: [
    S('Każdy klawisz to jeden dźwięk. Im bardziej w lewo, tym niżej brzmi, im bardziej w prawo – tym wyżej. Posłuchaj: najpierw dźwięk z lewej części klawiatury, potem z prawej.', '-12|12', 'a'),
    S('Spójrz na czarne klawisze. Nie leżą równo – tworzą na zmianę grupki po dwa i po trzy. Ten wzór powtarza się na całej klawiaturze. To Twoja mapa.'),
    S('Biały klawisz tuż na lewo od grupki dwóch czarnych nazywa się C. Pokazujemy go na dole na miętowo. Znajdź go u siebie.', '0'),
    S('Takich C jest na klawiaturze kilka – przy każdej grupce dwóch czarnych. Posłuchaj trzech: niskiego, środkowego i wysokiego. Brzmią podobnie, tylko na innej wysokości.', '-12|0|12', 'a'),
  ],
  listen: 'Posłuchaj, jak to samo C brzmi nisko, w środku i wysoko. Zwróć uwagę, że to nadal „ten sam” dźwięk, tylko na innej wysokości.',
  line: '0 -12 12', dirs: '.-+', q: '',
  goal: 'Znajdujesz C po grupce dwóch czarnych klawiszy i wiesz, że w lewo jest niżej, w prawo wyżej.',
  apply: 'Zagraj wszystkie C na swojej klawiaturze od lewej do prawej. Policz, ile ich jest.',
  tags: ['klawiatura'], covers: ['jak działa pianino', 'orientacja na klawiaturze', 'białe i czarne klawisze', 'dźwięki wysokie i niskie'] });

L({ key: 'start-names', legacy: 0, title: 'Nazwy białych klawiszy',
  learn: 'Nauczysz się nazw wszystkich białych klawiszy: C D E F G A B – i dowiesz się, dlaczego w Polsce B nazywa się H.',
  needs: 'Umiesz znaleźć C – biały klawisz na lewo od dwóch czarnych.',
  why: 'Nazwy dźwięków są potrzebne do wszystkiego, co przyjdzie potem: akordy nazywają się od nich, np. C, Dm, G7.',
  steps: [
    S('Od C idziemy w prawo po białych klawiszach. Kolejne nazwy to C, D, E, F, G, A, B. To pierwsze siedem liter alfabetu, tylko zaczynamy od C.', '0|2|4|5|7|9|11', 'a'),
    S('Po B znów jest C – wyżej. Siedem nazw powtarza się w kółko na całej klawiaturze.', '11|12', 'a'),
    S('Ważne: w aplikacji używamy nazw międzynarodowych, takich jak w jazzowych zeszytach i programach muzycznych. Ostatni biały klawisz przed C to B. W polskiej szkole muzycznej ten sam klawisz nazywa się H. Polskie „B” to czarny klawisz obok – u nas zapisany jako B♭.', '11'),
    S('Wskazówka do zapamiętania: D leży między dwoma czarnymi klawiszami grupki dwójkowej. F to pierwszy biały przed grupką trzech czarnych.', '2|5', 'a'),
  ],
  listen: 'Posłuchaj siedmiu białych klawiszy od C do B i powrotu do C. Ostatnie C brzmi jak powrót do domu.',
  line: '0 2 4 5 7 9 11 12', q: '',
  goal: 'Nazywasz każdy biały klawisz i wiesz, że międzynarodowe B to polskie H.',
  apply: 'Zamknij oczy, połóż palec na dowolnym białym klawiszu, otwórz oczy i nazwij go po czarnych klawiszach obok.',
  tags: ['klawiatura'], covers: ['nazwy dźwięków', 'polskie i międzynarodowe nazewnictwo'] });

L({ key: 'start-octave', title: 'Oktawa – ten sam dźwięk wyżej',
  learn: 'Nauczysz się, czym jest oktawa i co oznacza cyfra w nazwie C4.',
  needs: 'Znasz nazwy białych klawiszy C D E F G A B.',
  why: 'Oktawa pozwala przenieść melodię albo akord wyżej lub niżej bez zmiany jego charakteru. Robisz to stale, także w programie do produkcji muzyki.',
  steps: [
    S('Zagraj C, a potem następne C w prawo. Odległość między nimi to oktawa. Słychać, że to ten sam dźwięk, tylko wyżej.', '0|12', 'a'),
    S('Zagraj je razem. Brzmią prawie jak jeden dźwięk – dlatego śpiewacy o różnych głosach mogą śpiewać „tę samą” melodię.', '0,12'),
    S('Każde C ma numer. Środkowe C (zwykle w środku klawiatury, pod nazwą instrumentu) to C4. Oktawę wyżej jest C5, oktawę niżej C3. Cyfra mówi tylko o wysokości, nazwa zostaje ta sama.', '-12|0|12', 'a'),
    S('Oktawa działa z każdym dźwiękiem: G i następne G w prawo też są oddalone o oktawę.', '7|19', 'a'),
  ],
  listen: 'Posłuchaj G, a potem G oktawę wyżej. Zaśpiewaj oba – Twój głos sam przeskoczy o oktawę.',
  line: '7 19 7', dirs: '.+-', q: '',
  goal: 'Znajdujesz ten sam dźwięk oktawę wyżej i niżej i rozumiesz zapis C3, C4, C5.',
  apply: 'Zagraj krótką melodię C–D–E, a potem tę samą o oktawę wyżej.',
  tags: ['klawiatura', 'słuch'], covers: ['oktawa'] });

L({ key: 'start-half', legacy: 1, title: 'Półton i cały ton',
  learn: 'Nauczysz się najmniejszego kroku na klawiaturze – półtonu – i kroku dwa razy większego, czyli całego tonu.',
  needs: 'Znasz nazwy białych klawiszy.',
  why: 'Wszystkie akordy i skale będziemy budować, licząc półtony. To jak centymetry w muzyce.',
  steps: [
    S('Półton to przejście na najbliższy klawisz – biały albo czarny, bez pomijania żadnego. Z C na czarny klawisz tuż obok to półton.', '0|1', 'a'),
    S('Dwa półtony to cały ton. Z C na D jest cały ton, bo po drodze jest jeden czarny klawisz.', '0|2', 'a'),
    S('Uwaga na miejsca bez czarnego klawisza: między E i F oraz między B i C. Tam dwa białe klawisze leżą tuż obok siebie, więc E–F to tylko półton.', '4|5', 'a'),
    S('Posłuchaj różnicy: najpierw półton, potem cały ton. Półton brzmi ciaśniej, jakby dźwięki się o siebie ocierały.', '0|1|0|2', 'a'),
  ],
  listen: 'Porównaj ciasny krok o półton z szerszym o cały ton. Między E i F nie ma czarnego klawisza – to też półton.',
  line: '0 1 0 2 4 5', q: '',
  goal: 'Liczysz półtony na klawiaturze i odróżniasz ze słuchu półton od całego tonu.',
  apply: 'Wybierz dowolny klawisz i zagraj nad nim półton, potem cały ton. Zaśpiewaj oba.',
  tags: ['interwały', 'słuch'], covers: ['półton', 'cały ton'] });

L({ key: 'start-acc', title: 'Krzyżyk, bemol, kasownik',
  learn: 'Nauczysz się nazywać czarne klawisze: co znaczą znaki ♯ i ♭, po co jest kasownik ♮ i dlaczego jeden klawisz może mieć dwie nazwy.',
  needs: 'Wiesz, czym jest półton.',
  why: 'Akordy takie jak E♭ czy F♯m mają w nazwie te znaki. Bez nich nie przeczytasz żadnego symbolu akordu.',
  steps: [
    S('Krzyżyk ♯ podwyższa dźwięk o półton. C♯ to klawisz o półton wyżej niż C – czarny klawisz po prawej.', '0|1', 'a'),
    S('Bemol ♭ obniża dźwięk o półton. D♭ to klawisz o półton niżej niż D. Zauważ: to ten sam czarny klawisz co C♯.', '2|1', 'a'),
    S('Gdy jeden klawisz ma dwie nazwy (C♯ i D♭), mówimy o enharmonii. Brzmi tak samo, a nazwę wybieramy zależnie od tonacji i akordu – nauczysz się tego przy gamach.', '1'),
    S('Znak może dotyczyć też białego klawisza: E♯ to F, a C♭ to B. Rzadko, ale się zdarza.', '4|5', 'a'),
    S('Kasownik ♮ odwołuje wcześniejszy znak. W nutach F♯, a potem F♮ oznacza: wróć do zwykłego F.', '6|5', 'a'),
  ],
  listen: 'Posłuchaj C, C♯ i D. C♯ leży dokładnie pośrodku – o półton od każdego z sąsiadów.',
  line: '0 1 2 3 4', q: '',
  goal: 'Nazywasz czarne klawisze z krzyżykiem i bemolem i wiesz, że C♯ i D♭ to ten sam klawisz.',
  apply: 'Nazwij każdy czarny klawisz w oktawie na dwa sposoby: C♯/D♭, D♯/E♭, F♯/G♭, G♯/A♭, A♯/B♭.',
  tags: ['klawiatura'], covers: ['krzyżyk', 'bemol', 'kasownik', 'enharmonia'] });

L({ key: 'start-fingers', title: 'Palce i ułożenie dłoni',
  learn: 'Nauczysz się numerów palców i takiego ułożenia dłoni, które pozwala grać bez napięcia.',
  needs: 'Znasz nazwy białych klawiszy.',
  why: 'Dobra pozycja dłoni to szybsza nauka i mniej zmęczenia. Numery palców zobaczysz w opisach ćwiczeń.',
  steps: [
    S('Palce mają numery w obu rękach tak samo: kciuk to 1, wskazujący 2, środkowy 3, serdeczny 4, mały 5.'),
    S('Ułóż prawą dłoń tak, jakbyś trzymał w niej małą piłkę. Palce lekko zgięte, nadgarstek na wysokości klawiszy, łokieć luźno przy ciele.'),
    S('Postaw kciuk prawej ręki (1) na środkowym C, a kolejne palce na D, E, F, G. To pozycja pięciu palców – każdy palec ma swój klawisz.', '0|2|4|5|7', 'a'),
    S('Graj opuszkami, nie płaskim palcem. Naciśnij klawisz i zostaw go, zanim zagrasz następny. Nie podnoś wysoko palców, które nie grają.'),
  ],
  listen: 'Posłuchaj pięciu dźwięków C–D–E–F–G i z powrotem. Każdy powinien być równie głośny.',
  line: '0 2 4 5 7 5 4 2 0', q: '',
  goal: 'Grasz C–D–E–F–G palcami 1–2–3–4–5 prawej ręki, równo i bez napięcia.',
  apply: 'Zagraj ćwiczenie jeszcze raz, licząc na głos numery palców.',
  tags: ['technika'], covers: ['numery palców', 'ułożenie dłoni', 'gra prawą ręką'] });

L({ key: 'start-left', title: 'Lewa ręka i obie ręce',
  learn: 'Nauczysz się grać lewą ręką w niskim rejestrze i przekazywać melodię między rękami.',
  needs: 'Znasz numery palców i pozycję pięciu palców prawej ręki.',
  why: 'W jazzie lewa ręka najczęściej gra bas albo akordy, a prawa melodię. Obie muszą się znać od początku.',
  steps: [
    S('W lewej ręce numery palców są takie same – kciuk to 1. Ale dłoń jest odwrócona: mały palec (5) jest po lewej.'),
    S('Postaw mały palec lewej ręki na C poniżej środkowego (C3), a kolejne palce na D, E, F, G. Kciuk ląduje na G.', '-12|-10|-8|-7|-5', 'a'),
    S('Teraz na zmianę: lewa gra niskie C, prawa środkowe E. Ręce rozmawiają ze sobą.', '-12|4|-12|4', 'a'),
    S('W ćwiczeniu aplikacja sprawdza, czy grasz właściwą ręką: lewa poniżej środkowego C, prawa od środkowego C w górę.'),
  ],
  listen: 'Posłuchaj, jak niski dźwięk lewej ręki i wyższy prawej układają się w prosty wzór: dół, góra, dół, góra.',
  line: '-12 4 -5 7 -12 0', hands: 'LRLRLR', q: '',
  goal: 'Grasz lewą ręką w niskim rejestrze i przekazujesz dźwięki między rękami.',
  apply: 'Zagraj lewą ręką C–G–C w dole, a prawą odpowiadaj pojedynczą nutą E po każdym dźwięku.',
  tags: ['technika', 'dwie ręce'], covers: ['gra lewą ręką', 'gra obiema rękami'] });

L({ key: 'start-pulse', title: 'Puls i liczenie do czterech',
  learn: 'Nauczysz się grać równo z pulsem i liczyć do czterech – tak jak liczy się prawie całą muzykę popularną i jazz.',
  needs: 'Umiesz zagrać pojedynczy dźwięk.',
  why: 'Nawet najpiękniejszy akord brzmi źle, gdy wpada w złym momencie. Rytm jest tak samo ważny jak dźwięki.',
  steps: [
    S('Puls to równe uderzenia, jak tykanie zegara albo kroki podczas spaceru. Tempo mówi, jak szybki jest puls. Zapisujemy je w BPM – liczbie uderzeń na minutę. 60 BPM to jedno uderzenie na sekundę.'),
    S('Uderzenia grupujemy po cztery: raz, dwa, trzy, cztery – i od nowa. Jedna taka grupa to takt. Ten podział nazywa się metrum 4/4.'),
    S('W ćwiczeniu usłyszysz klik i odliczanie. Zagraj C dokładnie na każde „raz, dwa, trzy, cztery”. Aplikacja zmierzy, czy trafiasz w puls.', '0|0|0|0', 'a'),
  ],
  listen: 'Posłuchaj czterech równych uderzeń. Licz na głos razem z nimi.',
  line: '0 0 0 0', q: '', rhythm: [0, 1, 2, 3], rhythmRequired: true,
  goal: 'Grasz równo z klikiem na cztery i wiesz, czym są puls, tempo, BPM i takt.',
  apply: 'Ustaw tempo 60 BPM, a potem 90 BPM i zagraj to samo. Czy wolniej jest łatwiej?',
  tags: ['rytm'], covers: ['puls', 'tempo', 'bpm', 'metrum', 'takt', 'gra z metronomem'] });

L({ key: 'start-mhr', title: 'Melodia, harmonia, rytm, akompaniament',
  learn: 'Nauczysz się, czym różnią się melodia, harmonia, rytm i akompaniament – na przykładzie piosenki, którą znasz.',
  needs: 'Znasz nazwy białych klawiszy i pozycję pięciu palców.',
  why: 'Cały kurs dotyczy tych czterech rzeczy. Zobaczysz od razu, która jest którą.',
  steps: [
    S('Melodia to dźwięki grane po kolei – to, co nucisz. Posłuchaj początku „Wlazł kotek na płotek”.', '7|4|4|5|2|2|0|4|7', 'a'),
    S('Harmonia to dźwięki grane jednocześnie, czyli akordy. Pod tą samą melodią mogą brzmieć dwa akordy: C i G7.', '0,4,7|-5,-1,5|0,4,7'),
    S('Rytm to momenty, w których grasz, i to, jak długo trwają dźwięki. Ta sama melodia z innym rytmem brzmi zupełnie inaczej.'),
    S('Akompaniament to harmonia i rytm grane pod melodią – zwykle lewą ręką albo przez zespół. Melodia jest wokalem, akompaniament jest podkładem.'),
  ],
  listen: 'Posłuchaj samej melodii, a potem tej melodii z akordami. Melodia się nie zmienia, ale brzmienie robi się pełne.',
  line: '7 4 4 5 2 2 0 4 7', q: '',
  goal: 'Grasz prostą melodię prawą ręką i odróżniasz melodię, harmonię, rytm i akompaniament.',
  apply: 'Zagraj melodię prawą ręką, a lewą dodaj pojedyncze C na początku i na końcu – to Twój pierwszy akompaniament.',
  tags: ['podstawy'], covers: ['melodia', 'harmonia – czym jest', 'rytm – czym jest', 'akompaniament'] });

L({ key: 'start-staff', title: 'Pierwsze nuty na pięciolinii',
  learn: 'Nauczysz się czytać pierwsze nuty: jak zapisuje się wysokość dźwięku na pięciolinii.',
  needs: 'Znasz nazwy białych klawiszy i środkowe C.',
  why: 'W jazzie częściej czyta się symbole akordów niż pełne nuty, ale melodie tematów są zapisane na pięciolinii. Podstawy wystarczą na start.',
  steps: [
    S('Pięciolinia to pięć poziomych linii. Nuty stawia się na liniach i w odstępach między nimi. Im wyżej nuta, tym wyższy dźwięk.'),
    S('Środkowe C zapisuje się pod pięciolinią, na małej dodatkowej linii. Każdy krok w górę – z linii do odstępu albo z odstępu na linię – to następny biały klawisz.', '0', 's'),
    S('C, D, E, F, G – każdy kolejny dźwięk stoi o jeden krok wyżej.', '0|2|4|5|7', 'as'),
    S('Kształt nuty mówi, jak długo trwa: pusta nuta bez laseczki (cała nuta) trwa cztery uderzenia, zamalowana z laseczką (ćwierćnuta) – jedno. Tym zajmiemy się dokładniej w module o rytmie.'),
  ],
  listen: 'Patrz na pięciolinię i słuchaj: każda nuta wyżej na papierze brzmi wyżej.',
  line: '0 2 4 5 7 4 0', q: '', staff: true,
  goal: 'Czytasz z pięciolinii nuty od C4 do G4 i grasz je na klawiaturze.',
  apply: 'W kolejnych lekcjach melodie będą pokazane też na pięciolinii. Spróbuj czytać je, zanim zobaczysz nazwy.',
  tags: ['zapis'], covers: ['zapis nutowy'] });

L({ key: 'start-ear', title: 'Słuch: w górę czy w dół?', task: 'ear',
  learn: 'Nauczysz się rozpoznawać ze słuchu, czy melodia idzie w górę, w dół, czy stoi w miejscu.',
  needs: 'Wiesz, że w prawo na klawiaturze jest wyżej.',
  why: 'Kształcenie słuchu zaczyna się od kierunku melodii. Każda trudniejsza umiejętność słuchowa jest zbudowana na tej.',
  steps: [
    S('Posłuchaj dwóch dźwięków: drugi jest wyżej. Melodia idzie w górę.', '0|7', 'a'),
    S('Teraz drugi jest niżej. Melodia idzie w dół.', '7|0', 'a'),
    S('A tu oba są takie same.', '4|4', 'a'),
    S('W ćwiczeniu usłyszysz dwa dźwięki od różnych miejsc klawiatury. Odpowiedz, w którą stronę poszła melodia. Klawisze nie będą się świecić.'),
  ],
  listen: 'Zaśpiewaj każdą parę dźwięków. Twój głos sam pokaże kierunek.',
  ear: { q: 'Dokąd poszła melodia?', rounds: 6, transpose: true, melodic: true, items: [
    { label: 'W górę', n: ['0|7', '0|4', '0|12', '0|2'] },
    { label: 'W dół', n: ['7|0', '4|0', '12|0', '2|0'] },
    { label: 'Bez zmiany', n: ['0|0'] }] },
  goal: 'Rozpoznajesz kierunek melodii ze słuchu.',
  apply: 'Nucąc dowolną piosenkę, zatrzymuj się i sprawdzaj: następny dźwięk będzie wyżej czy niżej?',
  tags: ['słuch'], covers: ['rozpoznawanie kierunku melodii'] });
