#!/usr/bin/env python3
"""Generuje listę licencji zależności Rust (cargo metadata) do LICENSES.md."""
import json, subprocess, sys, collections
meta = json.loads(subprocess.check_output(['cargo', 'metadata', '--format-version', '1', '--manifest-path', 'src-tauri/Cargo.toml', '--filter-platform', sys.argv[1] if len(sys.argv) > 1 else 'x86_64-pc-windows-gnu']))
ids = {n['id'] for n in meta['resolve']['nodes']}
by = collections.defaultdict(list)
for p in meta['packages']:
    if p['id'] in ids and p['name'] not in ('blue-hour', 'bluehour-engine'):
        by[p.get('license') or 'brak w metadanych'].append(f"{p['name']} {p['version']}")
for lic in sorted(by, key=lambda l: -len(by[l])):
    print(f"\n**{lic}** ({len(by[lic])}): " + ', '.join(sorted(by[lic])))
