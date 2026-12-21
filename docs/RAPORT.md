# Blue Hour – raport z realizacji (2.0–2.5)

Data: 19.12.2026. Środowisko budowania: Linux x86_64 (2 rdzenie, bez karty dźwiękowej, bez klawiatury MIDI, bez macOS i Windows).

## 1. Stan realizacji

| Wymaganie | Stan |
|---|---|
| Zachowanie 1.3: 52 lekcje, 13 modułów, 13 egzaminów, 4 poziomy, 12 tonacji, 5 podkładów, słownik, powtórki, klawiatura, piano roll, rozpoznawanie, 3 brzmienia, nagrywanie, eksport MIDI | ✅ wszystko, te same identyfikatory |
| Natywny silnik audio/MIDI niezależny od interfejsu | ✅ Rust (cpal + midir + własny WASAPI wyłączny) |
| macOS CoreAudio/CoreMIDI | ✅ w kodzie, ⚠️ **niezbudowane i nieuruchomione** (brak macOS) – workflow CI gotowy |
| Windows WASAPI współdzielony / wyłączny | ✅ kod, ✅ skompilowane krzyżowo; ⚠️ nieuruchomione na Windows |
| ASIO | ⚠️ opcjonalna cecha kompilacji `asio`, wyłączona w wydaniach (licencja SDK, patrz p. 6) |
| Wybór urządzenia, 44,1/48 kHz, bufory 32–1024 (tylko obsługiwane), pamiętanie ustawień, powrót do działającej konfiguracji | ✅ |
| MIDI: wybór wejścia, hot-plug, kanał, velocity, vel 0, CC64, CC120/123, panic, ≥64 głosy (96), wyciszenie po zmianie urządzenia, odsłuch zewnętrzny | ✅ (testy symulacyjne) |
| Brzmienia offline: Grand (Salamander, 4 warstwy), Soft (filtr), Rhodes (synteza FM – nazwane uczciwie), osobne głośności | ✅ |
| Ekran ćwiczeń 1366×768 z zadaniem, odczytem i klawiaturą naraz | ✅ (sprawdzone w 1366×705, 1280×720, 1366×768, 1440×900, 1920×1080) |
| Odczyt „Grasz” obok „Wycisz nuty”, „Masz zagrać” osobno, pedał, „Ostatni” 1,8 s, alternatywy, bez prymy | ✅ |
| Lekcje wg wzorca (odsłuch → ruch → nazwa, korekty słowne, inna tonacja, zastosowanie, kryterium) | ✅ (lekcja wzorcowa rozpisana szczegółowo, pozostałe wg wspólnego schematu) |
| Poziomy + test wstępny, osobno teoria/tempo/technika, „Gram ze słuchu” proponowane | ✅ |
| Egzaminy, sesja dnia 10/20/40, powtórki 1/3/7/14/30, biegłość per tonacja i technika | ✅ |
| Jam: 5 podkładów, metronom, odliczanie, BPM, tonacja, swing, bas/perkusja/akordy, wyciszanie, pętla, następny akord | ✅ (puls w wątku audio) |
| Nagrywanie z dynamiką, czasem i CC64; odsłuch solo/z zespołem; .mid z tempem; bez kwantyzacji | ✅ |
| Finał praktyczny | ✅ |
| Postęp lokalny, eksport/import JSON, migracja 1.3 z kopią | ✅ |
| Instalator Windows | ✅ `Blue-Hour-2.0.0-Windows-x64-Setup.exe` (NSIS, zbudowany krzyżowo), ⚠️ nieprzetestowany na Windows |
| Instalator macOS | ⚠️ **nie powstał w tym środowisku** – powstanie w GitHub Actions (`macos-14`, arm64 i x64) |
| CI dla obu systemów | ✅ `.github/workflows/build.yml` (nieuruchomiony – projekt nie jest opublikowany) |

## 2. Wyniki testów (wszystkie **symulowane**, bez sprzętu)

| Zestaw | Wynik |
|---|---|
| `npm test` (Node) | **22/22** – teoria i rozpoznawanie (obowiązkowe przypadki + transpozycje 12 tonacji, oktawy, przewroty, zdwojenia), 52 lekcje × 12 tonacji × każdy krok (poprawna odpowiedź zaliczona, ta sama oktawę wyżej zaliczona, błędna odrzucona), zgodność nazw jakości z nutami, korekty słowne, próba chwytu z rozrzutem czasowym, migracja 1.3, uszkodzony plik, restart, powtórki, egzaminy i odblokowania, sesja dnia, podkład, MIDI zapis/odczyt (tempo, velocity, CC64, brak kwantyzacji), rytm z kalibracją, analiza improwizacji, brak odwołań sieciowych |
| `cargo test --release` (silnik) | **12/12** – patrz p. 3 |
| Playwright / Chrome (UI w trybie symulacji) | **26/26** – przejście lekcji wzorcowej (3 fazy), korekta „Masz B♭…”, poprawka bez puszczania akordu, egzamin z jednym błędem i odblokowanie, restart z zachowaniem postępu, sesja dnia, jam z nagraniem i raportem, swobodna gra (C6 / Am7/C), słownik bez utraty miejsca, 4 rozdzielczości, brak błędów JS |
| Aplikacja natywna (Linux, Xvfb) | uruchamia się, most Tauri działa (zapis postępu i ustawień), silnik startuje na urządzeniu ALSA „null”, sample wczytują się, pakiet `.deb` zawiera zasoby |
| Binarka Windows | kompiluje się (PE32+ GUI), zależy tylko od bibliotek systemowych + `WebView2Loader.dll`; instalator NSIS powstaje. **Nie uruchomiona**: Wine w tym środowisku kończy się błędem `free(): invalid pointer` |

## 3. Latencja – metoda i liczby

**Co jest zmierzone (programowo, w symulacji):**
- Nuta wysłana do silnika przed buforem brzmi od **pierwszej lub drugiej próbki** tego bufora (32/64/128 próbek) – brak ukrytego look-ahead.
- Callback audio: **0 alokacji** w 2000 wywołaniach z 80 nutami, pedałem i grającym sekwencerem.
- Sekwencer: kliknięcia co do **±2 próbek** przy buforze 64 (czas zdarzeń liczony w próbkach, nie w buforach); swing 2:1 co do ±3 próbek.
- Obciążenie DSP: 64 głosy Salamandra (2 warstwy, interpolacja Hermite'a) przy buforze 64/48 kHz = **96 µs na callback (7,2% budżetu 1333 µs)** na tym serwerze wirtualnym.
- Usunięta cisza z początku sampli: ok. **4–19 ms na sampel** (np. C4: 12 ms) – wcześniej dodawała się do opóźnienia.
- Stabilność: 120 s symulowanej gry (losowe nuty, pedał, zmiany brzmienia) bez NaN i bez przesterowania.

**Czego NIE zmierzono:** pełnej latencji od klawisza do dźwięku na przewodowym wyjściu (brak sprzętu). Status: **niezweryfikowane**.

**Szacunek teoretyczny** (do potwierdzenia sprzętowo): przy buforze 64 próbek / 48 kHz: czas bufora 1,33 ms; CoreAudio/WASAPI wyłączny zwykle dodają 1–2 bufory + opóźnienie przetwornika (ok. 1–3 ms) + USB MIDI (ok. 1–2 ms) → typowo **5–9 ms**, co mieści się w celu < 10 ms na odpowiednim sprzęcie. WASAPI współdzielony ma okres silnika Windows ~10 ms, więc tam spodziewaj się ok. 15–25 ms.

**Jak zmierzyć na sprzęcie:** (1) `blue-hour --selftest` – raport urządzeń, bufora, opóźnienia raportowanego przez sterownik, czasu oczekiwania zdarzeń i przerw. (2) Pomiar pełny: mikrofon przy klawiszu + wyjście słuchawkowe nagrane jednocześnie (lub pętla wyjście→wejście interfejsu), odstęp stuk→dźwięk w DAW. Okno „Audio i MIDI” pokazuje osobno: rozmiar i czas bufora, opóźnienie sterownika, oczekiwanie zdarzeń, przerwy i przeciążenia.

## 4. Testy sprzętowe – nie wykonane
Fizyczna klawiatura MIDI, szybkie repetycje na prawdziwym mechanizmie, zmiana portu i odłączenie kabla w trakcie gry, praca CoreAudio/WASAPI, trzaski przy małych buforach, długa gra pod obciążeniem na Windows/macOS. Odpowiedniki symulacyjne są w testach silnika; na sprzęcie nic nie zostało potwierdzone.

## 5. Podpis cyfrowy i notaryzacja
- **Windows**: instalator **niepodpisany** (brak certyfikatu Authenticode). SmartScreen pokaże ostrzeżenie. Workflow podpisze `.exe`/`.msi`, jeśli dodasz sekrety `WINDOWS_CERTIFICATE_PFX_BASE64` i `WINDOWS_CERTIFICATE_PASSWORD`.
- **macOS**: brak podpisu Developer ID i **brak notaryzacji**. Workflow wykona oba kroki po dodaniu sekretów `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY`, `APPLE_ID`, `APPLE_APP_PASSWORD`, `APPLE_TEAM_ID` (wymaga płatnego konta Apple Developer).

## 6. Ograniczenia i decyzje
- **ASIO**: Steinberg ASIO SDK jest dostępny na licencji Steinberg (umowa) albo GPLv3; włączenie go w wydaniu wymaga decyzji licencyjnej. Kod obsługuje ASIO przez cechę `asio` (cpal), aplikacja pokazuje tylko dostępne sterowniki.
- **WASAPI wyłączny**: napisany na crate `wasapi`; skompilowany, nieprzetestowany na Windows. Gdy urządzenie odrzuci format lub tryb, aplikacja wraca do ostatniej działającej konfiguracji.
- **Wersja Windows z Linuksa** jest budowana na `x86_64-pc-windows-gnu` (mingw). Wersja z CI używa MSVC i oficjalnego instalatora Tauri (z bootstrapperem WebView2). Obie korzystają z tego samego kodu.
- **Rhodes** to synteza FM; nie znalazłem w dostępnych źródłach darmowych multisampli Rhodes z licencją pozwalającą na redystrybucję (jRhodes3d jest tylko na GitHubie, niedostępnym z tego środowiska).
- **Pamięć**: bank Salamandra zajmuje ok. 172 MB RAM (4 warstwy, i16 stereo); wczytuje się w tle ok. 1,4 s, do tego czasu gra synteza.
- **Linux** to tylko środowisko deweloperskie (ALSA, midir ALSA); nie jest celem wydania.
- **Migracja 1.3**: wersja przeglądarkowa trzymała dane w `localStorage` przeglądarki, do którego aplikacja desktopowa nie ma dostępu – przeniesienie przez eksport JSON w 1.3 i import w 2.0. Historia per tonacja nie jest zgadywana.
- **Interfejs** w przeglądarce działa jako podgląd bez dźwięku (do testów); to nie jest wersja dla użytkownika.
- **Opisy lekcji** podają przykłady od C (jak w 1.3); w innej tonacji nad opisem pojawia się mapa „Dm7 → Em7…”, a kroki, cele, klawiatura i korekty są w pełni transponowane.
- **Ocena improwizacji** to podpowiedzi (frazy, pauzy, motywy, trafienia w dźwięki akordu na mocnych częściach, puls), bez punktów za muzykalność.

---

# Wersja 2.1 – przebudowa lekcji, interaktywny słownik, nowy interfejs

Data: 19.12.2026. Zakres zgodnie z poleceniem: wyłącznie interfejs/UX, struktura lekcji i słownik. Silnik audio/MIDI, ocena akordów i zapis postępu nie zmieniły się (te same testy silnika przechodzą, ścieżka MIDI → dźwięk nietknięta).

## Co zmieniono

**Lekcje (wszystkie 52)** – każda ma teraz 4 etapy z paskiem `01 Teoria · 02 Przykład · 03 Ćwiczenie · 04 Sprawdź się`:
- nagłówek „Nauczysz się …” (napisany dla każdej z 52 lekcji) i „Na co zwrócić uwagę” do przykładu (też 52);
- **Teoria**: „Po co to?”, „Jak to działa”, akordy/dźwięki lekcji z przyciskami „Zobacz na pianinie” (podświetla dużą klawiaturę) i „Posłuchaj”, „W prawdziwej muzyce”, przycisk „Przejdź do przykładu”. Lekcja „Maj7 kontra 7” rozpisana dokładnie wg przykładu z polecenia (C-dur → +B = Cmaj7, 11 półtonów → B♭ = C7, 10 półtonów, porównanie, „Porównaj oba akordy”), z uwzględnieniem wybranej tonacji;
- **Przykład**: demonstracja na klawiaturze (bursztynowe klawisze, nieoceniane), każdy akord „Razem / Po kolei”, opis różnicy między kolejnymi akordami („C, E, G zostają · B → B♭ (półton w dół)”);
- **Ćwiczenie**: tryb skupienia (panel kursu chowa się, przycisk w lewym górnym rogu go przywraca), jedna instrukcja, duży symbol celu, pasek postępu kroków, runda 1 z podpowiedziami (przełącznik) i runda 2 z pamięci, natychmiastowa korekta słowna, „Wróć do teorii” bez utraty postępu;
- **Sprawdź się**: inna tonacja, bez podświetleń i bez nut celu; błąd opisany składnikiem („Grasz F7. Jest septyma mała, a powinna być septyma wielka.”) zamiast pokazania klawiszy; w lekcjach z co najmniej dwoma rodzajami akordów – rozpoznanie ze słuchu (3 rundy, klawisze się nie świecą, błędna odpowiedź wyjaśniona); na końcu podsumowanie: pojęcia z lekcji, wynik, stan opanowania, zastosowanie, następny krok. W lekcjach bez sensu dla quizu słuchowego quizu nie ma.
- Zgodność: etapy zapisują się w tych samych fazach postępu co w 2.0 (z podpowiedzią / z pamięci / inna tonacja), więc stary postęp i powtórki działają bez migracji.

**Słownik** – zakładka „Słownik” i klikalne pojęcia w lekcjach:
- **162 hasła** w 8 kategoriach (Podstawy muzyki 20, Interwały 19, Akordy 22, Harmonia 21, Voicingi i technika gry 18, Skale i improwizacja 27, Rytm 16, Jazz i style 19), centralna baza `ui/js/glossary.js` z unikalnymi identyfikatorami;
- każde hasło: nazwa PL i EN, skróty/symbole, prosta definicja, szczegóły („Dokładniej”), przykład, miniatura klawiatury, odsłuch (kolejno/razem, czasem porównanie dwóch układów), gdzie się to spotyka, powiązane pojęcia, lekcje (wskazane ręcznie + wykryte w tekstach lekcji);
- wyszukiwanie na żywo po PL, EN, skrócie i symbolu, bez polskich znaków („polton”, „m7b5”, „half-diminished”), filtr kategorii, lista alfabetyczna;
- rozpoznawanie pojęć w tekście: odmiana polska (rdzeń + końcówka), frazy wielowyrazowe mają pierwszeństwo („septyma wielka” to jedno pojęcie, nie „septyma” + „wielka”), symbole akordów (Cmaj7, Dm7, C/E, Bø7 – pojedyncza litera nie jest linkiem), brak fałszywych trafień typu „na sekundę”, „F-dur”; link tylko przy pierwszym wystąpieniu w akapicie, bez linku do samego siebie;
- okno definicji: kropkowane podkreślenie, małe okno przy pojęciu, **nigdy nie zmienia widoku** – lekcja, etap, przewinięcie, postęp ćwiczenia, przełącznik podpowiedzi, połączenie MIDI i dźwięk zostają; zagnieżdżone pojęcia w tym samym oknie z okruszkami (wstecz: przycisk, Alt+← lub Backspace; Esc zamyka wszystko, fokus wraca na pojęcie); odsłuch w oknie idzie ścieżką demonstracji, więc nie jest oceniany;
- poprawki teorii: interwał septymy ≠ akord septymowy, maj7 ≠ 7, ø7 (septyma mała) ≠ °7 (septyma zmniejszona, B𝄫), pryma ≠ bas, akord ≠ voicing, skala ≠ tonacja, blues jako gatunek i jako forma; zapis międzynarodowy C D E F G A B / B♭ z wyjaśnieniem polskiego H/B.

**Interfejs (metoda „unslop”)** – kierunek: *sala prób po zmroku; cierpliwy, nocny, dokładny*:
- jedna neutralna rampa barw, jeden akcent (mięta = to, co masz zagrać), błękit tylko dla granych nut, bursztyn dla demonstracji; bez gradientów, poświat, emoji i znaczków;
- typografia: Instrument Sans (interfejs), Instrument Serif (tytuły lekcji), IBM Plex Mono (liczby i metadane), dołączone offline; siatka 4 px;
- karty zastąpione sekcjami oddzielonymi linią; mniej zaokrągleń; ikony liniowe jednej wielkości;
- znak rozpoznawczy: nazwy nut jako małe klawisze z kości słoniowej; klawiatura rysowana jak klawisze (kość słoniowa/heban);
- duże, czytelne z odległości symbole: cel w ćwiczeniu 72 px, odczyt „Masz zagrać/Grasz” 40 px;
- usunięte symbole dekoracyjne (▶ ■ ● ✓ ✗) z przycisków i komunikatów, spójne separatory „·”.

**Naprawione przy okazji (znalezione w testach)**:
- zatrzymanie demonstracji zostawiało „zawieszone” paski na pasku nut nad klawiaturą;
- w egzaminie „Powtórz ze słuchu” klawisze demonstracji się świeciły, zdradzając odpowiedź – teraz tylko dźwięk;
- przejście do innej zakładki i powrót do „Kurs” zaczynało lekcję od teorii – teraz wraca ta sama lekcja, etap, runda i miejsce na stronie.

## Testy (symulacja, bez fizycznej klawiatury)

| Zestaw | Wynik |
|---|---|
| Node (`node --test tests/*.test.mjs`) | **31/31** (22 dotychczasowe + 9 nowych dla słownika: kompletność 162 haseł, spójność odnośników, wymagane pojęcia, odmiana i frazy, symbole akordów, linkowanie, wyszukiwanie, poprawność interwałów ø7/°7/septym, „Nauczysz się” w 52 lekcjach) |
| Silnik (`cargo test --release`) | **12/12** (bez zmian) |
| Chrome/Playwright (`tests/ui/ui_flow.py`) | **54/54** |

Test UI przechodzi scenariusz początkującego punkt po punkcie: otwarcie → lekcja „Maj7 kontra 7” → teoria → klik „septyma wielka” → definicja (PL/EN/skrót, pianino) → „Posłuchaj” → klik „półton” w definicji (to samo okno, okruszki) → Alt+← → Tab po oknie → Esc (to samo przewinięcie, etap i fokus) → przykład (demo nieoceniane) → ćwiczenie z symulowanym MIDI → widoczny cel i zagrany C7 → korekta „Masz B♭. Zostaw C, E i G…” → poprawka → definicja akordu w trakcie ćwiczenia (postęp zachowany) → powrót do teorii i z powrotem → runda z pamięci → sprawdzian w innej tonacji z opisem błędu bez klawiszy → słuch → podsumowanie. Dodatkowo: wszystkie 52 lekcje × 4 etapy renderują się bez pustych pól, słownik (wyszukiwanie PL/EN/bez znaków/symbol, kategorie, hasło), powrót do lekcji po słowniku, regresja dotychczasowych funkcji (odczyt, pedał, egzamin, restart, sesja dnia, jam z nagraniem i eksportem MIDI, swobodna gra, ustawienia), 1280×720, 1366×768, 1440×900, 1920×1080 bez wystających elementów, brak błędów JavaScript.

Zrzuty ekranu przeglądałem po każdej rundzie poprawek (m.in. teoria, okno definicji, ćwiczenie z błędem, podsumowanie, słownik, egzamin, jam).

## Ograniczenia
- Wszystkie testy UI to symulacja MIDI w Chrome; na fizycznej klawiaturze i w natywnym oknie WebView2/WKWebView nowy interfejs nie był przeze mnie sprawdzony.
- Teksty teorii dla 51 lekcji poza wzorcową są zbudowane z tych samych opisów co w 2.0 (plus nowe „Nauczysz się” i „Na co zwrócić uwagę”) – mają wszystkie elementy etapów, ale nie są rozpisane krok po kroku tak szczegółowo jak „Maj7 kontra 7”.
- Rozpoznawanie pojęć opiera się na regułach odmiany, a nie na pełnym słowniku fleksyjnym – rzadkie formy mogą nie zostać podlinkowane (nie powoduje to błędnych linków, sprawdzone testami na typowych formach).
- Słownik ma 162 hasła z listy kategorii z polecenia i wszystkich pojęć użytych w kursie; nie jest encyklopedią jazzu.

---

# Wersja 2.2 – audyt programu, nowy kurs, konta i synchronizacja

Data: 19.12.2026. Pełna struktura programu i tabela pokrycia wszystkich wymaganych zagadnień: **docs/PROGRAM.md** (generowany z kodu: `node scripts/program-doc.mjs`). Konfiguracja kont: **docs/KONTA.md**.

## 1. Ocena poprzedniej wersji (2.1): 4/10

Mocne strony: dobry silnik, rzetelne rozpoznawanie akordów, sensowne ćwiczenia od septym w górę (ii–V–I, prowadzenie głosów, rootless, reharmonizacja), czterostopniowa struktura lekcji.
Słabości dydaktyczne, które przesądziły o ocenie:
- Kurs zaczynał się od „znajdź C i oktawę”, a już w 4. lekcji wymagał gamy od dowolnego dźwięku. Brakowało nazw dźwięków, znaków chromatycznych, palcowania, lewej ręki, pulsu, zapisu nutowego – osoba „od zera” nie miała szans.
- Większość lekcji to 1–3 zdania opisu i ciąg akordów do zagrania. Teoria była skrótem dla kogoś, kto już ją zna („obniż kwintę”, „dominanta wtrącona”) – bez wcześniejszego wyjaśnienia pojęć.
- Interwały: tylko półton, cały ton i tercje. Brak kwarty, kwinty, trytonu, seksty, interwałów złożonych.
- Harmonia funkcyjna: jedna lekcja (I–IV–V–I). Brak kadencji, cyfr rzymskich, harmonizacji gamy, dobierania akordów do melodii, harmonii molowej, rytmu harmonicznego.
- Nie było nauki podejmowania decyzji harmonicznych ani transformacji progresji – kurs uczył sekwencji symboli na pamięć.
- Kształcenie słuchu tylko jako dodatek (rozpoznanie akordu po sprawdzianie), bez interwałów, funkcji, progresji, dyktanda.
- Brak stylów (poza swingiem i bluesem), komponowania, produkcji, projektów twórczych.
- Rytm: dwie lekcje z opcjonalnym pomiarem czasu.

## 2. Największe wykryte braki (wszystkie uzupełnione)

Absolutne podstawy (moduł 1), interwały ponad tercję, budowa i harmonizacja gamy, funkcje i kadencje, decyzje harmoniczne („Dokąd dalej?”), transformacje progresji, kształcenie słuchu od pierwszej lekcji, rytm z obowiązkowym pomiarem, style z podkładem w danym stylu, gra dwiema rękami (walking bass, chord melody, intro/zakończenia), komponowanie i produkcja, projekty twórcze z mierzalnymi kryteriami.

## 3–5. Liczby

| | Przed (2.1) | Po (2.2) |
|---|---|---|
| Moduły | 13 | 15 |
| Lekcje | 52 | **154** |
| Nowe lekcje | – | **102** |
| Gruntownie przebudowane | – | **52** (każda dawna lekcja dostała teorię krok po kroku, „co musisz umieć”, nowe miejsce w programie; ćwiczenia zostały) |
| Lekcje słuchowe | 0 | 13 |
| „Dokąd dalej?” (decyzje, wiele poprawnych odpowiedzi) | 0 | 13 |
| Transformacje progresji (poziomy) | 0 | 3 (7, 6 i 5 poziomów; C-dur jazz, F-dur neo-soul, a-moll filmowo) |
| Projekty twórcze | 0 | 10 + projekt końcowy |
| Ćwiczenia z obowiązkowym pomiarem rytmu | 0 | 10 |

## 6–7. Struktura i pokrycie

15 modułów (kolejność wynika z zależności): 1. Pierwsze kroki przy pianinie · 2. Interwały · 3. Gamy i tonacje · 4. Akordy od podstaw · 5. Rytm i groove · 6. Harmonia: dlaczego akordy do siebie pasują · 7. Akordy septymowe · 8. Progresje jazzowe i decyzje harmoniczne · 9. Skale jazzowe i improwizacja · 10. Jazz i style · 11. Rozszerzenia i alteracje · 12. Voicingi i prowadzenie głosów · 13. Gra dwiema rękami · 14. Reharmonizacja · 15. Komponowanie.
Kształcenie słuchu nie jest osobnym modułem – lekcje słuchowe są w modułach 1, 2, 3, 4, 6, 7, 8, 9, 10 i 11, od pierwszego tygodnia nauki.

Pokrycie (własna klasyfikacja, licznik w PROGRAM.md): **364 wymagane zagadnienia: 347 kompletnych, 17 częściowych, 0 brakujących**. Częściowe to m.in. tryby frygijski, lokrycki i pozostałe tryby moll melodycznej (opisane, bez osobnego ćwiczenia), granie za/przed bitem (opisane, aplikacja nie mierzy celowego przesunięcia), polirytmia (opis 3:2, ćwiczenie tylko 5/4), outside playing, akompaniowanie wokaliście (aplikacja nie słyszy głosu).

Nowe rodzaje lekcji (w kodzie: `ui/js/kinds.js`, `ui/js/course/*.js`):
- **Teoria krok po kroku** – każdy krok to zdanie lub dwa + „Zobacz na pianinie” + „Posłuchaj”, w stylu z polecenia (lekcja „Napięcie i rozwiązanie: G7 → C” to dosłownie przykład z polecenia). W pierwszych lekcjach także pięciolinia.
- **Słuch** – quiz bez podświetlania klawiszy, od losowej wysokości; po błędzie można posłuchać obu odpowiedzi.
- **Dokąd dalej?** – punkt wyjścia, kilka dróg z wyjaśnieniem (wspólne dźwięki, ruch głosów, napięcie, dokąd dalej), potem cele z wieloma poprawnymi odpowiedziami: grasz własny akord, aplikacja go rozpoznaje i opisuje skutki wyboru. Na końcu „wolna droga” – dowolny ciąg akordów z analizą każdego kroku.
- **Transformacja** – poziomy z odsłuchem „poprzednia / ta / porównaj”, zaznaczonymi zmianami i powodem; sprawdzian to zastosowanie tych samych technik do innej progresji bez gotowych symboli. Ostatni poziom w transformacji neo-soulowej to celowe uproszczenie („więcej nie znaczy lepiej”).
- **Projekt** – grasz własne akordy, aplikacja zapisuje je z cyframi rzymskimi, pozwala odsłuchać i cofać, sprawdza tylko mierzalne kryteria (np. dźwięk melodii w akordzie, V → I, dominanta wtrącona, ruch głosów ≤ 2 półtony). Przykładowe rozwiązania pokazują się dopiero po zaliczeniu. Aplikacja nie ocenia piękna.
- **Rytm z pomiarem** – runda z pamięci i sprawdzian zaliczają się tylko po trafieniu w czas (±75 ms) i w dźwięki.
- **Dyktando** – akord/fraza ze słuchu, bez nazwy i bez podświetleń.
- **Style z zespołem** – nowe podkłady: bossa nova, ballada, funk, gospel (obok swingu i straight).

## 8. Projekty muzyczne

1. Twoja pierwsza progresja (moduł 6) · 2. Dobieranie akordów do melodii (6) · 3. ii–V–I w trzech tonacjach (8) · 4. Transformacje pop → jazz / neo-soul (14) · 5. Progresja rootless z płynnym prowadzeniem (12) · 6. Własna harmonia neo-soulowa (15) · 7. Trzy reharmonizacje jednej melodii (14) · 8. Solo nad bluesem z nagraniem i analizą (9) · 9. Akompaniament obiema rękami (13) · 10. Kontrast zwrotka–refren, harmonia od basu (15) · **Projekt końcowy**: własny fragment utworu ≥ 8 akordów (dojście do toniki, septymy, rozszerzenia, technika reharmonizacji, płynne głosy) + wersja alternatywna + nagranie i trzy zapisane decyzje.

## 9. Szacowany czas

Same lekcje (teoria, przykład, ćwiczenie, sprawdzian): ok. 22 godzin. Z powtórkami rozłożonymi w czasie, egzaminami modułów, projektami i grą w kilku tonacjach realnie ok. 3 razy więcej. Przy 20–30 minutach dziennie: **ok. 5–7 miesięcy** do ukończenia kursu, **1–2 lata** regularnej praktyki do swobodnego stosowania materiału we wszystkich 12 tonacjach.

## 10. Konta i synchronizacja

- Supabase (Auth + PostgreSQL + Row Level Security), darmowy plan na start. Logowanie e-mailem i hasłem, przez Google (w aplikacji desktopowej: przeglądarka systemowa + jednorazowy odbiór kodu na 127.0.0.1, bez sekretów w aplikacji), odzyskiwanie hasła kodem z e-maila, zapamiętana sesja, wylogowanie, usunięcie konta po wpisaniu „USUŃ”, tryb gościa z przeniesieniem postępu na konto.
- Zapis automatyczny: lokalnie po każdej zmianie (grupowanie 400 ms), w chmurze w tle po 2,5 s bez zmian, co minutę, przy powrocie internetu i przy chowaniu okna. Dźwięk i MIDI nie czekają na sieć (test: 50 nut < 1 ms w wątku interfejsu podczas synchronizacji).
- Konflikty: zapis warunkowy po wersji + łączenie (`merge.js`, funkcja przemienna i idempotentna): zaliczenia się sumują, liczniki – maksimum, miejsce nauki i preferencje – nowszy wpis, sesje nauki – suma po identyfikatorze. Historia 30 ostatnich wersji w bazie.
- Trwałe klucze lekcji i modułów (np. `pr-251`). Postęp z 2.0/2.1 (numery 0–51) i z 1.3 jest automatycznie przenoszony na klucze; zdane stare egzaminy otwierają moduły z tym materiałem.
- Ekran **Start** („Dzień dobry, Brajan · Kontynuuj naukę · Moduł · Lekcja · Ćwiczenie · krok 3 z 6 · ostatnia aktywność…”), **profil** (poziom, procent, lekcje, czas, serie dni, moduły, powtórki, synchronizacja, ustawienia konta) i dyskretny **status** przy przycisku konta (Zsynchronizowano / Zapisywanie / Tryb offline – zapisano lokalnie / Problem z synchronizacją). „Zsynchronizowano” pojawia się dopiero po potwierdzeniu zapisu przez serwer.
- Nie są synchronizowane: urządzenie audio i MIDI, bufor, rozmiar klawiatury, głośności.

**Stan wdrożenia: kod gotowy, chmura nieskonfigurowana.** Nie mam dostępu do konta Supabase, więc projektu w chmurze nie utworzyłem i synchronizacji z prawdziwą chmurą nie przetestowałem. Instrukcja kroków po Twojej stronie: docs/KONTA.md. Do tego czasu aplikacja działa w trybie gościa.

## 11. Wyniki testów

| Zestaw | Rodzaj | Wynik |
|---|---|---|
| Node (`node --test tests/*.test.mjs`) | rzeczywisty (logika kursu, teoria, słownik, migracja, synchronizacja z serwerem testowym) | **39/39** |
| Baza (`tests/sql/run.sh`) | **rzeczywisty PostgreSQL 16** z rolami jak w Supabase: RLS, zapis warunkowy, historia, usunięcie konta | **wszystkie asercje** (test wykrył i pomógł naprawić błąd uprawnień do historii) |
| UI kurs (`tests/ui/ui_flow.py`) | Chrome, symulowane MIDI; scenariusz początkującego, słownik, wszystkie 154 lekcje × 4 etapy, 4 rozdzielczości | **54/54** |
| UI konta (`tests/ui/accounts_flow.py`) | Chrome, dwa niezależne konteksty (= dwa komputery), **serwer symulowany** | **18/18** – scenariusz A → B → A, odświeżenie, offline i powrót, dwa konta na jednym komputerze, wylogowanie, migracja gościa |
| Silnik (`cargo test`) | bez zmian w tej wersji | 12/12 (CI) |

Testy wykryły i naprawiły m.in.: 8 błędnych układów akordów w treści lekcji (np. „Fmaj9” bez nony, „G7” zbudowany od C♯), podwójne przypisanie dawnej lekcji, liczenie ruchu głosów z basem, odmianę „5 klawisze”.
Nie testowałem na fizycznej klawiaturze MIDI ani w natywnym oknie aplikacji na macOS/Windows – tylko w Chrome z symulacją.

## 12. Dalsza praca

- Konfiguracja projektu Supabase i klienta Google (Twoje konto) → test na prawdziwej chmurze.
- Ćwiczenia dla zagadnień oznaczonych jako częściowe (tryby frygijski/lokrycki, pomiar grania za/przed bitem, polirytmia 3:2).
- Pełne zapisy nutowe melodii w większej liczbie lekcji (dziś pięciolinia jest w lekcjach wprowadzających).
- Ćwiczenia „Dokąd dalej?” są w tonacji C-dur (teksty celów odnoszą się do konkretnych akordów) – warto je uogólnić na 12 tonacji.

## Uczciwa ocena efektu

Po rzetelnym przejściu kursu, z ćwiczeniem w kilku tonacjach, uczeń zbuduje dowolny akord jazzowy, rozumie funkcje i napięcie, gra ii–V–I, bluesa i turnaroundy z rootless voicings i płynnym prowadzeniem głosów, potrafi zreharmonizować prostą progresję na kilka sposobów, stworzyć własną harmonię neo-soulową i zaimprowizować prostą, sensowną frazę nad bluesem. Aplikacja nie zastąpi słuchania dużej ilości nagrań, grania z ludźmi ani nauczyciela korygującego technikę dłoni – to trzeba dołożyć poza nią.

**Czy osoba, która nie wiedziała, czym jest półton, po kursie samodzielnie stworzy piękną, rozbudowaną, świadomie skomponowaną harmonię jazzową?** Tak – jeśli naprawdę przećwiczy materiał (miesiące, nie tygodnie) i będzie słuchać jazzu. Kurs prowadzi od nazw klawiszy przez decyzje harmoniczne do własnych projektów bez potrzeby szukania czegokolwiek w Google. „Piękno” zależy od jej ucha i smaku, których aplikacja nie zmierzy – dlatego każdy projekt kończy się odsłuchem i porównaniem z przykładami, a nie oceną algorytmu.


# Wersja 2.3 – prostszy słownik, pochwała po ćwiczeniu, przewodnik

## Badanie: dlaczego ludzie wracają do aplikacji do nauki
Przegląd źródeł (blog i wytyczne Duolingo, analizy UX, prace dyplomowe o Duolingo, recenzje aplikacji do pianina: Skoove, Simply Piano, Flowkey, Yousician, ROLI):
- **Nawyk ważniejszy niż porcja.** Duolingo stwierdziło, że na początku łatwiejsze codzienne powroty liczą się bardziej niż to, ile ktoś przerobi jednego dnia. Seria dni motywuje, ale jej utrata zniechęca – dlatego Duolingo dodało ochronę serii. Blue Hour ma serię dni na ekranie Start i „Sesję dnia” jako krótki, gotowy plan; serii nie karzemy.
- **Natychmiastowa informacja, wieloma zmysłami.** Po każdej poprawnej odpowiedzi Duolingo gra ten sam krótki dźwięk – z czasem staje się sygnałem postępu. Błąd ma inny kolor i inny, osobny dźwięk.
- **Ton wspierający.** Wytyczne Duolingo każą pisać „Not quite correct. Try again!” zamiast „WRONG” albo „Incorrect”. Zasada ich animacji: wywołać emocję, ale nie zabierać czasu – nagroda ma przyjść od razu.
- **Nie tylko „żeby wrócić”.** Badanie użytkowników Duolingo: powracanie ma być przyjemne i dawać poczucie realnej nauki, nie tylko nawyk. Recenzje aplikacji do pianina chwalą dorosły interfejs bez dziecinnej grywalizacji (Skoove); mocna grywalizacja daje szybkie sukcesy, ale potem efekt słabnie (Simply Piano). Najcenniejsza jest informacja „co dalej” (feed-forward), nie sam werdykt.

## Co z tego wynika i co zrobiliśmy
- **Dźwięk sukcesu:** krótkie G5→C6 (ok. 0,4 s), zawsze ten sam; po zaliczeniu lekcji krótkie arpeggio C-E-G-C. **Dźwięk błędu:** cichy, niski spadek E4→C4 – słychać, że nie wyszło, ale nie ma brzęczyka ani zgrzytu. Błędy w trakcie gry są ograniczone do jednego dźwięku na 1,2 s, żeby nie męczyć.
- **Pochwała:** mała plakietka z rysowanym odhaczeniem i jednym zdaniem („Dobrze zagrane”, „Dobre ucho”, „Lekcja zaliczona”…), znika po 1,5–2 s. Bez konfetti, bez maskotki, bez wykrzykników – pasuje do spokojnego, dorosłego charakteru aplikacji. Przy błędzie tekst mówi, co poprawić (np. „Słychać D♭ · F · A♭. Cel: C · E · G · B.”) albo „Prawie. Spróbuj jeszcze raz”.
- **Gdzie:** zaliczona runda ćwiczenia, sprawdzian, powtórka, odpowiedź słuchowa, cel w lekcji „odkrywania”, projekt, rytm, egzamin modułu.
- **Wyłączanie:** „Audio i MIDI” → „Po ćwiczeniu”: osobno dźwięk i pochwała na ekranie. Ruch respektuje ustawienie systemowe „ogranicz ruch”.
- **Latencja:** dźwięki robi Web Audio w oknie aplikacji, a nie silnik Rust; ścieżka klawiatura MIDI → dźwięk fortepianu się nie zmieniła. Uwaga: gdy silnik używa WASAPI w trybie wyłącznym, Windows może nie odtworzyć dźwięków okna – to nie było testowane na sprzęcie.

## Słownik
- 90 krótkich definicji napisano od nowa prostszym językiem: najpierw jak to brzmi albo co robisz na klawiaturze, konkretne klawisze, bez tłumaczenia trudnych słów innymi trudnymi słowami (np. akord dominantowy, rootless, substytut trytonowy, skale modalne). Średnia długość: 17 słów. Rozszerzone wyjaśnienia („Dokładniej”) zostały.
- **Dymek po najechaniu:** po 0,2 s nad podkreślonym pojęciem pokazuje się samo zdanie definicji; znika po zjechaniu myszą, przy przewijaniu i przy kliknięciu. Kliknięcie dalej otwiera pełne okno z przykładem i dźwiękiem. Dotyk nie pokazuje dymka.
- Poprawka: lista „Lekcje z tym pojęciem” używała numerów lekcji z wersji 2.1 – teraz są tłumaczone na lekcje nowego programu.

## Przewodnik po aplikacji
12 kroków podświetlających prawdziwe elementy: Start, lista modułów, Sesja dnia, Jam session, Słownik (z dymkiem), klawiatura, „Masz zagrać”, „Grasz”, „Wycisz nuty”, „Audio i MIDI”, „Pomoc”. Startuje sam przy pierwszym uruchomieniu (po wyborze poziomu), można go pominąć (Esc), obsługuje klawiaturę (← →, Tab). Wraca pod „Pomoc” → „Pokaż przewodnik” i w „Audio i MIDI”.

## Przegląd Unslop (drugi)
Znalezione i poprawione: powitanie „Dobry wieczór” jako nagłówek ekranu Start (teraz data, np. „Sobota, 19 grudnia”), „Cześć! Jak dziś grasz?” w wyborze poziomu („Od czego zaczynamy”), wykrzykniki w toaście powrotu i w dwóch tekstach lekcji, nachodzące na siebie dwuwierszowe pozycje listy Słownika (odstęp 6 px góra/dół). Nowe elementy trzymają się palety: neutralne tła, jeden akcent (mięta) tylko na odhaczeniu i obramowaniu w przewodniku, bez gradientów i poświat.

## Testy 2.3 (symulacja, bez fizycznej klawiatury i bez słuchania głośnika)
- Node: 40/40. UI: ui_flow 54/54, accounts_flow 18/18, nowy v23_flow 22/22 (przewodnik, dymek 0,2 s, pochwała, dźwięki liczone przez podsłuch Web Audio, wyłączanie w ustawieniach).
- Dźwięki sprawdzono wyłącznie programowo (częstotliwości i liczba tonów), nie odsłuchowo na sprzęcie.

Źródła: blog.duolingo.com (improving-the-streak, how-duolingo-streak-builds-habit), making.duolingo.com (streaki), design.duolingo.com/writing/voice, uxplanet.org (analiza Duolingo), praca dyplomowa LUP Lund o kontynuacji korzystania z Duolingo, stuff.tv i hackernoon (porównania aplikacji do pianina), roli.com (rodzaje informacji zwrotnej).


# Wersja 2.3.1 – losowanie bez powtórek, czytelny wynik przy słuchu
- **Losowanie** (`pickFresh` w kinds.js): każdy akord wylosowany w tej rundzie ma mniejszą szansę na ponowne wylosowanie; ten sam co przed chwilą jest rzadki, trzy razy z rzędu – nigdy. Przy dwóch odpowiedziach kara jest łagodniejsza (powtórka ok. 20%), żeby nie dało się zgadywać przez eliminację. Dotyczy ćwiczeń i sprawdzianów słuchowych, rozpoznawania w lekcjach z graniem i wariantów brzmień; przy ćwiczeniach z transpozycją kolejny przykład jest zawsze w innej tonacji. Test statystyczny (20 000 rund): 0 potrójnych powtórzeń, powtórka zaraz po sobie < 8% przy 4 odpowiedziach (czysty los: 25%).
- **Wynik odpowiedzi:** zamiast samego „Tak” – karta z odhaczeniem „Dobrze · Molowy” albo „Tym razem: Durowy” (z wyjaśnieniem różnicy), poprawna odpowiedź podświetlona na zielono, Twoja błędna – na pomarańczowo.
- **Co dalej:** pasek kropek pokazuje, który to akord z ilu i które trafiłeś; przycisk zmienia się na „Następny akord”, a karta mówi, ile akordów zostało. Przyciski odpowiedzi są przygaszone, dopóki nie odtworzysz następnego.
- Przy słuchu nie ma już osobnej plakietki pochwały (wynik jest w karcie); krótki dźwięk sukcesu/błędu został.


# Wersja 2.4 – konta działają (Supabase)
- Projekt Supabase **blue-hour** (eu-central-1, plan darmowy) założony przez konektor Supabase na koncie użytkownika; migracja `progress` wgrana po zatwierdzeniu przez użytkownika.
- W aplikacji (`ui/js/cloud-config.js`) jest wyłącznie adres projektu i klucz **publishable** (publiczny z założenia). Klucz serwerowy nie istnieje w kodzie ani w repozytorium – sprawdza to test `offline.test.mjs` (klucz musi być `sb_publishable_…` albo JWT z rolą `anon`).
- **Test reguł dostępu na prawdziwej bazie** (transakcja wycofana, baza pozostała pusta): zapis warunkowy (stara wersja odrzucona), historia wersji, drugie konto nie widzi i nie zmienia cudzego postępu, gość (anon) nie ma dostępu ani do tabeli, ani do `save_progress`, usunięcie konta kasuje konto i dane – 11/11.
- Doradca bezpieczeństwa Supabase zgłasza 2 ostrzeżenia „SECURITY DEFINER wywoływalna przez zalogowanych” dla `save_progress` i `delete_my_account` – to zamierzone: obie funkcje działają wyłącznie na `auth.uid()` (patrz test powyżej).
- Potwierdzanie konta: po rejestracji aplikacja pokazuje okno „Potwierdź e-mail” – kod z wiadomości albo kliknięcie linku. Kod wymaga dopisania `{{ .Token }}` w szablonach „Confirm signup” i „Reset Password” (docs/KONTA.md, krok 4) – zrobione przez użytkownika w panelu albo do zrobienia.
- Logowanie Google ukryte (`google: false`) do czasu konfiguracji dostawcy w Google Cloud.
- **Nie przetestowano** pełnej rejestracji i synchronizacji z aplikacji do tej bazy: środowisko budowania nie ma dostępu sieciowego do *.supabase.co. Interfejs kont jest przetestowany z podstawionym serwerem (accounts_flow 18/18), a baza – bezpośrednio (wyżej). Pierwszą prawdziwą rejestrację robi użytkownik.
- Darmowy Supabase wysyła maks. kilka e-maili na godzinę z domyślnego serwera pocztowego; przy większej liczbie użytkowników trzeba podpiąć własny SMTP.


# Wersja 2.5 – ekran logowania przy starcie, „Zapamiętaj mnie”, nowy wygląd okien konta
- **Bramka przy starcie:** gdy konta są włączone, a nikt nie jest zalogowany, aplikacja zaczyna od ekranu logowania z zakładkami Logowanie / Rejestracja i przyciskiem „Ćwicz bez konta” (postęp zostaje wtedy na komputerze). Przewodnik i wybór poziomu czekają, aż bramka się zamknie.
- **„Zapamiętaj mnie”:** bez zaznaczenia sesja trwa tylko do zamknięcia aplikacji (oznaczenie bieżącego uruchomienia w sessionStorage; przy następnym starcie zapisana sesja jest usuwana przed utworzeniem klienta Supabase). Z zaznaczeniem – logowanie nie jest potrzebne przy kolejnych uruchomieniach. Odświeżenie okna nie wylogowuje.
- **Wygląd (przegląd Unslop):** etykiety nad polami, jedna szerokość kolumny, jedno główne działanie na ekran, komunikaty jako spokojne wiersze z ikoną (informacja / sukces / błąd) zamiast dużego kolorowego tekstu, bez wykrzykników. Znak rozpoznawczy: pasek klawiatury z podświetlonym Cmaj7 na górze karty. Enter wysyła formularz; puste pola i złe hasło mają komunikaty po polsku.
- **Potwierdzanie e-maila:** ekran „Sprawdź skrzynkę” z przyciskiem „Kliknąłem link – zaloguj mnie” (hasło z rejestracji trzymane tylko w pamięci, do jednego logowania), kodem jako opcją i uczciwym komunikatem przy ponownym wysyłaniu (Supabase nie wysyła drugiego maila do potwierdzonego konta).
- **Strona po kliknięciu linku:** gałąź `gh-pages` zawiera stronę „Adres e-mail potwierdzony” (z obsługą wygasłego linku). Wymaga włączenia GitHub Pages w ustawieniach repozytorium oraz ustawienia Site URL / Redirect URLs w Supabase – tego nie dało się zrobić z tego środowiska (brak uprawnień).
- Testy: accounts_flow 29/29 (11 nowych: bramka, puste pola, złe hasło, zakładki, Enter, bez i z „Zapamiętaj mnie”, odświeżenie, gość, brak błędów JS – z podstawionym serwerem), ui_flow 54/54, v23_flow 22/22, node 44/44.


# Wersja 2.5.1 – poprawka pola „Grasz”
- Błąd: przy akordach, które mają też inne nazwy (np. D13♭9, D♭maj9), wiersz „Także: …” trafiał do kolumny symbolu (trzeci wiersz w siatce o dwóch wierszach), rozpychał ją i ściskał opis do kilku liter („d…”, „c…”).
- Poprawka: w polu są dwa wiersze – opis i dźwięki; inne nazwy i pełny opis pokazuje dymek po najechaniu na pole. Długi symbol (np. F♯m7♭5/C) sam się zmniejsza, żeby opis zawsze miał miejsce; to samo w polu „Masz zagrać”.
- Test regresji w v23_flow (D13♭9: opis ≥ 150 px obok symbolu).


# Wersja 2.5.2 – głośniejsze dźwięki po ćwiczeniu, suwak głośności
- Dźwięki sukcesu i błędu są domyślnie ok. 1,5× głośniejsze niż w 2.3 (60% na nowym suwaku).
- „Audio i MIDI” → „Po ćwiczeniu”: suwak głośności 0–100% (krok 5%); przesunięcie odtwarza próbkę, 0% wycisza. Ustawienie zapisuje się na komputerze.
- Testy: v23_flow 25/25 (suwak, domyślna wartość, wyciszenie przy 0%).


# Wersja 2.5.3 – logowanie na nowym komputerze nie pyta o poziom
- Błąd (zgłoszony z Maca): po zalogowaniu na konto z postępem na komputerze, na którym aplikacja była pierwszy raz, pojawiało się pytanie o poziom („gram ze słuchu…”). Start aplikacji czekał tylko 0,25 s po zamknięciu ekranu logowania, a pobranie postępu z chmury trwa dłużej – pusty lokalny zapis miał jeszcze poziom „niewybrany”.
- Poprawka: po zalogowaniu start czeka na pierwszą synchronizację (do 20 s, także po pytaniu o przeniesienie postępu gościa). Pytanie o poziom pojawia się tylko, gdy konto naprawdę jest nowe. Gdy pobranie się nie uda (brak sieci), aplikacja nie pyta o poziom, tylko informuje i ponawia synchronizację w tle.
- Przewodnik nie startuje sam, jeśli konto ma już postęp.
- Test regresji (accounts_flow, podstawiony serwer z opóźnieniem 1,2 s): na starej wersji FAIL (okno poziomu otwarte), na nowej PASS – 30/30.
