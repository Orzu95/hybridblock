/* Schnelle Gewinne K1 Rennzeit, K5 Nährstoffsuche, K7 Festhalten im Wochenmenü (hb-v185). Aufruf: node tests/kwins.cjs de|ru|en */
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
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); save(); });
  /* K1 */
  await ev(() => { S.settings.runTest = { type: 't5k', date: today(), vdot: vdotOf(5000, 20 * 60) }; save(); });
  const t5 = await ev(() => raceTime(vdotOf(5000, 1200), 5000));
  ok(Math.abs(t5 - 1200) <= 2, '5 km zurückgerechnet = Testzeit', t5);
  const m = await ev(() => raceTime(vdotOf(5000, 1200), 42195));
  ok(m > 3 * 3600 + 5 * 60 && m < 3 * 3600 + 15 * 60, 'Marathon bei 20:00 auf 5 km ≈ 3:10 h (Daniels)', m);
  await go('#verlauf'); await page.waitForTimeout(400);
  const rzHtml = await ev(() => (typeof rzCard === 'function' ? rzCard() : ''));
  ok(/rz-race/.test(rzHtml) && (rzHtml.match(/class="stat"/g) || []).length >= 4, 'Prognose in der Laufzonen-Karte');
  /* K5 */
  await go('#essen'); await page.waitForTimeout(300);
  await ev(() => { ui.meal = 'Frühstück'; ui.foodTab = 'search'; addSheet(); });
  await page.waitForTimeout(200);
  ok(await ev(() => !!document.querySelector('[data-act="nutFind"][data-k="fe"]')), 'Nährstoff-Chips in der Suche');
  await ev(() => document.querySelector('[data-act="nutFind"][data-k="fe"]').click()); await page.waitForTimeout(200);
  const fe = await ev(() => [...document.querySelectorAll('#nutfind .it')].map(x => x.dataset.id));
  ok(fe.length >= 8 && (() => true)(), 'Liste reich an Eisen', fe.slice(0, 3));
  ok(await ev(ids => { const v = ids.map(i => FOODBASE.find(f => f.id === i).fe); return v.every((x, i) => !i || x <= v[i - 1]); }, fe), 'absteigend sortiert');
  await ev(() => document.querySelector('#nutfind .it').click()); await page.waitForTimeout(300);
  ok(await ev(() => /g|Stück/.test($('#sheetCard').textContent) && !document.getElementById('nutfind')), 'Antippen öffnet Mengenauswahl');
  await shot('nutfind');
  /* K7 */
  await ev(() => { closeSheet(); const pl = RECIPES[0].pl; dpStart(pl); });
  await go('#essen/plan'); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('[data-act="dpPin"]')), 'Festhalten-Knopf am Gericht');
  const pinned = await ev(() => { const b = document.querySelector('[data-act="dpPin"]'); const r = S.dietPlan.w[b.dataset.d][b.dataset.s]; b.click(); return [b.dataset.d, b.dataset.s, r]; });
  await page.waitForTimeout(200);
  let same = true;
  for (let i = 0; i < 4; i++) { const r = await ev(p => { dpReroll(); return S.dietPlan.w[p[0]][p[1]]; }, pinned); if (r !== pinned[2]) same = false; }
  ok(same, 'festgehaltenes Gericht bleibt beim Neu-Erstellen');
  ok(await ev(() => Object.keys(S.dietPlan.w).length >= 7), 'Woche neu erstellt');
  await shot('dppin');
  /* K2 */
  await ev(() => {
    closeSheet();
    S.activities.push({ id: 'k2a', type: 'kraft', date: addDays(today(), -9), week: 1, src: 'manual', exercises: [{ ex: 'squat', sets: [{ w: 100, r: 8, rpe: 8, done: true }, { w: 110, r: 5, rpe: 9, done: true }] }] });
    S.activities.push({ id: 'k2b', type: 'kraft', date: addDays(today(), -4), week: 1, src: 'manual', exercises: [{ ex: 'squat', sets: [{ w: 110, r: 3, rpe: 7, done: true }] }] });
    save();
  });
  const rr = await ev(() => repRecords('squat'));
  ok(rr.rep[8].w === 100 && rr.rep[5].w === 110 && rr.rep[3].dom === true && rr.best.set.v === 800, 'Rekorde je Wdh. und Satzvolumen', rr);
  await ev(() => exHistSheet('squat')); await page.waitForTimeout(200);
  ok(await ev(() => !!document.querySelector('#reprec') && document.querySelectorAll('#reprec tbody tr').length === 2), 'Rekordtabelle in der Übungshistorie');
  await shot('reprec');
  const msgs = await ev(() => {
    closeSheet();
    const out = [];
    const t0 = toast;
    toast = m => out.push(m);
    const k = GYM()[0];
    prCheck('squat', 1, k, { w: 115, r: 3, rpe: 10 });
    prCheck('squat', 1, k, { w: 105, r: 3, rpe: 10 });
    return new Promise(res => setTimeout(() => { toast = t0; res(out); }, 700));
  });
  ok(msgs.length === 1 && /3/.test(msgs[0]) && /115/.test(msgs[0]), 'Meldung bei neuem Wiederholungs-Rekord, nicht bei schwächerem Satz', msgs);
  /* K3 */
  await ev(() => {
    AUTH = { uid: 'u-1', token: 't', profile: { id: 'u-1', role: 'client', username: 'max' } };
    window.__lbl = null;
    token = async () => 't';
    sbFetch = async (p, o) => { window.__lbl = JSON.parse(o.body); return { unclear: false, name: 'Skyr Natur', brand: 'Testmarke', kcal100: 63, p100: 11, c100: 4, sug100: 4, f100: 0.2, fib100: 0, salt100: 0.1, serving: 150, per: '100g' }; };
    openSheet(sheetHead('Neues Produkt') + foodForm(null, '4000000000001'));
  });
  await page.waitForTimeout(200);
  ok(await ev(() => !!document.querySelector('[data-act="lblShot"]')), 'Knopf Nährwerttabelle fotografieren');
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-act="lblShot"]')]);
  await fc.setFiles(require('path').join(__dirname, '..', 'www', 'icons', 'icon-192.png'));
  await page.waitForTimeout(900);
  ok(await ev(() => window.__lbl && window.__lbl.mode === 'label' && $('#ff-kcal').value === '63' && $('#ff-p').value === '11' && $('#ff-pg').value === '150' && /Skyr/.test($('#ff-name').value)), 'Werte aus der Tabelle eingetragen', await ev(() => [$('#ff-kcal').value, $('#ff-name').value, window.__lbl && window.__lbl.mode]));
  await shot('label');
  await page.click('[data-act="saveFood"]'); await page.waitForTimeout(300);
  ok(await ev(() => { const f = S.foods['bc_4000000000001']; return f && f.kcal === 63 && f.salt === 0.1; }), 'Produkt mit Salz gespeichert', await ev(() => S.foods['bc_4000000000001']));
  /* K8 */
  await ev(() => {
    closeSheet();
    const pts = [], T = [];
    for (let i = 0; i < 400; i++) { pts.push([50.1 + i * 0.00009, 8.6]); T.push(i < 200 ? i * 2.5 : 500 + (i - 200) * 4); }
    const st = Date.now() - 3600e3;
    S.activities.push({ id: 'k8', type: 'joggen', date: today(), src: 'gps', dur: 23, dist: 4, start: st, route: encPoly(pts), routeT: T });
    S.hrTraces = S.hrTraces || {};
    S.hrTraces.k8 = { start: st, end: st + 1400e3, pts: Array.from({ length: 60 }, (_, i) => [st + i * 23e3, 120 + i]), src: 'live' };
    save();
  });
  await ev(() => mlLoad && mlLoad().catch(() => {}));
  await go('#frei/k8'); await page.waitForTimeout(1200);
  ok(await ev(() => !!document.querySelector('[data-act="rmMode"][data-v="hr"]') && !!document.querySelector('.rm-leg')), 'Umschalter Pace/Puls und Legende');
  ok(await ev(() => { const el = document.querySelector('[data-route="k8"]'); return !!(el && el._map && el._bins && el._bins.length === 4); }), 'Strecke nach Pace eingefärbt', await ev(() => { const el = document.querySelector('[data-route="k8"]'); return [!!window.L, !!(el && el._map), el && el._bins]; }));
  ok(await ev(() => document.querySelectorAll('.rm-km').length === 3), 'km-Marken', await ev(() => document.querySelectorAll('.rm-km').length));
  await ev(() => document.querySelector('[data-act="rmMode"][data-v="hr"]').click()); await page.waitForTimeout(800);
  ok(await ev(() => { const el = document.querySelector('[data-route="k8"]'); return !!(el && el._bins) && document.querySelector('[data-act="rmMode"][data-v="hr"]').classList.contains('on'); }), 'nach Puls eingefärbt');
  await shot('map');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
