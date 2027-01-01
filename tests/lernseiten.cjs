/* Lernen und Wissen als Themenzeilen (hb-v210). Aufruf: node tests/lernseiten.cjs de|en|ru */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'www');
const LANG = process.argv[2] || 'de';
const SHOTS = process.env.SHOTS || '';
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
const COACH = '11111111-1111-1111-1111-111111111111', ATH = '22222222-2222-2222-2222-222222222222';

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset|ytimg/, r => r.abort());
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '_' + LANG + '.png'), fullPage: true }); };
  await page.goto(base);
  await ev(l => { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); }, LANG);
  await page.goto(base); await page.waitForTimeout(700);
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; S.plan = makePlan('gk3'); applyPlan(); save(); });
  const vis = s => ev(x => [...document.querySelectorAll(x)].filter(e => e.getClientRects().length).length, s);
  const ready = () => page.waitForFunction(() => !!EVID && !!document.querySelector('.ev-cats'), null, { timeout: 15000 });
  /* Lernen */
  await go('#lernen'); await ready(); await shot('lw_lernen');
  ok((await vis('[data-act=qzStart]')) === 1 && !(await vis('.evrow')), 'Lernen: Quiz zuerst, Themen zu');
  ok(await ev(() => document.getElementById('view').scrollHeight < innerHeight * 1.5), 'Lernen höchstens eineinhalb Bildschirme');
  ok(await ev(() => Object.keys(EVID.cats).every(c => document.querySelector('.evrow[data-cat="' + c + '"]'))), 'Lernkarten zu jeder Kategorie');
  await page.click('.tr-row[data-g=ln-opt]'); await page.click('[data-act=qzN][data-v="3"]'); await page.waitForTimeout(200);
  ok((await ev(() => S.settings.qzN)) === 3 && (await vis('[data-act=qzN]')) === 4 && (await vis('#view .linkbtn[data-act=lvOpen]')) === 1, 'Anzahl und Schwierigkeit einstellbar, bleibt offen');
  await page.click('.tr-row[data-g=ln-t1]'); ok((await vis('.evrow')) >= 6, 'Thema klappt auf');
  await page.click('.evrow[data-cat=FAT]'); await page.waitForTimeout(400); ok((await vis('.lcflip')) >= 1, 'Karte öffnet sich');
  await ev(() => closeSheet()); await page.waitForTimeout(400);
  await go('#lernen'); await page.click('[data-act=qzStart]'); await page.waitForTimeout(400); ok((await vis('.qzo')) >= 2, 'Quiz startet');
  /* Wissen */
  await go('#wissen'); await ready(); await shot('lw_wissen');
  ok(await ev(() => Object.keys(EVID.cats).every(c => document.querySelector('a.evrow[href="#wissen/' + c + '"]'))), 'jede Kategorie über die Themen erreichbar');
  ok((await vis('[data-act=rulesOpen]')) === 1 && (await vis('#view a[href="#lernen"]')) === 1, 'So rechnet die App, Quiz und Lernen');
  await page.click('.tr-row[data-g=ev-grade]'); await page.click('[data-act=evGrade][data-v=A]'); await page.waitForTimeout(250);
  ok((await vis('#ev-list .evrow')) > 10 && (await vis('[data-act=evGrade]')) === 5, 'Filter nach Grad, bleibt offen');
  await page.click('[data-act=evGrade][data-v=""]'); await page.waitForTimeout(250);
  await page.type('#ev-q', 'protein', { delay: 30 }); await page.waitForTimeout(300);
  ok((await vis('#ev-list .evrow')) > 3 && (await ev(() => document.activeElement.id + document.activeElement.value)) === 'ev-qprotein', 'Suche behält Fokus und findet');
  await page.fill('#ev-q', ''); await go('#wissen/HYP'); ok((await vis('#ev-list .evrow')) > 5 && !(await vis('#ev-list .evic')), 'Kategorie: schlanke Liste');
  ok(await ev(() => document.documentElement.scrollWidth <= innerWidth + 1), 'nichts läuft über');
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK lernseiten ' + LANG + ': ' + steps + ' Prüfungen');
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
