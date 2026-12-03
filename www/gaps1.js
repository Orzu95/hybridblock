'use strict';
/* ======================= LÜCKEN ZU openGym, PAKET A (Nov. 2026) =======================
   1. Ersatzübung pro Slot: im Variantenfenster „Als Ersatz merken“ (S.backups[slot]); in der Einheit Knopf „Besetzt? → Ersatz“,
      tauscht nur für heute, Sätze und Wiederholungen bleiben.
   2. Wischgesten auf Sätzen: nach links = Satz löschen (mit Rückgängig), nach rechts = Satz kopieren (darunter, nicht abgehakt).
   3. Muskelkarte: dritte Ansicht „Erholung“ mit Listen „erholt sich noch (≤ 2 Tage)“ und „vernachlässigt (≥ 10 Tage / nie)“.
   4. Strukturelle Balance im Verlauf: Verhältnisse der geschätzten 1RM (letzte 180 Tage) zu Richtwerten, als Expertenmeinung (Grad D). */

/* ---------- 1. Ersatzübung ---------- */
const __g1_vs = variantsSheet;
variantsSheet = function (w, k, slot) {
  const r = __g1_vs.apply(this, arguments);
  const seg = document.querySelector('#sheet [data-act="swapscope"][data-s="always"]');
  if (seg && !document.querySelector('#sheet [data-s="backup"]')) {
    seg.insertAdjacentHTML('afterend', '<button class="' + (ui.swapScope === 'backup' ? 'on' : '') + '" data-act="swapscope" data-s="backup" type="button">' + $t('Als Ersatz') + '</button>');
    if (ui.swapScope === 'backup') seg.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.s === 'backup'));
    const bk = (S.backups || {})[slot];
    if (bk && LIB[bk])
      seg.parentNode.insertAdjacentHTML(
        'afterend',
        '<p class="small muted" style="margin:6px 0 0">' + $t('Ersatz, wenn das Gerät besetzt ist:') + ' <b>' + esc(LIB[bk].name) + '</b> <button class="lnk" data-act="g1BkDel" data-slot="' + esc(slot) + '" type="button">' + $t('entfernen') + '</button></p>'
      );
  }
  return r;
};
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-act="doswap"]');
    if (!b || ui.swapScope !== 'backup') return;
    e.stopPropagation();
    e.preventDefault();
    S.backups = Object.assign({}, S.backups, { [b.dataset.slot]: b.dataset.ex });
    save();
    ui.swapScope = 'today';
    closeSheet();
    toast($t('Als Ersatz gemerkt:') + ' ' + LIB[b.dataset.ex].name);
    const r = sessFromRoute();
    if (r) {
      const spec = planFor(r.w, r.k).find(p => p.slot === b.dataset.slot);
      if (spec) softPatch('ex-' + spec.slot, exCard(r.w, r.k, spec));
    }
  },
  true
);
hbWrap('exCard', 'gaps1', function (__next, w, k, spec) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  const bk = (S.backups || {})[spec.slot];
  if (!bk || !LIB[bk] || actualEx(w, k, spec) === bk) return h;
  const btn = '<button class="btn sm fog g1bk" data-act="g1Bk" data-slot="' + esc(spec.slot) + '" type="button">' + $t('Besetzt?') + ' → ' + esc(LIB[bk].name) + '</button>';
  const i = h.indexOf('<div class="sets">');
  return i < 0 ? h : h.slice(0, i) + btn + h.slice(i);
});

/* ---------- 2. Wischgesten ---------- */
const G1 = { undo: null };
function g1Lg(slot) {
  const r = sessFromRoute();
  if (!r) return null;
  const spec = planFor(r.w, r.k).find(p => p.slot === slot);
  if (!spec) return null;
  const s = sess(r.w, r.k);
  const lg = s.logs[slot] || (s.logs[slot] = { ex: actualEx(r.w, r.k, spec), sets: [] });
  return { r, spec, lg };
}
function g1Redraw(o) {
  save();
  const el = document.getElementById('ex-' + o.spec.slot);
  if (el) el.outerHTML = exCard(o.r.w, o.r.k, o.spec);
}
function g1SetDel(slot, i) {
  const o = g1Lg(slot);
  if (!o) return;
  const n = o.spec.sets + (o.lg.extra || 0);
  if (n <= 1) return toast($t('Mindestens ein Satz bleibt.'));
  G1.undo = { slot, i, set: o.lg.sets[i] ? Object.assign({}, o.lg.sets[i]) : null, extra: o.lg.extra || 0 };
  o.lg.sets.splice(i, 1);
  o.lg.extra = (o.lg.extra || 0) - 1;
  g1Redraw(o);
  g1UndoBar($tf('Satz {n} gelöscht', { n: i + 1 }));
}
function g1SetCopy(slot, i) {
  const o = g1Lg(slot);
  if (!o) return;
  const src = o.lg.sets[i] || {};
  const c = {};
  ['w', 'r', 'rpe'].forEach(f => src[f] != null && src[f] !== '' && (c[f] = src[f]));
  while (o.lg.sets.length < i) o.lg.sets.push(undefined);
  o.lg.sets.splice(i + 1, 0, c);
  o.lg.extra = (o.lg.extra || 0) + 1;
  g1Redraw(o);
  toast($t('Satz kopiert'));
}
function g1UndoBar(txt) {
  let el = document.getElementById('g1undo');
  if (!el) {
    el = document.createElement('div');
    el.id = 'g1undo';
    document.body.appendChild(el);
  }
  el.innerHTML = '<span>' + esc(txt) + '</span><button type="button" data-act="g1Undo">' + $t('Rückgängig') + '</button>';
  el.classList.add('show');
  clearTimeout(G1.ut);
  G1.ut = setTimeout(() => el.classList.remove('show'), 5000);
}
(function () {
  let st = null;
  document.addEventListener(
    'touchstart',
    e => {
      const row = e.target.closest('.ex .set');
      if (!row || e.target.closest('input')) return (st = null);
      const t = e.touches[0];
      st = { row, x: t.clientX, y: t.clientY, dx: 0 };
    },
    { passive: true }
  );
  document.addEventListener(
    'touchmove',
    e => {
      if (!st) return;
      const t = e.touches[0];
      st.dx = t.clientX - st.x;
      if (Math.abs(t.clientY - st.y) > 30) {
        st.row.style.transform = '';
        st = null;
        return;
      }
      st.row.style.transform = 'translateX(' + Math.max(-90, Math.min(90, st.dx)) + 'px)';
      st.row.classList.toggle('g1l', st.dx < -60);
      st.row.classList.toggle('g1r', st.dx > 60);
    },
    { passive: true }
  );
  document.addEventListener('touchend', () => {
    if (!st) return;
    const { row, dx } = st;
    st = null;
    row.style.transform = '';
    row.classList.remove('g1l', 'g1r');
    if (Math.abs(dx) < 70) return;
    const btn = row.querySelector('[data-act="done"]');
    if (!btn || !btn.dataset.slot) return;
    if (dx < 0) g1SetDel(btn.dataset.slot, +btn.dataset.i);
    else g1SetCopy(btn.dataset.slot, +btn.dataset.i);
  });
})();

/* ---------- 3. Muskelkarte „Erholung“ ---------- */
function g1Recovery() {
  const last = {};
  const note = (d, exId, n) => {
    const ex = LIB[exId];
    if (!d || n < 1 || !ex) return;
    for (const m in ex.muscles) if (ex.muscles[m] >= 0.5 && (!last[m] || d > last[m])) last[m] = d;
  };
  Object.values(S.sessions || {}).forEach(s => s && s.logs && Object.values(s.logs).forEach(lg => note(s.date, lg.ex, (lg.sets || []).filter(x => x && x.done).length)));
  (S.activities || []).forEach(a => !a.coachFor && (a.exercises || []).forEach(e => note(a.date, e.ex, (e.sets || []).filter(x => x && x.done).length)));
  const rec = [],
    neg = [];
  Object.keys(MUSCLES).forEach(m => {
    const d = last[m] ? daysBetween(last[m], today()) : null;
    if (d != null && d <= 2) rec.push([m, d]);
    else if (d == null || d >= 10) neg.push([m, d]);
  });
  return { rec, neg };
}
const __g1_body = bodyCard;
bodyCard = function (w) {
  const h = __g1_body.apply(this, arguments);
  const { rec, neg } = g1Recovery();
  const fmtL = (l, f) => (l.length ? l.map(f).join(', ') : '–');
  const box =
    '<div class="g1rec"><p class="small"><b>' +
    $t('Erholt sich noch') +
    ':</b> ' +
    fmtL(rec, ([m, d]) => MUSCLES[m] + ' (' + (d === 0 ? $t('heute') : d === 1 ? $t('gestern') : $tf('vor {n} Tagen', { n: d })) + ')') +
    '</p><p class="small"><b>' +
    $t('Vernachlässigt') +
    ':</b> ' +
    fmtL(neg, ([m, d]) => MUSCLES[m] + (d == null ? ' (' + $t('nie') + ')' : ' (' + $tf('{n} Tage', { n: d }) + ')')) +
    '</p></div>';
  const i = h.lastIndexOf('<p class="src"');
  return i < 0 ? h + box : h.slice(0, i) + box + h.slice(i);
};

/* ---------- 4. Strukturelle Balance ---------- */
const G1_RATIOS = () => [
  ['bench', 'squat', 0.75, $t('Bankdrücken zu Kniebeuge')],
  ['dl', 'squat', 1.2, $t('Kreuzheben zu Kniebeuge')],
  ['ohp', 'bench', 0.65, $t('Schulterdrücken zu Bankdrücken')],
  ['fs', 'squat', 0.85, $t('Front Squat zu Kniebeuge')]
];
function g1Best(id) {
  if (typeof lbBest === 'function') return lbBest(id);
  return 0;
}
function g1BalanceCard() {
  const rows = G1_RATIOS()
    .map(([a, b, ref, label]) => {
      const A = g1Best(a),
        B = g1Best(b);
      if (!A || !B) return null;
      const v = A / B,
        dev = (v - ref) / ref;
      const st = Math.abs(dev) <= 0.1 ? ['ok', $t('im Rahmen')] : dev < 0 ? ['lo', $tf('{x} hinkt hinterher', { x: LIB[a] ? LIB[a].name : a })] : ['hi', $tf('{x} hinkt hinterher', { x: LIB[b] ? LIB[b].name : b })];
      return (
        '<div class="g1bal"><span class="grow">' +
        label +
        '<small>' +
        fmt(Math.round(A)) +
        ' : ' +
        fmt(Math.round(B)) +
        ' ' + $t('kg') + ' · ' +
        $t('Richtwert') +
        ' ' +
        fmt(ref) +
        '</small></span><b class="g1b-' +
        st[0] +
        '">' +
        fmt(Math.round(v * 100) / 100) +
        '</b><small class="g1bs">' +
        st[1] +
        '</small></div>'
      );
    })
    .filter(Boolean);
  if (!rows.length) return '';
  return (
    '<div class="card" id="g1balance"><h2>' +
    $t('Strukturelle Balance') +
    '</h2><p class="small muted" style="margin:0 0 8px">' +
    $t('Verhältnis deiner geschätzten 1RM (letzte 180 Tage) zu üblichen Richtwerten. Abweichungen bis 10 % sind normal.') +
    '</p>' +
    rows.join('') +
    '<p class="small muted" style="margin-top:8px">' +
    $t('Richtwerte aus der Trainingspraxis (Expertenmeinung, Grad D), keine Studienlage. Körperbau und Hebel verschieben sie.') +
    '</p></div>'
  );
}
const __g1_prog = viewProgress__base;
viewProgress__base = function () {
  const h = __g1_prog.apply(this, arguments);
  const c = g1BalanceCard();
  if (!c) return h;
  const i = h.lastIndexOf('</div>');
  return i < 0 ? h + c : h.slice(0, i) + c + h.slice(i);
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'g1Bk') {
    const r = sessFromRoute();
    if (!r) return;
    const spec = planFor(r.w, r.k).find(p => p.slot === b.dataset.slot);
    const s = sess(r.w, r.k);
    s.swaps[spec.slot] = S.backups[spec.slot];
    if (s.logs[spec.slot]) s.logs[spec.slot].ex = actualEx(r.w, r.k, spec);
    save();
    softPatch('ex-' + spec.slot, exCard(r.w, r.k, spec));
    toast(LIB[S.backups[spec.slot]].name + $t(', nur heute'));
  } else if (a === 'g1BkDel') {
    const bk = Object.assign({}, S.backups);
    delete bk[b.dataset.slot];
    S.backups = bk;
    save();
    closeSheet();
    render();
  } else if (a === 'g1Undo') {
    const u = G1.undo;
    if (!u) return;
    const o = g1Lg(u.slot);
    if (!o) return;
    o.lg.sets.splice(u.i, 0, u.set || undefined);
    o.lg.extra = u.extra;
    G1.undo = null;
    g1Redraw(o);
    document.getElementById('g1undo').classList.remove('show');
  }
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.g1bk{margin:6px 0}.ex .set{transition:transform .15s}.ex .set.g1l{background:rgba(220,38,38,.12)}.ex .set.g1r{background:rgba(31,157,85,.12)}' +
    '#g1undo{position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom));transform:translateX(-50%) translateY(20px);opacity:0;pointer-events:none;background:var(--bar);color:var(--on-bar);border-radius:14px;padding:10px 14px;display:flex;gap:14px;align-items:center;z-index:8000;transition:.2s}#g1undo.show{opacity:1;transform:translateX(-50%);pointer-events:auto}#g1undo button{background:none;border:0;color:#ff8a4c;font:inherit;font-weight:700}' +
    '.g1rec{margin-top:10px}.g1rec p{margin:4px 0}.g1bal{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line,#eee)}.g1bal small{display:block;color:var(--muted);font-size:12px}.g1bal b{font-size:18px}.g1bs{width:110px;text-align:right}.g1b-ok{color:var(--verdant,#1f9d55)}.g1b-lo,.g1b-hi{color:var(--sunset,#d98a00)}';
  document.head.appendChild(st);
})();
