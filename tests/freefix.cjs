const LANG = process.argv[2] || 'de';
/* Lücken openGym Feedback Testnutzerin. Aufruf: node tests/freefix.cjs de|ru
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
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('ffi')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('ffi', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept()); page.on('console', m => /hook|CSP|Refused/i.test(m.text()) && console.log('CON', m.text()));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  /* Zustand wie bei der Testnutzerin: „Noch kein Plan“ mit leeren Einheiten A–C, Sätze als „für heute hinzugefügt“ */
  await ev(() => {
    S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'w', age: 30, height: 168, startWeight: 63, view: 1, spowi: false });
    S.plan = Object.assign(makePlan('blank'), { name: 'Noch kein Plan', noPlan: true, sessions: ['A', 'B', 'C'].map(k => ({ k, kind: 'gym', title: 'Тренировка ' + k, sub: '', add: [] })) });
    applyPlan(); S.block.startedOn = addDays(today(), -3); S.block.startAt = S.block.startedOn;
    const t0 = Date.now() - 86400000;
    S.sessions = {
      'w01-A': { date: addDays(today(), -2), end: { dur: '40', fin: t0 }, extra: [{ slot: 't_1', ex: 'latpd' }, { slot: 't_2', ex: 'cable_row' }], logs: { t_1: { ex: 'latpd', sets: [{ w: 30, r: 10, done: true, t: t0 - 1200000 }, { w: 30, r: 10, done: true, t: t0 - 1000000 }] }, t_2: { ex: 'cable_row', sets: [{ w: 25, r: 12, done: true, t: t0 - 600000 }] } } },
      'w01-C': { date: today(), end: { fin: Date.now() }, extra: [{ slot: 't_3', ex: 'glute_bridge' }], logs: { t_3: { ex: 'glute_bridge', sets: [{ w: 40, r: 12, done: true, t: Date.now() - 300000 }] } } }
    };
    save(); persist();
  });
  await page.waitForTimeout(500);
  await page.reload(); await page.waitForTimeout(1200);
  ok(await ev(() => S.plan.noPlan && !S.plan.sessions.length && !ORDER.length && !Object.keys(S.sessions).length), 'leere Einheiten aufgelöst');
  const acts = await ev(() => S.activities.filter(a => a.fromSess).map(a => ({ d: a.date, n: a.exercises.length, s: a.exercises.reduce((t, e) => t + e.sets.length, 0), dur: a.dur, title: a.title })));
  ok(acts.length === 2 && acts.some(a => a.n === 2 && a.s === 3 && a.dur === 40), 'Sätze als freie Krafttrainings übernommen', acts);
  ok(await ev(() => S.archive.some(x => x.reason === 'free' && x.sessions['w01-A'])), 'Original im Archiv');
  await ev(() => persist()); await page.waitForTimeout(300); await page.reload(); await page.waitForTimeout(1200);
  ok(await ev(() => S.plan.noPlan && S.plan.free && !ORDER.length && S.activities.filter(a => a.fromSess).length === 2 && !S.activities.some(a => a.fromSess && a.title)), 'bleibt nach Neustart freies Training (kein Standardplan)');
  /* Reparatur: Zustand wie bei der Testnutzerin nach hb-v141 (Standardplan eingesetzt) */
  await ev(() => { S.plan = makePlan('gk3'); applyPlan(); S.block = { week: 1, startedOn: addDays(today(), -2) }; S.activities.filter(a => a.fromSess).forEach(a => (a.title = 'Тренировка A')); const w = curWeek(); sess(1, 'C').date = today(); save(); persist(); });
  await page.waitForTimeout(300); await page.reload(); await page.waitForTimeout(1200);
  ok(await ev(() => S.plan.noPlan && S.plan.free && !ORDER.length && !S.block.startedOn && !S.activities.some(a => a.fromSess && a.title)), 'Reparatur: zurück auf freies Training, russische Titel entfernt');
  await go('#training'); await page.waitForTimeout(300);
  const tv = await ev(() => document.getElementById('view').innerText);
  ok(!/Woche 1|Неделя 1|Einführung|Вводная/.test(tv) && await ev(() => !!document.querySelector('[data-act="gymFree"]')), 'Training ohne Blöcke, mit Start-Knopf', tv.slice(0, 200));
  await go('#heute'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('#view [data-act="gymFree"]')), 'Heute: Krafttraining starten', await ev(() => document.getElementById('view').innerText.slice(0, 500)));
  await go('#training'); await page.waitForTimeout(300);
  /* Gerätefoto → Auswahl → Übung landet im Training */
  await ev(() => document.querySelector('#view [data-act="gymFree"]').click()); await page.waitForTimeout(500);
  const aid = await ev(() => S.activities[S.activities.length - 1].id);
  await ev(() => {
    AUTH = { uid: '577b4459-ed8f-42b6-b947-6c42d0ecb677', profile: { id: '577b4459-ed8f-42b6-b947-6c42d0ecb677', role: 'client' } };
    window.token = async () => 'tk';
    sbFetch = async () => ({ seen: 'Тренажёр для отведения бёдер', unclear: false, picks: [{ id: 'hip_abd', conf: 0.8 }], used: 3, limit: 30 });
  });
  const hasAbd = await ev(() => !!LIB.hip_abd);
  if (hasAbd) {
    await ev(a => xsRun(a, 'x'.repeat(200)), aid); await page.waitForTimeout(600);
    await ev(() => {}); 
  }
  /* eigene Übung über das Auswahlfenster */
  await ev(a => exPickSheet(a), aid); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('cxbtn')), 'Knopf „Eigene Übung anlegen“');
  await page.fill('#exq', 'Отведение ноги стоя'); await page.click('#cxbtn'); await page.waitForTimeout(200);
  ok(await ev(() => document.getElementById('cx-n').value === 'Отведение ноги стоя'), 'Suchtext als Name übernommen');
  await page.selectOption('#cx-m1', await ev(() => Object.keys(MUSCLES).find(m => /glute|gluteus|po/i.test(m)) || Object.keys(MUSCLES)[0]));
  await page.click('[data-act="cxSave"]'); await page.waitForTimeout(400);
  const last = await ev(a => { const x = S.activities.find(y => y.id === a); return x.exercises.map(e => [e.ex, LIB[e.ex] && LIB[e.ex].name]); }, aid);
  ok(last.length === 1 && /^cx_/.test(last[0][0]) && last[0][1] === 'Отведение ноги стоя', 'eigene Übung angelegt und hinzugefügt', last);
  ok(await ev(() => exSearch(Object.values(LIB), 'отведение ноги стоя').some(e => /^cx_/.test(e.id))), 'eigene Übung in der Suche');
  /* Auswahl nach Foto im Plan (für heute hinzufügen) */
  await ev(() => { S.plan = makePlan('gk3'); applyPlan(); save(); });
  const wk = await ev(() => [curWeek(), ORDER.find(isGym)]);
  await ev(() => { sbFetch = async () => ({ seen: 'Latzug', unclear: false, picks: [{ id: 'latpd', conf: 0.8 }], used: 3, limit: 30 }); });
  await ev(([w, k]) => xsRun('sx:' + w + ':' + k, 'x'.repeat(200)), wk); await page.waitForTimeout(800);
  await page.click('#sheet [data-act="freePickEx"]'); await page.waitForTimeout(300);
  ok(await ev(([w, k]) => (sess(w, k).extra || []).some(x => x.ex === 'latpd'), wk), 'Auswahl nach Foto in der Plan-Einheit');
  /* Coach-Ansicht: Check-in in der Sprache des Coaches */
  const st = await ev(([w, k]) => { const s = sess(w, k); planFor(w, k).forEach(p => (s.logs[p.slot] = { ex: actualEx(w, k, p), sets: Array.from({ length: p.sets }, () => ({ w: 20, r: 10, rpe: 8, done: true, t: Date.now() })) })); s.date = today(); save(); return JSON.parse(JSON.stringify(S)); }, wk);
  await ev(([s, w]) => {
    const A = 'ath1';
    AUTH = { uid: 'c1', profile: { id: 'c1', role: 'admin', username: 'coach' } };
    CC.forUid = 'c1'; CC.coach = null; CC.me = {}; if (typeof APPT !== 'undefined') APPT.list = []; api = async () => [];
    ADMIN.states = { [A]: { state: s, summary: null } };
    ADMIN.clients = [{ id: A, username: 'o.k', display_name: 'O', summary: { review: { key: 'x:' + w, w, lang: LANG === 'ru' ? 'de' : 'ru', facts: [{ t: 'Усталость: в норме' }], sugs: [{ id: 'keep', kind: 'keep', title: 'Продолжать план без изменений', why: 'Пока мало данных', st: 'open' }] }, fz: [{ t: 'Тренировка C', w, d: today(), head: 'x', next: 'y', up: [], rpeD: null }] }, updated_at: new Date().toISOString(), created_at: new Date().toISOString() }];
  }, [st, wk[0]]);
  await go('#admin/ath1'); await page.waitForTimeout(500); await ev(() => render()); await page.waitForTimeout(400);
  const cv = await ev(() => document.getElementById('view').innerText);
  const other = (await ev(() => LANG)) === 'ru' ? /Ermüdung|Einheit C/ : /Усталость|Тренировка C|Продолжать/;
  ok(!other.test(cv), 'Coach-Ansicht ohne Sprachgemisch', cv.slice(0, 600));
  ok(await ev(() => /Wochen-Check-in|Weekly check-in|Еженедельный|чек-ин/i.test(document.getElementById('view').innerText)), 'Check-in neu berechnet angezeigt');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
