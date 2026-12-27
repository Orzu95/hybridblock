/* Hybridblock – aufgeräumte Einheit (hb-v201, Wunsch 27.12.: „ich komme mit meiner eigenen App nicht klar“)
   Regel: Auf der Seite steht nur, was man zwischen zwei Sätzen braucht. Alles andere liegt einen Tipp tiefer, nichts fällt weg.
   • Nur die aktuelle Übung (bzw. das ganze Superset) ist offen, die übrigen sind eine Zeile mit Stand „1/3“.
   • Zweitrangige Knöpfe der Module bleiben im DOM (.eh-more, unsichtbar). Das „⋯“-Menü baut daraus eine Liste und löst
     beim Antippen den Originalknopf aus. Neue Module, die einen Knopf an die Übung hängen, landen so von selbst im Menü.
   • Aufwärmen, Check-in und Zeit sind eine Zeile über den Übungen; ein Tipp klappt die jeweilige Karte auf.
   Muss nach allen Modulen geladen werden, die exCard, freeExCard, viewSession oder viewFree erweitern. */
'use strict';
const EH = { key: null, open: null, pan: null, end: false };
const EH_SVG = d => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const EH_DOTS = EH_SVG('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>');
const EH_CHEV = EH_SVG('<path d="M6 9l6 6 6-6"/>');
const EH_OK = EH_SVG('<path d="M5 12.5l4.5 4.5L19 7.5"/>');

function ehEl(html) {
  const t = document.createElement('div');
  t.innerHTML = html;
  return t;
}

/* ---------- Übungskarte ---------- */
function ehCard(html) {
  const box = ehEl(html);
  const ex = box.querySelector('.ex');
  const sets = ex && [...ex.children].find(c => c.classList.contains('sets'));
  if (!sets) return html;
  const head = ex.querySelector('.ex-h');
  const nm = head.querySelector('.nm');
  const spec = head.querySelector('.spec b');
  const more = document.createElement('div');
  more.className = 'eh-more';
  more.hidden = true;

  /* sichtbar bleiben: Name, Vorgabe, Vorschlag, letztes Mal, Stillstand, Ersatz „Besetzt?“, Sätze */
  head.querySelectorAll('.histbtn,.prio,.note,:scope > .btn').forEach(b => more.append(b));
  [...ex.children].forEach(c => {
    if (c === head || c === sets || c.matches('.ss-h,.sugg,.hint,.g1bk')) return;
    if (c.matches('.next') && (c.hasAttribute('style') || sets.querySelector('.set.done'))) return;
    more.append(c);
  });
  /* „Erste Einheit …“ steht bei jeder neuen Übung gleich da: nur zeigen, bis der erste Satz erledigt ist */
  const sg = ex.querySelector('.sugg.first');
  if (sg && sets.querySelector('.set.done')) more.append(sg);

  head.insertAdjacentHTML('beforeend', '<button class="eh-dots" type="button" data-act="ehMenu" aria-label="' + esc($t('Mehr zur Übung')) + '">' + EH_DOTS + '</button>');
  const inp = more.querySelector('.exnote');
  if (inp && inp.value) head.insertAdjacentHTML('afterend', '<button class="eh-note" type="button" data-act="ehMenu">' + esc(inp.value) + '</button>');
  const sup = nm.querySelector('.sup');
  ex.insertAdjacentHTML(
    'afterbegin',
    '<button class="eh-row" type="button" data-act="ehOpen" aria-expanded="false"><span class="eh-n">' +
      (sup ? sup.outerHTML : '') +
      esc(nm.textContent.slice(sup ? sup.textContent.length : 0)) +
      '</span><span class="eh-s">' +
      esc(spec ? spec.textContent : '') +
      '</span><span class="eh-st"></span></button>'
  );
  if (more.querySelector('[data-act="addSet"],[data-act="freeAddSet"]'))
    sets.insertAdjacentHTML('afterend', '<button class="eh-add" type="button" data-act="ehAdd">' + $t('+ Satz') + '</button>');
  ex.append(more);
  queueMicrotask(ehSync);
  return box.innerHTML;
}
hbFilter('exCard', 'einheit', ehCard);
hbFilter('freeExCard', 'einheit', ehCard);

/* ---------- Welche Übung ist offen? ---------- */
const ehDone = c => {
  const r = [...c.querySelectorAll('.set')];
  return r.length > 0 && r.every(x => x.classList.contains('done'));
};
function ehGroups() {
  const out = [];
  let inSs = false;
  document.querySelectorAll('#view .ex').forEach(c => {
    if (!c.querySelector(':scope > .eh-row')) return;
    const m = c.classList.contains('ss-m');
    if (m && inSs && !c.classList.contains('ss-first')) out[out.length - 1].push(c);
    else out.push([c]);
    inSs = m && !c.classList.contains('ss-last');
  });
  return out;
}
const ehKey = () => route.name + '/' + (route.arg || '');
function ehSync() {
  const gs = ehGroups();
  document.body.classList.toggle('eh-on', gs.length > 0);
  if (!gs.length) return;
  if (EH.key !== ehKey()) Object.assign(EH, { key: ehKey(), open: null, pan: null, end: false });
  const cur = gs.find(g => g.some(c => c.id === EH.open)) || gs.find(g => !g.every(ehDone)) || null;
  if (cur && !EH.open) EH.open = cur[0].id;
  gs.forEach(g =>
    g.forEach(c => {
      const on = g === cur,
        rows = c.querySelectorAll('.set'),
        n = c.querySelectorAll('.set.done').length,
        all = ehDone(c);
      c.classList.toggle('eh-closed', !on);
      c.classList.toggle('eh-ok', all);
      const row = c.querySelector(':scope > .eh-row');
      row.setAttribute('aria-expanded', on ? 'true' : 'false');
      const st = row.querySelector('.eh-st');
      const txt = all ? EH_OK + '<span class="eh-sr">' + esc($t('erledigt')) + '</span>' : n ? n + '/' + rows.length : EH_CHEV;
      if (st.dataset.v !== txt) {
        st.dataset.v = txt;
        st.innerHTML = txt;
      }
    })
  );
  const end = document.getElementById('endcard');
  const eb = document.querySelector('[data-act="ehEnd"]');
  if (end && eb) {
    const show = EH.end || gs.every(g => g.every(ehDone));
    end.hidden = !show;
    eb.hidden = show;
  }
}
/* nächste offene Übung nach dieser, sonst die erste offene */
function ehNext(card) {
  const gs = ehGroups();
  const i = gs.findIndex(g => g.includes(card));
  if (i < 0 || !gs[i].every(ehDone)) return;
  const nx = gs.slice(i + 1).concat(gs.slice(0, i)).find(g => !g.every(ehDone));
  EH.open = nx ? nx[0].id : 'x';
}
hbWrap('render', 'einheit', function (__next) {
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  ehSync();
  return r;
});

/* ---------- Seite: Vorbereitung in einer Zeile ---------- */
function ehPrep(html, free) {
  const box = ehEl(html);
  const st = box.querySelector('.stack');
  if (!st || !st.querySelector('.eh-row')) return html;
  /* „Beine, Druck, Zug“ aus der Überschrift in die Unterzeile, damit der Kopf eine Zeile bleibt */
  const h1 = box.querySelector('.top h1');
  const rest = h1 && [...h1.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
  if (rest && rest.length && h1.querySelector('.t-ember')) {
    const t = rest.map(n => n.textContent.trim()).join(' ');
    rest.forEach(n => n.remove());
    const sub = box.querySelector('.top .sub');
    if (sub) sub.insertAdjacentHTML('afterbegin', esc(t) + '<br>');
  }
  const kid = f => [...st.children].find(f);
  if (EH.key !== ehKey()) {
    Object.assign(EH, { key: ehKey(), open: null, pan: null, end: false });
    /* eingetragene Einschränkung noch nicht beantwortet: Abfrage sofort zeigen, sie steuert die Vorschläge */
    if ([...st.querySelectorAll('#symc .symr')].some(r => !r.querySelector('.btn.dark'))) EH.pan = 'ck';
  }
  const pans = [];
  const add = (id, el, label, sub, ok) => {
    if (!el) return;
    const p = document.createElement('div');
    p.className = 'eh-pan';
    p.dataset.pan = id;
    p.hidden = EH.pan !== id;
    p.append(el);
    pans.push({ id, p, label, sub, ok });
  };
  const wu = kid(c => c.classList.contains('wu-card'));
  const lab = wu && wu.querySelector('.wu-lab');
  add('wu', wu, $t('Aufwärmen'), lab ? (lab.textContent.split('·')[1] || '').trim() : '', wu && wu.classList.contains('done'));
  if (free) add('info', kid(c => c.querySelector('#a-type')), $t('Angaben'), $t('Dauer, Puls, RPE'));
  else {
    const ck = kid(c => c.querySelector('#sdate'));
    const rhr = ck && ck.querySelector('#ckr'),
      sl = ck && ck.querySelector('#cks option[selected]');
    add('ck', ck, $t('Check-in'), '', !!((rhr && rhr.value) || (sl && sl.value)));
    const sy = kid(c => c.id === 'symc');
    if (sy && ck) ck.after(sy);
    const z = kid(c => c.id === 'zcard');
    const zt = z && z.querySelector('.num');
    add('z', z, $t('Zeit'), zt ? zt.textContent : '');
  }
  /* freies Krafttraining: nur ein Abschluss. „Fertig – speichern“ erst, wenn nach „Training beenden“ noch die Dauer fehlt */
  const gf = free && st.querySelector('[data-act="gymFinish"]'),
    ad = free && st.querySelector('[data-act="actDone"]');
  if (gf && ad) {
    const act = S.activities.find(x => x.id === ad.dataset.aid);
    if (act && act.done) gf.remove();
    else if (act && !act.fin && !act.coachFor) ad.remove();
  }
  const more = document.createElement('div');
  more.className = 'eh-more';
  more.hidden = true;
  if (!free)
    st.querySelectorAll('[data-act="ordOpen"],[data-act="wbLinkOpen"],:scope > [data-act="skip"],:scope > [data-act="chatSess"]').forEach(b => {
      const row = b.parentElement;
      more.append(b);
      if (row !== st && !row.children.length) row.remove();
    });
  const bar = document.createElement('div');
  bar.className = 'eh-prep';
  bar.innerHTML =
    pans
      .map(
        x =>
          '<button type="button" class="eh-chip' +
          (EH.pan === x.id ? ' on' : '') +
          (x.ok ? ' ok' : '') +
          '" data-act="ehPan" data-pan="' +
          x.id +
          '" aria-expanded="' +
          (EH.pan === x.id) +
          '"><b>' +
          x.label +
          '</b>' +
          (x.ok ? EH_OK : x.sub ? '<span>' + esc(x.sub) + '</span>' : '') +
          '</button>'
      )
      .join('') +
    (more.children.length ? '<button type="button" class="eh-dots" data-act="ehTools" aria-label="' + esc($t('Mehr zur Einheit')) + '">' + EH_DOTS + '</button>' : '');
  st.prepend(bar, ...pans.map(x => x.p), more);
  const end = st.querySelector('#endcard');
  if (end) end.insertAdjacentHTML('beforebegin', '<button class="btn block" type="button" data-act="ehEnd">' + $t('Einheit beenden') + '</button>');
  return box.innerHTML;
}
hbFilter('viewSession', 'einheit', (h, key) => (RE_SESS.test(String(key || '')) ? ehPrep(h, false) : h));
hbFilter('viewFree', 'einheit', h => ehPrep(h, true));

/* ---------- „⋯“-Menü ---------- */
const EH_ORD = ['swap', 'exHist', 'wkOmitOpen', 'ssOpen', 'plates', 'g2Pg', 'g3Stack', 'cmForm', 'exEq', 'remSet', 'freeRemSet', 'ssDelExtra', 'freeDelEx', 'ordOpen'];
const EH_TXT = () => ({ swap: $t('Andere Übung nehmen'), wkOmitOpen: $t('Heute auslassen'), remSet: $t('Letzten Satz entfernen'), freeRemSet: $t('Letzten Satz entfernen') });
function ehSheet(title, more, owner) {
  const btns = [...more.querySelectorAll('button[data-act]')].filter(b => !/^(addSet|freeAddSet|glOpen)$/.test(b.dataset.act) && !b.closest('details'));
  const pos = b => (EH_ORD.indexOf(b.dataset.act) + 1 || 99);
  btns.sort((a, b) => pos(a) - pos(b));
  const T = EH_TXT();
  const inp = more.querySelector('.exnote');
  const info = [...more.querySelectorAll('.cue ul,.note,.next,.g3hr,.sugg')];
  openSheet(
    sheetHead(esc(title)) +
      (inp
        ? '<label class="eh-lab" for="eh-ni">' + $t('Deine Notiz') + '</label><input id="eh-ni" class="inp" type="text" value="' + esc(inp.value) + '" placeholder="' + esc(inp.placeholder) + '">'
        : '') +
      '<div class="eh-menu">' +
      btns.map((b, i) => '<button type="button" data-act="ehDo" data-i="' + i + '">' + esc(T[b.dataset.act] || b.textContent.replace(/^[^\p{L}\d]+/u, '').trim()) + '</button>').join('') +
      '</div>' +
      (info.length ? '<div class="eh-info">' + info.map(x => (x.tagName === 'UL' ? '<b>' + $t('Technik') + '</b>' + x.outerHTML : '<p>' + x.innerHTML + '</p>')).join('') + '</div>' : '')
  );
  EH.btns = btns;
  const ni = document.getElementById('eh-ni');
  if (ni)
    ni.addEventListener('input', () => {
      inp.value = ni.value;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      let n = owner.querySelector(':scope > .eh-note');
      if (!ni.value) return n && n.remove();
      if (!n) {
        owner.querySelector('.ex-h').insertAdjacentHTML('afterend', '<button class="eh-note" type="button" data-act="ehMenu"></button>');
        n = owner.querySelector(':scope > .eh-note');
      }
      n.textContent = ni.value;
    });
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act]');
  if (!b) return;
  const card = b.closest('.ex');
  switch (b.dataset.act) {
    case 'done':
      if (card) {
        ehNext(card);
        ehSync();
        /* alles erledigt: direkt zum Abschluss */
        const end = document.getElementById('endcard');
        if (EH.open === 'x' && end) setTimeout(() => end.scrollIntoView({ block: 'center', behavior: 'smooth' }), 400);
      }
      break;
    case 'ehOpen':
      EH.open = card.id;
      ehSync();
      card.scrollIntoView({ block: 'nearest' });
      (card.querySelector('.exlink') || card).focus({ preventScroll: true });
      break;
    case 'ehMenu':
      ehSheet(card.querySelector('.eh-n').textContent, card.querySelector('.eh-more'), card);
      break;
    case 'ehTools':
      {
        const m = document.querySelector('#view .stack > .eh-more');
        ehSheet(m.dataset.t || $t('Einheit'), m);
      }
      break;
    case 'ehDo': {
      const t = EH.btns && EH.btns[+b.dataset.i];
      closeSheet();
      if (t) t.click();
      break;
    }
    case 'ehAdd':
      card.querySelector('.eh-more [data-act="addSet"],.eh-more [data-act="freeAddSet"]').click();
      break;
    case 'ehPan':
      EH.pan = EH.pan === b.dataset.pan ? null : b.dataset.pan;
      document.querySelectorAll('.eh-pan').forEach(p => (p.hidden = p.dataset.pan !== EH.pan));
      document.querySelectorAll('.eh-chip').forEach(c => {
        const on = c.dataset.pan === EH.pan;
        c.classList.toggle('on', on);
        c.setAttribute('aria-expanded', on);
      });
      break;
    case 'ehEnd':
      EH.end = true;
      ehSync();
      document.getElementById('endcard').scrollIntoView({ block: 'center', behavior: 'smooth' });
      break;
  }
});
