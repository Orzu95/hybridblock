'use strict';
/* ======================= BERICHT NACH DER EINHEIT (Android) =======================
   Nach „Einheit beenden“ bzw. einem gespeicherten GPS-Lauf: 1 Minute warten, Health Connect abgleichen (Uhr-Daten: Dauer, kcal, Puls
   hängen sich über wbmerge an die Einheit), dann Benachrichtigung „Dein Bericht zur Einheit“ mit dem Fazit. Antippen öffnet den Bericht.
   Läuft die App im Hintergrund nicht weiter, kommt eine vorgeplante Benachrichtigung nach 90 s; beim Öffnen wird dann abgeglichen.
   Schalter unter Mehr (Standard an). */
const RP = { id: 9201, t: null };
const rpOn = () => S.settings.rpNotify !== false && !!NOTIF.p;
function rpTexts(ctx) {
  let head = '',
    body = '';
  try {
    if (ctx.kind === 'sess') {
      const z = typeof fzData === 'function' ? fzData(ctx.w, ctx.k) : null;
      if (z) {
        const [h, n] = fzText(z);
        body = h + ' ' + n;
      }
      const s = peekSess(ctx.w, ctx.k) || {};
      const wt = s.watch;
      head = SESS[ctx.k] ? SESS[ctx.k].title : $t('Einheit');
      if (wt && (num(wt.kcal) || num(wt.avgHr)))
        body = [num(wt.dur) ? fmt(num(wt.dur), 0) + ' ' + $t('min') : '', num(wt.kcal) ? fmt(num(wt.kcal), 0) + ' ' + $t('kcal') : '', num(wt.avgHr) ? '⌀ ' + fmt(num(wt.avgHr), 0) + ' ' + $t('bpm') : '']
          .filter(Boolean)
          .join(' · ') + (body ? '. ' + body : '');
    } else {
      const a = S.activities.find(x => x.id === ctx.id);
      if (!a) return null;
      head = (a.title || (ACT_MAP[a.type] || {}).name || $t('Aktivität')) + (num(a.dist) ? ' · ' + fmt(num(a.dist), 1) + ' ' + $t('km') : '');
      const z = typeof rfData === 'function' ? rfData(a) : null;
      if (z) body = rfText(z).join(' ');
      if (!body) body = [num(a.dur) ? fmt(num(a.dur), 0) + ' ' + $t('min') : '', num(a.avgHr) ? '⌀ ' + fmt(num(a.avgHr), 0) + ' ' + $t('bpm') : ''].filter(Boolean).join(' · ');
    }
  } catch (e) {}
  return { title: $t('Dein Bericht zur Einheit') + (head ? ': ' + head : ''), body: body || $t('Tippe hier, um dir die Einheit anzusehen.') };
}
async function rpPost(ctx, delayMs) {
  const N = NOTIF.p;
  if (!N) return;
  const t = rpTexts(ctx);
  if (!t) return;
  try {
    const st = await N.checkPermissions();
    if (st.display !== 'granted') return;
    try {
      await N.cancel({ notifications: [{ id: RP.id }] });
    } catch (e) {}
    await N.schedule({
      notifications: [{ id: RP.id, title: t.title, body: t.body, largeBody: t.body, extra: { rp: ctx }, schedule: { at: new Date(Date.now() + delayMs), allowWhileIdle: true } }]
    });
  } catch (e) {}
}
async function rpRun() {
  const p = S.meta.rpPending;
  if (!p || p.done) return;
  clearTimeout(RP.t);
  try {
    if (typeof HEALTH !== 'undefined' && HEALTH.native && S.healthMeta && S.healthMeta.source === 'hc') await hcSync(false, true);
  } catch (e) {}
  p.done = true;
  save();
  if (!document.hidden && !document.querySelector('#sheet:not([hidden])') && !document.querySelector('input:focus,textarea:focus')) render();
  await rpPost(p.ctx, 1000);
}
function rpSchedule(ctx) {
  if (!rpOn()) return;
  S.meta.rpPending = { ctx, at: Date.now() + 60000 };
  save();
  rpPost(ctx, 90000); /* Rückfall, falls die App im Hintergrund pausiert */
  clearTimeout(RP.t);
  RP.t = setTimeout(rpRun, 60000);
}
function rpOpen(ctx) {
  if (!ctx) return;
  const go = () => {
    if (ctx.kind === 'sess') {
      location.hash = '#training/w' + ctx.w + '-' + ctx.k;
      setTimeout(() => finSheet(ctx.w, ctx.k, false), 400);
    } else location.hash = '#frei/' + ctx.id;
  };
  const p = S.meta.rpPending;
  if (p && !p.done) rpRun().then(go);
  else go();
}
hbWrap('finSheet', 'report', function (__next, w, k, fresh) {
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (fresh) rpSchedule({ kind: 'sess', w, k });
  return r;
});
hbWrap('trSave', 'report', async function (__next) {
  const n = (S.activities || []).length;
  const r = await __next.apply(this, Array.prototype.slice.call(arguments, 1));
  const a = S.activities[S.activities.length - 1];
  if (S.activities.length > n && a && a.src === 'gps') rpSchedule({ kind: 'act', id: a.id });
  return r;
});
(function () {
  const N = NOTIF.p;
  if (!N) return;
  try {
    N.addListener('localNotificationActionPerformed', ev => {
      const ex = ev && ev.notification && ev.notification.extra;
      if (ex && ex.rp) setTimeout(() => rpOpen(ex.rp), 600);
    });
  } catch (e) {}
  /* App kommt zurück: Abgleich nachholen, wenn die Minute um ist */
  document.addEventListener('visibilitychange', () => {
    const p = S.meta.rpPending;
    if (!document.hidden && p && !p.done && Date.now() >= p.at) rpRun();
  });
  window.addEventListener('load', () => {
    const p = S.meta.rpPending;
    if (p && !p.done) {
      if (Date.now() >= p.at) setTimeout(rpRun, 2500);
      else RP.t = setTimeout(rpRun, p.at - Date.now());
    }
  });
})();
hbFilter('viewMehr', 'report', function (h) {
  if (!NOTIF.p) return h;
  const on = S.settings.rpNotify !== false;
  const card =
    '<div class="card" id="rpcard"><div class="row" style="justify-content:space-between;gap:10px"><div><h2 style="margin:0">' +
    $t('Bericht nach der Einheit') +
    '</h2><p class="small muted" style="margin:4px 0 0">' +
    $t('1 Minute nach dem Training gleicht die App mit Health Connect ab und schickt dir dein Fazit als Benachrichtigung.') +
    '</p></div><button class="btn sm ' +
    (on ? 'dark' : 'fog') +
    '" data-act="rpToggle" type="button">' +
    (on ? $t('An') : $t('Aus')) +
    '</button></div></div>';
  const i = h.indexOf('<div class="card" id="lccard">');
  return i < 0 ? h + card : h.slice(0, i) + card + h.slice(i);
});
document.addEventListener('click', e => {
  if (!e.target.closest('[data-act="rpToggle"]')) return;
  S.settings.rpNotify = S.settings.rpNotify === false;
  save();
  render();
});
