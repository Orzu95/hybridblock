/* Übungsbilder (hb-v220, eigene Bilder seit hb-v221): jede Zuordnung zeigt auf eine vorhandene Übung, ähnliche Bilder tragen einen Hinweis, Bildfolgen zeigen alle Schritte,
   eigene Bilder liegen als Datei vor. RepDB ist durch eine kleine Attrappe ersetzt. Aufruf: node tests/exbilder.cjs [de|en|ru] */
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const { chromium } = require('playwright');
const lang = process.argv[2] || 'de';
const ROOT = path.join(__dirname, '..', 'www');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const srv = http.createServer((q, s) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')));
  fs.readFile(p, (e, b) => {
    s.writeHead(e ? 404 : 200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    s.end(b);
  });
});
const src = ['exbilder.js', 'data.js', 'library.js', 'plans7.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
const ids = [...new Set((src.match(/["']<?[a-z0-9-]+["']/g) || []).map(x => x.replace(/["'<]/g, '')))];
const cors = { 'access-control-allow-origin': '*' };
let bad = 0;
const ok = (c, t) => {
  if (!c) {
    bad++;
    console.error('FEHLER', t);
  }
};
(async () => {
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 } });
  await c.route(/supabase\.co|openfoodfacts|openfreemap/, r => r.abort());
  await c.route(/exercise-dataset\.com/, r => {
    const u = r.request().url();
    if (!u.endsWith('.json')) return r.fulfill({ status: 200, headers: cors, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' });
    const all = ids;
    return r.fulfill({
      status: 200,
      headers: cors,
      contentType: 'application/json',
      body: JSON.stringify({ exercises: [...new Set(all)].map(id => ({ id, name_de: id, name_en: id, images: { flat: { start: 'images/flat/' + id + '-start.webp', peak: 'images/flat/' + id + '-peak.webp' } } })) })
    });
  });
  const p = await c.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  const base = 'http://localhost:' + srv.address().port + '/';
  await p.goto(base);
  await p.evaluate(l => {
    localStorage.clear();
    localStorage.setItem('hb_notour', '1');
    localStorage.setItem('hb_lang', l);
  }, lang);
  await p.reload();
  await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    await loadRepdb();
    const all = [].concat(Object.keys(EX_SAME), Object.keys(EX_FIX), Object.keys(EX_NEAR), Object.keys(EX_SEQ), Object.keys(EX_EIGEN));
    const used = new Set();
    Object.keys(LIBRARY).forEach(id => {
      const walk = o => {
        if (Array.isArray(o)) o.forEach(walk);
        else if (o && typeof o === 'object') {
          if (typeof o.ex === 'string') used.add(o.ex);
          Object.values(o).forEach(walk);
        }
      };
      walk(makePlan(id));
    });
    const html = {};
    const near = Object.keys(EX_NEAR).find(id => !EX_EIGEN[id]),
      seq = Object.keys(EX_SEQ).find(id => EX_SEQ[id].length === 3 && !EX_EIGEN[id]) || Object.keys(EX_SEQ).find(id => !EX_EIGEN[id]);
    for (const [k, id] of [['near', near], ['seq', seq], ['same', Object.keys(EX_SAME).find(id => !EX_EIGEN[id])], ['own', Object.keys(EX_EIGEN).find(id => Array.isArray(EX_EIGEN[id]))], ['move', 'squat'], ['kreis', 'farmer']])
      if (id) {
        await exInfoSheet(id);
        await new Promise(x => setTimeout(x, 150));
        html[k] = document.getElementById('sheetCard').innerHTML;
      }
    return {
      strip: Object.values(EX_EIGEN).filter(m => !Array.isArray(m)).map(m => [m, (EX_TEMPO[m] || [16])[0]]),
      fremd: [...used].filter(id => LIB[id] && exPic(id) && exPic(id).a && !exPic(id).own),
      unknown: all.filter(id => !LIB[id]),
      none: [...used].filter(id => LIB[id] && !exThumb(id)),
      total: used.size,
      files: Object.values(EX_EIGEN).flatMap(m => (Array.isArray(m) ? [m[0] + '-a'] : [m + '-a', m + '-m'])),
      seqN: seq ? EX_SEQ[seq].length : 0,
      html
    };
  });
  ok(!errs.length, 'JS: ' + errs.join(' | '));
  ok(r.total - r.none.length >= 784, 'zu wenige Übungen mit Bild: ' + (r.total - r.none.length));
  ok(!r.unknown.length, 'unbekannte Übungen: ' + r.unknown.join(', '));
  r.files.forEach(f => ok(fs.existsSync(path.join(ROOT, 'ex', f + '.webp')), 'Bild fehlt: ' + f));
  if (r.html.near) ok(/class="demo[ "]/.test(r.html.near) && /demonote/.test(r.html.near), 'Hinweis bei ähnlicher Übung');
  if (r.html.seq) ok((r.html.seq.match(/<figure>/g) || []).length === r.seqN, 'Bildfolge vollständig');
  if (r.html.same) ok(/class="demo[ "]/.test(r.html.same), 'gleiche Übung zeigt Bild');
  ok(!r.fremd.length, 'noch fremde Bilder: ' + r.fremd.join(', '));
  /* Streifen: n quadratische Bilder untereinander (Größe aus dem WebP-Kopf) */
  r.strip.forEach(([m, n]) => {
    const f = path.join(ROOT, 'ex', m + '-m.webp');
    if (!fs.existsSync(f)) return;
    const d = fs.readFileSync(f).subarray(0, 30),
      w = d.readUInt16LE(26) & 0x3fff,
      h = d.readUInt16LE(28) & 0x3fff;
    ok(h === w * n, 'Bewegung ' + m + ': ' + w + 'x' + h + ' statt ' + n + ' Bilder');
  });
  ok(/class="mv kreis"/.test(r.html.kreis), 'Gehen läuft als Umlauf');
  ok(/class="mv"/.test(r.html.move) && !/class="b"/.test(r.html.move), 'Bewegung statt Überblendung');
  if (r.html.own) ok(/src="ex\//.test(r.html.own), 'eigenes Bild');
  console.log(`[${lang}] ${r.total - r.none.length} von ${r.total} Übungen in Plänen mit Bild, ${r.files.length} eigene Dateien, ${bad} Fehler`);
  if (process.argv.includes('--list')) console.log(r.none.join(' '));
  await b.close();
  srv.close();
  process.exit(bad ? 1 : 0);
})();
