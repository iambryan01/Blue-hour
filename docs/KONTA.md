# Konta i synchronizacja – uruchomienie

**Stan (2.4):** projekt `blue-hour` (https://fvioyzhkjabwqzxozowu.supabase.co) działa, tabele i reguły są wgrane, adres i klucz publiczny są w `ui/js/cloud-config.js`. Kroki poniżej opisują konfigurację od zera (np. dla własnej kopii).

Aplikacja działa bez kont (tryb gościa, postęp tylko na danym komputerze). Żeby włączyć konta i synchronizację między komputerami, potrzebny jest darmowy projekt Supabase. Poniżej są **tylko te kroki, których nie da się wykonać bez Twojego konta**. Cała reszta (tabele, reguły dostępu, logika synchronizacji, logowanie w aplikacji) jest gotowa w repozytorium.

## 1. Projekt Supabase (ok. 5 minut, plan darmowy)

1. Załóż konto na <https://supabase.com> (można przez GitHub) i utwórz projekt **bluehour**. Region: Frankfurt (eu-central-1). Zapisz hasło do bazy w menedżerze haseł – aplikacja go nie potrzebuje.
2. **SQL Editor → New query** → wklej całą zawartość pliku `supabase/migrations/20261219000000_progress.sql` → **Run**. Powstaną: tabela `progress` (jeden zapis na konto), `progress_history` (30 ostatnich wersji), reguły Row Level Security i funkcje `save_progress` oraz `delete_my_account`.
3. **Authentication → Sign In / Providers → Email**: włączone (domyślnie). Zostaw „Confirm email” włączone.
4. **Authentication → Emails**: w szablonach **Confirm signup** i **Reset Password** dopisz linię `<p>Twój kod: <b>{{ .Token }}</b></p>`. Aplikacja potwierdza konto i odzyskuje hasło kodem, bez otwierania linku.
5. **Authentication → URL Configuration → Redirect URLs**: dodaj cztery adresy (logowanie Google w aplikacji desktopowej):
   `http://127.0.0.1:53682/callback`, `http://127.0.0.1:53683/callback`, `http://127.0.0.1:53684/callback`, `http://127.0.0.1:53685/callback`.
6. **Project Settings → API**: skopiuj **Project URL** i klucz **anon / publishable**.

**Nigdy nie kopiuj do aplikacji ani nie wysyłaj nikomu klucza `service_role` / `secret`.** Klucz anon jest jawny z założenia – dane chronią reguły RLS (każde konto widzi tylko swój wiersz).

## 2. Wpisanie adresu do aplikacji

W pliku `ui/js/cloud-config.js` wpisz:

```js
export const CLOUD = {
  url: 'https://TWOJ-PROJEKT.supabase.co',
  anonKey: 'eyJ… albo sb_publishable_…',
};
```

Potem zbuduj aplikację (wypchnięcie na gałąź `main` uruchamia budowanie w GitHub Actions). Możesz też po prostu wysłać mi Project URL i klucz anon – wpiszę je i zbuduję instalatory.

## 3. Logowanie przez Google (opcjonalnie, ok. 10 minut)

1. <https://console.cloud.google.com> → nowy projekt → **APIs & Services → OAuth consent screen**: typ „External”, nazwa „Blue Hour”, Twój e-mail. Na etapie testów dodaj siebie jako „Test user”.
2. **Credentials → Create credentials → OAuth client ID** → typ **Web application**. W „Authorized redirect URIs” wpisz adres z Supabase: **Authentication → Sign In / Providers → Google → Callback URL** (wygląda jak `https://TWOJ-PROJEKT.supabase.co/auth/v1/callback`).
3. Skopiuj **Client ID** i **Client secret** do Supabase: **Authentication → Sign In / Providers → Google → Enable**. Sekret zostaje w Supabase – aplikacja go nie dostaje.

## Jak to działa

- Każda zmiana postępu zapisuje się najpierw lokalnie (plik w katalogu aplikacji), a po ok. 2,5 s – w tle – w chmurze. Bez przycisku „Zapisz”. Dodatkowo co minutę i przy powrocie internetu.
- Zapis w chmurze jest warunkowy (numer wersji). Gdy dwa komputery zapisują naraz, aplikacja łączy oba zapisy: zaliczenia się sumują, liczniki biorą maksimum (bez podwójnego naliczania), miejsce nauki i preferencje – nowszy wpis wygrywa. Szczegóły: `ui/js/merge.js`.
- Postęp jest zapisany po trwałych kluczach lekcji (np. `pr-251`), nie po numerach – dodanie lekcji w środku programu nie przesuwa postępu.
- Na jednym komputerze każde konto ma osobny zapis, a gość swój. Po pierwszym zalogowaniu aplikacja proponuje przeniesienie postępu gościa na konto.
- Nie są synchronizowane ustawienia zależne od komputera: urządzenie audio i MIDI, bufor i opóźnienie, rozmiar klawiatury, głośności.
- Usunięcie konta (Profil → Usuń konto, po wpisaniu „USUŃ”) kasuje konto i dane w chmurze; postęp zostaje na komputerze jako zapis gościa.

## Testy

- `sh tests/sql/run.sh` – migracja na lokalnym PostgreSQL 16 z rolami jak w Supabase: reguły RLS (drugie konto nie widzi i nie zmieni cudzych danych, anon nie ma dostępu), zapis warunkowy, historia wersji, usunięcie konta.
- `node --test tests/sync.test.mjs` – algorytm synchronizacji z serwerem o semantyce `save_progress` (symulacja): scenariusz A → B → A, praca offline na dwóch komputerach, konflikt w trakcie zapisu, stara karta, brak podwójnego naliczania.
- `python3 tests/ui/accounts_flow.py` – interfejs z podstawionym klientem Supabase (symulacja serwera): migracja gościa, „Kontynuuj naukę” po odświeżeniu i na drugim komputerze, offline, dwa konta na jednym komputerze, wylogowanie.

Test z prawdziwym projektem Supabase w chmurze wymaga kroków 1–2 powyżej.
