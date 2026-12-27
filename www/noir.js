/* Hybridblock – Gestaltung „Noir“, Schritt 1: Coach-Startseite ab 1024 px (Wunsch 14.12.)
   Bühne über der Triage-Tabelle: Satz „N Athleten brauchen dich heute“, Team-Puls (Umsetzung, Schlaf, zu prüfen),
   die dringendsten Athleten mit Begründung in einem Satz, Umsetzung 4 Wochen als Mini-Balken, Schnellaktionen,
   darunter das Block-Band: alle Trainingsblöcke auf einer Kalenderachse (wessen Block endet bald). Stil in noir.css. */
'use strict';
/* Look-Wahl (Wunsch 16.12.: Orzu entscheidet selbst): S.settings.look = 'noir' | 'classic'; ohne Wahl Noir (seit hb-v201,
   nur bei hellem Thema oder „System“ klassisch). 'noir' setzt html[data-look=noir] → ganze App in Noir (noir.css, Abschnitt 5). */
function nxLook() {
  const st = typeof S !== 'undefined' && S && S.settings ? S.settings : {};
  if (st.look === 'noir' || st.look === 'classic') return st.look;
  if (st.noirM) return 'noir';
  /* ohne Wahl ist Noir der Standard (Entscheidung Orzu 27.12.); wer Hell oder System gewählt hat, behält das helle Thema */
  return !st.theme || st.theme === 'dark' ? 'noir' : null;
}
function nxLookApply() {
  const l = nxLook();
  const r = document.documentElement;
  if (l === 'noir') r.dataset.look = 'noir';
  else delete r.dataset.look;
  try {
    localStorage.setItem('hb_look', l || '');
  } catch (e) {}
}
nxLookApply();
const nxDesk = () => nxLook() !== 'classic';
const NR_TOP = 4;
function nrInit(c) {
  return String(cname(c) || '?')
    .split(/\s+/)
    .map(x => x[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
function nrSleepH(v) {
  if (v == null || isNaN(v)) return null;
  return v > 24 ? v / 60 : v;
}
function nrPulseSvg() {
  /* Pulslinie wie im Bildmotiv: flach – kleine Welle – Spitze – flach */
  const beat = x => 'L' + x + ' 60 L' + (x + 30) + ' 60 C' + (x + 40) + ' 60 ' + (x + 42) + ' 46 ' + (x + 50) + ' 46 C' + (x + 58) + ' 46 ' + (x + 60) + ' 66 ' + (x + 66) + ' 70 L' + (x + 76) + ' 8 L' + (x + 90) + ' 112 L' + (x + 100) + ' 60 L' + (x + 112) + ' 60 C' + (x + 120) + ' 60 ' + (x + 122) + ' 50 ' + (x + 130) + ' 50 C' + (x + 138) + ' 50 ' + (x + 140) + ' 60 ' + (x + 148) + ' 60';
  let d = 'M0 60';
  for (let x = 120; x < 1600; x += 520) d += ' ' + beat(x);
  d += ' L1600 60';
  return '<svg class="nx-pulse" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/></svg>';
}
function nrSpark(s) {
  const q = (s.quota || []).slice(-4);
  if (!q.length) return '<div class="nx-spark"></div>';
  return (
    '<div class="nx-spark" title="' +
    esc($t('Umsetzung der letzten 4 Wochen')) +
    '">' +
    q.map(x => '<span><i style="height:' + (x.total ? Math.round((x.done / x.total) * 100) : 0) + '%"></i></span>').join('') +
    '</div>'
  );
}
function nrBand(all) {
  const W = 7 * 864e5,
    t0 = Date.parse(today() + 'T12:00:00Z');
  const rows = all
    .map(c => {
      const s = c.summary || {};
      if (!s.week || !s.nw) return null;
      const start = t0 - (s.week - 1) * W;
      return { c, start, end: start + s.nw * W, s };
    })
    .filter(Boolean)
    .sort((a, b) => a.end - b.end);
  if (!rows.length) return '';
  const from = Math.min(t0 - 6 * W, ...rows.map(r => r.start)),
    to = Math.max(t0 + 6 * W, ...rows.map(r => r.end));
  const pct = t => (((t - from) / (to - from)) * 100).toFixed(2) + '%';
  const mon = [];
  const d = new Date(from);
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + 1);
  for (; d.getTime() < to; d.setUTCMonth(d.getUTCMonth() + 1))
    mon.push('<span style="left:' + pct(d.getTime()) + '">' + esc(new Intl.DateTimeFormat(LOCALE, { month: 'short' }).format(d)) + '</span>');
  const lanes = rows
    .slice(0, 14)
    .map(r => {
      const done = Math.min(1, Math.max(0, (t0 - r.start) / (r.end - r.start)));
      const soon = r.s.weeksLeft != null && r.s.weeksLeft <= 1;
      return (
        '<a class="nx-lane" href="#admin/' +
        esc(r.c.id) +
        '"><b>' +
        esc(cname(r.c)) +
        '</b><div class="nx-track"><div class="nx-blk' +
        (soon ? ' end' : '') +
        '" style="left:' +
        pct(r.start) +
        ';width:calc(' +
        pct(r.end) +
        ' - ' +
        pct(r.start) +
        ')" title="' +
        esc($tf('Woche {w} von {n}', { w: r.s.week, n: r.s.nw })) +
        '"><i style="width:' +
        Math.round(done * 100) +
        '%"></i></div></div></a>'
      );
    })
    .join('');
  return (
    '<div class="nx-band"><div class="nx-band-h"><span class="nx-lab">' +
    esc($t('Block-Band')) +
    '</span><small>' +
    esc($t('Alle Trainingsblöcke auf einer Zeitachse, zuerst die, die bald enden')) +
    '</small></div><div class="nx-axis">' +
    mon.join('') +
    '</div><div class="nx-lanes"><div class="nx-today" style="left:calc(150px + (100% - 150px) * ' +
    ((t0 - from) / (to - from)).toFixed(4) +
    ')"><span>' +
    esc($t('heute')) +
    '</span></div>' +
    lanes +
    '</div><div class="nx-band-leg"><span><i></i>' +
    esc($t('geschafft')) +
    '</span><span><i class="g"></i>' +
    esc($t('noch offen')) +
    '</span><span><i class="e"></i>' +
    esc($t('endet in ≤ 1 Woche')) +
    '</span></div></div>'
  );
}
function nrStage() {
  const all = ADMIN.clients || [];
  if (!all.length) return '';
  const F = all.map(c => Object.assign({ c }, ttFlags(c)));
  const need = F.filter(x => Object.keys(x.f).length).sort((a, b) => TT_URG(b.f) - TT_URG(a.f) || cname(a.c).localeCompare(cname(b.c)));
  const qs = all.map(c => quotaOf(c.summary || {})).filter(x => x != null);
  const comp = qs.length ? Math.round(qs.reduce((a, b) => a + b, 0) / qs.length) : null;
  const sl = all.map(c => nrSleepH((c.summary || {}).sleep7)).filter(x => x != null);
  const sleep = sl.length ? sl.reduce((a, b) => a + b, 0) / sl.length : null;
  const toCheck = typeof qOpenCount === 'function' ? qOpenCount() : null;
  const n = need.length;
  const head = n
    ? n === 1
      ? $t('<em>1 Athlet</em> braucht dich heute')
      : $tf('<em>{n} Athleten</em> brauchen dich heute', { n })
    : $t('Alle sind auf Kurs');
  const sub = n
    ? $tf('{a} von {b} laufen ohne Auffälligkeiten.', { a: all.length - n, b: all.length })
    : $t('Keine Warnungen, keine offenen Check-ins. Zeit für Plan-Arbeit.');
  const kpi = (lab, val, unit, hot) =>
    '<div class="nx-kpi' + (hot ? ' hot' : '') + '"><span class="nx-lab">' + esc($t(lab)) + '</span><span class="nx-num">' + (val == null ? '–' : esc(val)) + (unit && val != null ? '<small>' + esc(unit) + '</small>' : '') + '</span></div>';
  const sleepTxt = sleep == null ? null : Math.floor(sleep) + ':' + String(Math.round((sleep % 1) * 60)).padStart(2, '0');
  const rows = need
    .slice(0, NR_TOP)
    .map(x => {
      const c = x.c,
        s = c.summary || {};
      const why = Object.keys(x.f)
        .sort((a, b) => TT_URG({ [b]: 1 }) - TT_URG({ [a]: 1 }))
        .map(k => x.f[k])
        .join(' · ');
      const wk = s.week && s.nw ? $tf('Woche {w} von {n}', { w: s.week, n: s.nw }) : '';
      return (
        '<div class="nx-row"><span class="nx-av">' +
        esc(nrInit(c)) +
        '</span><div class="nx-name"><b>' +
        esc(cname(c)) +
        '</b><small>' +
        esc(wk) +
        '</small></div><div class="nx-why"><i></i>' +
        esc(why) +
        '</div>' +
        nrSpark(s) +
        '<div class="nx-acts"><a class="nx-btn" href="#chat/' +
        esc(c.id) +
        '">' +
        ICON.chat +
        esc($t('Nachricht')) +
        '</a><a class="nx-btn go" href="#admin/' +
        esc(c.id) +
        '">' +
        esc($t('Öffnen')) +
        '</a></div></div>'
      );
    })
    .join('');
  const more = n > NR_TOP ? '<div class="nx-ok small">' + esc($tf('+ {n} weitere in der Tabelle unten', { n: n - NR_TOP })) + '</div>' : '';
  return (
    '<section class="nx-stage" aria-label="' +
    esc($t('Überblick')) +
    '"><div class="nx-top"><div><span class="nx-lab">' +
    esc(new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())) +
    '</span><h1 class="nx-h">' +
    head /* enthält nur <em> aus eigener Übersetzung */ +
    '</h1><p class="nx-sub">' +
    esc(sub) +
    '</p></div><div class="nx-pulsebox">' +
    kpi('Umsetzung', comp, '%', comp != null && comp < 60) +
    kpi('Schlaf Ø', sleepTxt, $t('Std.').replace('Std.', 'h'), sleep != null && sleep < 6.5) +
    kpi('Zu prüfen', toCheck, '', !!toCheck) +
    '</div></div>' +
    '<div class="nx-need">' + nrPulseSvg() + rows + more + '</div>' +
    nrBand(all) +
    '</section>'
  );
}
hbWrap('viewAdmin', 'noir', function (__next, arg) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (arg || typeof ttOn !== 'function' || !ttOn() || !nxDesk()) return h;
  try {
    const st = nrStage();
    const i = h.indexOf('<div class="tt-grid');
    return st && i >= 0 ? h.slice(0, i) + st + h.slice(i) : h;
  } catch (e) {
    logErr('noir:stage', e);
    return h;
  }
});

/* ===================== Schritt 2: Athleten-Cockpit (ab 1200 px, Wunsch 16.12.) =====================
   Kopf als Bühne mit Silhouette im Gegenlicht (Orzus Foto), Zustandssatz, vier Ringe (Bereitschaft, Umsetzung,
   Ernährung, Schlaf) und Belastung gegen Bereitschaft über 28 Tage. Dafür lädt der Athlet zwei kurze Reihen mit hoch. */
hbFilter('makeSummary', 'noir', function (s) {
  try {
    const ld = [],
      rd = [];
    const byD = {};
    Object.keys(S.sessions || {}).forEach(key => {
      const m = /^w(\d+)-([A-Z0-9]+)$/.exec(key),
        x = S.sessions[key];
      if (!m || !x || !x.date) return;
      try {
        const L = sessLoad(+m[1], m[2]);
        if (L && L.load) byD[x.date] = (byD[x.date] || 0) + L.load;
      } catch (e) {}
    });
    for (let i = 27; i >= 0; i--) {
      const d = addDays(today(), -i);
      ld.push(byD[d] ? Math.round(byD[d]) : 0);
      let r = null;
      try {
        const dr = dailyReadiness(d);
        r = dr && dr.score != null ? Math.round(dr.score) : null;
      } catch (e) {}
      rd.push(r);
    }
    if (ld.some(Boolean) || rd.some(v => v != null)) s.lr = { ld, rd };
  } catch (e) {}
  return s;
});
function nrFirst(c) {
  return String(cname(c) || '').split(/\s+/)[0];
}
function nrRing(lab, pct, txt, hot) {
  const r = 30,
    C = 2 * Math.PI * r,
    p = pct == null ? 0 : Math.max(0, Math.min(1, pct));
  return (
    '<div class="nx-ring' +
    (hot ? ' hot' : '') +
    '"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="' +
    r +
    '" class="tr"/><circle cx="36" cy="36" r="' +
    r +
    '" class="fg" stroke-dasharray="' +
    (C * p).toFixed(1) +
    ' ' +
    C.toFixed(1) +
    '"/></svg><b class="nx-num">' +
    (txt == null ? '–' : esc(txt)) +
    '</b><span class="nx-lab">' +
    esc($t(lab)) +
    '</span></div>'
  );
}
function nrState(c) {
  const s = c.summary || {},
    f = typeof ttFlags === 'function' ? ttFlags(c).f : dashFlags(c);
  const n = nrFirst(c);
  const bits = [];
  const sl = nrSleepH(s.sleep7);
  if (sl != null) bits.push(sl >= 7 ? $t('Schlaf stabil') : $tf('Schlaf knapp (Ø {t})', { t: Math.floor(sl) + ':' + String(Math.round((sl % 1) * 60)).padStart(2, '0') }));
  const q = quotaOf(s);
  if (q != null) bits.push($tf('Umsetzung {p} %', { p: q }));
  let head;
  if (f.warn || f.plan || f.inactive) head = $tf('<em>{n}</em> braucht heute deinen Blick', { n: esc(n) });
  else if (s.ready == null) head = $tf('<em>{n}</em> – heute ohne Tageswerte', { n: esc(n) });
  else if (s.ready >= 70) head = $tf('<em>{n}</em> ist heute belastbar', { n: esc(n) });
  else if (s.ready >= 50) head = $tf('<em>{n}</em> ist heute im mittleren Bereich', { n: esc(n) });
  else head = $tf('<em>{n}</em> sollte heute ruhiger trainieren', { n: esc(n) });
  const why = [f.warn, f.plan, f.inactive, f.checkin].filter(Boolean);
  return { head, sub: why.length ? why.join(' · ') : bits.join(' · ') };
}
function nrLoadChart(s) {
  const lr = s.lr;
  if (!lr) return '';
  const W = 560,
    H = 120,
    n = lr.ld.length - 1;
  const mx = Math.max(1, ...lr.ld);
  const x = i => (((i + 0.5) / (n + 1)) * W).toFixed(1);
  const yl = v => (H - 6 - (v / mx) * (H - 22)).toFixed(1);
  const bw = W / lr.ld.length;
  const bars = lr.ld
    .map((v, i) => (v ? '<rect x="' + (i * bw + bw * 0.28).toFixed(1) + '" y="' + yl(v) + '" width="' + (bw * 0.44).toFixed(1) + '" height="' + (H - 6 - yl(v)).toFixed(1) + '" rx="2"/>' : '<rect class="z" x="' + (i * bw + bw * 0.28).toFixed(1) + '" y="' + (H - 8) + '" width="' + (bw * 0.44).toFixed(1) + '" height="2" rx="1"/>'))
    .join('');
  let rl = '',
    pen = false;
  lr.rd.forEach((v, i) => {
    if (v == null) return (pen = false);
    rl += (pen ? 'L' : 'M') + x(i) + ' ' + (H - 6 - (v / 100) * (H - 22)).toFixed(1) + ' ';
    pen = true;
  });
  return (
    '<div class="nx-lchart"><div class="nx-band-h"><span class="nx-lab">' +
    esc($t('Belastung und Bereitschaft · 28 Tage')) +
    '</span><small><i class="o"></i>' +
    esc($t('Belastung')) +
    ' <i class="g"></i>' +
    esc($t('Bereitschaft')) +
    '</small></div><svg viewBox="0 0 ' +
    W +
    ' ' +
    H +
    '" preserveAspectRatio="none" aria-hidden="true"><g class="bars">' +
    bars +
    '</g>' +
    (rl ? '<path d="' + rl + '" class="rd"/>' : '') +
    '</svg></div>'
  );
}
const _nrCkHead = ckHead;
ckHead = function (c) {
  if (!nxDesk()) return _nrCkHead.apply(this, arguments);
  try {
    const s = c.summary || {};
    const st = nrState(c);
    const sl = nrSleepH(s.sleep7);
    const q = quotaOf(s);
    const kp = s.kcal7 && s.kcalT ? Math.round((s.kcal7 / s.kcalT) * 100) : null;
    const pain = String(s.pain || '')
      .split(',')
      .filter(Boolean);
    const meta = [];
    if (s.plan) meta.push(esc($t(s.plan)) + (s.week ? ' · ' + esc($tf('Woche {w} von {n}', { w: s.week, n: s.nw || '?' })) : ''));
    if (s.target != null) meta.push(esc($t('Ziel ') + fmt(s.target, 1) + $t(' kg')) + (s.trend != null ? ' · ' + esc($t('jetzt ') + fmt(s.trend, 1) + $t(' kg')) : ''));
    meta.push(esc($t('Sync ') + ago(c.updated_at)));
    if (s.tz && typeof m3LocalTime === 'function' && m3LocalTime(s.tz)) meta.push(esc($t('Ortszeit') + ' ' + m3LocalTime(s.tz)));
    return (
      '<section class="nx-stage nx-ck"><div class="nx-ck-ph" aria-hidden="true"></div><div class="nx-ck-in"><a href="#admin" class="nx-back">' +
      ICON.back +
      esc($t('Team')) +
      '</a><div class="nx-ck-top"><div class="nx-ck-who"><span class="nx-lab">@' +
      esc(c.username || '') +
      '</span><h1 class="nx-ck-name">' +
      esc(cname(c)) +
      '</h1><p class="nx-sub">' +
      meta.join(' · ') +
      '</p>' +
      (pain.length
        ? '<div class="nx-lim"><span class="nx-lab">' +
          esc($t('Einschränkungen')) +
          '</span>' +
          pain.map(r => '<span>' + esc(typeof REGION_TXT !== 'undefined' && REGION_TXT[r] ? REGION_TXT[r] : r) + '</span>').join('') +
          '</div>'
        : '') +
      '</div><div class="nx-ck-state"><h2 class="nx-h">' +
      st.head +
      '</h2><p class="nx-sub">' +
      esc(st.sub) +
      '</p><div class="nx-rings">' +
      nrRing('Bereitschaft', s.ready != null ? s.ready / 100 : null, s.ready, s.ready != null && s.ready < 50) +
      nrRing('Umsetzung', q != null ? q / 100 : null, q != null ? q + ' %' : null, q != null && q < 60) +
      nrRing('Ernährung', kp != null ? Math.min(1, kp / 100) : null, kp != null ? kp + ' %' : null, kp != null && (kp < 80 || kp > 115)) +
      nrRing('Schlaf', sl != null ? Math.min(1, sl / 8) : null, sl != null ? Math.floor(sl) + ':' + String(Math.round((sl % 1) * 60)).padStart(2, '0') : null, sl != null && sl < 6.5) +
      '</div></div></div>' +
      nrLoadChart(s) +
      '</div></section>'
    );
  } catch (e) {
    logErr('noir:ckHead', e);
    return _nrCkHead.apply(this, arguments);
  }
};

/* ===================== Schritt 3: Athleten-Startseite (ab 1200 px, Wunsch 16.12.) =====================
   Bühne mit Läufer-Silhouette (Orzus Foto) und Pulslinie: Einheit des Tages mit „Training starten“, Bereitschaft
   als große Zahl, darunter Kalorien mit Makros, Wochenband Mo–So und Schlaf/HRV 14 Tage. Ersetzt am Desktop die
   Kacheln „Nächste Einheit“ und „Bereitschaft“; alle anderen Startseiten-Kacheln bleiben darunter. */
const NX_MQ = window.matchMedia ? window.matchMedia('(min-width:1200px)') : { matches: false };
const nxM = () => nxLook() === 'noir';
const nxHomeOn = () => !!(((NX_MQ.matches && nxDesk()) || nxM()) && route && route.name === 'heute' && !(typeof VIEW !== 'undefined' && VIEW) && !(typeof cMode === 'function' && isAdmin() && cMode() === 'coach'));
function nxNext() {
  const w = curWeek();
  if (!ORDER.length) return { k: null, kind: 'free', w };
  const dow = new Date().getDay();
  const todays = S.settings.mode === 'rotation' ? [] : sessionsOnDow(dow);
  const open = ORDER.filter(k => !sessProgress(w, k).done);
  let k = todays.filter(k => !sessProgress(w, k).done)[0] || (S.settings.mode === 'rotation' ? open[0] : null);
  let kind = 'today';
  if (!k && todays.length) kind = 'done';
  if (!k && !todays.length) {
    k = open[0];
    kind = k ? 'later' : 'week';
  }
  return { k, kind, w, open };
}
/* Eigenes Training zählt in der Wochenleiste mit (Wunsch 27.12.): freie Einheiten und Sport, ohne Coach-Einträge
   und ohne automatisch importiertes Gehen; freies Krafttraining erst mit mindestens einem abgehakten Satz. */
function nxActCounts(a) {
  const t = ACT_MAP[a.type];
  if (!t || a.coachFor) return false;
  if (a.src === 'hc' && (a.type === 'gehen' || a.type === 'treppen')) return false;
  if (t.strength) return (a.exercises || []).some(e => (e.sets || []).some(x => x && (x.done || x.r != null))) || num(a.dur) > 0;
  return true;
}
function nxWeek(w) {
  const t = today();
  const mon = addDays(t, -((new Date(t + 'T12:00:00').getDay() + 6) % 7));
  const byDate = {};
  ORDER.forEach(k => {
    const s = peekSess(w, k);
    if (s && s.date) (byDate[s.date] = byDate[s.date] || []).push({ k, done: sessProgress(w, k).done });
  });
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(mon, i),
      dow = (i + 1) % 7;
    const planned = S.settings.mode === 'rotation' ? [] : sessionsOnDow(dow);
    const free = (S.activities || []).filter(a => a && a.date === d && nxActCounts(a));
    const done = (byDate[d] || []).filter(x => x.done).length + free.length;
    const n = Math.max(planned.length, (byDate[d] || []).length, free.length);
    days.push(
      '<div class="nx-day' +
        (d === t ? ' now' : '') +
        (done ? ' done' : n ? ' plan' : '') +
        '"><span class="nx-lab">' +
        esc(new Intl.DateTimeFormat(LOCALE, { weekday: 'short' }).format(new Date(d + 'T12:00:00'))) +
        '</span><i></i><small>' +
        (n ? esc(planned.map(k => (SESS[k] ? SESS[k].title : '')).filter(Boolean)[0] || (free[0] && ACT_MAP[free[0].type] ? ACT_MAP[free[0].type].short : '') || $t('Training')) : '') +
        '</small></div>'
    );
  }
  return days.join('');
}
/* Schlaf/HRV-Kachel (27.12. überarbeitet): statt zweier abgerissener Linien 14 Balken Schlaf pro Nacht (fehlende Nacht = Strich),
   Kopfzahl = Ø der vorhandenen Nächte, HRV als Ø-Zahl. */
function nxSleepData() {
  const t = today(),
    pts = [];
  for (let i = 13; i >= 0; i--) {
    const h = S.health[addDays(t, -i)] || {};
    pts.push({ s: h.sleepMin != null && h.sleepMin > 0 ? h.sleepMin : null, v: h.hrv != null && h.hrv > 0 ? h.hrv : null });
  }
  const sl = pts.map(p => p.s).filter(v => v != null),
    hv = pts.map(p => p.v).filter(v => v != null);
  const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  return { pts, n: sl.length, sAvg: avg(sl), hAvg: avg(hv), last: pts[13].s };
}
function nxSleepSpark(D) {
  D = D || nxSleepData();
  if (!D.n && D.hAvg == null) return '<p class="nx-sub">' + esc($t('Noch keine Schlaf- oder HRV-Werte. Verbinde deine Uhr unter „Einstellungen“.')) + '</p>';
  return (
    '<div class="nx-sbars" aria-hidden="true">' +
    D.pts
      .map((p, i) => '<i class="' + (p.s == null ? 'no' : i === 13 ? 'now' : '') + '" style="height:' + (p.s == null ? 6 : Math.round(15 + (Math.max(240, Math.min(600, p.s)) - 240) / 360 * 85)) + '%"></i>')
      .join('') +
    '</div>'
  );
}
function nxHome() {
  const d = today();
  const SD = nxSleepData();
  const h = S.health[d] || {};
  const r = typeof dailyReadiness === 'function' ? dailyReadiness(d) : null;
  const sc = r && r.score != null ? Math.round(r.score) : null;
  const lvl = r ? { green: $t('Bereit'), amber: $t('Eingeschränkt'), red: $t('Erholung zuerst') }[r.level] : $t('Wie fühlst du dich?');
  const nx = nxNext();
  let kick, title, sub, cta;
  if (nx.kind === 'free') {
    kick = $t('Freies Training');
    title = $t('Training starten');
    sub = $t('Übung für Übung eintragen, live oder nachträglich');
    cta = '<button class="nx-btn go big" data-act="gymFree" type="button">' + ICON_PLAY + esc($t('Training starten')) + '</button>';
  } else if (nx.kind === 'done' || nx.kind === 'week') {
    kick = $t('Heute');
    title = nx.kind === 'done' ? $t('Training erledigt') : $tf('Woche {w} ist komplett.', { w: nx.w });
    sub = nx.open && nx.open.length ? $tf('Noch offen diese Woche: {n}', { n: nx.open.map(x => SESS[x].title).join(', ') }) : $t('Erholung zählt auch.');
    cta = '<a class="nx-btn big" href="#verlauf">' + esc($t('Verlauf ansehen')) + '</a>';
  } else {
    const pr = sessProgress(nx.w, nx.k);
    kick = (nx.kind === 'today' ? $t('Heute') : $t('Als Nächstes')) + ' · ' + (PH_LABEL[phase(nx.w)] || '');
    title = SESS[nx.k].title;
    sub = sessSub(nx.w, nx.k) + (pr.f ? ' · ' + pr.f + '/' + pr.t : '');
    cta = '<a class="nx-btn go big" href="#training/' + sKey(nx.w, nx.k) + '">' + ICON_PLAY + esc(pr.f ? $t('Weiter trainieren') : $t('Training starten')) + '</a>';
  }
  const tg = currentTargets(),
    tot = dayTotals(d);
  const kp = tg.kcal ? Math.min(1.15, tot.kcal / tg.kcal) : 0;
  const mac = (lab, v, t) =>
    '<div class="nx-mac"><span class="nx-lab">' +
    esc($t(lab)) +
    '</span><b class="nx-num">' +
    fmt(v, 0) +
    '<small> / ' +
    fmt(t || 0, 0) +
    ' g</small></b><i><em style="width:' +
    (t ? Math.min(100, (v / t) * 100) : 0).toFixed(0) +
    '%"></em></i></div>';
  const R = 52,
    C = 2 * Math.PI * R;
  return (
    '<section class="nx-stage nx-home"><div class="nx-home-ph" aria-hidden="true"></div>' +
    '<div class="nx-home-top"><div class="nx-home-main"><span class="nx-lab">' +
    esc(kick) +
    '</span><h1 class="nx-h nx-home-t">' +
    esc(title) +
    '</h1><p class="nx-sub">' +
    esc(sub) +
    '</p><div class="nx-home-cta">' +
    cta +
    '</div></div><button class="nx-ready" data-act="homeReady" type="button" aria-label="' +
    esc($t('Bereitschaft heute')) +
    '"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="' +
    R +
    '" class="tr"/><circle cx="60" cy="60" r="' +
    R +
    '" class="fg" stroke-dasharray="' +
    (C * (sc != null ? sc / 100 : 0)).toFixed(1) +
    ' ' +
    C.toFixed(1) +
    '"/></svg><b class="nx-num">' +
    (sc != null ? sc : '–') +
    '</b><span class="nx-lab">' +
    esc($t('Bereitschaft')) +
    '</span><small>' +
    esc(lvl) +
    '</small></button></div><div class="nx-home-row"><a class="nx-tile" href="#essen"><span class="nx-lab">' +
    esc($t('Ernährung')) +
    '</span><div class="nx-kcal"><b class="nx-num">' +
    fmt(tot.kcal, 0) +
    '</b><small>' +
    esc($tf('von {n} kcal', { n: fmt(tg.kcal || 0, 0) })) +
    '</small></div><i class="nx-kbar"><em style="width:' +
    Math.min(100, kp * 100).toFixed(0) +
    '%"></em></i><div class="nx-macs">' +
    mac('Protein', tot.p, tg.p) +
    mac('Kohlenhydrate', tot.c, tg.c) +
    mac('Fett', tot.f, tg.f) +
    '</div></a><a class="nx-tile" href="#training"><span class="nx-lab">' +
    esc($tf('Woche {w}', { w: curWeek() })) +
    '</span><div class="nx-week">' +
    nxWeek(curWeek()) +
    '</div></a><button class="nx-tile" data-act="homeReady" type="button"><span class="nx-lab">' +
    esc($t('Schlaf und HRV · 14 Tage')) +
    '</span><div class="nx-kcal"><b class="nx-num">' +
    (SD.last != null ? fmtMin(SD.last) : SD.sAvg != null ? fmtMin(SD.sAvg) : '–') +
    '</b><small>' +
    esc(SD.last != null ? $t('letzte Nacht') : SD.sAvg != null ? $tf('Ø aus {n} Nächten', { n: SD.n }) : $t('kein Schlaf erfasst')) +
    (SD.hAvg != null ? ' · HRV Ø ' + fmt(SD.hAvg, 0) + ' ms' : '') +
    '</small></div>' +
    nxSleepSpark(SD) +
    '</button></div></section>'
  );
}
hbWrap('viewHeute', 'noir', function (__next) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (!nxHomeOn()) return h;
  try {
    const i = h.indexOf('<div class="stack hm">');
    return i >= 0 ? h.slice(0, i) + nxHome() + h.slice(i) : h;
  } catch (e) {
    logErr('noir:home', e);
    return h;
  }
});
hbWrap('render', 'noirhome', function (__next) {
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  queueMicrotask(() => {
    if (!document.body) return;
    document.body.classList.toggle('dk-home', nxHomeOn() && !!document.querySelector('.nx-home'));
    document.body.classList.toggle('nx-m', nxM());
    nxLookApply();
  });
  return r;
});
if (NX_MQ.addEventListener)
  NX_MQ.addEventListener('change', () => {
    if (route && route.name === 'heute') render();
  });

/* ===================== Schritt 4: Handy im Noir-Stil (Vorschau, Wunsch 16.12.) =====================
   Schalter in den Einstellungen unter „Erscheinungsbild“ (S.settings.noirM, Standard aus). Dann: Heute mit Bühne
   (wie Desktop, untereinander), Training und Essen per CSS in Asphalt + Ember mit Oswald-Zahlen (Klasse body.nx-m). */
const _nxTheme = themeCard;
themeCard = function () {
  const h = _nxTheme.apply(this, arguments);
  const l = nxLook() || 'classic';
  const opt = (v, lab, sub) =>
    '<button type="button" class="nx-lk' + (l === v ? ' on' : '') + '" data-act="nxLook" data-v="' + v + '"><i class="nx-lk-' + v + '"></i><b>' + esc($t(lab)) + '</b><small>' + esc($t(sub)) + '</small></button>';
  return h.replace(
    /<\/div><\/div>$/,
    '</div><div class="nx-lks" role="group" aria-label="' +
      esc($t('Look')) +
      '"><span class="small muted" style="grid-column:1/-1;font-weight:600">' +
      esc($t('Look')) +
      '</span>' +
      opt('classic', 'Klassisch', 'Grau mit Farben, Fotos oben') +
      opt('noir', 'Noir', 'Asphalt und Orange, große Zahlen, ganze App') +
      '</div></div>'
  );
};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="nxLook"]');
  if (!b) return;
  e.stopImmediatePropagation();
  S.settings.look = b.dataset.v;
  delete S.settings.noirM;
  save();
  nxLookApply();
  render();
  toast(b.dataset.v === 'noir' ? $t('Noir ist an') : $t('Klassischer Look ist an'));
}, true);
