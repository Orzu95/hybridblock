'use strict';
/* ======================= STARTSEITE „HEUTE“ MIT WIDGETS (Wunsch Orzu 01.12.2026) =======================
   Die bisherige Heute-Ansicht (mit allen Erweiterungen) wird gebaut und in Bausteine zerlegt. Daraus wird eine ruhige Startseite:
   oben Hinweise (Check-in fällig, Coach, Termine …), dann die Widgets in der Reihenfolge, die der Nutzer wählt.
   Neu: „Nächste Einheit“ mit Start-Knopf und die runde Erholungs-Karte (Schlaf · Bereitschaft · Schritte, nach dem Vorbild von Uhren-Apps).
   Fakt des Tages: Knopf oben im Kopf, öffnet ein Fenster; unter Mehr nur noch an/aus.
   Einstellung: S.settings.home = [[id, an], …] (Reihenfolge = Liste). */
const HOME_W = () => [
  ['next', $t('Nächste Einheit'), true],
  ['rings', $t('Erholung: Schlaf, Bereitschaft, Schritte'), true],
  ['food', $t('Ernährung'), true],
  ['week', $t('Trainingswoche'), false],
  ['advice', $t('Vorschlag für heute'), false],
  ['health', $t('Gesundheit im Detail'), false],
  ['weight', $t('Gewicht'), false],
  ['pause', $t('Krank, verletzt oder im Urlaub?'), false]
];
function homeCfg() {
  const all = HOME_W();
  const saved = Array.isArray(S.settings.home) ? S.settings.home.filter(x => Array.isArray(x) && all.some(w => w[0] === x[0])) : [];
  all.forEach(w => {
    if (!saved.some(x => x[0] === w[0])) saved.push([w[0], w[2]]);
  });
  return saved;
}
const homeName = id => (HOME_W().find(w => w[0] === id) || [id, id])[1];

/* Web-Version ohne Uhr-Daten: Schlaf, Schritte, Ruhepuls fehlen (Health Connect / Apple Health nur in der App) */
function homeNoWatch() {
  if (typeof HEALTH === 'undefined' || HEALTH.native) return false;
  const from = addDays(today(), -14);
  return !Object.keys(S.health || {}).some(d => d >= from && S.health[d] && (S.health[d].steps != null || S.health[d].sleepMin != null || S.health[d].rhr != null));
}
const HOME_APP_HINT = () =>
  $t('Schlaf, Schritte und Puls von deiner Uhr gibt es in der App (bald im Play Store und App Store). In der Web-Version zählt dein Gefühl.');

/* ---------- Bausteine der alten Ansicht erkennen ---------- */
function homeSplit(html) {
  const t = document.createElement('template');
  t.innerHTML = html;
  const top = t.content.querySelector('.top');
  const stack = t.content.querySelector('.stack');
  const parts = { top: top ? top.outerHTML : '', notes: [], food: '', week: '', advice: '', health: '', weight: '', pause: '', ready: '', fact: '' };
  if (!stack) return null;
  [...stack.children].forEach(el => {
    const h = el.outerHTML;
    if (el.classList.contains('fct')) parts.fact = h;
    else if (el.id === 'tscard') parts.advice = h;
    else if (el.querySelector('[data-daily]')) parts.ready = h;
    else if (el.querySelector('#wToday')) parts.weight = h;
    else if (el.matches('a.card[href="#essen"]')) parts.food = h;
    else if (el.querySelector('[data-act="pauseOpen"]') && !el.classList.contains('card')) parts.pause = h;
    else if (el.querySelector('[data-act="hcSync"]') || (el.querySelector('h2') && el.querySelector('h2').textContent.trim() === $t('Gesundheit'))) parts.health = h;
    else if (!parts.week && el.classList.contains('card') && el.classList.contains('flush') && el.querySelector('.meal-h') && el.querySelector('a[href^="#training/"], [data-act="gymFree"], [data-act="genPlan"]'))
      parts.week = h;
    else parts.notes.push(h);
  });
  return parts;
}

/* ---------- Neue Widgets ---------- */
function homeNext() {
  if (!ORDER.length) {
    return (
      '<div class="card hm-next" style="cursor:default"><div class="grow"><div class="hm-k">' +
      $t('Freies Training') +
      '</div><div class="hm-t">' +
      $t('Training starten') +
      '</div><div class="hm-s">' +
      $t('Übung für Übung eintragen, live oder nachträglich') +
      '</div></div><button class="hm-go" data-act="gymFree" type="button" aria-label="' +
      $t('Training starten') +
      '">' +
      ICON_PLAY +
      '</button></div>'
    );
  }
  const w = curWeek();
  const dow = new Date().getDay();
  const todays = S.settings.mode === 'rotation' ? [] : sessionsOnDow(dow);
  const open = ORDER.filter(k => !sessProgress(w, k).done);
  const todayOpen = todays.filter(k => !sessProgress(w, k).done);
  let k = todayOpen[0] || (S.settings.mode === 'rotation' ? open[0] : null);
  let kind = 'today';
  if (!k && todays.length) kind = 'done';
  if (!k && !todays.length) {
    k = open[0];
    kind = k ? 'later' : 'week';
  }
  if (kind === 'done' || kind === 'week') {
    return (
      '<div class="card hm-next hm-done"><div class="grow"><div class="hm-k">' +
      $t('Heute') +
      '</div><div class="hm-t">' +
      (kind === 'done' ? $t('Training erledigt') : $tf('Woche {w} ist komplett.', { w })) +
      '</div><div class="hm-s">' +
      (open.length ? $tf('Noch offen diese Woche: {n}', { n: open.map(x => SESS[x].title).join(', ') }) : $t('Erholung zählt auch.')) +
      '</div></div><span class="hm-ok">✓</span></div>'
    );
  }
  const s = SESS[k];
  const pr = sessProgress(w, k);
  return (
    '<a class="card hm-next" href="#training/' +
    sKey(w, k) +
    '"><div class="grow"><div class="hm-k">' +
    (kind === 'today' ? $t('Heute') : $t('Als Nächstes')) +
    ' · ' +
    esc(PH_LABEL[phase(w)] || '') +
    '</div><div class="hm-t">' +
    esc(s.title) +
    '</div><div class="hm-s">' +
    esc(sessSub(w, k)) +
    (pr.f ? ' · ' + pr.f + '/' + pr.t : '') +
    '</div></div><span class="hm-go" aria-hidden="true">' +
    ICON_PLAY +
    '</span></a>'
  );
}
const ICON_PLAY = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
function homeArc(cx, cy, r, a0, a1) {
  const p = a => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0),
    [x1, y1] = p(a1);
  return 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (Math.abs(a1 - a0) > 180 ? 1 : 0) + ' ' + (a1 > a0 ? 1 : 0) + ' ' + x1.toFixed(1) + ' ' + y1.toFixed(1);
}
function homeRings() {
  const d = today();
  const h = S.health[d] || {};
  const r = typeof dailyReadiness === 'function' ? dailyReadiness(d) : null;
  const goal = num(S.settings.stepGoal) || 9000;
  const sl = h.sleepMin != null ? Math.min(1, h.sleepMin / 480) : 0;
  const st = h.steps != null ? Math.min(1, h.steps / goal) : 0;
  const sc = r ? r.score : null;
  const col = r ? { green: '#84cc16', amber: '#f59e0b', red: '#ef4444' }[r.level] : '#84cc16';
  /* Mitte: Kreis mit Bereitschaft, links Bogen Schlaf, rechts Bogen Schritte (je 100°, von unten nach oben gefüllt) */
  const cx = 110,
    cy = 100,
    R = 96;
  const arc = (a0, a1, c, op) => '<path d="' + homeArc(cx, cy, R, a0, a1) + '" stroke="' + c + '" stroke-opacity="' + op + '" stroke-width="9" fill="none" stroke-linecap="round"/>';
  const leftTrack = arc(130, 230, '#6b8cff', 0.22);
  const rightTrack = arc(50, -50, '#f5a524', 0.22);
  const leftFill = sl > 0.01 ? arc(130, 130 + 100 * sl, '#6b8cff', 1) : '';
  const rightFill = st > 0.01 ? arc(50, 50 - 100 * st, '#f5a524', 1) : '';
  const C = 2 * Math.PI * 70;
  const ring =
    '<circle cx="' + cx + '" cy="' + cy + '" r="70" stroke="' + col + '" stroke-opacity=".2" stroke-width="11" fill="none"/>' +
    (sc != null
      ? '<circle cx="' + cx + '" cy="' + cy + '" r="70" stroke="' + col + '" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="' + ((C * sc) / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>'
      : '');
  const nw = homeNoWatch();
  const svg = '<svg viewBox="0 0 220 200" class="hm-svg" aria-hidden="true">' + (nw ? '' : leftTrack + leftFill + rightTrack + rightFill) + ring + '</svg>';
  const rhr = typeof rhrOf === 'function' ? rhrOf(d) : h.rhr;
  const sub = [rhr != null ? $t('Ruhepuls') + ' ' + fmt(rhr, 0) : '', h.hrv != null ? 'HRV ' + fmt(h.hrv, 0) : ''].filter(Boolean).join(' · ');
  const lvlTxt = r ? { green: $t('Bereit'), amber: $t('Eingeschränkt'), red: $t('Erholung zuerst') }[r.level] : $t('Wie fühlst du dich?');
  return (
    '<button class="card hm-rings" data-act="homeReady" type="button" aria-label="' +
    $t('Bereitschaft heute') +
    '"><span class="hm-grid' + (nw ? ' hm-nw' : '') + '">' +
    '<span class="hm-l"><b style="color:#6b8cff">' +
    (h.sleepMin != null ? fmtMin(h.sleepMin) : '– –') +
    '</b><small style="color:#6b8cff">' +
    $t('Schlaf') +
    '</small></span><span class="hm-mid">' +
    svg +
    '<span class="hm-c"><b style="color:' +
    col +
    '">' +
    (sc != null ? Math.round(sc) : '– –') +
    '</b><small style="color:' +
    col +
    '">' +
    $t('Bereitschaft') +
    '</small></span></span><span class="hm-r"><b style="color:#f5a524">' +
    (h.steps != null ? fmt(h.steps, 0) : '– –') +
    '</b><small style="color:#f5a524">' +
    $t('Schritte') +
    '</small></span></span><span class="hm-foot"><b>' +
    esc(lvlTxt) +
    '</b>' +
    (sub ? ' · ' + esc(sub) : r ? '' : ' · ' + esc($t('Energie und Muskelkater eintragen'))) +
    '</span>' +
    (nw ? '<span class="hm-hint">' + esc(HOME_APP_HINT()) + '</span>' : '') +
    '</button>'
  );
}

/* ---------- Zusammenbau ---------- */
let HOME_PARTS = null;
hbWrap('viewHeute', 'home', function (__next) {
  const html = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (typeof VIEW !== 'undefined' && VIEW) return html;
  let p;
  try {
    p = homeSplit(html);
  } catch (e) {
    logErr('home:split', e, 1);
    return html;
  }
  if (!p) return html;
  HOME_PARTS = p;
  let top = p.top;
  if (factMode() !== 'off') {
    const btn =
      '<button class="iconbtn hm-fact" data-act="homeFact" type="button" aria-label="' +
      $t('Fakt des Tages') +
      '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z"/></svg></button>';
    const i = top.lastIndexOf('</div>');
    top = i < 0 ? top + btn : top.slice(0, i) + btn + top.slice(i);
  }
  const W = {
    next: () => homeNext(),
    rings: () => homeRings(),
    food: () => p.food,
    week: () => p.week,
    advice: () => p.advice,
    health: () => (homeNoWatch() ? '' : p.health),
    weight: () => p.weight,
    pause: () => p.pause
  };
  let body = p.notes.join('');
  homeCfg().forEach(([id, on]) => {
    if (!on || !W[id]) return;
    try {
      body += W[id]() || '';
    } catch (e) {
      logErr('home:' + id, e, 1);
    }
  });
  body +=
    '<div class="row" style="justify-content:center;margin:4px 0 0"><button class="btn sm fog" data-act="homeEdit" type="button">' +
    $t('Startseite anpassen') +
    '</button></div>';
  return top + '<div class="stack hm">' + body + '</div>';
});

/* ---------- Fenster ---------- */
function homeReadySheet() {
  const d = today();
  const p = HOME_PARTS || {};
  openSheet(
    sheetHead($t('Bereitschaft heute')) +
      '<div class="stack" style="margin-top:10px">' +
      (p.ready || readinessCard(d)) +
      (homeNoWatch() ? '<p class="small muted">' + esc(HOME_APP_HINT()) + '</p>' : p.health || '') +
      '<button class="btn block fog" data-act="pauseOpen" type="button">' +
      $t('Krank, verletzt oder im Urlaub?') +
      '</button></div>'
  );
}
function homeFactSheet() {
  const L = LRN();
  const keepMode = S.settings.fact;
  const keepHide = L.day && L.day.hide;
  S.settings.fact = 'card';
  if (L.day) L.day.hide = false;
  let c = '';
  try {
    c = factCard();
  } finally {
    S.settings.fact = keepMode;
    if (L.day) L.day.hide = keepHide;
  }
  if (!c) {
    if (!EVID)
      loadEvid()
        .then(homeFactSheet)
        .catch(() => toast($t('Die Wissensdaten konnten nicht geladen werden. Prüfe deine Verbindung.')));
    return;
  }
  c = c.replace(/<button class="iconbtn"[^>]*data-act="factHide"[^>]*>✕<\/button>/, '');
  /* direkt als zentriertes Fenster öffnen (sonst springt es von unten in die Mitte) */
  (typeof openPop === 'function' ? openPop : openSheet)(sheetHead($t('Fakt des Tages')) + '<div style="margin-top:10px">' + c + '</div>');
}
function homeEditSheet() {
  const cfg = homeCfg();
  openSheet(
    sheetHead($t('Startseite anpassen')) +
      '<p class="small muted" style="margin:6px 0 10px">' +
      $t('Wähle, was du auf Heute sehen willst, und ordne es mit den Pfeilen. Hinweise wie ein fälliger Check-in erscheinen immer oben.') +
      '</p><div class="hm-ed">' +
      cfg
        .map(
          ([id, on], i) =>
            '<div class="hm-row"><label class="grow"><input type="checkbox" data-homew="' +
            id +
            '"' +
            (on ? ' checked' : '') +
            '> ' +
            esc(homeName(id)) +
            '</label><button class="iconbtn" data-act="homeMove" data-id="' +
            id +
            '" data-d="-1" type="button" aria-label="' +
            $t('Nach oben') +
            '"' +
            (i === 0 ? ' disabled' : '') +
            '>↑</button><button class="iconbtn" data-act="homeMove" data-id="' +
            id +
            '" data-d="1" type="button" aria-label="' +
            $t('Nach unten') +
            '"' +
            (i === cfg.length - 1 ? ' disabled' : '') +
            '>↓</button></div>'
        )
        .join('') +
      '</div><div class="row" style="margin-top:12px;gap:8px"><button class="btn sm fog" data-act="homeReset" type="button">' +
      $t('Standard') +
      '</button><div class="grow"></div><button class="btn brand sm" data-act="homeDone" type="button">' +
      $t('Fertig') +
      '</button></div>'
  );
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'homeReady') homeReadySheet();
  else if (a === 'homeFact') homeFactSheet();
  else if (a === 'homeEdit') homeEditSheet();
  else if (a === 'homeMove') {
    const cfg = homeCfg();
    const i = cfg.findIndex(x => x[0] === b.dataset.id);
    const j = i + +b.dataset.d;
    if (i < 0 || j < 0 || j >= cfg.length) return;
    [cfg[i], cfg[j]] = [cfg[j], cfg[i]];
    S.settings.home = cfg;
    save();
    homeEditSheet();
  } else if (a === 'homeReset') {
    S.settings.home = undefined;
    save();
    homeEditSheet();
  } else if (a === 'homeDone') {
    closeSheet();
    render();
  } else if ((a === 'factNext' || a === 'evOpen') && b.closest('#sheet') && b.closest('.fct')) {
    if (a === 'factNext') setTimeout(homeFactSheet, 30);
  }
});
document.addEventListener('change', e => {
  const id = e.target.dataset && e.target.dataset.homew;
  if (id) {
    const cfg = homeCfg();
    const x = cfg.find(y => y[0] === id);
    if (x) x[1] = e.target.checked;
    S.settings.home = cfg;
    save();
  } else if (e.target.dataset && e.target.dataset.daily && e.target.closest('#sheet') && route.name === 'heute') {
    setTimeout(() => {
      render();
      if (!$('#sheet').hidden) homeReadySheet();
    }, 30);
  }
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.hm-next{display:flex;align-items:center;gap:12px;text-decoration:none;background:var(--ember);color:var(--on-ember);border:0}' +
    '.hm-next .hm-k{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.75}.hm-next .hm-t{font-size:21px;font-weight:800;line-height:1.2;margin:2px 0}.hm-next .hm-s{font-size:14px;opacity:.8}' +
    '.hm-go{flex:0 0 52px;width:52px;height:52px;border-radius:50%;border:0;background:var(--on-ember);color:var(--ember);display:grid;place-items:center;cursor:pointer}' +
    '.hm-done{background:var(--fog);color:var(--graphite)}.hm-done .hm-ok{flex:0 0 44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--verdant);color:var(--on-verdant,#111);font-weight:800}' +
    '.hm-rings{position:relative;display:block;width:100%;border:0;text-align:center;cursor:pointer;padding:14px 10px 12px;color:var(--graphite);font:inherit}' +
    '.hm-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(150px,200px) minmax(0,1fr);align-items:center;gap:4px}' +
    '.hm-mid{position:relative;display:block}.hm-svg{display:block;width:100%;height:auto}' +
    '.hm-rings .hm-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}' +
    '.hm-rings .hm-l,.hm-rings .hm-r{display:flex;flex-direction:column;line-height:1.15;min-width:0}.hm-rings .hm-l{align-items:flex-end;text-align:right}.hm-rings .hm-r{align-items:flex-start;text-align:left}' +
    '.hm-rings b{font-size:20px;font-weight:800;white-space:nowrap}.hm-rings .hm-c b{font-size:34px}.hm-rings small{font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}' +
    '.hm-rings .hm-foot{display:block;margin-top:6px;font-size:14px;color:var(--muted)}.hm-rings .hm-foot b{color:var(--graphite)}' +
    '.hm-nw .hm-l,.hm-nw .hm-r{visibility:hidden}.hm-rings .hm-hint{display:block;margin-top:8px;font-size:12.5px;color:var(--muted);line-height:1.4}' +
    '.hm-ed .hm-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--rule)}.hm-ed label{display:flex;align-items:center;gap:10px;font-weight:600}.hm-ed input{width:22px;height:22px}' +
    '.hm-ed .iconbtn{width:40px;height:40px;flex:0 0 40px}.hm-ed .iconbtn:disabled{opacity:.3}' +
    /* Kopfbilder (alle Hauptseiten): kein Block, sondern Hintergrund mit Transparenz, weich ausgeblendet */
    ':is(body:has(#tabbar a.on[data-r=heute]) #view,body:has(#tabbar a.on[data-r=training]) #view,body:has(#tabbar a.on[data-r=essen]) #view,body:has(#tabbar a.on[data-r=verlauf]) #view,body:has(#tabbar a.on[data-r=lernen]) #view){position:relative;isolation:isolate;--hm-ink:var(--graphite);--hm-mut:var(--muted)}' +
    '@media (prefers-color-scheme:dark){:root:not([data-theme=light]) #view{--hm-op:.38}}:root[data-theme=dark] #view{--hm-op:.38}' +
    'body:has(#tabbar a.on[data-r=heute]) #view{--hm-img:url(img/hero-today.webp)}' +
    'body:has(#tabbar a.on[data-r=training]) #view{--hm-img:url(img/hero-training.webp)}' +
    'body:has(#tabbar a.on[data-r=essen]) #view{--hm-img:url(img/hero-food.webp)}' +
    'body:has(#tabbar a.on[data-r=verlauf]) #view{--hm-img:url(img/hero-history.webp)}' +
    'body:has(#tabbar a.on[data-r=lernen]) #view{--hm-img:url(img/hero-learn.webp)}' +
    'body:has(#tabbar a.on) #view:has(.ex){--hm-img:url(img/hero-session.webp)}' +
    ':is(body:has(#tabbar a.on[data-r=heute]) #view,body:has(#tabbar a.on[data-r=training]) #view,body:has(#tabbar a.on[data-r=essen]) #view,body:has(#tabbar a.on[data-r=verlauf]) #view,body:has(#tabbar a.on[data-r=lernen]) #view)::before{content:"";position:absolute;left:calc(-1 * max(16px,env(safe-area-inset-left,0px)));right:calc(-1 * max(16px,env(safe-area-inset-right,0px)));top:calc(-20px - env(safe-area-inset-top,0px));height:420px;z-index:-1;pointer-events:none;' +
    'background:var(--hm-img) 50% 30%/cover no-repeat;opacity:var(--hm-op,.22);' +
    '-webkit-mask-image:linear-gradient(180deg,#000 0,#000 35%,transparent 100%),linear-gradient(90deg,transparent 0,#000 18%,#000 82%,transparent 100%);-webkit-mask-composite:source-in;mask-image:linear-gradient(180deg,#000 0,#000 35%,transparent 100%),linear-gradient(90deg,transparent 0,#000 18%,#000 82%,transparent 100%);mask-composite:intersect}' +
    ':is(body:has(#tabbar a.on[data-r=heute]) #view>.top:first-child,body:has(#tabbar a.on[data-r=training]) #view>.top:first-child,body:has(#tabbar a.on[data-r=essen]) #view>.top:first-child,body:has(#tabbar a.on[data-r=verlauf]) #view>.top:first-child,body:has(#tabbar a.on[data-r=lernen]) #view>.top:first-child,#view:has(.ex)>.back+.top){background:none!important;min-height:0!important;border-radius:0!important;margin:0 0 16px!important;padding:8px 0 0!important;--graphite:inherit!important;--muted:inherit!important;--fog:inherit!important;color:var(--graphite)!important;color-scheme:inherit!important;overflow:visible!important}' +
    ':is(body:has(#tabbar a.on[data-r=heute]) #view>.top:first-child,body:has(#tabbar a.on[data-r=training]) #view>.top:first-child,body:has(#tabbar a.on[data-r=essen]) #view>.top:first-child,body:has(#tabbar a.on[data-r=verlauf]) #view>.top:first-child,body:has(#tabbar a.on[data-r=lernen]) #view>.top:first-child,#view:has(.ex)>.back+.top)::before{display:none!important}' +
    ':is(body:has(#tabbar a.on[data-r=heute]) #view>.top:first-child,body:has(#tabbar a.on[data-r=training]) #view>.top:first-child,body:has(#tabbar a.on[data-r=essen]) #view>.top:first-child,body:has(#tabbar a.on[data-r=verlauf]) #view>.top:first-child,body:has(#tabbar a.on[data-r=lernen]) #view>.top:first-child,#view:has(.ex)>.back+.top) :is(h1,.sub){color:var(--hm-ink)!important}:is(body:has(#tabbar a.on[data-r=heute]) #view>.top:first-child,body:has(#tabbar a.on[data-r=training]) #view>.top:first-child,body:has(#tabbar a.on[data-r=essen]) #view>.top:first-child,body:has(#tabbar a.on[data-r=verlauf]) #view>.top:first-child,body:has(#tabbar a.on[data-r=lernen]) #view>.top:first-child,#view:has(.ex)>.back+.top) .sub{color:var(--hm-mut)!important}' +
    ':is(body:has(#tabbar a.on[data-r=heute]) #view>.top:first-child,body:has(#tabbar a.on[data-r=training]) #view>.top:first-child,body:has(#tabbar a.on[data-r=essen]) #view>.top:first-child,body:has(#tabbar a.on[data-r=verlauf]) #view>.top:first-child,body:has(#tabbar a.on[data-r=lernen]) #view>.top:first-child,#view:has(.ex)>.back+.top) h1{text-shadow:0 1px 12px var(--bg)}' +
    /* kein seitliches Verschieben: das Hintergrundbild ragt über den Rand, deshalb waagerecht abschneiden; Doppeltipp-Zoom aus */
    'html,body{overflow-x:hidden;overflow-x:clip;overscroll-behavior-x:none}body{touch-action:pan-y pinch-zoom;touch-action:manipulation}' +
    '@media (min-width:1200px){:is(body:has(#tabbar a.on[data-r=heute]) #view,body:has(#tabbar a.on[data-r=training]) #view,body:has(#tabbar a.on[data-r=essen]) #view,body:has(#tabbar a.on[data-r=verlauf]) #view,body:has(#tabbar a.on[data-r=lernen]) #view)::before{display:none}}';
  document.head.appendChild(st);
})();
