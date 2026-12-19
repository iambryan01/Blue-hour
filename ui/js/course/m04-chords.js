// Moduł 4 – akordy od podstaw: trójdźwięki, akordy z dodanymi dźwiękami, przewroty, symbole.
import { mod, L, S } from './build.js';

mod('ch', 'Akordy od podstaw', 'Akordy', { level: 1, legacy: 1,
  intro: 'Akord to kilka dźwięków granych razem. Zbudujesz go z interwałów, które już znasz.' });

L({ key: 'ch-what', title: 'Czym jest akord',
  learn: 'Nauczysz się, czym jest akord, czym jest jego pryma i jak zbudować akord durowy z dwóch tercji.',
  needs: 'Znasz tercję małą i wielką oraz kwintę.',
  why: 'Akordy to harmonia – tło pod melodią. Od tej lekcji zaczynasz grać brzmienia, a nie pojedyncze dźwięki.',
  steps: [
    S('Akord to co najmniej trzy różne dźwięki grane jednocześnie. Najprostszy akord ma trzy dźwięki – to trójdźwięk.', '0,4,7'),
    S('Akordy budujemy, układając tercje jedna na drugiej. Zacznij od C. To pryma – dźwięk, od którego akord bierze nazwę.', '0'),
    S('Dodaj tercję wielką w górę: E (cztery półtony). Ten dźwięk nazywamy tercją akordu.', '0,4'),
    S('Nad E dodaj tercję małą: G (trzy półtony). G jest kwintą akordu – od C do G jest kwinta. Masz akord C-dur, zapisywany po prostu „C”.', '0,4,7'),
    S('Zagraj ten akord po kolei, a potem razem. Wszystkie trzy palce prawej ręki: 1 na C, 3 na E, 5 na G.', '0|4|7|0,4,7', 'a'),
  ],
  listen: 'Posłuchaj, jak z pojedynczych dźwięków powstaje pełne brzmienie.',
  seq: '0::0,4,7 5::5,9,12 7::7,11,14 0::0,4,7',
  goal: 'Budujesz akord durowy od dowolnego dźwięku: pryma, tercja wielka, kwinta.',
  apply: 'Zbuduj akord durowy od D. Uwaga: tercja wielka od D to F♯ – czarny klawisz.',
  tags: ['trójdźwięki'], covers: ['akord – czym jest', 'pryma akordu', 'budowanie akordów z interwałów', 'trójdźwięki durowe', 'wykorzystanie interwałów przy budowaniu akordów i melodii'] });

L({ key: 'ch-majmin', legacy: 4, title: 'Dur i moll',
  learn: 'Nauczysz się budować akord durowy i molowy oraz zmieniać jeden w drugi, przesuwając tylko tercję.',
  needs: 'Umiesz zbudować akord durowy.',
  why: 'Dur i moll to dwa podstawowe kolory harmonii. Prawie każda piosenka używa obu.',
  steps: [
    S('Zagraj C-dur: C, E, G.', '0,4,7'),
    S('Teraz przesuń środkowy dźwięk o półton w dół: E → E♭. Pryma i kwinta zostają. To akord c-moll, zapisywany „Cm”.', '0,3,7'),
    S('Posłuchaj obu po kolei. Ta jedna nuta zmienia jasny kolor na ciemny. W durze tercja jest wielka (4 półtony), w mollu mała (3).', '0,4,7|0,3,7'),
    S('W symbolach: sama litera to dur (C, F, G), litera z małym „m” to moll (Cm, Dm, Am).'),
  ],
  listen: 'Słuchaj środkowego dźwięku – tylko on się rusza.',
  seq: '0::0,4,7 0:m:0,3,7 2:m:2,5,9 9:m:-3,0,4 0::0,4,7',
  goal: 'Budujesz dur i moll od dowolnej nuty i rozpoznajesz je ze słuchu.',
  apply: 'Zagraj dur i moll od trzech różnych dźwięków. Która barwa pasuje do smutnej melodii?',
  tags: ['trójdźwięki'], covers: ['trójdźwięki molowe'] });

L({ key: 'ch-dimaug', title: 'Akord zmniejszony i zwiększony',
  learn: 'Nauczysz się dwóch rzadszych trójdźwięków: zmniejszonego i zwiększonego – oraz tego, dlaczego brzmią niestabilnie.',
  needs: 'Znasz akord durowy i molowy oraz tryton.',
  why: 'Akord zmniejszony pojawia się naturalnie w każdej tonacji, a w jazzie łączy akordy. Zwiększony daje efekt „zawieszenia” i ruchu.',
  steps: [
    S('Weź c-moll: C, E♭, G. Obniż kwintę o półton: G → G♭. Masz C zmniejszony (Cdim albo C°). Dwie tercje małe na sobie.', '0,3,7|0,3,6'),
    S('Między C a G♭ jest tryton – dlatego akord brzmi napięty i niestabilny.'),
    S('Teraz weź C-dur: C, E, G i podnieś kwintę: G → G♯. Masz C zwiększony (Caug albo C+). Dwie tercje wielkie na sobie.', '0,4,7|0,4,8'),
    S('Zwiększony jest symetryczny – dzieli oktawę na trzy równe części. Brzmi jak pytanie bez odpowiedzi.', '0,4,8|4,8,12'),
  ],
  listen: 'Porównaj cztery trójdźwięki od C: dur, moll, zmniejszony, zwiększony.',
  seq: '0::0,4,7 0:m:0,3,7 0:dim:0,3,6 0:aug:0,4,8 11:dim:-1,2,5',
  goal: 'Budujesz cztery rodzaje trójdźwięków od dowolnego dźwięku.',
  apply: 'Znajdź akord zmniejszony w gamie C-dur: zbuduj tercje od B (B, D, F).',
  tags: ['trójdźwięki'], covers: ['trójdźwięki zmniejszone', 'trójdźwięki zwiększone'] });

L({ key: 'ch-sus', title: 'Akordy sus2 i sus4',
  learn: 'Nauczysz się akordów zawieszonych sus2 i sus4, w których tercję zastępuje sekunda albo kwarta.',
  needs: 'Znasz akord durowy, sekundę i kwartę.',
  why: 'Akordy sus brzmią otwarcie i nowocześnie – są w popie, muzyce filmowej, neo-soulu i modal jazzie.',
  steps: [
    S('W akordzie durowym tercja decyduje o kolorze. Co się stanie, gdy ją usuniesz i zastąpisz innym dźwiękiem?', '0,4,7'),
    S('Zamień E na F (kwartę). To Csus4 – „sus” od angielskiego „suspended”, zawieszony. Brzmi jakby czekał, aż F zejdzie na E.', '0,5,7|0,4,7'),
    S('Zamień E na D (sekundę). To Csus2 – lżejszy, bardziej przestrzenny.', '0,2,7'),
    S('Akordy sus nie są ani durowe, ani molowe, bo nie mają tercji. Dlatego pasują w wielu miejscach.'),
  ],
  listen: 'Posłuchaj Csus4 → C: kwarta schodzi na tercję i napięcie się rozwiązuje.',
  seq: '0:sus4:0,5,7 0::0,4,7 0:sus2:0,2,7 7:sus4:-5,0,2 7::-5,-1,2',
  goal: 'Budujesz sus2 i sus4 i rozwiązujesz sus4 na dur.',
  apply: 'Zagraj G sus4 → G → C. To bardzo częste zakończenie w muzyce gospel i pop.',
  tags: ['trójdźwięki', 'sus'], covers: ['akordy sus2 i sus4'] });

L({ key: 'ch-color', title: 'Akordy add9, 6 i 6/9',
  learn: 'Nauczysz się dodawać do trójdźwięku jeden kolorowy dźwięk: nonę (add9) lub sekstę (6), a potem oba (6/9).',
  needs: 'Znasz akord durowy, sekstę i nonę.',
  why: 'To najprostszy sposób, żeby zwykły akord zabrzmiał bogaciej bez zmiany jego funkcji. Akord 6/9 to klasyczne jazzowe zakończenie.',
  steps: [
    S('Do C-dur dodaj D oktawę wyżej (nonę). To Cadd9: dur z dodaną noną. Wciąż brzmi jak C, tylko jaśniej.', '0,4,7|0,4,7,14'),
    S('Zamiast tego dodaj A (sekstę). To C6. Brzmi ciepło, trochę staroświecko – jak swing z lat 30.', '0,4,7,9'),
    S('Połącz oba: C, E, A, D (kwintę możesz pominąć). To C6/9 – nowoczesny, otwarty akord końcowy.', '0,4,9,14'),
    S('W molu działa to samo: Cm6 (C, E♭, G, A) to częsty akord toniki w jazzie molowym.', '0,3,7,9'),
  ],
  listen: 'Porównaj C, Cadd9, C6 i C6/9. Za każdym razem to „ten sam” akord C, ale w innym kolorze.',
  seq: '0:add9:0,4,7,14 0:6:0,4,7,9 0:6/9:-12,4,9,14 0:m6:0,3,7,9',
  goal: 'Dodajesz do akordu nonę i sekstę i grasz 6/9.',
  apply: 'Zakończ dowolną melodię akordem 6/9 zamiast zwykłym durem.',
  tags: ['rozszerzenia'], covers: ['akordy add9', 'akordy 6 i 6/9'] });

L({ key: 'ch-inv1', legacy: 5, title: 'Pierwszy przewrót',
  learn: 'Nauczysz się grać akord z tercją w basie, czyli w pierwszym przewrocie, i rozpoznawać, że to nadal ten sam akord.',
  needs: 'Umiesz zbudować trójdźwięk.',
  why: 'Przewroty pozwalają przechodzić między akordami małymi ruchami ręki i dopasować najwyższy dźwięk do melodii.',
  steps: [
    S('Zagraj C-dur: C, E, G. Najniższy dźwięk to pryma C. To układ zasadniczy (root position).', '0,4,7'),
    S('Przenieś C o oktawę w górę: E, G, C. Dźwięki te same, więc akord nadal nazywa się C. Ale na dole jest tercja E. To pierwszy przewrót.', '4,7,12'),
    S('Posłuchaj różnicy. Pierwszy przewrót brzmi lżej i mniej stabilnie.', '0,4,7|4,7,12'),
  ],
  listen: 'Najwyższy dźwięk zmienia się z G na C – akord ma teraz inną „melodię na górze”.',
  seq: '0::0,4,7 0:/3:4,7,12 5::5,9,12 5:/3:9,12,17', grade: 'inversion',
  goal: 'Grasz akord z tercją w basie i wiesz, że to nadal ten sam akord.',
  apply: 'Zagraj C, a potem F w pierwszym przewrocie (A, C, F). Ręka prawie się nie rusza.',
  tags: ['przewroty'], covers: ['przewroty akordów', 'root position'] });

L({ key: 'ch-inv2', legacy: 6, title: 'Drugi przewrót i płynne łączenie',
  learn: 'Nauczysz się drugiego przewrotu i wybierania układu, który jest najbliżej poprzedniego akordu.',
  needs: 'Znasz pierwszy przewrót.',
  why: 'Dzięki przewrotom grasz progresję w jednym miejscu klawiatury. To pierwszy krok do prowadzenia głosów.',
  steps: [
    S('Z pierwszego przewrotu (E, G, C) przenieś E o oktawę w górę: G, C, E. Na dole jest kwinta – to drugi przewrót.', '4,7,12|7,12,16'),
    S('Teraz zobacz, po co to wszystko. Zagraj C, a potem F w układzie zasadniczym – cała ręka skacze.', '0,4,7|5,9,12'),
    S('Teraz C, a potem F w drugim przewrocie (C, F, A). C zostaje, a pozostałe palce przesuwają się o krok. Brzmi gładko.', '0,4,7|0,5,9'),
    S('Zasada: z kilku możliwych przewrotów wybieraj ten, w którym palce ruszają się najmniej.'),
  ],
  listen: 'Porównaj skaczące akordy z płynnie połączonymi. Druga wersja brzmi jak jedna całość.',
  seq: '0::0,4,7 5:/5:0,5,9 7:/3:-1,2,7 0::0,4,7', grade: 'inversion',
  goal: 'Grasz trzy układy trójdźwięku i łączysz akordy najbliższymi przewrotami.',
  apply: 'Zanuć dowolny dźwięk akordu C i zagraj taki przewrót, w którym ta nuta jest na górze.',
  tags: ['przewroty', 'prowadzenie głosów'], covers: ['przewroty akordów'] });

L({ key: 'ch-slash', title: 'Inny dźwięk w basie: akordy z ukośnikiem',
  learn: 'Nauczysz się czytać i grać akordy z ukośnikiem, np. C/E i G/B, i tworzyć z nich schodzącą linię basu.',
  needs: 'Znasz przewroty trójdźwięków.',
  why: 'Akordy z ukośnikiem (slash chords) dają płynne linie basu – to sposób na „drogie” brzmienie najprostszych akordów.',
  steps: [
    S('Zapis C/E czytamy „C z E w basie”. Przed ukośnikiem jest akord, po nim – najniższy dźwięk. C/E to C-dur w pierwszym przewrocie.', '-8,0,7'),
    S('Bas może być też dźwiękiem spoza akordu: F/G to akord F-dur z G w basie. Brzmi jak miękka dominanta – bardzo częste w gospel i soulu.', '-5,5,9,12'),
    S('Najlepsze w slash chords jest to, że bas może iść po kolei. Posłuchaj: C – G/B – Am – C/G – F. Bas schodzi C, B, A, G, F.', '-12,4,7,12|-13,2,7,11|-15,0,4,9|-17,0,4,7|-19,0,5,9'),
    S('W ćwiczeniu najważniejszy jest najniższy dźwięk – aplikacja sprawdza, czy w basie jest właściwa nuta.'),
  ],
  listen: 'Słuchaj samego basu: schodzi po kolejnych białych klawiszach, a górne dźwięki prawie się nie ruszają.',
  seq: '0::0,4,7 7:/3:-1,2,7 9:m:-3,0,4 0:/5:-5,0,4 5::-7,-3,0', grade: 'inversion',
  goal: 'Czytasz zapis z ukośnikiem i grasz progresję ze schodzącym basem.',
  apply: 'Zagraj tę samą progresję od G: G – D/F♯ – Em – G/D – C.',
  tags: ['przewroty', 'bas'], covers: ['akordy z innym dźwiękiem w basie', 'slash chords'] });

L({ key: 'ch-symbols', title: 'Czytanie symboli akordów',
  learn: 'Nauczysz się szybko odczytywać symbol akordu – literę, znak i dopisek – i od razu budować akord na klawiaturze.',
  needs: 'Znasz dur, moll, zmniejszony, zwiększony, sus i nazwy z ♯ i ♭.',
  why: 'Muzycy jazzowi i popowi grają z symboli akordów. To szybszy zapis niż nuty i daje Ci swobodę wyboru układu.',
  steps: [
    S('Symbol czytaj od lewej. Pierwsza litera (z ewentualnym ♯ lub ♭) to pryma: F♯m zaczyna się od F♯, B♭ od B♭.'),
    S('Potem rodzaj: nic = dur, m (albo „-”) = moll, dim albo ° = zmniejszony, aug albo + = zwiększony, sus2/sus4 = zawieszony.'),
    S('Potem dopiski: 6, add9, później 7, 9, 13 – poznasz je w kolejnych modułach. Ukośnik zawsze oznacza dźwięk w basie.'),
    S('Przykład: F♯m. Pryma F♯, moll. Tercja mała od F♯ to A, kwinta to C♯. Gotowe: F♯, A, C♯.', '6,9,13'),
  ],
  listen: 'Posłuchaj akordów z ćwiczenia. Każdy zbudujesz w ten sam sposób: pryma, rodzaj, dopiski.',
  seq: '2::2,6,9 6:m:6,9,13 10::-2,2,5 3:m:3,6,10 11:dim:-1,2,5 4:sus4:4,9,11',
  goal: 'Odczytujesz symbol akordu i od razu go grasz.',
  apply: 'Weź dowolną piosenkę z akordami z internetu i zagraj jej akordy, czytając symbole.',
  tags: ['trójdźwięki', 'zapis'], covers: ['czytanie symboli akordów', 'budowanie poznanych akordów od dowolnego dźwięku'] });

L({ key: 'ch-diatonic', title: 'Akordy na stopniach gamy',
  learn: 'Nauczysz się zbudować akord na każdym stopniu gamy durowej i zobaczysz, że w każdej tonacji wychodzi ten sam wzór.',
  needs: 'Znasz stopnie gamy, dur, moll i zmniejszony.',
  why: 'To lista „akordów, które pasują” w danej tonacji. Od niej zaczyna się dobieranie akordów do melodii i komponowanie.',
  steps: [
    S('Zharmonizować gamę to zbudować akord na każdym jej stopniu, używając tylko dźwięków tej gamy. W C-dur: same białe klawisze, tercja na tercji.'),
    S('Na 1. stopniu: C–E–G = C (dur). Na 2.: D–F–A = Dm (moll). Na 3.: E–G–B = Em (moll).', '0,4,7|2,5,9|4,7,11'),
    S('Na 4.: F–A–C = F (dur). Na 5.: G–B–D = G (dur). Na 6.: A–C–E = Am (moll). Na 7.: B–D–F = B° (zmniejszony).', '5,9,12|7,11,14|9,12,16|11,14,17'),
    S('Wzór dla każdej tonacji durowej: dur, moll, moll, dur, dur, moll, zmniejszony. Zapisujemy go cyframi rzymskimi: I, ii, iii, IV, V, vi, vii°. Duża cyfra = dur, mała = moll.'),
  ],
  listen: 'Posłuchaj siedmiu akordów C-dur po kolei. Zwróć uwagę, które brzmią jasno, a które ciemno.',
  seq: '0::0,4,7 2:m:2,5,9 4:m:4,7,11 5::5,9,12 7::7,11,14 9:m:9,12,16 11:dim:11,14,17 0::12,16,19',
  goal: 'Budujesz akordy na wszystkich stopniach gamy durowej i znasz wzór I ii iii IV V vi vii°.',
  apply: 'Zmień tonację na G i zagraj siedem akordów jeszcze raz. Wzór dur/moll się nie zmienia.',
  tags: ['trójdźwięki', 'harmonia'], covers: ['harmonizacja gamy', 'akordy na stopniach gamy'] });

L({ key: 'ch-ear', title: 'Słuch: rodzaje trójdźwięków', task: 'ear',
  learn: 'Nauczysz się rozpoznawać ze słuchu akord durowy, molowy, zmniejszony i zwiększony.',
  needs: 'Znasz cztery rodzaje trójdźwięków.',
  why: 'Słysząc rodzaj akordu, zagrasz piosenkę ze słuchu i szybciej zrozumiesz, co dzieje się w nagraniu.',
  steps: [
    S('Dur – jasny i stabilny. Moll – ciemniejszy, ale też spokojny.', '0,4,7|0,3,7'),
    S('Zmniejszony – ciasny i napięty. Zwiększony – rozmyty, „zawieszony w powietrzu”.', '0,3,6|0,4,8'),
    S('W ćwiczeniu każdy akord zabrzmi od innego dźwięku, najpierw po kolei, potem razem.'),
  ],
  listen: 'Nie analizuj – zapytaj siebie, jakie wrażenie robi akord: jasny, ciemny, ciasny czy rozmyty.',
  ear: { q: 'Jaki to akord?', rounds: 8, transpose: true, items: [
    { label: 'Durowy', n: ['0|4|7|0,4,7'] }, { label: 'Molowy', n: ['0|3|7|0,3,7'] },
    { label: 'Zmniejszony', n: ['0|3|6|0,3,6'] }, { label: 'Zwiększony', n: ['0|4|8|0,4,8'] }] },
  goal: 'Rozpoznajesz ze słuchu cztery rodzaje trójdźwięków.',
  apply: 'Posłuchaj ulubionej piosenki i spróbuj określić, czy pierwszy akord jest durowy, czy molowy.',
  tags: ['słuch', 'trójdźwięki'], covers: ['rozpoznawanie akordów ze słuchu', 'rozpoznawanie akordów durowych i molowych'] });
