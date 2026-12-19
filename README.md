# Blue Hour – Piano Studio 2.3

Polskojęzyczna aplikacja desktopowa (Windows 10/11 x64, macOS 11+ Apple Silicon/Intel) do nauki jazzowej
harmonii i improwizacji na pianinie – od zera (nazwy klawiszy) do komponowania: 154 lekcje w 15 modułach
(teoria krok po kroku, przykład, ćwiczenie, sprawdzian; lekcje słuchowe, decyzje harmoniczne „Dokąd dalej?”,
transformacje progresji, projekty twórcze), interaktywny słownik 162 pojęć, egzaminy, sesja dnia z powtórkami,
jam session z zespołem (swing, bossa, ballada, funk, gospel), nagrywanie i eksport MIDI, konta z synchronizacją
postępu (Supabase, opcjonalnie – docs/KONTA.md). Program i pokrycie zagadnień: docs/PROGRAM.md. Następca prototypu przeglądarkowego Blue Hour 1.3 (`legacy/`).

## Architektura (i dlaczego)
```
klawiatura MIDI ──► midir (CoreMIDI / WinMM) ──► pierścień rtrb ──► callback audio (cpal: CoreAudio / WASAPI;
                         │                         bez blokad       własny backend WASAPI wyłączny)
                         │                                          sampler Salamander w RAM, FM Rhodes,
                         │                                          sekwencer zespołu co do próbki
                         └─► wątek przekazujący (znacznik pulsu) ──► Tauri event ──► interfejs (HTML/JS):
                                                                     rozpoznawanie akordu, ocena, lekcje
```
- **Silnik natywny w Rust** (`engine/`): dźwięk rusza w callbacku audio zanim interfejs w ogóle zobaczy nutę.
  Callback nie alokuje, nie blokuje, nie czyta dysku, nie loguje (sprawdzane testem z licznikiem alokacji).
  Rust zamiast C++/JUCE: brak opłat/licencji GPL JUCE, bezpieczeństwo pamięci, krzyżowa kompilacja Windows z Linuksa;
  cpal/midir dają bezpośredni dostęp do CoreAudio/CoreMIDI/WASAPI/WinMM.
- **Interfejs webowy w Tauri 2** (`ui/`, `src-tauri/`): systemowy WebView (WebView2 / WKWebView), mały instalator,
  zachowane polskie treści z 1.3. Interfejs wyłącznie wyświetla i ocenia – nie generuje dźwięku.
- **Teoria, kurs, ocena** w czystych modułach JS (`ui/js/theory.js`, `chords.js`, `grader.js`, `course.js`,
  `lessons.js` + program w `course/m*.js`, `kinds.js` – lekcje otwarte, `music.js`, słownik `glossary.js` + `terms.js`,
  synchronizacja `sync.js` + łączenie wersji `merge.js`) – testowane w Node bez przeglądarki.

## Struktura
| Katalog | Zawartość |
|---|---|
| `engine/` | silnik audio/MIDI (Rust): `core.rs` DSP, `audio.rs` urządzenia, `wasapi_excl.rs`, `midi.rs`, `bank.rs`, `selftest.rs`; testy `engine/tests/` |
| `src-tauri/` | aplikacja: komendy, zapis postępu (atomowy + kopie), ikony, konfiguracja pakowania |
| `ui/` | interfejs: `index.html`, `css/app.css`, `js/*` |
| `assets/samples/grand/` | Salamander Grand Piano V3 (CC BY 3.0) – 30 nut × 4 warstwy, przygotowane skryptem |
| `tests/` | testy Node (teoria, kurs, MIDI, offline) i test interfejsu Playwright (`tests/ui/ui_flow.py`) |
| `installer/windows/` | skrypt NSIS (budowanie krzyżowe z Linuksa) |
| `scripts/` | `build-windows.sh`, `prepare_samples.py`, `third_party.py` |
| `.github/workflows/build.yml` | CI: testy + instalatory Windows (NSIS/MSI) i macOS (DMG arm64/x64) |
| `docs/` | `INSTRUKCJA.md` (dla użytkownika), `RAPORT.md`, `ANALIZA-1.3.md`, zrzuty ekranu |
| `legacy/` | nienaruszona kopia `BlueHour-1.3.html` |

## Budowanie
Wymagania deweloperskie (nie dla użytkownika): Rust stable, Node 22.

**Windows (na Windows)**: `npm install` → `npx tauri build --bundles nsis,msi` → `src-tauri/target/release/bundle/`.
**macOS**: `npm install` → `npx tauri build --target aarch64-apple-darwin --bundles app,dmg` (Intel: `x86_64-apple-darwin`).
**Windows z Linuksa (krzyżowo)**: `apt install mingw-w64 nsis`, `rustup target add x86_64-pc-windows-gnu`, `bash scripts/build-windows.sh` → `dist/Blue-Hour-<wersja>-Windows-x64-Setup.exe`.
**CI**: GitHub Actions → „build” → Run workflow (artefakty: instalatory, zrzuty ekranu). Tag `v*` tworzy szkic wydania.
**ASIO (opcjonalnie)**: `npx tauri build --features asio` z `CPAL_ASIO_DIR` wskazującym ASIO SDK – patrz licencja w RAPORT.md.

## Testy

`tests/ui/v23_flow.py` – przewodnik, dymek definicji, pochwała i dźwięki po ćwiczeniu (2.3).

```
npm test                                   # 22 testy: teoria, 52 lekcje × 12 tonacji, egzaminy, powtórki, migracja 1.3, MIDI, offline
cd engine && cargo test --release          # 12 testów silnika (symulacja): bez alokacji, bez look-ahead, repetycje, pedał, 96 głosów, sekwencer, 120 s stresu
python3 -m http.server 8765 -d ui & python3 tests/ui/ui_flow.py   # 26 sprawdzeń interfejsu w Chrome, 4 rozdzielczości
blue-hour --selftest [backend] [bufor]     # autotest na prawdziwym sprzęcie (raport w %TEMP%/$TMPDIR)
```
