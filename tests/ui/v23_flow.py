"""Test UI 2.3: przewodnik, dymek definicji po najechaniu, pochwała i dźwięki po ćwiczeniu.
Uruchom: python3 tests/ui/v23_flow.py [url] [katalog_zrzutów]
Dźwięk: liczymy wywołania Web Audio (oscylatory), nie słuchamy głośnika."""
import asyncio, sys
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/index.html?nogate'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp'
results = []
def check(name, cond, info=''):
    results.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ') + name + (' – ' + str(info) if info else ''))

# licznik tonów: każdy dźwięk feedbacku to kilka oscylatorów o znanych częstotliwościach
AUDIO_SPY = """(() => {
  window.__osc = [];
  const A = window.AudioContext;
  if (!A) return;
  const orig = A.prototype.createOscillator;
  A.prototype.createOscillator = function () { const o = orig.call(this); const s = o.start.bind(o); o.start = (t) => { window.__osc.push(o.frequency.value); return s(t); }; return o; };
})();"""
PLAY = """async ([id, k]) => {
  const { LESSONS } = await import('./js/lessons.js');
  const { targetNotes } = await import('./js/music.js');
  const l = LESSONS[id]; const sleep = ms => new Promise(r => setTimeout(r, ms));
  for (const s of l.seq) { const t = targetNotes(s, k);
    for (const n of t) { blueHourTest.midi(n, true); await sleep(12); }
    await sleep(260); for (const n of t) { blueHourTest.midi(n, false); await sleep(5); } await sleep(60); }
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 1366, 'height': 705})
        await ctx.add_init_script(AUDIO_SPY)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
        await pg.goto(URL)
        await pg.evaluate('localStorage.clear()')
        await pg.reload()
        await pg.wait_for_timeout(500)

        # ── przewodnik przy pierwszym uruchomieniu (po wyborze poziomu) ──
        check('Przewodnik czeka, aż zamkniesz wybór poziomu', not await pg.is_visible('#tour'))
        await pg.click('button[data-lv="1"]')
        await pg.wait_for_selector('#tour .tour-card', timeout=4000)
        cnt = await pg.inner_text('.tour-count')
        check('Przewodnik startuje sam przy pierwszym uruchomieniu', cnt.startswith('1 /'), cnt)
        total = int(cnt.split('/')[1])
        await pg.screenshot(path=f'{OUT}/v23-01-przewodnik-start.png')
        seen = []
        for i in range(1, total):
            await pg.click('.tour-card [data-tour="next"]')
            await pg.wait_for_timeout(320)
            title = await pg.inner_text('#tourTitle')
            ring = await pg.evaluate("() => { const r = document.querySelector('.tour-ring'); if (!r || r.hidden) return null; const b = r.getBoundingClientRect(); return [b.width, b.height]; }")
            card_in = await pg.evaluate("() => { const b = document.querySelector('.tour-card').getBoundingClientRect(); return b.left >= 0 && b.top >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; }")
            seen.append((title, ring is not None, card_in))
            if title in ('Kurs: moduły i lekcje', 'Klawiatura', 'Słownik'):
                await pg.screenshot(path=f'{OUT}/v23-0{len(seen)+1}-przewodnik-{title.split(":")[0].lower()}.png')
        check('Każdy krok przewodnika podświetla prawdziwy element', all(r for _, r, _ in seen), [t for t, r, _ in seen if not r])
        check('Karta przewodnika zawsze mieści się w oknie', all(c for _, _, c in seen), [t for t, _, c in seen if not c])
        check('Ostatni krok to „Pomoc” z przyciskiem „Zaczynamy”', seen[-1][0] == 'Pomoc' and await pg.is_visible('[data-tour="done"]'))
        await pg.click('[data-tour="done"]')
        await pg.wait_for_timeout(700)
        check('„Zaczynamy” zamyka przewodnik', not await pg.is_visible('#tour'))
        await pg.reload(); await pg.wait_for_timeout(2200)
        check('Po przejściu przewodnik nie wraca sam przy kolejnym uruchomieniu', not await pg.is_visible('#tour'))
        await pg.click('#helpBtn'); await pg.wait_for_timeout(200)
        await pg.click('#hTour'); await pg.wait_for_timeout(250)
        check('„Pomoc” → „Pokaż przewodnik” uruchamia go ponownie', await pg.is_visible('#tour .tour-card') and not await pg.evaluate("document.getElementById('modal').open"))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        check('Esc przerywa przewodnik', not await pg.is_visible('#tour'))

        # ── dymek definicji po najechaniu ──
        L8 = await pg.evaluate("blueHourTest.lessonByKey('sv-maj7-7')")
        await pg.evaluate(f"blueHourTest.openLesson({L8}, {{force: true}})")
        await pg.wait_for_timeout(300)
        term = pg.locator('.stage-body .term[data-term="septyma-wielka"]').first
        await term.scroll_into_view_if_needed()
        await pg.mouse.move(5, 300)
        await term.hover()
        await pg.wait_for_timeout(90)
        early = await pg.is_visible('#termTip')
        await pg.wait_for_timeout(260)
        tip = await pg.inner_text('#termTip') if await pg.is_visible('#termTip') else ''
        simple = await pg.evaluate("async () => (await import('./js/glossary.js')).TERM_BY_ID.get('septyma-wielka').simple")
        check('Dymek nie wyskakuje od razu (opóźnienie ok. 0,2 s)', not early)
        check('Po ok. 0,2 s dymek pokazuje samą krótką definicję', tip == simple, tip[:80])
        box = await pg.evaluate("() => { const t = document.getElementById('termTip').getBoundingClientRect(); return t.left >= 0 && t.right <= innerWidth && t.top >= 0; }")
        check('Dymek mieści się w oknie', box)
        await pg.screenshot(path=f'{OUT}/v23-05-dymek-definicji.png')
        await pg.mouse.move(5, 300)
        await pg.wait_for_timeout(80)
        check('Po zjechaniu myszą dymek znika', not await pg.is_visible('#termTip'))
        await term.click(); await pg.wait_for_timeout(200)
        check('Kliknięcie dalej otwiera pełne okno definicji', await pg.is_visible('#termPop') and not await pg.is_visible('#termTip'))
        await pg.keyboard.press('Escape')
        # prostsze definicje: pierwsze zdania krótkie
        lens = await pg.evaluate("async () => { const { TERMS } = await import('./js/glossary.js'); const w = TERMS.map(t => t.simple.split(/\\s+/).length); return [Math.max(...w), w.reduce((a, b) => a + b, 0) / w.length]; }")
        check('Definicje proste: średnio ≤ 22 słowa, najdłuższa ≤ 40', lens[1] <= 22 and lens[0] <= 40, lens)

        # ── pochwała + dźwięk po rundzie, łagodny dźwięk po błędzie ──
        await pg.click('.stages [data-s="exercise"]'); await pg.wait_for_timeout(200)
        await pg.evaluate('window.__osc = []')
        await pg.evaluate("""async () => { const s=ms=>new Promise(r=>setTimeout(r,ms)); for (const n of [61,65,68]){blueHourTest.midi(n,true); await s(10);} await s(320); for (const n of [61,65,68]) blueHourTest.midi(n,false); }""")
        await pg.wait_for_timeout(300)
        miss = await pg.evaluate('window.__osc.slice()')
        fb = await pg.inner_text('.feedback')
        check('Błąd: cichy, niski dźwięk w dół (E4 → C4), bez zgrzytu', len(miss) >= 2 and round(miss[0]) == 330 and round(miss[-2]) == 262, [round(x) for x in miss])
        check('Błąd: tekst wspiera („Prawie…”/wskazówka), bez „Źle”', 'Źle' not in fb and 'ŹLE' not in fb and len(fb) > 3, fb)
        await pg.evaluate('window.__osc = []')
        await pg.evaluate(PLAY, [L8, 0])
        await pg.wait_for_timeout(250)
        cheer = await pg.evaluate("() => { const c = document.getElementById('cheer'); return c && !c.hidden ? c.textContent : ''; }")
        ok = await pg.evaluate('window.__osc.slice()')
        check('Runda zaliczona: pojawia się krótka pochwała', len(cheer) > 2 and '!' not in cheer, cheer)
        check('Runda zaliczona: krótki jasny dźwięk (G5 → C6)', any(round(x) == 784 for x in ok) and any(round(x) == 1047 for x in ok), [round(x) for x in ok])
        await pg.screenshot(path=f'{OUT}/v23-06-pochwala.png')
        await pg.wait_for_timeout(1900)
        gone = await pg.evaluate("() => { const c = document.getElementById('cheer'); return !c || c.hidden || !c.classList.contains('on'); }")
        check('Pochwała znika sama po chwili', gone)
        # głośność dźwięków: domyślnie 60% (1,5× głośniej niż w 2.3), suwak w „Audio i MIDI”
        await pg.click('#settingsBtn'); await pg.wait_for_timeout(300)
        check('Suwak głośności dźwięków w „Audio i MIDI” (domyślnie 60%)', await pg.input_value('#sFxVol') == '60')
        await pg.evaluate("() => { const r = document.getElementById('sFxVol'); r.value = 0; r.dispatchEvent(new Event('input')); }")
        await pg.evaluate('window.__osc = []')
        await pg.evaluate("async () => (await import('./js/feedback.js')).sound('ok')")
        n0 = await pg.evaluate('window.__osc.length')
        await pg.evaluate("() => { const r = document.getElementById('sFxVol'); r.value = 60; r.dispatchEvent(new Event('input')); }")
        await pg.wait_for_timeout(200)
        await pg.click('#modal [data-close]'); await pg.wait_for_timeout(150)
        check('Głośność 0% wycisza dźwięki', n0 == 0, n0)
        # wyłączenie dźwięku w ustawieniach
        await pg.click('#settingsBtn'); await pg.wait_for_timeout(300)
        await pg.uncheck('#sFxSound'); await pg.uncheck('#sFxAnim')
        await pg.click('#modal [data-close]'); await pg.wait_for_timeout(150)
        await pg.evaluate('window.__osc = []')
        await pg.evaluate(PLAY, [L8, 0])
        await pg.wait_for_timeout(300)
        n = await pg.evaluate('window.__osc.length')
        cheer2 = await pg.evaluate("() => { const c = document.getElementById('cheer'); return !!c && !c.hidden && c.classList.contains('on'); }")
        check('Po wyłączeniu w „Audio i MIDI”: bez dźwięku i bez pochwały', n == 0 and not cheer2, n)

        # odczyt „Grasz”: długi symbol z innymi nazwami nie ściska opisu (błąd z 2.5.0)
        for n in [50, 54, 60, 63, 71]: await pg.evaluate(f"blueHourTest.midi({n}, true)")
        await pg.wait_for_timeout(250)
        wd = await pg.evaluate("() => [document.getElementById('playDetail').getBoundingClientRect().width, document.getElementById('playSym').getBoundingClientRect().right <= document.getElementById('playDetail').getBoundingClientRect().left, document.getElementById('playBox').title.length]")
        check('Odczyt „Grasz” (D13♭9): opis ma miejsce obok symbolu, pełny opis po najechaniu', wd[0] >= 150 and wd[1] and wd[2] > 20, wd)
        for n in [50, 54, 60, 63, 71]: await pg.evaluate(f"blueHourTest.midi({n}, false)")
        check('Brak błędów JS w konsoli', not errs, errs[:3])
        await b.close()
    bad = [r for r in results if not r[1]]
    print(f'\n{len(results) - len(bad)}/{len(results)} PASS')
    sys.exit(1 if bad else 0)

asyncio.run(main())
