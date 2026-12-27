/* Aufgeräumter Coach-Bereich (hb-v208): Team, Athlet, Profil, Vorlagen, Plan-Editor auf dem Handy; Team-Tabelle am Desktop. Aufruf: node tests/coachseiten.cjs de|en|ru */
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
const COACH = '11111111-1111-1111-1111-111111111111', A = 'a0000001-0000-0000-0000-000000000000';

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
  const p = page, C = COACH;
  /* Mock-Team mit fünf Athleten und einer Vorlage */
  await p.evaluate(C => {
    S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 };
    S.plan = makePlan('gk3'); applyPlan(); save();
    window.__calls = [];
    api = async (p, o) => {
      window.__calls.push([p, o && o.method, o && o.body]);
      if (/\/rest\/v1\/plans\?user_id=eq\./.test(p) && (!o || !o.method)) return [{ plan: makePlan('gk3') }];
      if (/\/rest\/v1\/messages/.test(p) && o && o.method === 'POST') return [Object.assign({ id: 'm' + window.__calls.length, created_at: new Date().toISOString() }, JSON.parse(o.body))];
      return [];
    };
    AUTH = { uid: C, profile: { id: C, role: 'admin', username: 'coach', display_name: 'Coach Orzu' } };
    CC.forUid = C; CC.at = Date.now(); CC.me = {}; CC.myName = 'Coach Orzu';
    const now = new Date().toISOString(), old = new Date(Date.now() - 10 * 864e5).toISOString();
    const mk = (i, name, sum, upd) => ({ id: 'a000000' + i + '-0000-0000-0000-000000000000', username: name.toLowerCase(), display_name: name, summary: sum, updated_at: upd || now, created_at: old });
    const base = { week: 3, nw: 8, weeksLeft: 5, plan: 'Grundlage', lastTrain: addDays(today(), -1), logged7: 6, kcal7: 2300, kcalT: 2400, prot7: 150, protT: 160, quota: [{ w: 2, done: 3, total: 3 }, { w: 3, done: 1, total: 3 }], dots: ['g', 'o', 'o'] };
    ADMIN.clients = [
      mk(1, 'Anna Berg', Object.assign({}, base, { hab: { p: 86, of: 14, list: [{ k: 'steps', d: 6, of: 7 }] }, trend: 64.2, rate: -0.3, sleep7: 450, rhr7: 52, steps7: 9100, ready: 78 })),
      mk(2, 'Ben Kurz', Object.assign({}, base, { readyLow: true, sleepLow: true, hab: { p: 30, of: 14, list: [] }, cf: { due: today(), open: true, over: true, hist: [] } })),
      mk(3, 'Clara Ost', Object.assign({}, base, { weeksLeft: 0 })),
      mk(4, 'Dario Neu', null, old),
      mk(5, 'Eva Lind', Object.assign({}, base, { cf: { due: today(), open: false, over: false, hist: [{ d: today(), a: [] }] }, formLast: today() }))
    ];
    ADMIN.invites = [{ code: 'AB12CD', name: 'Fritz', expires_at: addDays(today(), 5) + 'T00:00:00Z' }];
    ADMIN.reqs = {};
    ADMIN.notes = {};
    ADMIN.tpls = [{ id: 't1', name: 'Grundlage', descr: '', tags: { folder: 'Einsteiger' }, plan: makePlan('gk3'), assigned: [], updated_at: now }];
  }, C);
  await ev(() => { S.settings.coachMode = 'coach'; setCMode('coach'); });
  const vis = s => ev(x => [...document.querySelectorAll(x)].filter(e => e.getClientRects().length).length, s);
  /* Team */
  await go('#admin'); await shot('cs_team');
  ok((await vis('.modebar')) === 1 && !(await vis('.ctxbar')), 'Team: ein Balken');
  ok((await vis('.dash-li')) === 5, 'fünf Athleten');
  ok(await ev(() => document.querySelector('.dash-li').getBoundingClientRect().top + scrollY < innerHeight * 0.6), 'erster Athlet auf dem ersten Bildschirm');
  ok(await ev(() => ['inviteNew', 'dashSort', 'dashMode', 'adminReload', 'coHide', 'cxAll'].every(a => a === 'cxAll' || document.querySelector('#view [data-act="' + a + '"]')) && !!document.getElementById('cxexp') && !!document.querySelector('#view a[href="#admin/profil"]') && !!document.querySelector('#view a[href="#admin/pruefen"]')), 'Team: keine Funktion weggefallen');
  const chip = await ev(() => { const b = document.querySelector('.cs-chips [data-v="checkin"]'); const n = +b.textContent.match(/\d+$/)[0]; b.click(); return n; });
  await page.waitForTimeout(250);
  ok((await vis('.dash-li')) === chip, 'Filter zeigt genau die gezählten Athleten', chip);
  await page.click('.cs-chips [data-v=""]'); await page.waitForTimeout(200);
  ok((await vis('.dash-li')) === 5, 'Alle hebt den Filter auf');
  /* Einrichtungsschritt öffnet den passenden Abschnitt */
  await ev(() => document.querySelector('[data-co=welcome] a').click()); await page.waitForTimeout(400);
  ok((await vis('#cc-a-welcome')) === 1, 'Schritt „Begrüßung“ öffnet Automatische Nachrichten');
  ok((await vis('.cc-auto textarea')) === 0, 'Texte erst sichtbar, wenn eingeschaltet');
  await page.check('#cc-a-welcome'); ok((await vis('.cc-auto textarea')) === 1, 'eingeschaltet: Text bearbeitbar'); await shot('cs_profil');
  /* Athlet */
  await go('#admin/' + A); await shot('cs_athlet');
  ok((await vis('.ctxbar')) === 1 && !(await vis('.modebar')), 'Athlet: ein Balken mit Namen');
  ok((await vis('.cs-tabs button')) === 4 && (await vis('.stats')) >= 1, 'Athlet: vier Reiter, Kennzahlen zuerst');
  ok(await ev(() => document.querySelectorAll('#view [data-act=viewAs]').length >= 3), 'Verlauf, Training, Ernährung ansehen');
  await page.click('.cs-tabs [data-v=note]'); ok((await vis('#note-new')) === 1 && !(await vis('.cs-pan .stats')), 'Reiter Notizen');
  await ev(() => render()); ok((await vis('#note-new')) === 1, 'Reiter bleibt beim Neuzeichnen');
  /* Vorlagen */
  await go('#admin/vorlagen'); await shot('cs_vorlagen');
  ok((await vis('[data-act=tplAssign]')) === 1 && !(await vis('#view [data-act=tplDel]')), 'Vorlage: Zuweisen vorne, Löschen im Menü');
  await page.click('[data-act=csMenu]'); await page.waitForTimeout(250);
  ok((await vis('#sheet [data-act=ehDo]')) === 4, 'Menü hat vier Einträge', await vis('#sheet button'));
  await ev(() => [...document.querySelectorAll('#sheet [data-act=ehDo]')].pop().click()); await page.waitForTimeout(300);
  ok((await vis('#view [data-act^=tplDel]')) === 1, 'Löschen fragt sichtbar nach');
  ok(await ev(() => document.querySelectorAll("#view [data-act=tplAssign]").length === 1), 'noch nichts gelöscht');
  /* Plan-Editor */
  await go('#plan/tpl:t1');
  const n = await ev(() => PE.draft.sessions.length);
  ok((await vis('.cs-sess')) === n && !(await vis('.pe-row')), 'Editor: nur Einheiten sichtbar');
  ok(await ev(() => document.getElementById('view').scrollHeight < innerHeight * 2.2), 'Editor höchstens gut zwei Bildschirme');
  await page.click('.cs-sess'); ok((await vis('.cs-ex')) > 1 && !(await vis('.pe-row [data-pe=sets]')), 'Einheit offen, Übungen als Zeilen');
  await page.click('.cs-ex'); await page.fill('.pe-row [data-pe=sets] >> nth=0', '5'); await shot('cs_plan');
  ok(await ev(() => /^5 × /.test(document.querySelector('.cs-ex span').textContent)), 'Zeile rechnet beim Tippen mit');
  ok(await ev(() => Object.values(PE.draft.sessions[0].slots || PE.draft.sessions[0].ex || {}).some(x => +(x.sets) === 5) || /"sets":"?5/.test(JSON.stringify(PE.draft.sessions[0]))), 'Wert steht im Entwurf');
  await ev(() => render()); ok((await vis('.pe-row [data-pe=sets]')) === 1, 'Übung bleibt beim Neuzeichnen offen');
  const t0 = await ev(() => PE.draft.sessions[0].title);
  await ev(() => document.querySelector('[data-act=peMove][data-si="0"][data-v="1"]').click()); await page.waitForTimeout(250);
  ok(await ev(t => PE.draft.sessions[1].title === t && [...document.querySelectorAll('.cs-sess')].findIndex(b => b.getAttribute('aria-expanded') === 'true') === 1, t0), 'offene Einheit wandert beim Verschieben mit');
  await ev(() => document.querySelector('[data-act=peAddSess]').click()); await page.waitForTimeout(250);
  ok(await ev(n => PE.draft.sessions.length === n + 1 && [...document.querySelectorAll('.cs-sess')].pop().getAttribute('aria-expanded') === 'true', n), 'neue Einheit ist gleich offen');
  ok(await ev(() => document.documentElement.scrollWidth <= innerWidth + 1), 'nichts läuft über');
  ok(await ev(() => !ERRLOG.list.some(x => /coachseiten/.test(x.ctx + x.msg))), 'kein Fehler protokolliert', await ev(() => ERRLOG.list.map(x => x.ctx + x.msg)));
  /* Desktop: Plan-Editor kompakt, alles erreichbar */
  await page.setViewportSize({ width: 1440, height: 900 }); await go('#admin'); await go('#plan/tpl:t1'); await page.waitForTimeout(400); await shot('cs_desk_plan');
  ok((await vis('.pw-week .cs-ex')) > 10, 'Desktop-Editor: Übungen als Zeilen');
  ok(await ev(() => [...document.querySelectorAll('.pw-week > .pe-sess')].every(c => { const r = c.getBoundingClientRect(), m = document.querySelector('.pw-main').getBoundingClientRect(); return r.right <= m.right + 1; })), 'keine Einheit abgeschnitten');
  ok(await ev(() => ['pe-name', 'habedit', 'cfedit', 'pcv-line'].every(i => document.querySelector('.pw-side #' + i)) && !!document.querySelector('.pw-side .chk-card') && !!document.querySelector('.pw-main .cs-wk #pe-weeks')), 'Einstellungen rechts, Wochenwahl über den Einheiten');
  await page.click('[data-act=csAll]'); await page.waitForTimeout(300);
  ok((await vis('.pw-week [data-pe=reps]')) > 10, 'Alle Felder zeigen'); await shot('cs_desk_plan_all');
  await page.click('[data-act=csAll]'); await page.waitForTimeout(300);
  ok((await vis('.pw-week [data-pe=reps]')) <= 1, 'Übungen einklappen', await vis('.pw-week [data-pe=reps]'));
  await page.click('.pw-week .pe-sess:last-of-type .eh-dots').catch(() => page.click('.pw-week .eh-dots')); ok((await vis('.pw-week [data-act=peSessDel]')) >= 1, '„⋯“ zeigt Verschieben und Löschen');
  await page.selectOption('#pw-mus', { index: 2 }); await page.waitForTimeout(150);
  ok(await ev(() => { const m = document.getElementById('pw-mus').value; const l = [...document.querySelectorAll('.pw-ex')]; return l.length > 0 && l.every(x => LIB[x.dataset.pwex].muscles[m] >= 1); }), 'Muskelfilter als Auswahl');
  /* Desktop: Team-Tabelle ohne abgeschnittene Aktionen */
  await ev(() => { PE.dirty = false; }); await page.setViewportSize({ width: 1440, height: 900 }); await go('#admin'); await page.waitForTimeout(300); await shot('cs_desktop');
  ok(await ev(() => { const a = [...document.querySelectorAll('table.tt .tt-act')]; return a.length > 4 && a.every(x => x.getBoundingClientRect().right <= innerWidth); }), 'Tabelle: Aktionen ganz sichtbar');
  ok(await ev(() => [...document.querySelectorAll('.tt-main .tr-groups > .tr-row')].length >= 5 && ['coHide', 'inviteShare'].every(a => document.querySelector('.tt-main [data-act=' + a + ']')) && !!document.querySelector('.tt-main #cxexp')), 'Desktop-Team: Nebensachen aufklappbar, nichts verloren');
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK coachseiten ' + LANG + ': ' + steps + ' Prüfungen');
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
