/* Neues Icon-Set (hb-v166): Tab-Bar, Aktivitäts- und Kategorie-Icons, Text-Pfeile → SVG. Aufruf: node tests/icons.cjs de|ru */
const LANG = process.argv[2] || 'de';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'www');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0].replace(/\/$/, '/index.html'))); fs.readFile(p, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(b); }); });
const fails = []; let steps = 0; const ok = (c, l, i) => { steps++; if (!c) fails.push(l + (i !== undefined ? ' → ' + JSON.stringify(i) : '')); };
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 } });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('g3i')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('g3i', '1'); } }, LANG);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  const ev = (f, a) => page.evaluate(f, a);
  const go = async h => { await ev(x => { location.hash = x; }, h); await page.waitForTimeout(400); };
  await page.goto(base); await page.waitForTimeout(700);
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); save(); render(); });
  ok(await ev(() => document.querySelectorAll('#tabbar svg path').length > 8 && !!document.querySelector('#tabbar [data-r="essen"] svg .a')), 'Tab-Bar mit Solar-Icons');
  ok(await ev(() => /class='a'/.test(actIco({ id: 'tennis' })) && !/stroke-width="1.75"/.test(actIco({ id: 'tennis' }))), 'Aktivitäts-Icon Solar');
  ok(await ev(() => evIcSvg('ERN', 20).includes(CAT_ICO.ERN) && /class='a'/.test(evIcSvg('PSY', 20))), 'Kategorie-Icons Solar');
  ok(await ev(() => { plusMenu(); return document.querySelectorAll('.act-pick .badge svg').length >= 6; }), 'Plus-Menü mit Icons');
  await ev(() => closeSheet && closeSheet());
  ok(await ev(() => /hbi/.test(ICON.back) && /width='16'/.test(ICON.back)), 'ICON.back ersetzt, Größe bleibt');
  for (const h of ['#heute', '#training', '#essen', '#lernen', '#challenges', '#mehr']) {
    await go(h);
    const bad = await ev(() => [...document.querySelectorAll('button,a,span.chev')].filter(e => e.offsetParent && e.children.length === 0 && /^[‹›✕×⋯＋]$/.test(e.textContent.trim())).length);
    ok(bad === 0, 'keine Text-Pfeile auf ' + h, bad);
    await page.screenshot({ path: '/tmp/ic-' + h.slice(1) + '-' + LANG + '.png' });
  }
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK ' + steps + ' Prüfungen');
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
