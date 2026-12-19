// Moduł 2 – interwały: odległości między dźwiękami, z których zbudujemy akordy i melodie.
import { mod, L, S } from './build.js';

mod('iv', 'Interwały: odległości między dźwiękami', 'Interwały', { level: 0,
  intro: 'Każdy akord i każda melodia to odległości między dźwiękami. Tu nauczysz się je liczyć i słyszeć.' });

L({ key: 'iv-what', title: 'Czym jest interwał',
  learn: 'Nauczysz się, czym jest interwał, jak go liczyć na dwa sposoby i czym różni się sekunda mała od wielkiej.',
  needs: 'Wiesz, czym jest półton i cały ton, i znasz nazwy białych klawiszy.',
  why: 'Interwały to cegiełki. Z nich zbudujesz każdy akord – np. akord durowy to dwie tercje ułożone jedna na drugiej.',
  steps: [
    S('Interwał to odległość między dwoma dźwiękami. Gdy grasz je po kolei, to interwał melodyczny. Gdy razem – harmoniczny. Posłuchaj obu wersji odległości C–D.', '0|2|0,2', 'a'),
    S('Interwał liczymy na dwa sposoby. Po pierwsze nazwami: od C do D to dwie nazwy (C, D), więc to sekunda. Od C do E – trzy nazwy (C, D, E), więc tercja. Pierwszą nazwę zawsze liczymy jako „jeden”.'),
    S('Po drugie półtonami – to rozstrzyga o dokładnym brzmieniu. C–D♭ to też sekunda (dwie nazwy), ale tylko jeden półton. Nazywamy ją sekundą małą. C–D to dwa półtony – sekunda wielka.', '0|1|0|2', 'a'),
    S('Odległość dźwięku od samego siebie nazywa się pryma. Brzmi jak jeden dźwięk zagrany dwa razy.', '0|0', 'a'),
    S('Sekunda mała brzmi ostro i ciasno, sekunda wielka – jak zwykły krok w melodii. Posłuchaj obu zagranych razem.', '0,1|0,2'),
  ],
  listen: 'Porównaj sekundę małą (jeden półton) i wielką (dwa). Zagrane razem sekunda mała mocno „trze”.',
  line: '0 1 0 2 4 5 4 6', q: '',
  goal: 'Liczysz interwał nazwami i półtonami i odróżniasz sekundę małą od wielkiej.',
  apply: 'Od każdego białego klawisza zagraj sekundę wielką w górę. Przy E i B musisz użyć czarnego klawisza – sprawdź dlaczego.',
  tags: ['interwały'], covers: ['interwał – czym jest', 'liczenie odległości', 'pryma', 'sekunda mała i wielka', 'interwały melodyczne i harmoniczne'] });

L({ key: 'iv-thirds', legacy: 2, title: 'Tercja mała i wielka',
  learn: 'Nauczysz się słyszeć i grać dwie tercje: wielką, która brzmi jasno, i małą, która brzmi ciemniej.',
  needs: 'Umiesz liczyć interwały nazwami i półtonami.',
  why: 'Tercja decyduje o tym, czy akord brzmi jasno (dur), czy ciemno (moll). To najważniejszy interwał w harmonii.',
  steps: [
    S('Od C do E są trzy nazwy (C, D, E), więc to tercja. Na klawiaturze to cztery półtony. Taką tercję nazywamy wielką.', '0|4', 'a'),
    S('Od C do E♭ też są trzy nazwy, ale tylko trzy półtony. To tercja mała.', '0|3', 'a'),
    S('Zagraj obie razem z C. Tercja wielka brzmi jasno, otwarcie. Mała – ciemniej, smutniej. Ta jedna różnica półtonu to cała różnica między „dur” a „moll”.', '0,4|0,3'),
    S('Uwaga: tercja mała nie zawsze potrzebuje czarnego klawisza. D–F to też tercja mała (trzy półtony), a E–G – mała. Zawsze licz półtony.', '2|5|4|7', 'a'),
  ],
  listen: 'Najpierw skok o cztery półtony, potem o trzy. Pierwszy brzmi jaśniej – to tercja wielka.',
  line: '0 4 0 3 2 5 2 6', q: '',
  goal: 'Grasz od dowolnego dźwięku tercję wielką i małą i odróżniasz je ze słuchu.',
  apply: 'Od G, A i D zagraj tercję wielką, a potem małą. Gdzie musisz sięgnąć do czarnego klawisza?',
  tags: ['interwały', 'słuch'], covers: ['tercja mała i wielka'] });

L({ key: 'iv-45', title: 'Kwarta i kwinta',
  learn: 'Nauczysz się dwóch „pustych”, stabilnych interwałów: kwarty czystej i kwinty czystej.',
  needs: 'Znasz tercje i umiesz liczyć półtony.',
  why: 'Kwinta jest szkieletem prawie każdego akordu, a skok o kwintę w basie napędza większość progresji jazzowych.',
  steps: [
    S('Od C do F są cztery nazwy – to kwarta. Na klawiaturze pięć półtonów. Nazywamy ją kwartą czystą.', '0|5', 'a'),
    S('Od C do G – pięć nazw, czyli kwinta. Siedem półtonów. To kwinta czysta.', '0|7', 'a'),
    S('Zagraj je razem z C. Brzmią pusto i stabilnie – nie są ani jasne, ani ciemne. Dlatego kwinta jest w akordzie durowym i molowym tak samo.', '0,5|0,7'),
    S('Ciekawostka, która się przyda: kwarta w górę i kwinta w dół prowadzą do tej samej nazwy. C–F w górę i C–F w dół to te same dźwięki w innych oktawach.', '0|5|0|-7', 'a'),
  ],
  listen: 'Posłuchaj kwinty C–G zagranej razem. To brzmienie znasz z gitary elektrycznej (tzw. power chord).',
  line: '0 5 0 7 2 7 2 9', q: '',
  goal: 'Grasz kwartę i kwintę czystą od dowolnego dźwięku.',
  apply: 'Zagraj lewą ręką kwinty C–G, F–C, G–D. To najprostszy akompaniament: pusta kwinta w basie.',
  tags: ['interwały'], covers: ['kwarta czysta', 'kwinta czysta'] });

L({ key: 'iv-tritone', title: 'Tryton',
  learn: 'Nauczysz się trytonu – interwału, który dzieli oktawę na pół i daje największe napięcie.',
  needs: 'Znasz kwartę i kwintę czystą.',
  why: 'Tryton siedzi w każdym akordzie dominantowym (np. G7) i to on chce się rozwiązać. Bez niego nie zrozumiesz harmonii jazzowej.',
  steps: [
    S('Tryton to sześć półtonów – dokładnie połowa oktawy. Od C to F♯ (albo G♭).', '0|6', 'a'),
    S('Ma dwie nazwy. C–F♯ to kwarta zwiększona: kwarta (cztery nazwy), ale o półton większa niż czysta. C–G♭ to kwinta zmniejszona: kwinta (pięć nazw), o półton mniejsza. Na klawiaturze to ten sam klawisz.', '0,6'),
    S('Najważniejszy tryton w muzyce to B–F. Zagraj go. Brzmi niestabilnie, jakby czekał na ciąg dalszy.', '-1,5'),
    S('Teraz przesuń B o półton w górę na C, a F o półton w dół na E. Napięcie znika. Zapamiętaj ten ruch – wróci w lekcji o dominancie.', '-1,5|0,4'),
  ],
  listen: 'Posłuchaj B–F, a potem C–E. Pierwsze brzmienie „ciągnie”, drugie odpoczywa.',
  line: '0 6 -1 5 0 4', q: '',
  goal: 'Grasz tryton od dowolnego dźwięku i słyszysz, jak rozwiązuje się do tercji.',
  apply: 'Znajdź tryton od F (F–B) i od E (E–B♭). Dla każdego spróbuj ruchu „oba głosy o półton do środka albo na zewnątrz”.',
  tags: ['interwały', 'napięcie'], covers: ['tryton', 'kwarta zwiększona', 'kwinta zmniejszona'] });

L({ key: 'iv-67', title: 'Seksta i septyma',
  learn: 'Nauczysz się seksty i septymy – szerokich interwałów, które dodają akordom koloru.',
  needs: 'Znasz interwały do kwinty.',
  why: 'Septyma odróżnia akordy jazzowe od zwykłych trójdźwięków. Seksta daje akordy typu C6, częste w swingu.',
  steps: [
    S('Od C do A jest sześć nazw – seksta. Dziewięć półtonów to seksta wielka. C–A♭ (osiem półtonów) to seksta mała.', '0|9|0|8', 'a'),
    S('Od C do B jest siedem nazw – septyma. Jedenaście półtonów to septyma wielka (tuż pod oktawą).', '0|11', 'a'),
    S('C–B♭ (dziesięć półtonów) to septyma mała. Zagraj obie septymy razem z C. Wielka brzmi ostro i błyszcząco, mała – miękko i bluesowo.', '0,11|0,10'),
    S('Prosty sposób, żeby je znaleźć: septyma wielka to półton pod oktawą, septyma mała – cały ton pod oktawą.', '12|11|12|10', 'a'),
  ],
  listen: 'Porównaj septymę wielką C–B i małą C–B♭. To ta różnica dzieli Cmaj7 od C7.',
  line: '0 9 0 8 0 11 0 10', q: '',
  goal: 'Grasz sekstę i septymę, małą i wielką, od dowolnego dźwięku.',
  apply: 'Od F zagraj septymę wielką (E) i małą (E♭) – metodą „o półton i o cały ton pod oktawą”.',
  tags: ['interwały'], covers: ['seksta mała i wielka', 'septyma mała i wielka'] });

L({ key: 'iv-compound', title: 'Ponad oktawą: nona, decyma i dalej',
  learn: 'Nauczysz się interwałów większych niż oktawa: nony, decymy, undecymy, duodecymy i tercdecymy.',
  needs: 'Znasz wszystkie interwały do oktawy.',
  why: 'Akordy jazzowe mają symbole z liczbami 9, 11 i 13. To właśnie te interwały – od prymy, ponad oktawą.',
  steps: [
    S('Oktawa to osiem nazw (C…C) i dwanaście półtonów. Liczymy dalej: następna nazwa po oktawie to nona (9). Od C to D oktawę wyżej.', '0|12|14', 'a'),
    S('Nona to po prostu sekunda przeniesiona o oktawę. Tak samo decyma (10) to tercja wyżej, undecyma (11) – kwarta, duodecyma (12) – kwinta, tercdecyma (13) – seksta.', '0|14|16|17|19|21', 'a'),
    S('Dlaczego w akordach piszemy 9, a nie 2? Bo ten dźwięk zwykle leży wysoko nad akordem i brzmi inaczej niż ciasna sekunda. Posłuchaj C z D tuż obok i C z D oktawę wyżej.', '0,2|0,14'),
  ],
  listen: 'Posłuchaj C, a potem kolejno 9, 10, 11, 12 i 13 nad nim. To dźwięki, które za kilka modułów nazwiemy rozszerzeniami akordu.',
  line: '0 14 0 16 0 17 0 21', q: '',
  goal: 'Wiesz, że 9, 11 i 13 to sekunda, kwarta i seksta oktawę wyżej, i grasz je od dowolnego dźwięku.',
  apply: 'Od G znajdź nonę (A), undecymę (C) i tercdecymę (E) oktawę wyżej.',
  tags: ['interwały'], covers: ['oktawa', 'nona', 'decyma', 'undecyma', 'duodecyma', 'tercdecyma'] });

L({ key: 'iv-inv', title: 'Przewroty interwałów i interwały zmienione',
  learn: 'Nauczysz się, co się dzieje z interwałem, gdy dolny dźwięk przeniesiesz na górę, i czym są interwały zwiększone i zmniejszone.',
  needs: 'Znasz interwały od sekundy do oktawy.',
  why: 'Ta wiedza przyda się przy przewrotach akordów i przy szybkim liczeniu: zamiast liczyć septymę w górę, policzysz sekundę w dół.',
  steps: [
    S('Zagraj C–E (tercja wielka). Teraz przenieś C o oktawę wyżej: E–C. Ta sama para nazw, ale teraz to seksta mała.', '0,4|4,12'),
    S('Reguła: nazwy interwału i jego przewrotu sumują się do 9 (tercja ↔ seksta, sekunda ↔ septyma, kwarta ↔ kwinta). Wielki zamienia się w mały, mały w wielki, czysty zostaje czysty.'),
    S('Interwał może być też zwiększony (o półton większy niż wielki lub czysty) albo zmniejszony (o półton mniejszy niż mały lub czysty). Poznałeś już kwartę zwiększoną i kwintę zmniejszoną. Inny przykład: C–G♯ to kwinta zwiększona.', '0,8'),
    S('C–G♯ i C–A♭ brzmią identycznie, a nazywają się inaczej (kwinta zwiększona i seksta mała). Nazwa zależy od tego, ile liter liczysz – to ważne przy budowaniu akordów.'),
  ],
  listen: 'Posłuchaj C–E, a potem E–C. Te same dwa dźwięki, inny układ – inny interwał.',
  line: '0 4 4 12 0 7 7 12', q: '',
  goal: 'Odwracasz interwał i znasz jego nową nazwę; rozumiesz interwały zwiększone i zmniejszone.',
  apply: 'Szybki trik: septyma wielka w górę od D to półton w dół od D (C♯), tylko oktawę wyżej. Sprawdź to na klawiaturze.',
  tags: ['interwały'], covers: ['przewroty interwałów', 'interwały zwiększone i zmniejszone'] });

L({ key: 'iv-ear', title: 'Słuch: rozpoznaj interwał', task: 'ear',
  learn: 'Nauczysz się rozpoznawać ze słuchu najważniejsze interwały: tercje, kwartę, kwintę, tryton i oktawę.',
  needs: 'Znasz interwały do oktawy.',
  why: 'Gdy słyszysz interwały, możesz zagrać melodię ze słuchu i od razu wiesz, jakiego akordu użyto.',
  steps: [
    S('Pomocne skojarzenia: kwarta w górę to początek wielu hymnów i melodii „wołających”. Kwinta – pusto i stabilnie. Oktawa – ten sam dźwięk wyżej.', '0|5|0|7|0|12', 'a'),
    S('Tercja wielka brzmi jasno, mała ciemniej. Tryton – niestabilnie, jakby się „chwiał”.', '0|4|0|3|0|6', 'a'),
    S('W ćwiczeniu interwał zabrzmi najpierw po kolei, potem razem. Za każdym razem od innego dźwięku – więc nie zgadniesz po samej wysokości.'),
  ],
  listen: 'Śpiewaj interwały po cichu – głos szybko podpowie Ci odpowiedź.',
  ear: { q: 'Jaki to interwał?', rounds: 8, transpose: true, melodic: true, items: [
    { label: 'Tercja mała', n: ['0|3|0,3'] }, { label: 'Tercja wielka', n: ['0|4|0,4'] }, { label: 'Kwarta', n: ['0|5|0,5'] },
    { label: 'Tryton', n: ['0|6|0,6'] }, { label: 'Kwinta', n: ['0|7|0,7'] }, { label: 'Oktawa', n: ['0|12|0,12'] }] },
  goal: 'Rozpoznajesz ze słuchu tercje, kwartę, tryton, kwintę i oktawę.',
  apply: 'Słuchając piosenek, próbuj nazwać pierwszy skok melodii refrenu.',
  tags: ['słuch', 'interwały'], covers: ['rozpoznawanie interwałów ze słuchu'] });
