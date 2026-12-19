# Analiza prototypu Blue Hour 1.3 (BlueHour-1.3.html, 486 linii)

Kopia oryginału: `legacy/BlueHour-1.3.html` (niezmieniona). Prototyp przeczytano w całości i uruchomiono w Chrome (tryb przeglądarkowy).

## Funkcje (zachowane w 2.0)
| Obszar | 1.3 | 2.0 |
|---|---|---|
| Kurs | 52 lekcje (`lessons`), 13 modułów (`groups`), 13 egzaminów, 4 poziomy (`starts=[0,2,3,7]`) | te same identyfikatory 0–51 i 0–12, ta sama kolejność i tytuły |
| Objaśnienia | `plain[]` (proste), `desc` („Jak mówi się o tym w jazzie”), słownik `words[]` (13 haseł) | wszystkie teksty zachowane; + cel, „kiedy użyć”, zastosowanie; słownik 25 haseł z wyszukiwaniem |
| Lekcja wzorcowa (`explain`, idx 8) | drabinka gamy, porównanie maj7/7, przyciski odsłuchu, dominanta | rozbudowana wg wzorca z wymagań (5 kroków, migający klawisz, C7→F, blues, rozpoznanie ze słuchu) |
| Ocena (`judge`) | dokładny układ (`same`), 280 ms na akord | 4 tryby: dowolny układ / przewrót (bas) / dokładny układ / nuta; brak limitu czasu w ćwiczeniu |
| Rozpoznawanie (`identify`) | tabela masek, symbole tylko z bemolami | nowy moduł z pisownią wg tonacji i budowy, przewroty, alternatywy, układy bez prymy |
| Klawiatura | 61 klawiszy (C2–C7), mysz, klawiatura komputera, „Zbieraj akord” | do 88 klawiszy, automatyczny zakres, te same skróty, tryb swobodnej gry |
| Piano roll | canvas, ślady nut | zachowany; cel / grane / pedał / demo w różnych kolorach |
| Brzmienia | Grand (MP3 Salamander z sieci, 25 nut, 1 warstwa), Soft (filtr), Rhodes (FM WebAudio) | Salamander offline w RAM (30 nut × 4 warstwy), Soft (filtr), Rhodes (FM) – natywnie |
| Jam | 5 podkładów (`tracks`), bas + klik, nagrywanie, odsłuch, eksport MIDI | 5 tych samych progresji + perkusja, akordy, swing, wyciszanie partii, pętla, następny akord |
| Postęp | `localStorage.blueHour1`: level, id, done{n,due}, ex, days, sound, bpm, jams; eksport/import JSON | plik lokalny (zapis atomowy, kopie), import eksportu 1.3, eksport wersjonowany |
| Powtórki (`daily`) | 4 lekcje, interwały 1/3/7/14/30 | sesja 10/20/40 min, te same interwały, adaptacja do błędów, biegłość per tonacja i technika |
| MIDI | Web MIDI, jedno wejście, vel 0, CC64, CC120/123, „odsłuch zewnętrzny” | natywne (CoreMIDI/WinMM), wybór kanału, wykrywanie podłączania/odłączania |

## Usterki i ograniczenia znalezione w 1.3
1. **Latencja**: dźwięk przez Web Audio (`AudioContext`, `latencyHint:.001`), zależny od przeglądarki i jej bufora; obsługa MIDI w wątku interfejsu razem z analizą i rysowaniem. Brak wyboru sterownika/bufora.
2. **Sample z internetu**: Grand Piano pobierany z `tonejs.github.io` przy pierwszym dźwięku – offline gra tylko synteza; jedna warstwa dynamiki (velocity tylko głośnością).
3. **Pisownia**: `names` ma wyłącznie bemole (`D♭ E♭ G♭ A♭ B♭`) – w tonacjach krzyżykowych A7 pokazywane jako „A D♭ G”, F♯7 jako G♭7; brak B𝄫 w °7.
4. **Ocena zbyt sztywna**: każdy krok wymaga dokładnego układu (`same`) – w lekcjach „zagraj Cmaj7” przewrót lub zdwojenie było błędem; okno 280 ms karało wolniejsze palce; rozpoczęte puszczanie akordu mogło wywołać ocenę częściowego chwytu.
5. **Błąd tekstu (lekcja 30 „Bez prymy • A”)**: „przesuń septymę o półton w dół, uzyskując 13” – w rzeczywistości septyma Dm9 (C) staje się tercją G13 (B), a 13 to zachowana nona (E). Poprawiono.
6. **Rytm nie był sprawdzany**: lekcje „Długa i krótka” i „Synkopa w lewej” mówiły o kliku, ale ocena sprawdzała tylko nuty. W 2.0 jest ocena rytmu z kalibracją.
7. **Opis „Pentatonika durowa”**: „Powtórz ten motyw od drugiej miary” – niejasne; doprecyzowano.
8. **Podkład zależny od okna**: puls jamu na `setTimeout` w wątku interfejsu (jitter przy obciążeniu, zatrzymania przy zminimalizowanej karcie).
9. **Nagranie**: brak CC64 w nagraniu i w pliku MIDI; brak ścieżki tempa osobno; nagrywanie tylko w jamie.
10. **Powtórki**: pula nie filtrowała lekcji „do powtórki dziś” (sortowanie po terminie bez warunku `due <= teraz`); zaliczenie z podpowiedzią liczyło się jak opanowanie.
11. **Egzamin**: pole „stopnie od basu” podawało budowę akordu (częściowy wyciek rozwiązania); słownik był ukryty, ale odczyt akordu pozwalał „szukać” nazwy celu.
12. **Rozpoznawanie**: symbol „13” występował 3 razy w tabeli; brak interpretacji bez prymy z przesłanką; przy wspólnej masce wybierano pierwszą pasującą bez uzasadnienia.
13. **Import**: wymagał `sound ∈ {0,1,2}` i zastępował dane bez kopii zapasowej.
14. **Wyjście audio**: `selectAudioOutput` działa tylko w części przeglądarek.

## Teoria – sprawdzona automatycznie
Test `tests/course.test.mjs › teoria lekcji` sprawdza we wszystkich 12 tonacjach, że nuty każdego kroku pasują do nazwy jakości (maj7, 7, m7, ø7, °7, 9, 13, 7♭9, 7alt, 6/9, m11…). Jedyny świadomy wyjątek: lekcja 48 „Kwartowe płaszczyzny” (układy kwartowe nad C opisane jako m11 – część chwytów nie zawiera tercji, co jest cechą tej techniki).
