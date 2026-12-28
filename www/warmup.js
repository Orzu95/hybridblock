/* Hybridblock – angeleitetes Warm-up, auf die Einheit zugeschnitten (Wunsch 17.12.2026, Daten in warmup-data.js)
   • Plan-Einheit: Typ aus den Übungen (Kniebeuge-, Kreuzheben-, Drück-, Zieh-, Ganzkörper-Tag) bzw. der Ausdauer-Einheit
     (lockerer Lauf, Intervalle, Sprint, Rad, Hybrid). Am Beintag also kein Oberkörper-Aufwärmen.
   • Freies Training: allgemein (5/10 Min.), Ganzkörper, Ober-/Unterkörper, Lauf/Rad oder nur ein Körperteil-Fokus.
   • Ablauf nach RAMP (Erwärmen → Mobilisieren → Aktivieren → Potenzieren), Zeitvarianten 5/8/12/15 Min.,
     Regeln: früh am Morgen, kalt draußen, niedrige Bereitschaft, Knie/unterer Rücken in der Körperkarte, kein Band/keine Stange.
   • Player: Timer bzw. Wiederholungen, Seitenwechsel-Signal, Zurück/Überspringen/Pause, „Schmerz?“ bricht mit Hinweis ab.
   • Kraft: am Ende die Aufwärmsätze der ersten Hauptübung (Prozent vom Arbeitsgewicht nach WU_CFG.ramp_up_sets_rules). */
'use strict';
const WU_LANG = () => (typeof LANG !== 'undefined' && WU_EX.wup_light_jog.i18n[LANG] ? LANG : 'de');
const wuTx = id => {
  const e = WU_EX[id] || (typeof MOB_EX !== 'undefined' && MOB_EX[id]);
  return (e && (e.i18n[WU_LANG()] || e.i18n.de)) || { name: id, cue: '' };
};
const wuMsg = key => {
  const m = WU_CFG.ui_messages[key];
  return m ? m[WU_LANG()] || m.de : '';
};
const WU_TPL_TXT = {
  lower_knee_dominant: 'Kniebeuge-Tag',
  lower_hip_dominant: 'Kreuzheben-Tag',
  upper_push: 'Oberkörper Drücken',
  upper_pull: 'Oberkörper Ziehen',
  full_body: 'Ganzkörper',
  run_easy: 'Lockerer Lauf',
  run_intervals: 'Lauf-Intervalle',
  sprint_plyo: 'Sprint und Sprünge',
  cycling: 'Rad',
  hybrid_competition: 'Hybrid / Wettkampf',
  general_5m: 'Allgemein kurz',
  general_10m: 'Allgemein'
};
const WU_MOD_TXT = { shoulder: 'Schulter', hip: 'Hüfte', ankle: 'Sprunggelenk', spine: 'Wirbelsäule' };
const WU_REG_TXT = {
  ankle: 'Sprunggelenk',
  knee: 'Knie',
  hip: 'Hüfte',
  thoracic: 'Brustwirbelsäule',
  core: 'Rumpf',
  shoulder: 'Schulter',
  scapula: 'Schulterblatt',
  elbow: 'Ellbogen',
  hamstrings: 'Oberschenkel hinten',
  calves: 'Waden',
  foot: 'Fuß',
  lumbar: 'Lendenwirbelsäule',
  full_body: 'Ganzkörper',
  lower_body: 'Beine',
  upper_body: 'Oberkörper',
  cardio: 'Kreislauf',
  achilles: 'Achillessehne'
};
const WU_PH_TXT = { raise: 'Erwärmen', mobilise: 'Mobilisieren', activate: 'Aktivieren', potentiate: 'Potenzieren' };
const WU_PH_ORDER = ['raise', 'mobilise', 'activate', 'potentiate'];

/* ---------- Einheitstyp erkennen ---------- */
function wuKindFromEx(list) {
  const m = {};
  list.forEach(x => {
    const e = LIB[x.ex];
    if (!e || !e.muscles || e.cardio) return;
    for (const k in e.muscles) m[k] = (m[k] || 0) + e.muscles[k] * (x.sets || 1);
  });
  const g = k => m[k] || 0;
  const lower = g('q') + g('g') + g('h') + g('c') * 0.5,
    push = g('ch') + g('t') + g('fd'),
    pull = g('b') + g('bi') + g('rd'),
    upper = push + pull + g('sd');
  if (!lower && !upper) return 'general_10m';
  const lo = lower / (lower + upper || 1);
  if (lo >= 0.65) return g('q') >= g('h') + g('g') * 0.5 ? 'lower_knee_dominant' : 'lower_hip_dominant';
  if (lo <= 0.35) return push >= pull ? 'upper_push' : 'upper_pull';
  return 'full_body';
}
function wuKind(w, k) {
  const d = SESS[k];
  if (!d) return 'general_10m';
  const txt = ((d.title || '') + ' ' + (d.sub || '')).toLowerCase();
  if (/hyrox|hybrid|simulation|wettkampf|station/.test(txt)) return 'hybrid_competition';
  if (d.kind !== 'gym') {
    let sp = {};
    try {
      sp = cardioSpec(w, k) || {};
    } catch (e) {}
    const t = (txt + ' ' + (sp.title || '')).toLowerCase();
    const bike = !sp.run && /rad|bike|ergo|cycl|spin|вело/.test(t);
    if (sp.mode === 'int' && sp.dur && sp.dur <= 0.5 && !bike) return 'sprint_plyo';
    if (bike) return 'cycling';
    if (!sp.run && d.kind === 'z2' && /rad|bike|ergo/.test(t)) return 'cycling';
    return sp.mode === 'int' || d.kind === 'hiit' ? 'run_intervals' : 'run_easy';
  }
  return wuKindFromEx(
    planFor(w, k)
      .filter(p => p.sets)
      .map(p => ({ ex: actualEx(w, k, p), sets: p.sets }))
  );
}
function wuKindFree(a) {
  const l = ((a && a.exercises) || []).map(e => ({ ex: e.ex, sets: (e.sets || []).length || 3 }));
  return l.length ? wuKindFromEx(l) : null;
}

/* ---------- Programm bauen ---------- */
function wuBuild(key, o) {
  o = o || {};
  const tpl = WU_CFG.session_templates[key] || WU_CFG.session_templates.general_10m;
  const st = S.settings || {};
  let preset = +(o.preset || st.wuPreset || tpl.default_preset_min);
  if (!WU_CFG.time_presets[preset]) preset = tpl.default_preset_min;
  const P = WU_CFG.time_presets[preset];
  const notes = [];
  let ids = o.modOnly ? ['wup_jumping_jacks'] : tpl.steps.filter(s => s.priority <= P.max_priority).map(s => s.exercise_id);
  let addRaise = 0;
  /* Regeln */
  const hour = new Date().getHours();
  if (hour < 10 && !o.noMorning) {
    addRaise += 120;
    const iR = ids.findIndex(id => (WU_EX[id] || {}).phase !== 'raise');
    ['wup_bird_dog', 'wup_cat_cow'].forEach(id => {
      if (!ids.includes(id) && preset > 5) ids.splice(iR < 0 ? ids.length : iR, 0, id);
    });
    notes.push('morning');
  }
  if (o.cold || st.wuCold) {
    addRaise += 180;
    notes.push(wuMsg('cold_layers_hint'));
  }
  let low = false;
  try {
    const r = dailyReadiness(today());
    low = !!(r && (r.level === 'red' || (r.score != null && r.score < 45)));
  } catch (e) {}
  if (low) notes.push('low');
  const pain = ((st.q || {}).pain) || {};
  const swap = (rule, reg) => {
    if (!pain[reg]) return;
    const R = WU_CFG.adaptation_rules.find(x => x.id === rule);
    if (!R) return;
    ids = ids.map(id => R.then.replace_exercises[id] || id);
    notes.push(wuMsg('pain_free_rom_hint'));
  };
  swap('rule_knee_mild_discomfort', 'knee');
  swap('rule_lower_back_mild_discomfort', 'lowback');
  /* Körperteil-Modul vor dem Potenzieren einschieben */
  if (o.mod && WU_CFG.body_part_modules[o.mod]) {
    const mod = WU_CFG.body_part_modules[o.mod];
    const iP = ids.findIndex(id => (WU_EX[id] || {}).phase === 'potentiate');
    ids.splice(iP < 0 ? ids.length : iP, 0, ...mod);
  }
  /* Ausrüstung: kein Band / keine Stange → Ersatz */
  ids = ids.map(id => {
    let e = WU_EX[id],
      n = 0;
    while (e && n++ < 4 && ((e.equipment === 'band' && st.wuNoBand) || (e.equipment === 'bar' && e.id !== 'wup_specific_ramp_up' && st.wuNoBar)) && e.fallback_id) e = WU_EX[e.fallback_id];
    return e ? e.id : id;
  });
  ids = ids.filter((id, i) => WU_EX[id] && ids.indexOf(id) === i);
  if (!o.ramp) ids = ids.filter(id => id !== 'wup_specific_ramp_up');
  /* Erwärmen: Dauer aus dem Zeitbudget, verteilt auf die Erwärm-Übungen */
  let raiseIds = ids.filter(id => WU_EX[id].phase === 'raise' && WU_EX[id].dose.unit === 'sec');
  const raiseSec = P.phase_budget_sec.raise + addRaise;
  /* Lange Erwärmphase nicht mit einer einzigen Hampelmann-Übung füllen: zweite Erwärm-Übung dazu */
  if (raiseSec > 150 && raiseIds.length === 1 && !['wup_light_jog', 'wup_easy_cycling', 'wup_jump_rope'].includes(raiseIds[0])) {
    const add = /upper/.test(key) ? 'wup_march_arm_circles' : 'wup_high_knee_march';
    const alt = add === raiseIds[0] ? 'wup_jumping_jacks' : add;
    if (!ids.includes(alt)) {
      ids.splice(ids.indexOf(raiseIds[0]) + 1, 0, alt);
      raiseIds = raiseIds.concat(alt);
    }
  }
  const items = ids.map(id => {
    const e = WU_EX[id];
    const it = { id, ph: e.phase, mode: e.tracking_mode, uni: !!e.unilateral, unit: e.dose.unit, val: e.dose.value, sets: e.dose.sets || 1, est: e.dose.estimated_sec || 60 };
    if (raiseIds.includes(id)) {
      it.val = Math.max(45, Math.round(raiseSec / raiseIds.length / 15) * 15);
      it.est = it.val;
    }
    if (low && e.phase === 'potentiate' && it.unit === 'reps') it.val = Math.max(3, Math.round(it.val * 0.8));
    return it;
  });
  const total = items.reduce((a, x) => a + (x.unit === 'sec' ? x.val * x.sets * (x.uni ? 2 : 1) : x.est), 0);
  return { key, preset, items, notes, total, regions: tpl.target_regions || [], mod: o.mod || null };
}

/* ---------- Aufwärmsätze der ersten Hauptübung ---------- */
function wuRampFor(w, k) {
  if (!isGym(k)) return null;
  const list = planFor(w, k).filter(p => p.sets);
  const sp = list.find(p => p.type === 'main') || list[0];
  if (!sp) return null;
  const ex = actualEx(w, k, sp);
  let load = null,
    reps = null;
  try {
    const rd = readiness(w, k);
    const sg = setSuggestion(w, k, sp, ex, 0, planSuggestion(w, k, sp, ex, rd), rd);
    load = num(sg.load);
    reps = num(sg.reps);
  } catch (e) {}
  const rr = typeof repRange === 'function' ? repRange(sp.reps || '') : null;
  if (!reps) reps = rr ? rr.lo : 8;
  const R = WU_CFG.ramp_up_sets_rules;
  const steps = reps <= 5 ? R.first_main_lift.target_reps_lte_5 : reps <= 10 ? R.first_main_lift.target_reps_6_to_10 : R.first_main_lift.target_reps_gt_10;
  const rnd = v => Math.round(v / R.round_to_kg) * R.round_to_kg;
  return {
    ex,
    slot: sp.slot,
    load,
    reps,
    sets: steps.map(x => ({ pct: Math.round(x.pct_working_weight * 100), kg: load ? Math.max(rnd(load * x.pct_working_weight), 0) : null, reps: x.reps, rest: x.rest_sec }))
  };
}

/* ---------- Karte in der Einheit ---------- */
function wuCtx(w, k) {
  const s = peekSess(w, k) || {};
  return { w, k, done: s.wu };
}
function wuCard(w, k) {
  const key = (S.settings.wuOver && S.settings.wuOver[k]) || wuKind(w, k);
  const pl = wuBuild(key, { ramp: isGym(k) });
  const done = (peekSess(w, k) || {}).wu;
  const regs = pl.regions
    .map(r => WU_REG_TXT[r])
    .filter(Boolean)
    .slice(0, 4)
    .map(r => $t(r))
    .join(', ');
  return (
    '<div class="card wu-card' +
    (done ? ' done' : '') +
    '"><div class="wu-head"><span class="wu-lab">' +
    esc($t('Aufwärmen')) +
    ' · ' +
    Math.round(pl.total / 60) +
    ' ' +
    esc($t('Min.')) +
    '</span><b>' +
    esc($tf('Für heute: {t}', { t: $t(WU_TPL_TXT[key] || key) })) +
    '</b><small>' +
    esc(regs) +
    ' · ' +
    esc($tf('{n} Übungen', { n: pl.items.length })) +
    '</small></div>' +
    (done
      ? '<p class="wu-ok">✓ ' + esc($t('Aufgewärmt')) + ' · ' + esc(new Date(done.at).toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' })) + '</p>'
      : '') +
    '<div class="wu-btns"><button class="btn brand" type="button" data-act="wuGo" data-w="' +
    w +
    '" data-k="' +
    esc(k) +
    '">' +
    ICON_PLAY +
    esc(done ? $t('Nochmal') : $t('Starten')) +
    '</button><button class="btn" type="button" data-act="wuGo" data-p="5" data-w="' +
    w +
    '" data-k="' +
    esc(k) +
    '">' +
    esc($t('Nur 5 Min.')) +
    '</button><button class="btn sm" type="button" data-act="wuOpts" data-w="' +
    w +
    '" data-k="' +
    esc(k) +
    '" aria-label="' +
    esc($t('Anpassen')) +
    '">' +
    esc($t('Anpassen')) +
    '</button></div></div>'
  );
}
function wuFreeCard(a) {
  const guess = wuKindFree(a);
  const done = a && a.wu;
  const opt = (key, lab) => '<button class="wu-chip" type="button" data-act="wuFree" data-aid="' + esc(a.id) + '" data-t="' + key + '">' + esc($t(lab)) + '</button>';
  return (
    '<div class="card wu-card' +
    (done ? ' done' : '') +
    '"><div class="wu-head"><span class="wu-lab">' +
    esc($t('Aufwärmen')) +
    '</span><b>' +
    esc(guess ? $tf('Passend zu deinen Übungen: {t}', { t: $t(WU_TPL_TXT[guess]) }) : $t('Wähle, wie du dich aufwärmen willst')) +
    '</b></div>' +
    (done ? '<p class="wu-ok">✓ ' + esc($t('Aufgewärmt')) + '</p>' : '') +
    '<div class="wu-chips">' +
    (guess ? opt(guess, WU_TPL_TXT[guess]) : '') +
    opt('general_5m', 'Allgemein 5 Min.') +
    opt('general_10m', 'Allgemein 10 Min.') +
    (guess !== 'full_body' ? opt('full_body', 'Ganzkörper') : '') +
    (guess !== 'lower_knee_dominant' ? opt('lower_knee_dominant', 'Beine (Kniebeuge)') : '') +
    (guess !== 'lower_hip_dominant' ? opt('lower_hip_dominant', 'Beine (Kreuzheben)') : '') +
    (guess !== 'upper_push' ? opt('upper_push', 'Oberkörper Drücken') : '') +
    (guess !== 'upper_pull' ? opt('upper_pull', 'Oberkörper Ziehen') : '') +
    opt('run_easy', 'Lauf') +
    opt('cycling', 'Rad') +
    '</div><div class="wu-sub">' +
    esc($t('Nur ein Körperteil')) +
    '</div><div class="wu-chips">' +
    Object.keys(WU_MOD_TXT)
      .map(m => '<button class="wu-chip" type="button" data-act="wuFree" data-aid="' + esc(a.id) + '" data-mod="' + m + '">' + esc($t(WU_MOD_TXT[m])) + '</button>')
      .join('') +
    '</div></div>'
  );
}
function wuInsert(h, card) {
  const i = h.indexOf('<div class="card');
  return i >= 0 ? h.slice(0, i) + card + h.slice(i) : h + card;
}
hbWrap('viewSession', 'warmup', function (__next, key) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  try {
    const m = String(key || '').match(RE_SESS);
    if (!m || !SESS[m[2]] || (typeof VIEW !== 'undefined' && VIEW)) return h;
    if (sessProgress(+m[1], m[2]).done) return h;
    return wuInsert(h, wuCard(+m[1], m[2]));
  } catch (e) {
    logErr('warmup:card', e);
    return h;
  }
});
hbWrap('viewFree', 'warmup', function (__next, id) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  try {
    const a = findAct(id);
    if (!a || a.finished || a.done) return h;
    return wuInsert(h, wuFreeCard(a));
  } catch (e) {
    logErr('warmup:free', e);
    return h;
  }
});

/* ---------- Anpassen ---------- */
function wuOptsSheet(w, k) {
  const st = S.settings;
  const cur = (st.wuOver && st.wuOver[k]) || '';
  const auto = wuKind(w, k);
  const seg = (v, lab) => '<button type="button" class="wu-chip' + (+(st.wuPreset || 0) === v ? ' on' : '') + '" data-act="wuSet" data-f="preset" data-v="' + v + '">' + lab + '</button>';
  const tog = (f, lab) =>
    '<label class="row wu-tog"><span class="grow">' + esc($t(lab)) + '</span><input type="checkbox" data-act="wuTog" data-f="' + f + '"' + (st[f] ? ' checked' : '') + '></label>';
  openSheet(
    '<h2>' +
      esc($t('Aufwärmen anpassen')) +
      '</h2><p class="small muted">' +
      esc($t('Gilt für alle Einheiten, bis du es wieder änderst.')) +
      '</p><div class="wu-sub">' +
      esc($t('Dauer')) +
      '</div><div class="wu-chips"><button type="button" class="wu-chip' +
      (!st.wuPreset ? ' on' : '') +
      '" data-act="wuSet" data-f="preset" data-v="0">' +
      esc($t('Automatisch')) +
      '</button>' +
      seg(5, '5 ' + $t('min')) +
      seg(8, '8 ' + $t('min')) +
      seg(12, '12 ' + $t('min')) +
      seg(15, '15 ' + $t('min')) +
      '</div><div class="wu-sub">' +
      esc($t('Art für diese Einheit')) +
      '</div><div class="wu-chips">' +
      Object.keys(WU_TPL_TXT)
        .map(
          t =>
            '<button type="button" class="wu-chip' +
            ((cur || auto) === t ? ' on' : '') +
            '" data-act="wuSet" data-f="over" data-k="' +
            esc(k) +
            '" data-v="' +
            (t === auto ? '' : t) +
            '">' +
            esc($t(WU_TPL_TXT[t])) +
            (t === auto ? ' · ' + esc($t('automatisch')) : '') +
            '</button>'
        )
        .join('') +
      '</div><div class="wu-sub">' +
      esc($t('Umstände')) +
      '</div>' +
      tog('wuCold', 'Draußen kalt (unter 10 °C): länger erwärmen') +
      tog('wuNoBand', 'Kein Widerstandsband dabei') +
      tog('wuNoBar', 'Keine Stange / Klimmzugstange') +
      '<button class="btn block brand" type="button" data-act="wuGo" data-w="' +
      w +
      '" data-k="' +
      esc(k) +
      '" style="margin-top:14px">' +
      esc($t('Starten')) +
      '</button>'
  );
}

/* ---------- Player ---------- */
const WU = { run: null, tick: null };
function wuStart(plan, ctx) {
  const ramp = ctx.w ? wuRampFor(ctx.w, ctx.k) : null;
  WU.run = { plan, ctx, i: 0, side: 0, end: 0, left: 0, paused: false, ramp, t0: Date.now() };
  try {
    keepAwake();
  } catch (e) {}
  wuEnter();
}
function wuEnter() {
  const r = WU.run;
  const it = r.plan.items[r.i];
  r.side = 0;
  if (it && it.unit === 'sec') {
    r.left = it.val * 1000;
    r.end = Date.now() + r.left;
    r.paused = false;
  }
  wuRender();
  wuLoop();
}
function wuLoop() {
  clearInterval(WU.tick);
  WU.tick = setInterval(() => {
    const r = WU.run;
    if (!r || !document.getElementById('wu-p')) {
      clearInterval(WU.tick);
      return;
    }
    const it = r.plan.items[r.i];
    if (!it || it.unit !== 'sec' || r.paused) return;
    const left = Math.max(0, r.end - Date.now());
    const el = document.getElementById('wu-t');
    if (el) el.textContent = wuClock(left);
    const ring = document.getElementById('wu-ring');
    if (ring) ring.style.setProperty('--p', (1 - left / (it.val * 1000)).toFixed(3));
    if (it.seg > 1) {
      const sg = Math.min(it.seg - 1, Math.floor(((it.val * 1000 - left) / (it.val * 1000)) * it.seg));
      if (sg !== r.side) {
        r.side = sg;
        wuSignal(true);
        const s = document.getElementById('wu-side');
        if (s) s.textContent = wuSegTxt(it, sg);
      }
    } else if (it.uni && r.side === 0 && left <= (it.val * 1000) / 2) {
      r.side = 1;
      wuSignal(true);
      const s = document.getElementById('wu-side');
      if (s) s.textContent = wuMsg('side_switch');
    }
    if (left <= 0) {
      wuSignal();
      wuNext();
    }
  }, 250);
}
function wuClock(ms) {
  const s = Math.ceil(ms / 1000);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function wuSignal(short) {
  try {
    beep();
  } catch (e) {}
  try {
    if (navigator.vibrate) navigator.vibrate(short ? 120 : [200, 100, 200]);
  } catch (e) {}
}
function wuNext() {
  const r = WU.run;
  if (!r) return;
  r.i++;
  if (r.i >= r.plan.items.length) return wuFinish();
  wuEnter();
}
function wuSegTxt(it, sg) {
  const set = it.uni ? Math.floor(sg / 2) : sg;
  const side = it.uni ? (sg % 2 ? $t('Zweite Seite') : $t('Erste Seite')) : '';
  const st = it.sets > 1 ? $tf('Satz {n}', { n: set + 1 }) : '';
  return [side, st].filter(Boolean).join(' · ');
}
function wuDose(it) {
  if (it.mob && it.unit === 'sec') return (it.sets > 1 ? it.sets + ' × ' : '') + it.per + ' s' + (it.uni ? ' ' + $t('pro Seite') : '');
  if (it.unit === 'sec') return (it.sets > 1 ? it.sets + ' × ' : '') + wuClock(it.val * 1000) + (it.uni ? ' · ' + $t('beide Seiten') : '');
  if (it.unit === 'm') return (it.sets > 1 ? it.sets + ' × ' : '') + it.val + ' m';
  if (it.unit === 'reps') return (it.sets > 1 ? it.sets + ' × ' : '') + it.val + ' ' + (it.uni ? $t('pro Seite') : $t('Wdh.')) + (it.hold ? ' · ' + $tf('{s} s halten', { s: it.hold }) : '');
  return '';
}
function wuRender() {
  const r = WU.run;
  const it = r.plan.items[r.i];
  const tx = wuTx(it.id);
  const n = r.plan.items.length;
  const segs = r.plan.items.map((x, j) => '<i class="ph-' + x.ph + (j < r.i ? ' d' : j === r.i ? ' on' : '') + '"></i>').join('');
  const nxt = r.plan.items[r.i + 1];
  let body = '';
  if (it.id === 'wup_specific_ramp_up' && r.ramp) {
    const rp = r.ramp;
    body =
      '<div class="wu-ramp"><b>' +
      esc(LIB[rp.ex] ? LIB[rp.ex].name : rp.ex) +
      '</b>' +
      rp.sets
        .map(
          (s, j) =>
            '<div class="wu-rs"><span class="wu-n">' +
            (j + 1) +
            '</span><b class="num">' +
            (s.kg != null ? fmt(s.kg, 1) + ' ' + $t('kg') : s.pct + ' %') +
            '</b><span>× ' +
            s.reps +
            '</span><small>' +
            (s.kg != null ? s.pct + ' % · ' : '') +
            esc($tf('{s} s Pause', { s: s.rest })) +
            '</small></div>'
        )
        .join('') +
      (rp.load ? '<p class="small muted">' + esc($tf('Arbeitsgewicht heute: {kg} kg × {r}', { kg: fmt(rp.load, 1), r: rp.reps })) + '</p>' : '') +
      '</div>';
  } else if (it.unit === 'sec') {
    body =
      '<div class="wu-ring" id="wu-ring" style="--p:0"><b class="num" id="wu-t">' +
      wuClock(r.paused ? r.left : Math.max(0, r.end - Date.now())) +
      '</b><span id="wu-side">' +
      esc(it.seg > 1 ? wuSegTxt(it, r.side) : it.uni ? $t('Erste Seite') : '') +
      '</span></div>';
  } else {
    body = '<div class="wu-big"><b class="num">' + esc(wuDose(it)) + '</b></div>';
  }
  const isTimer = it.unit === 'sec';
  const last = r.i === n - 1;
  openSheet(
    '<div class="wu-p" id="wu-p"><div class="wu-bar">' +
      segs +
      '</div><div class="wu-meta"><span class="wu-lab">' +
      esc($t(WU_PH_TXT[it.ph] || '')) +
      '</span><span class="wu-lab">' +
      (r.i + 1) +
      ' / ' +
      n +
      '</span></div><h2 class="wu-name">' +
      esc(it.id === 'wup_specific_ramp_up' ? $t('Aufwärmsätze') : tx.name) +
      '</h2><p class="wu-cue">' +
      esc(tx.cue) +
      '</p>' +
      (it.tip ? '<p class="wu-tip">' + esc(it.tip) + '</p>' : '') +
      body +
      '<div class="wu-ctl"><button class="btn" type="button" data-act="wuBack"' +
      (r.i ? '' : ' disabled') +
      ' aria-label="' +
      esc($t('Zurück')) +
      '">‹</button>' +
      (isTimer
        ? '<button class="btn" type="button" data-act="wuPause">' + esc(r.paused ? $t('Weiter') : $t('Pause')) + '</button>'
        : '') +
      '<button class="btn brand grow" type="button" data-act="' +
      (it.id === 'wup_specific_ramp_up' ? 'wuEnd' : 'wuNext') +
      '">' +
      esc(it.id === 'wup_specific_ramp_up' ? $t('Los geht’s') : last ? $t('Fertig') : isTimer ? $t('Überspringen') : $t('Erledigt')) +
      '</button></div>' +
      (nxt ? '<p class="wu-next">' + esc($t('Als Nächstes')) + ': <b>' + esc(nxt.id === 'wup_specific_ramp_up' ? $t('Aufwärmsätze') : wuTx(nxt.id).name) + '</b></p>' : '') +
      '<div class="wu-foot"><button class="wu-link" type="button" data-act="wuPain">' +
      esc($t('Schmerz?')) +
      '</button><button class="wu-link" type="button" data-act="wuQuit">' +
      esc($t('Beenden')) +
      '</button></div></div>'
  );
  const sc = document.getElementById('sheetCard');
  if (sc) sc.classList.add('wu-sheet');
}
function wuMarkDone() {
  const r = WU.run;
  if (!r) return;
  if (r.ctx.mob) {
    if (r.done) return;
    r.done = 1;
    if (typeof mobLogDone === 'function') mobLogDone(r);
    return;
  }
  const rec = { at: Date.now(), key: r.plan.key, min: Math.max(1, Math.round((Date.now() - r.t0) / 60000)) };
  if (r.ctx.w) sess(r.ctx.w, r.ctx.k).wu = rec;
  else if (r.ctx.aid) {
    const a = findAct(r.ctx.aid);
    if (a) a.wu = rec;
  }
  save();
}
function wuFinish() {
  const r = WU.run;
  clearInterval(WU.tick);
  wuMarkDone();
  const low = r.plan.notes.includes('low');
  if (r.ctx.mob && typeof mobFinishHtml === 'function') return openSheet(mobFinishHtml(r));
  openSheet(
    '<div class="wu-p wu-end" id="wu-p"><span class="wu-lab">' +
      esc($t('Aufwärmen')) +
      '</span><h2 class="wu-name">' +
      esc($t('Fertig – du bist bereit.')) +
      '</h2><p class="wu-cue">' +
      esc(low ? wuMsg('post_warmup_checkin') : $t('Starte innerhalb der nächsten 10 Minuten, sonst verfliegt die Wärme.')) +
      '</p><button class="btn brand block" type="button" data-act="wuEnd">' +
      esc($t('Zum Training')) +
      '</button></div>'
  );
}
function wuEnd() {
  if (WU.run && WU.run.i < WU.run.plan.items.length) wuMarkDone();
  const r = WU.run;
  clearInterval(WU.tick);
  WU.run = null;
  closeSheet();
  render();
  if (r && r.ramp && r.ramp.slot)
    setTimeout(() => {
      const el = document.getElementById('ex-' + r.ramp.slot);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
}

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act^="wu"]');
  if (!b) return;
  const a = b.dataset.act;
  const r = WU.run;
  switch (a) {
    case 'wuGo': {
      const w = +b.dataset.w,
        k = b.dataset.k;
      const key = (S.settings.wuOver && S.settings.wuOver[k]) || wuKind(w, k);
      wuStart(wuBuild(key, { ramp: isGym(k), preset: b.dataset.p ? +b.dataset.p : 0 }), { w, k });
      break;
    }
    case 'wuFree': {
      const id = b.dataset.aid;
      const plan = b.dataset.mod ? wuBuild('general_5m', { modOnly: true, mod: b.dataset.mod, preset: 5 }) : wuBuild(b.dataset.t, {});
      wuStart(plan, { aid: id });
      break;
    }
    case 'wuOpts':
      wuOptsSheet(+b.dataset.w, b.dataset.k);
      break;
    case 'wuSet': {
      if (b.dataset.f === 'preset') {
        S.settings.wuPreset = +b.dataset.v || 0;
        if (!S.settings.wuPreset) delete S.settings.wuPreset;
      } else if (b.dataset.f === 'over') {
        S.settings.wuOver = S.settings.wuOver || {};
        if (b.dataset.v) S.settings.wuOver[b.dataset.k] = b.dataset.v;
        else delete S.settings.wuOver[b.dataset.k];
      }
      save();
      const sib = b.parentElement.querySelectorAll('.wu-chip');
      sib.forEach(x => x.classList.toggle('on', x === b));
      break;
    }
    case 'wuNext':
      if (r) wuNext();
      break;
    case 'wuBack':
      if (r && r.i > 0) {
        r.i--;
        wuEnter();
      }
      break;
    case 'wuPause':
      if (r) {
        if (r.paused) {
          r.end = Date.now() + r.left;
          r.paused = false;
        } else {
          r.left = Math.max(0, r.end - Date.now());
          r.paused = true;
        }
        wuRender();
      }
      break;
    case 'wuPain':
      clearInterval(WU.tick);
      WU.run = null;
      openSheet(
        '<div class="wu-p" id="wu-p"><h2 class="wu-name">' +
          esc($t('Abbrechen')) +
          '</h2><p class="wu-cue">' +
          esc(wuMsg('non_medical_red_flag')) +
          '</p><button class="btn block" type="button" data-act="wuQuit">' +
          esc($t('Schließen')) +
          '</button></div>'
      );
      break;
    case 'wuQuit':
      clearInterval(WU.tick);
      WU.run = null;
      closeSheet();
      break;
    case 'wuEnd':
      wuEnd();
      break;
  }
});
document.addEventListener('change', e => {
  const b = e.target.closest && e.target.closest('[data-act="wuTog"]');
  if (!b) return;
  S.settings[b.dataset.f] = !!b.checked;
  if (!b.checked) delete S.settings[b.dataset.f];
  save();
});
