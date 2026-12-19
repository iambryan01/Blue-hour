#!/usr/bin/env python3
"""Przygotowanie banku Grand Piano z Salamander Grand Piano V3 (CC BY 3.0, Alexander Holm).

Źródło: pakiety npm @audio-samples/piano-velocity{4,8,12,16} 1.0.5 (OGG 48 kHz stereo,
konwersja Salamander V3 wykonana przez Jana Forsta). Oryginał: archive.org/details/SalamanderGrandPianoV3

Zmiany wprowadzane przez skrypt (wymagane przez CC BY – zapisywane też w CHANGES.txt):
  * wykrycie i usunięcie ciszy na początku (zostawiamy 1 ms przed progiem, atak bez zmian),
  * skrócenie wybrzmienia zależnie od rejestru + 400 ms wyciszenia na końcu,
  * ponowne kodowanie do OGG Vorbis (jakość 0.6).

Użycie: python3 prepare_samples.py <katalog_z_rozpakowanymi_pakietami> <katalog_wyjściowy>
Katalog wejściowy zawiera pliki typu C4v8.ogg (wszystkie warstwy w jednym katalogu).
"""
import sys, os, json
import numpy as np
import soundfile as sf

LAYERS = [4, 8, 12, 16]
NAMES = {'C': 0, 'D#': 3, 'F#': 6, 'A': 9}


def midi_of(name):
    for n in sorted(NAMES, key=len, reverse=True):
        if name.startswith(n):
            return 12 * (int(name[len(n):]) + 1) + NAMES[n]
    raise ValueError(name)


def main(src, dst):
    os.makedirs(dst, exist_ok=True)
    report, manifest = [], []
    for f in sorted(os.listdir(src)):
        if not f.endswith('.ogg'):
            continue
        base, vel = f[:-4].split('v')
        vel = int(vel)
        if vel not in LAYERS:
            continue
        m = midi_of(base)
        x, sr = sf.read(os.path.join(src, f), dtype='float32', always_2d=True)
        mono = np.abs(x).max(axis=1)
        head = mono[: int(0.15 * sr)]
        peak = float(head.max())
        thr = max(1e-3, peak * 0.02)
        idx = int(np.argmax(head >= thr)) if peak > 0 else 0
        start = max(0, idx - int(0.001 * sr))
        # długość wybrzmienia zależna od rejestru (niskie dłużej)
        keep = float(np.clip(13.0 - (m - 21) * 0.13, 3.5, 12.0))
        y = x[start:]
        # obetnij, gdy sygnał trwale spada poniżej -72 dBFS
        env = np.abs(y).max(axis=1)
        quiet = np.where(env > 10 ** (-72 / 20))[0]
        natural = (quiet[-1] / sr + 0.05) if len(quiet) else keep
        dur = min(keep, natural, len(y) / sr)
        n = int(dur * sr)
        y = y[:n].copy()
        fade = min(int(0.4 * sr), n // 3)
        y[n - fade:] *= np.linspace(1, 0, fade, dtype=np.float32)[:, None] ** 2
        out = f'{m:03d}_v{vel:02d}.ogg'
        sf.write(os.path.join(dst, out), y, sr, format='OGG', subtype='VORBIS')
        report.append(f'{f}: usunięto {start / sr * 1000:.2f} ms ciszy, długość {dur:.2f} s')
        manifest.append({'file': out, 'note': m, 'layer': vel})
    manifest.sort(key=lambda e: (e['note'], e['layer']))
    with open(os.path.join(dst, 'manifest.json'), 'w') as fh:
        json.dump({'name': 'Salamander Grand Piano V3 (Blue Hour cut)', 'samplerate': 48000,
                   'layers': LAYERS, 'samples': manifest}, fh, indent=1)
    with open(os.path.join(dst, 'CHANGES.txt'), 'w') as fh:
        fh.write(__doc__ + '\n\nRaport:\n' + '\n'.join(report) + '\n')
    print(len(manifest), 'plików')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
