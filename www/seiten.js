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
