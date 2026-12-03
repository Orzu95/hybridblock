/* Hybridblock Service Worker: App offline, Schriften gecacht, Open Food Facts immer live */
const VERSION = 'hb-v167';
const SHELL = [
  './',
  './index.html',
  './csp.js',
  './app.css',
  './look.css',
  './app.js',
  './cloud.js',
  './i18n.js',
  './errlog.js',
  './hooks.js',
  './lang-en.js',
  './lang-ru.js',
  './cues-ru.js',
  './rules.js',
  './pace.js',
  './data.js',
  './foodbase.js',
  './recipes.js',
  './dietplan.js',
  './shop.js',
  './coachonb.js',
  './covers.js',
  './connect.js',
  './track.js',
  './privacy.js',
  './cycle.js',
  './review.js',
  './spowi.js',
  './food.js',
  './account.js',
  './passkey.js',
  './ops.js',
  './superset.js',
  './equipment.js',
  './evidence.js',
  './evidence.json',
  './evidence-en.json',
  './evidence-ru.json',
  './learn.js',
  './wissen2.js',
  './symp.js',
  './ondemand.js',
  './challenges.js',
  './exscan.js',
  './gaps1.js',
  './gaps2.js',
  './gaps3.js',
  './lockctl.js',
  './gaps4.js',
  './gaps5.js',
  './report.js',
  './freefix.js',
  './wissen-de.json',
  './tour.js',
  './days.js',
  './plandays.js',
  './glossary.js',
  './confirm.js',
  './results.js',
  './week.js',
  './levels.js',
  './search.js',
  './privacypolicy.html',
  './vendor/leaflet/leaflet.js',
  './vendor/leaflet/leaflet.css',
  './plans7.js',
  './library.js',
  './exvar.js',
  './exsearch.js',
  './planner.js',
  './plancheck.js',
  './gymfree.js',
  './coach.js',
  './chat.js',
  './dashboard.js',
  './planweeks.js',
  './appt.js',
  './safety.js',
  './coachtabs.js',
  './libtabs.js',
  './vendor/qrcode.js',
  './libreview.js',
  './energy.js',
  './gpsfix.js',
  './logger.js',
  './settypes.js',
  './kbver.js',
  './nutri.js',
  './micro.js',
  './ev86.js',
  './exorder.js',
  './planmig.js',
  './community.js',
  './zeit.js',
  './runzones.js',
  './aifood.js',
  './carbs.js',
  './storage.js',
  './fasting.js',
  './coachmedia.js',
  './csvio.js',
  './cues.js',
  './shift.js',
  './today.js',
  './pushfcm.js',
  './coachcfg.js',
  './coachplan.js',
  './fazit.js',
  './voice.js',
  './desktop.js',
  './teamtab.js',
  './cockpit.js',
  './msgs3.js',
  './wbmerge.js',
  './i18nattr.js',
  './d7.js',
  './d7b.js',
  './queue.js',
  './macro.js',
  './planwide.js',
  './home.js',
  './quick.js',
  './settings.js',
  './coachexp.js',
  './secfix.js',
  './boot.js',
  './syncmerge.js',
  './hcauto.js',
  './acticons.js',
  './planend.js',
  './bodymap.js',
  './vendor/fflate.min.js',
  './vendor/zxing.min.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './fonts/golos-text-latin.woff2',
  './fonts/golos-text-latin-ext.woff2',
  './fonts/golos-text-cyrillic.woff2',
  './img/start-hero.webp',
  './img/hero-today.webp',
  './img/hero-training.webp',
  './img/hero-food.webp',
  './img/diet-mix.webp',
  './img/diet-veg.webp',
  './img/diet-vgn.webp',
  './img/diet-med.webp',
  './img/diet-low.webp',
  './img/diet-bud.webp',
  './img/diet-prep.webp',
  './img/diet-ost.webp',
  './img/diet-fast.webp',
  './img/plan/hybrid.webp',
  './img/plan/gk3.webp',
  './img/plan/fatloss.webp',
  './img/plan/bwrr.webp',
  './img/plan/c25k.webp',
  './img/plan/vo2.webp',
  './img/plan/lowerfb.webp',
  './img/plan/squatlab.webp',
  './img/plan/hightide.webp',
  './img/plan/bedrock.webp',
  './img/plan/broadside.webp',
  './img/plan/dualdrive.webp',
  './img/plan/springloaded.webp',
  './img/plan/tripleplay.webp',
  './img/plan/temposhift.webp',
  './img/plan/razor.webp',
  './img/plan/longhaul.webp',
  './img/plan/irongrip.webp',
  './img/hero-history.webp',
  './img/hero-learn.webp',
  './img/hero-session.webp',
  './img/hero-auth.webp'
];
self.addEventListener('install', e => {
  e.waitUntil(
    caches
      .open(VERSION)
      .then(c => c.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.hostname.endsWith('openfoodfacts.org')) return;
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com' ||
    (url.hostname === 'exercise-dataset.com' && url.pathname.startsWith('/images/'))
  ) {
    e.respondWith(
      caches.open(VERSION).then(async c => {
        const hit = await c.match(e.request);
        const net = fetch(e.request)
          .then(r => {
            c.put(e.request, r.clone());
            return r;
          })
          .catch(() => hit);
        return hit || net;
      })
    );
    return;
  }
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(e.request)
        .then(r => {
          /* Review Befund 21: nur erfolgreiche Antworten cachen */
          if (r && r.ok && r.status === 200) {
            const copy = r.clone();
            caches.open(VERSION).then(c => c.put(e.request, copy));
          }
          return r;
        })
        .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
    );
  }
});
