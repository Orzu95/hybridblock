const LANG = process.argv[2] || 'de';
/* Aufgeräumte Einheit (einheit.js, hb-v201): eine offene Übung, „⋯“-Menü mit allen Funktionen, Vorbereitungszeile, automatischer Wechsel,
   Superset bleibt zusammen offen, Notiz, freies Training. Aufruf: node tests/einheit.cjs de|en|ru */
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
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'] });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await page.goto(base);
  await ev(l => { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); }, LANG);
  await boot();
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = today(); S.block.startAt = today(); S.settings.mode = 'rotation'; save(); });


  const key = await ev(() => sKey(1, ORDER[0]));
  const open = () => ev(() => [...document.querySelectorAll('#view .ex:not(.eh-closed)')].map(e => e.id));
  const vis = sel => ev(s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length).length, sel);
  await go('#training/' + key);
  const ids = await ev(() => [...document.querySelectorAll('#view .ex')].map(e => e.id));
  ok(ids.length > 3 && (await open()).join() === ids[0], 'nur die erste Übung ist offen', await open());
  ok((await vis('#view button,#view input,#view select,#view a')) <= 40, 'höchstens 40 sichtbare Bedienelemente', await vis('#view button,#view input,#view select,#view a'));
  ok(await ev(() => document.querySelector('#view .set').getBoundingClientRect().top < innerHeight * 0.6), 'erster Satz ohne Scrollen sichtbar');
  ok((await vis('#endcard')) === 0 && (await vis('[data-act=ehEnd]')) === 1, 'Abschluss eingeklappt');
  ok(await ev(() => document.documentElement.scrollWidth <= innerWidth), 'kein seitliches Scrollen');
  ok(await ev(() => { const b = document.querySelector('#view .back').getBoundingClientRect(), h = document.querySelector('#view h1').getBoundingClientRect(); return b.bottom <= h.top + 4; }), 'Zurück verdeckt die Überschrift nicht');

  /* Menü: jeder ausgeblendete Knopf der Karte ist erreichbar */
  await page.click('#' + ids[0] + ' .ex-h [data-act=ehMenu]'); await page.waitForTimeout(200);
  const acts = await ev(() => EH.btns.map(b => b.dataset.act));
  for (const a of ['swap', 'exHist', 'wkOmitOpen', 'ssOpen', 'remSet']) ok(acts.includes(a), 'Menü enthält ' + a, acts);
  ok(await ev(() => [...document.querySelectorAll('.eh-menu button')].every(b => b.textContent.trim().length > 2)), 'Menüpunkte sind beschriftet');
  await page.fill('#eh-ni', 'Stufe 4 <b>'); await page.waitForTimeout(100);
  await ev(() => closeSheet());
  ok(await ev(id => document.querySelector('#' + id + ' .eh-note').textContent === 'Stufe 4 <b>', ids[0]), 'Notiz steht an der Übung');
  ok(await ev(() => Object.values(S.exNotes).includes('Stufe 4 <b>')), 'Notiz gespeichert');

  /* Vorbereitung auf- und zuklappen, bleibt beim Neuzeichnen offen */
  await page.click('[data-act=ehPan][data-pan=ck]');
  ok((await vis('#sdate')) === 1 && (await vis('.wu-card')) === 0, 'Check-in klappt auf');
  await ev(() => render());
  ok((await vis('#sdate')) === 1, 'bleibt nach render() offen');
  await page.click('[data-act=ehPan][data-pan=ck]');
  ok((await vis('#sdate')) === 0, 'Check-in klappt zu');

  /* Sätze abhaken → nächste Übung öffnet sich, Reload behält den Stand */
  const n = await ev(id => document.querySelectorAll('#' + id + ' .set').length, ids[0]);
  for (let i = 0; i < n; i++) { await page.fill(`#${ids[0].replace('ex-', 's-')}-${i}-w`, '60'); await page.click('#' + ids[0] + ` .chk[data-i="${i}"]`); await page.waitForTimeout(60); if (i === 0) ok((await open()).join() === ids[0], 'bleibt offen, solange Sätze fehlen'); }
  ok((await open()).join() === ids[1], 'nächste Übung offen', await open());
  await page.waitForTimeout(700);
  await page.click('#' + ids[0] + ' .eh-row'); ok((await open()).join() === ids[0], 'erledigte Übung lässt sich wieder öffnen');
  await boot(); await go('#training/' + key);
  ok((await open()).join() === ids[1], 'nach Neustart erste unfertige Übung', await open());

  /* Superset: beide offen; Auslassen über das Menü */
  await ev(([k, a, b]) => { ssOpen(1, ORDER[0], a); ui.ss.sel.add(b); ssStore([a, b], 'ss'); closeSheet(); render(); }, [key, ids[1].slice(3), ids[2].slice(3)]);
  await page.waitForTimeout(300);
  ok((await open()).length === 2, 'Superset ist zusammen offen', await open());
  await page.click('#' + ids[3] + ' .eh-row');
  await page.click('#' + ids[3] + ' .ex-h [data-act=ehMenu]'); await page.waitForTimeout(150);
  await ev(() => document.querySelector('.eh-menu [data-i="' + EH.btns.findIndex(b => b.dataset.act === 'wkOmitOpen') + '"]').click()); await page.waitForTimeout(200);
  ok((await vis('#sheet')) === 1 && !(await page.$('.eh-menu')), 'Menüpunkt öffnet das Fenster „Auslassen“');
  await ev(() => closeSheet());

  /* Rest erledigen → Abschluss erscheint */
  await ev(() => { for (let i = 0; i < 60; i++) { const c = document.querySelector('.ex:not(.eh-closed) .set:not(.done) .chk'); if (!c) break; c.click(); } }); await page.waitForTimeout(700);
  ok((await vis('#endcard')) === 1 && (await open()).length === 0, 'alles erledigt: Abschluss sichtbar', await open());

  /* Freies Training: gleiche Karten */
  await ev(() => { const a = newActivity(Object.keys(ACT_MAP).find(t => ACT_MAP[t].strength), today()); a.exercises = Object.keys(LIB).slice(0, 3).map(ex => ({ ex, sets: [{}, {}] })); save(); location.hash = '#frei/' + a.id; }); await page.waitForTimeout(500);
  ok((await open()).join() === 'fx-0' && (await vis('#a-type')) === 0, 'freies Training: eine offen, Angaben eingeklappt');
  await page.click('#fx-0 [data-act=ehAdd]'); await page.waitForTimeout(200);
  ok((await ev(() => document.querySelectorAll('#fx-0 .set').length)) === 3, 'Satz hinzufügen im freien Training');
  await go('#heute'); ok(await ev(() => !document.body.classList.contains('eh-on')), 'Kopf auf anderen Seiten unverändert');

  const log = await ev(() => ERRLOG.list.map(x => x.ctx + ': ' + x.msg));
  ok(!log.length, 'Fehlerprotokoll leer', log);
  ok(!errs.length, 'keine JavaScript-Fehler', errs);
  await browser.close(); server.close();
  if (fails.length) { console.error(fails.join('\n')); console.error(`${fails.length} von ${steps} Prüfungen fehlgeschlagen`); process.exit(1); }
  console.log(`Einheit ok: ${steps} Prüfungen`);
})().catch(e => { console.error(e); process.exit(1); });
