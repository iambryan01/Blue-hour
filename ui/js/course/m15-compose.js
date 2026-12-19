// Moduł 15 – komponowanie i własne harmonie, także w produkcji muzycznej.
import { mod, L, S } from './build.js';

mod('co', 'Komponowanie i własna harmonia', 'Kompozycja', { level: 5, legacy: 12,
  intro: 'Wszystko razem: od pustej kartki do własnego fragmentu utworu – także w produkcji pop, hip-hop, R&B i house.' });

L({ key: 'co-start', title: 'Od zera: harmonia z linii basu', task: 'create',
  learn: 'Nauczysz się zaczynać kompozycję bez gotowego schematu – od linii basowej, nad którą budujesz akordy.',
  needs: 'Znasz akordy tonacji, akordy z ukośnikiem i ruch basu.',
  why: 'Pusta kartka paraliżuje. Linia basu to prosty punkt startu: kilka dźwięków, które od razu sugerują harmonię.',
  steps: [
    S('Krok 1: wymyśl linię basu z 4 dźwięków, np. schodzącą: C – B – A – G, albo skaczącą kwintami: A – D – G – C.', '-12|-13|-15|-17', 'a'),
    S('Krok 2: nad każdym dźwiękiem basu wybierz akord, który go zawiera. Nad B możesz zagrać G/B (bas = tercja G) albo Em/B, albo Bø7.'),
    S('Krok 3: sprawdź, czy prawa ręka może przechodzić małymi ruchami. Jeśli skacze – zmień przewrót.'),
    S('Krok 4: odsłuchaj i zdecyduj, czy chcesz więcej napięcia (dominanta, akord spoza tonacji) czy mniej.'),
  ],
  listen: 'Posłuchaj schodzącego basu C – B – A – G. Już sam podsuwa harmonię.',
  create: {
    t: 'Zbuduj progresję co najmniej 4 akordów nad własną linią basu. Prowadź prawą rękę płynnie.',
    criteria: ['count:4', 'distinct:4', 'smooth:4'], anyKey: true,
    examples: [
      { name: 'C – G/B – Am – Am/G', n: '-12,4,7,12|-13,2,7,11|-15,0,4,9|-17,0,4,9' },
      { name: 'Am – D7 – Gmaj7 – Cmaj7', n: '-15,0,4,7|-22,0,6,9|-17,-1,2,6|-12,-1,4,7' },
    ],
  },
  goal: 'Zaczynasz kompozycję od linii basu i budujesz nad nią harmonię.',
  apply: 'W swoim DAW nagraj najpierw sam bas (4 takty), a dopiero potem dograj akordy.',
  tags: ['kompozycja'], covers: ['jak zacząć komponowanie od zera', 'jak stworzyć progresję bez gotowego schematu', 'jak budować harmonię od linii basowej'] });

L({ key: 'co-emotion', title: 'Charakter i emocje w harmonii', task: 'explore',
  learn: 'Nauczysz się, jakie środki harmoniczne najczęściej kojarzą się z melancholią, nostalgią, romantyzmem, mrokiem, napięciem i lekkością – i dlaczego to nigdy nie jest gwarancja.',
  needs: 'Znasz akordy zapożyczone, rozszerzenia i harmonię molową.',
  why: 'Producent myśli efektem: „chcę, żeby to brzmiało nostalgicznie”. Ta lekcja daje narzędzia – ale też uczciwie mówi, gdzie są ich granice.',
  steps: [
    S('Ważne zastrzeżenie: emocja w muzyce zależy od wielu rzeczy naraz – tempa, rytmu, melodii, barwy instrumentów, rejestru, tekstu i kontekstu kulturowego. Akord molowy w szybkim funku nie brzmi smutno. Poniżej są skojarzenia, nie reguły.'),
    S('Melancholia: akordy molowe z noną (m9), ruch krokami w dół, wolne tempo. Nostalgia: akord iv molowy w tonacji durowej (Fm w C), maj7 i powroty do toniki przez zapożyczenia.', '-15,0,4,7,11|-19,0,5,8'),
    S('Romantyzm: maj7, 6/9, dominanty wtrącone i ruch basu krokami. Mrok: moll harmoniczny, ♭9, ♭13, akordy zmniejszone, niski rejestr.', '-12,4,7,11,14|-20,2,5,8'),
    S('Napięcie: dominanty bez rozwiązania, pedał, alteracje, szybki rytm harmoniczny. Lekkość: sus2, add9, akordy durowe w wysokim rejestrze, mało dysonansów.', '-5,-1,5,10,15|12,14,19'),
  ],
  listen: 'Posłuchaj każdej drogi i nazwij własnymi słowami, co czujesz. Twoje słowo może być inne niż nasze – i to jest w porządku.',
  explore: {
    start: { sym: 'Cmaj7', n: '-12,4,7,11' },
    paths: [
      { name: 'Melancholijnie: Am9 – Dm9 – Em7 – Am9', n: '-15,0,4,7,11|-10,4,5,9,12|-8,2,7,11|-15,0,4,7,11', why: 'Molowe akordy z noną, ruch w obrębie rodziny toniki. Smutek bez dramatu.' },
      { name: 'Nostalgicznie: Cmaj7 – Fmaj7 – Fm6 – Cmaj7', n: '-12,4,7,11|-19,4,9,12|-19,2,8,12|-12,4,7,11', why: 'A → A♭ → G: zapożyczony akord iv molowej. „Wspomnienie”.' },
      { name: 'Mrocznie: Cm – A♭ – G7♭9 – Cm', n: '-12,3,7,12|-16,3,8,12|-17,2,5,8|-12,3,7,12', why: 'Moll, akord ♭VI, dominanta z ♭9. Niski rejestr wzmacnia efekt.' },
      { name: 'Lekko: Csus2 – Gadd9/B – Fadd9 – Csus2', n: '0,2,7,14|-1,2,7,9|-7,0,5,7|0,2,7,14', why: 'Brak tercji albo dodane nony, wysoki rejestr, żadnych napięć dominantowych.' },
    ],
    goals: [
      { t: 'Zagraj akord, który Twoim zdaniem brzmi nostalgicznie, zawierający dźwięk spoza tonacji (np. zapożyczony).', test: 'outside', hint: 'Fm6, A♭maj7, B♭7…' },
      { t: 'Zagraj akord bez tercji albo z dodaną noną – „lekki” kolor.', test: 'light', hint: 'Csus2, Fadd9…' },
    ],
  },
  goal: 'Dobierasz środki harmoniczne do zamierzonego charakteru i rozumiesz, że emocja zależy od wielu czynników.',
  apply: 'Weź jedną progresję i zagraj ją w trzech wersjach: wolno w niskim rejestrze, szybko w wysokim, z rytmem funk. Jak zmienia się emocja, choć akordy są te same?',
  tags: ['kompozycja', 'emocje'], covers: ['jak tworzyć progresje melancholijne', 'jak tworzyć progresje nostalgiczne', 'jak tworzyć progresje romantyczne', 'jak tworzyć progresje lekkie i pozytywne', 'tworzenie harmonii o określonym charakterze'] });

L({ key: 'co-gospel', title: 'Harmonia gospelowa i neo-soulowa', grade: 'inversion',
  learn: 'Nauczysz się typowych ruchów harmonii gospelowej i neo-soulowej: akordów z ukośnikiem, przejść przez akordy zmniejszone i dominant sus.',
  needs: 'Znasz akordy z ukośnikiem, zmniejszone akordy przejściowe i sus.',
  why: 'To brzmienie stoi za R&B, soulem i dużą częścią hip-hopu. Producenci sięgają po nie stale.',
  steps: [
    S('Gospelowe „1 – 4 – 1”: C – F/C – C. Bas stoi, prawa ręka przechodzi do subdominanty i wraca. Kadencja plagalna, „amen”.', '-12,4,7,12|-12,5,9,12|-12,4,7,12'),
    S('Przejście przez akord zmniejszony: C – C♯°7 – Dm7 – G9sus4 – C. Bas idzie po półtonach i kończy dominantą sus.', '-12,4,7,12|-11,4,7,10|-10,5,9,12|-17,5,9,12|-12,4,7,12'),
    S('Neo-soul dodaje do tego nony, kolor maj7 na IV i „leniwe” granie za bitem.'),
  ],
  listen: 'Słuchaj basu C → C♯ → D i wspólnych dźwięków w prawej ręce.',
  seq: '0::-12,4,7,12 1:°7:-11,4,7,10 2:m7:-10,5,9,12 7:9sus4:-17,5,9,12 0::-12,4,7,12',
  goal: 'Grasz typowe ruchy harmonii gospelowej i neo-soulowej.',
  apply: 'Zapętl C – C♯°7 – Dm7 – G9sus4 w DAW i dograj nad tym wokalną melodię.',
  tags: ['kompozycja', 'gospel'], covers: ['jak tworzyć harmonie gospelowe', 'jak tworzyć harmonie jazzowe'] });

L({ key: 'co-genres', title: 'Jazz w pop, hip-hopie, R&B i house', task: 'explore',
  learn: 'Nauczysz się, jak harmonia jazzowa działa w muzyce pop, hip-hopie, R&B oraz house i UK garage.',
  needs: 'Znasz rozszerzenia, transformacje i style.',
  why: 'Jako producent możesz brać z jazzu kolory, nie biorąc całego stylu. Każdy gatunek ma swoje typowe „jazzowe” zabiegi.',
  steps: [
    S('Pop: proste progresje (I–V–vi–IV) z jednym kolorowym akordem – np. iv molowy w refrenie albo maj7 zamiast zwykłego trójdźwięku.'),
    S('Hip-hop (jazz rap, lo-fi): pętle 2–4 akordów m9, maj9, 7♯9, często z sampli jazzowych. Harmonia stoi, rytm i bas grają główną rolę.', '-10,4,5,9,12|-17,5,9,11,16'),
    S('R&B: dominanty sus, akordy z ukośnikiem, chromatyczne przejścia, rozszerzenia 9 i 11 na prawie każdym akordzie.'),
    S('House i UK garage: akordy m7, m9 i 7sus4 grane krótko, rytmicznie (stab), często jeden akord przesuwany planingiem. Klasyczny house używa akordów organowych i pianinowych z lat 90.', '2,5,9,12|4,7,11,14'),
  ],
  listen: 'Posłuchaj tej samej pary akordów zagranej w czterech stylach rytmicznych.',
  explore: {
    start: { sym: 'Dm9', n: '-10,4,5,9,12' },
    paths: [
      { name: 'Lo-fi hip-hop: Dm9 – G13', n: '-10,4,5,9,12|-17,5,9,11,16', why: 'Dwa akordy, pętla w nieskończoność. Kolor robią nony i 13.' },
      { name: 'House: stab Dm7 przesuwany o cały ton', n: '2,5,9,12|4,7,11,14|2,5,9,12', why: 'Planing: ten sam kształt przesuwany równolegle. Krótkie, rytmiczne akordy.' },
      { name: 'R&B: Dm9 – G9sus4 – Cmaj9', n: '-10,4,5,9,12|-17,5,9,12|-12,4,7,11,14', why: 'Dominanta sus zamiast zwykłej – miękkie dojście do toniki.' },
    ],
    goals: [
      { t: 'Zagraj akord z rozszerzeniem (9, 11 albo 13), którego użyłbyś w pętli lo-fi.', test: 'extension', hint: 'Dm9, Cmaj9, G13…' },
    ],
  },
  goal: 'Wiesz, jakich jazzowych zabiegów używa się w popie, hip-hopie, R&B i house.',
  apply: 'Zrób w DAW 4-taktową pętlę z dwoma akordami z rozszerzeniami i dograj do niej bit hip-hopowy, potem house’owy.',
  tags: ['kompozycja', 'produkcja'], covers: ['jak wykorzystywać jazz w hip-hopie', 'jak wykorzystywać jazz w r&b', 'jak wykorzystywać jazz w house i uk garage', 'wykorzystanie harmonii jazzowej w innych gatunkach'] });

L({ key: 'co-contrast', title: 'Kontrast: zwrotka i refren', task: 'create',
  learn: 'Nauczysz się budować kontrast między zwrotką a refrenem środkami harmonicznymi: inną funkcją startową, innym rytmem harmonicznym, innym rejestrem.',
  needs: 'Znasz funkcje, rytm harmoniczny i akordy zapożyczone.',
  why: 'Refren musi „otworzyć się” po zwrotce. Bez kontrastu utwór stoi w miejscu, nawet jeśli każdy akord jest ładny.',
  steps: [
    S('Środki kontrastu: zwrotka zaczyna od vi (molowo), refren od I albo IV (jaśniej). Albo odwrotnie.'),
    S('Rytm harmoniczny: zwrotka – akord co 2 takty, refren – co takt (więcej energii).'),
    S('Zapożyczenie albo modulacja w refrenie daje efekt „podniesienia”. Rejestr: refren o oktawę wyżej.'),
    S('Projekt: zagraj 4 akordy „zwrotki” i 4 akordy „refrenu”. Aplikacja sprawdzi, czy refren zaczyna się od innej funkcji niż zwrotka i czy obie części razem mają co najmniej 6 różnych akordów.'),
  ],
  listen: 'Zwrotka na Am – F – C – G, refren na F – G – C – Am. Te same akordy, inna kolejność – i już jest kontrast.',
  create: {
    t: 'Zagraj 8 akordów: 4 dla zwrotki i 4 dla refrenu.',
    criteria: ['count:8', 'contrast', 'distinct:6'], anyKey: true,
    examples: [{ name: 'Zwrotka Am–F–C–G, refren F–G–Em–Am → Fm', n: '-15,0,4,9|-19,0,5,9|-12,4,7,12|-17,2,7,11|-19,0,5,9|-17,2,7,11|-8,4,7,11|-15,0,4,9' }],
  },
  goal: 'Budujesz harmoniczny kontrast między zwrotką a refrenem.',
  apply: 'W swoim utworze zmień pierwszy akord refrenu na akord innej funkcji niż w zwrotce.',
  tags: ['kompozycja', 'forma'], covers: ['jak zbudować kontrast pomiędzy zwrotką i refrenem'] });

L({ key: 'co-production', title: 'Rejestry i voicingi w produkcji', task: 'explore',
  learn: 'Nauczysz się dobierać rejestr i voicing akordów w produkcji muzycznej – żeby harmonia nie zamulała miksu i współgrała z basem i wokalem.',
  needs: 'Znasz rejestry, rootless i open voicings.',
  why: 'W DAW łatwo zagrać akord w złym miejscu: za nisko, za gęsto, w paśmie wokalu. To częsta przyczyna „błotnistego” miksu.',
  steps: [
    S('Bas ma pasmo dla siebie (mniej więcej poniżej C3). Akordy pada i pianina – powyżej. Jeśli w tym samym paśmie grają bas i tercja akordu, robi się błoto.'),
    S('Wokal zajmuje środek (mniej więcej C4–C5). Akordy grane dokładnie tam konkurują z głosem – graj je niżej (rootless okolice C3–C4) albo wyżej (pad nad wokalem).'),
    S('Open voicings i Drop 2 brzmią „drożej” w produkcji niż zwarte akordy, bo zostawiają miejsce w paśmie.'),
    S('Eksport: w swobodnej grze możesz nagrać akordy i wyeksportować je do pliku MIDI, a potem wczytać do DAW i przypisać dowolny instrument.'),
  ],
  listen: 'Porównaj gęsty akord w środku z rozłożonym voicingiem.',
  explore: {
    start: { sym: 'Fmaj9', n: '-19,4,7,9,12' },
    paths: [
      { name: 'W paśmie wokalu (konkuruje)', n: '5,9,12,16,19', why: 'Zwarty akord w okolicy C4–C5 – dokładnie tam, gdzie śpiewa wokal.' },
      { name: 'Pod wokalem (rootless, niżej)', n: '-19,-8,-5,-3,0', why: 'Akord niżej, z dużym odstępem od basu. Wokal ma czyste pasmo.' },
      { name: 'Pad nad wokalem (open)', n: '-19,12,16,21,26', why: 'Bas daleko na dole, akord wysoko i szeroko. Przestrzeń w środku.' },
    ],
    goals: [{ t: 'Zagraj dowolny akord, którego wszystkie dźwięki są poniżej środkowego C, ale z prymą w basie co najmniej oktawę niżej niż reszta.', test: 'below:60&spread:12', hint: 'Lewa ręka bardzo nisko, prawa w okolicy C3.' }],
  },
  goal: 'Dobierasz rejestr i voicing akordów pod bas i wokal w produkcji.',
  apply: 'Otwórz własny projekt i przesuń partię akordów o oktawę albo zmień voicing na open. Porównaj miks.',
  tags: ['produkcja', 'voicingi'], covers: ['jak świadomie dobierać rejestry i voicingi w produkcji'] });

L({ key: 'co-neosoul-project', title: 'Projekt 6: własna harmonia neo-soulowa', task: 'create',
  learn: 'Stworzysz własną progresję neo-soulową: z rozszerzeniami, co najmniej jednym akordem spoza tonacji i płynnym prowadzeniem głosów.',
  needs: 'Znasz transformację „pop w neo-soul”, rozszerzenia i zapożyczenia.',
  why: 'Teraz bez gotowych poziomów: Twoja progresja, Twoje kolory.',
  steps: [
    S('Zacznij od 3–4 akordów diatonicznych. Dodaj każdemu septymę i nonę.'),
    S('Wymień jeden akord na zapożyczony (np. iv molowy) albo dominantę wtrąconą.'),
    S('Ułóż voicingi tak, żeby prawa ręka ruszała się jak najmniej.'),
  ],
  listen: 'Grając, słuchaj, czy progresja „płynie” w pętli.',
  create: {
    t: 'Zagraj progresję 4–8 akordów w stylu neo-soul.',
    criteria: ['count:4:8', 'extensions:3', 'outside:1', 'smooth:3'], anyKey: true,
    examples: [{ name: 'Fmaj9 – Em7 – A7♭13 – Dm9 – B♭m6', n: '-19,4,7,9,12|-20,2,7,11|-15,1,5,7|-22,4,5,9,12|-14,1,5,7' }],
  },
  goal: 'Tworzysz własną harmonię neo-soulową.',
  apply: 'Nagraj progresję w swobodnej grze, wyeksportuj do MIDI i zbuduj z niej bit w DAW.',
  tags: ['kompozycja', 'neo-soul'], covers: ['projekt: własna harmonia neo-soul', 'jak tworzyć własne rozwiązania harmoniczne'] });

L({ key: 'co-final', legacy: 51, title: 'Projekt końcowy: własny fragment utworu', task: 'create', special: 'final', jam: 4,
  learn: 'Stworzysz własny fragment utworu: wybierzesz tonację, zbudujesz harmonię z rozszerzeniami i reharmonizacją, zagrasz ją, nagrasz i stworzysz wersję alternatywną.',
  needs: 'Cały kurs.',
  why: 'To odpowiedź na pytanie, po co był cały kurs: siadasz do pianina i świadomie tworzysz własną muzykę.',
  steps: [
    S('Etap 1 – wybór: tonacja (dur lub moll), tempo i charakter, który chcesz uzyskać.'),
    S('Etap 2 – harmonia: co najmniej 8 akordów. Muszą zawierać: dojście do toniki (V → I albo substytut), co najmniej 4 akordy z septymą, co najmniej 2 z rozszerzeniem, co najmniej 1 technikę reharmonizacji (dominanta wtrącona, substytut trytonowy albo akord spoza tonacji) i płynne prowadzenie głosów.'),
    S('Etap 3 – zagraj całość (ćwiczenie). Etap 4 – wersja alternatywna (sprawdzian): ta sama długość, ale inna reharmonizacja co najmniej jednego miejsca.'),
    S('Etap 5 – nagraj obie wersje w jamie „Nocna zmiana” albo w swobodnej grze, odsłuchaj i zapisz dla siebie trzy najważniejsze decyzje: dlaczego ten akord, dlaczego ten voicing, dlaczego ten rytm.'),
    S('Aplikacja sprawdza tylko kryteria, które da się zmierzyć z nut. Piękna, emocji i wartości artystycznej nie oceni żaden algorytm – to Twoja decyzja i Twoje ucho. Przykładowe rozwiązania zobaczysz dopiero po zaliczeniu.'),
  ],
  listen: 'Zanim zaczniesz, zanuć pomysł na melodię. Harmonia ma jej służyć.',
  create: {
    t: 'Zagraj własną progresję co najmniej 8 akordów.',
    rounds: [
      { name: 'Wersja główna', criteria: ['count:8', 'cadenceAny', 'sevenths:4', 'extensions:2', 'colorful:1', 'smooth:5'] },
      { name: 'Wersja główna – zagraj jeszcze raz', criteria: ['count:8', 'cadenceAny', 'sevenths:4', 'extensions:2', 'colorful:1', 'smooth:5'] },
      { name: 'Wersja alternatywna', criteria: ['count:8', 'cadenceAny', 'sevenths:4', 'colorful:2'] },
    ], anyKey: true,
    examples: [{ name: 'Przykład: Cmaj9 – A7♭9 – Dm9 – D♭13 – Cmaj9 – Fm6 – Em7 – A7 – Dm9 – G13 – Cmaj9', n: '-12,11,14,16,19|-15,10,13,16,19|-10,12,16,17,21|-11,11,15,17,22|-12,11,14,16,19|-19,8,12,14|-20,7,11,14|-15,7,9,13|-10,9,12,16|-17,9,11,16|-12,11,14,16,19' }],
  },
  goal: 'Samodzielnie tworzysz, grasz i nagrywasz własny fragment utworu z harmonią jazzową oraz jego alternatywną wersję.',
  apply: 'Przejdź finał praktyczny: trzy obiegi z podkładem, nagranie, odsłuch, eksport do MIDI.',
  tags: ['kompozycja', 'forma'], covers: ['projekt końcowy', 'egzamin końcowy', 'projekt: własny fragment utworu'] });
