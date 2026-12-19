#!/usr/bin/env bash
# Instalator Windows x64 budowany krzyżowo na Linuksie (mingw-w64 + NSIS).
# Wymaga: rustup target x86_64-pc-windows-gnu, pakiety mingw-w64 i nsis.
# Na Windows/GitHub Actions używaj workflow .github/workflows/build.yml (cargo tauri build).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
VER=$(grep -m1 '^version' src-tauri/Cargo.toml | cut -d'"' -f2)
T=x86_64-pc-windows-gnu
(cd src-tauri && cargo build --release --target $T)
STAGE="$ROOT/dist/stage-win"
rm -rf "$STAGE" && mkdir -p "$STAGE/samples/grand"
cp "src-tauri/target/$T/release/blue-hour.exe" "$STAGE/"
cp "src-tauri/target/$T/release/WebView2Loader.dll" "$STAGE/"
cp assets/samples/grand/* "$STAGE/samples/grand/"
cp src-tauri/icons/icon.ico "$STAGE/"
# pliki tekstowe z końcami linii CRLF dla Notatnika
sed 's/$/\r/' LICENSES.md > "$STAGE/LICENSES.txt"
sed 's/$/\r/' docs/INSTRUKCJA.md > "$STAGE/INSTRUKCJA.txt"
mkdir -p dist
OUT="$ROOT/dist/Blue-Hour-$VER-Windows-x64-Setup.exe"
makensis -V2 -DSRC="$STAGE" -DOUT="$OUT" installer/windows/bluehour.nsi
( cd dist && sha256sum "$(basename "$OUT")" > "$(basename "$OUT").sha256" )
ls -la "$OUT"
