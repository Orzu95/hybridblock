'use strict';
/* ======================= COACH: ALLE ATHLETENDATEN EXPORTIEREN (Business-Analyse 01.12.2026) =======================
   Ein Knopf in der Team-Übersicht lädt Stand und Plan aller Athleten und packt sie in eine ZIP-Datei:
   uebersicht.csv, je Athlet <name>/stand.json (vollständiger Stand), plan.json, training.csv, koerper-ernaehrung.csv.
   Die Daten werden ungefiltert geladen (nicht über die Entschärfung für die Anzeige), damit der Export vollständig ist.
   Teilen: Web Share mit Datei → in der App über Filesystem + Share → sonst Download. */
const CX = { busy: false };
const cxCsv = rows => rows.map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(';')).join('\n');
const cxSafe = s =>
  String(s || 'athlet')
    .normalize('NFKD')
    .replace(/[^\w.-]+/g, '_')
    .slice(0, 40) || 'athlet';
const cxExName = ex => (typeof LIB !== 'undefined' && LIB[ex] && LIB[ex].name) || ex || '';
function cxTraining(st) {
  const rows = [['Datum', 'Einheit', 'Übung', 'Satz', 'kg', 'Wdh.', 'RPE'].map(x => $t(x))];
  const sess = (st && st.sessions) || {};
  Object.keys(sess)
    .sort()
    .forEach(k => {
      const s = sess[k] || {};
      const extra = s.extra || [];
      Object.keys(s.logs || {}).forEach(slot => {
        const lg = s.logs[slot] || {};
        const ex = lg.ex || (extra.find(x => x.slot === slot) || {}).ex || slot;
        (lg.sets || []).forEach((x, i) => {
          if (!x) return;
          /* Ortszeit wie überall in der App: toISOString() rechnete in UTC, ein Satz um 00:30 Uhr stand so am Vortag */
          const d = s.date || (x.t ? iso(new Date(x.t)) : '');
          rows.push([d, k, cxExName(ex), i + 1, x.w, x.r, x.rpe]);
        });
      });
    });
  ((st && st.activities) || []).forEach(a => {
    if (!a) return;
    if (a.exercises && a.exercises.length)
      a.exercises.forEach(e => (e.sets || []).forEach((x, i) => x && rows.push([a.date, a.title || a.type, cxExName(e.ex), i + 1, x.w, x.r, x.rpe])));
    else rows.push([a.date, a.title || a.type, a.dur ? a.dur + ' ' + $t('min') : '', '', '', a.dist ? a.dist + ' ' + $t('km') : '', a.rpe]);
  });
  return rows;
}
function cxBody(st) {
  const rows = [['Datum', 'Gewicht kg', 'kcal', 'Protein g', 'Kohlenhydrate g', 'Fett g', 'Schritte'].map(x => $t(x))];
  const days = (st && st.days) || {};
  Object.keys(days)
    .sort()
    .forEach(d => {
      const o = days[d] || {};
      const t = { kcal: 0, p: 0, c: 0, f: 0 };
      (o.entries || []).forEach(e => {
        t.kcal += +e.kcal || 0;
        t.p += +e.p || 0;
        t.c += +e.c || 0;
        t.f += +e.f || 0;
      });
      const has = (o.entries || []).length;
      const steps = st.daily && st.daily[d] && st.daily[d].steps;
      if (o.weight == null && !has && steps == null) return;
      rows.push([d, o.weight, has ? Math.round(t.kcal) : '', has ? Math.round(t.p) : '', has ? Math.round(t.c) : '', has ? Math.round(t.f) : '', steps]);
    });
  return rows;
}
async function cxFetch(path) {
  const f = typeof __sec_api === 'function' ? __sec_api : api;
  return f(path);
}
async function cxDeliver(bytes, name) {
  const type = 'application/zip';
  try {
    const file = new File([bytes], name, { type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: name });
      return true;
    }
  } catch (e) {
    if (e.name === 'AbortError') return true;
  }
  const P = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins;
  if (P && P.Filesystem && P.Share) {
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    const w = await P.Filesystem.writeFile({ path: name, data: btoa(bin), directory: 'CACHE' });
    await P.Share.share({ title: name, files: [w.uri] });
    return true;
  }
  const u = URL.createObjectURL(new Blob([bytes], { type }));
  const l = document.createElement('a');
  l.href = u;
  l.download = name;
  document.body.appendChild(l);
  l.click();
  l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 5000);
  return true;
}
async function cxExport() {
  if (CX.busy) return;
  const cl = (ADMIN.clients || []).filter(c => c && c.id);
  if (!cl.length) return toast($t('Noch keine Athleten'));
  if (typeof fflate === 'undefined') return toast($t('Export nicht verfügbar'));
  CX.busy = true;
  render();
  try {
    const ids = cl.map(c => c.id);
    const st = (await cxFetch('/rest/v1/user_state?user_id=in.(' + ids.join(',') + ')&select=user_id,state,summary,updated_at')) || [];
    const pl = (await cxFetch('/rest/v1/plans?user_id=in.(' + ids.join(',') + ')&select=user_id,plan,updated_at')) || [];
    const files = {};
    const enc = s => fflate.strToU8('﻿' + s);
    const over = [['Name', 'Benutzername', 'Letzter Sync', 'Trainings', 'Tage mit Gewicht', 'Tage mit Essen', 'Ordner'].map(x => $t(x))];
    const used = {};
    cl.forEach(c => {
      const s = st.find(x => x.user_id === c.id) || {};
      const p = pl.find(x => x.user_id === c.id) || {};
      let dir = cxSafe(c.username || cname(c));
      if (used[dir]) dir += '_' + c.id.slice(0, 6);
      used[dir] = 1;
      const state = s.state || {};
      const tr = cxTraining(state),
        bd = cxBody(state);
      files[dir + '/stand.json'] = fflate.strToU8(JSON.stringify({ user_id: c.id, username: c.username, name: cname(c), updated_at: s.updated_at, summary: s.summary, state }, null, 1));
      if (p.plan) files[dir + '/plan.json'] = fflate.strToU8(JSON.stringify(p.plan, null, 1));
      files[dir + '/training.csv'] = enc(cxCsv(tr));
      files[dir + '/koerper-ernaehrung.csv'] = enc(cxCsv(bd));
      const days = state.days || {};
      over.push([
        cname(c),
        c.username,
        s.updated_at || '',
        Object.keys(state.sessions || {}).length + (state.activities || []).length,
        Object.keys(days).filter(d => days[d] && days[d].weight != null).length,
        Object.keys(days).filter(d => days[d] && (days[d].entries || []).length).length,
        dir
      ]);
    });
    files['uebersicht.csv'] = enc(cxCsv(over));
    files['LIESMICH.txt'] = fflate.strToU8(
      $t('Hybridblock – Export aller Athletendaten') +
        '\n' +
        new Date().toISOString() +
        '\n\n' +
        $t('stand.json enthält den vollständigen Stand jedes Athleten (Training, Ernährung, Körperdaten, Einstellungen). training.csv und koerper-ernaehrung.csv lassen sich in Excel oder Google Sheets öffnen (Trennzeichen Semikolon).') +
        '\n\n' +
        $t('Diese Datei enthält Gesundheitsdaten. Bewahre sie sicher auf und gib sie nicht weiter.') +
        '\n'
    );
    const zip = fflate.zipSync(files, { level: 6 });
    await cxDeliver(zip, 'hybridblock-team-' + today() + '.zip');
    toast($tf('{n} Athleten exportiert', { n: cl.length }));
  } catch (e) {
    logErr('coachexp', e, 1);
    toast($t('Export fehlgeschlagen: ') + errTxt(e));
  }
  CX.busy = false;
  render();
}
function cxCard() {
  return (
    '<div class="card" id="cxexp"><h2>' +
    $t('Daten exportieren') +
    '</h2><p class="small muted" style="margin:0 0 10px">' +
    $t('Alle Athleten als ZIP: vollständiger Stand (JSON) sowie Training und Körper/Ernährung als Tabellen. Enthält Gesundheitsdaten, sicher aufbewahren.') +
    '</p><button class="btn sm" data-act="cxExport" type="button"' +
    (CX.busy ? ' disabled' : '') +
    '>' +
    (CX.busy ? $t('Exportiere …') : $t('Alle Athleten exportieren')) +
    '</button></div>'
  );
}
hbWrap('viewAdmin', 'coachexp', function (__next, arg) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (arg || typeof VIEW !== 'undefined' && VIEW) return h;
  if (!(ADMIN.clients || []).length) return h;
  const i = h.lastIndexOf('</div>');
  return i < 0 ? h + cxCard() : h.slice(0, i) + cxCard() + h.slice(i);
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="cxExport"]');
  if (b) cxExport();
});
