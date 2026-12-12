'use strict';
/* ======================= SCHNELLE GEWINNE AUS DEM KONKURRENZVERGLEICH (12.12.2026) =======================
   K1  Rennzeit-Prognose 5 km / 10 km / Halbmarathon / Marathon aus dem VDOT des Lauftests (Daniels-Gilbert umgekehrt).
   K5  Grundkatalog nach Nährstoff durchsuchen (#naehrstoff).
   K7  Wunschgerichte im Wochenmenü festhalten (bleiben beim Neu-Erstellen). */

/* ---------- K1: Rennzeit-Prognose ---------- */
const RACE_DIST = [
  [5000, '5 km'],
  [10000, '10 km'],
  [21097.5, 'Halbmarathon'],
  [42195, 'Marathon']
];
/* Zeit in Sekunden, bei der vdotOf(m, t) = vdot (vdotOf fällt mit der Zeit) */
function raceTime(vdot, m) {
  let lo = (m / 1000) * 100,
    hi = (m / 1000) * 1200;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (vdotOf(m, mid) > vdot) lo = mid;
    else hi = mid;
  }
  return Math.round((lo + hi) / 2);
}
const fmtHms = s => {
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60),
    x = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
};
function raceCard() {
  const t = rzTest();
  if (!t) return '';
  return (
    '<div class="rz-race" style="margin-top:12px"><div class="lbl">' +
    $t('Mögliche Wettkampfzeiten') +
    '</div><div class="stats" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:6px">' +
    RACE_DIST.map(([m, n]) => {
      const s = raceTime(t.vdot, m);
      return (
        '<div class="stat"><div class="k">' +
        esc($t(n)) +
        '</div><div class="v num" style="font-size:17px">' +
        fmtHms(s) +
        '</div><div class="s num">' +
        fmtPace(s / (m / 1000)) +
        ' /km</div></div>'
      );
    }).join('') +
    '</div><p class="src" style="margin-top:6px">' +
    $t('Aus deinem VDOT nach Daniels und Gilbert, bei gutem Wetter, flacher Strecke und passendem Training. Halbmarathon und Marathon setzen entsprechende Umfänge voraus, sonst wird die Zeit meist langsamer.') +
    '</p></div>'
  );
}
hbFilter('rzCard', 'kwins', function (h) {
  if (!rzTest()) return h;
  const i = h.indexOf('<div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><button class="btn" data-act="rzOpen"');
  return i < 0 ? h : h.slice(0, i) + raceCard() + h.slice(i);
});

/* ---------- K5: Lebensmittel nach Nährstoff ---------- */
const NUT_FIND = () => [
  ['p', $t('Protein'), 'g'],
  ['fib', $t('Ballaststoffe'), 'g'],
  ['fe', $t('Eisen'), 'mg'],
  ['ca', $t('Calcium'), 'mg'],
  ['mg', $t('Magnesium'), 'mg'],
  ['k', $t('Kalium'), 'mg'],
  ['vd', $t('Vitamin D'), 'µg'],
  ['b12', $t('Vitamin B12'), 'µg']
];
function nutFindHtml(k) {
  const chips =
    '<div class="lbl" style="margin:10px 0 4px">' +
    $t('Grundnahrungsmittel reich an') +
    '</div><div class="chips" style="display:flex;flex-wrap:wrap;gap:6px">' +
    NUT_FIND()
      .map(([id, n]) => '<button class="chip-btn' + (k === id ? ' on' : '') + '" data-act="nutFind" data-k="' + id + '" type="button">' + esc(n) + '</button>')
      .join('') +
    '</div>';
  if (!k || typeof FOODBASE === 'undefined') return chips;
  const def = NUT_FIND().find(x => x[0] === k);
  const L = FOODBASE.filter(f => num(f[k]) > 0 && f.base === '100g')
    .sort((a, b) => num(b[k]) - num(a[k]))
    .slice(0, 15);
  return (
    chips +
    '<div class="plist" style="margin-top:8px">' +
    L.map(f => {
      const v = num(f[k]);
      return (
        '<div class="it" data-act="pick" data-id="' +
        esc(f.id) +
        '"><div class="grow"><b>' +
        esc(foodName(f)) +
        '</b><small>' +
        fmt(v, v < 10 ? 1 : 0) +
        ' ' +
        def[2] +
        ' ' +
        esc(def[1]) +
        ' · ' +
        fmt(f.kcal, 0) +
        $t(' kcal pro 100 g') +
        '</small></div><span class="chev">›</span></div>'
      );
    }).join('') +
    '</div><p class="src" style="margin-top:6px">' +
    $t('Werte pro 100 g aus dem Grundkatalog (USDA). Achte auf übliche Portionsgrößen: getrocknete Lebensmittel stehen oft weit oben.') +
    '</p>'
  );
}
hbWrap('addSheet', 'kwins', function (__next) {
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (ui.foodTab === 'search') {
    const res = $('#results');
    if (res && !res.querySelector('[data-act="nutFind"]')) res.insertAdjacentHTML('beforeend', '<div id="nutfind">' + nutFindHtml(ui.nutK || null) + '</div>');
  }
  return r;
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="nutFind"]');
  if (!b) return;
  ui.nutK = ui.nutK === b.dataset.k ? null : b.dataset.k;
  const box = $('#nutfind');
  if (box) box.innerHTML = nutFindHtml(ui.nutK);
});

/* ---------- K7: Gerichte im Wochenmenü festhalten ---------- */
const dpPinned = (st, d, s) => !!(st && st.pin && st.pin[d + '|' + s]);
const _dpMealCard7 = dpMealCard;
dpMealCard = function (d, slot) {
  const h = _dpMealCard7.apply(this, arguments);
  if (!h) return h;
  const st = dpState();
  const on = dpPinned(st, d, slot);
  const btn =
    '<button class="btn sm dp-pin' +
    (on ? ' on' : '') +
    '" style="background:var(--fog)" data-act="dpPin" data-d="' +
    d +
    '" data-s="' +
    slot +
    '" type="button" aria-pressed="' +
    on +
    '" title="' +
    esc($t('Beim Neu-Erstellen behalten')) +
    '">' +
    (on ? '★ ' + $t('Festgehalten') : '☆ ' + $t('Festhalten')) +
    '</button>';
  const i = h.lastIndexOf('</div></div>');
  return i < 0 ? h : h.slice(0, i) + btn + h.slice(i);
};
const _dpReroll7 = dpReroll;
dpReroll = function () {
  const st = dpState();
  if (!st || !st.pin || !Object.keys(st.pin).length) return _dpReroll7.apply(this, arguments);
  st.seed = String(Date.now() % 100000);
  const d = today();
  const keepOf = x => {
    const w = st.w[x] || {},
      k = x === d ? dpEatenSlots(d) : {};
    DP_SLOTS.forEach(s => {
      if (dpPinned(st, x, s) && w[s]) k[s] = w[s];
    });
    return Object.keys(k).length ? k : null;
  };
  const keeps = {};
  for (let i = 0; i < 7; i++) keeps[addDays(d, i)] = keepOf(addDays(d, i));
  Object.keys(st.w).forEach(x => {
    if (x >= d) delete st.w[x];
  });
  for (let i = 0; i < 7; i++) dpGenDay(st, addDays(d, i), keeps[addDays(d, i)]);
  save();
};
/* Tauschen eines festgehaltenen Gerichts hebt das Festhalten auf */
const _dpSwap7 = dpSwap;
dpSwap = function (d, slot) {
  const st = dpState();
  if (st && st.pin) delete st.pin[d + '|' + slot];
  return _dpSwap7.apply(this, arguments);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="dpPin"]');
  if (!b) return;
  const st = dpState();
  if (!st) return;
  st.pin = st.pin || {};
  const k = b.dataset.d + '|' + b.dataset.s;
  if (st.pin[k]) delete st.pin[k];
  else st.pin[k] = 1;
  save();
  render();
});

/* ---------- K2: Rekorde je Wiederholungszahl, schwerster Satz (Volumen) und Einheitsvolumen ---------- */
/* opt.skip(o): Einträge, die nicht zählen (z. B. die laufende Einheit) */
function repRecords(exId, skip) {
  const rep = {},
    best = { set: null, sess: null };
  exHistory(exId).forEach(o => {
    if (skip && skip(o)) return;
    let sv = 0;
    o.sets.forEach(x => {
      const w = num(x.w),
        r = num(x.r);
      if (!(w > 0) || !(r >= 1) || x.part) return;
      sv += w * r;
      if (r <= 12 && (!rep[r] || w > rep[r].w)) rep[r] = { w, d: o.d, label: o.label };
      if (!best.set || w * r > best.set.v) best.set = { v: w * r, w, r, d: o.d };
    });
    if (sv > 0 && (!best.sess || sv > best.sess.v)) best.sess = { v: sv, d: o.d, label: o.label };
  });
  /* Eine Wiederholungszahl ist nur ein Rekord, wenn keine höhere Zahl mit gleichem oder mehr Gewicht existiert */
  Object.keys(rep).forEach(r => {
    if (Object.keys(rep).some(q => +q > +r && rep[q].w >= rep[r].w)) rep[r].dom = true;
  });
  return { rep, best };
}
function repRecCard(exId) {
  const { rep, best } = repRecords(exId);
  const ks = Object.keys(rep)
    .map(Number)
    .filter(r => !rep[r].dom)
    .sort((a, b) => a - b);
  if (!ks.length) return '';
  return (
    '<div class="card" id="reprec" style="margin-top:12px;padding:16px"><h3 style="margin:0 0 6px">' +
    $t('Rekorde je Wiederholungszahl') +
    '</h3><div class="tbl"><table><thead><tr><th>' +
    $t('Wdh.') +
    '</th><th>' +
    $t('kg') +
    '</th><th>' +
    $t('Datum') +
    '</th></tr></thead><tbody>' +
    ks
      .map(r => '<tr><td class="num">' + r + '</td><td class="num"><b>' + fmt(rep[r].w) + '</b></td><td class="small">' + (rep[r].d ? fmtDay(rep[r].d) : '–') + '</td></tr>')
      .join('') +
    '</tbody></table></div>' +
    (best.set
      ? '<p class="small" style="margin-top:8px">' +
        $tf('Schwerster Satz nach Volumen: {w} kg × {r} = {v} kg', { w: fmt(best.set.w), r: best.set.r, v: fmt(best.set.v, 0) }) +
        (best.sess ? '<br>' + $tf('Meistes Volumen in einer Einheit: {v} kg', { v: fmt(best.sess.v, 0) }) + (best.sess.d ? ' · ' + fmtDay(best.sess.d) : '') : '') +
        '</p>'
      : '') +
    '<p class="src" style="margin-top:6px">' +
    $t('Teilwiederholungen zählen nicht. Ausgeblendet sind Zahlen, die ein Satz mit mehr Wiederholungen bei gleichem Gewicht schon übertrifft.') +
    '</p></div>'
  );
}
const _exHistSheet2 = exHistSheet;
exHistSheet = function (exId) {
  const r = _exHistSheet2.apply(this, arguments);
  const card = $('#sheetCard');
  if (card && !card.querySelector('#reprec')) {
    const h3 = [...card.querySelectorAll('h3')].pop();
    const html = repRecCard(exId);
    if (html) {
      if (h3 && !h3.closest('.card')) h3.insertAdjacentHTML('beforebegin', html);
      else card.insertAdjacentHTML('beforeend', html);
    }
  }
  return r;
};
/* Meldung beim Satz: e1RM-PR (wie bisher), sonst Rekord für diese Wiederholungszahl oder Satzvolumen */
const _prCheck2 = prCheck;
prCheck = function (exId, w, k, set) {
  const x = { w: num(set.w), r: num(set.r) };
  const skip = o => o.label.startsWith(SESS[k].title) && o.wk === w;
  const before = exHistory(exId)
    .filter(o => !skip(o))
    .reduce((m, o) => Math.max(m, o.e1 || 0), 0);
  const spec = planFor(w, k).find(p => (sess(w, k).logs[p.slot] || {}).ex === exId);
  const v = x.w > 0 && x.r ? e1rmEst(x.w, x.r, Math.min(10, num(set.rpe) ?? (spec && spec.rpe) ?? 8)) : 0;
  if (before > 0 && v > before * 1.005) {
    /* für die automatische Coach-Nachricht „Neuer Rekord“ (CJ2) */
    S.meta.prLast = { d: today(), txt: $t(LIB[exId] ? LIB[exId].name : exId) + ' ' + fmt(x.w) + ' kg × ' + x.r };
    return _prCheck2.apply(this, arguments);
  }
  if (!(x.w > 0) || !(x.r >= 1) || x.r > 12 || set.part) return;
  const { rep, best } = repRecords(exId, skip);
  if (!Object.keys(rep).length) return;
  /* auch höhere Wiederholungszahlen mit gleichem oder mehr Gewicht zählen als schon geschafft */
  const prevAt = Math.max(0, ...Object.keys(rep).filter(q => +q >= x.r).map(q => rep[q].w));
  let msg = '';
  if (x.w > prevAt) msg = $tf('Neuer Rekord: {r} Wdh. mit {w} kg (vorher {p} kg)', { r: x.r, w: fmt(x.w), p: prevAt ? fmt(prevAt) : '–' });
  else if (best.set && x.w * x.r > best.set.v) msg = $tf('Neuer Rekord: schwerster Satz nach Volumen, {v} kg', { v: fmt(x.w * x.r, 0) });
  if (msg) {
    S.meta.prLast = { d: today(), txt: $t(LIB[exId] ? LIB[exId].name : exId) + ' ' + fmt(x.w) + ' kg × ' + x.r };
    setTimeout(() => toast(msg), 400);
    if (typeof buzz === 'function') buzz([40, 60, 40]);
  }
};

/* ---------- K3: Nährwerttabelle fotografieren (neues Produkt, z. B. unbekannter Barcode) ---------- */
const _foodForm3 = foodForm;
foodForm = function (f) {
  const h = _foodForm3.apply(this, arguments);
  if ((f && f.id) || typeof aiAllowed !== 'function' || !aiAllowed()) return h;
  return (
    '<div class="lbl-ocr" style="margin-top:12px"><button class="btn block" style="background:var(--fog)" data-act="lblShot" type="button">' +
    (typeof ICON !== 'undefined' && ICON.scan ? ICON.scan : '') +
    $t('Nährwerttabelle fotografieren') +
    '</button><p class="small muted" style="margin:6px 2px 0" id="lbl-msg">' +
    $t('Die App liest die Werte pro 100 g ab und trägt sie unten ein. Das Foto geht zur Erkennung an Google (Gemini) und wird nicht gespeichert. Prüfe die Werte vor dem Speichern.') +
    '</p></div>' +
    h
  );
};
function lblFill(r) {
  const set = (id, v) => {
    const el = document.getElementById(id);
    if (el && v != null && v !== '') el.value = v;
  };
  const r1 = x => Math.round(x * 10) / 10;
  if (r.name && !($('#ff-name') || {}).value) set('ff-name', r.brand ? r.name + ' (' + r.brand + ')' : r.name);
  set('ff-base', '100g');
  set('ff-kcal', Math.round(r.kcal100));
  set('ff-p', r1(r.p100));
  set('ff-c', r1(r.c100));
  set('ff-f', r1(r.f100));
  if (r.serving > 0) set('ff-pg', Math.round(r.serving));
  ui.lblExtra = { fib: r.fib100, sug: r.sug100, salt: r.salt100 };
  ['ff-kcal', 'ff-p', 'ff-c', 'ff-f'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('lbl-hit');
  });
}
function lblPick() {
  let inp = document.getElementById('lbl-file');
  if (!inp) {
    inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.setAttribute('capture', 'environment');
    inp.id = 'lbl-file';
    inp.hidden = true;
    document.body.appendChild(inp);
    inp.addEventListener('change', async () => {
      const f = inp.files && inp.files[0];
      inp.value = '';
      if (!f) return;
      const msg = $('#lbl-msg'),
        btn = document.querySelector('[data-act="lblShot"]');
      if (msg) msg.textContent = $t('Ich lese die Nährwerttabelle …');
      if (btn) btn.disabled = true;
      try {
        const img = await aiShrink(f);
        const tk = await token();
        const r = await sbFetch(
          '/functions/v1/food-ai',
          { method: 'POST', headers: { Authorization: 'Bearer ' + tk }, body: JSON.stringify({ mode: 'label', image: img, lang: LANG }) },
          35000
        );
        if (!r || r.unclear) {
          if (msg) msg.textContent = $t('Keine Nährwerttabelle erkannt. Bitte gerade und scharf fotografieren, oder die Werte selbst eintragen.');
        } else {
          lblFill(r);
          if (msg)
            msg.textContent =
              r.per === 'serving'
                ? $t('Von der Portion auf 100 g umgerechnet. Bitte prüfen und dann speichern.')
                : $t('Werte pro 100 g eingetragen. Bitte prüfen und dann speichern.');
        }
      } catch (e) {
        if (msg)
          msg.textContent =
            e && e.status === 429 ? $t('Tageslimit für die KI-Erkennung erreicht. Morgen geht es wieder.') : $t('Die Erkennung hat nicht geklappt. Bitte versuch es noch einmal.');
      }
      if (btn) btn.disabled = false;
    });
  }
  inp.click();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="lblShot"]');
  if (!b) return;
  if (!S.settings.aiOk) {
    S.settings.aiOk = today();
    save();
  }
  lblPick();
});
/* Ballaststoffe, Zucker und Salz von der Tabelle mitspeichern */
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-act="saveFood"]');
    if (!b || !ui.lblExtra) return;
    const ex = ui.lblExtra;
    ui.lblExtra = null;
    const code = ($('#ff-code') || {}).value || '',
      name = (($('#ff-name') || {}).value || '').trim();
    setTimeout(() => {
      const f = Object.values(S.foods).find(x => (code && x.code === code) || (!code && x.name === name));
      if (!f) return;
      if (ex.fib > 0) f.fib = ex.fib;
      if (ex.sug > 0) f.sug = ex.sug;
      if (ex.salt > 0) f.salt = ex.salt;
      save();
    }, 0);
  },
  true
);

/* ---------- K8: Strecke nach Pace oder Puls einfärben, km-Marken ---------- */
const RM_COL = ['#3b82f6', '#22c55e', '#eab308', '#f97316', '#dc2626'];
function rmSeries(a, ll, mode) {
  const ts = a.routeT || [];
  if (ts.length !== ll.length) return null;
  const cum = [0];
  for (let i = 1; i < ll.length; i++) cum[i] = cum[i - 1] + hav(ll[i - 1], ll[i]);
  const val = [];
  if (mode === 'pace') {
    /* Geschwindigkeit über ±100 m geglättet */
    let lo = 0,
      hi = 0;
    for (let i = 0; i < ll.length; i++) {
      while (lo < i && cum[i] - cum[lo] > 100) lo++;
      while (hi < ll.length - 1 && cum[hi] - cum[i] < 100) hi++;
      const dt = ts[hi] - ts[lo];
      val[i] = dt > 0 ? (cum[hi] - cum[lo]) / dt : null;
    }
  } else if (mode === 'hr') {
    const tr = S.hrTraces && S.hrTraces[a.id];
    if (!tr || !tr.pts || tr.pts.length < 5) return null;
    const t0 = a.start || tr.start;
    let j = 0;
    for (let i = 0; i < ll.length; i++) {
      const t = t0 + ts[i] * 1000;
      while (j < tr.pts.length - 1 && tr.pts[j + 1][0] <= t) j++;
      const p = tr.pts[j];
      val[i] = p && Math.abs(p[0] - t) < 120e3 ? p[1] : null;
    }
  } else return { cum, val: null };
  return { cum, val };
}
function rmBins(val) {
  const v = val.filter(x => x != null && isFinite(x)).sort((a, b) => a - b);
  if (v.length < 10) return null;
  return [0.2, 0.4, 0.6, 0.8].map(q => v[Math.floor(q * (v.length - 1))]);
}
const rmModeOf = id => (ui.rmMode && ui.rmMode[id]) || 'pace';
routeMapsInit = function () {
  document.querySelectorAll('[data-route]').forEach(el => {
    if (el._map || !window.L) return;
    const a = findAct(el.dataset.route);
    if (!a || !a.route) return;
    const ll = decPoly(a.route);
    if (ll.length < 2) return;
    const m = L.map(el, { zoomControl: false, dragging: true, scrollWheelZoom: false });
    baseLayer(m);
    const mode = rmModeOf(a.id);
    const ser = rmSeries(a, ll, mode) || rmSeries(a, ll, 'one');
    const bins = ser && ser.val ? rmBins(ser.val) : null;
    const bounds = L.latLngBounds(ll);
    if (bins) {
      const ci = v => (v == null ? -1 : bins.filter(b => v > b).length);
      let start = 0,
        cur = ci(ser.val[0]);
      for (let i = 1; i < ll.length; i++) {
        const c = ci(ser.val[i]);
        if (c !== cur || i === ll.length - 1) {
          L.polyline(ll.slice(start, i + 1), { color: cur < 0 ? '#9ca3af' : RM_COL[cur], weight: 5 }).addTo(m);
          start = i;
          cur = c;
        }
      }
    } else L.polyline(ll, { color: '#f97316', weight: 4 }).addTo(m);
    /* km-Marken */
    if (ser && ser.cum) {
      let next = 1000;
      for (let i = 1; i < ll.length; i++) {
        if (ser.cum[i] >= next) {
          L.marker(ll[i], { icon: L.divIcon({ className: 'rm-km', html: String(next / 1000), iconSize: [20, 20] }), interactive: false }).addTo(m);
          next += 1000;
          if (next > 60000) break;
        }
      }
    }
    L.circleMarker(ll[0], { radius: 6, color: '#fff', weight: 2, fillColor: '#84cc16', fillOpacity: 1 }).addTo(m);
    L.circleMarker(ll[ll.length - 1], { radius: 6, color: '#fff', weight: 2, fillColor: '#dc2626', fillOpacity: 1 }).addTo(m);
    m.fitBounds(bounds, { padding: [20, 20] });
    el._map = m;
    el._bins = bins;
  });
};
const _routeCard8 = routeCard;
routeCard = function (a) {
  const h = _routeCard8.apply(this, arguments);
  if (!h || !a.routeT) return h;
  const mode = rmModeOf(a.id);
  const hasHr = !!(S.hrTraces && S.hrTraces[a.id] && S.hrTraces[a.id].pts && S.hrTraces[a.id].pts.length >= 5);
  const seg = (k, l) => '<button class="' + (mode === k ? 'on' : '') + '" data-act="rmMode" data-id="' + esc(a.id) + '" data-v="' + k + '" type="button">' + l + '</button>';
  const bar =
    '<div class="row rm-bar" style="margin-top:8px;gap:10px;align-items:center"><div class="seg" style="margin:0">' +
    seg('pace', $t('Pace')) +
    (hasHr ? seg('hr', $t('Puls')) : '') +
    seg('one', $t('Einfarbig')) +
    '</div>' +
    (mode !== 'one'
      ? '<span class="small muted rm-leg">' +
        (mode === 'pace' ? $t('langsam') : $t('niedrig')) +
        ' <i style="background:linear-gradient(90deg,' +
        RM_COL.join(',') +
        ')"></i> ' +
        (mode === 'pace' ? $t('schnell') : $t('hoch')) +
        '</span>'
      : '') +
    '</div>';
  const i = h.indexOf('<div class="row" style="margin-top:10px">');
  return i < 0 ? h : h.slice(0, i) + bar + h.slice(i);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="rmMode"]');
  if (!b) return;
  ui.rmMode = ui.rmMode || {};
  ui.rmMode[b.dataset.id] = b.dataset.v;
  render();
});
