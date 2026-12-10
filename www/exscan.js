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
    XS.html =
      sheetHead($t('Erkannt')) +
        '<div id="xsres"></div>' +
        xsCompare(image, r, picks[0], aid) +
        (picks.length > 1 ? '<p class="small muted" style="margin:14px 0 6px">' + $t('Andere Möglichkeiten') + '</p><div class="plist">' + xsItems(picks.slice(1).map(p => LIB[p.id]), aid) + '</div>' : '') +
        (vars.length ? '<p class="small muted" style="margin:14px 0 6px">' + $t('Weitere Varianten') + '</p><div class="plist">' + xsItems(vars.map(id => LIB[id]), aid) + '</div>' : '') +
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
        (r.limit != null && r.used != null ? '<p class="small muted" style="margin-top:8px">' + $tf('Noch {n} KI-Erkennungen heute', { n: Math.max(0, r.limit - r.used) }) + '</p>' : '');
    openSheet(XS.html);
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
/* Für Einsteiger (Wunsch 10.12.): eigenes Foto neben dem Bild der Übung, Sicherheit in Worten, Muskeln, Anleitung,
   Prüf-Tipps und klarer Weg, wenn nichts passt. Kandidaten mit Vorschaubild, damit niemand nur nach Namen wählen muss. */
function xsImg(id) {
  const rid = typeof REPDB !== 'undefined' && REPDB[id];
  const im = (typeof ownImg === 'function' && ownImg(id)) || (rid && typeof repdbImg === 'function' && repdbImg(rid));
  return im && im.a ? im.a : '';
}
const xsMus = e =>
  Object.keys(e.muscles || {})
    .filter(m => e.muscles[m] >= 1)
    .map(m => MUSCLES[m])
    .join(', ');
function xsCompare(image, r, p, aid) {
  const e = LIB[p.id],
    src = xsImg(p.id);
  const lvl = p.conf >= 0.8 ? ['verdant', $t('Sicher erkannt')] : p.conf >= 0.6 ? ['sky', $t('Wahrscheinlich')] : ['ember', $t('Unsicher – bitte vergleichen')];
  const box = 'flex:1;aspect-ratio:1;border-radius:14px;overflow:hidden;background:var(--fog);display:grid;place-items:center';
  return (
    (r.seen ? '<p class="small muted" style="margin:6px 0 8px">' + $t('Auf deinem Foto:') + ' <b>' + esc(r.seen) + '</b></p>' : '') +
    '<div style="display:flex;gap:8px;margin-top:6px"><div style="' + box + '"><img src="data:image/jpeg;base64,' + image + '" alt="' + esc($t('Dein Foto')) + '" style="width:100%;height:100%;object-fit:cover"></div>' +
    '<div style="' + box + '">' + (src ? '<img src="' + src + '" alt="' + esc(e.name) + '" style="width:100%;height:100%;object-fit:contain;background:#fff">' : hbIco('training', 40)) + '</div></div>' +
    '<div class="row" style="margin-top:4px;font-size:12px" ><span class="grow muted">' + $t('Dein Foto') + '</span><span class="muted">' + $t('So sieht die Übung aus') + '</span></div>' +
    '<div class="card" style="margin-top:10px;padding:14px"><div class="row" style="gap:8px;align-items:flex-start"><div class="grow"><b style="font-size:17px">' + esc(e.name) + '</b><br><span class="small muted">' + esc(xsMus(e)) + '</span></div>' +
    '<span style="background:var(--' + lvl[0] + ');color:#111;white-space:nowrap;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px">' + lvl[1] + '</span></div>' +
    '<p class="small" style="margin:10px 0 0">' + $t('So prüfst du es: Sitzt oder stehst du gleich? Sind Griffe, Polster und Bewegungsrichtung wie auf dem Bild? Öffne die Anleitung und vergleiche.') + '</p>' +
    '<div class="row" style="margin-top:12px;gap:8px"><button class="btn fog" data-act="exInfo" data-ex="' + e.id + '" type="button">' + hbIco('play', 16) + ' ' + $t('Anleitung') + '</button><div class="grow"></div>' +
    '<button class="btn brand" data-act="freePickEx" data-aid="' + esc(aid) + '" data-ex="' + e.id + '" type="button">' + hbIco('check', 16) + ' ' + $t('Passt, übernehmen') + '</button></div></div>' +
    (p.conf < 0.6 ? '<p class="small muted" style="margin:8px 0 0">' + $t('Unsicher? Frag kurz beim Studio-Personal nach oder fotografier das ganze Gerät mit Sitz und Griffen.') + '</p>' : '')
  );
}
function xsItems(items, aid) {
  return items
    .map(e => {
      const src = xsImg(e.id);
      return (
        '<div class="it" data-act="freePickEx" data-aid="' + esc(aid) + '" data-ex="' + e.id + '">' +
        '<span style="width:48px;height:48px;border-radius:10px;overflow:hidden;background:#fff;flex:none;display:grid;place-items:center">' + (src ? '<img src="' + src + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:contain">' : hbIco('training', 22)) + '</span>' +
        '<div class="grow" style="margin-left:10px"><b>' + esc(e.name) + '</b><small>' + esc(xsMus(e)) + '</small></div>' +
        '<button class="btn sm fog" data-act="exInfo" data-ex="' + e.id + '" type="button" aria-label="' + esc($t('Anleitung')) + '">' + hbIco('info', 16) + '</button></div>'
      );
    })
    .join('');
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

/* Anleitung aus der Erkennung heraus: danach zurück zu den Ergebnissen */
const __xs_info = exInfoSheet;
exInfoSheet = async function () {
  const from = !!document.getElementById('xsres') && XS.html;
  const r = await __xs_info.apply(this, arguments);
  const sh = document.getElementById('sheet');
  if (from && sh && !document.getElementById('xsback'))
    sh.insertAdjacentHTML('afterbegin', '<button id="xsback" class="btn sm fog" data-act="xsBack" type="button" style="margin-bottom:10px">' + hbIco('back', 16) + ' ' + $t('Zurück zur Erkennung') + '</button>');
  return r;
};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="xsBack"]');
  if (b && XS.html) openSheet(XS.html);
});
