const LANG = process.argv[2] || 'de';
/* 32 Pläne aus Destillaten (hb-v197): vollständig, richtig benotet, gekennzeichnet, startbar. Aufruf: node tests/plans8.cjs de|ru [liste] */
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
const LIB8_MOD = [];
const ok = (cond, label, info) => { steps++; if (!cond) fails.push(label + (info !== undefined ? ' → ' + JSON.stringify(info) : '')); };

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'], });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('g3i')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('g3i', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept()); page.on('console', m => /hook|CSP|Refused/i.test(m.text()) && console.log('CON', m.text()));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); save(); });
  const IDS = await ev(() => Object.keys(P8));
  ok(IDS.length === 32, '32 neue Pläne', IDS.length);
  const r = await ev(() => Object.keys(P8).map(id => {
    const p = LIBRARY[id], pl = makePlan(id), bad = [];
    const slots = new Set();
    pl.sessions.forEach(s => (s.add || []).forEach(a => { if (slots.has(a.slot)) bad.push('Slot doppelt ' + a.slot); slots.add(a.slot); if (!LIB[a.ex]) bad.push('Übung fehlt ' + a.ex); }));
    let empty = 0, n = 0, dbl = 0;
    for (let w = 1; w <= pl.weeks; w++) pl.sessions.forEach(s => {
      if (s.kind === 'gym') {
        const l = planForP(pl, w, s.k); n += l.length; if (!l.length) empty++;
        l.forEach(x => { if (!(x.sets > 0) || x.reps == null || x.reps === '' || x.rest == null || !x.type) bad.push('Vorgabe ' + s.k + w + x.ex); });
      } else { const c = cardioSpecS(s, w); if (!c.off && (c.mode === 'int' ? !(c.reps > 0 && c.dur > 0 && c.rest >= 0) : !(c.min > 0))) bad.push('Cardio ' + s.k + w); }
    });
    return { id, g: p.ev.g, hand: p.ev.hand, bad: bad.slice(0, 5), empty, n, kb: Math.round(JSON.stringify(pl).length / 1024), diff: planDiff(p) };
  }));
  if (process.argv[3]) console.log(r.map(x => [x.id, x.g, x.hand, 'leer ' + x.empty, x.n, x.kb + ' KB', x.diff].join(' ')).join('\n'));
  ok(r.every(x => !x.bad.length), 'alle Vorgaben vollständig', r.filter(x => x.bad.length));
  ok(r.every(x => x.g === x.hand), 'Note der App = geprüfte Note', r.filter(x => x.g !== x.hand).map(x => x.id + ' ' + x.hand + '→' + x.g));
  ok(await ev(() => { const x = LIBRARY.throwback, l = LIBRARY.lowrider; return x.hiVol && /Erfahrung/.test(x.notice) && !l.module && /Oberkörper/.test(l.notice); }), 'Kennzeichnung sehr hohes Volumen, Hinweis Lowrider');
  ok(await ev(() => ['beginner', 'intermediate'].every(level => ['muscle', 'strength', 'fat', 'hybrid'].every(goal => recommendPlans({ goal, level, days: 5, minutes: 90, place: 'gym' }).slice(0, 5).every(x => !x.p.hiVol)))), 'sehr hohes Volumen nur für Erfahrene empfohlen');
  ok(await ev(() => { const rd = { rpeShift: 0 }, sp = { slot: 't', sets: 3, reps: '10/8/6', rpe: 8, type: 'main' }; const l = [0, 1, 2].map(i => setSuggestion(1, 'A', sp, 'squat', i, { est: 100, reps: 10 }, rd, [])); return l.map(x => x.reps).join() === '10,8,6' && l[2].load > l[0].load; }), 'eigene Wiederholungen je Satz');
  ok(await ev(async () => (await Promise.all(Object.keys(P8).map(id => new Promise(r => { const i = new Image(); i.onload = () => r(i.naturalWidth === 720 && i.naturalHeight === 900); i.onerror = () => r(false); i.src = PLAN_COVER[id] || 'x'; })))).every(Boolean)), 'Cover für alle 32 Pläne');
  if (LANG !== 'de') {
    const un = await ev(l => { const D = I18N[l], miss = new Set(), c = t => { if (t && !(t in D)) miss.add(t); }; P8_N.forEach(c); P8_EX.forEach(e => c(e[1])); Object.values(P8).forEach(p => { ['tag', 'desc', 'who', 'prereq', 'struct', 'notice'].forEach(k => c(p[k])); p.ev.pros.concat(p.ev.cons).forEach(c); p.S.forEach(s => { c(s.title); c(s.sub); (s.cardio || []).forEach(w => { c(w.title); c(w.sub); }); }); }); return [...miss]; }, LANG);
    ok(!un.length, 'alle Texte übersetzt', un.slice(0, 8).concat(un.length));
  }
  for (const id of IDS) {
    await ev(x => { location.hash = '#library/' + x; }, id); await page.waitForTimeout(60);
    ok(await ev(x => route.arg === x && document.body.textContent.includes(LIBRARY[x].name) && !/undefined|NaN/.test(document.querySelector('main,#app,#view') ? document.querySelector('main,#app,#view').textContent : ''), id), 'Detailseite ' + id);
  }
  for (const id of IDS) {
    const e = await ev(x => { const p = makePlan(x); S.plan = p; S.sessions = {}; if (typeof applyPlan === 'function') applyPlan(); try { save(); } catch (er) { return 'save ' + er; } return ORDER.slice(); }, id);
    if (!Array.isArray(e)) { ok(LIB8_MOD.includes(id), 'Plan starten ' + id, e); continue; }
    const weeks = await ev(() => S.plan.weeks);
    for (const k of e) for (const w of [...new Set([1, Math.ceil(weeks / 2), weeks])]) {
      const t = await ev(([w2, k2]) => { try { return SESS[k2].kind === 'gym' ? planFor(w2, k2).map(x => exCard(w2, k2, x, { rpeShift: 0 })).join('') : intervalQueue(w2, k2).map(q => q.label + q.sec).join() + sessSub(w2, k2); } catch (er) { return 'ERR ' + er; } }, [w, k]);
      ok(!/^ERR|NaN|undefined/.test(t), id + ' W' + w + ' ' + k, (t.match(/^ERR.{0,120}|.{40}(NaN|undefined).{20}/) || [])[0]);
    }
  }
  await go('#library'); await page.screenshot({ path: '/tmp/p8-lib-' + LANG + '.png' });
  await ev(() => document.querySelector('.pc-tile[data-pcv="throwback"]').click()); await page.waitForTimeout(500); await page.screenshot({ path: '/tmp/p8-pv-' + LANG + '.png' }); await ev(() => pcClose());
  await ev(() => document.querySelector('.pc-tile[data-pcv="nobrakes"]').scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); await page.screenshot({ path: '/tmp/p8-grid-' + LANG + '.png' });
  await go('#library/throwback'); await page.waitForTimeout(300); await page.screenshot({ path: '/tmp/p8-tb-' + LANG + '.png' });
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK ' + steps + ' Prüfungen');
  await browser.close(); server.close();
  process.exit(fails.length ? 1 : 0);
})();
