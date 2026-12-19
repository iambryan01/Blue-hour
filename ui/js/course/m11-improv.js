// Moduł 11 – skale jazzowe i improwizacja: od dwóch dźwięków do języka bebopu.
import { mod, L, S } from './build.js';

mod('im', 'Skale jazzowe i improwizacja', 'Improwizacja', { level: 3, legacy: 5,
  intro: 'Improwizacja to komponowanie w czasie rzeczywistym. Zaczniesz od dwóch dźwięków, skończysz na języku bebopu.' });

L({ key: 'im-qa', legacy: 20, title: 'Pytanie i odpowiedź', jam: 0,
  learn: 'Nauczysz się budować krótką frazę z pytania i odpowiedzi – pierwszy krok do improwizacji.',
  needs: 'Znasz gamę C-dur i umiesz grać z klikiem.',
  why: 'Improwizacja to rozmowa. Fraza (muzyczne zdanie), oddech, odpowiedź – jak w wokalu.',
  steps: [
    S('Improwizacja to tworzenie melodii na bieżąco. Nie musisz grać szybko ani dużo – wystarczą dwa, trzy dźwięki i dobry rytm.'),
    S('Fraza to muzyczne zdanie. Zagraj pierwsze trzy nuty jak krótkie pytanie. Zrób oddech (pauzę). Pozostałe trzy zagraj jak odpowiedź, kończąc niżej.', '0|4|7|9|7|4', 'a'),
    S('Cisza jest częścią solówki. Pauza daje słuchaczowi czas, żeby usłyszeć Twój pomysł.'),
  ],
  listen: 'Posłuchaj, jak druga połowa „odpowiada” na pierwszą.',
  line: '0 4 7 9 7 4',
  goal: 'Budujesz frazę z pytania i odpowiedzi, z pauzą między nimi.',
  apply: 'W jamie graj 1 takt pytania, 1 takt ciszy, 1 takt odpowiedzi. Nagraj i odsłuchaj.',
  tags: ['improwizacja', 'fraza'], covers: ['czym jest improwizacja', 'budowanie fraz', 'call and response', 'wykorzystanie ciszy', 'improwizacja dwoma-trzema dźwiękami'] });

L({ key: 'im-penta', legacy: 21, title: 'Pentatonika durowa i molowa', jam: 0,
  learn: 'Nauczysz się pentatoniki durowej i molowej: pięciu dźwięków, z których łatwo zbudować melodię.',
  needs: 'Znasz gamę durową i stopnie.',
  why: 'Pentatonika „pasuje” prawie zawsze – nie ma w niej dźwięków, które mocno się gryzą. Bezpieczny start solówki.',
  steps: [
    S('Pentatonika durowa to stopnie 1, 2, 3, 5, 6 gamy durowej. W C: C, D, E, G, A. Bez F i B – dźwięków, które tworzą półtony.', '0|2|4|7|9', 'a'),
    S('Pentatonika molowa to te same dźwięki od A: A, C, D, E, G. To pentatonika durowa C zagrana od tonacji równoległej.', '-3|0|2|4|7', 'a'),
    S('Nie graj ich w górę i w dół! Wybierz trzy dźwięki i wymyśl z nich dwie różne melodie – zmieniając rytm.'),
  ],
  listen: 'Posłuchaj, jak swobodnie brzmi pentatonika – nic się nie gryzie.',
  line: '0 2 4 7 9 7 4 2 0',
  goal: 'Grasz pentatonikę durową i molową i tworzysz z niej krótkie motywy.',
  apply: 'W jamie ii–V–I graj pentatonikę C nad całą kadencją; potem tylko trzy jej nuty.',
  tags: ['improwizacja', 'skale'], covers: ['pentatonika durowa i molowa', 'budowanie prostych melodii'] });

L({ key: 'im-blues', legacy: 25, title: 'Skala bluesowa i blue note', q: '7', jam: 1,
  learn: 'Nauczysz się skali bluesowej i charakterystycznego przejścia z tercji małej na wielką.',
  needs: 'Znasz pentatonikę molową.',
  why: 'Blue note to dźwięk, który definiuje blues i duży kawałek jazzu, soulu i rocka.',
  steps: [
    S('Skala bluesowa to pentatonika molowa z dodanym ♭5: C, E♭, F, G♭, G, B♭.', '0|3|5|6|7|10', 'a'),
    S('G♭ (♭5) to „blue note” – prześlizgnij się przez niego zamiast się zatrzymywać: F → G♭ → G.', '5|6|7', 'a'),
    S('Nad akordem durowym (C7) zagraj E♭, a potem E. Ten lekki zgrzyt ♭3 → 3 to jeden z najbardziej bluesowych gestów.', '3|4', 'a'),
  ],
  listen: 'Słuchaj prześlizgu przez dodatkowy klawisz.',
  line: '0 3 5 6 7 10 7 3 4',
  goal: 'Grasz skalę bluesową i „przesuwasz” ♭3 do 3.',
  apply: 'W jamie blues graj tylko 3 nuty: ♭3, 4, ♭5 → 5. Zmieniaj rytm, nie nuty.',
  tags: ['blues', 'skale'], covers: ['skala bluesowa'] });

L({ key: 'im-targets', legacy: 22, title: 'Dźwięki akordu na „raz”', jam: 0,
  learn: 'Nauczysz się trafiać w tercję każdego akordu na „raz”, żeby melodia sama pokazywała zmianę harmonii.',
  needs: 'Znasz ii–V–I i tercje akordów.',
  why: 'Nuty docelowe (target notes) to kręgosłup solówki przez zmiany akordów.',
  steps: [
    S('Nuta docelowa to dźwięk akordu – najczęściej tercja albo septyma – w który celujesz na mocnej części taktu.'),
    S('Nad Dm7 trafiaj w F, nad G7 w B, nad Cmaj7 w E. Już te trzy dźwięki „opowiadają” całą kadencję.', '5|11|4', 'a'),
    S('Między nimi możesz grać cokolwiek – ważne, żeby na „raz” wylądować w celu.'),
  ],
  listen: 'Policz głośno 1, 2, 3, 4. Na każdą jedynkę graj pokazaną nutę.',
  seq: '2:m7:5 7:7:11 0:maj7:4', kind: 'line', grade: 'line',
  goal: 'Trafiasz w tercję każdego akordu na „raz”.',
  apply: 'W jamie ii–V–I na „raz” graj tercję, resztę taktu improwizuj.',
  tags: ['improwizacja', 'nuty docelowe'], covers: ['improwizowanie dźwiękami akordowymi', 'target notes', 'arpeggia'] });

L({ key: 'im-approach', legacy: 23, title: 'Podejście półtonem', jam: 0,
  learn: 'Nauczysz się dochodzić do nuty docelowej półtonem od dołu – jazzowego „zaśpiewu”, który zgrzyta i od razu się rozwiązuje.',
  needs: 'Znasz nuty docelowe i chromatykę.',
  why: 'Chromatyczne podejście dodaje jazzowego charakteru. Zgrzyt rozwiązuje się od razu, więc brzmi celowo.',
  steps: [
    S('Approach note (nuta podejścia) to dźwięk tuż obok celu. Dotknij klawisza po lewej od celu, potem zagraj cel i przytrzymaj go dłużej.', '4|5|10|11|3|4', 'a'),
    S('Pierwsza nuta może zgrzytać. Sens usłyszysz dopiero po drugiej. Dlatego nuta podejścia wypada na słabej części taktu („i”), a cel na mocnej.'),
  ],
  listen: 'Nie zatrzymuj się na dźwięku podejścia.',
  seq: '2:m7:4 2:m7:5 7:7:10 7:7:11 0:maj7:3 0:maj7:4', kind: 'line', grade: 'line',
  goal: 'Dochodzisz do nuty docelowej półtonem od dołu.',
  apply: 'W jamie przed każdą tercją na „raz” zagraj półton niżej na „cztery i”.',
  tags: ['improwizacja', 'chromatyka'], covers: ['approach notes', 'chromatyczne podejścia'] });

L({ key: 'im-enclose', legacy: 36, title: 'Okrążenie celu (enclosure)', jam: 0,
  learn: 'Nauczysz się okrążać nutę docelową dźwiękiem z góry i z dołu, zanim w nią trafisz.',
  needs: 'Znasz podejście półtonem.',
  why: 'Okrążenia (enclosures) to charakterystyczny gest bebopu – ozdabiają nuty akordu.',
  steps: [
    S('Zamiast od razu trafić w cel, zagraj nutę nad nim (z gamy), potem tuż pod nim (półton) i dopiero cel.', '5|3|4', 'a'),
    S('Powtórz ten gest wokół kolejnej nuty: A – F♯ – G.', '9|6|7', 'a'),
  ],
  listen: 'Słuchaj, jak melodia „krąży” wokół celu, zanim w niego trafi.',
  line: '5 3 4 9 6 7',
  goal: 'Otaczasz nutę docelową z góry i z dołu, zanim w nią trafisz.',
  apply: 'W jamie ii–V–I otocz tercję każdego akordu przed „raz”.',
  tags: ['bebop', 'chromatyka'], covers: ['enclosures'] });

L({ key: 'im-modes', legacy: 39, title: 'Tryby: dorycki, miksolidyjski, lidyjski', q: 'm7', jam: 3,
  learn: 'Nauczysz się trzech najważniejszych skal modalnych: doryckiej, miksolidyjskiej i lidyjskiej – i tego, nad jakimi akordami brzmią.',
  needs: 'Znasz gamę durową i stopnie.',
  why: 'Skale modalne to podstawa improwizacji nad akordami m7, 7 i maj7 oraz utworów modalnych.',
  steps: [
    S('Tryb (skala modalna) to gama durowa zagrana od innego stopnia. Białe klawisze od D do D to skala dorycka.', '2|4|5|7|9|11|12|14', 'a'),
    S('Dorycka brzmi jak moll z jaśniejszą sekstą (B zamiast B♭ w d-moll). Pasuje do akordu m7.'),
    S('Białe klawisze od G do G to miksolidyjska – dur z obniżoną septymą. Pasuje do akordu 7.', '7|9|11|12|14|16|17|19', 'a'),
    S('Od F do F – lidyjska: dur z podwyższoną kwartą (B zamiast B♭). Pasuje do maj7, szczególnie maj7♯11.', '5|7|9|11|12|14|16|17', 'a'),
    S('Pozostałe tryby: jońska (od C – zwykła durowa), frygijska (od E – ciemna, hiszpańska), eolska (od A – molowa naturalna), lokrycka (od B – nad ø7).'),
  ],
  listen: 'Posłuchaj szóstego dźwięku skali doryckiej – jest wyższy niż w zwykłej gamie molowej.',
  line: '0 3 5 2 5 7 5 9 10',
  goal: 'Grasz skale dorycką, miksolidyjską i lidyjską i wiesz, nad jakim akordem której użyć.',
  apply: 'Włącz jam „Dorian • vamp” i rozwijaj jeden motyw przez cztery takty.',
  tags: ['modalne', 'skale'], covers: ['skala jońska', 'skala dorycka', 'skala frygijska', 'skala lidyjska', 'skala miksolidyjska', 'skala eolska', 'skala lokrycka', 'harmonia modalna'] });

L({ key: 'im-motif', title: 'Motyw i jego rozwijanie', jam: 3,
  learn: 'Nauczysz się budować solówkę z jednego motywu: powtarzać go, przesuwać i zmieniać, zamiast grać przypadkowe dźwięki.',
  needs: 'Znasz frazę i pytanie–odpowiedź.',
  why: 'Najlepsze solówki opowiadają historię. Motyw to bohater tej historii – słuchacz go rozpoznaje i śledzi jego zmiany.',
  steps: [
    S('Motyw to krótki, rozpoznawalny pomysł: 3–5 dźwięków z wyraźnym rytmem.', '0|3|5', 'a'),
    S('Sekwencja: ten sam motyw od innego dźwięku skali.', '0|3|5|2|5|7', 'a'),
    S('Inne sposoby rozwijania: zmień tylko rytm, zmień tylko ostatnią nutę, zagraj motyw od tyłu, rozciągnij go dwa razy wolniej.'),
    S('Narracja solówki: przedstaw motyw, rozwiń go, zbuduj napięcie (wyżej, gęściej, głośniej), a na koniec wróć do prostoty.'),
  ],
  listen: 'Posłuchaj motywu i jego przesunięcia. Rozpoznajesz go mimo zmiany wysokości?',
  line: '0 3 5 2 5 7 3 7 9', q: 'm7',
  goal: 'Rozwijasz motyw przez powtórzenie, sekwencję i zmianę rytmu.',
  apply: 'Nagraj w jamie chorus zbudowany z jednego motywu – bez żadnego innego materiału.',
  tags: ['improwizacja', 'motyw'], covers: ['motywy muzyczne', 'rozwijanie motywów', 'budowanie narracji muzycznej', 'tworzenie własnych fraz', 'budowanie napięcia w solówce'] });

L({ key: 'im-bebop', legacy: 37, title: 'Bebopowa skala dominantowa', q: '7',
  learn: 'Nauczysz się bebopowej skali dominantowej, która w ósemkach stawia dźwięki akordu na mocne części taktu.',
  needs: 'Znasz skalę miksolidyjską i ósemki.',
  why: 'Nad akordem 7 dodatkowa nuta ustawia składniki akordu na mocnych częściach taktu. To sekret płynnych linii bebopu.',
  steps: [
    S('Skala bebopowa dominantowa to miksolidyjska z dodanym dźwiękiem: wielką septymą jako przejściem. Od C w dół: C, B, B♭, A, G, F, E, D, C.', '12|11|10|9|7|5|4|2|0', 'a'),
    S('Grając ósemkami od prymy w dół, trafiasz dźwiękami akordu (C, B♭, G, E) na „raz, dwa, trzy, cztery”.'),
  ],
  listen: 'Graj po dwie nuty na uderzenie. Dźwięki akordu wypadają razem z pulsem.',
  line: '12 11 10 9 7 5 4 2 0',
  goal: 'Grasz bebopową skalę dominantową w dół ósemkami.',
  apply: 'Nad G7 w jamie ii–V–I zagraj tę skalę od G w dół.',
  tags: ['bebop', 'skale'], covers: ['skale bebopowe', 'język bebopu', 'licki'] });

L({ key: 'im-line', legacy: 38, title: 'Linia przez zmianę akordu', jam: 0,
  learn: 'Nauczysz się prowadzić melodię przez zmianę akordu najmniejszym możliwym krokiem.',
  needs: 'Znasz arpeggia i nuty docelowe.',
  why: 'Granie „przez zmiany” – melodia pokazuje harmonię bez akompaniamentu. To łączenie skal z arpeggiami.',
  steps: [
    S('Zagraj arpeggio Dm7 w górę: D, F, A, C.', '2|5|9|12', 'a'),
    S('Z C przejdź o półton w dół na B – tercję G7 – i zejdź arpeggiem G7: B, A, G, F.', '11|9|7|5', 'a'),
    S('F (septyma G7) schodzi o półton na E – tercję Cmaj7. Melodia nie przerywa się na kresce taktowej.', '4'),
  ],
  listen: 'Słuchaj, jak linia płynie przez zmiany akordów bez skoków.',
  seq: '2:m7:2 2:m7:5 2:m7:9 2:m7:12 7:7:11 7:7:9 7:7:7 7:7:5 0:maj7:4', kind: 'line', grade: 'line',
  goal: 'Prowadzisz linię melodyczną przez zmianę akordu najmniejszym krokiem.',
  apply: 'Nagraj w jamie chorus, w którym linia nie przerywa się na kresce taktowej.',
  tags: ['bebop', 'nuty docelowe'], covers: ['improwizacja nad ii-v-i', 'łączenie skal z arpeggiami'] });

L({ key: 'im-guide', title: 'Linia z guide tones', jam: 0,
  learn: 'Nauczysz się guide tone line – melodii zbudowanej z tercji i septym, która płynie przez całą progresję małymi krokami.',
  needs: 'Znasz guide tones w akompaniamencie.',
  why: 'To szkielet każdej dobrej solówki przez zmiany. Gdy go słyszysz, możesz go ozdabiać – i nigdy się nie zgubisz.',
  steps: [
    S('Weź z każdego akordu jeden dźwięk – tercję albo septymę – tak, żeby linia szła o półton albo cały ton, albo stała w miejscu.'),
    S('Dm7 – G7 – Cmaj7 – A7: C → B → B → C♯… albo F → F → E → E.', '12|11|11|13', 'a'),
    S('Graj tę linię długimi nutami (po całym takcie). Potem ozdabiaj ją podejściami i okrążeniami.'),
  ],
  listen: 'Słuchaj, jak kilka długich dźwięków wystarcza, żeby usłyszeć całą harmonię.',
  seq: '2:m7:12 7:7:11 0:maj7:11 9:7:13 2:m7:12 7:7:11', kind: 'line', grade: 'line',
  goal: 'Grasz guide tone line przez progresję małymi krokami.',
  apply: 'Zagraj guide tone line przez bluesa: C7 – F7 – C7 (E → E♭ → E).',
  tags: ['improwizacja', 'prowadzenie głosów'], covers: ['guide tone lines'] });

L({ key: 'im-alt', legacy: 44, title: 'Skala alterowana', r: 7, q: '7alt',
  learn: 'Nauczysz się skali alterowanej, która daje dominancie największe napięcie przed rozwiązaniem.',
  needs: 'Znasz moll melodyczną i alteracje.',
  why: 'Nad dominantą, która rozwiązuje się na tonikę – maksimum napięcia przed ulgą.',
  steps: [
    S('Skala alterowana to 7. tryb molowej melodycznej. Dla G7: A♭-moll melodyczna od G: G, A♭, B♭, B, C♯, E♭, F.', '-5|-4|-2|-1|1|3|5', 'a'),
    S('Zawiera wszystkie alteracje: ♭9 (A♭), ♯9 (B♭), ♭5 (C♯), ♭13 (E♭) oraz tercję (B) i septymę (F).'),
    S('Graj 2–3 dźwięki z tej skali na dominancie i rozwiązuj je do najbliższego dźwięku toniki.'),
  ],
  listen: 'Po skali zagraj akord C-dur i usłysz ulgę.',
  line: '-5 -4 -2 -1 1 3 5 7',
  goal: 'Grasz skalę alterowaną nad G7 i rozwiązujesz napięcie na C.',
  apply: 'Nad G7 w jamie ii–V–I graj 2–3 nuty ze skali alterowanej, potem tercję Cmaj7.',
  tags: ['alteracje', 'skale'], covers: ['skala alterowana', 'tryby skali molowej melodycznej', 'skala lidyjska dominantowa'] });

L({ key: 'im-symmetric', legacy: 46, title: 'Skale symetryczne: zmniejszona i całotonowa', r: 7, q: '7♭9',
  learn: 'Nauczysz się symetrycznej skali zmniejszonej półton–cały ton nad dominantą 7♭9 oraz skali całotonowej.',
  needs: 'Znasz alteracje.',
  why: 'Skale symetryczne dają charakterystyczne, „nowoczesne” brzmienia i wzory, które można przesuwać.',
  steps: [
    S('Skala zmniejszona półton–cały ton: od G – G, A♭, B♭, B, C♯, D, E, F. Wzór powtarza się co trzy półtony.', '-5|-4|-2|-1|1|2|4|5', 'a'),
    S('Pasuje do dominanty 7♭9 z 13. Wytnij cztery nuty i przesuń je o tercję małą – brzmią tak samo „na miejscu”.'),
    S('Skala całotonowa: same całe tony, np. G, A, B, C♯, D♯, F. Ma tylko sześć dźwięków i brzmi rozmyto – pasuje do akordu 7♯5.', '-5|-3|-1|1|3|5', 'a'),
  ],
  listen: 'Posłuchaj powtarzającego się wzoru półton–cały ton.',
  line: '-5 -4 -2 -1 1 2 4 5 7',
  goal: 'Grasz skalę zmniejszoną i całotonową nad dominantą.',
  apply: 'Wymyśl 4-nutowy motyw ze skali zmniejszonej i przesuwaj go o 3 półtony w górę nad G7.',
  tags: ['skale', 'symetria'], covers: ['skale zmniejszone', 'skala całotonowa'] });

L({ key: 'im-chordscale', title: 'Akord i skala: wiele możliwości', task: 'explore',
  learn: 'Nauczysz się, jak dobierać skalę do akordu – i że jeden akord może mieć kilka dobrych skal.',
  needs: 'Znasz tryby, pentatoniki, skalę bluesową, alterowaną i zmniejszoną.',
  why: 'Skala to zestaw dźwięków do wyboru, a nie ćwiczenie palcowe. Wybór skali zmienia kolor solówki tak samo jak wybór akordu zmienia kolor harmonii.',
  steps: [
    S('Relacja akord–skala: skala zawiera dźwięki akordu plus dźwięki „pomiędzy”. Dla Cmaj7 (C, E, G, B) skala jońska dodaje D, F, A.'),
    S('Nad jednym akordem masz wybór: nad G7 – miksolidyjska (spokojnie), bebopowa (płynne ósemki), alterowana (mocne napięcie), zmniejszona (symetryczny kolor), bluesowa (brud i ekspresja).'),
    S('Dobór do progresji: patrz na funkcję. ii–V–I w C-dur: dorycka na Dm7, miksolidyjska albo alterowana na G7, jońska albo lidyjska na Cmaj7.'),
  ],
  listen: 'Porównaj kilka skal nad tym samym G7.',
  explore: {
    start: { sym: 'G7', n: '-17,-1,5' },
    paths: [
      { name: 'G7 + miksolidyjska', n: '-17,-1,5|7|9|11|12|14|16|17|19', why: 'Dźwięki z C-dur. Spokojna, „diatoniczna” barwa.' },
      { name: 'G7 + alterowana', n: '-17,-1,5|7|8|10|11|13|15|17|19', why: '♭9, ♯9, ♭5, ♭13 – ostre napięcie, które domaga się rozwiązania na C.' },
      { name: 'G7 + bluesowa', n: '-17,-1,5|7|10|12|13|14|17|19', why: 'Ekspresja i „brud”. Dźwięk B♭ zderza się z B akordu – celowo.' },
    ],
    goals: [
      { t: 'Zagraj nad G7 akord-zbiór dźwięków z C-dur (co najmniej trzy dźwięki naraz z jednej skali).', test: 'diatonic', hint: 'Np. F, A, C nad G w basie.' },
      { t: 'Zagraj co najmniej trzy dźwięki naraz, z których przynajmniej jeden jest spoza C-dur.', test: 'outside', hint: 'Np. A♭ i E♭ z alterowanej.' },
    ],
  },
  goal: 'Dobierasz skalę do akordu i do efektu, jaki chcesz uzyskać.',
  apply: 'Nad jednym akordem G7 zagraj cztery krótkie frazy, za każdym razem z inną skalą.',
  tags: ['skale', 'improwizacja'], covers: ['relacja pomiędzy akordem i skalą', 'dobieranie skal do progresji', 'różne możliwości skalowe dla jednego akordu', 'wykorzystanie skal w prawdziwych frazach', 'outside playing', 'improwizacja modalna'] });

L({ key: 'im-transcribe', title: 'Ze słuchu: powtórz i zapisz frazę', byEar: true,
  learn: 'Nauczysz się powtarzać usłyszaną melodię i zapisywać ją – czyli robić prostą transkrypcję.',
  needs: 'Rozpoznajesz interwały i kierunek melodii, znasz pięciolinię.',
  why: 'Transkrypcja – przepisywanie solówek mistrzów ze słuchu – to najstarsza metoda nauki języka jazzu.',
  steps: [
    S('Posłuchaj frazy kilka razy. Zaśpiewaj ją, zanim dotkniesz klawiatury.'),
    S('Znajdź pierwszy dźwięk (w tej frazie to C). Potem dla każdego kolejnego zapytaj: wyżej czy niżej? Krok czy skok?', '0'),
    S('Po zagraniu całej frazy zapisz ją: nazwy dźwięków albo nuty na pięciolinii. Tak powstaje transkrypcja.'),
  ],
  listen: 'Słuchaj kierunku i wielkości każdego kroku.',
  line: '0 4 7 9 7 4 2 0',
  goal: 'Powtarzasz ze słuchu krótką frazę i zapisujesz jej dźwięki.',
  apply: 'Wybierz krótką (4–6 dźwięków) frazę z ulubionego nagrania i przepisz ją tą metodą.',
  tags: ['słuch', 'improwizacja'], covers: ['powtarzanie usłyszanych melodii', 'transkrypcja prostych fragmentów'] });

L({ key: 'im-project', title: 'Projekt 8: solo nad bluesem', jam: 1,
  learn: 'Nagrasz trzy chorusy własnej improwizacji nad 12-taktowym bluesem i przeanalizujesz je z pomocą aplikacji.',
  needs: 'Znasz formę bluesa, skalę bluesową, motywy i nuty docelowe.',
  why: 'To połączenie wszystkiego z tego modułu w prawdziwej sytuacji muzycznej: z zespołem, w formie, w czasie.',
  steps: [
    S('Plan: chorus 1 – motyw z 2–3 dźwięków i dużo ciszy. Chorus 2 – rozwijasz motyw, trafiasz w tercje akordów na zmianach. Chorus 3 – budujesz napięcie i wracasz do motywu.'),
    S('W jamie „Blues • 12 taktów” naciśnij „Nagraj”. Po zakończeniu aplikacja policzy frazy, pauzy i trafienia w dźwięki akordu na mocnych częściach taktu.'),
    S('Ocena piękna należy do Ciebie: odsłuchaj nagranie bez grania i zapytaj, czy słychać historię.'),
    S('Najpierw rozgrzewka poniżej: zagraj guide tone line przez bluesa (tercje akordów).'),
  ],
  listen: 'Posłuchaj tercji akordów bluesa – to Twoje bezpieczne cele.',
  seq: '0:7:4 0:7:4 5:7:9 5:7:9 0:7:4 0:7:4 7:7:11 5:7:9 0:7:4 7:7:11', kind: 'line', grade: 'line',
  goal: 'Nagrywasz i analizujesz trzy chorusy improwizacji nad bluesem.',
  apply: 'Otwórz jam „Blues • 12 taktów”, nagraj trzy chorusy i wyeksportuj nagranie do MIDI.',
  tags: ['improwizacja', 'blues'], covers: ['improwizacja nad bluesem', 'projekt: solo nad bluesem'] });
