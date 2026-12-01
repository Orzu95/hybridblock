const LANG = process.argv[2] || 'de';
/* Lücken openGym N3 N13 N36. Aufruf: node tests/gaps5.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('g5i')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('g5i', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept()); page.on('console', m => /hook|CSP|Refused/i.test(m.text()) && console.log('CON', m.text()));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await page.evaluate(() => { localStorage.setItem('hb_setall', '1'); }); /* Einstellungen: alle Bereiche aufgeklappt (seit hb-v151) */
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82, view: 1, spowi: false }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); save(); });
  /* N3 */
  ok(await ev(() => setsEq([{ done: true }, { done: true, st: 'drop', drops: [{ w: 20, r: 8 }] }, { done: true, st: 'drop', drops: [{ w: 20, r: 8 }, { w: 15, r: 6 }, { w: 10, r: 6 }] }, { done: true, st: 'myo', myo: [3, 3, 3] }, { done: false }]) === 1 + 1.5 + 2 + 1.75), 'Drop-Set und Myo-Reps zählen als Satz-Äquivalente');
  const vv = await ev(() => { const w = curWeek(), k = ORDER.find(isGym), sp = planFor(w, k)[0], s = sess(w, k); const ex = actualEx(w, k, sp); s.logs[sp.slot] = { ex, sets: [{ done: true, w: 50, r: 8 }, { done: true, w: 50, r: 8, st: 'drop', drops: [{ w: 40, r: 6 }, { w: 30, r: 6 }] }] }; save(); const m = Object.keys(LIB[ex].muscles).find(m => LIB[ex].muscles[m] === 1); return m ? weekVolume(w)[m] : null; });
  ok(vv === 3, 'Wochenvolumen rechnet Drop-Set mit 2', vv);
  /* N36 */
  await ev(() => {
    S.settings.runTest = { vdot: 45, date: today() };
    S.activities.push({ id: 'p1', type: 'joggen', date: addDays(today(), -7), dur: 50, dist: 10, avgHr: 150, moving: 3000 });
    S.activities.push({ id: 'p2', type: 'joggen', date: today(), dur: 48, dist: 10, avgHr: 146, moving: 2880 });
    S.activities.push({ id: 'p3', type: 'joggen', date: today(), dur: 40, dist: 6, moving: 2100, ivs: [1, 2, 3, 4, 5].map(i => ({ k: 'hi', n: i, sec: 240, plan: 240, dist: 1000 })) });
    save();
  });
  await go('#frei/p2'); await page.waitForTimeout(400);
  const t2 = await ev(() => (document.querySelector('.rf') || {}).textContent || '');
  ok(/12/.test(t2) && t2.length > 20, 'Lauf-Fazit gegen Vorwoche', t2);
  await go('#frei/p3'); await page.waitForTimeout(400);
  const t3 = await ev(() => (document.querySelector('.rf') || {}).textContent || '');
  ok(/5/.test(t3) && /\/km|\/км/.test(t3), 'Intervalle gegen Zielpace', t3);
  /* N13 */
  await ev(() => {
    AUTH = { uid: 'u1', access_token: 'x', user: { id: 'u1' } };
    window.__hist = [];
    api = async (p, o) => { window.__hist.push([p, o && o.method]); if (p.indexOf('/rest/v1/user_state_hist') === 0) return [{ id: 7, saved_at: '2026-11-28T10:00:00Z', state_at: '2026-11-28T09:00:00Z', reason: 'auto', state: { sessions: {}, activities: [{ id: 'old', type: 'joggen', date: '2026-11-01' }], days: {}, settings: { sex: 'm' }, meta: { onboarded: true } } }]; return [{ updated_at: new Date().toISOString() }]; };
  });
  await go('#mehr'); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('[data-act="histOpen"]')), 'Knopf „Frühere Cloud-Stände“');
  await page.click('[data-act="histOpen"]'); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('[data-act="histPick"]')), 'Liste der Stände');
  await page.click('[data-act="histPick"]'); await page.waitForTimeout(200);
  await page.click('[data-act="histGo"]'); await page.waitForTimeout(600);
  ok(await ev(() => S.activities.length === 1 && S.activities[0].id === 'old' && !!S.meta.restoredAt && window.__hist.some(x => /user_state\?on_conflict/.test(x[0]) && x[1] === 'POST')), 'Wiederherstellen ersetzt Stand und lädt hoch');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
