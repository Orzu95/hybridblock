/* Hybridblock – sichtbare Trennung Coaching / eigenes Training (hb-v181)
   - Auf Coach-Seiten (Team, Termine, Chats, Vorlagen, Plan eines Athleten, Bibliothek „für Athlet“) schaltet die App
     automatisch in den Coaching-Modus: Leiste unten und „+“ zeigen nur Coach-Aktionen.
   - Auf Seiten des eigenen Trainings (Training, Essen, Verlauf, eigener Plan …) automatisch zurück in „Mein Training“.
   - Fester Balken oben: „Coaching · Vorlage …“ / „Plan für …“ / „Athlet …“ in Coaching-Farbe. */
'use strict';
const CTX_OWN_ROUTES = ['training', 'frei', 'essen', 'ernaehrung', 'verlauf', 'planend', 'workout', 'track', 'ondemand'];
function ctxClient(uid) {
  const c = (typeof ADMIN !== 'undefined' && ADMIN.clients ? ADMIN.clients : []).find(x => x.id === uid);
  return c ? cname(c) : '';
}
/* 'coach' | 'own' | null (neutral, z. B. Lernen, Mehr) */
function ctxRouteKind() {
  if (typeof isAdmin !== 'function' || !isAdmin() || (typeof VIEW !== 'undefined' && VIEW) || !route) return null;
  const n = route.name;
  if (n === 'admin' || n === 'termine' || n === 'chats') return 'coach';
  if (n === 'chat') return route.arg ? 'coach' : null;
  if (n === 'plan') return planTarget(route.arg) === 'me' ? 'own' : 'coach';
  if (n === 'library') return ui.libFor ? 'coach' : 'own';
  if (CTX_OWN_ROUTES.includes(n)) return 'own';
  return null;
}
/* Was wird gerade betreut? Text für den Balken */
function ctxTarget() {
  const n = route.name,
    a = route.arg;
  if (n === 'plan') {
    const t = planTarget(a);
    if (isTplUid(t)) {
      const tp = typeof tplById === 'function' ? tplById(t.slice(4)) : null;
      return $tf('Vorlage: {n}', { n: (tp && tp.name) || PE.name || $t('Neue Vorlage') });
    }
    const nm = ctxClient(t) || PE.name;
    return nm ? $tf('Plan für {n}', { n: nm }) : $t('Plan eines Athleten');
  }
  if (n === 'library' && ui.libFor) {
    const nm = ctxClient(ui.libFor);
    return nm ? $tf('Plan wählen für {n}', { n: nm }) : '';
  }
  if (n === 'chat' && a) {
    const nm = ctxClient(a);
    return nm ? $tf('Chat mit {n}', { n: nm }) : '';
  }
  if (n === 'admin' && a && a !== 'vorlagen' && a !== 'profil' && a !== 'pruefen') {
    const nm = ctxClient(a);
    return nm ? $tf('Athlet: {n}', { n: nm }) : '';
  }
  return '';
}
function coachCtxBar() {
  if (ctxRouteKind() !== 'coach') return '';
  const t = ctxTarget();
  return (
    '<div class="ctxbar" role="note"><span class="ctx-dot"></span><b>' +
    esc($t('Coaching')) +
    '</b>' +
    (t ? '<span class="ctx-sep">·</span><span class="ctx-t">' + esc(t) + '</span>' : '') +
    '</div>'
  );
}
hbWrap('render', 'coachctx', function (__next) {
  try {
    const k = ctxRouteKind();
    if (k && typeof cMode === 'function' && cMode() !== k) {
      setCMode(k);
      if (typeof TAB_MODE !== 'undefined') TAB_MODE = null;
    }
    document.body.classList.toggle('ctx-coach', k === 'coach');
  } catch (e) {}
  return __next.apply(this, Array.prototype.slice.call(arguments, 1));
});
{
  const _vb = viewBar;
  viewBar = function () {
    return _vb.apply(this, arguments) + coachCtxBar();
  };
}
