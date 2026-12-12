/* Einwilligung in drei Stufen, Coach verlassen, Kontolöschung per Link (hb-v184). Aufruf: node tests/consent3.cjs de|ru|en */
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
  /* Stufe 1: Checkbox */
  await ev(() => { S.meta.onboarded = true; S.meta.consent = null; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); S.plan = makePlan('gk3'); applyPlan(); save(); consentSheet(); });
  await page.waitForTimeout(200);
  ok(await ev(() => !!document.getElementById('consOk') && !document.getElementById('consOk').checked), 'Checkbox da, nicht vorausgewählt');
  await page.click('[data-act="consentYes"]'); await page.waitForTimeout(200);
  ok(await ev(() => !hasConsent()), 'ohne Häkchen keine Einwilligung');
  await page.check('#consOk'); await page.click('[data-act="consentYes"]'); await page.waitForTimeout(200);
  ok(await ev(() => hasConsent() && S.meta.consent.how === 'checkbox'), 'mit Häkchen erteilt', await ev(() => S.meta.consent));
  await shot('consent');
  /* Stufe 2: GPS */
  await ev(() => { S.meta.consentGps = null; save(); });
  await go('#track'); await page.waitForTimeout(300);
  await ev(() => trStart('joggen', null)); await page.waitForTimeout(300);
  ok(await ev(() => !$('#sheet').hidden && !!document.querySelector('[data-act="gpsYes"]') && !TR.active), 'GPS-Hinweis vor erster Aufzeichnung');
  await page.click('[data-act="gpsYes"]'); await page.waitForTimeout(600);
  ok(await ev(() => !!S.meta.consentGps && TR.active), 'nach Zustimmung startet die Aufzeichnung');
  await ev(() => { TR.active = false; clearInterval(TR_TICK.iv); localStorage.removeItem(TR_KEY); });
  /* Stufe 3: Coach */
  await ev(() => {
    window.__calls = [];
    window.__wantCoachCons = true;
    AUTH = { uid: 'u-1', token: 't', profile: { id: 'u-1', role: 'client', username: 'max', coach_id: 'c-9' } };
    api = async (p, o) => { window.__calls.push([p, o && o.method]); return []; };
    fnCall = async b => { window.__calls.push(['fn', b.action]); return { ok: true }; };
    closeSheet(); location.hash = '#heute';
  });
  await page.waitForTimeout(4800);
  ok(await ev(() => !!document.querySelector('[data-act="coachConsYes"]')), 'Coach-Freigabe wird abgefragt');
  await shot('coachcons');
  await page.click('[data-act="coachConsYes"]'); await page.waitForTimeout(200);
  ok(await ev(() => !S.meta.consentCoach), 'ohne Häkchen keine Freigabe');
  await page.check('#coachOk'); await page.click('[data-act="coachConsYes"]'); await page.waitForTimeout(200);
  ok(await ev(() => S.meta.consentCoach && S.meta.consentCoach.id === 'c-9'), 'Freigabe gespeichert');
  await go('#mehr'); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('[data-act="coachLeaveAsk"]')), 'Coach verlassen unter Datenschutz');
  await ev(() => document.querySelector('[data-act="coachLeaveAsk"]').click()); await page.waitForTimeout(200);
  await page.click('[data-act="coachLeaveYes"]'); await page.waitForTimeout(400);
  ok(await ev(() => window.__calls.some(c => /rpc\/leave_coach/.test(c[0])) && !AUTH.profile.coach_id), 'leave aufgerufen, Coach entfernt');
  /* L6: AV-Vertrag vor der ersten Einladung */
  await ev(() => {
    closeSheet();
    AUTH = { uid: 'co-1', token: 't', profile: { id: 'co-1', role: 'admin', username: 'coach' } };
    window.__cfg = {};
    api = async (p, o) => { window.__calls.push([p, o && o.method]); if (o && o.method === 'PATCH' && /profiles/.test(p)) { window.__cfg = JSON.parse(o.body).coach_cfg; return []; } if (/coach_cfg/.test(p)) return [{ coach_cfg: window.__cfg, display_name: 'Coach' }]; return []; };
    const b = document.createElement('button'); b.dataset.act = 'inviteNew'; document.body.appendChild(b); b.click(); b.remove();
  });
  await page.waitForTimeout(500);
  ok(await ev(() => !!document.getElementById('avvOk') && !document.getElementById('iv-name')), 'AV-Vertrag vor Einladung');
  await page.check('#avvOk'); await page.click('[data-act="avvYes"]'); await page.waitForTimeout(500);
  ok(await ev(() => window.__cfg.avv && window.__cfg.avv.v === 1 && !!document.getElementById('iv-name')), 'Zustimmung gespeichert, danach Einladung', await ev(() => window.__cfg));
  await page.goto(base + 'avv.html'); await page.waitForTimeout(200);
  ok(await ev(() => /Art\. 28/.test(document.body.textContent)), 'öffentliche Seite AV-Vertrag');
  await page.goto(base); await page.waitForTimeout(900);
  await ev(() => { AUTH = { uid: 'u-1', token: 't', profile: { id: 'u-1', role: 'client', username: 'max' } }; fnCall = async () => ({ ok: true }); });
  /* L4: Link zur Kontolöschung */
  await ev(() => { closeSheet(); location.hash = '#konto-loeschen'; }); await page.waitForTimeout(1200);
  ok(await ev(() => !!document.getElementById('del-user')), 'Link öffnet Lösch-Dialog', await ev(() => [location.hash, $('#sheet').hidden, $('#sheetCard').textContent.slice(0, 80), sessionStorage.getItem('hb_del_req'), !!AUTH]));
  await page.goto(base + 'konto-loeschen.html'); await page.waitForTimeout(200);
  ok(await ev(() => /#konto-loeschen/.test(document.body.innerHTML) && document.querySelectorAll('section').length === 3), 'öffentliche Seite Kontolöschung');
  await page.goto(base + 'datenquellen.html'); await page.waitForTimeout(200);
  ok(await ev(() => /ODbL/.test(document.body.textContent)), 'öffentliche Seite Datenquellen');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
