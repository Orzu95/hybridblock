'use strict';
/* ======================= AUFTRAGSVERARBEITUNG FÜR COACHES (L6, Dez. 2026) =======================
   Coach stimmt dem AV-Vertrag (avv.html, Version AVV_V) zu, bevor er Athleten einlädt.
   Gespeichert in profiles.coach_cfg.avv = { v, at } (serverseitig, über ccSave). */
const AVV_V = 1;
const avvOk = () => { const a = ccMine().avv; return !!(a && a.v >= AVV_V); };
function avvSheet(then) {
  ui.avvThen = then || null;
  openSheet(
    sheetHead($t('Auftragsverarbeitung')) +
      '<p>' +
      $t('Du betreust eigene Kundinnen und Kunden. Für ihre Daten bist du verantwortlich, Hybridblock verarbeitet sie in deinem Auftrag. Dafür brauchst du einen Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.') +
      '</p><p class="small" style="margin-top:8px"><a href="avv.html" target="_blank" rel="noopener">' +
      $t('Vertrag lesen') +
      '</a></p><label class="cons-ok small"><input type="checkbox" id="avvOk"> <span>' +
      $t('Ich schließe den Vertrag zur Auftragsverarbeitung (Version 1) ab.') +
      '</span></label><button class="btn brand block" data-act="avvYes" type="button" style="margin-top:6px">' +
      $t('Zustimmen') +
      '</button><button class="btn block" data-act="closeSheet" type="button" style="margin-top:8px">' +
      $t('Später') +
      '</button>'
  );
}
window.addEventListener(
  'click',
  async e => {
    const b = e.target.closest && e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act;
    if (a === 'inviteNew' && typeof isAdmin === 'function' && isAdmin() && !VIEW) {
      if (ccOk() && avvOk()) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (!ccOk()) await ccLoad(true);
      if (avvOk()) inviteSheet();
      else avvSheet(() => inviteSheet());
    } else if (a === 'avvYes') {
      if (!($('#avvOk') || {}).checked) return toast($t('Bitte die Zustimmung mit dem Häkchen bestätigen'));
      b.disabled = true;
      try {
        await ccSave({ avv: { v: AVV_V, at: new Date().toISOString() } });
        closeSheet();
        toast($t('Vertrag abgeschlossen'));
        const f = ui.avvThen;
        ui.avvThen = null;
        if (f) setTimeout(f, 50);
      } catch (x) {
        b.disabled = false;
        logErr('avv:save', x, 1);
        toast($t('Verbindung fehlgeschlagen. Später erneut versuchen.'));
      }
    }
  },
  true
);
