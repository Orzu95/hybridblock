/* Hybridblock – Cover, Einzeiler und Branding für Coach-Pläne (hb-v183)
   Coach: im Editor einer Vorlage oder eines Athleten-Plans Cover (Hochformat, verkleinert, WebP) hochladen und einen Einzeiler setzen.
   Datei liegt im privaten Bucket „media“ unter <coach>/demo/cover-….webp (Athleten des Coaches dürfen lesen, RLS media_demo_read).
   Athlet: „Dein Plan“ im Training zeigt das Cover mit Logo, Name und Farbe des Coaches; ohne Cover eine Fläche in der Coach-Farbe.
   Gespeichert im Plan: plan.cover = { p: Pfad }, plan.line = Einzeiler (wandert beim Zuweisen mit). */
'use strict';
const PCV_RE = /^[0-9a-f-]{36}\/demo\/cover-[A-Za-z0-9_-]{4,40}\.(webp|png|jpe?g)$/;
const pcvPath = pl => (pl && pl.cover && typeof pl.cover.p === 'string' && PCV_RE.test(pl.cover.p) ? pl.cover.p : '');
const pcvLine = pl => (pl && typeof pl.line === 'string' ? pl.line.replace(/[<>"`]/g, '').slice(0, 90) : '');
/* Bild verkleinern: längste Seite 900 px, Hochformat 4:5 mittig zugeschnitten */
async function pcvShrink(file) {
  const img = typeof ccDecode === 'function' ? await ccDecode(file) : await createImageBitmap(file);
  const w = img.width || img.naturalWidth,
    h = img.height || img.naturalHeight;
  if (!w || !h) throw new Error('image');
  const tw = 720,
    th = 900,
    r = Math.max(tw / w, th / h);
  const c = document.createElement('canvas');
  c.width = tw;
  c.height = th;
  c.getContext('2d').drawImage(img, (tw - w * r) / 2, (th - h * r) / 2, w * r, h * r);
  if (img.close) img.close();
  const blob = await new Promise(res => c.toBlob(res, 'image/webp', 0.82));
  if (blob && blob.type === 'image/webp') return { blob, ext: 'webp', type: 'image/webp' };
  const b2 = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.85));
  if (!b2) throw new Error('image');
  return { blob: b2, ext: 'jpg', type: 'image/jpeg' };
}
/* Bilder aus dem privaten Speicher nach dem Zeichnen nachladen */
function pcvFill() {
  document.querySelectorAll('img[data-pccov]:not([src])').forEach(el => {
    if (typeof cmBlobUrl !== 'function') return;
    cmBlobUrl(el.dataset.pccov)
      .then(u => {
        el.src = u;
        el.closest('.pcv') && el.closest('.pcv').classList.add('has-img');
      })
      .catch(() => el.remove());
  });
}
hbWrap('render', 'plancover', function (__next) {
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  setTimeout(pcvFill, 0);
  return r;
});

/* ---------- Plan-Karte mit Branding ---------- */
function pcvHero(pl, b, opts) {
  opts = opts || {};
  const p = pcvPath(pl),
    line = pcvLine(pl);
  const col = (b && b.color) || '';
  return (
    '<div class="pcv' +
    (opts.preview ? ' pcv-prev' : '') +
    '"' +
    (col ? ' style="--pcv:' + col + '"' : '') +
    '>' +
    (p ? '<img data-pccov="' + esc(p) + '" alt="">' : '') +
    '<div class="pcv-in">' +
    (b
      ? '<div class="pcv-by">' +
        (b.logo ? '<img class="pcv-logo" src="' + b.logo + '" alt="">' : '<span class="pcv-ini">' + esc(b.name.slice(0, 1).toUpperCase()) + '</span>') +
        '<span>' +
        esc($tf('von {n}', { n: b.name })) +
        '</span></div>'
      : '') +
    '<div class="pcv-t">' +
    esc($t(pl.name || '')) +
    '</div>' +
    (line ? '<div class="pcv-l">' + esc(line) + '</div>' : '') +
    '</div></div>'
  );
}
{
  const _pic = planInfoCard;
  planInfoCard = function () {
    const h = _pic.apply(this, arguments);
    try {
      if (!S.plan || S.plan.by !== 'coach') return h;
      const b = typeof ccBrand === 'function' ? ccBrand() : null;
      if (!pcvPath(S.plan) && !pcvLine(S.plan) && !b) return h;
      return pcvHero(S.plan, b) + h;
    } catch (e) {
      logErr('plancover:card', e, 1);
      return h;
    }
  };
}

/* ---------- Editor (Vorlage oder Athleten-Plan) ---------- */
function pcvEditCard() {
  const d = PE.draft || {};
  const p = pcvPath(d);
  const mine = (typeof ccMine === 'function' && ccMine().brand) || {};
  const b = mine.off
    ? null
    : {
        name: (mine.name || CC.myName || $t('Dein Name')).trim(),
        logo: typeof ccLogo === 'function' ? ccLogo(mine.logo) : '',
        color: typeof ccColor === 'function' ? ccColor(mine.color) : ''
      };
  return (
    '<div class="card pcv-card"><h2>' +
    esc($t('Cover und Einzeiler')) +
    '</h2><p class="small muted">' +
    esc($t('So sehen deine Athleten den Plan im Training: Cover, Einzeiler sowie dein Name, Logo und Farbe aus dem Coaching-Profil.')) +
    '</p><div class="field" style="margin-top:10px"><label for="pcv-line">' +
    esc($t('Einzeiler')) +
    '</label><input id="pcv-line" type="text" maxlength="90" value="' +
    esc(pcvLine(d)) +
    '" placeholder="' +
    esc($t('z. B. 8 Wochen Kraft und Kondition für die Rückrunde')) +
    '" style="width:100%"></div><div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><label class="btn sm" style="cursor:pointer">' +
    esc(ui.pcvUp ? $t('Lädt hoch …') : p ? $t('Cover ändern') : $t('Cover hochladen')) +
    '<input type="file" accept="image/*" data-act="pcvFile" hidden' +
    (ui.pcvUp ? ' disabled' : '') +
    '></label>' +
    (p ? '<button class="btn sm fog" data-act="pcvDel" type="button">' + esc($t('Entfernen')) + '</button>' : '') +
    '</div>' +
    (ui.pcvMsg ? '<p class="small cc-msg' + (ui.pcvMsg.bad ? ' bad' : '') + '" role="status">' + esc(ui.pcvMsg.t) + '</p>' : '') +
    '<p class="small muted" style="margin:12px 0 6px">' +
    esc($t('Vorschau')) +
    '</p>' +
    pcvHero(d, b && b.name ? b : null, { preview: true }) +
    '</div>'
  );
}
hbWrap('viewPlan', 'plancover', function (__next, arg) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  try {
    if (!PE.draft || typeof isAdmin !== 'function' || !isAdmin() || (typeof VIEW !== 'undefined' && VIEW)) return h;
    if (planTarget(arg) === 'me' || PE.uid !== planTarget(arg)) return h;
    const i = h.indexOf('<div class="stack');
    const e = i < 0 ? -1 : h.indexOf('>', i);
    return e < 0 ? h : h.slice(0, e + 1) + pcvEditCard() + h.slice(e + 1);
  } catch (err) {
    logErr('plancover:edit', err, 1);
    return h;
  }
});
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'pcv-line' && PE.draft) {
    PE.draft.line = String(e.target.value || '')
      .replace(/[<>"`]/g, '')
      .slice(0, 90);
    PE.dirty = true;
    const l = document.querySelector('.pcv-prev .pcv-l');
    if (l) l.textContent = PE.draft.line;
    else if (PE.draft.line) {
      const t = document.querySelector('.pcv-prev .pcv-t');
      if (t) t.insertAdjacentHTML('afterend', '<div class="pcv-l">' + esc(PE.draft.line) + '</div>');
    }
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="pcvDel"]');
  if (!b || !PE.draft) return;
  delete PE.draft.cover;
  PE.dirty = true;
  ui.pcvMsg = { t: $t('Cover entfernt. Speichern nicht vergessen.') };
  render();
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (!t || !t.dataset || t.dataset.act !== 'pcvFile' || !t.files || !t.files[0] || !PE.draft) return;
  const f = t.files[0];
  ui.pcvUp = true;
  ui.pcvMsg = null;
  render();
  try {
    const r = await pcvShrink(f);
    const path =
      AUTH.uid +
      '/demo/cover-' +
      uid()
        .replace(/[^A-Za-z0-9_-]/g, '')
        .slice(0, 24) +
      '.' +
      r.ext;
    await cmUpload(path, r.blob, r.type);
    PE.draft.cover = { p: path };
    PE.dirty = true;
    ui.pcvMsg = { t: $t('Cover hochgeladen. Speichern nicht vergessen.') };
  } catch (err) {
    ui.pcvMsg = { bad: 1, t: err && err.message === 'image' ? $t('Das Bild konnte nicht gelesen werden. Nimm ein JPG oder PNG.') : errTxt(err) };
    logErr('plancover:up', err, 1);
  }
  ui.pcvUp = false;
  render();
});

/* ---------- Vorlagen-Liste: kleines Cover auf der Karte ---------- */
{
  const _vt = viewTemplates;
  viewTemplates = function () {
    let h = _vt.apply(this, arguments);
    try {
      (ADMIN.tpls || []).forEach(t => {
        const p = pcvPath(t.plan),
          line = pcvLine(t.plan);
        if (!p && !line) return;
        const a = '<div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap"><button class="btn sm brand" data-act="tplAssign" data-id="' + t.id + '"';
        const i = h.indexOf(a);
        if (i < 0) return;
        const add =
          '<div class="tpl-cov">' +
          (p ? '<div class="pcv pcv-mini"><img data-pccov="' + esc(p) + '" alt=""></div>' : '') +
          (line ? '<p class="small" style="margin:0">' + esc(line) + '</p>' : '') +
          '</div>';
        h = h.slice(0, i) + add + h.slice(i);
      });
    } catch (e) {
      logErr('plancover:list', e, 1);
    }
    return h;
  };
}
