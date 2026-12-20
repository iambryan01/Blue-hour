"""Test UI w Chrome (tryb symulacji silnika, bez dźwięku, wejście MIDI symulowane).
Uruchom: python3 tests/ui/ui_flow.py [url] [katalog_zrzutów]"""
import asyncio, sys, json, re
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/index.html?notour&nogate'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp'
results = []
def check(name, cond, info=''):
    results.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ') + name + (' – ' + str(info) if info else ''))

PLAY = """async ([id, k]) => {
  const { LESSONS } = await import('./js/lessons.js');
  const { targetNotes } = await import('./js/music.js');
  const l = LESSONS[id];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  for (const s of l.seq) {
    const t = targetNotes(s, k);
    if (l.kind === 'line') { blueHourTest.midi(t[0], true); await sleep(30); blueHourTest.midi(t[0], false); await sleep(30); continue; }
    for (const n of t) { blueHourTest.midi(n, true); await sleep(12); }
    await sleep(260);
    for (const n of t) { blueHourTest.midi(n, false); await sleep(5); }
    await sleep(60);
  }
}"""
CHORD = """async (ns) => { const s=ms=>new Promise(r=>setTimeout(r,ms)); for (const n of ns){blueHourTest.midi(n,true); await s(10);} }"""
RELEASE = """(ns) => ns.forEach(n => blueHourTest.midi(n, false))"""
STATE = "() => blueHourTest.state()"
KEY = "() => +document.getElementById('keySel').value"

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

        # ── Scenariusz początkującego ──
        # 1–2: uruchomienie, wybór poziomu → lekcja „Maj7 kontra 7”
        await pg.click('button[data-lv="1"]')
        await pg.wait_for_timeout(300)
        L8 = await pg.evaluate("blueHourTest.lessonByKey('sv-maj7-7')")
        await pg.evaluate(f"blueHourTest.openLesson({L8}, {{force: true}})")
        await pg.wait_for_timeout(300)
        title = await pg.inner_text('h1')
        st = await pg.evaluate(STATE)
        check('1–2. Lekcja Maj7 kontra 7 otwiera się na etapie Teoria', 'Maj7 kontra 7' in title and st['stage'] == 'theory', f'{title} {st}')
        learn = await pg.inner_text('.learn')
        check('2. Nagłówek mówi, czego się nauczysz', learn.startswith('Nauczysz się'), learn[:80])
        stages = await pg.eval_on_selector_all('.stages .stage', 'e => e.map(x => x.textContent.trim())')
        check('2. Widoczne 4 etapy: Teoria, Przykład, Ćwiczenie, Sprawdź się', len(stages) == 4 and 'Sprawdź się' in stages[3], stages)
        await pg.screenshot(path=f'{OUT}/01-teoria-1366x705.png')
        vis = await pg.evaluate("""() => { const r = id => document.getElementById(id).getBoundingClientRect();
          const H = innerHeight; return { keys: r('keys').bottom <= H, play: r('playBox').top >= 0 && r('playBox').bottom <= H, h1: document.querySelector('h1').getBoundingClientRect().top < r('dock').top }; }""")
        check('1366×705: lekcja, odczyt akordu i klawiatura widoczne naraz', all(vis.values()), vis)
        # 3: teoria zawiera wymagane elementy
        th = await pg.inner_text('.stage-body')
        check('3. Teoria: C-dur → Cmaj7 (11 półtonów) → C7 (10 półtonów), porównanie i przycisk dalej',
              all(x in th for x in ['C-dur', 'Cmaj7', 'C7', '11 półtonów', '10 półtonów', 'Przejdź do przykładu']), th[:120])
        btns = await pg.eval_on_selector_all('.stage-body button', 'e => e.map(x => x.textContent.trim())')
        check('3. Teoria: „Zobacz na pianinie”, „Posłuchaj”, „Porównaj oba akordy”', 'Zobacz na pianinie' in btns and 'Posłuchaj' in btns and any('Porównaj' in x for x in btns), btns[:12])
        await pg.click('.stage-body [data-act="oneShow"][data-v="maj"]')
        await pg.wait_for_timeout(120)
        check('3. „Zobacz na pianinie” pokazuje Cmaj7 na dużej klawiaturze', (await pg.inner_text('#tgtSym')) == 'Cmaj7')
        # 4–5: klik „septyma wielka” → definicja; stan lekcji nie zmienia się
        anchor = pg.locator('.stage-body .term[data-term="septyma-wielka"]').first
        await anchor.scroll_into_view_if_needed()
        await pg.evaluate("() => { const m = document.getElementById('main'); m.scrollTop = Math.max(0, m.scrollTop); }")
        scroll0 = await pg.evaluate("() => document.getElementById('main').scrollTop")
        await anchor.click()
        await pg.wait_for_timeout(250)
        pt = await pg.inner_text('#termTitle')
        sub = await pg.inner_text('#termPop .pop-sub')
        check('4–5. Klik „septyma wielka” otwiera definicję jako jedno pojęcie (PL, EN, skrót)', pt == 'Septyma wielka' and 'Major seventh' in sub and 'maj7' in sub, f'{pt} | {sub}')
        foc = await pg.evaluate("() => document.activeElement.id")
        check('Okno definicji: fokus przechodzi na tytuł', foc == 'termTitle', foc)
        svg = await pg.eval_on_selector_all('#termPop .mini-piano .lit', 'e => e.length')
        check('6. Definicja zawiera wizualizację na pianinie (C i B podświetlone)', svg == 2, svg)
        await pg.screenshot(path=f'{OUT}/02-definicja-septyma-wielka.png')
        await pg.click('#termPop [data-pop="play"]')
        await pg.wait_for_timeout(300)
        st2 = await pg.evaluate(STATE)
        check('6. „Posłuchaj” w definicji nie zmienia etapu ani postępu', st2['stage'] == 'theory' and st2['pos'] == 0, st2)
        # 7: klik „półton” wewnątrz definicji → zagnieżdżenie w tym samym oknie
        await pg.click('#termPop .pop-simple .term[data-term="polton"]')
        await pg.wait_for_timeout(200)
        pt2 = await pg.inner_text('#termTitle')
        crumbs = await pg.inner_text('#termPop .crumbs')
        pops = await pg.eval_on_selector_all('#termPop, dialog[open]', 'e => e.length')
        check('7. „półton” otwiera się w tym samym oknie, z historią', pt2 == 'Półton' and 'Septyma wielka' in crumbs and pops == 1, f'{pt2} | {crumbs} | okien: {pops}')
        await pg.screenshot(path=f'{OUT}/03-definicja-polton-zagniezdzona.png')
        # 8: wstecz (Alt+←)
        await pg.keyboard.press('Alt+ArrowLeft')
        await pg.wait_for_timeout(150)
        check('8. Alt+← wraca do „Septyma wielka”', (await pg.inner_text('#termTitle')) == 'Septyma wielka')
        # Tab zostaje w oknie definicji (fokus na przyciskach okna)
        await pg.keyboard.press('Tab')
        inpop = await pg.evaluate("() => !!document.activeElement.closest('#termPop')")
        check('Tab przechodzi po elementach okna definicji', inpop)
        # 9: Esc zamyka wszystko; ta sama pozycja i etap
        await pg.keyboard.press('Escape')
        await pg.wait_for_timeout(150)
        closed = not await pg.is_visible('#termPop')
        scroll1 = await pg.evaluate("() => document.getElementById('main').scrollTop")
        back_focus = await pg.evaluate("() => document.activeElement?.dataset?.term || ''")
        st3 = await pg.evaluate(STATE)
        check('9. Esc zamyka okno; lekcja, etap i przewinięcie bez zmian; fokus wraca na pojęcie',
              closed and abs(scroll1 - scroll0) < 2 and st3['stage'] == 'theory' and back_focus == 'septyma-wielka', f'scroll {scroll0}->{scroll1} {st3} focus={back_focus}')
        # 10: przykład
        await pg.click('.stage-next [data-act="stage"][data-s="example"]')
        await pg.wait_for_timeout(200)
        ex = await pg.inner_text('.stage-body')
        check('10. Przykład: na co zwrócić uwagę, demo, różnica między akordami', 'Na co zwrócić uwagę' in ex and 'B → B♭' in ex and 'Odtwórz demonstrację' in ex, ex[:100])
        await pg.click('.stage-body [data-act="demo"]')
        await pg.wait_for_timeout(700)
        st4 = await pg.evaluate(STATE)
        check('10. Demonstracja nie jest oceniana (brak postępu ćwiczenia)', st4['pos'] == 0 and st4['stage'] == 'example', st4)
        await pg.screenshot(path=f'{OUT}/04-przyklad-demo.png')
        await pg.click('.stage-body [data-act="demo"]')  # zatrzymaj
        await pg.wait_for_timeout(100)

        # free-play: odczyt akordu i pedał (regresja)
        await pg.click('#nav button[data-view="free"]')
        await pg.wait_for_timeout(150)
        await pg.evaluate("""() => { [60,64,67,71].forEach(n => blueHourTest.midi(n, true)); }""")
        await pg.wait_for_timeout(120)
        sym = await pg.inner_text('#playSym'); nts = await pg.inner_text('#playNotes')
        check('Odczyt „Grasz”: Cmaj7 z nutami i oktawami', sym == 'Cmaj7' and 'C4 E4 G4 B4' in nts, f'{sym} | {nts}')
        await pg.evaluate("""() => blueHourTest.midi(71, false)""")
        await pg.wait_for_timeout(60)
        mid = await pg.inner_text('#playSym')
        await pg.evaluate("""() => [60,64,67].forEach(n => blueHourTest.midi(n, false))""")
        await pg.wait_for_timeout(120)
        lab = await pg.inner_text('#playLabel'); sym2 = await pg.inner_text('#playSym')
        check('Puszczanie palców: brak migotania, potem „Ostatni” Cmaj7', mid == 'Cmaj7' and 'ostatni' in lab.lower() and sym2 == 'Cmaj7', f'{mid} / {lab} {sym2}')
        await pg.wait_for_timeout(1900)
        check('„Ostatni” znika po ok. 1,8 s', (await pg.inner_text('#playSym')) == '—')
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
        st5 = await pg.evaluate(STATE)
        check('Powrót do kursu: ta sama lekcja i etap Przykład', st5['id'] == L8 and st5['stage'] == 'example', st5)

        # 11–13: ćwiczenie z MIDI
        await pg.click('.stage-next [data-act="stage"][data-s="exercise"]')
        await pg.wait_for_timeout(200)
        tgt = await pg.inner_text('#tgtSym'); big = await pg.inner_text('.big-sym')
        check('11–12. Ćwiczenie: duży cel Cmaj7 na ekranie i w „Masz zagrać”', tgt == 'Cmaj7' and big == 'Cmaj7', f'{tgt} {big}')
        body_focus = await pg.evaluate("() => document.body.classList.contains('focus')")
        check('Ćwiczenie: tryb skupienia chowa panel kursu', body_focus)
        await pg.evaluate(CHORD, [60, 64, 67, 70])
        await pg.wait_for_timeout(350)
        msg = await pg.inner_text('.feedback')
        play = await pg.inner_text('#playSym')
        check('13–14. Błąd: widać zagrany C7 i wyjaśnienie, co poprawić', play == 'C7' and 'Masz B♭. Zostaw C, E i G, przesuń B♭ o klawisz w prawo na B.' in msg, f'{play} | {msg}')
        await pg.screenshot(path=f'{OUT}/05-cwiczenie-blad.png')
        await pg.evaluate("""async () => { blueHourTest.midi(70, false); await new Promise(r=>setTimeout(r,20)); blueHourTest.midi(71, true); }""")
        await pg.wait_for_timeout(400)
        done1 = await pg.eval_on_selector_all('.progress li.done', 'e => e.length')
        check('15. Poprawka bez puszczania akordu zalicza krok', done1 == 1, done1)
        await pg.evaluate(RELEASE, [60, 64, 67, 71])
        await pg.wait_for_timeout(100)
        # pojęcie w trakcie ćwiczenia nie psuje postępu ani podpowiedzi
        hints_before = await pg.is_checked('#hintToggle')
        await pg.click('.big-sym .term')
        await pg.wait_for_timeout(200)
        chord_title = await pg.inner_text('#termTitle')
        await pg.screenshot(path=f'{OUT}/06-cwiczenie-definicja-akordu.png')
        await pg.keyboard.press('Escape')
        await pg.wait_for_timeout(100)
        done2 = await pg.eval_on_selector_all('.progress li.done', 'e => e.length')
        check('Definicja w ćwiczeniu: postęp i ustawienie podpowiedzi zachowane', done2 == 1 and await pg.is_checked('#hintToggle') == hints_before and chord_title.startswith('C7'), f'{done2} {chord_title}')
        # „Wróć do teorii” i z powrotem – postęp zostaje
        await pg.click('.task-actions [data-s="theory"]')
        await pg.wait_for_timeout(150)
        await pg.click('.stages [data-s="exercise"]')
        await pg.wait_for_timeout(150)
        done3 = await pg.eval_on_selector_all('.progress li.done', 'e => e.length')
        check('Powrót do teorii i z powrotem nie kasuje postępu ćwiczenia', done3 == 1, done3)
        await pg.evaluate("""async () => { const s=ms=>new Promise(r=>setTimeout(r,ms)); for (const ch of [[60,64,67,70],[60,64,67,71]]) { for (const n of ch){blueHourTest.midi(n,true); await s(10);} await s(300); for (const n of ch) blueHourTest.midi(n,false); await s(80);} }""")
        await pg.wait_for_timeout(300)
        st6 = await pg.evaluate(STATE)
        rnd = await pg.inner_text('.round')
        check('Runda 1 → runda 2 „z pamięci”, bez podświetleń', st6['phase'] == 'memory' and 'pamięci' in rnd and not st6['hints'], rnd)
        await pg.evaluate(PLAY, [L8, 0])
        await pg.wait_for_timeout(300)
        fb = await pg.inner_text('.feedback')
        check('Ćwiczenie zaliczone → przycisk „Sprawdź się”', 'zaliczone' in fb and await pg.is_visible('.stage-next [data-s="check"]'), fb)
        await pg.click('.stage-next [data-s="check"]')
        await pg.wait_for_timeout(200)
        k = await pg.evaluate(KEY)
        tn = await pg.inner_text('#tgtNotes')
        lit = await pg.evaluate("() => document.querySelectorAll('.big-sub .notechip').length")
        check('Sprawdź się: inna tonacja, bez podświetlonych klawiszy', k != 0 and tn == 'bez podpowiedzi' and lit == 0, f'k={k} {tn}')
        # błąd w sprawdzianie: wyjaśnienie bez zdradzania klawiszy
        from_lessons = await pg.evaluate("""async (k) => { const { LESSONS } = await import('./js/lessons.js'); const { targetNotes } = await import('./js/music.js'); const t = targetNotes(LESSONS[blueHourTest.lessonByKey('sv-maj7-7')].seq[0], k); return t; }""", k)
        wrong = from_lessons[:3] + [from_lessons[3] - 1]
        await pg.evaluate(CHORD, wrong)
        await pg.wait_for_timeout(350)
        msg = await pg.inner_text('.feedback')
        await pg.evaluate(RELEASE, wrong)
        check('Sprawdź się: błąd nazwany składnikiem (septyma), bez pokazywania klawiszy', 'septym' in msg and 'przesuń' not in msg, msg)
        await pg.screenshot(path=f'{OUT}/07-sprawdz-sie-blad.png')
        await pg.wait_for_timeout(150)
        await pg.click('.task-actions [data-act="restart"]')
        await pg.evaluate(PLAY, [L8, k])
        await pg.wait_for_timeout(400)
        st7 = await pg.evaluate(STATE)
        prog = await pg.evaluate("() => JSON.parse(localStorage.bh2progress||'{}')")
        check('Sprawdzian zaliczony → lekcja zapisana jako zaliczona → rozpoznanie ze słuchu', st7['phase'] == 'ear' and prog['lessons']['sv-maj7-7']['done'], st7)
        for i in range(3):
            await pg.click('[data-act="earPlay"]')
            await pg.wait_for_timeout(120)
            want = (await pg.evaluate(STATE))['earWant']
            choice = want if i < 2 else [x for x in await pg.eval_on_selector_all('[data-act="earAnswer"]', 'e => e.map(x => x.dataset.v)') if x != want][0]
            await pg.click(f'[data-act="earAnswer"][data-v="{choice}"]')
            await pg.wait_for_timeout(120)
            if i == 2:
                fbe = await pg.inner_text('.feedback')
        check('Słuch: błędna odpowiedź jest wyjaśniona', 'septym' in fbe or 'akord' in fbe, fbe)
        await pg.screenshot(path=f'{OUT}/08-sluch-wynik.png')
        await pg.click('[data-act="toSummary"]')
        await pg.wait_for_timeout(200)
        summ = await pg.inner_text('.stage-body')
        check('16–18. Podsumowanie: zaliczona, pojęcia lekcji, wynik, zastosowanie, następny krok',
              'Lekcja zaliczona' in summ and 'Pojęcia z tej lekcji' in summ and '2 z 3' in summ and await pg.is_visible('[data-act="next"]'), summ[:160])
        await pg.screenshot(path=f'{OUT}/09-podsumowanie.png')

        # kolejne lekcje modułu przez etapy, pozostałe oznaczone jako zaliczone, potem egzamin modułu
        lids = [await pg.evaluate(f"blueHourTest.lessonByKey('{k}')") for k in ['sv-m7', 'sv-hd', 'sv-mmaj-aug']]
        for lid in lids:
            await pg.evaluate(f"() => blueHourTest.openLesson({lid})")
            await pg.wait_for_timeout(150)
            await pg.click('.stages [data-s="exercise"]')
            await pg.wait_for_timeout(100)
            for _ in range(2):
                await pg.evaluate(PLAY, [lid, await pg.evaluate(KEY)])
                await pg.wait_for_timeout(250)
            await pg.click('.stage-next [data-s="check"]')
            await pg.wait_for_timeout(120)
            await pg.evaluate(PLAY, [lid, await pg.evaluate(KEY)])
            await pg.wait_for_timeout(300)
        done = await pg.evaluate("""() => JSON.parse(localStorage.bh2progress||'{}')""")
        check('Cztery lekcje modułu zaliczone przez etapy i zapisane (po trwałych kluczach)', all(done['lessons'].get(k, {}).get('done') for k in ['sv-maj7-7', 'sv-m7', 'sv-hd', 'sv-mmaj-aug']))
        await pg.evaluate("""async () => { const C = await import('./js/course.js'); const { GROUPS, LESSONS } = await import('./js/lessons.js');
          const p = blueHourTest.progress(); const g = LESSONS[blueHourTest.lessonByKey('sv-m7')].g;
          for (const id of GROUPS[g].ids) if (!p.lessons[LESSONS[id].key]?.done) C.completeLesson(p, id); blueHourTest.setProgressForTest(p);
          blueHourTest.openLesson(blueHourTest.lessonByKey('sv-m7'), { force: true }); }""")
        await pg.wait_for_timeout(300)
        gsv = await pg.evaluate("(async () => { const { LESSONS } = await import('./js/lessons.js'); return LESSONS[blueHourTest.lessonByKey('sv-m7')].g; })()")
        await pg.evaluate(f"""() => document.querySelector('[data-act="exam"][data-g="{gsv}"]').click()""")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/10-egzamin-warunki.png')
        await pg.click('#exStart')
        await pg.wait_for_timeout(200)
        hidden = await pg.inner_text('#playDetail')
        check('Egzamin: odczyt akordu ukryty, brak podświetlenia celu', 'ukryty' in hidden and (await pg.inner_text('#tgtNotes')) == 'bez podpowiedzi', hidden)
        await pg.screenshot(path=f'{OUT}/11-egzamin-zadanie.png')
        await pg.evaluate("""async () => { const s=ms=>new Promise(r=>setTimeout(r,ms)); for (const n of [61,65,68]){blueHourTest.midi(n,true);} await s(300); [61,65,68].forEach(n=>blueHourTest.midi(n,false)); await s(100);}""")
        kmap = {'C':0,'G':7,'D':2,'A':9,'E':4,'B':11,'G♭':6,'D♭':1,'A♭':8,'E♭':3,'B♭':10,'F':5}
        for _ in range(16):
            info = await pg.evaluate("() => document.querySelector('.lbl .tag')?.textContent || ''")
            if 'zadanie' not in info: break
            task = await pg.evaluate("""async () => {
              const { LESSONS } = await import('./js/lessons.js');
              const title = document.querySelector('h1').textContent; const l = LESSONS.find(x => x.title === title);
              const keyTxt = document.querySelector('.btns .dim')?.textContent || ''; return { id: l.id, key: keyTxt };
            }""")
            await pg.evaluate(PLAY, [task['id'], kmap[task['key'].split('tonacja ')[-1]]])
            await pg.wait_for_timeout(400)
        res = await pg.inner_text('h1')
        check('Egzamin zdany z jednym błędem, następny moduł otwarty', 'zaliczony' in res, res)
        await pg.screenshot(path=f'{OUT}/12-egzamin-zdany.png')
        await pg.reload(); await pg.wait_for_timeout(500)
        side = await pg.inner_text('.side-head')
        ndone = await pg.evaluate("Object.values(blueHourTest.progress().lessons).filter(x => x.done).length")
        home = await pg.inner_text('#main')
        check('Po ponownym uruchomieniu postęp zachowany: ekran Start, bez okna poziomu', f'{ndone}/' in side.replace(' ', '') and ndone >= 11 and 'Kontynuuj' in home + ' ' + home.replace('Zacznij następną lekcję', 'Kontynuuj') and not await pg.is_visible('dialog[open]'), side[:60])

        # pozostałe widoki (regresja)
        await pg.click('#nav button[data-view="daily"]')
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/13-sesja-dnia.png')
        check('Sesja dnia: 4 bloki po 5 min', await pg.eval_on_selector_all('[data-blk]', 'e => e.length') == 4)
        await pg.click('#nav button[data-view="jam"]')
        await pg.wait_for_timeout(200)
        await pg.click('#jRec')
        await pg.wait_for_timeout(2300)
        await pg.evaluate("""async () => { const s=ms=>new Promise(r=>setTimeout(r,ms)); for (const n of [65,67,69,71,72,0,65,67,69,71]) { if(!n){await s(800);continue;} blueHourTest.midi(n,true); await s(120); blueHourTest.midi(n,false); await s(130);} }""")
        now = await pg.inner_text('#jNow')
        await pg.screenshot(path=f'{OUT}/14-jam-nagrywanie.png')
        await pg.click('#jRec')
        await pg.wait_for_timeout(300)
        rep = await pg.inner_text('#jReport')
        check('Jam: widoczny bieżący akord i raport po nagraniu', now not in ('—', '') and 'fraz' in rep, f'{now} | {rep[:100]}')
        check('Jam: eksport MIDI dostępny po nagraniu', await pg.is_enabled('#jMidi'))
        await pg.click('#nav button[data-view="free"]')
        await pg.wait_for_timeout(150)
        await pg.evaluate("""() => [60,64,67,69].forEach(n => blueHourTest.midi(n, true))""")
        await pg.wait_for_timeout(120)
        alt = await pg.inner_text('#playAlt')
        check('Swobodna gra: C6 z alternatywą Am7/C', (await pg.inner_text('#playSym')) == 'C6' and 'Am7/C' in alt, alt)
        await pg.screenshot(path=f'{OUT}/15-swobodna-gra.png')
        await pg.evaluate("""() => [60,64,67,69].forEach(n => blueHourTest.midi(n, false))""")
        await pg.click('#settingsBtn'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/16-ustawienia.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100)
        await pg.click('#progressBtn'); await pg.wait_for_timeout(200)
        await pg.screenshot(path=f'{OUT}/17-postepy.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100)

        # ── Słownik ──
        await pg.click('#nav button[data-view="learn"]'); await pg.wait_for_timeout(150)
        lesson_before = await pg.evaluate(STATE)
        await pg.click('#nav button[data-view="dict"]'); await pg.wait_for_timeout(200)
        total = await pg.inner_text('.dict-count')
        n_total = int(re.findall(r'\d+', total)[0])
        check('Słownik: lista wszystkich pojęć (≥150)', n_total >= 150, total)
        async def search(q):
            await pg.fill('.dict-search input', q); await pg.wait_for_timeout(150)
            return await pg.eval_on_selector_all('.dict-item', 'e => e.map(x => x.dataset.sel)')
        r1 = await search('septyma wielka'); r2 = await search('half-diminished'); r3 = await search('polton'); r4 = await search('m7b5'); r5 = await search('ii-V-I')
        check('Słownik: wyszukiwanie PL, EN, bez polskich znaków, symbol, skrót',
              'septyma-wielka' in r1 and 'akord-polzmniejszony' in r2 and 'polton' in r3 and 'akord-polzmniejszony' in r4 and len(r5) > 0, [r1[:2], r2[:2], r3[:2], r4[:2], r5[:2]])
        await search('')
        await pg.click('.dict-cats .seg[data-cat="akordy"]'); await pg.wait_for_timeout(120)
        cat = await pg.eval_on_selector_all('.dict-item', 'e => e.length')
        check('Słownik: filtr kategorii zawęża listę', 0 < cat < n_total, cat)
        await pg.click('.dict-item[data-sel="akord-polzmniejszony"]'); await pg.wait_for_timeout(150)
        ent = await pg.inner_text('#dictEntry')
        check('Słownik: hasło ma PL, EN, definicję, przykład, użycie, powiązane, lekcje', all(x in ent for x in ['Akord półzmniejszony', 'Half-diminished', 'Przykład', 'Powiązane', 'W lekcjach']), ent[:120])
        await pg.screenshot(path=f'{OUT}/18-slownik.png')
        await pg.click('#nav button[data-view="learn"]'); await pg.wait_for_timeout(150)
        lesson_after = await pg.evaluate(STATE)
        check('Po słowniku lekcja i etap bez zmian', lesson_before['id'] == lesson_after['id'] and lesson_before['stage'] == lesson_after['stage'], f'{lesson_before} {lesson_after}')

        # wszystkie 52 lekcje × 4 etapy renderują się bez błędów
        bad = await pg.evaluate("""async () => {
          const out = [];
          const N = (await import("./js/lessons.js")).LESSONS.length;
          for (let i = 0; i < N; i++) {
            blueHourTest.openLesson(i, { force: true });
            if (blueHourTest.state().id !== i) { out.push(i + ':open'); continue; }
            for (const s of ['theory', 'example', 'exercise', 'check']) {
              document.querySelector(`.stages [data-s="${s}"]`).click();
              await new Promise(r => setTimeout(r, 5));
              const t = document.getElementById('main').innerText;
              if (blueHourTest.state().stage !== s) out.push(i + ':' + s + ':nostage');
              if (t.length < 120 || /undefined|NaN|\\[object/.test(t)) out.push(i + ':' + s);
            }
            const learn = document.querySelector('.learn')?.textContent || '';
            if (learn.length < 30) out.push(i + ':learn');
          }
          return out;
        }""")
        check('Wszystkie lekcje × 4 etapy renderują się bez pustych pól i błędów', not bad, bad[:8])

        for w, h in [(1280, 720), (1366, 768), (1440, 900), (1920, 1080)]:
            await pg.set_viewport_size({'width': w, 'height': h})
            await pg.evaluate(f"() => blueHourTest.openLesson({L8}, {{force: true}})")
            await pg.wait_for_timeout(250)
            vis = await pg.evaluate("""() => { const r = id => document.getElementById(id).getBoundingClientRect(); const H = innerHeight, W = innerWidth;
              const over = [...document.querySelectorAll('#main *')].filter(e => e.getBoundingClientRect().right > W + 1).length;
              return r('keys').bottom <= H + 1 && r('playBox').right <= W + 1 && r('panicBtn').right <= W + 1 && r('playBox').bottom <= H && over === 0; }""")
            check(f'{w}×{h}: klawiatura, odczyt i „Wycisz nuty” mieszczą się, nic nie wystaje', vis)
            await pg.screenshot(path=f'{OUT}/res-{w}x{h}.png')
        check('Brak błędów JavaScript', not errs, errs[:5])
        await b.close()
    fails = [r for r in results if not r[1]]
    print(f'\n{len(results) - len(fails)}/{len(results)} PASS')
    json.dump([{'name': n, 'pass': ok, 'info': str(i)} for n, ok, i in results], open(f'{OUT}/ui-results.json', 'w'), ensure_ascii=False, indent=1)
    sys.exit(1 if fails else 0)
asyncio.run(main())
