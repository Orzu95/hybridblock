'use strict';
/* ======================= PLAN-BIBLIOTHEK: Cover (Premium-Look) =======================
   Eigene Pläne bekommen ein Hochformat-Cover (img/plan/<id>.webp, 4:5) und erscheinen im Raster.
   Antippen öffnet eine Vorschau-Karte (Poster) über dem verschwommenen Raster; „Plan ansehen“ führt zur Detailseite.
   Plan-Namen sind Eigennamen und werden nicht übersetzt; der Einzeiler sagt, was der Plan macht.
   Später: Coaches können eigene Cover hinterlegen (PLAN_COVER erweitern). */
const PLAN_COVER = {};
'hybrid gk3 fatloss bwrr c25k vo2 lowerfb squatlab hightide bedrock broadside dualdrive springloaded tripleplay temposhift razor longhaul irongrip afterglow chainreaction checkpoint cleansweep countdown crosswind cutglass dailybread dawntodusk deepend doubledown evergreen fastbreak firstdown frontrunner fullswing groundfloor headstart kickoff launchpad longfuse lowrider milemarker nobrakes overland pressurecooker sandstorm steamroller throwback thunderclap upperhand weekdaywarrior'
  .split(' ')
  .forEach(id => (PLAN_COVER[id] = 'img/plan/' + id + '.webp'));
const PLAN_LINE = () => ({
  hybrid: $t('Kraft, Intervalle und lockere Ausdauer in einer Woche.'),
  gk3: $t('Drei Ganzkörper-Einheiten für den Einstieg ins Krafttraining.'),
  fatloss: $t('Fett verlieren und dabei Muskeln und Kraft halten.'),
  bwrr: $t('Fit werden nur mit dem eigenen Körpergewicht, an jedem Ort.'),
  c25k: $t('In 9 Wochen vom Gehen zu 30 Minuten Laufen.'),
  vo2: $t('Mehr Ausdauer mit norwegischen 4×4-Intervallen.'),
  lowerfb: $t('Mehr Kraft und Form für Beine und Po, viermal pro Woche.'),
  squatlab: $t('Zehn Wochen bis zum neuen PR in der Kniebeuge.'),
  hightide: $t('Masse und Kraft mit Ober- und Unterkörper-Tagen, in drei Wellen von je 3 Wochen.'),
  bedrock: $t('Mehr Kraft in den vier Grundübungen, in Wellen von je 4 Wochen.'),
  broadside: $t('Masse und Grundkraft mit schweren Sätzen und 5 × 10.'),
  dualdrive: $t('Stärker und größer: drei Krafttage plus drei Muskeltage.'),
  springloaded: $t('Schneller und explosiver mit Sprints, Sprüngen und Kniebeugen.'),
  tripleplay: $t('Stark werden in 45 Minuten mit zwei Grundübungen pro Einheit.'),
  temposhift: $t('Muskelaufbau mit langsamen Tempo-Sätzen plus Kondition.'),
  razor: $t('Fett verlieren, Muskeln halten und fitter werden an sechs Tagen pro Woche.'),
  longhaul: $t('Vom Einstieg bis zum ersten Langdistanz-Triathlon.'),
  irongrip: $t('Zusatzmodul für kräftige Unterarme und festen Griff.')
});
/* Neue Namen (03.12.): in Plan-Vorlagen, Bibliothek und laufenden Plänen */
const PLAN_RENAME = { hybrid: ['Hybridblock', 'Hybrid Block'], gk3: ['Ganzkörper 3×', 'Full Body'], fatloss: ['Fettabbau Basis', 'Shred'], bwrr: ['Bodyweight Base', 'Just Move'], lowerfb: ['Ganzkörper Beine & Po', 'Glute Lab'] };
Object.keys(PLAN_RENAME).forEach(id => {
  const nn = PLAN_RENAME[id][1];
  if (typeof PLAN_TPL !== 'undefined' && PLAN_TPL[id]) PLAN_TPL[id].name = nn;
  if (typeof LIBRARY !== 'undefined' && LIBRARY[id]) LIBRARY[id].name = nn;
});
function pcMigrate() {
  try {
    const p = S && S.plan;
    if (!p || !p.tpl || !PLAN_RENAME[p.tpl]) return;
    const [old, nn] = PLAN_RENAME[p.tpl];
    if (p.name === old || p.name === $t(old)) {
      p.name = nn;
      save();
    }
  } catch (e) {}
}
hbWrap('render', 'covers', function (__next) {
  pcMigrate();
  return __next.apply(this, Array.prototype.slice.call(arguments, 1));
});

/* Raster-Kachel statt Textkarte */
hbFilter('libCard', 'covers', function (__v, p, why) {
  if (!p || !PLAN_COVER[p.id]) return __v;
  return (
    '<a class="pc-tile" href="#library/' +
    p.id +
    '" data-pcv="' +
    p.id +
    '" style="background-image:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.82) 100%),url(' +
    PLAN_COVER[p.id] +
    ')"><span class="pc-g g' +
    p.ev.g +
    '">' +
    p.ev.g +
    '</span><b>' +
    esc($t(p.name)) +
    '</b><small>' +
    p.weeks +
    ' ' +
    $t('Wo') +
    ' · ' +
    p.days +
    '×' +
    (why && why.length ? ' · ' + esc(why[0]) : '') +
    '</small></a>'
  );
});
/* aufeinanderfolgende Kacheln zu einem Raster zusammenfassen */
const pcGrid = h => String(h).replace(/(?:<a class="pc-tile"[\s\S]*?<\/a>)+/g, m => '<div class="pc-grid">' + m + '</div>');
['viewLibrary', 'viewPlanEnd'].forEach(n =>
  hbWrap(n, 'covers', function (__next) {
    return pcGrid(__next.apply(this, Array.prototype.slice.call(arguments, 1)));
  })
);

/* Vorschau-Karte über dem verschwommenen Raster */
function pcPreview(id) {
  const p = LIBRARY[id];
  if (!p) return;
  pcClose();
  const el = document.createElement('div');
  el.id = 'pcv';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML =
    '<div class="pcv-card" style="background-image:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.9) 78%),url(' +
    PLAN_COVER[id] +
    ')"><button class="pcv-x" data-act="pcClose" type="button" aria-label="' +
    esc($t('Schließen')) +
    '">' +
    (ICON.close || '×') +
    '</button><div class="pcv-b"><span class="pcv-k">' +
    esc(BY_TXT[p.by] || BY_TXT.hb) +
    ' · ' +
    $t('Evidenz') +
    ' ' +
    p.ev.g +
    '</span><h2>' +
    esc($t(p.name)) +
    '</h2><p class="pcv-l">' +
    esc(PLAN_LINE()[id] || $t(p.tag || '')) +
    '</p><div class="pcv-c"><span>' +
    p.weeks +
    ' ' +
    $t('Wochen') +
    '</span><span>' +
    p.days +
    $t('× pro Woche') +
    '</span><span>~' +
    p.minutes +
    ' ' +
    $t('min') +
    '</span><span>' +
    esc(DIFF_TXT[planDiff(p)]) +
    '</span><span>' +
    esc(PLACES[p.place] || '') +
    '</span>' +
    (p.hiVol ? '<span>' + $t('Sehr hohes Volumen') + '</span>' : '') +
    '</div><p class="pcv-d">' +
    esc($t(p.desc)) +
    '</p><a class="btn brand block" href="#library/' +
    id +
    '" data-act="pcGo">' +
    $t('Plan ansehen') +
    '</a></div></div>';
  document.body.appendChild(el);
  document.body.classList.add('pcv-on');
  requestAnimationFrame(() => el.classList.add('in'));
}
function pcClose() {
  const el = document.getElementById('pcv');
  if (el) el.remove();
  document.body.classList.remove('pcv-on');
}
document.addEventListener(
  'click',
  e => {
    const t = e.target.closest('[data-pcv]');
    if (t) {
      e.preventDefault();
      e.stopPropagation();
      pcPreview(t.dataset.pcv);
      return;
    }
    const v = document.getElementById('pcv');
    if (!v) return;
    if (e.target.closest('[data-act="pcGo"]')) {
      pcClose();
      return;
    }
    if (e.target.closest('[data-act="pcClose"]') || e.target === v) {
      e.preventDefault();
      pcClose();
    }
  },
  true
);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') pcClose();
});
window.addEventListener('hashchange', pcClose);
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.pc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}@media (min-width:700px){.pc-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (min-width:1100px){.pc-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}' +
    '.pc-tile{position:relative;display:flex;flex-direction:column;justify-content:flex-end;aspect-ratio:4/5;border-radius:20px;overflow:hidden;background:#111 center/cover no-repeat;color:#fff;text-decoration:none;padding:12px 12px 13px;box-shadow:0 6px 18px rgba(0,0,0,.18);transition:transform .15s}' +
    '.pc-tile:active{transform:scale(.97)}.pc-tile b{font-size:17px;font-weight:800;line-height:1.15;letter-spacing:-.01em}.pc-tile small{font-size:12px;opacity:.8;margin-top:3px}' +
    '.pc-g{position:absolute;top:10px;right:10px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:rgba(255,255,255,.16);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff}' +
    '#pcv{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,8,10,.45);-webkit-backdrop-filter:blur(16px) saturate(.8);backdrop-filter:blur(16px) saturate(.8);opacity:0;transition:opacity .18s}#pcv.in{opacity:1}' +
    '.pcv-card{position:relative;width:min(400px,100%);aspect-ratio:3/4.4;max-height:calc(100vh - 40px);border-radius:28px;overflow:hidden;background:#111 center top/cover no-repeat;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;box-shadow:0 24px 60px rgba(0,0,0,.5);transform:translateY(12px) scale(.97);transition:transform .22s}#pcv.in .pcv-card{transform:none}' +
    '.pcv-x{position:absolute;top:12px;right:12px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:20px;display:grid;place-items:center;cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}.pcv-x svg{width:18px;height:18px}' +
    '.pcv-b{padding:18px 18px 18px;overflow:auto}.pcv-k{font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;opacity:.7}.pcv-b h2{font-size:30px;font-weight:800;margin:4px 0 6px;color:#fff;letter-spacing:-.02em}' +
    '.pcv-l{font-size:15.5px;font-weight:600;margin:0 0 10px;line-height:1.35}.pcv-c{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}.pcv-c span{font-size:12px;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.14)}' +
    '.pcv-d{font-size:13.5px;opacity:.78;line-height:1.45;margin:0 0 14px}body.pcv-on{overflow:hidden}';
  document.head.appendChild(st);
})();
