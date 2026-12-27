const LANG = process.argv[2] || 'de';
/* Lücken openGym Paket A. Aufruf: node tests/gaps1.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('g1i')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('g1i', '1'); } }, LANG);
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
  const key = await ev(() => 'w' + curWeek() + '-' + ORDER.find(x => isGym(x)));
  await go('#training/' + key); await page.waitForTimeout(400);
  const slot = await ev(() => document.querySelector('.ex [data-act="swap"]').dataset.slot);
  const menu = async (slot, act) => { await page.click('#ex-' + slot + ' .ex-h [data-act=ehMenu]'); await page.waitForTimeout(150); await page.evaluate(a => { const i = EH.btns.findIndex(b => b.dataset.act === a); document.querySelector('.eh-menu [data-i="' + i + '"]').click(); }, act); };
  await ev(s => { EH.open = 'ex-' + s; ehSync(); }, slot);
  await menu(slot, 'swap'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('#sheet [data-s="backup"]')), 'Variantenfenster: „Als Ersatz“');
  await page.click('#sheet [data-s="backup"]'); await page.waitForTimeout(100);
  const alt = await ev(() => [...document.querySelectorAll('#sheet [data-act="doswap"]')].map(x => x.dataset.ex).find(x => !document.querySelector('#sheet [data-act="doswap"][data-ex="' + x + '"] .dot')));
  await page.click('#sheet [data-act="doswap"][data-ex="' + alt + '"]'); await page.waitForTimeout(300);
  ok(await ev(s => S.backups[s], slot) === alt, 'Ersatz gemerkt', alt);
  ok(await ev(() => !!document.querySelector('[data-act="g1Bk"]')), 'Knopf „Besetzt?“ in der Einheit');
  await page.click('[data-act="g1Bk"]'); await page.waitForTimeout(300);
  ok(await ev(k => { const m = k.match(RE_SESS); const spec = planFor(+m[1], m[2]).find(p => p.slot === Object.keys(S.backups)[0]); return actualEx(+m[1], m[2], spec) === S.backups[spec.slot]; }, key), 'Ersatz heute aktiv');
  /* Sätze kopieren / löschen */
  const n0 = await ev(s => document.querySelectorAll('#ex-' + s + ' .set').length, slot);
  await ev(s => { document.querySelector('#ex-' + s + ' .set input[data-f="w"]').value = '50'; document.querySelector('#ex-' + s + ' .set input[data-f="w"]').dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#ex-' + s + ' .set input[data-f="w"]').dispatchEvent(new Event('change', { bubbles: true })); }, slot);
  await ev(s => g1SetCopy(s, 0), slot); await page.waitForTimeout(200);
  ok(await ev(s => document.querySelectorAll('#ex-' + s + ' .set').length, slot) === n0 + 1, 'Satz kopiert (+1)');
  await ev(s => g1SetDel(s, 1), slot); await page.waitForTimeout(200);
  ok(await ev(s => document.querySelectorAll('#ex-' + s + ' .set').length, slot) === n0, 'Satz gelöscht');
  ok(await ev(() => document.getElementById('g1undo').classList.contains('show')), 'Rückgängig-Leiste');
  await page.click('[data-act="g1Undo"]'); await page.waitForTimeout(200);
  ok(await ev(s => document.querySelectorAll('#ex-' + s + ' .set').length, slot) === n0 + 1, 'Rückgängig stellt wieder her');
  /* Muskelkarte + Balance */
  await ev(() => { S.activities.push({ id: 'b1', type: 'kraft', date: today(), week: curWeek(), exercises: [{ ex: 'squat', sets: [{ w: 140, r: 5, rpe: 8, done: true }] }, { ex: 'bench', sets: [{ w: 80, r: 5, rpe: 8, done: true }] }, { ex: 'dl', sets: [{ w: 170, r: 5, rpe: 8, done: true }] }] }); save(); });
  await go('#training'); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('.g1rec')), 'Muskelkarte: Erholung/vernachlässigt');
  await go('#verlauf'); await page.waitForTimeout(500);
  ok(await ev(() => document.querySelectorAll('#g1balance .g1bal').length >= 2), 'Strukturelle Balance im Verlauf');
  await page.screenshot({ path: '/tmp/g1-' + LANG + '.png', fullPage: true });
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
