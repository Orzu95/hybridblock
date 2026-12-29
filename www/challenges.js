'use strict';
/* ======================= CHALLENGES UND BESTENLISTE (Nov. 2026) =======================
   #challenges: eigene Challenges (Teilnahme per 6-stelligem Code), Fortschritt wird beim Öffnen aus den eigenen Daten
   berechnet und hochgeladen; Stufen Bronze bis Diamant. Tabellen challenges / challenge_members (RLS: nur Mitglieder sehen sich).
   #challenges/board: freiwillige Bestenliste nach Lift (e1RM aus den letzten 180 Tagen, absolut oder relativ zum Körpergewicht),
   Filter Gesamt / Altersklasse / Geschlecht. Teilnahme nur mit ausdrücklicher Einwilligung und Pseudonym (S.settings.lb);
   Austritt löscht die eigenen Zeilen. Tabelle lift_board (Server prüft Plausibilität: e1RM ≤ 4,5 × Körpergewicht). */
const CH_KIND = () => ({
  workouts: [$t('Trainings'), [5, 10, 15, 20, 25]],
  minutes: [$t('Trainingsminuten'), [150, 300, 450, 600, 800]],
  steps: [$t('Schritte'), [100000, 200000, 300000, 400000, 500000]],
  sets: [$t('Sätze'), [50, 100, 150, 200, 300]]
});
const CH_TIER = () => [
  [$t('Bronze'), '#c07a3b'],
  [$t('Silber'), '#9aa3ad'],
  [$t('Gold'), '#e0a800'],
  [$t('Platin'), '#7c8ea3'],
  [$t('Diamant'), '#4fb3ff']
];
const lbSex = () => (S.settings.sex === 'w' ? 'f' : S.settings.sex === 'm' ? 'm' : null);
const LB_LIFTS = ['squat', 'bench', 'dl', 'ohp', 'fs', 'trap'];
const CH = { list: null, members: {}, err: '', board: null, lift: 'squat', filt: 'all', rel: false, busy: false };
const chAuth = () => typeof AUTH !== 'undefined' && AUTH && AUTH.uid;
/* Anzeigename in Challenges: nie automatisch Benutzername/Klarname, sondern Pseudonym (REV-034) */
const chAlias = () => {
  if (S.settings.chAlias) return S.settings.chAlias;
  if (S.settings.lb && S.settings.lb.alias) return S.settings.lb.alias;
  return $t('Athlet') + ' ' + String(1000 + Math.floor(Math.random() * 9000));
};
const chAliasInp = () =>
  '<p class="small muted" style="margin:10px 0 4px">' + $t('Dein Anzeigename in Challenges') + '</p><input class="inp" id="chA" maxlength="24" value="' + esc(chAlias()) + '">';
function chAliasTake() {
  const v = (($('#chA') || {}).value || '').trim();
  if (v.length < 2) { toast($t('Bitte einen Anzeigenamen eingeben')); return false; }
  S.settings.chAlias = v;
  save();
  return true;
}

/* ---------- Fortschritt aus eigenen Daten ---------- */
function chProgress(kind, from, to) {
  const inR = d => d && d >= from && d <= to;
  let n = 0;
  if (kind === 'steps') {
    Object.keys(S.health || {}).forEach(d => inR(d) && (n += +S.health[d].steps || 0));
    return Math.round(n);
  }
  Object.keys(S.sessions || {}).forEach(key => {
    const s = S.sessions[key];
    if (!s || !inR(s.date)) return;
    let sets = 0;
    Object.values(s.logs || {}).forEach(lg => (sets += (lg.sets || []).filter(x => x && x.done).length));
    const cardio = s.cardio && num(s.cardio.dur);
    if (!sets && !cardio) return;
    if (kind === 'workouts') n += 1;
    else if (kind === 'sets') n += sets;
    else if (kind === 'minutes') n += cardio || num(s.dur) || (s.end && s.start ? Math.round((s.end - s.start) / 60000) : 0) || 45;
  });
  (S.activities || []).forEach(a => {
    if (a.coachFor || !inR(a.date)) return;
    const sets = (a.exercises || []).reduce((t, e) => t + (e.sets || []).filter(x => x && x.done).length, 0);
    if (kind === 'workouts') n += 1;
    else if (kind === 'sets') n += sets;
    else if (kind === 'minutes') n += num(a.dur) || 0;
  });
  return Math.round(n);
}
function chTier(c, v) {
  let t = -1;
  c.tiers.forEach((x, i) => v >= x && (t = i));
  return t;
}

/* ---------- Server ---------- */
async function chLoad() {
  if (!chAuth()) return;
  CH.busy = true;
  try {
    const mine = await api('/rest/v1/challenge_members?user_id=eq.' + AUTH.uid + '&select=challenge_id');
    const ids = (mine || []).map(m => m.challenge_id);
    CH.list = ids.length ? await api('/rest/v1/challenges?id=in.(' + ids.join(',') + ')&select=*&order=end_date.desc') : [];
    for (const c of CH.list) {
      const v = chProgress(c.kind, c.start_date, c.end_date);
      if (today() <= addDays(c.end_date, 2))
        await api('/rest/v1/challenge_members?challenge_id=eq.' + c.id + '&user_id=eq.' + AUTH.uid, {
          method: 'PATCH',
          body: JSON.stringify({ progress: v, updated_at: new Date().toISOString() })
        }).catch(() => {});
    }
    const all = ids.length
      ? await api('/rest/v1/rpc/challenge_board', { method: 'POST', body: JSON.stringify({ p_ids: ids }) })
          .then(r => (r || []).map((m, i) => Object.assign({}, m, { user_id: m.me ? AUTH.uid : 'x' + i })))
          /* Übergang, bis die Migration 20261212_challenges_rls eingespielt ist */
          .catch(() => api('/rest/v1/challenge_members?challenge_id=in.(' + ids.join(',') + ')&select=challenge_id,user_id,alias,progress&order=progress.desc'))
      : [];
    CH.members = {};
    (all || []).forEach(m => (CH.members[m.challenge_id] = CH.members[m.challenge_id] || []).push(m));
    CH.err = '';
  } catch (e) {
    CH.err = $t('Verbindung fehlgeschlagen. Später erneut versuchen.');
    CH.list = CH.list || [];
  }
  CH.busy = false;
  if (route.name === 'challenges') render();
}
const chCode = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
async function chCreate(f) {
  const k = CH_KIND()[f.kind];
  const body = { code: chCode(), title: f.title, kind: f.kind, tiers: k[1].map(x => Math.round(x * (f.days / 30))), start_date: today(), end_date: addDays(today(), f.days - 1) };
  const r = await api('/rest/v1/challenges', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(body) });
  const c = r && r[0];
  if (!c) throw new Error('create');
  await api('/rest/v1/challenge_members', { method: 'POST', body: JSON.stringify({ challenge_id: c.id, alias: chAlias() }) });
  return c;
}
async function chJoin(code) {
  return api('/rest/v1/rpc/join_challenge', { method: 'POST', body: JSON.stringify({ p_code: String(code).trim().toUpperCase(), p_alias: chAlias() }) });
}

/* ---------- Ansicht Challenges ---------- */
function viewChallenges(arg) {
  if (arg === 'board') return lbView();
  const tabs =
    '<div class="row" style="gap:6px"><a class="btn sm ' +
    (arg !== 'board' ? 'dark' : 'fog') +
    '" href="#challenges">' +
    $t('Challenges') +
    '</a><a class="btn sm fog" href="#challenges/board">' +
    $t('Bestenliste') +
    '</a></div>';
  const head = '<div class="row" style="align-items:center;gap:10px"><a class="btn sm fog" href="#mehr">‹</a><h1 style="margin:0">' + $t('Challenges') + '</h1></div>' + tabs;
  if (!chAuth()) return '<div class="stack">' + head + '<div class="card"><p>' + $t('Für Challenges und Bestenliste brauchst du ein Konto (Mehr → Konto).') + '</p></div></div>';
  if (arg && arg !== 'board') return '<div class="stack">' + head + chDetail(arg) + '</div>';
  if (CH.list === null && !CH.busy) chLoad();
  const list = CH.list || [];
  const act = list.filter(c => c.end_date >= today()),
    old = list.filter(c => c.end_date < today());
  return (
    '<div class="stack">' +
    head +
    (CH.err ? '<p class="small" style="color:var(--red)">' + esc(CH.err) + '</p>' : '') +
    (CH.list === null ? '<div class="card"><p class="muted">' + $t('Lädt …') + '</p></div>' : '') +
    (act.length ? '<div class="card"><h2>' + $t('Laufend') + '</h2>' + act.map(chRow).join('') + '</div>' : '') +
    (CH.list && !list.length ? '<div class="card"><p class="muted">' + $t('Noch keine Challenge. Leg eine an oder tritt mit einem Code bei.') + '</p></div>' : '') +
    '<div class="row" style="gap:8px"><button class="btn" data-act="chNew" type="button">+ ' +
    $t('Challenge anlegen') +
    '</button><button class="btn fog" data-act="chJoinS" type="button">' +
    $t('Mit Code beitreten') +
    '</button></div>' +
    (old.length ? '<div class="card"><h2>' + $t('Beendet') + '</h2>' + old.map(chRow).join('') + '</div>' : '') +
    '</div>'
  );
}
function chRow(c) {
  const ms = CH.members[c.id] || [],
    me = ms.find(m => m.user_id === AUTH.uid) || { progress: 0 };
  const t = chTier(c, +me.progress);
  const pct = Math.min(100, Math.round((100 * me.progress) / c.tiers[4]));
  return (
    '<a class="chrow" href="#challenges/' +
    c.id +
    '"><span class="grow"><b>' +
    esc(c.title) +
    '</b><small>' +
    $tf('{n} Teilnehmende', { n: ms.length }) +
    ' · ' +
    $tf('bis {d}', { d: fmtD(c.end_date) }) +
    '</small><span class="chbar"><i style="width:' +
    pct +
    '%"></i></span></span>' +
    (t >= 0 ? chMedal(t, 28) : '') +
    '›</a>'
  );
}
function chMedal(i, s) {
  const [n, c] = CH_TIER()[i];
  return '<span class="chmed" title="' + n + '" style="width:' + s + 'px;height:' + s + 'px;background:' + c + '">' + (i + 1) + '</span>';
}
const fmtD = d => {
  try {
    return new Date(d + 'T12:00').toLocaleDateString(LANG, { day: 'numeric', month: 'short' });
  } catch (e) {
    return d;
  }
};
function chDetail(id) {
  const c = (CH.list || []).find(x => x.id === id);
  if (!c) {
    if (CH.list === null && !CH.busy) chLoad();
    return '<div class="card"><p class="muted">' + $t('Lädt …') + '</p></div>';
  }
  const ms = (CH.members[c.id] || []).slice().sort((a, b) => b.progress - a.progress);
  const me = ms.find(m => m.user_id === AUTH.uid) || { progress: 0 };
  const unit = CH_KIND()[c.kind][0];
  const t = chTier(c, +me.progress);
  const next = c.tiers[t + 1];
  const days = Math.max(0, Math.round((new Date(c.end_date + 'T23:59') - new Date()) / 864e5));
  return (
    '<div class="card"><h2 style="margin:0">' +
    esc(c.title) +
    '</h2><p class="small muted" style="margin:4px 0 12px">' +
    (days ? $tf('noch {n} Tage', { n: days }) : $t('beendet')) +
    ' · ' +
    $t('Code') +
    ' <b>' +
    esc(c.code) +
    '</b> <button class="lnk" data-act="chCopy" data-code="' +
    esc(c.code) +
    '" type="button">' +
    $t('kopieren') +
    '</button></p><div class="chtiers">' +
    CH_TIER()
      .map(
        ([n, col], i) =>
          '<div class="' +
          (i <= t ? 'on' : '') +
          '"><span class="chmed" style="background:' +
          (i <= t ? col : 'var(--rule-strong)') +
          '">' +
          (i + 1) +
          '</span><b>' +
          n +
          '</b><small>' +
          c.tiers[i].toLocaleString(LANG) +
          '</small></div>'
      )
      .join('') +
    '</div><p class="chbig"><b>' +
    (+me.progress).toLocaleString(LANG) +
    '</b> ' +
    unit +
    '</p>' +
    (next
      ? '<span class="chbar"><i style="width:' + Math.min(100, Math.round((100 * me.progress) / next)) + '%"></i></span><p class="small muted">' + $tf('noch {n} bis {t}', { n: (next - me.progress).toLocaleString(LANG), t: CH_TIER()[t + 1][0] }) + '</p>'
      : '<p class="small">' + $t('Höchste Stufe erreicht.') + '</p>') +
    '</div><div class="card"><h2>' +
    $tf('{n} Teilnehmende', { n: ms.length }) +
    '</h2>' +
    ms
      .map(
        (m, i) =>
          '<div class="lbrow' +
          (m.user_id === AUTH.uid ? ' me' : '') +
          '"><b>' +
          (i + 1) +
          '</b><span class="grow">' +
          esc(m.alias) +
          '</span><span>' +
          (+m.progress).toLocaleString(LANG) +
          '</span>' +
          (chTier(c, +m.progress) >= 0 ? chMedal(chTier(c, +m.progress), 22) : '<span style="width:22px"></span>') +
          '</div>'
      )
      .join('') +
    '<button class="btn sm fog" data-act="chLeave" data-id="' +
    c.id +
    '" type="button" style="margin-top:12px">' +
    $t('Challenge verlassen') +
    '</button></div>'
  );
}
function chNewSheet() {
  openSheet(
    sheetHead($t('Challenge anlegen')) +
      '<input class="inp" id="chT" maxlength="60" placeholder="' +
      $t('Name, z. B. 30 Tage dranbleiben') +
      '"><p class="small muted" style="margin:10px 0 4px">' +
      $t('Was zählt?') +
      '</p><select class="inp" id="chK">' +
      Object.entries(CH_KIND())
        .map(([k, v]) => '<option value="' + k + '">' + v[0] + '</option>')
        .join('') +
      '</select><p class="small muted" style="margin:10px 0 4px">' +
      $t('Dauer') +
      '</p><select class="inp" id="chD"><option value="14">14 ' +
      $t('Tage') +
      '</option><option value="30" selected>30 ' +
      $t('Tage') +
      '</option><option value="60">60 ' +
      $t('Tage') +
      '</option></select><p class="small muted" style="margin:10px 0">' +
      $t('Die Stufen Bronze bis Diamant passen sich an die Dauer an. Teilnehmende sehen nur deinen Anzeigenamen und den Fortschritt.') +
      '</p>' + chAliasInp() + '<button class="btn" data-act="chCreate" type="button">' +
      $t('Anlegen') +
      '</button>'
  );
}
function chJoinSheet() {
  openSheet(
    sheetHead($t('Mit Code beitreten')) +
      '<input class="inp" id="chC" maxlength="6" autocapitalize="characters" placeholder="ABC123" style="text-transform:uppercase;letter-spacing:.2em"><p class="small muted">' +
      $t('Teilnehmende sehen deinen Anzeigenamen und deinen Fortschritt in dieser Challenge.') +
      '</p>' + chAliasInp() + '<button class="btn" data-act="chJoin" type="button">' +
      $t('Beitreten') +
      '</button>'
  );
}

/* ---------- Bestenliste ---------- */
function lbAgeGroup() {
  const a = num(S.settings.age);
  if (!a) return null;
  return a < 20 ? 'u20' : a < 30 ? '20-29' : a < 40 ? '30-39' : a < 50 ? '40-49' : a < 60 ? '50-59' : '60+';
}
function lbBest(id) {
  const from = addDays(today(), -180);
  let best = 0;
  exHistory(id).forEach(h => {
    if (h.d && h.d < from) return;
    h.sets.forEach(s => {
      const v = e1rmEst(num(s.w), num(s.r), Math.min(10, s.rpe ?? 8));
      if (v > best) best = v;
    });
  });
  return Math.round(best * 10) / 10;
}
async function lbSync() {
  const lb = S.settings.lb;
  if (!chAuth() || !lb || !lb.on) return;
  const bw = typeof curWeight === 'function' ? curWeight() : num(S.settings.startWeight);
  if (!bw) return;
  const rows = LB_LIFTS.map(l => ({ lift: l, e1rm: lbBest(l) }))
    .filter(r => r.e1rm >= 5 && r.e1rm / bw <= 4.5)
    .map(r => ({ user_id: AUTH.uid, lift: r.lift, e1rm: r.e1rm, bw: Math.round(bw * 10) / 10, sex: lbSex(), age_group: lbAgeGroup(), alias: lb.alias, updated_at: new Date().toISOString() }));
  if (rows.length) await api('/rest/v1/lift_board?on_conflict=user_id,lift', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify(rows) }).catch(() => {});
}
async function lbLoad() {
  CH.busy = true;
  try {
    await lbSync();
    /* Review Befund 14: Ansicht ohne Konto-ID; „me“ markiert die eigene Zeile */
    CH.board = ((await api('/rest/v1/lift_board_pub?lift=eq.' + CH.lift + '&select=me,e1rm,bw,sex,age_group,alias&order=e1rm.desc&limit=500')) || []).map(r =>
      Object.assign({}, r, { user_id: r.me ? AUTH.uid : 'x' + Math.random() })
    );
    CH.err = '';
  } catch (e) {
    CH.board = [];
    CH.err = $t('Verbindung fehlgeschlagen. Später erneut versuchen.');
  }
  CH.busy = false;
  if (route.name === 'challenges') render();
}
function lbView() {
  const head =
    '<div class="row" style="align-items:center;gap:10px"><a class="btn sm fog" href="#mehr">‹</a><h1 style="margin:0">' +
    $t('Bestenliste') +
    '</h1></div><div class="row" style="gap:6px"><a class="btn sm fog" href="#challenges">' +
    $t('Challenges') +
    '</a><a class="btn sm dark" href="#challenges/board">' +
    $t('Bestenliste') +
    '</a></div>';
  if (!chAuth()) return '<div class="stack">' + head + '<div class="card"><p>' + $t('Für Challenges und Bestenliste brauchst du ein Konto (Mehr → Konto).') + '</p></div></div>';
  const lb = S.settings.lb || {};
  if (!lb.on)
    return (
      '<div class="stack">' +
      head +
      '<div class="card"><h2>' +
      $t('Bei der Bestenliste mitmachen?') +
      '</h2><p class="small">' +
      $t('Sichtbar für alle angemeldeten Nutzer: dein Anzeigename, dein geschätztes 1RM (beste Sätze der letzten 180 Tage) in Kniebeuge, Bankdrücken, Kreuzheben, Schulterdrücken, Front Squat und Trap-Bar-Kreuzheben, dein Körpergewicht, deine Altersklasse und dein Geschlecht. Das sind Gesundheitsdaten; du kannst jederzeit austreten, dann werden deine Einträge gelöscht.') +
      '</p><input class="inp" id="lbA" maxlength="24" placeholder="' +
      $t('Anzeigename (Pseudonym)') +
      '" value="' +
      esc(lb.alias || '') +
      '"><label class="row" style="gap:8px;align-items:flex-start;margin-top:10px"><input type="checkbox" id="lbOk"><span class="small">' +
      $t('Ich willige ein, dass diese Angaben in der Bestenliste angezeigt werden.') +
      '</span></label><button class="btn" data-act="lbJoin" type="button" style="margin-top:10px">' +
      $t('Mitmachen') +
      '</button></div></div>'
    );
  if (CH.board === null && !CH.busy) lbLoad();
  const chip = (act, v, cur, l) => '<button class="btn sm ' + (cur ? 'dark' : 'fog') + '" data-act="' + act + '" data-v="' + v + '" type="button">' + l + '</button>';
  const ag = lbAgeGroup(),
    sx = lbSex();
  let rows = (CH.board || []).slice();
  if (CH.filt === 'age') rows = rows.filter(r => r.age_group && r.age_group === ag);
  if (CH.filt === 'sex') rows = rows.filter(r => r.sex && r.sex === sx);
  const val = r => (CH.rel ? r.e1rm / r.bw : +r.e1rm);
  rows.sort((a, b) => val(b) - val(a));
  const myI = rows.findIndex(r => r.user_id === AUTH.uid);
  return (
    '<div class="stack">' +
    head +
    '<div class="row" style="gap:6px;flex-wrap:wrap">' +
    LB_LIFTS.map(l => chip('lbLift', l, CH.lift === l, esc($t(LIB[l] ? LIB[l].name : l)))).join('') +
    '</div><div class="row" style="gap:6px;flex-wrap:wrap">' +
    chip('lbF', 'all', CH.filt === 'all', $t('Gesamt')) +
    (ag ? chip('lbF', 'age', CH.filt === 'age', $t('Altersklasse') + ' ' + ag) : '') +
    (sx ? chip('lbF', 'sex', CH.filt === 'sex', sx === 'm' ? $t('Männer') : $t('Frauen')) : '') +
    chip('lbRel', CH.rel ? 0 : 1, CH.rel, $t('× Körpergewicht')) +
    '</div>' +
    (CH.err ? '<p class="small" style="color:var(--red)">' + esc(CH.err) + '</p>' : '') +
    '<div class="card">' +
    (CH.board === null
      ? '<p class="muted">' + $t('Lädt …') + '</p>'
      : rows.length
        ? rows
            .slice(0, 100)
            .map(
              (r, i) =>
                '<div class="lbrow' +
                (r.user_id === AUTH.uid ? ' me' : '') +
                '"><b>' +
                (i + 1) +
                '</b><span class="grow">' +
                esc(r.alias) +
                '<small>' +
                (r.age_group || '') +
                (r.sex ? ' · ' + (r.sex === 'm' ? '♂' : '♀') : '') +
                '</small></span><span>' +
                (CH.rel ? (r.e1rm / r.bw).toFixed(2) + ' ×' : Math.round(r.e1rm) + ' ' + $t('kg')) +
                '</span></div>'
            )
            .join('')
        : '<p class="muted">' + $t('Noch keine Einträge für diese Auswahl.') + '</p>') +
    (myI >= 100 ? '<div class="lbrow me"><b>' + (myI + 1) + '</b><span class="grow">' + esc(rows[myI].alias) + '</span></div>' : '') +
    '<p class="small muted" style="margin-top:10px">' +
    $t('Geschätztes 1RM aus deinen besten Sätzen bis 10 Wiederholungen. Unrealistische Werte (über 4,5 × Körpergewicht) werden nicht angenommen.') +
    '</p></div><button class="btn sm fog" data-act="lbLeave" type="button">' +
    $t('Aus der Bestenliste austreten') +
    '</button></div>'
  );
}

/* ---------- Einstiege ---------- */
hbWrap('viewMehr', 'challenges', function (__next) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  const card = '<a class="card odentry" href="#challenges"><span class="grow"><b>' + $t('Challenges und Bestenliste') + '</b><small>' + $t('Mit Freunden oder deinem Team, Bestenliste nach Übung') + '</small></span>›</a>';
  const i = h.indexOf('<div class="stack">');
  return i < 0 ? card + h : h.slice(0, i + 19) + card + h.slice(i + 19);
});

document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (!/^(ch|lb)[A-Z]/.test(a)) return;
  try {
    if (a === 'chNew') chNewSheet();
    else if (a === 'chJoinS') chJoinSheet();
    else if (a === 'chCreate') {
      const title = ($('#chT').value || '').trim();
      if (title.length < 2) return toast($t('Bitte einen Namen eingeben'));
      if (!chAliasTake()) return;
      b.disabled = true;
      const c = await chCreate({ title, kind: $('#chK').value, days: +$('#chD').value });
      closeSheet();
      CH.list = null;
      location.hash = '#challenges/' + c.id;
      chLoad();
    } else if (a === 'chJoin') {
      const code = ($('#chC').value || '').trim();
      if (code.length !== 6) return toast($t('Der Code hat 6 Zeichen'));
      if (!chAliasTake()) return;
      b.disabled = true;
      let id;
      try {
        id = await chJoin(code);
      } catch (x) {
        b.disabled = false;
        return toast(/rate_limit/.test(String((x && x.message) || x)) ? $t('Zu viele Versuche. Bitte in einer Stunde erneut probieren.') : $t('Verbindung fehlgeschlagen. Später erneut versuchen.'));
      }
      b.disabled = false;
      if (!id) return toast($t('Code nicht gefunden'));
      closeSheet();
      CH.list = null;
      location.hash = '#challenges/' + id;
      chLoad();
    } else if (a === 'chCopy') {
      try {
        await navigator.clipboard.writeText(b.dataset.code);
        toast($t('Code kopiert'));
      } catch (x) {}
    } else if (a === 'chLeave') {
      await api('/rest/v1/challenge_members?challenge_id=eq.' + b.dataset.id + '&user_id=eq.' + AUTH.uid, { method: 'DELETE' });
      CH.list = null;
      location.hash = '#challenges';
    } else if (a === 'lbJoin') {
      const alias = ($('#lbA').value || '').trim();
      if (alias.length < 2) return toast($t('Bitte einen Anzeigenamen eingeben'));
      if (!$('#lbOk').checked) return toast($t('Bitte die Einwilligung bestätigen'));
      S.settings.lb = { on: true, alias, at: new Date().toISOString() };
      save();
      CH.board = null;
      render();
    } else if (a === 'lbLeave') {
      await api('/rest/v1/lift_board?user_id=eq.' + AUTH.uid, { method: 'DELETE' }).catch(() => {});
      S.settings.lb = { on: false, alias: (S.settings.lb || {}).alias };
      save();
      CH.board = null;
      toast($t('Deine Einträge wurden gelöscht'));
      render();
    } else if (a === 'lbLift') {
      CH.lift = b.dataset.v;
      CH.board = null;
      render();
    } else if (a === 'lbF') (CH.filt = b.dataset.v), render();
    else if (a === 'lbRel') (CH.rel = b.dataset.v === '1'), render();
  } catch (x) {
    b.disabled = false;
    toast($t('Verbindung fehlgeschlagen. Später erneut versuchen.'));
  }
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.chrow{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line,#eee);color:inherit;text-decoration:none}.chrow:first-of-type{border-top:0}.chrow b{display:block}.chrow small{display:block;color:var(--muted);font-size:13px}' +
    '.chbar{display:block;height:8px;background:var(--fog,#eee);border-radius:4px;overflow:hidden;margin-top:6px}.chbar i{display:block;height:100%;background:var(--brand,#ff5a1f)}' +
    '.chmed{display:inline-grid;place-items:center;border-radius:50%;color:#fff;font-weight:800;font-size:12px;flex:0 0 auto}' +
    '.chtiers{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center}.chtiers .chmed{width:34px;height:34px;margin:0 auto 4px}.chtiers b{display:block;font-size:12px}.chtiers small{color:var(--muted);font-size:11px}.chtiers div:not(.on){opacity:.6}' +
    '.chbig{margin:14px 0 6px;font-size:16px}.chbig b{font-size:30px}' +
    '.lbrow{display:flex;align-items:center;gap:10px;padding:8px 6px;border-top:1px solid var(--line,#eee)}.lbrow:first-child{border-top:0}.lbrow>b{width:24px;text-align:right;color:var(--muted)}.lbrow small{display:block;color:var(--muted);font-size:12px}.lbrow.me{background:var(--ember-soft);border-radius:10px}';
  document.head.appendChild(st);
})();
