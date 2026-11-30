const LANG = process.argv[2] || 'de';
/* Workouts on Demand. Aufruf: node tests/ondemand.cjs de|ru
   Alt: Desktop D7 Teil 1 (Essen und Training in 2 Spalten) und Teil 2 (Wochenplaner, Tag kopieren, Rezept mit Kochgewicht, Verlauf 2×2). Aufruf: node tests/d7.cjs de|ru
   Basis: Ablauf-Test: spielt die wichtigsten Abläufe mit echten Klicks durch (ohne Backend) und prüft, was danach gespeichert ist.
   Ergänzt tests/smoke.cjs, das nur das Anzeigen aller Ansichten prüft. Aufruf: node tests/flows.cjs */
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
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'] });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('odi')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('odi', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await page.evaluate(() => { S.settings.mods = Object.fromEntries(MODS().map(([m]) => [m, true])); save(); persist(); }); /* Zusatzmodule sind seit hb-v145 standardmäßig aus */
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82, view: 1, spowi: false }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); save(); });
  await go('#heute'); await page.waitForTimeout(1500); await ev(() => render()); await page.waitForTimeout(400);
  await go('#training'); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('a.odentry[href="#ondemand"]')), 'Einstieg auf Training');
  await go('#ondemand'); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('.odsug') && document.querySelectorAll('.odsug .odwhy li').length >= 1), 'Vorschlag mit Begründung');
  ok(await ev(() => document.querySelectorAll('.odt').length >= 8), 'Sammlungen mit Workouts');
  await page.screenshot({ path: '/tmp/od-' + LANG + '.png', fullPage: true });
  await page.click('[data-act="odEq"][data-v="db"]'); await page.waitForTimeout(200);
  ok(await ev(() => [...document.querySelectorAll('.odt small')].every(x => /Kurzhantel|Dumbbell|гантел/i.test(x.textContent))), 'Filter Kurzhanteln');
  await page.click('[data-act="odSugEq"][data-v="db"]'); await page.waitForTimeout(200);
  const sug = await ev(() => OD.sugT.items.map(i => i.ex).filter(x => LIB[x]));
  ok(sug.length >= 3, 'Vorschlag mit Kurzhanteln', sug);
  /* Morgen Beintag → Beine aussparen */
  const av = await ev(() => [...odTomorrowMuscles()]);
  console.log('morgen belastet', av.join(','));
  /* geleitet */
  await page.click('[data-act="odStart"]'); await page.waitForTimeout(400);
  ok(await ev(() => !document.getElementById('odrun').hidden && /od-prep/.test(document.getElementById('odrun').className)), 'Vollbild-Timer startet');
  const n = await ev(() => OD.run.steps.length);
  for (let i = 0; i < n; i++) await ev(() => document.querySelector('[data-act="odNext"]') && document.querySelector('[data-act="odNext"]').click());
  await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('[data-act="odLog"]')), 'Abschluss-Ansicht');
  await page.screenshot({ path: '/tmp/od-end.png' });
  const v0 = await ev(() => Object.values(weekVolume(curWeek())).reduce((a, b) => a + b, 0));
  await page.click('[data-act="odLog"]'); await page.waitForTimeout(300);
  const v1 = await ev(() => Object.values(weekVolume(curWeek())).reduce((a, b) => a + b, 0));
  ok(v1 > v0, 'zählt ins Wochenvolumen', [v0, v1]);
  ok(await ev(() => S.activities.some(a => a.src === 'ondemand' && a.exercises.length >= 3)), 'als Aktivität gespeichert');
  /* eigenes Workout */
  await go('#ondemand'); await page.waitForTimeout(300);
  await page.click('[data-act="odNew"]'); await page.waitForTimeout(300);
  await page.click('[data-act="odPick"][data-ex="pushup"]'); await page.click('[data-act="odPick"][data-ex="bw_squat"]');
  await page.fill('[data-odf="name"]', 'Test WO'); await page.click('[data-act="odSave"]'); await page.waitForTimeout(300);
  ok(await ev(() => S.odSaved.length === 1 && S.odSaved[0].items.length === 2), 'eigenes Workout gespeichert');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
