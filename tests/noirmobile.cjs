const LANG = process.argv[2] || 'de';
/* Gestaltung Noir Schritt 4: Handy-Vorschau (Schalter, Heute, Training, Essen). Aufruf: node tests/noirmobile.cjs de|ru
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


  await ev(() => { S.settings.mode = 'fixed'; S.settings.lang = LANG; const d = today(); S.days[d] = { entries: [{ id: 'e1', meal: 'fruehstueck', name: 'Haferflocken', kcal: 380, p: 13, f: 7, c: 60, g: 100 }] };
    for (let i = 0; i < 14; i++) { const x = addDays(d, -i); S.health[x] = Object.assign(S.health[x] || {}, { sleepMin: 400 + (i % 5) * 20, hrv: 50 + (i % 4) * 5, rhr: 52 }); }
    S.daily[d] = { energy: 4, soreness: 2 }; save(); });
  await go('#heute'); await page.waitForTimeout(500);
  ok(await ev(() => !!document.querySelector('.nx-home') && document.documentElement.dataset.look === 'noir'), 'ohne Wahl ist Noir der Standard');
  await ev(() => { S.settings.theme = 'light'; save(); render(); }); await page.waitForTimeout(300);
  ok(await ev(() => !document.querySelector('.nx-home') && !document.documentElement.dataset.look), 'helles Thema bleibt hell');
  await ev(() => { delete S.settings.theme; localStorage.removeItem('hb_theme'); themeApply(); save(); render(); }); await page.waitForTimeout(300);
  await go('#mehr'); await page.waitForTimeout(400);
  ok(await ev(() => document.querySelectorAll('[data-act="nxLook"]').length === 2), 'Look-Wahl in den Einstellungen');
  await ev(() => document.querySelector('[data-act="nxLook"][data-v="noir"]').click()); await page.waitForTimeout(400);
  ok(await ev(() => S.settings.look === 'noir' && document.documentElement.dataset.look === 'noir'), 'Wahl speichert und setzt den Look');
  ok(await ev(() => getComputedStyle(document.body).backgroundColor === 'rgb(11, 11, 13)'), 'Grund Asphalt', await ev(() => getComputedStyle(document.body).backgroundColor));
  await page.screenshot({ path: '/tmp/nxm_mehr_' + LANG + '.png' });
  await go('#heute'); await page.waitForTimeout(700);
  ok(await ev(() => !!document.querySelector('.nx-home') && document.body.classList.contains('nx-m')), 'Heute mit Bühne');
  ok(await ev(() => document.querySelector('.nx-home').getBoundingClientRect().width <= 390), 'passt in die Breite', await ev(() => document.querySelector('.nx-home').getBoundingClientRect().width));
  ok(await ev(() => document.documentElement.scrollWidth <= 392), 'kein seitliches Scrollen', await ev(() => document.documentElement.scrollWidth));
  await page.waitForTimeout(1500);
  await page.screenshot({ path: '/tmp/nxm_heute_' + LANG + '.png' });
  await page.screenshot({ path: '/tmp/nxm_heute2_' + LANG + '.png', fullPage: true });
  const key = await ev(() => sKey(curWeek(), ORDER[0]));
  await go('#training/' + key); await page.waitForTimeout(700);
  ok(await ev(() => getComputedStyle(document.querySelector('.ex-h .nm')).fontFamily.includes('Oswald')), 'Übungsname Oswald');
  await ev(() => { const c = document.querySelector('.set .chk'); if (c) c.click(); }); await page.waitForTimeout(400);
  ok(await ev(() => { const d = document.querySelector('.set.done .chk'); return d && /255, 84, 6/.test(getComputedStyle(d).backgroundColor); }), 'erledigter Satz Orange', await ev(() => { const d = document.querySelector('.set.done .chk'); return d && getComputedStyle(d).backgroundColor; }));
  await ev(() => window.scrollTo(0, 0));
  await page.screenshot({ path: '/tmp/nxm_training_' + LANG + '.png' });
  await ev(() => { const e = document.querySelector('.ex'); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 70); }); await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/nxm_training2_' + LANG + '.png' });
  await go('#essen'); await page.waitForTimeout(600);
  ok(await ev(() => getComputedStyle(document.querySelector('.nr-ring circle')).strokeWidth === '6px'), 'Essen-Ring dünn');
  await page.screenshot({ path: '/tmp/nxm_essen_' + LANG + '.png' });
  for (const r of ['training', 'verlauf', 'lernen']) {
    await go('#' + r); await page.waitForTimeout(600);
    ok(await ev(() => getComputedStyle(document.querySelector('#view h1') || document.body).fontFamily.includes('Oswald')), r + ': Überschrift Oswald');
    await page.screenshot({ path: '/tmp/nxm_' + r + '_' + LANG + '.png' });
  }
  await go('#mehr'); await page.waitForTimeout(300);
  await ev(() => document.querySelector('[data-act="nxLook"][data-v="classic"]').click()); await page.waitForTimeout(300);
  ok(await ev(() => S.settings.look === 'classic' && !document.documentElement.dataset.look && !document.body.classList.contains('nx-m')), 'zurück auf Klassisch');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
