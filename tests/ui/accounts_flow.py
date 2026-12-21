"""Konta i synchronizacja w interfejsie – SYMULACJA serwera.
Dwa niezależne konteksty przeglądarki (osobna pamięć lokalna = dwa komputery) i wspólny serwer testowy
w Pythonie z semantyką funkcji SQL save_progress. Klient Supabase jest podstawiony (window.supabase),
więc test sprawdza aplikację: przełączanie kont, migrację gościa, „Kontynuuj naukę”, odświeżenie,
wylogowanie. Prawdziwą bazę i reguły RLS sprawdza tests/sql/run.sh.
Uruchom: python3 tests/ui/accounts_flow.py [url] [katalog_zrzutów]"""
import asyncio, sys, json
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/index.html?notour&nogate'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp'
results = []
def check(name, cond, info=''):
    results.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ') + name + (' – ' + str(info) if info else ''))

USERS = {'brajan@test.pl': {'id': 'u-brajan', 'password': 'tajnehaslo1', 'name': 'Brajan'}, 'ola@test.pl': {'id': 'u-ola', 'password': 'innehaslo22', 'name': 'Ola'}}
ROWS = {}  # user_id → {doc, version}
ONLINE = {'value': True}

def server(source, op, arg):
    uid = arg.get('uid')
    if op == 'signin':
        u = USERS.get(arg['email'])
        if not u or u['password'] != arg['password']: return {'error': 'Invalid login credentials'}
        return {'user': {'id': u['id'], 'email': arg['email'], 'user_metadata': {'name': u['name']}}}
    if not ONLINE['value']: return {'error': 'Failed to fetch'}
    if op == 'pull':
        r = ROWS.get(uid); return {'data': ({'doc': r['doc'], 'version': r['version'], 'updated_at': 'x'} if r else None)}
    if op == 'save':
        r = ROWS.setdefault(uid, {'doc': {}, 'version': 0})
        if r['version'] != arg['base']: return {'data': [{'ok': False, 'version': r['version'], 'doc': r['doc']}]}
        r['doc'] = arg['doc']; r['version'] += 1
        return {'data': [{'ok': True, 'version': r['version'], 'doc': None}]}
    if op == 'delete':
        ROWS.pop(uid, None); return {'data': None}
    return {'error': 'nieznana operacja'}

FAKE = r"""
window.BH_CLOUD = { url: 'https://test.supabase.co', anonKey: 'test-anon' };
(() => {
  const cbs = [];
  let session = JSON.parse(localStorage.getItem('bh-auth') || 'null');
  const emit = (ev) => cbs.forEach(cb => cb(ev, session));
  const call = (op, arg) => window.bhServer(op, arg);
  const client = {
    auth: {
      onAuthStateChange(cb) { cbs.push(cb); setTimeout(() => cb('INITIAL_SESSION', session), 0); return { data: { subscription: { unsubscribe() {} } } }; },
      async getSession() { session = JSON.parse(localStorage.getItem('bh-auth') || 'null'); return { data: { session } }; },
      async signInWithPassword({ email, password }) {
        const r = await call('signin', { email, password });
        if (r.error) return { error: { message: r.error } };
        session = { user: r.user }; localStorage.setItem('bh-auth', JSON.stringify(session)); emit('SIGNED_IN'); return { data: { session } };
      },
      async signOut() { session = null; localStorage.removeItem('bh-auth'); emit('SIGNED_OUT'); return {}; },
      async signUp() { return { error: { message: 'nie w teście' } }; },
      async updateUser({ data }) { if (data?.name) session.user.user_metadata.name = data.name; return {}; },
      async resetPasswordForEmail() { return {}; }, async verifyOtp() { return {}; },
      async exchangeCodeForSession() { return {}; }, async signInWithOAuth() { return { data: { url: 'https://example.invalid' } }; },
    },
    from() { return { select() { return { eq() { return { async maybeSingle() { await new Promise(r => setTimeout(r, window.__pullDelay || 0)); const r = await call('pull', { uid: session.user.id }); return r.error ? { error: { message: r.error } } : { data: r.data }; } }; } }; } }; },
    async rpc(name, args) {
      if (name === 'save_progress') { const r = await call('save', { uid: session.user.id, doc: args.p_doc, base: args.p_base }); return r.error ? { error: { message: r.error } } : { data: r.data }; }
      if (name === 'delete_my_account') { await call('delete', { uid: session.user.id }); return {}; }
      return { error: { message: 'brak' } };
    },
  };
  // vendor/supabase.js ładuje się po tym skrypcie – podstawiony klient ma pierwszeństwo
  const fake = { createClient: () => client };
  Object.defineProperty(window, 'supabase', { get: () => fake, set: () => {}, configurable: false });
})();
"""

async def new_device(b, name):
    ctx = await b.new_context(viewport={'width': 1366, 'height': 768})
    await ctx.expose_binding('bhServer', lambda source, op, arg: server(source, op, arg))
    await ctx.add_init_script(FAKE)
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL)
    await pg.wait_for_timeout(700)
    return ctx, pg, errs

async def login(pg, email, pw):
    await pg.click('#accountBtn'); await pg.wait_for_timeout(200)
    await pg.fill('#aEmail', email); await pg.fill('#aPass', pw)
    await pg.click('[data-acc="doLogin"]'); await pg.wait_for_timeout(900)

async def complete(pg, key):
    await pg.evaluate("""async (key) => {
      const C = await import('./js/course.js'); const { BY_KEY } = await import('./js/lessons.js');
      const p = blueHourTest.progress(); const id = BY_KEY.get(key).id;
      for (const phase of ['guided', 'memory', 'transpose']) C.recordAttempt(p, id, { phase, key: phase === 'transpose' ? 7 : 0, ok: true, hints: phase === 'guided' });
      blueHourTest.setProgressForTest(p);
    }""", key)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        # ── komputer A: gość uczy się, potem zakłada konto ──
        ctxA, A, errA = await new_device(b, 'A')
        await A.evaluate('localStorage.clear()'); await A.reload(); await A.wait_for_timeout(700)
        await A.click('button[data-lv="0"]'); await A.wait_for_timeout(300)
        for k in ['start-keys', 'start-names']: await complete(A, k)
        await A.wait_for_timeout(600)
        await login(A, 'brajan@test.pl', 'tajnehaslo1')
        mig = await A.is_visible('#migYes')
        check('Pierwsze logowanie: propozycja przeniesienia postępu gościa', mig)
        await A.screenshot(path=f'{OUT}/acc-01-migracja.png')
        await A.click('#migYes'); await A.wait_for_timeout(1200)
        badge = await A.inner_text('#accountBtn')
        check('Po zalogowaniu: imię w pasku i status synchronizacji', 'Brajan' in badge, badge)
        doc = ROWS.get('u-brajan', {}).get('doc', {})
        check('Postęp gościa trafił na konto w chmurze', doc.get('lessons', {}).get('start-names', {}).get('done'), list(doc.get('lessons', {}).keys())[:4])
        # lekcja 3: zaczynamy ćwiczenie, robimy 2 kroki
        await complete(A, 'start-octave')
        lid = await A.evaluate("blueHourTest.lessonByKey('start-half')")
        await A.evaluate(f"blueHourTest.openLesson({lid}, {{force:true}})")
        await A.click('.stages [data-s="exercise"]'); await A.wait_for_timeout(200)
        for n in [60, 61]:
            await A.evaluate(f"blueHourTest.midi({n}, true)"); await A.wait_for_timeout(80); await A.evaluate(f"blueHourTest.midi({n}, false)"); await A.wait_for_timeout(120)
        stA = await A.evaluate("blueHourTest.state()")
        check('Komputer A: ćwiczenie lekcji „Półton” w toku (krok 3 z 6)', stA['stage'] == 'exercise' and stA['pos'] == 2, stA)
        await A.wait_for_timeout(3500)  # grupowanie zmian i wysyłka w tle
        pos = ROWS['u-brajan']['doc'].get('pos', {})
        check('Miejsce nauki zapisane automatycznie w chmurze (bez przycisku „Zapisz”)', pos.get('key') == 'start-half' and pos.get('step') == 2, pos)
        # odświeżenie strony
        await A.reload(); await A.wait_for_timeout(1000)
        home = await A.inner_text('#main')
        check('Odświeżenie: ekran startowy „Kontynuuj naukę” z właściwą lekcją i krokiem', 'Kontynuuj naukę' in home and 'Półton' in home and 'krok 3 z 6' in home, home[:200])
        await A.screenshot(path=f'{OUT}/acc-02-kontynuuj.png')
        await ctxA.close()  # „zamykam aplikację”

        # ── komputer B: logowanie, ten sam postęp, kontynuacja od właściwego kroku ──
        ctxB, B, errB = await new_device(b, 'B')
        await B.evaluate('localStorage.clear()'); await B.reload(); await B.wait_for_timeout(700)
        if await B.is_visible('button[data-lv="0"]'): await B.click('button[data-lv="0"]'); await B.wait_for_timeout(200)
        await login(B, 'brajan@test.pl', 'tajnehaslo1')
        if await B.is_visible('#migYes'): await B.click('#migNo'); await B.wait_for_timeout(800)
        await B.wait_for_timeout(800)
        await B.click('#nav button[data-view="home"]'); await B.wait_for_timeout(300)
        hb = await B.inner_text('#main')
        check('Komputer B: identyczny postęp i propozycja kontynuacji', 'Półton' in hb and 'krok 3 z 6' in hb and '3/' in hb.replace(' ', ''), hb[:200])
        await B.click('[data-act="continue"]'); await B.wait_for_timeout(400)
        stB = await B.evaluate("blueHourTest.state()")
        check('Komputer B: „Kontynuuj naukę” otwiera ćwiczenie od 3. kroku', stB['stage'] == 'exercise' and stB['pos'] == 2, stB)
        # kończymy lekcję na B
        await B.evaluate("""async () => { const s = ms => new Promise(r => setTimeout(r, ms));
          for (const n of [62, 64, 65]) { blueHourTest.midi(n, true); await s(60); blueHourTest.midi(n, false); await s(100); } }""")
        await B.wait_for_timeout(300)
        await complete(B, 'start-half')
        await B.wait_for_timeout(3500)
        check('Komputer B: ukończona lekcja wysłana do chmury', ROWS['u-brajan']['doc']['lessons']['start-half']['done'])
        await B.screenshot(path=f'{OUT}/acc-03-komputer-b.png')

        # ── powrót na komputer A ──
        ctxA2, A2, errA2 = await new_device(b, 'A')  # świeży kontekst bez pamięci = powrót po zamknięciu
        await A2.evaluate('localStorage.clear()'); await A2.reload(); await A2.wait_for_timeout(600)
        if await A2.is_visible('button[data-lv="0"]'): await A2.click('button[data-lv="0"]'); await A2.wait_for_timeout(200)
        await login(A2, 'brajan@test.pl', 'tajnehaslo1')
        if await A2.is_visible('#migYes'): await A2.click('#migNo'); await A2.wait_for_timeout(800)
        await A2.wait_for_timeout(600)
        done = await A2.evaluate("blueHourTest.progress().lessons['start-half']?.done")
        check('Komputer A: widzi postęp zaktualizowany na komputerze B', done)

        # ── utrata internetu i powrót ──
        ONLINE['value'] = False
        await A2.evaluate("window.dispatchEvent(new Event('offline'))")
        await complete(A2, 'start-acc'); await A2.wait_for_timeout(3500)
        badge = await A2.get_attribute('#accountBtn', 'title')
        check('Offline: nauka działa, status „Tryb offline – zapisano lokalnie”', 'offline' in (badge or '').lower(), badge)
        check('Offline: chmura jeszcze nie ma nowej lekcji', not ROWS['u-brajan']['doc']['lessons'].get('start-acc'))
        ONLINE['value'] = True
        await A2.evaluate("window.dispatchEvent(new Event('online'))"); await A2.wait_for_timeout(1500)
        check('Po powrocie internetu: zmiany wysłane automatycznie', ROWS['u-brajan']['doc']['lessons'].get('start-acc', {}).get('done'))

        # ── drugie konto na tym samym komputerze ──
        await A2.click('#accountBtn'); await A2.wait_for_timeout(300)
        await A2.click('[data-act="pfLogout"]'); await A2.wait_for_timeout(800)
        guest_done = await A2.evaluate("Object.keys(blueHourTest.progress().lessons).filter(k => blueHourTest.progress().lessons[k].done).length")
        await login(A2, 'ola@test.pl', 'innehaslo22')
        if await A2.is_visible('#migNo'): await A2.click('#migNo'); await A2.wait_for_timeout(800)
        ola = await A2.evaluate("Object.keys(blueHourTest.progress().lessons).filter(k => blueHourTest.progress().lessons[k].done)")
        check('Drugie konto na tym samym komputerze nie widzi postępu pierwszego', len(ola) == 0, ola)
        await complete(A2, 'start-keys'); await A2.wait_for_timeout(3500)
        check('Dane kont w chmurze rozdzielone', 'start-half' not in ROWS.get('u-ola', {}).get('doc', {}).get('lessons', {}) and ROWS['u-brajan']['doc']['lessons']['start-half']['done'])
        await A2.click('#accountBtn'); await A2.wait_for_timeout(300)
        await A2.screenshot(path=f'{OUT}/acc-04-profil.png')
        await A2.click('[data-act="pfLogout"]'); await A2.wait_for_timeout(600)
        await login(A2, 'brajan@test.pl', 'tajnehaslo1'); await A2.wait_for_timeout(800)
        back = await A2.evaluate("blueHourTest.progress().lessons['start-half']?.done")
        check('Wylogowanie i ponowne zalogowanie: postęp pierwszego konta wraca', back)
        # MIDI podczas synchronizacji: ocena nut nie czeka na sieć
        t = await A2.evaluate("""async () => { const t0 = performance.now(); for (let i = 0; i < 50; i++) { blueHourTest.midi(60, true); blueHourTest.midi(60, false); } return performance.now() - t0; }""")
        check('Synchronizacja nie blokuje obsługi MIDI (50 nut < 50 ms w wątku interfejsu)', t < 50, f'{t:.1f} ms')
        check('Brak błędów JavaScript', not (errA + errB + errA2), (errA + errB + errA2)[:3])
        # ── bramka logowania przy starcie (bez ?nogate) ──
        GATE = URL.replace('&nogate', '').replace('?nogate&', '?').replace('nogate', '')
        gctx = await b.new_context(viewport={'width': 1366, 'height': 768})
        await gctx.expose_binding('bhServer', lambda source, op, arg: server(source, op, arg))
        await gctx.add_init_script(FAKE)
        await gctx.add_init_script('window.__pullDelay = 1200')
        g = await gctx.new_page(); gerr = []
        g.on('pageerror', lambda e: gerr.append(str(e)))
        await g.goto(GATE); await g.wait_for_timeout(700)
        check('Bramka: przy pierwszym uruchomieniu pokazuje logowanie', await g.is_visible('#gate .gate-card #aEmail') and await g.is_visible('#gate [data-acc="guest"]'))
        check('Bramka: przewodnik i wybór poziomu czekają', not await g.is_visible('#tour') and not await g.evaluate("document.getElementById('modal').open"))
        await g.screenshot(path=f'{OUT}/konta-bramka-logowanie.png')
        await g.click('#gate [data-acc="doLogin"]'); await g.wait_for_timeout(150)
        check('Bramka: puste pola → komunikat w karcie', 'Wpisz e-mail i hasło' in (await g.inner_text('#gate #accMsg')))
        await g.fill('#gate #aEmail', 'brajan@test.pl'); await g.fill('#gate #aPass', 'zlehaslo')
        await g.click('#gate [data-acc="doLogin"]'); await g.wait_for_timeout(300)
        check('Bramka: złe hasło → komunikat błędu po polsku', await g.is_visible('#gate .notice.err') and 'Nieprawidłowy' in await g.inner_text('#gate .notice.err'))
        await g.screenshot(path=f'{OUT}/konta-bramka-blad.png')
        await g.click('#gate [data-acc="toRegister"]'); await g.wait_for_timeout(150)
        check('Bramka: zakładka Rejestracja przenosi wpisany e-mail', await g.input_value('#gate #aEmail') == 'brajan@test.pl' and await g.is_visible('#gate #aName'))
        await g.screenshot(path=f'{OUT}/konta-bramka-rejestracja.png')
        await g.click('#gate [data-acc="toLogin"]'); await g.wait_for_timeout(150)
        await g.fill('#gate #aPass', 'tajnehaslo1')
        await g.press('#gate #aPass', 'Enter'); await g.wait_for_timeout(900)
        check('Bramka: Enter loguje i zamyka bramkę', not await g.is_visible('#gate'))
        await g.wait_for_timeout(1800)
        st = await g.evaluate("() => ({ modal: document.getElementById('modal').open, level: blueHourTest.progress().profile.level, done: Object.values(blueHourTest.progress().lessons || {}).filter(x => x.done).length, tour: !!document.getElementById('tour') })")
        check('Nowy komputer, konto z postępem (wolne łącze): bez pytania o poziom i bez przewodnika, postęp pobrany', not st['modal'] and st['level'] >= 0 and st['done'] > 0 and not st['tour'], st)
        g2 = await gctx.new_page(); await g2.goto(GATE); await g2.wait_for_timeout(800)
        check('Bez „Zapamiętaj mnie”: po ponownym uruchomieniu znów logowanie', await g2.is_visible('#gate #aEmail'))
        await g2.fill('#gate #aEmail', 'brajan@test.pl'); await g2.fill('#gate #aPass', 'tajnehaslo1')
        await g2.check('#gate #aRemember'); await g2.click('#gate [data-acc="doLogin"]'); await g2.wait_for_timeout(900)
        g3 = await gctx.new_page(); await g3.goto(GATE); await g3.wait_for_timeout(900)
        check('Z „Zapamiętaj mnie”: kolejne uruchomienie bez logowania', not await g3.is_visible('#gate'))
        await g3.reload(); await g3.wait_for_timeout(700)
        check('Odświeżenie okna nie wylogowuje', not await g3.is_visible('#gate'))
        gctx2 = await b.new_context(viewport={'width': 1366, 'height': 768})
        await gctx2.expose_binding('bhServer', lambda source, op, arg: server(source, op, arg))
        await gctx2.add_init_script(FAKE)
        h = await gctx2.new_page(); await h.goto(GATE); await h.wait_for_timeout(700)
        await h.click('#gate [data-acc="guest"]'); await h.wait_for_timeout(500)
        check('„Ćwicz bez konta” zamyka bramkę i prowadzi do wyboru poziomu', not await h.is_visible('#gate') and await h.evaluate("document.getElementById('modal').open"))
        check('Bramka: brak błędów JS', not gerr, gerr[:2])
        await gctx.close(); await gctx2.close()
        await b.close()
    fails = [r for r in results if not r[1]]
    print(f'\n{len(results) - len(fails)}/{len(results)} PASS')
    json.dump([{'name': n, 'pass': ok, 'info': str(i)} for n, ok, i in results], open(f'{OUT}/accounts-results.json', 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if fails else 0)
asyncio.run(main())
