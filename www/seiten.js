/* Hybridblock – aufgeräumte Seiten Heute, Essen, Verlauf, Bibliothek (hb-v203 ff., Auftrag 27.12.). Gleiche Regel wie einheit.js und
   training.js: pro Seite eine Hauptsache, der Rest einen Tipp tiefer; unbekannte Karten bleiben sichtbar an ihrem Platz.
   Muss als letzte Seite vor boot.js geladen werden. */
'use strict';
const SE = { notes: false, open: {}, vt: 'body' };
const seWide = () => typeof D7_MQ !== 'undefined' && D7_MQ.matches;
const seView = () => typeof VIEW !== 'undefined' && !!VIEW;
const seRow = (g, lab, sub, on) =>
  '<button type="button" class="tr-row" data-act="seOpen" data-g="' + g + '" aria-expanded="' + !!on + '"><b>' + esc(lab) + '</b><span>' + esc(sub || '') + '</span>' + EH_CHEV + '</button><div class="tr-pan stack" data-g="' + g + '"' + (on ? '' : ' hidden') + '></div>';

/* ---------- Heute: höchstens ein Hinweis, Nebensachen als Zeilen am Ende ---------- */
function seHeute(html) {
  if (seView()) return html;
  const box = ehEl(html);
  const st = box.querySelector('.stack.hm');
  if (!st) return html;
  const notes = [...st.children].filter(c => c.classList.contains('note-card'));
  if (notes.length > 1) {
    const first = notes.find(n => n.querySelector(':scope > .dot.red')) || notes[0];
    const rest = notes.filter(n => n !== first);
    const n = rest.length;
    st.prepend(first);
    first.insertAdjacentHTML(
      'afterend',
      '<button type="button" class="se-more" data-act="seNotes" aria-expanded="' + SE.notes + '">' + (n === 1 ? $t('Noch 1 Hinweis') : $tf('Noch {n} Hinweise', { n })) + EH_CHEV + '</button>'
    );
    let at = first.nextElementSibling;
    rest.forEach(x => {
      x.classList.add('se-note');
      x.hidden = !SE.notes;
      at.after(x);
      at = x;
    });
  }
  const foot = box.querySelector('.se-foot');
  if (foot) box.append(foot);
  return box.innerHTML;
}
hbFilter('viewHeute', 'seiten', seHeute);

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="seNotes"],[data-act="seOpen"],[data-act="seTab"]');
  if (!b) return;
  if (b.dataset.act === 'seTab') return seTab(b.dataset.v);
  const on = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', on);
  if (b.dataset.act === 'seNotes') {
    SE.notes = on;
    document.querySelectorAll('.se-note').forEach(n => (n.hidden = !on));
  } else {
    SE.open[b.dataset.g] = on;
    b.nextElementSibling.hidden = !on;
  }
});
function seTab() {}

/* ---------- Essen: Bilanz, Suche, Mahlzeiten; alles andere darunter ---------- */
function seEssen(html) {
  if (seWide() || seView() || route.arg) return html;
  const box = ehEl(html);
  const st = box.querySelector('.stack');
  const hero = st && st.querySelector(':scope > .nr-hero'),
    search = st && st.querySelector(':scope > .nr-search');
  if (!hero || !search) return html;
  const q = s => [...st.querySelectorAll(':scope > ' + s)];
  /* Rückblick (Kalender) hängt am Datum statt oben im Kopf */
  const cal = box.querySelector('.top a[href="#ernaehrung"]'),
    day = st.querySelector('.daynav .grow'),
    sub = box.querySelector('.top .sub');
  if (cal && day) {
    cal.remove();
    day.innerHTML = '<a class="se-day" href="#ernaehrung" aria-label="' + esc(day.textContent + ', ' + $t('Rückblick')) + '">' + NH_ICON + '<span>' + esc(day.textContent) + '</span></a>';
    if (sub) sub.remove();
  }
  /* Suche und Schnellwahl direkt unter die Makros */
  const mac = st.querySelector(':scope > .nr-macros') || hero;
  mac.after(search, ...q('.nr-quick'));
  /* nach den Mahlzeiten: Wasser, Gewicht, dann der Wochen-Check-in */
  const meals = q('.nr-meal');
  const last = meals[meals.length - 1] || search;
  const ck = q('.note-card').filter(n => n.querySelector('[data-act="checkin"]'));
  last.after(...q('.nr-chips'), ...ck);
  const goals = [...q('.ms-entry'), ...q('#cbcard'), ...q('.nr-det')];
  [...st.children].forEach(c => {
    if (c.querySelector('[data-act="evOpen"]') && !c.matches('.card')) goals.push(c);
  });
  const plan = [...q('.dp-teaser:not([data-dpday])'), ...q('.rb-links')];
  const wrap = document.createElement('div');
  wrap.className = 'tr-groups';
  const add = (g, lab, s, els) => {
    if (!els.length) return;
    wrap.insertAdjacentHTML('beforeend', seRow(g, lab, s, SE.open[g]));
    wrap.lastElementChild.append(...els);
  };
  add('plan', $t('Ernährungsplan und Rezepte'), '', plan);
  add('goals', $t('Ziele und Nährwerte'), '', goals);
  const del = [...st.children].filter(c => c.matches('.btn.block'));
  st.append(wrap, ...del);
  return box.innerHTML;
}
hbFilter('viewEssen', 'seiten', seEssen);
