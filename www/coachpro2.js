'use strict';
/* ======================= COACH-AUSBAU NACH DEM KONKURRENZVERGLEICH (Dez. 2026) =======================
   CJ2: Kurzfassung für die automatischen Nachrichten (coach_auto_run2): wLeft (Restwochen), prLast, coachSince. */
hbFilter('makeSummary', 'coachpro2', function (v) {
  try {
    const cid = AUTH && AUTH.profile && AUTH.profile.coach_id;
    if (cid && (!S.meta.coachSince || S.meta.coachSince.id !== cid)) {
      /* bestehende Athleten: Planstart als Beginn, damit die Begleit-Folge nicht nachträglich startet */
      const st = S.meta.coachSince ? null : (S.block && (S.block.startedOn || S.block.startAt)) || null;
      S.meta.coachSince = { id: cid, d: st && st < today() ? st : today() };
    }
    v.wLeft = S.plan && typeof NW === 'function' ? Math.max(0, NW() - curWeek()) : null;
    if (S.meta.prLast) v.prLast = S.meta.prLast;
    if (cid && S.meta.coachSince) v.coachSince = S.meta.coachSince.d;
  } catch (e) {}
  return v;
});

/* ---------- CJ3: Warnungen mit persönlicher Basis (7 Tage gegen die 28 Tage davor) ---------- */
const DASH_THR_DEF = { hrv: 10, sleep: 45, acwr: 1.5, kcal: 15, prot: 80 };
const dashThr = () => Object.assign({}, DASH_THR_DEF, (typeof ccMine === 'function' && ccMine().thr) || {});
hbFilter('makeSummary', 'coachpro2b', function (v) {
  try {
    const avg = (f, from, n, min) => {
      const a = [];
      for (let i = from; i < from + n; i++) {
        const h = S.health[addDays(today(), -i)];
        const x = h && h[f];
        if (x != null && x > 0) a.push(f === 'hrv' ? Math.log(x) : x);
      }
      return a.length >= (min || 3) ? a.reduce((p, q) => p + q, 0) / a.length : null;
    };
    const h7 = avg('hrv', 0, 7),
      h28 = avg('hrv', 7, 28, 10);
    /* HRV als LnRMSSD (Regel „Messgenauigkeit“): Abfall in Prozent der persönlichen Basis */
    v.hrvDrop = h7 != null && h28 != null ? Math.round((1 - Math.exp(h7 - h28)) * 100) : null;
    const s7 = avg('sleepMin', 0, 7),
      s28 = avg('sleepMin', 7, 28, 10);
    v.sleepDrop = s7 != null && s28 != null ? Math.round(s28 - s7) : null;
    let a = 0,
      c = 0;
    for (let i = 0; i < 28; i++) {
      const l = dailyLoad(addDays(today(), -i)).load || 0;
      if (i < 7) a += l;
      c += l;
    }
    v.acwr = c > 0 && a > 0 ? Math.round((a / 7 / (c / 28)) * 100) / 100 : null;
  } catch (e) {}
  return v;
});
hbFilter('dashFlags', 'coachpro2', function (f, c) {
  const s = c.summary || {},
    t = dashThr(),
    w = [];
  if (s.hrvDrop != null && s.hrvDrop >= t.hrv) w.push($tf('HRV {n} % unter Normalwert', { n: s.hrvDrop }));
  if (s.sleepDrop != null && s.sleepDrop >= t.sleep) w.push($tf('Schlaf {n} min unter Normalwert', { n: s.sleepDrop }));
  if (s.acwr != null && s.acwr >= t.acwr) w.push($tf('Belastungssprung ×{n}', { n: fmt(s.acwr, 1) }));
  if (s.logged7 >= 4 && s.kcal7 && s.kcalT && Math.abs(s.kcal7 / s.kcalT - 1) * 100 >= t.kcal)
    w.push(s.kcal7 > s.kcalT ? $tf('Kalorien {n} % über Ziel', { n: Math.round((s.kcal7 / s.kcalT - 1) * 100) }) : $tf('Kalorien {n} % unter Ziel', { n: Math.round((1 - s.kcal7 / s.kcalT) * 100) }));
  if (s.logged7 >= 4 && s.prot7 && s.protT && (s.prot7 / s.protT) * 100 < t.prot) w.push($tf('Protein bei {n} % vom Ziel', { n: Math.round((s.prot7 / s.protT) * 100) }));
  if (w.length) f.warn = (f.warn ? f.warn + ', ' : '') + w.join(', ');
  return f;
});
/* Schwellen im Coaching-Profil */
const _viewCoachCfg3 = viewCoachCfg;
viewCoachCfg = function () {
  const h = _viewCoachCfg3.apply(this, arguments);
  const t = dashThr();
  const inp = (k, l, u, step) =>
    '<div class="field"><label for="thr-' + k + '">' + esc(l) + '</label><div class="row" style="gap:6px;align-items:center"><input id="thr-' + k + '" type="number" inputmode="decimal" step="' + (step || 1) + '" value="' + esc(t[k]) + '" style="width:90px"><span class="small">' + esc(u) + '</span></div></div>';
  const card =
    '<div class="card" id="thr-card"><h2>' +
    $t('Warnschwellen im Team') +
    '</h2><p class="small muted">' +
    $t('Verglichen wird mit dem persönlichen Normalwert jedes Athleten: Schnitt der letzten 7 Tage gegen die 28 Tage davor. So schlagen Warnungen nicht bei Menschen an, die einfach anders ticken.') +
    '</p><div class="fields on-white" style="margin-top:8px">' +
    inp('hrv', $t('HRV fällt um mindestens'), '%') +
    inp('sleep', $t('Schlaf sinkt um mindestens'), $t('min')) +
    inp('acwr', $t('Belastung 7 Tage gegen 28 Tage ab'), '×', 0.1) +
    inp('kcal', $t('Kalorien weichen ab um'), '%') +
    inp('prot', $t('Protein unter'), $t('% vom Ziel')) +
    '</div><p class="src" style="margin-top:6px">' +
    $t('Belastungssprung ist nur ein Hinweis, keine Verletzungsprognose (ACWR ist umstritten). Ernährung zählt erst ab 4 eingetragenen Tagen.') +
    '</p><button class="btn brand block" style="margin-top:10px" data-act="thrSave" type="button">' +
    $t('Schwellen speichern') +
    '</button></div>';
  const i = h.lastIndexOf('</div>');
  return i < 0 ? h + card : h.slice(0, i) + card + h.slice(i);
};
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act="thrSave"]');
  if (!b) return;
  const g = k => num(($('#thr-' + k) || {}).value);
  const thr = {};
  Object.keys(DASH_THR_DEF).forEach(k => {
    const x = g(k);
    if (x != null && x > 0) thr[k] = x;
  });
  b.disabled = true;
  try {
    await ccSave({ thr });
    toast($t('Schwellen gespeichert'));
  } catch (x) {
    toast($t('Verbindung fehlgeschlagen. Später erneut versuchen.'));
  }
  b.disabled = false;
});

/* ---------- CJ4: Notizen mit Kategorie und Anpinnen; Einschränkungen im Plan-Editor ---------- */
const NOTE_CAT = () => ({ allg: $t('Allgemein'), verl: $t('Verletzung / Einschränkung'), abspr: $t('Vereinbarung'), privat: $t('Privat') });
function notesLoad(uid) {
  ADMIN.notes = ADMIN.notes || {};
  if (ADMIN.notes[uid] !== undefined) return;
  ADMIN.notes[uid] = null;
  api('/rest/v1/athlete_notes?athlete_id=eq.' + uid + '&coach_id=eq.' + AUTH.uid + '&select=id,body,created_at,cat,pin&order=created_at.desc')
    .then(r => (ADMIN.notes[uid] = r || []))
    .catch(e => {
      ADMIN.notes[uid] = [];
      ADMIN.noteErr = errTxt(e);
    })
    .finally(() => {
      if (route.name === 'admin' || route.name === 'plan' || route.name === 'chats' || route.name === 'chat') render();
    });
}
const noteSort = L => L.slice().sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (a.created_at < b.created_at ? 1 : -1));
notesCard = function (uid) {
  notesLoad(uid);
  const L = ADMIN.notes[uid];
  const C = NOTE_CAT();
  const flt = (ui.noteF || {})[uid] || '';
  const cur = ui.noteCat || 'allg';
  const shown = L ? noteSort(L).filter(n => !flt || (n.cat || 'allg') === flt) : null;
  return (
    '<div class="card notes-card"><h2>' +
    $t('Notizen') +
    '</h2><p class="small muted">' +
    $t('Nur für dich sichtbar, dein Athlet sieht sie nie. Angepinnte Verletzungen und Einschränkungen erscheinen auch im Plan-Editor.') +
    '</p><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">' +
    Object.keys(C)
      .map(k => '<button class="chip-btn' + (cur === k ? ' on' : '') + '" data-act="noteCat" data-k="' + k + '" type="button">' + esc(C[k]) + '</button>')
      .join('') +
    '</div><textarea id="note-new" rows="2" placeholder="' +
    esc($t('z. B. Knie links empfindlich bei tiefen Kniebeugen')) +
    '" style="width:100%;margin-top:8px;font-family:var(--f);font-size:15px"></textarea><div class="row" style="margin-top:6px;gap:10px;align-items:center"><label class="small row" style="gap:6px"><input type="checkbox" id="note-pin"' +
    (cur === 'verl' ? ' checked' : '') +
    '> ' +
    $t('Anpinnen') +
    '</label><div class="grow"></div><button class="btn sm brand" data-act="noteAdd" data-uid="' +
    uid +
    '" type="button">' +
    $t('Notiz speichern') +
    '</button></div>' +
    (L && L.length > 3
      ? '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="chip-btn' +
        (!flt ? ' on' : '') +
        '" data-act="noteFlt" data-uid="' +
        uid +
        '" data-k="" type="button">' +
        $t('Alle') +
        '</button>' +
        Object.keys(C)
          .map(k => '<button class="chip-btn' + (flt === k ? ' on' : '') + '" data-act="noteFlt" data-uid="' + uid + '" data-k="' + k + '" type="button">' + esc(C[k]) + '</button>')
          .join('') +
        '</div>'
      : '') +
    (shown == null
      ? '<p class="small muted">' + $t('Lade …') + '</p>'
      : shown
          .map(
            n =>
              '<div class="note-i' +
              ((n.cat || 'allg') === 'verl' ? ' note-verl' : '') +
              '" style="border-top:1px solid var(--rule);padding-top:8px;margin-top:8px"><div class="row" style="gap:8px"><span class="small muted grow">' +
              (n.pin ? '📌 ' : '') +
              esc(C[n.cat || 'allg'] || '') +
              ' · ' +
              esc(fmtDay(n.created_at.slice(0, 10))) +
              '</span><button class="linkbtn small" data-act="notePin" data-id="' +
              n.id +
              '" data-uid="' +
              uid +
              '" type="button">' +
              (n.pin ? $t('Lösen') : $t('Anpinnen')) +
              '</button><button class="linkbtn small" data-act="noteDel" data-id="' +
              n.id +
              '" data-uid="' +
              uid +
              '" type="button">' +
              $t('Löschen') +
              '</button></div><div style="white-space:pre-wrap">' +
              esc(n.body) +
              '</div></div>'
          )
          .join('')) +
    '</div>'
  );
};
window.addEventListener(
  'click',
  async e => {
    const b = e.target.closest && e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act;
    if (a === 'noteAdd') {
      e.stopImmediatePropagation();
      const ta = document.getElementById('note-new');
      const body = ta && ta.value.trim();
      if (!body) return;
      b.disabled = true;
      try {
        const r = await api('/rest/v1/athlete_notes', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ athlete_id: b.dataset.uid, body, cat: ui.noteCat || 'allg', pin: !!($('#note-pin') || {}).checked })
        });
        ADMIN.notes[b.dataset.uid] = [r[0]].concat(ADMIN.notes[b.dataset.uid] || []);
        render();
      } catch (er) {
        b.disabled = false;
        toast(errTxt(er));
      }
    } else if (a === 'noteCat') {
      ui.noteCat = b.dataset.k;
      const keep = ($('#note-new') || {}).value || '';
      render();
      const ta = $('#note-new');
      if (ta) ta.value = keep;
    } else if (a === 'noteFlt') {
      ui.noteF = Object.assign({}, ui.noteF, { [b.dataset.uid]: b.dataset.k });
      render();
    } else if (a === 'notePin') {
      const L = ADMIN.notes[b.dataset.uid] || [];
      const n = L.find(x => x.id === b.dataset.id);
      if (!n) return;
      try {
        await api('/rest/v1/athlete_notes?id=eq.' + n.id, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ pin: !n.pin }) });
        n.pin = !n.pin;
        render();
      } catch (er) {
        toast($t('Anpinnen ging nicht. Bitte später noch einmal.'));
      }
    }
  },
  true
);
/* Plan-Editor für einen Athleten: angepinnte Notizen und Verletzungen oben */
hbFilter('viewPlan', 'coachpro2', function (h) {
  try {
    const u = typeof tgtUid === 'function' ? tgtUid() : 'me';
    if (!u || u === 'me' || String(u).startsWith('tpl:') || !isAdmin()) return h;
    notesLoad(u);
    const L = (ADMIN.notes[u] || []).filter(n => n.pin || n.cat === 'verl');
    if (!L.length) return h;
    const box =
      '<div class="note-pins">' +
      '<b>' +
      $t('Beachten') +
      '</b>' +
      noteSort(L)
        .slice(0, 5)
        .map(n => '<div class="small" style="margin-top:4px">' + ((n.cat || 'allg') === 'verl' ? '⚠︎ ' : '📌 ') + esc(n.body.length > 160 ? n.body.slice(0, 157) + '…' : n.body) + '</div>')
        .join('') +
      '</div>';
    const i = h.indexOf('<div class="stack">');
    return i < 0 ? box + h : h.slice(0, i + 19) + box + h.slice(i + 19);
  } catch (e) {
    return h;
  }
});

/* ---------- CJ4: Check-in-Fotos überblenden (Schieberegler) ---------- */
const _qMediaDetail4 = qMediaDetail;
qMediaDetail = function (it) {
  const h = _qMediaDetail4.apply(this, arguments);
  if (h.indexOf('<div class="q-ph">') < 0 || (h.match(/<figure>/g) || []).length < 2) return h;
  const ov = !!ui.qOv;
  return h
    .replace('<div class="q-ph">', '<div class="q-ph' + (ov ? ' q-ov' : '') + '" style="--ov:50%">')
    .replace(
      /(<\/figure><\/div>)(?![\s\S]*<\/figure><\/div>)/,
      '$1<div class="row" style="gap:8px;align-items:center;margin-top:8px"><button class="chip-btn' +
        (ov ? ' on' : '') +
        '" data-act="qOv" type="button">' +
        $t('Überblenden') +
        '</button>' +
        (ov ? '<input type="range" id="q-ovr" min="0" max="100" value="50" class="grow" aria-label="' + esc($t('Vorher / nachher')) + '">' : '') +
        '</div>'
    );
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-act="qOv"]')) {
    ui.qOv = !ui.qOv;
    render();
  }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'q-ovr') return;
  const box = document.querySelector('.q-ph.q-ov');
  if (box) box.style.setProperty('--ov', e.target.value + '%');
});

/* ---------- CJ6: Wochenbericht (Athlet selbst oder Coach in der Athletenansicht) als PDF/Druck und CSV ---------- */
function wrData(w) {
  const wv = weekVolume(w);
  const mus = Object.keys(wv)
    .filter(m => wv[m] > 0)
    .sort((a, b) => wv[b] - wv[a])
    .map(m => [MUSCLES[m] || m, Math.round(wv[m] * 10) / 10]);
  const sess = ORDER.map(k => {
    const p = sessProgress(w, k);
    return { k, t: $t(SESS[k].title), st: p.skipped ? 'skip' : p.done ? 'done' : p.f > 0 ? 'part' : 'open' };
  });
  /* Bestwerte (e1RM) der Hauptübungen in dieser Woche vs. Woche davor */
  const lifts = {};
  const anyMain = GYM().some(k => planFor(w, k).some(sp => sp.type === 'main'));
  GYM().forEach(k =>
    planFor(w, k).forEach(sp => {
      if (anyMain ? sp.type !== 'main' : !((peekSess(w, k) || {}).logs || {})[sp.slot]) return;
      const ex = actualEx(w, k, sp);
      if (lifts[ex]) return;
      const ser = liftSeries(ex);
      const cur = ser.filter(x => x.wk === w).reduce((m, x) => Math.max(m, x.v || 0), 0);
      const prev = ser.filter(x => x.wk < w).reduce((m, x) => Math.max(m, x.v || 0), 0);
      if (cur || prev) lifts[ex] = { n: $t(LIB[ex] ? LIB[ex].name : ex), cur: Math.round(cur), prev: Math.round(prev) };
    })
  );
  const s = makeSummary();
  return { w, plan: $t((S.plan && S.plan.name) || ''), name: S.settings.name || '', sess, mus, lifts: Object.values(lifts).slice(0, 10), s };
}
function wrCsv(d) {
  const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const L = [['bereich', 'wert', 'zahl', 'vergleich'].map(q).join(';')];
  d.sess.forEach(x => L.push([q('einheit'), q(x.t), q(x.st), q('')].join(';')));
  d.mus.forEach(x => L.push([q('saetze_muskel'), q(x[0]), q(String(x[1]).replace('.', ',')), q('')].join(';')));
  d.lifts.forEach(x => L.push([q('e1rm'), q(x.n), q(x.cur), q(x.prev)].join(';')));
  const s = d.s;
  [['kcal_7t', s.kcal7, s.kcalT], ['protein_7t', s.prot7, s.protT], ['gewicht_trend', s.trend, s.target], ['schlaf_7t_min', s.sleep7, ''], ['ruhepuls_7t', s.rhr7, ''], ['bereitschaft', s.ready, ''], ['schritte_7t', s.steps7, '']].forEach(r =>
    L.push([q('werte'), q(r[0]), q(r[1]), q(r[2])].join(';'))
  );
  return '﻿' + L.join('\n');
}
function wrHtml(d) {
  const s = d.s;
  const st = { done: $t('erledigt'), part: $t('teilweise'), skip: $t('ausgelassen'), open: $t('offen') };
  const done = d.sess.filter(x => x.st === 'done').length;
  const row = (a, b, c) => '<tr><td>' + esc(a) + '</td><td>' + esc(b == null ? '–' : String(b)) + '</td><td>' + esc(c == null ? '' : String(c)) + '</td></tr>';
  return (
    '<h1>' +
    esc($t('Wochenbericht')) +
    (d.name ? ' · ' + esc(d.name) : '') +
    '</h1><p>' +
    esc(d.plan) +
    ' · ' +
    $t('Woche') +
    ' ' +
    d.w +
    ' · ' +
    esc(fmtDay(today())) +
    '</p><section><h2>' +
    $t('Umsetzung') +
    ' ' +
    done +
    '/' +
    d.sess.length +
    '</h2><table><tbody>' +
    d.sess.map(x => row(x.t, st[x.st])).join('') +
    '</tbody></table></section>' +
    (d.lifts.length
      ? '<section><h2>' + $t('Kraft (geschätztes 1RM, kg)') + '</h2><table><thead><tr><th>' + $t('Übung') + '</th><th>' + $t('Diese Woche') + '</th><th>' + $t('Bisher bestes') + '</th></tr></thead><tbody>' + d.lifts.map(x => row(x.n, x.cur || '–', x.prev || '–')).join('') + '</tbody></table></section>'
      : '') +
    (d.mus.length
      ? '<section><h2>' + $t('Sätze je Muskel') + '</h2><table><tbody>' + d.mus.map(x => row(x[0], fmt(x[1]))).join('') + '</tbody></table></section>'
      : '') +
    '<section><h2>' +
    $t('Ernährung und Erholung (Ø 7 Tage)') +
    '</h2><table><thead><tr><th></th><th>' +
    $t('Wert') +
    '</th><th>' +
    $t('Ziel') +
    '</th></tr></thead><tbody>' +
    row($t('Kalorien'), s.kcal7, s.kcalT) +
    row($t('Protein (g)'), s.prot7, s.protT) +
    row($t('Gewicht (Trend, kg)'), s.trend, s.target) +
    row($t('Schlaf (min)'), s.sleep7) +
    row($t('Ruhepuls'), s.rhr7) +
    row($t('Bereitschaft'), s.ready) +
    row($t('Schritte'), s.steps7) +
    '</tbody></table></section>'
  );
}
function wrPrint(w) {
  const d = wrData(w);
  let el = document.getElementById('g3print');
  if (!el) {
    el = document.createElement('div');
    el.id = 'g3print';
    document.body.appendChild(el);
  }
  el.innerHTML = wrHtml(d);
  document.body.classList.add('g3printing');
  const done = () => {
    document.body.classList.remove('g3printing');
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 50);
}
function wrCsvDl(w) {
  const d = wrData(w);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([wrCsv(d)], { type: 'text/csv;charset=utf-8' }));
  a.download = 'wochenbericht-' + (d.name || 'athlet').replace(/[^a-z0-9äöüß_-]+/gi, '_') + '-w' + w + '.csv';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
}
hbFilter('viewProgress', 'coachpro2', function (h) {
  if (!S.plan || !ORDER.length) return h;
  const nat = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform();
  const w = curWeek();
  const btn =
    '<div class="card wr-card"><h2>' +
    $t('Wochenbericht') +
    '</h2><p class="small muted">' +
    (VIEW ? $t('Bericht für diesen Athleten: Umsetzung, Kraft, Sätze je Muskel, Ernährung, Erholung.') : $t('Umsetzung, Kraft, Sätze je Muskel, Ernährung und Erholung der Woche auf einen Blick.')) +
    '</p><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">' +
    (nat ? '' : '<button class="btn sm" data-act="wrPrint" data-w="' + w + '" type="button">' + $t('PDF / Drucken') + '</button>') +
    '<button class="btn sm" data-act="wrCsv" data-w="' + w + '" type="button">CSV</button>' +
    (w > 1 ? '<button class="btn sm" data-act="wrPrev" data-w="' + (w - 1) + '" type="button">' + $t('Vorwoche') + '</button>' : '') +
    '</div></div>';
  const i = h.lastIndexOf('</div>');
  return i < 0 ? h + btn : h.slice(0, i) + btn + h.slice(i);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'wrPrint') wrPrint(+b.dataset.w);
  else if (a === 'wrCsv') wrCsvDl(+b.dataset.w);
  else if (a === 'wrPrev') {
    const nat = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform();
    nat ? wrCsvDl(+b.dataset.w) : wrPrint(+b.dataset.w);
  }
});

/* ---------- CJ7: Gesundheits-Check mit Unterschrift (getippter Name + Zeitpunkt) und PDF für den Coach ---------- */
const _pqCard7 = pqCard;
pqCard = function () {
  const h = _pqCard7.apply(this, arguments);
  const a = ((S.settings.q || {}).parq || {});
  const sig = a._sig;
  const box =
    '<div class="pq-sig" style="margin-top:12px;border-top:1px solid var(--rule);padding-top:10px">' +
    (sig
      ? '<p class="small">✓ ' + esc($tf('Unterschrieben von {n} am {d}', { n: sig.name, d: new Date(sig.at).toLocaleString(LOCALE) })) + ' <button class="linkbtn small" data-act="pqUnsign" type="button">' + $t('Ändern') + '</button></p>'
      : '<label class="small" for="pq-name">' +
        $t('Unterschrift: dein vollständiger Name') +
        '</label><input class="inp" id="pq-name" autocomplete="name" style="margin-top:4px"><label class="cons-ok small"><input type="checkbox" id="pq-ok"> <span>' +
        $t('Ich bestätige, dass meine Angaben stimmen, und informiere meinen Coach, wenn sich etwas ändert.') +
        '</span></label><button class="btn sm" data-act="pqSign" type="button">' +
        $t('Unterschreiben') +
        '</button>') +
    '</div>';
  const i = h.lastIndexOf('</div>');
  return i < 0 ? h + box : h.slice(0, i) + box + h.slice(i);
};
function pqPrint(a, who) {
  let el = document.getElementById('g3print');
  if (!el) {
    el = document.createElement('div');
    el.id = 'g3print';
    document.body.appendChild(el);
  }
  el.innerHTML =
    '<h1>' +
    esc($t('Gesundheits-Check')) +
    (who ? ' · ' + esc(who) : '') +
    '</h1><table><tbody>' +
    PQ()
      .map(x => '<tr><td>' + esc(x[1]) + '</td><td><b>' + (a[x[0]] === 'y' ? $t('Ja') : a[x[0]] === 'n' ? $t('Nein') : '–') + '</b></td></tr>')
      .join('') +
    '</tbody></table><p>' +
    (a._sig ? esc($tf('Unterschrieben von {n} am {d}', { n: a._sig.name, d: new Date(a._sig.at).toLocaleString(LOCALE) })) : esc($t('Nicht unterschrieben'))) +
    '</p><p><small>' +
    esc($t('Angelehnt an PAR-Q+. Keine Diagnose. Bei einem Ja ärztliche Abklärung vor dem Trainingsstart.')) +
    '</small></p>';
  document.body.classList.add('g3printing');
  const done = () => {
    document.body.classList.remove('g3printing');
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 50);
}
hbFilter('reqCard', 'coachpro2', function (h, uid2) {
  const r = ADMIN.reqs && ADMIN.reqs[uid2];
  const a = r && r.intake && r.intake.parq;
  if (!h || !a || !Object.keys(a).length) return h;
  const line =
    '<p class="small" style="margin-top:6px">' +
    (a._sig ? esc($tf('Unterschrieben von {n} am {d}', { n: a._sig.name, d: new Date(a._sig.at).toLocaleString(LOCALE) })) : esc($t('Nicht unterschrieben'))) +
    ' <button class="linkbtn small" data-act="pqPdf" data-uid="' +
    esc(uid2) +
    '" type="button">' +
    $t('Als PDF') +
    '</button></p>';
  const i = h.lastIndexOf('</div>');
  return i < 0 ? h + line : h.slice(0, i) + line + h.slice(i);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'pqSign') {
    const n = (($('#pq-name') || {}).value || '').trim();
    if (n.length < 3) return toast($t('Bitte deinen vollständigen Namen eingeben'));
    if (!($('#pq-ok') || {}).checked) return toast($t('Bitte die Bestätigung mit dem Häkchen bestätigen'));
    const q = (S.settings.q = S.settings.q || {});
    q.parq = q.parq || {};
    q.parq._sig = { name: n.slice(0, 80), at: new Date().toISOString() };
    save();
    render();
  } else if (a === 'pqUnsign') {
    const q = S.settings.q || {};
    if (q.parq) delete q.parq._sig;
    save();
    render();
  } else if (a === 'pqPdf') {
    const r = ADMIN.reqs && ADMIN.reqs[b.dataset.uid];
    const c = (ADMIN.clients || []).find(x => x.id === b.dataset.uid);
    if (r && r.intake && r.intake.parq) pqPrint(r.intake.parq, c ? c.display_name || c.username : '');
  }
});
/* Antwort ändert sich → Unterschrift wird ungültig */
window.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-act="pqAns"]');
    if (!b) return;
    const q = S.settings.q || {};
    if (q.parq && q.parq._sig && q.parq[b.dataset.q] !== b.dataset.v) delete q.parq._sig;
  },
  true
);
