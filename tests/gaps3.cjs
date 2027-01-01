const LANG = process.argv[2] || 'de';
/* Lücken openGym Paket C. Aufruf: node tests/gaps3.cjs de|ru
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
  await page.evaluate(() => { localStorage.setItem('hb_setall', '1'); }); /* Einstellungen: alle Bereiche aufgeklappt (seit hb-v151) */
  await page.evaluate(() => { S.settings.mods = Object.fromEntries(MODS().map(([m]) => [m, true])); save(); persist(); }); /* Zusatzmodule sind seit hb-v145 standardmäßig aus */
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82, view: 1, spowi: false, missingEq: ['sled'] }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); save(); });
  await go('#mehr'); await page.waitForTimeout(500);
  ok(await ev(() => !!document.querySelector('#studiocard .g3gyms') && !!document.getElementById('g3hook')), 'Studio-Leiste und Webhook-Karte unter Mehr');
  await page.click('[data-act="g3GymNew"]'); await page.waitForTimeout(300);
  ok(await ev(() => S.settings.gyms.length === 2 && S.settings.gymId !== 'g1' && S.settings.missingEq.length === 0 && S.settings.gyms[0].missingEq[0] === 'sled'), 'Neues Studio: eigene Geräteliste, altes gemerkt');
  await page.click('[data-act="g3Gym"][data-id="g1"]'); await page.waitForTimeout(300);
  ok(await ev(() => S.settings.gymId === 'g1' && S.settings.missingEq[0] === 'sled'), 'Zurückwechseln stellt Geräte wieder her');
  /* Fenster „Mein Studio“: Tippen muss sofort sichtbar sein, ohne Schließen */
  await ev(() => studioSheet()); await page.waitForTimeout(200);
  const chip = '#sheetCard [data-act="eqToggle"][data-eq="kb"]';
  const st = () => ev(c => { const x = document.querySelector(c); return { on: x.classList.contains('on'), t: x.textContent[0], n: +document.querySelector('#sheetCard [data-eqn]').textContent, miss: S.settings.missingEq.includes('kb') }; }, chip);
  const s0 = await st();
  await ev(() => { ui.exEqCtx = 'squat'; }); /* Rest aus einem früheren Fenster darf nicht stören */
  await page.click(chip); await page.waitForTimeout(150);
  const s1 = await st();
  ok(s0.on && !s1.on && s1.t === '✕' && s1.n === s0.n - 1 && s1.miss, 'Studio-Fenster: Abwählen sofort sichtbar', [s0, s1]);
  await page.click(chip); await page.waitForTimeout(150);
  const s2 = await st();
  ok(s2.on && s2.t === '✓' && s2.n === s0.n && !s2.miss, 'Studio-Fenster: Anwählen sofort sichtbar', s2);
  ok(await ev(() => document.querySelectorAll('#sheetCard h2').length === 1), 'Studio-Fenster: nur eine Überschrift');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await ev(() => { ui.exEqCtx = null; closeSheet(); });
  /* Standort */
  await page.click('[data-act="g3GymLoc"]'); await page.waitForTimeout(800);
  ok(await ev(() => Math.abs(gymCur().lat - 50.1) < 0.01), 'Standort gespeichert');
  await ev(() => { const g2 = S.settings.gyms[1]; gymSwitch(g2.id, true); delete S.meta.gymHere; gymAuto.done = false; save(); });
  await go('#heute'); await page.waitForTimeout(1500);
  ok(await ev(() => S.settings.gymId === 'g1' && !!document.querySelector('.g3here')), 'Auto-Wechsel per Standort + Karte „Du bist im Studio“');
  await page.click('[data-act="g3Nudge"]'); await page.waitForTimeout(300);
  ok(await ev(() => !document.querySelector('.g3here')), '„Heute nicht“ blendet aus');
  /* Gewichtsstapel */
  const ex = await ev(() => Object.keys(LIB).find(id => g3IsMachine(id)));
  ok(!!ex, 'Maschinen-Übung gefunden', ex);
  await ev(x => { gymCur().stacks = { [x]: [4.5, 9, 13.5, 18, 22.5, 27, 31.5, 36, 40.5, 45] }; save(); }, ex);
  ok(await ev(x => g3Snap(x, 25) === 27 && g3Snap(x, 25, true) === 27 && g3Snap(x, 19) === 18 && incFor(x) === 4.5, ex), 'Einrasten und Schritt aus dem Stapel');
  const w = await ev(() => curWeek());
  const tgt = await ev(() => { const w = curWeek(); for (const k of ORDER) { if (!isGym(k)) continue; for (const sp of planFor(w, k)) if (g3IsMachine(actualEx(w, k, sp))) return { k, slot: sp.slot, ex: actualEx(w, k, sp) }; } return null; });
  if (tgt) {
    await go('#training/w' + w + '-' + tgt.k); await page.waitForTimeout(400);
    ok(await ev(t => !!document.querySelector('#ex-' + t.slot + ' [data-act="g3Stack"]'), tgt), 'Link „Gewichtsstapel“ an Maschinen-Übung');
    const menu = async (slot, act) => { await page.click('#ex-' + slot + ' .ex-h [data-act=ehMenu]'); await page.waitForTimeout(150); await page.evaluate(a => { const i = EH.btns.findIndex(b => b.dataset.act === a); document.querySelector('.eh-menu [data-i="' + i + '"]').click(); }, act); };
    await ev(s => { EH.open = 'ex-' + s; ehSync(); }, tgt.slot);
    await menu(tgt.slot, 'g3Stack'); await page.waitForTimeout(300);
    await page.fill('#g3s0', '5'); await page.fill('#g3s1', '7'); await page.fill('#g3s2', '10');
    await page.click('[data-act="g3StackGen"]'); await page.click('[data-act="g3StackSave"]'); await page.waitForTimeout(300);
    ok(await ev(t => JSON.stringify(gymCur().stacks[t.ex].slice(0, 3)) === '[5,12,19]', tgt), 'Stapel per Start/Schritt/Anzahl');
    /* Puls je Satz */
    await ev(t => { const w = curWeek(); const s = sess(w, t.k); const t0 = Date.now() - 600000; s.logs[t.slot] = { sets: [{ w: 40, r: 10, done: true, t: t0 + 120000 }, { w: 40, r: 10, done: true, t: t0 + 300000 }] }; S.hrTraces = { [sKey(w, t.k)]: { start: t0, end: Date.now(), pts: [[70, 120], [110, 151], [119, 148], [280, 160], [299, 158], [400, 100]] } }; save(); render(); }, tgt);
    await page.waitForTimeout(300);
    ok(/1: 151.*2: 160/.test(await ev(t => (document.querySelector('#ex-' + t.slot + ' .g3hr') || {}).textContent || '', tgt)), 'Puls je Satz angezeigt');
  } else ok(true, 'kein Maschinen-Slot im Plan');
  /* Webhook */
  const hits = [];
  await page.exposeFunction('hookHit', b => hits.push(b));
  await ev(() => { token = async () => 'tk'; sbFetch = async (p, o) => { const j = JSON.parse(o.body); if (p === '/functions/v1/hook-relay' && j.url === 'https://hook.example.com/x') hookHit(j.body); return { ok: true }; }; });
  await go('#mehr'); await page.waitForTimeout(300);
  await page.fill('#g3hu', 'https://hook.example.com/x'); await page.fill('#g3hs', 'geheim');
  await page.click('[data-act="g3HookTest"]'); await page.waitForTimeout(800);
  const b = hits[0] && JSON.parse(hits[0]);
  ok(b && b.event === 'test' && /^[0-9a-f]{64}$/.test(b.sig), 'Webhook mit HMAC-Signatur', hits[0]);
  await ev(() => toast($t('Neuer PR: e1RM ') + '100 kg')); await page.waitForTimeout(500);
  ok(hits.some(h => JSON.parse(h).event === 'record'), 'PR löst Webhook aus');
  /* Drucken */
  await go('#training'); await page.waitForTimeout(400);
  await ev(() => { window.print = () => { window.__pr = 1; }; });
  await ev(() => document.querySelector('[data-act="g3Print"]').click()); /* liegt seit hb-v202 im Wochen-Menü */ await page.waitForTimeout(300);
  await page.emulateMedia({ media: 'print' });
  ok(await ev(() => window.__pr === 1 && document.querySelectorAll('#g3print tbody tr').length > 3 && getComputedStyle(document.getElementById('g3print')).display === 'block' && getComputedStyle(document.getElementById('app') || document.querySelector('main')).display === 'none'), 'Druckansicht der Woche');
  await page.emulateMedia({ media: 'screen' });
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
