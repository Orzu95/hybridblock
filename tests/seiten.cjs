const LANG = process.argv[2] || 'de';
/* Aufgeräumte Seiten Heute, Essen, Verlauf, Bibliothek, Einstellungen (seiten.js, hb-v203 ff.). Aufruf: node tests/seiten.cjs de|en|ru */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'www');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0].replace(/\/$/, '/index.html')));
  fs.readFile(p, (e, buf) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    res.end(buf);
  });
});
const fails = [];
let steps = 0;
const ok = (cond, label, info) => { steps++; if (!cond) fails.push(label + (info !== undefined ? ' → ' + JSON.stringify(info) : '')); };

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'] });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await page.goto(base);
  await ev(l => { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); }, LANG);
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); S.settings.mode = 'rotation'; save(); });



  const vis = sel => ev(s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).length, sel);
  /* Heute */
  await ev(() => { S.block.startedOn = S.block.startAt = addDays(today(), -9); for (let i = 24; i >= 0; i--) { const o = dayObj(addDays(today(), -i)); o.weight = 82 - i * 0.02; o.complete = i > 0; o.entries = [{ id: uid(), uid: uid(), name: 'Quark', kcal: 2100, p: 160, f: 60, c: 200, meal: 'Frühstück', qty: 500, unit: 'g' }]; } save(); });
  await go('#heute');
  ok((await vis('#view .top .iconbtn')) === 3, 'Kopf: Suche, Kolben, Einstellungen', await vis('#view .top .iconbtn'));
  ok((await vis('.stack.hm>.note-card')) <= 1, 'höchstens ein Hinweis');
  if (await vis('[data-act=seNotes]')) { await page.click('[data-act=seNotes]'); ok((await vis('.stack.hm>.note-card')) > 1, 'weitere Hinweise klappen auf'); }
  ok(await ev(() => document.querySelector('#view').lastElementChild.classList.contains('se-foot')), 'Nebensachen am Ende');
  await page.click('.se-foot [data-act=homeEdit]'); await page.waitForTimeout(150); ok((await vis('#sheet .hm-ed')) === 1, 'Startseite anpassen öffnet sich'); await ev(() => closeSheet());
  ok(await ev(() => document.documentElement.scrollWidth <= innerWidth), 'kein seitliches Scrollen');

  /* Essen */
  await go('#essen');
  const y = q => ev(s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY : -1; }, q);
  ok((await y('.nr-macros')) < (await y('.nr-search')) && (await y('.nr-search')) < (await y('.nr-meal')), 'Makros → Suche → Mahlzeiten');
  ok((await y('.nr-meal')) < 700, 'erste Mahlzeit im ersten Bildschirm', await y('.nr-meal'));
  ok((await vis('#view .top .iconbtn')) === 3 && (await vis('.daynav a[href="#ernaehrung"]')) === 1, 'Rückblick am Datum');
  ok((await vis('.dp-teaser')) === 0, 'Ernährungsplan eingeklappt');
  await page.click('[data-act=seOpen][data-g=plan]'); ok((await vis('.dp-teaser')) === 1 && (await vis('.rb-links')) === 1, 'Ernährungsplan und Rezepte klappen auf');
  await page.click('[data-act=seOpen][data-g=goals]'); ok((await vis('[data-act=msOpen]')) === 1, 'Makros anpassen erreichbar');
  ok((await vis('[data-act=water]')) === 1 && (await vis('[data-act=nrWeight]')) >= 1, 'Wasser und Gewicht sichtbar');

  /* Verlauf */
  await ev(() => { for (let i = 0; i < 14; i++) S.health[addDays(today(), -i)] = { sleepMin: 420 + i, steps: 8000 }; for (let n = 0; n < 2; n++) GYM().slice(0, 2).forEach((k, j) => { const s = sess(1 + n, k); s.date = addDays(today(), -8 + n * 3 + j); planFor(1 + n, k).forEach(q => (s.logs[q.slot] = { ex: q.ex, sets: Array.from({ length: q.sets }, () => ({ w: String(50 + n * 5), r: '8', rpe: '8', done: true })) })); }); save(); });
  await go('#verlauf');
  const T = await ev(() => ({ w: $t('Gewicht'), k: $t('Kraft (geschätztes 1RM)'), b: $t('Trainingstage'), s: $t('Schlaf'), p: $t('Ruhepuls') }));
  const seen = () => ev(() => [...document.querySelectorAll('#view .se-vt .card h2')].filter(e => e.getClientRects().length).map(e => e.textContent.trim()));
  let h = await seen(); ok(h.includes(T.w) && !h.includes(T.b) && !h.includes(T.s), 'Reiter Körper', h);
  await page.click('[data-act=seTab][data-v=train]'); h = await seen(); ok(h.includes(T.k) && h.includes(T.b) && !h.includes(T.w), 'Reiter Training', h);
  ok((await vis('.se-ex')) === 0 && (await vis('[data-act=seEx]')) === 1, 'Übungsliste gekürzt'); await page.click('[data-act=seEx]'); ok((await vis('.se-ex')) > 0, 'alle Übungen anzeigen');
  await page.click('[data-act=seTab][data-v=rec]'); h = await seen(); ok(h.includes(T.s) && !h.includes(T.p), 'Reiter Erholung, Ruhepuls ohne Daten fehlt', h);
  await ev(() => render()); ok((await vis('.se-vt[data-vt=rec]')) === 1, 'Reiter bleibt nach render()');
  ok(await ev(() => { const t = document.querySelector('.se-vt[data-vt=rec] .chart .ax'); return t.getBoundingClientRect().height >= 9; }), 'Achsenschrift lesbar');

  /* Bibliothek */
  await go('#library');
  const lib = await ev(() => ({ all: Object.values(LIBRARY).filter(p => !p.module && libVisible(p) && PLAN_COVER[p.id]).length, tiles: new Set([...document.querySelectorAll('.se-shelf .pc-tile')].map(t => t.dataset.pcv)).size, sh: document.querySelectorAll('.se-shelf').length }));
  ok(lib.all === lib.tiles && lib.sh >= 5, 'jeder Plan steht in einer Reihe', lib);
  ok((await vis('[data-act=libAsk]')) === 1 && (await vis('[data-act=genPlan]')) === 1, 'Plan finden und erstellen');
  ok(await ev(() => document.documentElement.scrollWidth <= innerWidth), 'Bibliothek: Seite scrollt nicht seitlich');
  await page.click('.se-sh [data-act=libGoal]'); await page.waitForTimeout(300);
  ok((await vis('.se-shelf')) === 0 && (await vis('.pc-grid .pc-tile')) > 2 && (await vis('.seg [data-act=libGoal]')) > 3, 'Alle zu einem Ziel, mit Filter zurück');
  await page.click('.seg [data-act=libGoal][data-v=""]'); await page.waitForTimeout(300); ok((await vis('.se-shelf')) >= 5, 'zurück zu den Reihen');
  /* Einstellungen */
  await ev(() => { localStorage.removeItem('hb_setopen'); localStorage.removeItem('hb_setall'); });
  await go('#mehr');
  ok((await vis('.set-g>summary')) >= 5 && (await ev(() => document.querySelectorAll('.set-g[open]').length)) === 0 && await ev(() => document.querySelector('#view').scrollHeight <= innerHeight * 1.2), 'Einstellungen: kurze Liste');
  ok(await ev(() => [...document.querySelectorAll('.set-g>summary small')].every(x => x.textContent.trim().length > 3)), 'jede Zeile sagt, was drin ist');
  await ev(() => srGoSetting($t('Sprache'))); await page.waitForTimeout(300);
  ok((await vis('.set-g[data-g=look] .card')) >= 3 && (await vis('[data-act=lvSet]')) === 3, 'Suche öffnet den Bereich; Ansichtsstufe steht dort');
/*WEITER*/
  const log = await ev(() => ERRLOG.list.map(x => x.ctx + ': ' + x.msg));
  ok(!log.length, 'Fehlerprotokoll leer', log);
  ok(!errs.length, 'keine JavaScript-Fehler', errs);
  await browser.close(); server.close();
  if (fails.length) { console.error(fails.join('\n')); console.error(`${fails.length} von ${steps} Prüfungen fehlgeschlagen`); process.exit(1); }
  console.log(`Seiten ok: ${steps} Prüfungen`);
})().catch(e => { console.error(e); process.exit(1); });
