const LANG = process.argv[2] || 'de';
/* Kernlogik: Sync zwischen zwei Geräten (Zusammenführen pro Eintrag, Löschungen, frisches Gerät) und Rechenlogik (e1RM, Satz-Äquivalente, Fett-Untergrenze, Kalorienbedarf, Trend). Aufruf: node tests/core.cjs de|ru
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

  /* ---------- Sync: zwei Geräte ---------- */
  const sy = await ev(async () => {
    const wait = () => new Promise(r => setTimeout(r, 15));
    const d1 = addDays(today(), -3), d2 = addDays(today(), -2), d3 = addDays(today(), -1);
    S.meta.onboarded = true;
    S.meta.syncAt = new Date().toISOString();
    S.days = {};
    S.activities = [{ id: 'act-x', type: 'joggen', date: d1, dur: 30 }];
    smSnap();
    persist();
    const base = JSON.stringify(S);
    const dev = () => { S = loadState(base); smSnap(); };
    /* Gerät A: Gewicht d1 = 80, Aktivität löschen */
    dev();
    await wait();
    S.days[d1] = { weight: 80 };
    S.activities = [];
    persist();
    const A = JSON.stringify(S);
    await wait();
    /* Gerät B (später): Gewicht d1 = 79 überschreibt, neues Gewicht d2, Einstellung geändert */
    dev();
    S.days[d1] = { weight: 79 };
    S.days[d2] = { weight: 81 };
    S.settings.protein = 166;
    persist();
    const B = JSON.stringify(S);
    /* A übernimmt B */
    S = loadState(A);
    smSnap();
    const mA = smMergeIn(JSON.parse(B));
    const resA = { d1: S.days[d1] && S.days[d1].weight, d2: S.days[d2] && S.days[d2].weight, prot: S.settings.protein, acts: S.activities.length, newer: mA.localNewer };
    const AB = JSON.stringify(S);
    /* B übernimmt den zusammengeführten Stand: Löschung von A kommt an */
    S = loadState(B);
    smSnap();
    smMergeIn(JSON.parse(AB));
    const resB = { d1: S.days[d1] && S.days[d1].weight, acts: S.activities.length };
    /* Konflikt-Gegenprobe: alte Änderung (älterer Stempel) verliert gegen neuere */
    await wait();
    S.days[d3] = { weight: 77 };
    persist();
    const newer = JSON.stringify(S);
    const old = JSON.parse(newer);
    old.days[d3] = { weight: 70 };
    old.meta.st['m:days:' + d3] = 1;
    smMergeIn(old);
    const keepNew = S.days[d3].weight;
    /* frisches Gerät ohne Stempel: Cloud-Einstellungen gewinnen, lokale Einträge bleiben */
    S = loadState(base);
    S.meta.syncAt = null;
    S.meta.st = {};
    S.settings.protein = 200;
    S.days[d3] = { weight: 90 };
    smSnap();
    const cloud = JSON.parse(base);
    cloud.settings.protein = 120;
    cloud.meta.st = {};
    smMergeIn(cloud);
    const fresh = { prot: S.settings.protein, local: S.days[d3] && S.days[d3].weight };
    return { resA, resB, keepNew, fresh };
  });
  ok(sy.resA.d1 === 79 && sy.resA.d2 === 81 && sy.resA.prot === 166, 'Sync: neuere Einträge von B kommen an', sy.resA);
  ok(sy.resA.acts === 0, 'Sync: Löschung von A bleibt erhalten', sy.resA);
  ok(sy.resB.d1 === 79 && sy.resB.acts === 0, 'Sync: B übernimmt Löschung von A', sy.resB);
  ok(sy.keepNew === 77, 'Sync: älterer Stand überschreibt nichts Neueres', sy.keepNew);
  ok(sy.fresh.prot === 120 && sy.fresh.local === 90, 'Sync: frisches Gerät nimmt Cloud-Einstellungen, behält lokale Einträge', sy.fresh);

  /* ---------- Rechenlogik ---------- */
  const rc = await ev(() => ({
    e1: Math.round(e1rm(100, 5, 8) * 100) / 100,
    est12: e1rmEst(100, 12, 8),
    est5: Math.round(e1rmEst(100, 5, 8)),
    load: Math.round(loadFor(e1rm(100, 5, 8), 5, 8) * 10) / 10,
    ff: fatFloor(2000),
    fg: [fatG(2000, 30), fatG(2000, 70)],
    drop2: setEq({ done: true, st: 'drop', drops: [{ w: 50 }, { w: 40 }] }),
    drop5: setEq({ done: true, st: 'drop', drops: [{ w: 1 }, { w: 1 }, { w: 1 }, { w: 1 }, { w: 1 }] }),
    myo3: setEq({ done: true, st: 'myo', myo: [5, 4, 3] }),
    undone: setEq({ done: false }),
    sum: setsEq([{ done: true }, { done: true, st: 'myo', myo: [3] }, null])
  }));
  ok(rc.e1 === 123.33 && rc.load === 100, 'e1RM und Rückrechnung', rc);
  ok(rc.est12 === 0 && rc.est5 > 110 && rc.est5 < 130, 'e1RM-Schätzung nur bis 10 Wdh.', rc);
  ok(rc.ff === 45 && rc.fg[0] === 45 && rc.fg[1] === 70, 'Fett-Untergrenze 20 %', rc);
  ok(rc.drop2 === 2 && rc.drop5 === 2 && rc.myo3 === 1.75 && rc.undone === 0 && rc.sum === 2.25, 'Satz-Äquivalente Drop-Set/Myo-Reps', rc);

  /* Kalorienbedarf: 10 Wochen 2000 kcal, −0,5 kg/Woche (wahrer Bedarf 2550), tägliches und wöchentliches Wiegen */
  const tdee = await ev(() => {
    const keep = JSON.stringify(S);
    const run = every => {
      S.days = {};
      S.checkins = [];
      S.settings.startKcal = 2000;
      S.settings.trackMode = 'k';
      const d0 = addDays(today(), -70);
      for (let i = 0; i <= 70; i++) {
        const d = addDays(d0, i);
        S.days[d] = { entries: [{ uid: 'e' + i, food: 'x', name: 'x', meal: 'b', qty: 1, unit: 'g', kcal: 2000, p: 0, f: 0, c: 0 }] };
        if (i % every === 0) S.days[d].weight = 80 - (0.5 * i) / 7;
      }
      const s = series();
      return Math.round(s[s.length - 1].est);
    };
    S.settings.tdee0 = 3000;
    const r = { daily: run(1), weekly: run(7) };
    S = loadState(keep);
    return r;
  });
  ok(Math.abs(tdee.daily - 2550) < 120, 'Bedarf bei täglichem Wiegen nahe 2550', tdee);
  ok(Math.abs(tdee.weekly - 2550) < 200, 'Bedarf bei wöchentlichem Wiegen nahe 2550 (Befund 5)', tdee);

  /* ---------- Startausstattung: Module ---------- */
  const md = await ev(() => {
    const keep = JSON.stringify(S);
    S.settings.mods = undefined;
    S.settings.fast = {};
    S.settings.hook = {};
    const def = ['essen', 'lernen', 'ondemand', 'challenges', 'community', 'fasten', 'webhook'].map(m => modOn(m));
    S.settings.fast = { on: true };
    const fastUsed = modOn('fasten');
    S.settings.fast = {};
    ui.libTab = 'com';
    const lib = viewLibrary();
    const mehr = viewMehr();
    S.settings.mods = { community: true, webhook: true };
    const lib2 = viewLibrary();
    const mehr2 = viewMehr();
    S = loadState(keep);
    ui.libTab = 'cur';
    return { def, fastUsed, comTab: lib.includes('data-v="com"'), hook: mehr.includes('id="g3hook"'), comTab2: lib2.includes('data-v="com"'), hook2: mehr2.includes('id="g3hook"'), lock: mehr.includes('lcToggle') };
  });
  ok(JSON.stringify(md.def) === '[true,true,false,false,false,false,false]', 'Startausstattung: Zusatzmodule standardmäßig aus', md.def);
  ok(md.fastUsed, 'Wer den Fasten-Timer nutzt, behält ihn', md);
  ok(!md.comTab && !md.hook && md.comTab2&& md.hook2, 'Community-Reiter und Webhook nur wenn eingeschaltet', md);

  /* ---------- Coach-Export ---------- */
  const cx = await ev(async () => {
    const keepA = ADMIN.clients;
    const realApi = api, realDel = cxDeliver;
    ADMIN.clients = [{ id: 'u1', username: 'anna', display_name: 'Anna' }, { id: 'u2', username: 'ben', display_name: 'Ben <b>' }];
    const st = { sessions: { 'w01-A': { date: '2026-11-02', logs: { s1: { ex: 'bb_row', sets: [{ w: 60, r: 8, rpe: 8 }] } } } }, days: { '2026-11-02': { weight: 70, entries: [{ kcal: 500, p: 30, c: 50, f: 10 }] } }, activities: [] };
    const fake = async p => (/user_state/.test(p) ? [{ user_id: 'u1', state: st, summary: { name: 'Anna' }, updated_at: '2026-11-03' }] : [{ user_id: 'u1', plan: { name: 'P' } }]);
    api = fake;
    if (typeof __sec_api !== 'undefined') window.__cxTestApi = fake;
    let got = null;
    cxDeliver = async (bytes, name) => { got = { bytes, name }; return true; };
    const origFetch = cxFetch;
    cxFetch = fake;
    await cxExport();
    cxFetch = origFetch;
    api = realApi;
    cxDeliver = realDel;
    ADMIN.clients = keepA;
    if (!got) return null;
    const files = fflate.unzipSync(got.bytes);
    const names = Object.keys(files).sort();
    const tr = fflate.strFromU8(files['anna/training.csv'] || new Uint8Array());
    const body = fflate.strFromU8(files['anna/koerper-ernaehrung.csv'] || new Uint8Array());
    const sj = JSON.parse(fflate.strFromU8(files['anna/stand.json']));
    return { name: got.name, names, tr, body, kg: sj.state.days['2026-11-02'].weight };
  });
  ok(cx && /hybridblock-team-.*\.zip/.test(cx.name), 'Export: ZIP erzeugt', cx && cx.name);
  ok(cx && ['LIESMICH.txt', 'anna/koerper-ernaehrung.csv', 'anna/plan.json', 'anna/stand.json', 'anna/training.csv', 'ben/stand.json', 'uebersicht.csv'].every(n => cx.names.includes(n)), 'Export: alle Dateien je Athlet', cx && cx.names);
  ok(cx && /"60";"8";"8"/.test(cx.tr) && /"70";"500";"30"/.test(cx.body) && cx.kg === 70, 'Export: Training, Körper/Ernährung und Stand vollständig', cx);

  /* ---------- Startseite mit Widgets ---------- */
  const hm = await ev(() => {
    S.meta.onboarded = true;
    S.settings.home = undefined;
    location.hash = '#heute';
    route = { name: 'heute' };
    const h = viewHeute();
    const r = { next: h.includes('hm-next'), rings: h.includes('hm-rings'), weight: h.includes('id="wToday"'), fact: h.includes('class="card fct"'), edit: h.includes('homeEdit'), bulb: h.includes('homeFact') };
    S.settings.home = [['weight', true], ['rings', false]];
    const h2 = viewHeute();
    r.weight2 = h2.includes('id="wToday"');
    r.rings2 = h2.includes('hm-rings');
    r.order = h2.indexOf('id="wToday"') < h2.indexOf('hm-next');
    S.settings.home = undefined;
    return r;
  });
  ok(hm.next && hm.rings && !hm.weight && !hm.fact && hm.edit && hm.bulb, 'Startseite: Standard-Widgets, Fakt nur als Knopf', hm);
  ok(hm.weight2 && !hm.rings2 && hm.order, 'Startseite: Widgets ein/aus und Reihenfolge', hm);

  ok(!errs.length, 'keine Seitenfehler', errs);
  await browser.close();
  server.close();
  if (fails.length) { console.log('FEHLER ' + LANG + ':\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log('OK ' + steps + ' Prüfungen');
})();
