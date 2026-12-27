/* Hybridblock – aufgeräumte Training-Seite unter 1200 px (hb-v202). Heute zuerst, dann der Rest der Woche; Plan, freies Training und
   Auswertung sind drei Zeilen zum Aufklappen. Seltene Aktionen („Woche abschließen“, Drucken) liegen im „⋯“-Menü der Woche.
   Baut die fertige Seite nur um, löscht nichts: unbekannte Karten anderer Module bleiben sichtbar an ihrem Platz.
   Muss nach allen Modulen geladen werden, die viewTraining erweitern (und nach einheit.js wegen des Menüs). */
'use strict';
const TRV = { open: {}, past: false };
function trHero(card) {
  const unit = a => {
    const m = /^#training\/(.+)$/.exec(a.getAttribute('href') || ''),
      p = m && m[1].match(RE_SESS);
    return p && SESS[p[2]] ? sessProgress(+p[1], p[2]) : null;
  };
  const openIn = d => [...d.querySelectorAll('a.wku')].find(a => { const p = unit(a); return p && !p.done && !p.skipped && !p.off; });
  const tod = card.querySelector('.wkd.tod');
  if (!tod) return '';
  const a = openIn(tod);
  const txt = (el, s) => { const e = el.querySelector(s); return e ? e.textContent : ''; };
  if (a) {
    const p = unit(a), chip = a.querySelector('.md-chip');
    if (chip) chip.remove();
    const h =
      '<div class="tr-now"><span class="tr-k">' + $t('Heute') + '</span><h2>' + esc(txt(a, 'b')) + '</h2><p>' + esc(txt(a, 'small')) + '</p>' +
      (chip ? chip.outerHTML : '') +
      '<a class="btn brand block" href="' + esc(a.getAttribute('href')) + '">' + (p.f ? $t('Weiter trainieren') : $t('Training starten')) + '</a></div>';
    a.remove();
    if (!tod.querySelector('.grow').children.length) tod.remove();
    return h;
  }
  let nx = null, day = '';
  for (let d = tod.nextElementSibling; d && !nx; d = d.nextElementSibling) {
    nx = d.classList.contains('wkd') ? openIn(d) : null;
    if (nx) day = txt(d, '.wkdl b') + ' ' + txt(d, '.wkdl span');
  }
  const did = [...tod.querySelectorAll('a.wku')].some(x => { const p = unit(x); return p && p.done; });
  return (
    '<div class="tr-now"><span class="tr-k">' + $t('Heute') + '</span><h2>' + (did ? $t('Training erledigt') : $t('Kein Training geplant')) + '</h2>' +
    (nx ? '<p>' + $t('Als Nächstes') + ': ' + esc(day) + ' · ' + esc(txt(nx, 'b')) + '</p><a class="btn block" href="' + esc(nx.getAttribute('href')) + '">' + $t('Einheit ansehen') + '</a>' : '') +
    '</div>'
  );
}
function trShape(html) {
  if (typeof D7_MQ !== 'undefined' && D7_MQ.matches) return html;
  if (typeof VIEW !== 'undefined' && VIEW) return html;
  const box = ehEl(html);
  const st = box.querySelector('.stack');
  if (!st) return html;
  const kids = () => [...st.children];
  const w = ui.week || curWeek();
  const wk = kids().find(c => c.classList.contains('wkcard'));
  const groups = { plan: [], free: [], stats: [] };

  /* Gruppen einsammeln */
  const legend = kids().find(c => c.classList.contains('legend'));
  kids().forEach(c => {
    if (c.matches('.card') && c.querySelector('a[href="#plan/me"]')) groups.plan.push(c);
  });
  if (legend && ORDER.length) groups.plan.push(legend);
  if (ORDER.length) {
    const K = kids();
    const a = K.findIndex(c => c.querySelector(':scope > [data-act="woNew"]')),
      b = K.findIndex(c => c.querySelector(':scope > [data-act="newAct"]'));
    if (a >= 0 && b >= a) groups.free = K.slice(a, b + 2);
  }
  const bi = kids().findIndex(c => c.id === 'bodycard');
  if (bi >= 0) {
    let from = bi;
    const K = kids();
    const fEnd = groups.free.length ? K.indexOf(groups.free[groups.free.length - 1]) + 1 : bi;
    if (fEnd > 0 && fEnd < bi) from = fEnd; /* Wochenbericht steht zwischen freiem Training und Muskelkarte */
    groups.stats = K.slice(from).filter(c => !c.querySelector('[data-act="g3Print"]'));
  }
  const mine = [...box.children].find(c => c.querySelector('#cm-mine'));
  if (mine) groups.stats.push(mine);

  /* Woche */
  if (wk) {
    const more = document.createElement('div');
    more.className = 'eh-more';
    more.hidden = true;
    more.dataset.t = $t('Woche ') + w;
    st.querySelectorAll('[data-act="finish"],[data-act="g3Print"]').forEach(b => {
      const row = b.parentElement;
      more.append(b);
      if (row !== st && !row.children.length) row.remove();
    });
    if (more.children.length) {
      wk.querySelector('.meal-h').insertAdjacentHTML('beforeend', '<button type="button" class="eh-dots" data-act="ehTools" aria-label="' + esc($t('Mehr zur Woche')) + '">' + EH_DOTS + '</button>');
      st.append(more);
    }
    wk.querySelectorAll('.tag').forEach(t => {
      if (t.querySelector('.dot.mist') && t.textContent.trim() === $t('offen')) t.remove();
    });
    const past = [...wk.querySelectorAll('.wkd.past')];
    const hero = trHero(wk);
    if (past.length) {
      const n = past.reduce((s, d) => s + d.querySelectorAll('a.wku').length, 0);
      past[0].insertAdjacentHTML(
        'beforebegin',
        '<button type="button" class="tr-past" data-act="tsPast" aria-expanded="' + TRV.past + '"><span>' + $t('Frühere Tage') + (n ? ' · ' + (n === 1 ? $t('1 Eintrag') : $tf('{n} Einträge', { n })) : '') + '</span>' + EH_CHEV + '</button>'
      );
      past.forEach(d => (d.hidden = !TRV.past));
    }
    const weeks = kids().find(c => c.classList.contains('weeks'));
    const fin = kids().find(c => c.querySelector(':scope > [data-act="finishNo"]'));
    if (weeks) weeks.insertAdjacentHTML('afterend', hero);
    if (fin && weeks) weeks.after(fin);
  }

  /* Zeilen zum Aufklappen */
  const dfl = { plan: !!ui.confirmEnd, free: false, stats: !!ORDER.length && (w < curWeek() || weekDone(w)) };
  const lab = {
    plan: [$t('Dein Plan'), $t(S.plan.name || '')],
    free: [$t('Ohne Plan trainieren'), ''],
    stats: [$t('Auswertung'), $t('Muskeln und Volumen')]
  };
  const wrap = document.createElement('div');
  wrap.className = 'tr-groups';
  ['plan', 'free', 'stats'].forEach(g => {
    if (!groups[g].length) return;
    const on = g === 'plan' && ui.confirmEnd ? true : TRV.open[g] === undefined ? dfl[g] : TRV.open[g];
    wrap.insertAdjacentHTML(
      'beforeend',
      '<button type="button" class="tr-row" data-act="tsOpen" data-g="' + g + '" aria-expanded="' + on + '"><b>' + lab[g][0] + '</b><span>' + esc(lab[g][1]) + '</span>' + EH_CHEV + '</button><div class="tr-pan stack" data-g="' + g + '"' + (on ? '' : ' hidden') + '></div>'
    );
    wrap.lastElementChild.append(...groups[g]);
  });
  if (wrap.children.length) st.append(wrap);
  return box.innerHTML;
}
hbFilter('viewTraining', 'training', trShape);
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="tsOpen"],[data-act="tsPast"]');
  if (!b) return;
  const on = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', on);
  if (b.dataset.act === 'tsPast') {
    TRV.past = on;
    document.querySelectorAll('.wkd.past').forEach(d => (d.hidden = !on));
  } else {
    TRV.open[b.dataset.g] = on;
    b.nextElementSibling.hidden = !on;
  }
});
