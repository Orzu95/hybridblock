'use strict';
/* ======================= WORKOUTS ON DEMAND (Nov. 2026) =======================
   #ondemand: Sammlungen (Ohne Gerät, Kurzhanteln, Band, Kurz), Filter Gerät/Dauer, eigene Workouts.
   Vorschlag „Für dich“: fehlendes Wochenvolumen pro Muskel (geplant − erledigt), Schwerpunkt-Muskeln, Phase (Deload = lockerer),
   Muskeln der Einheit von morgen werden ausgespart (48-h-Regel).
   Geleiteter Modus: Vollbild-Timer pro Übung und Pause, Ansage, Vorschau, Pause/Zurück/Weiter; Abschluss → Aktivität „kraft“
   mit Sätzen (1 Runde = 1 Satz), zählt damit ins Wochenvolumen.
   Workout: {id, name, coll, eq, rounds, work, rest, items:[{ex, sec}]} · eigene in S.odSaved, Verlauf in Aktivitäten (src 'ondemand'). */
const OD_POOL = {
  bw: ['bw_squat', 'lat_lunge', 'lunge_drop', 'bw_bridge', 'ham_bridge', 'squat_jump', 'pushup', 'incl_pushup', 'knee_pushup', 'pp_pushup', 'bench_dip', 'plank', 'side_plank', 'dead_bug', 'rev_crunch', 'pike_raise'],
  db: ['rev_lunge', 'walk_lunge', 'db_rdl_b', 'db_row', 'db_ohp', 'db_curl', 'db_oh_ext', 'db_kick', 'db_clean_press', 'db_snatch'],
  band: ['band_press', 'band_curl', 'band_abd', 'band_leg_raise', 'band_fin', 'bridge_march']
};
/* „Band“ ist im Wörterbuch schon das Kürzel fürs Laufband (EN „Tread“, RU „Дорожка“), deshalb hier das volle Wort */
const OD_EQ = () => ({ bw: $t('Ohne Gerät'), db: $t('Kurzhanteln'), band: $t('Widerstandsband') });
const T_ = (id, name, coll, eq, rounds, work, rest, exs) => ({ id, name, coll, eq, rounds, work, rest, items: exs.map(ex => ({ ex })) });
const OD_TPL = () => [
  T_('od_hotel20', $t('Hotelzimmer Ganzkörper'), 'home', ['bw'], 3, 40, 20, ['bw_squat', 'pushup', 'lat_lunge', 'bw_bridge', 'plank', 'dead_bug']),
  T_('od_push15', $t('Oberkörper ohne Gerät'), 'home', ['bw'], 3, 40, 20, ['pushup', 'pp_pushup', 'bench_dip', 'incl_pushup', 'side_plank']),
  T_('od_legs15', $t('Beine und Po ohne Gerät'), 'home', ['bw'], 3, 45, 15, ['bw_squat', 'lunge_drop', 'ham_bridge', 'lat_lunge', 'bw_bridge']),
  T_('od_core10', $t('Rumpf in 10 Minuten'), 'quick', ['bw'], 2, 40, 20, ['plank', 'dead_bug', 'side_plank', 'rev_crunch', 'pike_raise']),
  T_('od_hiit12', $t('Kurzes HIIT'), 'quick', ['bw'], 4, 30, 15, ['squat_jump', 'knee_pushup', 'lunge_drop', 'rev_crunch']),
  T_('od_db30', $t('Kurzhantel Ganzkörper'), 'db', ['db'], 3, 45, 20, ['rev_lunge', 'db_row', 'db_ohp', 'db_rdl_b', 'db_curl', 'db_oh_ext']),
  T_('od_dbpow', $t('Kurzhantel Power'), 'db', ['db', 'bw'], 3, 35, 25, ['db_clean_press', 'walk_lunge', 'db_snatch', 'pushup']),
  T_('od_band20', $t('Band-Workout unterwegs'), 'band', ['band', 'bw'], 3, 40, 20, ['band_press', 'bw_squat', 'band_curl', 'bridge_march', 'band_abd', 'band_leg_raise'])
];
const OD_COLL = () => [
  ['home', $t('Hotel und Zuhause'), $t('Ohne Gerät, wenig Platz')],
  ['quick', $t('Kurz und knackig'), $t('Unter 15 Minuten')],
  ['db', $t('Mit Kurzhanteln'), $t('Ein Paar Kurzhanteln reicht')],
  ['band', $t('Mit Band'), $t('Passt in jeden Koffer')]
];
const odMin = t => Math.round((t.rounds * t.items.length * (t.work + t.rest)) / 60);
const odEx = id => (LIB[id] ? $t(LIB[id].name) : id);
const OD = { eq: null, dur: 0, sug: { min: 20, eq: 'bw' } };

/* ---------- Schritt 4: Vorschlag ---------- */
function odTomorrowMuscles() {
  const out = new Set();
  try {
    const tm = addDays(today(), 1);
    const w = curWeek();
    [w, w + 1].forEach(x => {
      if (x > NW()) return;
      (wkPlan(x).items || []).forEach(it => {
        if (it.date !== tm || isCardio(it.k)) return;
        planFor(x, it.k).forEach(p => {
          const m = (LIB[p.ex] || {}).muscles || {};
          Object.keys(m).forEach(k => m[k] >= 0.75 && out.add(k));
        });
      });
    });
  } catch (e) {}
  return out;
}
function odNeeds() {
  const w = curWeek();
  let plan = {},
    done = {};
  try {
    plan = plannedVolume(w);
    done = weekVolume(w);
  } catch (e) {}
  const prio = typeof prioMuscles === 'function' ? prioMuscles() : [];
  const need = {};
  Object.keys(MUSCLES).forEach(m => {
    need[m] = Math.max(0, (plan[m] || 0) - (done[m] || 0));
    if (prio.includes(m)) need[m] += 2;
  });
  return { need, prio, miss: Object.fromEntries(Object.keys(MUSCLES).map(m => [m, Math.max(0, Math.round((plan[m] || 0) - (done[m] || 0)))])) };
}
function odSuggest(min, eq) {
  const { need, miss, prio } = odNeeds();
  const avoid = odTomorrowMuscles();
  const ph = typeof phase === 'function' ? phase(curWeek()) : '';
  const dl = ph === 'dl' || ph === 'test';
  let pool = [...new Set([...(OD_POOL[eq] || []), ...(eq !== 'bw' ? OD_POOL.bw : [])])].filter(id => LIB[id]);
  const hard = id => Object.entries(LIB[id].muscles || {}).some(([k, v]) => v >= 0.75 && avoid.has(k));
  const free = pool.filter(id => !hard(id));
  if (free.length >= 3) pool = free;
  const work = 40,
    rest = 20;
  const rounds = dl ? 2 : min <= 12 ? 2 : 3;
  let n = Math.max(3, Math.min(8, Math.round((min * 60) / (rounds * (work + rest)))));
  const left = Object.assign({}, need);
  const pick = [];
  const score = id => {
    const m = LIB[id].muscles || {};
    let s = 0;
    for (const k in m) s += m[k] * (left[k] || 0) - (avoid.has(k) ? 6 * m[k] : 0);
    if (OD_POOL[eq] && OD_POOL[eq].includes(id)) s += 0.3;
    return s;
  };
  while (pick.length < n) {
    const best = pool.filter(id => !pick.includes(id)).sort((a, b) => score(b) - score(a))[0];
    if (!best) break;
    pick.push(best);
    const m = LIB[best].muscles || {};
    for (const k in m) left[k] = Math.max(0, (left[k] || 0) - m[k] * rounds);
  }
  const t = T_('od_sug', $t('Für dich zusammengestellt'), 'sug', [eq], rounds, work, rest, pick);
  /* Begründung */
  const top = Object.keys(miss)
    .filter(m => miss[m] > 0 && !avoid.has(m))
    .sort((a, b) => miss[b] - miss[a])
    .slice(0, 3);
  const why = [];
  if (top.length) why.push($t('Diese Woche fehlen noch:') + ' ' + top.map(m => MUSCLES[m] + ' ' + $tf('{n} Sätze', { n: miss[m] })).join(', ') + '.');
  else why.push($t('Dein Wochenvolumen ist erreicht, das hier ist ein lockerer Zusatz.'));
  if (prio.length) why.push($t('Schwerpunkt:') + ' ' + prio.map(m => MUSCLES[m]).join(', ') + '.');
  if (avoid.size) why.push($t('Ausgespart, weil morgen belastet:') + ' ' + [...avoid].map(m => MUSCLES[m]).join(', ') + '.');
  if (dl) why.push($t('Deload-Woche: nur 2 Runden, locker bleiben.'));
  t.why = why;
  return t;
}

/* ---------- Ansicht ---------- */
function odAll() {
  return [...OD_TPL(), ...(S.odSaved || [])];
}
function odFind(id) {
  if (id === 'od_sug') return OD.sugT || odSuggest(OD.sug.min, OD.sug.eq);
  return odAll().find(t => t.id === id);
}
function odTile(t) {
  return (
    '<button class="odt" data-act="odOpen" data-id="' +
    esc(t.id) +
    '" type="button"><span class="odt-ic">' +
    odIcon(t) +
    '</span><span class="grow"><b>' +
    esc(t.name) +
    '</b><small>' +
    $tf('{n} Übungen', { n: t.items.length }) +
    ' · ' +
    $tf('{n} min', { n: odMin(t) }) +
    ' · ' +
    t.eq.map(e => OD_EQ()[e]).join(', ') +
    '</small></span>›</button>'
  );
}
function odIcon(t) {
  const c = { home: '#ff5a1f', quick: '#6a5cff', db: '#0a84c6', band: '#1f9d55', sug: '#ff5a1f', own: '#5b6b80' }[t.coll] || '#5b6b80';
  return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round"><path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/></svg>';
}
function odFilterOk(t) {
  if (OD.eq && !t.eq.includes(OD.eq)) return false;
  const m = odMin(t);
  if (OD.dur === 1 && m > 15) return false;
  if (OD.dur === 2 && (m <= 15 || m > 30)) return false;
  if (OD.dur === 3 && m <= 30) return false;
  return true;
}
function viewOnDemand(arg) {
  if (arg) return odDetail(arg);
  const sug = (OD.sugT = odSuggest(OD.sug.min, OD.sug.eq));
  const chip = (act, v, cur, l) => '<button class="btn sm ' + (cur ? 'dark' : 'fog') + '" data-act="' + act + '" data-v="' + v + '" type="button">' + l + '</button>';
  const eqChips = Object.entries(OD_EQ()).map(([k, l]) => chip('odSugEq', k, OD.sug.eq === k, l)).join('');
  const minChips = [10, 20, 30].map(m => chip('odSugMin', m, OD.sug.min === m, m + ' ' + $t('min'))).join('');
  const own = (S.odSaved || []).filter(odFilterOk);
  return (
    '<div class="stack"><div class="row" style="align-items:center;gap:10px"><a class="btn sm fog" href="#training">‹</a><h1 style="margin:0">' +
    $t('Workouts on Demand') +
    '</h1></div>' +
    '<div class="card odsug"><h2 style="margin:0 0 4px">' +
    $t('Für dich vorgeschlagen') +
    '</h2><p class="small muted" style="margin:0 0 10px">' +
    $t('Passend zu deinem Wochenvolumen, Schwerpunkt und deiner Phase.') +
    '</p><div class="row" style="gap:6px;flex-wrap:wrap">' +
    eqChips +
    '</div><div class="row" style="gap:6px;margin-top:6px">' +
    minChips +
    '</div>' +
    '<ul class="odwhy">' +
    sug.why.map(x => '<li>' + esc(x) + '</li>').join('') +
    '</ul>' +
    '<p class="small" style="margin:8px 0">' +
    sug.items.map(i => esc(odEx(i.ex))).join(' · ') +
    '</p><div class="row" style="gap:8px"><button class="btn" data-act="odStart" data-id="od_sug" type="button">' +
    $tf('Starten · {n} min', { n: odMin(sug) }) +
    '</button><button class="btn fog" data-act="odKeep" type="button">' +
    $t('Merken') +
    '</button></div></div>' +
    '<div class="row" style="gap:6px;flex-wrap:wrap">' +
    chip('odEq', '', !OD.eq, $t('Alle')) +
    Object.entries(OD_EQ()).map(([k, l]) => chip('odEq', k, OD.eq === k, l)).join('') +
    '</div><div class="row" style="gap:6px;flex-wrap:wrap">' +
    [[0, $t('Jede Dauer')], [1, '≤ 15 ' + $t('min')], [2, '15–30 ' + $t('min')], [3, '> 30 ' + $t('min')]].map(([v, l]) => chip('odDur', v, OD.dur === v, l)).join('') +
    '</div>' +
    (own.length ? '<div class="card"><h2>' + $t('Meine Workouts') + '</h2><div class="odlist">' + own.map(odTile).join('') + '</div></div>' : '') +
    OD_COLL()
      .map(([c, n, sub]) => {
        const l = OD_TPL().filter(t => t.coll === c && odFilterOk(t));
        if (!l.length) return '';
        return '<div class="card"><h2 style="margin-bottom:2px">' + n + '</h2><p class="small muted" style="margin:0 0 8px">' + sub + '</p><div class="odlist">' + l.map(odTile).join('') + '</div></div>';
      })
      .join('') +
    '<button class="btn fog" data-act="odNew" type="button">+ ' +
    $t('Eigenes Workout') +
    '</button></div>'
  );
}
function odDetail(id) {
  const t = odFind(id);
  if (!t) return '<p>' + $t('Workout nicht gefunden.') + '</p>';
  const own = (S.odSaved || []).some(x => x.id === t.id);
  return (
    '<div class="stack"><div class="row" style="align-items:center;gap:10px"><a class="btn sm fog" href="#ondemand">‹</a><h1 style="margin:0">' +
    esc(t.name) +
    '</h1></div><div class="card"><p class="small muted" style="margin:0 0 8px">' +
    $tf('{r} Runden · {w} s Belastung · {p} s Pause · ca. {n} min', { r: t.rounds, w: t.work, p: t.rest, n: odMin(t) }) +
    '</p>' +
    t.items
      .map(
        (i, n) =>
          '<div class="odrow"><b>' +
          (n + 1) +
          '</b><span class="grow">' +
          esc(odEx(i.ex)) +
          ((cuesFor(i.ex) || [])[0] ? '<small>' + esc(cuesFor(i.ex)[0]) + '</small>' : '') +
          '</span><button class="btn sm fog" data-act="exInfo" data-ex="' +
          i.ex +
          '" type="button">i</button></div>'
      )
      .join('') +
    '</div><button class="btn" data-act="odStart" data-id="' +
    esc(t.id) +
    '" type="button">' +
    $t('Geleitet starten') +
    '</button>' +
    (own ? '<button class="btn fog" data-act="odEdit" data-id="' + esc(t.id) + '" type="button">' + $t('Bearbeiten') + '</button>' : '') +
    '</div>'
  );
}

/* ---------- eigenes Workout ---------- */
function odEditSheet(id) {
  const t = (S.odSaved || []).find(x => x.id === id) || { id: '', name: '', rounds: 3, work: 40, rest: 20, items: [] };
  OD.edit = { id: t.id, name: t.name, rounds: t.rounds, work: t.work, rest: t.rest, sel: t.items.map(i => i.ex) };
  odEditRender();
}
function odEditRender() {
  const e = OD.edit;
  const all = [...OD_POOL.bw, ...OD_POOL.db, ...OD_POOL.band].filter(id => LIB[id]);
  const num = (k, l, min, max, step) =>
    '<label class="small">' + l + '<input class="inp" type="number" inputmode="numeric" min="' + min + '" max="' + max + '" step="' + step + '" data-odf="' + k + '" value="' + e[k] + '"></label>';
  openSheet(
    sheetHead($t('Eigenes Workout')) +
      '<input class="inp" data-odf="name" placeholder="' +
      $t('Name') +
      '" value="' +
      esc(e.name) +
      '"><div class="row" style="gap:8px;margin-top:8px">' +
      num('rounds', $t('Runden'), 1, 8, 1) +
      num('work', $t('Belastung (s)'), 10, 180, 5) +
      num('rest', $t('Pause (s)'), 0, 180, 5) +
      '</div><p class="small muted" style="margin:10px 0 6px">' +
      $t('Übungen in der Reihenfolge antippen:') +
      '</p><div class="row" style="gap:6px;flex-wrap:wrap">' +
      all
        .map(id => {
          const i = e.sel.indexOf(id);
          return '<button class="btn sm ' + (i >= 0 ? 'dark' : 'fog') + '" data-act="odPick" data-ex="' + id + '" type="button">' + (i >= 0 ? i + 1 + '. ' : '') + esc(odEx(id)) + '</button>';
        })
        .join('') +
      '</div><div class="row" style="gap:8px;margin-top:12px"><button class="btn" data-act="odSave" type="button">' +
      $t('Speichern') +
      '</button>' +
      (e.id ? '<button class="btn fog" data-act="odDel" type="button">' + $t('Löschen') + '</button>' : '') +
      '</div>'
  );
}
function odEqOf(items) {
  const eq = new Set();
  items.forEach(i => Object.keys(OD_POOL).forEach(k => OD_POOL[k].includes(i.ex) && eq.add(k)));
  return eq.size ? [...eq] : ['bw'];
}

/* ---------- Schritt 5: geleiteter Modus ---------- */
function odSay(t) {
  if (OD.mute) return;
  try {
    if (typeof say === 'function' && (S.settings.tr || {}).voice !== false) return say(t);
    if (window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = { de: 'de-DE', en: 'en-US', ru: 'ru-RU' }[LANG] || 'de-DE';
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    }
  } catch (e) {}
}
function odSteps(t) {
  const st = [{ k: 'prep', sec: 10, i: 0, r: 1 }];
  for (let r = 1; r <= t.rounds; r++)
    t.items.forEach((it, i) => {
      st.push({ k: 'work', sec: it.sec || t.work, i, r });
      const last = r === t.rounds && i === t.items.length - 1;
      if (!last && t.rest) st.push({ k: 'rest', sec: t.rest, i: i + 1 < t.items.length ? i + 1 : 0, r: i + 1 < t.items.length ? r : r + 1 });
    });
  return st;
}
function odStart(id) {
  const t = JSON.parse(JSON.stringify(odFind(id)));
  if (!t || !t.items.length) return;
  OD.run = { t, steps: odSteps(t), n: 0, end: Date.now() + 10000, paused: 0, t0: Date.now(), doneRounds: {} };
  let el = document.getElementById('odrun');
  if (!el) {
    el = document.createElement('div');
    el.id = 'odrun';
    document.body.appendChild(el);
  }
  el.hidden = false;
  document.body.classList.add('odon');
  try {
    navigator.wakeLock && navigator.wakeLock.request('screen').then(l => (OD.lock = l)).catch(() => {});
  } catch (e) {}
  odSay($t('Gleich geht es los mit') + ' ' + odEx(t.items[0].ex));
  odPaint();
  clearInterval(OD.iv);
  OD.iv = setInterval(odTick, 250);
}
function odCur() {
  const R = OD.run;
  return R && R.steps[R.n];
}
function odTick() {
  const R = OD.run;
  if (!R || R.paused) return;
  const left = Math.ceil((R.end - Date.now()) / 1000);
  if (left <= 3 && left > 0 && R.beep !== left) {
    R.beep = left;
    try {
      navigator.vibrate && navigator.vibrate(60);
    } catch (e) {}
  }
  if (left <= 0) return odGo(1);
  const el = document.getElementById('odsec');
  if (el) el.textContent = left;
  const bar = document.getElementById('odbar');
  if (bar) bar.style.width = Math.round(100 * (1 - (R.end - Date.now()) / 1000 / odCur().sec)) + '%';
}
function odGo(d) {
  const R = OD.run;
  const cur = odCur();
  if (d > 0 && cur && cur.k === 'work') R.doneRounds[cur.i + '_' + cur.r] = 1;
  R.n = Math.max(0, R.n + d);
  if (R.n >= R.steps.length) return odFinish();
  const s = odCur();
  R.end = Date.now() + s.sec * 1000;
  R.beep = 0;
  if (R.paused) R.paused = Date.now();
  const nm = odEx(R.t.items[s.i].ex);
  if (s.k === 'work') odSay(nm + '. ' + $tf('{n} Sekunden', { n: s.sec }));
  else if (s.k === 'rest') odSay($t('Pause. Als Nächstes') + ' ' + nm);
  odPaint();
}
function odPaint() {
  const R = OD.run,
    el = document.getElementById('odrun');
  if (!R || !el) return;
  const s = odCur(),
    t = R.t,
    it = t.items[s.i];
  const left = Math.max(0, Math.ceil((R.end - (R.paused || Date.now())) / 1000));
  const lab = s.k === 'work' ? $t('Los') : s.k === 'rest' ? $t('Pause') : $t('Mach dich bereit');
  const nxt = R.steps.slice(R.n + 1).find(x => x.k === 'work');
  const cue = cuesFor(it.ex) || [];
  el.className = 'odrun od-' + s.k;
  el.innerHTML =
    '<div class="odr-top"><span>' +
    $tf('Runde {r} von {n}', { r: s.r, n: t.rounds }) +
    '</span><button class="btn sm fog" data-act="odStop" type="button">✕</button></div>' +
    '<div class="odr-mid"><p class="odr-lab">' +
    lab +
    '</p><p class="odr-ex">' +
    esc(odEx(it.ex)) +
    '</p><p id="odsec" class="odr-sec">' +
    left +
    '</p><div class="odr-bar"><i id="odbar"></i></div>' +
    (cue.length ? '<ul class="odr-cue">' + cue.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul>' : '') +
    '</div><div class="odr-bot">' +
    (nxt ? '<p class="small">' + $t('Danach:') + ' <b>' + esc(odEx(t.items[nxt.i].ex)) + '</b></p>' : '<p class="small">' + $t('Letzte Übung') + '</p>') +
    '<div class="row" style="gap:10px;justify-content:center"><button class="btn fog" data-act="odPrev" type="button">‹</button><button class="btn" data-act="odPause" type="button">' +
    (R.paused ? $t('Weiter') : $t('Pause')) +
    '</button><button class="btn fog" data-act="odNext" type="button">›</button><button class="btn fog" data-act="odMute" type="button">' +
    (OD.mute ? '🔇' : '🔊') +
    '</button></div></div>';
}
function odClose() {
  clearInterval(OD.iv);
  const el = document.getElementById('odrun');
  if (el) el.hidden = true;
  document.body.classList.remove('odon');
  try {
    OD.lock && OD.lock.release();
  } catch (e) {}
  OD.lock = null;
}
function odFinish() {
  const R = OD.run;
  clearInterval(OD.iv);
  const sets = {};
  Object.keys(R.doneRounds).forEach(k => {
    const i = +k.split('_')[0];
    sets[i] = (sets[i] || 0) + 1;
  });
  const n = Object.values(sets).reduce((a, b) => a + b, 0);
  const min = Math.max(1, Math.round((Date.now() - R.t0) / 60000));
  R.sum = { sets, min };
  odSay($t('Geschafft. Starke Arbeit.'));
  document.getElementById('odrun').innerHTML =
    '<div class="odr-mid"><p class="odr-lab">' +
    $t('Geschafft') +
    '</p><p class="odr-ex">' +
    esc(R.t.name) +
    '</p><p class="small">' +
    $tf('{m} min · {n} Sätze', { m: min, n }) +
    '</p><label class="small" style="display:block;margin-top:16px">' +
    $t('Wie hart war es? (0–10)') +
    '<input id="odrpe" class="inp" type="number" inputmode="numeric" min="0" max="10" style="max-width:100px;margin:6px auto;display:block;text-align:center"></label></div><div class="odr-bot"><div class="row" style="gap:10px;justify-content:center"><button class="btn" data-act="odLog" type="button">' +
    $t('Eintragen') +
    '</button><button class="btn fog" data-act="odStop" type="button">' +
    $t('Nicht eintragen') +
    '</button></div></div>';
}
function odLog() {
  const R = OD.run;
  if (!R || !R.sum) return;
  const a = newActivity('kraft');
  a.src = 'ondemand';
  a.title = R.t.name;
  a.dur = R.sum.min;
  const rpe = +(document.getElementById('odrpe') || {}).value;
  if (rpe >= 0 && rpe <= 10 && (document.getElementById('odrpe') || {}).value !== '') a.rpe = rpe;
  a.exercises = Object.entries(R.sum.sets).map(([i, n]) => ({ ex: R.t.items[+i].ex, sets: Array.from({ length: n }, () => ({ w: null, r: null, done: true })) }));
  save();
  OD.run = null;
  odClose();
  toast($t('Workout eingetragen'));
  render();
}

/* Einstieg auf der Training-Seite */
hbWrap('viewTraining', 'ondemand', function (__next) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  const card =
    '<a class="card odentry" href="#ondemand"><span class="odt-ic">' +
    odIcon({ coll: 'home' }) +
    '</span><span class="grow"><b>' +
    $t('Workouts on Demand') +
    '</b><small>' +
    $t('Schnell zuhause oder im Hotel, komplett geleitet') +
    '</small></span>›</a>';
  /* weiter oben: direkt als erste Karte (Wunsch Orzu 01.12.) */
  const lg = h.indexOf('class="legend"');
  const j = lg >= 0 ? h.indexOf('<div class="card', lg) : -1;
  if (j >= 0) return h.slice(0, j) + card + h.slice(j);
  const i = h.lastIndexOf('</div>');
  return i < 0 ? h + card : h.slice(0, i) + card + h.slice(i);
});

document.addEventListener('input', e => {
  const f = e.target.dataset && e.target.dataset.odf;
  if (!f || !OD.edit) return;
  OD.edit[f] = f === 'name' ? e.target.value : +e.target.value;
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (!/^od/.test(a)) return;
  if (a === 'odOpen') location.hash = '#ondemand/' + b.dataset.id;
  else if (a === 'odSugEq') (OD.sug.eq = b.dataset.v), render();
  else if (a === 'odSugMin') (OD.sug.min = +b.dataset.v), render();
  else if (a === 'odEq') (OD.eq = b.dataset.v || null), render();
  else if (a === 'odDur') (OD.dur = +b.dataset.v), render();
  else if (a === 'odStart') odStart(b.dataset.id);
  else if (a === 'odKeep') {
    const t = JSON.parse(JSON.stringify(OD.sugT));
    t.id = 'odu_' + uid();
    t.coll = 'own';
    t.name = $t('Mein Vorschlag') + ' ' + new Date().toLocaleDateString(LANG);
    delete t.why;
    S.odSaved = [...(S.odSaved || []), t];
    save();
    toast($t('Gemerkt unter „Meine Workouts“'));
    render();
  } else if (a === 'odNew') odEditSheet('');
  else if (a === 'odEdit') odEditSheet(b.dataset.id);
  else if (a === 'odPick') {
    const s = OD.edit.sel,
      i = s.indexOf(b.dataset.ex);
    if (i >= 0) s.splice(i, 1);
    else s.push(b.dataset.ex);
    odEditRender();
  } else if (a === 'odSave') {
    const e2 = OD.edit;
    if (!e2.sel.length) return toast($t('Bitte mindestens eine Übung wählen'));
    const items = e2.sel.map(ex => ({ ex }));
    const t = { id: e2.id || 'odu_' + uid(), name: e2.name || $t('Mein Workout'), coll: 'own', eq: odEqOf(items), rounds: Math.max(1, e2.rounds || 3), work: Math.max(10, e2.work || 40), rest: Math.max(0, e2.rest || 0), items };
    S.odSaved = [...(S.odSaved || []).filter(x => x.id !== t.id), t];
    save();
    closeSheet();
    render();
  } else if (a === 'odDel') {
    S.odSaved = (S.odSaved || []).filter(x => x.id !== OD.edit.id);
    save();
    closeSheet();
    location.hash = '#ondemand';
  } else if (a === 'odPause') {
    const R = OD.run;
    if (R.paused) {
      R.end += Date.now() - R.paused;
      R.paused = 0;
    } else R.paused = Date.now();
    odPaint();
  } else if (a === 'odNext') odGo(1);
  else if (a === 'odPrev') odGo(-1);
  else if (a === 'odMute') (OD.mute = !OD.mute), odPaint();
  else if (a === 'odStop') {
    OD.run = null;
    odClose();
  } else if (a === 'odLog') odLog();
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.odlist{display:flex;flex-direction:column;gap:8px}.odt,.odentry{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:var(--fog,#f3f3f3);border:0;border-radius:14px;padding:12px;font:inherit;color:inherit;text-decoration:none;cursor:pointer}.odentry{background:var(--paper)}' +
    '.odt b,.odentry b{display:block}.odt small,.odentry small{color:var(--muted);font-size:13px}.odt-ic{width:40px;height:40px;border-radius:12px;background:var(--paper);display:grid;place-items:center;flex:0 0 40px}' +
    '.odwhy{margin:10px 0 0;padding-left:18px;font-size:14px}.odrow{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line,#eee)}.odrow:first-of-type{border-top:0}.odrow small{display:block;color:var(--muted)}' +
    '#odrun{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;justify-content:space-between;padding:max(16px,env(safe-area-inset-top)) 20px max(20px,env(safe-area-inset-bottom));background:#111;color:#fff;text-align:center}#odrun[hidden]{display:none}' +
    '#odrun.od-work{background:var(--ember)}#odrun.od-rest{background:#1d3b5a}#odrun .btn.fog{background:rgba(255,255,255,.18);color:#fff}#odrun .btn:not(.fog){background:#fff;color:#111}' +
    '.odr-top{display:flex;justify-content:space-between;align-items:center;font-weight:700}.odr-lab{margin:0;font-size:18px;font-weight:700;opacity:.85}.odr-ex{margin:6px 0 0;font-size:28px;font-weight:800;line-height:1.15}' +
    '.odr-sec{margin:10px 0;font-size:min(32vw,180px);line-height:1;font-weight:800;font-variant-numeric:tabular-nums}.odr-bar{height:6px;background:rgba(255,255,255,.25);border-radius:3px;overflow:hidden;max-width:420px;margin:0 auto}.odr-bar i{display:block;height:100%;width:0;background:#fff}' +
    '.odr-cue{list-style:none;padding:0;margin:16px auto 0;max-width:420px;font-size:15px;opacity:.9}.odr-cue li{margin:4px 0}.odr-bot .small{margin:0 0 12px;opacity:.9}body.odon{overflow:hidden}';
  document.head.appendChild(st);
})();
