// Moduł 5 – harmonia funkcyjna: dlaczego akordy do siebie pasują i jak podejmować decyzje.
import { mod, L, S } from './build.js';

mod('hf', 'Harmonia: dlaczego akordy do siebie pasują', 'Harmonia', { level: 2,
  intro: 'Najważniejszy moduł kursu. Zamiast uczyć się progresji na pamięć, zrozumiesz, dlaczego jeden akord prowadzi do drugiego.' });

L({ key: 'hf-common', title: 'Wspólne dźwięki', task: 'explore',
  learn: 'Nauczysz się pierwszego powodu, dla którego akordy do siebie pasują: dzielą wspólne dźwięki.',
  needs: 'Umiesz budować akordy na stopniach gamy durowej.',
  why: 'Gdy wiesz, co łączy dwa akordy, przestajesz zgadywać. Możesz świadomie wybrać przejście gładkie albo zaskakujące.',
  steps: [
    S('Zagraj C-dur: C, E, G. Teraz a-moll: A, C, E. Dwa z trzech dźwięków (C i E) są wspólne. Zmienia się tylko G → A.', '0,4,7|0,4,9'),
    S('Dlatego przejście C → Am brzmi tak naturalnie: ucho słyszy, że większość brzmienia zostaje, a zmienia się tylko jeden kolor.'),
    S('Teraz C → F: wspólny jest tylko C. Zmiana jest wyraźniejsza, ale wciąż „po drodze”.', '0,4,7|0,5,9'),
    S('A C → F♯: żadnego wspólnego dźwięku i dźwięki spoza tonacji. Brzmi jak nagły skok w inne miejsce. To nie jest błąd – to efekt, którego używa się celowo.', '0,4,7|1,6,10'),
    S('Reguła na start: im więcej wspólnych dźwięków i im mniejsze ruchy palców, tym gładsze przejście.'),
  ],
  listen: 'Przy każdym przejściu słuchaj, które dźwięki zostają na miejscu.',
  explore: {
    start: { sym: 'C', n: '0,4,7' },
    paths: [
      { name: 'C → Am', n: '0,4,7|0,4,9', why: 'Dwa wspólne dźwięki (C, E). Jeden głos rusza się o cały ton. Barwa ciemnieje, bo Am jest molowy.' },
      { name: 'C → Em', n: '0,4,7|-1,4,7', why: 'Dwa wspólne dźwięki (E, G). C schodzi o półton na B. Bardzo gładko, trochę melancholijnie.' },
      { name: 'C → F', n: '0,4,7|0,5,9', why: 'Jeden wspólny dźwięk (C). Dwa głosy idą w górę. Czujesz oddalanie się od domu.' },
      { name: 'C → G', n: '0,4,7|-1,2,7', why: 'Jeden wspólny dźwięk (G). Powstaje napięcie, które chce wrócić do C.' },
      { name: 'C → F♯', n: '0,4,7|1,6,10', why: 'Żadnego wspólnego dźwięku, trzy dźwięki spoza tonacji. Nagły, zaskakujący skok.' },
    ],
    goals: [
      { t: 'Zagraj akord z tonacji C-dur, który ma z C co najmniej dwa wspólne dźwięki.', test: 'common:2&diatonic', hint: 'Spróbuj Am albo Em.' },
      { t: 'Zagraj akord z tonacji, który ma z C tylko jeden wspólny dźwięk.', test: 'diatonic&commonExactly:1', hint: 'F albo G.' },
      { t: 'Zagraj dowolny akord tak, żeby żaden palec nie przesunął się dalej niż o cały ton.', test: 'move:2', hint: 'Zostaw jak najwięcej palców na miejscu.' },
    ],
  },
  goal: 'Znajdujesz wspólne dźwięki dwóch akordów i wybierasz przejście gładkie albo kontrastowe.',
  apply: 'Weź dowolne dwa akordy z piosenki, którą znasz, i policz ich wspólne dźwięki.',
  tags: ['harmonia', 'prowadzenie głosów'], covers: ['harmonia – czym jest', 'dlaczego akordy do siebie pasują', 'dźwięki wspólne'] });

L({ key: 'hf-tension', title: 'Napięcie i rozwiązanie: G7 → C',
  learn: 'Nauczysz się, dlaczego jeden akord „chce” przejść do drugiego – na przykładzie najważniejszego połączenia w muzyce: G7 → C.',
  needs: 'Znasz akordy na stopniach gamy i tryton.',
  why: 'Gdy rozumiesz napięcie i rozwiązanie, możesz kierować emocją utworu: budować oczekiwanie i dawać ulgę wtedy, kiedy chcesz.',
  steps: [
    S('Zagraj teraz te cztery dźwięki jednocześnie: G – B – D – F. To akord G7. Posłuchaj go przez chwilę. Możesz odnieść wrażenie, że muzyka jeszcze się nie skończyła i chciałaby przejść gdzieś dalej.', '-5,-1,2,5'),
    S('Teraz zagraj: C – E – G. Słyszysz, jak zmieniło się brzmienie? Pierwszy akord tworzy napięcie, a drugi daje poczucie powrotu do domu.', '-5,-1,2,5|0,4,7'),
    S('Sprawdźmy teraz, dlaczego tak się dzieje. W pierwszym akordzie mieliśmy dźwięki B i F. To tryton – interwał, który brzmi niestabilnie.', '-1,5'),
    S('Przesuń B o jeden klawisz w górę, na C. Przesuń F o jeden klawisz w dół, na E. Właśnie te dwa niewielkie ruchy są bardzo ważną częścią tego, co słyszysz.', '-1,5|0,4'),
    S('Dochodzi do tego bas: G skacze do C – o kwintę w dół. To najsilniejszy ruch basu w harmonii. Takie przejście nazywamy rozwiązaniem dominanty na tonikę.', '-17|-12', 'a'),
  ],
  listen: 'Posłuchaj G7 → C kilka razy. Słuchaj osobno B → C (w górę) i F → E (w dół).',
  seq: '7:7:-5,-1,2,5 0::-12,0,4,7 7:7:-1,2,5,7 0::0,4,7,12',
  goal: 'Grasz G7 → C i umiesz wyjaśnić, które dźwięki tworzą napięcie i dokąd się przesuwają.',
  apply: 'Znajdź to samo w F-dur: C7 → F. B–F zamieni się w E–B♭. Gdzie teraz idą te dźwięki?',
  tags: ['harmonia', 'dominanta'], covers: ['napięcie i rozwiązanie', 'dlaczego jeden akord prowadzi do drugiego', 'dominanta'] });

L({ key: 'hf-functions', legacy: 7, title: 'Tonika, subdominanta, dominanta',
  learn: 'Nauczysz się trzech funkcji akordów – toniki, subdominanty i dominanty – i tego, że każdy akord tonacji należy do jednej z nich.',
  needs: 'Znasz akordy na stopniach gamy i rozwiązanie G7 → C.',
  why: 'Funkcje to plan każdej progresji: dom, oddalenie, napięcie, powrót. Gdy myślisz funkcjami, możesz zamieniać akordy jednej funkcji i wiesz, że utwór zachowa sens.',
  steps: [
    S('Tonika (T) to dom – akord na 1. stopniu. W C-dur to C. Brzmi stabilnie, na nim kończą się utwory.', '0,4,7'),
    S('Subdominanta (S) to oddalenie się od domu – akord na 4. stopniu, w C-dur F. Brzmi jak „wyjście na spacer”.', '0,5,9'),
    S('Dominanta (D) to napięcie przed powrotem – akord na 5. stopniu, G (albo G7). Chce wrócić do toniki.', '-1,2,7'),
    S('Posłuchaj I–IV–V–I: dom, oddalenie, napięcie, powrót. Przy przejściu z C na F zatrzymaj C – to wspólny dźwięk.', '0,4,7|0,5,9|-1,2,7|0,4,7'),
    S('Pozostałe akordy należą do tych samych rodzin, bo mają z nimi wspólne dźwięki: Am i Em brzmią podobnie do toniki, Dm do subdominanty, B° do dominanty.'),
  ],
  listen: 'Zatrzymaj się na trzecim akordzie (G). Czujesz, że trzeba jeszcze dograć ostatni?',
  seq: '0::0,4,7 5::0,5,9 7::-1,2,7 0::0,4,7 2:m:2,5,9 7::-1,2,7 0::0,4,7',
  goal: 'Grasz I–IV–V–I małymi ruchami ręki i przypisujesz akordy do funkcji T, S i D.',
  apply: 'Zaśpiewaj prostą melodię i pod każdą frazą wybierz T, S albo D. Gdy ucho chce domknięcia, zagraj D → T.',
  tags: ['funkcje', 'harmonia'], covers: ['tonika', 'subdominanta', 'funkcje harmoniczne'] });

L({ key: 'hf-roman', title: 'Cyfry rzymskie: progresja w każdej tonacji', roman: true,
  learn: 'Nauczysz się zapisywać i grać progresje cyframi rzymskimi, żeby przenosić je do dowolnej tonacji.',
  needs: 'Znasz akordy na stopniach gamy i funkcje.',
  why: 'Zapis „ii–V–I” albo „I–vi–IV–V” działa w każdej tonacji. To język, którym rozmawiają muzycy i dzięki któremu analizujesz utwory.',
  steps: [
    S('Cyfra rzymska to numer stopnia, od którego budujesz akord. Duża (I, IV, V) – akord durowy. Mała (ii, iii, vi) – molowy. Kółko (vii°) – zmniejszony.'),
    S('I–vi–IV–V w C-dur to C – Am – F – G. Ta sama progresja w G-dur to G – Em – C – D. Liczby się nie zmieniły, zmieniła się tylko tonacja.', '0,4,7|0,4,9|0,5,9|-1,2,7'),
    S('Analiza to odwrotność: widzisz akordy i zamieniasz je na cyfry. Dm – G – C w C-dur to ii – V – I. Dzięki temu rozpoznasz ten sam wzór w każdym utworze.'),
    S('W ćwiczeniu zobaczysz cyfry rzymskie zamiast nazw akordów. Policz stopień i zbuduj akord sam.'),
  ],
  listen: 'Posłuchaj I–vi–IV–V. To jedna z najczęstszych progresji w historii muzyki popularnej.',
  seq: '0::0,4,7 9:m:0,4,9 5::0,5,9 7::-1,2,7 2:m:2,5,9 7::-1,2,7 0::0,4,7',
  goal: 'Grasz progresję zapisaną cyframi rzymskimi w dowolnej tonacji.',
  apply: 'Zapisz cyframi akordy ulubionej piosenki. Potem zagraj ją w innej tonacji.',
  tags: ['harmonia', 'analiza'], covers: ['stopnie harmoniczne', 'cyfry rzymskie', 'analiza progresji'] });

L({ key: 'hf-cadences', title: 'Kadencje: jak kończy się fraza',
  learn: 'Nauczysz się czterech kadencji – sposobów kończenia frazy: pełnej, plagalnej, półkadencji i zwodniczej.',
  needs: 'Znasz funkcje T, S i D.',
  why: 'Kadencje to interpunkcja muzyki: kropka, przecinek, znak zapytania i zaskoczenie. Gdy je znasz, sterujesz tym, czy fraza się kończy, czy prowadzi dalej.',
  steps: [
    S('Kadencja pełna (autentyczna): V → I, np. G → C. Pewna kropka na końcu zdania.', '-1,2,7|0,4,7'),
    S('Kadencja plagalna: IV → I, np. F → C. Łagodniejsze zakończenie, znane z gospelu („amen”).', '0,5,9|0,4,7'),
    S('Półkadencja: fraza kończy się na V. Brzmi jak przecinek albo pytanie – trzeba grać dalej.', '0,4,7|-1,2,7'),
    S('Kadencja zwodnicza: V → vi, np. G → Am. Ucho czeka na C, a dostaje Am – ma on dwa wspólne dźwięki z C, więc to zaskoczenie, ale „po drodze”.', '-1,2,7|0,4,9'),
  ],
  listen: 'Porównaj G → C i G → Am. W drugim przypadku poczujesz, że utwór jeszcze się nie skończył.',
  seq: '7::-1,2,7 0::0,4,7 5::0,5,9 0::0,4,7 7::-1,2,7 9:m:0,4,9',
  goal: 'Grasz i rozpoznajesz kadencję pełną, plagalną, półkadencję i zwodniczą.',
  apply: 'Zagraj dowolną melodię, a na końcu zamiast G → C użyj G → Am. Usłyszysz, że utwór chce iść dalej.',
  tags: ['harmonia', 'kadencje'], covers: ['kadencje'] });

L({ key: 'hf-bass', title: 'Ruch basu', grade: 'inversion',
  learn: 'Nauczysz się trzech najczęstszych ruchów basu: o kwintę w dół, krokami i chromatycznie.',
  needs: 'Znasz kadencje i akordy z ukośnikiem.',
  why: 'Bas jest fundamentem. Ten sam zestaw akordów brzmi zupełnie inaczej zależnie od tego, jak porusza się najniższy głos.',
  steps: [
    S('Ruch o kwintę w dół jest najsilniejszy: A → D → G → C. Każdy krok brzmi jak dojście do celu. Na nim opiera się większość harmonii jazzowej.', '-15|-10|-17|-12', 'a'),
    S('Ruch krokami (sekundami) jest płynny i śpiewny: C → D → E → F albo w dół.', '-12|-10|-8|-7', 'a'),
    S('Ruch chromatyczny (po półtonach) daje najgładsze przejścia: C → C♯ → D. Poznasz go w akordach przejściowych.', '-12|-11|-10', 'a'),
    S('W ćwiczeniu lewa ręka gra bas, prawa akordy. Aplikacja sprawdza, czy w basie jest właściwy dźwięk: Am – Dm – G – C, czyli kwintami w dół.', '-15,0,4,9|-10,2,5,9|-17,2,5,11|-12,0,4,7'),
  ],
  listen: 'Słuchaj samego basu. Każdy skok o kwintę w dół brzmi jak „przyjście”.',
  seq: '9:m:-15,0,4,9 2:m7:-10,0,5,9 7:7:-17,-1,5,7 0::-12,0,4,7',
  goal: 'Grasz progresję z basem w lewej ręce i rozpoznajesz ruch basu o kwintę, krokiem i chromatyczny.',
  apply: 'Zagraj C – Am – F – G z basem w lewej ręce, a potem z basem krokami: C – C/B – Am – Am/G – F.',
  tags: ['harmonia', 'bas'], covers: ['ruch basu', 'prowadzenie basu'] });

L({ key: 'hf-melody', title: 'Dobieranie akordów do melodii', task: 'create',
  learn: 'Nauczysz się dobierać akord do dźwięku melodii: wybierasz taki akord, który ten dźwięk zawiera.',
  needs: 'Znasz akordy na stopniach gamy.',
  why: 'To podstawowa umiejętność aranżera i kompozytora. Mając melodię, możesz zbudować pod nią wiele różnych harmonii.',
  steps: [
    S('Najprostsza zasada: pod dźwiękiem melodii graj akord, który ma ten dźwięk w sobie. Melodia E pasuje do C (C–E–G), Am (A–C–E) i Em (E–G–B).', '0,4,7|0,4,9|-1,4,7'),
    S('Każdy z tych wyborów daje inny kolor: C – jasno, Am – miękko i smutniej, Em – zawieszenie. Nie ma jednej dobrej odpowiedzi.'),
    S('Melodia w tym projekcie: E – F – D – C (jedna nuta na akord). Dla F masz F i Dm, dla D – Dm, G i B°, dla C – C, Am i F.', '4|5|2|0', 'a'),
    S('Aplikacja sprawdzi rzeczy mierzalne: czy każdy akord zawiera swoją nutę melodii, czy akordy są z tonacji i czy kończysz na tonice. Czy wybór jest piękny – ocenisz sam, słuchając.'),
  ],
  listen: 'Posłuchaj samej melodii. Zanuć ją i zastanów się, gdzie chcesz poczuć dom.',
  create: {
    t: 'Zagraj cztery akordy – po jednym pod każdą nutą melodii E – F – D – C.',
    melody: [4, 5, 2, 0],
    criteria: ['count:4', 'melody', 'diatonic', 'endTonic'],
    examples: [
      { name: 'Prosto: C – F – G – C', n: '0,4,7|0,5,9|-1,2,7|0,4,7' },
      { name: 'Miękko: Am – Dm – G – C', n: '0,4,9|2,5,9|-1,2,7|0,4,7' },
      { name: 'Z dominantą: C – Dm – G7 – C', n: '0,4,7|2,5,9|-1,2,5,7|0,4,7' },
    ],
  },
  goal: 'Dobierasz akordy do melodii tak, żeby każdy zawierał dźwięk melodii.',
  apply: 'Weź pierwszą frazę dowolnej znanej melodii i zharmonizuj ją na dwa różne sposoby.',
  tags: ['harmonia', 'kompozycja'], covers: ['dobieranie akordów do melodii', 'harmonizowanie melodii trójdźwiękami'] });

L({ key: 'hf-chordtones', title: 'Melodia do akordów', kind: 'line',
  learn: 'Nauczysz się odwrotności: mając akordy, tworzysz melodię z ich dźwięków.',
  needs: 'Umiesz budować trójdźwięki.',
  why: 'Melodia, która na mocnych częściach taktu trafia w dźwięki akordu, brzmi „na swoim miejscu”. To podstawa i komponowania, i improwizacji.',
  steps: [
    S('Akordy: C – F – G – C. Najbezpieczniejsze dźwięki melodii to dźwięki samego akordu: dla C to C, E, G; dla F – F, A, C; dla G – G, B, D.'),
    S('Wybierz z każdego akordu jeden dźwięk tak, żeby melodia szła małymi krokami: E (z C) – F (z F) – D (z G) – C (z C)… albo G – A – B – C.', '4|5|2|0', 'a'),
    S('Posłuchaj melodii G – A – B – C razem z akordami. Melodia idzie w górę krokami, a każdy jej dźwięk siedzi w akordzie.', '0,4,7,7|0,5,9,9|-1,2,7,11|0,4,7,12'),
  ],
  listen: 'Słuchaj, jak melodia „pasuje” do każdego akordu – żaden dźwięk się nie gryzie.',
  seq: '0::7 5::9 7::11 0::12 0::4 5::5 7::2 0::0', grade: 'line',
  goal: 'Tworzysz melodię z dźwięków akordów, idąc małymi krokami.',
  apply: 'Nad progresją C – Am – F – G wymyśl własną melodię: na początku każdego akordu graj jeden z jego dźwięków.',
  tags: ['melodia', 'kompozycja'], covers: ['dobieranie melodii do akordów'] });

L({ key: 'hf-minor', title: 'Harmonia w tonacji molowej',
  learn: 'Nauczysz się akordów tonacji molowej i tego, dlaczego dominanta w molu jest zwykle durowa.',
  needs: 'Znasz gamy molowe i funkcje.',
  why: 'Wiele standardów i większość ballad wykorzystuje harmonię molową. Zasady są te same, ale kolory inne.',
  steps: [
    S('Akordy z gamy a-moll naturalnej: Am, B°, C, Dm, Em, F, G. Tonika to Am, subdominanta Dm, dominanta… Em.', '-3,0,4|2,5,9|-1,4,7'),
    S('Em jako dominanta jest słaba – nie ma dźwięku o półton pod toniką. Dlatego używamy molowej harmonicznej: G zmienia się w G♯ i dominanta staje się E (albo E7).', '-4,-1,4|-4,-1,2,4'),
    S('Posłuchaj różnicy: Em → Am i E7 → Am. Druga wersja wraca do domu dużo wyraźniej. G♯ idzie o półton w górę na A.', '-1,4,7|-3,0,4|-4,-1,2,4|-3,0,4'),
    S('Typowa progresja w molu: i – iv – V7 – i, czyli Am – Dm – E7 – Am.'),
  ],
  listen: 'Słuchaj dźwięku G♯ w akordzie E7 i jego przejścia na A.',
  seq: '9:m:-3,0,4 2:m:-3,2,5 4:7:-4,-1,2,4 9:m:-3,0,4 5::-3,0,5 4:7:-4,-1,2,4 9:m:-3,0,4',
  goal: 'Grasz i – iv – V7 – i w tonacji molowej i wiesz, skąd bierze się durowa dominanta.',
  apply: 'Zagraj tę samą progresję w d-moll: Dm – Gm – A7 – Dm.',
  tags: ['moll', 'harmonia'], covers: ['harmonizowanie gamy durowej i molowej', 'tworzenie harmonii w molu'] });

L({ key: 'hf-rhythm', title: 'Rytm harmoniczny',
  learn: 'Nauczysz się, czym jest rytm harmoniczny – jak często zmieniają się akordy – i zagrasz zmiany w równym rytmie.',
  needs: 'Umiesz grać z klikiem i znasz progresje I–vi–IV–V.',
  why: 'Ten sam zestaw akordów zmieniany co takt brzmi spokojnie, a co dwa uderzenia – energicznie. To narzędzie do budowania napięcia w utworze.',
  steps: [
    S('Rytm harmoniczny to tempo zmian akordów, a nie tempo melodii. Akord może trwać cały takt, pół taktu albo kilka taktów.'),
    S('Posłuchaj C – Am – F – G, gdy każdy akord trwa cały takt. Spokojnie, jak w balladzie.', '0,4,7|0,4,9|0,5,9|-1,2,7'),
    S('W ćwiczeniu zmieniaj akord co dwa uderzenia: na „raz” i na „trzy”. Aplikacja sprawdzi i akord, i moment jego zagrania.'),
  ],
  listen: 'Licz na głos „raz, dwa, trzy, cztery”. Akordy zmieniają się na „raz” i „trzy”.',
  seq: '0::0,4,7 9:m:0,4,9 5::0,5,9 7::-1,2,7', rhythm: [0, 2, 4, 6], rhythmRequired: true,
  goal: 'Zmieniasz akordy w równym rytmie i rozumiesz, czym jest rytm harmoniczny.',
  apply: 'Zagraj tę samą progresję, zmieniając akord co takt, a potem co dwa uderzenia. Jak zmienia się energia?',
  tags: ['rytm', 'harmonia'], covers: ['rytm harmoniczny'] });

L({ key: 'hf-analyze', title: 'Słuch: dom, oddalenie czy napięcie?', task: 'ear',
  learn: 'Nauczysz się rozpoznawać ze słuchu funkcję ostatniego akordu krótkiej progresji – i przewidywać, co będzie dalej.',
  needs: 'Znasz funkcje T, S i D.',
  why: 'Gdy słyszysz funkcję akordu, możesz zagrać utwór ze słuchu i przewidzieć kolejny akord, zanim zabrzmi.',
  steps: [
    S('Tonika na końcu brzmi jak kropka – nic nie trzeba dodawać.', '0,4,7|0,5,9|-1,2,7|0,4,7'),
    S('Subdominanta na końcu brzmi jak „otwarte drzwi” – można wrócić do domu albo iść dalej.', '0,4,7|0,4,9|2,5,9|0,5,9'),
    S('Dominanta na końcu brzmi jak pytanie – ucho wręcz domaga się toniki.', '0,4,7|0,5,9|0,4,7|-1,2,7'),
    S('Przewidywanie: po dominancie najczęściej przyjdzie tonika (albo vi przy kadencji zwodniczej). Po subdominancie – dominanta albo tonika.'),
  ],
  listen: 'Po każdej progresji zaśpiewaj dźwięk, który chcesz usłyszeć jako następny.',
  ear: { q: 'Jaką funkcję ma ostatni akord?', rounds: 6, transpose: true, items: [
    { label: 'Tonika – dom', n: ['0,4,7|0,5,9|-1,2,7|0,4,7', '0,4,9|0,5,9|-1,2,5,7|0,4,7'] },
    { label: 'Subdominanta – oddalenie', n: ['0,4,7|0,4,9|2,5,9|0,5,9', '0,4,7|-1,2,7|0,4,7|0,5,9'] },
    { label: 'Dominanta – napięcie', n: ['0,4,7|0,5,9|0,4,7|-1,2,7', '0,4,7|0,4,9|2,5,9|-1,2,5,7'] }] },
  goal: 'Rozpoznajesz ze słuchu funkcję akordu i przewidujesz kolejny.',
  apply: 'Słuchając piosenki, zatrzymuj ją w środku frazy i zgaduj, czy następny akord będzie domem.',
  tags: ['słuch', 'funkcje'], covers: ['rozpoznawanie funkcji harmonicznych', 'rozpoznawanie napięcia i rozwiązania', 'przewidywanie kolejnych akordów'] });

L({ key: 'hf-build', title: 'Projekt 1: Twoja pierwsza progresja', task: 'create',
  learn: 'Zbudujesz i zagrasz własną progresję czterech akordów – z pomysłem na dom, oddalenie i powrót.',
  needs: 'Znasz akordy tonacji, funkcje i kadencje.',
  why: 'To pierwszy krok do komponowania. Używasz wiedzy, żeby podjąć własne decyzje, a nie powtarzać gotowy wzór.',
  steps: [
    S('Plan: zacznij od toniki, oddal się (subdominanta albo akord z rodziny toniki), zbuduj napięcie (dominanta) i wróć do domu.'),
    S('Masz do wyboru wszystkie akordy tonacji: I, ii, iii, IV, V, vi, vii°. Możesz użyć dłuższej progresji – do ośmiu akordów.'),
    S('Graj akordy po kolei. Każdy akord zapisze się, gdy puścisz wszystkie klawisze. Na koniec odsłuchaj swój pomysł.'),
    S('Kryteria sprawdzane przez aplikację: co najmniej 4 akordy z tonacji, start i koniec na tonice, przejście V → I. Brzmienie i charakter ocenisz sam.'),
  ],
  listen: 'Zanim zagrasz, zanuć: dom – spacer – napięcie – dom.',
  create: {
    t: 'Zagraj własną progresję od 4 do 8 akordów w wybranej tonacji.',
    criteria: ['count:4:8', 'diatonic', 'startTonic', 'endTonic', 'cadence'],
    examples: [
      { name: 'I – IV – V – I', n: '0,4,7|0,5,9|-1,2,7|0,4,7' },
      { name: 'I – vi – ii – V – I', n: '0,4,7|0,4,9|2,5,9|-1,2,7|0,4,7' },
      { name: 'I – iii – IV – V – I', n: '0,4,7|-1,4,7|0,5,9|-1,2,7|0,4,7' },
    ],
  },
  goal: 'Tworzysz własną progresję, która startuje w domu, oddala się i wraca przez dominantę.',
  apply: 'Nagraj swoją progresję w jamie albo w swobodnej grze i dopisz do niej melodię z poprzedniej lekcji.',
  tags: ['kompozycja', 'harmonia'], covers: ['budowanie progresji od podstaw', 'projekt: własna progresja'] });
