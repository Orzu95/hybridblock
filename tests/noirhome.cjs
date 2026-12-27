const LANG = process.argv[2] || 'de';
/* Gestaltung Noir Schritt 3: Athleten-Startseite am Desktop. Aufruf: node tests/noirhome.cjs de|ru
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
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'] });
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


  await ev(() => { S.settings.mode = 'fixed'; const d = today(); S.days[d] = { entries: [{ id: 'e1', meal: 'fruehstueck', name: 'Haferflocken', kcal: 380, p: 13, f: 7, c: 60, g: 100 }] };
    for (let i = 0; i < 14; i++) { const x = addDays(d, -i); S.health[x] = Object.assign(S.health[x] || {}, { sleepMin: 400 + (i % 5) * 20, hrv: 50 + (i % 4) * 5, rhr: 52 }); }
    S.daily[d] = { energy: 4, soreness: 2 }; save(); });
  await go('#heute'); await page.waitForTimeout(600);
  ok(await ev(() => !!document.querySelector('.nx-home') && document.body.classList.contains('dk-home')), 'Bühne auf der Startseite');
  ok(await ev(() => !!document.querySelector('.nx-home .nx-home-t') && document.querySelector('.nx-home .nx-home-t').textContent.length > 2), 'Titel der Einheit', await ev(() => document.querySelector('.nx-home-t') && document.querySelector('.nx-home-t').textContent));
  ok(await ev(() => !!document.querySelector('.nx-home-cta .nx-btn')), 'Knopf Training');
  ok(await ev(() => /\d/.test(document.querySelector('.nx-ready b').textContent)), 'Bereitschaft als Zahl', await ev(() => document.querySelector('.nx-ready b').textContent));
  ok(await ev(() => /380/.test(document.querySelector('.nx-kcal b').textContent) && document.querySelectorAll('.nx-mac').length === 3), 'Kalorien + 3 Makros');
  ok(await ev(() => document.querySelectorAll('.nx-day').length === 7 && document.querySelectorAll('.nx-day.now').length === 1), 'Wochenband Mo–So mit heute');
  ok(await ev(() => document.querySelectorAll('.nx-sbars i').length === 14 && /HRV Ø/.test(document.querySelector('.nx-sbars').parentElement.textContent)), 'Schlaf-Balken + HRV');
  /* lückenhafte Daten wie auf Orzus Handy: keine abgerissenen Linien, Ø statt Strich */
  const sp = await ev(() => { const d = today(); for (let i = 0; i < 14; i++) { const x = addDays(d, -i); S.health[x] = [3, 4, 5, 6, 9].includes(i) ? { sleepMin: 380 + i * 10, hrv: i === 9 ? 48 : undefined } : {}; } save(); render(); return new Promise(r => setTimeout(() => { const b = document.querySelector('.nx-sbars'); r({ no: b.querySelectorAll('i.no').length, txt: b.parentElement.textContent }); }, 400)); });
  ok(sp.no === 9 && /Ø/.test(sp.txt), 'Lückenhafte Schlafdaten', sp);
  ok(await ev(() => getComputedStyle(document.querySelector('.stack.hm .hm-rings') || document.body).display === 'none' || !document.querySelector('.stack.hm>.hm-rings')), 'alte Bereitschafts-Kachel ausgeblendet');
  ok(await ev(() => getComputedStyle(document.querySelector('.nx-home-ph')).backgroundImage.includes('noir-run')), 'Läufer-Silhouette');
  ok(await ev(() => [...document.querySelectorAll('.stack.hm a.card[href="#essen"]')].every(a => getComputedStyle(a).display === 'none')), 'doppelte Ernaehrungs-Kachel ausgeblendet');
  ok(await ev(() => !document.querySelector('.nr-ring') || getComputedStyle(document.querySelector('.nr-ring')).position !== 'absolute'), 'Essen-Ringe unberührt');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: '/tmp/noir_home_' + LANG + '.png' });
  await ev(() => document.querySelector('.nx-ready').click()); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('#sheet')), 'Bereitschaft öffnet Fenster');
  await ev(() => closeSheet()); await page.waitForTimeout(200);
  await page.setViewportSize({ width: 900, height: 900 }); await page.waitForTimeout(500);
  ok(await ev(() => !!document.querySelector('.nx-home') && document.documentElement.scrollWidth <= innerWidth), 'unter 1200 px: Noir ist Standard, kein seitliches Scrollen');
  /* Eigenes Training zählt im Wochenband (27.12.) */
  const wk = await ev(() => {
    const d = addDays(today(), -((new Date(today() + 'T12:00:00').getDay() + 6) % 7));
    const isNow = d === today();
    S.activities.push({ id: 'tfree1', type: 'kraft', date: d, week: curWeek(), src: 'manual', exercises: [{ ex: 'bench', sets: [{ w: 60, r: 8, done: true }] }] });
    S.activities.push({ id: 'tfree2', type: 'gehen', date: today(), week: curWeek(), src: 'hc', dur: 20 });
    const h = nxWeek(curWeek());
    const div = document.createElement('div');
    div.innerHTML = h;
    const days = div.querySelectorAll('.nx-day');
    S.activities = S.activities.filter(a => !/^tfree/.test(a.id));
    return { mon: days[0].classList.contains('done'), lab: days[0].textContent, isNow, nowDone: [...days].find(x => x.classList.contains('now')).classList.contains('done') };
  });
  ok(wk.mon && (wk.isNow || !wk.nowDone), 'Wochenband zählt freies Training, nicht importiertes Gehen', wk);
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
