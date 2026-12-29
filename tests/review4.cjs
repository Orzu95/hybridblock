const LANG = process.argv[2] || 'de';
/* Code-Durchsicht (review/4-code): je behobenem Fehler eine Prüfung. Ohne Backend, alle Netzaufrufe gesperrt. Aufruf: node tests/review4.cjs de|en|ru */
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
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 } });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('lci')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('lci', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  const ev = (f, a) => page.evaluate(f, a);
  await page.goto(base); await page.waitForTimeout(700);
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); save(); });

  /* 1. Zeitangabe aus Mittelwerten: nie „6:60“ */
  const fm = await ev(() => [419.4, 419.6, 59.5, 360, null].map(m => fmtMin(m)));
  ok(/^6:59/.test(fm[0]) && /^7:00/.test(fm[1]) && /^1:00/.test(fm[2]) && /^6:00/.test(fm[3]) && fm[4] === '–', 'fmtMin rundet erst auf ganze Minuten', fm);

  await browser.close(); server.close();
  if (errs.length) fails.push('Seitenfehler: ' + errs.slice(0, 3).join(' | '));
  if (fails.length) { console.log('FEHLER (' + LANG + '):\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log('Code-Durchsicht ok (' + LANG + '): ' + steps + ' Prüfungen');
})().catch(e => { console.error(e); process.exit(1); });
