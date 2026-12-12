const LANG = process.argv[2] || 'de';
/* Lücken openGym kleine Lücken. Aufruf: node tests/gaps4.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('g4i')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('g4i', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept()); page.on('console', m => /hook|CSP|Refused/i.test(m.text()) && console.log('CON', m.text()));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await page.evaluate(() => { localStorage.setItem('hb_setall', '1'); }); /* Einstellungen: alle Bereiche aufgeklappt (seit hb-v151) */
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82, view: 1, spowi: false }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); S.days[today()] = { entries: [{ uid: 'e1', food: 'x', name: 'Haferflocken', meal: 'Frühstück', qty: 100, unit: 'g', kcal: 1372, p: 13, f: 7, c: 59 }], weight: '82' }; save(); });
  /* kJ */
  await go('#essen'); await page.waitForTimeout(400);
  const kc = await ev(() => document.querySelector('main, #app').textContent);
  await ev(() => { S.settings.kj = true; save(); render(); }); await page.waitForTimeout(300);
  const kj = await ev(() => document.querySelector('main, #app').textContent);
  ok(/kJ|кДж/.test(kj) && !/\d\s?(kcal|ккал)\b/.test(kj.replace(/kcal = |ккал = /g, '')), 'Essen-Seite in kJ', kj.match(/.{0,20}(kcal|ккал).{0,10}/g));
  ok(/5\D?740/.test(kj), '1372 kcal → 5740 kJ', (kj.match(/\d[\d.,  ]*\s?(kJ|кДж)/g) || []).slice(0, 5));
  ok(/kcal|ккал/.test(kc), 'ohne Schalter weiter kcal');
  /* Ernährung ohne Rot */
  await ev(() => { S.settings.kj = false; S.days[today()].entries[0].kcal = 9000; save(); render(); }); await page.waitForTimeout(300);
  ok(await ev(() => !document.querySelector('.nr-ring .t-red') && ![...document.querySelectorAll('.nr-m i')].some(i => /signal/.test(i.getAttribute('style') || ''))), 'kein Rot bei zu viel');
  /* Schuhe */
  await go('#mehr'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('shoecard') && !!document.getElementById('kjcard') && !!document.querySelector('[data-act="foodCsv"]')), 'Karten unter Mehr');
  await page.click('#shoecard [data-act="shoeEdit"]'); await page.waitForTimeout(200);
  await page.fill('#sh-n', 'Blau'); await page.fill('#sh-s', await ev(() => addDays(today(), -10))); await page.fill('#sh-m', '300');
  await page.click('[data-act="shoeSave"]'); await page.waitForTimeout(200);
  await ev(() => { S.activities.push({ id: 'r1', type: 'joggen', date: addDays(today(), -2), dist: 10.5, dur: 55 }, { id: 'r2', type: 'joggen', date: addDays(today(), -30), dist: 8, dur: 40 }, { id: 'r3', type: 'rad', date: today(), dist: 40, dur: 80 }); save(); render(); });
  await page.waitForTimeout(300);
  ok(/10[.,]?\d?\s*\/\s*300 km|11 \/ 300 km|10 \/ 300 km/.test(await ev(() => document.getElementById('shoecard').textContent)), 'Kilometer nur ab Datum und nur Läufe', await ev(() => document.getElementById('shoecard').textContent));
  await go('#frei/r1'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('sh-pick')), 'Schuh im Lauf wählbar');
  /* K6: zweiter Schuh als Standard fürs Laufband */
  await go('#mehr'); await page.waitForTimeout(300);
  await ev(() => document.querySelector('#shoecard .btn.sm[data-act="shoeEdit"]').click()); await page.waitForTimeout(200);
  await page.fill('#sh-n', 'Band'); await page.fill('#sh-s', await ev(() => addDays(today(), -10)));
  await page.check('.sh-t[value="laufband"]');
  await page.click('[data-act="shoeSave"]'); await page.waitForTimeout(200);
  await ev(() => { S.activities.push({ id: 'r4', type: 'laufband', date: today(), dist: 5, dur: 30 }, { id: 'r5', type: 'joggen', date: today(), dist: 6, dur: 33 }); save(); render(); });
  await page.waitForTimeout(300);
  ok(await ev(() => { const L = S.settings.shoes; const band = L.find(x => x.name === 'Band'), blau = L.find(x => x.name === 'Blau'); const a4 = S.activities.find(a => a.id === 'r4'), a5 = S.activities.find(a => a.id === 'r5'); return a4.shoe === band.id && a5.shoe === blau.id; }), 'Standardschuh je Sportart', await ev(() => [S.settings.shoeBy, S.settings.shoeId, S.activities.filter(a => /r[45]/.test(a.id)).map(a => a.shoe)]));
  /* Grundumsatz */
  await ev(() => { S.settings.bfLog = [{ d: today(), v: 15, m: 'bia' }]; save(); });
  await go('#verlauf'); await page.waitForTimeout(500);
  ok(await ev(() => /Cunningham/.test(document.body.textContent)), 'Grundumsatz nach Cunningham');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
