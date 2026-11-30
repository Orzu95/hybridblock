const LANG = process.argv[2] || 'de';
/* Review-Korrekturen 01.12.2026 (Befunde 1, 2, 5, 6, 9, 10, 17, 20). Aufruf: node tests/review.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('g3i')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('g3i', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept()); page.on('console', m => /hook|CSP|Refused/i.test(m.text()) && console.log('CON', m.text()));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();

  /* Befund 1: persist stempelt geänderte Einträge */
  const st = await ev(() => {
    smStamp();
    S.settings.protein = 177;
    persist();
    return (S.meta.st || {})['x:'] !== undefined || Object.keys(S.meta.st || {}).some(k => /settings/.test(k) && S.meta.st[k] > Date.now() - 5000);
  });
  ok(st, 'persist setzt Sync-Stempel');
  /* Befund 1: frisches Gerät, beide ohne Stempel → Cloud gewinnt */
  const mg = await ev(() => {
    const keep = JSON.stringify(S);
    S.meta.syncAt = null;
    S.meta.st = {};
    const r = JSON.parse(keep);
    r.settings.protein = 120;
    r.meta.st = {};
    smMergeIn(r);
    const v = S.settings.protein;
    S = loadState(keep);
    return v;
  });
  ok(mg === 120, 'frisches Gerät übernimmt Cloud-Einstellungen', mg);
  /* Befund 2: fremde Daten werden entschärft, eigene nicht */
  const df = await ev(async () => {
    const realFetch = sbFetch, realTk = token;
    token = async () => 'x';
    sbFetch = async () => [{ state: { plan: { name: '<img src=x onerror=alert(1)>' }, 'k"<': 1 } }];
    const fr = await api('/rest/v1/user_state?user_id=eq.11111111-2222-3333-4444-555555555555&select=state');
    const own = AUTH ? null : 'skip';
    sbFetch = realFetch;
    token = realTk;
    return { n: fr[0].state.plan.name, k: Object.keys(fr[0].state), own };
  });
  ok(!/[<>"]/.test(df.n) && !/[<>"]/.test(df.k.join('')), 'fremder Stand entschärft', df);
  ok(await ev(() => defang({ a: ["x'y", 3, null] }).a[0] === 'x’y'), 'defang rekursiv');
  /* Befund 5: Glättung nach Abstand, unvollständige Tage */
  const tr = await ev(() => {
    const keep = JSON.stringify(S);
    S.days = {};
    S.checkins = [];
    S.settings.startKcal = 2000;
    const d0 = addDays(today(), -70);
    for (let i = 0; i <= 70; i++) {
      const d = addDays(d0, i);
      S.days[d] = { entries: [{ uid: 'e' + i, food: 'x', name: 'x', meal: 'b', qty: 1, unit: 'g', kcal: i === 5 ? 500 : 2000, p: 0, f: 0, c: 0 }] };
      if (i % 7 === 0) S.days[d].weight = 80 - (0.5 * i) / 7;
    }
    const ser = series();
    const last = ser[ser.length - 1];
    const skip = intakeFor(addDays(d0, 5));
    S = loadState(keep);
    return { trend: last.trend, skip };
  });
  ok(tr.trend < 75.8, 'Trend folgt wöchentlichem Wiegen', tr);
  ok(tr.skip === null, 'Tag unter 50 % des Ziels zählt nicht', tr);
  /* Befund 6 */
  const inc = await ev(() => ['scarecrow_cable', 'bb_curl_narrow', 'captain_straight', 'hlr_straps', 'lat_row_drop', 'bb_row', 'rdl', 'legpress', 'hyper45_w'].map(x => incFor(x)));
  ok(JSON.stringify(inc.slice(0, 5)) === '[2.5,2.5,2.5,2.5,2.5]' && inc.slice(5).every(x => x === 5), 'incFor ohne Teilstring-Treffer', inc);
  /* Befund 20 */
  ok(await ev(() => num('1.234,5') === 1234.5 && num('72,5') === 72.5 && num('2.400') === 2.4), 'num mit Tausenderpunkt');
  /* Befund 17: beschädigter Plan bleibt erhalten */
  const lp = await ev(() => {
    const x = JSON.parse(JSON.stringify(S));
    x.plan = { name: 'Mein Plan', sessions: 'kaputt' };
    const s2 = loadState(JSON.stringify(x));
    return { n: s2.plan.name, free: s2.plan.free, arr: Array.isArray(s2.plan.sessions) };
  });
  ok(lp.n === 'Mein Plan' && lp.free && lp.arr, 'kein stiller gk3-Ersatz', lp);
  /* Befund 7: Archiv wird nicht gekürzt */
  const ar = await ev(() => {
    const keep = S.archive;
    S.archive = Array.from({ length: 9 }, (_, i) => ({ until: '2026-01-0' + (i + 1), sessions: {} }));
    persist();
    const n = S.archive.length;
    S.archive = keep;
    persist();
    return n;
  });
  ok(ar === 9, 'Archiv bleibt vollständig', ar);
  /* Befund 2: esc in badge */
  ok(await ev(() => { SESS.zz = { kind: '"><b>x' }; const h = badge('zz'); delete SESS.zz; return !/<b>x/.test(h); }), 'badge escaped');

  ok(!errs.length, 'keine Seitenfehler', errs);
  await browser.close();
  server.close();
  if (fails.length) { console.log('FEHLER ' + LANG + ':\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log('OK ' + steps + ' Prüfungen');
})();
