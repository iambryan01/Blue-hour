// Generuje docs/PROGRAM.md: strukturę programu i tabelę pokrycia wymaganych zagadnień.
// Pokrycie liczone jest z pól `covers` lekcji – tabela nie może „rozjechać się” z kodem.
// Uruchom: node scripts/program-doc.mjs
import { writeFileSync } from 'node:fs';
import { GROUPS, LESSONS } from '../ui/js/lessons.js';

// wymagany zakres (polecenie, rozdział 4) – etykiety zgodne z `covers` w lekcjach
export const REQUIRED = {
  'Absolutne podstawy': ['jak działa pianino', 'orientacja na klawiaturze', 'białe i czarne klawisze', 'nazwy dźwięków', 'polskie i międzynarodowe nazewnictwo', 'dźwięki wysokie i niskie', 'krzyżyk', 'bemol', 'kasownik', 'półton', 'cały ton', 'oktawa', 'enharmonia', 'numery palców', 'ułożenie dłoni', 'gra prawą ręką', 'gra lewą ręką', 'melodia', 'harmonia – czym jest', 'rytm – czym jest', 'akompaniament', 'zapis nutowy', 'czytanie symboli akordów', 'czytanie prostego lead sheetu'],
  'Interwały': ['interwał – czym jest', 'liczenie odległości', 'pryma', 'sekunda mała i wielka', 'tercja mała i wielka', 'kwarta czysta', 'kwarta zwiększona', 'kwinta zmniejszona', 'tryton', 'kwinta czysta', 'seksta mała i wielka', 'septyma mała i wielka', 'interwały zwiększone i zmniejszone', 'nona', 'decyma', 'undecyma', 'duodecyma', 'tercdecyma', 'przewroty interwałów', 'interwały melodyczne i harmoniczne', 'rozpoznawanie interwałów ze słuchu', 'wykorzystanie interwałów przy budowaniu akordów i melodii'],
  'Gamy i tonacje': ['skala – czym jest', 'gama – czym jest', 'tonacja – czym jest', 'centrum tonalne', 'skala durowa', 'skala molowa naturalna', 'skala molowa harmoniczna', 'skala molowa melodyczna', 'stopnie gamy', 'koło kwintowe', 'tonacje równoległe i jednoimienne', 'diatonika', 'chromatyka', 'dźwięki spoza tonacji', 'transpozycja', 'budowanie gam od dowolnego dźwięku', 'rozpoznawanie tonacji utworu', 'swobodne poruszanie się po 12 tonacjach'],
  'Budowanie akordów': ['akord – czym jest', 'pryma akordu', 'budowanie akordów z interwałów', 'trójdźwięki durowe', 'trójdźwięki molowe', 'trójdźwięki zmniejszone', 'trójdźwięki zwiększone', 'akordy sus2 i sus4', 'akordy add9', 'akordy 6 i 6/9', 'przewroty akordów', 'akordy z innym dźwiękiem w basie', 'slash chords', 'harmonizacja gamy', 'akordy na stopniach gamy', 'rozpoznawanie akordów ze słuchu', 'budowanie poznanych akordów od dowolnego dźwięku'],
  'Akordy jazzowe': ['akordy septymowe – czym są', 'maj7', 'dominant 7', 'minor 7', 'minor maj7', 'akord półzmniejszony', 'akord zmniejszony dim7', 'akordy zwiększone z septymą', 'akordy nonowe', 'akordy undecymowe', 'akordy tercdecymowe', 'maj9, m9, 9', 'maj13, m13, 13', '7sus4, 9sus4 i 13sus', 'rozszerzenia akordów', 'napięcia harmoniczne', 'alteracje', 'b5, #5, b9, #9, #11, b13', 'akordy dominantowe alterowane', 'akordy typu 7alt', 'dobieranie rozszerzeń w zależności od kontekstu', 'pomijanie składników', 'czytanie złożonych symboli akordowych', 'różnica między teoretyczną budową akordu a jego praktycznym wykonaniem'],
  'Harmonia funkcyjna': ['harmonia – czym jest', 'dlaczego akordy do siebie pasują', 'dlaczego jeden akord prowadzi do drugiego', 'stopnie harmoniczne', 'cyfry rzymskie', 'tonika', 'subdominanta', 'dominanta', 'funkcje harmoniczne', 'napięcie i rozwiązanie', 'kadencje', 'ruch basu', 'dźwięki wspólne', 'budowanie progresji od podstaw', 'harmonizowanie gamy durowej i molowej', 'dobieranie akordów do melodii', 'dobieranie melodii do akordów', 'tworzenie harmonii w molu', 'harmonia diatoniczna i niediatoniczna', 'rytm harmoniczny', 'analiza progresji', 'przewidywanie kolejnych akordów'],
  'Progresje jazzowe': ['ii-v-i w tonacji durowej', 'ii-v-i w tonacji molowej', 'i-vi-ii-v', 'iii-vi-ii-v', 'i-iv-iii-vi', 'turnaround', 'progresje oparte na kole kwintowym', 'jazz blues', 'rhythm changes', 'backdoor ii-v', 'backdoor dominant', 'dominanty wtrącone', 'łańcuchy dominant', 'substytuty trytonowe', 'chromatyczne akordy przejściowe', 'zmniejszone akordy przejściowe', 'rozwiązywanie dominant w nietypowy sposób', 'łączenie kilku progresji', 'przenoszenie progresji do innych tonacji', 'tworzenie własnych progresji'],
  'Voicingi i prowadzenie głosów': ['voicing – czym jest', 'różne sposoby zagrania tego samego akordu', 'root position', 'przewroty akordów', 'close voicings', 'open voicings', 'shell voicings', 'rootless voicings', 'rootless typu a i b', 'guide tones', 'voice leading', 'prowadzenie tercji i septym', 'minimalizowanie ruchów dłoni', 'dźwięki wspólne', 'prowadzenie najwyższego głosu', 'prowadzenie głosów wewnętrznych', 'prowadzenie basu', 'drop 2', 'drop 3', 'quartal voicings', 'upper structure triads', 'so what voicings', 'block chords', 'voicingi na lewą rękę', 'voicingi oburęczne', 'rozkładanie akordów pomiędzy dłonie', 'dobór rejestru', 'unikanie nieczytelnego brzmienia w niskich rejestrach', 'dobieranie voicingów do melodii', 'różnice pomiędzy graniem solo i graniem z basistą'],
  'Reharmonizacja': ['czym jest reharmonizacja', 'jak zmienić akordy bez zmieniania melodii', 'jak znaleźć alternatywne akordy dla danej melodii', 'substytucje harmoniczne', 'substytuty trytonowe', 'dominanty wtrącone', 'modal interchange', 'akordy zapożyczone', 'akord molowej subdominanty', 'chromatyczne medianty', 'chromatyczne linie basowe', 'line clichés', 'pedal point', 'diminished passing chords', 'akordy wspólnego dźwięku', 'sekwencje harmoniczne', 'modulacje', 'modulacje przez wspólny akord', 'modulacje bezpośrednie', 'zmiana centrum tonalnego', 'harmonia modalna', 'harmonia niefunkcyjna', 'parallel harmony', 'planing', 'polychords', 'harmonia kwartowa', 'coltrane changes', 'tworzenie napięcia i kontrolowanie jego intensywności', 'świadome łamanie poznanych zasad', 'budowanie własnego języka harmonicznego'],
  'Rytm i groove': ['puls', 'tempo', 'bpm', 'metrum', 'takt', 'wartości rytmiczne', 'pauzy', 'liczenie rytmu', 'podziały rytmiczne', 'triole', 'synkopa', 'akcenty', 'offbeat', 'swing', 'straight', 'shuffle', 'groove', 'antycypacja rytmiczna', 'opóźnianie dźwięków', 'playing behind the beat', 'playing ahead of the beat', 'rytm harmoniczny', 'comping', 'niezależność obu rąk', 'polirytmia', 'metrum nieregularne', 'gra z metronomem', 'gra z sekcją rytmiczną', 'budowanie własnych schematów rytmicznych'],
  'Skale jazzowe': ['pentatonika durowa i molowa', 'skala bluesowa', 'skala jońska', 'skala dorycka', 'skala frygijska', 'skala lidyjska', 'skala miksolidyjska', 'skala eolska', 'skala lokrycka', 'tryby skali molowej melodycznej', 'skala lidyjska dominantowa', 'skala alterowana', 'skala całotonowa', 'skale zmniejszone', 'skale bebopowe', 'skala chromatyczna', 'relacja pomiędzy akordem i skalą', 'dobieranie skal do progresji', 'różne możliwości skalowe dla jednego akordu', 'wykorzystanie skal w prawdziwych frazach'],
  'Improwizacja i język jazzu': ['czym jest improwizacja', 'improwizacja dwoma-trzema dźwiękami', 'budowanie prostych melodii', 'budowanie fraz', 'motywy muzyczne', 'rozwijanie motywów', 'call and response', 'wykorzystanie ciszy', 'improwizowanie dźwiękami akordowymi', 'arpeggia', 'target notes', 'approach notes', 'chromatyczne podejścia', 'enclosures', 'guide tone lines', 'licki', 'język bebopu', 'łączenie skal z arpeggiami', 'improwizacja nad ii-v-i', 'improwizacja nad bluesem', 'improwizacja modalna', 'improwizacja nad zmieniającymi się tonacjami', 'outside playing', 'budowanie napięcia w solówce', 'budowanie narracji muzycznej', 'tworzenie własnych fraz'],
  'Kształcenie słuchu': ['rozpoznawanie kierunku melodii', 'rozpoznawanie interwałów ze słuchu', 'rozpoznawanie akordów durowych i molowych', 'rozpoznawanie rodzajów akordów septymowych', 'rozpoznawanie rozszerzeń akordów', 'rozpoznawanie napięcia i rozwiązania', 'rozpoznawanie funkcji harmonicznych', 'rozpoznawanie progresji akordów', 'rozpoznawanie ii-v-i', 'rozpoznawanie rytmów', 'powtarzanie usłyszanych melodii', 'powtarzanie usłyszanych akordów', 'odtwarzanie progresji ze słuchu', 'transkrypcja prostych fragmentów', 'świadome słuchanie poszczególnych głosów harmonii'],
  'Jazz i style': ['czym jest jazz', 'skąd wziął się jazz', 'blues', 'forma dwunastotaktowego bluesa', 'swing – styl', 'bebop – styl', 'hard bop', 'cool jazz', 'modal jazz', 'bossa nova', 'latin jazz', 'jazz fusion', 'gospel', 'soul', 'neo soul', 'r&b', 'funk', 'standard jazzowy', 'forma aaba', 'forma abac', 'chorus', 'jam session', 'rola poszczególnych instrumentów w zespole', 'rola pianisty podczas gry zespołowej'],
  'Praktyczna gra': ['gra obiema rękami', 'niezależność rąk', 'bas w lewej ręce i akordy w prawej', 'akordy w lewej ręce i melodia w prawej', 'walking bass', 'comping', 'akompaniowanie wokaliście', 'gra solowa', 'gra z zespołem', 'chord melody', 'rozkładanie akordów', 'arpeggia', 'dynamika', 'artykulacja', 'pedał sustain', 'kontrolowanie długości dźwięków', 'budowanie intro', 'budowanie zakończeń', 'przejścia pomiędzy sekcjami utworu', 'interpretowanie zapisu akordowego'],
  'Komponowanie': ['jak zacząć komponowanie od zera', 'jak stworzyć progresję bez gotowego schematu', 'dobieranie akordów do melodii', 'dobieranie melodii do akordów', 'jak budować harmonię od linii basowej', 'jak tworzyć progresje melancholijne', 'jak tworzyć progresje nostalgiczne', 'jak tworzyć progresje romantyczne', 'jak tworzyć progresje mroczne', 'jak tworzyć progresje pełne napięcia', 'jak tworzyć progresje lekkie i pozytywne', 'jak tworzyć harmonie jazzowe', 'jak tworzyć harmonie neo-soulowe', 'jak tworzyć harmonie gospelowe', 'jak wykorzystywać jazz w muzyce pop', 'jak wykorzystywać jazz w hip-hopie', 'jak wykorzystywać jazz w r&b', 'jak wykorzystywać jazz w house i uk garage', 'jak zmienić prostą progresję w bardziej interesującą', 'jak zbudować kontrast pomiędzy zwrotką i refrenem', 'jak zmieniać harmonię bez przesadnego komplikowania utworu', 'jak świadomie dobierać rejestry i voicingi w produkcji', 'jak tworzyć własne rozwiązania harmoniczne'],
};

// zagadnienia, które są wyjaśnione i słyszalne, ale bez osobnego ćwiczenia sprawdzanego przez aplikację
export const PARTIAL = {
  'skala jońska': 'wyjaśniona w lekcji o trybach; ćwiczona jako gama durowa',
  'skala frygijska': 'wyjaśniona w lekcji o trybach, bez osobnego ćwiczenia',
  'skala eolska': 'wyjaśniona w lekcji o trybach; ćwiczona jako moll naturalna',
  'skala lokrycka': 'wyjaśniona w lekcji o trybach, bez osobnego ćwiczenia',
  'tryby skali molowej melodycznej': 'omówione: alterowana (ćwiczona) i lidyjska dominantowa (tylko opis); pozostałe tryby – brak',
  'skala lidyjska dominantowa': 'tylko opis, bez ćwiczenia',
  'playing behind the beat': 'wyjaśnione, aplikacja nie mierzy celowego opóźnienia',
  'playing ahead of the beat': 'wyjaśnione, aplikacja nie mierzy celowego przyspieszenia',
  'opóźnianie dźwięków': 'wyjaśnione, bez pomiaru',
  'polirytmia': 'wyjaśniona (3:2), ćwiczenie sprawdza tylko metrum 5/4',
  'outside playing': 'wyjaśnione przy doborze skal, bez ćwiczenia',
  'sekwencje harmoniczne': 'przy planingu i łańcuchu dominant, bez osobnej lekcji',
  'gra z sekcją rytmiczną': 'jam session z podkładem; brak oceny interakcji z zespołem',
  'gra z zespołem': 'zasady i ćwiczenie rejestru; brak symulacji zespołu reagującego na gracza',
  'skąd wziął się jazz': 'krótki rys historyczny, bez nagrań historycznych (brak licencji)',
  'akompaniowanie wokaliście': 'zasady i ćwiczenie rejestru; aplikacja nie słyszy wokalu',
  'świadome słuchanie poszczególnych głosów harmonii': 'w ćwiczeniach prowadzenia głosów i dyktandzie, bez osobnego quizu',
};

const KIND = { play: 'gra', ear: 'słuch', explore: 'decyzje', transform: 'transformacja', create: 'projekt' };
const byCover = new Map();
for (const l of LESSONS) for (const c of l.covers) { if (!byCover.has(c)) byCover.set(c, []); byCover.get(c).push(l); }
const num = l => `${l.g + 1}.${GROUPS[l.g].ids.indexOf(l.id) + 1}`;

let total = 0, complete = 0, partial = 0, missing = 0;
const rows = [];
for (const [mod, topics] of Object.entries(REQUIRED)) {
  rows.push(`\n### ${mod}\n\n| Zagadnienie | Lekcje | Teoria | Demo | Ćwiczenie | Sprawdzenie | Stan |\n|---|---|---|---|---|---|---|`);
  for (const t of topics) {
    total++;
    const ls = byCover.get(t) || [];
    const practiced = ls.some(l => l.task !== 'play' || l.seq.length);
    const status = !ls.length ? 'BRAKUJĄCY' : PARTIAL[t] ? 'CZĘŚCIOWY' : practiced ? 'KOMPLETNY' : 'CZĘŚCIOWY';
    if (status === 'KOMPLETNY') complete++; else if (status === 'CZĘŚCIOWY') partial++; else missing++;
    const ok = ls.length ? 'tak' : '–';
    rows.push(`| ${t}${PARTIAL[t] ? ` *(${PARTIAL[t]})*` : ''} | ${ls.slice(0, 4).map(l => `${num(l)} ${l.title}`).join('; ') || '–'} | ${ok} | ${ok} | ${ls.length ? ls.map(l => KIND[l.task]).filter((x, i, a) => a.indexOf(x) === i).join(', ') : '–'} | ${ls.length ? 'etap „Sprawdź się”' : '–'} | ${status} |`);
  }
}

const structure = GROUPS.map(g => `\n### Moduł ${g.id + 1}. ${g.t}\n${g.intro}\n\n| Nr | Lekcja | Rodzaj | Czas | Klucz | Dawna lekcja |\n|---|---|---|---|---|---|\n` +
  g.ids.map(i => { const l = LESSONS[i]; return `| ${num(l)} | ${l.title} | ${KIND[l.task]}${l.rhythmRequired ? ' + rytm' : ''}${l.byEar ? ' ze słuchu' : ''} | ${l.minutes} min | \`${l.key}\` | ${l.legacy != null ? l.legacy + 1 : 'nowa'} |`; }).join('\n')).join('\n');

const projects = LESSONS.filter(l => l.task === 'create' || /Projekt/.test(l.title)).map(l => `- **${num(l)} ${l.title}** – ${l.create ? l.create.t : l.goal}${l.create ? ` Kryteria: ${(l.create.rounds ? l.create.rounds.flatMap(r => r.criteria) : l.create.criteria).filter((x, i, a) => a.indexOf(x) === i).join(', ')}.` : ''}`).join('\n');

const minutes = LESSONS.reduce((s, l) => s + l.minutes, 0);
const md = `# Program nauczania Blue Hour 2.2

Plik wygenerowany przez \`node scripts/program-doc.mjs\` z kodu kursu (\`ui/js/course/m*.js\`).

- Moduły: **${GROUPS.length}**, lekcje: **${LESSONS.length}** (w tym ${LESSONS.filter(l => l.legacy != null).length} przebudowanych z wersji 2.1 i ${LESSONS.filter(l => l.legacy == null).length} nowych).
- Rodzaje lekcji: gra ${LESSONS.filter(l => l.task === 'play').length}, słuch ${LESSONS.filter(l => l.task === 'ear').length}, decyzje harmoniczne ${LESSONS.filter(l => l.task === 'explore').length}, transformacje ${LESSONS.filter(l => l.task === 'transform').length}, projekty twórcze ${LESSONS.filter(l => l.task === 'create').length}.
- Ćwiczenia z pomiarem rytmu (moment zagrania): ${LESSONS.filter(l => l.rhythmRequired).length}.
- Szacowany czas samych lekcji (teoria + przykład + ćwiczenie + sprawdzian): ${Math.round(minutes / 60)} godz.

## Pokrycie wymaganego zakresu

${total} wymaganych zagadnień: **${complete} KOMPLETNYCH**, **${partial} CZĘŚCIOWYCH**, **${missing} BRAKUJĄCYCH**.
KOMPLETNY = jest lekcja z wyjaśnieniem krok po kroku, odsłuchem, wizualizacją na klawiaturze, ćwiczeniem sprawdzanym przez aplikację i etapem „Sprawdź się”.
${rows.join('\n')}

## Struktura programu
${structure}

## Projekty muzyczne
${projects}
`;
writeFileSync(new URL('../docs/PROGRAM.md', import.meta.url), md);
console.log(`lekcji ${LESSONS.length}, zagadnień ${total}: kompletne ${complete}, częściowe ${partial}, brakujące ${missing}`);
const miss = Object.values(REQUIRED).flat().filter(t => !byCover.has(t));
if (miss.length) console.log('BRAKUJĄCE:', miss.join(' | '));
