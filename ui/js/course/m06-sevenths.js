// Moduł 6 – akordy septymowe: podstawowe brzmienia jazzu.
import { mod, L, S } from './build.js';

mod('sv', 'Akordy septymowe – brzmienie jazzu', 'Septymy', { level: 2, legacy: 2,
  intro: 'Dodając do trójdźwięku jeszcze jedną tercję, dostajesz akordy, z których zbudowany jest jazz.' });

L({ key: 'sv-maj7-7', legacy: 8, title: 'Maj7 kontra 7', special: 'oneNote', jam: 0,
  seq: '0:maj7:0,4,7,11 0:7:0,4,7,10 0:maj7:0,4,7,11',
  learn: 'Nauczysz się rozpoznawać i grać dwa rodzaje akordów septymowych, które różnią się zaledwie jednym dźwiękiem: Cmaj7 i C7.',
  needs: 'Znasz akord durowy oraz septymę małą i wielką.',
  why: 'Maj7 to akord spokoju i domu, 7 – akord napięcia, który prowadzi dalej. Większość jazzu to przechodzenie między tymi dwoma światami.',
  listen: 'Porównaj spokojny Cmaj7 z napiętym C7. Zmienia się tylko najwyższy dźwięk.',
  goal: 'Słyszysz i grasz różnicę między maj7 (spokój) a 7 (napięcie, które chce się rozwiązać).',
  apply: 'Graj w jamie ii–V–I: na G7 poczuj napięcie, na Cmaj7 – ulgę.',
  tags: ['septymy', 'słuch'], covers: ['akordy septymowe – czym są', 'maj7', 'dominant 7'] });

L({ key: 'sv-m7', legacy: 9, title: 'Akord molowy septymowy',
  learn: 'Nauczysz się budować akord molowy z septymą małą (m7) i odróżniać go od dominanty o tej samej prymie.',
  needs: 'Znasz maj7 i 7 oraz akord molowy.',
  why: 'm7 to najczęstszy akord na 2. stopniu (ii w ii–V–I) i podstawa groove’ów funkowych i soulowych.',
  steps: [
    S('Weź Dm: D, F, A. Dodaj septymę małą – C (dziesięć półtonów od D). Masz Dm7.', '2,5,9|2,5,9,12'),
    S('Teraz podnieś F o półton na F♯. Masz D7 – dur z septymą małą. Różni je tylko tercja.', '2,5,9,12|2,6,9,12'),
    S('Dm7 brzmi miękko i spokojnie, D7 – napięcie. Akordy m7 rzadko „ciągną” gdzieś, za to świetnie brzmią na długich odcinkach.'),
  ],
  listen: 'Tu najwyższa nuta zostaje ta sama. Zmienia się druga od dołu.',
  seq: '2:m7:2,5,9,12 2:7:2,6,9,12 2:m7:2,5,9,12 9:m7:-3,0,4,7',
  goal: 'Budujesz m7 i odróżniasz go od 7 o tej samej prymie.',
  apply: 'Zagraj Dm7 przez dwa takty w jamie doryckim i zanuć nad nim krótką melodię.',
  tags: ['septymy'], covers: ['minor 7'] });

L({ key: 'sv-hd', legacy: 10, title: 'Półzmniejszony i zmniejszony',
  learn: 'Nauczysz się akordu półzmniejszonego (ø7, m7♭5) i zmniejszonego septymowego (°7), zmieniając po jednym dźwięku akordu m7.',
  needs: 'Znasz m7 i trójdźwięk zmniejszony.',
  why: 'ø7 to akord na 2. stopniu w tonacji molowej, a °7 łączy akordy i zastępuje dominantę. Oba są częste w standardach.',
  steps: [
    S('Zacznij od Dm7: D, F, A, C.', '2,5,9,12'),
    S('Obniż kwintę A → A♭. Masz Dø7, zapisywany też Dm7♭5 – „półzmniejszony”. Dolne trzy dźwięki to trójdźwięk zmniejszony, a septyma jest mała.', '2,5,8,12'),
    S('Obniż jeszcze septymę C → C♭ (na klawiaturze B). Masz D°7 – zmniejszony septymowy. Wszystkie odległości są równe: po trzy półtony.', '2,5,8,11'),
    S('Ciekawostka: °7 jest symetryczny, więc D°7, F°7, A♭°7 i B°7 to te same cztery klawisze w innych przewrotach.'),
  ],
  listen: 'Słuchaj, jak z każdą zmianą akord robi się ciaśniejszy i bardziej napięty.',
  seq: '2:m7:2,5,9,12 2:ø7:2,5,8,12 2:°7:2,5,8,11 11:ø7:-1,2,5,9',
  goal: 'Budujesz m7 → ø7 → °7, zmieniając po jednej nucie.',
  apply: 'Zagraj Dø7 → G7 → Cm i porównaj z Dm7 → G7 → Cmaj7.',
  tags: ['septymy'], covers: ['akord półzmniejszony', 'akord zmniejszony dim7'] });

L({ key: 'sv-mmaj-aug', title: 'Moll z septymą wielką i zwiększone septymowe',
  learn: 'Nauczysz się dwóch „filmowych” akordów: molowego z septymą wielką (mMaj7) i zwiększonych z septymą (7♯5, maj7♯5).',
  needs: 'Znasz m7, maj7 i akord zwiększony.',
  why: 'Te akordy dają tajemniczy, napięty kolor. mMaj7 jest typowy dla muzyki filmowej i kryminałów, 7♯5 – dla dominant w balladach.',
  steps: [
    S('Cm z septymą wielką (B): C, E♭, G, B. To CmMaj7. Brzmi niepokojąco – jak w muzyce do filmu szpiegowskiego.', '0,3,7,11'),
    S('Często słyszysz go w ruchu: Cm → CmMaj7 → Cm7 → Cm6. Najwyższy głos schodzi chromatycznie C → B → B♭ → A.', '0,3,7,12|0,3,7,11|0,3,7,10|0,3,7,9'),
    S('C7 z podwyższoną kwintą: C, E, G♯, B♭ – to C7♯5 (albo C7+). Dominanta z dodatkowym ciągnięciem w górę.', '0,4,8,10'),
    S('Cmaj7♯5: C, E, G♯, B – jasny, ale niestabilny; pojawia się w modern jazzie.', '0,4,8,11'),
  ],
  listen: 'Posłuchaj schodzącej linii w Cm → CmMaj7 → Cm7 → Cm6. Pozostałe dźwięki stoją w miejscu.',
  seq: '0:m:0,3,7,12 0:mMaj7:0,3,7,11 0:m7:0,3,7,10 0:m6:0,3,7,9 0:7♯5:0,4,8,10',
  goal: 'Budujesz mMaj7, 7♯5 i maj7♯5 i słyszysz ich charakter.',
  apply: 'Zagraj Am → AmMaj7 → Am7 → Am6 lewą ręką i zanuć nad tym melodię.',
  tags: ['septymy'], covers: ['minor maj7', 'akordy zwiększone z septymą', 'line clichés'] });

L({ key: 'sv-diatonic', title: 'Akordy septymowe na stopniach gamy',
  learn: 'Nauczysz się, jakie akordy septymowe powstają na każdym stopniu gamy durowej: Imaj7, ii7, iii7, IVmaj7, V7, vi7, viiø7.',
  needs: 'Znasz akordy na stopniach gamy (trójdźwięki) i rodzaje septymowych.',
  why: 'To podstawowa paleta harmonii jazzowej. Gdy ją znasz, wiesz od razu, że w C-dur dominantą jest G7, a ii to Dm7.',
  steps: [
    S('Tak jak wcześniej układamy tercje z dźwięków gamy, tylko teraz cztery. Na 1. stopniu: C–E–G–B = Cmaj7.', '0,4,7,11'),
    S('2.: Dm7, 3.: Em7, 4.: Fmaj7.', '2,5,9,12|4,7,11,14|5,9,12,16'),
    S('5.: G7 – jedyny akord dominantowy w tonacji. 6.: Am7. 7.: Bø7.', '7,11,14,17|9,12,16,19|11,14,17,21'),
    S('Wzór dla każdej tonacji durowej: maj7, m7, m7, maj7, 7, m7, ø7.'),
  ],
  listen: 'Posłuchaj siedmiu akordów po kolei. Tylko G7 brzmi jak wyraźne napięcie.',
  seq: '0:maj7:0,4,7,11 2:m7:2,5,9,12 4:m7:4,7,11,14 5:maj7:5,9,12,16 7:7:7,11,14,17 9:m7:9,12,16,19 11:ø7:11,14,17,21',
  goal: 'Budujesz akordy septymowe na wszystkich stopniach gamy durowej.',
  apply: 'Zmień tonację na F i zagraj siedem akordów. Która jest dominantą? (C7)',
  tags: ['septymy', 'harmonia'], covers: ['budowanie akordów na kolejnych stopniach gamy'] });

L({ key: 'sv-inv-maj7', legacy: 16, title: 'Cztery pozycje: maj7', grade: 'inversion',
  learn: 'Nauczysz się grać akord Cmaj7 we wszystkich czterech przewrotach.',
  needs: 'Znasz przewroty trójdźwięków i akord maj7.',
  why: 'Przewroty czterodźwięków pozwalają trzymać rękę w jednym miejscu, gdy akordy się zmieniają.',
  steps: [
    S('Masz cztery dźwięki, więc są cztery układy: na dole pryma, tercja, kwinta albo septyma.', '-12,-8,-5,-1|-8,-5,-1,0|-5,-1,0,4|-1,0,4,7'),
    S('Przenoś po jednym dźwięku z dołu na górę. Po czterech zmianach wrócisz do tego samego układu oktawę wyżej.'),
  ],
  listen: 'Nuć najwyższy dźwięk każdego chwytu. Usłyszysz melodię, choć nazwa akordu się nie zmienia.',
  seq: '0:maj7:-12,-8,-5,-1 0:maj7:-8,-5,-1,0 0:maj7:-5,-1,0,4 0:maj7:-1,0,4,7 0:maj7:0,4,7,11',
  goal: 'Grasz Cmaj7 we wszystkich czterech przewrotach bez liczenia klawiszy.',
  apply: 'Wybierz przewrót, w którym wybrany dźwięk melodii jest na górze, i zagraj go z podkładem.',
  tags: ['przewroty', 'septymy'], covers: ['przewroty akordów'] });

L({ key: 'sv-inv-m7', legacy: 17, title: 'Cztery pozycje: m7', grade: 'inversion',
  learn: 'Nauczysz się grać akord Cm7 we wszystkich czterech przewrotach.',
  needs: 'Znasz przewroty maj7.',
  why: 'Zrób tę samą wędrówkę z akordem molowym – przyda się w każdym ii–V–I.',
  steps: [S('Ta sama zasada: przenoś najniższy dźwięk na górę.', '-12,-9,-5,-2|-9,-5,-2,0|-5,-2,0,3|-2,0,3,7')],
  listen: 'Nuć najwyższy dźwięk każdego chwytu.',
  seq: '0:m7:-12,-9,-5,-2 0:m7:-9,-5,-2,0 0:m7:-5,-2,0,3 0:m7:-2,0,3,7 0:m7:0,3,7,10',
  goal: 'Grasz Cm7 we wszystkich czterech przewrotach.',
  apply: 'Zagraj Dm7 w przewrocie, który ma F na dole.',
  tags: ['przewroty', 'septymy'], covers: ['przewroty akordów'] });

L({ key: 'sv-inv-7', legacy: 18, title: 'Cztery pozycje: 7', grade: 'inversion',
  learn: 'Nauczysz się grać akord dominantowy C7 we wszystkich czterech przewrotach.',
  needs: 'Znasz przewroty maj7 i m7.',
  why: 'Dominantę najczęściej łączy się z toniką – dobry przewrót sprawia, że rozwiązanie jest gładkie.',
  steps: [S('Cztery układy C7. Wybierz ten, z którego najłatwiej przejść do F.', '-12,-8,-5,-2|-8,-5,-2,0|-5,-2,0,4|-2,0,4,7')],
  listen: 'W każdym układzie usłyszysz tryton E–B♭ – serce dominanty.',
  seq: '0:7:-12,-8,-5,-2 0:7:-8,-5,-2,0 0:7:-5,-2,0,4 0:7:-2,0,4,7 0:7:0,4,7,10',
  goal: 'Grasz C7 we wszystkich czterech przewrotach.',
  apply: 'Z każdego przewrotu C7 przejdź do najbliższego układu Fmaj7.',
  tags: ['przewroty', 'septymy'], covers: ['przewroty akordów'] });

L({ key: 'sv-inv-hd', legacy: 19, title: 'Cztery pozycje: ø7', grade: 'inversion',
  learn: 'Nauczysz się grać akord półzmniejszony Cø7 we wszystkich czterech przewrotach.',
  needs: 'Znasz akord ø7.',
  why: 'ø7 to ii w tonacji molowej. Trzeba go mieć pod ręką w każdym układzie.',
  steps: [S('Śledź obniżoną kwintę – w każdym chwycie leży w innym miejscu.', '-12,-9,-6,-2|-9,-6,-2,0|-6,-2,0,3|-2,0,3,6')],
  listen: 'Posłuchaj, jak ten sam ciemny kolor brzmi w każdym układzie.',
  seq: '0:ø7:-12,-9,-6,-2 0:ø7:-9,-6,-2,0 0:ø7:-6,-2,0,3 0:ø7:-2,0,3,6 0:ø7:0,3,6,10',
  goal: 'Grasz Cø7 we wszystkich czterech przewrotach.',
  apply: 'Zagraj Dø7 w układzie z A♭ na dole i przejdź do G7.',
  tags: ['przewroty', 'septymy'], covers: ['przewroty akordów'] });

L({ key: 'sv-symbols', title: 'Czytanie symboli akordów septymowych',
  learn: 'Nauczysz się różnych zapisów tych samych akordów: maj7, Δ, M7, -7, m7♭5, ø, °7 – i zagrasz je prosto z symbolu.',
  needs: 'Znasz wszystkie podstawowe akordy septymowe.',
  why: 'W zeszytach jazzowych (lead sheetach) każdy wydawca pisze trochę inaczej. Musisz czytać wszystkie wersje.',
  steps: [
    S('Maj7 bywa pisany jako Δ7, M7 albo ma7: CΔ7 = CM7 = Cmaj7.'),
    S('Moll: m7, min7 albo -7: C-7 = Cmin7 = Cm7. Półzmniejszony: ø7 = m7♭5 = -7♭5. Zmniejszony: °7 = dim7.'),
    S('Sama 7 po literze zawsze oznacza dominantę (dur z septymą małą). C7 to nigdy nie jest Cmaj7.'),
    S('Czytaj od lewej: pryma, rodzaj, rozszerzenia, ukośnik. Przykład: B♭-7 to B♭, D♭, F, A♭.', '-2,1,5,8'),
  ],
  listen: 'Posłuchaj akordów z ćwiczenia – zagrasz je z różnych zapisów.',
  seq: '5:maj7:5,9,12,16 10:m7:-2,1,5,8 3:7:3,7,10,13 6:ø7:6,9,12,16 11:°7:-1,2,5,8 1:maj7:1,5,8,12',
  goal: 'Czytasz każdy zapis akordu septymowego i grasz go bez zastanowienia.',
  apply: 'Weź dowolny standard jazzowy z akordami i przeczytaj symbole pierwszych ośmiu taktów.',
  tags: ['septymy', 'zapis'], covers: ['czytanie złożonych symboli akordowych'] });

L({ key: 'sv-ear', title: 'Słuch: rodzaje akordów septymowych', task: 'ear',
  learn: 'Nauczysz się rozpoznawać ze słuchu maj7, 7, m7, ø7 i °7.',
  needs: 'Znasz wszystkie podstawowe akordy septymowe.',
  why: 'Gdy słyszysz rodzaj akordu septymowego, rozpoznasz ii–V–I w nagraniu i zagrasz standard ze słuchu.',
  steps: [
    S('maj7 – jasny i miękki, trochę marzycielski. 7 – napięcie, bluesowo.', '0,4,7,11|0,4,7,10'),
    S('m7 – ciemny, ale spokojny. ø7 – ciemny i niespokojny. °7 – bardzo napięty, „filmowy”.', '0,3,7,10|0,3,6,10|0,3,6,9'),
  ],
  listen: 'Najpierw zdecyduj: jasny czy ciemny? Potem: spokojny czy napięty?',
  ear: { q: 'Jaki to akord septymowy?', rounds: 8, transpose: true, items: [
    { label: 'maj7', n: ['0,4,7,11'] }, { label: '7', n: ['0,4,7,10'] }, { label: 'm7', n: ['0,3,7,10'] },
    { label: 'ø7', n: ['0,3,6,10'] }, { label: '°7', n: ['0,3,6,9'] }] },
  goal: 'Rozpoznajesz ze słuchu pięć podstawowych akordów septymowych.',
  apply: 'Słuchając standardu jazzowego, spróbuj usłyszeć, który akord to dominanta (7).',
  tags: ['słuch', 'septymy'], covers: ['rozpoznawanie rodzajów akordów septymowych'] });
