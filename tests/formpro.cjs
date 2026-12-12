/* Formcheck-Werkzeuge: Ton-Option, Satzdaten, Zeitlupe, Einzelbild, Zeichnen, Vergleich (hb-v186). Aufruf: node tests/formpro.cjs de|ru|en */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'www');
const LANG = process.argv[2] || 'de';
const SHOTS = process.env.SHOTS || '';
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
const COACH = '11111111-1111-1111-1111-111111111111', ATH = '22222222-2222-2222-2222-222222222222';

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset|ytimg/, r => r.abort());
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const shot = async n => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, n + '_' + LANG + '.png'), fullPage: true }); };
  await page.goto(base);
  await ev(l => { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); }, LANG);
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); save(); });
  /* Senden-Dialog */
  await ev(() => {
    AUTH = { uid: 'a-1', token: 't', profile: { id: 'a-1', role: 'client', username: 'max', coach_id: 'c-1' } };
    S.meta.consentCoach = { id: 'c-1', at: Date.now() };
    const k = GYM()[0], spec = planFor(1, k).find(p => p.sets);
    const lg = sess(1, k).logs[spec.slot] = { ex: spec.ex, sets: [{ w: 100, r: 5, rpe: 8, done: true }, { w: 100, r: 5, rpe: 9, done: true }] };
    save();
    const b = document.createElement('button'); Object.assign(b.dataset, { act: 'cmForm', ex: spec.ex, w: 1, k, slot: spec.slot }); document.body.appendChild(b); b.click(); b.remove();
  });
  await page.waitForTimeout(200);
  ok(await ev(() => !!document.getElementById('fp-audio') && /100 kg × 5 @8/.test($('#sheetCard').textContent)), 'Dialog mit Ton-Option und Satzdaten');
  await shot('send');
  /* Player */
  await ev(() => {
    closeSheet();
    window.__url = null;
    CMX.owner = 'a-1';
    CMX.items = {
      v1: { id: 'v1', kind: 'form', path: 'a-1/coach/form/1.webm', meta: { ex: 'squat', audio: true, sets: [{ w: 100, r: 5, rpe: 8 }] }, comments: [], created_at: '2026-12-10T10:00:00Z' },
      v0: { id: 'v0', kind: 'form', path: 'a-1/coach/form/0.webm', meta: { ex: 'squat', sets: [{ w: 90, r: 5, rpe: 8 }] }, comments: [], created_at: '2026-11-20T10:00:00Z' }
    };
    cmBlobUrl = async p => 'data:video/webm;base64,';
    cmOpen('v1');
  });
  await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('.fp-bar') && !!document.getElementById('fp-cv') && document.getElementById('cm-v').muted === false), 'Werkzeugleiste, Zeichenfläche, Ton an');
  await ev(() => document.querySelector('[data-act="fpRate"][data-r="0.25"]').click());
  ok(await ev(() => document.getElementById('cm-v').playbackRate === 0.25), 'Zeitlupe 0,25×');
  await ev(() => document.querySelector('[data-act="fpTool"][data-t="angle"]').click());
  const box = await page.$eval('#fp-cv', c => { const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  ok(box[2] > 50, 'Zeichenfläche sichtbar', box);
  for (const [fx, fy] of [[0.2, 0.2], [0.5, 0.6], [0.8, 0.6]]) await page.mouse.click(box[0] + box[2] * fx, box[1] + box[3] * fy);
  ok(await ev(() => FP.shapes.length === 1 && FP.shapes[0].t === 'angle' && FP.shapes[0].p.length === 3), 'Winkel gezeichnet');
  await shot('player');
  ok(await ev(() => !!document.querySelector('[data-act="fpCmp"][data-other="v0"]')), 'Vergleich mit früherem Video angeboten');
  await ev(() => document.querySelector('[data-act="fpCmp"]').click()); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('fp-v1') && !!document.getElementById('fp-v2') && /90 kg/.test($('#sheetCard').textContent)), 'Vergleich nebeneinander');
  await shot('compare');
  ok(!errs.filter(e => !/media|MEDIA_ERR|NotSupported|no supported/i.test(e)).length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
