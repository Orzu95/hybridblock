const LANG = process.argv[2] || 'de';
/* CSV-Import erkennt Übungsnamen: aktuelle Namen, englische Namen und frühere deutsche Namen (nach einer Umbenennung bleibt der alte Text
   als Schlüssel im Wörterbuch). Aufruf: node tests/csvnames.cjs de|en|ru */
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('xsi')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('xsi', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; });
  await ev(async () => { await loadLangFile('en'); CSV_IDX = null; CSV_OLD = null; });
  const m = n => ev(x => csvMatch(x), n);
  ok((await m('Pull-up')) === 'pullup', 'englischer Name: Pull-up', await m('Pull-up'));
  ok((await m('Lying leg curl')) === 'curl_lying', 'englischer Name: Lying leg curl', await m('Lying leg curl'));
  ok((await m('Bench Press')) === 'bench', 'Alias: Bench Press', await m('Bench Press'));
  ok((await m('Bench Press (Barbell)')) === 'bench', 'Alias mit Klammerzusatz: Bench Press (Barbell)', await m('Bench Press (Barbell)'));
  ok((await m('Gibt es nicht xyz')) === null, 'unbekannter Name bleibt unbekannt', await m('Gibt es nicht xyz'));
  /* aktuelle deutsche Namen, in jeder App-Sprache (Export aus der deutschen App, Import in der englischen oder russischen) */
  const now = { Klimmzug: 'pullup', 'Beinbeuger liegend': 'curl_lying', 'Wadenheben stehend': 'calf_st', Beinstrecker: 'legext', 'Klimmzug mit Zusatzgewicht': 'pullup_w' };
  for (const n in now) ok((await m(n)) === now[n], 'aktueller Name: ' + n, await m(n));
  /* frühere deutsche Namen aus älteren Exporten */
  const old = { 'Pull-Up': 'pullup', 'Leg Curl liegend': 'curl_lying', 'Calf Raise stehend': 'calf_st', 'Leg Extension': 'legext', 'Weighted Pull-Up': 'pullup_w', 'Leg Curl sitzend': 'curl_seated' };
  for (const n in old) ok((await m(n)) === old[n], 'früherer Name: ' + n, await m(n));
  /* Klammerzusatz unterscheidet Varianten: die Kurzhantel-Variante darf nicht bei der Grundübung landen */
  ok((await m('Beinbeuger liegend (KH)')) === 'curl_lying_db', 'Variante mit Klammerzusatz: Beinbeuger liegend (KH)', await m('Beinbeuger liegend (KH)'));
  ok((await m('Romanian Deadlift (KH)')) === 'rdl_db', 'Variante mit Klammerzusatz: Romanian Deadlift (KH)', await m('Romanian Deadlift (KH)'));
  /* Der eigene Export muss beim Import wieder bei derselben Übung landen, für jede Übung der Bibliothek */
  const rt = await ev(() => Object.keys(LIB).filter(id => { const x = csvMatch(LIB[id].name); return x !== id && !(x && LIB[x].name === LIB[id].name); }).map(id => id + ' → ' + csvMatch(LIB[id].name)));
  ok(rt.length === 0, 'Export und Import treffen dieselbe Übung (alle ' + (await ev(() => Object.keys(LIB).length)) + ')', rt.slice(0, 8));
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
