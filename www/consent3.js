'use strict';
/* ======================= EINWILLIGUNG IN DREI STUFEN (L3, Dez. 2026) + COACH VERLASSEN (R15) =======================
   Stufe 1: Onboarding-Einwilligung mit aktiver, nicht vorausgewählter Checkbox (Art. 9 Abs. 2 lit. a DSGVO).
   Stufe 2: „Just in time“ vor der ersten GPS-Aufzeichnung (S.meta.consentGps). Health Connect hat seine eigene (privacy.js).
   Stufe 3: Coach-Freigabe als eigene Einwilligung, sobald ein Coach verknüpft ist (S.meta.consentCoach = coach_id).
   Ablehnen → Coach verlassen (RPC leave_coach). Widerruf jederzeit unter Mehr → Datenschutz. */

/* ---------- Stufe 1: Checkbox im Einwilligungs-Dialog ---------- */
const _consentSheet3 = consentSheet;
consentSheet = function () {
  const r = _consentSheet3.apply(this, arguments);
  const yes = document.querySelector('#sheetCard [data-act="consentYes"]');
  if (yes && !document.getElementById('consOk')) {
    const lab = document.createElement('label');
    lab.className = 'cons-ok small';
    lab.innerHTML =
      '<input type="checkbox" id="consOk"> <span>' +
      $t('Ich willige ausdrücklich ein, dass Hybridblock meine Gesundheitsdaten für die Funktionen der App verarbeitet (Art. 9 Abs. 2 lit. a DSGVO). Widerruf jederzeit möglich.') +
      '</span>';
    yes.parentNode.insertBefore(lab, yes);
  }
  return r;
};
window.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-act="consentYes"]');
    if (!b) return;
    const c = document.getElementById('consOk');
    if (c && !c.checked) {
      e.stopImmediatePropagation();
      e.preventDefault();
      toast($t('Bitte die Einwilligung mit dem Häkchen bestätigen'));
      return;
    }
    if (c) setTimeout(() => S.meta.consent && (S.meta.consent.how = 'checkbox'), 0);
  },
  true
);

/* ---------- Stufe 2: GPS just in time ---------- */
const _trStart3 = trStart;
trStart = async function (type, ctx) {
  const t = ACT_MAP[type] || ACT_MAP.joggen;
  if (t && t.gps && !S.meta.consentGps && !VIEW) {
    ui.gpsThen = [type, ctx];
    openSheet(
      sheetHead($t('Standort für die Aufzeichnung')) +
        '<p>' +
        $t('Für Strecke, Pace und Karte zeichnet Hybridblock deinen Standort auf, solange die Einheit läuft, auch im Hintergrund. Die Strecke wird mit der Einheit gespeichert und, mit Konto, auf dem Server in Frankfurt gesichert.') +
        '</p><ul class="rules small" style="margin-top:10px"><li>' +
        $t('Nur während einer laufenden Aufzeichnung, nie sonst.') +
        '</li><li>' +
        $t('Dein Coach sieht die Strecke nur, wenn du einen Coach hast und eingewilligt hast.') +
        '</li><li>' +
        $t('Strecken kannst du einzeln löschen. Ohne Standort kannst du Einheiten auch ohne GPS eintragen.') +
        '</li></ul><button class="btn brand block" data-act="gpsYes" type="button" style="margin-top:14px">' +
        $t('Standort für Aufzeichnungen erlauben') +
        '</button><button class="btn block" data-act="closeSheet" type="button" style="margin-top:8px">' +
        $t('Abbrechen') +
        '</button>'
    );
    return;
  }
  return _trStart3.apply(this, arguments);
};

/* ---------- Stufe 3: Coach-Freigabe ---------- */
const coachIdNow = () => (AUTH && AUTH.profile && AUTH.profile.coach_id) || null;
const coachConsentOk = () => !coachIdNow() || (S.meta.consentCoach && S.meta.consentCoach.id === coachIdNow());
function coachConsentSheet() {
  if (VIEW || !coachIdNow() || coachConsentOk() || !hasConsent()) return;
  if (!$('#sheet').hidden || (typeof TR !== 'undefined' && TR.active)) return;
  openSheet(
    sheetHead($t('Daten mit deinem Coach teilen')) +
      '<p>' +
      $t('Dein Konto ist mit einem Coach verknüpft. Damit er dich betreuen kann, sieht er deine Trainings, deinen Plan, Ernährung, Körperwerte, Tagesform, Check-ins und Nachrichten an ihn.') +
      '</p><ul class="rules small" style="margin-top:10px"><li>' +
      $t('Zyklusdaten und Fortschrittsfotos nur, wenn du sie zusätzlich freigibst.') +
      '</li><li>' +
      $t('Dein Coach verarbeitet die Daten als eigener Verantwortlicher für die Betreuung.') +
      '</li><li>' +
      $t('Widerruf jederzeit unter Mehr → Datenschutz → „Coach verlassen“.') +
      '</li></ul><label class="cons-ok small"><input type="checkbox" id="coachOk"> <span>' +
      $t('Ich willige ein, dass mein Coach diese Gesundheitsdaten sehen darf.') +
      '</span></label><button class="btn brand block" data-act="coachConsYes" type="button" style="margin-top:6px">' +
      $t('Freigeben') +
      '</button><button class="btn block" data-act="coachConsNo" type="button" style="margin-top:8px">' +
      $t('Nicht freigeben') +
      '</button>'
  );
}
async function coachLeave() {
  await api('/rest/v1/rpc/leave_coach', { method: 'POST', body: '{}' });
  if (AUTH && AUTH.profile) AUTH.profile.coach_id = null;
  saveAuth();
  S.meta.consentCoach = null;
  save();
}

/* Datenschutz-Karte: Coach-Freigabe anzeigen und Coach verlassen */
hbFilter('privacyCard', 'consent3', function (__v) {
  if (!AUTH || !coachIdNow()) return __v;
  const st = coachConsentOk()
    ? $t('Datenfreigabe an deinen Coach erteilt am ') + new Date(S.meta.consentCoach.at).toLocaleDateString(LOCALE) + '.'
    : $t('Datenfreigabe an deinen Coach noch nicht erteilt.');
  const add =
    '<p class="small" style="margin-top:10px">' +
    st +
    '</p><div class="row" style="margin-top:8px"><button class="btn danger" data-act="coachLeaveAsk" type="button">' +
    $t('Coach verlassen') +
    '</button></div>';
  const i = __v.lastIndexOf('</div>');
  return i < 0 ? __v + add : __v.slice(0, i) + add + __v.slice(i);
});

document.addEventListener(
  'click',
  async e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act;
    if (a === 'gpsYes') {
      S.meta.consentGps = { at: Date.now() };
      save();
      closeSheet();
      const g = ui.gpsThen;
      ui.gpsThen = null;
      if (g) _trStart3(g[0], g[1]);
    } else if (a === 'coachConsYes') {
      if (!($('#coachOk') || {}).checked) return toast($t('Bitte die Einwilligung mit dem Häkchen bestätigen'));
      S.meta.consentCoach = { id: coachIdNow(), at: Date.now() };
      save();
      closeSheet();
      render();
    } else if (a === 'coachConsNo' || a === 'coachLeaveAsk') {
      openSheet(
        sheetHead($t('Coach verlassen')) +
          '<p>' +
          $t('Ohne Freigabe kann dich dein Coach nicht betreuen. Wenn du den Coach verlässt, verliert er sofort den Zugriff auf deine Daten. Dein Konto, dein Plan und deine Daten bleiben bei dir.') +
          '</p><button class="btn danger block" data-act="coachLeaveYes" type="button" style="margin-top:14px">' +
          $t('Coach verlassen') +
          '</button><button class="btn block" data-act="' +
          (a === 'coachConsNo' ? 'coachConsBack' : 'closeSheet') +
          '" type="button" style="margin-top:8px">' +
          $t('Zurück') +
          '</button>'
      );
    } else if (a === 'coachConsBack') {
      closeSheet();
      setTimeout(coachConsentSheet, 50);
    } else if (a === 'coachLeaveYes') {
      b.disabled = true;
      try {
        await coachLeave();
        closeSheet();
        toast($t('Du hast den Coach verlassen.'));
        render();
      } catch (x) {
        b.disabled = false;
        logErr('consent3:leave', x, 1);
        toast($t('Verbindung fehlgeschlagen. Später erneut versuchen.'));
      }
    }
  },
  true
);
/* nach dem Laden und nach jeder Anmeldung prüfen */
setInterval(() => {
  if (!S.meta.onboarded || !AUTH || route.name === 'start' || route.name === 'datenschutz') return;
  /* automatisierte Tests: nur, wenn der Test die Abfrage ausdrücklich prüft */
  if (navigator.webdriver && !window.__wantCoachCons) return;
  /* nicht mitten in der Coach-Arbeit (Coaches mit eigenem Coach) */
  if (typeof ctxRouteKind === 'function' && ctxRouteKind() === 'coach') return;
  coachConsentSheet();
}, 4000);
