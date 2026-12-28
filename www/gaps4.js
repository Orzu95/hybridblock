'use strict';
/* ======================= KLEINE LÜCKEN (Nov. 2026) =======================
   N7  kJ statt kcal als Anzeige auf der Essen-Seite (S.settings.kj); Ernährung als CSV exportieren.
   N38 Laufschuhe mit Kilometerzähler (S.settings.shoes, aktiver Schuh S.settings.shoeId): neue Läufe zählen auf den aktiven Schuh,
       Hinweis ab der eingestellten Grenze (Standard 700 km). */

/* ---------- kJ ---------- */
const KJ = 4.184;
const kjOn = () => !!S.settings.kj;
const kjNum = s => {
  const d = String(s).replace(/[.,\s  ](?=\d{3}\b)/g, '');
  return num(d);
};
function kjText(h) {
  return h.replace(/(\+|−|-)?(\d{1,3}(?:[.,   ]\d{3})+|\d+)(\s|&nbsp;| | )?(?:kcal|ккал)(?![a-zA-Zа-яё])/g, (m, sg, n, sp) => {
    const v = kjNum(n);
    return v == null ? m : (sg || '') + fmt(Math.round(v * KJ), 0) + (sp || ' ') + $t('kJ');
  });
}
/* nutri.js lädt nach dieser Datei: erst nach allen Skripten umhängen */
function g4Ring() {
  if (g4Ring.done || typeof bigRing !== 'function') return;
  g4Ring.done = true;
  const __g4_ring = bigRing;
  bigRing = function (val, goal, label, sub, over) {
    if (kjOn() && /kcal|ккал/.test(String(sub))) {
      const v = kjNum(String(label).replace(/^[+−-]/, ''));
      if (v != null) label = String(label).replace(/[\d.,\u202f\u00a0 ]+/, fmt(Math.round(v * KJ), 0));
      sub = String(sub).replace(/kcal|ккал/g, $t('kJ'));
    }
    return __g4_ring.call(this, val, goal, label, sub, over);
  };
}
document.addEventListener('DOMContentLoaded', g4Ring);
hbFilter('viewEssen', 'gaps4', function (h) {
  if (!kjOn()) return h;
  h = h.replace(/<div class="nr-side">[\s\S]*?<\/div><\/div>/, b => b.replace(/<b class="num">([^<]+)<\/b>/g, (m, n) => (kjNum(n) == null ? m : '<b class="num">' + fmt(Math.round(kjNum(n) * KJ), 0) + '</b>')));
  return kjText(h);
});

/* ---------- Ernährung als CSV ---------- */
function g4FoodCsv() {
  const q = v => (/[",;\n]/.test(String(v ?? '')) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v ?? ''));
  const r1 = x => (x == null || x === '' ? '' : Math.round(num(x) * 10) / 10);
  const rows = [['date', 'meal', 'food', 'amount', 'unit', 'kcal', 'protein_g', 'fat_g', 'carbs_g', 'fiber_g', 'sugar_g', 'salt_g']];
  const days = Object.keys(S.days || {}).sort();
  days.forEach(d => (S.days[d].entries || []).forEach(e => rows.push([d, e.meal || '', e.name || '', e.qty ?? '', e.unit || 'g', r1(e.kcal), r1(e.p), r1(e.f), r1(e.c), r1(e.fib), r1(e.sug), r1(e.salt)])));
  const sum = [['date', 'kcal', 'protein_g', 'fat_g', 'carbs_g', 'weight_kg', 'water_ml', 'complete']];
  days.forEach(d => {
    const o = S.days[d];
    const t = dayTotals(d);
    if (!(o.entries || []).length && num(o.weight) == null) return;
    sum.push([d, r1(t.kcal), r1(t.p), r1(t.f), r1(t.c), o.weight ?? '', o.water ?? '', o.complete === false ? 0 : 1]);
  });
  const txt = rows.map(r => r.map(q).join(',')).join('\n') + '\n\n' + sum.map(r => r.map(q).join(',')).join('\n');
  const name = 'hybridblock-ernaehrung-' + today() + '.csv';
  (async () => {
    try {
      const file = new File([txt], name, { type: 'text/csv' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return;
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
    const u = URL.createObjectURL(new Blob([txt], { type: 'text/csv' }));
    const l = document.createElement('a');
    l.href = u;
    l.download = name;
    document.body.appendChild(l);
    l.click();
    l.remove();
    setTimeout(() => URL.revokeObjectURL(u), 3000);
    toast($tf('{n} Einträge exportiert', { n: rows.length - 1 }));
  })();
}

/* ---------- Laufschuhe ---------- */
const SHOE_TYPES = ['joggen', 'trail', 'laufband'];
const shoeList = () => (Array.isArray(S.settings.shoes) ? S.settings.shoes : []);
const shoeKm = id => S.activities.filter(a => a.shoe === id && num(a.dist)).reduce((s, a) => s + num(a.dist), 0);
/* K6: Standardschuh je Sportart (S.settings.shoeBy[typ] = Schuh-ID), sonst der aktive Schuh */
const shoeBy = () => S.settings.shoeBy || {};
function shoeFor(type) {
  const L = shoeList();
  const by = L.find(x => x.id === shoeBy()[type] && !x.ret);
  return by || L.find(x => x.id === S.settings.shoeId && !x.ret) || null;
}
function shoeAssign() {
  let ch = false;
  S.activities.forEach(a => {
    if (a.shoe !== undefined || !SHOE_TYPES.includes(a.type) || a.coachFor) return;
    const sh = shoeFor(a.type);
    if (sh && a.date >= sh.since) {
      a.shoe = sh.id;
      ch = true;
    }
  });
  if (ch) save();
}
const shoeTypeName = t => ($t((ACT_MAP[t] || {}).name || t));
function shoeCard() {
  shoeAssign();
  const L = shoeList();
  const act = L.filter(x => !x.ret),
    old = L.filter(x => x.ret);
  const row = x => {
    const km = shoeKm(x.id),
      mx = num(x.max) || 700,
      p = Math.min(100, (km / mx) * 100);
    return (
      '<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row" style="justify-content:space-between;gap:8px"><b>' +
      esc(x.name) +
      (x.id === S.settings.shoeId && !x.ret ? ' <span class="pill">' + $t('aktiv') + '</span>' : '') +
      (!x.ret
        ? SHOE_TYPES.filter(t => shoeBy()[t] === x.id)
            .map(t => ' <span class="pill">' + esc(shoeTypeName(t)) + '</span>')
            .join('')
        : '') +
      '</b><span class="num small">' +
      fmt(km, 0) +
      ' / ' +
      fmt(mx, 0) +
      ' ' +
      $t('km') +
      '</span></div><div class="meter" style="margin-top:6px;background:var(--paper)"><i style="width:' +
      p +
      '%;background:' +
      (km >= mx ? 'var(--amber,#d89a2b)' : 'var(--ember)') +
      '"></i></div>' +
      (km >= mx && !x.ret ? '<p class="small t-amber" style="margin:4px 0 0">' + $t('Grenze erreicht: Zeit, den Schuh zu prüfen oder zu ersetzen.') + '</p>' : '') +
      '<div class="row" style="gap:10px;margin-top:4px">' +
      (x.ret
        ? '<button class="lnk small" data-act="shoeUnret" data-id="' + x.id + '" type="button">' + $t('Wieder nutzen') + '</button>'
        : (x.id !== S.settings.shoeId ? '<button class="lnk small" data-act="shoeUse" data-id="' + x.id + '" type="button">' + $t('Als aktiv setzen') + '</button>' : '') +
          '<button class="lnk small" data-act="shoeEdit" data-id="' + x.id + '" type="button">' + $t('Bearbeiten') + '</button><button class="lnk small" data-act="shoeRet" data-id="' + x.id + '" type="button">' + $t('Ausmustern') + '</button>') +
      '</div></div>'
    );
  };
  return (
    '<div class="card" id="shoecard"><h2>' +
    $t('Laufschuhe') +
    '</h2><p class="small muted" style="margin:4px 0 8px">' +
    $t('Neue Läufe (Laufen, Trail, Laufband) zählen automatisch auf den aktiven Schuh. In einem Lauf lässt sich der Schuh ändern.') +
    '</p>' +
    act.map(row).join('') +
    (old.length ? '<details style="margin-top:8px"><summary class="small">' + $tf('Ausgemustert ({n})', { n: old.length }) + '</summary>' + old.map(row).join('') + '</details>' : '') +
    '<button class="btn sm" data-act="shoeEdit" style="margin-top:10px" type="button">+ ' +
    $t('Schuh hinzufügen') +
    '</button></div>'
  );
}
function shoeSheet(id) {
  const x = shoeList().find(s => s.id === id) || { name: '', since: today(), max: 700, start: 0 };
  openSheet(
    sheetHead(id ? $t('Schuh bearbeiten') : $t('Schuh hinzufügen')) +
      '<div class="fields" style="margin-top:10px"><div class="field"><label for="sh-n">' +
      $t('Name') +
      '</label><input id="sh-n" maxlength="40" value="' +
      esc(x.name) +
      '" placeholder="' + $t('z. B. Straßenschuh blau') + '"></div><div class="field"><label for="sh-s">' +
      $t('Im Einsatz seit') +
      '</label><input id="sh-s" type="date" value="' +
      esc(x.since) +
      '"></div><div class="field"><label for="sh-m">' +
      $t('Grenze (km)') +
      '</label><input id="sh-m" type="number" inputmode="numeric" min="100" max="2000" value="' +
      (num(x.max) || 700) +
      '"></div></div><p class="small muted" style="margin:10px 0 4px">' +
      $t('Standard für') +
      '</p><div class="row" style="gap:12px;flex-wrap:wrap">' +
      SHOE_TYPES.map(
        t =>
          '<label class="small row" style="gap:6px"><input type="checkbox" class="sh-t" value="' +
          t +
          '"' +
          (id && shoeBy()[t] === id ? ' checked' : '') +
          '> ' +
          esc(shoeTypeName(t)) +
          '</label>'
      ).join('') +
      '</div><p class="small muted">' +
      $t('Läufe dieser Sportart ab dem Datum ohne Schuh zählen auf diesen Schuh. Ohne Häkchen gilt der aktive Schuh.') +
      '</p><div class="row" style="margin-top:12px"><div class="grow"></div><button class="btn brand" data-act="shoeSave" data-id="' +
      esc(id || '') +
      '" type="button">' +
      $t('Speichern') +
      '</button></div>'
  );
}
/* Schuh im Lauf ändern: Auswahl unter der Aktivität (Bearbeiten-Ansicht) */
function shoePick(a) {
  const L = shoeList().filter(x => !x.ret || x.id === a.shoe);
  if (!L.length || !SHOE_TYPES.includes(a.type)) return '';
  return (
    '<div class="field" style="margin-top:8px"><label for="sh-pick">' +
    $t('Schuh') +
    '</label><select id="sh-pick" data-aid="' +
    esc(a.id) +
    '"><option value="">' +
    $t('kein Schuh') +
    '</option>' +
    L.map(x => '<option value="' + x.id + '"' + (a.shoe === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') +
    '</select></div>'
  );
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id !== 'sh-pick') return;
  const a = S.activities.find(x => x.id === t.dataset.aid);
  if (!a) return;
  a.shoe = t.value || null;
  save();
  toast($t('Gespeichert'));
});

/* ---------- Mehr: kcal/kJ, Laufschuhe, Ernährung exportieren ---------- */
hbFilter('viewMehr', 'gaps4', function (h) {
  const unit =
    '<div class="card" id="kjcard"><div class="row" style="justify-content:space-between;gap:10px"><div><h2 style="margin:0">' +
    $t('Energie anzeigen in') +
    '</h2><p class="small muted" style="margin:4px 0 0">' +
    $t('Gilt für die Essen-Seite. Ziele und Daten bleiben in kcal gespeichert (1 kcal = 4,184 kJ).') +
    '</p></div><div class="seg"><button class="' +
    (kjOn() ? '' : 'on') +
    '" data-act="kjSet" data-v="0" type="button">' +
    $t('kcal') +
    '</button><button class="' +
    (kjOn() ? 'on' : '') +
    '" data-act="kjSet" data-v="1" type="button">' +
    $t('kJ') +
    '</button></div></div></div>';
  let out = h;
  const i = out.indexOf('<div class="card" id="modcard">');
  out = i < 0 ? out + unit + shoeCard() : out.slice(0, i) + unit + shoeCard() + out.slice(i);
  const j = out.indexOf('<div id="backupBox"></div>');
  if (j >= 0) out = out.slice(0, j) + '<div class="row" style="margin-top:10px"><button class="btn" data-act="foodCsv" type="button">' + $t('Ernährung als CSV') + '</button></div>' + out.slice(j);
  return out;
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'kjSet') {
    S.settings.kj = b.dataset.v === '1';
    save();
    render();
  } else if (a === 'foodCsv') g4FoodCsv();
  else if (a === 'shoeEdit') shoeSheet(b.dataset.id);
  else if (a === 'shoeSave') {
    const name = ($('#sh-n').value || '').trim().slice(0, 40);
    if (!name) return toast($t('Bitte einen Namen eintragen.'));
    const since = $('#sh-s').value || today(),
      max = Math.min(2000, Math.max(100, num($('#sh-m').value) || 700));
    const L = shoeList().slice();
    const id = b.dataset.id;
    if (id) Object.assign(L.find(x => x.id === id), { name, since, max });
    else {
      const nid = 'sh' + uid();
      L.push({ id: nid, name, since, max });
      /* nur als Standard für einzelne Sportarten angelegt: der bisher aktive Schuh bleibt aktiv */
      const typed = [...document.querySelectorAll('.sh-t')].some(c => c.checked);
      if (!typed || !shoeList().some(x => x.id === S.settings.shoeId && !x.ret)) S.settings.shoeId = nid;
    }
    S.settings.shoes = L;
    const sid = id || L[L.length - 1].id;
    const by = Object.assign({}, shoeBy());
    document.querySelectorAll('.sh-t').forEach(c => {
      if (c.checked) by[c.value] = sid;
      else if (by[c.value] === sid) delete by[c.value];
    });
    S.settings.shoeBy = by;
    save();
    closeSheet();
    render();
  } else if (a === 'shoeUse') {
    S.settings.shoeId = b.dataset.id;
    save();
    render();
  } else if (a === 'shoeRet' || a === 'shoeUnret') {
    const x = shoeList().find(s => s.id === b.dataset.id);
    if (!x) return;
    x.ret = a === 'shoeRet';
    if (x.ret && S.settings.shoeId === x.id) S.settings.shoeId = (shoeList().find(s => !s.ret) || {}).id || null;
    save();
    render();
  }
});
hbFilter('viewFree', 'gaps4', function (h, id) {
  const a = S.activities.find(x => x.id === id);
  if (!a) return h;
  shoeAssign();
  const add = shoePick(a);
  if (!add) return h;
  const n = h.indexOf('id="a-note"');
  const i = n < 0 ? -1 : h.lastIndexOf('<div class="field"', n);
  return i < 0 ? h : h.slice(0, i) + add + h.slice(i);
});
