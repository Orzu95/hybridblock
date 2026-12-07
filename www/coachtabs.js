/* Hybridblock – Coaching-Modus mit eigener Leiste unten: Team · Termine · Chats · Vorlagen · + (Coach-Aktionen).
   Eigenes Training (Training, Essen, Verlauf, Lernen) gibt es nur im Modus „Mein Training“. */
'use strict';
const TAB_SVG = {
  team: "<svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><g fill='none' stroke='currentColor' stroke-linecap='round' stroke-width='1.5'><circle cx='9' cy='6' r='4'/><path d='M12.584 4.22144C13.1302 3.48059 14.0091 3 15.0002 3C16.657 3 18.0002 4.34315 18.0002 6C18.0002 7.65685 16.657 9 15.0002 9C14.0091 9 13.1302 8.51941 12.584 7.77856' class='a'/><ellipse cx='9' cy='17' rx='7' ry='4'/><path d='M18 14C19.7542 14.3847 21 15.3589 21 16.5C21 17.5293 19.9863 18.4229 18.5 18.8704' class='a'/></g></svg>",
  appt: "<svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><g fill='none' stroke='currentColor' stroke-linecap='round' stroke-width='1.5'><path d='M10 21.75H14C17.7712 21.75 19.6569 21.75 20.8284 20.5784C22 19.4069 22 17.5212 22 13.75V11.75C22 7.97876 22 6.09315 20.8284 4.92157C19.6569 3.75 17.7712 3.75 14 3.75H10C6.22876 3.75 4.34315 3.75 3.17157 4.92157C2 6.09315 2 7.97876 2 11.75V13.75C2 17.5212 2 19.4069 3.17157 20.5784C4.34315 21.75 6.22876 21.75 10 21.75Z'/><path stroke-linejoin='round' d='M17 12.75H17.0001'/><path stroke-linejoin='round' d='M12 12.75H12.0001'/><path stroke-linejoin='round' d='M7 12.75H7.0001'/><path stroke-linejoin='round' d='M17 16.7734H17.0001'/><path stroke-linejoin='round' d='M12 16.7734H12.0001'/><path stroke-linejoin='round' d='M7 16.7734H7.0001'/><path d='M2.03516 8.75H21.965' class='a'/><path d='M7 3.78496V2.25M17 3.78496V2.25' class='a'/></g></svg>",
  chat: "<svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><g fill='none' stroke='currentColor' stroke-linecap='round' stroke-width='1.5'><path d='M22 12C22 17.5228 17.5228 22 12 22C10.4003 22 8.88837 21.6244 7.54753 20.9565C7.19121 20.7791 6.78393 20.72 6.39939 20.8229L4.17335 21.4185C3.20701 21.677 2.32295 20.793 2.58151 19.8267L3.17712 17.6006C3.28001 17.2161 3.22094 16.8088 3.04346 16.4525C2.37562 15.1116 2 13.5997 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z'/><path stroke-linejoin='round' d='M8 12H8.009M11.991 12H12M15.991 12H16' class='a'/></g></svg>",
  tpl: "<svg viewBox='0 0 24 24' fill='none' aria-hidden='true'><g fill='none' stroke='currentColor' stroke-linecap='round' stroke-width='1.5'><path d='M16 4.00171C18.175 4.01382 19.3529 4.11027 20.1213 4.87865C21 5.75733 21 7.17154 21 9.99997V16C21 18.8284 21 20.2426 20.1213 21.1213C19.2426 22 17.8284 22 15 22H9C6.17157 22 4.75736 22 3.87868 21.1213C3 20.2426 3 18.8284 3 16V9.99997C3 7.17154 3 5.75733 3.87868 4.87865C4.64706 4.11027 5.82497 4.01382 8 4.00171' class='a'/><path d='M10.5 14L17 14'/><path d='M7 14H7.5'/><path d='M7 10.5H7.5'/><path d='M7 17.5H7.5'/><path d='M10.5 10.5H17'/><path d='M10.5 17.5H17'/><path d='M9.5 6H14.5C15.3284 6 16 5.32843 16 4.5V3.5C16 2.67157 15.3284 2 14.5 2H9.5C8.67157 2 8 2.67157 8 3.5V4.5C8 5.32843 8.67157 6 9.5 6Z'/></g></svg>"
};
const coachTabsOn = () =>
  typeof isAdmin === 'function' && isAdmin() && !(typeof VIEW !== 'undefined' && VIEW) && typeof cMode === 'function' && cMode() === 'coach';
let TAB_OWN = null,
  TAB_MODE = null;
function tabSync() {
  const el = document.querySelector('#tabbar .in');
  if (!el) return;
  if (TAB_OWN == null) TAB_OWN = el.innerHTML;
  const want = coachTabsOn() ? 'coach' : 'own';
  if (TAB_MODE !== want) {
    TAB_MODE = want;
    el.innerHTML =
      want === 'own'
        ? TAB_OWN
        : [
            ['#admin', 'cteam', 'team', 'Team'],
            ['#termine', 'ctermine', 'appt', 'Termine'],
            ['#chats', 'cchats', 'chat', 'Chats'],
            ['#admin/vorlagen', 'cvorlagen', 'tpl', 'Vorlagen']
          ]
            .map(
              ([h, r, ic, l]) =>
                '<a href="' +
                h +
                '" data-r="' +
                r +
                '">' +
                TAB_SVG[ic] +
                '<span>' +
                esc($t(l)) +
                '</span>' +
                (r === 'cchats' ? '<i class="tabcnt" id="tabcnt"></i>' : '') +
                '</a>'
            )
            .join('') +
          '<button class="fab coachfab" type="button" data-act="coachPlus" aria-label="' +
          esc($t('Coach-Aktionen')) +
          '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>';
  }
  if (want === 'coach') {
    const r =
      route.name === 'admin'
        ? route.arg === 'vorlagen'
          ? 'cvorlagen'
          : route.arg === 'pruefen'
            ? 'cpruefen'
            : 'cteam'
        : route.name === 'plan' && typeof isTplUid === 'function' && isTplUid(route.arg)
          ? 'cvorlagen'
          : route.name === 'termine'
            ? 'ctermine'
            : route.name === 'chats' || route.name === 'chat'
              ? 'cchats'
              : route.name === 'heute'
                ? 'cteam'
                : '';
    el.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.r === r));
    const n = Object.keys((typeof CHAT !== 'undefined' && CHAT.unread) || {}).reduce((s, k) => s + (k === 'coach' ? 0 : CHAT.unread[k]), 0);
    const c = document.getElementById('tabcnt');
    if (c) {
      c.textContent = n || '';
      c.hidden = !n;
    }
  }
}
hbWrap('render', 'coachtabs', function (__next) {
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  try {
    tabSync();
  } catch (e) {}
  return r;
});

/* ---------- Termine ---------- */
function viewTermine() {
  if (!isAdmin()) return '<p>' + $t('Nur für Coach-Konten.') + '</p>';
  if (APPT.list == null) apptEnsure(['termine']);
  if (admNeed())
    loadClients().then(() => {
      if (route.name === 'termine') render();
    });
  const L = (APPT.list || []).filter(a => a.status !== 'cancelled' && a.status !== 'declined');
  const up = L.filter(a => a.date >= today()),
    past = L.filter(a => a.date < today()).reverse();
  const group = arr => {
    let d = '';
    return arr
      .map(a => {
        const h = a.date !== d ? '<div class="lbl" style="margin-top:12px">' + esc(a.date === today() ? $t('Heute') : fmtDay(a.date)) + '</div>' : '';
        d = a.date;
        return h + '<div class="card" style="padding:4px 14px">' + apptRow(a, true) + '</div>';
      })
      .join('');
  };
  return (
    pageTop(
      $t('Termine'),
      '',
      up.length === 1
        ? $t('1 anstehendes gemeinsames Training')
        : up.length
          ? $tf('{n} anstehende gemeinsame Trainings', { n: up.length })
          : $t('Keine anstehenden gemeinsamen Trainings')
    ) +
    '<div class="stack">' +
    '<div class="row"><button class="btn brand" data-act="coPick" data-v="appt" type="button">' +
    $t('+ Gemeinsames Training planen') +
    '</button></div>' +
    (APPT.list == null
      ? '<p class="muted">' + $t('Lade …') + '</p>'
      : (up.length ? group(up) : '<p class="muted">' + $t('Noch nichts geplant.') + '</p>') +
        (past.length ? '<div class="section-h"><h2>' + $t('Letzte 14 Tage') + '</h2></div>' + group(past) : '')) +
    '</div>'
  );
}

/* ---------- Chats ---------- */
let CHATS_LAST = null,
  CHATS_LOADING = false;
async function chatsLoad() {
  if (CHATS_LOADING) return;
  CHATS_LOADING = true;
  try {
    const r = await api('/rest/v1/messages?coach_id=eq.' + AUTH.uid + '&select=athlete_id,sender,body,photo,created_at&order=created_at.desc&limit=300');
    const by = {};
    (r || []).forEach(m => {
      if (!by[m.athlete_id]) by[m.athlete_id] = m;
    });
    CHATS_LAST = by;
  } catch (e) {
    CHATS_LAST = {};
  } finally {
    CHATS_LOADING = false;
  }
}
function viewChats() {
  return hbRun('viewChats', this, arguments, viewChats__base);
}
function viewChats__base() {
  if (!isAdmin()) return '<p>' + $t('Nur für Coach-Konten.') + '</p>';
  if (CHATS_LAST == null && !CHATS_LOADING)
    chatsLoad().then(() => {
      if (CHATS_LAST != null && route.name === 'chats') render();
    });
  if (admNeed())
    loadClients().then(() => {
      if (route.name === 'chats') render();
    });
  const cl = (ADMIN.clients || []).slice().sort((a, b) => {
    const x = (CHATS_LAST || {})[a.id],
      y = (CHATS_LAST || {})[b.id];
    return (y ? y.created_at : '') > (x ? x.created_at : '') ? 1 : -1;
  });
  return (
    pageTop($t('Chats'), '', $t('Nachrichten mit deinen Athleten')) +
    '<div class="stack">' +
    (cl.length
      ? '<div class="card flush"><div class="list">' +
        cl
          .map(c => {
            const m = (CHATS_LAST || {})[c.id],
              n = chatUnreadFor(c.id);
            return (
              '<a class="li" href="#chat/' +
              c.id +
              '"><span class="badge gym">' +
              esc(cname(c).slice(0, 1).toUpperCase()) +
              '</span><div class="grow" style="min-width:0"><b>' +
              esc(cname(c)) +
              '</b><small style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">' +
              (m ? (m.sender === AUTH.uid ? $t('Du: ') : '') + esc(m.body || $t('Foto')) : $t('Noch keine Nachrichten')) +
              '</small></div>' +
              (n ? '<span class="cnt">' + n + '</span>' : m ? '<span class="small muted">' + esc(ago(m.created_at)) + '</span>' : '') +
              '</a>'
            );
          })
          .join('') +
        '</div></div>'
      : '<p class="muted">' + (ADMIN.clients == null ? admWait() : $t('Noch keine Athleten im Team.')) + '</p>') +
    '</div>'
  );
}

/* ---------- Coach-Aktionen (+) ---------- */
function coachPlusSheet() {
  const t = (act, label, sub, extra) =>
    '<button class="act-pick" data-act="' +
    act +
    '"' +
    (extra || '') +
    ' type="button"><span class="badge gym sm">' +
    esc($t(label).slice(0, 1)) +
    '</span><span class="grow">' +
    esc($t(label)) +
    '<br><span class="small muted" style="font-weight:500">' +
    esc($t(sub)) +
    '</span></span></button>';
  openSheet(
    sheetHead($t('Coaching')) +
      '<div class="menu" style="margin-top:14px">' +
      t('inviteNew', 'Athlet einladen', 'Einladungscode erstellen und teilen') +
      t('coPick', 'Gemeinsames Training planen', 'Termin an einer Einheit des Athleten', ' data-v="appt"') +
      t('coPick', 'Plan gemeinsam erstellen', 'Im Gym Übung für Übung mit Startgewichten', ' data-v="build"') +
      t('tplNew', 'Neue Vorlage', 'Plan einmal bauen, vielen zuweisen') +
      '</div>'
  );
}
function coPickSheet(v) {
  const cl = ADMIN.clients || [];
  openSheet(
    sheetHead(v === 'build' ? $t('Plan gemeinsam erstellen') : $t('Gemeinsames Training planen')) +
      '<p class="muted" style="margin-top:6px">' +
      $t('Für welchen Athleten?') +
      '</p>' +
      (cl.length
        ? '<div class="card flush" style="margin-top:8px"><div class="list">' +
          cl
            .map(
              c =>
                '<button class="li" data-act="coPickGo" data-v="' +
                v +
                '" data-uid="' +
                c.id +
                '" type="button"><span class="badge gym">' +
                esc(cname(c).slice(0, 1).toUpperCase()) +
                '</span><div class="grow"><b>' +
                esc(cname(c)) +
                '</b></div></button>'
            )
            .join('') +
          '</div></div>'
        : '<p>' + $t('Noch keine Athleten im Team.') + '</p>')
  );
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'coachPlus') coachPlusSheet();
  else if (a === 'coPick') {
    if (ADMIN.clients == null) await loadClients();
    coPickSheet(b.dataset.v);
  } else if (a === 'coPickGo') {
    closeSheet();
    if (b.dataset.v === 'build') coLogStart(b.dataset.uid, { build: true, title: $t('Gemeinsam erstellt') });
    else setTimeout(() => apptSheet(b.dataset.uid), 120);
  } else if (a === 'cmode') {
    TAB_MODE = null;
    setTimeout(tabSync, 0);
  }
});
window.addEventListener('hashchange', () => setTimeout(tabSync, 0));
setInterval(() => {
  try {
    tabSync();
  } catch (e) {}
}, 15000);
