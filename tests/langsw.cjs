const LANG = process.argv[2] || 'de';
/* Lücken openGym Sprachwechsel. Aufruf: node tests/langsw.cjs de|ru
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
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'], });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('lsi')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('lsi', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept()); page.on('console', m => /hook|CSP|Refused/i.test(m.text()) && console.log('CON', m.text()));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); save(); persist(); });
  await go('#mehr'); await page.waitForTimeout(400); await page.evaluate(() => document.querySelectorAll('details.set-g').forEach(d => (d.open = true))); /* Bereiche sind seit hb-v206 zuerst zugeklappt */
  const to = await ev(() => (LANG === 'ru' ? 'en' : 'ru'));
  await page.click('[data-act="setLang"][data-v="' + to + '"]'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('#sheet:not([hidden]) [data-act="langGo"]')), 'Hinweis vor dem Neustart');
  ok(/перезапуст|restart/i.test(await ev(() => document.getElementById('sheet').textContent)), 'Text in Zielsprache');
  await page.click('[data-act="langNo"]'); await page.waitForTimeout(200);
  ok(await ev(() => localStorage.getItem('hb_lang') !== (LANG === 'ru' ? 'en' : 'ru')), 'Abbrechen wechselt nicht');
  await page.click('[data-act="setLang"][data-v="' + to + '"]'); await page.waitForTimeout(200);
  await Promise.all([page.waitForNavigation({ timeout: 10000 }).catch(() => {}), page.click('[data-act="langGo"]')]);
  await page.waitForTimeout(1200);
  ok((await ev(() => LANG)) === to, 'nach Neustart neue Sprache', await ev(() => LANG));
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
