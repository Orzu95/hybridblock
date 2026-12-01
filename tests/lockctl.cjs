const LANG = process.argv[2] || 'de';
/* Lücken openGym N1 Sperrbildschirm. Aufruf: node tests/lockctl.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('lci')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('lci', '1'); } }, LANG);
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
  /* Attrappe des nativen Plugins */
  await ev(() => { window.__lc = []; Object.defineProperty(LKS, 'p', { get: () => ({ show: async o => { window.__lc.push(['show', o]); }, hide: async () => { window.__lc.push(['hide']); }, enabled: async () => ({ value: true }), pending: async () => ({}) }) }); });
  const tgt = await ev(() => { const w = curWeek(); const k = ORDER.find(isGym); return { w, k }; });
  await go('#training/w' + tgt.w + '-' + tgt.k); await page.waitForTimeout(500);
  ok(await ev(() => !window.__lc.some(x => x[0] === 'show')), 'vor dem ersten Satz keine Benachrichtigung');
  const first = await ev(() => { const st = lkNext(curWeek(), ORDER.find(isGym)); return { slot: st.spec.slot, i: st.i, n: st.n }; });
  await ev(() => lkAction('done')); await page.waitForTimeout(500);
  const last = await ev(() => { const s = window.__lc.filter(x => x[0] === 'show'); return s[s.length - 1] && s[s.length - 1][1]; });
  ok(last && last.restEnd > Date.now() && /2/.test(last.text) && last.canDone, 'Satz erledigt → Benachrichtigung mit Pause und Satz 2', last);
  ok(await ev(f => { const w = curWeek(); const s = sess(w, ORDER.find(isGym)); return !!(s.logs[f.slot] && s.logs[f.slot].sets[0].done); }, first), 'erster Satz abgehakt');
  const e0 = await ev(() => TM.end);
  await ev(() => lkAction('add30')); await page.waitForTimeout(300);
  ok((await ev(() => TM.end)) - e0 >= 29000, '+30 s verlängert die Pause');
  await ev(() => lkAction('skip')); await page.waitForTimeout(400);
  const l2 = await ev(() => { const s = window.__lc.filter(x => x[0] === 'show'); return s[s.length - 1][1]; });
  ok(l2.restEnd === 0 && await ev(() => $('#timer').hidden), 'Pause beenden stoppt den Timer', l2);
  await go('#heute'); await page.waitForTimeout(500);
  ok(await ev(() => window.__lc[window.__lc.length - 1][0] === 'hide'), 'außerhalb der Einheit ausgeblendet');
  await go('#mehr'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('lccard')), 'Schalter unter Mehr');
  await page.click('[data-act="lcToggle"]'); await page.waitForTimeout(200);
  ok(await ev(() => S.settings.lockCtl === false), 'ausschaltbar');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
