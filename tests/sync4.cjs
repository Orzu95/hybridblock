/* Review-Runde 4 (hb-v170): Einstellungen schlüsselweise zusammenführen, Akkordeon lokal, Plan-Upload wiederholen. Aufruf: node tests/sync4.cjs de|ru */
const LANG = process.argv[2] || 'de';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'www');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0].replace(/\/$/, '/index.html'))); fs.readFile(p, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(b); }); });
const fails = []; let steps = 0; const ok = (c, l, i) => { steps++; if (!c) fails.push(l + (i !== undefined ? ' → ' + JSON.stringify(i) : '')); };
(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 } });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('g3i')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('g3i', '1'); } }, LANG);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push(String(e)));
  const ev = (f, a) => page.evaluate(f, a);
  const go = async h => { await ev(x => { location.hash = x; }, h); await page.waitForTimeout(400); };
  await page.goto(base); await page.waitForTimeout(700);
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); save(); render(); });
  const r = await ev(() => {
    persist();
    const remote = JSON.parse(JSON.stringify(S));
    const t0 = Date.now();
    /* anderes Gerät: Kalorienziel neu (später gestempelt) */
    remote.settings.kcal = 2222;
    remote.meta.st = Object.assign({}, remote.meta.st, { 'm:settings:kcal': t0 + 5000 });
    /* dieses Gerät: Theme geändert */
    S.settings.theme = 'light';
    persist();
    const m = smMergeIn(remote);
    return { kcal: S.settings.kcal, theme: S.settings.theme, m };
  });
  ok(r.kcal === 2222 && r.theme === 'light', 'Einstellungen beider Geräte bleiben erhalten', r);
  ok(await ev(() => SM_MAPS.includes('settings')), 'settings schlüsselweise');
  await go('#mehr');
  await ev(() => { const s = document.querySelector('details.set-g:not([open])>summary'); s && s.click(); });
  ok(await ev(() => localStorage.getItem('hb_setopen') != null && S.settings.setOpen === undefined), 'Akkordeon nur lokal');
  ok(await ev(async () => {
    AUTH = { uid: 'u1', profile: {} };
    const orig = api;
    api = () => Promise.reject(new Error('offline'));
    try { await pushPlan('u1', S.plan); } catch (e) {}
    const pend = !!planRetryGet();
    api = () => Promise.resolve(null);
    await planRetryRun();
    api = orig; AUTH = null;
    return pend && !planRetryGet();
  }), 'Plan-Upload wird nach Fehler wiederholt');
  /* Bericht 10.12.: Coach wechselt in die Athletenansicht, während ein Abgleich läuft */
  const cv = await ev(async () => {
    AUTH = { uid: 'coach1', profile: {} };
    S.meta.modAt = Date.now(); S.meta.syncMod = 0; S.meta.syncAt = new Date(0).toISOString();
    S.settings.kcal = 1111;
    const own = S, orig = api, posted = [];
    let release;
    const gate = new Promise(r => (release = r));
    api = async (url, o) => {
      if (o && o.method === 'POST') { posted.push(JSON.parse(o.body).state.settings.kcal); return [{ updated_at: new Date().toISOString() }]; }
      await gate;
      if (/select=state/.test(url)) return [{ state: Object.assign(JSON.parse(JSON.stringify(own)), { settings: Object.assign({}, own.settings, { kcal: 1111 }) }), updated_at: new Date(Date.now() + 5000).toISOString() }];
      return [{ updated_at: new Date(Date.now() + 5000).toISOString() }];
    };
    const p = pushState();
    const athlete = JSON.parse(JSON.stringify(own)); athlete.settings.kcal = 2999;
    const v = enterView('ath1', 'Athlet', athlete, '#verlauf');
    await new Promise(r => setTimeout(r, 300));
    release();
    await p; await v;
    const inView = S.settings.kcal, viewOk = !!VIEW;
    exitView();
    const back = S === own && S.settings.kcal === 1111;
    api = orig; AUTH = null;
    return { posted, inView, viewOk, back };
  });
  ok(cv.posted.every(k => k === 1111) && cv.inView === 2999 && cv.viewOk && cv.back, 'Coach-Ansicht: kein Vermischen von eigenem und Athletenstand', cv);
  ok(!errs.length, 'keine JS-Fehler', errs);
  console.log(fails.length ? 'FEHLER (' + fails.length + '/' + steps + '):\n- ' + fails.join('\n- ') : 'OK ' + steps + ' Prüfungen');
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
