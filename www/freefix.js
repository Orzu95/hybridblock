'use strict';
/* ======================= FEEDBACK TESTNUTZERIN (30.11.2026) =======================
   1. Ohne Plan = freies Training: Ein „Noch kein Plan“ mit leeren Einheiten (A/B/C ohne geplante Übungen) zeigte Blöcke, Phasen und
      „Einheit C erledigt 0/0“. Solche Einheiten werden in freie Kraft-Trainings umgewandelt (Sätze bleiben erhalten, Original im Archiv),
      danach gilt die Ansicht „Freies Training“: jedes Mal „+ Krafttraining“ und Übungen eintragen.
   2. Eigene Übungen (S.settings.customEx): im Auswahlfenster und nach dem Gerätefoto „Eigene Übung anlegen“ (Name, Hauptmuskel,
      zweiter Muskel). Zählt ins Volumen wie jede andere Übung.
   3. Coach-Ansicht in der Sprache des Coaches: Wochen-Check-in wird aus den Daten des Athleten neu berechnet (revInLang),
      Einheitsnamen wie „Тренировка C“ / „Session C“ werden übersetzt (sessTitleTr). */

/* ---------- 1. freies Training ---------- */
function noPlanFix() {
  if ((typeof VIEW !== 'undefined' && VIEW) || !S.plan || !S.plan.noPlan) return false;
  const ses = S.plan.sessions || [];
  if (!ses.length) return false;
  const planned = ses.some(x => x.base || (x.add || []).length) || (S.plan.wkPlans && Object.keys(S.plan.wkPlans).length);
  if (planned) return false; /* selbst gebauter Plan: nicht anfassen */
  const acts = [];
  Object.keys(S.sessions || {}).forEach(key => {
    const s = S.sessions[key];
    const m = /^w(\d+)-([A-Z])$/.exec(key);
    if (!s || !m) return;
    const t = ses.find(x => x.k === m[2]);
    const exercises = [];
    const extra = s.extra || [];
    Object.keys(s.logs || {}).forEach(slot => {
      const lg = s.logs[slot];
      const ex = (lg && lg.ex) || (extra.find(x => x.slot === slot) || {}).ex;
      const sets = ((lg && lg.sets) || []).filter(Boolean);
      if (!ex || !LIB[ex] || !sets.length) return;
      exercises.push({ ex, sets: sets.map(x => Object.assign({}, x)) });
    });
    if (!exercises.length) return;
    const ts = exercises.flatMap(e => e.sets.map(x => x.t).filter(Boolean));
    const date = s.date || (ts.length ? iso(new Date(Math.min(...ts))) : today());
    /* Review Befund 10: feste id aus der Einheit, damit zwei Geräte dieselbe Aktivität erzeugen (Sync führt sie zusammen) */
    const a = { id: 'np-' + key, type: 'kraft', date, week: +m[1], src: 'manual', exercises, fromSess: key };
    if (ts.length) {
      a.t0 = Math.min(...ts);
      a.start = new Date(a.t0).toTimeString().slice(0, 5);
    }
    if (s.end && num(s.end.dur)) a.dur = num(s.end.dur);
    else if (ts.length > 1) a.dur = Math.max(1, Math.round((Math.max(...ts) - Math.min(...ts)) / 60000) + 2);
    if (s.end && s.end.rpe != null) a.rpe = s.end.rpe;
    acts.push(a);
  });
  S.archive = S.archive || [];
  S.archive.push({ plan: JSON.parse(JSON.stringify(S.plan)), sessions: S.sessions, block: S.block, until: today(), reason: 'free' });
  acts.forEach(a => {
    if (!S.activities.some(x => x.id === a.id || x.fromSess === a.fromSess)) S.activities.push(a);
  });
  S.plan.sessions = [];
  S.plan.free = true;
  S.sessions = {};
  S.block = { week: 1, startedOn: null };
  S.meta.modAt = Date.now();
  try {
    applyPlan();
  } catch (e) {
    logErr('freefix:1', e, 1);
  }
  ui.week = null;
  save();
  return acts.length;
}
/* Reparatur (hb-v141): nach der Umwandlung setzte loadState wegen leerer Einheiten den Standardplan „Ganzkörper 3×“ ein.
   Zurück auf freies Training, solange in diesem Plan noch kein Satz abgehakt ist; Titel „Тренировка A“ der umgewandelten Trainings entfernen. */
function noPlanRepair() {
  if ((typeof VIEW !== 'undefined' && VIEW) || !S.plan) return false;
  let ch = false;
  S.activities.forEach(a => {
    if (a.fromSess && a.title && /^(Einheit|Тренировка|Session|Workout|Training)\s+[A-Z]$/i.test(a.title)) {
      delete a.title;
      ch = true;
    }
  });
  const ar = (S.archive || [])[S.archive.length - 1];
  const anyDone = Object.values(S.sessions || {}).some(s => s && Object.values(s.logs || {}).some(lg => (lg.sets || []).some(x => x && x.done)));
  if (ar && ar.reason === 'free' && !S.plan.noPlan && S.plan.tpl === 'gk3' && !anyDone && (!S.plan.v || S.plan.v <= 1)) {
    S.plan = Object.assign(JSON.parse(JSON.stringify(ar.plan)), { sessions: [], free: true, noPlan: true });
    S.sessions = {};
    S.block = { week: 1, startedOn: null };
    S.settings.dayMap = {};
    applyPlan();
    ui.week = null;
    ch = true;
  }
  if (ch) {
    S.meta.modAt = Date.now();
    save();
  }
  return ch;
}
let NPF_DONE = false;
hbWrap('render', 'freefix', function (__next) {
  if (!NPF_DONE) {
    NPF_DONE = true;
    try {
      cxReg(); /* eigene Übungen zuerst registrieren (Befund 10), sonst fehlen ihre Sätze in der Umwandlung */
      noPlanRepair();
      const n = noPlanFix();
      if (n) setTimeout(() => toast($tf('Freies Training: {n} Einheiten übernommen', { n })), 400);
    } catch (e) {
      console.warn(e);
    }
  }
  cxReg();
  return __next.apply(this, Array.prototype.slice.call(arguments, 1));
});
/* Freies Training: großer Start-Knopf statt „Training planen“ */
const __ff_npc = noPlanCard;
noPlanCard = function () {
  const h = __ff_npc.apply(this, arguments);
  if (S.plan.waiting || h.indexOf('data-act="gymFree"') >= 0) return h;
  const i = h.indexOf('<div class="row" style="margin-top:12px">');
  const btn = '<button class="btn brand block" data-act="gymFree" type="button" style="margin-top:12px">' + hbIco('training', 18) + ' ' + $t('Krafttraining starten') + '</button>';
  return i < 0 ? h + btn : h.slice(0, i) + btn + h.slice(i);
};

/* ---------- 2. eigene Übungen ---------- */
const cxList = () => (Array.isArray(S.settings.customEx) ? S.settings.customEx : []);
function cxReg() {
  cxList().forEach(c => {
    if (!c || !c.id || !c.name) return;
    const mus = {};
    if (c.m1 && MUSCLES[c.m1]) mus[c.m1] = 1;
    if (c.m2 && MUSCLES[c.m2] && c.m2 !== c.m1) mus[c.m2] = 0.5;
    if (LIB[c.id] && LIB[c.id].name === c.name && JSON.stringify(LIB[c.id].muscles) === JSON.stringify(mus)) return;
    LIB[c.id] = { id: c.id, name: c.name, muscles: mus, alts: [], note: '', custom: true };
    if (typeof EX_EQ !== 'undefined') EX_EQ[c.id] = [];
  });
}
function cxSheet(aid, name) {
  const opts = sel =>
    '<option value="">–</option>' +
    Object.keys(MUSCLES)
      .map(m => '<option value="' + m + '"' + (m === sel ? ' selected' : '') + '>' + esc(MUSCLES[m]) + '</option>')
      .join('');
  openSheet(
    sheetHead($t('Eigene Übung anlegen')) +
      '<div class="fields" style="margin-top:10px"><div class="field" style="flex:1 1 100%"><label for="cx-n">' +
      $t('Name') +
      '</label><input id="cx-n" maxlength="60" value="' +
      esc(name || '') +
      '"></div><div class="field"><label for="cx-m1">' +
      $t('Hauptmuskel') +
      '</label><select id="cx-m1">' +
      opts('') +
      '</select></div><div class="field"><label for="cx-m2">' +
      $t('Zweiter Muskel (optional)') +
      '</label><select id="cx-m2">' +
      opts('') +
      '</select></div></div><p class="small muted">' +
      $t('Der Hauptmuskel zählt voll, der zweite halb ins Wochenvolumen.') +
      '</p><div class="row" style="margin-top:12px;gap:8px"><button class="btn" data-act="' +
      (/^swap:/.test(aid || '') ? 'cxBackVar' : 'freeAddEx') +
      '" data-aid="' +
      esc(aid) +
      '" type="button">' +
      $t('Zurück') +
      '</button><div class="grow"></div><button class="btn brand" data-act="cxSave" data-aid="' +
      esc(aid) +
      '" type="button">' +
      $t('Anlegen und hinzufügen') +
      '</button></div>'
  );
}
/* Eigene Alternative im Variantenfenster (Wunsch 10.12., korrigiert 12.12.): beliebige Übung aus der Suche wählen
   (oder dort eine eigene anlegen). Der Knopf sitzt jetzt in der Karte, nicht mehr über dem Fenster. */
const __cx_vs = variantsSheet;
variantsSheet = function (w, k, slot) {
  const r = __cx_vs.apply(this, arguments);
  const card = document.getElementById('sheetCard');
  if (card && !document.getElementById('cxalt')) {
    const html =
      '<div id="cxalt" style="margin-top:14px"><button class="btn fog block" data-act="cxSearch" data-slot="' +
      esc(slot) +
      '" type="button">🔍 ' +
      $t('Andere Übung suchen') +
      '</button><p class="small muted" style="margin:6px 2px 0">' +
      $t('Keine passt? Such dir jede Übung aus der Bibliothek aus oder leg eine eigene an. Es gilt die Auswahl oben.') +
      '</p></div>';
    const h = [...card.querySelectorAll('h3, h2')].find(x => /Gerät fehlt/.test(x.textContent) || x.textContent.trim() === $t('Gerät fehlt?'));
    if (h) h.insertAdjacentHTML('beforebegin', html);
    else card.insertAdjacentHTML('beforeend', html);
  }
  return r;
};
/* Auswahl aus der Suche mit aid „swap:<slot>“ = Tausch wie in der Variantenliste */
window.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-act="freePickEx"]');
    if (!b || !/^swap:/.test(b.dataset.aid || '')) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const el = document.createElement('div');
    el.dataset.act = 'doswap';
    el.dataset.slot = b.dataset.aid.slice(5);
    el.dataset.ex = b.dataset.ex;
    el.style.display = 'none';
    document.getElementById('sheetCard').appendChild(el);
    el.click();
    el.remove();
  },
  true
);
const __cx_pick = exPickSheet;
exPickSheet = function (aid, q) {
  const r = __cx_pick.apply(this, arguments);
  const list = document.getElementById('exlist');
  if (list && !document.getElementById('cxbtn'))
    list.insertAdjacentHTML('afterend', '<button id="cxbtn" class="btn fog block" data-act="cxNew" data-aid="' + esc(aid) + '" type="button" style="margin-top:10px">+ ' + $t('Eigene Übung anlegen') + '</button>');
  return r;
};
/* Suchfeld: Text als Namensvorschlag mitnehmen */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'cxSearch') {
    exPickSheet('swap:' + b.dataset.slot, '');
    const card = document.getElementById('sheetCard');
    if (card)
      card.insertAdjacentHTML(
        'beforeend',
        '<button class="btn block" style="margin-top:8px" data-act="cxBackVar" data-aid="swap:' + esc(b.dataset.slot) + '" type="button">' + $t('Zurück zu den Varianten') + '</button>'
      );
    return;
  }
  if (a === 'cxBackVar') {
    const r = sessFromRoute();
    if (r) variantsSheet(r.w, r.k, String(b.dataset.aid).slice(5));
  } else if (a === 'cxNew') {
    const q = document.getElementById('exq');
    cxSheet(b.dataset.aid, b.dataset.name || (q && q.value) || '');
  } else if (a === 'cxSave') {
    const name = ($('#cx-n').value || '').trim().slice(0, 60),
      m1 = $('#cx-m1').value,
      m2 = $('#cx-m2').value;
    if (!name) return toast($t('Bitte einen Namen eintragen.'));
    if (!m1) return toast($t('Bitte den Hauptmuskel wählen.'));
    const id = 'cx_' + uid();
    S.settings.customEx = cxList().concat([{ id, name, m1, m2: m2 && m2 !== m1 ? m2 : '' }]);
    save();
    cxReg();
    /* wie ein Klick auf die Übung in der Liste: gleiches Ziel (freies Training, Einheit, Vorlage);
       aus dem Variantenfenster („swap:<slot>“) wird die eigene Übung als Alternative eingetauscht */
    const sw = /^swap:(.+)$/.exec(b.dataset.aid || '');
    const el = document.createElement('div');
    el.dataset.act = sw ? 'doswap' : 'freePickEx';
    if (sw) el.dataset.slot = sw[1];
    else el.dataset.aid = b.dataset.aid;
    el.dataset.ex = id;
    el.style.display = 'none';
    document.getElementById('sheet').appendChild(el);
    el.click();
    el.remove();
    toast($tf('„{n}“ angelegt', { n: name }));
  }
});

/* ---------- 3. Coach-Ansicht in der Sprache des Coaches ---------- */
function sessTitleTr(t) {
  const m = /^(Einheit|Тренировка|Session|Workout|Training)\s+([A-Z])$/i.exec(String(t || '').trim());
  return m ? $t('Einheit ' + m[2].toUpperCase()) : $t(t || '');
}
const REV_TR = {};
function withState(state, fn) {
  const own = S,
    sv = save,
    ps = persist;
  try {
    save = () => {};
    persist = () => {};
    S = loadState(JSON.stringify(state));
    applyPlan();
    return fn();
  } finally {
    S = own;
    save = sv;
    persist = ps;
    applyPlan();
  }
}
function revInLang(uid2, rv) {
  const k = uid2 + ':' + rv.key + ':' + LANG;
  if (REV_TR[k]) return REV_TR[k];
  const st = ADMIN.states && ADMIN.states[uid2];
  if (st === undefined) {
    if (!REV_TR['l:' + uid2]) {
      REV_TR['l:' + uid2] = 1;
      loadClientState(uid2)
        .then(() => render())
        .catch(() => {});
    }
    return null;
  }
  if (!st || !st.state) return null;
  let r = null;
  try {
    r = withState(st.state, () => analyzeWeek(rv.w));
  } catch (e) {
    logErr('freefix:rev', e, 1);
    return null;
  }
  if (!r) return null;
  /* Entscheidungen (übernommen / abgelehnt) aus dem gespeicherten Stand behalten */
  r.sugs.forEach(s => {
    const o = rv.sugs.find(x => x.id === s.id);
    if (o) {
      s.st = o.st;
      if (o.by) s.by = o.by;
    }
  });
  REV_TR[k] = Object.assign({}, r, { key: rv.key, w: rv.w, lang: LANG });
  return REV_TR[k];
}
