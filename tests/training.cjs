const LANG = process.argv[2] || 'de';
/* Aufgeräumte Training-Seite (training.js, hb-v202): Heute zuerst, Gruppen, Wochen-Menü; Reihenfolge dauerhaft auch in Wochen mit eigenen Übungen;
   freies Training mit einem Abschluss. Aufruf: node tests/training.cjs de|en|ru */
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
  await ev(() => { S.settings.mode = 'fixed'; S.block.startedOn = S.block.startAt = addDays(today(), -2); const dow = parseISO(today()).getDay(); save(); });
  await go('#training');
  ok((await vis('.tr-now')) === 1, 'Heute-Karte da');
  ok(await ev(() => document.querySelector('.tr-now').getBoundingClientRect().bottom < innerHeight * 0.6), 'Heute-Karte im ersten Bildschirm');
  ok(await ev(() => document.querySelector('#view').scrollHeight < innerHeight * 2.6), 'Seite kurz', await ev(() => document.querySelector('#view').scrollHeight / innerHeight));
  ok((await vis('#bodycard')) === 0 && (await vis('.tr-row')) === 3, 'drei Zeilen, zu');
  ok(await ev(() => document.documentElement.scrollWidth <= innerWidth), 'kein seitliches Scrollen');
  /* jede Einheit der Woche genau einmal erreichbar */
  const links = await ev(() => { const h = [...document.querySelectorAll('.tr-now a,.wkcard a.wku')].map(a => a.getAttribute('href')).filter(x => /^#training/.test(x)); return ORDER.map(k => h.includes('#training/' + sKey(1, k))); });
  ok(links.every(Boolean), 'alle Einheiten erreichbar', links);
  for (const [g, sel] of [['plan', '#view [data-act=planEnd]'], ['free', '#view [data-act=gymFree]'], ['stats', '#bodycard']]) {
    await page.click('[data-act=tsOpen][data-g=' + g + ']'); ok((await vis(sel)) === 1, g + ' klappt auf');
  }
  await ev(() => render()); ok((await vis('#bodycard')) === 1, 'bleibt nach render() offen');
  await page.click('.wkcard [data-act=ehTools]'); await page.waitForTimeout(150);
  ok(await ev(() => EH.btns.some(b => b.dataset.act === 'finish')), 'Menü: Woche abschließen');
  await ev(() => document.querySelector('.eh-menu [data-i="' + EH.btns.findIndex(b => b.dataset.act === 'finish') + '"]').click()); await page.waitForTimeout(200);
  ok((await vis('[data-act=finishYes]')) === 1 && await ev(() => document.querySelector('[data-act=finishYes]').getBoundingClientRect().top < innerHeight), 'Rückfrage sichtbar');
  await page.click('[data-act=finishNo]');

  /* alles an einem Tag erledigt → Hinweis auf die nächste Einheit */
  await ev(() => { const a = document.querySelector('.tr-now a[href^="#training/"]'); const m = a.getAttribute('href').slice(10).match(RE_SESS); const w = +m[1], k = m[2]; const s = sess(w, k); s.date = today(); s.logs = {}; planFor(w, k).forEach(p => (s.logs[p.slot] = { ex: p.ex, sets: Array.from({ length: p.sets }, () => ({ w: '50', r: '8', done: true })) })); if (!isGym(k)) s.done = true; save(); render(); });
  ok((await vis('.tr-now')) === 1, 'Heute-Karte nach dem Training');

  /* Reihenfolge „Dauerhaft im Plan“ mit eigenen Übungen je Woche */
  const o = await ev(() => { const k = GYM()[1]; S.plan.wkPlans = {}; for (const w of [1, 2, 3]) S.plan.wkPlans[w] = { [k]: { k, add: planForP(S.plan, w, k).map(wkItemCopy) } }; delete S.plan.wkPlans[1]; save();
    const f = w => planFor(w, k).map(x => x.ex); const b2 = f(2); ordOpen(2, k); ui.ord.scope = 'always'; ui.ord.blocks = ordMove(ui.ord.blocks, 0, 1); ordSave(); return { b2, a2: f(2), a3: f(3), a1: f(1) }; });
  const want = [o.b2[1], o.b2[0]].concat(o.b2.slice(2)).join();
  ok(o.a2.join() === want, 'dauerhaft: diese Woche', o); ok(o.a3.join() === want, 'dauerhaft: spätere Woche mit eigener Liste', o); ok(o.a1.join() === want, 'dauerhaft: Woche ohne eigene Liste', o);

  /* freies Training: ein Abschlussknopf */
  await ev(() => { const a = newActivity(Object.keys(ACT_MAP).find(t => ACT_MAP[t].strength), today()); a.exercises = Object.keys(LIB).slice(0, 2).map(ex => ({ ex, sets: [{ w: '40', r: '8', done: true }] })); a.dur = '45'; save(); location.hash = '#frei/' + a.id; }); await page.waitForTimeout(500);
  ok((await vis('[data-act=gymFinish]')) === 1 && (await vis('[data-act=actDone]')) === 0, 'nur „Training beenden“');
  await page.click('[data-act=gymFinish]'); await page.waitForTimeout(500);
  ok(await ev(() => S.activities[S.activities.length - 1].done === true) && (await vis('#sheet')) === 1, 'beendet und gespeichert, Zusammenfassung offen');
  await ev(() => { closeSheet(); const a = newActivity(Object.keys(ACT_MAP).find(t => ACT_MAP[t].strength), today()); a.exercises = [{ ex: Object.keys(LIB)[0], sets: [{ w: '40', r: '8', done: true }] }]; save(); location.hash = '#frei/' + a.id; }); await page.waitForTimeout(500);
  await page.click('[data-act=gymFinish]'); await page.waitForTimeout(400); await ev(() => closeSheet());
  ok((await vis('[data-act=actDone]')) === 1, 'ohne Dauer: Speichern bleibt möglich');
  await page.click('[data-act=actDone]'); await page.waitForTimeout(300);
  ok((await vis('#a-durtxt')) === 1, 'fehlende Dauer: Feld klappt auf');

  const log = await ev(() => ERRLOG.list.map(x => x.ctx + ': ' + x.msg));
  ok(!log.length, 'Fehlerprotokoll leer', log);
  ok(!errs.length, 'keine JavaScript-Fehler', errs);
  await browser.close(); server.close();
  if (fails.length) { console.error(fails.join('\n')); console.error(`${fails.length} von ${steps} Prüfungen fehlgeschlagen`); process.exit(1); }
  console.log(`Training ok: ${steps} Prüfungen`);
})().catch(e => { console.error(e); process.exit(1); });
