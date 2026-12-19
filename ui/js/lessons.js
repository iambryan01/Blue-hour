// Program kursu Blue Hour 2.2 – moduły i lekcje są w plikach course/m*.js.
// Każda lekcja i moduł ma trwały klucz tekstowy; postęp zapisujemy po kluczach (patrz course.js).
import { GROUPS, LESSONS, BY_KEY, GROUP_BY_KEY, parse } from './course/build.js';
import './course/m01-start.js';
import './course/m02-intervals.js';
import './course/m03-scales.js';
import './course/m04-chords.js';
import './course/m10-rhythm.js';
import './course/m05-harmony.js';
import './course/m06-sevenths.js';
import './course/m07-progressions.js';
import './course/m11-improv.js';
import './course/m13-styles.js';
import './course/m08-extensions.js';
import './course/m09-voicings.js';
import './course/m14-hands.js';
import './course/m12-reharm.js';
import './course/m15-compose.js';

export { GROUPS, LESSONS, BY_KEY, GROUP_BY_KEY };

// numer lekcji z Blue Hour 1.3 / 2.0–2.1 (0–51) → klucz w nowym programie
export const LEGACY_LESSON = new Map(LESSONS.filter(l => l.legacy != null).map(l => [l.legacy, l.key]));
export const lessonId = key => BY_KEY.get(key)?.id;

// ───────────────────────── Jam session ─────────────────────────
// seq – progresja podkładu; repeatLast – powtórz ostatni akord (pełne 4 takty)
export const TRACKS = [
  { id: 'iiVI', t: 'ii–V–I • dur', seq: '2:m7:2,5,9,12 7:7:-5,-1,2,5 0:maj7:0,4,7,11', repeatLast: true, style: 'swing',
    d: 'Na pierwszą miarę trafiaj w tercję. W drugim obiegu dodaj przed nią półton. W trzecim zrób przerwę po każdym motywie.' },
  { id: 'blues', t: 'Blues • 12 taktów', seq: '0:7:4,10 0:7:4,10 0:7:4,10 0:7:4,10 5:7:3,9 5:7:3,9 0:7:4,10 0:7:4,10 7:7:5,11 5:7:3,9 0:7:4,10 7:7:5,11', style: 'swing',
    d: 'Zaśpiewaj krótkie pytanie, powtórz je na IV, odpowiedz w ostatnich czterech taktach. Spróbuj zagrać cały chorus tylko trzema nutami.' },
  { id: 'minor', t: 'iiø–V–i • moll', seq: '2:ø7:-10,0,5,8 7:7♭9:-5,-1,5,8 0:m6:-12,3,7,9', repeatLast: true, style: 'swing',
    d: 'Zacznij od wspólnej nuty iiø i V7♭9, potem rozwiąż ją półton w dół na kwintę toniki.' },
  { id: 'dorian', t: 'Dorian • vamp', seq: '0:m11:-12,2,7,12 0:m11:-12,3,9,14 0:m11:-12,5,10,15', repeatLast: true, style: 'straight',
    d: 'Graj jeden motyw przez cztery takty. Zmień tylko rytm, potem tylko ostatnią nutę. Zostaw miejsce na oddech.' },
  { id: 'night', t: 'Nocna zmiana', seq: '0:maj7:-12,4,11 9:7:-3,1,7 2:m7:-10,0,5 7:7:-5,-1,5 5:m7:-7,3,8 10:7:-2,2,8 0:maj7:-12,4,11 7:7:-5,5,11', style: 'swing',
    d: 'Forma ośmiotaktowa. Nagraj trzy obiegi. Przedstaw temat, przesuń go rytmicznie, wróć do pierwszej frazy. Zostaw ostatni takt pusty.' },
  { id: 'bossa', t: 'Bossa nova', seq: '0:maj9:-12,4,7,11,14 9:m9:-15,0,4,7,11 2:m9:-10,5,9,12,16 7:7♭9:-17,5,8,11', style: 'bossa',
    d: 'Równe ósemki, miękko. Graj krótkie frazy z pentatoniki C i dużo ciszy.' },
  { id: 'neosoul', t: 'Neo-soul • pętla', seq: '5:maj9:-19,4,7,9,12 4:m7:-20,2,7,11 2:m9:-22,4,5,9,12 10:m6:-14,1,5,7', style: 'gospel',
    d: 'Graj za bitem, leniwie. Nad pętlą próbuj pojedynczych długich dźwięków: E, D, C.' },
];
TRACKS.forEach(t => { t.steps = parse(t.seq); });
export function trackSeq(i) {
  const t = TRACKS[i];
  const s = t.steps.slice();
  return t.repeatLast ? s.concat(s.at(-1)) : s;
}

// ───────────────────────── Słownik (krótkie hasła z 1.3 – pełny słownik w glossary.js) ─────────────────────────
export const WORDS = [
  ['Nazwy nut: B i H', 'W aplikacji używamy zapisu międzynarodowego: B to polskie H (biały klawisz przed C), a B♭ to polskie B (czarny klawisz między A i H). Możesz włączyć nazwy polskie w ustawieniach.'],
  ['Półton, cały ton, ♭ i ♯', 'Półton to jeden krok na najbliższy klawisz, biały albo czarny. Cały ton to dwa kroki. ♭ oznacza krok w lewo, ♯ w prawo. 𝄫 i 𝄪 to podwójne znaki – w teorii czasem potrzebne, na klawiaturze to po prostu sąsiedni klawisz.'],
  ['Gama, tonacja, stopień', 'Gama to uporządkowana seria nut. Tonacja mówi, który dźwięk odczuwasz jako dom i czy podstawowy akord jest durowy, czy molowy. Stopień to numer nuty w gamie. W C-dur licz C D E F G A B jako 1 2 3 4 5 6 7.'],
  ['Akord, pryma, bas', 'Akord to kilka nut, które razem tworzą brzmienie. Pryma to nuta, od której akord bierze nazwę. W Cmaj7 to C. Bas to najniższa grana nuta. Nie zawsze jest prymą – wtedy piszemy np. C/E.'],
  ['Interwał, oktawa i numery', 'Interwał to odległość dwóch nut. Nazwy po kolei to pryma, sekunda, tercja, kwarta, kwinta, seksta, septyma i oktawa. Od C do E licz C–D–E, czyli trzy nazwy. To tercja. Na klawiaturze wykonujesz cztery kroki po półtonie. Oktawa to 12 takich kroków. Cyfra w C4 mówi, na jakiej wysokości grasz C (C4 to środkowe C).'],
  ['Dur, moll, tercja i kwinta', 'W C-dur grasz C E G. W c-moll grasz C E♭ G. Zmienia się tercja, czyli E lub E♭. Kwinta G jest w obu akordach siedem półtonów nad C. Trójdźwięk to akord z trzech różnych nut.'],
  ['Septyma, maj7, 7, m7', 'Septyma jest odległością od pierwszej do siódmej nazwy nuty. Od C do B jest 11 półtonów, czyli septyma wielka. Od C do B♭ jest 10, czyli mała. Cmaj7 = C E G B. C7 = C E G B♭. Cm7 = C E♭ G B♭. Siódemka nie oznacza siedmiu klawiszy naraz.'],
  ['Dominanta, tonika, rozwiązanie', 'Tonika jest jak kropka na końcu zdania. Dominanta zapowiada tę kropkę. W C-dur G7 prowadzi do C. W F-dur C7 prowadzi do F. Przejście od napięcia do spokoju to rozwiązanie. W bluesie akord z 7 może też sam brzmieć jak dom.'],
  ['ii–V–I i kadencja', 'Kadencja to połączenie akordów, które porządkuje zakończenie frazy. W C-dur stopnie 2, 5 i 1 to D, G i C. Jazzowy przykład to Dm7, G7 i Cmaj7. Małe cyfry rzymskie oznaczają zwykle moll, duże dur.'],
  ['Przewrót, głos, voicing, rootless', 'Głos to jedna linia w akordach, jak osobna ścieżka w DAW. Voicing to wybór nut i ich wysokości. Przewrót zmienia to, który składnik jest na dole. Rootless oznacza układ bez prymy. Może ją grać basista.'],
  ['Shell / guide tones', 'Shell to akord zredukowany do najważniejszych nut: prymy, tercji i septymy (albo tylko tercji i septymy – „guide tones”). Wystarczy, żeby ucho rozpoznało rodzaj akordu.'],
  ['9, 11, 13 i sus4', 'Po 8 liczenie idzie dalej. Nona (9) to sekunda oktawę wyżej, 11 to kwarta wyżej o oktawę, 13 to seksta wyżej o oktawę. W C są to D, F, A. W sus4 kwartą zastępujesz tercję, np. zamiast E grasz F.'],
  ['ø7, °7 i alt', 'Cm7 to C E♭ G B♭. Obniż G na G♭, a dostaniesz Cø7, czyli półzmniejszony (m7♭5). Obniż jeszcze B♭ o półton do klawisza A (teoretycznie B𝄫) i masz C°7, czyli zmniejszony. Alt oznacza zmienione kwinty lub nony nad akordem dominantowym (♭9, ♯9, ♭5, ♭13).'],
  ['Takt, puls, fraza i chorus', 'Puls to równe uderzenia. W 4/4 licz cztery na takt. BPM podaje liczbę uderzeń na minutę. Ósemki dzielą ćwierćnutę na dwie części. Fraza jest jak muzyczne zdanie, motyw to krótki rozpoznawalny pomysł. Chorus w jazzie to jeden obieg całej formy.'],
  ['Swing i synkopa', 'W swingu pary ósemek gra się nierówno: dłuższa–krótsza (mniej więcej 2:1, w szybkich tempach równiej). Synkopa to akcent między uderzeniami, np. na „i” po „raz”. Perkusista akcentuje 2 i 4.'],
  ['Skala, arpeggio i improwizacja', 'Skala jest zestawem nut, z którego możesz budować melodie. Arpeggio to nuty akordu zagrane po kolei. Improwizując, możesz zacząć od tych nut i zmieniać rytm, dokładać krótkie przejścia i robić pauzy.'],
  ['Nuta docelowa i chromatyka', 'Nuta docelowa to dźwięk akordu (zwykle 3 lub 7), w który celujesz na mocnej części taktu. Chromatyka to ruch po półtonach – np. podejście do celu z klawisza obok.'],
  ['Pentatonika i skala bluesowa', 'Pentatonika ma 5 dźwięków (durowa: 1 2 3 5 6). Molowa pentatonika z dodanym ♭5 to skala bluesowa: 1 ♭3 4 ♭5 5 ♭7.'],
  ['Skale modalne (tryby)', 'To gamy zaczynane od różnych stopni gamy durowej. Dorycka (od 2. stopnia) brzmi jak moll z jaśniejszą sekstą. Miksolidyjska (od 5.) pasuje do akordu 7.'],
  ['Moll harmoniczna i melodyczna', 'Moll harmoniczna ma podwyższony 7. stopień (prowadzi do toniki). Moll melodyczna w jazzie ma podwyższony 6. i 7. stopień w obu kierunkach.'],
  ['Tryton i substytut trytonowy', 'Tryton to 6 półtonów (np. B–F). G7 i D♭7 mają te same tercję i septymę (B/C♭ i F), więc mogą się zastępować. Bas schodzi wtedy półtonami: D → D♭ → C.'],
  ['Dominanty wtrącone i backdoor', 'Dominanta wtrącona to akord 7 prowadzący do akordu innego niż tonika (np. A7 → Dm7). Backdoor to dojście do toniki od ivm7 i ♭VII7 (Fm7 → B♭7 → C).'],
  ['Skala alterowana i zmniejszona', 'Alterowana: 7. tryb moll melodycznej – daje nad dominantą ♭9, ♯9, ♭5, ♭13. Zmniejszona półton–cały ton: symetryczna, pasuje do 7♭9 z 13.'],
  ['Upper structure i kwarty', 'Upper structure to trójdźwięk grany nad shellem dominanty, tworzący rozszerzenia (np. E♭ nad G7 = ♭13, 1, ♯9). Układ kwartowy buduje się co kwartę zamiast co tercję.'],
  ['Drop 2', 'Bierzesz zwarty czterodźwięk i drugi głos od góry przenosisz oktawę niżej. Powstaje szerszy układ na dwie ręce.'],
];


// Poziomy startowe: od którego modułu wszystko jest otwarte (klucz modułu)
export const LEVELS = [
  { name: 'Od zera', sub: 'Nigdy nie grałem – klawiatura, nazwy dźwięków, palce', start: 'start', tempo: 56, examRounds: 1, examKeys: 1 },
  { name: 'Gram ze słuchu', sub: 'Znam klawiaturę – start od interwałów i akordów, podstawy otwarte', start: 'ch', tempo: 72, examRounds: 1, examKeys: 4 },
  { name: 'Znam akordy', sub: 'Gram trójdźwięki – start od harmonii funkcyjnej i septym', start: 'sv', tempo: 88, examRounds: 2, examKeys: 8 },
  { name: 'Gram jazz', sub: 'Znam ii–V–I – start od rozszerzeń, voicingów i reharmonizacji', start: 'ex', tempo: 108, examRounds: 3, examKeys: 12 },
];
LEVELS.forEach(lv => { lv.startIdx = GROUP_BY_KEY.get(lv.start).id; });
