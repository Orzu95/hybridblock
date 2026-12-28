'use strict';
/* ======================= SCHNELL EINTRAGEN: Grundkatalog verfügbar machen, Mahlzeit wiederholen ======================= */
/* Grundnahrungsmittel (foodbase.js) wie die Meal-Prep-Vorgaben über getFood auffindbar machen */
if (typeof FOODBASE !== 'undefined') FOODBASE.forEach(f => (PRESET_MAP[f.id] = PRESET_MAP[f.id] || f));

/* letzter Tag (bis 14 Tage zurück) mit Einträgen in dieser Mahlzeit */
function qkLastMeal(d, m) {
  for (let i = 1; i <= 14; i++) {
    const dd = addDays(d, -i);
    const es = ((S.days[dd] || {}).entries || []).filter(e => e.meal === m && getFood(e.food));
    if (es.length) return { d: dd, es, i };
  }
  return null;
}
hbFilter('nrMeal', 'quick', function (__v, m, es) {
  const h = __v;
  if ((es && es.length) || !h.endsWith('</div>')) return h;
  const lm = qkLastMeal(ui.day, m);
  if (!lm) return h;
  const k = lm.es.reduce((a, e) => a + (e.kcal || 0), 0);
  const when = lm.i === 1 ? $t('wie gestern') : $tf('wie am {d}', { d: WD_LONG[new Date(lm.d + 'T12:00').getDay()] });
  const names = lm.es.map(e => entryName(e)).join(', ');
  return (
    h.slice(0, -6) +
    '<button class="qk-rep" data-act="mealRepeat" data-meal="' +
    esc(m) +
    '" data-from="' +
    lm.d +
    '" type="button"><span class="qk-ic">' + hbIco('history', 18) + '</span><span class="grow"><b>' +
    esc(when.charAt(0).toUpperCase() + when.slice(1)) +
    ' · ' +
    fmt(k, 0) +
    ' ' +
    $t('kcal') +
    '</b><small>' +
    esc(names.length > 70 ? names.slice(0, 68) + '…' : names) +
    '</small></span></button></div>'
  );
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="mealRepeat"]');
  if (!b) return;
  const m = b.dataset.meal,
    from = b.dataset.from;
  ((S.days[from] || {}).entries || []).filter(x => x.meal === m).forEach(x => addEntry(ui.day, x.food, m, x.qty, x.unit));
  render();
  toast($tf('{m} übernommen', { m: $t(m) }));
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.qk-rep{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;border:1px dashed var(--line,rgba(127,127,127,.35));background:transparent;color:inherit;border-radius:14px;padding:10px 12px;font:inherit;text-align:left;cursor:pointer;min-height:48px}' +
    '.qk-rep .qk-ic{font-size:20px;line-height:1;color:var(--ember,#ff6a2b)}.qk-rep b{display:block;font-size:14px}.qk-rep small{display:block;opacity:.65;font-size:12px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.qk-rep .grow{min-width:0}';
  document.head.appendChild(st);
})();
