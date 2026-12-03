'use strict';
/* ======================= ÜBUNG PER FOTO DES GERÄTS (N42, Nov. 2026) =======================
   Im Übungs-Auswahlfenster „Gerät fotografieren“: Foto (verkleinert wie beim Essensfoto) + Katalog aller Übungen (id:Name)
   gehen an die Edge Function food-ai (mode 'exercise', gleiches Tageslimit und gleiche Pilot-Freigabe wie die KI-Mahlzeit).
   Gemini nennt, was es sieht, und wählt bis zu 3 Übungen aus dem Katalog; der Server lässt nur ids aus dem Katalog durch.
   Ergebnis: Liste zum Antippen (wie die normale Auswahl), bei geringer Sicherheit mit Hinweis, dazu die Varianten der ersten Wahl. */
const XS = { busy: false };
function xsCatalog() {
  return Object.values(LIB)
    .filter(e => e && e.id && e.name)
    .map(e => e.id + ':' + String(e.name).replace(/[;:]/g, ' '))
    .join(';');
}
function xsPhoto(aid) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  inp.capture = 'environment';
  inp.onchange = async () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    try {
      const img = await aiShrink(f);
      xsRun(aid, img);
    } catch (e) {
      toast($t('Das Foto konnte nicht gelesen werden.'));
    }
  };
  inp.click();
}
async function xsRun(aid, image) {
  if (XS.busy) return;
  XS.busy = true;
  openSheet(sheetHead($t('Gerät erkennen')) + '<p class="small muted" style="margin-top:12px">' + $t('Ich schaue mir das Gerät an …') + '</p>');
  try {
    const tk = await token();
    const r = await sbFetch(
      '/functions/v1/food-ai',
      { method: 'POST', headers: { Authorization: 'Bearer ' + tk }, body: JSON.stringify({ mode: 'exercise', image, lang: LANG, cat: xsCatalog() }) },
      35000
    );
    XS.busy = false;
    const picks = ((r && r.picks) || []).filter(p => LIB[p.id]);
    if (!r || r.unclear || !picks.length) {
      openSheet(
        sheetHead($t('Nichts erkannt')) +
          '<p class="small" style="margin-top:8px">' +
          $t('Ich konnte kein Trainingsgerät erkennen. Fotografier das Gerät ganz, mit Griff oder Aufsatz, bei gutem Licht.') +
          '</p><div class="row" style="margin-top:12px;gap:8px"><button class="btn fog" data-act="freeAddEx" data-aid="' +
          esc(aid) +
          '" type="button">' +
          $t('Zur Suche') +
          '</button><div class="grow"></div><button class="btn brand" data-act="xsPhoto" data-aid="' +
          esc(aid) +
          '" type="button">' +
          $t('Nochmal') +
          '</button></div>'
      );
      return;
    }
    const top = LIB[picks[0].id];
    const vars = [...new Set([...(top.base ? [top.base] : []), ...(top.alts || [])])].filter(id => LIB[id] && !picks.some(p => p.id === id)).slice(0, 8);
    const low = picks[0].conf < 0.6;
    openSheet(
      sheetHead($t('Erkannt')) +
        (r.seen ? '<p style="margin:8px 0 0"><b>' + esc(r.seen) + '</b></p>' : '') +
        (low ? '<p class="small muted" style="margin:4px 0 0">' + $t('Nicht ganz sicher, bitte die passende Übung wählen.') + '</p>' : '') +
        '<div class="plist" style="margin-top:10px">' +
        exItems(picks.map(p => LIB[p.id]), aid) +
        '</div>' +
        (vars.length ? '<p class="small muted" style="margin:14px 0 6px">' + $t('Weitere Varianten') + '</p><div class="plist">' + exItems(vars.map(id => LIB[id]), aid) + '</div>' : '') +
        '<button class="btn fog block" data-act="cxNew" data-aid="' +
        esc(aid) +
        '" data-name="' +
        esc(r.seen || '') +
        '" type="button" style="margin-top:10px">+ ' +
        $t('Nicht dabei? Eigene Übung anlegen') +
        '</button>' +
        '<div class="row" style="margin-top:12px;gap:8px"><button class="btn fog" data-act="freeAddEx" data-aid="' +
        esc(aid) +
        '" type="button">' +
        $t('Zur Suche') +
        '</button><div class="grow"></div><button class="btn fog" data-act="xsPhoto" data-aid="' +
        esc(aid) +
        '" type="button">' + hbIco('camera', 18) + ' ' +
        $t('Neues Foto') +
        '</button></div>' +
        (r.limit != null && r.used != null ? '<p class="small muted" style="margin-top:8px">' + $tf('Noch {n} KI-Erkennungen heute', { n: Math.max(0, r.limit - r.used) }) + '</p>' : '')
    );
  } catch (e) {
    XS.busy = false;
    closeSheet();
    toast(
      e.status === 429
        ? $t('Tageslimit für die KI-Erkennung erreicht. Morgen geht es wieder.')
        : e.status === 403
          ? $t('Diese Funktion ist noch in der Testphase.')
          : e.status === 402 || e.status === 504 || (e.status === 502 && /ai_unavailable/.test(String(e.message) + JSON.stringify(e.body || '')))
            ? $t('KI-Erkennung ist gerade nicht verfügbar. Bitte später erneut versuchen.')
            : e.message === 'not_logged_in'
              ? $t('Für die KI-Erkennung musst du angemeldet sein.')
              : $t('Die Erkennung hat nicht geklappt. Bitte versuch es noch einmal.')
    );
  }
}
/* Knopf im Auswahlfenster */
const __xs_pick = exPickSheet;
exPickSheet = function (aid, q) {
  const r = __xs_pick.apply(this, arguments);
  if (typeof aiAllowed === 'function' && aiAllowed()) {
    const inp = document.getElementById('exq');
    const box = inp && inp.parentNode;
    if (box && !document.getElementById('xsbtn'))
      box.insertAdjacentHTML(
        'afterend',
        '<button id="xsbtn" class="btn fog block" data-act="xsPhoto" data-aid="' + esc(aid) + '" type="button" style="margin-top:8px">' + hbIco('camera', 18) + ' ' + $t('Gerät fotografieren') + '</button>'
      );
  }
  return r;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="xsPhoto"]');
  if (b) xsPhoto(b.dataset.aid);
});
