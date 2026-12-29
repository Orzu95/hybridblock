'use strict';
/* ======================= SYMPTOM-CHECK nur bei gemeldeten Stellen (ersetzt „Rücken 0–10“, Nov. 2026) =======================
   Abfrage erscheint nur für Stellen aus der Körperkarte (S.settings.q.pain) oder spontan gemeldete (S.settings.symp).
   Drei Wortstufen statt Schmerzskala (Pain-Monitoring-Ampel, PAUSE-108 / BES-110 / BES-111):
   ok = ruhig · mid = spürbar, aber okay (am nächsten Morgen Nachfrage) · bad = deutlich (belastende Übungen tauschen).
   Gespeichert in sess.check.sym = {region: 'ok'|'mid'|'bad'}; Morgen-Nachfrage in S.meta.sympNext = {region: {d, worse}}. */
const SYM_LV = () => [
  ['ok', $t('ruhig')],
  ['mid', $t('spürbar, aber okay')],
  ['bad', $t('deutlich')]
];
function symRegions() {
  const q = (S.settings.q || {}).pain || {},
    sp = S.settings.symp || {};
  return [...new Set([...Object.keys(q), ...Object.keys(sp)])].filter(r => REGION_TXT[r]);
}
/* Alter Rücken-Verlauf → Stelle „Unterer Rücken“ übernehmen (einmalig) */
function symMigrate() {
  if (S.meta.sympMig) return;
  S.meta.sympMig = 1;
  let had = false;
  Object.values(S.sessions || {}).forEach(s => {
    if (s && s.check && s.check.back !== undefined && s.check.back !== '' && +s.check.back > 0) had = true;
  });
  if (had && !symRegions().includes('lowback')) {
    S.settings.symp = Object.assign({}, S.settings.symp, { lowback: { since: today() } });
  }
  save();
}
/* Stufe einer Stelle in der Einheit; „schlechter am Morgen danach“ zählt wie deutlich */
function symState(s, r) {
  const v = s && s.check && s.check.sym && s.check.sym[r];
  if (v) return v;
  const n = (S.meta.sympNext || {})[r];
  if (n && n.worse && n.d >= addDays(today(), -1)) return 'bad';
  return '';
}
/* Übungen der Einheit, die die Stelle belasten */
const SYM_MUS = { knee: ['q'], quad: ['q'], hip: ['g'], hamstring: ['h'], calf: ['c'], ankle: ['c'], shoulder: ['fd', 'sd'], chest: ['ch'], elbow: ['t', 'bi'], abs: ['ab'] };
function symLoads(ex, r) {
  if ((REGION_AVOID[r] || []).includes(ex)) return true;
  const m = (LIB[ex] || {}).muscles || {};
  return (SYM_MUS[r] || []).some(x => (m[x] || 0) >= 0.75);
}
function symHits(w, k, r) {
  const s = peekSess(w, k);
  return planFor(w, k).filter(spec => {
    const ex = (s && s.swaps && s.swaps[spec.slot]) || S.swaps[spec.slot] || spec.ex;
    return symLoads(ex, r);
  });
}
function symCard(w, k) {
  const regs = symRegions();
  const s = peekSess(w, k);
  const link = '<button class="btn sm fog" data-act="symAdd" type="button">' + $t('Meldet sich heute etwas?') + '</button>';
  if (!regs.length) return '<div class="row" style="justify-content:flex-end">' + link + '</div>';
  const rows = regs
    .map(r => {
      const cur = symState(s, r);
      const okRun = symOkRun(r);
      return (
        '<div class="symr"><b>' +
        esc(REGION_TXT[r]) +
        '</b><div class="symb">' +
        SYM_LV()
          .map(
            ([v, l]) =>
              '<button type="button" class="btn sm ' +
              (cur === v ? 'dark' : 'fog') +
              '" data-act="symSet" data-r="' +
              r +
              '" data-v="' +
              v +
              '" data-w="' +
              w +
              '" data-k="' +
              k +
              '">' +
              l +
              '</button>'
          )
          .join('') +
        '</div>' +
        ((S.settings.symp || {})[r] && okRun >= 3
          ? '<p class="small muted" style="margin:6px 0 0">' +
            $t('Seit 3 Einheiten ruhig.') +
            ' <button class="lnk" data-act="symDrop" data-r="' +
            r +
            '" type="button">' +
            $t('Nicht mehr abfragen') +
            '</button></p>'
          : '') +
        '</div>'
      );
    })
    .join('');
  return (
    '<div class="card"><h2 style="margin-bottom:4px">' +
    $t('Deine gemeldeten Stellen') +
    '</h2><p class="small muted" style="margin:0 0 10px">' +
    $t('Wie fühlt es sich nach dem Aufwärmen an?') +
    '</p>' +
    rows +
    '<div class="row" style="justify-content:flex-end;margin-top:8px">' +
    link +
    '</div></div>'
  );
}
/* Anzahl der letzten Einheiten in Folge mit „ruhig“ */
function symOkRun(r) {
  const list = Object.values(S.sessions || {})
    .filter(s => s && s.check && s.check.sym && s.check.sym[r])
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  let n = 0;
  for (const s of list) {
    if (s.check.sym[r] !== 'ok') break;
    n++;
  }
  return n;
}
function symFlags(w, k) {
  const s = peekSess(w, k);
  let h = '';
  symRegions().forEach(r => {
    const st = symState(s, r);
    if (st === 'bad') {
      const hits = symHits(w, k, r);
      h += note(
        'red',
        '<b>' +
          esc(REGION_TXT[r]) +
          ': ' +
          $t('deutlich spürbar') +
          '</b>. ' +
          (hits.length
            ? $t('Diese Übungen belasten die Stelle, tausch sie heute gegen eine Variante:')
            : $t('Heute nichts erzwingen, Gewicht und Bewegungsumfang so wählen, dass es ruhig bleibt.')) +
          (hits.length
            ? '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">' +
              hits
                .map(
                  spec =>
                    '<button class="btn sm" data-act="swap" data-slot="' +
                    spec.slot +
                    '" type="button">' +
                    esc((LIB[(s && s.swaps && s.swaps[spec.slot]) || S.swaps[spec.slot] || spec.ex] || {}).name || spec.ex) +
                    ' ⇄</button>'
                )
                .join('') +
              '</div>'
            : '') +
          '<p class="small" style="margin:8px 0 0">' +
          $t('Bei starken oder anhaltenden Beschwerden pausieren und ärztlich abklären lassen.') +
          '</p>'
      );
    } else if (st === 'mid') {
      h += note('amber', '<b>' + esc(REGION_TXT[r]) + ':</b> ' + $t('spürbar, aber okay. Trainieren ist in Ordnung, solange es nicht stärker wird. Morgen fragt die App kurz nach.'));
    }
  });
  return h;
}

/* Altes Rücken-Feld und alte Rücken-Ampel abschalten */
lastBack = function () {
  return null;
};
const __sym_flags = flagsHTML;
flagsHTML = function (w, k) {
  const h = __sym_flags(w, k);
  const add = symFlags(w, k);
  return add ? h.replace('<div id="flags" class="stack">', '<div id="flags" class="stack">' + add) : h;
};
hbWrap('viewSession', 'symp', function (__next, key) {
  let h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  const m = String(key || '').match(RE_SESS);
  if (!m || !SESS[m[2]] || isCardio(m[2])) return h;
  symMigrate();
  h = h.replace(/<div class="field"><label for="ckb">[\s\S]*?placeholder="–"><\/div>/, '');
  return h.replace('<div id="flags"', '<div id="symc">' + symCard(+m[1], m[2]) + '</div><div id="flags"');
});

/* Morgen-Nachfrage auf „Heute“: gestern „spürbar, aber okay“ → schlechter? */
function symAsk() {
  const y = addDays(today(), -1),
    nx = S.meta.sympNext || {};
  const out = [];
  Object.values(S.sessions || {}).forEach(s => {
    if (!s || s.date !== y || !s.check || !s.check.sym) return;
    Object.entries(s.check.sym).forEach(([r, v]) => {
      if (v === 'mid' && !(nx[r] && nx[r].d === today()) && REGION_TXT[r]) out.push(r);
    });
  });
  return [...new Set(out)];
}
hbWrap('viewHeute', 'symp', function (__next) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  const ask = symAsk();
  if (!ask.length) return h;
  const card = ask
    .map(
      r =>
        '<div class="card"><p style="margin:0 0 10px"><b>' +
        esc(REGION_TXT[r]) +
        '</b> ' +
        $t('war gestern im Training spürbar. Ist es heute schlechter als gestern?') +
        '</p><div class="row" style="gap:8px"><button class="btn sm fog" data-act="symNext" data-r="' +
        r +
        '" data-v="0" type="button">' +
        $t('Nein, gleich oder besser') +
        '</button><button class="btn sm fog" data-act="symNext" data-r="' +
        r +
        '" data-v="1" type="button">' +
        $t('Ja, schlechter') +
        '</button></div></div>'
    )
    .join('');
  const i = h.indexOf('<div class="stack">');
  return i < 0 ? card + h : h.slice(0, i + 19) + card + h.slice(i + 19);
});

function symSheet() {
  const have = symRegions();
  openSheet(
    sheetHead($t('Was meldet sich?')) +
      '<p class="small muted">' +
      $t('Die Stelle wird ab jetzt beim Check-in abgefragt, bis du sie wieder abwählst.') +
      '</p><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">' +
      Object.keys(REGION_TXT)
        .filter(r => !have.includes(r))
        .map(r => '<button class="btn sm fog" data-act="symPick" data-r="' + r + '" type="button">' + esc(REGION_TXT[r]) + '</button>')
        .join('') +
      '</div>'
  );
}
function symRefresh() {
  const r = sessFromRoute();
  if (!r) return render();
  const c = $('#symc');
  if (c) c.innerHTML = symCard(r.w, r.k);
  const fl = $('#flags');
  if (fl) fl.outerHTML = flagsHTML(r.w, r.k);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'symAdd') return symSheet();
  if (a === 'symPick') {
    S.settings.symp = Object.assign({}, S.settings.symp, { [b.dataset.r]: { since: today() } });
    save();
    closeSheet();
    symRefresh();
    toast(REGION_TXT[b.dataset.r] + ': ' + $t('wird jetzt abgefragt'));
  } else if (a === 'symSet') {
    const s = sess(+b.dataset.w, b.dataset.k);
    s.check = s.check || {};
    s.check.sym = Object.assign({}, s.check.sym);
    if (s.check.sym[b.dataset.r] === b.dataset.v) delete s.check.sym[b.dataset.r];
    else s.check.sym[b.dataset.r] = b.dataset.v;
    if (!s.date) s.date = today();
    save();
    symRefresh();
  } else if (a === 'symDrop') {
    const sp = Object.assign({}, S.settings.symp);
    delete sp[b.dataset.r];
    S.settings.symp = sp;
    save();
    symRefresh();
  } else if (a === 'symNext') {
    S.meta.sympNext = Object.assign({}, S.meta.sympNext, { [b.dataset.r]: { d: today(), worse: b.dataset.v === '1' } });
    save();
    render();
    toast(b.dataset.v === '1' ? $t('Nächste Einheit schont die Stelle') : $t('Danke, weiter wie geplant'));
  }
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.symr{padding:8px 0;border-top:1px solid var(--line,#eee)}.symr:first-child{border-top:0}.symb{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.lnk{background:none;border:0;padding:0;font:inherit;color:var(--brand);text-decoration:underline;cursor:pointer}';
  document.head.appendChild(st);
})();
