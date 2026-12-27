const LANG = process.argv[2] || 'de';
/* Plan vorzeitig beenden → freies Training, danach neuer Plan. Aufruf: node tests/planend.cjs de|ru|en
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
  const ctx = await browser.newContext({ viewport: { width: 400, height: 860 }, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'] });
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
  await ev(() => { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', LANG); });
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); S.settings.mode = 'rotation'; save(); });


  await ev(() => { S.settings.mode = 'fixed'; S.sessions['w1-A'] = { date: today(), logs: { x: { ex: 'bench', sets: [{ w: 60, r: 8, done: true }] } } }; save(); });
  await go('#training'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('[data-act="planEnd"]')), 'Knopf Plan beenden');
  await ev(() => document.querySelector('[data-act="planEnd"]').click()); await page.waitForTimeout(200);
  ok(await ev(() => !!document.querySelector('[data-act="planEndYes"]')), 'Rückfrage');
  await page.screenshot({ path: '/tmp/planend_' + LANG + '.png' });
  await ev(() => document.querySelector('[data-act="planEndYes"]').click()); await page.waitForTimeout(500);
  ok(await ev(() => S.plan.noPlan && !S.plan.sessions.length && !ORDER.length), 'Plan beendet → frei', await ev(() => S.plan));
  ok(await ev(() => S.archive.length >= 1 && !!S.archive.slice(-1)[0].sessions['w1-A']), 'Alter Plan im Archiv');
  ok(await ev(() => !document.querySelector('[data-act="planEnd"]') && !!document.querySelector('[href="#library"]')), 'Freies Training mit Plan wählen');
  await page.screenshot({ path: '/tmp/planend2_' + LANG + '.png' });
  for (const look of ['classic', 'noir']) {
    await ev(l => { S.settings.look = l; save(); }, look);
    await go('#heute'); await page.waitForTimeout(400);
    ok(await ev(() => document.querySelector('#view') && document.querySelector('#view').textContent.length > 50), 'Heute ohne Plan (' + look + ')');
    await go('#training'); await page.waitForTimeout(300);
    ok(await ev(() => document.querySelector('#view').textContent.length > 50), 'Training ohne Plan (' + look + ')');
  }
  await page.screenshot({ path: '/tmp/planend3_' + LANG + '.png' });
  await ev(() => { switchPlan(makePlan('gk3')); });
  ok(await ev(() => !S.plan.noPlan && ORDER.length > 0 && S.block.week === 1), 'Neuer Plan danach');
  await go('#heute'); await page.waitForTimeout(300);
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
