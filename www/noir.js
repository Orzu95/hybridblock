/* Hybridblock – Gestaltung „Noir“, Schritt 1: Coach-Startseite ab 1024 px (Wunsch 14.12.)
   Bühne über der Triage-Tabelle: Satz „N Athleten brauchen dich heute“, Team-Puls (Umsetzung, Schlaf, zu prüfen),
   die dringendsten Athleten mit Begründung in einem Satz, Umsetzung 4 Wochen als Mini-Balken, Schnellaktionen,
   darunter das Block-Band: alle Trainingsblöcke auf einer Kalenderachse (wessen Block endet bald). Stil in noir.css. */
'use strict';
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
  return '<svg class="nr-pulse" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/></svg>';
}
function nrSpark(s) {
  const q = (s.quota || []).slice(-4);
  if (!q.length) return '<div class="nr-spark"></div>';
  return (
    '<div class="nr-spark" title="' +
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
        '<a class="nr-lane" href="#admin/' +
        esc(r.c.id) +
        '"><b>' +
        esc(cname(r.c)) +
        '</b><div class="nr-track"><div class="nr-blk' +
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
    '<div class="nr-band"><div class="nr-band-h"><span class="nr-lab">' +
    esc($t('Block-Band')) +
    '</span><small>' +
    esc($t('Alle Trainingsblöcke auf einer Zeitachse, zuerst die, die bald enden')) +
    '</small></div><div class="nr-axis">' +
    mon.join('') +
    '</div><div class="nr-lanes"><div class="nr-today" style="left:calc(150px + (100% - 150px) * ' +
    ((t0 - from) / (to - from)).toFixed(4) +
    ')"><span>' +
    esc($t('heute')) +
    '</span></div>' +
    lanes +
    '</div><div class="nr-band-leg"><span><i></i>' +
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
    '<div class="nr-kpi' + (hot ? ' hot' : '') + '"><span class="nr-lab">' + esc($t(lab)) + '</span><span class="nr-num">' + (val == null ? '–' : esc(val)) + (unit && val != null ? '<small>' + esc(unit) + '</small>' : '') + '</span></div>';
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
        '<div class="nr-row"><span class="nr-av">' +
        esc(nrInit(c)) +
        '</span><div class="nr-name"><b>' +
        esc(cname(c)) +
        '</b><small>' +
        esc(wk) +
        '</small></div><div class="nr-why"><i></i>' +
        esc(why) +
        '</div>' +
        nrSpark(s) +
        '<div class="nr-acts"><a class="nr-btn" href="#chat/' +
        esc(c.id) +
        '">' +
        ICON.chat +
        esc($t('Nachricht')) +
        '</a><a class="nr-btn go" href="#admin/' +
        esc(c.id) +
        '">' +
        esc($t('Öffnen')) +
        '</a></div></div>'
      );
    })
    .join('');
  const more = n > NR_TOP ? '<div class="nr-ok small">' + esc($tf('+ {n} weitere in der Tabelle unten', { n: n - NR_TOP })) + '</div>' : '';
  return (
    '<section class="nr-stage" aria-label="' +
    esc($t('Überblick')) +
    '"><div class="nr-top"><div><span class="nr-lab">' +
    esc(new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())) +
    '</span><h1 class="nr-h">' +
    head /* enthält nur <em> aus eigener Übersetzung */ +
    '</h1><p class="nr-sub">' +
    esc(sub) +
    '</p></div><div class="nr-pulsebox">' +
    kpi('Umsetzung', comp, '%', comp != null && comp < 60) +
    kpi('Schlaf Ø', sleepTxt, $t('Std.').replace('Std.', 'h'), sleep != null && sleep < 6.5) +
    kpi('Zu prüfen', toCheck, '', !!toCheck) +
    '</div></div>' +
    '<div class="nr-need">' + nrPulseSvg() + rows + more + '</div>' +
    nrBand(all) +
    '</section>'
  );
}
hbWrap('viewAdmin', 'noir', function (__next, arg) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (arg || typeof ttOn !== 'function' || !ttOn()) return h;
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
    '<div class="nr-ring' +
    (hot ? ' hot' : '') +
    '"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="' +
    r +
    '" class="tr"/><circle cx="36" cy="36" r="' +
    r +
    '" class="fg" stroke-dasharray="' +
    (C * p).toFixed(1) +
    ' ' +
    C.toFixed(1) +
    '"/></svg><b class="nr-num">' +
    (txt == null ? '–' : esc(txt)) +
    '</b><span class="nr-lab">' +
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
    '<div class="nr-lchart"><div class="nr-band-h"><span class="nr-lab">' +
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
      '<section class="nr-stage nr-ck"><div class="nr-ck-ph" aria-hidden="true"></div><div class="nr-ck-in"><a href="#admin" class="nr-back">' +
      ICON.back +
      esc($t('Team')) +
      '</a><div class="nr-ck-top"><div class="nr-ck-who"><span class="nr-lab">@' +
      esc(c.username || '') +
      '</span><h1 class="nr-ck-name">' +
      esc(cname(c)) +
      '</h1><p class="nr-sub">' +
      meta.join(' · ') +
      '</p>' +
      (pain.length
        ? '<div class="nr-lim"><span class="nr-lab">' +
          esc($t('Einschränkungen')) +
          '</span>' +
          pain.map(r => '<span>' + esc(typeof REGION_TXT !== 'undefined' && REGION_TXT[r] ? REGION_TXT[r] : r) + '</span>').join('') +
          '</div>'
        : '') +
      '</div><div class="nr-ck-state"><h2 class="nr-h">' +
      st.head +
      '</h2><p class="nr-sub">' +
      esc(st.sub) +
      '</p><div class="nr-rings">' +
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
