const LANG = process.argv[2] || 'de';
/* Code-Durchsicht (review/4-code): je behobenem Fehler eine Prüfung. Ohne Backend, alle Netzaufrufe gesperrt. Aufruf: node tests/review4.cjs de|en|ru */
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
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, timezoneId: 'Europe/Berlin' });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('lci')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('lci', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept());
  const ev = (f, a) => page.evaluate(f, a);
  await page.goto(base); await page.waitForTimeout(700);
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82 }); save(); });

  /* 1. Zeitangabe aus Mittelwerten: nie „6:60“ */
  const fm = await ev(() => [419.4, 419.6, 59.5, 360, null].map(m => fmtMin(m)));
  ok(/^6:59/.test(fm[0]) && /^7:00/.test(fm[1]) && /^1:00/.test(fm[2]) && /^6:00/.test(fm[3]) && fm[4] === '–', 'fmtMin rundet erst auf ganze Minuten', fm);

  /* 2. Hauptübung ohne Ziel-RPE: kein Gewicht aus einer RPE-Rechnung, kein „RPE –“ im Text */
  const nr = await ev(() => {
    S.plan = makePlan('springloaded'); S.sessions = {}; S.block.week = 2; applyPlan();
    const x = planFor(1, 'A').find(p => p.type === 'main' && p.rpe == null);
    if (!x) return null;
    sess(1, 'A').logs[x.slot] = { ex: x.ex, sets: [{ w: 100, r: 5, rpe: 8, done: true }] }; sess(1, 'A').date = addDays(today(), -7);
    const y = planFor(2, 'A').find(p => p.slot === x.slot), rd = { rpeShift: 0 };
    const ps = planSuggestion(2, 'A', y, y.ex, rd);
    return { load: ps.load, txt: ps.txt, s0: setSuggestion(2, 'A', y, y.ex, 0, ps, rd, []), s1: setSuggestion(2, 'A', y, y.ex, 1, ps, rd, [{ w: 100, r: 5, rpe: 8, done: true }]), card: exCard(2, 'A', y, rd) };
  });
  ok(nr && nr.load == null && !/RPE\s*[–-](\s|$|·)/.test(nr.txt) && /e1RM/.test(nr.txt), 'ohne Ziel-RPE kein hochgerechnetes Gewicht', nr && { load: nr.load, txt: nr.txt });
  ok(nr && nr.s0.load == null && nr.s1.load === 100 && nr.s1.why === '', 'ohne Ziel-RPE bleibt der Folgesatz beim Gewicht davor', nr && [nr.s0, nr.s1]);
  ok(nr && !/NaN|undefined/.test(nr.card), 'Übungskarte ohne NaN', null);

  /* 3. Russische Zahlformen: Genitiv nach „в течение“ und Jahreszahlen bleiben, echte Fehler werden weiter korrigiert */
  const rp = await ev(() => ['охлаждай в течение 2 часов', '13 ноября 2026 года', '5 дня', '21 дней', 'из 3 подходов'].map(ruPlural));
  ok(rp[0] === 'охлаждай в течение 2 часов' && rp[1] === '13 ноября 2026 года' && rp[2] === '5 дней' && rp[3] === '21 день' && rp[4] === 'из 3 подходов', 'ruPlural lässt Genitiv und Jahreszahl stehen', rp);
  if (LANG === 'ru') {
    const stab = await ev(() => ['4 Wochen im Vergleich', '{s}: 4 Wochen im Vergleich'].map(k => [$t(k), ruPlural($t(k))]).concat([[$t(LIBRARY.groundfloor.struct || ''), ruPlural($t(LIBRARY.groundfloor.struct || ''))]]));
    ok(stab.every(x => x[0] && x[0] === x[1]), 'Wörterbuchtexte bleiben unter ruPlural unverändert', stab.filter(x => x[0] !== x[1]).map(x => x[0].slice(0, 60)));
    await page.goto(base + '#datenschutz'); await page.waitForTimeout(900);
    const pv = await ev(() => document.querySelector('#view').textContent);
    ok(/2026 года/.test(pv) && !/2026 лет/.test(pv), 'Datenschutztext: Datum bleibt „2026 года“', (pv.match(/.{20}2026 .{8}/) || [''])[0]);
  }

  /* 4. Körpermaße: jedes Feld der Tabelle hat einen Namen für Screenreader (Maß und Woche) */
  await page.goto(base + '#mehr'); await page.waitForTimeout(500);
  const bm = await ev(() => [...document.querySelectorAll('input[data-bw]')].map(e => e.getAttribute('aria-label') || ''));
  ok(bm.length >= 20 && bm.every(x => /\S, \S+ \d+$/.test(x)) && new Set(bm).size === bm.length, 'Körpermaß-Felder haben eindeutige Namen', [bm.length, bm.slice(0, 2), bm.filter(x => !x).length]);

  /* 5. Geräte-Filter der Kurzprogramme: „Band“ ist das Widerstandsband, nicht das Laufband */
  const eq = await ev(() => [OD_EQ().band, ACT_MAP.laufband.short, $t('Widerstandsband')]);
  ok(eq[0] && eq[0] !== eq[1] && eq[0] === eq[2], 'Geräte-Filter zeigt das Widerstandsband', eq);

  /* 6. CSV-Import: dieselbe Datei ein zweites Mal legt nichts an und meldet auch keine Sätze */
  const ci = await ev(async () => {
    await loadLangFile('en'); CSV_IDX = null; CSV_OLD = null;
    const csv = 'Date,Workout Name,Exercise Name,Weight,Reps\n2026-11-02,Push,Bench Press (Barbell),80,5\n2026-11-02,Push,Bench Press (Barbell),80,5\n2026-11-02,Push,Romanian Deadlift (KH),30,10';
    const a = csvImport(csv), n = S.activities.filter(x => x.src === 'import').length, b = csvImport(csv);
    const act = S.activities.find(x => x.src === 'import');
    return { a: [a.nW, a.nSets], b: [b.nW, b.nSets], n, n2: S.activities.filter(x => x.src === 'import').length, ex: act ? act.exercises.map(e => e.ex + ':' + e.sets.length) : [] };
  });
  ok(ci.a[0] === 1 && ci.a[1] === 3 && ci.b[0] === 0 && ci.b[1] === 0 && ci.n === 1 && ci.n2 === 1, 'zweiter Import derselben Datei zählt nichts', ci);
  ok(ci.ex.join() === 'bench:2,rdl_db:1', 'Import ordnet Grundübung und Variante richtig zu', ci.ex);

  /* 7. Coach-Export: Datum eines Satzes ohne Einheitsdatum in Ortszeit (Europe/Berlin, 00:30 Uhr) */
  const cx = await ev(() => cxTraining({ sessions: { '1:A': { logs: { s1: { ex: 'squat', sets: [{ w: 100, r: 5, t: new Date(2026, 10, 14, 0, 30).getTime() }] } } } } })[1][0]);
  ok(cx === '2026-11-14', 'Coach-Export nimmt das Datum in Ortszeit', cx);

  /* 8. Fazit: Bei „20/15/12“ ist 12/12/12 nicht „am oberen Ende“, 20/15/12 schon */
  const fz = await ev(() => {
    S.plan = makePlan('evergreen'); S.sessions = {}; S.block.week = 1; applyPlan();
    const it = planFor(1, 'A').find(p => p.reps === '20/15/12');
    if (!it) return null;
    const run = reps => {
      S.sessions = {};
      sess(1, 'A').logs[it.slot] = { ex: it.ex, sets: reps.map(r => ({ w: 5, r, rpe: it.rpe, done: true })) };
      sess(1, 'A').date = today();
      return fzData(1, 'A').up.length;
    };
    return { low: run([12, 12, 12]), hit: run([20, 15, 12]) };
  });
  ok(fz && fz.low === 0, 'Fazit: 12/12/12 bei 20/15/12 heißt nicht „mehr Gewicht“', JSON.stringify(fz));
  ok(fz && fz.hit === 1, 'Fazit: 20/15/12 geschafft heißt „mehr Gewicht“', JSON.stringify(fz));

  await browser.close(); server.close();
  if (errs.length) fails.push('Seitenfehler: ' + errs.slice(0, 3).join(' | '));
  if (fails.length) { console.log('FEHLER (' + LANG + '):\n- ' + fails.join('\n- ')); process.exit(1); }
  console.log('Code-Durchsicht ok (' + LANG + '): ' + steps + ' Prüfungen');
})().catch(e => { console.error(e); process.exit(1); });
