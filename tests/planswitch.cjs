const LANG = process.argv[2] || 'de';
/* Planwechsel mit Aktivitäten aus dem alten Plan (Absturz bis hb-v210). Aufruf: node tests/planswitch.cjs de|en|ru */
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('g3i')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('g3i', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept()); page.on('console', m => /hook|CSP|Refused/i.test(m.text()) && console.log('CON', m.text()));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); save(); });
  const bad = () => ev(() => { const e = document.querySelector('[data-view-error]'); return e ? e.querySelector('.src').textContent : null; });
  const views = async l => { for (const h of ['#heute', '#training', '#training/1', '#verlauf', '#mehr', '#track']) { await go(h); const e = await bad(); ok(!e, l + ' ' + h, e); } };
  const actType = await ev(() => Object.keys(ACT_MAP).find(a => ACT_MAP[a].cardio));
  await ev(ty => {
    switchPlan(makePlan('springloaded'));
    const add = (id, d, w, k) => { const a = { id, type: ty, date: d, dur: 30, week: w }; if (k) { a.countsAs = k; const s = sess(w, k); s.date = d; s.cardio = { dur: '30' }; } S.activities.push(a); };
    add('heute', today(), 1, 'D'); add('gestern', addDays(today(), -1), 1, 'D'); add('gleich', addDays(today(), -2), 2, 'C'); add('frei', addDays(today(), -3), 1);
    sess(1, 'D').date = today(); save();
  }, actType);
  await views('alter Plan');
  await ev(() => switchPlan(makePlan('tripleplay')));
  await views('nach Wechsel');
  let r = await ev(() => ({ c: S.activities.filter(a => a.countsAs || a.week).map(a => a.id), n: S.activities.length, done: ORDER.filter(k => [1, 2].some(w => countsAsActivity(w, k))) }));
  ok(!r.c.length && r.n === 4 && !r.done.length, 'alte Aktivitäten gelöst, nichts verloren, nichts fälschlich erledigt', r);
  await ev(() => undoSwitch()); await views('nach Rückgängig');
  r = await ev(() => S.activities.map(a => [a.id, a.countsAs || '', a.week]));
  ok(JSON.stringify(r.find(x => x[0] === 'heute')) === '["heute","D",1]' && r.find(x => x[0] === 'frei')[2] === 1, 'Rückgängig stellt Verknüpfungen her', r);
  /* Bestand mit kaputter Verknüpfung (vor hb-v211) wird beim Start repariert */
  await ev(() => { switchPlan(makePlan('tripleplay')); S.activities.forEach(a => { if (a.id === 'heute') { a.countsAs = 'D'; a.week = 1; delete a.old; } }); save(); persist(); });
  await page.waitForTimeout(400); await boot(); await views('nach Neustart');
  r = await ev(() => [S.plan.tpl, S.activities.find(a => a.id === 'heute')]);
  ok(r[0] === 'tripleplay' && r[1] && !r[1].countsAs, 'Bestand repariert', r);
  /* neue Einheit im neuen Plan bleibt verknüpft */
  r = await ev(ty => { const k = ORDER.find(isCardio), s = sess(1, k); s.date = today(); s.cardio = { dur: '12' }; S.activities.push({ id: 'neu', type: ty, date: today(), dur: 12, week: 1, countsAs: k }); applyPlan(); return S.activities.find(a => a.id === 'neu').countsAs === k; }, actType);
  ok(r, 'neue Verknüpfung bleibt erhalten'); await views('neue Aktivität');
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK ' + steps + ' Prüfungen');
  await browser.close(); server.close();
  process.exit(fails.length ? 1 : 0);
})();
