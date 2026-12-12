const LANG = process.argv[2] || 'de';
/* Challenges und Bestenliste. Aufruf: node tests/challenges.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('chi')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('chi', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await page.evaluate(() => { S.settings.mods = Object.fromEntries(MODS().map(([m]) => [m, true])); save(); persist(); }); /* Zusatzmodule sind seit hb-v145 standardmäßig aus */
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82, view: 1, spowi: false }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); save(); });
  await go('#heute'); await page.waitForTimeout(1500); await ev(() => render()); await page.waitForTimeout(400);
  await ev(() => {
    window.__calls = [];
    const U = 'u-1', C1 = 'c-1';
    window.__db = { ch: [], mem: [], lb: [] };
    AUTH = { uid: U, profile: { id: U, role: 'client', username: 'max', display_name: 'Max' } };
    api = async (p, o) => {
      const m = (o && o.method) || 'GET'; const b = o && o.body ? JSON.parse(o.body) : null; window.__calls.push([m, p, b]);
      const D = window.__db;
      if (p.startsWith('/rest/v1/challenges') && m === 'POST') { const c = Object.assign({ id: C1 }, b); D.ch.push(c); return [c]; }
      if (p.startsWith('/rest/v1/challenges')) return D.ch;
      if (p.startsWith('/rest/v1/challenge_members') && m === 'POST') { D.mem.push(Object.assign({ user_id: U, progress: 0 }, b)); return []; }
      if (p.startsWith('/rest/v1/challenge_members') && m === 'PATCH') { D.mem.forEach(x => x.user_id === U && (x.progress = b.progress)); return []; }
      if (p.startsWith('/rest/v1/rpc/challenge_board')) return D.mem.map(x => ({ challenge_id: x.challenge_id, alias: x.alias, progress: x.progress, me: x.user_id === U })).concat([{ challenge_id: C1, alias: 'Lena', progress: 3, me: false }]);
      if (p.startsWith('/rest/v1/challenge_members')) return D.mem.concat([{ challenge_id: C1, user_id: 'u-2', alias: 'Lena', progress: 3 }]);
      if (p.startsWith('/rest/v1/lift_board') && m === 'POST') { D.lb = b; return []; }
      if (p.startsWith('/rest/v1/lift_board') && m === 'DELETE') { D.lb = []; return []; }
      if (p.startsWith('/rest/v1/lift_board')) return D.lb.concat([{ user_id: 'u-2', e1rm: 140, bw: 70, sex: 'f', age_group: '30-39', alias: 'Lena' }]);
      return [];
    };
    /* erledigtes Training heute mit Kniebeuge */
    S.activities.push({ id: 'a1', type: 'kraft', date: today(), week: curWeek(), src: 'manual', exercises: [{ ex: 'squat', sets: [{ w: 100, r: 5, rpe: 8, done: true }, { w: 100, r: 5, rpe: 8, done: true }] }] });
    save();
  });
  await go('#mehr'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('a[href="#challenges"]')), 'Einstieg unter Mehr');
  await go('#challenges'); await page.waitForTimeout(500);
  await page.click('[data-act="chNew"]'); await page.waitForTimeout(200);
  await page.fill('#chT', 'Dezember dranbleiben'); await page.selectOption('#chK', 'workouts');
  await page.click('[data-act="chCreate"]'); await page.waitForTimeout(800);
  const c = await ev(() => window.__db.ch[0]);
  ok(c && /^[A-Z0-9]{6}$/.test(c.code) && c.tiers.length === 5 && c.tiers[0] === 5, 'Challenge angelegt (Code, Stufen)', c);
  ok(await ev(() => window.__db.mem[0].progress === 1), 'Fortschritt aus eigenen Daten hochgeladen', await ev(() => window.__db.mem));
  ok(await ev(() => document.querySelectorAll('.lbrow').length === 2 && !!document.querySelector('.chtiers')), 'Detail mit Stufen und Rangliste');
  ok(await ev(() => !/max/i.test(window.__db.mem[0].alias) && window.__db.mem[0].alias.length >= 2), 'Pseudonym statt Benutzername', await ev(() => window.__db.mem[0].alias));
  ok(await ev(() => window.__calls.some(c => /rpc\/challenge_board/.test(c[1])) && !window.__calls.some(c => /challenge_members\?challenge_id=in/.test(c[1]))), 'Rangliste ohne Konto-IDs (challenge_board)');
  await page.screenshot({ path: '/tmp/ch-' + LANG + '.png', fullPage: true });
  /* Bestenliste */
  await go('#challenges/board'); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('#lbOk')), 'Einwilligung vor Teilnahme');
  await page.fill('#lbA', 'MaxPower'); await page.click('[data-act="lbJoin"]'); await page.waitForTimeout(200);
  ok(await ev(() => !S.settings.lb), 'ohne Häkchen keine Teilnahme');
  await page.check('#lbOk'); await page.click('[data-act="lbJoin"]'); await page.waitForTimeout(800);
  const rows = await ev(() => window.__db.lb);
  ok(rows.length >= 1 && rows[0].lift === 'squat' && rows[0].e1rm > 100 && rows[0].alias === 'MaxPower', 'e1RM hochgeladen', rows);
  ok(await ev(() => document.querySelectorAll('.lbrow').length === 2), 'Rangliste sichtbar');
  await page.click('[data-act="lbRel"]'); await page.waitForTimeout(200);
  ok(await ev(() => /×/.test(document.querySelector('.lbrow span:last-child').textContent)), 'relativ zum Körpergewicht');
  await page.screenshot({ path: '/tmp/lb-' + LANG + '.png', fullPage: true });
  await page.click('[data-act="lbLeave"]'); await page.waitForTimeout(400);
  ok(await ev(() => window.__db.lb.length === 0 && !S.settings.lb.on), 'Austritt löscht Einträge');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
