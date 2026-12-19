// Moduł 12 – zaawansowana harmonia, reharmonizacja i transformacje progresji.
import { mod, L, S } from './build.js';

mod('re', 'Reharmonizacja i zaawansowana harmonia', 'Reharmonizacja', { level: 5, legacy: 10,
  intro: 'Zmieniasz akordy, nie zmieniając melodii. Po tym module zamienisz prostą progresję w kilka wersji jazzowych, neo-soulowych i R&B.' });

L({ key: 're-what', title: 'Reharmonizacja: ta sama melodia, inne akordy', task: 'explore',
  learn: 'Nauczysz się, czym jest reharmonizacja: znajdziesz kilka różnych akordów pod tym samym dźwiękiem melodii i usłyszysz, jak zmieniają jego znaczenie.',
  needs: 'Umiesz dobierać akordy do melodii i znasz dominanty wtrącone.',
  why: 'Reharmonizacja to najpotężniejsze narzędzie aranżera. Ta sama melodia może brzmieć radośnie, nostalgicznie albo mrocznie – zależnie od akordu pod nią.',
  steps: [
    S('Melodia gra E. W prostej harmonii pod spodem jest C – E to tercja akordu. Spokojnie i jasno.', '-12,0,4,7,16'),
    S('Pod tym samym E zagraj Am7 – E jest kwintą. Miękko i melancholijnie.', '-15,0,4,7,16'),
    S('Fmaj7 – E to septyma wielka. Rozmarzenie, przestrzeń.', '-19,0,4,9,16'),
    S('A7 – E to kwinta dominanty. Pojawia się napięcie i chęć ruchu do Dm.', '-15,1,4,7,16'),
    S('C♯ø7 albo B♭13 (E jako ♯11) – coraz dalej od tonacji, coraz bardziej kolorowo. Zasada: dźwięk melodii musi mieć sensowną rolę w nowym akordzie.', '-14,2,8,16'),
  ],
  listen: 'Melodia (najwyższy dźwięk) się nie zmienia. Zmienia się jej znaczenie.',
  explore: {
    start: { sym: 'C (melodia E)', n: '-12,0,4,7,16' },
    paths: [
      { name: 'E jako tercja: C', n: '-12,0,4,7,16', why: 'Najprostsza harmonizacja. Melodia w akordzie toniki – stabilnie.' },
      { name: 'E jako kwinta: Am7', n: '-15,0,4,7,16', why: 'Akord z rodziny toniki, ale ciemniejszy. Trzy wspólne dźwięki z C.' },
      { name: 'E jako septyma: Fmaj7', n: '-19,0,4,9,16', why: 'Subdominanta. E jako septyma wielka brzmi marzycielsko.' },
      { name: 'E jako kwinta dominanty: A7', n: '-15,1,4,7,16', why: 'Dominanta wtrącona do Dm. C♯ wprowadza napięcie.' },
      { name: 'E jako ♯11: B♭13', n: '-14,2,8,16', why: 'Daleko od tonacji. E (♯11) nad B♭ to kolor lidyjski – bardzo nowoczesny.' },
    ],
    goals: [
      { t: 'Zagraj akord, w którym jest dźwięk E (melodia zostaje), ale który NIE jest akordem C.', test: 'hasPc:4&notDeg:0', hint: 'Am7, Fmaj7, A7, Em…' },
      { t: 'Zagraj akord zawierający E z co najmniej jednym dźwiękiem spoza C-dur.', test: 'hasPc:4&outside', hint: 'A7 (C♯) albo B♭13.' },
      { t: 'Zagraj akord dominantowy, w którym E jest jednym z dźwięków.', test: 'hasPc:4&dominant', hint: 'A7, C7, F♯7♭9…' },
    ],
  },
  goal: 'Znajdujesz kilka akordów pod tym samym dźwiękiem melodii i słyszysz, jak zmieniają jej znaczenie.',
  apply: 'Weź jedną długą nutę z ulubionej melodii i zharmonizuj ją na cztery sposoby.',
  tags: ['reharmonizacja'], covers: ['czym jest reharmonizacja', 'jak zmienić akordy bez zmieniania melodii', 'jak znaleźć alternatywne akordy dla danej melodii', 'substytucje harmoniczne'] });

L({ key: 're-modal', title: 'Akordy zapożyczone: molowa subdominanta',
  learn: 'Nauczysz się pożyczać akordy z tonacji jednoimiennej molowej – przede wszystkim molowej subdominanty (iv) – i usłyszysz ich nostalgiczny kolor.',
  needs: 'Znasz tonacje jednoimienne i funkcje.',
  why: 'Modal interchange (wymiana modalna) to jeden z najczęstszych „wzruszających” zabiegów w popie, soulu, R&B i jazzie.',
  steps: [
    S('C-dur i c-moll mają tę samą tonikę. Możesz pożyczać akordy z c-moll do C-dur: Fm, A♭maj7, B♭7, E♭maj7.'),
    S('Najsłynniejszy: Fm (albo Fm6) zamiast F. Posłuchaj C – F – C, a potem C – Fm – C. A♭ w Fm schodzi na G – efekt „westchnienia”.', '-12,0,4,7|-19,0,5,9|-12,0,4,7|-19,0,5,8|-12,0,4,7'),
    S('Kolejność często spotykana: F → Fm → C. Najpierw durowa subdominanta, potem molowa, potem dom. Jeden dźwięk (A → A♭) robi całą robotę.'),
    S('A♭maj7 i B♭7 (♭VI i ♭VII) też pochodzą z c-moll – B♭7 to dominanta backdoor, którą już znasz.'),
  ],
  listen: 'Słuchaj dźwięku A → A♭ → G.',
  seq: '0:maj7:-12,4,7,11 5:maj7:-19,4,9,12 5:m6:-19,2,8,12 0:maj7:-12,4,7,11 8:maj7:-16,3,7,12 10:7:-14,2,8,12 0:maj7:-12,4,7,11',
  goal: 'Używasz akordów zapożyczonych z tonacji jednoimiennej, zwłaszcza iv molowej.',
  apply: 'W dowolnej piosence zamień akord IV na iv (molowy) w ostatniej frazie.',
  tags: ['reharmonizacja', 'zapożyczenia'], covers: ['modal interchange', 'akordy zapożyczone', 'akord molowej subdominanty'] });

L({ key: 're-mediant', title: 'Medianty chromatyczne',
  learn: 'Nauczysz się mediant chromatycznych: akordów odległych o tercję, które mają wspólny dźwięk, ale należą do różnych tonacji.',
  needs: 'Znasz wspólne dźwięki i akordy zapożyczone.',
  why: 'Medianty dają filmowe, „magiczne” przejścia – zaskakujące, ale gładkie, bo zostaje wspólny dźwięk.',
  steps: [
    S('C → E: oba durowe, prymy o tercję wielką. Wspólny jest tylko E. Dwa pozostałe głosy idą o półton: C → B, G → G♯.', '0,4,7|-1,4,8'),
    S('C → A♭: tercja wielka w dół. Wspólny C, pozostałe głosy idą półtonem: E → E♭, G → A♭.', '0,4,7|0,3,8'),
    S('To brzmienie znasz z muzyki filmowej. W jazzie medianty pojawiają się w progresjach typu Coltrane (o tym za chwilę).'),
  ],
  listen: 'Słuchaj, który dźwięk zostaje, a które przesuwają się o półton.',
  seq: '0::0,4,7 4::-1,4,8 0::0,4,7 8::0,3,8 0::0,4,7',
  goal: 'Grasz medianty chromatyczne z jednym wspólnym dźwiękiem i ruchami półtonowymi.',
  apply: 'Zakończ frazę na C, a potem zaskocz słuchacza przejściem C → A♭ → C.',
  tags: ['reharmonizacja'], covers: ['chromatyczne medianty', 'akordy wspólnego dźwięku', 'harmonia niefunkcyjna'] });

L({ key: 're-bass', title: 'Linie basowe, line cliché i pedał', grade: 'inversion',
  learn: 'Nauczysz się budować harmonię na ruchu jednego głosu: chromatyczne linie basu, line cliché i pedał (stały dźwięk w basie).',
  needs: 'Znasz akordy z ukośnikiem i mMaj7.',
  why: 'Gdy jeden głos porusza się po kolei, akordy wokół niego brzmią celowo, nawet jeśli są nietypowe. To narzędzie i aranżera, i producenta.',
  steps: [
    S('Line cliché: akord stoi, a jeden głos schodzi chromatycznie. Am – Am(maj7) – Am7 – Am6: A → G♯ → G → F♯.', '-15,0,4,9|-15,0,4,8|-15,0,4,7|-15,0,4,6'),
    S('Chromatyczny bas: C – C/B♭ – Am7 – A♭maj7… bas schodzi po półtonach, akordy dopasowują się do niego.'),
    S('Pedał (pedal point): bas stoi w miejscu, a akordy nad nim się zmieniają. Np. G w basie pod F/G, G7, Ab/G, G7 – napięcie narasta przed rozwiązaniem.', '-17,5,9,12|-17,5,11,14|-17,3,8,12|-17,5,11,14'),
  ],
  listen: 'Słuchaj schodzącej linii w środku akordu Am.',
  seq: '9:m:-15,0,4,9 9:mMaj7:-15,0,4,8 9:m7:-15,0,4,7 9:m6:-15,0,4,6 5:maj7:-19,0,4,9',
  goal: 'Grasz line cliché i rozumiesz chromatyczne linie basu oraz pedał.',
  apply: 'Nad stałym basem C zagraj kolejno C, F/C, G/C, C. To pedał toniki – częste w gospelu.',
  tags: ['reharmonizacja', 'bas'], covers: ['chromatyczne linie basowe', 'line clichés', 'pedal point'] });

L({ key: 're-modulation', legacy: 50, title: 'Modulacje i trzy centra',
  learn: 'Nauczysz się zmieniać tonację: przez akord wspólny, bezpośrednio, i przez szybkie zmiany centrów tonalnych w stylu Coltrane’a.',
  needs: 'Znasz ii–V–I, medianty i koło kwintowe.',
  why: 'Modulacja daje utworowi nowy oddech – np. podniesienie tonacji w ostatnim refrenie albo kontrast w mostku.',
  steps: [
    S('Modulacja przez wspólny akord: Am jest vi w C-dur i ii w G-dur. Grasz C – Am, a potem traktujesz Am jako ii: Am7 – D7 – Gmaj7. Jesteś w G.', '-12,0,4,7|-15,0,4,7|-22,0,6,9|-17,2,7,11'),
    S('Modulacja bezpośrednia: po prostu zaczynasz grać w nowej tonacji – zwykle po pauzie albo na początku nowej części.'),
    S('Coltrane changes: trzy toniki odległe o tercję wielką (C, A♭, E), każda zapowiedziana własną dominantą. Szybkie zmiany centrum tonalnego.', '-12,4,11|-9,1,7|-4,0,7|-1,3,9|-8,3,8|-5,-1,5|-12,4,11'),
  ],
  listen: 'Zagraj tylko trzy akordy maj7, a potem pełną progresję.',
  seq: '0:maj7:-12,4,11 3:7:-9,1,7 8:maj7:-4,0,7 11:7:-1,3,9 4:maj7:-8,3,8 7:7:-5,-1,5 0:maj7:-12,4,11',
  goal: 'Modulujesz przez akord wspólny i grasz progresję przez trzy centra tonalne.',
  apply: 'Zagraj refren w C, a potem moduluj przez Am7 – D7 do G i zagraj go jeszcze raz.',
  tags: ['modulacje', 'forma'], covers: ['modulacje', 'modulacje przez wspólny akord', 'modulacje bezpośrednie', 'zmiana centrum tonalnego', 'coltrane changes', 'improwizacja nad zmieniającymi się tonacjami'] });

L({ key: 're-planing', title: 'Harmonia równoległa i planing', grade: 'exact',
  learn: 'Nauczysz się przesuwać ten sam kształt akordu równolegle (planing) – technika harmonii niefunkcyjnej, typowa dla neo-soulu i muzyki filmowej.',
  needs: 'Znasz voicingi i akordy kwartowe.',
  why: 'Planing to sposób na nowoczesne brzmienie bez myślenia o funkcjach. Ruch równoległy brzmi jak kolor, a nie jak kadencja.',
  steps: [
    S('Planing: weź jeden kształt (np. akord m9) i przesuń go cały o cały ton w górę, potem jeszcze raz. Wszystkie dźwięki ruszają się równolegle.', '2,5,9,12,16|4,7,11,14,18|5,8,12,15,19'),
    S('To harmonia niefunkcyjna – akordy nie tworzą napięcia i rozwiązania, tylko płaszczyzny barwy. Słychać to u Debussy’ego, Herbiego Hancocka, w neo-soulu.'),
    S('Dwie wersje: diatoniczny planing (kształt dopasowuje się do gamy) i chromatyczny (dokładnie ten sam kształt). Chromatyczny jest mocniejszy i bardziej „obcy”.'),
  ],
  listen: 'Słuchaj, jak cały akord przesuwa się jak jedna płaszczyzna.',
  seq: '2:m9:2,5,9,12,16 4:m9:4,7,11,14,18 5:m9:5,8,12,15,19 4:m9:4,7,11,14,18',
  goal: 'Przesuwasz kształt akordu równolegle i rozumiesz harmonię niefunkcyjną.',
  apply: 'Weź voicing „So What” i przesuwaj go chromatycznie po półtonie w górę i w dół.',
  tags: ['reharmonizacja', 'nowoczesne'], covers: ['parallel harmony', 'planing', 'sekwencje harmoniczne'] });

L({ key: 're-transform-1', title: 'Transformacja: od C–Am–Dm–G do jazzu', task: 'transform',
  learn: 'Zobaczysz krok po kroku, jak prosta progresja C – Am – Dm – G zmienia się w pełną jazzową harmonię – i dlaczego każdy krok działa.',
  needs: 'Znasz septymy, rozszerzenia, dominanty wtrącone, substytut trytonowy i rootless.',
  why: 'To najważniejsza umiejętność do własnej muzyki: wziąć prosty pomysł i świadomie go rozwinąć, wiedząc, kiedy przestać.',
  steps: [
    S('Poziom 1 to podstawa. Każdy kolejny poziom dodaje jedną technikę. W przykładzie posłuchasz każdej pary „poprzednia – nowa” i zobaczysz, co się zmieniło.'),
    S('W ćwiczeniu zagrasz poziomy 2–6. W sprawdzianie zastosujesz te same techniki do innej progresji – bez gotowych symboli.'),
  ],
  listen: 'Przy każdym poziomie zadaj sobie pytanie: co zyskałem, a co straciłem?',
  levels: [
    { name: 'Poziom 1 – Prosta progresja', seq: '0::-12,0,4,7 9:m:-15,0,4,9 2:m:-10,2,5,9 7::-17,2,7,11', why: 'Cztery trójdźwięki z tonacji C-dur. I – vi – ii – V. Czytelnie, ale zwyczajnie.' },
    { name: 'Poziom 2 – Septymy', seq: '0:maj7:-12,4,7,11 9:m7:-15,4,7,12 2:m7:-10,5,9,12 7:7:-17,5,7,11', why: 'Każdy akord dostaje septymę z tonacji. G staje się G7 – prawdziwa dominanta z trytonem. Pierwszy krok do jazzu.' },
    { name: 'Poziom 3 – Rozszerzenia', seq: '0:maj9:-12,4,7,11,14 9:m9:-15,0,4,7,11 2:m9:-10,5,9,12,16 7:13:-17,5,9,11,16', why: 'Nony i 13 z tonacji. Barwa robi się miękka i nowoczesna, funkcje się nie zmieniają.' },
    { name: 'Poziom 4 – Dominanta wtrącona', seq: '0:maj9:-12,4,7,11,14 9:7♭9:-15,1,4,7,10 2:m9:-10,5,9,12,16 7:13:-17,5,9,11,16', why: 'Am9 zamienia się w A7♭9 – dominantę do Dm9. C♯ ciągnie do D. Więcej ruchu i napięcia w środku.' },
    { name: 'Poziom 5 – Substytut trytonowy', seq: '0:maj9:-12,4,7,11,14 9:7♭9:-15,1,4,7,10 2:m9:-10,5,9,12,16 1:13:-11,5,11,15,22 0:maj9:-12,4,7,11,14', why: 'G13 zastępuje D♭13. Bas schodzi D → D♭ → C, po półtonie. Elegancko i gładko.' },
    { name: 'Poziom 6 – Voicingi i prowadzenie głosów', seq: '0:maj9:-12,11,14,16,19 9:7♭9:-15,10,13,16,19 2:m9:-10,12,16,17,21 1:13:-11,11,15,17,22 0:maj9:-12,11,14,16,19', why: 'Te same akordy, ale prawa ręka prawie się nie rusza – głosy przesuwają się o półton albo stoją. Brzmi jak jedna płynna całość.' },
    { name: 'Poziom 7 – Rytm i interpretacja', seq: '0:maj9:-12,11,14,16,19 9:7♭9:-15,10,13,16,19 2:m9:-10,12,16,17,21 1:13:-11,11,15,17,22 0:maj9:-12,11,14,16,19', why: 'Ta sama harmonia. Zmienia się sposób grania: akordy wpadają przed czasem (antycypacja), część krótko, część długo, z dynamiką. Zagraj to w jamie z podkładem – tam aplikacja zmierzy rytm.' },
  ],
  play: [1, 2, 3, 4, 5],
  checkText: 'Zastosuj te same techniki do innej progresji: F – Dm – Gm – C – F. Zagraj ją z septymami i z dominantą wtrąconą zamiast Dm.',
  checkSeq: '5:maj7:-19,4,9,12 2:7:-22,0,6,9 7:m7:-17,2,5,10 0:7:-12,4,7,10 5:maj7:-19,4,9,12',
  checkLabels: ['F → z septymą', 'Dm → dominanta wtrącona do Gm', 'Gm → z septymą', 'C → dominanta', 'F → z septymą'],
  goal: 'Rozbudowujesz prostą progresję krok po kroku i rozumiesz, co daje każda technika.',
  apply: 'Weź progresję z własnego utworu i zatrzymaj się na tym poziomie, który najlepiej pasuje do charakteru utworu. Więcej nie znaczy lepiej.',
  tags: ['reharmonizacja', 'kompozycja'], covers: ['transformacje progresji', 'tworzenie napięcia i kontrolowanie jego intensywności', 'jak zmienić prostą progresję w bardziej interesującą'] });

L({ key: 're-transform-2', title: 'Transformacja: pop w neo-soul', task: 'transform',
  learn: 'Przekształcisz popową progresję F – C – Dm – B♭ w harmonię neo-soulową – i na końcu zobaczysz, że czasem prostsza wersja jest lepsza.',
  needs: 'Znasz rozszerzenia, akordy zapożyczone i dominanty wtrącone.',
  why: 'Producenci neo-soulu i R&B rzadko używają nowych progresji – biorą proste i zmieniają barwę akordów. To dokładnie ta technika.',
  steps: [
    S('Tonacja F-dur. Progresja I – V – vi – IV to jedna z najczęstszych w popie.'),
    S('Każdy poziom pokazuje jedną decyzję producenta. Ostatni poziom to celowe uproszczenie – bo bogata harmonia potrzebuje miejsca.'),
  ],
  listen: 'Słuchaj nie tylko akordów, ale też tego, jak zmienia się „powietrze” w brzmieniu.',
  levels: [
    { name: 'Poziom 1 – Pop I–V–vi–IV', seq: '5::-19,0,5,9 0::-12,0,4,7 2:m:-10,2,5,9 10::-14,2,5,10', why: 'F – C – Dm – B♭. Prosto, jasno, radiowo.' },
    { name: 'Poziom 2 – Septymy i bas krokami', seq: '5:maj7:-19,4,9,12 0:/3:-20,0,4,7 2:m7:-22,5,9,12 10:maj7:-14,2,5,9', why: 'C zamienia się w C/E – bas idzie F → E → D. Septymy zmiękczają brzmienie.' },
    { name: 'Poziom 3 – Barwy neo-soulu', seq: '5:maj9:-19,4,7,9,12 4:m7:-20,2,7,11 2:m9:-22,4,5,9,12 10:maj9:-14,2,5,9,12', why: 'C/E zastępujemy Em7 (iii – z tej samej rodziny). Nony wszędzie. Ciepłe, „zamglone” brzmienie.' },
    { name: 'Poziom 4 – Akord zapożyczony', seq: '5:maj9:-19,4,7,9,12 4:m7:-20,2,7,11 2:m9:-22,4,5,9,12 10:maj9:-14,2,5,9,12 10:m6:-14,1,5,7', why: 'Po B♭maj9 dochodzi B♭m6 (iv molowa). D → D♭ schodzi na C przy powrocie do F. Nostalgia.' },
    { name: 'Poziom 5 – Dominanta wtrącona', seq: '5:maj9:-19,4,7,9,12 9:7♭13:-15,1,5,7 2:m9:-22,4,5,9,12 10:maj9:-14,2,5,9,12 10:m6:-14,1,5,7', why: 'Em7 zamienia się w A7♭13 – dominantę do Dm9. Gospelowy, napięty kolor.' },
    { name: 'Poziom 6 – Mniej znaczy więcej', seq: '5:maj7:-19,4,9,12 4:m7:-20,2,7,11 2:m7:-22,5,9,12 10:maj7:-14,2,5,9', why: 'Wracamy do prostych septym, ale z Em7 z poziomu 3. Gdy nad akordami ma śpiewać wokal, ta wersja zostawia mu miejsce. Bogatsza harmonia nie zawsze jest lepsza.' },
  ],
  play: [1, 2, 3, 4],
  checkText: 'Zastosuj te techniki do progresji C – G – Am – F: septymy i nony, iii zamiast V, a na końcu molowa subdominanta.',
  checkSeq: '0:maj9:-12,4,7,11,14 4:m7:-8,2,7,11 9:m9:-15,0,4,7,11 5:maj9:-19,4,7,9,12 5:m6:-19,2,8,12',
  checkLabels: ['C → z noną', 'G → zastąp akordem iii', 'Am → z noną', 'F → z noną', 'F → molowa subdominanta'],
  goal: 'Zmieniasz popową progresję w neo-soulową i świadomie wybierasz poziom złożoności.',
  apply: 'W swojej produkcji zapętl poziom 3 i poziom 6 pod tym samym wokalem. Który lepiej służy piosence?',
  tags: ['reharmonizacja', 'neo-soul'], covers: ['jak tworzyć harmonie neo-soulowe', 'jak wykorzystywać jazz w muzyce pop', 'jak zmieniać harmonię bez przesadnego komplikowania utworu'] });

L({ key: 're-transform-3', title: 'Transformacja: moll filmowo', task: 'transform',
  learn: 'Przekształcisz prostą molową progresję Am – F – G – Am w mroczną, filmową harmonię z linią chromatyczną i alterowaną dominantą.',
  needs: 'Znasz harmonię molową, line cliché i alteracje.',
  why: 'Ten sam zestaw technik w molu daje zupełnie inny efekt: napięcie, tajemnicę, dramat.',
  steps: [S('Tonacja a-moll. Każdy poziom dokłada jeden element, który przyciemnia albo napina brzmienie.')],
  listen: 'Zwróć uwagę na poziom 3: tylko zmiana G na E7 sprawia, że powrót do Am staje się nieunikniony.',
  levels: [
    { name: 'Poziom 1 – Prosty moll', seq: '9:m:-15,0,4,9 5::-19,0,5,9 7::-17,2,7,11 9:m:-15,0,4,9', why: 'Am – F – G – Am. Akordy z a-moll naturalnej.' },
    { name: 'Poziom 2 – Septymy', seq: '9:m7:-15,0,4,7 5:maj7:-19,0,4,9 7:7:-17,2,5,11 9:m7:-15,0,4,7', why: 'Am7 – Fmaj7 – G7 – Am7. Miękko, ale G7 nie prowadzi do Am tak mocno jak powinien.' },
    { name: 'Poziom 3 – Prawdziwa dominanta', seq: '9:m7:-15,0,4,7 5:maj7:-19,0,4,9 4:7:-20,2,8,11 9:m7:-15,0,4,7', why: 'G7 zamieniamy na E7 – dominantę z molowej harmonicznej. G♯ prowadzi o półton do A.' },
    { name: 'Poziom 4 – Kolory i alteracje', seq: '9:m9:-15,0,4,7,11 5:maj7♯11:-19,4,9,11 4:7♭9:-20,2,5,8 9:m9:-15,0,4,7,11', why: 'Am9, Fmaj7♯11 (lidyjski kolor), E7♭9 – ostra, „filmowa” dominanta.' },
    { name: 'Poziom 5 – Linia chromatyczna', seq: '9:m9:-15,0,4,7,11 9:mMaj7:-15,0,4,8 9:m7:-15,0,4,7 9:m6:-15,0,4,6 5:maj7♯11:-19,4,9,11 4:7♭9:-20,2,5,8 9:m9:-15,0,4,7,11', why: 'Przed F wstawiamy line cliché: A → G♯ → G → F♯. Napięcie narasta powoli, jak w muzyce do thrillera.' },
  ],
  play: [1, 2, 3, 4],
  checkText: 'Zastosuj to w d-moll: Dm – B♭ – C – Dm. Septymy, prawdziwa dominanta (A7) i alteracja ♭9 na dominancie.',
  checkSeq: '2:m7:-10,0,5,9 10:maj7:-14,2,5,9 9:7♭9:-15,1,7,10 2:m7:-10,0,5,9',
  checkLabels: ['Dm → z septymą', 'B♭ → z septymą wielką', 'C → prawdziwa dominanta z ♭9', 'Dm → z septymą'],
  goal: 'Przekształcasz molową progresję w filmową harmonię i wiesz, który element za co odpowiada.',
  apply: 'Zapętl poziom 5 w tempie 70 i zagraj nad nim melodię ze skali molowej harmonicznej.',
  tags: ['reharmonizacja', 'moll'], covers: ['jak tworzyć progresje mroczne', 'jak tworzyć progresje pełne napięcia'] });

L({ key: 're-rules', title: 'Kontrolowanie napięcia i łamanie zasad', task: 'explore',
  learn: 'Nauczysz się dawkować napięcie świadomie – i celowo łamać poznane zasady, żeby uzyskać efekt zaskoczenia.',
  needs: 'Znasz cały materiał o reharmonizacji.',
  why: 'Zasady harmonii opisują, co zwykle działa. Własny język harmoniczny zaczyna się wtedy, gdy wiesz, kiedy i po co od nich odejść.',
  steps: [
    S('Napięcie ma poziomy: tonika (spokój) → subdominanta → dominanta → dominanta alterowana → akord spoza tonacji bez rozwiązania. Każdy krok w górę to więcej energii.'),
    S('Kontrola: zbuduj napięcie stopniowo, a rozwiąż je w momencie ważnym dla utworu (np. początek refrenu).'),
    S('Łamanie zasad, które działa: dominanta, która nie rozwiązuje się tam, gdzie powinna (kadencja zwodnicza), dysonans trzymany dłużej niż zwykle, równoległe kwinty w neo-soulu, skok o tryton w basie.'),
    S('Test „świadomego łamania”: czy umiesz powiedzieć, czego słuchacz się spodziewał i co dostał zamiast tego? Jeśli tak – to wybór, a nie błąd.'),
  ],
  listen: 'Porównaj spodziewane rozwiązanie z zaskoczeniem.',
  explore: {
    start: { sym: 'G7', n: '-17,-1,5' },
    paths: [
      { name: 'Oczekiwane: G7 → C', n: '-17,-1,5|-12,0,4', why: 'Zgodnie z zasadą. Pełne rozwiązanie.' },
      { name: 'Zwodniczo: G7 → Am', n: '-17,-1,5|-15,0,4', why: 'Ucho czeka na C, dostaje Am. Fraza trwa dalej.' },
      { name: 'Zaskoczenie: G7 → E♭maj7', n: '-17,-1,5|-21,2,7', why: 'Akord z innej tonacji (mediana). Wspólny jest tylko D… i G. Filmowe „otwarcie drzwi”.' },
      { name: 'Zawieszenie: G7 → G7 → ...', n: '-17,-1,5|-17,-1,5,8|-17,-1,5,10', why: 'Napięcie rośnie (♭9, ♯9) bez rozwiązania. Pozostawia słuchacza w oczekiwaniu.' },
    ],
    goals: [
      { t: 'Po G7 zagraj akord, który NIE jest toniką C, ale brzmi jak rozwiązanie (spokojniej niż G7).', test: 'calmer&notDeg:0', hint: 'Am, Em, Fmaj7, E♭maj7…' },
      { t: 'Po G7 zagraj akord, który jeszcze zwiększy napięcie.', test: 'tenser', hint: 'G7 z alteracjami albo inna dominanta.' },
    ],
  },
  goal: 'Świadomie dawkujesz napięcie i potrafisz uzasadnić odejście od zasady.',
  apply: 'W swojej progresji znajdź miejsce, gdzie słuchacz spodziewa się toniki, i daj mu coś innego.',
  tags: ['reharmonizacja', 'kompozycja'], covers: ['świadome łamanie poznanych zasad', 'budowanie własnego języka harmonicznego'] });

L({ key: 're-project', title: 'Projekt 7: trzy reharmonizacje jednej melodii', task: 'create',
  learn: 'Zharmonizujesz tę samą melodię na trzy sposoby: diatonicznie, z dominantami wtrąconymi i z akordami spoza tonacji.',
  needs: 'Znasz reharmonizację, dominanty wtrącone, substytuty i akordy zapożyczone.',
  why: 'To sprawdzian samodzielności: nie powtarzasz gotowej progresji, tylko podejmujesz własne decyzje dla tej samej melodii.',
  steps: [
    S('Melodia: E – D – C – D – E – E – E (jedna nuta na akord). Projekt ma trzy przebiegi – w każdym grasz siedem akordów.', '4|2|0|2|4|4|4', 'a'),
    S('Wersja 1: tylko akordy z C-dur. Wersja 2: co najmniej jedna dominanta wtrącona. Wersja 3: co najmniej dwa akordy spoza tonacji (zapożyczony, substytut, mediana).'),
    S('Ten projekt zaliczasz w trzech podejściach: ćwiczenie to wersja 1 i 2, sprawdzian – wersja 3. Aplikacja sprawdza mierzalne kryteria; to, która wersja jest najpiękniejsza, ocenisz odsłuchując nagrania.'),
  ],
  listen: 'Zanuć melodię kilka razy, zanim zaczniesz.',
  create: {
    t: 'Zagraj 7 akordów – po jednym pod każdą nutą melodii E – D – C – D – E – E – E.',
    melody: [4, 2, 0, 2, 4, 4, 4],
    rounds: [
      { name: 'Wersja 1 – diatonicznie', criteria: ['count:7', 'melody', 'diatonic'] },
      { name: 'Wersja 2 – z dominantą wtrąconą', criteria: ['count:7', 'melody', 'secondary:1'] },
      { name: 'Wersja 3 – poza tonacją', criteria: ['count:7', 'melody', 'outside:2'] },
    ],
    examples: [
      { name: 'Diatonicznie', n: '0,4,7|-1,2,7|0,4,9|2,5,9|0,4,7|0,4,9|0,4,7' },
      { name: 'Z dominantami', n: '0,4,7|2,6,9,12|-5,0,2,5|-5,-1,2,5|0,4,7|1,4,7,9|2,5,9,16' },
      { name: 'Poza tonacją', n: '0,4,7|-2,2,5|0,5,8|-1,2,5|-4,-1,4|0,4,9|0,4,7' },
    ],
  },
  goal: 'Harmonizujesz tę samą melodię na trzy różne sposoby i uzasadniasz swoje wybory.',
  apply: 'Nagraj wszystkie trzy wersje w swobodnej grze i wyeksportuj je do MIDI. Wybierz tę, której użyłbyś w swoim utworze, i zapisz dlaczego.',
  tags: ['reharmonizacja', 'kompozycja'], covers: ['projekt: trzy reharmonizacje melodii', 'reharmonizacja melodii na różne sposoby'] });
