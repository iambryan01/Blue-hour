# Blue Hour – Piano Studio 2.3 • instalacja i pierwsze uruchomienie

## Instalacja

**Windows 10/11 (64-bit)**
1. Uruchom `Blue-Hour-2.0.0-Windows-x64-Setup.exe`. Instalacja jest dla Twojego konta – nie wymaga uprawnień administratora.
2. Windows może pokazać ostrzeżenie SmartScreen („Nieznany wydawca”), bo instalator nie jest podpisany cyfrowo. Kliknij „Więcej informacji → Uruchom mimo to”.
3. Okno aplikacji używa Microsoft Edge WebView2 (wbudowany w Windows 11, zwykle obecny w Windows 10). Jeśli go brakuje, instalator zaproponuje stronę pobierania.

**macOS 11+ (Apple Silicon lub Intel)**
1. Otwórz `Blue-Hour_2.0.0_aarch64.dmg` (Apple Silicon) albo `…_x64.dmg` (Intel) i przeciągnij Blue Hour do Aplikacji.
2. Wydanie bez notaryzacji: przy pierwszym uruchomieniu kliknij aplikację prawym przyciskiem → „Otwórz” → „Otwórz”. (macOS 15+: Ustawienia systemowe → Prywatność i ochrona → „Otwórz mimo to”.)

Nie potrzebujesz Node, Pythona, przeglądarki ani internetu. Brzmienia działają offline.

## Pierwsze uruchomienie
1. Podłącz klawiaturę MIDI (USB) **przed** uruchomieniem albo w dowolnym momencie – aplikacja wykrywa podłączenie co ok. 0,7 s i łączy się automatycznie.
2. Wybierz poziom. Dla osoby grającej ze słuchu proponowany jest „Gram ze słuchu” (start od septym, wszystkie podstawy otwarte). Krótki test jest opcjonalny.
3. Po wyborze poziomu otworzy się krótki przewodnik po aplikacji (12 kroków). Możesz go pominąć klawiszem Esc i wrócić do niego w każdej chwili: „Pomoc” → „Pokaż przewodnik”.
4. Zagraj akord – pole „Grasz” obok przycisku „Wycisz nuty” pokaże jego nazwę.
5. Podkreślone kropkami słowa w lekcjach to pojęcia ze słownika: najedź na nie, a po chwili zobaczysz krótką definicję; kliknij, żeby otworzyć pełne wyjaśnienie z przykładem.
6. Po zaliczonej rundzie usłyszysz krótki dźwięk i zobaczysz pochwałę; po błędzie – cichy, niski dźwięk i wskazówkę. Oba można wyłączyć w „Audio i MIDI” → „Po ćwiczeniu”.

## Wybór MIDI
- Lista wejść jest na dole po lewej oraz w „Audio i MIDI”. „Automatycznie” = pierwsze dostępne wejście.
- Kanał: „Wszystkie” albo konkretny 1–16 (przydatne, gdy klawiatura wysyła kilka stref).
- Odłączenie kabla w trakcie gry wycisza nuty; po ponownym podłączeniu aplikacja połączy się sama.
- Windows: jeśli wejście się nie otwiera, zamknij inne programy, które mogą je zajmować (np. Ableton z włączonym tym wejściem). W Abletonie możesz też wyłączyć „Track/Remote” dla tej klawiatury.

## Granie z Abletonem bez podwójnego dźwięku
„Audio i MIDI → Odsłuch → Zewnętrzny”: aplikacja przestaje grać Twoje nuty (tylko je), ale dalej ocenia, nagrywa i gra zespół. Słuchasz pianina z Abletona.

## Ustawienie małej latencji
1. Podłącz słuchawki **kablem** do interfejsu audio (Bluetooth dodaje 100–250 ms).
2. „Audio i MIDI”:
   - **Windows**: najpierw „WASAPI – tryb współdzielony”. Dla najmniejszego opóźnienia wybierz „WASAPI – tryb wyłączny” (aplikacja przejmuje wyjście na wyłączność – inne programy na tym wyjściu ucichną). ASIO nie jest dostępne w tym wydaniu.
   - **macOS**: Core Audio, wybierz swój interfejs.
   - Częstotliwość 48 kHz (albo 44,1 kHz, jeśli tak pracuje interfejs).
   - Bufor: zacznij od 128 próbek, zmniejszaj do 64 lub 32, dopóki nie słychać trzasków. Licznik „przerwy audio” w oknie ustawień pomaga to ocenić.
3. Po błędzie urządzenia aplikacja wraca do ostatniej działającej konfiguracji.

Okno ustawień pokazuje osobno: rozmiar bufora i jego czas, opóźnienie raportowane przez sterownik, czas oczekiwania zdarzeń MIDI na bufor i liczbę przerw. To nie jest pomiar od klawisza do ucha.

**Pomiar sprzętowy**: nagraj jednocześnie mikrofonem stuk klawisza i dźwięk ze słuchawek (lub podłącz wyjście interfejsu do jego wejścia), zmierz w DAW odstęp między stukiem a początkiem dźwięku.

**Diagnostyka**: `blue-hour --selftest` (macOS: `/Applications/Blue\ Hour.app/Contents/MacOS/blue-hour --selftest`; Windows: `"%LOCALAPPDATA%\Programs\Blue Hour\Blue Hour.exe" --selftest`) zapisuje raport urządzeń i opóźnień do pliku `blue-hour-selftest.txt` w katalogu tymczasowym.

## Gra bez klawiatury MIDI
Mysz (niżej na klawiszu = głośniej), klawiatura komputera: A W S E D F T G Y H U J K O L P od C, Z/X – oktawa, spacja – pedał, Esc – zatrzymaj. Tryb „Zbieraj akord” pozwala klikać nuty po kolei i sprawdzić całość przyciskiem „Sprawdź”.

## Ekran Start i konto
Po uruchomieniu zobaczysz ekran **Start**: przycisk „Kontynuuj naukę” otwiera dokładnie to miejsce, w którym skończyłeś (lekcja, etap, krok ćwiczenia). Obok – liczba zaliczonych lekcji, seria dni nauki, czas i powtórki.
Przycisk w prawym górnym rogu to **Konto**. Bez konta postęp zapisuje się tylko na tym komputerze. Po zalogowaniu zapisuje się automatycznie także w chmurze i jest dostępny na każdym komputerze – nie musisz niczego eksportować. Kropka przy nazwie pokazuje stan: zielona – zsynchronizowano, niebieska – zapisywanie, żółta – brak internetu (zapis lokalny, wyśle się sam), czerwona – problem (kliknij, by spróbować ponownie). Konta działają po skonfigurowaniu serwera (docs/KONTA.md).

## Jak wygląda lekcja
Każda lekcja ma cztery etapy (część lekcji to quizy słuchowe, decyzje „Dokąd dalej?”, transformacje progresji i projekty twórcze – mają te same etapy): **01 Teoria** (co i po co, akordy do obejrzenia na klawiaturze i odsłuchania), **02 Przykład** (demonstracja – bursztynowe klawisze nie są oceniane), **03 Ćwiczenie** (runda z podpowiedziami, potem z pamięci) i **04 Sprawdź się** (inna tonacja bez podpowiedzi, rozpoznanie ze słuchu, podsumowanie). Między etapami można przechodzić w dowolnym momencie – postęp ćwiczenia zostaje. W ćwiczeniu panel kursu się chowa; przycisk w lewym górnym rogu go przywraca.

## Słownik
Pojęcia podkreślone kropkami w tekście lekcji (np. „septyma wielka”, „Cmaj7”) otwierają małe okno z definicją, miniaturą klawiatury i odsłuchem – lekcja i ćwiczenie się nie przerywają. Pojęcie w definicji otwiera się w tym samym oknie; **Alt+←** wraca o poziom, **Esc** zamyka. Pełna lista jest w zakładce „Słownik”: szukaj po polsku, angielsku, skrócie lub symbolu (polskie znaki nie są wymagane).

## Postępy
Zapis lokalny po każdej zmianie (Windows: `%APPDATA%\pl.bluehour.pianostudio`, macOS: `~/Library/Application Support/pl.bluehour.pianostudio`), plus codzienna kopia w podkatalogu `backups`. Aktualizacja ani odinstalowanie nie usuwa postępów.

**Przeniesienie z Blue Hour 1.3**: w starej wersji (przeglądarka) kliknij „Moje postępy → Eksportuj”, zapisz plik, w nowej wersji „Moje postępy → Wczytaj plik…”. Przed importem robiona jest kopia. Wersja 1.3 nie zapisywała wyników w poszczególnych tonacjach, więc ta historia zaczyna się od nowa.
