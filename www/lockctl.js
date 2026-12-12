'use strict';
/* ======================= TRAINING AUF DEM SPERRBILDSCHIRM (N1, Android) =======================
   Während einer Kraft-Einheit zeigt eine dauerhafte Benachrichtigung die nächste offene Übung mit Satz, Gewicht × Wdh.
   und in der Pause einen Countdown. Knöpfe: „Satz erledigt“ (hakt den nächsten offenen Satz ab, startet die Pause wie in der App),
   „+30 s“ und „Pause beenden“. Natives Plugin HbWorkout (android/…/HbWorkoutPlugin.kt). Schalter unter Mehr (Standard an). */
const LKS = {
  get p() {
    const C = window.Capacitor;
    return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.HbWorkout;
  },
  on: () => S.settings.lockCtl !== false,
  shown: false,
  t: null,
  last: '',
  ctx: null
};
/* nächster offener Satz der Einheit im Training-Reiter.
   Fix 12.12.: nicht mehr stur der erste offene Satz im Plan (blieb an einer Übung mit vergessenem Satz hängen),
   sondern die Übung, an der zuletzt gearbeitet wurde; ist die fertig, die nächste danach, erst dann von vorn. */
function lkFocus(w, k) {
  const s = sess(w, k);
  if (LKS.focus && LKS.focus.key === w + '-' + k) return LKS.focus.slot;
  let best = '',
    bt = 0;
  Object.keys(s.logs || {}).forEach(sl =>
    ((s.logs[sl] && s.logs[sl].sets) || []).forEach(x => {
      if (x && x.done && (x.t || 0) > bt) {
        bt = x.t || 0;
        best = sl;
      }
    })
  );
  return best;
}
function lkNext(w, k) {
  const s = sess(w, k);
  const list = planFor(w, k).filter(sp => sp.sets && !(s.omit && s.omit[sp.slot]));
  const f = lkFocus(w, k);
  const fi = Math.max(0, list.findIndex(sp => sp.slot === f));
  const order = list.slice(fi).concat(list.slice(0, fi));
  for (const spec of order) {
    const lg = (s.logs || {})[spec.slot];
    const sets = (lg && lg.sets) || [];
    const n = spec.sets + ((lg && lg.extra) || 0);
    for (let i = 0; i < n; i++) {
      if (sets[i] && sets[i].done) continue;
      const ex = actualEx(w, k, spec);
      let load = sets[i] && sets[i].w,
        reps = sets[i] && sets[i].r;
      try {
        if (load == null || load === '' || reps == null || reps === '') {
          const rd = readiness(w, k);
          const sg = setSuggestion(w, k, spec, ex, i, planSuggestion(w, k, spec, ex, rd), rd);
          if (load == null || load === '') load = sg.load;
          if (reps == null || reps === '') reps = sg.reps;
        }
      } catch (e) {}
      return { spec, ex, i, n, load, reps };
    }
  }
  return null;
}
/* Fokus merken: Abhaken, Eingabe oder Tippen in eine Übungskarte */
function lkSetFocus(el) {
  const card = el && el.closest && el.closest('[id^="ex-"]');
  const r = typeof sessFromRoute === 'function' ? sessFromRoute() : null;
  if (!card || !r) return;
  const slot = card.id.slice(3);
  if (!LKS.focus || LKS.focus.slot !== slot || LKS.focus.key !== r.w + '-' + r.k) {
    LKS.focus = { key: r.w + '-' + r.k, slot };
    lkUpdate();
  }
}
document.addEventListener('focusin', e => lkSetFocus(e.target), true);
document.addEventListener('click', e => lkSetFocus(e.target), true);
function lkState() {
  const r = typeof sessFromRoute === 'function' ? sessFromRoute() : null;
  if (!r || !isGym(r.k)) return null;
  const prog = sessProgress(r.w, r.k);
  const nx = lkNext(r.w, r.k);
  const resting = TM.end > Date.now() && !$('#timer').hidden;
  if (!nx && !resting) return null;
  if (!nx && prog && prog.done && !resting) return null;
  const started = Object.values(sess(r.w, r.k).logs || {}).some(lg => (lg.sets || []).some(x => x && x.done));
  if (!started && !resting) return null;
  const title = nx ? (LIB[nx.ex] ? LIB[nx.ex].name : nx.ex) : $t('Letzte Pause');
  const parts = [];
  if (nx) {
    parts.push($tf('Satz {i} von {n}', { i: nx.i + 1, n: nx.n }));
    const lr = [nx.load != null && nx.load !== '' ? fmt(num(nx.load)) + ' ' + $t('kg') : '', nx.reps != null && nx.reps !== '' ? '× ' + nx.reps : ''].filter(Boolean).join(' ');
    if (lr) parts.push(lr);
  }
  return {
    r,
    nx,
    title,
    text: parts.join(' · '),
    sub: (SESS[r.k] ? SESS[r.k].title : '') + (resting ? ' · ' + $t('Pause') : ''),
    restEnd: resting ? TM.end : 0,
    canDone: !!nx,
    lDone: $t('Satz erledigt'),
    lAdd: $t('+30 s'),
    lSkip: $t('Pause jetzt beenden')
  };
}
function lkUpdate() {
  clearTimeout(LKS.t);
  LKS.t = setTimeout(async () => {
    const P = LKS.p;
    if (!P) return;
    const st = LKS.on() ? lkState() : null;
    if (!st) {
      if (LKS.shown) {
        LKS.shown = false;
        LKS.last = '';
        try {
          await P.hide();
        } catch (e) {}
      }
      return;
    }
    LKS.ctx = st;
    const { r, nx, ...opt } = st;
    const key = JSON.stringify(opt);
    if (key === LKS.last) return;
    LKS.last = key;
    try {
      await P.show(opt);
      LKS.shown = true;
    } catch (e) {
      LKS.shown = false;
    }
  }, 120);
}
function lkAction(a) {
  const rt = typeof sessFromRoute === 'function' ? sessFromRoute() : null;
  const st = rt && isGym(rt.k) ? { r: rt, nx: lkNext(rt.w, rt.k) } : null;
  if (a === 'done') {
    if (!st || !st.nx) return;
    const btn = document.querySelector('#ex-' + CSS.escape(st.nx.spec.slot) + ' [data-act="done"][data-i="' + st.nx.i + '"]');
    if (btn) btn.click();
    else {
      /* Karte nicht im DOM (z. B. Gruppe zugeklappt): Satz direkt setzen */
      const s = sess(st.r.w, st.r.k);
      const lg = s.logs[st.nx.spec.slot] || (s.logs[st.nx.spec.slot] = { ex: st.nx.ex, sets: [] });
      for (let j = 0; j <= st.nx.i; j++) lg.sets[j] = lg.sets[j] || {};
      Object.assign(lg.sets[st.nx.i], { w: st.nx.load != null ? String(st.nx.load) : '', r: st.nx.reps != null ? String(st.nx.reps) : '', done: true, t: Date.now() });
      lg.ex = st.nx.ex;
      save();
      if (st.nx.spec.rest) {
        startTimer(st.nx.spec.rest, LIB[st.nx.ex].name + $t(': Pause'));
        restNotify(st.nx.spec.rest, $t('Nächster Satz: ') + LIB[st.nx.ex].name);
      }
      render();
    }
  } else if (a === 'add30') {
    if (TM.end <= Date.now()) return;
    TM.end += 30000;
    TM.total += 30;
    tick();
    restNotify(Math.round((TM.end - Date.now()) / 1000), LKS.ctx && LKS.ctx.nx ? $t('Nächster Satz: ') + LKS.ctx.title : '');
  } else if (a === 'skip') {
    const b = document.getElementById('tmStop');
    if (b) b.click();
  }
  LKS.last = '';
  lkUpdate();
}
(function () {
  const P = LKS.p;
  if (!P) return;
  try {
    P.addListener('action', e => lkAction(e && e.a));
  } catch (e) {}
  const pend = async () => {
    try {
      const r = await P.pending();
      if (r && r.a) setTimeout(() => lkAction(r.a), 600);
    } catch (e) {}
  };
  setTimeout(pend, 1500);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') pend();
    lkUpdate();
  });
})();
/* Auslöser: jede Anzeige, Pausen-Start/-Ende, Abhaken, Timer-Knöpfe */
hbWrap('render', 'lockctl', function (__next) {
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  lkUpdate();
  return r;
});
const __lk_start = startTimer;
startTimer = function () {
  const r = __lk_start.apply(this, arguments);
  lkUpdate();
  return r;
};
const __lk_show = showTimer;
showTimer = function () {
  const r = __lk_show.apply(this, arguments);
  lkUpdate();
  return r;
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-act="done"],#tmStop,#tmPlus,#tmMinus,#tmNext')) lkUpdate();
});
document.addEventListener('input', e => {
  if (e.target && e.target.dataset && (e.target.dataset.f === 'w' || e.target.dataset.f === 'r')) lkUpdate();
});

/* Schalter unter Mehr (nur Android) */
hbFilter('viewMehr', 'lockctl', function (h) {
  if (!LKS.p) return h;
  const card =
    '<div class="card" id="lccard"><div class="row" style="justify-content:space-between;gap:10px"><div><h2 style="margin:0">' +
    $t('Training auf dem Sperrbildschirm') +
    '</h2><p class="small muted" style="margin:4px 0 0">' +
    $t('Nächster Satz, Pause und Knöpfe „Satz erledigt“, „+30 s“, „Pause jetzt beenden“ in der Benachrichtigung.') +
    '</p></div><button class="btn sm ' +
    (LKS.on() ? 'dark' : 'fog') +
    '" data-act="lcToggle" type="button">' +
    (LKS.on() ? $t('An') : $t('Aus')) +
    '</button></div></div>';
  let i = h.indexOf('<div class="card" id="g3hook">');
  if (i < 0) i = h.indexOf('<div class="card" id="modcard">');
  return i < 0 ? h + card : h.slice(0, i) + card + h.slice(i);
});
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-act="lcToggle"]')) return;
  S.settings.lockCtl = !LKS.on();
  save();
  if (S.settings.lockCtl && LKS.p) {
    try {
      const en = await LKS.p.enabled();
      if (!en.value && NOTIF.p) await NOTIF.p.requestPermissions();
    } catch (err) {}
  }
  LKS.last = '';
  lkUpdate();
  render();
});
