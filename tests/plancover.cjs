/* Cover + Einzeiler + Branding für Coach-Pläne (hb-v183). Aufruf: node tests/plancover.cjs de|ru */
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
  await page.goto(base); await page.waitForTimeout(700);
  /* Grundzustand + Mock-Backend */
  await ev(([C, A]) => {
    S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 };
    Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82, name: 'Max' });
    S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); S.settings.mode = 'rotation'; save();
    window.__calls = [];
    api = async (p, o) => { window.__calls.push([p, o && o.method, o && o.body]); return []; };
    window.__C = C; window.__A = A;
  }, [COACH, ATH]);

  /* ---------- Coach ---------- */
  await ev(([C, A]) => {
    AUTH = { uid: C, profile: { id: C, role: 'admin', username: 'coach', display_name: 'Coach Orzu' } };
    CC.forUid = C; CC.at = Date.now(); CC.me = {}; CC.myName = 'Coach Orzu';
    ADMIN.clients = [{ id: A, username: 'max', display_name: 'Max', summary: null, updated_at: new Date().toISOString(), created_at: new Date().toISOString() }];
    ADMIN.invites = []; ADMIN.reqs = {};
    ADMIN.tpls = [{ id: 't1', name: 'Grundlage', descr: '', tags: { folder: 'Einsteiger' }, plan: makePlan('gk3'), assigned: [], updated_at: new Date().toISOString() },
                  { id: 't2', name: 'Kraft', descr: '', tags: {}, plan: makePlan('gk3'), assigned: [], updated_at: new Date().toISOString() }];
  }, [COACH, ATH]);
  await go('#admin');
  /* Coach: Vorlage mit Einzeiler und Cover */
  await ev(() => { CC.me = { brand: { name: 'Coach Orzu', color: '#1f6feb', logo: '' } }; ADMIN.tpls[0].plan.line = 'Acht Wochen Grundlage'; ADMIN.tpls[0].plan.cover = { p: '11111111-1111-1111-1111-111111111111/demo/cover-abcd1234.webp' }; });
  await go('#admin/vorlagen'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('.tpl-cov .pcv-mini') && /Acht Wochen/.test(document.querySelector('.tpl-cov').textContent)), 'Vorlagen-Liste: Cover und Einzeiler');
  await go('#plan/tpl:t2'); await page.waitForTimeout(500);
  ok(await ev(() => !!document.querySelector('.pcv-card #pcv-line') && !!document.querySelector('.pcv-card [data-act="pcvFile"]')), 'Editor: Karte Cover und Einzeiler');
  await ev(() => document.querySelectorAll('#view .tr-row[data-act=seOpen][aria-expanded=false]').forEach(b => b.click()));
  await page.fill('#pcv-line', 'Kraft für die Rückrunde');
  ok(await ev(() => PE.draft.line === 'Kraft für die Rückrunde' && PE.dirty && /Rückrunde/.test(document.querySelector('.pcv-prev').textContent)), 'Einzeiler landet im Entwurf und in der Vorschau');
  ok(await ev(() => /Coach Orzu/.test(document.querySelector('.pcv-prev').textContent)), 'Vorschau mit Coach-Namen');
  ok(await ev(() => tplClean(PE.draft).line === 'Kraft für die Rückrunde'), 'Einzeiler bleibt beim Speichern der Vorlage erhalten');
  await go('#plan/me'); await page.waitForTimeout(300);
  ok(await ev(() => !document.querySelector('.pcv-card')), 'eigener Plan: keine Cover-Karte');
  /* Athlet: Plan vom Coach mit Branding */
  await ev(([C, A]) => {
    AUTH = { uid: A, profile: { id: A, role: 'user', coach_id: C, username: 'max', display_name: 'Max' } };
    CC.forUid = A; CC.at = Date.now(); CC.coach = { brand: { name: 'Coach Orzu', color: '#e8710a' } }; CC.coachName = 'Coach Orzu';
    S.plan.by = 'coach'; S.plan.line = 'Acht Wochen Grundlage'; S.plan.cover = { p: C + '/demo/cover-abcd1234.webp' }; save();
  }, [COACH, ATH]);
  await go('#training'); await page.waitForTimeout(400);
  ok(await ev(() => { const h = document.querySelector('.pcv'); return !!h && /Coach Orzu/.test(h.textContent) && /Acht Wochen/.test(h.textContent) && /e8710a/i.test(h.getAttribute('style') || ''); }), 'Athlet: Plan-Karte mit Cover, Einzeiler, Name und Farbe des Coaches');
  ok(await ev(() => { S.plan.cover = { p: '../evil' }; return pcvPath(S.plan) === ''; }), 'ungültiger Pfad wird ignoriert');
  await ev(() => { S.plan.by = 'hb'; save(); });
  await go('#heute'); await go('#training'); await page.waitForTimeout(300);
  ok(await ev(() => !document.querySelector('.pcv')), 'eigener Plan ohne Coach: keine Branding-Karte');
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK plancover ' + LANG + ': ' + steps + ' Prüfungen');
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
