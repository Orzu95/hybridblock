const LANG = process.argv[2] || 'de';
/* Onboarding ohne Konto: Kopf, Fortschritt, Ansichtsstufe, Kolben auf den Hauptseiten. Aufruf: node tests/onboarding.cjs de|en|ru */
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
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 375, height: 660 } });
  await ctx.route(/supabase\.co|openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  await ctx.addInitScript(l => { localStorage.setItem('hb_notour', '1'); if (!localStorage.getItem('hb_lang')) localStorage.setItem('hb_lang', l); }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  const ev = (f, a) => page.evaluate(f, a);
  const tap = async q => { await page.locator(q).first().click(); await page.waitForTimeout(250); };
  const step = () => ev(() => ONB.step);
  /* Zurück-Knopf darf von nichts verdeckt sein, Seite darf nicht seitlich überlaufen */
  const frame = async (name, n) => {
    const r = await ev(() => {
      const b = document.querySelector('.onb .back'), q = b && b.getBoundingClientRect();
      scrollTo(0, 0);
      const p = b && b.getBoundingClientRect(), hit = p && document.elementFromPoint(p.left + p.width / 2, p.top + p.height / 2);
      return { back: !!q && b.contains(hit), on: document.querySelectorAll('.onb-prog i.on').length, over: document.documentElement.scrollWidth - innerWidth, logo: !!document.querySelector('.onb .logo') };
    });
    ok(r.back && r.on === n && r.over <= 0 && !r.logo, 'Kopf bei ' + name, r);
  };
  await page.goto('http://localhost:' + server.address().port + '/');
  await page.waitForSelector('.onb [data-v=noacc]');
  ok(await ev(() => document.querySelector('.onb [data-v=noacc]').getBoundingClientRect().bottom <= innerHeight), '„Ohne Konto starten“ ohne Scrollen sichtbar');
  await tap('[data-v=noacc]');
  await frame('profile', 1);
  for (const [k, v] of [['name', 'Test'], ['age', '31'], ['height', '180'], ['weight', '85'], ['target', '80']]) await page.fill('#ob-' + k, v);
  await tap('[data-act=onbProfile]');
  if (await ev(() => !document.querySelector('#sheet').hidden)) {
    for (const x of await page.locator('#sheetCard input[type=checkbox]').all()) await x.check({ force: true });
    await tap('[data-act=consentYes]');
  }
  if ((await step()) === 'profile') await tap('[data-act=onbProfile]');
  ok((await step()) === 'goals', 'Weiter zum Ziel', await step());
  await frame('goals', 2);
  await page.selectOption('#q-level', 'beginner'); await page.waitForTimeout(200);
  ok(await ev(() => document.querySelector('.lvopt.on').dataset.v === '1' && document.querySelector('#q-level').value === 'beginner'), 'Einsteiger: Basis vorbelegt');
  for (const [k, v] of [['goal', 'hybrid'], ['level', 'intermediate'], ['days', '4'], ['minutes', '60'], ['place', 'gym']]) await page.selectOption('#q-' + k, v);
  await page.waitForTimeout(200);
  ok(await ev(() => document.querySelector('.lvopt.on').dataset.v === '2'), 'Fortgeschritten: Plus vorbelegt');
  await tap('.onb .lvopt[data-v="3"]');
  ok(await ev(() => S.settings.view === 3 && document.querySelector('.lvopt.on').dataset.v === '3' && document.querySelector('#q-days').value === '4'), 'Labor gewählt, Angaben bleiben');
  await tap('[data-act=onbGoals]'); await frame('path', 3);
  await tap('.onb .back'); ok((await step()) === 'goals', 'Zurück geht');
  await tap('[data-act=onbGoals]');
  await tap('[data-act=onbPath][data-v=library]'); await frame('library', 3);
  await tap('[data-act=onbLibOpen]'); await tap('#sheetCard [data-act=onbPick]');
  await frame('days', 4);
  await tap('[data-act=onbGo][data-v=summary]'); await frame('summary', 5);
  await tap('[data-act=onbFinish]'); await page.waitForTimeout(500);
  for (const r of ['heute', 'training', 'essen', 'verlauf', 'lernen']) {
    await ev(x => { location.hash = '#' + x; }, r); await page.waitForTimeout(350);
    ok(await ev(() => !!document.querySelector('#view .top .lvbtn') && document.documentElement.scrollWidth <= innerWidth), 'Kolben auf ' + r);
  }
  await ev(() => { location.hash = '#heute'; }); await page.waitForTimeout(350);
  await tap('.lvbtn'); await tap('#sheetCard .lvopt[data-v="1"]');
  ok(await ev(() => S.settings.view === 1 && document.body.classList.contains('lv1')), 'Kolben schaltet auf Basis');
  ok(!errs.length, 'Keine Fehler', errs);
  await browser.close(); server.close();
  if (fails.length) { console.log('FEHLER\n' + fails.join('\n')); process.exit(1); }
  console.log('OK ' + steps + ' Prüfungen');
})();
