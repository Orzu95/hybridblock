/* Gestaltung Noir, Schritt 1: Coach-Startseite (Bühne, Team-Puls, Wer braucht dich, Block-Band).
   Aufruf: node tests/noir.cjs [de|en|ru]  (SHOTS=Ordner für Bildschirmfotos) */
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
const C = '11111111-1111-1111-1111-111111111111';

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset|ytimg/, r => r.abort());
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '_' + LANG + '.png') }); };
  await page.goto(base);
  await ev(l => { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); }, LANG);
  await page.goto(base); await page.waitForTimeout(700);
  await ev(C => {
    S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 };
    S.plan = makePlan('gk3'); applyPlan(); save();
    window.__calls = [];
    api = async (p, o) => {
      window.__calls.push([p, o && o.method, o && o.body]);
      if (/\/rest\/v1\/plans\?user_id=eq\./.test(p) && (!o || !o.method)) return [{ plan: makePlan('gk3') }];
      if (/\/rest\/v1\/messages/.test(p) && o && o.method === 'POST') return [Object.assign({ id: 'm' + window.__calls.length, created_at: new Date().toISOString() }, JSON.parse(o.body))];
      return [];
    };
    AUTH = { uid: C, profile: { id: C, role: 'admin', username: 'coach', display_name: 'Coach Orzu' } };
    CC.forUid = C; CC.at = Date.now(); CC.me = {}; CC.myName = 'Coach Orzu';
    const now = new Date().toISOString(), old = new Date(Date.now() - 10 * 864e5).toISOString();
    const mk = (i, name, sum, upd) => ({ id: 'a000000' + i + '-0000-0000-0000-000000000000', username: name.toLowerCase(), display_name: name, summary: sum, updated_at: upd || now, created_at: old });
    const base = { week: 3, nw: 8, weeksLeft: 5, plan: 'Grundlage', lastTrain: addDays(today(), -1), logged7: 6, kcal7: 2300, kcalT: 2400, prot7: 150, protT: 160, quota: [{ w: 2, done: 3, total: 3 }, { w: 3, done: 1, total: 3 }], dots: ['g', 'o', 'o'] };
    ADMIN.clients = [
      mk(1, 'Anna Berg', Object.assign({}, base, { hab: { p: 86, of: 14, list: [{ k: 'steps', d: 6, of: 7 }] }, trend: 64.2, rate: -0.3, sleep7: 450, rhr7: 52, steps7: 9100, ready: 78 })),
      mk(2, 'Ben Kurz', Object.assign({}, base, { readyLow: true, sleepLow: true, hab: { p: 30, of: 14, list: [] }, cf: { due: today(), open: true, over: true, hist: [] } })),
      mk(3, 'Clara Ost', Object.assign({}, base, { weeksLeft: 0 })),
      mk(4, 'Dario Neu', null, old),
      mk(5, 'Eva Lind', Object.assign({}, base, { cf: { due: today(), open: false, over: false, hist: [{ d: today(), a: [] }] }, formLast: today() }))
    ];
    ADMIN.invites = [{ code: 'AB12CD', name: 'Fritz', expires_at: addDays(today(), 5) + 'T00:00:00Z' }];
    ADMIN.reqs = {};
    ADMIN.notes = {};
    ADMIN.tpls = [{ id: 't1', name: 'Grundlage', descr: '', tags: { folder: 'Einsteiger' }, plan: makePlan('gk3'), assigned: [], updated_at: now }];
  }, C);
  await go('#admin');
  await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('.nx-stage') && document.querySelector('.nx-stage').nextElementSibling.classList.contains('tt-grid')), 'Bühne über der Tabelle');
  ok((await ev(() => document.querySelectorAll('.nx-row').length)) === 4, '4 dringendste Athleten', await ev(() => document.querySelectorAll('.nx-row').length));
  ok(await ev(() => /4/.test(document.querySelector('.nx-h em').textContent)), 'Satz mit Anzahl', await ev(() => document.querySelector('.nx-h').textContent));
  ok(await ev(() => document.querySelectorAll('.nx-kpi').length === 3 && /\d/.test(document.querySelector('.nx-kpi .nx-num').textContent)), 'Team-Puls mit Werten');
  ok(await ev(() => document.querySelectorAll('.nx-lane').length === 4), 'Block-Band: 4 Athleten mit Plan', await ev(() => document.querySelectorAll('.nx-lane').length));
  ok(await ev(() => document.querySelectorAll('.nx-blk.end').length === 1), 'endender Block markiert');
  ok(await ev(() => !!document.querySelector('.nx-today') && document.querySelectorAll('.nx-axis span').length >= 2), 'Heute-Linie und Monate');
  ok(await ev(() => getComputedStyle(document.querySelector('.nx-kpi .nx-num')).fontFamily.includes('Oswald')), 'Zahlenschrift Oswald');
  ok(await ev(() => document.fonts.check('500 40px Oswald')), 'Schrift geladen');
  await page.waitForTimeout(2600);
  await page.screenshot({ path: '/tmp/noir_' + LANG + '.png' });
  /* Schritt 2: Cockpit */
  await ev(() => { const a = ADMIN.clients[0]; a.summary.lr = { ld: Array.from({ length: 28 }, (_, i) => (i % 3 ? 0 : 300 + i * 10)), rd: Array.from({ length: 28 }, (_, i) => 55 + (i % 7) * 4) }; a.summary.pain = 'knee_l'; });
  await go('#admin/a0000001-0000-0000-0000-000000000000'); await page.waitForTimeout(700);
  ok(await ev(() => !!document.querySelector('.nx-ck .nx-ck-name') && document.body.classList.contains('dk-ck')), 'Cockpit-Bühne');
  ok(await ev(() => document.querySelectorAll('.nx-ck .nx-ring').length === 4), '4 Ringe');
  ok(await ev(() => /Anna/.test(document.querySelector('.nx-ck .nx-h em').textContent)), 'Zustandssatz mit Name', await ev(() => document.querySelector('.nx-ck .nx-h').textContent));
  ok(await ev(() => !!document.querySelector('.nx-lchart .bars rect') && !!document.querySelector('.nx-lchart .rd')), 'Belastung + Bereitschaft');
  ok(await ev(() => getComputedStyle(document.querySelector('.nx-ck-ph')).backgroundImage.includes('noir-box')), 'Silhouette im Kopf');
  ok(await ev(() => !!document.querySelector('.ck-grid .ck-chat') && !!document.querySelector('.ck-tabs')), 'Spalten und Chat bleiben');
  await ev(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.screenshot({ path: '/tmp/noir_ck_' + LANG + '.png' });
  await page.setViewportSize({ width: 900, height: 900 }); await page.waitForTimeout(400);
  ok(await ev(() => !document.querySelector('.nx-stage')), 'unter 1024 px keine Bühne');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
