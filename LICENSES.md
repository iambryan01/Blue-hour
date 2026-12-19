# Blue Hour – Piano Studio 2.0 • licencje i autorstwo

## Fonty interfejsu (dołączone offline, `ui/fonts/`)
- Instrument Sans, Instrument Serif – SIL Open Font License 1.1
- IBM Plex Mono – SIL Open Font License 1.1
Teksty licencji: `ui/fonts/OFL-*.txt`.

## Biblioteki interfejsu
- supabase-js 2.120 (`ui/vendor/supabase.js`) – MIT, © Supabase. Tekst licencji: `ui/vendor/supabase-LICENSE.txt`.

## Kierunek wizualny
Przeprojektowanie interfejsu wykonano według metody „unslop” autorstwa Damira Sokolovsky’ego (@heydamir), licencja CC BY 4.0.
Ikony interfejsu narysowane w stylu lucide (ISC).


## Kod aplikacji
Kod źródłowy Blue Hour (katalogi `engine/`, `src-tauri/`, `ui/`, `scripts/`, `tests/`) – licencja MIT
(właściciel projektu może ją zmienić przed publikacją; projekt nie został opublikowany).

Treści dydaktyczne (lekcje, objaśnienia, słownik, ćwiczenia) pochodzą z prototypu Blue Hour 1.3
i zostały rozszerzone w wersji 2.0. Ćwiczenia są autorskie.

## Brzmienia

### Grand Piano i Soft Piano – Salamander Grand Piano V3
- Autor: **Alexander Holm**
- Licencja: **Creative Commons Uznanie autorstwa 3.0 (CC BY 3.0)** – https://creativecommons.org/licenses/by/3.0/
  (pełny tekst prawny: https://creativecommons.org/licenses/by/3.0/legalcode)
- Źródło oryginału: https://archive.org/details/SalamanderGrandPianoV3
  (licencja potwierdzona na stronie źródłowej oraz w repozytorium https://github.com/sfzinstruments/SalamanderGrandPiano)
- Konwersja do OGG, z której korzystamy: Jan Forst, pakiety npm `@audio-samples/piano-velocity4/8/12/16` 1.0.5
- **Zmiany wprowadzone w Blue Hour** (skrypt `scripts/prepare_samples.py`, raport w `samples/grand/CHANGES.txt`):
  wybór 4 warstw dynamiki z 16, usunięcie ciszy na początku każdego sampla (zostawiony 1 ms przed atakiem),
  skrócenie wybrzmienia zależnie od rejestru z 400 ms wyciszeniem, ponowne kodowanie OGG Vorbis.
- „Soft Piano” to te same sample z filtrem dolnoprzepustowym i łagodniejszą krzywą dynamiki, liczone w silniku.
- Sample nie są objęte licencją MIT kodu – obowiązuje CC BY 3.0 jak wyżej.

### Rhodes, zespół, metronom
Rhodes to **synteza FM** (nie sample elektrycznego pianina). Bas, perkusja, akordy zespołu i metronom – synteza w silniku.
Fortepian syntetyczny gra tylko przez pierwsze sekundy po starcie, zanim sample wczytają się do pamięci.

## Biblioteki
- Tauri 2 (MIT OR Apache-2.0) – okno aplikacji i WebView (Windows: Microsoft Edge WebView2, macOS: WKWebView)
- cpal (Apache-2.0) – CoreAudio, WASAPI, ALSA; midir (MIT) – CoreMIDI, WinMM, ALSA
- wasapi (MIT) – WASAPI w trybie wyłącznym; rtrb (MIT OR Apache-2.0) – bufory pierścieniowe bez blokad
- lewton (MIT OR Apache-2.0) – dekoder Ogg Vorbis
- `WebView2Loader.dll` (Windows) – Microsoft, rozprowadzany zgodnie z licencją WebView2 SDK (BSD-3-Clause)
- ASIO: niewłączone w domyślnych wydaniach (Steinberg ASIO SDK – licencja Steinberg lub GPLv3; patrz RAPORT.md)

Zależności z licencją MPL-2.0 są używane bez modyfikacji; ich kod źródłowy jest dostępny w rejestrze crates.io.

### Pełna lista zależności Rust – Windows x64

**MIT OR Apache-2.0** (118): anyhow 1.0.105, base64 0.23.1, bitflags 2.13.2, block-buffer 0.12.3, camino 1.2.6, cargo-platform 0.3.3, cc 1.15.0, cfg-if 1.0.5, cookie 0.18.4, cpufeatures 0.3.2, crc32fast 1.5.6, crossbeam-channel 0.5.17, crossbeam-utils 0.8.23, crypto-common 0.2.2, dasp_sample 0.11.0, deranged 0.5.9, digest 0.11.3, dirs 7.0.0, dirs-sys 0.5.0, displaydoc 0.2.7, dtoa 1.0.11, dyn-clone 1.0.20, erased-serde 0.4.12, fdeflate 0.3.7, find-msvc-tools 0.1.18, flate2 1.1.11, form_urlencoded 1.2.3, getrandom 0.3.4, getrandom 0.4.4, glob 0.3.4, hashbrown 0.12.3, hashbrown 0.17.2, heck 0.5.0, html5ever 0.40.1, http 1.6.0, hybrid-array 0.4.16, idna 1.1.0, itoa 1.0.19, jsonptr 0.8.2, keyboard-types 0.8.3, lewton 0.10.2, libc 0.2.191, lock_api 0.4.14, log 0.4.35, markup5ever 0.40.0, mime 0.3.18, num-conv 0.2.2, num-integer 0.1.47, num-traits 0.2.19, parking_lot 0.12.5, parking_lot_core 0.9.12, percent-encoding 2.3.2, png 0.18.1, powerfmt 0.2.1, proc-macro2 1.0.107, quote 1.0.47, regex 1.13.2, regex-automata 0.4.19, regex-syntax 0.8.12, rtrb 0.3.6, rustc_version 0.4.1, scopeguard 1.2.0, semver 1.0.28, serde 1.0.230, serde-untagged 0.1.9, serde_core 1.0.230, serde_derive 1.0.230, serde_derive_internals 0.29.1, serde_json 1.0.157, serde_repr 0.1.21, serde_spanned 1.1.3, serde_with 3.25.0, serde_with_macros 3.25.0, serialize-to-javascript 0.1.2, serialize-to-javascript-impl 0.1.2, servo_arc 0.5.0, sha2 0.11.3, shlex 2.0.1, siphasher 1.0.5, smallvec 1.16.7, socket2 0.6.7, stable_deref_trait 1.2.1, string_cache 0.11.0, string_cache_codegen 0.11.2, syn 2.0.119, syn 3.0.10, tendril 0.5.1, thiserror 2.0.21, thiserror-impl 2.0.21, time 0.3.55, time-core 0.1.9, time-macros 0.2.32, toml 1.2.3+spec-1.1.0, toml_datetime 1.1.3+spec-1.1.0, toml_parser 1.1.7+spec-1.1.0, toml_writer 1.2.0+spec-1.1.0, tray-icon 0.27.0, typeid 1.0.3, typenum 1.20.1, unicode-segmentation 1.14.0, url 2.5.9, web-time 1.1.0, web_atoms 0.3.0, windows 0.62.2, windows-collections 0.3.2, windows-core 0.62.2, windows-future 0.3.2, windows-implement 0.60.2, windows-interface 0.59.3, windows-link 0.101.0, windows-link 0.2.1, windows-numerics 0.3.1, windows-result 0.4.1, windows-strings 0.5.1, windows-sys 0.101.0, windows-sys 0.61.2, windows-threading 0.2.1, windows-version 0.1.7

**MIT** (38): bytes 1.12.2, cargo_metadata 0.23.1, cfb 0.14.0, darling 0.24.1, darling_core 0.24.1, darling_macro 0.24.1, derive_more 2.1.1, derive_more-impl 2.1.1, dom_query 0.30.0, embed-resource 3.0.12, ico 0.6.0, infer 0.22.0, midir 0.11.2, mio 1.2.6, new_debug_unreachable 1.0.6, phf 0.14.0, phf_codegen 0.14.0, phf_generator 0.14.0, phf_macros 0.14.0, phf_shared 0.14.0, plist 1.10.5, precomputed-hash 0.1.1, quick-xml 0.42.0, rfd 0.18.0, schemars 0.8.22, schemars_derive 0.8.22, simd-adler32 0.3.10, strsim 0.11.1, synstructure 0.14.0, tauri-winres 0.3.7, tokio 1.54.2, urlpattern 0.6.0, wasapi 0.28.0, webview2-com 0.39.1, webview2-com-macros 0.8.1, webview2-com-sys 0.39.1, winnow 1.0.5, zmij 1.0.23

**Apache-2.0 OR MIT** (29): autocfg 1.5.2, bit-set 0.11.1, bit-vec 0.10.2, cargo_toml 1.0.1, const-oid 0.10.3, ctor 1.0.15, equivalent 1.0.3, fastrand 2.5.0, idna_adapter 1.2.2, indexmap 1.9.3, indexmap 2.15.0, muda 0.22.3, pin-project-lite 0.2.19, rustc-hash 2.1.5, tauri 2.13.1, tauri-build 2.8.1, tauri-codegen 2.8.1, tauri-macros 2.8.1, tauri-plugin 2.8.1, tauri-plugin-dialog 2.9.0, tauri-plugin-fs 2.8.0, tauri-runtime 2.13.1, tauri-runtime-wry 2.14.0, tauri-utils 2.11.1, utf8_iter 1.1.0, utf_types 1.0.0, uuid 1.29.3, window-vibrancy 0.8.1, wry 0.58.2

**Unicode-3.0** (18): icu_collections 2.4.0, icu_locale_core 2.4.0, icu_normalizer 2.4.0, icu_normalizer_data 2.4.0, icu_properties 2.4.0, icu_properties_data 2.4.0, icu_provider 2.4.0, litemap 0.8.3, potential_utf 0.1.6, tinystr 0.8.5, writeable 0.6.4, yoke 0.8.4, yoke-derive 0.8.4, zerofrom 0.1.8, zerofrom-derive 0.1.8, zerotrie 0.2.5, zerovec 0.11.9, zerovec-derive 0.11.7

**MPL-2.0** (6): audio_thread_priority 0.35.1, cssparser 0.38.0, cssparser-macros 0.7.1, dtoa-short 0.3.5, option-ext 0.2.0, selectors 0.41.0

**Unlicense OR MIT** (4): aho-corasick 1.1.5, byteorder 1.5.1, memchr 2.8.4, winapi-util 0.1.11

**BSD-3-Clause** (3): alloc-no-stdlib 3.0.0, alloc-stdlib 0.3.0, ogg 0.8.0

**MIT/Apache-2.0** (3): ident_case 1.0.1, json-patch 5.0.0, version_check 0.9.5

**Apache-2.0** (2): cpal 0.18.2, tao 0.38.0

**Zlib** (2): foldhash 0.2.0, zlib-rs 0.6.10

**MIT OR Zlib OR Apache-2.0** (2): miniz_oxide 0.8.9, miniz_oxide 0.9.1

**MIT OR Apache-2.0 OR Zlib** (2): raw-window-handle 0.6.2, static_vcruntime 3.0.0

**Unlicense/MIT** (2): same-file 1.0.6, walkdir 2.5.1

**0BSD OR MIT OR Apache-2.0** (1): adler2 2.0.1

**BSD-3-Clause AND MIT** (1): brotli 9.1.6

**BSD-3-Clause/MIT** (1): brotli-decompressor 6.4.2

**Apache-2.0 AND MIT** (1): dpi 0.1.2

**CC0-1.0 OR MIT-0 OR Apache-2.0** (1): dunce 1.0.5

**Apache-2.0 / MIT** (1): fnv 1.0.7

**Zlib OR Apache-2.0 OR MIT** (1): tinyvec 1.13.3

**(MIT OR Apache-2.0) AND Unicode-3.0** (1): unicode-ident 1.0.27


### Pełna lista zależności Rust – macOS (Apple Silicon; Intel – analogicznie)

**MIT OR Apache-2.0** (107): anyhow 1.0.105, base64 0.21.7, base64 0.23.1, bitflags 2.13.2, block-buffer 0.12.3, camino 1.2.6, cargo-platform 0.3.3, cc 1.15.0, cfg-if 1.0.5, cookie 0.18.4, core-foundation 0.10.1, core-foundation-sys 0.8.7, core-graphics 0.25.0, core-graphics-types 0.2.0, cpufeatures 0.3.2, crc32fast 1.5.6, crossbeam-channel 0.5.17, crossbeam-utils 0.8.23, crypto-common 0.2.2, dasp_sample 0.11.0, deranged 0.5.9, digest 0.11.3, dirs 7.0.0, dirs-sys 0.5.0, displaydoc 0.2.7, dtoa 1.0.11, dyn-clone 1.0.20, embed_plist 1.2.2, erased-serde 0.4.12, fdeflate 0.3.7, find-msvc-tools 0.1.18, flate2 1.1.11, form_urlencoded 1.2.3, getrandom 0.3.4, getrandom 0.4.4, glob 0.3.4, hashbrown 0.12.3, hashbrown 0.17.2, heck 0.5.0, html5ever 0.40.1, http 1.6.0, hybrid-array 0.4.16, idna 1.1.0, itoa 1.0.19, jsonptr 0.8.2, keyboard-types 0.8.3, lewton 0.10.2, libc 0.2.191, lock_api 0.4.14, log 0.4.35, markup5ever 0.40.0, mime 0.3.18, num-conv 0.2.2, parking_lot 0.12.5, parking_lot_core 0.9.12, percent-encoding 2.3.2, png 0.18.1, powerfmt 0.2.1, proc-macro2 1.0.107, quote 1.0.47, regex 1.13.2, regex-automata 0.4.19, regex-syntax 0.8.12, rtrb 0.3.6, rustc_version 0.4.1, scopeguard 1.2.0, semver 1.0.28, serde 1.0.230, serde-untagged 0.1.9, serde_core 1.0.230, serde_derive 1.0.230, serde_derive_internals 0.29.1, serde_json 1.0.157, serde_repr 0.1.21, serde_spanned 1.1.3, serde_with 3.25.0, serde_with_macros 3.25.0, serialize-to-javascript 0.1.2, serialize-to-javascript-impl 0.1.2, servo_arc 0.5.0, sha2 0.11.3, shlex 2.0.1, siphasher 1.0.5, smallvec 1.16.7, socket2 0.6.7, stable_deref_trait 1.2.1, string_cache 0.11.0, string_cache_codegen 0.11.2, swift-rs 1.0.9, syn 2.0.119, syn 3.0.10, tendril 0.5.1, thiserror 2.0.21, thiserror-impl 2.0.21, time 0.3.55, time-core 0.1.9, time-macros 0.2.32, toml 1.2.3+spec-1.1.0, toml_datetime 1.1.3+spec-1.1.0, toml_parser 1.1.7+spec-1.1.0, toml_writer 1.2.0+spec-1.1.0, tray-icon 0.27.0, typeid 1.0.3, typenum 1.20.1, url 2.5.9, web-time 1.1.0, web_atoms 0.3.0

**MIT** (40): block2 0.6.2, bytes 1.12.2, cargo_metadata 0.23.1, cfb 0.14.0, coremidi 0.9.2, coremidi-sys 3.2.1, darling 0.24.1, darling_core 0.24.1, darling_macro 0.24.1, derive_more 2.1.1, derive_more-impl 2.1.1, dom_query 0.30.0, embed-resource 3.0.12, ico 0.6.0, infer 0.22.0, midir 0.11.2, mio 1.2.6, new_debug_unreachable 1.0.6, objc2 0.6.5, objc2-encode 4.1.0, objc2-foundation 0.3.2, phf 0.14.0, phf_codegen 0.14.0, phf_generator 0.14.0, phf_macros 0.14.0, phf_shared 0.14.0, plist 1.10.5, precomputed-hash 0.1.1, quick-xml 0.42.0, rfd 0.18.0, schemars 0.8.22, schemars_derive 0.8.22, simd-adler32 0.3.10, strsim 0.11.1, synstructure 0.14.0, tauri-winres 0.3.7, tokio 1.54.2, urlpattern 0.6.0, winnow 1.0.5, zmij 1.0.23

**Apache-2.0 OR MIT** (29): autocfg 1.5.2, bit-set 0.11.1, bit-vec 0.10.2, cargo_toml 1.0.1, const-oid 0.10.3, ctor 1.0.15, equivalent 1.0.3, fastrand 2.5.0, idna_adapter 1.2.2, indexmap 1.9.3, indexmap 2.15.0, muda 0.22.3, pin-project-lite 0.2.19, rustc-hash 2.1.5, tauri 2.13.1, tauri-build 2.8.1, tauri-codegen 2.8.1, tauri-macros 2.8.1, tauri-plugin 2.8.1, tauri-plugin-dialog 2.9.0, tauri-plugin-fs 2.8.0, tauri-runtime 2.13.1, tauri-runtime-wry 2.14.0, tauri-utils 2.11.1, utf8_iter 1.1.0, utf_types 1.0.0, uuid 1.29.3, window-vibrancy 0.8.1, wry 0.58.2

**Unicode-3.0** (18): icu_collections 2.4.0, icu_locale_core 2.4.0, icu_normalizer 2.4.0, icu_normalizer_data 2.4.0, icu_properties 2.4.0, icu_properties_data 2.4.0, icu_provider 2.4.0, litemap 0.8.3, potential_utf 0.1.6, tinystr 0.8.5, writeable 0.6.4, yoke 0.8.4, yoke-derive 0.8.4, zerofrom 0.1.8, zerofrom-derive 0.1.8, zerotrie 0.2.5, zerovec 0.11.9, zerovec-derive 0.11.7

**Zlib OR Apache-2.0 OR MIT** (13): dispatch2 0.3.1, objc2-app-kit 0.3.2, objc2-audio-toolbox 0.3.2, objc2-core-audio 0.3.2, objc2-core-audio-types 0.3.2, objc2-core-foundation 0.3.2, objc2-core-graphics 0.3.2, objc2-exception-helper 0.1.1, objc2-io-surface 0.3.2, objc2-quartz-core 0.3.2, objc2-uniform-type-identifiers 0.3.2, objc2-web-kit 0.3.2, tinyvec 1.13.3

**MIT/Apache-2.0** (7): coreaudio-rs 0.14.2, foreign-types 0.5.0, foreign-types-macros 0.2.4, foreign-types-shared 0.3.1, ident_case 1.0.1, json-patch 5.0.0, version_check 0.9.5

**MPL-2.0** (5): cssparser 0.38.0, cssparser-macros 0.7.1, dtoa-short 0.3.5, option-ext 0.2.0, selectors 0.41.0

**Unlicense OR MIT** (3): aho-corasick 1.1.5, byteorder 1.5.1, memchr 2.8.4

**BSD-3-Clause** (3): alloc-no-stdlib 3.0.0, alloc-stdlib 0.3.0, ogg 0.8.0

**Apache-2.0** (2): cpal 0.18.2, tao 0.38.0

**Zlib** (2): foldhash 0.2.0, zlib-rs 0.6.10

**MIT OR Zlib OR Apache-2.0** (2): miniz_oxide 0.8.9, miniz_oxide 0.9.1

**MIT OR Apache-2.0 OR Zlib** (2): raw-window-handle 0.6.2, static_vcruntime 3.0.0

**Unlicense/MIT** (2): same-file 1.0.6, walkdir 2.5.1

**0BSD OR MIT OR Apache-2.0** (1): adler2 2.0.1

**BSD-3-Clause AND MIT** (1): brotli 9.1.6

**BSD-3-Clause/MIT** (1): brotli-decompressor 6.4.2

**Apache-2.0 AND MIT** (1): dpi 0.1.2

**CC0-1.0 OR MIT-0 OR Apache-2.0** (1): dunce 1.0.5

**Apache-2.0 / MIT** (1): fnv 1.0.7

**BSD-2-Clause OR MIT OR Apache-2.0** (1): mach2 0.6.0

**(MIT OR Apache-2.0) AND Unicode-3.0** (1): unicode-ident 1.0.27

