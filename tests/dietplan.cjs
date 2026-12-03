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
  ok(await ev(() => document.querySelectorAll('#sheet:not([hidden]) [data-act="shScope"]').length === 2), 'Einkaufsliste: Auswahl Tag/Woche');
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
  /* Rezepte ohne Plan + Einkaufsliste (hb-v162) */
  await ev(() => { S.dietPlan = null; S.days[today()] = { entries: [] }; save(); });
  await go('#essen'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('.rb-links a[href="#essen/rezepte"]')), 'Link zu Rezepten auf Essen');
  await page.click('.nr-meal [data-act="mealMenu"][data-meal="Abend"]'); await page.waitForTimeout(300);
  await page.click('[data-act="rbForMeal"]'); await page.waitForTimeout(400);
  const rbs = await ev(() => [route.arg, ui.rbM, document.querySelectorAll('.rb-it').length]);
  ok(rbs[0] === 'rezepte' && rbs[1] === 'AB' && rbs[2] >= 8, 'Mahlzeiten-Menü öffnet Rezepte fürs Abendessen', rbs);
  await page.click('[data-act="rbPl"][data-v="VGN"]'); await page.waitForTimeout(300);
  await page.fill('#rbQ', LANG === 'ru' ? 'тофу' : 'tofu'); await page.waitForTimeout(600);
  const nTofu = await ev(() => document.querySelectorAll('.rb-it').length);
  ok(nTofu >= 1 && nTofu < 15, 'Suche filtert', nTofu);
  await page.screenshot({ path: '/tmp/rb-' + LANG + '.png', fullPage: true });
  await page.click('.rb-it'); await page.waitForTimeout(300);
  ok(await ev(() => document.querySelectorAll('#sheet:not([hidden]) [data-act="rbSlot"]').length === 4), 'Rezept-Fenster mit Mahlzeit-Wahl');
  await page.screenshot({ path: '/tmp/rb-rec-' + LANG + '.png' });
  await page.click('[data-act="shAddRec"]'); await page.waitForTimeout(300);
  ok(await ev(() => Object.keys(S.shop.it).length >= 2 && !S.shop.it.olivenoel && !S.shop.it.rapsoel), 'Mahlzeit auf Einkaufsliste, ohne Öl');
  await ev(() => { const r = RECIPES.find(x => x.pl === 'VGN' && x.m === 'AB' && /tofu/i.test(x.n.de)); dpRecSheet(r.id, today(), 'AB', 'browse'); });
  await page.waitForTimeout(200);
  await page.click('[data-act="rbEat"]'); await page.waitForTimeout(400);
  ok(await ev(() => (S.days[today()].entries || []).filter(e => e.meal === 'Abend').length >= 2), 'Einmalig gegessen ohne Plan');
  await ev(() => dpStart('MIX'));
  await go('#essen/einkauf'); await page.waitForTimeout(300);
  await page.click('[data-act="shNew"]'); await page.waitForTimeout(300);
  await page.click('[data-act="shScope"][data-k="week"]'); await page.waitForTimeout(400);
  ok(await ev(() => Object.keys(S.shop.it).length > 15 && !Object.keys(S.shop.it).some(k => SH_PANTRY.has(k))), 'Wochenliste ohne Vorräte');
  ok(await ev(() => /Salz|Соль|Salt/.test(document.querySelector('.sh-pan').textContent)), 'Vorräte werden erwähnt');
  await page.fill('#shOwn', 'Küchenrolle'); await page.click('[data-act="shAddOwn"]'); await page.waitForTimeout(300);
  const cb = await page.$('.sh-i input'); await cb.check(); await page.waitForTimeout(200);
  ok(await ev(() => S.shop.own.length === 1 && Object.values(S.shop.it).some(o => o.ck)), 'Eigener Eintrag und Abhaken gespeichert');
  ok(await ev(() => { const h = shHtmlDoc(); return h.startsWith('<!DOCTYPE html>') && h.includes('type="checkbox"') && h.includes('Küchenrolle'); }), 'HTML-Datei zum Abhaken');
  await page.screenshot({ path: '/tmp/sh-' + LANG + '.png', fullPage: true });
  /* Wissensbank EPL (hb-v163) */
  await ev(() => dpStart('VGN')); await go('#essen/plan'); await page.waitForTimeout(300);
  ok(await ev(() => document.querySelectorAll('.dp-tips .dp-tip').length === 4), 'Vegan-Hinweise sichtbar');
  await ev(() => document.querySelector('.dp-tips').open = true);
  await page.click('.dp-tips [data-act="evOpen"]'); await page.waitForTimeout(1200);
  ok(await ev(() => !document.getElementById('sheet').hidden && /B12/.test(document.getElementById('sheetCard').textContent)), 'Studien-Fenster zu B12 öffnet');
  ok(await ev(() => { const xs = EVID.items.filter(x => x.c === 'EPL'); return xs.length === 45 && xs.every(x => x.sl && x.sl.h && x.sl.q && x.sl.q.w.length === 3); }), '45 EPL-Einträge mit Lernkarten');
  if (LANG === 'ru') ok(await ev(() => /[а-я]/i.test(EVID.by['ERNPL-112'].sl.h) && /[а-я]/i.test(EVID.cats.EPL)), 'EPL auf Russisch');
  ok(await ev(() => dpSlotTarget('VGN', today(), 'MI').p >= 30), 'Vegan: mind. 30 g Protein je Hauptmahlzeit');
  await page.screenshot({ path: '/tmp/dp-tips-' + LANG + '.png' });
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK ' + steps + ' Prüfungen');
  await browser.close(); server.close();
  process.exit(fails.length ? 1 : 0);
})();
