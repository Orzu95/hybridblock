const LANG = process.argv[2] || 'de';
/* Angeleitetes Warm-up: Typ je Einheit, Karte, Player, Aufwärmsätze, freies Training. Aufruf: node tests/warmup.cjs de|ru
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
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'] });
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


  await ev(() => { S.settings.lang = LANG; save(); });
  /* Typ-Erkennung */
  const kinds = await ev(() => ({
    knee: wuKindFromEx([{ ex: 'fs', sets: 4 }, { ex: 'legpress', sets: 3 }, { ex: 'legext', sets: 3 }, { ex: 'calf_st', sets: 3 }]),
    hip: wuKindFromEx([{ ex: 'rdl_db', sets: 4 }, { ex: 'ht', sets: 3 }, { ex: 'curl_seated', sets: 3 }]),
    push: wuKindFromEx(Object.keys(LIB).filter(id => LIB[id].muscles && LIB[id].muscles.ch >= 1).slice(0, 3).map(ex => ({ ex, sets: 3 }))),
    pull: wuKindFromEx(Object.keys(LIB).filter(id => LIB[id].muscles && LIB[id].muscles.b >= 1).slice(0, 3).map(ex => ({ ex, sets: 3 }))),
    full: wuKindFromEx([{ ex: 'fs', sets: 3 }, { ex: 'rdl_db', sets: 3 }, ...Object.keys(LIB).filter(id => LIB[id].muscles && LIB[id].muscles.ch >= 1).slice(0, 1).map(ex => ({ ex, sets: 3 })), ...Object.keys(LIB).filter(id => LIB[id].muscles && LIB[id].muscles.b >= 1).slice(0, 1).map(ex => ({ ex, sets: 3 }))])
  }));
  ok(kinds.knee === 'lower_knee_dominant' && kinds.hip === 'lower_hip_dominant' && kinds.push === 'upper_push' && kinds.pull === 'upper_pull' && kinds.full === 'full_body', 'Einheitstyp aus Übungen', kinds);
  ok(await ev(() => { const p = wuBuild('lower_knee_dominant', { ramp: true, noMorning: true }); return !p.items.some(i => ['wup_band_pass_throughs', 'wup_march_arm_circles', 'wup_scap_pushups'].includes(i.id)) && p.items[p.items.length - 1].id === 'wup_specific_ramp_up'; }), 'Beintag ohne Oberkörper, endet mit Aufwärmsätzen');
  ok(await ev(() => wuBuild('lower_knee_dominant', { preset: 5, noMorning: true }).items.length < wuBuild('lower_knee_dominant', { preset: 8, noMorning: true }).items.length), '„Nur 5 Min.“ kürzer');
  ok(await ev(() => { S.settings.q = Object.assign({}, S.settings.q, { pain: { knee: {} } }); const p = wuBuild('run_intervals', { noMorning: true }); delete S.settings.q.pain; return !p.items.some(i => i.id === 'wup_pogo_hops'); }), 'Knie in der Körperkarte: keine Pogo-Hops');
  ok(await ev(() => { S.settings.wuNoBand = true; const p = wuBuild('upper_push', { noMorning: true }); delete S.settings.wuNoBand; return !p.items.some(i => WU_EX[i.id].equipment === 'band'); }), 'Kein Band: Ersatzübungen');
  /* Karte + Player in einer Plan-Einheit */
  const tgt = await ev(() => { const w = curWeek(); const k = ORDER.find(isGym); return { w, k, key: sKey(w, k) }; });
  await go('#training/' + tgt.key); await page.waitForTimeout(600);
  ok(await ev(() => !!document.querySelector('.wu-card [data-act="wuGo"]')), 'Warm-up-Karte in der Einheit');
  const lbl = await ev(() => document.querySelector('.wu-card .wu-head b').textContent);
  ok(lbl.length > 5, 'Titel der Karte', lbl);
  await ev(() => document.querySelector('.wu-card [data-act="wuGo"]').click()); await page.waitForTimeout(500);
  ok(await ev(() => !!document.getElementById('wu-p') && !!document.querySelector('.wu-name').textContent), 'Player offen');
  ok(await ev(() => !!document.getElementById('wu-t')), 'erste Übung mit Timer');
  await page.screenshot({ path: '/tmp/wu_timer_' + LANG + '.png' });
  const t1 = await ev(() => document.getElementById('wu-t').textContent); await page.waitForTimeout(1300);
  const t2 = await ev(() => document.getElementById('wu-t').textContent);
  ok(t1 !== t2, 'Timer läuft', [t1, t2]);
  /* bis zu den Aufwärmsätzen durchklicken */
  for (let i = 0; i < 20; i++) { const done = await ev(() => !!document.querySelector('.wu-ramp') || !document.querySelector('[data-act="wuNext"]')); if (done) break; await ev(() => document.querySelector('[data-act="wuNext"]').click()); await page.waitForTimeout(120); }
  ok(await ev(() => document.querySelectorAll('.wu-rs').length >= 2), 'Aufwärmsätze der ersten Übung', await ev(() => document.querySelectorAll('.wu-rs').length));
  await page.screenshot({ path: '/tmp/wu_ramp_' + LANG + '.png' });
  await ev(() => document.querySelector('[data-act="wuEnd"]').click()); await page.waitForTimeout(500);
  ok(await ev(t => !!sess(t.w, t.k).wu && !document.getElementById('wu-p'), tgt), 'als erledigt gespeichert, Player zu');
  ok(await ev(() => !!document.querySelector('.wu-card.done')), 'Karte zeigt „Aufgewärmt“');
  /* Anpassen */
  await ev(() => document.querySelector('.wu-card [data-act="wuOpts"]').click()); await page.waitForTimeout(300);
  ok(await ev(() => document.querySelectorAll('#sheetCard [data-act="wuSet"]').length > 10 && document.querySelectorAll('#sheetCard [data-act="wuTog"]').length === 3), 'Anpassen-Fenster');
  await ev(() => closeSheet());
  /* Schmerz-Abbruch */
  await ev(() => document.querySelector('.wu-card [data-act="wuGo"]').click()); await page.waitForTimeout(300);
  await ev(() => document.querySelector('[data-act="wuPain"]').click()); await page.waitForTimeout(200);
  ok(await ev(() => /Medizinprodukt|medical|медицинским/.test(document.getElementById('sheetCard').textContent)), 'Schmerz: Hinweis und Abbruch');
  await ev(() => closeSheet());
  /* Ausdauer-Einheit */
  const ck = await ev(() => { const w = curWeek(); const k = ORDER.find(isCardio); return k ? { w, k, key: sKey(w, k), kind: wuKind(w, k) } : null; });
  if (ck) { await go('#training/' + ck.key); await page.waitForTimeout(500); ok(await ev(() => !!document.querySelector('.wu-card')) && /run_|cycling|sprint/.test(ck.kind), 'Ausdauer-Einheit mit passendem Warm-up', ck.kind); }
  /* Freies Training */
  await ev(() => { const a = newActivity('kraft'); a.t0 = Date.now(); save(); location.hash = '#frei/' + a.id; }); await page.waitForTimeout(700);
  await ev(() => closeSheet()); await page.waitForTimeout(200);
  ok(await ev(() => document.querySelectorAll('.wu-card [data-act="wuFree"]').length >= 10), 'Freies Training: Auswahl');
  await page.screenshot({ path: '/tmp/wu_free_' + LANG + '.png' });
  await ev(() => document.querySelector('.wu-card [data-mod="hip"]').click()); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('wu-p')), 'Körperteil-Fokus startet');
  await ev(() => document.querySelector('[data-act="wuQuit"]').click());
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
