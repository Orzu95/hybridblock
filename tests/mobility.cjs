const LANG = process.argv[2] || 'de';
/* Mobility: Routinen, Auswahl, Heute-Karte, Player, Beweglichkeitstest mit Ampel und Verlauf. Aufruf: node tests/mobility.cjs de|ru|en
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
  await (async()=>{})();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'] });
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


  await ev(() => { S.settings.lang = LANG; save(); });
  /* Daten */
  ok(await ev(() => Object.keys(MOB_EX).length === 43 && Object.keys(MOB_RT).length === 12 && Object.keys(MOB_TST).length === 7), 'Daten vollständig');
  ok(await ev(() => Object.values(MOB_RT).every(r => r.items.every(i => MOB_EX[i.id]))), 'Routinen verweisen auf Übungen');
  /* Bauen und Regeln */
  ok(await ev(() => { const p = mobBuild('hip'); return p.items.length >= 5 && p.items.every(i => i.unit === 'sec' ? i.val >= 20 : i.val > 0); }), 'Routine Hüfte gebaut');
  ok(await ev(() => { S.settings.mobPreg = true; const p = mobBuild('lowback'); delete S.settings.mobPreg; return !p.items.some(i => MOB_EX[i.id].supine || MOB_EX[i.id].prone) && p.notes.includes('preg'); }), 'Schwanger: ohne Rücken-/Bauchlage');
  ok(await ev(() => { S.settings.mobHyper = true; const p = mobBuild('hip'); delete S.settings.mobHyper; return !p.items.some(i => MOB_EX[i.id].passive); }), 'Hypermobil: kein passives Dehnen');
  ok(await ev(() => { S.settings.wuNoBand = true; const p = mobBuild('ankle'); delete S.settings.wuNoBand; return !p.items.some(i => MOB_EX[i.id].eq === 'band'); }), 'Kein Band');
  ok(await ev(() => { S.settings.q = Object.assign({}, S.settings.q, { pain: { ankle: {} } }); const p = mobBuild('ankle'); const pk = mobPick(); delete S.settings.q.pain; return !p.items.some(i => MOB_EX[i.id].art === 'load') && p.notes.includes('gentle') && pk.why.includes('pain'); }), 'Körperkarte: sanft, Vorschlag');
  /* Auswertung */
  const evs = await ev(() => ({
    r6: mobEval('wblt', { l: 6, r: 6.5 }).light, g11: mobEval('wblt', { l: 11, r: 11 }).light, asym: mobEval('wblt', { l: 11, r: 13 }), big: mobEval('hipir', { l: 20, r: 45 }).big,
    lvl: mobEval('squat', { v: 1 }).light, wf: mobEval('wallflex', { v: 0 }).light, chg: mobChange('wblt', { l: 9, r: 9 }, { l: 7, r: 7.5 }), nochg: mobChange('wblt', { l: 8, r: 8 }, { l: 7, r: 7.5 })
  }));
  ok(evs.r6 === 'red' && evs.g11 === 'green' && evs.asym.light === 'yellow' && evs.asym.asym && evs.big && evs.lvl === 'yellow' && evs.wf === 'green' && evs.chg === 1 && evs.nochg === 0, 'Ampel, Seitenvergleich, MDC', evs);
  ok(await ev(() => { S.settings.age = 55; const v = mobEval('wblt', { l: 9.5, r: 9.5 }).light; S.settings.age = 31; return v === 'green' && mobEval('wblt', { l: 9.5, r: 9.5 }).light === 'yellow'; }), 'Altersanpassung');
  /* Heute-Karte */
  await go('#heute'); await page.waitForTimeout(500);
  ok(await ev(() => !!document.querySelector('#mob-card [data-act="mobGo"]')), 'Mobility-Karte auf Heute');
  await page.screenshot({ path: '/tmp/mob_card_' + LANG + '.png' });
  /* Player */
  await ev(() => mobStart('ankle')); await page.waitForTimeout(400);
  ok(await ev(() => !!document.getElementById('wu-p') && document.querySelector('.wu-name').textContent.length > 3), 'Player offen');
  await page.screenshot({ path: '/tmp/mob_play_' + LANG + '.png' });
  for (let i = 0; i < 15; i++) { const done = await ev(() => !document.querySelector('[data-act="wuNext"]')); if (done) break; await ev(() => document.querySelector('[data-act="wuNext"]').click()); await page.waitForTimeout(80); }
  ok(await ev(() => !!document.querySelector('.wu-end')), 'Abschluss-Bildschirm');
  await ev(() => document.querySelector('[data-act="wuEnd"]').click()); await page.waitForTimeout(400);
  ok(await ev(() => S.mobLog.length === 1 && S.mobLog[0].key === 'ankle'), 'Einheit protokolliert');
  ok(await ev(() => /✓/.test(document.getElementById('mob-card').textContent)), 'Karte zeigt erledigt');
  /* Test-Ablauf */
  await ev(() => mobTestStart()); await page.waitForTimeout(300);
  ok(await ev(() => document.querySelectorAll('#mob-tst .mob-how li').length >= 3 && document.querySelectorAll('[data-act="mobNum"]').length === 2), 'Test 1 mit Anleitung und Eingabe');
  const fill = async (l, r) => { await page.fill('[data-act="mobNum"][data-s="l"]', String(l)); await page.fill('[data-act="mobNum"][data-s="r"]', String(r)); };
  await fill(7, 7.5); await ev(() => document.querySelector('[data-act="mobTNext"]').click()); await page.waitForTimeout(150);
  ok(await ev(() => document.querySelectorAll('.mob-lv').length === 6), 'Stufen-Test links/rechts');
  await page.screenshot({ path: '/tmp/mob_test_' + LANG + '.png' });
  await ev(() => { document.querySelector('.mob-lv[data-s="l"][data-v="1"]').click(); document.querySelector('.mob-lv[data-s="r"][data-v="2"]').click(); document.querySelector('[data-act="mobTNext"]').click(); }); await page.waitForTimeout(150);
  ok(await ev(() => !!document.querySelector('[data-act="mobInclOn"]')), 'Handy-Neigungsmesser angeboten');
  /* Schmerz beim Hüfttest */
  await ev(() => document.querySelector('[data-act="mobTPain"]').click()); await page.waitForTimeout(100);
  await ev(() => document.querySelector('[data-act="mobTPainT"][data-t="sharp"]').click()); await page.waitForTimeout(100);
  ok(await ev(() => /ärztlich|doctor|врач/i.test(document.getElementById('sheetCard').textContent)), 'Schmerz: Abbruch mit Hinweis');
  for (let i = 0; i < 6; i++) { const end = await ev(() => !document.querySelector('[data-act="mobTNext"]')); if (end) break; await ev(() => document.querySelector('[data-act="mobTNext"]').click()); await page.waitForTimeout(100); }
  ok(await ev(() => S.mobTests.length === 1 && S.mobTests[0].r.wblt.l === 7 && S.mobTests[0].r.hipir.pain === 'sharp'), 'Test gespeichert', await ev(() => S.mobTests));
  ok(await ev(() => document.querySelectorAll('.mob-row').length >= 3 && !!document.querySelector('.mob-row .mob-dot.red')), 'Ergebnis mit Ampel');
  ok(await ev(() => [...document.querySelectorAll('#sheetCard [data-act="mobGo"]')].some(b => b.dataset.k === 'ankle')), 'Empfehlung Sprunggelenk');
  await page.screenshot({ path: '/tmp/mob_res_' + LANG + '.png' });
  ok(await ev(() => !!(S.settings.mobLock || {}).hip && !mobBuild('hip').items.some(i => MOB_EX[i.id].reg.includes('hip'))), 'Region nach Schmerz gesperrt');
  ok(await ev(() => mobPick().why.includes('test') || mobPick().key === 'ankle'), 'Vorschlag aus Test', await ev(() => mobPick()));
  /* Übersicht */
  await ev(() => mobHub()); await page.waitForTimeout(200);
  ok(await ev(() => document.querySelectorAll('#sheetCard [data-act="mobGo"]').length === 12 && document.querySelectorAll('#sheetCard [data-act="mobTog"]').length === 7 && !!document.querySelector('[data-act="mobUnlock"]')), 'Übersicht');
  await page.screenshot({ path: '/tmp/mob_hub_' + LANG + '.png' });
  await ev(() => { document.querySelector('[data-act="mobTog"][data-f="mobOp"]').click(); }); await page.waitForTimeout(150);
  ok(await ev(() => S.settings.mobOp === true && mobPick().block), 'OP-Sperre');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
