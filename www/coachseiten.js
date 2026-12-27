/* Hybridblock – aufgeräumter Coach-Bereich (hb-v208, Auftrag 27.12.). Gleiche Regel wie seiten.js: Hauptsache oben, der Rest einen Tipp
   tiefer, unbekannte Karten bleiben sichtbar. Team und Plan-Editor je Breite in eigener Anordnung (Desktop seit hb-v209: Filter in einer Zeile,
   Einheiten im Raster, Einstellungen rechts); Athletenansicht unter 1200 px (darüber Cockpit); Profil, Vorlagen und die Leiste oben überall.
   Muss nach allen Modulen geladen werden, die viewAdmin oder viewPlan erweitern. */
'use strict';
const CS = { uid: null, tab: 'ueber', pe: null, sess: {}, row: {}, n: 0, all: false };
try {
  CS.all = localStorage.getItem('hb_pefull') === '1';
} catch (e) {}
const csCard = h => (h.querySelector('h2') || {}).textContent || '';
const csGo = (href, lab, sub) => '<a class="tr-row go" href="' + href + '"><b>' + esc(lab) + '</b><span>' + esc(sub || '') + '</span>' + EH_CHEV + '</a>';
/* Karten als aufklappbare Zeile an wrap anhängen */
function csFold(wrap, g, lab, sub, els, on) {
  els = els.filter(Boolean);
  if (!els.length) return;
  wrap.insertAdjacentHTML('beforeend', seRow(g, lab, sub, SE.open[g] === undefined ? on : SE.open[g]));
  /* Überschrift steht schon in der Zeile */
  els.forEach(e => {
    const t = e.querySelector('h2');
    if (t && t.textContent.trim() === lab) t.classList.add('cs-dup');
  });
  wrap.lastElementChild.append(...els);
}
const csWrap = () => {
  const w = document.createElement('div');
  w.className = 'tr-groups';
  return w;
};

/* ---------- Leiste oben: entweder Umschalter (Hauptseiten) oder „Coaching · wen betreue ich gerade“, nie beides ---------- */
{
  const _vb = viewBar;
  viewBar = function () {
    const h = _vb.apply(this, arguments);
    if (h.indexOf('class="ctxbar"') < 0) return h;
    const box = ehEl(h);
    const c = box.querySelector('.ctxbar'),
      m = box.querySelector('.modebar');
    if (c.querySelector('.ctx-t')) m && m.remove();
    else if (m) c.remove();
    return box.innerHTML;
  };
}

/* ---------- Team (Handy) ---------- */
function csTeam(html) {
  const box = ehEl(html);
  const st = box.querySelector('.stack'),
    body = box.querySelector('#dash-body');
  const all = ADMIN.clients || [];
  if (!st || !body || !all.length) return html;
  const back = box.querySelector(':scope > .back');
  if (back) back.remove();
  const row = [...st.children].find(c => c.querySelector(':scope > [data-act="inviteNew"]'));
  const take = s => {
    const e = row && row.querySelector(s);
    if (e) e.remove();
    return e;
  };
  const chk = take('a[href="#admin/pruefen"]'),
    prof = take('a[href="#admin/profil"]'),
    inv = take('[data-act="inviteNew"]'),
    rel = take('[data-act="adminReload"]');
  if (row) row.remove();
  const nChk = chk && chk.querySelector('.cnt') ? chk.querySelector('.cnt').textContent : '';
  const onb = st.querySelector(':scope > .co-onb');
  const exp = st.querySelector('#cxexp');
  /* Suche erst, wenn die Liste nicht mehr auf einen Blick passt */
  const q = st.querySelector('.on-white');
  if (q && all.length < 7 && !ui.dashQ) q.hidden = true;
  if (nChk) st.prepend(ehEl('<a class="cs-chk" href="#admin/pruefen"><b>' + esc(nChk === '1' ? $t('1 Eintrag zu prüfen') : $tf('{n} Einträge zu prüfen', { n: nChk })) + '</b>' + EH_CHEV + '</a>').firstChild);

  /* Filter-Kacheln → Zeile mit Knöpfen, nur was vorkommt */
  const tiles = body.querySelector('.dash-tiles');
  const kids = [...body.children];
  const head = tiles && tiles.previousElementSibling;
  if (tiles) {
    const seg = document.createElement('div');
    seg.className = 'cs-chips';
    seg.innerHTML = '<button type="button" class="' + (ui.dashF ? '' : 'on') + '" data-act="dashF" data-v="">' + $t('Alle') + ' ' + all.length + '</button>';
    tiles.querySelectorAll('.dtile').forEach(t => {
      const n = t.querySelector('b').textContent,
        on = t.classList.contains('on');
      if (n === '0' && !on) return;
      t.className = on ? 'on' : '';
      t.textContent = t.querySelector('span').textContent + ' ' + n;
      seg.append(t);
    });
    tiles.replaceWith(seg);
    if (head && head.classList.contains('section-h')) head.remove();
  }
  const modes = kids.find(c => c.querySelector(':scope > [data-act="dashMode"]')),
    sort = kids.find(c => c.querySelector(':scope > [data-act="dashSort"]'));
  const li = body.querySelector('.dash-li');
  const list = li && li.closest('.card');
  const dots = list && list.nextElementSibling && list.nextElementSibling.matches('p.small') ? list.nextElementSibling : null;
  if (list) list.classList.add('cs-list');
  const w = csWrap();
  w.classList.add('cs-foot');
  const opt = [];
  if (modes) opt.push(modes);
  if (sort) opt.push(sort);
  if (rel) {
    rel.className = 'btn';
    rel.textContent = $t('Neu laden');
    opt.push(rel);
  }
  const sel = sort && sort.querySelector('option[selected]');
  csFold(w, 'cs-sort', $t('Sortieren und filtern'), sel ? sel.textContent : '', opt, !!ui.dashMode);
  /* gemeinsame Trainings: Überschrift bis zur nächsten Baustein-Grenze */
  const heads = kids.filter(c => c.isConnected !== undefined && c.classList.contains('section-h') && c !== head);
  heads.forEach(h => {
    const els = [];
    let n = h.nextElementSibling;
    while (n && !n.classList.contains('section-h') && n !== list && !n.matches('.cs-chips,.card:not(.flush)') && n !== modes && n !== sort) {
      els.push(n);
      n = n.nextElementSibling;
    }
    const t = csCard(h);
    const cnt = els.reduce((s, e) => s + e.querySelectorAll('.li').length, 0);
    const acts = [...h.children].filter(x => x.tagName !== 'H2');
    h.remove();
    csFold(w, 'cs-' + t, t, cnt ? String(cnt) : '', els.concat(acts), false);
  });
  if (onb) {
    const s = onb.querySelector('.small.muted');
    csFold(w, 'cs-onb', $t('Erste Schritte als Coach'), s ? s.textContent : '', [onb], false);
  }
  if (!nChk && chk) w.insertAdjacentHTML('beforeend', csGo('#admin/pruefen', $t('Prüfen'), $t('nichts offen')));
  if (prof) w.insertAdjacentHTML('beforeend', csGo('#admin/profil', $t('Coaching-Profil'), $t('Auftritt, Videos, Nachrichten')));
  [...body.children].forEach(c => {
    if (c.matches('.card') && c !== list && c.querySelector('input[type=checkbox]') && csCard(c)) csFold(w, 'cs-' + csCard(c), csCard(c), '', [c], false);
  });
  if (exp) csFold(w, 'cs-exp', csCard(exp), '', [exp], false);
  w.insertAdjacentHTML('beforeend', csGo('#plan/me', $t('Mein Plan'), ''));
  if (inv) {
    inv.className = 'btn block';
    (list || body.lastElementChild).after(inv);
  }
  if (dots) dots.remove();
  body.append(w);
  return box.innerHTML;
}
/* ---------- Team (Desktop): Suche, Betreuungsart und Filter in zwei Zeilen, Nebensachen unter der Tabelle zum Aufklappen ---------- */
function csTeamDesk(html) {
  const box = ehEl(html);
  const main = box.querySelector('.tt-main'),
    body = box.querySelector('#dash-body');
  if (!main || !body || !(ADMIN.clients || []).length) return html;
  const seg = body.querySelector(':scope > .row > .seg'),
    q = main.querySelector('#dash-q');
  if (seg && q) {
    const row = seg.parentElement;
    q.before(seg);
    if (!row.querySelector('button')) row.remove();
  }
  const w = csWrap();
  /* Karten unter der Tabelle: .tt-extra (Einladungen, Termine, Benachrichtigungen, Erste Schritte) und Export */
  const ex = main.querySelector('.tt-extra');
  const add = (el, open) => {
    const h = el.querySelector('h2');
    if (!h) return;
    const lab = h.textContent.trim();
    const n = el.classList.contains('co-onb') ? (el.querySelector('.small.muted') || {}).textContent : el.querySelectorAll('.li').length || '';
    csFold(w, 'cs-' + lab, lab, String(n || ''), [el], open);
  };
  main.querySelectorAll('.co-onb').forEach(c => add(c, false));
  if (ex) {
    [...ex.children].forEach(c => {
      const heads = c.classList.contains('stack') ? c.querySelectorAll(':scope > .card, :scope > .section-h') : [];
      if (heads.length === 1 && heads[0].classList.contains('card')) add(heads[0], false);
      else add(c, false);
    });
    if (![...ex.children].some(c => c.textContent.trim())) ex.remove();
  }
  box.querySelectorAll('#cxexp').forEach(c => !w.contains(c) && add(c, false));
  const leg = body.querySelector(':scope > p.small'),
    tip = [...main.children].filter(c => c.matches('p.small'));
  if (leg) csFold(w, 'cs-leg', $t('Erklärung zur Tabelle'), '', [leg, ...tip], false);
  main.append(w);
  return box.innerHTML;
}
/* Zeile: ein Tipp öffnet den Athleten, daneben nur der Chat. Plan und Check-in liegen in der Athletenansicht */
dashRow = (function (_row) {
  return function (c) {
    if (typeof ttOn === 'function' && ttOn()) return _row(c);
    const s = c.summary || {},
      f = dashFlags(c),
      qp = quotaOf(s),
      m = athMode(c.id);
    const why = ['plan', 'warn', 'checkin', 'msg', 'inactive'].concat(Object.keys(f)).filter((k, i, a) => f[k] && a.indexOf(k) === i).map(k => f[k]);
    const meta = [s.week ? $t('Woche ') + s.week + (s.nw ? '/' + s.nw : '') : $t('noch nicht gestartet'), qp != null ? $tf('Umsetzung {p} %', { p: qp }) : '', m ? $t(ATH_MODE[m]) : ''].filter(Boolean);
    return (
      '<div class="li dash-li"><a class="cs-a" href="#admin/' + esc(c.id) + '"><span class="badge gym">' + esc(cname(c).slice(0, 1).toUpperCase()) + '</span><span class="grow"><b>' + esc(cname(c)) + '</b>' +
      (why.length ? '<span class="cs-why">' + esc(why.join(' · ')) + '</span>' : '') +
      '<small>' + esc(meta.join(' · ')) + '</small></span></a><a class="cs-ic" href="#chat/' + esc(c.id) + '" aria-label="' + esc($tf('Chat mit {n}', { n: cname(c) })) + '">' + ICON.chat + '</a></div>'
    );
  };
})(dashRow);

/* ---------- Athletenansicht (unter 1200 px): Reiter statt 10 Karten untereinander ---------- */
const CS_TABS = () => [
  ['ueber', $t('Überblick')],
  ['plan', $t('Plan')],
  ['check', $t('Check-ins')],
  ['note', $t('Notizen')]
];
function csTab(v) {
  CS.tab = v;
  document.querySelectorAll('.cs-tabs button').forEach(b => {
    b.classList.toggle('on', b.dataset.v === v);
    b.setAttribute('aria-selected', b.dataset.v === v);
  });
  document.querySelectorAll('.cs-pan').forEach(p => (p.hidden = p.dataset.v !== v));
}
function csAthlete(html, uid) {
  const c = ckClient(uid);
  const box = ehEl(html);
  const st = box.querySelector('.stack');
  if (!c || !st || !st.querySelector('.stats')) return html;
  const s = c.summary || {};
  const out = { ueber: [], plan: [], check: [], note: [], foot: [], top: [] };
  [...st.children].forEach(e => {
    if (e.classList.contains('note-card') || e.classList.contains('reqopen')) return out.top.push(e);
    const k = ckSlot(e);
    if (k === 'drop') return e.remove();
    if (k === 'prog' && e.querySelector('[data-act="viewAs"]')) {
      const w = csWrap();
      e.querySelectorAll('[data-act="viewAs"]').forEach(b => {
        const t = b.textContent.trim();
        b.className = 'tr-row go';
        b.innerHTML = '<b>' + esc($tf('{t} ansehen', { t })) + '</b><span></span>' + EH_CHEV;
        w.append(b);
      });
      return out.foot.unshift(w);
    }
    if (k === 'left0' || k === 'left3') return out.acct ? out.acct.push(e) : (out.acct = [e]);
    out[{ left1: 'ueber', left2: 'note', prog: 'ueber', appt: 'plan' }[k] || k].push(e);
  });
  /* Kennzahlen zuerst */
  out.ueber.sort((a, b) => b.classList.contains('stats') - a.classList.contains('stats'));
  const sub = box.querySelector('.top .sub');
  if (sub) sub.textContent = [s.plan ? $t(s.plan) : $t('Noch kein Plan'), s.week ? $t('Woche ') + s.week + (s.nw ? '/' + s.nw : '') : '', $t('Sync ') + ago(c.updated_at)].filter(Boolean).join(' · ');
  const f = dashFlags(c);
  const why = Object.keys(f).map(k => f[k]);
  st.innerHTML =
    (why.length ? '<p class="cs-whyline">' + esc(why.join(' · ')) + '</p>' : '') +
    '<div class="cs-two"><a class="btn brand" href="#chat/' + esc(uid) + '">' + $t('Chat') + '</a><a class="btn" href="#plan/' + esc(uid) + '">' + $t('Plan bearbeiten') + '</a></div>';
  st.append(...out.top);
  st.insertAdjacentHTML(
    'beforeend',
    '<div class="seg cs-tabs" role="tablist">' + CS_TABS().map(([k, l]) => '<button type="button" role="tab" class="' + (CS.tab === k ? 'on' : '') + '" aria-selected="' + (CS.tab === k) + '" data-act="csTab" data-v="' + k + '">' + esc(l) + '</button>').join('') + '</div>'
  );
  CS_TABS().forEach(([k]) => {
    const p = document.createElement('div');
    p.className = 'cs-pan stack';
    p.dataset.v = k;
    p.hidden = CS.tab !== k;
    p.append(...out[k]);
    if (k === 'ueber') {
      p.append(...out.foot);
      if (out.acct) {
        const w = out.foot[0] && out.foot[0].classList.contains('tr-groups') ? out.foot[0] : csWrap();
        csFold(w, 'cs-acct', $t('Betreuung und Konto'), '', out.acct, false);
        if (!w.isConnected && !w.parentElement) p.append(w);
      }
    }
    if (!p.children.length) p.innerHTML = '<p class="muted">' + $t('Hier gibt es gerade nichts.') + '</p>';
    st.append(p);
  });
  return box.innerHTML;
}

/* ---------- Coaching-Profil: Abschnitte zum Aufklappen ---------- */
function csProfil(html) {
  const box = ehEl(html);
  const st = box.querySelector('.stack');
  if (!st) return html;
  const w = csWrap();
  [...st.children].forEach((c, i) => {
    if (!c.matches('.card') || !csCard(c)) return;
    csFold(w, c.querySelector('#cc-a-welcome') ? 'cs-p-auto' : 'cs-p' + i, csCard(c), '', [c], i === 0);
  });
  if (w.children.length) st.prepend(w);
  return box.innerHTML;
}

/* ---------- Vorlagen: Zuweisen und Bearbeiten sichtbar, Rest im „⋯“-Menü ---------- */
function csVorlagen(html) {
  const box = ehEl(html);
  box.querySelectorAll('.card').forEach(c => {
    const a = c.querySelector('[data-act="tplAssign"]');
    if (!a) return;
    const id = a.dataset.id;
    const more = document.createElement('div');
    more.className = 'eh-more';
    more.hidden = true;
    ['tplFolder', 'tplDup', 'tplMe', 'tplDel'].forEach(k => {
      const b = c.querySelector('[data-act="' + k + '"]');
      /* Rückfrage „Wirklich …?“ muss sichtbar bleiben */
      if (b && !(k === 'tplMe' && ui.confirmTplMe === id) && !(k === 'tplDel' && ui.confirmTpl === id)) more.append(b);
    });
    if (more.children.length) a.parentElement.insertAdjacentHTML('beforeend', '<button type="button" class="eh-dots" data-act="csMenu" aria-label="' + esc($t('Mehr zur Vorlage')) + '">' + EH_DOTS + '</button>');
    c.append(more);
  });
  return box.innerHTML;
}

hbWrap('viewAdmin', 'coachseiten', function (__next, arg) {
  const adm = typeof isAdmin === 'function' && isAdmin() && !(typeof VIEW !== 'undefined' && VIEW);
  const ath = adm && arg && !['vorlagen', 'profil', 'pruefen'].includes(arg);
  if (ath && CS.uid !== arg) {
    /* neue Antwort im Fragebogen: direkt dorthin, denn das Öffnen der Seite markiert sie als gesehen */
    const c = ckClient(arg),
      cf = c && c.summary && c.summary.cf,
      last = cf && cf.hist && cf.hist[0] && cf.hist[0].d;
    CS.uid = arg;
    CS.tab = last && (S.settings.seenCf || {})[arg] !== last ? 'check' : 'ueber';
  }
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (!adm) return h;
  try {
    if (!arg) return ttOn() ? csTeamDesk(h) : csTeam(h);
    if (arg === 'vorlagen') return csVorlagen(h);
    if (arg === 'profil') return csProfil(h);
    if (ath && !ckOn()) return csAthlete(h, arg);
  } catch (e) {
    logErr('coachseiten', e);
  }
  return h;
});
/* andere Seite: beim nächsten Öffnen wieder mit dem passenden Reiter beginnen */
window.addEventListener('hashchange', () => {
  if (route.name !== 'admin' || route.arg !== CS.uid) CS.uid = null;
});

/* ---------- Plan-Editor: Einheiten zuerst, jede Übung eine Zeile. Unter 1200 px ist auch jede Einheit eine Zeile, darüber (planwide.js) klappt
   der Knopf „⋯“ neben dem Titel Verschieben, Löschen, Entwurf und Untertitel auf ---------- */
const csSum = r => {
  const v = k => {
    const i = r.querySelector('[data-pe="' + k + '"]');
    return i ? i.value : '';
  };
  return [v('sets') && v('reps') ? v('sets') + ' × ' + v('reps') : '', v('rpe') ? $t('RPE') + ' ' + v('rpe') : ''].filter(Boolean).join(' · ');
};
function csPlan(html) {
  const wide = typeof pwOn === 'function' && pwOn();
  const box = ehEl(html);
  const st = [...box.children].find(c => c.classList.contains('stack'));
  const ses = st ? [...st.children].filter(c => c.classList.contains('pe-sess')) : [];
  if (!st || !PE.draft) return html;
  if (CS.pe !== PE.uid) Object.assign(CS, { pe: PE.uid, sess: {}, row: {}, n: ses.length });
  if (ses.length > CS.n) CS.sess = { [ses.length - 1]: true };
  CS.n = ses.length;
  ses.forEach((c, i) => {
    const on = !!CS.sess[i];
    const t = c.querySelector('.pe-title');
    const rows = [...c.querySelectorAll('.pe-row')];
    const badge = c.querySelector('.pe-tr .badge');
    const body = document.createElement('div');
    body.className = 'cs-body';
    body.hidden = !on;
    if (wide) {
      const tr = c.querySelector('.pe-tr');
      body.append(...[...c.children].filter(x => x.matches('.pe-ctl,label.row,.pe-sub')));
      if (tr && body.children.length) {
        tr.insertAdjacentHTML('beforeend', '<button type="button" class="eh-dots" data-act="csSess" data-i="' + i + '" aria-expanded="' + on + '" aria-label="' + esc($t('Einheit bearbeiten')) + '">' + EH_DOTS + '</button>');
        tr.after(body);
      }
    } else body.append(...c.childNodes);
    if (!wide) c.insertAdjacentHTML(
      'afterbegin',
      '<button type="button" class="cs-sess" data-act="csSess" data-i="' + i + '" aria-expanded="' + on + '">' + (badge ? badge.outerHTML : '') + '<b>' + esc(t ? t.value || t.placeholder : '') + '</b><span>' +
        (rows.length ? (rows.length === 1 ? $t('1 Übung') : $tf('{n} Übungen', { n: rows.length })) : '') + '</span>' + EH_CHEV + '</button>'
    );
    if (!wide) {
      if (badge) badge.remove();
      c.append(body);
    }
    rows.forEach(r => {
      const nm = r.querySelector('.nm');
      const inp = r.querySelector('[data-pe][data-slot]');
      if (!nm || !inp) return;
      const key = i + '/' + inp.dataset.slot;
      const o = key in CS.row ? CS.row[key] : wide && CS.all;
      r.classList.toggle('cs-closed', !o);
      r.insertAdjacentHTML('afterbegin', '<span class="cs-h" aria-hidden="true">⋮⋮</span><button type="button" class="cs-ex" data-act="csEx" data-k="' + esc(key) + '" aria-expanded="' + o + '"><b>' + esc(nm.textContent) + '</b><span>' + esc(csSum(r)) + '</span>' + EH_CHEV + '</button>');
      nm.textContent = $t('Übung tauschen');
      nm.classList.add('cs-swap');
    });
  });
  /* Einstellungen des Plans als Zeilen unter die Einheiten */
  const w = csWrap();
  const add = [...st.children].find(c => c.querySelector(':scope > [data-act="peAddSess"]'));
  const save = st.querySelector(':scope > .pe-save');
  [...st.children].forEach((c, i) => {
    if (!c.matches('.card') || c.classList.contains('pe-sess') || c.classList.contains('note-pins') || c.querySelector('.note-pins')) return;
    const nx = c.nextElementSibling;
    const els = [c];
    let lab = csCard(c).trim(),
      sub = '',
      on = false,
      id = c.id || lab;
    /* Desktop: Wochenwahl bleibt über den Einheiten, Plan-Prüfung in der rechten Spalte */
    if (wide && c.querySelector('[data-act="peWk"]')) return c.classList.add('cs-wk');
    if (wide && c.classList.contains('chk-card')) return nx && nx.matches('p.small') ? c.append(nx) : null;
    if (c.querySelector('[data-act="peTpl"]')) {
      id = 'name';
      lab = $t('Name und Grundlage');
      sub = $t(PE.draft.name || '');
    } else if (c.querySelector('[data-act="peWk"]')) {
      id = 'wk';
      lab = $t('Dauer und Wochen');
      sub = PE.wk ? $t('Woche ') + PE.wk : (PE.draft.weeks || NW()) + ' ' + $t('Wochen');
      on = !!PE.wk;
    } else if (c.classList.contains('chk-card')) {
      id = 'chk';
      const g = c.querySelector('.grade');
      sub = g ? $t('Note') + ' ' + g.textContent.trim() : '';
      if (nx && nx.matches('p.small')) els.push(nx);
      if (ui.chkOpen === 'pe') SE.open['pe-chk'] = true;
    }
    if (!lab) return;
    csFold(w, 'pe-' + id, lab, sub, els, on);
  });
  const at = add || ses[ses.length - 1];
  w.classList.add('cs-planset');
  if (wide && ses.length)
    ses[0].insertAdjacentHTML(
      'beforebegin',
      '<div class="cs-bar"><h2>' + $t('Einheiten im Plan') + '</h2><button type="button" class="btn sm" data-act="csAll" aria-pressed="' + CS.all + '">' + (CS.all ? $t('Übungen einklappen') : $t('Alle Felder zeigen')) + '</button></div>'
    );
  if (w.children.length) at ? at.after(w) : st.prepend(w);
  if (save) st.append(save);
  return box.innerHTML;
}
hbFilter('viewPlan', 'coachseiten', h => {
  try {
    return csPlan(h);
  } catch (e) {
    logErr('coachseiten:plan', e);
    return h;
  }
});

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="csTab"],[data-act="csMenu"],[data-act="csSess"],[data-act="csEx"],[data-act="csAll"]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'csTab') return csTab(b.dataset.v);
  if (a === 'csMenu') {
    const c = b.closest('.card');
    return ehSheet(csCard(c), c.querySelector('.eh-more'), c);
  }
  if (a === 'csAll') {
    CS.all = !CS.all;
    CS.row = {};
    try {
      localStorage.setItem('hb_pefull', CS.all ? '1' : '');
    } catch (er) {}
    return render();
  }
  const on = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', on);
  if (a === 'csSess') {
    CS.sess[b.dataset.i] = on;
    b.closest('.pe-sess').querySelector('.cs-body').hidden = !on;
  } else {
    CS.row[b.dataset.k] = on;
    b.closest('.pe-row').classList.toggle('cs-closed', !on);
  }
});
/* Einheit verschoben oder gelöscht: der offene Zustand wandert mit. Capture, damit es vor dem Neuzeichnen passiert */
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-act="peMove"],[data-act="peSessDelYes"],.co-st[data-co=welcome] a');
    if (!b) return;
    if (!b.dataset.act) return void (SE.open['cs-p-auto'] = true);
    const i = +b.dataset.si,
      o = CS.sess;
    CS.row = {};
    if (b.dataset.act === 'peMove') {
      const j = i + +b.dataset.v;
      CS.sess = Object.assign({}, o, { [i]: o[j], [j]: o[i] });
    } else {
      CS.sess = {};
      Object.keys(o).forEach(k => +k !== i && (CS.sess[+k > i ? k - 1 : k] = o[k]));
    }
  },
  true
);
/* Zusammenfassung der Zeile mitführen, während getippt wird */
document.addEventListener('input', e => {
  const r = e.target.dataset && e.target.dataset.pe && e.target.closest('.pe-row');
  const s = r && r.querySelector(':scope > .cs-ex > span');
  if (s) s.textContent = csSum(r);
});
