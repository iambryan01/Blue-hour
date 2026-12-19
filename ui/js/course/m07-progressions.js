// Moduł 7 – progresje jazzowe i podejmowanie decyzji harmonicznych.
import { mod, L, S } from './build.js';

mod('pr', 'Progresje jazzowe i decyzje harmoniczne', 'Progresje', { level: 3, legacy: 3,
  intro: 'Najczęstsze drogi akordów w jazzie – i, co ważniejsze, powody, dla których działają.' });

L({ key: 'pr-251', legacy: 11, title: 'ii–V–I w tonacji durowej', jam: 0,
  learn: 'Nauczysz się najczęstszej jazzowej progresji: ii–V–I, czyli Dm7 – G7 – Cmaj7 – i zrozumiesz, dlaczego działa.',
  needs: 'Znasz akordy septymowe na stopniach gamy i rozwiązanie dominanty.',
  why: 'ii–V–I jest w większości standardów jazzowych. Rozpoznasz go jak refren i zagrasz w każdej tonacji.',
  steps: [
    S('ii to akord subdominanty (Dm7), V – dominanty (G7), I – toniki (Cmaj7). To skrócona droga: oddalenie, napięcie, dom.', '2,5,9,12|-5,-1,2,5|0,4,7,11'),
    S('Bas idzie kwintami w dół: D → G → C. Każdy krok to najsilniejszy ruch harmoniczny.', '-22|-17|-12', 'a'),
    S('Między Dm7 a G7 są dwa wspólne dźwięki (D i F). A septyma Dm7 (C) schodzi o półton na B – tercję G7. Potem tryton B–F rozwiązuje się na C–E.'),
    S('Dlatego ii–V–I brzmi tak gładko: każdy akord ma coś wspólnego z następnym, a pozostałe dźwięki ruszają się o półton lub cały ton.'),
  ],
  listen: 'Zatrzymaj się na G7 i zaśpiewaj, dokąd chcesz wrócić.',
  seq: '2:m7:-10,5,9,12 7:7:-17,5,7,11 0:maj7:-12,4,7,11',
  goal: 'Grasz ii–V–I w dowolnej tonacji i umiesz wyjaśnić, dlaczego akordy się łączą.',
  apply: 'Włącz jam „ii–V–I • dur” i zagraj kadencję razem z basem.',
  tags: ['ii-V-I', 'septymy'], covers: ['ii-v-i w tonacji durowej'] });

L({ key: 'pr-251m', legacy: 32, title: 'ii–V–i w tonacji molowej', jam: 2,
  learn: 'Nauczysz się molowej kadencji iiø–V7–i i usłyszysz, czym różni się od durowej.',
  needs: 'Znasz ii–V–I, akord ø7 i harmonię molową.',
  why: 'W molowych standardach i balladach ta kadencja jest tak samo częsta jak durowa w pozostałych.',
  steps: [
    S('W c-moll akord na 2. stopniu to Dø7 (D, F, A♭, C) – ciemniejszy niż Dm7, bo A♭ pochodzi z gamy molowej.', '2,5,8,12'),
    S('Dominanta G7 jest durowa (z B z molowej harmonicznej), często z dodanym A♭ – wtedy to G7♭9.', '-5,-1,2,5|-5,-1,5,8'),
    S('Toniką jest Cm (albo Cm6, CmMaj7). Posłuchaj całości i porównaj z durowym ii–V–I.', '2,5,8,12|-5,-1,2,5|0,3,7,9'),
  ],
  listen: 'Zaśpiewaj ostatni dźwięk basu, zanim zagrasz finał.',
  seq: '2:ø7:2,5,8,12 7:7:-5,-1,2,5 0:m:0,3,7',
  goal: 'Grasz molowe iiø–V–i i słyszysz różnicę z durowym ii–V–I.',
  apply: 'Włącz jam „iiø–V–i • moll” i zagraj kadencję w dwóch tonacjach.',
  tags: ['moll', 'ii-V-I'], covers: ['ii-v-i w tonacji molowej'] });

L({ key: 'pr-1625', legacy: 15, title: 'Turnaround I–vi–ii–V', grade: 'exact',
  learn: 'Nauczysz się turnaroundu: krótkiej drogi, która z końca formy prowadzi płynnie z powrotem na początek.',
  needs: 'Znasz ii–V–I i dominanty.',
  why: 'Turnaround to pętla, która się zamyka – jak loop w DAW. Jest na końcu prawie każdego standardu.',
  steps: [
    S('Podstawowa wersja: Cmaj7 – Am7 – Dm7 – G7. Bas idzie C → A → D → G – dalej znów kwintami w dół.', '-12,4,11|-15,4,7|-10,5,12|-17,5,11'),
    S('Jazzowa wersja zamienia Am7 na A7. A7 jest dominantą do Dm7 (A jest kwintę nad D) – mocniej ciągnie do następnego akordu.', '-12,4,11|-15,1,7|-10,0,5|-17,-1,5'),
    S('W A7 pojawia się C♯ – dźwięk spoza tonacji. Prowadzi o półton w górę na D. Usłyszysz go wyraźnie w ćwiczeniu.'),
  ],
  listen: 'Wsłuchaj się w podwyższony dźwięk C♯ w drugim akordzie, który prowadzi do D.',
  seq: '0:maj7:-12,4,11 9:7:-3,1,7 2:m7:-10,0,5 7:7:-5,-1,5 0:maj7:-12,-1,4',
  goal: 'Grasz I–VI7–ii–V7–I z basem i shellami w jednej pozycji ręki.',
  apply: 'Zapętl turnaround w jamie „Nocna zmiana” (takty 1–4).',
  tags: ['turnaround', 'prowadzenie głosów'], covers: ['i-vi-ii-v', 'turnaround'] });

L({ key: 'pr-3625', title: 'iii–vi–ii–V i koło kwintowe',
  learn: 'Nauczysz się dłuższej drogi do toniki: iii–vi–ii–V–I, w której bas obchodzi koło kwintowe.',
  needs: 'Znasz turnaround i koło kwintowe.',
  why: 'Progresje oparte na kole kwintowym brzmią nieuchronnie – każdy akord prowadzi do następnego. Na nich zbudowane są całe standardy.',
  steps: [
    S('Em7 – Am7 – Dm7 – G7 – Cmaj7. Bas: E → A → D → G → C. Pięć kroków w dół o kwintę.', '-20|-15|-22|-17|-12', 'a'),
    S('Każdy akord jest ii albo V dla następnego. Ucho słyszy ciąg małych kadencji, które prowadzą do domu.', '-20,2,7,11|-15,0,4,7|-22,0,5,9|-17,-1,5,7|-12,-1,4,7'),
    S('Ten sam ruch to podstawa progresji typu I–IV–vii–iii–vi–ii–V–I (jak w „Autumn Leaves”) – całe koło przez siedem akordów tonacji.'),
  ],
  listen: 'Słuchaj basu: każdy krok o kwintę w dół brzmi jak kolejne „dojście”.',
  seq: '4:m7:-20,2,7,11 9:m7:-15,0,4,7 2:m7:-22,0,5,9 7:7:-17,-1,5,7 0:maj7:-12,-1,4,7',
  goal: 'Grasz iii–vi–ii–V–I z basem idącym kwintami w dół.',
  apply: 'Zagraj całe koło w C-dur: Cmaj7 – Fmaj7 – Bø7 – Em7 – Am7 – Dm7 – G7 – Cmaj7.',
  tags: ['progresje', 'koło kwintowe'], covers: ['iii-vi-ii-v', 'progresje oparte na kole kwintowym'] });

L({ key: 'pr-1436', title: 'I–IV–iii–vi i progresje z muzyki popularnej',
  learn: 'Nauczysz się progresji I–IV–iii–vi i tego, jak ze znanych popowych schematów zrobić jazzowe brzmienie.',
  needs: 'Znasz akordy septymowe na stopniach gamy.',
  why: 'Wiele utworów R&B, neo-soulu i popu stoi na kilku akordach diatonicznych. Septymy wystarczą, żeby zabrzmiały „drogo”.',
  steps: [
    S('Fmaj7 – Em7 – Dm7 – Cmaj7 albo I–IV–iii–vi: Cmaj7 – Fmaj7 – Em7 – Am7. Akordy poruszają się krokami, a nie kwintami.', '-12,4,7,11|-19,4,9,12|-20,2,7,11|-15,0,4,7'),
    S('Ruch krokami brzmi miękko i „płynie” – nie ma tu silnego napięcia dominanty. Dlatego te progresje pasują do spokojnych, zapętlonych groove’ów.'),
    S('Między kolejnymi akordami zostają dwa albo trzy wspólne dźwięki. Zagraj tak, żeby prawa ręka prawie się nie ruszała.'),
  ],
  listen: 'Zwróć uwagę, jak niewiele zmienia się w prawej ręce, gdy bas schodzi.',
  seq: '0:maj7:-12,4,7,11 5:maj7:-19,4,9,12 4:m7:-20,2,7,11 9:m7:-15,0,4,7',
  goal: 'Grasz I–IV–iii–vi z płynnym prowadzeniem głosów.',
  apply: 'Zapętl tę progresję w tempie 80 i zagraj nad nią kilka dźwięków pentatoniki.',
  tags: ['progresje'], covers: ['i-iv-iii-vi'] });

L({ key: 'pr-secondary', title: 'Dominanty wtrącone',
  learn: 'Nauczysz się dominant wtrąconych: akordów 7, które prowadzą do innego akordu niż tonika.',
  needs: 'Znasz rozwiązanie dominanty i akordy tonacji.',
  why: 'Dominanta wtrącona dodaje napędu i koloru – zamiast zwykłego akordu z tonacji grasz akord, który „ciągnie” do następnego.',
  steps: [
    S('Każdy akord durowy lub molowy w tonacji może mieć własną dominantę – akord 7 zbudowany kwintę nad nim. Dla Dm7 to A7, dla Em7 – B7, dla Fmaj7 – C7.'),
    S('Posłuchaj C – Dm7 – G7 – C, a potem C – A7 – Dm7 – G7 – C. A7 zawiera C♯, które ciągnie do D.', '-12,4,7,11|-10,5,9,12|-17,5,7,11|-12,4,7,11'),
    S('Zapis: V/ii („piąty do drugiego”). A7 to V/ii w C-dur, E7 to V/vi, D7 to V/V.'),
    S('Zasada rozpoznania: akord 7 spoza tonacji, po którym przychodzi akord kwintę niżej. Słyszysz go jako lokalne „dojście”.'),
  ],
  listen: 'Porównaj wersję bez A7 i z A7. Druga ma więcej ruchu.',
  seq: '0:maj7:-12,4,7,11 9:7:-15,4,7,13 2:m7:-10,5,9,12 7:7:-17,5,7,11 0:maj7:-12,4,7,11 4:7:-8,2,8,11 9:m7:-15,0,4,7',
  goal: 'Wstawiasz dominantę wtrąconą przed akord tonacji i wiesz, dokąd prowadzi.',
  apply: 'W progresji C – Am – Dm – G wstaw przed Am akord E7, a przed Dm akord A7.',
  tags: ['dominanty', 'reharmonizacja'], covers: ['dominanty wtrącone', 'harmonia diatoniczna i niediatoniczna'] });

L({ key: 'pr-chain', legacy: 41, title: 'Łańcuch dominant',
  learn: 'Nauczysz się łańcucha dominant E7 – A7 – D7 – G7 – C, w którym każda dominanta prowadzi do kolejnej.',
  needs: 'Znasz dominanty wtrącone.',
  why: 'Łańcuchy dominant napędzają mostki standardów i „rhythm changes”. Brzmią jak ciągłe przedłużanie napięcia.',
  steps: [
    S('Każdy akord przez chwilę brzmi tak, jakby następny miał zakończyć utwór. Tymczasem kolejny znów buduje napięcie.', '-8,2,8|-3,1,7|-10,0,6|-5,-1,5|-12,-1,4'),
    S('Prowadź górną linię małymi krokami: tercja jednej dominanty schodzi o półton na septymę następnej.'),
  ],
  listen: 'Śpiewaj najniższą nutę, aż dojdziesz do końca.',
  seq: '4:7:-8,2,8 9:7:-3,1,7 2:7:-10,0,6 7:7:-5,-1,5 0:maj7:-12,-1,4',
  goal: 'Grasz cykl dominant E7–A7–D7–G7–C z płynnym prowadzeniem głosów.',
  apply: 'Zastąp w swojej progresji akordy molowe dominantami i posłuchaj, jak rośnie napęd.',
  tags: ['dominanty', 'reharmonizacja'], covers: ['łańcuchy dominant'] });

L({ key: 'pr-blues', legacy: 26, title: 'Jazz blues w 12 taktach', jam: 1,
  learn: 'Nauczysz się formy 12-taktowego bluesa i grania jej samymi tercjami i septymami.',
  needs: 'Znasz akord 7 i liczenie taktów.',
  why: 'Blues to najczęstsza forma na jam session. Warto mieć ją w palcach.',
  steps: [
    S('Blues ma 12 taktów: 4 takty I7, 2 takty IV7, 2 takty I7, potem V7, IV7, I7 i V7, który otwiera kolejny chorus.'),
    S('W bluesie wszystkie akordy są dominantami (7) – nawet tonika. To nie jest błąd, tylko kolor gatunku.', '4,10|3,9|5,11'),
    S('Graj tylko tercję i septymę każdego akordu. Między C7 i F7 przesuwa się zaledwie o półton.'),
  ],
  listen: 'Licz cztery uderzenia na każdy chwyt. Spróbuj usłyszeć pierwszą zmianę po czterech taktach.',
  seq: '0:7:4,10 0:7:4,10 0:7:4,10 0:7:4,10 5:7:3,9 5:7:3,9 0:7:4,10 0:7:4,10 7:7:5,11 5:7:3,9 0:7:4,10 7:7:5,11',
  goal: 'Znasz formę 12-taktowego bluesa i grasz ją shellami 3–7.',
  apply: 'Graj dwudźwięki w jamie „Blues • 12 taktów” i licz takty bez patrzenia.',
  tags: ['blues', 'forma', 'shell'], covers: ['jazz blues', 'forma dwunastotaktowego bluesa'] });

L({ key: 'pr-rhythm', title: 'Rhythm changes – część A',
  learn: 'Nauczysz się części A „rhythm changes” – drugiej najważniejszej formy jazzu po bluesie.',
  needs: 'Znasz turnaround i dominanty wtrącone.',
  why: 'Na tej harmonii (z piosenki „I Got Rhythm”) powstały setki tematów bebopowych. To szkoła szybkich zmian.',
  steps: [
    S('Część A to dwa turnaroundy i krótki zwrot: B♭ – G7 – Cm7 – F7, B♭ – G7 – Cm7 – F7, potem B♭ – B♭7 – E♭ – E°7, B♭ – F7 – B♭.'),
    S('Akordy zmieniają się co dwa uderzenia – rytm harmoniczny jest szybki. Dlatego grasz proste shelle.'),
    S('Nowy element: B♭7 → E♭ (dominanta do IV), a E°7 to akord przejściowy z chromatycznym basem E♭ → E → F.'),
    S('Forma całości: AABA, 32 takty. Część B to łańcuch dominant D7 – G7 – C7 – F7, który właśnie poznałeś.'),
  ],
  listen: 'Posłuchaj, jak szybko zmieniają się akordy. Każde dwa uderzenia – nowy akord.',
  seq: '10:maj7:-14,2,9 7:7:-17,-1,5 0:m7:-12,3,10 5:7:-19,3,9 10:maj7:-14,2,9 10:7:-14,2,8 3:maj7:-21,2,7 4:°7:-20,1,7,10 10:maj7:-14,2,9 5:7:-19,3,9 10:maj7:-14,2,9',
  goal: 'Grasz część A rhythm changes shellami i rozumiesz jej budowę.',
  apply: 'Zagraj część A w wolnym tempie z klikiem, zmieniając akord co dwa uderzenia.',
  tags: ['forma', 'progresje'], covers: ['rhythm changes', 'forma aaba'] });

L({ key: 'pr-backdoor', legacy: 43, title: 'Backdoor – wejście tylnymi drzwiami',
  learn: 'Nauczysz się kadencji backdoor: dojścia do toniki przez ivm7 i ♭VII7 (Fm7 – B♭7 – Cmaj7).',
  needs: 'Znasz ii–V–I i dominanty.',
  why: 'Backdoor brzmi miękko i nostalgicznie. Jest w balladach, soulu i wielu standardach.',
  steps: [
    S('Zamiast Dm7 – G7 – C zagraj Fm7 – B♭7 – C. To też ii–V, ale do innego celu (E♭), który „podmieniamy” na C.', '-7,3,8|-2,2,8|-12,-1,4,7'),
    S('Między Fm7 a B♭7 zostaje wspólny dźwięk (A♭). A♭ schodzi potem na G – kwintę Cmaj7. B♭ zawiera B♭, które po cichu idzie na B.'),
    S('B♭7 to dominanta „tylnymi drzwiami” (backdoor dominant): leży cały ton pod toniką, a nie kwintę nad nią.'),
  ],
  listen: 'Słuchaj zejścia A♭ → G w drodze do Cmaj7.',
  seq: '5:m7:-7,3,8 10:7:-2,2,8 0:maj7:-12,-1,4,7',
  goal: 'Grasz kadencję backdoor Fm7–B♭7–Cmaj7.',
  apply: 'Zakończ frazę w jamie „Nocna zmiana” backdoorem zamiast V–I.',
  tags: ['reharmonizacja', 'backdoor'], covers: ['backdoor ii-v', 'backdoor dominant', 'rozwiązywanie dominant w nietypowy sposób'] });

L({ key: 'pr-tritone', legacy: 40, title: 'Substytut trytonowy',
  learn: 'Nauczysz się zamieniać dominantę na substytut trytonowy, np. G7 na D♭7, i usłyszysz chromatyczny bas.',
  needs: 'Znasz tryton i ii–V–I.',
  why: 'To jedna z najczęstszych jazzowych reharmonizacji. Bas schodzi gładko półtonami, a napięcie zostaje.',
  steps: [
    S('W G7 sercem napięcia jest tryton B–F. Ten sam tryton (jako C♭–F) jest w D♭7 – akordzie oddalonym od G o sześć półtonów.', '-1,5|-1,5'),
    S('Dlatego D♭7 może zastąpić G7: dźwięki, które się rozwiązują, zostają te same. Zmienia się bas: D → D♭ → C, po półtonie.', '-10,5,12|-11,5,11|-12,4,11'),
    S('Nazwa „trytonowy”: zastępujesz dominantę akordem, którego pryma leży o tryton dalej.'),
  ],
  listen: 'Porównaj Dm7 – G7 – Cmaj7 i Dm7 – D♭7 – Cmaj7. Słuchaj basu.',
  seq: '2:m7:-10,5,12 1:7:-11,5,11 0:maj7:-12,4,11',
  goal: 'Zamieniasz G7 na D♭7 i słyszysz chromatyczny bas D–D♭–C.',
  apply: 'W jamie ii–V–I (bas wyciszony) zagraj raz z G7, raz z D♭7. Porównaj.',
  tags: ['reharmonizacja', 'tryton'], covers: ['substytuty trytonowe'] });

L({ key: 'pr-dim', legacy: 42, title: 'Zmniejszony akord przejściowy',
  learn: 'Nauczysz się łączyć dwa akordy akordem zmniejszonym tak, żeby bas szedł półtonami.',
  needs: 'Znasz akord °7 i dominanty wtrącone.',
  why: 'Akordy zmniejszone przejściowe dają płynny ruch basu w balladach, gospelu i standardach.',
  steps: [
    S('Między C6 a Dm7 wstaw C♯°7. Bas idzie C → C♯ → D, po półtonie.', '0,4,7,9|1,4,7,10|2,5,9,12'),
    S('C♯°7 to prawie A7♭9 bez prymy – czyli dominanta do Dm7. Dlatego tak naturalnie do niego prowadzi.'),
    S('Ten sam pomysł w innych miejscach: Dm7 – D♯°7 – Em7, Fmaj7 – F♯°7 – C/G.'),
  ],
  listen: 'Porównaj przejście z akordem zmniejszonym i bez niego.',
  seq: '0:6:0,4,7,9 1:°7:1,4,7,10 2:m7:2,5,9,12 3:°7:3,6,9,12 4:m7:4,7,11,14',
  goal: 'Łączysz akordy akordem zmniejszonym – bas idzie półtonami.',
  apply: 'Zagraj C6 → C♯°7 → Dm7 → G7 jako własny turnaround.',
  tags: ['reharmonizacja', 'zmniejszone'], covers: ['chromatyczne akordy przejściowe', 'zmniejszone akordy przejściowe', 'diminished passing chords'] });

L({ key: 'pr-ear', title: 'Słuch: rozpoznaj progresję', task: 'ear',
  learn: 'Nauczysz się rozpoznawać ze słuchu najczęstsze progresje: ii–V–I, I–vi–IV–V, I–IV–V–I i turnaround.',
  needs: 'Znasz te progresje z wcześniejszych lekcji.',
  why: 'Gdy rozpoznajesz progresję w nagraniu, możesz od razu ją zagrać – bez zgadywania akord po akordzie.',
  steps: [
    S('ii–V–I: dwa kroki basu o kwintę w dół i wyraźne „dojście do domu”.', '-10,5,9,12|-17,5,7,11|-12,4,7,11'),
    S('I–vi–IV–V: zaczyna się w domu, ciemnieje (vi), oddala się (IV) i zawisa na pytaniu (V).', '-12,4,7,12|-15,4,9,12|-19,5,9,12|-17,2,7,11'),
    S('I–IV–V–I: najprostsza droga dom–spacer–napięcie–dom.', '-12,4,7,12|-19,5,9,12|-17,2,7,11|-12,4,7,12'),
    S('Turnaround I–VI7–ii–V7: krótka pętla prowadząca z powrotem na początek.', '-12,4,7,11|-15,4,7,13|-10,5,9,12|-17,5,7,11'),
  ],
  listen: 'Słuchaj basu i ostatniego akordu: czy wraca do domu, czy zawisa?',
  ear: { q: 'Jaka to progresja?', rounds: 8, transpose: true, items: [
    { label: 'ii–V–I', n: ['-10,5,9,12|-17,5,7,11|-12,4,7,11'] },
    { label: 'I–vi–IV–V', n: ['-12,4,7,12|-15,4,9,12|-19,5,9,12|-17,2,7,11'] },
    { label: 'I–IV–V–I', n: ['-12,4,7,12|-19,5,9,12|-17,2,7,11|-12,4,7,12'] },
    { label: 'Turnaround I–VI7–ii–V7', n: ['-12,4,7,11|-15,4,7,13|-10,5,9,12|-17,5,7,11'] }] },
  goal: 'Rozpoznajesz ze słuchu cztery najczęstsze progresje.',
  apply: 'Posłuchaj dowolnego standardu i zaznacz, gdzie pojawia się ii–V–I.',
  tags: ['słuch', 'progresje'], covers: ['rozpoznawanie progresji akordów', 'rozpoznawanie ii-v-i'] });

L({ key: 'pr-dictation', title: 'Dyktando: zagraj progresję ze słuchu', byEar: true,
  learn: 'Nauczysz się odtwarzać progresję ze słuchu: słyszysz akord, znajdujesz go na klawiaturze i grasz – bez podanych nazw.',
  needs: 'Rozpoznajesz ii–V–I i akordy septymowe ze słuchu.',
  why: 'To umiejętność muzyka, który gra „ze słuchu”: z nagrania, z prób zespołu, z pomysłu w głowie.',
  steps: [
    S('W pierwszej rundzie możesz włączyć podpowiedzi. W drugiej usłyszysz akord (przycisk „Posłuchaj tego kroku”) i musisz go zagrać bez nazwy i bez świecących klawiszy.'),
    S('Strategia: najpierw zaśpiewaj bas i znajdź go. Potem posłuchaj, czy akord jest jasny czy ciemny (tercja), i czy jest napięty (septyma mała, dominanta).'),
    S('Progresja jest w C-dur i zaczyna się od Dm7.', '-10,5,9,12'),
  ],
  listen: 'Zaśpiewaj bas każdego akordu, zanim go zagrasz.',
  seq: '2:m7:-10,5,9,12 7:7:-17,5,7,11 0:maj7:-12,4,7,11 9:7:-15,4,7,13 2:m7:-10,5,9,12 7:7:-17,5,7,11',
  goal: 'Odtwarzasz ze słuchu progresję z akordami septymowymi.',
  apply: 'Weź krótki fragment nagrania (4 akordy) i spróbuj zagrać go ze słuchu, zaczynając od basu.',
  tags: ['słuch', 'progresje'], covers: ['odtwarzanie progresji ze słuchu', 'powtarzanie usłyszanych akordów', 'świadome słuchanie poszczególnych głosów harmonii'] });

L({ key: 'pr-next', title: 'Dokąd dalej? Decyzje po Cmaj7', task: 'explore',
  learn: 'Nauczysz się podejmować decyzje harmoniczne: z jednego akordu poznasz kilka dróg, zrozumiesz, czym się różnią, i sam wybierzesz następny akord.',
  needs: 'Znasz wspólne dźwięki, dominanty wtrącone, substytuty i akordy przejściowe.',
  why: 'Po tej lekcji nie będziesz pytać „jaki akord jest poprawny”, tylko „jaki efekt chcę uzyskać”. Muzyka ma wiele dobrych rozwiązań.',
  steps: [
    S('Stoisz na Cmaj7 – toniku tonacji C-dur. Masz spokój. Każdy następny akord coś zmieni: barwę, napięcie albo miejsce w tonacji.', '-12,4,7,11'),
    S('Trzy pytania przy każdej decyzji: ile dźwięków zostaje wspólnych? Jak daleko ruszają się palce? Czy napięcie rośnie, czy maleje?'),
    S('W przykładzie usłyszysz sześć dróg. Potem w ćwiczeniu sam wybierasz akordy według celów – każdy cel ma wiele poprawnych odpowiedzi. Aplikacja powie, jakie są skutki Twojego wyboru.'),
  ],
  listen: 'Przy każdej drodze zapytaj siebie: czy czuję się dalej od domu, czy bliżej?',
  explore: {
    start: { sym: 'Cmaj7', n: '-12,4,7,11' },
    paths: [
      { name: 'Cmaj7 → Am7', n: '-12,4,7,11|-15,4,7,12', why: 'Trzy wspólne dźwięki (C, E, G). Zmienia się tylko bas i B → C. Najdelikatniejszy krok: ta sama rodzina toniki, ale ciemniej. Dalej naturalnie: Dm7 albo D7.' },
      { name: 'Cmaj7 → Fmaj7', n: '-12,4,7,11|-19,4,9,12', why: 'Dwa wspólne dźwięki (C, E). Ruch do subdominanty – oddalasz się od domu, ale spokojnie. Dalej: G7 (powrót) albo Fm6 (backdoor).' },
      { name: 'Cmaj7 → A7 → Dm7', n: '-12,4,7,11|-15,4,7,13|-10,5,9,12', why: 'A7 to dominanta wtrącona do Dm7. C → C♯ (półton w górę) tworzy napięcie, które rozwiązuje się na D. Napięcie rośnie, a potem trafia w nowy cel.' },
      { name: 'Cmaj7 → Fm6 → Cmaj7', n: '-12,4,7,11|-19,2,8,12|-12,4,7,11', why: 'Fm6 to akord pożyczony z c-moll (molowa subdominanta). A♭ wnosi nostalgię i schodzi na G. Powrót do domu z „westchnieniem” – typowe dla ballad i soulu.' },
      { name: 'Cmaj7 → C♯°7 → Dm7', n: '-12,4,7,11|-11,4,7,10|-10,5,9,12', why: 'Bas idzie po półtonach C → C♯ → D. Akord zmniejszony jest krótkim, napiętym mostem. Dwa dźwięki (E, G) zostają na miejscu.' },
      { name: 'Cmaj7 → Em7 → A7 → Dm7 → G7', n: '-12,4,7,11|-8,2,7,11|-15,1,7,9|-10,0,5,9|-17,-1,5,7', why: 'Długa droga po kole kwintowym: E → A → D → G. Każdy akord prowadzi do kolejnego, a G7 na końcu zapowiada powrót do Cmaj7.' },
    ],
    goals: [
      { t: 'Zostań w tonacji i zachowaj spokój: zagraj akord z C-dur, który ma z Cmaj7 co najmniej dwa wspólne dźwięki.', test: 'diatonic&common:2', hint: 'Am7, Em7, Fmaj7…' },
      { t: 'Zbuduj napięcie: zagraj dowolny akord dominantowy (dur z septymą małą).', test: 'dominant', hint: 'G7 wraca do domu, A7 poprowadzi do Dm7, E7 do Am7.' },
      { t: 'Wyjdź poza tonację, ale gładko: akord z dźwiękiem spoza C-dur, przy którym żaden palec nie rusza się dalej niż o cały ton.', test: 'outside&move:2', hint: 'Spróbuj Fm6 albo C♯°7.' },
      { t: 'Zagraj akord molowy z septymą, który przybliży Cię do kadencji ii–V–I.', test: 'minor&seventh', hint: 'Dm7 to ii w C-dur.' },
    ],
  },
  goal: 'Z jednego akordu znasz kilka dróg i wybierasz następny akord świadomie, według efektu, jaki chcesz uzyskać.',
  apply: 'W trybie „Wolna droga” zbuduj własną ścieżkę sześciu akordów od Cmaj7. Przy każdym kroku przeczytaj, co się zmieniło.',
  tags: ['harmonia', 'decyzje'], covers: ['przewidywanie kolejnych akordów', 'tworzenie własnych progresji', 'łączenie kilku progresji', 'podejmowanie decyzji harmonicznych'] });

L({ key: 'pr-project', title: 'Projekt 3: ii–V–I w kilku tonacjach', task: 'create',
  learn: 'Zagrasz ii–V–I w co najmniej trzech różnych tonacjach – bez podpowiedzi, z myśleniem stopniami.',
  needs: 'Znasz ii–V–I i koło kwintowe.',
  why: 'Zapamiętanie jednego układu klawiszy to za mało. Dopiero gra w wielu tonacjach pokazuje, że rozumiesz progresję.',
  steps: [
    S('Wybierz trzy tonacje, np. C, F i B♭ (kolejne kroki po kole kwintowym w dół).'),
    S('W każdej policz: ii to akord m7 na 2. stopniu, V to akord 7 na 5. stopniu, I to maj7 na 1. stopniu.'),
    S('Graj akordy po kolei, puszczając klawisze między nimi. Aplikacja rozpozna każdy ii–V–I i policzy tonacje.'),
  ],
  listen: 'Zagraj powoli. Liczy się poprawność, nie tempo.',
  create: {
    t: 'Zagraj ii–V–I w co najmniej trzech różnych tonacjach (możesz grać je jedna po drugiej).',
    criteria: ['keys251:3'], anyKey: true,
    examples: [{ name: 'C, F, B♭', n: '2,5,9,12|-5,-1,2,5|0,4,7,11|-5,-2,2,5|0,4,7,10|-7,-3,0,4|0,3,7,10|-7,-3,0,3|-2,2,5,9' }],
  },
  goal: 'Grasz ii–V–I w trzech tonacjach bez podpowiedzi.',
  apply: 'Co tydzień dodaj jedną nową tonację, aż przejdziesz całe koło kwintowe.',
  tags: ['ii-V-I', 'tonacje'], covers: ['przenoszenie progresji do innych tonacji', 'projekt: ii-v-i w kilku tonacjach'] });
