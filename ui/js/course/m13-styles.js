// Moduł 13 – jazz i style: każdy styl usłyszysz z zespołem i zagrasz jego charakterystyczne akordy.
import { mod, L, S } from './build.js';

mod('st', 'Jazz i style muzyczne', 'Style', { level: 3, legacy: 12,
  intro: 'Skąd wziął się jazz, czym różnią się jego style i jak jego harmonia żyje w soulu, R&B i funku.' });

L({ key: 'st-roots', title: 'Skąd wziął się jazz: blues i swing',
  learn: 'Nauczysz się, czym jest jazz, skąd się wziął i czym jest blues – jako gatunek i jako forma.',
  needs: 'Znasz formę 12-taktowego bluesa i swing.',
  why: 'Zrozumienie korzeni pomaga zrozumieć język: blue notes, swingowy puls i dialog instrumentów pochodzą z konkretnej historii.',
  steps: [
    S('Jazz powstał na przełomie XIX i XX wieku w Nowym Orleanie, w społeczności afroamerykańskiej. Połączył bluesa, pieśni religijne (spirituals), ragtime i muzykę orkiestr dętych.'),
    S('Blues to dwie rzeczy. Gatunek – muzyka wyrażająca osobiste emocje, z „brudnymi” blue notes. Forma – 12 taktów z akordami I7, IV7 i V7. Utwór jazzowy może mieć formę bluesa, nie brzmiąc jak blues z Delty.'),
    S('Era swingu (lata 30.) to big bandy i muzyka do tańca. Swingowe ósemki, sekcja rytmiczna grająca równe ćwierćnuty i akcenty na 2 i 4.'),
    S('Improwizacja była obecna od początku: muzycy ozdabiali melodię, a z czasem tworzyli całe nowe melodie na harmonii utworu.'),
  ],
  listen: 'Posłuchaj podkładu swingowego: równy bas na każde uderzenie, ride z charakterystycznym „ding, ding-a ding”.',
  band: { style: 'swing', seq: '0:7:4,10 5:7:3,9 0:7:4,10 7:7:5,11', bpm: 120 },
  seq: '0:7:-12,4,10 5:7:-7,3,9 0:7:-12,4,10 7:7:-5,5,11',
  goal: 'Wiesz, skąd wziął się jazz, i odróżniasz blues jako gatunek od bluesa jako formy.',
  apply: 'Zagraj bluesa z podkładem swingowym, myśląc o akcentach na 2 i 4.',
  tags: ['style', 'historia'], covers: ['czym jest jazz', 'skąd wziął się jazz', 'blues', 'swing – styl'] });

L({ key: 'st-bebop', title: 'Bebop, hard bop i cool',
  learn: 'Nauczysz się, czym różnią się bebop, hard bop i cool jazz – w tempie, harmonii i brzmieniu.',
  needs: 'Znasz ii–V–I, rhythm changes i bebopową skalę.',
  why: 'Bebop stworzył język, którego jazzmani uczą się do dziś. Hard bop i cool pokazują, jak ten sam język może brzmieć gorąco albo chłodno.',
  steps: [
    S('Bebop (lata 40., Charlie Parker, Dizzy Gillespie, Bud Powell): szybkie tempa, gęste linie ósemkowe, dużo ii–V, napięcia ♭9 i ♯11. Muzyka do słuchania, nie do tańca.'),
    S('Hard bop (lata 50., Art Blakey, Horace Silver): bebop z większą dawką bluesa i gospelu, mocniejszy groove, często tonacje molowe.'),
    S('Cool jazz (Miles Davis, Chet Baker, Bill Evans): łagodniej, wolniej, przestrzenniej, bogate voicingi, mniej nut.'),
    S('Zagraj typowo bebopową dominantę z ♭9 w ii–V–I – to brzmienie słychać w każdym bebopowym temacie.', '-10,5,12|-17,5,8,11|-12,4,11'),
  ],
  listen: 'Posłuchaj ii–V–I w szybkim swingu. Zmiany akordów są gęste.',
  band: { style: 'swing', seq: '2:m7:5,12 7:7♭9:5,11 0:maj7:4,11 9:7:1,7', bpm: 170 },
  seq: '2:m7:-10,5,12 7:7♭9:-17,5,8,11 0:maj7:-12,4,11 9:7♭9:-15,1,7,10',
  goal: 'Rozpoznajesz cechy bebopu, hard bopu i cool jazzu.',
  apply: 'Zagraj ii–V–I raz szybko i gęsto (bebop), raz wolno i przestrzennie (cool).',
  tags: ['style'], covers: ['bebop – styl', 'hard bop', 'cool jazz'] });

L({ key: 'st-modal', title: 'Modal jazz i fusion', grade: 'exact',
  learn: 'Nauczysz się, czym jest modal jazz – muzyka na jednej skali zamiast szybkich zmian akordów – i jak rozwinął się w fusion.',
  needs: 'Znasz tryby i układy kwartowe.',
  why: 'Modal jazz (Miles Davis „Kind of Blue”) otworzył drogę do nowoczesnej harmonii: przestrzeń, kolor, kwarty. Fusion połączył to z rockiem i funkiem.',
  steps: [
    S('W modal jazzie akord trwa wiele taktów – np. 16 taktów Dm7. Improwizujesz w skali (tu doryckiej) zamiast podążać za zmianami.'),
    S('Charakterystyczne brzmienia: voicingi kwartowe, „So What”, akordy sus. Mało napięcia funkcyjnego, dużo koloru.', '-22,4,9,14,19,23'),
    S('Fusion (lata 70., Herbie Hancock, Weather Report, Chick Corea): harmonia modalna i rozszerzenia + rytmy rocka i funku + instrumenty elektryczne (Rhodes, syntezatory).'),
  ],
  listen: 'Posłuchaj vampu na jednym akordzie: zmienia się tylko kolor w prawej ręce.',
  band: { style: 'straight', seq: '2:m11:2,7,12 2:m11:4,9,14', bpm: 100 },
  seq: '2:m11:-10,4,9,14,19 2:m11:-10,5,10,15,19 2:m11:-10,4,9,14,19',
  goal: 'Rozumiesz zasadę modal jazzu i grasz typowe dla niego voicingi.',
  apply: 'Zagraj w jamie „Dorian • vamp” same układy kwartowe, zmieniając je co dwa takty.',
  tags: ['style', 'modalne'], covers: ['modal jazz', 'jazz fusion'] });

L({ key: 'st-latin', title: 'Bossa nova i latin jazz',
  learn: 'Nauczysz się charakteru bossa novy i latin jazzu: równe ósemki, synkopowany akompaniament i miękkie akordy z rozszerzeniami.',
  needs: 'Znasz ósemki straight, synkopę i akordy nonowe.',
  why: 'Bossa nova (Brazylia, lata 50.–60., Jobim, João Gilberto) to jedna z najpiękniejszych harmonii XX wieku – i wciąż żywa w popie, lo-fi i muzyce filmowej.',
  steps: [
    S('Bossa nova: równe (straight) ósemki, delikatna dynamika, bas na „raz” i „trzy” z przednutką. Akompaniament synkopowany jak gitara.'),
    S('Harmonia: maj7, m9, 7♭9, dużo chromatycznych przejść – czyli to wszystko, co już znasz.', '-12,4,7,11,14|-15,0,4,7,11|-10,5,9,12,16|-17,5,8,11'),
    S('Latin jazz (kubański, afrokubański) używa mocniejszych, bardziej perkusyjnych rytmów (son, clave) i figur montuno w fortepianie.'),
  ],
  listen: 'Posłuchaj podkładu bossa novy: równe ósemki, bas na raz i trzy.',
  band: { style: 'bossa', seq: '0:maj9:4,7,11,14 9:m9:0,4,7,11 2:m9:5,9,12,16 7:7♭9:5,8,11', bpm: 130 },
  seq: '0:maj9:-12,4,7,11,14 9:m9:-15,0,4,7,11 2:m9:-10,5,9,12,16 7:7♭9:-17,5,8,11', rhythm: [0, 3.5, 6, 9.5],
  goal: 'Grasz akordy bossa novy z charakterystyczną synkopą.',
  apply: 'Zagraj ten sam ii–V–I raz w swingu, raz w bossa novie. Jak zmienia się charakter?',
  tags: ['style', 'rytm'], covers: ['bossa nova', 'latin jazz'] });

L({ key: 'st-soul', title: 'Gospel, soul, R&B, neo-soul i funk',
  learn: 'Nauczysz się, jak harmonia jazzowa żyje w muzyce gospel, soul, R&B, neo-soul i funk – i czym się w nich różni.',
  needs: 'Znasz rozszerzenia, akordy sus i zapożyczenia.',
  why: 'Dla producenta to najbardziej praktyczna lekcja: te gatunki biorą z jazzu kolory akordów i łączą je z groove’em.',
  steps: [
    S('Gospel: akordy z ukośnikiem, dominanty sus (F/G), przejścia chromatyczne, akordy przejściowe zmniejszone, mocne kadencje plagalne IV → I.', '-5,5,9,12|-12,4,7,12'),
    S('Soul i R&B: proste progresje z septymami i nonami, akord iv molowy, często pętle 2–4 akordów.'),
    S('Neo-soul (D’Angelo, Erykah Badu, Robert Glasper): akordy m9 i maj9, planing, opóźnione „leniwe” granie za bitem.', '-10,4,5,9,12|-8,2,7,11,14'),
    S('Funk (James Brown, Herbie Hancock): jeden lub dwa akordy 7 albo m7, rytm 16-tkowy, krótkie synkopowane akordy. Harmonia prosta – groove najważniejszy.'),
  ],
  listen: 'Posłuchaj podkładu funk: krótkie akordy, bas synkopowany, werbel na 2 i 4.',
  band: { style: 'funk', seq: '2:m9:4,5,9,12 7:9:5,9,11,14', bpm: 96 },
  seq: '2:m9:-10,4,5,9,12 7:9:-5,5,9,11,14 7:9sus4:-5,5,9,12 0:maj9:-12,4,7,11,14', rhythm: [0.5, 2.75, 4.5, 6],
  goal: 'Rozpoznajesz harmoniczne i rytmiczne cechy gospelu, soulu, R&B, neo-soulu i funku.',
  apply: 'Zapętl Dm9 – G9 w swoim DAW z groove’em funk, a potem w wolnym tempie neo-soul.',
  tags: ['style', 'neo-soul'], covers: ['gospel', 'soul', 'neo soul', 'r&b', 'funk'] });

L({ key: 'st-form', title: 'Standard, forma i rola pianisty', task: 'ear',
  learn: 'Nauczysz się, czym jest standard jazzowy, jak zbudowane są formy AABA i ABAC, czym jest chorus, jak działa jam session i jaka jest rola każdego instrumentu.',
  needs: 'Znasz bluesa, rhythm changes i comping.',
  why: 'Żeby grać z innymi, musisz wiedzieć, gdzie jesteś w utworze i co robią pozostali muzycy.',
  steps: [
    S('Standard to znany utwór, który muzycy jazzowi grają w wielu wersjach (często piosenki z musicali z lat 20.–50.). Zapisuje się go w lead sheecie: melodia + symbole akordów.'),
    S('Forma AABA: cztery części po 8 taktów, A powtarza się trzy razy, B (mostek) daje kontrast. ABAC: dwie połowy zaczynają się tak samo, ale kończą inaczej. Jeden obieg formy to chorus.'),
    S('Przebieg na jam session: temat (head) → solówki, każdy jeden lub kilka chorusów → czasem wymiana czwórek z perkusją → temat na koniec.'),
    S('Role: bas trzyma harmonię i puls, perkusja – czas i energię, fortepian – harmonię (comping) i odpowiada soliście, solista prowadzi melodię. Pianista słucha i zostawia miejsce – akompaniuje mniej, gdy solista gra gęsto.'),
  ],
  listen: 'W ćwiczeniu usłyszysz fragment formy. Oceń, czy to początek części A, czy kontrastowy mostek B.',
  ear: { q: 'Która część formy brzmi?', rounds: 5, transpose: true, items: [
    { label: 'Część A (dom)', n: ['-12,4,7,11|-15,0,4,7|-10,5,9,12|-17,5,7,11'] },
    { label: 'Mostek B (kontrast)', n: ['-8,2,8,11|-15,1,7,10|-10,0,6,9|-17,-1,5,8'] }] },
  goal: 'Znasz formy AABA i ABAC, wiesz, czym jest chorus, i rozumiesz role instrumentów w zespole.',
  apply: 'Weź dowolny standard i zaznacz w nim części A i B oraz miejsca, gdzie wracasz do początku formy.',
  tags: ['forma', 'zespół'], covers: ['standard jazzowy', 'forma aaba', 'forma abac', 'chorus', 'jam session', 'rola poszczególnych instrumentów w zespole', 'rola pianisty podczas gry zespołowej', 'czytanie prostego lead sheetu'] });
