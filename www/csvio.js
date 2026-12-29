/* Hybridblock – Trainingsverlauf als CSV exportieren und aus Strong, Hevy oder einer einfachen CSV importieren.
   Import legt pro Training eine freie Krafteinheit an (zählt im Übungsverlauf, e1RM, Progression). Unbekannte Übungen werden gemeldet, nicht geraten. */
'use strict';
function csvParse(txt) {
  txt = String(txt || '').replace(/^﻿/, '');
  const first = txt.split(/\r?\n/)[0] || '';
  const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows = [];
  let row = [],
    f = '',
    q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) {
      if (c === '"') {
        if (txt[i + 1] === '"') {
          f += '"';
          i++;
        } else q = false;
      } else f += c;
      continue;
    }
    if (c === '"') q = true;
    else if (c === sep) {
      row.push(f);
      f = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && txt[i + 1] === '\n') i++;
      row.push(f);
      rows.push(row);
      row = [];
      f = '';
    } else f += c;
  }
  if (f || row.length) {
    row.push(f);
    rows.push(row);
  }
  return rows.filter(r => r.some(x => String(x).trim()));
}
const csvNorm = s =>
  String(s || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^a-z0-9äöüßа-яё]+/g, ' ')
    .trim();
/* wie csvNorm, aber mit dem Klammerinhalt: so bleibt „Beinbeuger liegend (KH)“ von „Beinbeuger liegend“ unterscheidbar */
const csvNormFull = s =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9äöüßа-яё]+/g, ' ')
    .trim();
/* Deutsche Quellnamen zu einem angezeigten Namen. LIB-Namen sind beim Laden schon übersetzt; das Wörterbuch der aktuellen Sprache
   führt zurück (auch zu früheren deutschen Namen, die als Schlüssel im Wörterbuch bleiben). */
let CSV_DE = null;
function csvDeNames(n) {
  if (typeof LANG === 'undefined' || LANG === 'de') return [n];
  if (!CSV_DE) {
    CSV_DE = {};
    const cur = (typeof I18N !== 'undefined' && I18N[LANG]) || {};
    for (const k in cur) (CSV_DE[cur[k]] = CSV_DE[cur[k]] || []).push(k);
  }
  return CSV_DE[n] || [];
}
let CSV_IDX = null;
function csvIndex() {
  if (CSV_IDX) return CSV_IDX;
  const idx = [];
  const en = (typeof I18N !== 'undefined' && I18N.en) || {};
  for (const id in LIB) {
    const n = LIB[id].name;
    /* angezeigter Name, deutsche Quellnamen und deren englische Namen: so passen Exporte aus jeder App-Sprache und aus Strong/Hevy */
    const names = new Set([n]);
    csvDeNames(n).forEach(k => {
      names.add(k);
      if (en[k]) names.add(en[k]);
    });
    names.forEach(x => idx.push([id, csvNorm(x), csvNormFull(x)]));
  }
  return (CSV_IDX = idx);
}
const CSV_ALIAS = {
  'bench press': 'bench',
  squat: 'squat',
  deadlift: 'deadlift',
  'overhead press': 'ohp',
  'pull up': 'pullup',
  'chin up': 'chinup',
  'lat pulldown': 'latpd',
  'leg press': 'legpress',
  'romanian deadlift': 'rdl',
  'hip thrust': 'ht'
};
/* Frühere deutsche Namen: Wird eine Übung umbenannt, bleibt der alte Text als Schlüssel im Wörterbuch.
   Alle deutschen Schlüssel mit derselben englischen Übersetzung zeigen auf dieselbe Übung, damit ältere Exporte weiter passen. */
let CSV_OLD = null;
function csvOldNames() {
  if (CSV_OLD) return CSV_OLD;
  const en = (typeof I18N !== 'undefined' && I18N.en) || {};
  const byEn = {};
  for (const id in LIB) {
    const n = LIB[id].name;
    [n].concat(csvDeNames(n).map(k => en[k] || k)).forEach(e => {
      if (!byEn[e]) byEn[e] = id;
    });
  }
  const old = {};
  let cnt = 0;
  /* Namen ohne Klammerzusatz zuerst: csvNorm streicht Klammern, sonst gewinnt je nach Reihenfolge eine Variante wie „(KH)“ */
  const keys = Object.keys(en).sort((a, b) => (a.indexOf('(') >= 0) - (b.indexOf('(') >= 0));
  for (const k of keys) {
    const id = byEn[en[k]];
    const key = csvNorm(k);
    if (id && key && !old[key]) {
      old[key] = id;
      cnt++;
    }
  }
  return cnt ? (CSV_OLD = old) : old;
}
function csvMatch(name) {
  const n = csvNorm(name);
  if (!n) return null;
  const full = csvNormFull(name);
  if (full === n && CSV_ALIAS[n] && LIB[CSV_ALIAS[n]]) return CSV_ALIAS[n];
  const idx = csvIndex();
  /* erst der ganze Name samt Klammerzusatz, sonst landete „Romanian Deadlift (KH)“ bei der Langhantel-Variante */
  let ex = idx.find(x => x[2] === full);
  if (ex) return ex[0];
  if (CSV_ALIAS[n] && LIB[CSV_ALIAS[n]]) return CSV_ALIAS[n];
  /* ohne Klammerzusatz: Übungen bevorzugen, deren eigener Name keinen Zusatz hat */
  ex = idx.find(x => x[1] === n && x[2] === x[1]) || idx.find(x => x[1] === n);
  if (ex) return ex[0];
  const was = csvOldNames()[n];
  if (was) return was;
  const tk = new Set(n.split(' '));
  let best = null,
    bs = 0;
  idx.forEach(([id, m]) => {
    const t2 = new Set(m.split(' '));
    const inter = [...tk].filter(x => t2.has(x)).length;
    const s = inter / (tk.size + t2.size - inter);
    if (s > bs) {
      bs = s;
      best = id;
    }
  });
  return bs >= 0.6 ? best : null;
}
const CSV_MON = { jan: 1, feb: 2, mar: 3, mär: 3, apr: 4, may: 5, mai: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, okt: 10, nov: 11, dec: 12, dez: 12 };
function csvDate(raw) {
  raw = String(raw || '').trim();
  let m = raw.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m) return m[1] + '-' + m[2] + '-' + m[3];
  const P = (y, mo, d) => (mo >= 1 && mo <= 12 && d >= 1 && d <= 31 ? y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0') : null);
  m = raw.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (m) return P(m[3], +m[2], +m[1]);
  m = raw.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return P(m[3], +m[1], +m[2]);
  m = raw.match(/(\d{1,2})\.? ([A-Za-zä]{3})[a-zä]* (\d{4})/);
  if (m && CSV_MON[m[2].toLowerCase()]) return P(m[3], CSV_MON[m[2].toLowerCase()], +m[1]);
  return null;
}
function csvImport(txt, lb) {
  const rows = csvParse(txt);
  if (rows.length < 2) return { err: $t('Die Datei enthält keine Daten.') };
  const H = rows[0].map(h => csvNorm(h));
  const col = (...names) => names.map(n => H.indexOf(n)).find(i => i >= 0);
  const fmt = H.includes('exercise title') ? 'hevy' : H.includes('exercise name') ? 'strong' : 'generic';
  const c = {
    date: col('date', 'start time', 'datum'),
    title: col('workout name', 'title', 'training'),
    ex: col('exercise name', 'exercise title', 'exercise', 'übung'),
    w: col('weight kg', 'weight', 'gewicht', 'weight lbs'),
    r: col('reps', 'wdh', 'wiederholungen'),
    rpe: col('rpe'),
    type: col('set type'),
    dur: col('duration', 'duration seconds')
  };
  if (c.date == null || c.ex == null || c.r == null) return { err: $t('Spalten nicht erkannt. Benötigt werden Datum, Übung und Wiederholungen.') };
  const lbs = lb || H.includes('weight lbs');
  const W = {};
  const miss = {};
  let nSets = 0,
    bad = 0;
  rows.slice(1).forEach(r => {
    const raw = r[c.date] || '';
    const d = csvDate(raw);
    if (!d) {
      bad++;
      return;
    }
    if (c.type != null && /warm/i.test(r[c.type] || '')) return;
    const reps = num(r[c.r]);
    if (!reps) return;
    const exName = r[c.ex];
    const id = csvMatch(exName);
    if (!id) {
      miss[exName] = (miss[exName] || 0) + 1;
      return;
    }
    let w = num(String(r[c.w] ?? '').replace(',', '.'));
    if (w != null && lbs) w = Math.round(w * 0.4536 * 4) / 4;
    const key = d + '|' + (c.title != null ? r[c.title] : '');
    const wk = (W[key] = W[key] || { date: d, title: c.title != null ? r[c.title] : $t('Import'), ex: {} });
    const e = (wk.ex[id] = wk.ex[id] || { ex: id, sets: [] });
    e.sets.push({ w: w != null ? w : null, r: reps, rpe: c.rpe != null ? num(r[c.rpe]) : null, done: true });
  });
  let nW = 0;
  Object.values(W).forEach(wk => {
    const k = 'imp:' + fmt + ':' + wk.date + ':' + wk.title;
    if (S.activities.some(a => a.key === k)) return;
    S.activities.push({
      id: uid(),
      key: k,
      type: 'kraft',
      date: wk.date,
      title: wk.title || $t('Import'),
      dur: null,
      src: 'import',
      exercises: Object.values(wk.ex)
    });
    nW++;
    /* nur Sätze neu angelegter Trainings zählen: beim zweiten Import derselben Datei hieß es sonst „0 Trainings mit 250 Sätzen importiert“ */
    Object.values(wk.ex).forEach(e => (nSets += e.sets.length));
  });
  S.activities.sort((a, b) => ((a.date || '') < (b.date || '') ? -1 : 1));
  save();
  return { fmt, nW, nSets, miss, bad };
}
function csvExport() {
  const rows = [['date', 'workout', 'exercise', 'set', 'weight_kg', 'reps', 'rpe']];
  const q = v => (/[",;\n]/.test(String(v ?? '')) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v ?? ''));
  Object.keys(LIB).forEach(id =>
    exHistory(id).forEach(o => o.sets.forEach((s, i) => rows.push([o.d || '', o.label, LIB[id].name, i + 1, s.w ?? '', s.r ?? '', s.rpe ?? ''])))
  );
  rows.splice(1, rows.length, ...rows.slice(1).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)));
  const txt = rows.map(r => r.map(q).join(',')).join('\n');
  const name = 'hybridblock-verlauf-' + today() + '.csv';
  (async () => {
    try {
      const file = new File([txt], name, { type: 'text/csv' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return;
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
    const u = URL.createObjectURL(new Blob([txt], { type: 'text/csv' }));
    const l = document.createElement('a');
    l.href = u;
    l.download = name;
    document.body.appendChild(l);
    l.click();
    l.remove();
    setTimeout(() => URL.revokeObjectURL(u), 3000);
    toast($tf('{n} Sätze exportiert', { n: rows.length - 1 }));
  })();
}
function csvSheet(res) {
  openSheet(
    sheetHead($t('Training importieren')) +
      (res
        ? res.err
          ? note('ember', esc(res.err))
          : note(
              'green',
              $tf('{w} Trainings mit {s} Sätzen importiert.', { w: res.nW, s: res.nSets }) +
                (res.bad ? ' ' + $tf('{n} Zeilen ohne lesbares Datum übersprungen.', { n: res.bad }) : '')
            ) +
            (Object.keys(res.miss).length
              ? '<p class="small" style="margin:8px 0 4px"><b>' +
                $t('Nicht zugeordnet (übersprungen):') +
                '</b></p><p class="small muted">' +
                esc(Object.keys(res.miss).slice(0, 30).join(', ')) +
                '</p>'
              : '')
        : '<p class="small muted" style="margin-top:6px">' +
          $t(
            'CSV-Export aus Strong, Hevy, FitNotes oder eine eigene Tabelle mit Datum, Übung, Gewicht und Wiederholungen. Jedes Training wird als freie Krafteinheit angelegt und zählt im Übungsverlauf. Aufwärmsätze werden übersprungen.'
          ) +
          '</p>') +
      '<label class="small" style="display:flex;gap:8px;margin:10px 0"><input type="checkbox" id="csv-lb"> ' +
      $t('Gewichte sind in lb (Pfund)') +
      '</label><div class="row"><div class="grow"></div><button class="btn brand" data-act="csvPick" type="button">' +
      $t('CSV-Datei wählen') +
      '</button></div>'
  );
}
hbFilter('viewMehr', 'csvio', function (__v) {
  const h = __v;
  const i = hbAt(h, '<div id="backupBox"></div>', 'csvio');
  if (i < 0) return h;
  return (
    h.slice(0, i) +
    '<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><button class="btn" data-act="csvExp" type="button">' +
    $t('Verlauf als CSV') +
    '</button><button class="btn" data-act="csvImp" type="button">' +
    $t('Aus Strong/Hevy/FitNotes importieren') +
    '</button></div>' +
    h.slice(i)
  );
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'csvExp') csvExport();
  else if (a === 'csvImp') csvSheet();
  else if (a === 'csvPick') {
    const lb = !!(document.getElementById('csv-lb') || {}).checked;
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = '.csv,text/csv,text/plain';
    i.onchange = () => {
      const f = i.files && i.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = async () => {
        await loadLangFile('en');
        CSV_IDX = null;
        CSV_OLD = null;
        const r = csvImport(rd.result, lb);
        csvSheet(r);
        render();
      };
      rd.readAsText(f);
    };
    i.click();
  }
});
