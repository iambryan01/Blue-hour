// Kurs: 13 modułów × 4 lekcje. Identyfikatory lekcji (0–51) i modułów (0–12) są stabilne
// i zgodne z Blue Hour 1.3 (indeksy w P.done i P.ex).
//
// Wzorzec kroków jak w 1.3: "pryma:jakość:nuty" – pryma i nuty w półtonach od C (tonacja C),
// nuty względem C4. Dla lekcji melodycznych każdy krok to jedna nuta.
//
// grade – co oceniamy:
//   any       – właściwe klasy dźwięków (dowolny przewrót, oktawa, zdwojenia)
//   inversion – jak any + właściwy dźwięk w basie
//   exact     – dokładny układ (odstępy od basu), dowolna oktawa
//   line      – pojedyncze nuty, dowolna oktawa
// exam – typ zadania na egzaminie: build | inversion | ear | rhythm

export const GROUPS = [];
export const LESSONS = [];

function group(t, short) { GROUPS.push({ id: GROUPS.length, t, short, ids: [] }); }

function parse(pattern) {
  return pattern.split(' ').map(item => {
    const [r, q, ns] = item.split(':');
    return { r: +r, q, ns: ns.split(',').map(Number) };
  });
}

function L(o) {
  const g = GROUPS.length - 1, id = LESSONS.length;
  const kind = o.kind || 'chord';
  const seq = o.seq ? parse(o.seq) : o.line.split(' ').map(n => ({ r: o.r || 0, q: o.q ?? 'maj7', ns: [+n] }));
  const grade = o.grade || (kind === 'line' || o.line ? 'line' : 'any');
  const lesson = {
    id, slug: 'L' + String(id + 1).padStart(2, '0'), g,
    kind: o.line ? 'line' : kind,
    title: o.title, desc: o.desc, plain: o.plain, goal: o.goal, when: o.when, apply: o.apply,
    seq, grade,
    exam: o.exam || (o.rhythm ? 'rhythm' : grade === 'line' ? 'ear' : grade === 'inversion' ? 'inversion' : 'build'),
    rhythm: o.rhythm || null, swing: o.swing || 0.5,
    tags: o.tags || [], jam: o.jam ?? null, special: o.special || null,
  };
  LESSONS.push(lesson);
  GROUPS[g].ids.push(id);
}

// ───────────────────────── 01 ─────────────────────────
group('Klawiatura i słuch', 'Klawiatura');
L({ title: 'Znajdź punkt wyjścia', line: '0 12 0', q: '',
  desc: 'C leży tuż na lewo od pary czarnych klawiszy. Zagraj prymę, jej oktawę i wróć. Nazwy w aplikacji są międzynarodowe – B to polskie H, B♭ to polskie B.',
  plain: 'Ta sama nuta może być nisko albo wysoko. Znajdź dwa sąsiednie klawisze o tej samej nazwie. Odległość między nimi to oktawa. Zaśpiewaj ten sam dźwięk wyżej.',
  goal: 'Szybko znajdujesz każde C i słyszysz, że oktawa to „ta sama nuta wyżej”.',
  when: 'Za każdym razem, gdy przenosisz melodię lub akord wyżej albo niżej – np. dublujesz bas oktawą jak w DAW.',
  apply: 'W swobodnym graniu zagraj krótką melodię, a potem tę samą o oktawę wyżej.', tags: ['klawiatura', 'słuch'] });
L({ title: 'Półton i cały ton', line: '0 1 0 2 0', q: '',
  desc: 'Półton prowadzi na najbliższy klawisz, również czarny. Cały ton to dwa półtony. Zanuć najpierw ciasny, potem szerszy krok.',
  plain: 'Idź o jeden klawisz w prawo, wliczając czarne. To półton. Dwa takie kroki to cały ton. Między E i F nie ma czarnego klawisza, więc tam też jest półton.',
  goal: 'Odróżniasz ze słuchu krok o półton od kroku o cały ton.',
  when: 'Półtony budują napięcie (prowadzenie do celu), całe tony – płynny ruch melodii.',
  apply: 'Wybierz dowolną nutę i zaśpiewaj nad nią półton, potem cały ton. Sprawdź na klawiaturze.', tags: ['interwały', 'słuch'] });
L({ title: 'Barwa tercji', line: '0 4 0 3 0', q: '',
  desc: 'Porównaj skok o cztery półtony z mniejszym o trzy. Zaśpiewaj trzeci dźwięk przed zagraniem.',
  plain: 'Zagraj początek, potem nutę cztery klawisze dalej. Wróć i skocz tylko o trzy. Słyszysz różnicę? To dwie tercje, czyli odległości od pierwszego do trzeciego stopnia gamy durowej i molowej.',
  goal: 'Słyszysz różnicę między tercją wielką (jaśniej) a małą (ciemniej).',
  when: 'Tercja decyduje o tym, czy akord brzmi jasno (dur) czy ciemno (moll).',
  apply: 'Zanuć początek „Panie Janie” (tercja wielka w górę: do–re–mi). Odszukaj to na klawiaturze.', tags: ['interwały', 'słuch'] });
L({ title: 'Mapa gamy', line: '0 2 4 5 7 9 11 12',
  desc: 'W dur kroki mają rozmiar 2, 2, 1, 2, 2, 2, 1 półtonów. Grając prawą ręką w C, użyj palców 1 2 3 1 2 3 4 5.',
  plain: 'Gama to uporządkowane dźwięki. Licz je od 1 do 7. Na 8 wracasz do tej samej nazwy wyżej. W C są to same białe klawisze. W innych tonacjach zachowaj te same odległości.',
  goal: 'Grasz gamę durową od dowolnej nuty, licząc kroki 2-2-1-2-2-2-1.',
  when: 'Numery stopni gamy są potrzebne do nazw akordów (I, IV, V, ii–V–I) i do improwizacji.',
  apply: 'Zagraj gamę w innej tonacji (zmień tonację u góry) i zaśpiewaj ją po numerach.', tags: ['gamy'] });

// ───────────────────────── 02 ─────────────────────────
group('Trójdźwięki', 'Trójdźwięki');
L({ title: 'Dur i moll', seq: '0::0,4,7 0:m:0,3,7 0::0,4,7',
  desc: 'Pryma to fundament. Dodaj tercję wielką i kwintę, potem obniż tylko tercję o półton. Posłuchaj zmiany koloru.',
  plain: 'Zagraj trzy nuty razem. To akord. W drugim chwycie przesuń tylko środkowy palec o jeden klawisz w lewo. Ta jedna nuta decyduje, czy słyszysz dur, czy moll.',
  goal: 'Budujesz dur i moll od dowolnej nuty i rozpoznajesz je ze słuchu.',
  when: 'To podstawa akompaniamentu każdej piosenki – zanim dodasz kolory jazzowe.',
  apply: 'Zagraj dur i moll od trzech różnych nut. Która barwa pasuje do smutnej melodii?', tags: ['trójdźwięki'] });
L({ title: 'Pierwszy przewrót', seq: '0::0,4,7 0:/3:4,7,12', grade: 'inversion',
  desc: 'Przenieś dolny głos o oktawę w górę. Najniższą nutą staje się tercja. Pilnuj kolejności głosów od dołu.',
  plain: 'Zostaw dwie górne nuty tam, gdzie są. Najniższą znajdź wyżej pod tą samą nazwą. Taka zmiana kolejności to przewrót. Akord jest ten sam, choć melodia na górze się zmieniła.',
  goal: 'Grasz akord z tercją w basie i wiesz, że to nadal ten sam akord.',
  when: 'Przewroty pozwalają przechodzić między akordami małymi ruchami i dopasować górną nutę do melodii.',
  apply: 'Zagraj C, a potem C z E na dole. Który brzmi lżej? Użyj przewrotu, żeby zbliżyć się do następnego akordu.', tags: ['przewroty'] });
L({ title: 'Drugi przewrót', seq: '0:/3:4,7,12 0:/5:7,12,16 0:/3:4,7,12', grade: 'inversion',
  desc: 'Powtórz ten sam ruch. W drugim przewrocie na dole słyszysz kwintę. Wróć przez pierwszy przewrót.',
  plain: 'Jeszcze raz przenieś dolną nutę ponad pozostałe. To drugi przewrót. Dzięki niemu możesz wybrać najwyższą nutę akordu tak, żeby pasowała do śpiewanej melodii.',
  goal: 'Swobodnie przechodzisz przez podstawę, 1. i 2. przewrót.',
  when: 'Gdy melodia leży wysoko, a akord ma być pod nią – wybierasz przewrót z melodią na górze.',
  apply: 'Zanuć dowolny dźwięk akordu C i zagraj taki przewrót, w którym ta nuta jest na górze.', tags: ['przewroty'] });
L({ title: 'Trzy funkcje', seq: '0::0,4,7 5::-3,0,5 7::-1,2,7 0::0,4,7',
  desc: 'I to dom, IV oddala od domu, V chce wrócić. Zatrzymaj wspólny dźwięk, gdy przechodzisz z I na IV.',
  plain: 'Wyobraź sobie koniec piosenki. Zatrzymaj się na trzecim chwycie, potem dograj ostatni. Słyszysz powrót? I, IV i V to numery dźwięków gamy, od których budujemy te akordy.',
  goal: 'Grasz I–IV–V–I w dowolnej tonacji małymi ruchami ręki i słyszysz napięcie V.',
  when: 'Te trzy akordy wystarczą do tysięcy piosenek; w jazzie V często zamienia się w V7.',
  apply: 'Zaśpiewaj prostą melodię i dobierz pod nią I, IV albo V. Gdy ucho chce „domknięcia”, zagraj V → I.', tags: ['funkcje', 'trójdźwięki'] });

// ───────────────────────── 03 ─────────────────────────
group('Kolor septymy', 'Septymy');
L({ title: 'Maj7 kontra 7', seq: '0:maj7:0,4,7,11 0:7:0,4,7,10 0:maj7:0,4,7,11', special: 'oneNote', jam: 0,
  desc: 'Do dur dodaj dźwięk półton pod oktawą. To septyma wielka. Obniż ją o półton, by uzyskać dominantę septymową. Powtórz z zamkniętymi oczami.',
  plain: 'Zacznij od przycisku „Porównaj”. Najpierw usłyszysz trzy nuty razem, potem dojdzie czwarta. W ostatnim chwycie tylko ona przesunie się o jeden klawisz w lewo.',
  goal: 'Słyszysz i grasz różnicę między maj7 (spokój) a 7 (napięcie, które chce się rozwiązać).',
  when: 'Maj7 – na tonice, gdy fraza ma „odpocząć”. 7 – gdy akord ma prowadzić dalej (dominanta) albo w bluesie.',
  apply: 'Graj w jamie ii–V–I: na G7 poczuj napięcie, na Cmaj7 – ulgę.', tags: ['septymy', 'słuch'] });
L({ title: 'Moll septymowy', seq: '2:m7:2,5,9,12 2:7:2,6,9,12 2:m7:2,5,9,12',
  desc: 'Do molowego trójdźwięku dodaj małą septymę, czyli dziesięć półtonów od prymy. Porównaj z dominantą o tej samej prymie.',
  plain: 'Tu najwyższa nuta pozostaje ta sama. Zmieniasz drugą od dołu. Małe m oznacza moll. Gdy przesuniesz ten palec o klawisz w prawo, usłyszysz dur z tą samą małą septymą.',
  goal: 'Budujesz m7 i odróżniasz go od 7 o tej samej prymie (różni je tylko tercja).',
  when: 'm7 to najczęstszy akord na II stopniu (ii w ii–V–I) i w groove’ach funkowych/soulowych.',
  apply: 'Zagraj Dm7 przez dwa takty w jamie doryckim i zanuć nad nim krótką melodię.', tags: ['septymy'] });
L({ title: 'Półzmniejszony', seq: '2:m7:2,5,9,12 2:ø7:2,5,8,12 2:°7:2,5,8,11',
  desc: 'Z m7 zejdź kwintą o półton. W zapisie ø7 i m7♭5 to ten sam akord. Następnie obniż septymę i usłysz pełny zmniejszony.',
  plain: 'Przy drugiej zmianie chwytu ruszasz trzecią nutę od dołu. Powstaje ø7. Potem obniżasz też ostatnią nutę i dostajesz °7. Posłuchaj, jak kolejne odległości stają się równe.',
  goal: 'Budujesz m7 → ø7 → °7, zmieniając po jednej nucie.',
  when: 'ø7 to ii w kadencji molowej (iiø–V–i), °7 – akord przejściowy i dominanta „bez prymy”.',
  apply: 'Zagraj Dø7 → G7 → Cm i porównaj z Dm7 → G7 → Cmaj7.', tags: ['septymy'] });
L({ title: 'Kadencja ii–V–I', seq: '2:m7:2,5,9,12 7:7:-5,-1,2,5 0:maj7:0,4,7,11', jam: 0,
  desc: 'Na II stopniu zbuduj m7, na V dominantę, na I maj7. Zagraj każdy akord na cztery uderzenia. Zaśpiewaj bas całej kadencji.',
  plain: 'To jeden z najczęstszych jazzowych sposobów zakończenia frazy. Policz od początku gamy do 2, potem 5, potem 1. Od tych dźwięków budujemy trzy akordy. Zatrzymaj się na drugim i zaśpiewaj, dokąd chcesz wrócić.',
  goal: 'Grasz ii–V–I w dowolnej tonacji jako trzy czterodźwięki.',
  when: 'ii–V–I jest w większości standardów jazzowych – rozpoznasz go jak refren.',
  apply: 'Włącz jam „ii–V–I • dur” i zagraj kadencję razem z basem.', tags: ['ii-V-I', 'septymy'] });

// ───────────────────────── 04 ─────────────────────────
group('Prowadzenie głosów', 'Głosy');
L({ title: 'Dwa głosy wystarczą', seq: '2:m7:5,12 7:7:5,11 0:maj7:4,11', grade: 'exact', jam: 0,
  desc: 'Tercja i septyma mówią, jaki to akord. Zagraj je bez prymy. Z ii na V zostaw dolną nutę, z V na I zostaw górną. Pozostały głos schodzi półtonem.',
  plain: 'Z całego akordu zostaw tylko dwie nuty. Jedna zdradza dur lub moll, druga rodzaj septymy. Słuchaj, jak raz jeden, raz drugi palec schodzi o klawisz. Tak łączy się akordy bez skakania ręką.',
  goal: 'Grasz „guide tones” (3 i 7) przez ii–V–I, ruszając za każdym razem tylko jeden palec.',
  when: 'Gdy basista gra prymy, a Ty chcesz lekkiego, przejrzystego akompaniamentu.',
  apply: 'W jamie ii–V–I graj tylko te dwudźwięki, krótko, na „2” i „4”.', tags: ['prowadzenie głosów', 'shell'] });
L({ title: 'Odwróć układ', seq: '2:m7:0,5 7:7:-1,5 0:maj7:-1,4', grade: 'exact',
  desc: 'Teraz pierwszy dwudźwięk zaczyna się od septymy. Spróbuj zaśpiewać ruch dolnego głosu, a potem górnego.',
  plain: 'Zamień kolejność dwóch nut z poprzedniej lekcji. Teraz najpierw ruszy się dolna. Spróbuj zanucić tylko ją. Każdy palec może prowadzić własną krótką melodię.',
  goal: 'Znasz obie pozycje 3–7 i 7–3 i wybierasz tę bliższą.',
  when: 'Na zmianę obu układów prowadzisz akordy w jednym miejscu klawiatury przez całą piosenkę.',
  apply: 'Przejdź ii–V–I dwa razy: raz od układu 3–7, raz od 7–3. Który brzmi lepiej pod Twoją melodią?', tags: ['prowadzenie głosów', 'shell'] });
L({ title: 'Bas w lewej ręce', seq: '2:m7:-10,5,12 7:7:-5,5,11 0:maj7:-12,4,11', grade: 'exact',
  desc: 'Lewa gra same prymy. Prawa prowadzi tercje i septymy jak przed chwilą. Ćwicz bez pedału, aby usłyszeć każdą zmianę.',
  plain: 'Lewą ręką dodaj pojedynczy niski dźwięk. To podstawa akordu. Prawą powtórz dwa dźwięki z poprzednich ćwiczeń. Porównaj, jak brzmi sama prawa i jak brzmią obie ręce.',
  goal: 'Lewa: pryma, prawa: 3 i 7 – pełny akord trzema palcami.',
  when: 'Gdy grasz solo, bez basisty – to najprostszy pełny akompaniament jazzowy.',
  apply: 'Wycisz bas w jamie ii–V–I i zastąp go swoją lewą ręką.', tags: ['prowadzenie głosów', 'bas'] });
L({ title: 'Turnaround', seq: '0:maj7:-12,4,11 9:7:-3,1,7 2:m7:-10,0,5 7:7:-5,-1,5 0:maj7:-12,-1,4', grade: 'exact',
  desc: 'I–VI7–ii–V7 wraca na początek. VI7 jest dominantą do ii. Wsłuchaj się w podwyższony pierwszy stopień prowadzący na drugi.',
  plain: 'Zamiast kończyć po pierwszym akordzie, zagraj drogę powrotną do niego. Drugi chwyt wprowadza nutę spoza gamy, która prowadzi do następnego akordu. Taka końcówka pozwala zapętlić fragment.',
  goal: 'Grasz I–VI7–ii–V7–I z basem i shellami w jednej pozycji ręki.',
  when: 'Na końcu formy, żeby wrócić do początku – jak pętla w DAW, która płynnie się zamyka.',
  apply: 'Zapętl turnaround w jamie „Nocna zmiana” (takty 1–4).', tags: ['prowadzenie głosów', 'turnaround'] });

// ───────────────────────── 05 ─────────────────────────
group('Przewroty akordów 7', 'Przewroty 7');
const INV_PLAIN = [
  'Masz cztery nuty akordu durowego z wielką septymą. Przenoś po jednej z dołu na górę. Po czterech zmianach wrócisz do tego samego układu wyżej.',
  'Zrób tę samą wędrówkę z akordem molowym. Nucąc najwyższą nutę każdego chwytu, usłyszysz melodię, mimo że nazwa akordu się nie zmienia.',
  'Tutaj podstawą jest dur z małą septymą. Zagraj cztery różne ustawienia. Wybierz to, z którego najłatwiej byłoby przejść do następnego akordu.',
  'W tym akordzie obniżona jest też kwinta, czyli zwykle trzecia nuta czterodźwięku w podstawowej kolejności. Śledź ją w kolejnych chwytach. Poznasz ten kolor także w innym układzie.',
];
[['maj7', [0, 4, 7, 11]], ['m7', [0, 3, 7, 10]], ['7', [0, 4, 7, 10]], ['ø7', [0, 3, 6, 10]]].forEach(([q, b], i) => {
  const a = b.map(n => n - 12);
  const seq = [0, 1, 2, 3, 4].map(() => { const s = '0:' + q + ':' + a.join(','); a.push(a.shift() + 12); return s; }).join(' ');
  L({ title: 'Cztery pozycje • ' + q, seq, grade: 'inversion',
    desc: 'Przenieś najniższy głos na górę trzy razy. Kolejno w basie pojawią się pryma, tercja, kwinta i septyma. Na koniec wróć do prymy oktawę wyżej.',
    plain: INV_PLAIN[i],
    goal: `Grasz C${q} we wszystkich czterech przewrotach bez liczenia klawiszy.`,
    when: 'Przewroty czterodźwięków pozwalają trzymać rękę w jednym miejscu, gdy akordy się zmieniają.',
    apply: 'Wybierz przewrót, w którym wybrana nuta melodii jest na górze, i zagraj go z podkładem.', tags: ['przewroty', 'septymy'] });
});

// ───────────────────────── 06 ─────────────────────────
group('Pierwsze solo', 'Solo');
L({ title: 'Pytanie i odpowiedź', line: '0 4 7 9 7 4', jam: 0,
  desc: 'Zaśpiewaj pierwsze trzy nuty. Odpowiedz podobnie, ale zakończ niżej. Po zaliczeniu zmień rytm w jamie, zostawiając cały takt ciszy.',
  plain: 'Zagraj pierwsze trzy nuty jak krótkie pytanie. Zrób oddech. Pozostałe trzy zagraj jak odpowiedź. To początek improwizacji, bo możesz zmienić sam rytm i już masz nową frazę.',
  goal: 'Budujesz frazę z pytania i odpowiedzi, z pauzą między nimi.',
  when: 'Zawsze w solówce – jak w rozmowie lub w wokalu: zdanie, oddech, odpowiedź.',
  apply: 'W jamie graj 1 takt pytania, 1 takt ciszy, 1 takt odpowiedzi. Nagraj i odsłuchaj.', tags: ['improwizacja', 'fraza'] });
L({ title: 'Pentatonika durowa', line: '0 2 4 7 9 7 4 2 0', jam: 0,
  desc: 'Wybierz stopnie 1, 2, 3, 5, 6. Nie musisz grać ich po kolei. Powtórz ten motyw, zaczynając go o ćwierćnutę później.',
  plain: 'Masz tylko pięć różnych nut do wyboru. Taki zestaw to pentatonika. Po ćwiczeniu wybierz trzy z nich i wymyśl dwie różne melodie z tych samych klawiszy.',
  goal: 'Grasz pentatonikę durową i tworzysz z niej krótkie motywy.',
  when: 'Pentatonika „pasuje” prawie zawsze nad akordem durowym – bezpieczny start solówki.',
  apply: 'W jamie ii–V–I graj pentatonikę C nad całą kadencją; potem tylko trzy jej nuty.', tags: ['improwizacja', 'skale'] });
L({ title: 'Tercje na raz', seq: '2:m7:5 7:7:11 0:maj7:4', kind: 'line', grade: 'line', jam: 0,
  desc: 'Na początku każdego taktu trafiaj w tercję bieżącego akordu. Między nimi zostaw miejsce na własną odpowiedź w jamie ii–V–I.',
  plain: 'Policz głośno 1, 2, 3, 4. Na każdą kolejną jedynkę graj pokazaną nutę. Jest to tercja kolejnego akordu, dzięki której melodia pokazuje zmianę harmonii nawet bez pełnych chwytów.',
  goal: 'Trafiasz w tercję każdego akordu na „raz” – melodia sama pokazuje harmonię.',
  when: 'Nuty docelowe (target notes) to kręgosłup solówki przez zmiany akordów.',
  apply: 'W jamie ii–V–I na „raz” graj tercję, resztę taktu improwizuj. Aplikacja liczy trafienia w nuty akordu na „raz”.', tags: ['improwizacja', 'nuty docelowe'] });
L({ title: 'Podejście od dołu', seq: '2:m7:4 2:m7:5 7:7:10 7:7:11 0:maj7:3 0:maj7:4', kind: 'line', grade: 'line', jam: 0,
  desc: 'Każdą tercję poprzedź półtonem od dołu na słabej części taktu. Nie zatrzymuj się na dźwięku podejścia.',
  plain: 'Najpierw dotknij klawisza tuż po lewej od celu. Dopiero potem zagraj cel i przytrzymaj go dłużej. Pierwsza nuta może zgrzytać. Sens usłyszysz dopiero po drugiej.',
  goal: 'Dochodzisz do nuty docelowej półtonem od dołu.',
  when: 'Chromatyczne podejście dodaje jazzowego „zaśpiewu” – zgrzyt rozwiązuje się od razu.',
  apply: 'Powtórz ćwiczenie w jamie: przed każdą tercją na „raz” zagraj półton niżej na „4 i”.', tags: ['improwizacja', 'chromatyka'] });

// ───────────────────────── 07 ─────────────────────────
group('Swing i blues', 'Swing i blues');
L({ title: 'Długa i krótka', line: '0 3 5 6 7 10 7 5', q: '7', swing: 0.667,
  rhythm: [0, 0.667, 1, 1.667, 2, 2.667, 3, 3.667], jam: 1,
  desc: 'Odtwórz demo. Ósemki w tej wersji swingu dzielą puls jak 2 do 1. Klaszcz na 2 i 4. Powtórz frazę z takim samym opóźnieniem drugiej ósemki.',
  plain: 'W obrębie jednego uderzenia powiedz DAaa-da. Pierwsza nuta trwa dłużej, druga wpada tuż przed następnym uderzeniem. Demo pokazuje jeden z wariantów swingu. Powtórz go ze słuchu.',
  goal: 'Grasz ósemki swingowe (długa–krótka) równo z metronomem.',
  when: 'Swing to podstawowy puls jazzu; w szybkich tempach ósemki robią się równiejsze.',
  apply: 'Włącz klik na 2 i 4 (jak perkusista na hi-hacie) i zagraj frazę kilka razy. Aplikacja zmierzy odchylenia od pulsu.', tags: ['rytm', 'swing'] });
L({ title: 'Blue note', line: '0 3 5 6 7 10 7 3 4', q: '7', jam: 1,
  desc: 'Molowa pentatonika z dodanym ♭5 daje skalę bluesową. Przejdź chromatycznie z kwarty do kwinty. Na końcu zamień molową tercję na durową.',
  plain: 'Między dwoma dźwiękami pojawia się dodatkowy klawisz. Prześlizgnij się przez niego zamiast się zatrzymywać. Ten lekki zgrzyt to jeden z kolorów bluesa.',
  goal: 'Grasz skalę bluesową i „przesuwasz” ♭3 do 3.',
  when: 'Nad bluesem i w groove’ach – ♭3 nad durowym akordem to celowy, bluesowy zgrzyt.',
  apply: 'W jamie blues graj tylko 3 nuty: ♭3, 4, ♭5 → 5. Zmieniaj rytm, nie nuty.', tags: ['blues', 'skale'] });
L({ title: 'Blues w 12 taktach', seq: '0:7:4,10 0:7:4,10 0:7:4,10 0:7:4,10 5:7:3,9 5:7:3,9 0:7:4,10 0:7:4,10 7:7:5,11 5:7:3,9 0:7:4,10 7:7:5,11', jam: 1,
  desc: 'Każde pole to takt. Graj tylko tercję i septymę. W dziewiątym takcie wchodzi V, w dziesiątym IV. Ostatnie V otwiera kolejny chorus.',
  plain: 'Licz cztery uderzenia na każdy chwyt. Jeden taki odcinek to takt. Po dwunastu wracasz na początek. Spróbuj usłyszeć pierwszą zmianę po czterech taktach bez patrzenia na ekran.',
  goal: 'Znasz formę 12-taktowego bluesa i grasz ją shellami 3–7.',
  when: 'Blues to najczęstsza forma do jam session – warto mieć ją „w palcach”.',
  apply: 'Graj dwudźwięki w jamie „Blues • 12 taktów” i licz takty bez patrzenia.', tags: ['blues', 'forma', 'shell'] });
L({ title: 'Synkopa w lewej', seq: '0:7:-8,-2 0:7:-8,-2 5:7:-9,-3 5:7:-9,-3', rhythm: [0.5, 2, 4.5, 6], jam: 1,
  desc: 'Włącz klik. Pierwszy chwyt zagraj na „i” po 1, drugi na 3. Powtórz na IV. Aplikacja sprawdza harmonię i czas wejścia względem pulsu.',
  plain: 'Powiedz „raz i dwa i trzy i cztery i”. Zagraj na pierwsze „i”, potem na „trzy”. Akcent pomiędzy uderzeniami to synkopa. Noga nadal wybija równy puls.',
  goal: 'Grasz akordy lewą ręką na „i po 1” i na „3” równo z klikiem.',
  when: 'Synkopowany akompaniament (np. rytm Charleston) napędza swing.',
  apply: 'W jamie blues graj lewą ręką ten rytm, prawą – jedną nutę bluesową.', tags: ['rytm', 'akompaniament'] });

// ───────────────────────── 08 ─────────────────────────
group('Rozszerzenia i rootless', 'Rozszerzenia');
L({ title: 'Maj9 i m9', seq: '0:maj9:-12,4,11,14 0:m9:-12,3,10,14',
  desc: 'Nona to sekunda przeniesiona o oktawę. Zagraj prymę lewą ręką, prawą tercję, septymę i nonę. Pomiń kwintę.',
  plain: 'Policz do ósmej nuty gamy. Jesteś znów na początku, tylko wyżej. Zagraj jeszcze następną. To nona, czyli dziewiąty stopień. Posłuchaj, jak brzmi jako najwyższa nuta chwytu.',
  goal: 'Dodajesz nonę do maj7 i m7, pomijając kwintę.',
  when: 'Nona to najbezpieczniejsze „jazzowe” rozszerzenie – miękki, nowoczesny kolor.',
  apply: 'Zamień w jamie ii–V–I Cmaj7 na Cmaj9 (lewa C, prawa E–B–D).', tags: ['rozszerzenia'] });
L({ title: 'Bez prymy • A', seq: '2:m9:5,9,12,16 7:13:5,9,11,16 0:maj9:4,7,11,14', grade: 'exact', jam: 0,
  desc: 'Zespół gra bas. Na ii ułóż 3–5–7–9. Na V przesuń tylko jedną nutę o półton w dół: septyma Dm9 (C) staje się tercją G13 (B), a nona Dm9 (E) zostaje jako 13 nad G. Na I zacznij znów od tercji.',
  plain: 'Wyobraź sobie, że basista już gra podstawę akordu. Pomiń ją i zagraj pozostałe kolory. Przy pierwszej zmianie wystarczy poruszyć jednym palcem, choć nazwa akordu się zmienia.',
  goal: 'Grasz bezprymowe ii–V–I (układ A: od tercji) jedną ręką.',
  when: 'Gdy gra basista – prymę zostawiasz jemu, a Ty grasz kolory.',
  apply: 'W jamie ii–V–I (bas włączony) graj tylko te układy na „2 i” każdego taktu.', tags: ['rootless', 'rozszerzenia'] });
L({ title: 'Bez prymy • B', seq: '2:m9:0,4,5,9 7:13:-1,4,5,9 0:maj9:-1,2,4,7', grade: 'exact', jam: 0,
  desc: 'Na ii zacznij od septymy, dalej 9–3–5. Porównaj najwyższy głos z poprzednią lekcją. To gotowa melodia nad akordami.',
  plain: 'Te same kolory ułóż w innej kolejności. Posłuchaj najwyższej nuty w obu wersjach. Wybieraj układ, który lepiej pasuje pod Twoją melodię.',
  goal: 'Grasz bezprymowe ii–V–I w układzie B (od septymy) i odróżniasz je od układu A.',
  when: 'Układ A i B zmieniasz zależnie od rejestru – żeby akordy nie wędrowały za wysoko lub za nisko.',
  apply: 'Graj ii–V–I na przemian: raz A, raz B. Słuchaj górnej nuty jak melodii.', tags: ['rootless', 'rozszerzenia'] });
L({ title: 'Zawieszenie dominanty', seq: '7:9sus4:-5,0,5,9 7:9:-5,-1,5,9 0:6/9:-12,4,9,14',
  desc: 'W 9sus4 kwartą zastąp tercję. Puść ją półton niżej, zanim rozwiążesz akord na spokojne 6/9.',
  plain: 'W pierwszym chwycie jedna nuta brzmi jak zawieszone pytanie. Przesuń ją o klawisz w lewo. To przejście od sus4 do zwykłej tercji. Potem wróć do pierwszego stopnia gamy.',
  goal: 'Rozwiązujesz sus4 → 3 i kończysz na 6/9.',
  when: 'Sus daje „unoszący się” kolor (np. modal jazz, neo-soul); 6/9 to elegancki akord końcowy.',
  apply: 'Zakończ swoją frazę w jamie na C6/9 zamiast Cmaj7.', tags: ['rozszerzenia', 'sus'] });

// ───────────────────────── 09 ─────────────────────────
group('Kadencja molowa', 'Moll');
L({ title: 'iiø–V–i', seq: '2:ø7:2,5,8,12 7:7:-5,-1,2,5 0:m:0,3,7', jam: 2,
  desc: 'Na ii obniż kwintę, w V zachowaj durową tercję, na i rozwiąż ją do prymy. Zagraj kadencję w trzech tonacjach.',
  plain: 'Wracamy drogą 2–5–1, ale kończymy w moll. W pierwszym chwycie pojawia się obniżona kwinta. Zaśpiewaj ostatnią nutę basu, zanim zagrasz finał.',
  goal: 'Grasz molowe iiø–V–i i słyszysz różnicę z durowym ii–V–I.',
  when: 'W molowych standardach i balladach (np. w części A wielu tematów).',
  apply: 'Włącz jam „iiø–V–i • moll” i zagraj kadencję w dwóch tonacjach.', tags: ['moll', 'ii-V-I'] });
L({ title: 'Nona mała', seq: '2:ø7:-10,0,5,8 7:7♭9:-5,-1,5,8 0:m6:-12,3,7,9', jam: 2,
  desc: 'Nad dominantą dodaj dźwięk półton powyżej jej prymy w wyższej oktawie. Rozwiąż go w dół na kwintę toniki.',
  plain: 'Nad podstawą środkowego akordu znajdź jej powtórzenie oktawę wyżej i idź o jeden klawisz w prawo. Ten dźwięk to mała nona. W ostatnim akordzie schodzi o klawisz w lewo.',
  goal: 'Dodajesz ♭9 do dominanty w molu i rozwiązujesz ją w dół.',
  when: 'V7♭9 to typowa dominanta w tonacji molowej – ostry, „filmowy” kolor.',
  apply: 'W jamie molowym graj na V7♭9 nutę ♭9 i rozwiązuj ją na kwintę toniki.', tags: ['moll', 'alteracje'] });
L({ title: 'Moll harmoniczna', line: '0 2 3 5 7 8 11 12', q: 'm', jam: 2,
  desc: 'Podwyższona septyma prowadzi do toniki. Zaśpiewaj skok od ♭6 do 7. Zastosuj końcówkę nad V7♭9 w jamie molowym.',
  plain: 'W końcówce tej gamy słychać szeroki skok, a zaraz po nim bardzo mały krok. Ostatnie dwie nuty dzieli tylko półton. To on tak wyraźnie kieruje ucho do domu.',
  goal: 'Grasz gamę molową harmoniczną i słyszysz jej charakterystyczny skok.',
  when: 'Nad dominantą w molu (V7♭9) – dźwięki tej skali brzmią jak naturalne napięcia.',
  apply: 'W jamie molowym nad G7♭9 graj c-moll harmoniczną, kończ na C.', tags: ['moll', 'skale'] });
L({ title: 'Moll melodyczna', line: '0 2 3 5 7 9 11 12 11 9 7 5 3 2 0', q: 'mMaj7', jam: 2,
  desc: 'W jazzie często zachowujemy naturalną sekstę i septymę w obu kierunkach. Porównaj zejście z moll harmoniczną.',
  plain: 'Porównaj z poprzednią gamą. Szósta nuta jest teraz o klawisz wyżej. Duży skok znika. W tym jazzowym wariancie schodzisz tymi samymi klawiszami, którymi wchodzisz.',
  goal: 'Grasz „jazzową” moll melodyczną (takie same dźwięki w górę i w dół).',
  when: 'Nad tonicznym m6 lub mMaj7; z tej skali wyprowadzisz też skalę alterowaną (moduł 12).',
  apply: 'W jamie molowym nad Cm6 graj tę skalę od dowolnego stopnia.', tags: ['moll', 'skale'] });

// ───────────────────────── 10 ─────────────────────────
group('Język bebopu', 'Bebop');
L({ title: 'Otoczenie tercji', line: '5 3 4 9 6 7', jam: 0,
  desc: 'Podejdź z góry diatonicznie, potem z dołu chromatycznie. Wyląduj na tercji i powtórz gest wokół kwinty.',
  plain: 'Zamiast od razu trafić w cel, zagraj nutę nad nim, potem tuż pod nim i dopiero cel. Powtórz ten gest wokół kolejnej nuty. To sposób na ozdobienie prostej melodii.',
  goal: 'Otaczasz nutę docelową (z góry i z dołu), zanim w nią trafisz.',
  when: 'Okrążenia (enclosures) to charakterystyczny gest bebopu – ozdabiają nuty akordu.',
  apply: 'W jamie ii–V–I otocz tercję każdego akordu przed „raz”.', tags: ['bebop', 'chromatyka'] });
L({ title: 'Skala dominantowa', line: '12 11 10 9 7 5 4 2 0', q: '7',
  desc: 'Do miksolidyjskiej dodaj wielką septymę jako nutę przejściową. Grając ósemkami od prymy w dół, trafisz składnikami akordu na mocne części.',
  plain: 'Schodząc, dodaj jeden klawisz między górnym początkiem gamy a jej siódmą nutą. Graj po dwie nuty na uderzenie. Dźwięki akordu wypadają wtedy razem z pulsem.',
  goal: 'Grasz bebopową skalę dominantową w dół ósemkami.',
  when: 'Nad akordem 7 – dodatkowa nuta ustawia składniki akordu na mocnych częściach taktu.',
  apply: 'Nad G7 w jamie ii–V–I zagraj tę skalę od G w dół (zmień tonację, jeśli trzeba).', tags: ['bebop', 'skale'] });
L({ title: 'Linia przez kreskę', seq: '2:m7:2 2:m7:5 2:m7:9 2:m7:12 7:7:11 7:7:9 7:7:7 7:7:5 0:maj7:4', kind: 'line', grade: 'line', jam: 0,
  desc: 'Nie zaczynaj każdego akordu od prymy. Arpeggio ii prowadzi półtonem do tercji V, septyma V schodzi na tercję I.',
  plain: 'Zagraj pierwszy akord po jednej nucie. Przejdź do drugiego najmniejszym możliwym krokiem. Nie przerywaj melodii tylko dlatego, że zmienił się akord.',
  goal: 'Prowadzisz linię melodyczną przez zmianę akordu najmniejszym krokiem.',
  when: 'Granie „przez zmiany” – melodia pokazuje harmonię bez akompaniamentu.',
  apply: 'Nagraj w jamie chorus, w którym linia nie przerywa się na kresce taktowej.', tags: ['bebop', 'nuty docelowe'] });
L({ title: 'Dorycki motyw', line: '0 3 5 2 5 7 5 9 10', q: 'm7', jam: 3,
  desc: 'W moll doryckim seksta wielka rozjaśnia barwę. Powtórz motyw od innego stopnia. W jamie zagraj drugie powtórzenie o ósemkę później.',
  plain: 'Zagraj krótki pomysł i zacznij go drugi raz trochę wyżej. Posłuchaj szóstej nuty gamy doryckiej. Jest wyższa niż w zwykłej gamie molowej i rozjaśnia brzmienie.',
  goal: 'Grasz motyw w skali doryckiej i przesuwasz go po skali (sekwencja).',
  when: 'Skale modalne (np. dorycka nad m7) w utworach modalnych i długich vampach.',
  apply: 'Włącz jam „Dorian • vamp” i rozwijaj jeden motyw przez cztery takty.', tags: ['modalne', 'motyw'] });

// ───────────────────────── 11 ─────────────────────────
group('Reharmonizacja', 'Reharmonizacja');
L({ title: 'Substytut trytonowy', seq: '2:m7:-10,5,12 1:7:-11,5,11 0:maj7:-12,4,11',
  desc: 'Zamień V7 na ♭II7. Tercja i septyma zamieniają role, a bas schodzi półtonami do domu. Zapis klawiszy upraszcza enharmonię (C♭ jest pokazane jako B).',
  plain: 'Podmień środkowy akord na inny, którego podstawa leży sześć klawiszy dalej. To odległość zwana trytonem. Dwa ważne dźwięki zostają, a bas schodzi teraz klawisz po klawiszu.',
  goal: 'Zamieniasz G7 na D♭7 i słyszysz chromatyczny bas D–D♭–C.',
  when: 'Gdy chcesz „gładszego”, bardziej wyrafinowanego zejścia do toniki.',
  apply: 'W jamie ii–V–I (bas wyciszony) zagraj raz z G7, raz z D♭7. Porównaj.', tags: ['reharmonizacja', 'tryton'] });
L({ title: 'Łańcuch dominant', seq: '4:7:-8,2,8 9:7:-3,1,7 2:7:-10,0,6 7:7:-5,-1,5 0:maj7:-12,-1,4',
  desc: 'Zagraj III7–VI7–II7–V7–I. Każda dominanta celuje kwartę wyżej. Prowadź najwyższą linię małymi krokami.',
  plain: 'Każdy chwyt przez chwilę brzmi tak, jakby następny miał zakończyć piosenkę. Tymczasem kolejny znów buduje napięcie. Śpiewaj najniższą nutę, aż dojdziesz do końca.',
  goal: 'Grasz cykl dominant E7–A7–D7–G7–C z płynnym prowadzeniem głosów.',
  when: 'Dominanty wtrącone (secondary dominants) w mostkach standardów, np. „rhythm changes”.',
  apply: 'Zastąp w swojej progresji akordy molowe dominantami i posłuchaj, jak rośnie napęd.', tags: ['reharmonizacja', 'dominanty'] });
L({ title: 'Zmniejszony łącznik', seq: '0:6:0,4,7,9 1:°7:1,4,7,10 2:m7:2,5,9,12',
  desc: 'Wstaw ♯I°7 między I i ii. To także bezprymowe VI7♭9. Bas idzie półtonami, a dwa głosy pozostają na miejscu przy wejściu w °7.',
  plain: 'Między dwa akordy wstaw trzeci, tak żeby bas szedł po jednym klawiszu. To krótki most. Porównaj przejście z nim i bez niego.',
  goal: 'Łączysz C6 i Dm7 akordem C♯°7 – bas idzie półtonami.',
  when: 'Akordy zmniejszone przejściowe – płynny ruch basu w balladach i standardach.',
  apply: 'Zagraj C6 → C♯°7 → Dm7 → G7 jako własny turnaround.', tags: ['reharmonizacja', 'zmniejszone'] });
L({ title: 'Backdoor', seq: '5:m7:-7,3,8 10:7:-2,2,8 0:maj7:-12,-1,4,7',
  desc: 'ivm7–♭VII7 prowadzi do I inną drogą. Zatrzymaj wspólną nutę między pierwszymi dwoma chwytami i słuchaj zejścia ♭6 na 5.',
  plain: 'To inna droga do tego samego zakończenia. Zamiast zwykłego V–I grasz najpierw molowy akord na czwartym stopniu, potem akord na obniżonym siódmym. Posłuchaj powrotu do dur.',
  goal: 'Grasz kadencję „tylnymi drzwiami” Fm7–B♭7–Cmaj7.',
  when: 'Miękkie, nostalgiczne zakończenie – częste w balladach i muzyce pop/soul.',
  apply: 'Zakończ frazę w jamie „Nocna zmiana” backdoorem zamiast V–I.', tags: ['reharmonizacja', 'backdoor'] });

// ───────────────────────── 12 ─────────────────────────
group('Kolory zaawansowane', 'Kolory');
L({ title: 'Skala alterowana', line: '-5 -4 -2 -1 1 3 5 7', r: 7, q: '7alt',
  desc: 'Zacznij moll melodyczną półton powyżej prymy dominanty i graj od jej siódmego stopnia. Usłysz ♭9, ♯9, tercję, ♭5, ♭13 i ♭7.',
  plain: 'Nad akordem, który ma prowadzić do następnego, celowo zmieniamy kilka nut o półton. Powstaje ostre napięcie. Po ćwiczeniu zagraj zwykły akord durowy tonacji i usłysz ulgę.',
  goal: 'Grasz skalę alterowaną nad G7 i rozwiązujesz napięcie na C.',
  when: 'Nad dominantą, która rozwiązuje się na tonikę – maksimum napięcia przed ulgą.',
  apply: 'Nad G7 w jamie ii–V–I graj 2–3 nuty ze skali alterowanej, potem tercję Cmaj7.', tags: ['alteracje', 'skale'] });
L({ title: 'Upper structure', seq: '7:7alt:-1,5,15,19,22 0:maj9:0,4,14,19,23', grade: 'exact',
  desc: 'Nad tercją i septymą V połóż durowy trójdźwięk zbudowany na ♭VI względem V. Daje ♭13, prymę i ♯9. Rozwiąż napięcia na maj9.',
  plain: 'Podziel pierwszy chwyt na dwa kawałki. Lewa ręka gra dwie nuty, prawa zwykły akord durowy dużo wyżej. Razem tworzą złożone brzmienie. Usłysz osobno każdą rękę, potem połącz.',
  goal: 'Grasz G7alt jako shell 3–7 + trójdźwięk E♭ (upper structure).',
  when: 'Gdy chcesz bogatej dominanty bez myślenia o pięciu alteracjach naraz.',
  apply: 'Zagraj w jamie ii–V–I na G7 ten układ, a na I rozwiąż na Cmaj9.', tags: ['alteracje', 'upper structure'] });
L({ title: 'Półton – cały ton', line: '-5 -4 -2 -1 1 2 4 5 7', r: 7, q: '7♭9',
  desc: 'Nad dominantą ♭9 graj na przemian półton i cały ton. Wytnij z tej skali cztery nuty, przesuń je o małą tercję i posłuchaj symetrii.',
  plain: 'Od pierwszej nuty przesuwaj się o jeden klawisz, potem o dwa, znów o jeden i o dwa. Wzór powtarza się co trzy klawisze. Wybierz cztery nuty i powtórz je wyżej.',
  goal: 'Grasz skalę zmniejszoną półton–cały ton nad G7♭9.',
  when: 'Nad dominantą z ♭9 i 13 – symetryczne wzory przesuwane o małą tercję.',
  apply: 'Wymyśl 4-nutowy motyw z tej skali i przesuwaj go o 3 półtony w górę nad G7.', tags: ['skale', 'symetria'] });
L({ title: 'Kwartowe płaszczyzny', seq: '0:m11:-12,2,7,12 0:m11:-12,3,9,14 0:m11:-12,5,10,15', grade: 'exact', jam: 3,
  desc: 'Buduj stosy kwart w skali doryckiej. Lewa ręka trzyma tonikę, prawa przesuwa układ. W jamie odpowiedz krótkim motywem po każdym chwycie.',
  plain: 'Zamiast układać akord co drugi stopień gamy, układaj go co czwarty, licząc nutę startową jako pierwszą. Lewa ręka trzyma jeden bas, a prawa przenosi układ wyżej.',
  goal: 'Przesuwasz kwartowy układ po skali doryckiej nad stałym basem.',
  when: 'Modal jazz (styl McCoya Tynera, „So What”) – otwarte, nowoczesne brzmienie bez wyraźnej tercji.',
  apply: 'W jamie „Dorian • vamp” przesuwaj ten układ w rytmie, a między nimi graj krótkie motywy.', tags: ['kwarty', 'modalne'] });

// ───────────────────────── 13 ─────────────────────────
group('Dwie ręce i forma', 'Forma');
L({ title: 'Drop 2', seq: '0:maj7:0,4,7,11 0:maj7:-5,0,4,11 2:m7:2,5,9,12 2:m7:-3,2,5,12', grade: 'exact',
  desc: 'Weź zwarty maj7. Drugi głos od góry opuść o oktawę do lewej ręki. Zastosuj ten sam zabieg do m7.',
  plain: 'Policz nuty od góry. Drugą przenieś o oktawę w dół do lewej ręki. Pozostałe zostają. Ten sposób rozsuwania dźwięków nazywa się Drop 2.',
  goal: 'Zamieniasz zwarty czterodźwięk na Drop 2 – szerszy, „orkiestrowy” układ.',
  when: 'Gdy melodia jest na górze, a chcesz pełnego brzmienia jak sekcja dęta.',
  apply: 'Zagraj ii–V–I w Drop 2 z melodią w najwyższym głosie.', tags: ['drop 2', 'dwie ręce'] });
L({ title: 'Melodia na górze', seq: '2:m9:0,5,16 7:13:-1,5,16 0:maj9:-1,4,14 0:maj7:-1,4,12', grade: 'exact',
  desc: 'Prawa trzyma śpiewny głos, lewa podaje krótkie dwudźwięki. Zagraj raz z akcentem na melodii, drugi raz prawie bez akcentu w lewej.',
  plain: 'Najwyższy dźwięk potraktuj jak wokal w miksie. Reszta to podkład. Zagraj górę wyraźnie, dół ciszej. Sprawdź, czy umiesz zanucić samą górę po zakończeniu.',
  goal: 'Wyodrębniasz melodię dynamiką: góra głośniej, akordy ciszej.',
  when: 'Granie tematu (melodii standardu) z własnym akompaniamentem.',
  apply: 'Nagraj w jamie temat z tą techniką i odsłuchaj – czy melodia jest wyraźna?', tags: ['dwie ręce', 'melodia'] });
L({ title: 'Trzy centra', seq: '0:maj7:-12,4,11 3:7:-9,1,7 8:maj7:-4,0,7 11:7:-1,3,9 4:maj7:-8,3,8 7:7:-5,-1,5 0:maj7:-12,4,11',
  desc: 'Połącz trzy toniki odległe o tercję wielką. Każdą zapowiedz jej dominantą. Śpiewaj prymy nawet wtedy, gdy palce gubią orientację.',
  plain: 'Trzy różne akordy przez chwilę brzmią jak dom. Ich podstawy dzielą cztery półtony w dół. Zagraj tylko chwyty oznaczone maj7, potem dodaj akordy, które je zapowiadają.',
  goal: 'Przechodzisz przez trzy centra tonalne (C → A♭ → E → C), każde z własną dominantą.',
  when: 'Zmiany centrów tonalnych (np. „Giant Steps”, mostki standardów).',
  apply: 'Zagraj tylko trzy akordy maj7, a potem pełną progresję w tempie 60.', tags: ['modulacje', 'forma'] });
L({ title: 'Finał • własny chorus', seq: '0:maj7:-12,4,11 9:7:-3,1,7 2:m7:-10,0,5 7:7:-5,-1,5 5:m7:-7,3,8 10:7:-2,2,8 0:maj7:-12,4,11 7:7:-5,5,11', jam: 4, special: 'final',
  desc: 'Zagraj szkielet formy. Po egzaminie nagraj w jamie trzy pełne obiegi „Nocnej zmiany”. Najpierw przedstaw temat, potem rozwiń rytm i napięcie, na końcu wróć do tematu. Odsłuchaj bez grania. Czy słychać powrót?',
  plain: 'Osiem taktów to jeden obieg. Nagraj trzy. W pierwszym wymyśl krótką melodię, w drugim zmień jej rytm, w trzecim wróć do początku. Czy po odsłuchu nadal rozpoznajesz pierwszy pomysł?',
  goal: 'Grasz formę „Nocnej zmiany” i nagrywasz trzy obiegi własnego solo.',
  when: 'To połączenie wszystkiego: forma, akompaniament, fraza, powrót tematu.',
  apply: 'Przejdź finał praktyczny: trzy obiegi z podkładem, nagranie, odsłuch, inna tonacja.', tags: ['forma', 'improwizacja'] });

// ───────────────────────── Jam session ─────────────────────────
// lesson – źródło progresji (jak w 1.3), repeatLast – powtórz ostatni akord (pełne 4 takty)
export const TRACKS = [
  { id: 'iiVI', t: 'ii–V–I • dur', lesson: 11, repeatLast: true, style: 'swing',
    d: 'Na pierwszą miarę trafiaj w tercję. W drugim obiegu dodaj przed nią półton. W trzecim zrób przerwę po każdym motywie.' },
  { id: 'blues', t: 'Blues • 12 taktów', lesson: 26, style: 'swing',
    d: 'Zaśpiewaj krótkie pytanie, powtórz je na IV, odpowiedz w ostatnich czterech taktach. Spróbuj zagrać cały chorus tylko trzema nutami.' },
  { id: 'minor', t: 'iiø–V–i • moll', lesson: 33, repeatLast: true, style: 'swing',
    d: 'Zacznij od wspólnej nuty iiø i V7♭9, potem rozwiąż ją półton w dół na kwintę toniki.' },
  { id: 'dorian', t: 'Dorian • vamp', lesson: 47, repeatLast: true, style: 'straight',
    d: 'Graj jeden motyw przez cztery takty. Zmień tylko rytm, potem tylko ostatnią nutę. Zostaw miejsce na oddech.' },
  { id: 'night', t: 'Nocna zmiana', lesson: 51, style: 'swing',
    d: 'Forma ośmiotaktowa. Nagraj trzy obiegi. Przedstaw temat, przesuń go rytmicznie, wróć do pierwszej frazy. Zostaw ostatni takt pusty.' },
];

export function trackSeq(i) {
  const t = TRACKS[i];
  const s = LESSONS[t.lesson].seq.slice();
  return t.repeatLast ? s.concat(s.at(-1)) : s;
}

// ───────────────────────── Słownik ─────────────────────────
export const WORDS = [
  ['Nazwy nut: B i H', 'W aplikacji używamy zapisu międzynarodowego: B to polskie H (biały klawisz przed C), a B♭ to polskie B (czarny klawisz między A i H). Możesz włączyć nazwy polskie w ustawieniach.'],
  ['Półton, cały ton, ♭ i ♯', 'Półton to jeden krok na najbliższy klawisz, biały albo czarny. Cały ton to dwa kroki. ♭ oznacza krok w lewo, ♯ w prawo. 𝄫 i 𝄪 to podwójne znaki – w teorii czasem potrzebne, na klawiaturze to po prostu sąsiedni klawisz.'],
  ['Gama, tonacja, stopień', 'Gama to uporządkowana seria nut. Tonacja mówi, który dźwięk odczuwasz jako dom i czy podstawowy akord jest durowy, czy molowy. Stopień to numer nuty w gamie. W C-dur licz C D E F G A B jako 1 2 3 4 5 6 7.'],
  ['Akord, pryma, bas', 'Akord to kilka nut, które razem tworzą brzmienie. Pryma to nuta, od której akord bierze nazwę. W Cmaj7 to C. Bas to najniższa grana nuta. Nie zawsze jest prymą – wtedy piszemy np. C/E.'],
  ['Interwał, oktawa i numery', 'Interwał to odległość dwóch nut. Nazwy po kolei to pryma, sekunda, tercja, kwarta, kwinta, seksta, septyma i oktawa. Od C do E licz C–D–E, czyli trzy nazwy. To tercja. Na klawiaturze wykonujesz cztery kroki po półtonie. Oktawa to 12 takich kroków. Cyfra w C4 mówi, na jakiej wysokości grasz C (C4 to środkowe C).'],
  ['Dur, moll, tercja i kwinta', 'W C-dur grasz C E G. W c-moll grasz C E♭ G. Zmienia się tercja, czyli E lub E♭. Kwinta G jest w obu akordach siedem półtonów nad C. Trójdźwięk to akord z trzech różnych nut.'],
  ['Septyma, maj7, 7, m7', 'Septyma jest odległością od pierwszej do siódmej nazwy nuty. Od C do B jest 11 półtonów, czyli septyma wielka. Od C do B♭ jest 10, czyli mała. Cmaj7 = C E G B. C7 = C E G B♭. Cm7 = C E♭ G B♭. Siódemka nie oznacza siedmiu klawiszy naraz.'],
  ['Dominanta, tonika, rozwiązanie', 'Tonika jest jak kropka na końcu zdania. Dominanta zapowiada tę kropkę. W C-dur G7 prowadzi do C. W F-dur C7 prowadzi do F. Przejście od napięcia do spokoju to rozwiązanie. W bluesie akord z 7 może też sam brzmieć jak dom.'],
  ['ii–V–I i kadencja', 'Kadencja to połączenie akordów, które porządkuje zakończenie frazy. W C-dur stopnie 2, 5 i 1 to D, G i C. Jazzowy przykład to Dm7, G7 i Cmaj7. Małe cyfry rzymskie oznaczają zwykle moll, duże dur.'],
  ['Przewrót, głos, voicing, rootless', 'Głos to jedna linia w akordach, jak osobna ścieżka w DAW. Voicing to wybór nut i ich wysokości. Przewrót zmienia to, który składnik jest na dole. Rootless oznacza układ bez prymy. Może ją grać basista.'],
  ['Shell / guide tones', 'Shell to akord zredukowany do najważniejszych nut: prymy, tercji i septymy (albo tylko tercji i septymy – „guide tones”). Wystarczy, żeby ucho rozpoznało rodzaj akordu.'],
  ['9, 11, 13 i sus4', 'Po 8 liczenie idzie dalej. Nona (9) to sekunda oktawę wyżej, 11 to kwarta wyżej o oktawę, 13 to seksta wyżej o oktawę. W C są to D, F, A. W sus4 kwartą zastępujesz tercję, np. zamiast E grasz F.'],
  ['ø7, °7 i alt', 'Cm7 to C E♭ G B♭. Obniż G na G♭, a dostaniesz Cø7, czyli półzmniejszony (m7♭5). Obniż jeszcze B♭ o półton do klawisza A (teoretycznie B𝄫) i masz C°7, czyli zmniejszony. Alt oznacza zmienione kwinty lub nony nad akordem dominantowym (♭9, ♯9, ♭5, ♭13).'],
  ['Takt, puls, fraza i chorus', 'Puls to równe uderzenia. W 4/4 licz cztery na takt. BPM podaje liczbę uderzeń na minutę. Ósemki dzielą ćwierćnutę na dwie części. Fraza jest jak muzyczne zdanie, motyw to krótki rozpoznawalny pomysł. Chorus w jazzie to jeden obieg całej formy.'],
  ['Swing i synkopa', 'W swingu pary ósemek gra się nierówno: dłuższa–krótsza (mniej więcej 2:1, w szybkich tempach równiej). Synkopa to akcent między uderzeniami, np. na „i” po „raz”. Perkusista akcentuje 2 i 4.'],
  ['Skala, arpeggio i improwizacja', 'Skala jest zestawem nut, z którego możesz budować melodie. Arpeggio to nuty akordu zagrane po kolei. Improwizując, możesz zacząć od tych nut i zmieniać rytm, dokładać krótkie przejścia i robić pauzy.'],
  ['Nuta docelowa i chromatyka', 'Nuta docelowa to dźwięk akordu (zwykle 3 lub 7), w który celujesz na mocnej części taktu. Chromatyka to ruch po półtonach – np. podejście do celu z klawisza obok.'],
  ['Pentatonika i skala bluesowa', 'Pentatonika ma 5 dźwięków (durowa: 1 2 3 5 6). Molowa pentatonika z dodanym ♭5 to skala bluesowa: 1 ♭3 4 ♭5 5 ♭7.'],
  ['Skale modalne (tryby)', 'To gamy zaczynane od różnych stopni gamy durowej. Dorycka (od 2. stopnia) brzmi jak moll z jaśniejszą sekstą. Miksolidyjska (od 5.) pasuje do akordu 7.'],
  ['Moll harmoniczna i melodyczna', 'Moll harmoniczna ma podwyższony 7. stopień (prowadzi do toniki). Moll melodyczna w jazzie ma podwyższony 6. i 7. stopień w obu kierunkach.'],
  ['Tryton i substytut trytonowy', 'Tryton to 6 półtonów (np. B–F). G7 i D♭7 mają te same tercję i septymę (B/C♭ i F), więc mogą się zastępować. Bas schodzi wtedy półtonami: D → D♭ → C.'],
  ['Dominanty wtrącone i backdoor', 'Dominanta wtrącona to akord 7 prowadzący do akordu innego niż tonika (np. A7 → Dm7). Backdoor to dojście do toniki od ivm7 i ♭VII7 (Fm7 → B♭7 → C).'],
  ['Skala alterowana i zmniejszona', 'Alterowana: 7. tryb moll melodycznej – daje nad dominantą ♭9, ♯9, ♭5, ♭13. Zmniejszona półton–cały ton: symetryczna, pasuje do 7♭9 z 13.'],
  ['Upper structure i kwarty', 'Upper structure to trójdźwięk grany nad shellem dominanty, tworzący rozszerzenia (np. E♭ nad G7 = ♭13, 1, ♯9). Układ kwartowy buduje się co kwartę zamiast co tercję.'],
  ['Drop 2', 'Bierzesz zwarty czterodźwięk i drugi głos od góry przenosisz oktawę niżej. Powstaje szerszy układ na dwie ręce.'],
];

export const LEVELS = [
  { name: 'Od zera', sub: 'Klawisze, interwały i trójdźwięki', start: 0, tempo: 56, examRounds: 1, examKeys: 1 },
  { name: 'Gram ze słuchu', sub: 'Wejście w septymy i ii–V–I, wszystkie podstawy otwarte', start: 2, tempo: 72, examRounds: 1, examKeys: 4 },
  { name: 'Znam septymy', sub: 'Prowadzenie głosów • dwie rundy egzaminu', start: 3, tempo: 88, examRounds: 2, examKeys: 8 },
  { name: 'Gram jazz', sub: 'Rootless i reharmonizacja • trzy rundy', start: 7, tempo: 108, examRounds: 3, examKeys: 12 },
];

// ───────────────────────── Teksty etapów (Teoria / Przykład) ─────────────────────────
// learn – jedno zdanie „czego się nauczysz” na start lekcji; listen – na co zwrócić uwagę w przykładzie.
const LEARN = [
  'Nauczysz się szybko odnajdywać każde C na klawiaturze i usłyszysz, czym jest oktawa.',
  'Nauczysz się odróżniać najmniejszy krok na klawiaturze – półton – od kroku dwa razy większego, czyli całego tonu.',
  'Nauczysz się słyszeć i grać dwie tercje: wielką, która brzmi jasno, i małą, która brzmi ciemniej.',
  'Nauczysz się budować gamę durową od dowolnego dźwięku według wzoru kroków 2-2-1-2-2-2-1.',
  'Nauczysz się budować akord durowy i molowy oraz zmieniać jeden w drugi, przesuwając tylko tercję.',
  'Nauczysz się grać akord z tercją w basie, czyli w pierwszym przewrocie, i rozpoznawać, że to nadal ten sam akord.',
  'Nauczysz się drugiego przewrotu i swobodnego przechodzenia przez wszystkie układy trójdźwięku.',
  'Nauczysz się trzech podstawowych funkcji akordów – toniki, subdominanty i dominanty – w progresji I–IV–V–I.',
  'Nauczysz się rozpoznawać i grać dwa rodzaje akordów septymowych, które różnią się zaledwie jednym dźwiękiem: Cmaj7 i C7.',
  'Nauczysz się budować akord molowy z septymą małą i odróżniać go od dominanty o tej samej prymie.',
  'Nauczysz się akordu półzmniejszonego i zmniejszonego septymowego, zmieniając po jednej nucie akordu m7.',
  'Nauczysz się najczęstszej jazzowej progresji: ii–V–I, czyli Dm7 – G7 – Cmaj7.',
  'Nauczysz się łączyć akordy ii–V–I samymi tercjami i septymami, ruszając za każdym razem tylko jednym palcem.',
  'Nauczysz się drugiego układu tercji i septymy, żeby zawsze wybrać ten bliższy ręce.',
  'Nauczysz się pełnego akompaniamentu trzema palcami: pryma w lewej ręce, tercja i septyma w prawej.',
  'Nauczysz się turnaroundu I–VI7–ii–V7, który płynnie prowadzi z końca formy z powrotem na początek.',
  'Nauczysz się grać akord Cmaj7 we wszystkich czterech przewrotach.',
  'Nauczysz się grać akord Cm7 we wszystkich czterech przewrotach.',
  'Nauczysz się grać akord dominantowy C7 we wszystkich czterech przewrotach.',
  'Nauczysz się grać akord półzmniejszony Cø7 we wszystkich czterech przewrotach.',
  'Nauczysz się budować krótką frazę z pytania i odpowiedzi – pierwszy krok do improwizacji.',
  'Nauczysz się pentatoniki durowej: pięciu dźwięków, z których łatwo zbudować melodię nad akordem durowym.',
  'Nauczysz się trafiać w tercję każdego akordu na „raz”, żeby melodia sama pokazywała zmianę harmonii.',
  'Nauczysz się dochodzić do nuty docelowej półtonem od dołu – jazzowego „zaśpiewu”, który zgrzyta i od razu się rozwiązuje.',
  'Nauczysz się grać ósemki swingowe: długa–krótka, równo z pulsem.',
  'Nauczysz się skali bluesowej i charakterystycznego przejścia z tercji małej na wielką.',
  'Nauczysz się formy 12-taktowego bluesa i grania jej samymi tercjami i septymami.',
  'Nauczysz się synkopowanego akompaniamentu lewą ręką: akord na „i” po 1 i na 3, równo z klikiem.',
  'Nauczysz się dodawać nonę do akordów maj7 i m7, pomijając kwintę.',
  'Nauczysz się grać ii–V–I bez prymy w układzie A, czyli od tercji – tak, jak gra się z basistą.',
  'Nauczysz się drugiego układu bez prymy (B, od septymy) i wybierania układu po górnej nucie.',
  'Nauczysz się zawieszonej dominanty 9sus4, jej rozwiązania na G9 i zakończenia na spokojnym akordzie 6/9.',
  'Nauczysz się kadencji molowej iiø–V–i i usłyszysz, czym różni się od durowej.',
  'Nauczysz się dodawać do dominanty w molu nonę małą (♭9) i rozwiązywać ją w dół.',
  'Nauczysz się skali molowej harmonicznej i jej charakterystycznego skoku przed toniką.',
  'Nauczysz się jazzowej skali molowej melodycznej – takiej samej w górę i w dół.',
  'Nauczysz się okrążać nutę docelową dźwiękiem z góry i z dołu, zanim w nią trafisz.',
  'Nauczysz się bebopowej skali dominantowej, która w ósemkach stawia dźwięki akordu na mocne części taktu.',
  'Nauczysz się prowadzić melodię przez zmianę akordu najmniejszym możliwym krokiem.',
  'Nauczysz się skali doryckiej i przesuwania jednego motywu po skali.',
  'Nauczysz się zamieniać dominantę na substytut trytonowy, np. G7 na D♭7, i usłyszysz chromatyczny bas.',
  'Nauczysz się łańcucha dominant E7 – A7 – D7 – G7 – C z płynnym prowadzeniem głosów.',
  'Nauczysz się łączyć dwa akordy akordem zmniejszonym tak, żeby bas szedł półtonami.',
  'Nauczysz się kadencji backdoor: dojścia do toniki przez Fm7 i B♭7.',
  'Nauczysz się skali alterowanej, która daje dominancie największe napięcie przed rozwiązaniem.',
  'Nauczysz się grać bogatą dominantę alterowaną jako szkielet w lewej ręce i zwykły trójdźwięk w prawej.',
  'Nauczysz się symetrycznej skali zmniejszonej półton–cały ton nad dominantą 7♭9.',
  'Nauczysz się układów kwartowych przesuwanych po skali doryckiej nad stałym basem.',
  'Nauczysz się zamieniać zwarty czterodźwięk na szerszy układ Drop 2.',
  'Nauczysz się wyodrębniać melodię dynamiką: górny głos głośniej, akordy ciszej.',
  'Nauczysz się przechodzić przez trzy centra tonalne, każde zapowiedziane własną dominantą.',
  'Nauczysz się formy „Nocnej zmiany” i nagrasz trzy obiegi własnego solo: temat, rozwinięcie, powrót.',
];
const LISTEN = [
  'Posłuchaj, jak dwa C brzmią jak „ten sam dźwięk”, choć jedno jest wyżej. Zaśpiewaj oba.',
  'Porównaj ciasny krok o półton z szerszym o cały ton. Zwróć uwagę, że między E i F nie ma czarnego klawisza.',
  'Najpierw skok o cztery półtony, potem o trzy. Pierwszy brzmi jaśniej – to tercja wielka.',
  'Słuchaj, gdzie kroki są mniejsze: między 3 i 4 oraz między 7 i 8 jest tylko półton.',
  'W drugim akordzie zmienia się tylko środkowy dźwięk. Usłysz, jak jasny dur zmienia się w ciemniejszy moll.',
  'Górne dźwięki zostają, najniższy przenosi się oktawę w górę. Akord jest ten sam, zmienia się jego „kolor” i górna nuta.',
  'Śledź najniższy dźwięk: najpierw tercja, potem kwinta, potem znowu tercja.',
  'Zatrzymaj się na trzecim akordzie (V) – usłyszysz, że muzyka chce wrócić do pierwszego.',
  'Słuchaj najwyższego dźwięku: w Cmaj7 to B, w C7 schodzi o jeden klawisz na B♭. Reszta akordu się nie rusza.',
  'Najwyższy dźwięk zostaje, zmienia się druga nuta od dołu. Usłysz różnicę między molem (Dm7) a durem z septymą małą (D7).',
  'Przy każdej zmianie przesuwa się jeden dźwięk w dół. Akord robi się coraz ciaśniejszy i bardziej napięty.',
  'Zaśpiewaj bas: D – G – C. Na G7 poczuj napięcie, na Cmaj7 ulgę.',
  'Z Dm7 na G7 zostaje dolny dźwięk (F), z G7 na Cmaj7 zostaje górny (B). Drugi głos za każdym razem schodzi półtonem.',
  'Teraz pierwszy rusza się dolny głos. Zanuć osobno dolną, a potem górną linię.',
  'Lewa ręka gra prymy D – G – C, prawa te same dwudźwięki co wcześniej. Porównaj z wersją bez basu.',
  'W drugim akordzie (A7) pojawia się C♯ spoza gamy – usłysz, jak prowadzi do D w kolejnym akordzie.',
  'Akord ma wciąż tę samą nazwę, ale najwyższa nuta tworzy melodię: B, C, E, G, B.',
  'Śledź górny dźwięk kolejnych przewrotów Cm7 – usłyszysz melodię, choć akord się nie zmienia.',
  'Wsłuchaj się w przewrót z septymą (B♭) w basie – brzmi najbardziej niestabilnie.',
  'Obniżona kwinta (G♭) wędruje w każdym przewrocie na inne miejsce. Spróbuj ją usłyszeć.',
  'Pierwsze trzy nuty brzmią jak pytanie, ostatnie trzy jak odpowiedź, która schodzi w dół.',
  'Pięć różnych dźwięków bez półtonów – usłysz, że żaden nie zgrzyta nad akordem durowym.',
  'Na każdy akord jedna nuta: tercja. Sama melodia pokazuje, jak zmienia się harmonia.',
  'Pierwsza nuta pary leży półton pod celem i brzmi jak zgrzyt – usłysz, jak druga go rozwiązuje.',
  'W każdym uderzeniu pierwsza ósemka jest dłuższa, druga krótsza: DAaa-da.',
  'Pod koniec frazy tercja mała przechodzi na wielką – to bluesowy „zaśpiew”.',
  'Licz takty: zmiana na IV po czterech taktach, powrót po sześciu, V w dziewiątym.',
  'Akordy wpadają między uderzenia: na „i” po raz i na „trzy”. Stopą wybijaj równy puls.',
  'Najwyższy dźwięk (nona) dodaje miękkości. Kwinty w ogóle nie ma – nie brakuje jej.',
  'Przy przejściu z Dm9 na G13 rusza się tylko jeden dźwięk – reszta zostaje, a nazwa akordu się zmienia.',
  'Te same kolory co w układzie A, ale inna górna nuta. Porównaj obie melodie górnego głosu.',
  'W pierwszym akordzie kwarta (C) „wisi” zamiast tercji. W drugim schodzi na B i napięcie znika.',
  'Pierwszy akord ma obniżoną kwintę (A♭). Usłysz, że całość kończy się w molu, a nie w durze.',
  'Nad dominantą pojawia się A♭ (nona mała), które w ostatnim akordzie schodzi na G.',
  'Pod koniec gamy jest duży skok (A♭ – B), a potem półton do toniki. Ten półton ciągnie do domu.',
  'Porównaj z mollem harmonicznym: szósta nuta jest wyżej, więc skok znika.',
  'Usłysz najpierw dźwięk nad celem, potem pod celem (chromatycznie) i dopiero sam cel.',
  'Graj dwie nuty na uderzenie: dźwięki akordu C7 (C, B♭, G, E) wypadają razem z pulsem.',
  'Arpeggio Dm7 nie kończy się na prymie – jego ostatnia nuta prowadzi półtonem do tercji G7.',
  'Seksta wielka (A) rozjaśnia molowe brzmienie. Usłysz, jak motyw powtarza się wyżej.',
  'Bas schodzi półtonami D – D♭ – C. Górne dwa dźwięki prawie się nie ruszają.',
  'Każdy akord brzmi jak zapowiedź następnego. Śledź najwyższy głos – porusza się małymi krokami.',
  'Bas idzie C – C♯ – D, a dwa środkowe dźwięki zostają na miejscu.',
  'Słuchaj dźwięku A♭ w pierwszych akordach – w Cmaj7 schodzi na G.',
  'Skala brzmi „obco” nad G7, ale ostatnia nuta prowadzi do spokojnego C.',
  'Prawa ręka gra zwykły akord E♭-dur, ale razem z lewą brzmi jak bogata dominanta. Potem rozwiązanie na Cmaj9.',
  'Wzór półton – cały ton powtarza się co trzy klawisze. Usłysz tę symetrię.',
  'Lewa ręka trzyma C, prawa przesuwa układ kwart. Akord nie mówi wyraźnie „dur” ani „moll”.',
  'Porównaj zwarty akord z Drop 2: te same dźwięki, ale szerzej – brzmi jak sekcja dęta.',
  'Najwyższy głos tworzy melodię. Posłuchaj, jak brzmi, gdy akordy pod nią są ciszej.',
  'Usłysz trzy różne „domy” (Cmaj7, A♭maj7, Emaj7) – każdy zapowiedziany akordem 7.',
  'Osiem taktów formy z turnaroundem i backdoorem. Zapamiętaj, gdzie wraca początek.',
];
LESSONS.forEach((l, i) => { l.learn = LEARN[i]; l.listen = LISTEN[i]; });
