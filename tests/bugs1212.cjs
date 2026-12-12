const LANG = process.argv[2] || 'de';
/* Bugs 12.12.: eigene Alternative aus der Suche, Volumen-Ausgleich ohne Doppel, Sperrbildschirm folgt der aktuellen Übung. Aufruf: node tests/bugs1212.cjs de|ru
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

  await ev(() => { window.__lc = []; Object.defineProperty(LKS, 'p', { get: () => ({ show: async o => { window.__lc.push(['show', o]); }, hide: async () => { window.__lc.push(['hide']); }, enabled: async () => ({ value: true }), pending: async () => ({}) }) }); });
  const tgt = await ev(() => { const w = curWeek(); const k = ORDER.find(isGym); return { w, k }; });
  await go('#training/w' + tgt.w + '-' + tgt.k); await page.waitForTimeout(500);
  /* 1. Variantenfenster: Suche nach beliebiger Übung */
  const slots = await ev(t => planFor(t.w, t.k).map(p => p.slot), tgt);
  const sl = slots[1];
  await ev(t => variantsSheet(t.w, t.k, t.sl), Object.assign({ sl }, tgt)); await page.waitForTimeout(250);
  ok(await ev(() => !!document.querySelector('#sheetCard #cxalt [data-act="cxSearch"]')), 'Knopf „Andere Übung suchen“ in der Karte');
  await page.screenshot({ path: '/tmp/vs_' + LANG + '.png' });
  await page.click('[data-act="cxSearch"]'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('exq') && document.querySelectorAll('#exlist [data-act="freePickEx"]').length > 50), 'Suche mit Bibliothek offen');
  const pick = await ev(t => { const cur = actualEx(t.w, t.k, planFor(t.w, t.k).find(p => p.slot === t.sl)); return Object.keys(LIB).find(id => id !== cur && exAvailable(id) && !LIB[id].cardio && !/^cx_/.test(id)); }, Object.assign({ sl }, tgt));
  await ev(p => document.querySelector('#exlist [data-act="freePickEx"][data-ex="' + p + '"]').click(), pick); await page.waitForTimeout(300);
  ok(await ev(t => sess(t.w, t.k).swaps[t.sl] === t.pick, Object.assign({ sl, pick }, tgt)), 'gewählte Übung als Alternative (nur heute) getauscht');
  ok(await ev(t => !S.swaps[t.sl], Object.assign({ sl }, tgt)), 'nicht dauerhaft');
  /* 2. Volumen-Ausgleich: vorhandene Übung bekommt Sätze statt Doppel */
  const vb = await ev(t => {
    const sp = planFor(t.w, t.k).find(p => { const e = LIB[actualEx(t.w, t.k, p)]; return e && e.muscles && Object.keys(e.muscles).some(m => e.muscles[m] >= 1); });
    const e = LIB[actualEx(t.w, t.k, sp)]; const m = Object.keys(e.muscles).find(x => e.muscles[x] >= 1);
    const s = sess(t.w, t.k); s.extra = (s.extra || []).concat([{ slot: 'vb_' + m + '_x1', ex: sp.ex, sets: 3, reps: '10–15', rpe: 8, rest: 60, type: 'dp', note: 'Volumen-Ausgleich' }]); save();
    render();
    const s2 = sess(t.w, t.k);
    return { left: (s2.extra || []).filter(x => /^vb_/.test(x.slot)).length, extra: (s2.logs[sp.slot] || {}).extra || 0, vb: (s2.logs[sp.slot] || {}).vb || 0, dup: planFor(t.w, t.k).filter(p => p.slot === 'vb_' + m + '_x1').length };
  }, tgt);
  ok(vb.left === 0 && vb.extra >= 3 && vb.vb === 3 && vb.dup === 0, 'doppelte Ausgleichsübung → Zusatzsätze der vorhandenen Übung', vb);
  /* 3. Sperrbildschirm folgt der Übung, an der gearbeitet wird */
  const lk = await ev(t => {
    const list = planFor(t.w, t.k).filter(p => p.sets);
    const a = list[0], b = list[2];
    const s = sess(t.w, t.k);
    s.logs[a.slot] = { ex: actualEx(t.w, t.k, a), sets: [{ w: '50', r: '10', done: true, t: Date.now() - 600000 }] };
    s.logs[b.slot] = { ex: actualEx(t.w, t.k, b), sets: [{ w: '20', r: '12', done: true, t: Date.now() }] };
    LKS.focus = null; save();
    const n1 = lkNext(t.w, t.k);
    LKS.focus = { key: t.w + '-' + t.k, slot: list[3].slot };
    const n2 = lkNext(t.w, t.k);
    return { b: b.slot, n1: n1.spec.slot, i1: n1.i, f: list[3].slot, n2: n2.spec.slot };
  }, tgt);
  ok(lk.n1 === lk.b && lk.i1 === 1, 'zuletzt abgehakte Übung zuerst, nicht der vergessene Satz vorne', lk);
  ok(lk.n2 === lk.f, 'angetippte Übungskarte wird übernommen', lk);
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
