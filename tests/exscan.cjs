const LANG = process.argv[2] || 'de';
/* Übung per Foto des Geräts. Aufruf: node tests/exscan.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('xsi')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('xsi', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82, view: 1, spowi: false }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); save(); });
  await go('#heute'); await page.waitForTimeout(1500); await ev(() => render()); await page.waitForTimeout(400);
  await ev(() => {
    AUTH = { uid: '577b4459-ed8f-42b6-b947-6c42d0ecb677', profile: { id: '577b4459-ed8f-42b6-b947-6c42d0ecb677', role: 'client' } };
    window.token = async () => 'tk';
    window.__req = null;
    sbFetch = async (p, o) => { window.__req = JSON.parse(o.body); return { seen: 'Latzugstation mit V-Griff', unclear: false, picks: [{ id: 'latpd_v', conf: 0.8 }, { id: 'latpd', conf: 0.5 }, { id: 'erfunden', conf: 0.4 }], used: 3, limit: 30 }; };
    S.activities.push({ id: 'a1', type: 'kraft', date: today(), week: curWeek(), exercises: [] }); save();
  });
  await ev(() => exPickSheet('a1')); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('xsbtn')), 'Knopf „Gerät fotografieren“');
  await ev(() => xsRun('a1', 'x'.repeat(200))); await page.waitForTimeout(400);
  const rq = await ev(() => ({ mode: window.__req.mode, n: window.__req.cat.split(';').length }));
  ok(rq.mode === 'exercise' && rq.n >= 700, 'Katalog wird mitgeschickt', rq);
  ok(await ev(() => /V-Griff/.test(document.getElementById('sheet').textContent) && document.querySelectorAll('#sheet [data-act="freePickEx"]').length >= 3), 'Ergebnis mit Vorschlägen und Varianten');
  ok(await ev(() => !document.querySelector('#sheet [data-ex="erfunden"]')), 'unbekannte ids verworfen');
  await page.screenshot({ path: '/tmp/xs-' + LANG + '.png' });
  await page.click('#sheet [data-act="freePickEx"]'); await page.waitForTimeout(300);
  ok(await ev(() => S.activities.find(a => a.id === 'a1').exercises[0].ex === 'latpd_v'), 'Übung übernommen');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
