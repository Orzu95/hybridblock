/* Coach-Ausbau CJ2–CJ4 (hb-v187): neue automatische Nachrichten, Warnschwellen mit persönlicher Basis, Notiz-Kategorien, Hinweise im Plan-Editor, Foto-Überblenden.
   Aufruf: node tests/coachpro2.cjs [de|en|ru] */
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
  page.on('console', m => /^S\d/.test(m.text()) && console.log(m.text()));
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

  /* CJ2: Kurzfassung */
  const sm = await ev(() => { S.meta.prLast = { d: today(), txt: 'Kniebeuge 120 kg × 3' }; AUTH = { uid: 'x', profile: { id: 'x', coach_id: 'c-9' } }; return makeSummary(); });
  ok(sm.wLeft != null && sm.prLast && sm.prLast.txt && sm.coachSince, 'Kurzfassung mit wLeft, prLast, coachSince', sm && [sm.wLeft, sm.prLast, sm.coachSince]);
  ok('acwr' in sm && 'hrvDrop' in sm && 'sleepDrop' in sm, 'Kurzfassung mit persönlicher Basis');
  await ev(([C, A]) => {
    AUTH = { uid: C, profile: { id: C, role: 'admin', username: 'coach', display_name: 'Coach Orzu' } };
    CC.forUid = C; CC.at = Date.now(); CC.me = {}; CC.myName = 'Coach Orzu';
    ADMIN.clients = [{ id: A, username: 'max', display_name: 'Max', summary: { hrvDrop: 18, sleepDrop: 20, acwr: 1.7, logged7: 5, kcal7: 2600, kcalT: 2000, prot7: 100, protT: 160 }, updated_at: new Date().toISOString(), created_at: new Date().toISOString() }];
    ADMIN.invites = []; ADMIN.reqs = {}; ADMIN.tpls = [];
    api = async (p, o) => {
      window.__calls.push([p, o && o.method, o && o.body]);
      if (/athlete_notes/.test(p) && o && o.method === 'POST') { const b = JSON.parse(o.body); return [Object.assign({ id: 'n' + Date.now(), created_at: new Date().toISOString() }, b)]; }
      if (/athlete_notes\?athlete_id/.test(p)) return [{ id: 'n1', body: 'Knie links empfindlich', cat: 'verl', pin: true, created_at: new Date().toISOString() }];
      return [];
    };
  }, [COACH, ATH]);
  await go('#admin/profil'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.getElementById('cc-a-end') && !!document.getElementById('cc-a-pr') && !!document.getElementById('cc-s-d7')), 'Neue automatische Nachrichten im Profil');
  ok(await ev(() => !!document.getElementById('thr-hrv') && !!document.querySelector('[data-act="thrSave"]')), 'Warnschwellen einstellbar');
  await ev(() => { document.getElementById('cc-a-pr').checked = true; document.getElementById('cc-a-seq').checked = true; document.querySelector('[data-act="ccSaveAuto"]').click(); });
  await page.waitForTimeout(300);
  ok(await ev(() => { const c = window.__calls.filter(x => /profiles\?id=eq/.test(x[0]) && x[1] === 'PATCH').pop(); const a = c && JSON.parse(c[2]).coach_cfg.auto; return a && a.pr.on && a.seq.on && /\{rekord\}/.test(a.pr.txt) && a.seq.d3; }), 'Neue Nachrichten gespeichert');
  await shot('profil');
  /* CJ3 */
  const fl = await ev(A => dashFlags(ADMIN.clients[0]), ATH);
  ok(fl.warn && /HRV\D*18/.test(fl.warn) && /Schlaf 20/.test(fl.warn) === false && /×1,7|×1.7/.test(fl.warn) && /30/.test(fl.warn) && /63/.test(fl.warn), 'Warnungen nach persönlicher Basis und Schwellen', fl.warn);
  /* CJ4 Notizen */
  await ev(A => { ADMIN.notes = {}; location.hash = '#admin/' + A; }, ATH); await page.waitForTimeout(600);
  ok(await ev(() => !!document.querySelector('[data-act="noteCat"][data-k="verl"]') && /📌/.test(document.querySelector('.notes-card').textContent)), 'Notizen mit Kategorien und Anpinnen');
  await ev(() => { document.querySelector('[data-act="noteCat"][data-k="abspr"]').click(); });
  await page.waitForTimeout(150);
  await page.click('.cs-tabs [data-v=note]');
  await page.fill('#note-new', 'Montags nur 45 Minuten');
  await ev(() => document.querySelector('[data-act="noteAdd"]').click()); await page.waitForTimeout(300);
  ok(await ev(() => { const c = window.__calls.filter(x => /athlete_notes$/.test(x[0]) && x[1] === 'POST').pop(); return c && JSON.parse(c[2]).cat === 'abspr'; }), 'Notiz mit Kategorie gespeichert');
  await shot('notes');
  /* Plan-Editor für den Athleten */
  const tgt = await ev(A => { ADMIN.states = ADMIN.states || {}; ADMIN.states[A] = { state: { settings: { sex: 'm' } } }; ADMIN.plans = ADMIN.plans || {}; ADMIN.plans[A] = makePlan('gk3'); return typeof planTarget === 'function'; }, ATH);
  await go('#plan/' + ATH); await page.waitForTimeout(500);
  ok(await ev(() => !!document.querySelector('.note-pins') && /Knie/.test(document.querySelector('.note-pins').textContent)), 'Einschränkung im Plan-Editor angepinnt', await ev(() => [location.hash, typeof tgtUid === 'function' && tgtUid()]));
  await shot('planpins');
  /* Fotos überblenden */
  const h = await ev(() => { ui.qOv = true; QX.media = [{ id: 'p0', kind: 'checkin', owner_id: 'a', path: 'a/0.webp', meta: { view: 'front' }, created_at: '2026-11-01T10:00:00Z' }, { id: 'p1', kind: 'checkin', owner_id: 'a', path: 'a/1.webp', meta: { view: 'front' }, created_at: '2026-12-01T10:00:00Z' }]; return qMediaDetail({ d: today(), m: QX.media[1], kind: 'media' }); });
  ok(/q-ov/.test(h) && /q-ovr/.test(h), 'Überblenden mit Schieberegler', h.slice(0, 200));
  /* CJ6 Wochenbericht */
  const wr = await ev(() => {
    const k = GYM()[0], spec = planFor(1, k).find(p => p.type === 'main') || planFor(1, k)[0];
    sess(1, k).logs[spec.slot] = { ex: actualEx(1, k, spec), sets: [{ w: 100, r: 5, rpe: 8, done: true }] };
    save();
    const d = wrData(1);
    return { csv: wrCsv(d).split('\n').length, html: /Wochenbericht/.test(wrHtml(d)) || /report/i.test(wrHtml(d)), lifts: d.lifts.length, mus: d.mus.length };
  });
  ok(wr.lifts >= 1 && wr.mus >= 1 && wr.csv > 10, 'Wochenbericht mit Kraft, Muskeln, CSV', wr);
  await ev(() => { AUTH = null; }); await go('#verlauf'); await page.waitForTimeout(300);
  ok(await ev(() => !!document.querySelector('.wr-card [data-act="wrCsv"]')), 'Wochenbericht im Verlauf');
  await shot('wr');
  await ev(C => { AUTH = { uid: C, profile: { id: C, role: 'admin', username: 'coach', display_name: 'Coach Orzu' } }; }, COACH);
  /* CJ7 Unterschrift */
  const pq = await ev(A => {
    S.settings.q = { parq: { heart: 'n', joint: 'y' } };
    openSheet(pqCard());
    $('#pq-name').value = 'Max Mustermann'; $('#pq-ok').checked = true;
    document.querySelector('[data-act="pqSign"]').click();
    const sig = S.settings.q.parq._sig;
    closeSheet();
    ADMIN.reqs = { [A]: { status: 'done', created_at: new Date().toISOString(), updated_at: new Date().toISOString(), intake: { parq: S.settings.q.parq } } };
    const h = reqCard(A);
    return { sig: sig && sig.name, coach: /Max Mustermann/.test(h) && /pqPdf/.test(h) };
  }, ATH);
  ok(pq.sig === 'Max Mustermann' && pq.coach, 'Gesundheits-Check unterschrieben, Coach sieht Unterschrift', pq);
  /* CJ8 Vorlagen-Abo */
  const ts = await ev(() => {
    const base = makePlan('gk3');
    const T = 'tpl-1';
    const athlete = clone(base);
    athlete.assign = { tpl: T, at: 'x', startAt: today(), fp: tsFp(base) };
    /* Athlet individuell: Slot 1 der Einheit A geändert, eigener Slot ergänzt */
    athlete.sessions[0].add[0].sets = 5;
    athlete.sessions[0].add.push({ slot: 'own1', ex: 'plank', sets: 3, reps: '30 s', rpe: 7, rest: 60, type: 'dp', note: '', sup: '' });
    /* Coach ändert Vorlage: Slot 1 und Slot 2 neue Wdh., Slot 3 gelöscht */
    const tpl = clone(base);
    tpl.sessions[0].add[0].reps = '6–8';
    tpl.sessions[0].add[1].reps = '6–8';
    const gone = tpl.sessions[0].add.splice(2, 1)[0].slot;
    const m = tsMerge(tpl, athlete, T);
    const A0 = m.plan.sessions[0].add;
    return {
      kept: m.kept,
      s1: A0.find(x => x.slot === base.sessions[0].add[0].slot),
      s2: A0.find(x => x.slot === base.sessions[0].add[1].slot).reps,
      gone: !A0.some(x => x.slot === gone),
      own: A0.some(x => x.slot === 'own1'),
      fpOld: m.plan.assign.fp[base.sessions[0].k + '|' + base.sessions[0].add[0].slot] === athlete.assign.fp[base.sessions[0].k + '|' + base.sessions[0].add[0].slot]
    };
  });
  ok(ts.s1.sets === 5 && ts.s1.reps !== '6–8', 'individuell angepasster Slot bleibt', ts);
  ok(ts.s2 === '6–8' && ts.gone && ts.own && ts.kept === 2 && ts.fpOld, 'unveränderte Slots übernehmen die Vorlage, eigene bleiben', ts);
  /* CJ5 Echtzeit */
  const rt = await ev(async ([C, A]) => {
    const sent = [], fet = [];
    window.__wantRt = true;
    window.WebSocket = class { constructor(u) { this.u = u; this.readyState = 1; window.__ws = this; setTimeout(() => this.onopen && this.onopen(), 10); } send(x) { sent.push(JSON.parse(x)); } close() {} };
    token = async () => 'tk';
    let loaded = 0;
    chatLoad = () => new Promise(r => setTimeout(() => { loaded++; r([]); }, 30));
    chatMarkRead = async () => {};
    chatUnread = async () => {};
    const f0 = window.fetch; window.fetch = async (u, o) => { fet.push([u, o && o.body]); return { ok: true, json: async () => ({}) }; };
    rtStop(); await Promise.race([rtStart(), new Promise(r => setTimeout(r, 2000))]); await new Promise(r => setTimeout(r, 50));
    const join = sent.find(x => x.event === 'phx_join');
    location.hash = '#chat/' + A; await new Promise(r => setTimeout(r, 300));
    const l0 = loaded;
    window.__ws.onmessage({ data: JSON.stringify({ topic: 'realtime:hbc-' + C, event: 'broadcast', payload: { event: 'msg', payload: { f: A } } }) });
    await new Promise(r => setTimeout(r, 100));
    api = async (p, o) => (o && o.method === 'POST' && /messages/.test(p) ? [{ id: 'm1', body: 'x', created_at: new Date().toISOString() }] : []);
    await Promise.race([chatSend({ coach_id: C, athlete_id: A }, 'Hallo'), new Promise(r => setTimeout(r, 2000))]);
    window.fetch = f0;
    return { join: join && join.topic, wss: /^wss:/.test(window.__ws.u), reload: loaded > l0, bc: fet.filter(x => /realtime\/v1\/api\/broadcast/.test(x[0])).map(x => JSON.parse(x[1]).messages[0].topic) };
  }, [COACH, ATH]);
  ok(rt.join === 'realtime:hbc-' + COACH && rt.wss, 'Realtime-Kanal verbunden', rt);
  ok(rt.reload, 'Hinweis lädt den offenen Chat neu', rt);
  ok(rt.bc.length === 1 && rt.bc[0] === 'hbc-' + ATH, 'Senden klingelt beim Empfänger', rt);
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
