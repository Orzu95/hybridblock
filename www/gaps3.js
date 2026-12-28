'use strict';
/* ======================= LÜCKEN ZU openGym, PAKET C (Nov. 2026) =======================
   1. Mehrere Studios (S.settings.gyms, S.settings.gymId): jedes Studio hat eigene fehlende Geräte, Scheiben und Gewichtsstapel
      der Maschinen. Aktives Studio = Werte in S.settings.missingEq / plates (bestehende Logik bleibt), beim Wechsel wird getauscht.
      Optional Standort: beim Öffnen wechselt die App ins Studio, in dem du bist (≤ 250 m), und zeigt einmal am Tag „Du bist im Studio“.
   2. Gewichtsstapel pro Maschine/Kabel-Übung (gym.stacks[exId] = Liste in kg, auch ungerade Stufen): Vorschläge rasten auf
      die nächste Stufe ein, Steigerung = nächste Stufe darüber.
   3. Puls pro Satz: liegt eine Pulskurve zur Einheit vor, zeigt jede Übung den höchsten Puls je Satz (60 s vor dem Abhaken).
   4. Webhooks (S.settings.hook = {url, secret}): bei Training fertig, neuem PR und Gewicht eintragen ein POST mit JSON und
      HMAC-SHA256-Signatur (Feld sig) an z. B. Home Assistant, n8n oder ntfy. */

/* ---------- 1. Studios ---------- */
const GYM_KEYS = ['missingEq', 'plates', 'barKg', 'trapBarKg'];
function gymList() {
  const st = S.settings;
  if (!Array.isArray(st.gyms) || !st.gyms.length) {
    st.gyms = [{ id: 'g1', name: $t('Mein Studio'), stacks: {} }];
    st.gymId = 'g1';
    GYM_KEYS.forEach(k => (st.gyms[0][k] = st[k]));
  }
  /* Review REV-030: Standardname folgt der App-Sprache */
  if (['Mein Studio', 'My gym', 'Мой зал'].includes(st.gyms[0].name) && st.gyms[0].name !== $t('Mein Studio')) st.gyms[0].name = $t('Mein Studio');
  return st.gyms;
}
const gymCur = () => gymList().find(g => g.id === S.settings.gymId) || gymList()[0];
function gymSwitch(id, quiet) {
  const st = S.settings,
    cur = gymCur(),
    to = gymList().find(g => g.id === id);
  if (!to || to.id === cur.id) return;
  GYM_KEYS.forEach(k => (cur[k] = st[k]));
  GYM_KEYS.forEach(k => (st[k] = to[k] != null ? to[k] : k === 'missingEq' ? [] : k === 'barKg' ? 20 : k === 'trapBarKg' ? 25 : undefined));
  st.gymId = to.id;
  ui.genPlan = null;
  save();
  if (!quiet) toast($t('Studio:') + ' ' + to.name);
}
function gymBar() {
  const gs = gymList(),
    cur = gymCur();
  return (
    '<div class="g3gyms"><div class="row" style="gap:6px;flex-wrap:wrap">' +
    gs.map(g => '<button class="btn sm ' + (g.id === cur.id ? 'dark' : 'fog') + '" data-act="g3Gym" data-id="' + g.id + '" type="button">' + esc(g.name) + (g.lat ? ' ' + hbIco('gps', 14) : '') + '</button>').join('') +
    '<button class="btn sm fog" data-act="g3GymNew" type="button">+ ' +
    $t('Studio') +
    '</button></div><div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="lnk small" data-act="g3GymRen" type="button">' +
    $t('Umbenennen') +
    '</button><button class="lnk small" data-act="g3GymLoc" type="button">' +
    (cur.lat ? $t('Standort neu setzen') : $t('Standort speichern')) +
    '</button>' +
    (gs.length > 1 ? '<button class="lnk small" data-act="g3GymDel" type="button">' + $t('Löschen') + '</button>' : '') +
    '</div><p class="small muted" style="margin:6px 0 0">' +
    $t('Jedes Studio merkt sich fehlende Geräte, Scheiben und Gewichtsstapel. Mit Standort wechselt die App automatisch.') +
    '</p></div>'
  );
}
const __g3_studio = studioCard;
studioCard = function () {
  const h = __g3_studio.apply(this, arguments);
  const i = h.indexOf('</h2>');
  return i < 0 ? gymBar() + h : h.slice(0, i + 5) + gymBar() + h.slice(i + 5);
};
function gymDist(a, b) {
  const R = 6371e3,
    r = x => (x * Math.PI) / 180;
  const dLa = r(b.lat - a.lat),
    dLo = r(b.lon - a.lon);
  const s = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
function gymPos(cb, ask) {
  if (!navigator.geolocation) return ask && toast($t('Standort ist auf diesem Gerät nicht verfügbar.'));
  const go = () =>
    navigator.geolocation.getCurrentPosition(
      p => cb({ lat: p.coords.latitude, lon: p.coords.longitude }),
      () => ask && toast($t('Standort nicht freigegeben.')),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  if (ask) return go();
  /* ohne Nachfrage nur, wenn die Freigabe schon besteht */
  if (navigator.permissions && navigator.permissions.query)
    navigator.permissions
      .query({ name: 'geolocation' })
      .then(r => r.state === 'granted' && go())
      .catch(() => {});
}
function gymAuto() {
  const gs = (S.settings.gyms || []).filter(g => g.lat);
  if (!gs.length || gymAuto.done) return;
  gymAuto.done = true;
  gymPos(p => {
    const near = gs.map(g => [g, gymDist(p, g)]).sort((a, b) => a[1] - b[1])[0];
    if (!near || near[1] > 250) return;
    if (near[0].id !== S.settings.gymId) gymSwitch(near[0].id);
    S.meta.gymHere = { id: near[0].id, d: today() };
    if (route.name === 'heute') render();
  });
}
hbWrap('viewHeute', 'gaps3', function (__next) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  setTimeout(gymAuto, 500);
  const here = S.meta.gymHere;
  if (!here || here.d !== today() || (S.meta.gymNudge || '') === today()) return h;
  const w = curWeek();
  const trainedToday = Object.values(S.sessions || {}).some(s => s && s.date === today() && Object.values(s.logs || {}).some(lg => (lg.sets || []).some(x => x && x.done)));
  if (trainedToday) return h;
  const nx = ORDER.find(k => isGym(k) && !sessProgress(w, k).done);
  const g = gymList().find(x => x.id === here.id);
  const card =
    '<div class="card g3here"><p style="margin:0 0 10px"><b>' +
    $tf('Du bist im Studio „{g}“.', { g: esc(g ? g.name : '') }) +
    '</b> ' +
    (nx ? $tf('Als Nächstes: {s}.', { s: esc(SESS[nx].title) }) : '') +
    '</p><div class="row" style="gap:8px">' +
    (nx ? '<a class="btn brand sm" href="#training/w' + w + '-' + nx + '">' + $t('Training starten') + '</a>' : '') +
    '<button class="btn sm fog" data-act="g3Nudge" type="button">' +
    $t('Heute nicht') +
    '</button></div></div>';
  const i = h.indexOf('<div class="stack">');
  return i < 0 ? card + h : h.slice(0, i + 19) + card + h.slice(i + 19);
});

/* ---------- 2. Gewichtsstapel ---------- */
const G3_FREE = ['bb', 'db', 'kb', 'ez', 'trapbar', 'band', 'bench', 'rack', 'box', 'pullbar', 'dipbar', 'rings', 'medball', 'sled', 'rope', 'abwheel', 'bike', 'rower', 'smith', 'nordic', 'ghd'];
const g3IsMachine = ex => {
  const e = (typeof exEq === 'function' ? exEq(ex) : []) || [];
  return e.length > 0 && e.some(x => !G3_FREE.includes(x));
};
const g3Stack = ex => {
  const s = (gymCur().stacks || {})[ex];
  return s && s.length ? s : null;
};
function g3Snap(ex, load, up) {
  const s = g3Stack(ex);
  if (!s || load == null) return load;
  let best = s[0];
  s.forEach(v => Math.abs(v - load) < Math.abs(best - load) && (best = v));
  if (up && best < load) best = s.find(v => v >= load) || s[s.length - 1];
  return best;
}
hbWrap('planSuggestion', 'gaps3', function (__next, w, k, spec, exId) {
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (r && r.load != null && g3Stack(exId)) {
    const nl = g3Snap(exId, r.load);
    if (nl !== r.load) r.txt = String(r.txt || '').replace(fmt(r.load), fmt(nl));
    r.load = nl;
  }
  return r;
});
const __g3_set = setSuggestion;
setSuggestion = function (w, k, spec, exId) {
  const r = __g3_set.apply(this, arguments);
  if (r && r.load != null && g3Stack(exId)) r.load = g3Snap(exId, r.load);
  return r;
};
const __g3_inc = incFor;
incFor = function (exId) {
  const s = g3Stack(exId);
  if (s && s.length > 1) {
    const d = s.slice(1).map((v, i) => v - s[i]).filter(x => x > 0);
    if (d.length) return Math.min(...d);
  }
  return __g3_inc.apply(this, arguments);
};
hbWrap('exCard', 'gaps3', function (__next, w, k, spec) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  const ex = actualEx(w, k, spec);
  let add = '';
  if (g3IsMachine(ex)) {
    const s = g3Stack(ex);
    add += '<button class="lnk small g3st" data-act="g3Stack" data-ex="' + esc(ex) + '" type="button">' + (s ? $tf('Gewichtsstapel: {a}–{b} kg ({n} Stufen)', { a: fmt(s[0]), b: fmt(s[s.length - 1]), n: s.length }) : $t('Gewichtsstapel eintragen')) + '</button>';
  }
  const hr = g3HrSets(w, k, spec);
  if (hr) add += '<p class="small muted g3hr">♥ ' + $t('Puls je Satz') + ': ' + hr + '</p>';
  if (!add) return h;
  const i = h.lastIndexOf('</div>');
  return h.slice(0, i) + add + h.slice(i);
});
function g3StackSheet(ex) {
  const s = (gymCur().stacks || {})[ex] || [];
  openSheet(
    sheetHead($t('Gewichtsstapel')) +
      '<p class="small muted" style="margin-top:6px">' +
      esc(LIB[ex] ? LIB[ex].name : ex) +
      ' · ' +
      esc(gymCur().name) +
      '</p><p class="small">' +
      $t('Alle Stufen in kg, durch Semikolon getrennt (z. B. 4,5; 9; 13,5 …), oder Start, Schritt und Anzahl.') +
      '</p><textarea id="g3stv" class="inp" rows="3" placeholder="5; 10; 15; 20">' +
      esc(s.map(fmt).join('; ')) +
      '</textarea><div class="row" style="gap:8px;margin-top:8px"><input id="g3s0" class="inp" type="number" inputmode="decimal" step="any" placeholder="' +
      $t('Start') +
      '"><input id="g3s1" class="inp" type="number" inputmode="decimal" step="any" placeholder="' +
      $t('Schritt') +
      '"><input id="g3s2" class="inp" type="number" inputmode="numeric" placeholder="' +
      $t('Anzahl') +
      '"><button class="btn sm fog" data-act="g3StackGen" type="button">' +
      $t('Erzeugen') +
      '</button></div><div class="row" style="gap:8px;margin-top:12px"><button class="btn brand" data-act="g3StackSave" data-ex="' +
      esc(ex) +
      '" type="button">' +
      $t('Speichern') +
      '</button>' +
      (s.length ? '<button class="btn fog" data-act="g3StackDel" data-ex="' + esc(ex) + '" type="button">' + $t('Entfernen') + '</button>' : '') +
      '</div>'
  );
}

/* ---------- 3. Puls pro Satz ---------- */
function g3HrSets(w, k, spec) {
  const tr = S.hrTraces && S.hrTraces[sKey(w, k)];
  if (!tr || !tr.pts || !tr.pts.length) return '';
  const lg = (sess(w, k).logs || {})[spec.slot];
  const sets = (lg && lg.sets) || [];
  const out = [];
  sets.forEach((x, i) => {
    if (!x || !x.done || !x.t) return;
    const t = (x.t - tr.start) / 1000;
    const win = tr.pts.filter(p => p[0] >= t - 60 && p[0] <= t + 5).map(p => p[1]);
    if (win.length) out.push(i + 1 + ': ' + Math.max(...win));
  });
  return out.join(' · ');
}

/* ---------- 4. Webhooks ---------- */
async function g3Hook(event, data) {
  const h = S.settings.hook;
  if (!h || !h.url || !/^https:\/\//.test(h.url)) return;
  const body = { event, ts: new Date().toISOString(), data };
  try {
    if (h.secret && crypto.subtle) {
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(h.secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(JSON.stringify(body)));
      body.sig = [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    const txt = JSON.stringify(body);
    const C = window.Capacitor;
    if (C && C.isNativePlatform && C.isNativePlatform()) await fetch(h.url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: txt });
    else {
      /* Web: die Content-Security-Policy erlaubt keine fremden Adressen → Weiterleitung über die Edge Function hook-relay */
      const tk = await token();
      if (!tk) return;
      await sbFetch('/functions/v1/hook-relay', { method: 'POST', headers: { Authorization: 'Bearer ' + tk }, body: JSON.stringify({ url: h.url, body: txt }) }, 10000);
    }
  } catch (e) {}
}
const __g3_toast = toast__base;
toast__base = function (t) {
  const r = __g3_toast.apply(this, arguments);
  const s = String(t || '');
  if (s.indexOf($t('Neuer PR: e1RM ')) === 0) g3Hook('record', { text: s });
  else if (s === $t('Workout eingetragen')) g3Hook('workout', { source: 'ondemand' });
  return r;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="done"]');
  if (!b) return;
  setTimeout(() => {
    const r = sessFromRoute();
    if (!r) return;
    const s = sess(r.w, r.k);
    if (s.hooked || !sessProgress(r.w, r.k).done) return;
    s.hooked = 1;
    save();
    g3Hook('workout', { session: SESS[r.k] ? SESS[r.k].title : r.k, week: r.w, date: s.date || today() });
  }, 300);
});
let g3WT = null;
document.addEventListener('input', e => {
  const t = e.target;
  if (!t.dataset || t.dataset.f !== 'weight' || !t.dataset.day) return;
  clearTimeout(g3WT);
  g3WT = setTimeout(() => num(t.value) && g3Hook('weigh-in', { date: t.dataset.day, kg: num(t.value) }), 4000);
});
function g3HookCard() {
  const h = S.settings.hook || {};
  return (
    '<div class="card" id="g3hook"><h2>' +
    $t('Webhook') +
    '</h2><p class="small muted" style="margin:0 0 8px">' +
    $t('Schickt bei „Training fertig“, neuem PR und Gewicht eintragen eine Nachricht an deine Adresse (z. B. Home Assistant, n8n, ntfy). Mit Geheimnis wird sie signiert (HMAC-SHA256, Feld sig).') +
    (typeof AUTH !== 'undefined' && AUTH ? '' : ' ' + $t('In der Web-Version nur mit Konto.')) +
    '</p><input class="inp" id="g3hu" type="url" placeholder="https://…" value="' +
    esc(h.url || '') +
    '"><input class="inp" id="g3hs" type="text" autocomplete="off" placeholder="' +
    $t('Geheimnis (optional)') +
    '" value="' +
    esc(h.secret || '') +
    '" style="margin-top:6px"><div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" data-act="g3HookSave" type="button">' +
    $t('Speichern') +
    '</button><button class="btn sm fog" data-act="g3HookTest" type="button">' +
    $t('Test senden') +
    '</button></div></div>'
  );
}
hbFilter('viewMehr', 'gaps3', function (h) {
  const i = h.indexOf('<div class="card" id="modcard">');
  if (typeof modOn === 'function' && !modOn('webhook')) return h;
  return i < 0 ? h : h.slice(0, i) + g3HookCard() + h.slice(i);
});

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (!/^g3/.test(a)) return;
  const reopen = () => {
    const sc = document.getElementById('sheet');
    if (sc && !sc.hidden && sc.querySelector('.g3gyms')) openSheet(sheetHead($t('Mein Studio')) + studioCard().replace('class="card"', 'class="card on-white" style="background:var(--paper);padding:0"'));
    render();
  };
  if (a === 'g3Gym') {
    gymSwitch(b.dataset.id);
    reopen();
  } else if (a === 'g3GymNew') {
    const n = gymList().length + 1;
    const g = { id: 'g' + uid(), name: $t('Studio') + ' ' + n, stacks: {}, missingEq: [], plates: S.settings.plates, barKg: S.settings.barKg, trapBarKg: S.settings.trapBarKg };
    gymList().push(g);
    gymSwitch(g.id);
    reopen();
  } else if (a === 'g3GymRen') {
    const cur = gymCur();
    openSheet(
      sheetHead($t('Studio umbenennen')) +
        '<input class="inp" id="g3gn" maxlength="30" value="' +
        esc(cur.name) +
        '" style="margin-top:10px"><div class="row" style="margin-top:10px"><button class="btn brand" data-act="g3GymRenOk" type="button">' +
        $t('Speichern') +
        '</button></div>'
    );
  } else if (a === 'g3GymRenOk') {
    const v = (document.getElementById('g3gn').value || '').trim();
    if (v) gymCur().name = v.slice(0, 30);
    save();
    closeSheet();
    render();
  } else if (a === 'g3GymLoc') {
    gymPos(p => {
      Object.assign(gymCur(), p);
      save();
      toast($t('Standort für dieses Studio gespeichert'));
      reopen();
    }, true);
  } else if (a === 'g3GymDel') {
    const cur = gymCur();
    const rest = gymList().filter(g => g.id !== cur.id);
    if (!rest.length) return;
    gymSwitch(rest[0].id, true);
    S.settings.gyms = rest;
    save();
    reopen();
  } else if (a === 'g3Nudge') {
    S.meta.gymNudge = today();
    save();
    render();
  } else if (a === 'g3Stack') g3StackSheet(b.dataset.ex);
  else if (a === 'g3StackGen') {
    const s0 = num(document.getElementById('g3s0').value),
      s1 = num(document.getElementById('g3s1').value),
      n = Math.min(60, num(document.getElementById('g3s2').value) || 0);
    if (s0 == null || !s1 || !n) return toast($t('Start, Schritt und Anzahl eintragen'));
    document.getElementById('g3stv').value = Array.from({ length: n }, (_, i) => fmt(Math.round((s0 + i * s1) * 100) / 100)).join('; ');
  } else if (a === 'g3StackSave') {
    const vals = String(document.getElementById('g3stv').value || '')
      .split(/[;\s]+/)
      .map(x => num(String(x).trim()))
      .filter(x => x != null && x > 0 && x < 1000);
    const g = gymCur();
    g.stacks = Object.assign({}, g.stacks, { [b.dataset.ex]: [...new Set(vals)].sort((x, y) => x - y) });
    save();
    closeSheet();
    render();
  } else if (a === 'g3StackDel') {
    const g = gymCur();
    const s = Object.assign({}, g.stacks);
    delete s[b.dataset.ex];
    g.stacks = s;
    save();
    closeSheet();
    render();
  } else if (a === 'g3HookSave' || a === 'g3HookTest') {
    const url = (document.getElementById('g3hu').value || '').trim();
    if (url && !/^https:\/\//.test(url)) return toast($t('Bitte eine https-Adresse eintragen'));
    S.settings.hook = { url, secret: (document.getElementById('g3hs').value || '').trim() };
    save();
    if (a === 'g3HookTest') {
      g3Hook('test', { app: 'Hybridblock' });
      toast($t('Test gesendet'));
    } else toast($t('Gespeichert'));
  }
});
(function () {
  const st = document.createElement('style');
  st.textContent = '.g3gyms{margin:8px 0 12px}.g3st{display:block;margin:6px 0 0;color:var(--muted)}.g3hr{margin:6px 0 0}.g3here{border:2px solid var(--brand,#ff5a1f)}';
  document.head.appendChild(st);
})();

/* ---------- 5. Woche drucken / als PDF speichern ---------- */
function g3PrintWeek(w) {
  const rows = ORDER.filter(isGym)
    .map(k => {
      const list = planFor(w, k);
      return (
        '<section><h2>' +
        esc(SESS[k].title) +
        (SESS[k].sub ? ' <small>' + esc(SESS[k].sub) + '</small>' : '') +
        '</h2><table><thead><tr><th>' +
        $t('Übung') +
        '</th><th>' +
        $t('Sätze') +
        '</th><th>' +
        $t('Wdh.') +
        '</th><th>RPE</th><th>' +
        $t('kg') +
        '</th><th>' +
        $t('Notiz') +
        '</th></tr></thead><tbody>' +
        list
          .map(sp => {
            const ex = actualEx(w, k, sp);
            let kg = '';
            try {
              const r = planSuggestion(w, k, sp, ex);
              if (r && r.load != null) kg = fmt(r.load);
            } catch (e) {}
            return '<tr><td>' + esc(LIB[ex] ? LIB[ex].name : ex) + '</td><td>' + esc(String(sp.sets || '')) + '</td><td>' + esc(String(sp.reps || '')) + '</td><td>' + (sp.rpe != null ? esc(String(sp.rpe)) : '') + '</td><td>' + kg + '</td><td>' + esc($t(sp.note || '')) + '</td></tr>';
          })
          .join('') +
        '</tbody></table></section>'
      );
    })
    .join('');
  let el = document.getElementById('g3print');
  if (!el) {
    el = document.createElement('div');
    el.id = 'g3print';
    document.body.appendChild(el);
  }
  el.innerHTML = '<h1>' + esc((S.plan && S.plan.name) || 'Hybridblock') + ' · ' + $t('Woche') + ' ' + w + '</h1>' + rows;
  document.body.classList.add('g3printing');
  const done = () => {
    document.body.classList.remove('g3printing');
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 50);
}
hbFilter('viewTraining', 'gaps3', function (h) {
  if (!ORDER.some(isGym)) return h;
  const w = ui.week || curWeek();
  /* In der Android-App kann die WebView nicht drucken → Knopf nur in der Web-Version */
  if (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) return h;
  const btn = '<div class="row" style="justify-content:center;margin:14px 0"><button class="lnk small" data-act="g3Print" data-w="' + w + '" type="button">' + hbIco('download', 16) + ' ' + $t('Woche drucken oder als PDF speichern') + '</button></div>';
  const i = h.lastIndexOf('</div>');
  return i < 0 ? h + btn : h.slice(0, i) + btn + h.slice(i);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act="g3Print"]');
  if (b) g3PrintWeek(+b.dataset.w || curWeek());
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '#g3print{display:none}@media print{body.g3printing>*:not(#g3print){display:none!important}body.g3printing #g3print{display:block;color:#000;background:#fff;font:11pt/1.35 system-ui,sans-serif}#g3print h1{font-size:16pt;margin:0 0 10px}#g3print h2{font-size:12.5pt;margin:14px 0 4px}#g3print small{font-weight:400;color:#555}#g3print table{width:100%;border-collapse:collapse}#g3print th,#g3print td{border:1px solid #bbb;padding:3px 6px;text-align:left;vertical-align:top}#g3print th{background:#eee}#g3print section{break-inside:avoid}}';
  document.head.appendChild(st);
})();
