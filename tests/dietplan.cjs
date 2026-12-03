const LANG = process.argv[2] || 'de';
/* Ernährungspläne (hb-v161). Aufruf: node tests/dietplan.cjs de|ru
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
  ok(await ev(() => RECIPES.length === 355 && RECIPES.every(r => r.z.every(z => getFood('b_' + z[0])))), 'Alle 355 Rezepte, alle Zutaten im Grundkatalog');
  await go('#essen'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('.dp-teaser[href="#essen/plan"]')), 'Teaser-Karte auf Essen');
  await go('#essen/plan'); await page.waitForTimeout(300);
  ok(await ev(() => document.querySelectorAll('[data-act="dpChoose"]').length === 9), '9 Ernährungsformen zur Auswahl');
  await page.screenshot({ path: '/tmp/dp-pick-' + LANG + '.png', fullPage: true });
  await page.click('[data-act="dpChoose"][data-pl="LOW"]'); await page.waitForTimeout(400);
  ok(await ev(() => S.dietPlan && S.dietPlan.pl === 'LOW' && Object.keys(S.dietPlan.w).length === 7), 'Plan LOW mit 7 Tagen erstellt');
  ok(await ev(() => document.querySelectorAll('.dp-mc').length === 4), '4 Mahlzeiten-Karten');
  const dev = await ev(() => { const t = dpDayTarget(today()); let k = 0; dpSlots().forEach(s => (k += dpScale(DP_R[S.dietPlan.w[today()][s]], dpSlotTarget('LOW', today(), s)).tot.kcal)); return Math.round((k / t.kcal) * 100); });
  ok(dev > 85 && dev < 115, 'Tagessumme nahe am Kalorienziel', dev);
  await page.screenshot({ path: '/tmp/dp-plan-' + LANG + '.png', fullPage: true });
  await page.click('.dp-mc [data-act="dpEat"][data-s="FR"]'); await page.waitForTimeout(300);
  ok(await ev(() => (S.days[today()].entries || []).filter(e => e.meal === 'Frühstück').length >= 2), 'Gegessen trägt Zutaten ins Frühstück ein');
  await page.click('[data-act="dpUneat"][data-s="FR"]'); await page.waitForTimeout(300);
  ok(await ev(() => !(S.days[today()].entries || []).length), 'Rückgängig entfernt die Einträge');
  const before = await ev(() => S.dietPlan.w[today()].MI);
  await page.click('.dp-mc [data-act="dpSwap"][data-s="MI"]'); await page.waitForTimeout(300);
  ok(await ev(b => S.dietPlan.w[today()].MI !== b && DP_R[S.dietPlan.w[today()].MI].m === 'MI', before), 'Tauschen wählt anderes Mittagessen');
  await page.click('.dp-mc [data-act="dpRecipe"][data-s="AB"]'); await page.waitForTimeout(300);
  ok(await ev(() => document.querySelectorAll('#sheet:not([hidden]) .dp-steps li').length >= 2), 'Rezept-Fenster mit Schritten');
  await page.screenshot({ path: '/tmp/dp-rec-' + LANG + '.png' });
  await ev(() => closeSheet());
  await page.click('[data-act="dpShop"]'); await page.waitForTimeout(300);
  ok(await ev(() => document.querySelectorAll('#sheet:not([hidden]) .dp-shop').length > 10), 'Einkaufsliste mit Zutaten');
  await ev(() => closeSheet());
  await page.click('[data-act="dpPickOpen"]'); await page.waitForTimeout(300);
  await page.click('[data-act="dpChoose"][data-pl="PREP"]'); await page.waitForTimeout(400);
  ok(await ev(() => Object.keys(S.dietPlan.w).some(d => S.dietPlan.w[d].rest === 'MI')), 'Meal-Prep: Reste vom Vorabend als Mittagessen');
  for (const pl of ['MIX','VEG','VGN','MED','BUD','OST','FAST']) { await ev(p => { dpStart(p); }, pl); }
  ok(await ev(() => { const w = S.dietPlan.w; return Object.keys(w).every(d => DP_SLOTS.every(s => DP_R[w[d][s]] && DP_R[w[d][s]].pl === 'FAST')); }), 'Alle Pläne erzeugen vollständige Tage');
  await go('#essen'); await page.waitForTimeout(300);
  ok(await ev(() => document.querySelectorAll('.dp-inl').length >= 3), 'Geplante Rezepte in leeren Mahlzeiten');
  await page.screenshot({ path: '/tmp/dp-essen-' + LANG + '.png', fullPage: true });
  await page.click('.dp-inl [data-act="dpEat"]'); await page.waitForTimeout(300);
  ok(await ev(() => (S.days[today()].entries || []).length > 0), 'Gegessen direkt aus der Mahlzeiten-Karte');
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK ' + steps + ' Prüfungen');
  await browser.close(); server.close();
  process.exit(fails.length ? 1 : 0);
})();
