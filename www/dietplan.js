'use strict';
/* ======================= ERNÄHRUNGSPLÄNE: 9 Ernährungsformen, Wochenplan aus RECIPES, Mengen passend zu den Tageszielen =======================
   Daten: recipes.js (RECIPES, DP_LIM), foodbase.js (Nährwerte je 100 g).
   Ablauf: Plan wählen → 7 Tage werden ausgewürfelt (Sperrfristen, Fisch pro Woche, rotes Fleisch gedeckelt, Reste bei Meal-Prep) →
   Mengen werden bei jeder Anzeige aus dem aktuellen Tagesziel berechnet (Rollen: G fix, P → Protein, F → Fett, K → Rest-Kalorien),
   gerundet auf die Schritte aus den Mengengrenzen. „Gegessen“ trägt die Zutaten ins Tagebuch ein. */
const DP_PL = () => [
  ['MIX', 'mix', $t('Mischkost'), $t('Alles erlaubt, sportlich ausbalanciert, 1–2× fettreicher Fisch pro Woche.')],
  ['VEG', 'veg', $t('Vegetarisch'), $t('Ohne Fleisch und Fisch, Protein aus Ei, Milchprodukten, Käse und Hülsenfrüchten.')],
  ['VGN', 'vgn', $t('Vegan'), $t('Rein pflanzlich: Tofu, Tempeh, Seitan, Hülsenfrüchte und Sojaskyr.')],
  ['MED', 'med', $t('Mediterran'), $t('Olivenöl, Fisch, Gemüse und Hülsenfrüchte, wenig rotes Fleisch.')],
  ['LOW', 'low', $t('Low Carb'), $t('Wenig Kohlenhydrate (unter 25 % der Kalorien), viel Protein, nicht ketogen.')],
  ['BUD', 'bud', $t('Günstig'), $t('Einfache, sättigende Gerichte mit preiswerten Zutaten.')],
  ['PREP', 'prep', $t('Meal-Prep'), $t('Einmal kochen, zweimal essen: das Abendessen wird am nächsten Tag zum Mittagessen.')],
  ['OST', 'ost', $t('Osteuropäisch und zentralasiatisch'), $t('Syrniki, Plov, Borschtsch und Co. in proteinreicher Form.')],
  ['FAST', 'fast', $t('Schnell'), $t('Höchstens 15 Minuten, viele Gerichte ganz ohne Kochen.')]
];
const DP_SLOTS = ['FR', 'MI', 'SN', 'AB'];
const DP_MEAL = { FR: 'Frühstück', MI: 'Mittag', SN: 'Snack', AB: 'Abend' };
/* Anteil an [Kalorien, Protein] je Mahlzeit (4 Mahlzeiten) aus den Planungsregeln */
const DP_SPLIT = {
  def: { FR: [0.25, 0.27], MI: [0.35, 0.3], SN: [0.1, 0.13], AB: [0.3, 0.3] },
  VEG: { FR: [0.25, 0.25], MI: [0.32, 0.32], SN: [0.13, 0.15], AB: [0.3, 0.28] },
  LOW: { FR: [0.25, 0.26], MI: [0.3, 0.3], SN: [0.14, 0.14], AB: [0.31, 0.3] }
};
/* Sperrfrist in Tagen: [Frühstück, Mittag/Abend, Snack] */
const DP_LOCK = { def: [3, 5, 3], VGN: [7, 5, 3], MED: [4, 5, 3], LOW: [3, 7, 3], BUD: [3, 5, 2] };
const DP_FISH = new Set(['lachs', 'lachs_wild', 'lachs_geraeuchert', 'makrele', 'makrele_geraeuchert', 'forelle', 'hering', 'hering_eingelegt', 'sardinen']);
const DP_REDMAX = { MED: 1 };
/* ERNPL-105/140: langsames Milch- bzw. Sojaprotein vor dem Schlafen */
const DP_LATE = new Set(['skyr', 'quark_fett', 'huettenkaese', 'griech_joghurt', 'joghurt', 'sojaskyr', 'kefir']);
const dpLateOn = pl => {
  const st = S.dietPlan;
  return !!(st && st.late && (!pl || st.pl === pl));
};
const DP_FB = {};
if (typeof FOODBASE !== 'undefined') FOODBASE.forEach(f => (DP_FB[f.id.slice(2)] = f));
const DP_R = {};
if (typeof RECIPES !== 'undefined') RECIPES.forEach(r => (DP_R[r.id] = r));

const dpState = () => S.dietPlan || null;
const dpPlanMeta = pl => DP_PL().find(p => p[0] === pl);
const dpImg = pl => 'img/diet-' + ((dpPlanMeta(pl) || [])[1] || 'mix') + '.webp';
const dpTxt = o => (o && (o[LANG] || o.de)) || '';
function dpLim(pl, k) {
  return (DP_LIM[pl] || {})[k] || DP_LIM.MIX[k] || null;
}
function dpMac(k, g) {
  const f = DP_FB[k];
  const x = g / 100;
  return f ? { kcal: f.kcal * x, p: f.p * x, f: f.f * x, c: f.c * x } : { kcal: 0, p: 0, f: 0, c: 0 };
}
function dpSum(z) {
  return z.reduce(
    (a, x) => {
      const m = dpMac(x.k, x.g);
      a.kcal += m.kcal;
      a.p += m.p;
      a.f += m.f;
      a.c += m.c;
      return a;
    },
    { kcal: 0, p: 0, f: 0, c: 0 }
  );
}
/* Rezept auf ein Mahlzeitenziel {kcal, p, f} skalieren */
function dpScale(r, tg) {
  const z = r.z.map(([k, g, ro]) => ({ k, g0: g, g, ro }));
  const by = ro => dpSum(z.filter(x => x.ro === ro).map(x => ({ k: x.k, g: x.g0 })));
  const G = by('G'),
    P = by('P'),
    F = by('F'),
    K = by('K');
  const cl = v => Math.max(0.4, Math.min(2.6, isFinite(v) ? v : 1));
  let a = 1,
    b = 1,
    c = 1;
  for (let i = 0; i < 6; i++) {
    if (P.p > 0) a = cl((tg.p - G.p - F.p * b - K.p * c) / P.p);
    if (F.f > 0) b = cl((tg.f - G.f - P.f * a - K.f * c) / F.f);
    if (K.kcal > 0) c = cl((tg.kcal - G.kcal - P.kcal * a - F.kcal * b) / K.kcal);
    else if (F.kcal > 0) b = cl((tg.kcal - G.kcal - P.kcal * a) / F.kcal);
    /* Low Carb: Beilage nie vergrößern, fehlende Energie kommt über Fett */
    if (r.pl === 'LOW') {
      c = Math.min(c, tg.kUp ? 1.8 : 1);
      if (F.kcal > 0) b = cl((tg.kcal - G.kcal - P.kcal * a - K.kcal * c) / F.kcal);
    }
  }
  const fac = { P: a, F: b, K: c, G: 1 };
  const snap = (x, g) => {
    if (x.ro === 'G') return x.g0;
    const L = dpLim(r.pl, x.k);
    const st = L ? L[2] : g >= 100 ? 10 : 5;
    const mn = Math.min(L ? L[0] : st, Math.max(st, x.g0 * 0.6)),
      mx = Math.max(L ? L[1] : x.g0 * 2.6, x.g0);
    return Math.max(mn, Math.min(mx, Math.round(g / st) * st || st));
  };
  z.forEach(x => (x.g = snap(x, x.g0 * fac[x.ro])));
  /* Feinabgleich: Kalorien auf ±5 % bringen, zuerst über die größte K-Zutat, dann über Fett */
  for (let it = 0; it < 12; it++) {
    const dev = dpSum(z).kcal - tg.kcal;
    if (Math.abs(dev) <= tg.kcal * 0.05) break;
    const cand = z
      .filter(x => x.ro === 'F' || (x.ro === 'K' && !(r.pl === 'LOW' && dev < 0 && !tg.kUp)))
      .sort((p, q) => (p.ro === q.ro ? q.g - p.g : p.ro === 'K' ? -1 : 1));
    let moved = false;
    for (const x of cand) {
      const L = dpLim(r.pl, x.k);
      const st = L ? L[2] : 5;
      const ng = snap(x, x.g + (dev > 0 ? -st : st));
      if (ng !== x.g) {
        x.g = ng;
        moved = true;
        break;
      }
    }
    if (!moved) break;
  }
  const tot = dpSum(z);
  return { r, z, tot };
}
/* Tagesziel für ein Datum (mit Kohlenhydrat-Anpassung ans Training, wenn eingeschaltet) */
function dpDayTarget(d) {
  let t = currentTargets();
  try {
    if (typeof cbOn === 'function' && cbOn() && typeof cbDay === 'function') {
      const base = Object.assign({}, t, { kcal: t.kcalWeek || t.kcal });
      const r = cbDay(d, base);
      if (r) t = Object.assign({}, t, { kcal: r.kcal, p: r.p, f: r.f, c: r.c });
    }
  } catch (e) {}
  return t;
}
function dpSlots() {
  const hid = (S.settings && S.settings.hiddenMeals) || [];
  return DP_SLOTS.filter(s => !hid.includes(DP_MEAL[s]));
}
function dpSlotTarget0(pl, d, slot) {
  const t = dpDayTarget(d);
  const sp = DP_SPLIT[pl] || DP_SPLIT.def;
  const sl = dpSlots();
  const sk = sl.reduce((a, s) => a + sp[s][0], 0) || 1,
    spp = sl.reduce((a, s) => a + sp[s][1], 0) || 1;
  const kc = (t.kcal * sp[slot][0]) / sk;
  let p = (t.p * sp[slot][1]) / spp;
  /* ERNPL-106/111/124: pflanzliche Hauptmahlzeiten und Low Carb mindestens 30 g Protein, sonst 25 g */
  if (slot !== 'SN') p = Math.max(p, pl === 'LOW' || pl === 'VGN' ? 30 : 25);
  else if (dpLateOn(pl)) p = Math.max(p, 30);
  /* ERNPL-121/123/125: Low Carb an harten Trainingstagen – Beilage morgens und mittags vergrößern statt kappen */
  let kUp = false;
  if (pl === 'LOW' && (slot === 'FR' || slot === 'MI')) {
    try {
      kUp = typeof cbLevel === 'function' && cbLevel(d) >= 3;
    } catch (e) {}
  }
  return { kcal: kc, p, f: (t.f * sp[slot][0]) / sk, kUp };
}
/* Review REV-007: Tagesausgleich – das Abendessen (sonst die letzte Hauptmahlzeit) bekommt, was die anderen Mahlzeiten
   des Tages nach dem Skalieren übrig lassen (begrenzt auf 50–180 % seines Anteils). So trifft der Tag das Ziel auch an den Rändern. */
function dpFlexSlot() {
  const sl = dpSlots();
  return sl.includes('AB') ? 'AB' : sl.includes('MI') ? 'MI' : null;
}
function dpSlotTarget(pl, d, slot) {
  const t = dpSlotTarget0(pl, d, slot);
  const st = dpState();
  const w = st && st.w && st.w[d];
  if (!w || slot !== dpFlexSlot() || DP_BAL) return t;
  DP_BAL = true;
  try {
    let rest = dpDayTarget(d).kcal;
    dpSlots().forEach(s => {
      if (s === slot) return;
      const r = DP_R[w[s]];
      rest -= r ? dpScale(r, dpSlotTarget0(pl, d, s)).tot.kcal : dpSlotTarget0(pl, d, s).kcal;
    });
    const k = Math.max(t.kcal * 0.5, Math.min(t.kcal * 1.8, rest));
    return Object.assign({}, t, { kcal: k, f: (t.f * k) / t.kcal });
  } finally {
    DP_BAL = false;
  }
}
let DP_BAL = false;
/* Zufall mit festem Startwert: gleicher Tag + gleiche Mahlzeit → gleiches Ergebnis */
function dpRnd(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 100000) / 100000;
}
const dpMainProt = r => (r.z.find(x => x[2] === 'P') || [''])[0];
const dpIsFish = r => r.z.some(x => DP_FISH.has(x[0]));
const dpIsRed = r => /-ROT$/.test(r.tg);
function dpTrain(d) {
  try {
    return typeof cbLevel === 'function' && cbLevel(d) > 0;
  } catch (e) {
    return false;
  }
}
function dpPick(st, d, slot, seed) {
  const pl = st.pl;
  const lock = DP_LOCK[pl] || DP_LOCK.def;
  const ld = slot === 'FR' ? lock[0] : slot === 'SN' ? lock[2] : lock[1];
  const used = {};
  let red = 0,
    fish = 0;
  for (let i = 1; i <= 7; i++) {
    const w = st.w[addDays(d, -i)];
    if (!w) continue;
    DP_SLOTS.forEach(s => {
      const id = w[s];
      if (!id) return;
      if (used[id] == null) used[id] = i;
      const r = DP_R[id];
      if (r && (s === 'MI' || s === 'AB') && !(w.rest === s)) {
        if (dpIsRed(r)) red++;
        if (dpIsFish(r)) fish++;
      }
    });
  }
  const today_ = st.w[d] || {};
  const prevMain = slot === 'AB' && today_.MI ? dpMainProt(DP_R[today_.MI] || { z: [] }) : null;
  let pool = RECIPES.filter(r => r.pl === pl && r.m === slot);
  if (!pool.length) pool = RECIPES.filter(r => r.pl === pl && (slot === 'SN' ? r.m === 'SN' : r.m === 'MI' || r.m === 'AB'));
  const free = pool.filter(r => used[r.id] == null || used[r.id] >= ld);
  if (free.length >= 2) pool = free;
  const main = slot === 'MI' || slot === 'AB';
  const tr = dpTrain(d);
  const tgt = dpSlotTarget0(pl, d, slot);
  const idx = Object.keys(st.w).filter(x => x < d && x >= addDays(d, -6)).length;
  const sc = r => {
    let s = dpRnd(seed + r.id);
    if (used[r.id] != null) s -= 2 - used[r.id] / 7;
    if (prevMain && dpMainProt(r) === prevMain) s -= 0.6;
    if (main && dpIsRed(r) && red >= (DP_REDMAX[pl] != null ? DP_REDMAX[pl] : 4)) s -= 3;
    if (main && dpIsFish(r) && fish < (pl === 'MED' ? 2 : 1) && idx >= 2) s += 0.8;
    if (tr && (slot === 'FR' || slot === 'SN') && r.tags.some(t => /workout/.test(t))) s += 0.3;
    if (slot === 'SN' && st.late && r.z.some(z => DP_LATE.has(z[0]))) s += 1.5;
    /* Review REV-007: Rezepte bevorzugen, die sich gut auf das Mahlzeitenziel skalieren lassen */
    const fit = Math.abs(dpScale(r, tgt).tot.kcal - tgt.kcal) / (tgt.kcal || 1);
    s -= fit * 8;
    return s;
  };
  return pool.slice().sort((p, q) => sc(q) - sc(p))[0];
}
/* Fehlende Tage bis einschließlich d auswürfeln */
function dpEnsure(d) {
  const st = dpState();
  if (!st) return null;
  st.w = st.w || {};
  if (st.w[d]) return st.w[d];
  const ds = Object.keys(st.w).sort();
  let from = ds.length ? addDays(ds[ds.length - 1], 1) : st.start || d;
  if (from > d || daysBetween(from, d) > 21) from = d;
  for (let x = from; x <= d; x = addDays(x, 1)) dpGenDay(st, x);
  return st.w[d];
}
function dpGenDay(st, d, keep) {
  const o = {};
  st.w[d] = o;
  DP_SLOTS.forEach(s => {
    if (keep && keep[s]) {
      o[s] = keep[s];
      return;
    }
    if (st.pl === 'PREP' && s === 'MI') {
      const y = st.w[addDays(d, -1)];
      const ab = y && DP_R[y.AB];
      if (ab && ab.mp && y.rest !== 'AB') {
        o.MI = ab.id;
        o.rest = 'MI';
        return;
      }
    }
    const r = dpPick(st, d, s, d + s + (st.seed || ''));
    if (r) o[s] = r.id;
  });
}
function dpStart(pl) {
  const d = today();
  S.dietPlan = { pl, start: d, seed: String(Date.now() % 100000), w: {}, eat: {} };
  for (let i = 0; i < 7; i++) dpGenDay(S.dietPlan, addDays(d, i));
  save();
}
function dpReroll() {
  const st = dpState();
  if (!st) return;
  st.seed = String(Date.now() % 100000);
  const d = today();
  Object.keys(st.w).forEach(x => {
    if (x >= d) delete st.w[x];
  });
  for (let i = 0; i < 7; i++) dpGenDay(st, addDays(d, i), i === 0 ? dpEatenSlots(d) : null);
  save();
}
function dpEatenSlots(d) {
  const st = dpState(),
    w = st.w[d] || {},
    k = {};
  DP_SLOTS.forEach(s => {
    if (st.eat[d + '|' + s]) k[s] = w[s];
  });
  return k;
}
/* Tauschen: andere Rezepte derselben Tauschgruppe zuerst, dann gleiche Mahlzeit */
function dpSwap(d, slot) {
  const st = dpState(),
    w = dpEnsure(d);
  const cur = DP_R[w[slot]];
  if (!cur) return;
  const same = RECIPES.filter(r => r.pl === st.pl && r.m === cur.m && r.id !== cur.id);
  const grp = same.filter(r => r.tg === cur.tg);
  const rest = same.filter(r => r.tg !== cur.tg);
  const order = grp.concat(rest);
  st.sw = st.sw || {};
  const key = d + '|' + slot;
  const n = (st.sw[key] || 0) % order.length;
  st.sw[key] = n + 1;
  w[slot] = order[n].id;
  if (w.rest === slot) delete w.rest;
  save();
}
function dpQtyTxt(pl, k, g) {
  const L = dpLim(pl, k);
  const f = DP_FB[k];
  if (L && L[3] && L[2] >= 50) {
    const n = Math.round(g / L[2]);
    return n + ' ' + $t('Stk') + ' (' + fmt(g, 0) + ' ' + $t('g') + ')';
  }
  return fmt(g, 0) + (f && /milch|kefir|drink/.test(k) ? ' ' + $t('ml') : ' ' + $t('g'));
}
function dpEat(d, slot) {
  const st = dpState(),
    w = dpEnsure(d);
  const r = DP_R[w[slot]];
  if (!r) return;
  const sc = dpScale(r, dpSlotTarget(st.pl, d, slot));
  const ids = [];
  sc.z.forEach(x => {
    if (!DP_FB[x.k] || !(x.g > 0)) return;
    addEntry(d, 'b_' + x.k, DP_MEAL[slot], x.g, 'g');
    const es = dayObj(d).entries;
    ids.push(es[es.length - 1].uid);
  });
  st.eat[d + '|' + slot] = ids;
  save();
}
function dpUneat(d, slot) {
  const st = dpState();
  const ids = st.eat[d + '|' + slot];
  if (Array.isArray(ids) && S.days[d]) S.days[d].entries = (S.days[d].entries || []).filter(e => !ids.includes(e.uid));
  delete st.eat[d + '|' + slot];
  save();
}

/* Hinweise je Ernährungsform aus der Wissensbank (Kategorie EPL) */
const DP_TIPS = () => ({
  VGN: [
    [$t('Vitamin B12 immer ergänzen und den Blutwert einmal im Jahr prüfen lassen.'), 'ERNPL-112'],
    [$t('Hülsenfrüchte mit Vitamin-C-reichem Gemüse kombinieren, Kaffee und Tee mit etwa einer Stunde Abstand.'), 'ERNPL-109,ERNPL-113'],
    [$t('Omega-3: täglich Leinsamen, Chia oder Walnüsse; EPA und DHA direkt liefert Algenöl.'), 'ERNPL-114'],
    [$t('Kreatin (3–5 g am Tag) wirkt bei veganer Ernährung oft besonders gut.'), 'ERNPL-115']
  ],
  VEG: [
    [$t('Eisen: Hülsenfrüchte mit Vitamin-C-reichem Gemüse kombinieren, Kaffee und Tee mit Abstand trinken.'), 'ERNPL-108,ERNPL-109'],
    [$t('Zink: Käse, Eier, Hafer und Kürbiskerne regelmäßig einbauen; Einweichen und Sauerteig helfen.'), 'ERNPL-110']
  ],
  LOW: [[$t('An harten Trainingstagen gibt der Plan dir morgens und mittags mehr Kohlenhydrate.'), 'ERNPL-121,ERNPL-123']],
  MED: [[$t('Mindestens zweimal Fisch pro Woche, davon einmal fettreicher Fisch.'), 'ERNPL-118']],
  PREP: [
    [$t('Gekochten Reis und Nudeln flach verteilt innerhalb von 2 Stunden kühlen, Kühlschrank auf höchstens 4 °C.'), 'ERNPL-133,ERNPL-135'],
    [$t('Vorgekochtes höchstens 3 Tage lagern, Fisch 2 Tage, und einmal auf mindestens 70 °C im Kern erhitzen.'), 'ERNPL-134']
  ],
  FAST: [[$t('TK-Gemüse und TK-Beeren sind meist genauso nährstoffreich wie frische Ware.'), 'ERNPL-143']],
  BUD: [[$t('Günstigstes Protein: Quark, Eier, Geflügel und Hülsenfrüchte.'), 'ERNPL-127,ERNPL-128']]
});
function dpTipsCard(pl) {
  const L = DP_TIPS()[pl];
  if (!L) return '';
  return (
    '<details class="card dp-tips"><summary><b>' +
    $t('Gut zu wissen') +
    '</b></summary>' +
    L.map(([t, ids]) => '<div class="dp-tip"><span class="grow">' + esc(t) + '</span><button class="lnk small" data-act="evOpen" data-ids="' + ids + '" type="button">' + $t('Studien') + '</button></div>').join('') +
    '</details>'
  );
}
/* ---------- Oberfläche ---------- */
const dpMacTxt = t => fmt(t.kcal, 0) + ' ' + $t('kcal') + ' · ' + fmt(t.p, 0) + ' ' + $t('g Protein');
function dpPicker() {
  const st = dpState();
  return (
    '<div class="dp-grid">' +
    DP_PL()
      .map(([pl, k, n, ds]) => {
        const cnt = RECIPES.filter(r => r.pl === pl).length;
        return (
          '<button class="dp-pc' +
          (st && st.pl === pl ? ' on' : '') +
          '" data-act="dpChoose" data-pl="' +
          pl +
          '" type="button" style="background-image:linear-gradient(90deg,rgba(10,10,12,.92) 0,rgba(10,10,12,.7) 45%,rgba(10,10,12,.1) 100%),url(img/diet-' +
          k +
          '.webp)"><b>' +
          esc(n) +
          '</b><span>' +
          esc(ds) +
          '</span><small>' +
          $tf('{n} Rezepte', { n: cnt }) +
          '</small></button>'
        );
      })
      .join('') +
    '</div>'
  );
}
function dpMealCard(d, slot) {
  const st = dpState(),
    w = dpEnsure(d) || {};
  const r = DP_R[w[slot]];
  if (!r) return '';
  const sc = dpScale(r, dpSlotTarget(st.pl, d, slot));
  const eaten = !!st.eat[d + '|' + slot];
  return (
    '<div class="card dp-mc' +
    (eaten ? ' dp-done' : '') +
    '"><div class="dp-mh"><div class="grow"><small class="dp-sl">' +
    esc(slot === 'SN' && st.late ? $t('Vor dem Schlafen') : $t(DP_MEAL[slot])) +
    (w.rest === slot ? ' · ' + $t('Rest von gestern') : '') +
    '</small><button class="dp-rn" data-act="dpRecipe" data-d="' +
    d +
    '" data-s="' +
    slot +
    '" type="button">' +
    esc(dpTxt(r.n)) +
    '</button><div class="small muted num">' +
    dpMacTxt(sc.tot) +
    ' · ' +
    fmt(sc.tot.c, 0) +
    ' ' + $t('g') + ' ' +
    $t('KH') +
    ' · ' +
    fmt(sc.tot.f, 0) +
    ' ' + $t('g') + ' ' +
    $t('Fett') +
    ' · ' +
    r.t +
    ' ' +
    $t('min') +
    '</div></div></div><div class="dp-zl small">' +
    sc.z.map(x => '<span>' + esc(dpQtyTxt(r.pl, x.k, x.g)) + ' ' + esc(foodName(DP_FB[x.k])) + '</span>').join('') +
    '</div><div class="dp-act">' +
    (eaten
      ? '<span class="dp-ok">✓ ' + $t('Eingetragen') + '</span><button class="btn sm" style="background:var(--fog)" data-act="dpUneat" data-d="' + d + '" data-s="' + slot + '" type="button">' + $t('Rückgängig') + '</button>'
      : '<button class="btn brand sm" data-act="dpEat" data-d="' +
        d +
        '" data-s="' +
        slot +
        '" type="button">' +
        $t('Gegessen') +
        '</button><button class="btn sm" style="background:var(--fog)" data-act="dpSwap" data-d="' +
        d +
        '" data-s="' +
        slot +
        '" type="button">' +
        $t('Tauschen') +
        '</button>') +
    '<button class="btn sm" style="background:var(--fog)" data-act="dpRecipe" data-d="' +
    d +
    '" data-s="' +
    slot +
    '" type="button">' +
    $t('Rezept') +
    '</button></div></div>'
  );
}
function viewDietPlan() {
  const st = dpState();
  const back = '<a class="back" href="#essen">' + ICON.back + $t('Essen') + '</a>';
  if (!st || ui.dpPick) {
    return (
      back +
      '<div class="top"><div class="grow"><h1>' +
      $t('Ernährungsplan') +
      '</h1><div class="sub">' +
      $t('Wähle eine Ernährungsform. Die Mengen passen sich deinem Kalorien- und Proteinziel an.') +
      '</div></div></div><div class="stack dp-v" data-pl="none">' +
      dpPicker() +
      (st ? '<button class="btn block" style="background:var(--fog)" data-act="dpPickClose" type="button">' + $t('Abbrechen') + '</button>' : '') +
      '<p class="small muted">' +
      $t('Kein Medizinprodukt. Bei Allergien, Unverträglichkeiten oder Erkrankungen Zutaten prüfen und ärztlich abklären.') +
      '</p></div>'
    );
  }
  const d = ui.dpDay && ui.dpDay >= today() ? ui.dpDay : today();
  for (let i = 0; i < 7; i++) dpEnsure(addDays(today(), i));
  const meta = dpPlanMeta(st.pl) || [];
  const t = dpDayTarget(d);
  const sum = dpSlots().reduce(
    (a, s) => {
      const r = DP_R[(st.w[d] || {})[s]];
      if (!r) return a;
      const x = dpScale(r, dpSlotTarget(st.pl, d, s)).tot;
      a.kcal += x.kcal;
      a.p += x.p;
      return a;
    },
    { kcal: 0, p: 0 }
  );
  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i));
  return (
    back +
    '<div class="top"><div class="grow"><div class="sub">' +
    $t('Ernährungsplan') +
    '</div></div></div><h1 class="dp-h1">' +
    esc(meta[2] || '') +
    '</h1><button class="btn sm" style="background:var(--fog);margin:6px 0 14px" data-act="dpPickOpen" type="button">' +
    $t('Andere Ernährungsform') +
    '</button><div class="stack dp-v" data-pl="' +
    st.pl +
    '"><div class="dp-days">' +
    days
      .map(
        x =>
          '<button class="dp-day' +
          (x === d ? ' on' : '') +
          '" data-act="dpDay" data-d="' +
          x +
          '" type="button"><small>' +
          (x === today() ? $t('Heute') : esc(WD_SHORT_MO()[(new Date(x + 'T12:00').getDay() + 6) % 7])) +
          '</small><b>' +
          new Date(x + 'T12:00').getDate() +
          '</b></button>'
      )
      .join('') +
    '</div><div class="card dp-sum small"><div class="grow">' +
    $t('Plan') +
    ': <b class="num">' +
    dpMacTxt(sum) +
    '</b><br>' +
    $t('Ziel') +
    ': <span class="num">' +
    dpMacTxt(t) +
    '</span>' +
    (t.kcal && Math.abs(sum.kcal / t.kcal - 1) > 0.05
      ? '<br><span class="muted">' +
        $t(sum.kcal > t.kcal ? 'Die Rezepte lassen sich heute nicht ganz auf dein Ziel verkleinern. Lass bei einer Mahlzeit etwas Beilage weg.' : 'Die Rezepte lassen sich heute nicht ganz auf dein Ziel vergrößern. Ergänze einen Snack, z. B. Skyr mit Nüssen.') +
        '</span>'
      : '') +
    '</div></div>' +
    (st.late ? dpSlots().filter(s => s !== 'SN').concat(dpSlots().includes('SN') ? ['SN'] : []) : dpSlots())
      .map(s => dpMealCard(d, s))
      .join('') +
    (dpSlots().includes('SN')
      ? '<label class="card dp-late row" style="gap:12px;cursor:pointer"><input type="checkbox" data-act="dpLate"' +
        (st.late ? ' checked' : '') +
        '><span class="grow"><b>' +
        $t('Protein-Snack vor dem Schlafen') +
        '</b><small>' +
        $t('Der Snack wird zur Spätmahlzeit mit 30–40 g langsamem Protein (Quark, Skyr, Hüttenkäse).') +
        '</small></span><button class="lnk small" data-act="evOpen" data-ids="ERNPL-105,ERNPL-140" type="button">' +
        $t('Studien') +
        '</button></label>'
      : '') +
    dpTipsCard(st.pl) +
    '<div class="row dp-foot"><button class="btn sm" style="background:var(--fog)" data-act="dpShop" type="button">' +
    $t('Einkaufsliste') +
    '</button><a class="btn sm" style="background:var(--fog)" href="#essen/rezepte">' +
    $t('Alle Rezepte') +
    '</a><button class="btn sm" style="background:var(--fog)" data-act="dpReroll" type="button">' +
    $t('Neu zusammenstellen') +
    '</button><button class="btn sm" style="background:var(--fog)" data-act="dpPickOpen" type="button">' +
    $t('Plan wechseln') +
    '</button><button class="btn sm" style="background:var(--fog)" data-act="dpEnd" type="button">' +
    $t('Plan beenden') +
    '</button></div><p class="small muted">' +
    $t('Mengen werden aus deinem aktuellen Tagesziel berechnet und auf handliche Schritte gerundet. Gemüse und Gewürze bleiben fest.') +
    '</p></div>'
  );
}
function dpRecipeSheet(d, slot) {
  const w = dpEnsure(d);
  if (w && w[slot]) dpRecSheet(w[slot], d, slot, 'plan');
}
/* Rezept-Fenster: ctx 'plan' (Mahlzeit aus dem Plan) oder 'browse' (frei ausgesucht, Mahlzeit wählbar) */
function dpRecSheet(id, d, slot, ctx) {
  const r = DP_R[id];
  if (!r) return;
  const st = dpState();
  const sc = dpScale(r, dpSlotTarget(r.pl, d, slot));
  const steps = (r.s[LANG] && r.s[LANG].length ? r.s[LANG] : r.s.de) || [];
  const eaten = ctx === 'plan' && st && st.eat[d + '|' + slot];
  const da = ' data-id="' + r.id + '" data-d="' + d + '" data-s="' + slot + '"';
  openSheet(
    sheetHead(esc(dpTxt(r.n))) +
      '<div class="small muted num" style="margin-top:4px">' +
      dpMacTxt(sc.tot) +
      ' · ' +
      fmt(sc.tot.c, 0) +
      ' ' + $t('g') + ' ' +
      $t('KH') +
      ' · ' +
      fmt(sc.tot.f, 0) +
      ' ' + $t('g') + ' ' +
      $t('Fett') +
      '</div><div class="dp-meta small">' +
      '<span>' + hbIco('timer', 14) + ' ' +
      r.t +
      ' ' + $t('min') + '</span><span>' +
      '€'.repeat(r.k) +
      '</span>' +
      (r.mp ? '<span>' + $t('Meal-Prep geeignet') + '</span>' : '') +
      '</div>' +
      (ctx === 'browse'
        ? '<div class="dp-slots"><small class="muted">' +
          esc(d === today() ? $t('Heute') : fmtDay(d)) +
          ' · ' +
          $t('Menge passend für') +
          '</small><div>' +
          dpSlots()
            .map(s => '<button class="chip-btn' + (s === slot ? ' on' : '') + '" data-act="rbSlot" data-id="' + r.id + '" data-d="' + d + '" data-s="' + s + '" type="button">' + esc($t(DP_MEAL[s])) + '</button>')
            .join('') +
          '</div></div>'
        : '') +
      '<h3 class="dp-h3">' +
      $t('Zutaten') +
      '</h3><div class="dp-ing">' +
      sc.z.map(x => '<div><span class="num">' + esc(dpQtyTxt(r.pl, x.k, x.g)) + '</span><span>' + esc(foodName(DP_FB[x.k])) + '</span></div>').join('') +
      (r.gw.length ? '<div><span class="muted">' + $t('Würzen') + '</span><span>' + esc(r.gw.map(g => $t(g)).join(', ')) + '</span></div>' : '') +
      '</div><h3 class="dp-h3">' +
      $t('Zubereitung') +
      '</h3><ol class="dp-steps">' +
      steps.map(s => '<li>' + esc(s) + '</li>').join('') +
      '</ol>' +
      (r.al.length ? '<p class="small muted">' + $t('Allergene') + ': ' + esc(r.al.map(a => $t(a)).join(', ')) + '</p>' : '') +
      '<div class="dp-sbtn">' +
      (eaten
        ? ''
        : ctx === 'plan'
          ? '<button class="btn brand block" data-act="dpEat" data-d="' + d + '" data-s="' + slot + '" data-close="1" type="button">' + $t('Gegessen') + '</button>'
          : '<button class="btn brand block" data-act="rbEat"' + da + ' type="button">' + esc($tf('Gegessen ({m})', { m: $t(DP_MEAL[slot]) })) + '</button>') +
      '<button class="btn block" style="background:var(--fog)" data-act="shAddRec"' + da + ' type="button">' + $t('Auf die Einkaufsliste') + '</button>' +
      (ctx === 'browse' && st && d >= today()
        ? '<button class="btn block" style="background:var(--fog)" data-act="rbToPlan"' + da + ' type="button">' + esc($tf('Im Plan als {m} einsetzen', { m: $t(DP_MEAL[slot]) })) + '</button>'
        : '') +
      '</div>'
  );
}
/* Karte auf der Essen-Seite */
function dpEssenCard(d) {
  const st = dpState();
  if (!st) {
    return (
      '<a class="card dp-teaser" href="#essen/plan" style="background-image:linear-gradient(90deg,rgba(10,10,12,.92) 0,rgba(10,10,12,.65) 55%,rgba(10,10,12,.15) 100%),url(img/diet-mix.webp)"><b>' +
      $t('Ernährungsplan') +
      '</b><span>' +
      $t('Fertige Rezepte für 7 Tage, passend zu deinen Zielen, mit Einkaufsliste.') +
      '</span><small>' +
      $t('Plan wählen') +
      ' ›</small></a>'
    );
  }
  if (d < today()) return '';
  const w = dpEnsure(d) || {};
  const open = dpSlots().filter(s => w[s] && !st.eat[d + '|' + s]).length;
  const meta = dpPlanMeta(st.pl) || [];
  return (
    '<a class="card dp-teaser" href="#essen/plan" data-dpday="' +
    d +
    '" style="background-image:linear-gradient(90deg,rgba(10,10,12,.92) 0,rgba(10,10,12,.65) 55%,rgba(10,10,12,.15) 100%),url(' +
    dpImg(st.pl) +
    ')"><b>' +
    esc(meta[2] || '') +
    '</b><span>' +
    (open ? $tf('{n} Mahlzeiten geplant', { n: open }) : $t('Alle geplanten Mahlzeiten eingetragen')) +
    '</span><small>' +
    $t('Plan öffnen') +
    ' ›</small></a>'
  );
}
/* Geplantes Rezept in leeren Mahlzeiten-Karten anzeigen */
hbFilter('nrMeal', 'dietplan', function (__v, m, es) {
  const h = __v;
  const st = dpState();
  if (!st || (es && es.length) || !h.endsWith('</div>') || (typeof VIEW !== 'undefined' && VIEW)) return h;
  const d = ui.day;
  if (!d || d < today()) return h;
  const slot = DP_SLOTS.find(s => DP_MEAL[s] === m);
  const w = dpEnsure(d) || {};
  const r = slot && DP_R[w[slot]];
  if (!r || st.eat[d + '|' + slot]) return h;
  const tot = dpScale(r, dpSlotTarget(st.pl, d, slot)).tot;
  return (
    h.slice(0, -6) +
    '<div class="dp-inl"><button class="grow dp-rn2" data-act="dpRecipe" data-d="' +
    d +
    '" data-s="' +
    slot +
    '" type="button"><small>' +
    $t('Aus deinem Plan') +
    '</small><b>' +
    esc(dpTxt(r.n)) +
    '</b><span class="num">' +
    dpMacTxt(tot) +
    '</span></button><button class="btn brand sm" data-act="dpEat" data-d="' +
    d +
    '" data-s="' +
    slot +
    '" type="button">' +
    $t('Gegessen') +
    '</button></div></div>'
  );
});
hbFilter('viewEssen', 'dietplan', function (__v) {
  if (typeof route !== 'undefined' && route.arg === 'plan') return viewDietPlan();
  const h = __v;
  if ((typeof VIEW !== 'undefined' && VIEW) || S.settings.trackMode === 'p') return h;
  const c = dpEssenCard(ui.day || today());
  if (!c) return h;
  const m = hbAt(h, '<div class="nr-search">', 'dietplan', 1);
  return m < 0 ? h + c : h.slice(0, m) + c + h.slice(m);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (!/^dp/.test(a)) return;
  const d = b.dataset.d,
    s = b.dataset.s;
  if (a === 'dpChoose') {
    const st = dpState();
    if (st && st.pl === b.dataset.pl) {
      ui.dpPick = 0;
      render();
      return;
    }
    dpStart(b.dataset.pl);
    ui.dpPick = 0;
    ui.dpDay = today();
    render();
    window.scrollTo(0, 0);
    toast($t('Plan erstellt'));
  } else if (a === 'dpPickOpen') {
    ui.dpPick = 1;
    render();
    window.scrollTo(0, 0);
  } else if (a === 'dpPickClose') {
    ui.dpPick = 0;
    render();
  } else if (a === 'dpDay') {
    ui.dpDay = d;
    render();
  } else if (a === 'dpEat') {
    dpEat(d, s);
    if (b.dataset.close) closeSheet();
    render();
    toast($tf('{m} eingetragen', { m: $t(DP_MEAL[s]) }));
  } else if (a === 'dpLate') {
    const st = dpState();
    st.late = b.checked ? 1 : 0;
    Object.keys(st.w).forEach(x => {
      if (x < today() || st.eat[x + '|SN']) return;
      const r = dpPick(st, x, 'SN', x + 'SN' + (st.seed || '') + (st.late ? 'L' : ''));
      if (r) st.w[x].SN = r.id;
    });
    save();
    render();
    return;
  } else if (a === 'dpUneat') {
    dpUneat(d, s);
    render();
    toast($t('Einträge entfernt'));
  } else if (a === 'dpSwap') {
    dpSwap(d, s);
    render();
  } else if (a === 'dpRecipe') {
    dpRecipeSheet(d, s);
  } else if (a === 'dpShop') {
    shScopeSheet(ui.dpDay && ui.dpDay >= today() ? ui.dpDay : today());
  } else if (a === 'dpReroll') {
    dpReroll();
    render();
    toast($t('Neue Rezepte für die Woche'));
  } else if (a === 'dpEnd') {
    S.dietPlan = null;
    save();
    location.hash = '#essen';
    toast($t('Plan beendet. Eingetragene Mahlzeiten bleiben im Tagebuch.'));
  }
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.dp-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}' +
    '.dp-pc,.dp-teaser{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:132px;padding:18px;border:0;border-radius:22px;background-size:cover;background-position:right center;color:#fff;text-align:left;font:inherit;cursor:pointer;text-decoration:none;box-shadow:var(--shadow)}' +
    '.dp-pc b,.dp-teaser b{font-size:19px;font-weight:800}.dp-pc span,.dp-teaser span{font-size:13.5px;opacity:.88;max-width:62%;line-height:1.35}.dp-pc small,.dp-teaser small{margin-top:auto;font-size:12px;font-weight:700;opacity:.75;letter-spacing:.02em}' +
    '.dp-pc.on{outline:3px solid var(--ember)}.dp-teaser{min-height:110px}' +
    '.dp-days{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}.dp-day{flex:1 0 46px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border:0;border-radius:14px;background:var(--fog);color:var(--graphite);font:inherit;cursor:pointer}' +
    '.dp-day small{font-size:11px;opacity:.7}.dp-day b{font-size:17px}.dp-day.on{background:var(--ember);color:var(--on-ember)}' +
    '.dp-mh{display:flex;gap:10px}.dp-sl{display:block;font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;opacity:.6}' +
    '.dp-rn,.dp-rn2{display:block;border:0;background:none;padding:0;margin:2px 0;font:inherit;font-weight:800;font-size:16.5px;color:inherit;text-align:left;cursor:pointer}' +
    '.dp-zl{display:flex;flex-wrap:wrap;gap:4px 10px;margin:10px 0;opacity:.8}.dp-zl span{white-space:nowrap}' +
    '.dp-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.dp-ok{font-weight:700;color:var(--verdant,#3a9);margin-right:auto}.dp-done{opacity:.75}' +
    '.dp-foot{flex-wrap:wrap;gap:8px}.dp-meta{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;opacity:.75}.dp-h3{font-size:15px;margin:16px 0 6px}' +
    '.dp-ing>*{display:flex;gap:12px;padding:7px 0;border-top:1px solid var(--rule)}.dp-ing>* > :first-child{flex:0 0 112px}.dp-shop input{width:20px;height:20px;flex:0 0 20px}.dp-shop .num{flex:0 0 80px!important}' +
    '.dp-tips summary{cursor:pointer}.dp-tip{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--rule);font-size:14px;line-height:1.4}.dp-tip:first-of-type{margin-top:8px}' +
    '.dp-late b{display:block;font-size:14.5px}.dp-late small{display:block;font-size:12.5px;opacity:.7;margin-top:2px}.dp-late input{width:22px;height:22px;flex:0 0 22px;accent-color:var(--ember)}' +
    '.dp-steps{margin:0;padding-left:20px}.dp-steps li{margin:6px 0;line-height:1.45}' +
    '.dp-inl{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--fog)}.dp-rn2{font-size:14.5px;min-width:0}.dp-rn2 small{display:block;font-size:11px;font-weight:700;opacity:.6;text-transform:uppercase;letter-spacing:.04em}.dp-rn2 b{display:block}.dp-rn2 span{display:block;font-weight:500;font-size:12.5px;opacity:.7}' +
    DP_PL()
      .map(([pl, k]) => 'body:has(#tabbar a.on[data-r=essen]) #view:has(.dp-v[data-pl=' + pl + ']){--hm-img:url(img/diet-' + k + '.webp)}')
      .join('');
  document.head.appendChild(st);
})();
