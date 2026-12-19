// Centralna baza wiedzy Blue Hour: jedno pojęcie = jeden identyfikator.
// Każdy tekst w aplikacji linkuje do tej bazy (terms.js) – definicji nie powiela się w komponentach.
//
// Pola: pl, en, abbr (skróty i symbole – do wyświetlenia i wyszukiwania), cat (kategoria),
//   match (polskie frazy do rozpoznawania w tekście – odmiana dopasowywana automatycznie),
//   alias (dokładne zapisy: symbole, angielskie skróty), simple (dla początkującego),
//   more (dokładniej), example, piano ("C4 E4 G4" – nuty do pokazania i odsłuchu),
//   play ('chord' | 'seq' | 'both'), compare (drugi zestaw nut do porównania), usage (gdzie to spotkasz),
//   related (id), lessons (id lekcji 0–51; uzupełniane też automatycznie na podstawie treści kursu).

export const CATEGORIES = [
  ['podstawy', 'Podstawy muzyki'],
  ['interwaly', 'Interwały'],
  ['akordy', 'Akordy'],
  ['harmonia', 'Harmonia'],
  ['voicingi', 'Voicingi i technika gry'],
  ['skale', 'Skale i improwizacja'],
  ['rytm', 'Rytm'],
  ['style', 'Jazz i style'],
];

export const TERMS = [];
const T = (id, o) => TERMS.push({ id, abbr: [], match: [], alias: [], related: [], lessons: [], play: 'both', ...o });

// ───────────────────────── PODSTAWY ─────────────────────────
T('dzwiek', { pl: 'Dźwięk', en: 'Tone, pitch', cat: 'podstawy', match: ['dźwięk'],
  simple: 'Dźwięk to to, co słyszysz po naciśnięciu klawisza. Każdy klawisz pianina daje jeden dźwięk o określonej wysokości.',
  more: 'Wysokość dźwięku zależy od częstotliwości drgań: im szybciej drga struna, tym wyżej brzmi. A4 drga 440 razy na sekundę. Dwa dźwięki o tej samej nazwie w różnych oktawach drgają w stosunku 1:2.',
  example: 'Środkowe C na klawiaturze to C4.', piano: 'C4', play: 'seq',
  usage: 'Wszędzie – z dźwięków składają się melodie i akordy.', related: ['nuta', 'oktawa', 'interwal'], lessons: [0] });
T('nuta', { pl: 'Nuta', en: 'Note', cat: 'podstawy', match: ['nuta'],
  simple: 'Nuta to nazwa i zapis dźwięku. Mówiąc „zagraj nutę E”, mamy na myśli konkretny klawisz.',
  more: 'W zapisie nutowym nuta pokazuje wysokość (położenie na pięciolinii) i długość (wygląd znaku). W tej aplikacji nuty nazywamy literami C D E F G A B, a cyfra mówi, w której oktawie leżą (C4 = środkowe C).',
  example: 'E4 to nuta E w oktawie środkowego C.', piano: 'E4', play: 'seq',
  usage: 'W każdej lekcji – nazwy nut opisują klawisze.', related: ['dzwiek', 'nazwy-nut', 'oktawa'], lessons: [0] });
T('nazwy-nut', { pl: 'Nazwy nut: B i H', en: 'Note names (B vs H)', abbr: ['B', 'H', 'B♭'], cat: 'podstawy', match: ['polskie H', 'polskie B'], alias: [],
  simple: 'W aplikacji używamy nazw międzynarodowych: C D E F G A B. Biały klawisz przed C to B (po polsku H). Czarny klawisz między A i B to B♭ (po polsku B).',
  more: 'Polska tradycja (jak niemiecka) nazywa biały klawisz przed C literą H, a obniżony o półton – literą B. W jazzie, w akordach typu Bb7 i w programach muzycznych obowiązują nazwy międzynarodowe, dlatego „B” zawsze oznacza tu polskie H. Nazwy polskie możesz włączyć w ustawieniach.',
  example: 'Cmaj7 = C E G B (po polsku C E G H). C7 = C E G B♭ (po polsku C E G B).', piano: 'A4 B♭4 B4', play: 'seq',
  usage: 'W każdym symbolu akordu i w nazwach klawiszy.', related: ['bemol', 'krzyzyk', 'nuta'], lessons: [0, 8] });
T('polton', { pl: 'Półton', en: 'Semitone, half step', abbr: ['½'], cat: 'podstawy', match: ['półton', 'pół tonu'],
  simple: 'Półton to najmniejszy krok na klawiaturze: z jednego klawisza na sąsiedni, biały lub czarny.',
  more: 'Oktawa dzieli się na 12 półtonów. Między E i F oraz między B i C nie ma czarnego klawisza, więc te pary białych klawiszy dzieli półton. Wszystkie interwały mierzymy liczbą półtonów.',
  example: 'C → C♯ to jeden półton. E → F też.', piano: 'C4 C♯4', play: 'both',
  usage: 'Do liczenia interwałów i budowy akordów, w podejściach chromatycznych.', related: ['caly-ton', 'interwal', 'chromatyka'], lessons: [1] });
T('caly-ton', { pl: 'Cały ton', en: 'Whole tone, whole step', cat: 'podstawy', match: ['cały ton', 'całe tony'],
  simple: 'Cały ton to dwa półtony, czyli krok o dwa sąsiednie klawisze (licząc też czarne).',
  more: 'Gama durowa składa się z całych tonów i półtonów w kolejności 2-2-1-2-2-2-1 (w półtonach). Sekunda wielka to interwał o wielkości całego tonu.',
  example: 'C → D to cały ton (po drodze jest C♯).', piano: 'C4 D4', play: 'both',
  usage: 'W budowie gam i w płynnym ruchu melodii.', related: ['polton', 'gama', 'skala-calotonowa'], lessons: [1, 3] });
T('oktawa', { pl: 'Oktawa', en: 'Octave', abbr: ['8'], cat: 'podstawy', match: ['oktawa'],
  simple: 'Oktawa to odległość między dwoma dźwiękami o tej samej nazwie, np. C4 i C5. Brzmią jak „ten sam dźwięk wyżej”.',
  more: 'Oktawa ma 12 półtonów. Słowo pochodzi od łacińskiego „ósmy”: licząc nazwy gamy C D E F G A B C, drugie C jest ósme. Oktawą nazywa się też cały zakres 12 klawiszy, np. „oktawa razkreślna”.',
  example: 'C4 → C5.', piano: 'C4 C5', play: 'both',
  usage: 'Przy przenoszeniu melodii i akordów wyżej lub niżej, przy dublowaniu basu.', related: ['interwal', 'polton', 'nuta'], lessons: [0] });
T('interwal', { pl: 'Interwał', en: 'Interval', cat: 'podstawy', match: ['interwał'],
  simple: 'Interwał to odległość między dwoma dźwiękami. Mierzymy ją liczbą półtonów i nazywamy, np. tercja, kwinta.',
  more: 'Nazwa interwału bierze się z liczby nazw nut, licząc obie skrajne (C–E: C, D, E = tercja), a rodzaj (mała, wielka, czysta) – z liczby półtonów (C–E: 4 półtony = tercja wielka). Interwał zagrany razem brzmi jak współbrzmienie, zagrany po kolei – jak krok melodii.',
  example: 'C–E to tercja wielka (4 półtony). C–G to kwinta czysta (7 półtonów).', piano: 'C4 E4', play: 'both',
  usage: 'Z interwałów buduje się akordy i rozpoznaje melodie ze słuchu.', related: ['polton', 'tercja-wielka', 'kwinta-czysta', 'oktawa'], lessons: [1, 2] });
T('krzyzyk', { pl: 'Krzyżyk', en: 'Sharp', abbr: ['♯', '#'], cat: 'podstawy', match: ['krzyżyk'], alias: ['♯'],
  simple: 'Krzyżyk ♯ podwyższa nutę o półton. C♯ to klawisz tuż na prawo od C.',
  more: 'Krzyżyk może dotyczyć też białego klawisza: E♯ brzmi jak F, a B♯ jak C. W tonacjach „krzyżykowych” (G, D, A, E, B) czarne klawisze zapisuje się zwykle z krzyżykami.',
  example: 'F → F♯.', piano: 'F4 F♯4', play: 'seq',
  usage: 'W nazwach klawiszy i akordów, np. F♯m7, A7 (C♯ to jego tercja).', related: ['bemol', 'kasownik', 'enharmonia'] });
T('bemol', { pl: 'Bemol', en: 'Flat', abbr: ['♭', 'b'], cat: 'podstawy', match: ['bemol'], alias: ['♭'],
  simple: 'Bemol ♭ obniża nutę o półton. B♭ to klawisz tuż na lewo od B.',
  more: 'W jazzie bemole spotkasz bardzo często: tonacje F, B♭, E♭, A♭ i D♭ są wygodne dla instrumentów dętych. W symbolach akordów ♭ oznacza też obniżony składnik, np. ♭9 albo ♭5.',
  example: 'B → B♭.', piano: 'B4 B♭4', play: 'seq',
  usage: 'W nazwach klawiszy (E♭, B♭) i alteracjach (7♭9, m7♭5).', related: ['krzyzyk', 'kasownik', 'enharmonia', 'alteracje'] });
T('kasownik', { pl: 'Kasownik', en: 'Natural', abbr: ['♮'], cat: 'podstawy', match: ['kasownik'], alias: ['♮'],
  simple: 'Kasownik ♮ odwołuje krzyżyk lub bemol – nuta wraca na biały klawisz.',
  more: 'W zapisie nutowym kasownik pojawia się, gdy w tonacji obowiązuje znak, a w danym miejscu ma zabrzmieć nuta bez niego, np. B♮ w tonacji F-dur.',
  example: 'B♭ → B♮ (czyli zwykłe B).', piano: 'B♭4 B4', play: 'seq',
  usage: 'Głównie w zapisie nutowym; w symbolach akordów rzadko.', related: ['krzyzyk', 'bemol'] });
T('enharmonia', { pl: 'Enharmonia', en: 'Enharmonic equivalence', cat: 'podstawy', match: ['enharmonia', 'enharmoniczny'],
  simple: 'Enharmonia to sytuacja, w której jeden klawisz ma dwie nazwy, np. C♯ i D♭.',
  more: 'Nazwę wybiera się według tonacji i budowy akordu. W A7 tercją jest C♯ (A–B–C, trzecia litera), a nie D♭. W Cdim7 czwarty dźwięk to teoretycznie B𝄫 (podwójny bemol), choć na klawiaturze to klawisz A.',
  example: 'F♯ = G♭, B𝄫 = A.', piano: 'F♯4', play: 'seq',
  usage: 'Przy zapisie akordów zmniejszonych, substytutów trytonowych i w tonacjach z wieloma znakami.', related: ['krzyzyk', 'bemol', 'akord-zmniejszony-septymowy'], lessons: [40] });
T('tonacja', { pl: 'Tonacja', en: 'Key', cat: 'podstawy', match: ['tonacja'],
  simple: 'Tonacja mówi, który dźwięk jest „domem” utworu i z jakich dźwięków najczęściej korzysta. „Tonacja C-dur” to dom na C i gama C-dur.',
  more: 'Tonacja to układ odniesienia, a gama to zestaw jej dźwięków ułożony po kolei. W jednym utworze tonacja może się zmieniać (modulacja). Transpozycja to przeniesienie utworu do innej tonacji – ruchy ręki pozostają te same, zmieniają się klawisze.',
  example: 'W tonacji F-dur domem jest F, a akord C7 prowadzi do F.', piano: 'F3 A3 C4', play: 'chord',
  usage: 'Na początku każdej lekcji wybierasz tonację; ćwiczenie „Inna tonacja” sprawdza transpozycję.', related: ['gama', 'tonika', 'modulacja', 'skala'] });
T('gama', { pl: 'Gama', en: 'Scale (diatonic scale of a key)', cat: 'podstawy', match: ['gama'],
  simple: 'Gama to dźwięki tonacji zagrane po kolei od prymy do oktawy. Gama C-dur to C D E F G A B C.',
  more: 'Gama durowa ma kroki 2-2-1-2-2-2-1 półtonów. Słowa „gama” używa się zwykle dla gam durowych i molowych, a „skala” – szerzej, także dla pentatoniki, skal modalnych czy bluesowej.',
  example: 'G-dur: G A B C D E F♯ G.', piano: 'C4 D4 E4 F4 G4 A4 B4 C5', play: 'seq',
  usage: 'Numery dźwięków gamy (stopnie) opisują akordy, np. ii–V–I.', related: ['skala', 'stopien', 'tonacja', 'skala-durowa'], lessons: [3] });
T('skala', { pl: 'Skala', en: 'Scale', cat: 'podstawy', match: ['skala'],
  simple: 'Skala to zestaw dźwięków, z których budujesz melodię albo improwizację, ułożony od najniższego do najwyższego.',
  more: 'Skala nie mówi, gdzie jest „dom” – to robi tonacja. Ta sama skala może służyć w różnych miejscach: skala dorycka D pasuje do Dm7, a skala alterowana G – do napiętego G7.',
  example: 'Pentatonika C: C D E G A.', piano: 'C4 D4 E4 G4 A4', play: 'seq',
  usage: 'W improwizacji i przy dobieraniu dźwięków do akordu.', related: ['gama', 'tonacja', 'pentatonika', 'skale-modalne'] });
T('chromatyka', { pl: 'Chromatyka', en: 'Chromaticism', cat: 'podstawy', match: ['chromatyka', 'chromatycznie', 'chromatyczny'],
  simple: 'Chromatyka to ruch po półtonach, czyli po kolejnych klawiszach białych i czarnych, także tych spoza tonacji.',
  more: 'W jazzie chromatyka ozdabia melodię: dźwięk spoza akordu na chwilę tworzy napięcie, które od razu rozwiązuje się na dźwięk akordu. Basiści używają chromatycznego dojścia do prymy następnego akordu.',
  example: 'E♭ → E nad akordem C: krótki zgrzyt i rozwiązanie.', piano: 'D♯4 E4', play: 'seq',
  usage: 'W podejściach, okrążeniach i liniach bebopowych.', related: ['podejscie-chromatyczne', 'diatonika', 'polton', 'okrazenie'], lessons: [23, 36] });
T('diatonika', { pl: 'Diatonika', en: 'Diatonic', cat: 'podstawy', match: ['diatonika', 'diatonicznie', 'diatoniczny'],
  simple: 'Diatoniczne są dźwięki należące do gamy tonacji. W C-dur to same białe klawisze.',
  more: 'Akordy diatoniczne buduje się wyłącznie z dźwięków gamy: w C-dur są to Cmaj7, Dm7, Em7, Fmaj7, G7, Am7 i Bm7♭5. Wszystko spoza gamy to chromatyka.',
  example: 'Dm7 i G7 są diatoniczne w C-dur; D♭7 już nie.', piano: 'D4 F4 A4 C5', play: 'chord',
  usage: 'Przy opisie progresji i dobieraniu dźwięków do melodii.', related: ['chromatyka', 'gama', 'stopien'] });
T('stopien', { pl: 'Stopień gamy', en: 'Scale degree', abbr: ['I–VII'], cat: 'podstawy', match: ['stopień', 'stopnie', 'stopnie gamy'],
  simple: 'Stopień to numer dźwięku w gamie. W C-dur: C = 1, D = 2, E = 3 i tak dalej.',
  more: 'Akordy budowane na stopniach zapisuje się cyframi rzymskimi: duże dla durowych (I, IV, V), małe dla molowych (ii, iii, vi). Dzięki temu „ii–V–I” znaczy to samo w każdej tonacji.',
  example: 'W F-dur V stopień to C, więc akord V7 to C7.', piano: 'C4 D4 E4 F4 G4', play: 'seq',
  usage: 'W nazwach progresji (ii–V–I, I–VI–ii–V) i funkcji akordów.', related: ['gama', 'funkcja', 'ii-v-i'], lessons: [3, 7, 11] });
T('pryma', { pl: 'Pryma', en: 'Root / unison', abbr: ['1', 'R'], cat: 'interwaly', match: ['pryma', 'pryma akordu'], alias: ['root'],
  simple: 'Pryma to podstawowy dźwięk akordu – ten, od którego akord bierze nazwę. W Cmaj7 pryma to C.',
  more: 'Słowo ma dwa znaczenia: (1) pryma akordu, czyli jego podstawa; (2) interwał „pryma czysta”, czyli dwa razy ten sam dźwięk (0 półtonów). Pryma akordu nie musi leżeć na dole: w Cmaj7/E najniższy jest dźwięk E, ale prymą nadal jest C.',
  example: 'Dm7: pryma D. G7: pryma G.', piano: 'C3 C4 E4 G4 B4', play: 'chord',
  usage: 'W każdym akordzie; w układach rootless prymę pomija się, bo gra ją basista.', related: ['bas', 'przewrot', 'rootless'], lessons: [4, 8] });
T('bas', { pl: 'Bas (najniższy dźwięk)', en: 'Bass note', cat: 'voicingi', match: ['bas', 'basie', 'dźwięk w basie', 'nuta w basie'],
  simple: 'Bas to najniższy grany dźwięk. Często jest prymą akordu, ale nie zawsze.',
  more: 'Gdy w basie leży inny składnik niż pryma, akord jest w przewrocie i zapisuje się go z ukośnikiem, np. Cmaj7/E. W zespole bas gra basista, dlatego pianista często pomija prymę (rootless).',
  example: 'C E G B → bas C. E G B C → bas E (Cmaj7/E).', piano: 'E3 G3 B3 C4', play: 'chord',
  usage: 'W przewrotach, slash chords i lekcjach lewej ręki.', related: ['pryma', 'przewrot', 'slash-chord', 'walking-bass'], lessons: [5, 14] });

// ───────────────────────── INTERWAŁY ─────────────────────────
const IV = (id, pl, en, ab, semis, cat, simple, more, lessons = [], extra = {}) =>
  T(id, { pl, en, abbr: ab, cat: 'interwaly', match: [pl.toLowerCase()], simple, more, piano: `C4 ${['C4','C♯4','D4','E♭4','E4','F4','F♯4','G4','A♭4','A4','B♭4','B4','C5','D♭5','D5','E♭5','E5','F5','F♯5','G5','A♭5','A5'][semis]}`, play: 'both', related: ['interwal', 'polton'], lessons, ...extra });
IV('sekunda-mala', 'Sekunda mała', 'Minor second', ['m2', '♭2'], 1, '', 'Sekunda mała to odległość jednego półtonu, np. C–D♭. Brzmi ostro i ciasno.',
  'Ma tyle samo półtonów co półton – to ten sam krok, nazwany jako interwał między dwiema różnymi literami (C–D♭). Zagrana razem jest dysonansem, w melodii daje wyrazisty krok prowadzący.', [1], { example: 'E–F, B–C.', usage: 'W podejściach chromatycznych i jako ♭9 nad dominantą.', related: ['polton', 'sekunda-wielka', 'nona'] });
IV('sekunda-wielka', 'Sekunda wielka', 'Major second', ['M2', '2'], 2, '', 'Sekunda wielka to dwa półtony, np. C–D. To zwykły krok w gamie.',
  'Ma wielkość całego tonu. Przeniesiona o oktawę wyżej staje się noną (9). W akordzie sus2 zastępuje tercję.', [1], { example: 'C–D, F–G.', usage: 'W melodiach krokowych, akordach sus2 i add9.', related: ['caly-ton', 'sekunda-mala', 'nona', 'sus'] });
IV('tercja-mala', 'Tercja mała', 'Minor third', ['m3', '♭3'], 3, '', 'Tercja mała to trzy półtony, np. C–E♭. Nadaje akordowi molowy, ciemniejszy charakter.',
  'Liczymy trzy nazwy (C, D, E), więc to tercja; ma 3 półtony, więc małą. Akord z tercją małą nad prymą to akord molowy. W skali bluesowej ♭3 gra się też nad akordem durowym jako „blue note”.', [2, 4], { example: 'A–C, D–F.', usage: 'W akordach molowych (Dm7) i skalach molowych.', related: ['tercja-wielka', 'akord-molowy', 'blue-note'] });
IV('tercja-wielka', 'Tercja wielka', 'Major third', ['M3', '3'], 4, '', 'Tercja wielka to cztery półtony, np. C–E. Nadaje akordowi durowy, jaśniejszy charakter.',
  'To ten sam rodzaj interwału co tercja mała (trzy nazwy nut), ale o półton większy. Tercja decyduje o tym, czy akord jest durowy, czy molowy – dlatego jest jednym z dwóch najważniejszych dźwięków w voicingach jazzowych.', [2, 4], { example: 'C–E, G–B, F–A.', usage: 'W akordach durowych i dominantowych (C, Cmaj7, C7).', related: ['tercja-mala', 'akord-durowy', 'guide-tones'] });
IV('kwarta-czysta', 'Kwarta czysta', 'Perfect fourth', ['P4', '4'], 5, '', 'Kwarta czysta to pięć półtonów, np. C–F.',
  'Kwarty są otwarte i neutralne. Ułożone jedna na drugiej tworzą układy kwartowe (modal jazz). W akordzie sus4 kwarta zastępuje tercję. Przeniesiona o oktawę to undecyma (11).', [47], { example: 'C–F, G–C.', usage: 'W akordach sus4, układach kwartowych i ruchu basu V → I.', related: ['kwinta-czysta', 'uklad-kwartowy', 'sus', 'undecyma'] });
IV('tryton', 'Tryton', 'Tritone', ['TT', '♯4', '♭5'], 6, '', 'Tryton to sześć półtonów, np. C–F♯ – dokładnie połowa oktawy. Brzmi niestabilnie i chce się rozwiązać.',
  'Nazwa oznacza „trzy całe tony”. W akordzie G7 tryton tworzą tercja B i septyma F – to one dają dominancie napięcie. Ten sam tryton (B/C♭ i F) jest w D♭7, stąd substytut trytonowy.', [40], { example: 'B–F w G7, C–F♯.', usage: 'W akordach dominantowych, zmniejszonych i w substytucie trytonowym.', related: ['substytut-trytonowy', 'akord-dominantowy', 'napiecie'] , piano: 'B3 F4' });
IV('kwinta-czysta', 'Kwinta czysta', 'Perfect fifth', ['P5', '5'], 7, '', 'Kwinta czysta to siedem półtonów, np. C–G. Brzmi pełno i stabilnie.',
  'Kwinta jest piątym dźwiękiem gamy i trzecim składnikiem trójdźwięku. W jazzie często się ją pomija w akordach czterodźwiękowych, bo nie zmienia ich charakteru – w przeciwieństwie do tercji i septymy.', [4], { example: 'C–G, D–A.', usage: 'W trójdźwiękach, linii basu, power chordach; obniżona (♭5) w ø7.', related: ['kwarta-czysta', 'trojdzwiek', 'akord-polzmniejszony'] });
IV('seksta-mala', 'Seksta mała', 'Minor sixth', ['m6', '♭6'], 8, '', 'Seksta mała to osiem półtonów, np. C–A♭.',
  'W akordach jazzowych odpowiada jej ♭13 (seksta mała oktawę wyżej) albo podwyższona kwinta ♯5 – ten sam klawisz, inna rola. W kadencji backdoor dźwięk ♭6 schodzi na 5.', [43], { example: 'C–A♭, E–C.', usage: 'W akordach z ♭13, w molu harmonicznym, w backdoorze.', related: ['seksta-wielka', 'tercdecyma', 'alteracje'] });
IV('seksta-wielka', 'Seksta wielka', 'Major sixth', ['M6', '6'], 9, '', 'Seksta wielka to dziewięć półtonów, np. C–A.',
  'Dodana do trójdźwięku tworzy akord 6 (C6 = C E G A). Oktawę wyżej nazywa się tercdecymą (13). W skali doryckiej to właśnie seksta wielka rozjaśnia brzmienie molowe.', [39], { example: 'C–A, F–D.', usage: 'W akordach 6, 6/9, 13 i w skali doryckiej.', related: ['seksta-mala', 'akord-6', 'tercdecyma', 'skala-dorycka'] });
IV('septyma-mala', 'Septyma mała', 'Minor seventh', ['m7', '♭7'], 10, '', 'Septyma mała to dziesięć półtonów, np. C–B♭. To dźwięk o cały ton poniżej oktawy.',
  'Licząc nazwy od C (C, D, E, F, G, A, B) dochodzimy do siódmej – stąd „septyma”. Dziesięć półtonów to wersja mała. Septyma mała występuje w akordach C7, Cm7 i Cm7♭5. Nie myl interwału septymy z całym akordem septymowym.', [8, 9], { example: 'C–B♭, G–F, D–C.', usage: 'W akordach dominantowych (G7), molowych (Dm7) i półzmniejszonych.', related: ['septyma-wielka', 'akord-dominantowy', 'akord-m7', 'oktawa'] });
IV('septyma-wielka', 'Septyma wielka', 'Major seventh', ['M7', 'maj7'], 11, '', 'Septyma wielka to jedenaście półtonów, np. C–B. Najprościej: to dźwięk jeden półton poniżej oktawy liczonej od dźwięku początkowego.',
  'Licząc nazwy od C (C, D, E, F, G, A, B) dochodzimy do siódmej – stąd „septyma”. Jedenaście półtonów to wersja wielka; o półton mniejsza (dziesięć) jest septyma mała. Zagrana razem z prymą brzmi jasno, ale ostro – w pełnym akordzie Cmaj7 łagodnieje.', [8, 16], { example: 'C → B, F → E, G → F♯.', usage: 'W akordzie Cmaj7 (C, E, G, B) i w mMaj7.', related: ['interwal', 'septyma-mala', 'oktawa', 'akord-maj7'] });
IV('nona', 'Nona', 'Ninth', ['9', '♭9', '♯9'], 14, '', 'Nona to sekunda przeniesiona o oktawę wyżej, np. C–D (wyższe D). W akordach oznacza się ją cyfrą 9.',
  'Nona wielka ma 14 półtonów (9), mała 13 (♭9), podwyższona 15 (♯9). Nona to najczęstsze „rozszerzenie” akordu w jazzie: Cmaj9, Dm9, G9. ♭9 i ♯9 to alteracje używane nad dominantą.', [28, 33], { example: 'C–D (oktawę wyżej) w Cmaj9.', usage: 'W akordach 9, maj9, m9, 7♭9, 7♯9.', related: ['rozszerzenia', 'sekunda-wielka', 'alteracje', 'akord-9'] });
IV('undecyma', 'Undecyma', 'Eleventh', ['11', '♯11'], 17, '', 'Undecyma to kwarta przeniesiona o oktawę wyżej, np. C–F (wyższe F). W akordach to cyfra 11.',
  'Czysta undecyma (17 półtonów) dobrze brzmi nad akordami molowymi (m11). Nad durowymi zderza się z tercją, dlatego tam stosuje się podwyższoną ♯11 (18 półtonów) – kolor lidyjski.', [47], { example: 'C–F (oktawę wyżej) w Cm11.', usage: 'W akordach m11, 7♯11, maj7♯11 i układach kwartowych.', related: ['rozszerzenia', 'kwarta-czysta', 'akord-9'] });
IV('tercdecyma', 'Tercdecyma', 'Thirteenth', ['13', '♭13'], 21, '', 'Tercdecyma to seksta przeniesiona o oktawę wyżej, np. C–A (wyższe A). W akordach to cyfra 13.',
  'Wielka (21 półtonów) daje akord 13 – pełne, „bigbandowe” brzmienie dominanty. Mała ♭13 (20 półtonów) to ciemniejsza alteracja, typowa w molu. W układach rootless G13 tercdecymą jest E.', [29, 30], { example: 'G–E w G13.', usage: 'W akordach 13, 7♭13, alterowanych dominantach.', related: ['rozszerzenia', 'seksta-wielka', 'akord-9'] });

// ───────────────────────── AKORDY ─────────────────────────
T('akord', { pl: 'Akord', en: 'Chord', cat: 'akordy', match: ['akord'],
  simple: 'Akord to kilka dźwięków zagranych razem, które tworzą jedno brzmienie. Najprostszy ma trzy dźwięki.',
  more: 'Nazwa akordu składa się z prymy i rodzaju, np. Cmaj7 = pryma C, rodzaj „maj7”. Akord to zestaw dźwięków; to, jak je rozłożysz na klawiaturze (wysokości, kolejność, zdwojenia), to voicing.',
  example: 'C E G = akord C-dur.', piano: 'C4 E4 G4', play: 'both',
  usage: 'W każdej lekcji – akompaniament, harmonia, rozpoznawanie.', related: ['trojdzwiek', 'czterodzwiek', 'voicing', 'pryma'], lessons: [4] });
T('trojdzwiek', { pl: 'Trójdźwięk', en: 'Triad', cat: 'akordy', match: ['trójdźwięk'],
  simple: 'Trójdźwięk to akord z trzech różnych dźwięków ułożonych co tercję: pryma, tercja i kwinta.',
  more: 'Są cztery rodzaje: durowy (C E G), molowy (C E♭ G), zmniejszony (C E♭ G♭) i zwiększony (C E G♯). Każdy czterodźwięk zawiera trójdźwięk plus septymę albo sekstę.',
  example: 'C-dur: C E G. a-moll: A C E.', piano: 'C4 E4 G4', play: 'both',
  usage: 'W piosenkach, w lekcjach modułu 2 i jako „górna struktura” w upper structures.', related: ['akord', 'czterodzwiek', 'akord-durowy', 'akord-molowy'], lessons: [4, 5, 6] });
T('czterodzwiek', { pl: 'Czterodźwięk', en: 'Seventh chord, four-note chord', cat: 'akordy', match: ['czterodźwięk'],
  simple: 'Czterodźwięk to akord z czterech różnych dźwięków – zwykle trójdźwięk z dodaną septymą.',
  more: 'W jazzie czterodźwięki to podstawa: maj7, 7, m7, m7♭5 (ø7) i dim7 (°7). Każdy ma swoją rolę w harmonii.',
  example: 'Cmaj7: C E G B.', piano: 'C4 E4 G4 B4', play: 'both',
  usage: 'Od modułu 3 we wszystkich lekcjach.', related: ['akord-septymowy', 'trojdzwiek', 'akord-maj7', 'akord-dominantowy'], lessons: [8, 16] });
T('akord-durowy', { pl: 'Akord durowy', en: 'Major chord', abbr: ['C', 'maj'], cat: 'akordy', match: ['akord durowy', 'dur', 'durowy', 'trójdźwięk durowy'],
  simple: 'Akord durowy to pryma, tercja wielka i kwinta, np. C E G. Brzmi jasno i stabilnie.',
  more: 'Symbol to sama litera: „C” oznacza C-dur. Słowo „dur” odnosi się do tercji wielkiej nad prymą. Na tym trójdźwięku buduje się maj7, 6, 7 (dominantę) i add9.',
  example: 'C, F, G – trzy akordy durowe tonacji C.', piano: 'C4 E4 G4', compare: 'C4 E♭4 G4', play: 'both',
  usage: 'Na I, IV i V stopniu gamy durowej.', related: ['akord-molowy', 'tercja-wielka', 'trojdzwiek'], lessons: [4] });
T('akord-molowy', { pl: 'Akord molowy', en: 'Minor chord', abbr: ['m', 'min', '–'], cat: 'akordy', match: ['akord molowy', 'moll', 'molowy', 'trójdźwięk molowy'],
  simple: 'Akord molowy to pryma, tercja mała i kwinta, np. C E♭ G. Brzmi ciemniej niż durowy.',
  more: 'Od durowego różni się tylko jedną nutą: tercja jest o półton niżej. Symbol to małe „m”: Cm, Dm7. W polskich podręcznikach tonacje molowe pisze się małą literą (c-moll).',
  example: 'Dm, Am, Em – akordy molowe tonacji C.', piano: 'C4 E♭4 G4', compare: 'C4 E4 G4', play: 'both',
  usage: 'Na ii, iii i vi stopniu, w tonacjach molowych.', related: ['akord-durowy', 'tercja-mala', 'akord-m7'], lessons: [4] });
T('akord-zwiekszony', { pl: 'Akord zwiększony', en: 'Augmented chord', abbr: ['aug', '+', '♯5'], cat: 'akordy', match: ['akord zwiększony', 'zwiększony'], alias: ['aug'],
  simple: 'Akord zwiększony to dwie tercje wielkie jedna na drugiej, np. C E G♯. Brzmi niepewnie, „w zawieszeniu”.',
  more: 'Kwinta jest podwyższona o półton. Akord jest symetryczny: C+, E+ i G♯+ to te same trzy klawisze. Z septymą małą tworzy 7♯5 – kolorową dominantę.',
  example: 'C+ = C E G♯.', piano: 'C4 E4 G♯4', play: 'both',
  usage: 'Jako przejście między akordami i alterowana dominanta.', related: ['akord-durowy', 'alteracje', 'akord-zmniejszony'] });
T('akord-zmniejszony', { pl: 'Akord zmniejszony', en: 'Diminished triad', abbr: ['dim', '°'], cat: 'akordy', match: ['akord zmniejszony', 'trójdźwięk zmniejszony'], alias: ['dim'],
  simple: 'Akord zmniejszony to dwie tercje małe jedna na drugiej, np. C E♭ G♭. Jest pełen napięcia i niestabilnie.',
  more: 'Uwaga na nazwy: trójdźwięk zmniejszony (Cdim) ma trzy dźwięki. Z dodaną septymą małą to akord półzmniejszony (Cm7♭5, Cø7), a z septymą zmniejszoną – zmniejszony septymowy (Cdim7, C°7).',
  example: 'Bdim = B D F.', piano: 'C4 E♭4 G♭4', play: 'both',
  usage: 'Na VII stopniu gamy durowej, jako część ø7 i °7.', related: ['akord-polzmniejszony', 'akord-zmniejszony-septymowy', 'tercja-mala'], lessons: [10] });
T('akord-polzmniejszony', { pl: 'Akord półzmniejszony', en: 'Half-diminished chord', abbr: ['m7♭5', 'ø7', 'ø'], cat: 'akordy', match: ['akord półzmniejszony', 'półzmniejszony'], alias: ['m7♭5', 'ø7', 'm7b5'],
  simple: 'Akord półzmniejszony to trójdźwięk zmniejszony z septymą małą, np. C E♭ G♭ B♭. Symbol: Cm7♭5 albo Cø7.',
  more: 'Najłatwiej zbudować go z Cm7, obniżając kwintę o półton. „Pół” – bo septyma jest mała, a nie zmniejszona jak w °7. W tonacji molowej to akord ii, rozpoczynający kadencję iiø–V–i.',
  example: 'Dø7 = D F A♭ C w kadencji Dø7 – G7 – Cm.', piano: 'C4 E♭4 G♭4 B♭4', compare: 'C4 E♭4 G4 B♭4', play: 'both',
  usage: 'Na ii stopniu w molu, na VII w durze.', related: ['akord-zmniejszony', 'akord-zmniejszony-septymowy', 'ii-v-i-moll', 'akord-m7'], lessons: [10, 19, 32] });
T('akord-zmniejszony-septymowy', { pl: 'Akord zmniejszony septymowy', en: 'Diminished seventh chord', abbr: ['dim7', '°7'], cat: 'akordy', match: ['akord zmniejszony septymowy', 'zmniejszony septymowy', 'pełny zmniejszony'], alias: ['dim7', '°7'],
  simple: 'Akord zmniejszony septymowy to trzy tercje małe jedna na drugiej, np. C E♭ G♭ B𝄫 (na klawiaturze A). Symbol: Cdim7 albo C°7.',
  more: 'Czwarty dźwięk to teoretycznie B𝄫 (septyma zmniejszona, 9 półtonów), na klawiaturze klawisz A. Akord jest symetryczny – co trzy półtony powtarza się ten sam układ, więc C°7, E♭°7, G♭°7 i A°7 mają te same klawisze.',
  example: 'C♯°7 łączy C6 i Dm7.', piano: 'C4 E♭4 G♭4 B𝄫4', compare: 'C4 E♭4 G♭4 B♭4', play: 'both',
  usage: 'Jako akord przejściowy i dominanta bez prymy (7♭9).', related: ['akord-zmniejszony', 'akord-polzmniejszony', 'enharmonia', 'skala-zmniejszona'], lessons: [10, 42] });
T('akord-septymowy', { pl: 'Akord septymowy', en: 'Seventh chord', abbr: ['7'], cat: 'akordy', match: ['akord septymowy', 'akordy septymowe'],
  simple: 'Akord septymowy to każdy czterodźwięk z septymą: trójdźwięk plus dźwięk siódmy od prymy.',
  more: 'Nie myl dwóch rzeczy: „septyma” to interwał (odległość), a „akord septymowy” to cały akord, który ją zawiera. Rodzajów jest kilka – maj7, 7, m7, m7♭5, dim7, mMaj7 – zależnie od tercji, kwinty i wielkości septymy.',
  example: 'Cmaj7, C7, Cm7 – trzy różne akordy septymowe od C.', piano: 'C4 E4 G4 B♭4', play: 'both',
  usage: 'W całym jazzie – to podstawowa jednostka harmonii.', related: ['czterodzwiek', 'septyma-wielka', 'septyma-mala', 'akord-dominantowy'], lessons: [8] });
T('akord-dominantowy', { pl: 'Akord dominantowy septymowy', en: 'Dominant seventh chord', abbr: ['7', 'dom7'], cat: 'akordy', match: ['akord dominantowy', 'dominanta septymowa', 'akord dominantowy septymowy'], alias: ['dom7'],
  simple: 'Akord dominantowy septymowy to trójdźwięk durowy z septymą małą, np. C7 = C E G B♭. Jest pełen napięcia i chce iść dalej.',
  more: 'Sama cyfra 7 przy literze oznacza właśnie ten akord (C7). Napięcie bierze się z trytonu między tercją (E) a septymą (B♭). Najczęściej rozwiązuje się kwartę wyżej: C7 → F. W bluesie akordy 7 są stabilne i grają rolę „domu”.',
  example: 'G7 = G B D F, prowadzi do C.', piano: 'C4 E4 G4 B♭4', compare: 'C4 E4 G4 B4', play: 'both',
  usage: 'Na V stopniu, w bluesie, w łańcuchach dominant.', related: ['dominanta', 'akord-maj7', 'tryton', 'septyma-mala'], lessons: [8, 18, 26] });
T('akord-maj7', { pl: 'Akord durowy z septymą wielką', en: 'Major seventh chord', abbr: ['maj7', 'Δ7', 'M7'], cat: 'akordy', match: ['akord durowy z septymą wielką'], alias: ['maj7', 'Δ7'],
  simple: 'Akord durowy z septymą wielką to trójdźwięk durowy z dodaną septymą wielką, np. Cmaj7 = C E G B. Brzmi spokojnie i miękko.',
  more: 'Od C7 różni się tylko jednym dźwiękiem: septyma jest o półton wyżej (B zamiast B♭). Dlatego Cmaj7 nie ma napięcia dominanty – jest „domem”, akordem I w tonacji durowej. Symbol Δ (trójkąt) znaczy to samo co maj7.',
  example: 'Cmaj7 kończy kadencję Dm7 – G7 – Cmaj7.', piano: 'C4 E4 G4 B4', compare: 'C4 E4 G4 B♭4', play: 'both',
  usage: 'Na I i IV stopniu gamy durowej, w balladach i bossa novie.', related: ['akord-dominantowy', 'septyma-wielka', 'tonika', 'akord-mmaj7'], lessons: [8, 16] });
T('akord-m7', { pl: 'Akord molowy z septymą małą', en: 'Minor seventh chord', abbr: ['m7', 'min7', '–7'], cat: 'akordy', match: ['akord molowy z septymą małą', 'moll septymowy'], alias: ['m7', 'min7'],
  simple: 'Akord molowy z septymą małą to trójdźwięk molowy z septymą małą, np. Dm7 = D F A C. Brzmi miękko i lekko melancholijnie.',
  more: 'Od akordu dominantowego D7 (D F♯ A C) różni się tylko tercją. W tonacji durowej występuje na ii, iii i vi stopniu; najsłynniejsza rola to ii w kadencji ii–V–I.',
  example: 'Dm7 – G7 – Cmaj7.', piano: 'D4 F4 A4 C5', compare: 'D4 F♯4 A4 C5', play: 'both',
  usage: 'Jako ii w ii–V–I, w vampach modalnych i groove’ach.', related: ['akord-molowy', 'ii-v-i', 'akord-polzmniejszony', 'skala-dorycka'], lessons: [9, 17] });
T('akord-mmaj7', { pl: 'Akord molowy z septymą wielką', en: 'Minor-major seventh chord', abbr: ['mMaj7', 'm(maj7)', '–Δ7'], cat: 'akordy', match: ['akord molowy z septymą wielką'], alias: ['mMaj7'],
  simple: 'Akord molowy z septymą wielką to trójdźwięk molowy z septymą wielką, np. C E♭ G B. Brzmi tajemniczo, „filmowo”.',
  more: 'Powstaje z gamy molowej melodycznej i harmonicznej. Często pojawia się jako ruch w linii melodycznej: Cm → CmMaj7 → Cm7 → Cm6.',
  example: 'CmMaj7 = C E♭ G B.', piano: 'C4 E♭4 G4 B4', play: 'both',
  usage: 'Jako tonika w molu (z moll melodyczną), w muzyce filmowej.', related: ['akord-m7', 'skala-molowa-melodyczna', 'akord-maj7'], lessons: [35] });
T('akord-6', { pl: 'Akordy 6 i 6/9', en: 'Sixth and six-nine chords', abbr: ['6', 'm6', '6/9'], cat: 'akordy', match: ['akord 6/9', 'akord z sekstą'], alias: ['6/9', 'm6'],
  simple: 'Akord 6 to trójdźwięk z dodaną sekstą wielką, np. C6 = C E G A. Akord 6/9 ma jeszcze nonę: C E A D (kwintę często się pomija).',
  more: 'C6 zawiera te same dźwięki co Am7 – różni je tylko to, który dźwięk jest w basie (C6 = Am7/C). Cm6 (C E♭ G A) to częsta tonika w molu. 6/9 to elegancki akord kończący, bez ostrości septymy wielkiej.',
  example: 'C6/9 na końcu standardu.', piano: 'C3 E4 A4 D5', play: 'both',
  usage: 'Jako tonika (zamiast maj7), w swingu i bossa novie.', related: ['seksta-wielka', 'nona', 'akord-maj7'], lessons: [31, 33, 42] });
T('sus', { pl: 'Akordy sus2 i sus4', en: 'Suspended chords', abbr: ['sus2', 'sus4', 'sus', '9sus4'], cat: 'akordy', match: ['zawieszenie', 'akord zawieszony'], alias: ['sus2', 'sus4', 'sus', '9sus4', '7sus4'],
  simple: 'W akordzie sus tercję zastępuje sekunda (sus2) albo kwarta (sus4), np. Csus4 = C F G. Brak tercji sprawia, że akord „wisi” – nie jest ani durowy, ani molowy.',
  more: 'Sus to skrót od „suspended” (zawieszony). Klasycznie kwarta rozwiązuje się na tercję (Csus4 → C). W jazzie G9sus4 (G C F A) bywa samodzielnym kolorem, typowym dla modal jazzu i neo-soulu.',
  example: 'G9sus4 → G9 → C6/9.', piano: 'C4 F4 G4', compare: 'C4 E4 G4', play: 'both',
  usage: 'W lekcji „Zawieszenie dominanty”, w modal jazzie.', related: ['kwarta-czysta', 'sekunda-wielka', 'rozwiazanie'], lessons: [31] });
T('add9', { pl: 'Akordy add9', en: 'Add nine chords', abbr: ['add9', 'add2'], cat: 'akordy', match: ['dodana nona'], alias: ['add9'],
  simple: 'Akord add9 to trójdźwięk z dodaną noną, bez septymy, np. Cadd9 = C E G D.',
  more: 'Różni się od C9 tym, że nie ma septymy – brzmi lżej, popowo. Jeśli nona leży tuż obok tercji (C D E G), mówi się czasem add2.',
  example: 'Cadd9 = C E G D.', piano: 'C4 E4 G4 D5', play: 'both',
  usage: 'W popie, akompaniamencie ballad.', related: ['nona', 'akord-9', 'akord-durowy'] });
T('akord-9', { pl: 'Akordy 9, 11 i 13', en: 'Extended chords (9th, 11th, 13th)', abbr: ['9', '11', '13', 'maj9', 'm9', 'm11'], cat: 'akordy', match: ['akord 9', 'akord 13'], alias: ['maj9', 'm9', 'm11', 'maj13', 'm13'],
  simple: 'Akordy 9, 11 i 13 to czterodźwięki z dodanymi dalszymi dźwiękami: noną, undecymą lub tercdecymą. Brzmią bogato, „jazzowo”.',
  more: 'Cyfra mówi o najwyższym dodanym składniku, a rodzaj zależy od czterodźwięku pod spodem: Cmaj9 (na maj7), Dm9 (na m7), G13 (na 7). W praktyce pomija się dźwięki zbędne, np. kwintę, a czasem prymę (rootless).',
  example: 'Dm9 = D F A C E, G13 = G B F E (bez kwinty i nony).', piano: 'C3 E4 B4 D5', play: 'both',
  usage: 'W modułach 8–13, w nowoczesnych voicingach.', related: ['rozszerzenia', 'nona', 'undecyma', 'tercdecyma'], lessons: [28, 29, 30] });
T('rozszerzenia', { pl: 'Rozszerzenia akordu', en: 'Extensions, tensions', abbr: ['9', '11', '13'], cat: 'akordy', match: ['rozszerzenie', 'rozszerzenia'], alias: ['extensions'],
  simple: 'Rozszerzenia to dźwięki dodane nad septymą: 9, 11 i 13. Dodają akordowi koloru, nie zmieniając jego funkcji.',
  more: 'Rozszerzenia to dźwięki gamy ułożone dalej co tercję: 1-3-5-7-9-11-13. Nona to sekunda, undecyma to kwarta, a tercdecyma to seksta – każda o oktawę wyżej. Zmienione o półton (♭9, ♯9, ♯11, ♭13) nazywa się alteracjami.',
  example: 'Cmaj7 + D = Cmaj9.', piano: 'C3 E4 G4 B4 D5', play: 'both',
  usage: 'W akordach 9, 11, 13 i układach rootless.', related: ['akord-9', 'alteracje', 'nona'], lessons: [28] });
T('alteracje', { pl: 'Alteracje', en: 'Alterations', abbr: ['♭9', '♯9', '♭5', '♯5', '♯11', '♭13', 'alt'], cat: 'akordy', match: ['alteracja', 'alterowany', 'alterowana dominanta'], alias: ['♭9', '♯9', '♯11', '♭13', '7alt', 'alt'],
  simple: 'Alteracja to składnik akordu podwyższony lub obniżony o półton, np. ♭9 albo ♯9. Najczęściej dotyczy akordów dominantowych i dodaje im napięcia.',
  more: 'Nad dominantą można zmienić kwintę (♭5, ♯5) i nonę (♭9, ♯9); ♭13 to enharmonicznie ten sam klawisz co ♯5. „7alt” oznacza dominantę z alteracjami, do której pasuje skala alterowana.',
  example: 'G7♭9 = G B D F A♭.', piano: 'G3 B3 F4 A♭4', play: 'both',
  usage: 'Nad dominantą prowadzącą do toniki, szczególnie w molu.', related: ['skala-alterowana', 'akord-dominantowy', 'nona', 'upper-structure'], lessons: [33, 44] });
T('przewrot', { pl: 'Przewrót akordu', en: 'Chord inversion', abbr: ['/'], cat: 'akordy', match: ['przewrót', 'przewroty', 'pierwszy przewrót', 'drugi przewrót', 'trzeci przewrót'],
  simple: 'Przewrót to ten sam akord ułożony w innej kolejności – z innym dźwiękiem na dole. C E G i E G C to oba C-dur.',
  more: 'Podstawa: pryma w basie. 1. przewrót: tercja w basie (C/E). 2. przewrót: kwinta w basie (C/G). 3. przewrót (tylko czterodźwięki): septyma w basie (Cmaj7/B). Nazwa akordu się nie zmienia, zmienia się bas i górna nuta.',
  example: 'C → C/E → C/G.', piano: 'E4 G4 C5', compare: 'C4 E4 G4', play: 'both',
  usage: 'Do płynnego łączenia akordów i dopasowania górnej nuty do melodii.', related: ['bas', 'slash-chord', 'voicing', 'prowadzenie-glosow'], lessons: [5, 6, 16, 17, 18, 19] });
T('slash-chord', { pl: 'Slash chord (akord z ukośnikiem)', en: 'Slash chord', abbr: ['C/E', 'X/Y'], cat: 'akordy', match: ['akord z ukośnikiem'], alias: ['slash chord'],
  simple: 'Slash chord to zapis „akord/bas”, np. C/E: graj akord C, a na dole dźwięk E.',
  more: 'Jeśli bas należy do akordu, to po prostu przewrót (C/E). Jeśli nie należy (np. D/C), powstaje nowe brzmienie. Zapis pozwala też pokazać dwuznaczność: Am7/C to te same dźwięki co C6.',
  example: 'Cmaj7/E = E G B C.', piano: 'E3 C4 G4 B4', play: 'both',
  usage: 'W przewrotach, liniach basu i odczycie akordu w aplikacji.', related: ['przewrot', 'bas'], lessons: [5] });
T('cyfry-rzymskie', { pl: 'Cyfry rzymskie', en: 'Roman numeral analysis', abbr: ['I', 'ii', 'V'], cat: 'harmonia', match: ['cyfry rzymskie'],
  simple: 'Cyfry rzymskie opisują akordy przez stopień gamy, na którym stoją: I, ii, V. Dzięki temu progresja ma tę samą nazwę w każdej tonacji.',
  more: 'Duże cyfry oznaczają akordy durowe i dominantowe (I, IV, V7), małe – molowe (ii, iii, vi). ♭VII oznacza akord na obniżonym siódmym stopniu, a „ø” przy cyfrze – półzmniejszony (iiø).',
  example: 'ii–V–I w C: Dm7–G7–Cmaj7; w F: Gm7–C7–Fmaj7.', piano: 'D4 F4 A4 C5', play: 'chord',
  usage: 'W nazwach progresji w całym kursie.', related: ['stopien', 'ii-v-i', 'funkcja'], lessons: [7, 11] });

// ───────────────────────── HARMONIA ─────────────────────────
T('tonika', { pl: 'Tonika', en: 'Tonic', abbr: ['T', 'I'], cat: 'harmonia', match: ['tonika'],
  simple: 'Tonika to „dom” tonacji – akord, na którym muzyka odpoczywa. W C-dur to akord C (albo Cmaj7).',
  more: 'To funkcja akordu, a nie konkretne dźwięki: rolę toniki może pełnić C, C6, Cmaj7 czy C6/9. W molu tonika to np. Cm albo Cm6.',
  example: 'Kadencja kończy się na tonice: G7 → C.', piano: 'C4 E4 G4 B4', play: 'chord',
  usage: 'Na początku i końcu fraz, w kadencjach.', related: ['dominanta', 'subdominanta', 'funkcja', 'kadencja'], lessons: [7] });
T('subdominanta', { pl: 'Subdominanta', en: 'Subdominant', abbr: ['S', 'IV'], cat: 'harmonia', match: ['subdominanta'],
  simple: 'Subdominanta to akord, który oddala od domu, ale jeszcze nie wymaga powrotu. W C-dur to F (IV stopień).',
  more: 'W jazzie funkcję subdominanty często pełni akord ii (Dm7), stąd kadencja ii–V–I. Subdominanta w molu (ivm, np. Fm7) daje nostalgiczny kolor – wykorzystuje go kadencja backdoor.',
  example: 'C → F → G → C.', piano: 'F3 A3 C4', play: 'chord',
  usage: 'W progresjach I–IV–V, ii–V–I, w bluesie (takt 5).', related: ['tonika', 'dominanta', 'funkcja'], lessons: [7] });
T('dominanta', { pl: 'Dominanta', en: 'Dominant', abbr: ['D', 'V', 'V7'], cat: 'harmonia', match: ['dominanta'],
  simple: 'Dominanta to akord, który buduje napięcie i chce wrócić do domu (toniki). W C-dur to G albo G7.',
  more: 'Dominanta stoi na V stopniu, a z septymą (V7) jej napięcie jest najsilniejsze dzięki trytonowi. Ten sam akord może być dominantą w jednej tonacji, a czym innym w innej: C7 jest dominantą w F-dur, ale w bluesie C7 to tonika.',
  example: 'G7 → C, C7 → F.', piano: 'G3 B3 D4 F4', play: 'chord',
  usage: 'W każdej kadencji, w łańcuchach dominant.', related: ['akord-dominantowy', 'tonika', 'napiecie', 'dominanta-wtracona'], lessons: [7, 8, 11] });
T('funkcja', { pl: 'Funkcja harmoniczna', en: 'Harmonic function', cat: 'harmonia', match: ['funkcja harmoniczna', 'funkcja', 'funkcje'],
  simple: 'Funkcja to rola akordu w utworze: dom (tonika), oddalanie się (subdominanta) albo napięcie przed powrotem (dominanta).',
  more: 'Różne akordy mogą pełnić tę samą funkcję: na przykład D♭7 może zastąpić G7, bo obie są dominantami prowadzącymi do C. Myślenie funkcjami ułatwia reharmonizację.',
  example: 'T – S – D – T: C – F – G – C.', piano: 'C4 E4 G4', play: 'chord',
  usage: 'W lekcji „Trzy funkcje” i przy reharmonizacji.', related: ['tonika', 'subdominanta', 'dominanta'], lessons: [7] });
T('progresja', { pl: 'Progresja akordów', en: 'Chord progression', cat: 'harmonia', match: ['progresja', 'następstwo akordów'], alias: ['changes'],
  simple: 'Progresja to kolejność akordów w utworze albo jego fragmencie, np. Dm7 – G7 – Cmaj7.',
  more: 'Jazzmani mówią też „changes” (zmiany). Progresje opisuje się cyframi rzymskimi, żeby można je było przenosić między tonacjami.',
  example: 'I–VI7–ii–V7 (turnaround).', piano: 'C4 E4 G4 B4', play: 'chord',
  usage: 'W każdej lekcji z kilkoma akordami i w jam session.', related: ['kadencja', 'ii-v-i', 'turnaround'], lessons: [11, 15] });
T('kadencja', { pl: 'Kadencja', en: 'Cadence', cat: 'harmonia', match: ['kadencja'],
  simple: 'Kadencja to krótkie połączenie akordów, które zamyka frazę – jak kropka na końcu zdania.',
  more: 'Najsilniejsza kadencja to dominanta → tonika (V–I). W jazzie najczęstsza jest ii–V–I, w molu iiø–V–i. Kadencja „backdoor” dochodzi do toniki inną drogą: ivm7 – ♭VII7 – I.',
  example: 'Dm7 – G7 – Cmaj7.', piano: 'G3 B3 D4 F4', play: 'chord',
  usage: 'Na końcu fraz i formy, w lekcjach ii–V–I.', related: ['ii-v-i', 'ii-v-i-moll', 'backdoor', 'rozwiazanie'], lessons: [11, 32, 43] });
T('ii-v-i', { pl: 'II–V–I', en: 'Two-five-one', abbr: ['ii–V–I', '2-5-1'], cat: 'harmonia', match: ['kadencja ii–V–I'], alias: ['ii–V–I', 'ii-V-I', 'II–V–I', 'II-V-I', '2-5-1', 'ii–V'],
  simple: 'II–V–I to trzy akordy zbudowane na 2., 5. i 1. stopniu gamy. W C-dur: Dm7 – G7 – Cmaj7. To najczęstsza progresja w jazzie.',
  more: 'ii (m7) oddala od domu, V7 buduje napięcie, Imaj7 je rozwiązuje. Między akordami wystarczą małe ruchy palców: septyma każdego akordu schodzi półtonem na tercję następnego (C → B, F → E).',
  example: 'W F-dur: Gm7 – C7 – Fmaj7.', piano: 'D4 F4 A4 C5', play: 'chord',
  usage: 'W większości standardów jazzowych.', related: ['kadencja', 'ii-v-i-moll', 'guide-tones', 'akord-m7'], lessons: [11, 12, 29] });
T('ii-v-i-moll', { pl: 'II–V–I w tonacji molowej', en: 'Minor two-five-one', abbr: ['iiø–V–i'], cat: 'harmonia', match: ['kadencja molowa'], alias: ['iiø–V–i', 'iiø-V-i'],
  simple: 'W tonacji molowej II–V–I wygląda tak: akord półzmniejszony, dominanta, molowa tonika. W c-moll: Dø7 – G7 – Cm.',
  more: 'Na ii jest ø7 (bo w molu na 2. stopniu jest obniżona kwinta), V to dominanta – często z ♭9 (G7♭9), a tonika to Cm, Cm6 albo CmMaj7.',
  example: 'Dø7 – G7♭9 – Cm6.', piano: 'D4 F4 A♭4 C5', play: 'chord',
  usage: 'W molowych standardach i balladach.', related: ['ii-v-i', 'akord-polzmniejszony', 'skala-molowa-harmoniczna'], lessons: [32, 33] });
T('turnaround', { pl: 'Turnaround', en: 'Turnaround', cat: 'harmonia', match: ['turnaround'], alias: ['turnaround'],
  simple: 'Turnaround to krótka progresja na końcu formy, która prowadzi z powrotem na początek, np. Cmaj7 – A7 – Dm7 – G7.',
  more: 'Najpopularniejszy wzór to I–VI7–ii–V7. Dominanta VI7 (A7) prowadzi do ii (Dm7), a V7 do I. Działa jak płynnie zapętlony fragment w DAW.',
  example: 'Cmaj7 – A7 – Dm7 – G7 – (Cmaj7).', piano: 'A3 C♯4 G4', play: 'chord',
  usage: 'Na końcu chorusów, w „Nocnej zmianie”.', related: ['progresja', 'dominanta-wtracona', 'forma'], lessons: [15] });
T('dominanta-wtracona', { pl: 'Dominanta wtrącona', en: 'Secondary dominant', abbr: ['V7/ii'], cat: 'harmonia', match: ['dominanta wtrącona', 'dominanty wtrącone', 'łańcuch dominant'], alias: ['V7/ii', 'V/V'],
  simple: 'Dominanta wtrącona to akord 7, który prowadzi do innego akordu niż tonika – na chwilę traktuje go jak dom. Np. A7 prowadzi do Dm7.',
  more: 'Zapis V7/ii czyta się „dominanta do ii”. Kilka takich akordów po kolei tworzy łańcuch dominant: E7 – A7 – D7 – G7 – C. Każdy kolejny akord leży kwartę wyżej.',
  example: 'Cmaj7 – A7 – Dm7.', piano: 'A3 C♯4 E4 G4', play: 'chord',
  usage: 'W turnaroundach, mostkach standardów, „rhythm changes”.', related: ['dominanta', 'turnaround', 'reharmonizacja'], lessons: [15, 41] });
T('substytut-trytonowy', { pl: 'Substytut trytonowy', en: 'Tritone substitution', abbr: ['♭II7', 'SubV'], cat: 'harmonia', match: ['substytut trytonowy', 'substytucja trytonowa'], alias: ['♭II7', 'SubV', 'tritone sub'],
  simple: 'Substytut trytonowy to zamiana akordu dominantowego na inny dominantowy, którego pryma leży tryton (6 półtonów) dalej. Zamiast G7 grasz D♭7.',
  more: 'G7 i D♭7 mają te same dwa najważniejsze dźwięki – tercję i septymę (B i F; w D♭7 zapisane jako F i C♭), tylko zamienione rolami. Dzięki temu oba prowadzą do C, a bas schodzi półtonami: D – D♭ – C.',
  example: 'Dm7 – D♭7 – Cmaj7.', piano: 'D♭3 F4 B4', compare: 'G3 F4 B4', play: 'both',
  usage: 'W reharmonizacji i bebopowych liniach basu.', related: ['tryton', 'dominanta', 'reharmonizacja', 'enharmonia'], lessons: [40] });
T('reharmonizacja', { pl: 'Reharmonizacja', en: 'Reharmonization', abbr: ['reharm'], cat: 'harmonia', match: ['reharmonizacja'], alias: ['reharm'],
  simple: 'Reharmonizacja to zmiana akordów pod tą samą melodią, żeby nadać jej nowy kolor.',
  more: 'Najczęstsze narzędzia: dominanty wtrącone, substytut trytonowy, akordy zmniejszone przejściowe, backdoor i zapożyczenia z tonacji molowej. Ważne, żeby nowe akordy pasowały do nut melodii.',
  example: 'G7 → D♭7 przed Cmaj7.', piano: 'D♭3 F4 B4', play: 'chord',
  usage: 'W module 11.', related: ['substytut-trytonowy', 'dominanta-wtracona', 'backdoor', 'modal-interchange'], lessons: [40, 41, 42, 43] });
T('backdoor', { pl: 'Kadencja backdoor', en: 'Backdoor progression', abbr: ['iv–♭VII–I'], cat: 'harmonia', match: ['backdoor', 'tylne drzwi'], alias: ['backdoor'],
  simple: 'Backdoor to dojście do toniki „tylnymi drzwiami”: Fm7 – B♭7 – Cmaj7 zamiast Dm7 – G7 – Cmaj7.',
  more: 'Akordy ivm7 i ♭VII7 są zapożyczone z tonacji molowej (modal interchange). Charakterystyczny jest ruch ♭6 → 5 (A♭ → G), który daje nostalgiczne, miękkie zakończenie.',
  example: 'Fm7 – B♭7 – Cmaj7.', piano: 'F3 E♭4 A♭4', play: 'chord',
  usage: 'W balladach, soulu i reharmonizacji.', related: ['modal-interchange', 'kadencja', 'reharmonizacja'], lessons: [43] });
T('modulacja', { pl: 'Modulacja', en: 'Modulation', cat: 'harmonia', match: ['modulacja', 'zmiana tonacji', 'centrum tonalne', 'centra tonalne'], alias: ['key change'],
  simple: 'Modulacja to zmiana tonacji w trakcie utworu – muzyka przenosi swój „dom” w inne miejsce.',
  more: 'Zwykle nową tonację zapowiada jej dominanta albo ii–V. W lekcji „Trzy centra” przechodzisz przez trzy toniki odległe o tercję wielką (C → A♭ → E), jak w „Giant Steps” Johna Coltrane’a.',
  example: 'Cmaj7 – E♭7 – A♭maj7.', piano: 'E♭3 D♭4 G4', play: 'chord',
  usage: 'W mostkach standardów i lekcji „Trzy centra”.', related: ['tonacja', 'dominanta', 'ii-v-i'], lessons: [50] });
T('modal-interchange', { pl: 'Modal interchange (zapożyczenie)', en: 'Modal interchange, borrowed chord', cat: 'harmonia', match: ['zapożyczenie', 'akord zapożyczony'], alias: ['modal interchange'],
  simple: 'Modal interchange to „pożyczenie” akordu z tonacji o tej samej prymie, ale innym trybie – najczęściej z molowej do durowej. Np. Fm7 w tonacji C-dur.',
  more: 'C-dur i c-moll mają wspólną tonikę, więc akordy c-moll (Fm7, A♭maj7, B♭7) dobrze brzmią w C-dur jako chwilowy, ciemniejszy kolor. Na tym opiera się kadencja backdoor.',
  example: 'Cmaj7 – Fm7 – Cmaj7.', piano: 'F3 A♭3 C4 E♭4', play: 'chord',
  usage: 'W balladach, popie, reharmonizacji.', related: ['backdoor', 'reharmonizacja', 'tonacja'], lessons: [43] });
T('napiecie', { pl: 'Napięcie i rozwiązanie', en: 'Tension and resolution', cat: 'harmonia', match: ['napięcie'],
  simple: 'Napięcie to brzmienie, które „chce iść dalej”. Rozwiązanie to moment, w którym ucho odpoczywa.',
  more: 'Źródłem napięcia są dysonanse: tryton w dominancie, ♭9, dźwięki chromatyczne. Rozwiązanie zwykle następuje małym krokiem – półtonem lub całym tonem – do dźwięku stabilnego akordu.',
  example: 'G7 (napięcie) → C (rozwiązanie): F schodzi na E, B idzie na C.', piano: 'B3 F4', play: 'both',
  usage: 'W każdej kadencji i frazie solowej.', related: ['rozwiazanie', 'dominanta', 'tryton'], lessons: [8, 11] });
T('rozwiazanie', { pl: 'Rozwiązanie', en: 'Resolution', cat: 'harmonia', match: ['rozwiązanie', 'rozwiązać', 'rozwiązuje'],
  simple: 'Rozwiązanie to przejście z brzmienia napiętego do spokojnego, np. z G7 do C.',
  more: 'Mówi się też o rozwiązaniu pojedynczego dźwięku: septyma dominanty schodzi półtonem na tercję toniki (F → E), kwarta w sus4 schodzi na tercję. W solówce rozwiązaniem jest trafienie w dźwięk akordu po dźwięku spoza niego.',
  example: 'Gsus4 → G: C schodzi na B.', piano: 'G3 C4 D4', compare: 'G3 B3 D4', play: 'both',
  usage: 'W kadencjach, akordach sus i podejściach.', related: ['napiecie', 'kadencja', 'sus'], lessons: [31] });
T('prowadzenie-glosow', { pl: 'Prowadzenie głosów', en: 'Voice leading', cat: 'harmonia', match: ['prowadzenie głosów', 'prowadzić głosy'], alias: ['voice leading'],
  simple: 'Prowadzenie głosów to łączenie akordów tak, żeby każdy palec robił jak najmniejszy ruch – jakby każdy dźwięk był osobną melodią.',
  more: 'Wspólne dźwięki zostają na miejscu, pozostałe idą krokiem półtonu albo całego tonu. W ii–V–I septyma każdego akordu schodzi półtonem na tercję następnego. Dobre prowadzenie głosów brzmi płynnie i jest łatwiejsze do zagrania.',
  example: 'Dm7 → G7: F zostaje, C schodzi na B.', piano: 'F4 C5', compare: 'F4 B4', play: 'both',
  usage: 'W module 4 i każdym akompaniamencie.', related: ['guide-tones', 'voicing', 'shell'], lessons: [12, 13, 14, 15] });

// ───────────────────────── VOICINGI I TECHNIKA ─────────────────────────
T('voicing', { pl: 'Voicing (układ akordu)', en: 'Voicing', cat: 'voicingi', match: ['układ akordu', 'układ', 'głos'], alias: ['voicing', 'voicingi', 'voicingu'],
  simple: 'Voicing to konkretny sposób zagrania akordu: które dźwięki wybierasz, w jakiej kolejności i na jakiej wysokości.',
  more: 'Akord Cmaj7 to zestaw C, E, G, B. Voicingów jest wiele: zwarty (C E G B), rozłożony na dwie ręce, bez prymy (E G B D), Drop 2 (G C E B). Głos to jedna linia w akordach, jak osobna ścieżka w DAW.',
  example: 'Cmaj7: C E G B albo E B (shell) albo G C E B (Drop 2).', piano: 'G3 C4 E4 B4', compare: 'C4 E4 G4 B4', play: 'both',
  usage: 'We wszystkich lekcjach od modułu 4.', related: ['akord', 'rootless', 'shell', 'drop-2', 'close-voicing'], lessons: [12, 29, 48] });
T('root-position', { pl: 'Postać zasadnicza', en: 'Root position', cat: 'voicingi', match: ['postać zasadnicza', 'pryma w basie'], alias: ['root position'],
  simple: 'Postać zasadnicza to akord z prymą na dole, np. C E G dla C-dur.',
  more: 'To punkt wyjścia do przewrotów. Akord w postaci zasadniczej brzmi najbardziej stabilnie, ale skakanie wszystkimi akordami w tej postaci daje duże ruchy ręki.',
  example: 'Cmaj7: C E G B.', piano: 'C4 E4 G4 B4', play: 'chord',
  usage: 'Na początku każdej lekcji akordowej.', related: ['przewrot', 'pryma', 'bas'], lessons: [4, 16] });
T('rootless', { pl: 'Układ bez prymy (rootless)', en: 'Rootless voicing', abbr: ['A', 'B'], cat: 'voicingi', match: ['bez prymy', 'układ bez prymy', 'bezprymowy'], alias: ['rootless', 'rootless voicing'],
  simple: 'Rootless voicing to sposób grania akordu, w którym pomijasz jego podstawowy dźwięk (prymę). Zamiast grać wszystkie dźwięki Cmaj9 – C, E, G, B, D – grasz tylko E, G, B, D.',
  more: 'Dlaczego? W zespole basista gra już C. Ty masz wtedy więcej miejsca na kolorowe dźwięki, a brzmienie staje się przejrzyste. Bill Evans i Wynton Kelly spopularyzowali dwa układy: A (od tercji: 3-5-7-9) i B (od septymy: 7-9-3-5).',
  example: 'Cmaj9 bez prymy: E G B D (porównaj z basem C).', piano: 'E4 G4 B4 D5', compare: 'C3 E4 G4 B4 D5', play: 'both',
  usage: 'Gdy gra basista albo lewa ręka gra bas.', related: ['voicing', 'pryma', 'shell', 'akord-9'], lessons: [29, 30] });
T('shell', { pl: 'Shell voicing (szkielet akordu)', en: 'Shell voicing', cat: 'voicingi', match: ['szkielet akordu', 'szkielet'], alias: ['shell', 'shell voicing', 'shelle', 'shellami'],
  simple: 'Shell to najprostszy jazzowy układ akordu: pryma, tercja i septyma – albo tylko tercja i septyma. Kwinta i rozszerzenia znikają.',
  more: 'Tercja mówi, czy akord jest durowy czy molowy, a septyma – jaki to rodzaj (maj7, 7, m7). To wystarczy, żeby ucho rozpoznało harmonię. Shelle grane lewą ręką zostawiają prawą wolną na melodię.',
  example: 'Cmaj7 jako shell: C E B albo C B E.', piano: 'C3 E3 B3', compare: 'C3 E3 G3 B3', play: 'both',
  usage: 'W modułach 4 i 7 (blues), w lewej ręce.', related: ['guide-tones', 'voicing', 'rootless'], lessons: [12, 14, 26] });
T('drop-2', { pl: 'Drop 2', en: 'Drop 2 voicing', cat: 'voicingi', match: [], alias: ['Drop 2', 'drop 2', 'drop-2'],
  simple: 'Drop 2 to układ, w którym ze zwartego czterodźwięku drugi dźwięk od góry przenosisz o oktawę niżej. Akord robi się szerszy.',
  more: 'Z C E G B (od dołu) drugi od góry jest G – po opuszczeniu powstaje G C E B. Taki układ brzmi jak sekcja dęta i dobrze dzieli się na dwie ręce. Melodia zostaje w najwyższym głosie.',
  example: 'Cmaj7 zwarty: C E G B → Drop 2: G C E B.', piano: 'G3 C4 E4 B4', compare: 'C4 E4 G4 B4', play: 'both',
  usage: 'Przy graniu melodii z akordami, w aranżacjach.', related: ['drop-3', 'close-voicing', 'open-voicing', 'voicing'], lessons: [48] });
T('drop-3', { pl: 'Drop 3', en: 'Drop 3 voicing', cat: 'voicingi', match: [], alias: ['Drop 3', 'drop 3'],
  simple: 'Drop 3 to układ, w którym ze zwartego czterodźwięku trzeci dźwięk od góry przenosisz o oktawę niżej.',
  more: 'Z C E G B trzeci od góry jest E – po opuszczeniu powstaje E C G B (od dołu E, potem C, G, B). Odstęp między basem a resztą jest duży, co daje bardzo otwarte brzmienie – popularne u gitarzystów i w aranżacjach bigbandowych.',
  example: 'Cmaj7 Drop 3: E3 C4 G4 B4.', piano: 'E3 C4 G4 B4', compare: 'C4 E4 G4 B4', play: 'both',
  usage: 'W aranżacjach i grze dwiema rękami.', related: ['drop-2', 'open-voicing'] });
T('close-voicing', { pl: 'Układ zwarty', en: 'Close voicing', cat: 'voicingi', match: ['układ zwarty', 'zwarty'], alias: ['close voicing'],
  simple: 'Układ zwarty to akord, w którym wszystkie dźwięki leżą jak najbliżej siebie, w obrębie jednej oktawy.',
  more: 'Przykład: C E G B. Taki układ łatwo złapać jedną ręką, ale w niskim rejestrze brzmi mętnie. Z układu zwartego tworzy się przewroty i układy Drop 2.',
  example: 'Dm7: D F A C.', piano: 'D4 F4 A4 C5', play: 'chord',
  usage: 'Na początku nauki akordów i w prawej ręce.', related: ['open-voicing', 'drop-2', 'voicing'], lessons: [48] });
T('open-voicing', { pl: 'Układ rozległy', en: 'Open voicing', cat: 'voicingi', match: ['układ rozległy', 'układ otwarty'], alias: ['open voicing'],
  simple: 'Układ rozległy (otwarty) to akord rozłożony na więcej niż oktawę, często na dwie ręce.',
  more: 'Dźwięki mają między sobą przerwy, dzięki czemu akord brzmi przestrzennie i czysto także w niskim rejestrze. Drop 2, Drop 3 i wiele voicingów z lewą ręką w basie to układy rozległe.',
  example: 'Cmaj9: C3 – E4 B4 D5.', piano: 'C3 G3 E4 B4 D5', play: 'chord',
  usage: 'W balladach i grze dwiema rękami.', related: ['close-voicing', 'drop-2', 'voicing'] });
T('guide-tones', { pl: 'Guide tones (dźwięki prowadzące)', en: 'Guide tones', abbr: ['3–7'], cat: 'voicingi', match: ['dźwięki prowadzące'], alias: ['guide tones', 'guide tone'],
  simple: 'Guide tones to tercja i septyma akordu – dwa dźwięki, które najlepiej pokazują jego charakter.',
  more: 'W Dm7 to F i C, w G7 to B i F, w Cmaj7 to E i B. Łącząc je w ii–V–I, za każdym razem ruszasz tylko jednym palcem: C schodzi na B, potem F na E. Na guide tones buduje się shelle i linie solowe.',
  example: 'Dm7 (F–C) → G7 (F–B) → Cmaj7 (E–B).', piano: 'F4 C5', compare: 'F4 B4', play: 'both',
  usage: 'W modułach 4 i 6, w akompaniamencie i solo.', related: ['shell', 'prowadzenie-glosow', 'nuta-docelowa'], lessons: [12, 13, 22] });
T('comping', { pl: 'Comping (akompaniament)', en: 'Comping', cat: 'voicingi', match: ['akompaniament'], alias: ['comping'],
  simple: 'Comping to jazzowy akompaniament: krótkie, rytmiczne akordy grane pod solistą.',
  more: 'Słowo pochodzi od „accompanying” i „complementing” – akompaniator uzupełnia solistę, zostawia mu miejsce i odpowiada na jego frazy. Typowy rytm to Charleston: akord na „raz” i na „dwa i”.',
  example: 'Akordy na „raz” i „dwa i” w swingu.', piano: 'C3 E4 B4', play: 'chord',
  usage: 'W jam session i lekcji „Synkopa w lewej”.', related: ['synkopa', 'swing', 'shell'], lessons: [27] });
T('walking-bass', { pl: 'Walking bass', en: 'Walking bass', cat: 'voicingi', match: ['linia basu', 'kroczący bas'], alias: ['walking bass'],
  simple: 'Walking bass to linia basu grana równymi ćwierćnutami – jedna nuta na każde uderzenie, jakby bas „szedł”.',
  more: 'Na „raz” bas gra zwykle prymę akordu, potem dźwięki akordu lub gamy, a na „cztery” – podejście chromatyczne do prymy następnego akordu. Taki bas gra podkład w jam session tej aplikacji.',
  example: 'Dm7: D F A B → G7: G…', piano: 'D2 F2 A2 B2 G2', play: 'seq',
  usage: 'W swingu i bluesie; podkład jam session.', related: ['bas', 'podejscie-chromatyczne', 'swing'] });
T('block-chords', { pl: 'Block chords', en: 'Block chords', cat: 'voicingi', match: ['akordy blokowe'], alias: ['block chords'],
  simple: 'Block chords to technika, w której melodię grasz akordami: każdy dźwięk melodii ma pod sobą pełny akord, a obie ręce poruszają się razem.',
  more: 'Spopularyzowali ją George Shearing i Red Garland. W klasycznej wersji melodia jest zdublowana oktawą, a między nimi leży akord – brzmi to jak sekcja dęta. Drop 2 to jej uproszczona odmiana.',
  example: 'Melodia B z akordem Cmaj7 pod spodem, zdublowana oktawą niżej.', piano: 'B3 C4 E4 G4 B4', play: 'chord',
  usage: 'Przy graniu tematów i w kulminacjach solo.', related: ['drop-2', 'voicing'] });
T('arpeggio', { pl: 'Arpeggio', en: 'Arpeggio', cat: 'voicingi', match: ['arpeggio'], alias: ['arpeggio', 'arpeggia'],
  simple: 'Arpeggio to akord zagrany po jednej nucie, po kolei, zamiast wszystkich razem.',
  more: 'Arpeggio pomaga usłyszeć budowę akordu i jest podstawą improwizacji „przez zmiany”: dźwięki akordu zagrane jako melodia od razu pokazują harmonię.',
  example: 'Dm7: D F A C po kolei.', piano: 'D4 F4 A4 C5', play: 'seq',
  usage: 'W przykładach „po jednej nucie” i lekcji „Linia przez kreskę”.', related: ['akord', 'improwizacja'], lessons: [38] });
T('pedal-sustain', { pl: 'Pedał (sustain)', en: 'Sustain pedal', abbr: ['CC64'], cat: 'voicingi', match: ['pedał'], alias: ['sustain'],
  simple: 'Pedał sustain podtrzymuje dźwięki po puszczeniu klawiszy.',
  more: 'W klawiaturze MIDI wysyła komunikat CC64. Aplikacja odróżnia klawisze wciśnięte od dźwięków trzymanych pedałem – w ćwiczeniach liczy się tylko to, co trzymasz palcami.',
  example: 'Zagraj akord, wciśnij pedał, puść klawisze – akord brzmi dalej.', piano: 'C4 E4 G4', play: 'chord',
  usage: 'W balladach, przy łączeniu akordów; w odczycie „Grasz • pedał”.', related: ['akord'] });

// ───────────────────────── SKALE I IMPROWIZACJA ─────────────────────────
const SC = (id, pl, en, ab, notes, simple, more, example, usage, related, lessons = [], extra = {}) =>
  T(id, { pl, en, abbr: ab, cat: 'skale', match: [pl.toLowerCase()], simple, more, example, piano: notes, play: 'seq', usage, related, lessons, ...extra });
SC('skala-durowa', 'Skala durowa', 'Major scale', ['jońska'], 'C4 D4 E4 F4 G4 A4 B4 C5',
  'Skala durowa to siedem dźwięków o krokach 2-2-1-2-2-2-1 półtonów. W C to same białe klawisze: C D E F G A B.',
  'Brzmi jasno i „domowo”. Z niej pochodzą stopnie (1–7), akordy diatoniczne i skale modalne. Jej pierwszy tryb to skala jońska.',
  'G-dur: G A B C D E F♯ G.', 'Wszędzie – to punkt odniesienia dla całej teorii.', ['gama', 'skala-jonska', 'stopien'], [3], { match: ['skala durowa', 'gama durowa'] });
SC('skala-molowa-naturalna', 'Skala molowa naturalna', 'Natural minor scale', ['eolska'], 'A3 B3 C4 D4 E4 F4 G4 A4',
  'Skala molowa naturalna ma kroki 2-1-2-2-1-2-2. A-moll to same białe klawisze od A: A B C D E F G.',
  'Ma tercję małą, sekstę małą i septymę małą. To ten sam zestaw dźwięków co skala eolska. W jazzie częściej używa się mollu harmonicznego, melodycznego i doryckiego.',
  'c-moll naturalna: C D E♭ F G A♭ B♭ C.', 'W tonacjach molowych i balladach.', ['skala-eolska', 'skala-molowa-harmoniczna', 'akord-molowy'], [], { match: ['skala molowa naturalna', 'moll naturalny', 'molowa naturalna'] });
SC('skala-molowa-harmoniczna', 'Skala molowa harmoniczna', 'Harmonic minor scale', [], 'C4 D4 E♭4 F4 G4 A♭4 B4 C5',
  'Moll harmoniczna to moll naturalny z podwyższonym siódmym stopniem. W c-moll: C D E♭ F G A♭ B C.',
  'Podwyższona septyma (B) leży półton pod toniką i mocno do niej prowadzi. Między A♭ i B powstaje charakterystyczny skok o półtora tonu. Ze skali pochodzi dominanta G7♭9.',
  'Nad G7♭9 w c-moll.', 'Nad dominantą w tonacji molowej.', ['skala-molowa-naturalna', 'skala-molowa-melodyczna', 'ii-v-i-moll'], [34], { match: ['skala molowa harmoniczna', 'moll harmoniczna', 'molowa harmoniczna'] });
SC('skala-molowa-melodyczna', 'Skala molowa melodyczna', 'Melodic minor scale', ['jazz minor'], 'C4 D4 E♭4 F4 G4 A4 B4 C5',
  'Moll melodyczna to skala durowa z obniżoną tercją. W c-moll: C D E♭ F G A B C.',
  'W muzyce klasycznej w dół gra się moll naturalny, ale w jazzie te same dźwięki w obu kierunkach („jazz minor”). Jej tryby dają skalę alterowaną (od 7. stopnia) i lidyjską dominantową.',
  'Nad Cm6 i CmMaj7.', 'Nad toniką molową i jako źródło skali alterowanej.', ['skala-molowa-harmoniczna', 'skala-alterowana', 'akord-mmaj7'], [35], { match: ['skala molowa melodyczna', 'moll melodyczna', 'molowa melodyczna'] });
SC('pentatonika', 'Pentatonika', 'Pentatonic scale', ['penta'], 'C4 D4 E4 G4 A4 C5',
  'Pentatonika to skala z pięciu dźwięków. Durowa w C: C D E G A. Nie ma półtonów, więc trudno w niej zagrać „źle”.',
  'Durowa to stopnie 1, 2, 3, 5, 6 gamy durowej. Molowa (np. A C D E G) ma te same dźwięki, zaczynane od szóstego stopnia. Z molowej pentatoniki powstaje skala bluesowa.',
  'C D E G A nad Cmaj7.', 'Na początku improwizacji, w bluesie, popie i soulu.', ['skala-bluesowa', 'skala', 'improwizacja'], [21], { match: ['pentatonika', 'pentatonika durowa', 'pentatonika molowa'] });
SC('skala-bluesowa', 'Skala bluesowa', 'Blues scale', ['blues'], 'C4 E♭4 F4 F♯4 G4 B♭4 C5',
  'Skala bluesowa to molowa pentatonika z dodaną obniżoną kwintą. W C: C E♭ F G♭ G B♭.',
  'Charakterystyczne są „blue notes”: ♭3 i ♭5 grane nad akordem durowym albo dominantowym. Zgrzyt jest celowy – zwykle prześlizguje się z ♭3 na 3 albo z ♭5 na 5.',
  'C E♭ F F♯ G B♭ nad C7.', 'Nad bluesem, w groove’ach.', ['blue-note', 'pentatonika', 'blues'], [25], { match: ['skala bluesowa'] });
SC('skala-jonska', 'Skala jońska', 'Ionian mode', ['I tryb'], 'C4 D4 E4 F4 G4 A4 B4 C5',
  'Skala jońska to po prostu skala durowa – pierwszy tryb gamy durowej. C jońska = C D E F G A B.',
  'Nazwy trybów pochodzą ze starogreckich nazw. Jońska pasuje do akordu maj7 na I stopniu, choć kwarta (F nad Cmaj7) bywa omijana na mocnych częściach taktu.',
  'Nad Cmaj7.', 'Nad toniką durową.', ['skala-durowa', 'skale-modalne'], [3], { match: ['skala jońska', 'jońska'] });
SC('skala-dorycka', 'Skala dorycka', 'Dorian mode', ['II tryb'], 'D4 E4 F4 G4 A4 B4 C5 D5',
  'Skala dorycka to gama durowa zaczęta od drugiego stopnia. D dorycka = D E F G A B C. Brzmi jak moll z jaśniejszą sekstą.',
  'Od mollu naturalnego różni ją seksta wielka (w D doryckiej B zamiast B♭). Pasuje do akordu m7, zwłaszcza na ii stopniu i w utworach modalnych („So What”).',
  'Nad Dm7 albo w vampie Cm7 (C D E♭ F G A B♭).', 'Nad m7, w modal jazzie i funku.', ['skale-modalne', 'akord-m7', 'modal-jazz'], [39], { match: ['skala dorycka', 'dorycka', 'dorycki'] });
SC('skala-frygijska', 'Skala frygijska', 'Phrygian mode', ['III tryb'], 'E4 F4 G4 A4 B4 C5 D5 E5',
  'Skala frygijska to gama durowa zaczęta od trzeciego stopnia. E frygijska = E F G A B C D. Ma charakterystyczny półton nad prymą.',
  'Sekunda mała (E–F) nadaje jej hiszpański, flamencowy koloryt. W jazzie pasuje do akordów sus z ♭9 (np. E7sus4♭9) i do iii stopnia.',
  'E F G A B C D nad Em7.', 'W muzyce hiszpańskiej, jazzie modalnym.', ['skale-modalne', 'sekunda-mala'], [], { match: ['skala frygijska', 'frygijska'] });
SC('skala-lidyjska', 'Skala lidyjska', 'Lydian mode', ['IV tryb', '♯11'], 'F4 G4 A4 B4 C5 D5 E5 F5',
  'Skala lidyjska to gama durowa zaczęta od czwartego stopnia. F lidyjska = F G A B C D E. Ma podwyższoną kwartę.',
  'Kwarta zwiększona (F–B) brzmi marzycielsko, „filmowo”. Pasuje do maj7♯11 – nowoczesnej wersji akordu maj7, bez zgrzytu między kwartą a tercją.',
  'Nad Fmaj7♯11.', 'Nad maj7 na IV stopniu, w muzyce filmowej.', ['skale-modalne', 'undecyma', 'akord-maj7'], [], { match: ['skala lidyjska', 'lidyjska', 'lidyjski'] });
SC('skala-miksolidyjska', 'Skala miksolidyjska', 'Mixolydian mode', ['V tryb'], 'G4 A4 B4 C5 D5 E5 F5 G5',
  'Skala miksolidyjska to gama durowa zaczęta od piątego stopnia. G miksolidyjska = G A B C D E F. Pasuje do akordu dominantowego G7.',
  'Od skali durowej różni ją septyma mała. Dodając do niej septymę wielką jako dźwięk przejściowy, dostajesz skalę dominantową bebop.',
  'Nad G7.', 'Nad akordami 7, w bluesie i funku.', ['skale-modalne', 'akord-dominantowy', 'skale-bebopowe'], [37], { match: ['skala miksolidyjska', 'miksolidyjska'] });
SC('skala-eolska', 'Skala eolska', 'Aeolian mode', ['VI tryb'], 'A3 B3 C4 D4 E4 F4 G4 A4',
  'Skala eolska to gama durowa zaczęta od szóstego stopnia. A eolska = A B C D E F G. To inna nazwa skali molowej naturalnej.',
  'Ma sekstę małą, dlatego brzmi ciemniej niż dorycka. Pasuje do akordu m7 na vi stopniu i do molowych ballad.',
  'Nad Am7 w C-dur.', 'Nad vi stopniem, w molowych utworach.', ['skala-molowa-naturalna', 'skale-modalne'], [], { match: ['skala eolska', 'eolska'] });
SC('skala-lokrycka', 'Skala lokrycka', 'Locrian mode', ['VII tryb'], 'B3 C4 D4 E4 F4 G4 A4 B4',
  'Skala lokrycka to gama durowa zaczęta od siódmego stopnia. B lokrycka = B C D E F G A. Pasuje do akordu półzmniejszonego.',
  'Ma obniżoną kwintę i sekundę małą. Nad ø7 jazzmani często podwyższają drugi stopień (lokrycka ♯2, z moll melodycznej), żeby uniknąć ostrego półtonu nad prymą.',
  'Nad Bm7♭5.', 'Nad akordem ø7 (iiø w molu).', ['skale-modalne', 'akord-polzmniejszony'], [], { match: ['skala lokrycka', 'lokrycka'] });
T('skale-modalne', { pl: 'Skale modalne (tryby)', en: 'Modes', cat: 'skale', match: ['skale modalne', 'tryby', 'tryb'], alias: ['modes'],
  simple: 'Skale modalne to siedem skal zaczynanych od kolejnych stopni gamy durowej: jońska, dorycka, frygijska, lidyjska, miksolidyjska, eolska, lokrycka.',
  more: 'Każda ma te same dźwięki co gama macierzysta, ale inny „dom”, więc inny charakter. W jazzie dobiera się tryb do akordu: dorycki do m7, miksolidyjski do 7, lidyjski do maj7♯11.',
  example: 'D dorycka i G miksolidyjska mają te same dźwięki co C-dur.', piano: 'D4 E4 F4 G4 A4 B4 C5 D5', play: 'seq',
  usage: 'W modal jazzie i przy dobieraniu skal do akordów.', related: ['skala-dorycka', 'skala-miksolidyjska', 'modal-jazz'], lessons: [39] });
SC('skala-alterowana', 'Skala alterowana', 'Altered scale', ['alt', 'superlokrycka'], 'G3 A♭3 B♭3 B3 D♭4 E♭4 F4 G4',
  'Skala alterowana to skala na dominantę z maksymalnym napięciem: zawiera ♭9, ♯9, ♭5 i ♭13. G alterowana = G A♭ B♭ B D♭ E♭ F.',
  'To siódmy tryb moll melodycznej zaczętej półton wyżej (A♭ melodyczna od G). Zachowuje tercję (B) i septymę (F) akordu G7, a zmienia wszystko inne. Po niej rozwiązanie na tonikę daje silną ulgę.',
  'Nad G7alt przed Cmaj7.', 'Nad dominantą rozwiązującą się na tonikę.', ['alteracje', 'skala-molowa-melodyczna', 'akord-dominantowy'], [44], { match: ['skala alterowana', 'superlokrycka'] });
SC('skala-zmniejszona', 'Skala zmniejszona', 'Diminished scale', ['HW', 'półton–cały ton'], 'G3 A♭3 B♭3 B3 D♭4 D4 E4 F4 G4',
  'Skala zmniejszona składa się z naprzemiennych półtonów i całych tonów. Wersja „półton–cały ton” od G: G A♭ B♭ B D♭ D E F.',
  'Ma osiem dźwięków i jest symetryczna: powtarza się co trzy półtony, więc istnieją tylko trzy różne skale zmniejszone. Wersja półton–cały ton pasuje do 7♭9 z 13, a cały ton–półton do akordu °7.',
  'Nad G7♭9.', 'Nad dominantą 7♭9 i akordem zmniejszonym.', ['akord-zmniejszony-septymowy', 'alteracje'], [46], { match: ['skala zmniejszona', 'półton–cały ton', 'półton – cały ton'] });
SC('skala-calotonowa', 'Skala całotonowa', 'Whole-tone scale', ['WT'], 'C4 D4 E4 F♯4 G♯4 B♭4 C5',
  'Skala całotonowa składa się z samych całych tonów: C D E F♯ G♯ B♭. Brzmi sennie, „bez ciężaru”.',
  'Ma sześć dźwięków i nie ma półtonów, więc nie ma w niej wyraźnego domu. Pasuje do akordu 7♯5 (dominanta zwiększona). Często używał jej Debussy, a w jazzie Thelonious Monk.',
  'Nad C7♯5.', 'Nad dominantą zwiększoną.', ['caly-ton', 'akord-zwiekszony'], [], { match: ['skala całotonowa', 'całotonowa'] });
T('skale-bebopowe', { pl: 'Skale bebopowe', en: 'Bebop scales', abbr: ['bebop dominant'], cat: 'skale', match: ['skala bebopowa', 'skale bebopowe', 'skala dominantowa', 'skala dominantowa bebop'], alias: ['bebop scale'],
  simple: 'Skale bebopowe to zwykłe skale z dodanym jednym dźwiękiem przejściowym. Mają osiem dźwięków, więc grane ósemkami ustawiają dźwięki akordu na mocnych częściach taktu.',
  more: 'Najpopularniejsza, dominantowa, to skala miksolidyjska z dodaną septymą wielką: G A B C D E F F♯ (w dół od G). Spopularyzował ją w nauczaniu Barry Harris.',
  example: 'C B B♭ A G F E D C nad C7.', piano: 'C5 B4 B♭4 A4 G4 F4 E4 D4 C4', play: 'seq',
  usage: 'W liniach bebopowych nad akordami 7.', related: ['skala-miksolidyjska', 'bebop', 'chromatyka'], lessons: [37] });
T('improwizacja', { pl: 'Improwizacja', en: 'Improvisation', cat: 'skale', match: ['improwizacja', 'improwizować', 'solo', 'solówka'],
  simple: 'Improwizacja to wymyślanie muzyki w trakcie grania – najczęściej melodii nad gotową progresją akordów.',
  more: 'To nie granie „czegokolwiek”: improwizator korzysta z dźwięków akordów i skal, buduje frazy, powtarza i zmienia motywy, zostawia pauzy. Na początek wystarczą trzy nuty i ciekawy rytm.',
  example: 'Pytanie i odpowiedź z pentatoniki nad ii–V–I.', piano: 'C4 E4 G4 A4 G4 E4', play: 'seq',
  usage: 'Moduły 6, 7, 10 i jam session.', related: ['fraza', 'motyw', 'nuta-docelowa', 'pentatonika'], lessons: [20, 21] });
T('fraza', { pl: 'Fraza muzyczna', en: 'Phrase', cat: 'skale', match: ['fraza', 'frazowanie'],
  simple: 'Fraza to muzyczne zdanie – fragment melodii, który ma początek, zakończenie i oddech po nim.',
  more: 'Dobra solówka składa się z fraz różnej długości oddzielonych pauzami, jak wypowiedź wokalisty. Frazy mogą się odpowiadać (pytanie i odpowiedź). Aplikacja liczy frazy w nagraniu po przerwach dłuższych niż ćwierćnuta.',
  example: 'C E G A (pytanie) – pauza – G E C (odpowiedź).', piano: 'C4 E4 G4 A4', play: 'seq',
  usage: 'W lekcji „Pytanie i odpowiedź” i analizie nagrań.', related: ['motyw', 'improwizacja'], lessons: [20] });
T('motyw', { pl: 'Motyw', en: 'Motif', cat: 'skale', match: ['motyw'], alias: ['motif'],
  simple: 'Motyw to krótki, rozpoznawalny pomysł melodyczny lub rytmiczny – kilka nut, które można powtarzać i zmieniać.',
  more: 'Rozwijanie motywu (zmiana rytmu, przeniesienie wyżej, zmiana ostatniej nuty) to jeden z najlepszych sposobów na spójne solo. Słuchacz rozpoznaje motyw i śledzi jego przemiany.',
  example: 'C D E – potem D E F – potem E F G (sekwencja).', piano: 'C4 E♭4 F4', play: 'seq',
  usage: 'W lekcji „Dorycki motyw” i finale.', related: ['fraza', 'lick', 'improwizacja'], lessons: [39, 51] });
T('lick', { pl: 'Lick', en: 'Lick', cat: 'skale', match: [], alias: ['lick', 'licki', 'licków'],
  simple: 'Lick to krótki, gotowy zwrot melodyczny, który muzycy uczą się na pamięć i wplatają w solówki.',
  more: 'Licki pochodzą z nagrań mistrzów – to jak popularne zwroty w języku. Ważne, żeby nie grać ich mechanicznie, tylko dopasować do akordów i rozwijać jak motyw.',
  example: 'Okrążenie tercji: F E♭ E nad C7.', piano: 'F4 E♭4 E4', play: 'seq',
  usage: 'W transkrypcji i budowaniu słownictwa jazzowego.', related: ['motyw', 'jezyk-bebopu'] });
T('nuta-docelowa', { pl: 'Nuta docelowa (target note)', en: 'Target note', cat: 'skale', match: ['nuta docelowa', 'nuty docelowe', 'dźwięk docelowy'], alias: ['target note', 'target notes'],
  simple: 'Nuta docelowa to dźwięk akordu – zwykle tercja lub septyma – w który celujesz na mocnej części taktu.',
  more: 'Nawet jeśli wokół grasz dźwięki spoza akordu, trafienie w nutę docelową na „raz” pokazuje harmonię. To kręgosłup gry „przez zmiany”: z F (septyma G7) schodzisz na E (tercja Cmaj7).',
  example: 'Tercje na „raz”: F nad Dm7, B nad G7, E nad Cmaj7.', piano: 'F4 B4 E4', play: 'seq',
  usage: 'W modułach 6 i 10, analizie improwizacji.', related: ['guide-tones', 'podejscie-chromatyczne', 'okrazenie'], lessons: [22, 23, 38] });
T('podejscie-chromatyczne', { pl: 'Podejście (approach note)', en: 'Approach note', cat: 'skale', match: ['podejście', 'podejście chromatyczne', 'dojście chromatyczne'], alias: ['approach note', 'approach notes'],
  simple: 'Podejście to dźwięk zagrany tuż przed nutą docelową, zwykle o półton niżej lub wyżej. Na chwilę zgrzyta, a potem rozwiązuje się na cel.',
  more: 'Najprostsze jest chromatyczne podejście od dołu: przed E grasz D♯ (E♭). Podejście gra się na słabej części taktu, a cel na mocnej. Połączenie podejścia z góry i z dołu to okrążenie.',
  example: 'E♭ → E nad Cmaj7.', piano: 'E♭4 E4', play: 'seq',
  usage: 'W lekcji „Podejście od dołu”, w liniach bebopowych i basie.', related: ['nuta-docelowa', 'okrazenie', 'chromatyka'], lessons: [23] });
T('okrazenie', { pl: 'Okrążenie (enclosure)', en: 'Enclosure', cat: 'skale', match: ['okrążenie', 'otoczenie'], alias: ['enclosure'],
  simple: 'Okrążenie to otoczenie nuty docelowej: najpierw grasz dźwięk nad nią, potem pod nią, a dopiero na końcu sam cel.',
  more: 'Typowo dźwięk z góry jest diatoniczny, a z dołu chromatyczny (F – E♭ – E wokół tercji C7). To jeden z najbardziej charakterystycznych gestów bebopu.',
  example: 'F – D♯ – E (okrążenie E).', piano: 'F4 D♯4 E4', play: 'seq',
  usage: 'W lekcji „Otoczenie tercji”.', related: ['podejscie-chromatyczne', 'nuta-docelowa', 'jezyk-bebopu'], lessons: [36] });
T('outside', { pl: 'Granie outside', en: 'Outside playing', cat: 'skale', match: ['granie outside', 'gra poza tonacją'], alias: ['outside', 'outside playing'],
  simple: 'Granie outside to celowe wychodzenie poza harmonię – grasz dźwięki, które „nie pasują”, a potem wracasz.',
  more: 'Najczęściej przesuwa się frazę o półton w górę lub w dół i wraca do tonacji (side-slipping). Działa tylko wtedy, gdy powrót jest wyraźny – napięcie i rozwiązanie w dużej skali.',
  example: 'Motyw w C, potem w D♭, powrót do C.', piano: 'C4 E4 G4 D♭4 F4 A♭4', play: 'seq',
  usage: 'W nowoczesnym jazzie; kontynuacja po skali alterowanej.', related: ['napiecie', 'chromatyka', 'skala-alterowana'] });
T('blue-note', { pl: 'Blue note', en: 'Blue note', abbr: ['♭3', '♭5', '♭7'], cat: 'skale', match: [], alias: ['blue note', 'blue notes'],
  simple: 'Blue note to „bluesowy” dźwięk obniżony o półton – najczęściej tercja (E♭ nad C) albo kwinta (G♭ nad C).',
  more: 'Zagrany nad akordem durowym celowo zgrzyta. W bluesie wokaliści i gitarzyści często podciągają go w stronę zwykłego dźwięku; na pianinie naśladuje się to szybkim przejściem ♭3 → 3.',
  example: 'E♭ → E nad C7.', piano: 'E♭4 E4', play: 'seq',
  usage: 'W lekcji „Blue note” i bluesie.', related: ['skala-bluesowa', 'blues', 'tercja-mala'], lessons: [25] });
T('jezyk-bebopu', { pl: 'Język bebopu', en: 'Bebop language', cat: 'style', match: ['język bebopu'],
  simple: 'Język bebopu to zestaw typowych zwrotów melodycznych bebopu: ósemkowe linie, okrążenia, podejścia chromatyczne i arpeggia prowadzące przez zmiany akordów.',
  more: 'Uczy się go jak języka – słuchając, transkrybując solówki Charliego Parkera czy Buda Powella i wplatając usłyszane zwroty we własne frazy. Moduł 10 wprowadza jego podstawowe elementy.',
  example: 'Okrążenie tercji + skala dominantowa bebop.', piano: 'F4 D♯4 E4 G4 B♭4', play: 'seq',
  usage: 'W module 10 i solówkach swingowych.', related: ['bebop', 'okrazenie', 'skale-bebopowe', 'lick'], lessons: [36, 37, 38] });
T('uklad-kwartowy', { pl: 'Układ kwartowy', en: 'Quartal voicing', cat: 'voicingi', match: ['układ kwartowy', 'kwarty', 'stosy kwart'], alias: ['quartal voicing', 'So What chord'],
  simple: 'Układ kwartowy to akord budowany co kwartę zamiast co tercję, np. D G C. Brzmi otwarcie i nowocześnie.',
  more: 'Taki akord nie ma wyraźnej tercji, więc nie mówi jasno „dur” czy „moll” – świetnie pasuje do utworów modalnych. Słynny „akord So What” to trzy kwarty i tercja wielka na górze.',
  example: 'D G C nad basem C (Cm11).', piano: 'C3 D4 G4 C5', play: 'both',
  usage: 'W modal jazzie, lekcji „Kwartowe płaszczyzny”.', related: ['kwarta-czysta', 'modal-jazz', 'undecyma'], lessons: [47] });
T('upper-structure', { pl: 'Upper structure', en: 'Upper structure triad', abbr: ['UST'], cat: 'voicingi', match: ['górna struktura'], alias: ['upper structure', 'upper structures'],
  simple: 'Upper structure to zwykły trójdźwięk grany prawą ręką nad szkieletem dominanty w lewej. Razem dają bogaty, alterowany akord.',
  more: 'Nad G7 (lewa: B i F) prawa gra E♭-dur (E♭ G B♭). Te dźwięki to ♭13, pryma i ♯9 akordu G7. Zamiast myśleć o pięciu alteracjach, myślisz o jednym prostym akordzie.',
  example: 'B F + E♭ G B♭ = G7alt.', piano: 'B3 F4 E♭5 G5 B♭5', play: 'both',
  usage: 'Nad dominantą w lekcji „Upper structure”.', related: ['alteracje', 'shell', 'trojdzwiek'], lessons: [45] });

// ───────────────────────── RYTM ─────────────────────────
T('puls', { pl: 'Puls', en: 'Pulse, beat', cat: 'rytm', match: ['puls', 'uderzenie'], alias: ['beat'],
  simple: 'Puls to równe uderzenia, które czujesz w muzyce i w które naturalnie stukasz nogą.',
  more: 'Puls jest podstawą rytmu: takty, synkopy i swing odnoszą się do niego. W jazzie perkusista zaznacza go hi-hatem na 2 i 4, a basista ćwierćnutami (walking bass).',
  example: 'Raz, dwa, trzy, cztery – równo.', piano: 'C5 C5 C5 C5', play: 'seq',
  usage: 'W lekcjach rytmu, kalibracji i jam session.', related: ['tempo', 'takt', 'metrum'], lessons: [24, 27] });
T('tempo', { pl: 'Tempo', en: 'Tempo', cat: 'rytm', match: ['tempo'],
  simple: 'Tempo to prędkość pulsu – jak szybko lub wolno gra się utwór.',
  more: 'Mierzy się je w uderzeniach na minutę (BPM). Ballada to ok. 60–80 BPM, średni swing 120–160, szybki bebop ponad 240. Ćwicz najpierw wolno, a tempo podnoś stopniowo.',
  example: '120 BPM = dwa uderzenia na sekundę.', piano: 'C5 C5 C5 C5', play: 'seq',
  usage: 'W ustawieniach BPM lekcji i jam session.', related: ['bpm', 'puls'] });
T('bpm', { pl: 'BPM', en: 'Beats per minute', abbr: ['BPM'], cat: 'rytm', match: [], alias: ['BPM'],
  simple: 'BPM to liczba uderzeń pulsu na minutę. 60 BPM = jedno uderzenie na sekundę.',
  more: 'To ta sama jednostka co w DAW. Przy swingu szybkie tempa (powyżej ok. 220 BPM) sprawiają, że ósemki stają się prawie równe.',
  example: '90 BPM w kalibracji rytmu.', piano: 'C5 C5 C5', play: 'seq',
  usage: 'W polu BPM w lekcjach i jam session.', related: ['tempo', 'puls'] });
T('metrum', { pl: 'Metrum', en: 'Meter, time signature', abbr: ['4/4', '3/4'], cat: 'rytm', match: ['metrum'], alias: ['4/4', '3/4'],
  simple: 'Metrum mówi, ile uderzeń jest w takcie i które są mocne. Najczęściej w jazzie: 4/4, czyli cztery ćwierćnuty w takcie.',
  more: 'W 4/4 mocne są 1 i 3, ale w jazzie akcentuje się 2 i 4 (hi-hat, klaskanie). Walc ma metrum 3/4.',
  example: '4/4: RAZ dwa TRZY cztery.', piano: 'C5 C5 C5 C5', play: 'seq',
  usage: 'Wszystkie podkłady w aplikacji są w 4/4.', related: ['takt', 'puls'] });
T('takt', { pl: 'Takt', en: 'Bar, measure', cat: 'rytm', match: ['takt'], alias: ['bar'],
  simple: 'Takt to grupa uderzeń pulsu – w 4/4 cztery. Utwory liczy się w taktach: blues ma 12 taktów.',
  more: 'Kreska taktowa oddziela takty w zapisie. Akordy zmieniają się zwykle na początku taktu („na raz”). „Linia przez kreskę” to melodia, która nie urywa się na granicy taktu.',
  example: 'Raz-dwa-trzy-cztery | raz-dwa-trzy-cztery.', piano: 'C5 G4 G4 G4', play: 'seq',
  usage: 'W jam session (licznik taktów) i lekcjach formy.', related: ['metrum', 'forma', 'chorus'], lessons: [26] });
T('wartosci-rytmiczne', { pl: 'Wartości rytmiczne', en: 'Note values', abbr: ['ćwierćnuta', 'ósemka'], cat: 'rytm', match: ['wartości rytmiczne', 'ósemka', 'ćwierćnuta', 'półnuta', 'całanuta'],
  simple: 'Wartości rytmiczne mówią, jak długo trwa dźwięk: całanuta, półnuta, ćwierćnuta, ósemka…',
  more: 'W 4/4 ćwierćnuta trwa jedno uderzenie, ósemka pół uderzenia, półnuta dwa. Ósemki liczy się „raz i dwa i”. W swingu pary ósemek grane są nierówno.',
  example: 'Dwie ósemki = jedna ćwierćnuta.', piano: 'C5 C5 C5 C5', play: 'seq',
  usage: 'W lekcjach rytmu i analizie nagrań.', related: ['swing', 'triola', 'takt'], lessons: [24] });
T('triola', { pl: 'Triola', en: 'Triplet', cat: 'rytm', match: ['triola', 'triolowy'], alias: ['triplet'],
  simple: 'Triola to podział uderzenia na trzy równe części zamiast na dwie.',
  more: 'Swing opiera się na trioli: z trzech części uderzenia pierwsza ósemka zajmuje dwie, druga jedną – stąd proporcja ok. 2:1. Mówi się wtedy o ósemkach „triolowych”.',
  example: 'Raz-i-a, dwa-i-a.', piano: 'C5 C5 C5', play: 'seq',
  usage: 'Przy zrozumieniu swingu i suwaka „Swing” w jamie.', related: ['swing', 'wartosci-rytmiczne'], lessons: [24] });
T('synkopa', { pl: 'Synkopa', en: 'Syncopation', cat: 'rytm', match: ['synkopa', 'synkopowany'], alias: ['syncopation'],
  simple: 'Synkopa to akcent między uderzeniami pulsu, np. na „i” po „raz”. Muzyka nagle „wpada” w nieoczekiwanym miejscu.',
  more: 'Synkopy napędzają swing, funk i latin. W akompaniamencie jazzowym typowe są akordy na „dwa i” lub „cztery i”, przeciągnięte przez następne uderzenie.',
  example: 'Akord na „i” po 1 i na 3.', piano: 'E3 B♭3', play: 'chord',
  usage: 'W lekcji „Synkopa w lewej” i compingu.', related: ['offbeat', 'comping', 'swing'], lessons: [27] });
T('swing', { pl: 'Swing', en: 'Swing', cat: 'rytm', match: ['swing', 'swingowy', 'swingować'],
  simple: 'Swing to sposób grania ósemek nierówno: pierwsza dłuższa, druga krótsza – „DAaa-da, DAaa-da”. Daje jazzowi charakterystyczne kołysanie.',
  more: 'Proporcja zależy od tempa i stylu: w średnich tempach ok. 2:1 (triolowo), w szybkich ósemki stają się prawie równe. Swing to także styl muzyki big bandów lat 30. i 40.',
  example: 'Ósemki 2:1 z klikiem na 2 i 4.', piano: 'C5 E♭5 C5 E♭5', play: 'seq',
  usage: 'W lekcji „Długa i krótka” i suwaku Swing w jamie.', related: ['straight', 'triola', 'shuffle'], lessons: [24] });
T('straight', { pl: 'Straight (równe ósemki)', en: 'Straight eighths', cat: 'rytm', match: ['równe ósemki'], alias: ['straight'],
  simple: 'Straight to granie ósemek równo, bez swingowego kołysania.',
  more: 'Równe ósemki obowiązują w bossa novie, latin, rocku i części nowoczesnego jazzu. W jam session „Dorian • vamp” gra równo; suwak Swing w pozycji „równo” daje straight.',
  example: 'Raz-i-dwa-i równo jak w metronomie.', piano: 'C5 C5 C5 C5', play: 'seq',
  usage: 'W vampie doryckim i bossa novie.', related: ['swing', 'bossa-nova'] });
T('shuffle', { pl: 'Shuffle', en: 'Shuffle', cat: 'rytm', match: [], alias: ['shuffle'],
  simple: 'Shuffle to rytm oparty na triolowych, „podskakujących” ósemkach, typowy dla bluesa i rock’n’rolla.',
  more: 'Proporcja ósemek jest podobna do swingu (2:1), ale akcent i charakter są cięższe, bardziej taneczne, często z wyraźnym rytmem w lewej ręce.',
  example: 'Bluesowy riff lewej ręki na triolach.', piano: 'C3 E3 C3 E3', play: 'seq',
  usage: 'W bluesie i boogie-woogie.', related: ['swing', 'blues', 'triola'] });
T('groove', { pl: 'Groove', en: 'Groove', cat: 'rytm', match: [], alias: ['groove', 'groove’ach', 'groove’y'],
  simple: 'Groove to rytmiczne „czucie” utworu – sposób, w jaki sekcja rytmiczna gra razem, że chce się kiwać głową.',
  more: 'Na groove składa się tempo, podział (swing czy równo), akcenty i drobne przesunięcia względem pulsu (np. granie lekko „za bitem” – laid back). Aplikacja mierzy te przesunięcia w nagraniu.',
  example: 'Vamp Cm7 z równym rytmem i basem.', piano: 'C3 E♭4 B♭4', play: 'chord',
  usage: 'W jam session i analizie pulsu.', related: ['puls', 'swing', 'synkopa'] });
T('offbeat', { pl: 'Offbeat (słaba część)', en: 'Offbeat', cat: 'rytm', match: ['słaba część taktu', 'słaba część'], alias: ['offbeat'],
  simple: 'Offbeat to miejsce między uderzeniami pulsu – „i” w liczeniu „raz i dwa i”.',
  more: 'Podejścia chromatyczne gra się zwykle na offbeat, a cel na mocnym uderzeniu. Akcenty na offbeatach tworzą synkopy.',
  example: 'Podejście na „cztery i”, cel na „raz”.', piano: 'D♯4 E4', play: 'seq',
  usage: 'W lekcjach podejść i synkop.', related: ['synkopa', 'puls'], lessons: [23, 27] });
T('polirytmia', { pl: 'Polirytmia', en: 'Polyrhythm', cat: 'rytm', match: ['polirytmia'], alias: ['polyrhythm'],
  simple: 'Polirytmia to jednoczesne granie dwóch różnych podziałów, np. trzech uderzeń w czasie dwóch.',
  more: 'W jazzie częsty jest podział 3 na 4: motyw z trzech ósemek powtarzany nad pulsem 4/4 przesuwa akcenty i daje efekt „przewracania” rytmu (hemiola).',
  example: 'Motyw z 3 ósemek powtarzany w takcie 4/4.', piano: 'C4 E4 G4 C4 E4 G4', play: 'seq',
  usage: 'W rozwijaniu motywów w solo.', related: ['synkopa', 'motyw'] });
T('metronom', { pl: 'Metronom', en: 'Metronome, click', cat: 'rytm', match: ['metronom'],
  simple: 'Metronom to urządzenie (lub funkcja aplikacji), które wybija równy puls w wybranym tempie.',
  more: 'W jazzie ćwiczy się z klikiem na 2 i 4, żeby poczuć swingowy akcent. Aplikacja ma metronom w jamie, swobodnej grze, lekcjach rytmu i kalibracji.',
  example: 'Klik co ćwierćnutę przy 90 BPM.', piano: 'C6 G5 G5 G5', play: 'seq',
  usage: 'W jamie, lekcjach rytmu i kalibracji.', related: ['puls', 'tempo', 'bpm'], lessons: [24, 27] });

// ───────────────────────── JAZZ I STYLE ─────────────────────────
const ST = (id, pl, en, simple, more, example, usage, related, lessons = [], extra = {}) =>
  T(id, { pl, en, cat: 'style', match: [pl.toLowerCase()], simple, more, example, usage, related, lessons, piano: extra.piano || '', play: extra.play || 'chord', ...extra });
ST('jazz', 'Jazz', 'Jazz', 'Jazz to muzyka, która narodziła się na początku XX wieku w Nowym Orleanie, łącząc bluesa, ragtime i tradycje afroamerykańskie. Jej sercem są improwizacja i swing.',
  'Jazz ma wiele odmian – od swingu big bandów przez bebop, cool, hard bop, modal, fusion po współczesne. Wspólne są: improwizacja, bogata harmonia (akordy septymowe i rozszerzenia) oraz rytmiczna elastyczność.',
  'Standard grany przez trio: temat – solówki – temat.', 'Cały kurs dotyczy harmonii i improwizacji jazzowej.', ['swing', 'improwizacja', 'standard'], [], { match: ['jazz', 'jazzowy'], piano: 'C3 E4 B4 D5' });
ST('blues', 'Blues', 'Blues', 'Słowo „blues” ma dwa znaczenia: gatunek muzyczny (melancholijna muzyka afroamerykańska z Południa USA) oraz formę harmoniczną – najczęściej 12 taktów na trzech akordach.',
  'Jako gatunek blues dał początek jazzowi, rockowi i soulowi. Jako forma pojawia się w setkach standardów jazzowych („Blue Monk”, „Now’s the Time”) – grają ją muzycy niezależnie od stylu. W bluesie akordy 7 są stabilne, nie muszą się rozwiązywać.',
  'Blues w C: C7 | F7 | C7 | C7 | F7 | F7 | C7 | C7 | G7 | F7 | C7 | G7.', 'W module 7 i jam session „Blues • 12 taktów”.', ['forma-bluesowa', 'skala-bluesowa', 'blue-note'], [25, 26], { piano: 'C3 E4 B♭4' });
ST('forma-bluesowa', 'Forma bluesowa', '12-bar blues form', 'Forma bluesowa to 12 taktów na akordach I7, IV7 i V7, w ustalonej kolejności. Po 12 taktach zaczynasz od nowa.',
  'Takty 1–4: I7 (czasem IV7 w takcie 2), 5–6: IV7, 7–8: I7, 9: V7, 10: IV7, 11–12: I7 i V7 (turnaround). Jazzowe wersje dodają ii–V i dominanty wtrącone.',
  'C7 przez 4 takty, F7 przez 2, C7 przez 2, G7, F7, C7, G7.', 'W lekcji „Blues w 12 taktach” i jamie.', ['blues', 'forma', 'chorus'], [26], { match: ['forma bluesowa', 'blues w 12 taktach', '12-taktowy blues', 'forma 12-taktowa'], piano: 'F3 E♭4 A4' });
ST('bebop', 'Bebop', 'Bebop', 'Bebop to styl jazzu z lat 40. XX wieku: szybkie tempa, gęste ósemkowe linie, skomplikowana harmonia i wirtuozowska improwizacja.',
  'Twórcy: Charlie Parker, Dizzy Gillespie, Thelonious Monk, Bud Powell. Bebop wprowadził język, którym jazz posługuje się do dziś: okrążenia, podejścia chromatyczne, skale bebopowe, substytuty trytonowe.',
  'Linia ósemkowa przez ii–V–I z okrążeniem tercji.', 'W module 10.', ['jezyk-bebopu', 'skale-bebopowe', 'hard-bop'], [36, 37, 38], { play: 'seq', piano: 'D4 F4 A4 C5 B4 A4 G4 F4 E4' });
ST('hard-bop', 'Hard bop', 'Hard bop', 'Hard bop to styl z lat 50. i 60.: bebop z mocniejszym wpływem bluesa, gospel i soulu, bardziej „ziemisty” i rytmiczny.',
  'Przedstawiciele: Art Blakey i Jazz Messengers, Horace Silver, Cannonball Adderley, Lee Morgan. Charakterystyczne są bluesowe tematy, mocny groove i proste, chwytliwe riffy.',
  'Bluesowy temat z mocnym backbeatem.', 'Jako kontekst dla lekcji bluesa i swingu.', ['bebop', 'blues', 'jazz'], [], { piano: 'F3 E♭4 A4' });
ST('cool-jazz', 'Cool jazz', 'Cool jazz', 'Cool jazz to spokojniejsza odpowiedź na bebop z przełomu lat 40. i 50.: łagodne brzmienie, umiarkowane tempa, przejrzyste aranżacje.',
  'Kojarzony z albumem „Birth of the Cool” Milesa Davisa, Chetem Bakerem, Gerrym Mulliganem i Dave’em Brubeckiem. Ceni elegancję, przestrzeń i melodyjną improwizację.',
  'Ballada w średnim tempie z miękkimi voicingami.', 'Jako kontekst dla pracy nad brzmieniem i pauzami.', ['jazz', 'modal-jazz'], [], { piano: 'D3 F4 A4 C5 E5' });
ST('modal-jazz', 'Modal jazz', 'Modal jazz', 'Modal jazz to styl, w którym zamiast szybkich zmian akordów długo trwa jedna skala (tryb), np. 16 taktów skali doryckiej.',
  'Przełomem był album „Kind of Blue” Milesa Davisa (1959) z utworem „So What”. Pianiści (Bill Evans, McCoy Tyner) używali układów kwartowych, a soliści rozwijali motywy zamiast grać „przez zmiany”.',
  'Vamp Dm7 przez wiele taktów.', 'W lekcjach „Dorycki motyw” i „Kwartowe płaszczyzny”, jam „Dorian • vamp”.', ['skale-modalne', 'skala-dorycka', 'uklad-kwartowy'], [39, 47], { piano: 'D3 E4 A4 D5' });
ST('bossa-nova', 'Bossa nova', 'Bossa nova', 'Bossa nova to brazylijski styl z końca lat 50.: łagodny, z równymi ósemkami i charakterystycznym synkopowanym rytmem gitary.',
  'Twórcy: Antônio Carlos Jobim, João Gilberto. Harmonia jest jazzowa (maj7, m7, 7♭9), rytm – oparty na sambie, ale cichszy i intymniejszy. „The Girl from Ipanema” to standard bossa novy.',
  'Cmaj7 – D7 – Dm7 – G7 z rytmem bossa.', 'Jako kontekst dla akordów maj7 i równych ósemek.', ['straight', 'akord-maj7', 'jazz'], [], { piano: 'C3 E4 G4 B4' });
ST('fusion', 'Jazz fusion', 'Jazz fusion', 'Jazz fusion to połączenie jazzu z rockiem i funkiem z przełomu lat 60. i 70.: elektryczne instrumenty, mocny groove, złożona harmonia.',
  'Ikony: Miles Davis („Bitches Brew”), Herbie Hancock („Head Hunters”), Weather Report, Chick Corea. Typowe są brzmienia elektrycznego pianina Rhodes, akordy sus i kwartowe.',
  'Vamp na Rhodesie z akordem 9sus4.', 'Kontekst dla brzmienia Rhodes i akordów sus.', ['jazz', 'neo-soul', 'sus'], [], { match: ['jazz fusion', 'fusion'], piano: 'G3 C4 F4 A4' });
ST('neo-soul', 'Neo soul', 'Neo soul', 'Neo soul to współczesny styl z lat 90., łączący soul, R&B, hip-hop i jazzową harmonię.',
  'D’Angelo, Erykah Badu, Robert Glasper. Charakterystyczne są akordy m9, maj9, 9sus4, przesunięcia rytmiczne „za bitem” i miękkie brzmienie Rhodesa.',
  'Dm9 – G13 grane leniwie, za pulsem.', 'Kontekst dla rozszerzeń i groove’u.', ['groove', 'akord-9', 'fusion'], [], { match: ['neo soul', 'neo-soul'], piano: 'F3 E4 A4 C5' });
ST('standard', 'Standard jazzowy', 'Jazz standard', 'Standard jazzowy to utwór, który zna większość jazzmanów i gra na jam session – często piosenka z musicali lat 20.–50. albo kompozycja jazzowa.',
  'Przykłady: „Autumn Leaves”, „All the Things You Are”, „Blue Bossa”, „Take the A Train”. Standardy zbiera się w śpiewnikach („Real Book”). Większość ma formę AABA lub ABAC po 32 takty.',
  '„Autumn Leaves” w formie AABC.', 'Dalszy krok po kursie – granie standardów.', ['aaba', 'chorus', 'jam-session'], [], { match: ['standard jazzowy', 'standard', 'standardy'], piano: 'C3 E4 B4' });
ST('aaba', 'Forma AABA', 'AABA form', 'AABA to forma z czterech części po 8 taktów: temat A, powtórzony A, mostek B (inny materiał) i powrót A.',
  'Daje 32 takty na jeden chorus. Mostek (bridge) zwykle przechodzi do innej tonacji, a ostatnie A wraca do domu. Tak zbudowane są m.in. „I Got Rhythm” i „Satin Doll”.',
  'A (8) – A (8) – B (8) – A (8).', 'Przy graniu standardów.', ['forma', 'chorus', 'standard'], [], { match: ['forma AABA'], alias: ['AABA'], piano: 'C3 E4 B4' });
ST('forma', 'Forma utworu', 'Form', 'Forma to plan utworu: z jakich części się składa, ile mają taktów i w jakiej kolejności się powtarzają.',
  'Najczęstsze formy jazzowe to 12-taktowy blues i 32-taktowa AABA. Jeden obieg formy to chorus. Znajomość formy pozwala nie zgubić się w solo.',
  '„Nocna zmiana”: 8 taktów.', 'W lekcjach bluesa, turnaroundu i finale.', ['chorus', 'forma-bluesowa', 'aaba'], [26, 51], { match: ['forma', 'forma utworu'], piano: 'C3 E4 B4' });
ST('chorus', 'Chorus', 'Chorus', 'W jazzie chorus to jeden pełny obieg formy utworu, np. 12 taktów bluesa. Solista gra zwykle kilka chorusów.',
  'To inne znaczenie niż „refren” w muzyce pop. Mówi się: „zagram trzy chorusy”, czyli trzy razy całą formę. W finale kursu nagrywasz trzy chorusy „Nocnej zmiany”.',
  '3 chorusy bluesa = 36 taktów.', 'W jam session i finale praktycznym.', ['forma', 'jam-session', 'improwizacja'], [51], { match: ['chorus', 'obieg'], piano: 'C3 E4 B4' });
ST('jam-session', 'Jam session', 'Jam session', 'Jam session to wspólne, niezaplanowane granie muzyków – zwykle standardów albo bluesa, z kolejnymi solówkami.',
  'Ktoś podaje tytuł i tonację, zespół gra temat, potem każdy improwizuje kilka chorusów, na koniec wraca temat. W aplikacji tryb „Jam session” symuluje zespół: bas, perkusję i akordy.',
  'Blues w F z kolejnymi solówkami.', 'Zakładka „Jam session” w aplikacji.', ['chorus', 'standard', 'improwizacja'], [], { match: ['jam session', 'jam'], alias: ['jam session'], piano: 'F3 E♭4 A4' });
ST('pytanie-odpowiedz', 'Pytanie i odpowiedź', 'Call and response', 'Pytanie i odpowiedź to dwie frazy, z których druga odpowiada na pierwszą – podobnie jak w rozmowie.',
  'Ten zwyczaj pochodzi z muzyki afroamerykańskiej (gospel, work songs, blues). Odpowiedź może powtarzać rytm pytania, ale kończyć się niżej lub na innej nucie.',
  'C E G (pytanie) – pauza – A G E (odpowiedź).', 'W lekcji „Pytanie i odpowiedź” i bluesie.', ['fraza', 'motyw', 'blues'], [20], { match: ['pytanie i odpowiedź'], alias: ['call and response'], piano: 'C4 E4 G4 A4 G4 E4', play: 'seq' });
ST('vamp', 'Vamp', 'Vamp', 'Vamp to krótka, powtarzana w kółko figura – jeden lub dwa akordy grane przez wiele taktów.',
  'Vampy są podstawą utworów modalnych, intro i zakończeń. Dają soliście przestrzeń do rozwijania motywów, bo harmonia się nie zmienia.',
  'Cm7 przez 4 takty w jamie „Dorian • vamp”.', 'W jam session „Dorian • vamp”.', ['modal-jazz', 'skala-dorycka'], [39, 47], { alias: ['vamp'], match: [], piano: 'C3 E♭4 B♭4' });

// ───────────────────────── pojęcia ogólne i terminy aplikacji ─────────────────────────
T('septyma', { pl: 'Septyma', en: 'Seventh (interval)', abbr: ['7'], cat: 'interwaly', match: ['septyma'],
  simple: 'Septyma to interwał od pierwszego do siódmego dźwięku, licząc nazwy nut (C, D, E, F, G, A, B – siódme jest B). Bywa wielka (11 półtonów) albo mała (10 półtonów).',
  more: 'Uwaga na dwa znaczenia: septyma to odległość między dwoma dźwiękami, a „akord septymowy” to cały akord, który ją zawiera. W Cmaj7 jest septyma wielka (C–B), w C7 i Cm7 – mała (C–B♭). Cyfra 7 w symbolu akordu nie oznacza siedmiu klawiszy.',
  example: 'C–B (wielka) i C–B♭ (mała).', piano: 'C4 B4', compare: 'C4 B♭4', play: 'both',
  usage: 'W każdym czterodźwięku jazzowym.', related: ['septyma-wielka', 'septyma-mala', 'akord-septymowy', 'interwal'], lessons: [8, 9] });
T('tercja', { pl: 'Tercja', en: 'Third (interval)', abbr: ['3', '♭3'], cat: 'interwaly', match: ['tercja'],
  simple: 'Tercja to interwał od pierwszego do trzeciego dźwięku, licząc nazwy nut (C, D, E – trzecie jest E). Bywa wielka (4 półtony) albo mała (3 półtony).',
  more: 'W akordzie tercja to drugi składnik nad prymą. To ona decyduje, czy akord jest durowy (tercja wielka), czy molowy (mała). Dlatego tercję zawsze zostawia się w jazzowych voicingach.',
  example: 'C–E (wielka), C–E♭ (mała).', piano: 'C4 E4', compare: 'C4 E♭4', play: 'both',
  usage: 'W każdym akordzie i jako nuta docelowa w solo.', related: ['tercja-wielka', 'tercja-mala', 'guide-tones'], lessons: [2, 22] });
T('sekunda', { pl: 'Sekunda', en: 'Second (interval)', abbr: ['2'], cat: 'interwaly', match: [],
  simple: 'Sekunda to interwał między dwoma sąsiednimi nazwami nut, np. C–D. Mała ma 1 półton, wielka 2.',
  more: 'Sekunda to krok w melodii. Ta sama sekunda przeniesiona o oktawę wyżej nazywa się noną (9) – stąd nazwy akordów maj9, m9.',
  example: 'E–F (mała), C–D (wielka).', piano: 'C4 D4', compare: 'E4 F4', play: 'both',
  usage: 'W melodiach krokowych i jako nona w akordach.', related: ['sekunda-mala', 'sekunda-wielka', 'nona'] });
T('seksta', { pl: 'Seksta', en: 'Sixth (interval)', abbr: ['6', '♭6'], cat: 'interwaly', match: ['seksta'],
  simple: 'Seksta to interwał od pierwszego do szóstego dźwięku, licząc nazwy nut (C … A). Wielka ma 9 półtonów, mała 8.',
  more: 'Seksta wielka dodana do trójdźwięku tworzy akord 6 (C6). Oktawę wyżej ten sam dźwięk nazywa się tercdecymą (13).',
  example: 'C–A (wielka), C–A♭ (mała).', piano: 'C4 A4', compare: 'C4 A♭4', play: 'both',
  usage: 'W akordach 6, 6/9 i 13, w skali doryckiej.', related: ['seksta-wielka', 'seksta-mala', 'tercdecyma'] });
T('transpozycja', { pl: 'Transpozycja', en: 'Transposition', cat: 'podstawy', match: ['transpozycja', 'transponować', 'inna tonacja'],
  simple: 'Transpozycja to przeniesienie melodii lub akordów do innej tonacji. Odległości między dźwiękami zostają te same, zmieniają się klawisze.',
  more: 'Jeśli rozumiesz akord przez interwały (pryma + 4 półtony + 3 półtony…), zagrasz go od każdej nuty. Dlatego każda lekcja kończy się sprawdzianem w innej tonacji.',
  example: 'Dm7 – G7 – Cmaj7 w F-dur to Gm7 – C7 – Fmaj7.', piano: 'G3 B♭3 D4 F4', play: 'chord',
  usage: 'W etapie „Sprawdź się” każdej lekcji.', related: ['tonacja', 'interwal'] });
T('dysonans', { pl: 'Dysonans i konsonans', en: 'Dissonance and consonance', cat: 'harmonia', match: ['dysonans', 'konsonans', 'zgrzyt'],
  simple: 'Konsonans brzmi spokojnie i stabilnie (np. kwinta, tercja). Dysonans brzmi ostro i chce się rozwiązać (np. półton, tryton).',
  more: 'To nie jest podział na „ładne” i „brzydkie”. Dysonanse dają muzyce ruch i napięcie – jazz używa ich celowo: septymy, nony, alteracje, blue notes. Ważne jest, dokąd dysonans prowadzi.',
  example: 'C + D♭ razem (dysonans) → C + C (konsonans).', piano: 'C4 D♭4', compare: 'C4 G4', play: 'both',
  usage: 'W podejściach chromatycznych, alteracjach i bluesie.', related: ['napiecie', 'rozwiazanie', 'tryton'] });
T('rejestr', { pl: 'Rejestr', en: 'Register', cat: 'podstawy', match: ['rejestr'],
  simple: 'Rejestr to obszar wysokości na klawiaturze: niski, średni albo wysoki.',
  more: 'Ten sam akord brzmi różnie w różnych rejestrach: nisko może być mętny, wysoko – cienki. Dlatego wybiera się voicing, który zostaje w średnim rejestrze (mniej więcej od C3 do C5).',
  example: 'Cmaj7 od C2 (mętnie) i od C4 (czysto).', piano: 'C2 E2 G2 B2', compare: 'C4 E4 G4 B4', play: 'both',
  usage: 'Przy wyborze układów A i B bez prymy.', related: ['voicing', 'oktawa'], lessons: [30] });
T('dynamika', { pl: 'Dynamika', en: 'Dynamics, velocity', abbr: ['p', 'f', 'velocity'], cat: 'podstawy', match: ['dynamika', 'głośność', 'akcent'], alias: ['velocity'],
  simple: 'Dynamika to głośność grania – od cichego (piano, p) do głośnego (forte, f).',
  more: 'Klawiatura MIDI mierzy siłę uderzenia (velocity, 1–127), a aplikacja przekłada ją na głośność i barwę fortepianu. Wyraźna melodia na górze i cichsze akordy pod nią to podstawa gry dwiema rękami.',
  example: 'Melodia mocniej, akompaniament ciszej.', piano: 'C4 E4 G4', play: 'chord',
  usage: 'W lekcji „Melodia na górze” i nagraniach MIDI.', related: ['midi', 'voicing'], lessons: [49] });
T('pauza', { pl: 'Pauza', en: 'Rest', cat: 'rytm', match: ['pauza', 'cisza'], alias: ['rest'],
  simple: 'Pauza to celowa cisza w muzyce – moment, w którym nic nie grasz.',
  more: 'W improwizacji pauza jest równie ważna jak nuty: oddziela frazy, daje słuchaczowi czas i pozwala zespołowi odpowiedzieć. Aplikacja w analizie nagrań podpowiada, gdy brakuje oddechu.',
  example: 'Takt grania, takt ciszy.', piano: 'C4 E4 G4', play: 'seq',
  usage: 'W lekcji „Pytanie i odpowiedź” i analizie nagrań.', related: ['fraza', 'motyw'], lessons: [20] });
T('akord-przejsciowy', { pl: 'Akord przejściowy', en: 'Passing chord', cat: 'harmonia', match: ['akord przejściowy', 'łącznik', 'zmniejszony łącznik'], alias: ['passing chord'],
  simple: 'Akord przejściowy to krótki akord wstawiony między dwa inne, żeby połączenie było płynniejsze – zwykle bas idzie wtedy półtonami.',
  more: 'Najczęściej to akord zmniejszony septymowy: C6 – C♯°7 – Dm7. C♯°7 działa jak dominanta A7♭9 bez prymy, prowadząc do Dm7.',
  example: 'C6 – C♯°7 – Dm7.', piano: 'C♯4 E4 G4 B♭4', play: 'chord',
  usage: 'W lekcji „Zmniejszony łącznik” i reharmonizacji.', related: ['akord-zmniejszony-septymowy', 'reharmonizacja', 'chromatyka'], lessons: [42] });
T('midi', { pl: 'Klawiatura MIDI', en: 'MIDI keyboard', abbr: ['MIDI'], cat: 'voicingi', match: ['klawiatura MIDI'], alias: ['MIDI'],
  simple: 'Klawiatura MIDI nie wydaje własnego dźwięku – wysyła do komputera informację, który klawisz naciskasz i jak mocno. Dźwięk tworzy aplikacja.',
  more: 'MIDI przesyła komunikaty Note On (naciśnięcie, z siłą 1–127), Note Off (puszczenie) i sterujące, np. pedał (CC64). Dzięki temu aplikacja wie dokładnie, co grasz, i może to ocenić.',
  example: 'Naciśnięcie C4 z siłą 90 → komunikat Note On 60, 90.', piano: 'C4', play: 'seq',
  usage: 'Podstawowe wejście aplikacji; ustawienia w „Audio i MIDI”.', related: ['dynamika', 'pedal-sustain'] });
T('rhodes', { pl: 'Pianino elektryczne Rhodes', en: 'Rhodes electric piano', cat: 'style', match: ['pianino elektryczne', 'elektryczne pianino'], alias: ['Rhodes'],
  simple: 'Rhodes to elektryczne pianino z lat 60. i 70. o ciepłym, dzwoniącym brzmieniu, typowe dla fusion, soulu i neo-soulu.',
  more: 'Zamiast strun ma metalowe sztabki (tines), które drgają po uderzeniu młoteczka i są zbierane przetwornikiem. W Blue Hour brzmienie Rhodes jest syntezą FM, która naśladuje ten charakter – to nie są nagrania prawdziwego instrumentu.',
  example: 'Akord Dm9 na Rhodesie.', piano: 'D3 F4 A4 C5 E5', play: 'chord',
  usage: 'Brzmienie „Rhodes (synteza FM)” w aplikacji.', related: ['fusion', 'neo-soul'] });

// dopasowanie form ogólnych (np. samo „kwinta” → kwinta czysta)
const addMatch = (id, ...m) => TERMS.find(t => t.id === id).match.push(...m);
addMatch('kwinta-czysta', 'kwinta');
addMatch('kwarta-czysta', 'kwarta');
addMatch('nona', 'nona mała', 'nona wielka');



// ───────── prostsze definicje (pierwsze zdanie w okienku i w dymku po najechaniu) ─────────
// Zasada: najpierw co słyszysz albo co robisz na klawiaturze, konkretne klawisze, bez nowych trudnych słów.
const SIMPLE = {
  'interwal': 'Interwał to odległość między dwoma dźwiękami – na ile klawiszy są od siebie oddalone.',
  'tonacja': 'Tonacja mówi, który dźwięk jest „domem” utworu i których klawiszy utwór głównie używa. W C-dur domem jest C, a używasz białych klawiszy.',
  'gama': 'Gama to dźwięki tonacji zagrane po kolei, od domu do tego samego dźwięku wyżej. Gama C-dur: C D E F G A B C.',
  'skala': 'Skala to zestaw dźwięków, z których wybierasz nuty do melodii – jak paleta kolorów.',
  'chromatyka': 'Chromatyka to granie klawiszy po kolei, jeden za drugim, razem z czarnymi – także tymi, które nie należą do tonacji.',
  'diatonika': 'Dźwięki diatoniczne to te, które należą do tonacji. W C-dur to same białe klawisze.',
  'pryma': 'Pryma to dźwięk, od którego akord ma nazwę. W akordzie C to C, w akordzie Dm to D.',
  'bas': 'Bas to najniższy dźwięk, który grasz – zwykle lewą ręką.',
  'tryton': 'Tryton to odległość sześciu klawiszy (pół oktawy), np. C i F♯. Brzmi niespokojnie, jakby chciał się gdzieś przesunąć.',
  'septyma-mala': 'Septyma mała to dziesięć półtonów, np. C–B♭: dźwięk o dwa klawisze niżej niż C oktawę wyżej.',
  'septyma-wielka': 'Septyma wielka to jedenaście półtonów, np. C–B: dźwięk tuż pod C oktawę wyżej, o jeden klawisz niżej.',
  'akord': 'Akord to kilka dźwięków zagranych naraz. Najprostszy ma trzy dźwięki, np. C E G.',
  'trojdzwiek': 'Trójdźwięk to akord z trzech dźwięków, ułożonych co drugi biały klawisz, np. C E G.',
  'czterodzwiek': 'Czterodźwięk to akord z czterech dźwięków – zwykły akord z jeszcze jednym dźwiękiem na górze, np. C E G B.',
  'akord-durowy': 'Akord durowy brzmi jasno i pogodnie. Przykład: C E G. Od dolnego dźwięku liczysz 4 klawisze w górę, potem jeszcze 3.',
  'akord-molowy': 'Akord molowy brzmi ciemniej, trochę smutno. Przykład: C E♭ G – jak C-dur, tylko środkowy dźwięk jest o klawisz niżej.',
  'akord-zwiekszony': 'Akord zwiększony brzmi niepewnie, jakby wisiał w powietrzu. Przykład: C E G♯ – jak C-dur, tylko górny dźwięk o klawisz wyżej.',
  'akord-zmniejszony': 'Akord zmniejszony brzmi ciasno i niespokojnie. Przykład: C E♭ G♭ – każdy dźwięk o 3 klawisze wyżej od poprzedniego.',
  'akord-polzmniejszony': 'Akord półzmniejszony (Cø7) to ciemny, niespokojny akord z czterech dźwięków: C E♭ G♭ B♭. Często stoi przed dominantą w tonacjach molowych.',
  'akord-zmniejszony-septymowy': 'Akord zmniejszony septymowy (C°7) to cztery dźwięki w równych odstępach co 3 klawisze: C E♭ G♭ A. Brzmi bardzo niespokojnie, „filmowo”.',
  'akord-septymowy': 'Akord septymowy to akord z czterech dźwięków: zwykły akord plus jeszcze jeden dźwięk na górze. To podstawowe brzmienie jazzu.',
  'akord-dominantowy': 'Akord dominantowy (np. G7 = G B D F) jest pełen napięcia i „chce” przejść do innego akordu – najczęściej do domu (G7 → C).',
  'akord-maj7': 'Akord maj7 (np. Cmaj7 = C E G B) brzmi spokojnie, miękko i marzycielsko. To akord C-dur z dodanym B na górze.',
  'akord-m7': 'Akord m7 (np. Dm7 = D F A C) brzmi miękko i lekko melancholijnie. To akord molowy z dodanym dźwiękiem na górze.',
  'akord-mmaj7': 'Akord mMaj7 (np. C E♭ G B) brzmi tajemniczo, jak w muzyce do filmu szpiegowskiego.',
  'akord-6': 'Akord 6 to zwykły akord z dodanym jednym dźwiękiem, np. C6 = C E G A. Brzmi ciepło, trochę staroświecko.',
  'sus': 'Akord sus nie jest ani wesoły, ani smutny – zamiast środkowego dźwięku ma sąsiedni, np. Csus4 = C F G. Brzmi jak zawieszone pytanie.',
  'add9': 'Akord add9 to zwykły akord z dodanym jasnym dźwiękiem na górze, np. Cadd9 = C E G D (to wyższe D).',
  'akord-9': 'Akordy z liczbą 9, 11 albo 13 mają nad zwykłym akordem jeszcze dodatkowe dźwięki. Brzmią bogato i „drogo” – to typowy kolor jazzu i neo-soulu.',
  'rozszerzenia': 'Rozszerzenia to dodatkowe dźwięki kładzione wysoko nad akordem (oznaczane 9, 11, 13). Zmieniają kolor akordu, ale nie jego rolę.',
  'alteracje': 'Alteracja to dodatkowy dźwięk akordu przesunięty o klawisz w górę albo w dół (np. ♭9, ♯9). Robi brzmienie ostrzejsze i bardziej napięte.',
  'przewrot': 'Przewrót to ten sam akord zagrany w innej kolejności – z innym dźwiękiem na dole. C E G i E G C to wciąż akord C.',
  'slash-chord': 'Zapis z ukośnikiem, np. C/E, znaczy: graj akord C, a w basie (na dole) dźwięk E.',
  'cyfry-rzymskie': 'Cyfry rzymskie to numery akordów w tonacji: I to akord domu, V to akord napięcia. Dzięki nim ta sama progresja ma ten sam zapis w każdej tonacji.',
  'tonika': 'Tonika to akord „domu” – na nim muzyka odpoczywa i zwykle się kończy. W C-dur to akord C.',
  'subdominanta': 'Subdominanta to akord, który oddala od domu, ale bez nerwów – jak wyjście na spacer. W C-dur to F.',
  'dominanta': 'Dominanta to akord, który buduje napięcie i chce wrócić do domu. W C-dur to G albo G7.',
  'funkcja': 'Funkcja to rola akordu: dom, spacer albo napięcie przed powrotem.',
  'progresja': 'Progresja to kolejność akordów, jak akordy piosenki: C – Am – F – G.',
  'kadencja': 'Kadencja to kilka akordów, które kończą fragment muzyki – jak kropka na końcu zdania.',
  'ii-v-i': 'ii–V–I to trzy akordy, które razem tworzą najczęstsze „dojście do domu” w jazzie. W C-dur: Dm7 → G7 → Cmaj7.',
  'ii-v-i-moll': 'To samo dojście do domu, tylko w tonacji molowej – ciemniej. W c-moll: Dø7 → G7 → Cm.',
  'turnaround': 'Turnaround to krótka pętla akordów na końcu utworu, która prowadzi z powrotem na jego początek.',
  'dominanta-wtracona': 'Dominanta wtrącona to akord napięcia (z cyfrą 7) postawiony przed innym akordem niż dom – żeby do niego mocniej „ciągnęło”. Np. A7 przed Dm7.',
  'substytut-trytonowy': 'Substytut trytonowy to zamiana akordu napięcia na inny, który brzmi podobnie, ale daje bas schodzący po klawiszach: zamiast G7 → C grasz D♭7 → C.',
  'backdoor': 'Backdoor to miękkie dojście do domu „tylnymi drzwiami”: Fm7 → B♭7 → C zamiast zwykłego Dm7 → G7 → C.',
  'modulacja': 'Modulacja to przeniesienie utworu do innej tonacji w trakcie grania – „dom” przeprowadza się w inne miejsce.',
  'modal-interchange': 'To pożyczanie akordu z ciemniejszej (molowej) wersji tonacji. Np. w C-dur grasz Fm zamiast F – brzmi to nostalgicznie.',
  'prowadzenie-glosow': 'Prowadzenie głosów to łączenie akordów tak, żeby palce ruszały się jak najmniej – zostawiasz wspólne dźwięki, resztę przesuwasz o klawisz.',
  'voicing': 'Voicing to wybór, jak dokładnie zagrać akord: które dźwięki, w jakiej kolejności i jak wysoko.',
  'root-position': 'Postać zasadnicza to akord z dźwiękiem od którego ma nazwę na samym dole, np. C E G.',
  'rootless': 'Rootless to granie akordu bez dźwięku, od którego ma nazwę – ten dźwięk zostawiasz basiście. Zamiast C E G B D grasz tylko E G B D.',
  'shell': 'Shell to najprostszy jazzowy chwyt: tylko dwa albo trzy najważniejsze dźwięki akordu.',
  'drop-2': 'Drop 2 to sposób na szerszy akord: z czterech dźwięków blisko siebie drugi od góry przenosisz o oktawę w dół.',
  'drop-3': 'Drop 3 to jeszcze szerszy akord: trzeci dźwięk od góry przenosisz o oktawę w dół – dobre na dwie ręce.',
  'close-voicing': 'Układ zwarty to akord, w którym dźwięki leżą tuż obok siebie, w jednym miejscu klawiatury.',
  'open-voicing': 'Układ otwarty to akord rozłożony szeroko, często na dwie ręce. Brzmi przestrzennie.',
  'guide-tones': 'Guide tones to dwa dźwięki akordu, które najlepiej mówią, jaki to akord. Wystarczą, żeby było słychać harmonię.',
  'skala-molowa-harmoniczna': 'Moll harmoniczna to smutna gama z jednym dźwiękiem podniesionym tuż przed domem. Brzmi trochę orientalnie. W c-moll: C D E♭ F G A♭ B C.',
  'skala-molowa-melodyczna': 'Moll melodyczna to gama durowa z jednym obniżonym dźwiękiem (trzecim). W c-moll: C D E♭ F G A B C.',
  'pentatonika': 'Pentatonika to skala z pięciu dźwięków, w której nic się nie gryzie. W C: C D E G A. Najprostszy start do improwizacji.',
  'skala-bluesowa': 'Skala bluesowa to sześć dźwięków o „brudnym”, bluesowym brzmieniu. W C: C E♭ F G♭ G B♭.',
  'skala-dorycka': 'Skala dorycka to białe klawisze od D do D. Brzmi molowo, ale jaśniej niż zwykły moll.',
  'skala-frygijska': 'Skala frygijska to białe klawisze od E do E. Brzmi ciemno, trochę hiszpańsko.',
  'skala-lidyjska': 'Skala lidyjska to białe klawisze od F do F. Brzmi jasno i marzycielsko.',
  'skala-miksolidyjska': 'Skala miksolidyjska to białe klawisze od G do G. Brzmi durowo z bluesowym odcieniem – pasuje do akordu G7.',
  'skala-eolska': 'Skala eolska to białe klawisze od A do A – czyli zwykła gama a-moll.',
  'skala-lokrycka': 'Skala lokrycka to białe klawisze od B do B. Brzmi bardzo niestabilnie.',
  'skala-jonska': 'Skala jońska to zwykła gama durowa – białe klawisze od C do C.',
  'skale-modalne': 'Skale modalne to gamy z samych białych klawiszy zaczynane od różnych dźwięków (od C, D, E…). Każda ma inny nastrój.',
  'skala-alterowana': 'Skala alterowana to zestaw dźwięków o najostrzejszym brzmieniu, grany na akordzie napięcia tuż przed powrotem do domu.',
  'skala-zmniejszona': 'Skala zmniejszona to dźwięki w powtarzającym się wzorze: klawisz, dwa klawisze, klawisz, dwa klawisze… Brzmi nowocześnie i niespokojnie.',
  'skala-calotonowa': 'Skala całotonowa to dźwięki zawsze co dwa klawisze: C D E F♯ G♯ B♭. Brzmi sennie i rozmyto.',
  'skale-bebopowe': 'Skale bebopowe to zwykłe skale z jednym dodatkowym dźwiękiem, dzięki któremu szybkie melodie lepiej „siadają” w rytm.',
  'nuta-docelowa': 'Nuta docelowa to dźwięk akordu, w który celujesz melodią na „raz” – dzięki temu melodia brzmi pewnie.',
  'podejscie-chromatyczne': 'Podejście to dźwięk tuż obok celu, zagrany chwilę przed nim. Przez moment zgrzyta, a potem trafiasz w cel.',
  'okrazenie': 'Okrążenie to dojście do celu z dwóch stron: najpierw dźwięk nad nim, potem pod nim, na końcu sam cel.',
  'upper-structure': 'Upper structure to zwykły akord grany prawą ręką wysoko nad dwoma dźwiękami w lewej. Razem dają bardzo bogate brzmienie.',
  'uklad-kwartowy': 'Układ kwartowy to akord z dźwięków ułożonych w równych, szerokich odstępach (np. D G C). Brzmi otwarcie i nowocześnie.',
  'jezyk-bebopu': 'Język bebopu to typowe zwroty z szybkich jazzowych melodii lat 40. – jak słowa i zwroty w mowie.',
  'metrum': 'Metrum mówi, ile uderzeń ma takt. Najczęściej cztery: raz, dwa, trzy, cztery.',
  'wartosci-rytmiczne': 'Wartości rytmiczne mówią, jak długo trzymasz dźwięk: cztery uderzenia, dwa, jedno albo pół.',
  'synkopa': 'Synkopa to zagranie pomiędzy uderzeniami, na „i”. Muzyka nagle podskakuje w nieoczekiwanym miejscu.',
  'polirytmia': 'Polirytmia to dwa różne rytmy naraz, np. jedna ręka gra 3 równe dźwięki, druga w tym samym czasie 2.',
  'dysonans': 'Dysonans to brzmienie ostre, które „zgrzyta” i chce się zmienić. Konsonans brzmi spokojnie.',
  'akord-przejsciowy': 'Akord przejściowy to krótki akord wstawiony pomiędzy dwa inne, żeby przejście było gładsze.',
  'transpozycja': 'Transpozycja to zagranie tej samej melodii albo akordów od innego dźwięku – wyżej albo niżej. Brzmi tak samo, tylko w innej wysokości.',
};
for (const t of TERMS) if (SIMPLE[t.id]) t.simple = SIMPLE[t.id];

export const TERM_BY_ID = new Map(TERMS.map(t => [t.id, t]));
