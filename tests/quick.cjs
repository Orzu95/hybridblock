const LANG = process.argv[2] || 'de';
/* Schnell eintragen + Grundkatalog (hb-v157). Aufruf: node tests/quick.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('g3i')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('g3i', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept()); page.on('console', m => /hook|CSP|Refused/i.test(m.text()) && console.log('CON', m.text()));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); save(); });
  /* Grundkatalog */
  ok(await ev(() => FOODBASE.length > 150 && FOODBASE.every(f => f.names.de && f.names.en && f.names.ru && f.kcal >= 0)), 'Grundkatalog geladen, alle mit DE/EN/RU');
  ok(await ev(() => !!getFood('b_huehnerbrust') && getFood('b_haferflocken').kcal > 300), 'getFood findet Grundnahrungsmittel');
  await go('#essen'); await page.waitForTimeout(300);
  await ev(() => { offQuery = async () => ({ list: [], errs: [] }); ui.meal = 'Mittag'; ui.foodTab = 'search'; addSheet(); });
  await page.waitForTimeout(200);
  await page.fill('#q', LANG === 'ru' ? 'курин' : 'hahnchen');
  await ev(() => offSearch(document.getElementById('q').value));
  await page.waitForTimeout(300);
  const hit = await ev(() => [...document.querySelectorAll('#results [data-act="pick"]')].map(x => x.dataset.id));
  ok(hit.includes('b_huehnerbrust'), 'Suche ohne Umlaut/RU findet Hähnchenbrust', hit);
  await page.click('#results [data-act="pick"][data-id="b_huehnerbrust"]'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('qq')), 'Mengen-Fenster öffnet');
  await ev(() => { document.getElementById('qq').value = '200'; });
  await page.click('[data-act="confirmAdd"]'); await page.waitForTimeout(300);
  const e1 = await ev(() => (S.days[today()].entries || []).find(e => e.food === 'b_huehnerbrust'));
  ok(e1 && Math.round(e1.kcal) === 240 && e1.meal === 'Mittag', 'Eintrag 200 g = 240 kcal', e1);
  ok(await ev(() => !S.foods.b_huehnerbrust), 'Grundkatalog landet nicht in eigenen Lebensmitteln');
  /* Mahlzeit wiederholen: Eintrag nach gestern verschieben, heute leer */
  await ev(() => { const y = addDays(today(), -1); S.days[y] = { entries: S.days[today()].entries }; S.days[today()].entries = []; save(); render(); });
  await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('[data-act="mealRepeat"][data-meal="Mittag"]')), 'Knopf „wie gestern“ bei leerer Mahlzeit');
  await page.evaluate(() => document.querySelector('[data-act="mealRepeat"]').scrollIntoView({block:'center'})); await page.screenshot({ path: '/tmp/quick-rep-' + LANG + '.png' });
  await page.click('[data-act="mealRepeat"][data-meal="Mittag"]'); await page.waitForTimeout(300);
  ok(await ev(() => (S.days[today()].entries || []).filter(e => e.meal === 'Mittag').length === 1), 'Ein Tipp übernimmt die Mahlzeit');
  ok(await ev(() => !document.querySelector('[data-act="mealRepeat"][data-meal="Mittag"]')), 'Knopf verschwindet danach');
  await page.screenshot({ path: '/tmp/quick-' + LANG + '.png' });
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK ' + steps + ' Prüfungen');
  await browser.close(); server.close();
  process.exit(fails.length ? 1 : 0);
})();
