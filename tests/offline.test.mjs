import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

test('aplikacja działa bez internetu: brak pobierania zasobów z sieci', () => {
  const dir = new URL('../ui/js/', import.meta.url);
  for (const f of readdirSync(dir)) {
    const src = readFileSync(new URL(f, dir), 'utf8');
    assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|importScripts/.test(src), `${f}: wywołanie sieciowe`);
    // adresy http(s) dozwolone wyłącznie jako linki w oknie pomocy (otwierane na żądanie)
    const urls = src.match(/https?:\/\/[^\s'"`<)]+/g) || [];
    for (const u of urls) assert.ok(f === 'app.js' && /creativecommons\.org/.test(u), `${f}: ${u}`);
  }
  const html = readFileSync(new URL('../ui/index.html', import.meta.url), 'utf8');
  assert.ok(!/https?:\/\//.test(html), 'index.html bez zasobów zewnętrznych');
  const conf = JSON.parse(readFileSync(new URL('../src-tauri/tauri.conf.json', import.meta.url), 'utf8'));
  assert.match(conf.app.security.csp, /default-src 'self'/);
  assert.ok(conf.bundle.resources['../assets/samples/grand/'], 'sample dołączone do instalatora');
});
