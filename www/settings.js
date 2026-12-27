'use strict';
/* ======================= EINSTELLUNGEN AUFGERÄUMT + HELL/DUNKEL (Wunsch Orzu 01.12.2026) =======================
   Die Seite „Mehr“ wird nach dem Bauen in Bereiche sortiert (aufklappbar). Ganz oben: Darstellung mit Hell / Dunkel / System.
   Standard seit hb-v167: dunkel. Thema: S.settings.theme = 'system' | 'light' | 'dark' → html[data-theme]; zusätzlich in localStorage, damit es vor dem Laden greift. */
function themeApply() {
  let t = (typeof S !== 'undefined' && S && S.settings && S.settings.theme) || null;
  try {
    if (t) localStorage.setItem('hb_theme', t);
    else t = localStorage.getItem('hb_theme') || 'dark';
  } catch (e) {
    t = t || 'dark';
  }
  const root = document.documentElement;
  if (t === 'light' || t === 'dark') root.dataset.theme = t;
  else delete root.dataset.theme;
  const dark = t === 'dark' || (t !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
    m.setAttribute('content', dark ? '#0b0b0d' : '#ffffff');
    m.removeAttribute('media');
  });
}
themeApply();
document.addEventListener('DOMContentLoaded', themeApply);
/* Look „Noir“ früh setzen (Wahl in noir.js), damit beim Start nichts aufblitzt */
try {
  if (localStorage.getItem('hb_look') === 'noir') document.documentElement.dataset.look = 'noir';
} catch (e) {}

const SET_GROUPS = () => [
  ['look', $t('Darstellung'), ['Sprache', 'Ansicht', 'Energie anzeigen in', 'Module', 'Fakt des Tages'], ['kjcard', 'modcard']],
  ['acct', $t('Konto und Daten'), ['Konto und Coaching', 'Konto', 'Datenschutz', 'Sicherung', 'Passkeys', 'Frühere Cloud-Stände'], ['pkcard', 'histcard']],
  ['train', $t('Training'), ['Training', 'Wochentage', 'Mein Studio', 'Schwerpunkt-Muskeln', 'Deine Laufzonen', 'Laufschuhe', 'Einschränkungen'], ['studiocard', 'rzcard', 'shoecard', 'lccard', 'rpcard']],
  ['food', $t('Ernährung und Körper'), ['Ernährung', 'Wöchentliche Messwerte'], []],
  ['dev', $t('Geräte und Verbindungen'), ['Verbindungen', 'Pulsgurt und Live-Puls', 'Webhook'], ['conncard', 'hrmcard', 'g3hook']],
  ['info', $t('Hilfe und Info'), ['Einführung', 'Wissen', 'App-Version', 'Fehlerprotokoll', 'Speicher auf diesem Gerät', 'Quellen und Lizenzen'], ['errcard', 'cxexp']]
];
function themeCard() {
  const t = S.settings.theme || 'dark';
  return (
    '<div class="card" id="themecard"><h2>' +
    $t('Erscheinungsbild') +
    '</h2><div class="seg" style="margin-top:10px">' +
    [
      ['system', $t('System')],
      ['light', $t('Hell')],
      ['dark', $t('Dunkel')]
    ]
      .map(o => '<button class="' + (t === o[0] ? 'on' : '') + '" data-act="setTheme" data-v="' + o[0] + '" type="button">' + o[1] + '</button>')
      .join('') +
    '</div></div>'
  );
}
hbWrap('viewMehr', 'settings', function (__next) {
  const html = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (typeof VIEW !== 'undefined' && VIEW) return html;
  try {
    const tp = document.createElement('template');
    tp.innerHTML = html;
    /* die Haupt-Liste ist die .stack mit den meisten direkten Karten (Konto-Karten enthalten eigene kleine .stack) */
    const stack = [...tp.content.querySelectorAll('.stack')].sort((x, y) => y.children.length - x.children.length)[0];
    if (!stack) return html;
    const G = SET_GROUPS();
    const out = {};
    G.forEach(g => (out[g[0]] = []));
    const rest = [];
    const top = [];
    [...stack.children].forEach(el => {
      const h = el.querySelector('h2');
      const title = (h ? h.textContent : el.querySelector('b') ? el.querySelector('b').textContent : '').trim();
      const g = G.find(x => x[3].includes(el.id) || x[2].some(k => $t(k) === title || k === title));
      if (g) {
        const i = g[2].findIndex(k => $t(k) === title || k === title);
        out[g[0]].push({ i: i < 0 ? 99 : i, h: el.outerHTML });
      }
      else if (!el.classList.contains('card')) top.push(el.outerHTML);
      else rest.push(el.outerHTML);
    });
    G.forEach(g => (out[g[0]] = out[g[0]].sort((a, b) => a.i - b.i).map(x => x.h)));
    out.look.unshift(themeCard());
    let open = '';
    try {
      const v = localStorage.getItem('hb_setopen');
      if (v != null) open = v;
    } catch (e) {}
    try {
      if (localStorage.getItem('hb_setall') === '1') open = 'all';
    } catch (e) {}
    /* Unterzeile: die ersten Themen des Bereichs statt einer Anzahl */
    const sub = items =>
      items
        .map(x => ((/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(x) || /<b[^>]*>([\s\S]*?)<\/b>/.exec(x) || [])[1] || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim())
        .filter((x, i, a) => x && a.indexOf(x) === i)
        .slice(0, 3)
        .join(', ');
    const sec = (id, name, items) =>
      items.length
        ? '<details class="set-g" data-g="' + id + '"' + (open === id || open === 'all' ? ' open' : '') + '><summary><span><b>' + esc(name) + '</b><small>' + esc(sub(items)) + '</small></span></summary><div class="stack">' + items.join('') + '</div></details>'
        : '';
    let body = top.join('');
    G.forEach(g => (body += sec(g[0], g[1], out[g[0]])));
    body += sec('more', $t('Weitere'), rest);
    stack.innerHTML = body;
    const wrap = document.createElement('div');
    wrap.appendChild(tp.content.cloneNode(true));
    return wrap.innerHTML;
  } catch (e) {
    logErr('settings:group', e, 1);
    return html;
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="setTheme"]');
  if (b) {
    S.settings.theme = b.dataset.v;
    save();
    themeApply();
    render();
  }
});
/* Aufklappen per Antippen: nur ein Bereich offen, Auswahl wird gemerkt */
document.addEventListener('click', e => {
  const sm = e.target.closest && e.target.closest('details.set-g>summary');
  if (!sm) return;
  const d = sm.parentElement;
  const opening = !d.open;
  if (opening) document.querySelectorAll('details.set-g[open]').forEach(x => x !== d && (x.open = false));
  /* Review REV-008: reiner Oberflächenzustand, nur auf diesem Gerät (nicht im Sync) */
  try {
    localStorage.setItem('hb_setopen', opening ? d.dataset.g : '');
  } catch (er) {}
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.set-g{border-top:1px solid var(--rule)}.set-g:last-of-type{border-bottom:1px solid var(--rule)}#view .stack:has(>.set-g){gap:0}.set-g>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:12px;min-height:68px;padding:10px 4px}' +
    '.set-g>summary::-webkit-details-marker{display:none}.set-g>summary>span{flex:1;min-width:0}.set-g>summary b{display:block;font-size:17px;font-weight:650}.set-g>summary small{display:block;font-size:14px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.set-g>summary::after{content:"›";font-size:22px;color:var(--faint);transition:transform .2s}.set-g[open]>summary::after{transform:rotate(90deg)}' +
    '.set-g>.stack{padding:4px 0 20px}';
  document.head.appendChild(st);
})();
