/* Coach-Kontext (hb-v180): Im Vorlagen- und Athleten-Editor wirken nie die eigenen Einstellungen des Coaches (Schwerpunkte, Geräte, Geschlecht, Tage). Aufruf: node tests/coachctx.cjs de|ru */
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
  /* eigene Einstellungen des Coaches: Schwerpunkt Hamstrings, keine Langhantel, Frau, 5 Tage */
  await ev(() => { Object.assign(S.settings, { prio: ['h'], missingEq: ['barbell'], noEx: ['bench'], sex: 'w' }); S.settings.q = Object.assign({}, S.settings.q, { days: 5, goal: 'strength' }); save(); });
  const ownJ = await ev(() => JSON.stringify(S.settings));
  /* 1. Vorlage */
  await go('#plan/tpl:t1'); await page.waitForTimeout(400);
  ok(await ev(() => tgtUid() === 'tpl:t1'), 'Ziel = Vorlage');
  ok(await ev(() => !isPrio('rdl_db') && !isPrio('curl_lying')), 'Vorlage: keine Schwerpunkte des Coaches');
  ok(await ev(() => exAvailable('bench') && exAvailable('squat')), 'Vorlage: Geräte/Ausschlüsse des Coaches wirken nicht');
  ok(await ev(() => tgtSettings().sex === '' && wishDays() === null), 'Vorlage: Geschlecht und Tage neutral');
  await ev(() => pePickSheet(0, null, ''));
  await page.waitForTimeout(250);
  ok(await ev(() => document.querySelectorAll('#pelist [data-ex], #pelist .li, #pelist > *').length > 20 && !document.querySelector('#pelist .prio')), 'Übungsauswahl in Vorlage ohne „Schwerpunkt“');
  await ev(() => closeSheet());
  ok(await ev(() => { const c = chkCtxOf('pe'); return !!c.st && tgtPrio(c.st).length === 0; }), 'Planprüfung Vorlage ohne Coach-Schwerpunkt');
  /* 2. Athlet */
  await ev(A => { ADMIN.states[A] = { state: { settings: { prio: ['ch'], missingEq: [], noEx: [], sex: 'm', q: { days: 3, goal: 'muscle' } }, plan: makePlan('gk3') }, summary: null }; }, ATH);
  await go('#plan/' + ATH); await page.waitForTimeout(500);
  ok(await ev(A => tgtUid() === A, ATH), 'Ziel = Athlet');
  ok(await ev(() => isPrio('db_bench') && !isPrio('curl_lying')), 'Athlet: seine Schwerpunkte statt der des Coaches');
  ok(await ev(() => exAvailable('bench') && exAvailable('squat')), 'Athlet: seine Geräte');
  ok(await ev(() => tgtSettings().sex === 'm' && wishDays() === 3), 'Athlet: sein Geschlecht und seine Tage');
  ok(await ev(() => { const c = chkCtxOf('pe'); return tgtPrio(c.st).join() === 'ch'; }), 'Planprüfung Athlet mit seinen Schwerpunkten');
  /* 3. Eigener Plan */
  await go('#plan/me'); await page.waitForTimeout(400);
  ok(await ev(() => tgtUid() === 'me' && isPrio('curl_lying') && !exAvailable('bench')), 'eigener Plan: eigene Einstellungen');
  await go('#training'); await page.waitForTimeout(300);
  ok(await ev(() => isPrio('curl_lying') && PRIORITY.join() === 'h'), 'eigenes Training unverändert');
  ok(await ev(j => JSON.stringify(S.settings) === j, ownJ), 'eigene Einstellungen nicht verändert');
  /* 4. Sichtbare Trennung (hb-v181): Balken + Modus folgt der Seite */
  await go('#training'); await page.waitForTimeout(300);
  ok(await ev(() => cMode() === 'own' && !document.querySelector('.ctxbar') && !document.querySelector('.coachfab')), 'eigenes Training: Modus „Mein Training“, kein Balken');
  await go('#plan/tpl:t1'); await page.waitForTimeout(400);
  ok(await ev(() => cMode() === 'coach' && /Grundlage/.test((document.querySelector('.ctxbar') || {}).textContent || '') && !!document.querySelector('#tabbar .coachfab')), 'Vorlage: Coaching-Modus, Balken mit Vorlagen-Namen, Coach-Plus');
  await page.screenshot({ path: '/tmp/ctx-tpl-' + LANG + '.png' });
  await go('#plan/' + ATH); await page.waitForTimeout(400);
  ok(await ev(() => /Max/.test((document.querySelector('.ctxbar') || {}).textContent || '')), 'Athlet: Balken mit Namen');
  await go('#plan/me'); await page.waitForTimeout(400);
  ok(await ev(() => cMode() === 'own' && !document.querySelector('.ctxbar')), 'eigener Plan: zurück in „Mein Training“');
  await go('#admin'); await page.waitForTimeout(300);
  ok(await ev(() => cMode() === 'coach' && !!document.querySelector('.modebar') && !document.querySelector('.ctxbar')), 'Team: genau ein Balken (Umschalter)');
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK coachctx ' + LANG + ': ' + steps + ' Prüfungen');
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
