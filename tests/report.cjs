const LANG = process.argv[2] || 'de';
/* Lücken openGym Bericht nach der Einheit. Aufruf: node tests/report.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('rpi')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('rpi', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept()); page.on('console', m => /hook|CSP|Refused/i.test(m.text()) && console.log('CON', m.text()));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82, view: 1, spowi: false }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); save(); });
  await ev(() => {
    window.__n = [];
    Object.defineProperty(NOTIF, 'p', { get: () => ({ checkPermissions: async () => ({ display: 'granted' }), cancel: async () => {}, schedule: async o => window.__n.push(o.notifications[0]), addListener: () => {} }) });
    Object.defineProperty(HEALTH, 'native', { get: () => true }); S.healthMeta = S.healthMeta || {}; S.healthMeta.source = 'hc';
    window.__hc = 0; hcSync = async () => { window.__hc++; const w = curWeek(), k = ORDER.find(isGym); sess(w, k).watch = { kcal: 412, avgHr: 128, dur: 62 }; };
    const w = curWeek(), k = ORDER.find(isGym), sp = planFor(w, k)[0], s = sess(w, k);
    s.logs[sp.slot] = { ex: actualEx(w, k, sp), sets: [{ done: true, w: 60, r: 8, rpe: 8 }, { done: true, w: 60, r: 8, rpe: 8 }] }; s.date = today(); save();
    finSheet(w, k, true);
  });
  await page.waitForTimeout(300);
  const n1 = await ev(() => window.__n[0] && { at: +new Date(window.__n[0].schedule.at) - Date.now(), t: window.__n[0].title, rp: window.__n[0].extra.rp });
  ok(n1 && n1.at > 80000 && n1.rp.kind === 'sess', 'Rückfall-Benachrichtigung nach 90 s geplant', n1);
  await ev(() => rpRun()); await page.waitForTimeout(300);
  const n2 = await ev(() => window.__n[window.__n.length - 1]);
  ok(await ev(() => window.__hc >= 1 && S.meta.rpPending.done), 'Health Connect abgeglichen', await ev(() => [window.__hc, JSON.stringify(S.meta.rpPending)]));
  ok(n2 && /412 (kcal|ккал)/.test(n2.body) && /128 (bpm|уд\/мин)/.test(n2.body) && +new Date(n2.schedule.at) - Date.now() < 5000, 'Bericht mit Uhr-Daten sofort', n2 && n2.body);
  /* GPS-Lauf */
  await ev(() => { S.activities.push({ id: 'r9', type: 'joggen', date: addDays(today(), -5), dur: 50, dist: 10, avgHr: 150, moving: 3000 }, { id: 'r10', type: 'joggen', date: today(), dur: 48, dist: 10, avgHr: 145, moving: 2880 }); rpSchedule({ kind: 'act', id: 'r10' }); });
  await ev(() => rpRun()); await page.waitForTimeout(200);
  const n3 = await ev(() => window.__n[window.__n.length - 1]);
  ok(n3 && /12/.test(n3.body) && /10/.test(n3.title), 'Lauf-Bericht mit Vergleich', n3 && [n3.title, n3.body]);
  await go('#mehr'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('rpcard')), 'Schalter unter Mehr');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
