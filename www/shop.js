'use strict';
/* ======================= REZEPTE DURCHSTÖBERN + EINKAUFSLISTE =======================
   #essen/rezepte: alle 355 Rezepte nach Ernährungsform, Mahlzeit, Suche und Filter. Ein Rezept einmalig essen, ohne festen Plan.
   #essen/einkauf: Einkaufsliste zum Abhaken. Quellen: eine Mahlzeit (Rezept), ein Tag oder 7 Tage aus dem Plan, eigene Einträge.
   Vorräte, die fast jeder zu Hause hat (Öl, Gewürze, Sojasauce …), kommen nicht auf die Liste, sondern werden nur darunter genannt.
   Ausgabe: in der App abhaken, als PDF (Druckdialog, nur Web) oder als HTML-Datei zum Abhaken teilen. */

/* ---------- Vorräte ---------- */
const SH_PANTRY = new Set(['olivenoel', 'rapsoel', 'kokosoel', 'sojasauce', 'senf', 'honig', 'tomatenmark', 'mehl', 'zucker', 'ketchup', 'mayonnaise']);
/* Abteilungen im Laden */
const SH_CAT = [
  ['veg', 'Obst und Gemüse', 'apfel banane orange mandarine birne erdbeeren heidelbeeren himbeeren beeren_tk trauben kiwi ananas mango wassermelone pfirsich kirschen zitrone brokkoli blumenkohl spinat salat eisbergsalat rucola gurke tomate cocktailtomaten paprika paprika_gruen zucchini aubergine karotte zwiebel knoblauch champignons gruene_bohnen mais weisskohl rotkohl sauerkraut rosenkohl spargel rote_bete kuerbis sellerie radieschen gemuese_tk avocado kartoffel kartoffel_roh suesskartoffel datteln rosinen'],
  ['meat', 'Fleisch und Fisch', 'huehnerbrust huehnerbrust_gebraten haehnchenschenkel pute rinderhack rinderhack20 rindersteak schweinefilet schweinehack lamm kochschinken salami bacon wuerstchen lachs lachs_wild thunfisch_dose kabeljau garnelen forelle makrele hering sardinen lachs_geraeuchert hering_eingelegt makrele_geraeuchert'],
  ['dairy', 'Milchprodukte und Eier', 'ei eiklar milch15 milch35 skyr griech_joghurt joghurt huettenkaese quark_fett mozzarella mozzarella_light gouda emmentaler parmesan feta frischkaese butter sahne saure_sahne kefir halloumi_light'],
  ['plant', 'Pflanzliches Eiweiß', 'tofu tempeh seitan sojagranulat sojaskyr raeuchertofu linsen linsen_roh kichererbsen kidneybohnen schwarze_bohnen erbsen edamame hummus hafermilch sojamilch mandelmilch kokosmilch_light'],
  ['grain', 'Brot, Getreide und Beilagen', 'haferflocken reis_roh reis_gekocht basmati_gekocht nudeln_roh nudeln_gekocht vk_nudeln quinoa couscous bulgur buchweizen buchweizen_roh hirse vollkornbrot weissbrot roggenbrot broetchen wrap knaeckebrot reiswaffel cornflakes muesli'],
  ['nuts', 'Nüsse, Samen und Aufstriche', 'mandeln walnuesse cashews haselnuesse erdnuesse erdnussbutter chiasamen leinsamen sonnenblumenkerne kuerbiskerne tahini'],
  ['other', 'Sonstiges', '']
];
const SH_CATOF = {};
SH_CAT.forEach(([c, , ks]) => ks.split(' ').forEach(k => k && (SH_CATOF[k] = c)));
const shList = () => (S.shop = S.shop || { it: {}, own: [], pan: [], at: 0 });
const shLiquid = k => /milch|kefir|drink|kokosmilch/.test(k);
/* Review REV-030: Etikett als Kürzel speichern, erst bei der Anzeige übersetzen */
const shLbl = l => String(l || '').replace(/@d:(\d{4}-\d\d-\d\d)/g, (m, x) => (x === today() ? $t('Heute') : fmtDay(x))).replace(/@7d/g, $t('7 Tage'));
function shQty(k, g) {
  const L = dpLim('MIX', k);
  if (L && L[3] && L[2] >= 50) return Math.ceil(g / L[2] - 0.15) + ' ' + $t('Stk');
  if (k === 'ei' || k === 'wrap') return Math.ceil(g / (k === 'ei' ? 55 : 60) - 0.15) + ' ' + $t('Stk');
  const u = shLiquid(k);
  const r = g >= 995 ? Math.ceil(g / 100) * 100 : Math.ceil(g / 10) * 10;
  if (r >= 1000) return fmt(r / 1000, 1) + ' ' + (u ? $t('l') : $t('kg'));
  return fmt(r, 0) + ' ' + (u ? $t('ml') : $t('g'));
}
/* Zutaten eines skalierten Rezepts sammeln */
function shCollect(acc, sc, mult) {
  sc.z.forEach(x => {
    if (SH_PANTRY.has(x.k)) acc.pan[x.k] = 1;
    else acc.it[x.k] = (acc.it[x.k] || 0) + x.g * (mult || 1);
  });
  sc.r.gw.forEach(g => (acc.gw[g] = 1));
  return acc;
}
function shFromPlan(days) {
  const st = dpState();
  const acc = { it: {}, pan: {}, gw: {} };
  if (!st) return acc;
  days.forEach(d => {
    const w = dpEnsure(d) || {};
    dpSlots().forEach(s => {
      const r = DP_R[w[s]];
      if (!r || w.rest === s || st.eat[d + '|' + s]) return;
      /* Meal-Prep: Abendessen für den Rest am nächsten Tag doppelt einkaufen */
      const nx = st.w[addDays(d, 1)];
      const mult = s === 'AB' && nx && nx.rest === 'MI' && nx.MI === r.id && days.includes(addDays(d, 1)) ? 2 : 1;
      shCollect(acc, dpScale(r, dpSlotTarget(st.pl, d, s)), mult);
    });
  });
  return acc;
}
function shApply(acc, replace, label) {
  const L = shList();
  if (replace) {
    L.it = {};
    L.pan = [];
    L.own = L.own.filter(o => !o.ck);
  }
  Object.keys(acc.it).forEach(k => {
    const o = L.it[k] || (L.it[k] = { g: 0, ck: 0 });
    o.g += acc.it[k];
    o.ck = 0;
  });
  const pan = new Set(L.pan);
  Object.keys(acc.pan).forEach(k => pan.add('k:' + k));
  Object.keys(acc.gw).forEach(g => pan.add('g:' + g));
  L.pan = [...pan];
  L.at = Date.now();
  L.lbl = replace ? label : L.lbl ? L.lbl + ' + ' + label : label;
  save();
}
function shScopeSheet(d) {
  const st = dpState();
  openSheet(
    sheetHead(esc($t('Einkaufsliste'))) +
      '<p class="small muted">' +
      $t('Was soll auf die Liste? Vorräte wie Öl, Salz, Pfeffer und Gewürze werden nur darunter erwähnt.') +
      '</p><div class="menu" style="margin-top:10px">' +
      (st
        ? '<button class="act-pick" data-act="shScope" data-k="day" data-d="' +
          d +
          '" type="button"><span class="grow">' +
          $t('1 Tag') +
          '<br><span class="small muted" style="font-weight:500">' +
          esc(d === today() ? $t('Heute') : fmtDay(d)) +
          '</span></span></button><button class="act-pick" data-act="shScope" data-k="week" type="button"><span class="grow">' +
          $t('1 Woche') +
          '<br><span class="small muted" style="font-weight:500">' +
          $t('Die nächsten 7 Tage aus deinem Plan') +
          '</span></span></button>'
        : '') +
      '<a class="act-pick" href="#essen/rezepte" data-act="shClose"><span class="grow">' +
      $t('1 Mahlzeit') +
      '<br><span class="small muted" style="font-weight:500">' +
      $t('Rezept aussuchen und „Auf die Einkaufsliste“ tippen') +
      '</span></span></a><a class="act-pick" href="#essen/einkauf" data-act="shClose"><span class="grow">' +
      $t('Manuell') +
      '<br><span class="small muted" style="font-weight:500">' +
      $t('Liste öffnen und eigene Einträge ergänzen') +
      '</span></span></a></div>' +
      (Object.keys(shList().it).length || shList().own.length
        ? '<label class="row" style="gap:10px;margin-top:12px"><input type="checkbox" id="shAppend"> <span class="small">' + $t('Zur bestehenden Liste hinzufügen statt neu anfangen') + '</span></label>'
        : '')
  );
}
/* ---------- Einkaufsliste: Ansicht ---------- */
function shRows() {
  const L = shList();
  const groups = {};
  Object.keys(L.it).forEach(k => {
    const c = SH_CATOF[k] || 'other';
    (groups[c] = groups[c] || []).push(k);
  });
  return SH_CAT.filter(([c]) => groups[c] || (c === 'other' && L.own.length)).map(([c, n]) => ({
    c,
    n: $t(n),
    items: (groups[c] || []).map(k => ({ id: k, n: foodName(DP_FB[k] || getFood('b_' + k) || { name: k }), q: shQty(k, L.it[k].g), ck: !!L.it[k].ck })).sort((a, b) => a.n.localeCompare(b.n)),
    own: c === 'other' ? L.own.map(o => ({ id: o.id, n: o.t, q: '', ck: !!o.ck, own: 1 })) : []
  }));
}
function shPantryTxt() {
  const L = shList();
  const out = [];
  (L.pan || []).forEach(x => {
    if (x.startsWith('k:')) {
      const f = DP_FB[x.slice(2)];
      if (f) out.push(foodName(f));
    } else out.push($t(x.slice(2)));
  });
  return [...new Set(out)].sort((a, b) => a.localeCompare(b));
}
function viewShop() {
  const L = shList();
  const rows = shRows();
  const n = rows.reduce((a, g) => a + g.items.length + g.own.length, 0);
  const done = rows.reduce((a, g) => a + g.items.concat(g.own).filter(i => i.ck).length, 0);
  const pan = shPantryTxt();
  const native = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform();
  return (
    '<a class="back" href="#essen">' +
    ICON.back +
    $t('Essen') +
    '</a><div class="top"><div class="grow"><h1>' +
    $t('Einkaufsliste') +
    '</h1><div class="sub">' +
    (n ? $tf('{a} von {n} erledigt', { a: done, n }) : $t('Noch leer')) +
    (L.lbl ? ' · ' + esc(shLbl(L.lbl)) : '') +
    '</div></div></div><div class="stack sh-v">' +
    '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn brand sm" data-act="shNew" type="button">' +
    $t('Liste erstellen') +
    '</button>' +
    (n
      ? (native ? '' : '<button class="btn sm" style="background:var(--fog)" data-act="shPdf" type="button">' + $t('Als PDF') + '</button>') +
        '<button class="btn sm" style="background:var(--fog)" data-act="shHtml" type="button">' +
        $t('Als HTML zum Abhaken') +
        '</button><button class="btn sm" style="background:var(--fog)" data-act="shClear" type="button">' +
        $t('Liste leeren') +
        '</button>'
      : '') +
    '</div>' +
    rows
      .map(
        g =>
          '<div class="card sh-g"><b class="sh-h">' +
          esc(g.n) +
          '</b>' +
          g.items
            .concat(g.own)
            .map(
              i =>
                '<label class="sh-i' +
                (i.ck ? ' ck' : '') +
                '"><input type="checkbox" data-sh="' +
                esc(i.id) +
                '"' +
                (i.own ? ' data-own="1"' : '') +
                (i.ck ? ' checked' : '') +
                '><span class="grow">' +
                esc(i.n) +
                '</span><span class="num muted">' +
                esc(i.q) +
                '</span>' +
                (i.own ? '<button class="sh-x" data-act="shDelOwn" data-id="' + esc(i.id) + '" type="button" aria-label="' + esc($t('Löschen')) + '">×</button>' : '') +
                '</label>'
            )
            .join('') +
          '</div>'
      )
      .join('') +
    '<div class="card"><b class="sh-h">' +
    $t('Eigener Eintrag') +
    '</b><div class="row" style="gap:8px;margin-top:8px"><input id="shOwn" class="grow" type="text" maxlength="80" placeholder="' +
    esc($t('z. B. Küchenrolle, 2 Zitronen')) +
    '"><button class="btn brand sm" data-act="shAddOwn" type="button">' +
    $t('Hinzufügen') +
    '</button></div></div>' +
    (pan.length
      ? '<div class="card sh-pan small"><b>' +
        $t('Hast du zu Hause?') +
        '</b><p class="muted" style="margin:6px 0 0">' +
        esc(pan.join(', ')) +
        '</p></div>'
      : '') +
    (n
      ? '<p class="small muted">' +
        $t('Mengen sind auf 10 g aufgerundet. Fleisch, Fisch, Reis und Nudeln teils als Roh- bzw. Gargewicht wie im Rezept angegeben.') +
        '</p>'
      : '') +
    '</div>'
  );
}
/* Eigenständige HTML-Datei: funktioniert offline, Häkchen werden im Browser gemerkt */
function shHtmlDoc() {
  const rows = shRows();
  const pan = shPantryTxt();
  const t = $t('Einkaufsliste') + ' · ' + fmtDay(today());
  const body = rows
    .map(
      g =>
        '<h2>' +
        esc(g.n) +
        '</h2>' +
        g.items
          .concat(g.own)
          .filter(i => !i.ck)
          .map((i, n) => '<label><input type="checkbox" data-k="' + esc(g.c + n) + '"><span>' + esc(i.n) + '</span><em>' + esc(i.q) + '</em></label>')
          .join('')
    )
    .join('');
  return (
    '<!DOCTYPE html><html lang="' +
    LANG +
    '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    esc(t) +
    '</title><style>body{font:16px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:640px;margin:0 auto;padding:20px;color:#111}h1{font-size:22px;margin:0 0 4px}h2{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:#777;margin:22px 0 4px}' +
    'label{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #eee;cursor:pointer}label span{flex:1}label em{font-style:normal;color:#666;font-variant-numeric:tabular-nums}input{width:22px;height:22px;accent-color:#ff6a2b}input:checked+span{text-decoration:line-through;color:#999}' +
    '.pan{margin-top:24px;padding:12px 14px;background:#f5f5f5;border-radius:12px;font-size:14px}footer{margin-top:20px;font-size:12px;color:#999}@media print{label{padding:6px 0}input{accent-color:#000}}</style></head><body><h1>' +
    esc(t) +
    '</h1>' +
    body +
    (pan.length ? '<div class="pan"><b>' + esc($t('Hast du zu Hause?')) + '</b><br>' + esc(pan.join(', ')) + '</div>' : '') +
    '<footer>Hybridblock</footer><script>var K="hbshop-' +
    Date.now() +
    '";var s={};try{s=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}document.querySelectorAll("input[data-k]").forEach(function(i){i.checked=!!s[i.dataset.k];i.onchange=function(){s[i.dataset.k]=i.checked;try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}}});<\/script></body></html>'
  );
}
async function shShareHtml() {
  const name = $t('einkaufsliste') + '-' + today() + '.html';
  const txt = shHtmlDoc();
  try {
    const file = new File([txt], name, { type: 'text/html' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: $t('Einkaufsliste') });
      return;
    }
  } catch (e) {
    if (e.name === 'AbortError') return;
  }
  const u = URL.createObjectURL(new Blob([txt], { type: 'text/html' }));
  const l = document.createElement('a');
  l.href = u;
  l.download = name;
  document.body.appendChild(l);
  l.click();
  l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 3000);
}
/* PDF über den Druckdialog des Browsers („Als PDF speichern“); wie „Woche drucken“ nur in der Web-Version */
function shPdf() {
  const doc = new DOMParser().parseFromString(shHtmlDoc(), 'text/html');
  let el = document.getElementById('shprint');
  if (!el) {
    el = document.createElement('div');
    el.id = 'shprint';
    document.body.appendChild(el);
  }
  el.innerHTML = doc.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, '');
  document.body.classList.add('shprinting');
  const done = () => {
    document.body.classList.remove('shprinting');
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 50);
}

/* ---------- Rezepte durchstöbern ---------- */
const rbNrm = x =>
  String(x || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/ё/g, 'е');
function viewRecipes() {
  const st = dpState();
  const pl = ui.rbPl || (st && st.pl) || 'MIX';
  const m = ui.rbM || '';
  const q = rbNrm(ui.rbQ || '');
  const d = ui.day && ui.day >= today() ? ui.day : today();
  let list = RECIPES.filter(r => (pl === 'ALL' || r.pl === pl) && (!m || r.m === m));
  if (ui.rbFast) list = list.filter(r => r.t <= 15);
  if (ui.rbPrep) list = list.filter(r => r.mp);
  if (q) list = list.filter(r => rbNrm(r.n.de + ' ' + r.n.en + ' ' + r.n.ru).includes(q) || r.z.some(z => rbNrm(foodName(DP_FB[z[0]]) || '').includes(q)));
  const order = { FR: 0, MI: 1, SN: 2, AB: 3 };
  list.sort((a, b) => order[a.m] - order[b.m] || dpTxt(a.n).localeCompare(dpTxt(b.n)));
  const chip = (act, v, on, txt) => '<button class="chip-btn' + (on ? ' on' : '') + '" data-act="' + act + '" data-v="' + v + '" type="button">' + esc(txt) + '</button>';
  return (
    '<a class="back" href="#essen">' +
    ICON.back +
    $t('Essen') +
    '</a><div class="top"><div class="grow"><h1>' +
    $t('Rezepte') +
    '</h1><div class="sub">' +
    $t('Ein Rezept aussuchen und einmalig essen – mit oder ohne Plan.') +
    '</div></div></div><div class="stack dp-v rb-v" data-pl="' +
    (pl === 'ALL' ? 'none' : pl) +
    '"><div class="rb-chips">' +
    chip('rbPl', 'ALL', pl === 'ALL', $t('Alle')) +
    DP_PL()
      .map(([p, , n]) => chip('rbPl', p, p === pl, n))
      .join('') +
    '</div><div class="rb-chips">' +
    chip('rbM', '', !m, $t('Alle Mahlzeiten')) +
    DP_SLOTS.map(s => chip('rbM', s, s === m, $t(DP_MEAL[s]))).join('') +
    chip('rbFast', '', ui.rbFast, $t('Bis 15 min')) +
    chip('rbPrep', '', ui.rbPrep, $t('Meal-Prep')) +
    '</div><input id="rbQ" type="search" placeholder="' +
    esc($t('Rezept oder Zutat suchen')) +
    '" value="' +
    esc(ui.rbQ || '') +
    '">' +
    (list.length
      ? '<div class="card rb-list">' +
        list
          .slice(0, 120)
          .map(r => {
            const s = ui.rbSlot && (!m || m === ui.rbSlot) ? ui.rbSlot : r.m;
            const tot = dpScale(r, dpSlotTarget(r.pl, d, s)).tot;
            return (
              '<button class="rb-it" data-act="rbOpen" data-id="' +
              r.id +
              '" type="button"><span class="grow"><small>' +
              esc($t(DP_MEAL[r.m])) +
              (pl === 'ALL' ? ' · ' + esc((dpPlanMeta(r.pl) || [])[2] || '') : '') +
              '</small><b>' +
              esc(dpTxt(r.n)) +
              '</b><span class="num">' +
              dpMacTxt(tot) +
              ' · ' +
              r.t +
              ' ' +
              $t('min') +
              '</span></span><span class="rb-go">›</span></button>'
            );
          })
          .join('') +
        '</div>' +
        (list.length > 120 ? '<p class="small muted">' + $tf('{a} von {n} Rezepten – grenze mit Suche oder Filter ein.', { a: 120, n: list.length }) + '</p>' : '')
      : '<p class="small muted">' + $t('Keine Rezepte gefunden.') + '</p>') +
    '<p class="small muted">' +
    $t('Mengen sind auf deine Ziele für die jeweilige Mahlzeit umgerechnet.') +
    '</p></div>'
  );
}

/* ---------- Einbindung ---------- */
hbFilter('viewEssen', 'shop', function (__v) {
  if (typeof route === 'undefined') return __v;
  if (route.arg === 'rezepte') return viewRecipes();
  if (route.arg === 'einkauf') return viewShop();
  if (route.arg) return __v;
  const h = __v;
  const i = h.indexOf('<a class="card dp-teaser"');
  if (i < 0) return h;
  const j = h.indexOf('</a>', i) + 4;
  const L = S.shop;
  const n = L ? Object.keys(L.it || {}).filter(k => !L.it[k].ck).length + (L.own || []).filter(o => !o.ck).length : 0;
  return (
    h.slice(0, j) +
    '<div class="rb-links"><a class="chip-btn" href="#essen/rezepte">' +
    $t('Rezepte') +
    '</a><a class="chip-btn" href="#essen/einkauf">' +
    $t('Einkaufsliste') +
    (n ? ' · ' + n : '') +
    '</a></div>' +
    h.slice(j)
  );
});
/* Mahlzeiten-Menü „⋯“: Rezept für genau diese Mahlzeit aussuchen */
hbFilter('mealMenu', 'shop', function (__v, m) {
  const menu = document.querySelector('#sheetCard .menu');
  const slot = DP_SLOTS.find(s => DP_MEAL[s] === m);
  if (menu && slot)
    menu.insertAdjacentHTML(
      'afterbegin',
      '<button class="act-pick" data-act="rbForMeal" data-s="' +
        slot +
        '" type="button"><span class="grow">' +
        $t('Rezept aussuchen') +
        '<br><span class="small muted" style="font-weight:500">' +
        $t('Passende Menge für diese Mahlzeit') +
        '</span></span></button>'
    );
  return __v;
});
/* Auswahlseite der Pläne: Wege zu Rezepten und Einkaufsliste */
hbFilter('viewEssen', 'shop2', function (__v) {
  if (typeof route === 'undefined' || route.arg !== 'plan' || !/data-act="dpChoose"/.test(__v)) return __v;
  const k = __v.indexOf('<div class="dp-grid">');
  if (k < 0) return __v;
  return __v.slice(0, k) + '<div class="rb-links"><a class="chip-btn" href="#essen/rezepte">' + $t('Nur Rezepte ansehen') + '</a><a class="chip-btn" href="#essen/einkauf">' + $t('Einkaufsliste') + '</a></div>' + __v.slice(k);
});
let rbT = 0;
document.addEventListener('input', e => {
  if (e.target.id !== 'rbQ') return;
  ui.rbQ = e.target.value;
  clearTimeout(rbT);
  rbT = setTimeout(() => {
    render();
    const i = document.getElementById('rbQ');
    if (i) {
      i.focus();
      i.setSelectionRange(i.value.length, i.value.length);
    }
  }, 250);
});
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.sh;
  if (k == null) return;
  const L = shList();
  if (e.target.dataset.own) {
    const o = L.own.find(x => x.id === k);
    if (o) o.ck = e.target.checked ? 1 : 0;
  } else if (L.it[k]) L.it[k].ck = e.target.checked ? 1 : 0;
  save();
  e.target.closest('.sh-i').classList.toggle('ck', e.target.checked);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'shOwn') document.querySelector('[data-act="shAddOwn"]').click();
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (!/^(rb|sh)/.test(a)) return;
  const d = b.dataset.d,
    s = b.dataset.s,
    id = b.dataset.id;
  if (a === 'rbPl') ui.rbPl = b.dataset.v;
  else if (a === 'rbM') {
    ui.rbM = b.dataset.v;
    ui.rbSlot = b.dataset.v || null;
  } else if (a === 'rbFast') ui.rbFast = !ui.rbFast;
  else if (a === 'rbPrep') ui.rbPrep = !ui.rbPrep;
  else if (a === 'rbOpen') {
    const r = DP_R[id];
    const dd = ui.day && ui.day >= today() ? ui.day : today();
    dpRecSheet(id, dd, ui.rbSlot && dpSlots().includes(ui.rbSlot) ? ui.rbSlot : dpSlots().includes(r.m) ? r.m : dpSlots()[0], 'browse');
    return;
  } else if (a === 'rbSlot') {
    dpRecSheet(id, d, s, 'browse');
    return;
  } else if (a === 'rbEat') {
    const r = DP_R[id];
    dpScale(r, dpSlotTarget(r.pl, d, s)).z.forEach(x => {
      if (DP_FB[x.k] && x.g > 0) addEntry(d, 'b_' + x.k, DP_MEAL[s], x.g, 'g');
    });
    closeSheet();
    ui.day = d;
    location.hash = '#essen';
    toast($tf('{m} eingetragen', { m: $t(DP_MEAL[s]) }));
    return;
  } else if (a === 'rbToPlan') {
    const st = dpState();
    const w = dpEnsure(d);
    w[s] = id;
    if (w.rest === s) delete w.rest;
    delete st.eat[d + '|' + s];
    save();
    closeSheet();
    toast($t('Im Plan eingesetzt'));
  } else if (a === 'rbForMeal') {
    ui.rbM = s;
    ui.rbSlot = s;
    closeSheet();
    location.hash = '#essen/rezepte';
    return;
  } else if (a === 'shAddRec') {
    const r = DP_R[id];
    shApply(shCollect({ it: {}, pan: {}, gw: {} }, dpScale(r, dpSlotTarget(r.pl, d, s))), false, dpTxt(r.n));
    closeSheet();
    toast($t('Auf die Einkaufsliste gesetzt'));
  } else if (a === 'shClose') {
    closeSheet();
    return;
  } else if (a === 'shNew') {
    shScopeSheet(ui.dpDay && ui.dpDay >= today() ? ui.dpDay : today());
    return;
  } else if (a === 'shScope') {
    const app = !!(document.getElementById('shAppend') || {}).checked;
    const days = b.dataset.k === 'day' ? [d] : Array.from({ length: 7 }, (_, i) => addDays(today(), i));
    const acc = shFromPlan(days);
    shApply(acc, !app, b.dataset.k === 'day' ? '@d:' + d : '@7d');
    closeSheet();
    location.hash = '#essen/einkauf';
    toast($t('Einkaufsliste erstellt'));
  } else if (a === 'shAddOwn') {
    const i = document.getElementById('shOwn');
    const t = ((i && i.value) || '').trim();
    if (!t) return;
    shList().own.push({ id: uid(), t: t.slice(0, 80), ck: 0 });
    save();
  } else if (a === 'shDelOwn') {
    e.preventDefault();
    const L = shList();
    L.own = L.own.filter(o => o.id !== id);
    save();
  } else if (a === 'shClear') {
    if (!ui.shClr || Date.now() - ui.shClr > 4000) {
      ui.shClr = Date.now();
      toast($t('Zum Leeren noch einmal tippen'));
      return;
    }
    ui.shClr = 0;
    S.shop = { it: {}, own: [], pan: [], at: Date.now() };
    save();
    toast($t('Liste geleert'));
  } else if (a === 'shHtml') {
    shShareHtml();
    return;
  } else if (a === 'shPdf') {
    shPdf();
    return;
  } else return;
  render();
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.rb-links{display:flex;gap:8px;flex-wrap:wrap}.rb-links .chip-btn{text-decoration:none}' +
    '.rb-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}.rb-chips .chip-btn{flex:0 0 auto;white-space:nowrap}.chip-btn.on{background:var(--ember);color:var(--on-ember)}' +
    '#rbQ{width:100%}.rb-list{padding:4px 14px}.rb-it{display:flex;align-items:center;gap:10px;width:100%;padding:11px 0;border:0;border-top:1px solid var(--rule);background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}.rb-it:first-child{border-top:0}' +
    '.rb-it small{display:block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.55}.rb-it b{display:block;font-size:15px;margin:1px 0}.rb-it .num{display:block;font-size:12.5px;opacity:.7}.rb-go{font-size:22px;opacity:.4}' +
    '.dp-slots{margin-top:12px}.dp-slots>div{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.dp-sbtn{display:flex;flex-direction:column;gap:8px;margin-top:14px}' +
    '.sh-h{display:block;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;opacity:.6}' +
    '.sh-i{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--rule);cursor:pointer}.sh-g .sh-h+.sh-i{border-top:0}.sh-i input{width:22px;height:22px;flex:0 0 22px;accent-color:var(--ember)}' +
    '#shprint{display:none}@media print{body.shprinting>*:not(#shprint){display:none!important}body.shprinting #shprint{display:block;font:14px/1.4 system-ui,sans-serif;color:#000}#shprint h1{font-size:20px}#shprint h2{font-size:12px;text-transform:uppercase;color:#666;margin:16px 0 4px}#shprint label{display:flex;gap:10px;padding:5px 0;border-bottom:1px solid #ddd}#shprint label span{flex:1}#shprint em{font-style:normal}#shprint input{width:16px;height:16px}#shprint .pan{margin-top:16px;font-size:13px}}' +
    '.sh-i.ck .grow{text-decoration:line-through;opacity:.5}.sh-x{border:0;background:none;color:inherit;font-size:20px;opacity:.5;cursor:pointer;padding:0 4px}#shOwn{min-width:0}';
  document.head.appendChild(st);
})();
