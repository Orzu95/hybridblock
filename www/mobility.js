/* Hybridblock – Mobility (Wunsch 17.12.2026, Daten in mobility-data.js, Gemini-Recherche Mobility + Beweglichkeitstest)
   • Morgenroutine 5/8/12 Min. und 9 Routinen auf Abruf (Hüfte, Sprunggelenk, BWS, Schulter, unterer Rücken,
     Kniebeuge-Tiefe, Überkopf, Läufer, Schreibtisch). Player = Warm-up-Player (warmup.js) mit Satz-/Seitenwechsel-Signal.
   • Vorschlag nach Testdefizit (×0,45), Wochenschwerpunkt (+30, Synergie +15), Körperkarte (+35, dann nur sanft).
   • Sicherheit: nach OP/Verletzung ohne Freigabe gesperrt; Schwangerschaft ohne Rücken-/Bauchlage; Hypermobilität ohne passives End-Range-Dehnen.
   • Steigerung über 8 Wochen: Haltezeit länger (Woche 3+), aktive Endposition (5+), Last (7+).
   • Beweglichkeitstest: 7 Tests, Ampel mit Altersanpassung, Seitenvergleich, echte Veränderung erst ab Messfehler (MDC), Re-Test alle 4 Wochen.
   • Heute-Karte (morgens Morgenroutine, sonst Vorschlag) als Kachel; natives Android-Widget folgt. */
'use strict';
const MOB_LANG = () => (typeof LANG !== 'undefined' && ['de', 'en', 'ru'].includes(LANG) ? LANG : 'de');
const mobT = o => (o && (o[MOB_LANG()] || o.de)) || {};
const MOB_RT_TXT = {
  morning_5: 'Morgenroutine 5 Min.',
  morning_8: 'Morgenroutine 8 Min.',
  morning_12: 'Morgenroutine 12 Min.',
  hip: 'Hüfte',
  ankle: 'Sprunggelenk',
  tspine: 'Brustwirbelsäule',
  shoulder: 'Schulter',
  lowback: 'Unterer Rücken',
  squat: 'Kniebeuge-Tiefe',
  overhead: 'Überkopf',
  runner: 'Läufer',
  desk: 'Schreibtisch / Sitzen'
};
const MOB_REG_TXT = { hip: 'Hüfte', ankle: 'Sprunggelenk', tspine: 'Brustwirbelsäule', shoulder: 'Schulter', lowback: 'Unterer Rücken', neck: 'Nacken', hams: 'Oberschenkel hinten' };
const MOB_ONDEMAND = ['hip', 'ankle', 'tspine', 'shoulder', 'lowback', 'squat', 'overhead', 'runner', 'desk'];
Object.assign(WU_PH_TXT, { cars: 'Gelenkkreise', dyn: 'Dynamisch', stat: 'Dehnen', act: 'Aktiv', load: 'Mit Gewicht' });
/* Mobility-Region → Region der Körperkarte */
const MOB_PAINREG = { hip: ['hip'], ankle: ['ankle', 'calf'], tspine: ['upperback'], shoulder: ['shoulder'], lowback: ['lowback'], neck: ['neck'], hams: ['hamstring'] };
const MOB_TST_REG = { wblt: 'ankle', aslr: 'hams', hipir: 'hip', thomas: 'hip', tsrot: 'tspine', wallflex: 'shoulder', squat: 'hip' };
if (typeof SM_ARR !== 'undefined') Object.assign(SM_ARR, { mobLog: 'id', mobTests: 'id' });
const mobLog = () => (S.mobLog = S.mobLog || []);
const mobTests = () => (S.mobTests = S.mobTests || []);
const mobLastTest = () => mobTests().slice(-1)[0] || null;
const mobDays = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);

/* ---------- Steigerung über 8 Wochen ---------- */
function mobStage() {
  const l = mobLog().filter(x => MOB_ONDEMAND.includes(x.key));
  if (!l.length) return 1;
  const wk = Math.floor(mobDays(l[0].d, today()) / 7);
  return wk >= 6 ? 4 : wk >= 4 ? 3 : wk >= 2 ? 2 : 1;
}

/* ---------- Routine bauen ---------- */
function mobPainRegs() {
  const pain = ((S.settings.q || {}).pain) || {};
  return Object.keys(MOB_PAINREG).filter(r => MOB_PAINREG[r].some(p => pain[p]));
}
function mobBuild(key) {
  const rt = MOB_RT[key];
  const morning = key.startsWith('morning');
  const st = morning ? 1 : mobStage();
  const sore = mobPainRegs();
  const lock = Object.keys(S.settings.mobLock || {});
  const notes = [];
  const items = [];
  rt.items.forEach(x => {
    const e = MOB_EX[x.id];
    if (!e) return;
    if (S.settings.mobPreg && (e.supine || e.prone)) return notes.includes('preg') || notes.push('preg');
    if (S.settings.mobHyper && e.passive) return notes.includes('hyper') || notes.push('hyper');
    if ((S.settings.wuNoBand && e.eq === 'band') || (S.settings.wuNoBar && e.eq === 'bar')) return;
    if (e.reg.some(r => lock.includes(r))) return notes.includes('lock') || notes.push('lock');
    const gentle = e.reg.some(r => sore.includes(r));
    if (gentle && e.art === 'load') return notes.includes('gentle') || notes.push('gentle');
    if (gentle && !notes.includes('gentle')) notes.push('gentle');
    const it = { id: x.id, ph: e.art, uni: !!x.uni, sets: x.sets || 1, hold: x.hold || 0, mob: 1 };
    let tip = '';
    if (x.unit === 'sec') {
      let per = x.val;
      if (!morning && e.art === 'stat' && st >= 2 && !gentle) per = Math.round((per * 4) / 3 / 5) * 5;
      it.per = per;
      it.unit = 'sec';
      it.val = per * it.sets * (it.uni ? 2 : 1);
      it.seg = it.sets * (it.uni ? 2 : 1);
      if (e.art === 'stat') tip = gentle ? $t('Nur sanft dehnen: Zug höchstens 4 von 10.') : st >= 3 ? $t('Am Ende jeder Dehnung 3–5 s aktiv gegen die Dehnung anspannen.') : st >= 2 ? $t('Deutlicher Zug (6–7 von 10), kein stechender Schmerz. Langsam ausatmen.') : $t('Leichter Zug (4–5 von 10). 4 s ein-, 6 s ausatmen.');
    } else {
      it.unit = 'reps';
      it.val = x.val;
      if (e.art === 'load' && st >= 4 && !gentle) tip = $t('Woche 7+: 3–4 s langsam in die Dehnung, 3 s unten halten.');
      if (gentle) tip = $t('Nur im schmerzfreien Bereich bewegen.');
    }
    if (tip) it.tip = tip;
    items.push(it);
  });
  return { key, items, notes, mob: 1 };
}
const mobEstMin = p => Math.max(1, Math.round(p.items.reduce((s, it) => s + (it.unit === 'sec' ? it.val : it.sets * it.val * (it.uni ? 2 : 1) * (4 + it.hold)) + 8, 0) / 60));

/* ---------- Auswahl ---------- */
function mobWeekFocus() {
  const f = {};
  try {
    const w = curWeek();
    ORDER.forEach(k => {
      if (!SESS[k]) return;
      if (SESS[k].kind === 'z2' || SESS[k].kind === 'hiit') f.runner = 1;
      else if (typeof wuKind === 'function') {
        const t = wuKind(w, k);
        if (t === 'lower_knee_dominant') f.squat = f.ankle = 1;
        if (t === 'lower_hip_dominant') f.hip = 1;
        if (t === 'upper_push') f.overhead = f.shoulder = 1;
        if (t === 'upper_pull') f.tspine = 1;
      }
    });
  } catch (e) {}
  return f;
}
function mobDeficits() {
  const t = mobLastTest();
  const d = {};
  if (!t) return d;
  Object.keys(t.r || {}).forEach(k => {
    const ev = mobEval(k, t.r[k]);
    if (!ev) return;
    const v = (ev.light === 'red' ? 80 : ev.light === 'yellow' ? 50 : 0) + (ev.asym ? 15 : 0);
    const rt = MOB_TST[k].rt;
    d[rt] = Math.max(d[rt] || 0, Math.min(100, v));
  });
  return d;
}
function mobPick() {
  if (S.settings.mobOp) return { block: 1 };
  const def = mobDeficits();
  const foc = mobWeekFocus();
  const sore = mobPainRegs();
  let best = null;
  const lock = Object.keys(S.settings.mobLock || {});
  MOB_ONDEMAND.forEach(k => {
    if (MOB_RT[k].reg.every(r => lock.includes(r))) return;
    const why = [];
    let s = k === 'desk' || k === 'hip' ? 3 : 0;
    const dv = def[k] || 0;
    if (dv) {
      s += dv * 0.45;
      why.push('test');
    }
    if (foc[k]) {
      s += 30 + (dv >= 50 ? 15 : 0);
      why.push('focus');
    }
    if (MOB_RT[k].reg.some(r => sore.includes(r))) {
      s += 35;
      why.push('pain');
    }
    if (!best || s > best.s) best = { key: k, s, why };
  });
  return best;
}

/* ---------- Beweglichkeitstest: Auswertung ---------- */
function mobAge() {
  return num(S.settings.age || (S.settings.q || {}).age) || 30;
}
const mobLvlLight = v => (v >= 2 ? 'green' : v >= 1 ? 'yellow' : 'red');
function mobSideLight(k, v) {
  if (v == null || v === '') return null;
  const age = mobAge();
  const f = age > 50 ? 0.9 : age > 35 ? 0.95 : 1;
  if (k === 'wblt') {
    const g = age > 50 ? 9 : 10 * f;
    return v < 8 ? 'red' : v > g || (age > 50 && v >= 9) ? 'green' : 'yellow';
  }
  if (k === 'hipir') {
    const g = age > 50 ? 30 : 35 * f;
    return v < 25 ? 'red' : v >= g ? 'green' : 'yellow';
  }
  if (k === 'wallflex') return v > 5 ? 'red' : v <= (age > 50 ? 2 : 0.5) ? 'green' : 'yellow';
  return mobLvlLight(v);
}
const MOB_RANK = { red: 0, yellow: 1, green: 2 };
function mobEval(k, r) {
  if (!r || r.pain) return r && r.pain ? { light: 'pain' } : null;
  const t = MOB_TST[k];
  const vals = t.sides ? [r.l, r.r] : [r.v];
  const lights = vals.map(v => mobSideLight(k, v)).filter(Boolean);
  if (!lights.length) return null;
  let light = lights.sort((a, b) => MOB_RANK[a] - MOB_RANK[b])[0];
  let asym = 0,
    big = 0,
    weak = null;
  if (t.sides && r.l != null && r.r != null && r.l !== '' && r.r !== '') {
    const d = Math.abs(r.l - r.r);
    const pct = (d / Math.max(r.l, r.r, 0.01)) * 100;
    if (t.unit === 'cm') {
      asym = d >= 1.5;
      big = d >= 4;
    } else if (t.unit === 'deg') {
      asym = d >= 8 || pct >= 10;
      big = d >= 20 || pct >= 30;
    } else {
      asym = d >= 1;
      big = d >= 2;
    }
    if (asym) weak = r.l < r.r ? 'l' : 'r';
    if (asym && light === 'green') light = 'yellow';
  }
  return { light, asym, big, weak };
}
function mobChange(k, now, prev) {
  if (!now || !prev || now.pain || prev.pain) return 0;
  const t = MOB_TST[k];
  const mdc = t.unit === 'cm' ? (k === 'wallflex' ? 2 : 1.5) : t.unit === 'deg' ? 7 : 1;
  const avg = r => {
    const v = (t.sides ? [r.l, r.r] : [r.v]).filter(x => x != null && x !== '').map(Number);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const a = avg(now),
    b = avg(prev);
  if (a == null || b == null) return 0;
  let d = a - b;
  if (k === 'wallflex') d = -d;
  return d >= mdc ? 1 : d <= -mdc ? -1 : 0;
}
const mobFmtVal = (k, v) => {
  if (v == null || v === '') return '–';
  const t = MOB_TST[k];
  if (t.unit === 'cm') return fmt(v, 1) + ' ' + $t('cm');
  if (t.unit === 'deg') return Math.round(v) + '°';
  return (mobT(t.i18n).lv || [])[v] || '–';
};

/* ---------- Ablauf protokollieren ---------- */
function mobLogDone(r) {
  mobLog().push({ id: 'm' + Date.now().toString(36), d: today(), at: Date.now(), key: r.plan.key, min: Math.max(1, Math.round((Date.now() - r.t0) / 60000)) });
  save();
}
function mobFinishHtml(r) {
  const wk = mobWeekStats();
  return (
    '<div class="wu-p wu-end" id="wu-p"><span class="wu-lab">' +
    esc($t('Mobility')) +
    '</span><h2 class="wu-name">' +
    esc($t('Geschafft.')) +
    '</h2><p class="wu-cue">' +
    esc($tf('Diese Woche: {n}× Mobility, {m} Min.', { n: wk.n, m: wk.min })) +
    '</p><p class="small muted">' +
    esc($t('Für dauerhaft mehr Beweglichkeit zählen 3–4 Einheiten pro Woche über mehrere Wochen.')) +
    '</p><button class="btn brand block" type="button" data-act="wuEnd">' +
    esc($t('Schließen')) +
    '</button></div>'
  );
}
function mobWeekStats() {
  const from = addDays(today(), -6);
  const l = mobLog().filter(x => x.d >= from);
  return { n: l.length, min: l.reduce((s, x) => s + (x.min || 0), 0) };
}
function mobStart(key) {
  if (S.settings.mobOp) return mobBlockedSheet();
  const p = mobBuild(key);
  if (!p.items.length) return toast($t('Keine passende Übung für deine Einstellungen.'));
  wuStart(p, { mob: 1 });
}
function mobBlockedSheet() {
  openSheet(
    '<div class="wu-p"><h2 class="wu-name">' +
      esc($t('Mobility gesperrt')) +
      '</h2><p class="wu-cue">' +
      esc($t('Nach Operationen, Brüchen oder Bandverletzungen: erst nach ärztlicher oder physiotherapeutischer Freigabe. Den Schalter findest du unter „Mobility“ → Einstellungen.')) +
      '</p><button class="btn block" type="button" data-act="mobHub">' +
      esc($t('Einstellungen')) +
      '</button></div>'
  );
}

/* ---------- Heute-Karte ---------- */
function mobWhyTxt(p) {
  const t = [];
  if (p.why.includes('test')) t.push($t('aus deinem Beweglichkeitstest'));
  if (p.why.includes('focus')) t.push($t('passt zu deinem Training diese Woche'));
  if (p.why.includes('pain')) t.push($t('sanft, wegen deiner Körperkarte'));
  return t.join(' · ');
}
function mobCard() {
  if (S.settings.mobOff) return '';
  const td = today();
  const doneToday = mobLog().filter(x => x.d === td);
  const hr = new Date().getHours();
  const last = mobLastTest();
  const due = last && mobDays(last.d, td) >= 28;
  let h = '<div class="card mob-card" id="mob-card"><div class="mob-hd"><span class="wu-lab">' + esc($t('Mobility')) + '</span>';
  h += '<button class="wu-link" type="button" data-act="mobHub">' + esc($t('Alle Routinen')) + '</button></div>';
  if (S.settings.mobOp) return h + '<p class="small muted">' + esc($t('Gesperrt bis zur ärztlichen Freigabe.')) + '</p></div>';
  if (doneToday.length) {
    h += '<p class="wu-done">✓ ' + esc($tf('Heute erledigt: {t} · {m} Min.', { t: $t(MOB_RT_TXT[doneToday[0].key]), m: doneToday.reduce((s, x) => s + x.min, 0) })) + '</p>';
  } else if (hr < 11 && !S.settings.mobNoMorning) {
    h +=
      '<h3 class="mob-t">' +
      esc($t('Morgen-Mobility')) +
      '</h3><p class="small muted">' +
      esc($t('Sanft aufwecken, kein Druck in den unteren Rücken.')) +
      '</p><div class="wu-btns">' +
      [5, 8, 12].map(m => '<button class="btn ' + (m === 5 ? 'brand' : '') + '" type="button" data-act="mobGo" data-k="morning_' + m + '">' + m + ' ' + esc($t('Min.')) + '</button>').join('') +
      '</div>';
  } else {
    const p = mobPick();
    const est = mobEstMin(mobBuild(p.key));
    h +=
      '<h3 class="mob-t">' +
      esc($tf('Für dich: {t}', { t: $t(MOB_RT_TXT[p.key]) })) +
      ' <span class="muted">· ' +
      est +
      ' ' +
      esc($t('Min.')) +
      '</span></h3>' +
      (p.why.length ? '<p class="small muted">' + esc(mobWhyTxt(p)) + '</p>' : '') +
      '<div class="wu-btns"><button class="btn brand" type="button" data-act="mobGo" data-k="' +
      p.key +
      '">' +
      esc($t('Starten')) +
      '</button></div>';
  }
  if (!last) h += '<p class="small mob-hint"><button class="wu-link" type="button" data-act="mobTest">' + esc($t('Beweglichkeitstest machen (ca. 9 Min.)')) + '</button> ' + esc($t('für passende Vorschläge')) + '</p>';
  else if (due) h += '<p class="small mob-hint"><button class="wu-link" type="button" data-act="mobTest">' + esc($t('Re-Test fällig')) + '</button> ' + esc($tf('letzter Test vor {n} Tagen', { n: mobDays(last.d, td) })) + '</p>';
  return h + '</div>';
}
hbWrap('viewHeute', 'mobility', function (__next) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  const c = mobCard();
  if (!c) return h;
  const i = h.indexOf('<div class="stack">');
  return i < 0 ? h + c : h.slice(0, i + 19) + c + h.slice(i + 19);
});

/* ---------- Übersicht (Sheet) ---------- */
function mobHub() {
  const last = mobLastTest();
  const wk = mobWeekStats();
  const chip = k => '<button class="wu-chip" type="button" data-act="mobGo" data-k="' + k + '">' + esc($t(MOB_RT_TXT[k])) + ' <small>' + MOB_RT[k].min + '′</small></button>';
  const tog = (f, lab) => '<label class="row wu-tog"><span class="grow">' + esc(lab) + '</span><input type="checkbox" data-act="mobTog" data-f="' + f + '"' + (S.settings[f] ? ' checked' : '') + '></label>';
  let res = '';
  if (last) {
    res =
      '<div class="mob-res">' +
      Object.keys(MOB_TST)
        .map(k => {
          const ev = mobEval(k, (last.r || {})[k]);
          return '<span class="mob-dot ' + (ev ? ev.light : 'none') + '" title="' + esc(mobT(MOB_TST[k].i18n).name) + '"></span>';
        })
        .join('') +
      '<span class="small muted">' +
      esc($tf('Test vom {d}', { d: mobFmtD(last.d) })) +
      '</span><button class="wu-link" type="button" data-act="mobRes" data-id="' +
      last.id +
      '">' +
      esc($t('Ergebnis')) +
      '</button></div>';
  }
  openSheet(
    '<div class="wu-opts mob-hub"><h2>' +
      esc($t('Mobility')) +
      '</h2><p class="small muted">' +
      esc($tf('Diese Woche: {n}× Mobility, {m} Min.', { n: wk.n, m: wk.min })) +
      (MOB_ONDEMAND.includes((mobLog().slice(-1)[0] || {}).key) ? ' · ' + esc($tf('Stufe {s} von 4', { s: mobStage() })) : '') +
      '</p>' +
      (Object.keys(S.settings.mobLock || {}).length
        ? '<p class="wu-warn">' +
          esc($t('Nach Schmerz im Test gesperrt:')) +
          ' ' +
          Object.keys(S.settings.mobLock)
            .map(r => esc($t(MOB_REG_TXT[r] || r)) + ' <button class="wu-link" type="button" data-act="mobUnlock" data-r="' + r + '">' + esc($t('freigeben')) + '</button>')
            .join(' · ') +
          '</p>'
        : '') +
      (S.settings.mobOp ? '<p class="wu-warn">' + esc($t('Gesperrt bis zur ärztlichen Freigabe.')) + '</p>' : '') +
      '<div class="wu-lab">' +
      esc($t('Morgenroutine')) +
      '</div><div class="wu-chips">' +
      ['morning_5', 'morning_8', 'morning_12'].map(chip).join('') +
      '</div><div class="wu-lab">' +
      esc($t('Auf Abruf')) +
      '</div><div class="wu-chips">' +
      MOB_ONDEMAND.map(chip).join('') +
      '</div><div class="wu-lab">' +
      esc($t('Beweglichkeitstest')) +
      '</div>' +
      res +
      '<div class="wu-btns"><button class="btn' +
      (last ? '' : ' brand') +
      '" type="button" data-act="mobTest">' +
      esc(last ? $t('Neuer Test') : $t('Test starten')) +
      '</button>' +
      (mobTests().length > 1 ? '<button class="btn" type="button" data-act="mobHist">' + esc($t('Verlauf')) + '</button>' : '') +
      '</div><div class="wu-lab">' +
      esc($t('Einstellungen')) +
      '</div>' +
      tog('mobOff', $t('Mobility-Karte auf „Heute“ ausblenden')) +
      tog('mobNoMorning', $t('Morgens keine Morgenroutine vorschlagen')) +
      tog('wuNoBand', $t('Kein Band dabei')) +
      tog('wuNoBar', $t('Keine Stange')) +
      tog('mobHyper', $t('Hypermobil (sehr bewegliche Gelenke): kein passives Überdehnen')) +
      tog('mobPreg', $t('Schwanger (nur nach ärztlicher Freigabe): ohne Rücken- und Bauchlage')) +
      tog('mobOp', $t('Nach OP, Bruch oder Bandverletzung ohne Freigabe: Mobility sperren')) +
      '<p class="small muted">' +
      esc($t('Hybridblock stellt keine Diagnosen. Bei stechenden, ausstrahlenden Schmerzen, Taubheit oder Kribbeln: abbrechen und ärztlich abklären lassen.')) +
      '</p></div>'
  );
}

/* ---------- Beweglichkeitstest: Ablauf ---------- */
const MOBT = { run: null };
function mobTestStart() {
  MOBT.run = { i: 0, r: {}, pain: {}, keys: Object.keys(MOB_TST) };
  mobTestRender();
}
function mobIncl() {
  const g = MOBT.g;
  if (!g) return null;
  const n = Math.hypot(g.x, g.y, g.z) || 9.81;
  return Math.round((Math.acos(Math.min(1, Math.abs(g.y) / n)) * 180) / Math.PI);
}
function mobInclOn() {
  if (MOBT.on) return;
  MOBT.on = e => {
    const a = e.accelerationIncludingGravity;
    if (!a || a.y == null) return;
    MOBT.g = { x: a.x || 0, y: a.y || 0, z: a.z || 0 };
    const el = document.getElementById('mob-incl');
    if (el) el.textContent = mobIncl() + '°';
  };
  const go = () => window.addEventListener('devicemotion', MOBT.on);
  try {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') DeviceMotionEvent.requestPermission().then(s => s === 'granted' && go());
    else go();
  } catch (e) {
    go();
  }
}
function mobInclOff() {
  if (MOBT.on) window.removeEventListener('devicemotion', MOBT.on);
  MOBT.on = null;
  MOBT.g = null;
}
function mobTestRender() {
  const R = MOBT.run;
  const k = R.keys[R.i];
  const t = MOB_TST[k];
  const tx = mobT(t.i18n);
  const cur = R.r[k] || {};
  const n = R.keys.length;
  const segs = R.keys.map((x, j) => '<i class="' + (j < R.i ? 'd' : j === R.i ? 'on' : '') + '"></i>').join('');
  const sideLab = s => (s === 'l' ? $t('Links') : s === 'r' ? $t('Rechts') : '');
  const sides = t.sides ? ['l', 'r'] : ['v'];
  let inp = '';
  if (t.unit === 'lvl') {
    inp = sides
      .map(
        s =>
          '<div class="mob-side">' +
          (t.sides ? '<b>' + esc(sideLab(s)) + '</b>' : '') +
          (tx.lv || [])
            .map((l, j) => '<button class="wu-chip mob-lv' + (cur[s] === j ? ' on' : '') + '" type="button" data-act="mobLv" data-s="' + s + '" data-v="' + j + '"><span class="mob-dot ' + mobLvlLight(j) + '"></span>' + esc(l) + '</button>')
            .join('') +
          '</div>'
      )
      .join('');
  } else {
    inp =
      '<div class="mob-num">' +
      sides
        .map(
          s =>
            '<label class="field"><span>' +
            esc(t.sides ? sideLab(s) : t.unit === 'cm' ? $t('Abstand') : '') +
            '</span><input type="number" inputmode="decimal" step="' +
            (t.unit === 'cm' ? '0.5' : '1') +
            '" min="0" max="' +
            (t.unit === 'cm' ? 40 : 90) +
            '" data-act="mobNum" data-s="' +
            s +
            '" value="' +
            (cur[s] != null ? cur[s] : '') +
            '"><em>' +
            (t.unit === 'cm' ? $t('cm') : '°') +
            '</em></label>'
        )
        .join('') +
      '</div>';
    if (t.unit === 'deg')
      inp +=
        '<div class="mob-incl-box"><p class="small muted">' +
        esc($t('Handy längs an die Vorderseite des Schienbeins halten. Der Winkel zur Senkrechten wird angezeigt.')) +
        '</p><div class="row" style="gap:8px;align-items:center"><button class="btn sm" type="button" data-act="mobInclOn">' +
        esc($t('Mit Handy messen')) +
        '</button><b class="num mob-incl" id="mob-incl">' +
        (MOBT.on ? (mobIncl() != null ? mobIncl() + '°' : '…') : '') +
        '</b>' +
        (MOBT.on ? '<button class="btn sm" type="button" data-act="mobInclTake" data-s="l">' + esc($t('Links übernehmen')) + '</button><button class="btn sm" type="button" data-act="mobInclTake" data-s="r">' + esc($t('Rechts übernehmen')) + '</button>' : '') +
        '</div></div>';
  }
  openSheet(
    '<div class="wu-p mob-tst" id="mob-tst"><div class="wu-bar">' +
      segs +
      '</div><div class="wu-meta"><span class="wu-lab">' +
      esc($t('Beweglichkeitstest')) +
      '</span><span class="wu-lab">' +
      (R.i + 1) +
      ' / ' +
      n +
      '</span></div><h2 class="wu-name">' +
      esc(tx.name) +
      '</h2><ol class="mob-how">' +
      (tx.how || []).map(x => '<li>' + esc(x) + '</li>').join('') +
      '</ol>' +
      (R.pain[k] ? '<p class="wu-warn">' + esc($t('Wegen Schmerz übersprungen.')) + '</p>' : inp) +
      '<div class="wu-ctl"><button class="btn" type="button" data-act="mobTBack"' +
      (R.i ? '' : ' disabled') +
      '>‹</button><button class="btn brand grow" type="button" data-act="mobTNext">' +
      esc(R.i === n - 1 ? $t('Auswerten') : $t('Weiter')) +
      '</button></div><div class="wu-foot"><button class="wu-link" type="button" data-act="mobTPain">' +
      esc($t('Schmerz?')) +
      '</button><button class="wu-link" type="button" data-act="mobTQuit">' +
      esc($t('Beenden')) +
      '</button></div></div>'
  );
  const sc = document.getElementById('sheetCard');
  if (sc) sc.classList.add('wu-sheet');
}
function mobTestPainSheet() {
  const k = MOBT.run.keys[MOBT.run.i];
  openSheet(
    '<div class="wu-p"><h2 class="wu-name">' +
      esc($t('Was für ein Schmerz?')) +
      '</h2><div class="wu-chips mob-pain">' +
      '<button class="wu-chip" type="button" data-act="mobTPainT" data-t="sharp">' +
      esc($t('Stechend, ausstrahlend, Taubheit oder Kribbeln')) +
      '</button><button class="wu-chip" type="button" data-act="mobTPainT" data-t="strong">' +
      esc($t('Dumpf, aber stark (4 von 10 oder mehr)')) +
      '</button><button class="wu-chip" type="button" data-act="mobTPainT" data-t="none">' +
      esc($t('Nur normales Dehngefühl – weiter')) +
      '</button></div></div>'
  );
  MOBT.painK = k;
}
function mobTestPain(type) {
  const R = MOBT.run;
  const k = MOBT.painK;
  if (type === 'none') return mobTestRender();
  R.pain[k] = type;
  R.r[k] = { pain: type };
  openSheet(
    '<div class="wu-p"><h2 class="wu-name">' +
      esc(type === 'sharp' ? $t('Test abbrechen') : $t('Vorsicht')) +
      '</h2><p class="wu-cue">' +
      esc(
        type === 'sharp'
          ? $t('Bitte brich diesen Test ab. Stechende oder ausstrahlende Schmerzen gehören nicht zu einem normalen Dehngefühl. Lass das ärztlich oder physiotherapeutisch abklären.')
          : $t('Schmerz beim Test. Dehne diese Region nicht intensiv und zieh bei anhaltenden Beschwerden eine Fachperson hinzu.')
      ) +
      '</p><button class="btn brand block" type="button" data-act="mobTNext">' +
      esc($t('Nächster Test')) +
      '</button></div>'
  );
}
function mobTestSave() {
  const R = MOBT.run;
  mobInclOff();
  const has = Object.keys(R.r).some(k => {
    const x = R.r[k];
    return x.pain || ['l', 'r', 'v'].some(s => x[s] != null && x[s] !== '');
  });
  if (!has) {
    MOBT.run = null;
    closeSheet();
    return toast($t('Keine Werte eingetragen.'));
  }
  const rec = { id: 't' + Date.now().toString(36), d: today(), at: Date.now(), age: mobAge(), r: R.r };
  mobTests().push(rec);
  Object.keys(R.pain).forEach(k => {
    if (R.pain[k] === 'sharp') {
      S.settings.mobLock = S.settings.mobLock || {};
      S.settings.mobLock[MOB_TST_REG[k]] = today();
    }
  });
  save();
  MOBT.run = null;
  mobResult(rec.id);
}
function mobResult(id) {
  const all = mobTests();
  const i = all.findIndex(x => x.id === id);
  const rec = all[i];
  if (!rec) return;
  const prev = all[i - 1];
  const recs = [];
  let hint = 0;
  const rows = Object.keys(MOB_TST)
    .map(k => {
      const t = MOB_TST[k];
      const r = (rec.r || {})[k];
      const ev = mobEval(k, r);
      if (!ev) return '';
      if (ev.big) hint = 1;
      if ((ev.light === 'red' || ev.light === 'yellow') && !recs.includes(t.rt)) recs.push(t.rt);
      const ch = prev ? mobChange(k, r, (prev.r || {})[k]) : 0;
      const val = r.pain ? $t('Schmerz – übersprungen') : t.sides ? $t('L') + ' ' + mobFmtVal(k, r.l) + ' · ' + $t('R') + ' ' + mobFmtVal(k, r.r) : mobFmtVal(k, r.v);
      return (
        '<div class="mob-row"><span class="mob-dot ' +
        ev.light +
        '"></span><div><b>' +
        esc(mobT(t.i18n).name) +
        '</b><small>' +
        esc(val) +
        (ev.asym ? ' · ' + esc($t('Seitenunterschied')) : '') +
        '</small></div>' +
        (ch ? '<span class="mob-ch ' + (ch > 0 ? 'up' : 'dn') + '">' + esc(ch > 0 ? $t('echte Verbesserung') : $t('schlechter')) + '</span>' : '') +
        '</div>'
      );
    })
    .join('');
  openSheet(
    '<div class="wu-opts mob-hub"><h2>' +
      esc($t('Dein Beweglichkeitstest')) +
      '</h2><p class="small muted">' +
      esc(mobFmtD(rec.d)) +
      (prev ? ' · ' + esc($t('Eine Veränderung zählt erst, wenn sie größer ist als der Messfehler')) : '') +
      '</p>' +
      rows +
      (hint ? '<p class="wu-warn">' + esc($t('Sehr deutlicher Seitenunterschied. Wenn das nach einer früheren Verletzung auftritt oder Beschwerden macht, lass es physiotherapeutisch anschauen.')) + '</p>' : '') +
      (recs.length
        ? '<div class="wu-lab">' + esc($t('Empfohlene Routinen')) + '</div><div class="wu-chips">' + recs.map(k => '<button class="wu-chip" type="button" data-act="mobGo" data-k="' + k + '">' + esc($t(MOB_RT_TXT[k])) + ' <small>' + MOB_RT[k].min + '′</small></button>').join('') + '</div><p class="small muted">' + esc($t('3–4 Mal pro Woche, Re-Test in 4 Wochen.')) + '</p>'
        : '<p class="wu-done">' + esc($t('Alles im grünen Bereich. Zum Erhalten reicht 1–2 Mal pro Woche, Re-Test in 8 Wochen.')) + '</p>') +
      '<button class="btn block" type="button" data-act="mobHub">' +
      esc($t('Zur Übersicht')) +
      '</button></div>'
  );
}
function mobHist() {
  const all = mobTests().slice(-8).reverse();
  openSheet(
    '<div class="wu-opts mob-hub"><h2>' +
      esc($t('Verlauf')) +
      '</h2><table class="mob-hist"><tr><th></th>' +
      Object.keys(MOB_TST)
        .map(k => '<th title="' + esc(mobT(MOB_TST[k].i18n).name) + '">' + esc(mobT(MOB_TST[k].i18n).name.split(/[ /(]/)[0]) + '</th>')
        .join('') +
      '</tr>' +
      all
        .map(
          t =>
            '<tr data-act="mobRes" data-id="' +
            t.id +
            '"><td>' +
            esc(mobFmtD(t.d)) +
            '</td>' +
            Object.keys(MOB_TST)
              .map(k => {
                const ev = mobEval(k, (t.r || {})[k]);
                return '<td><span class="mob-dot ' + (ev ? ev.light : 'none') + '"></span></td>';
              })
              .join('') +
            '</tr>'
        )
        .join('') +
      '</table><button class="btn block" type="button" data-act="mobHub">' +
      esc($t('Zurück')) +
      '</button></div>'
  );
}
const mobFmtD = d => {
  try {
    return new Date(d + 'T12:00').toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' });
  } catch (e) {
    return d;
  }
};

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act^="mob"]');
  if (!b) return;
  const a = b.dataset.act;
  const R = MOBT.run;
  switch (a) {
    case 'mobGo':
      mobStart(b.dataset.k);
      break;
    case 'mobHub':
      mobHub();
      break;
    case 'mobTest':
      mobTestStart();
      break;
    case 'mobUnlock':
      if (S.settings.mobLock) {
        delete S.settings.mobLock[b.dataset.r];
        if (!Object.keys(S.settings.mobLock).length) delete S.settings.mobLock;
        save();
      }
      mobHub();
      break;
    case 'mobHist':
      mobHist();
      break;
    case 'mobRes':
      mobResult(b.dataset.id);
      break;
    case 'mobLv':
      if (R) {
        const k = R.keys[R.i];
        R.r[k] = R.r[k] || {};
        R.r[k][b.dataset.s] = +b.dataset.v;
        b.parentElement.querySelectorAll('.mob-lv').forEach(x => x.classList.toggle('on', x === b));
      }
      break;
    case 'mobInclOn':
      mobInclOn();
      if (R) setTimeout(mobTestRender, 300);
      break;
    case 'mobInclTake':
      if (R && mobIncl() != null) {
        const k = R.keys[R.i];
        R.r[k] = R.r[k] || {};
        R.r[k][b.dataset.s] = mobIncl();
        mobTestRender();
      }
      break;
    case 'mobTNext':
      if (R) {
        if (R.i >= R.keys.length - 1) return mobTestSave();
        R.i++;
        mobInclOff();
        mobTestRender();
      }
      break;
    case 'mobTBack':
      if (R && R.i > 0) {
        R.i--;
        mobTestRender();
      }
      break;
    case 'mobTPain':
      if (R) mobTestPainSheet();
      break;
    case 'mobTPainT':
      if (R) mobTestPain(b.dataset.t);
      break;
    case 'mobTQuit':
      mobInclOff();
      MOBT.run = null;
      closeSheet();
      break;
  }
});
document.addEventListener('input', e => {
  const b = e.target.closest && e.target.closest('[data-act="mobNum"]');
  if (!b || !MOBT.run) return;
  const R = MOBT.run;
  const k = R.keys[R.i];
  R.r[k] = R.r[k] || {};
  const v = parseFloat(String(b.value).replace(',', '.'));
  if (isNaN(v)) delete R.r[k][b.dataset.s];
  else R.r[k][b.dataset.s] = v;
});
document.addEventListener('change', e => {
  const b = e.target.closest && e.target.closest('[data-act="mobTog"]');
  if (!b) return;
  if (b.checked) S.settings[b.dataset.f] = true;
  else delete S.settings[b.dataset.f];
  save();
  if (route && route.name === 'heute') render();
});
