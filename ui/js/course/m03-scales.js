// Moduł 3 – gamy, tonacje i organizacja dźwięków.
import { mod, L, S } from './build.js';

mod('sc', 'Gamy i tonacje', 'Gamy', { level: 1,
  intro: 'Skąd wiadomo, które dźwięki do siebie pasują? Odpowiedzią są gamy i tonacje.' });

L({ key: 'sc-major', legacy: 3, title: 'Gama durowa od dowolnego dźwięku',
  learn: 'Nauczysz się budować gamę durową od dowolnego dźwięku według wzoru kroków: cały, cały, pół, cały, cały, cały, pół.',
  needs: 'Wiesz, czym jest półton i cały ton.',
  why: 'Gama durowa to punkt odniesienia dla całej teorii: numery stopni, nazwy akordów i skal jazzowych liczymy od niej.',
  steps: [
    S('Skala to zestaw dźwięków ułożonych po kolei. Gama to skala zagrana od wybranego dźwięku do jego oktawy. Zagraj same białe klawisze od C do C – to gama C-dur.', '0|2|4|5|7|9|11|12', 'a'),
    S('Policz kroki między kolejnymi dźwiękami: C–D cały ton, D–E cały, E–F pół, F–G cały, G–A cały, A–B cały, B–C pół. Wzór: 2-2-1-2-2-2-1 (w półtonach).'),
    S('Ten wzór działa od każdego dźwięku. Od G: G, A, B, C, D, E, i… cały ton od E to F♯, a dopiero półton dalej jest G. Gama G-dur ma jeden czarny klawisz: F♯.', '7|9|11|12|14|16|18|19', 'a'),
    S('Przy graniu prawą ręką w C użyj palców 1-2-3, potem przełóż kciuk pod spód na F i graj 1-2-3-4-5. Dzięki temu wystarczy jedna ręka na całą oktawę.'),
  ],
  listen: 'Posłuchaj gamy G-dur. Mimo że ma czarny klawisz, brzmi „tak samo” jak C-dur, tylko od innego dźwięku.',
  line: '0 2 4 5 7 9 11 12',
  goal: 'Budujesz i grasz gamę durową od dowolnego dźwięku, licząc kroki 2-2-1-2-2-2-1.',
  apply: 'Zmień tonację u góry ekranu na F i zagraj gamę. Który klawisz musi być czarny? (B♭)',
  tags: ['gamy'], covers: ['skala – czym jest', 'gama – czym jest', 'skala durowa', 'budowanie gam od dowolnego dźwięku'] });

L({ key: 'sc-degrees', title: 'Stopnie, tonacja i dom',
  learn: 'Nauczysz się numerować dźwięki gamy (stopnie) i zrozumiesz, czym jest tonacja i centrum tonalne.',
  needs: 'Umiesz zbudować gamę durową.',
  why: 'Muzycy jazzowi mówią „graj trzeci stopień” albo „ii–V–I”. Te numery działają w każdej tonacji, więc wystarczy nauczyć się czegoś raz.',
  steps: [
    S('Każdy dźwięk gamy ma numer – stopień. W C-dur: C to 1, D to 2, E to 3, F to 4, G to 5, A to 6, B to 7.', '0|2|4|5|7|9|11', 'a'),
    S('Tonacja to „miejsce zamieszkania” utworu: które dźwięki są używane i który z nich brzmi jak dom. Utwór w tonacji C-dur używa głównie dźwięków gamy C-dur, a C jest domem – centrum tonalnym.'),
    S('Posłuchaj: melodia zatrzymana na 7. stopniu brzmi niedokończona. Dopiero 1 przynosi spokój.', '4|2|11|11', 'a'),
    S('A teraz z powrotem do domu.', '11|12', 'a'),
    S('Ta sama melodia w innej tonacji ma te same numery stopni. Dlatego jazzmani myślą numerami: „1-2-3” brzmi tak samo od C i od F.'),
  ],
  listen: 'Posłuchaj, jak dźwięk B (7. stopień) „ciągnie” w górę do C. To ciążenie do domu.',
  line: '0 4 7 11 12 7 0',
  goal: 'Nazywasz stopnie gamy i wskazujesz centrum tonalne melodii.',
  apply: 'Zanuć dowolną znaną piosenkę i zatrzymaj się przed ostatnim dźwiękiem. Czujesz, który dźwięk jest domem?',
  tags: ['gamy'], covers: ['tonacja – czym jest', 'centrum tonalne', 'stopnie gamy'] });

L({ key: 'sc-minor', title: 'Gama molowa naturalna',
  learn: 'Nauczysz się gamy molowej naturalnej oraz tego, czym są tonacje równoległe i jednoimienne.',
  needs: 'Znasz gamę durową i stopnie.',
  why: 'Tonacja molowa daje utworom ciemniejszy charakter. Wiele standardów jazzowych i ballad jest w moll.',
  steps: [
    S('Zagraj białe klawisze od A do A. To gama a-moll naturalna. Brzmi ciemniej, choć klawisze są te same co w C-dur.', '-3|-1|0|2|4|5|7|9', 'a'),
    S('Kroki gamy molowej: 2-1-2-2-1-2-2. W porównaniu z durową od tego samego dźwięku obniżone są stopnie 3, 6 i 7.'),
    S('Tonacje równoległe mają te same dźwięki, ale inny dom: C-dur i a-moll. Tonacja molowa równoległa zaczyna się trzy półtony niżej niż durowa.'),
    S('Tonacje jednoimienne mają ten sam dom, ale inne dźwięki: C-dur i c-moll. Posłuchaj gamy c-moll: C, D, E♭, F, G, A♭, B♭, C.', '0|2|3|5|7|8|10|12', 'a'),
  ],
  listen: 'Porównaj gamę C-dur i c-moll. Ten sam dom, inna barwa: tercja, seksta i septyma są niższe.',
  line: '0 2 3 5 7 8 10 12', q: 'm',
  goal: 'Grasz gamę molową naturalną od dowolnego dźwięku i znajdujesz tonację równoległą.',
  apply: 'Znajdź tonację molową równoległą do G-dur (trzy półtony w dół od G = E). Zagraj e-moll – ma ten sam F♯.',
  tags: ['gamy', 'moll'], covers: ['skala molowa naturalna', 'tonacje równoległe i jednoimienne'] });

L({ key: 'sc-harm', legacy: 34, title: 'Moll harmoniczna',
  learn: 'Nauczysz się gamy molowej harmonicznej i jej charakterystycznego skoku przed toniką.',
  needs: 'Znasz gamę molową naturalną.',
  why: 'Podwyższony 7. stopień daje w molu mocny akord dominantowy. Bez niego tonacja molowa „nie wraca do domu” tak wyraźnie.',
  steps: [
    S('W gamie molowej naturalnej 7. stopień leży cały ton pod toniką: w c-moll to B♭. Posłuchaj końcówki: B♭–C.', '10|12', 'a'),
    S('W molowej harmonicznej podnosimy go o półton: B♭ zmienia się w B. Teraz do toniki jest tylko półton – i ucho mocniej czuje powrót.', '11|12', 'a'),
    S('Między 6. a 7. stopniem (A♭ i B) powstaje skok półtora tonu. To brzmienie kojarzy się z muzyką bliskowschodnią i flamenco.', '8|11', 'a'),
    S('Cała gama c-moll harmoniczna: C, D, E♭, F, G, A♭, B, C.', '0|2|3|5|7|8|11|12', 'a'),
  ],
  listen: 'W końcówce gamy słychać szeroki skok, a zaraz po nim bardzo mały krok do domu.',
  line: '0 2 3 5 7 8 11 12', q: 'm', jam: 2,
  goal: 'Grasz gamę molową harmoniczną i wiesz, po co podnosi się 7. stopień.',
  apply: 'W jamie molowym nad akordem G7 graj c-moll harmoniczną i kończ na C.',
  tags: ['moll', 'skale'], covers: ['skala molowa harmoniczna'] });

L({ key: 'sc-mel', legacy: 35, title: 'Moll melodyczna – wersja jazzowa',
  learn: 'Nauczysz się jazzowej skali molowej melodycznej – takiej samej w górę i w dół.',
  needs: 'Znasz gamę molową harmoniczną.',
  why: 'Z tej skali jazzmani wyprowadzają kilka ważnych skal, m.in. alterowaną i lidyjską dominantową. To jedna z najważniejszych skal jazzu.',
  steps: [
    S('W molowej harmonicznej jest szeroki skok A♭–B. Jeśli podniesiemy też 6. stopień (A♭ → A), skok zniknie.', '8|11|9|11', 'a'),
    S('Tak powstaje moll melodyczna: C, D, E♭, F, G, A, B, C. To jakby gama C-dur z jedną zmianą: obniżoną tercją.', '0|2|3|5|7|9|11|12', 'a'),
    S('W muzyce klasycznej schodzi się inaczej, ale w jazzie gra się tę skalę tak samo w obu kierunkach. Posłuchaj zejścia.', '12|11|9|7|5|3|2|0', 'a'),
  ],
  listen: 'Porównaj z harmoniczną: szósta nuta jest teraz o klawisz wyżej i duży skok znika.',
  line: '0 2 3 5 7 9 11 12 11 9 7 5 3 2 0', q: 'mMaj7', jam: 2,
  goal: 'Grasz jazzową moll melodyczną od dowolnego dźwięku.',
  apply: 'Nad akordem Cm6 albo CmMaj7 graj tę skalę od różnych stopni.',
  tags: ['moll', 'skale'], covers: ['skala molowa melodyczna'] });

L({ key: 'sc-circle', title: 'Koło kwintowe i znaki przykluczowe',
  learn: 'Nauczysz się koła kwintowego – mapy wszystkich 12 tonacji – i dowiesz się, ile krzyżyków lub bemoli ma każda z nich.',
  needs: 'Umiesz zbudować gamę durową od dowolnego dźwięku i znasz kwintę.',
  why: 'Koło kwintowe porządkuje tonacje od najprostszych do najtrudniejszych. Pokazuje też najczęstszy ruch akordów w jazzie: o kwintę w dół.',
  steps: [
    S('C-dur nie ma żadnych znaków. Idź o kwintę w górę: G-dur ma jeden krzyżyk (F♯). Kolejna kwinta – D-dur – ma dwa (F♯, C♯). Każda kwinta w górę dodaje jeden krzyżyk.', '0|7|14', 'a'),
    S('W drugą stronę: kwinta w dół od C to F – F-dur ma jeden bemol (B♭). Od F kwinta w dół to B♭-dur z dwoma bemolami. Każda kwinta w dół dodaje bemol.', '0|-7|-14', 'a'),
    S('Po sześciu krokach w każdą stronę spotykasz się w tym samym miejscu: F♯-dur i G♭-dur to ta sama tonacja zapisana inaczej. Dlatego to koło.'),
    S('Znaki zapisane na początku pięciolinii to znaki przykluczowe. Mówią, które dźwięki są stale podwyższone lub obniżone w całym utworze.'),
    S('Zapamiętaj kierunek „w lewo po kole” (kwinta w dół): C → F → B♭ → E♭… Tak poruszają się akordy w progresjach ii–V–I.'),
  ],
  listen: 'Posłuchaj, jak bas schodzi kwintami: G, C, F, B♭. Każdy krok brzmi jak „przyjście do domu”.',
  line: '7 0 5 -2 3', q: '',
  goal: 'Znasz kolejność tonacji na kole kwintowym i liczbę znaków najczęstszych tonacji.',
  apply: 'Przejdź po kole w dół od C: zagraj gamę C, F, B♭ i E♭. Za każdym razem dochodzi jeden bemol.',
  tags: ['gamy', 'tonacje'], covers: ['koło kwintowe'] });

L({ key: 'sc-chroma', title: 'Diatonika i chromatyka',
  learn: 'Nauczysz się odróżniać dźwięki należące do tonacji od dźwięków spoza niej i zrozumiesz, po co używa się tych drugich.',
  needs: 'Znasz gamę durową i tonację.',
  why: 'Jazz żyje dźwiękami spoza tonacji: przejściami, podejściami, „blue notes”. Trzeba wiedzieć, kiedy wychodzisz poza tonację, żeby robić to celowo.',
  steps: [
    S('Diatonika to dźwięki z gamy danej tonacji. W C-dur – białe klawisze. Melodia z nich brzmi „u siebie”.', '0|2|4|5|7', 'a'),
    S('Chromatyka to ruch po półtonach, z dźwiękami spoza gamy. Skala chromatyczna to wszystkie 12 dźwięków po kolei.', '0|1|2|3|4|5|6|7', 'a'),
    S('Dźwięk spoza tonacji zwykle brzmi jak napięcie, które chce przejść do sąsiedniego dźwięku tonacji. Posłuchaj: D♯ prowadzi do E.', '3|4', 'a'),
    S('Dlatego chromatyczny dźwięk najczęściej stoi tuż obok dźwięku docelowego i trwa krótko. W module o improwizacji zrobimy z tego technikę.'),
  ],
  listen: 'Porównaj melodię tylko z dźwięków C-dur z tą samą melodią z chromatycznym przejściem. Druga brzmi bardziej „jazzowo”.',
  line: '0 2 3 4 5 6 7', q: '',
  goal: 'Wiesz, które dźwięki są w tonacji, a które poza nią, i używasz chromatyki jako przejścia.',
  apply: 'Zagraj gamę C-dur w górę, ale między każdymi dwoma dźwiękami oddalonymi o cały ton wstaw czarny klawisz.',
  tags: ['gamy', 'chromatyka'], covers: ['diatonika', 'chromatyka', 'dźwięki spoza tonacji', 'skala chromatyczna'] });

L({ key: 'sc-key-ear', title: 'Transpozycja i odnajdywanie domu', task: 'ear',
  learn: 'Nauczysz się przenosić melodię do innej tonacji i rozpoznawać ze słuchu, który dźwięk jest domem.',
  needs: 'Znasz stopnie gamy i tonację.',
  why: 'Gdy wiesz, gdzie jest dom, rozpoznasz tonację utworu i zagrasz go od dowolnego dźwięku. Tak pracujesz z wokalistą, który chce zaśpiewać wyżej.',
  steps: [
    S('Transpozycja to przeniesienie utworu do innej tonacji. Wszystkie dźwięki przesuwasz o tę samą odległość, więc numery stopni się nie zmieniają. „1-2-3” w C to C–D–E, a w F to F–G–A.', '0|2|4|5|7|9', 'a'),
    S('Jak rozpoznać tonację utworu? Posłuchaj, na którym dźwięku melodia odpoczywa na końcu – zwykle to tonika. Sprawdź też, czy akord końcowy jest durowy czy molowy.'),
    S('W ćwiczeniu usłyszysz krótką frazę, a potem jeden dźwięk. Odpowiedz, czy ten dźwięk brzmi jak dom (tonika), czy jak „jeszcze nie koniec”.'),
  ],
  listen: 'Po każdej frazie zaśpiewaj dźwięk, który byłby najlepszym zakończeniem. To Twoja tonika.',
  ear: { q: 'Czy ostatni dźwięk brzmi jak dom?', rounds: 6, transpose: true, melodic: true, items: [
    { label: 'Dom – tonika', n: ['0,4,7|7|4|2|0', '0,4,7|4|5|2|0', '0,4,7|9|7|2|0'] },
    { label: 'Jeszcze nie koniec', n: ['0,4,7|7|4|0|2', '0,4,7|4|5|7|11', '0,4,7|0|2|4|5'] }] },
  goal: 'Odnajdujesz ze słuchu tonikę i przenosisz melodię do innej tonacji.',
  apply: 'Zagraj melodię „Wlazł kotek” od G zamiast od C. Zachowaj te same stopnie (5-3-3-4-2-2-1).',
  tags: ['słuch', 'tonacje'], covers: ['transpozycja', 'rozpoznawanie tonacji utworu', 'swobodne poruszanie się po 12 tonacjach'] });
