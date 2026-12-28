/* Hybridblock – Zusatzmodule (z. B. Iron Grip) ohne eigene Trainingstage (hb-v182)
   Module laufen nicht als eigene Einheiten (ORDER ohne x.mod, siehe applyPlan). Die App hängt jede Modul-Einheit
   an einen Trainingstag der Woche, an dem man sowieso im Gym ist:
   - Krafttage im Gym; Cardio/HIIT nur, wenn sie im Gym stattfinden (Laufband, Air-Bike, Rudergerät …).
     Draußen, Schwimmen oder Laufen im Freien: nie. Unklar (z. B. Z2 „Rudern, Rad, Schwimmen“): die App fragt.
   - Nie an ZNS-schweren Tagen: Testwoche, mehrere schwere Hauptübungen (RPE ≥ 8,5 bei ≤ 5 Wdh.), sehr viele Sätze,
     oder die Einheit war tatsächlich maximal hart (Session-RPE ≥ 9).
   - Bevorzugt kurze Einheiten (HIIT, Z2 im Gym), Abstand zwischen Modul-Tagen, beim Griff-Modul keine schweren Zieh-Tage.
   - Am Tag selbst zählen Bereitschaft (Schlaf, Ruhepuls, HRV, Energie), Härte der Einheit und Wochenbelastung.
   Der Nutzer entscheidet mit: „Heute nicht“ (die App legt die Einheit auf den nächsten passenden Tag),
   „Im Gym?“ bei unklarem Ort, Frage am Ende der Einheit, Push um 18 Uhr am geplanten Tag.
   Gespeichert in S.wk[w].md = { no: [Datum], ven: { Datum: 'gym' | 'out' } } und S.settings.mdVen[k] (Standard-Ort pro Einheit). */
'use strict';
const MD_META = { irongrip: { grip: true, min: 15 } };
const MD_GYM_ACT = ['laufband', 'indoorrad', 'rudern', 'airbike', 'skierg', 'crosstrainer', 'stepper', 'hiit', 'zirkel', 'kraft'];
const MD_OUT_ACT = ['joggen', 'trail', 'gehen', 'nordic', 'wandern', 'rad', 'mtb', 'ebike', 'schwimmen', 'freiwasser', 'rudernboot', 'kajak'];
const MD_GYM_DEV = ['Air-Bike', 'Incline-Laufband', 'Laufband', 'Ergometer', 'Rudergerät', 'Rad / Ergometer', 'Incline Walk', 'Stepper'];
const MD_OUT_DEV = ['Draußen', 'Schwimmen', 'Joggen'];
const MD_GRIP = /(^|_)(dl|trap|rdl|sldl|row|rows|pullup|pu|chinup|carry|farmer|shrug|clean|snatch|swing|hold|hang|deficit)(_|$)/;
const mdMods = () => ((S.plan && S.plan.mods) || []).filter(id => S.plan.sessions.some(x => x.mod === id));
const mdUnits = id => S.plan.sessions.filter(x => x.mod === id).map(x => x.k);
const mdOf = k => (SESS[k] && SESS[k].mod) || null;
const mdName = id => $t((typeof LIBRARY !== 'undefined' && LIBRARY[id] && LIBRARY[id].name) || id);
const mdMin = id => (MD_META[id] && MD_META[id].min) || 15;
const mdW = w => {
  const o = WK(w);
  o.md = o.md || { no: [], ven: {} };
  o.md.no = o.md.no || [];
  o.md.ven = o.md.ven || {};
  return o.md;
};
const mdPeek = w => (wkPeek(w).md || { no: [], ven: {} });

/* ---------- Ort der Einheit: 'gym' | 'out' | null (unklar) ---------- */
function mdDevKind(dev) {
  if (!dev) return null;
  if (MD_GYM_DEV.some(x => dev === x || dev === $t(x))) return 'gym';
  if (MD_OUT_DEV.some(x => dev === x || dev === $t(x))) return 'out';
  return null;
}
function mdActKind(a) {
  if (!a) return null;
  if (a.src === 'gps') return 'out';
  return MD_GYM_ACT.includes(a.type) ? 'gym' : MD_OUT_ACT.includes(a.type) ? 'out' : null;
}
function mdLoggedVenue(w, k) {
  const s = peekSess(w, k),
    c = (s && s.cardio) || {};
  return mdDevKind(c.dev) || mdActKind(countsAsActivity(w, k));
}
function mdVenue(w, k, d) {
  if (isGym(k)) return 'gym';
  const v = mdLoggedVenue(w, k);
  if (v) return v;
  const ans = d && mdPeek(w).ven[d];
  if (ans) return ans;
  const def = (S.settings.mdVen || {})[k];
  if (def) return def;
  for (let x = w - 1; x >= 1 && x >= w - 4; x--) {
    const vv = mdLoggedVenue(x, k);
    if (vv) return vv;
  }
  /* Originaltext (deutsch) aus Plan oder Vorlage, nicht die Übersetzung */
  const ps = S.plan.sessions.find(x => x.k === k) || {};
  const raw = ps.sub || (sessDef(ps) || {}).sub || '';
  const sp = cardioSpec(w, k) || {};
  const gymTxt = /laufband|air-?bike|rudergerät|ergometer|incline|stepper|skierg|crosstrainer|treadmill/i.test(raw);
  const outTxt = /schwimm|draußen|outdoor|freien|wald|gelände/i.test(raw);
  if (gymTxt && !outTxt && !/schwimm|joggen|rad\b/i.test(raw)) return 'gym';
  if (outTxt && !gymTxt) return 'out';
  if (sp.run && !gymTxt) return 'out';
  return null;
}

/* ---------- Belastung der Gast-Einheit ---------- */
function mdHeavy(w, k) {
  if (!isGym(k)) return false;
  if (phase(w) === 'test') return true;
  const L = sessLoad(w, k);
  if (L && L.rpe != null && L.rpe >= 9) return true;
  const pl = planFor(w, k).filter(p => !p.om);
  const sets = pl.reduce((a, p) => a + (num(p.sets) || 0), 0);
  const heavy = pl.filter(p => {
    if (p.type !== 'main' || p.rpe == null || p.rpe < 8.5) return false;
    const r = repRange(p.reps);
    return r && r.hi <= 5;
  }).length;
  return heavy >= 2 || (heavy >= 1 && sets >= 20) || sets >= 28;
}
function mdGripLoad(w, k) {
  if (!isGym(k)) return 0;
  return planFor(w, k)
    .filter(p => !p.om && MD_GRIP.test(actualEx(w, k, p) || p.ex))
    .reduce((a, p) => a + (num(p.sets) || 0) * (p.type === 'main' ? 1.5 : 1), 0);
}
function mdHostMin(w, k) {
  const L = sessLoad(w, k);
  if (L && L.dur) return L.dur;
  if (isGym(k)) return Math.round(planFor(w, k).filter(p => !p.om).reduce((a, p) => a + (num(p.sets) || 0), 0) * 2.6) + 8;
  const sp = cardioSpec(w, k) || {};
  if (sp.mode === 'int') return Math.round((sp.reps || 4) * ((sp.dur || 4) + (sp.rest || 3)) + (sp.warm || 10) + (sp.cool || 5));
  return sp.min || 45;
}
/* Signale am Tag selbst: bad = eher nicht, warn = nur wenn du dich frisch fühlst */
function mdSignals(w, k, d) {
  const bad = [],
    warn = [];
  if (d !== today()) return { bad, warn };
  const dr = typeof dailyReadiness === 'function' ? dailyReadiness(d) : null;
  if (dr && dr.score != null) {
    if (dr.score < 45) bad.push($tf('Bereitschaft heute niedrig ({n}/100)', { n: dr.score }));
    else if (dr.score < 60) warn.push($tf('Bereitschaft mittel ({n}/100)', { n: dr.score }));
  }
  const h = S.health[d] || {};
  if (h.sleepMin != null && h.sleepMin < 360) warn.push($tf('Wenig Schlaf ({t})', { t: fmtMin(h.sleepMin) }));
  const feel = num((S.daily[d] || {}).feel);
  if (feel != null && feel <= 2) bad.push($t('Energie heute niedrig'));
  let L = sessLoad(w, k);
  /* Fix 16.12.: bei Ausdauer-/HIIT-Gastgebern kommt die Session-RPE auch aus dem Abschluss-Bogen (s.end) */
  const ps = peekSess(w, k),
    er = ps && ps.end ? num(ps.end.rpe) : null;
  if (er != null && (!L || L.rpe == null)) L = Object.assign({}, L || {}, { rpe: er, dur: (L && L.dur) || num(ps.end.dur) || 0 });
  if (L && L.rpe != null && L.rpe >= 9) bad.push($tf('Die Einheit war sehr hart (RPE {r})', { r: fmt(L.rpe) }));
  else if (L && L.rpe != null && L.rpe >= 8 && L.dur >= 75) warn.push($t('Lange, harte Einheit'));
  try {
    const a = weekLoad(d).tot,
      c = [7, 14, 21].map(i => weekLoad(addDays(d, -i)).tot).filter(x => x > 0);
    const avg = c.length ? c.reduce((x, y) => x + y, 0) / c.length : 0;
    if (avg > 0 && a / avg > 1.3) warn.push($t('Wochenbelastung deutlich über deinem Schnitt'));
  } catch (e) {}
  return { bad, warn };
}

/* ---------- Planung der Woche ---------- */
function mdEval(id, w, h) {
  const why = [];
  const ven = mdVenue(w, h.k, h.d);
  if (ven === 'out') return { ok: false, why: [$t('nicht im Gym')] };
  if (mdHeavy(w, h.k)) return { ok: false, why: [$t('schwerer Tag, Nervensystem schonen')] };
  let sc = 3;
  if (ven == null) {
    sc -= 1.5;
    why.push($t('Ort unklar'));
  }
  const min = mdHostMin(w, h.k);
  if (min <= 45) sc += 1.5;
  else if (min >= 80) sc -= 1.5;
  if (isCardio(h.k) && ven === 'gym') sc += 1;
  if (MD_META[id] && MD_META[id].grip) {
    const g = mdGripLoad(w, h.k);
    if (g >= 10) sc -= 2;
    else if (g >= 5) sc -= 1;
  }
  if (h.d === today()) {
    const sg = mdSignals(w, h.k, h.d);
    if (sg.bad.length) return { ok: false, why: sg.bad };
    sc -= sg.warn.length;
  }
  return { ok: true, sc, ask: ven == null, why };
}
const MD_CACHE = { key: '', v: null };
function mdPlan(w) {
  const key = w + '|' + today() + '|' + (S.meta.modAt || 0) + '|' + JSON.stringify(wkPeek(w).md || 0) + '|' + JSON.stringify(S.settings.mdVen || 0);
  if (MD_CACHE.key === key && MD_CACHE.v) return MD_CACHE.v;
  const t = today(),
    out = { units: {}, days: {} };
  if (!mdMods().length) return out;
  let pl;
  try {
    pl = wkPlan(w);
  } catch (e) {
    return out;
  }
  const no = mdPeek(w).no;
  const hostsBy = {};
  pl.items
    .filter(it => it.date && it.st !== 'skipped' && it.st !== 'merged' && SESS[it.k])
    .forEach(it => (hostsBy[it.date] = hostsBy[it.date] || []).push(it.k));
  const used = new Set();
  mdMods().forEach(id => {
    const units = mdUnits(id);
    const open = [];
    units.forEach(u => {
      const pr = sessProgress(w, u),
        s = peekSess(w, u);
      if (pr.done) {
        out.units[u] = { id, st: pr.skipped ? (pr.off ? 'off' : 'skip') : 'done', d: s && s.date };
        if (s && s.date) used.add(s.date);
      } else if (s && s.date === t) {
        out.units[u] = { id, st: 'running', d: t };
        used.add(t);
        out.days[t] = { id, u, host: null, run: true };
      } else open.push(u);
    });
    /* Kandidaten: ein Tag, beste Gast-Einheit des Tages */
    const cands = [];
    Object.keys(hostsBy)
      .sort()
      .forEach(d => {
        if (d < t || used.has(d) || no.includes(d)) return;
        let best = null;
        /* tatsächlich an diesem Tag trainierte Einheit hat Vorrang vor nur geplanten */
        const real = hostsBy[d].filter(k => (peekSess(w, k) || {}).date === d);
        (real.length ? real : hostsBy[d]).forEach(k => {
          const e = mdEval(id, w, { k, d });
          if (e.ok && (!best || e.sc > best.sc)) best = Object.assign({ k, d }, e);
        });
        if (best) cands.push(best);
      });
    /* beste Auswahl mit Abstand (Nachbartage kosten Punkte), Reihenfolge der Einheiten bleibt */
    const n = Math.min(open.length, cands.length);
    let pick = [],
      bestSc = -1e9;
    const gap = (a, b) => Math.abs((parseISO(a) - parseISO(b)) / 864e5);
    const doneDays = [...used];
    const rec = (start, chosen) => {
      if (chosen.length === n) {
        let sc = chosen.reduce((a, c) => a + c.sc, 0);
        const ds = chosen.map(c => c.d).concat(doneDays);
        for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) if (gap(ds[i], ds[j]) < 2) sc -= 2;
        sc -= chosen.reduce((a, c, i) => a + gap(c.d, t) * 0.05 * (i + 1), 0);
        if (sc > bestSc) {
          bestSc = sc;
          pick = chosen.slice();
        }
        return;
      }
      for (let i = start; i < cands.length; i++) rec(i + 1, chosen.concat(cands[i]));
    };
    if (n) rec(0, []);
    open.forEach((u, i) => {
      const c = pick[i];
      if (c) {
        out.units[u] = { id, st: 'plan', d: c.d, host: c.k, ask: c.ask, why: c.why };
        out.days[c.d] = { id, u, host: c.k, ask: c.ask };
        used.add(c.d);
      } else out.units[u] = { id, st: 'none' };
    });
  });
  /* nur innerhalb eines Durchlaufs zwischenspeichern (Ansicht baut mehrfach ab), danach neu rechnen */
  MD_CACHE.key = key;
  MD_CACHE.v = out;
  clearTimeout(MD_CACHE.t);
  MD_CACHE.t = setTimeout(() => (MD_CACHE.v = null), 0);
  return out;
}

/* ---------- Aktionen ---------- */
function mdDecline(w, d) {
  const m = mdW(w);
  if (!m.no.includes(d)) m.no.push(d);
  save();
}
function mdNextTxt(w, u) {
  const x = mdPlan(w).units[u];
  return x && x.st === 'plan'
    ? $tf('Neuer Vorschlag: {d} nach {h}.', { d: fmtDay(x.d), h: $t(SESS[x.host].title) })
    : $t('Diese Woche passt kein Gym-Tag mehr. Das Modul läuft nächste Woche weiter.');
}
const mdUnitLbl = u => $t(SESS[u].title) + (SESS[u].sub ? ' · ' + $t(SESS[u].sub) : '');

/* ---------- Anzeige: Training-Liste (Markierung am Gast-Tag + Modul-Karte) ---------- */
function mdRow(w, u, x) {
  const id = x.id;
  const st =
    x.st === 'done'
      ? $t('erledigt')
      : x.st === 'running'
        ? $t('läuft')
        : x.st === 'plan'
          ? fmtDay(x.d) + ' · ' + $tf('nach {h}', { h: $t(SESS[x.host].title) })
          : x.st === 'off'
            ? $t('entfällt diese Woche')
            : x.st === 'skip'
              ? $t('übersprungen')
              : $t('passt diese Woche nicht mehr');
  const dot = x.st === 'done' ? 'green' : x.st === 'plan' || x.st === 'running' ? 'iris' : 'mist';
  return (
    '<a class="li md-li" href="#training/' +
    sKey(w, u) +
    '"><span class="badge sm md-b">+</span><div class="grow"><b>' +
    esc($t(SESS[u].title)) +
    '</b><small>' +
    esc(st) +
    '</small></div><span class="tag"><span class="dot ' +
    dot +
    '"></span>' +
    esc(x.st === 'plan' && x.ask ? $t('Ort klären') : x.st === 'done' ? $t('erledigt') : x.st === 'plan' ? $t('geplant') : $t('offen')) +
    '</span></a>'
  );
}
function mdCard(w) {
  const P = mdPlan(w);
  return mdMods()
    .map(id => {
      const us = mdUnits(id);
      const done = us.filter(u => (P.units[u] || {}).st === 'done').length;
      return (
        '<div class="card md-card"><div class="row" style="align-items:flex-start"><div class="grow"><div class="lbl">' +
        esc($t('Zusatzmodul')) +
        '</div><h2 style="margin:2px 0 0">' +
        esc(mdName(id)) +
        '</h2><p class="small muted" style="margin-top:4px">' +
        esc(
          $tf('{a} von {b} diese Woche. Kein eigener Tag: die App hängt jede Einheit (~{m} min) an einen Gym-Tag, nie an schwere Tage oder Tage ohne Gym.', {
            a: done,
            b: us.length,
            m: mdMin(id)
          })
        ) +
        '</p></div></div><div class="list" style="margin-top:8px">' +
        us.map(u => mdRow(w, u, P.units[u] || { id, st: 'none' })).join('') +
        '</div></div>'
      );
    })
    .join('');
}
/* Ende des <div>, das bei i beginnt (Index hinter dem schließenden Tag) */
function mdDivEnd(h, i) {
  const re = /<\/?div\b/g;
  re.lastIndex = i;
  let n = 0,
    m;
  while ((m = re.exec(h))) {
    n += m[0] === '<div' ? 1 : -1;
    if (n === 0) {
      const e = h.indexOf('>', m.index);
      return e < 0 ? -1 : e + 1;
    }
  }
  return -1;
}
hbWrap('viewTraining', 'modday', function (__next) {
  let h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (!mdMods().length || !ORDER.length) return h;
  try {
    const w = ui.week || curWeek();
    const P = mdPlan(w);
    /* Markierung unter der Gast-Einheit */
    Object.keys(P.units).forEach(u => {
      const x = P.units[u];
      if (x.st !== 'plan') return;
      const a = 'href="#training/' + sKey(w, x.host) + '">';
      const i = h.indexOf(a);
      if (i < 0) return;
      const j = h.indexOf('</small>', i);
      if (j < 0) return;
      h = h.slice(0, j) + '<span class="md-chip">+ ' + esc(mdName(x.id) + ' · ' + $t(SESS[u].title)) + '</span>' + h.slice(j);
    });
    /* Modul-Karte direkt nach der Wochenkarte (bzw. der Einheiten-Liste) */
    let i0 = h.indexOf('<div class="card flush wkcard">');
    if (i0 < 0) i0 = h.indexOf('<div class="card flush"><div class="list">');
    const e0 = i0 < 0 ? -1 : mdDivEnd(h, i0);
    if (e0 >= 0) h = h.slice(0, e0) + mdCard(w) + h.slice(e0);
  } catch (e) {
    logErr('modday:training', e, 1);
  }
  return h;
});

/* ---------- Heute: Hinweis am geplanten Tag, Frage nach dem Ort ---------- */
function mdTodayCard() {
  const w = curWeek(),
    t = today();
  const x = mdPlan(w).days[t];
  if (!x || x.run || !x.host) return '';
  const hostDone = sessProgress(w, x.host).done;
  const sg = mdSignals(w, x.host, t);
  const ask = x.ask
    ? '<p class="small" style="margin-top:8px">' +
      esc($tf('Machst du {h} heute im Gym?', { h: $t(SESS[x.host].title) })) +
      '</p><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm brand" data-act="mdVen" data-v="gym" data-k="' +
      x.host +
      '" type="button">' +
      $t('Ja, im Gym') +
      '</button><button class="btn sm" data-act="mdVen" data-v="out" data-k="' +
      x.host +
      '" type="button">' +
      $t('Nein, draußen') +
      '</button></div>'
    : '';
  return (
    '<div class="card md-today"><div class="lbl">' +
    esc($t('Zusatzmodul heute')) +
    '</div><b>' +
    esc(mdName(x.id) + ' · ' + $t(SESS[x.u].title)) +
    '</b>' +
    (SESS[x.u].sub ? '<div class="small">' + esc($t(SESS[x.u].sub)) + '</div>' : '') +
    '<p class="small muted" style="margin-top:4px">' +
    esc(
      hostDone
        ? $tf('~{m} min, direkt im Gym.', { m: mdMin(x.id) })
        : $tf('~{m} min direkt nach {h}. Am Ende der Einheit fragt dich die App, ob du noch Kraft hast.', { m: mdMin(x.id), h: $t(SESS[x.host].title) })
    ) +
    (sg.warn.length ? ' ' + esc(sg.warn.join(' · ')) + '.' : '') +
    '</p>' +
    ask +
    '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><a class="btn sm' +
    (hostDone ? ' brand' : '') +
    '" href="#training/' +
    sKey(w, x.u) +
    '">' +
    esc(hostDone ? $t('Jetzt starten') : $t('Ansehen')) +
    '</a><button class="btn sm fog" data-act="mdNo" data-w="' +
    w +
    '" data-u="' +
    x.u +
    '" data-d="' +
    t +
    '" type="button">' +
    $t('Heute nicht') +
    '</button></div></div>'
  );
}
hbFilter('viewHeute', 'modday', function (h) {
  if ((typeof VIEW !== 'undefined' && VIEW) || !mdMods().length) return h;
  try {
    const c = mdTodayCard();
    if (!c) return h;
    /* direkt unter die Karte der heutigen Einheit, sonst an den Anfang der Liste */
    const n = h.indexOf('class="card hm-next"');
    const ne = n < 0 ? -1 : h.indexOf('</a>', n);
    if (ne >= 0) return h.slice(0, ne + 4) + c + h.slice(ne + 4);
    const i = h.indexOf('<div class="stack');
    const ie = i < 0 ? -1 : h.indexOf('>', i);
    return ie < 0 ? h + c : h.slice(0, ie + 1) + c + h.slice(ie + 1);
  } catch (e) {
    logErr('modday:heute', e, 1);
    return h;
  }
});

/* ---------- Nach der Einheit: noch Kraft für das Modul? ---------- */
function mdOfferHTML(w, k) {
  if (mdOf(k) || w !== curWeek()) return '';
  const t = today();
  const x = mdPlan(w).days[t];
  if (!x || x.host !== k) return '';
  const sg = mdSignals(w, k, t);
  const rec = sg.bad.length
    ? '<p class="small t-amber" style="margin-top:6px"><b>' + esc($t('Empfehlung: heute lieber nicht.')) + '</b> ' + esc(sg.bad.concat(sg.warn).join(' · ')) + '.</p>'
    : sg.warn.length
      ? '<p class="small" style="margin-top:6px">' + esc($t('Nur wenn du dich frisch fühlst:')) + ' ' + esc(sg.warn.join(' · ')) + '.</p>'
      : '<p class="small muted" style="margin-top:6px">' + esc($t('Deine Werte passen. Griff und Unterarme sind nach dieser Einheit noch frisch genug.')) + '</p>';
  return (
    '<div class="md-offer"><div class="lbl">' +
    esc($t('Zusatzmodul')) +
    '</div><b>' +
    esc($tf('Noch Kraft für {m}?', { m: mdName(x.id) })) +
    '</b><p class="small muted" style="margin-top:2px">' +
    esc(mdUnitLbl(x.u) + ' · ~' + mdMin(x.id) + ' ' + $t('min')) +
    '</p>' +
    rec +
    '<div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap"><button class="btn sm ' +
    (sg.bad.length ? '' : 'brand') +
    '" data-act="mdGo" data-w="' +
    w +
    '" data-u="' +
    x.u +
    '" type="button">' +
    $t('Ja, jetzt') +
    '</button><button class="btn sm ' +
    (sg.bad.length ? 'brand' : 'fog') +
    '" data-act="mdNo" data-w="' +
    w +
    '" data-u="' +
    x.u +
    '" data-d="' +
    t +
    '" type="button">' +
    $t('Heute nicht') +
    '</button></div></div>'
  );
}
hbWrap('finSheet', 'modday', function (__next, w, k) {
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  try {
    const hx = mdOfferHTML(w, k);
    const el = document.querySelector('#sheet .fin-week');
    if (hx && el) el.insertAdjacentHTML('afterend', hx);
  } catch (e) {
    logErr('modday:fin', e, 1);
  }
  return r;
});

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'mdNo') {
    const w = +b.dataset.w,
      u = b.dataset.u;
    mdDecline(w, b.dataset.d);
    toast($t('Okay, heute nicht.') + ' ' + mdNextTxt(w, u));
    const off = document.querySelector('#sheet .md-offer');
    if (off) off.outerHTML = '<p class="small muted md-offer">' + esc(mdNextTxt(w, u)) + '</p>';
    else render();
    mdPushSync(true);
  } else if (a === 'mdGo') {
    const w = +b.dataset.w,
      u = b.dataset.u;
    closeSheet();
    location.hash = '#training/' + sKey(w, u);
  } else if (a === 'mdVen') {
    const k = b.dataset.k,
      v = b.dataset.v,
      w = curWeek();
    mdW(w).ven[today()] = v;
    S.settings.mdVen = Object.assign({}, S.settings.mdVen, { [k]: v });
    save();
    toast(v === 'gym' ? $t('Gemerkt: im Gym.') : $t('Gemerkt: draußen. Das Modul kommt an einen anderen Tag.'));
    render();
    mdPushSync(true);
  }
});

/* ---------- Push am geplanten Tag um 18 Uhr (nur wenn Erinnerungen an sind) ---------- */
let MD_PUSH_SIG = null;
async function mdPushSync(force) {
  const N = NOTIF.p;
  if (!N || !S.settings.notif || (typeof VIEW !== 'undefined' && VIEW)) return;
  const w = curWeek(),
    t = today(),
    list = [];
  if (mdMods().length) {
    const P = mdPlan(w);
    Object.keys(P.units).forEach(u => {
      const x = P.units[u];
      if (x.st !== 'plan' || !x.host) return;
      if (x.d === t && sessProgress(w, x.host).done) return; /* nach der Einheit hat die App schon gefragt */
      const at = parseISO(x.d);
      at.setHours(18, 0, 0, 0);
      if (at.getTime() <= Date.now()) return;
      list.push({
        id: 300 + list.length,
        title: $tf('{m} heute', { m: mdName(x.id) }),
        body: $tf('Nach {h}: {u} (~{n} min). Nur wenn du dich frisch fühlst, sonst „Heute nicht“.', { h: $t(SESS[x.host].title), u: $t(SESS[u].title), n: mdMin(x.id) }),
        schedule: { at, allowWhileIdle: true }
      });
    });
  }
  const sig = JSON.stringify(list.map(n => [n.body, +n.schedule.at]));
  if (!force && sig === MD_PUSH_SIG) return;
  MD_PUSH_SIG = sig;
  try {
    await N.cancel({ notifications: Array.from({ length: 10 }, (_, i) => ({ id: 300 + i })) });
    if (list.length) await N.schedule({ notifications: list.slice(0, 10) });
  } catch (e) {
    logErr('modday:push', e, 1);
  }
}
hbWrap('render', 'modday', function (__next) {
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  clearTimeout(mdPushSync.t);
  mdPushSync.t = setTimeout(() => mdPushSync(false), 1500);
  return r;
});
