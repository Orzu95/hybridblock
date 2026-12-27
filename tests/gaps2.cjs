const LANG = process.argv[2] || 'de';
/* Lücken openGym Paket B. Aufruf: node tests/gaps2.cjs de|ru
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
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'] });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('g2i')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('g2i', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82, view: 1, spowi: false }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); save(); });
  await go('#heute'); await page.waitForTimeout(1500); await ev(() => render()); await page.waitForTimeout(400);
  /* Progression: Doppelte für eine dp-Übung */
  const info = await ev(() => { const w = curWeek(); for (const k of ORDER) { if (!isGym(k)) continue; const sp = planFor(w, k).find(p => p.type === 'dp' && repRange(p.reps) && repRange(p.reps).hi > repRange(p.reps).lo); if (sp) return { w, k, slot: sp.slot, ex: actualEx(w, k, sp), reps: sp.reps, sets: sp.sets }; } return null; });
  ok(!!info, 'dp-Übung gefunden', info);
  await ev(i => { const rng = repRange(i.reps); S.activities.push({ id: 'p1', type: 'kraft', date: addDays(today(), -3), week: curWeek(), exercises: [{ ex: i.ex, sets: Array.from({ length: i.sets }, () => ({ w: 40, r: rng.hi, done: true })) }] }); S.settings.prog = { [i.ex]: 'double' }; save(); }, info);
  await go('#training/w' + info.w + '-' + info.k); await page.waitForTimeout(400);
  const sg = await ev(i => document.querySelector('#ex-' + i.slot + ' .sugg').textContent, info);
  ok(/42,5|42.5|45/.test(sg), 'Doppelte Progression: Obergrenze → mehr Gewicht', sg);
  ok(await ev(i => !!document.querySelector('#ex-' + i.slot + ' [data-act="g2Pg"]'), info), 'Link „Progression“ an der Übung');
  await ev(i => { S.settings.prog = { [i.ex]: 'triple' }; save(); render(); }, info); await page.waitForTimeout(300);
  ok(/Satz mehr|more set|подход больше/.test(await ev(i => document.querySelector('#ex-' + i.slot + ' .sugg').textContent, info)), 'Dreifache: erst Satz mehr');
  /* Module */
  await ev(() => { S.settings.mods = { essen: false, lernen: false }; save(); }); await go('#heute'); await page.waitForTimeout(400);
  ok(await ev(() => getComputedStyle(document.querySelector('#tabbar a[data-r="essen"]')).display === 'none'), 'Essen-Reiter ausgeblendet');
  ok(await ev(() => !document.querySelector('.fct')), 'Fakt des Tages ausgeblendet');
  await go('#essen'); await page.waitForTimeout(400);
  ok(await ev(() => location.hash === '#heute'), 'Route Essen → Heute');
  await go('#mehr'); await page.waitForTimeout(300); await page.evaluate(() => document.querySelectorAll('details.set-g').forEach(d => (d.open = true))); /* Bereiche sind seit hb-v206 zuerst zugeklappt */
  ok(await ev(() => !!document.querySelector('#modcard [data-g2mod="essen"]') && !!document.querySelector('[data-act="g2Health"]')), 'Module-Karte und Apple-Health-Import unter Mehr');
  await page.click('[data-act="g2ModAll"][data-v="1"]'); await page.waitForTimeout(300);
  ok(await ev(() => getComputedStyle(document.querySelector('#tabbar a[data-r="essen"]')).display !== 'none'), '„Alles“ blendet wieder ein');
  /* Apple Health */
  const n = await ev(() => g2HealthParse('<Record type="HKQuantityTypeIdentifierBodyMass" unit="kg" startDate="2026-11-01 07:00:00 +0100" value="81.4"/><Record type="HKQuantityTypeIdentifierBodyMass" unit="lb" startDate="2026-11-02 07:00:00 +0100" value="180"/>'));
  ok(n === 2 && (await ev(() => S.days['2026-11-02'].weight)) === '81.6', 'Apple-Health-Gewicht (kg und lb)', n);
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
