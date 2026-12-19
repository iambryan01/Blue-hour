import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const files = dir => readdirSync(dir).flatMap(f => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : [p]; });

test('nauka działa bez internetu: kod kursu nie pobiera niczego z sieci', () => {
  const dir = fileURLToPath(new URL('../ui/js/', import.meta.url));
  for (const f of files(dir).filter(p => p.endsWith('.js'))) {
    const src = readFileSync(f, 'utf8');
    const name = f.slice(dir.length);
    assert.ok(!/\bfetch\s*\(|XMLHttpRequest|WebSocket|importScripts/.test(src), `${name}: bezpośrednie wywołanie sieciowe`);
    // adresy http(s): tylko link do licencji w oknie pomocy i adres zwrotny logowania na 127.0.0.1
    const urls = src.match(/https?:\/\/[^\s'"`<)]+/g) || [];
    for (const u of urls) assert.ok((name === 'app.js' && /creativecommons\.org/.test(u)) || (name === 'sync.js' && /^http:\/\/127\.0\.0\.1/.test(u)), `${name}: ${u}`);
  }
  // sieć jest używana wyłącznie przez klienta kont (vendor/supabase.js) i tylko po zalogowaniu
  const sync = readFileSync(new URL('../ui/js/sync.js', import.meta.url), 'utf8');
  assert.match(sync, /if \(!cloud\.client \|\| !cloud\.user\) return/);
  const html = readFileSync(new URL('../ui/index.html', import.meta.url), 'utf8');
  assert.ok(!/https?:\/\//.test(html), 'index.html bez zasobów zewnętrznych');
  const conf = JSON.parse(readFileSync(new URL('../src-tauri/tauri.conf.json', import.meta.url), 'utf8'));
  assert.match(conf.app.security.csp, /default-src 'self'/);
  assert.match(conf.app.security.csp, /connect-src 'self' ipc: http:\/\/ipc\.localhost https:\/\/\*\.supabase\.co/, 'połączenia tylko do Supabase');
  assert.ok(conf.bundle.resources['../assets/samples/grand/'], 'sample dołączone do instalatora');
});

test('w kodzie aplikacji nie ma kluczy serwerowych', () => {
  const dir = fileURLToPath(new URL('../ui/', import.meta.url));
  for (const f of files(dir).filter(p => /\.(js|html)$/.test(p) && !p.includes('vendor'))) {
    const src = readFileSync(f, 'utf8');
    assert.ok(!/service_role|sb_secret_/.test(src.replace(/NIGDY nie wpisuj tu[^\n]*/g, '').replace(/klucza service_role[^\n]*/g, '')), `${f}: klucz serwerowy`);
  }
});
