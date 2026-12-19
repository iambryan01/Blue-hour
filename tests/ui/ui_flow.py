"""Test UI w Chrome (tryb symulacji silnika, bez dźwięku). Uruchom: python3 tests/ui/ui_flow.py [url] [katalog_zrzutów]"""
import asyncio, sys, json
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp'
results = []
def check(name, cond, info=''):
    results.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ') + name + (' – ' + str(info) if info else ''))

PLAY = """async ([id, k, phaseNotesOnly]) => {
  const { LESSONS } = await import('./js/lessons.js');
  const { targetNotes } = await import('./js/music.js');
  const l = LESSONS[id];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  for (const s of l.seq) {
    const t = targetNotes(s, k);
    if (l.kind === 'line') { blueHourTest.midi(t[0], true); await sleep(30); blueHourTest.midi(t[0], false); await sleep(30); continue; }
    // akord z niewielkim rozrzutem czasowym (jak prawdziwe palce)
    for (const n of t) { blueHourTest.midi(n, true); await sleep(12); }
    await sleep(260);
    for (const n of t) { blueHourTest.midi(n, false); await sleep(5); }
    await sleep(60);
  }
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1366, 'height': 705})
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
        await pg.goto(URL)
        await pg.evaluate('localStorage.clear()')
        await pg.reload()
        await pg.wait_for_timeout(500)
        # poziom
        await pg.click('button[data-lv="1"]')
        await pg.wait_for_timeout(300)
        title = await pg.inner_text('h1')
        check('Poziom „Gram ze słuchu” otwiera lekcję Maj7/7', 'Co zmienia jedna nuta' in title, title)
        await pg.screenshot(path=f'{OUT}/02-lekcja-wzorcowa-1366x705.png')
        # widoczność: zadanie, odczyt, klawiatura jednocześnie (1366×705 ≈ 1366×768 minus pasek okna)
        vis = await pg.evaluate("""() => { const r = id => document.getElementById(id).getBoundingClientRect();
          const H = innerHeight; return { keys: r('keys').bottom <= H, play: r('playBox').top >= 0 && r('playBox').bottom <= H, h1: document.querySelector('h1').getBoundingClientRect().top < r('dock').top }; }""")
        check('1366×705: zadanie, odczyt akordu i klawiatura widoczne naraz', all(vis.values()), vis)
        lesson_url_title = title
        await pg.click('#nav button[data-view="free"]')
        await pg.wait_for_timeout(150)
        # odczyt akordu: C E G B → Cmaj7
        await pg.evaluate("""() => { [60,64,67,71].forEach(n => blueHourTest.midi(n, true)); }""")
        await pg.wait_for_timeout(120)
        sym = await pg.inner_text('#playSym'); det = await pg.inner_text('#playDetail'); nts = await pg.inner_text('#playNotes')
        check('Odczyt „Grasz”: Cmaj7 z nutami i oktawami', sym == 'Cmaj7' and 'C4 E4 G4 B4' in nts, f'{sym} | {det} | {nts}')
        await pg.screenshot(path=f'{OUT}/03-odczyt-cmaj7.png')
        # puszczanie palców nie pokazuje przypadkowych układów; potem „Ostatni”
        await pg.evaluate("""() => blueHourTest.midi(71, false)""")
        await pg.wait_for_timeout(60)
        mid = await pg.inner_text('#playSym')
        await pg.evaluate("""() => [60,64,67].forEach(n => blueHourTest.midi(n, false))""")
        await pg.wait_for_timeout(120)
        lab = await pg.inner_text('#playLabel'); sym2 = await pg.inner_text('#playSym')
        check('Puszczanie palców: brak migotania, potem „Ostatni” Cmaj7', mid == 'Cmaj7' and 'ostatni' in lab.lower() and sym2 == 'Cmaj7', f'{mid} / {lab} {sym2}')
        await pg.wait_for_timeout(1900)
        check('„Ostatni” znika po ok. 1,8 s', (await pg.inner_text('#playSym')) == '—')
        # pedał: nuty trzymane pedałem
        await pg.evaluate("""() => { blueHourTest.pedal(true); [62,65,69,72].forEach(n => blueHourTest.midi(n, true)); }""")
        await pg.wait_for_timeout(80)
        await pg.evaluate("""() => [62,65,69,72].forEach(n => blueHourTest.midi(n, false))""")
        await pg.wait_for_timeout(2100)
        lab = await pg.inner_text('#playLabel'); sym = await pg.inner_text('#playSym')
        check('Pedał: odczyt Dm7 oznaczony „pedał”', 'pedał' in lab.lower() and sym == 'Dm7', f'{lab} {sym}')
        await pg.evaluate("""() => blueHourTest.pedal(false)""")
        await pg.wait_for_timeout(100)
        await pg.click('#nav button[data-view="learn"]')
        await pg.wait_for_timeout(200)
        # faza: z podpowiedzią
        await pg.click('[data-act="startGuided"]')
        await pg.wait_for_timeout(200)
        tgt = await pg.inner_text('#tgtSym')
        check('„Masz zagrać” pokazuje cel Cmaj7', tgt == 'Cmaj7', tgt)
        # błąd: C7 zamiast Cmaj7 → konkretna korekta
        await pg.evaluate("""async () => { for (const n of [60,64,67,70]) { blueHourTest.midi(n, true); await new Promise(r=>setTimeout(r,10)); } }""")
        await pg.wait_for_timeout(350)
        msg = await pg.inner_text('.msg')
        check('Korekta: „Masz B♭. Zostaw C, E i G, przesuń B♭ o klawisz w prawo na B.”', 'Masz B♭. Zostaw C, E i G, przesuń B♭ o klawisz w prawo na B.' in msg, msg)
        await pg.screenshot(path=f'{OUT}/04-korekta.png')
        # poprawka bez puszczania pozostałych
        await pg.evaluate("""async () => { blueHourTest.midi(70, false); await new Promise(r=>setTimeout(r,20)); blueHourTest.midi(71, true); }""")
        await pg.wait_for_timeout(400)
        nowchip = await pg.inner_text('.ch.now')
        check('Poprawka bez puszczania akordu zalicza krok', 'C7' in nowchip, nowchip)
        await pg.evaluate("""() => [60,64,67,71].forEach(n => blueHourTest.midi(n, false))""")
        await pg.wait_for_timeout(100)
        # dokończ fazę z podpowiedzią (kroki 2 i 3)
        await pg.evaluate("""async () => { const s=ms=>new Promise(r=>setTimeout(r,ms)); for (const ch of [[60,64,67,70],[60,64,67,71]]) { for (const n of ch){blueHourTest.midi(n,true); await s(10);} await s(300); for (const n of ch) blueHourTest.midi(n,false); await s(80);} }""")
        await pg.wait_for_timeout(300)
        ph = await pg.inner_text('.phase.now')
        check('Po fazie z podpowiedzią → „Z pamięci”', 'pamięci' in ph, ph)
        await pg.evaluate(PLAY, [8, 0, False])
        await pg.wait_for_timeout(300)
        ph = await pg.inner_text('.phase.now'); keysel = await pg.eval_on_selector('#keySel', 'e => e.value')
        check('Po „Z pamięci” → „Inna tonacja” (inna niż C)', 'tonacja' in ph.lower() and keysel != '0', f'{ph} k={keysel}')
        await pg.screenshot(path=f'{OUT}/05-inna-tonacja.png')
        await pg.evaluate(PLAY, [8, int(keysel), False])
        await pg.wait_for_timeout(400)
        msg = await pg.inner_text('.msg')
        check('Lekcja zaliczona po 3 fazach', 'zaliczona' in msg, msg)
        await pg.screenshot(path=f'{OUT}/06-w-muzyce.png')
        # przejdź lekcje 9-11 automatycznie (wszystkie fazy) i egzamin modułu 3
        for lid in [9, 10, 11]:
            await pg.evaluate(f"""() => document.querySelector('[data-act="lesson"][data-id="{lid}"]').click()""")
            await pg.wait_for_timeout(150)
            await pg.click('[data-act="startGuided"]')
            await pg.wait_for_timeout(120)
            for _ in range(3):
                k = int(await pg.eval_on_selector('#keySel', 'e => e.value'))
                await pg.evaluate(PLAY, [lid, k, False])
                await pg.wait_for_timeout(250)
        done = await pg.evaluate("""() => JSON.parse(localStorage.bh2progress||'{}')""")
        check('Lekcje 9–12 zaliczone i zapisane lokalnie', all(done['lessons'].get(str(i), {}).get('done') for i in [8, 9, 10, 11]))
        # egzamin
        await pg.evaluate("""() => document.querySelector('[data-act="exam"][data-g="2"]').click()""")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/07-egzamin-warunki.png')
        await pg.click('#exStart')
        await pg.wait_for_timeout(200)
        hidden = await pg.inner_text('#playDetail')
        await pg.screenshot(path=f'{OUT}/08-egzamin-zadanie.png')
        check('Egzamin: odczyt akordu ukryty, brak podświetlenia celu', 'ukryty' in hidden and (await pg.inner_text('#tgtNotes')) == 'bez podpowiedzi', hidden)
        # jeden błąd dozwolony
        await pg.evaluate("""async () => { const s=ms=>new Promise(r=>setTimeout(r,ms)); for (const n of [61,65,68]){blueHourTest.midi(n,true);} await s(300); [61,65,68].forEach(n=>blueHourTest.midi(n,false)); await s(100);}""")
        for _ in range(8):
            info = await pg.evaluate("""() => { const t = document.querySelector('.lbl .tag')?.textContent || ''; return t; }""")
            if 'zadanie' not in info: break
            st = await pg.evaluate("""async () => { const { GROUPS, LESSONS } = await import('./js/lessons.js'); return null; }""")
            # odczytaj bieżące zadanie z DOM-u przez stan (id i tonacja w etykiecie nie są widoczne) – graj wg celu z modułu
            task = await pg.evaluate("""async () => {
              const { LESSONS } = await import('./js/lessons.js');
              const title = document.querySelector('h1').textContent; const l = LESSONS.find(x => x.title === title);
              const keyTxt = document.querySelector('.btns .dim')?.textContent || ''; return { id: l.id, key: keyTxt };
            }""")
            from_key = task['key'].split('tonacja ')[-1]
            kmap = {'C':0,'G':7,'D':2,'A':9,'E':4,'B':11,'G♭':6,'D♭':1,'A♭':8,'E♭':3,'B♭':10,'F':5}
            await pg.evaluate(PLAY, [task['id'], kmap[from_key], False])
            await pg.wait_for_timeout(400)
        res = await pg.inner_text('h1')
        check('Egzamin zdany z jednym błędem, moduł 4 otwarty', 'zaliczony' in res, res)
        await pg.screenshot(path=f'{OUT}/09-egzamin-zdany.png')
        # restart: postęp zostaje
        await pg.reload(); await pg.wait_for_timeout(500)
        side = await pg.inner_text('.side-head')
        check('Po ponownym uruchomieniu postęp zachowany (bez okna poziomu)', '4 / 52' in side and not await pg.is_visible('dialog[open]'), side[:60])
        # sesja dnia
        await pg.click('#nav button[data-view="daily"]')
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/10-sesja-dnia.png')
        blocks = await pg.eval_on_selector_all('[data-blk]', 'e => e.length')
        check('Sesja dnia: 4 bloki po 5 min', blocks == 4)
        # jam
        await pg.click('#nav button[data-view="jam"]')
        await pg.wait_for_timeout(200)
        await pg.click('#jRec')
        await pg.wait_for_timeout(2300)
        await pg.evaluate("""async () => { const s=ms=>new Promise(r=>setTimeout(r,ms)); for (const n of [65,67,69,71,72,0,65,67,69,71]) { if(!n){await s(800);continue;} blueHourTest.midi(n,true); await s(120); blueHourTest.midi(n,false); await s(130);} }""")
        now = await pg.inner_text('#jNow')
        await pg.screenshot(path=f'{OUT}/11-jam-nagrywanie.png')
        await pg.click('#jRec')
        await pg.wait_for_timeout(300)
        rep = await pg.inner_text('#jReport')
        check('Jam: widoczny bieżący akord i raport po nagraniu', now not in ('—', '') and 'fraz' in rep, f'{now} | {rep[:120]}')
        dl = await pg.is_enabled('#jMidi')
        check('Jam: eksport MIDI dostępny po nagraniu', dl)
        await pg.screenshot(path=f'{OUT}/12-jam-raport.png')
        # swobodna gra
        await pg.click('#nav button[data-view="free"]')
        await pg.wait_for_timeout(150)
        await pg.evaluate("""() => [60,64,67,69].forEach(n => blueHourTest.midi(n, true))""")
        await pg.wait_for_timeout(120)
        alt = await pg.inner_text('#playAlt')
        check('Swobodna gra: C6 z alternatywą Am7/C', (await pg.inner_text('#playSym')) == 'C6' and 'Am7/C' in alt, alt)
        await pg.screenshot(path=f'{OUT}/13-swobodna-gra.png')
        await pg.evaluate("""() => [60,64,67,69].forEach(n => blueHourTest.midi(n, false))""")
        # okna
        await pg.click('#settingsBtn'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/14-ustawienia.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100)
        await pg.click('#progressBtn'); await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/15-postepy.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100)
        await pg.click('#nav button[data-view="learn"]'); await pg.wait_for_timeout(150)
        await pg.click('[data-act="dict"]'); await pg.wait_for_timeout(150)
        check('Słownik otwiera się bez utraty miejsca w lekcji', await pg.is_visible('#drawer') and await pg.is_visible('h1'))
        await pg.screenshot(path=f'{OUT}/16-slownik.png')
        # rozdzielczości
        for w, h in [(1280, 720), (1366, 768), (1920, 1080), (1440, 900)]:
            await pg.set_viewport_size({'width': w, 'height': h})
            await pg.wait_for_timeout(250)
            vis = await pg.evaluate("""() => { const r = id => document.getElementById(id).getBoundingClientRect(); const H = innerHeight, W = innerWidth;
              return r('keys').bottom <= H + 1 && r('playBox').right <= W + 1 && r('panicBtn').right <= W + 1 && r('playBox').bottom <= H; }""")
            check(f'{w}×{h}: klawiatura, odczyt i „Wycisz nuty” mieszczą się', vis)
            await pg.screenshot(path=f'{OUT}/res-{w}x{h}.png')
        check('Brak błędów JavaScript', not errs, errs[:5])
        await b.close()
    fails = [r for r in results if not r[1]]
    print(f'\n{len(results) - len(fails)}/{len(results)} PASS')
    json.dump([{'name': n, 'pass': ok, 'info': str(i)} for n, ok, i in results], open(f'{OUT}/ui-results.json', 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if fails else 0)
asyncio.run(main())
