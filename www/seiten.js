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
  const b = e.target.closest && e.target.closest('[data-act="seNotes"],[data-act="seOpen"],[data-act="seTab"],[data-act="seEx"]');
  if (!b) return;
  if (b.dataset.act === 'seEx') {
    SE.ex = true;
    document.querySelectorAll('.se-ex').forEach(x => (x.hidden = false));
    return b.remove();
  }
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
/* ---------- Verlauf: Reiter Körper · Training · Erholung, Karten ohne Daten fallen weg ---------- */
const SE_VT = () => [
  ['body', $t('Körper')],
  ['train', $t('Training')],
  ['rec', $t('Erholung')]
];
function seTab(v) {
  SE.vt = v;
  document.querySelectorAll('.se-vtb button').forEach(b => {
    b.classList.toggle('on', b.dataset.v === v);
    b.setAttribute('aria-selected', b.dataset.v === v);
  });
  document.querySelectorAll('.se-vt').forEach(p => (p.hidden = p.dataset.vt !== v));
}
function seVerlauf(html) {
  if (seWide()) return html;
  const box = ehEl(html);
  const st = box.querySelector('.stack');
  if (!st || !st.querySelector('.stats')) return html;
  const T = {
    train: ['Kraft (geschätztes 1RM)', 'Alle Übungen', 'Strukturelle Balance', 'Trainingstage', 'Belastung', 'SpoWi-Kennzahlen', 'Wochenbericht'].map(x => $t(x)),
    rec: ['Bereitschaft', 'Schlaf', 'Ruhepuls', 'Schritte'].map(x => $t(x))
  };
  const need = ['Schritte', 'Ruhepuls', 'Schlaf', 'Bereitschaft', 'Belastung'].map(x => $t(x));
  const out = { body: [], train: [], rec: [] };
  [...st.children].forEach(c => {
    const h = c.querySelector('h2') || c.querySelector('b');
    const t = h ? h.textContent.trim() : '';
    if (need.includes(t) && !c.querySelector('.chart')) return c.remove();
    if (t === $t('Kraft (geschätztes 1RM)')) {
      /* nur Übungen mit Kurve; einzelne Werte stehen in „Alle Übungen“ */
      [...c.querySelectorAll('.lbl')].forEach(l => {
        if (!l.parentElement.querySelector('.chart')) l.parentElement.remove();
      });
      if (!c.querySelector('.chart')) return c.remove();
    }
    if (t === $t('Alle Übungen') && !c.querySelector('a,button,[data-act]')) return c.remove();
    if (t === $t('Alle Übungen')) {
      const L = [...c.querySelectorAll('.list > *')];
      if (L.length > 6) {
        L.slice(5).forEach(x => (x.hidden = !SE.ex, x.classList.add('se-ex')));
        if (!SE.ex) c.querySelector('.list').insertAdjacentHTML('beforeend', '<button type="button" class="se-more" data-act="seEx">' + $tf('Alle {n} anzeigen', { n: L.length }) + EH_CHEV + '</button>');
      }
    }
    out[T.train.includes(t) ? 'train' : T.rec.includes(t) ? 'rec' : 'body'].push(c);
  });
  /* Reihenfolge im Reiter wie in der Liste oben */
  ['train', 'rec'].forEach(k => {
    const pos = c => T[k].indexOf((c.querySelector('h2') || c.querySelector('b')).textContent.trim());
    out[k].sort((a, b) => pos(a) - pos(b));
  });
  st.querySelectorAll('.stats .stat').forEach(s => {
    const v = s.querySelector('.v');
    if (v && v.textContent.trim() === '–') s.remove();
  });
  const sub = box.querySelector('.top .sub');
  if (sub) sub.remove();
  const bar = '<div class="seg se-vtb" role="tablist">' + SE_VT().map(([k, l]) => '<button type="button" role="tab" class="' + (SE.vt === k ? 'on' : '') + '" aria-selected="' + (SE.vt === k) + '" data-act="seTab" data-v="' + k + '">' + esc(l) + '</button>').join('') + '</div>';
  st.innerHTML = '';
  st.insertAdjacentHTML('beforeend', bar);
  SE_VT().forEach(([k]) => {
    const p = document.createElement('div');
    p.className = 'se-vt stack';
    p.dataset.vt = k;
    p.hidden = SE.vt !== k;
    p.append(...out[k]);
    if (k === 'rec' && !out[k].length)
      p.innerHTML = '<div class="card"><h2>' + $t('Noch keine Daten') + '</h2><p class="small muted">' + $t('Verbinde deine Uhr, dann siehst du hier Bereitschaft, Schlaf, Ruhepuls und Schritte.') + '</p><a class="btn" href="#mehr" style="margin-top:12px">' + $t('Zu den Einstellungen') + '</a></div>';
    st.append(p);
  });
  return box.innerHTML;
}
hbFilter('viewProgress', 'seiten', seVerlauf);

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

/* ---------- Bibliothek: ein Einstieg statt zwei Karten, Pläne nach Ziel in Reihen zum Wischen ---------- */
function seLib(html) {
  if (ui.libFor || (typeof libTab === 'function' && libTab() !== 'cur')) return html;
  const box = ehEl(html);
  const st = box.querySelector('.stack');
  if (!st) return html;
  const kid = f => [...st.children].find(f);
  const gen = kid(c => c.matches('.card') && c.querySelector('[data-act="genPlan"]')),
    ask = kid(c => c.matches('.card') && c.querySelector('[data-act="libAsk"]'));
  if (gen && ask) {
    const b = gen.querySelector('[data-act="genPlan"]');
    b.className = 'btn';
    b.textContent = $t('Plan erstellen lassen');
    const row = document.createElement('div');
    row.className = 'se-two';
    const a = ask.querySelector('[data-act="libAsk"]');
    a.removeAttribute('style');
    a.textContent = $t('Passenden Plan finden');
    ask.querySelector('p').textContent = $t('Sag der App dein Ziel, deine Erfahrung und wie oft du trainierst.');
    ask.append(row);
    row.append(a, b);
    gen.remove();
  }
  const seg = kid(c => c.querySelector(':scope > [data-act="libGoal"]'));
  const grid = seg && seg.nextElementSibling;
  if (!ui.libGoal && grid && grid.classList.contains('pc-grid')) {
    const by = {};
    [...grid.querySelectorAll('.pc-tile')].forEach(t => {
      const p = LIBRARY[t.dataset.pcv];
      const g = (p && p.goals && p.goals[0]) || 'health';
      (by[g] = by[g] || []).push(t);
    });
    const mine = (S.settings.q || {}).goal;
    const keys = Object.keys(GOALS).filter(g => by[g]).sort((a, b) => (b === mine) - (a === mine));
    const all = Object.values(LIBRARY).filter(p => !p.module && libVisible(p));
    const wrap = document.createElement('div');
    wrap.className = 'se-shelves';
    keys.forEach(g => {
      const n = all.filter(p => p.goals.includes(g)).length;
      wrap.insertAdjacentHTML(
        'beforeend',
        '<div class="se-sh"><h2>' + esc(GOALS[g]) + '</h2><button type="button" class="linkbtn" data-act="libGoal" data-v="' + g + '">' + $tf('Alle {n}', { n }) + '</button></div><div class="se-shelf" tabindex="0" role="group" aria-label="' + esc(GOALS[g]) + '"></div>'
      );
      wrap.lastElementChild.append(...by[g]);
    });
    const head = seg.previousElementSibling;
    if (head && head.classList.contains('section-h')) head.remove();
    seg.remove();
    grid.replaceWith(wrap);
  }
  return box.innerHTML;
}
hbFilter('viewLibrary', 'seiten', seLib);
