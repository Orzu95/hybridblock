const LANG = process.argv[2] || 'de';
/* Symptom-Check nur bei gemeldeten Stellen. Aufruf: node tests/symp.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('syi')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('syi', '1'); } }, LANG);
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
  const key = await ev(() => { const k = ORDER.find(x => isGym(x)); return 'w' + curWeek() + '-' + k; });
  const open = async () => { await go('#training/' + key); await page.waitForTimeout(400); };
  await open();
  ok(await ev(() => !document.querySelector('#ckb')), 'kein Rücken-Feld mehr');
  ok(await ev(() => !document.querySelector('.symr')), 'ohne Meldung keine Abfrage');
  ok(await ev(() => !!document.querySelector('[data-act="symAdd"]')), 'Link „Meldet sich heute etwas?“');
  await page.click('[data-act="ehPan"][data-pan="ck"]'); /* Abfrage liegt seit hb-v201 unter „Check-in“ */
  await page.click('[data-act="symAdd"]'); await page.waitForTimeout(300);
  await page.click('[data-act="symPick"][data-r="knee"]'); await page.waitForTimeout(300);
  ok(await ev(() => document.querySelectorAll('.symr').length === 1), 'Knie wird abgefragt');
  await ev(() => { EH.key = null; render(); }); await page.waitForTimeout(200);
  ok(await ev(() => document.querySelector('.symr').getClientRects().length > 0), 'offene Abfrage zur Einschränkung ist sofort sichtbar');
  await page.click('[data-act="symSet"][data-r="knee"][data-v="bad"]'); await page.waitForTimeout(300);
  ok(await ev(() => /note-card/.test(document.querySelector('#flags').innerHTML) && !!document.querySelector('#flags .dot.red')), 'deutlich → roter Hinweis');
  const hits = await ev(() => document.querySelectorAll('#flags [data-act="swap"]').length);
  console.log('Tauschknöpfe', hits, await ev(k => { const m = k.match(RE_SESS); return planFor(+m[1], m[2]).map(x => x.ex).join(','); }, key));
  await page.screenshot({ path: '/tmp/symp-' + LANG + '.png', fullPage: true });
  await page.click('[data-act="symSet"][data-r="knee"][data-v="mid"]'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('#flags .dot.amber') && !document.querySelector('#flags .dot.red')), 'spürbar → gelber Hinweis');
  /* Morgen-Nachfrage: Einheit auf gestern datieren */
  await ev(k => { const m = k.match(RE_SESS); sess(+m[1], m[2]).date = addDays(today(), -1); save(); }, key);
  await go('#heute'); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('[data-act="symNext"]')), 'Morgen-Nachfrage auf Heute');
  await page.click('[data-act="symNext"][data-v="1"]'); await page.waitForTimeout(300);
  ok(await ev(() => !document.querySelector('[data-act="symNext"]') && S.meta.sympNext.knee.worse), 'Antwort gespeichert');
  /* Migration alter Rücken-Werte */
  await ev(() => { S.meta.sympMig = 0; S.settings.symp = {}; Object.values(S.sessions)[0].check.back = '3'; });
  await open();
  ok(await ev(() => S.settings.symp.lowback && !!document.querySelector('[data-r="lowback"]')), 'alter Rücken-Verlauf → Unterer Rücken');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
