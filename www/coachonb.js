'use strict';
/* ======================= COACH-ONBOARDING: „Erste Schritte“ auf der Coaching-Übersicht =======================
   Ziel: ein neuer Coach ist in wenigen Minuten startklar. Checkliste mit 5 Schritten, jeder erkennt selbst, ob er erledigt ist:
   1 Coaching-Profil (Name/Marke), 2 ersten Athleten einladen, 3 Plan-Vorlage anlegen, 4 Vorlage zuweisen, 5 Begrüßung automatisch.
   Verschwindet, wenn alles erledigt ist oder der Coach sie ausblendet (S.settings.coachOnbHide). */
function coSteps() {
  if (typeof tplsNeed === 'function') tplsNeed();
  /* Review REV-006: nach Fehlversuch frühestens nach 30 s erneut laden, nur bei Erfolg neu rendern */
  if (typeof ccOk === 'function' && !ccOk() && typeof ccLoad === 'function' && !CC.loading && !(CC.failAt && Date.now() - CC.failAt < 30e3))
    ccLoad().then(() => {
      if (ccOk() && route.name === 'admin' && !route.arg) render();
    });
  const m = typeof ccMine === 'function' ? ccMine() : {};
  const tp = ADMIN.tpls || [];
  return [
    ['profile', $t('Coaching-Profil anlegen'), $t('Name, Logo und Farbe – so erscheinst du bei deinen Athleten.'), !!(m.brand && (m.brand.name || m.brand.logo)), '#admin/profil', ''],
    ['invite', $t('Ersten Athleten einladen'), $t('Code erstellen und per WhatsApp oder E-Mail schicken.'), (ADMIN.clients || []).length > 0 || (ADMIN.invites || []).length > 0, '', 'inviteNew'],
    ['tpl', $t('Plan-Vorlage anlegen'), $t('Einen eigenen Plan bauen oder einen aus der Bibliothek übernehmen.'), tp.length > 0, '#admin/vorlagen', ''],
    ['assign', $t('Vorlage zuweisen'), $t('Mit Startdatum an einen Athleten geben – der Plan erscheint sofort in seiner App.'), tp.some(t => (t.assigned || []).length > 0), '#admin/vorlagen', ''],
    ['welcome', $t('Begrüßung automatisch schicken'), $t('Nachricht, sobald ein Athlet deinen Code einlöst.'), !!(m.auto && m.auto.welcome && m.auto.welcome.on), '#admin/profil', '']
  ];
}
function coCard() {
  if (!isAdmin() || (S.settings && S.settings.coachOnbHide)) return '';
  if (ADMIN.clients == null) return '';
  const st = coSteps();
  const done = st.filter(s => s[3]).length;
  if (done === st.length) return '';
  const next = st.find(s => !s[3]);
  return (
    '<div class="card co-onb"><div class="row" style="align-items:flex-start"><div class="grow"><h2 style="margin:0">' +
    $t('Erste Schritte als Coach') +
    '</h2><div class="small muted">' +
    $tf('{a} von {n} erledigt', { a: done, n: st.length }) +
    '</div></div><button class="lnk small" data-act="coHide" type="button">' +
    $t('Ausblenden') +
    '</button></div><div class="co-bar"><i style="width:' +
    Math.round((done / st.length) * 100) +
    '%"></i></div>' +
    st
      .map(([k, t, d, ok, href, act]) => {
        const isNext = next && next[0] === k;
        const btn = ok
          ? ''
          : href
            ? '<a class="btn sm' + (isNext ? ' brand' : '') + '" ' + (isNext ? '' : 'style="background:var(--fog)" ') + 'href="' + href + '">' + $t('Los') + '</a>'
            : '<button class="btn sm' + (isNext ? ' brand' : '') + '" ' + (isNext ? '' : 'style="background:var(--fog)" ') + 'data-act="' + act + '" type="button">' + $t('Los') + '</button>';
        return (
          '<div class="co-st' +
          (ok ? ' ok' : '') +
          '" data-co="' +
          k +
          '"><span class="co-ck">' +
          (ok ? '✓' : '') +
          '</span><span class="grow"><b>' +
          esc(t) +
          '</b>' +
          (ok ? '' : '<small>' + esc(d) + '</small>') +
          '</span>' +
          btn +
          '</div>'
        );
      })
      .join('') +
    '</div>'
  );
}
/* Ganz oben in die Coaching-Übersicht (Handy-Liste und Desktop-Tabelle) */
hbWrap('viewAdmin', 'coachonb', function (__next, arg) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (arg || !isAdmin() || (typeof VIEW !== 'undefined' && VIEW)) return h;
  let c = '';
  try {
    c = coCard();
  } catch (e) {
    logErr('coachonb', e);
  }
  if (!c) return h;
  const i = h.indexOf('<div class="stack');
  if (i < 0) return c + h;
  const j = h.indexOf('>', i) + 1;
  return h.slice(0, j) + c + h.slice(j);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="coHide"]');
  if (!b) return;
  S.settings.coachOnbHide = true;
  save();
  render();
  toast($t('Ausgeblendet. Im Coaching-Profil wieder einblendbar.'));
});
/* Wieder einblenden: im Coaching-Profil */
hbWrap('viewAdmin', 'coachonb2', function (__next, arg) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (arg !== 'profil' || !isAdmin() || !(S.settings && S.settings.coachOnbHide)) return h;
  return h + '<p style="text-align:center;margin:16px 0"><button class="lnk small" data-act="coShow" type="button">' + $t('„Erste Schritte“ wieder anzeigen') + '</button></p>';
});
document.addEventListener('click', e => {
  if (!e.target.closest('[data-act="coShow"]')) return;
  S.settings.coachOnbHide = false;
  save();
  location.hash = '#admin';
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.co-bar{height:6px;border-radius:3px;background:var(--fog);margin:12px 0 4px;overflow:hidden}.co-bar i{display:block;height:100%;background:var(--ember);border-radius:3px}' +
    '.co-st{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--rule)}.co-st b{display:block;font-size:14.5px}.co-st small{display:block;font-size:12.5px;opacity:.7;margin-top:2px;line-height:1.35}' +
    '.co-ck{flex:0 0 26px;height:26px;border-radius:50%;border:2px solid var(--rule);display:grid;place-items:center;font-weight:800;font-size:14px}' +
    '.co-st.ok .co-ck{background:var(--verdant,#3a9);border-color:transparent;color:#fff}.co-st.ok b{opacity:.55;text-decoration:line-through}';
  document.head.appendChild(st);
})();
