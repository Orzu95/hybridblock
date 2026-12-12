'use strict';
/* Hybridblock – Content-Security-Policy für die Web-Version (zusätzliche Schutzschicht gegen eingeschleusten Code).
   Seit hb-v144 auch in der Android-App (Review Befund 2). Die native Brücke ist zu diesem Zeitpunkt schon geladen; Rückrufe der Plugins
   laufen über evaluateJavascript und sind von der CSP nicht betroffen. Nativ darf connect-src alle https-Ziele (Webhooks der Nutzer).
   Notschalter: localStorage hb_nocsp = 1. Keine Inline-Skripte und keine onclick-Attribute im Projekt. */
(function () {
  try {
    const C = window.Capacitor;
    const nat = !!(C && C.isNativePlatform && C.isNativePlatform());
    try {
      if (localStorage.getItem('hb_nocsp') === '1') return;
    } catch (e) {}
    const m = document.createElement('meta');
    m.httpEquiv = 'Content-Security-Policy';
    m.content =
      "default-src 'self'; script-src 'self'; worker-src 'self' blob:; child-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; " +
      "connect-src 'self' https://eumwznaujhcradwvsblw.supabase.co wss://eumwznaujhcradwvsblw.supabase.co https://*.openfoodfacts.org https://exercise-dataset.com https://tiles.openfreemap.org https://*.openfreemap.org" + (nat ? ' https: capacitor: http://localhost' : '') + "; media-src 'self' data: blob:; object-src 'none'; base-uri 'self'; form-action 'self'";
    document.head.appendChild(m);
  } catch (e) {}
})();
