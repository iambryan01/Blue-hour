# Blue Hour – raport z realizacji (2.0 i 2.1)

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
