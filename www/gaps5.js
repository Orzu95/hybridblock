'use strict';
/* ======================= N36 FAZIT FÜR LÄUFE UND AUSDAUER, N13 FRÜHERE CLOUD-STÄNDE =======================
   N36: Für jede Ausdauer-Aktivität mit Dauer ein kurzes Fazit aus Regeln (keine KI): Pace und Puls gegenüber dem letzten
        vergleichbaren Lauf derselben Art (±35 % Strecke bzw. Dauer, letzte 6 Wochen), Intervalle gegen die Zielpace aus den Laufzonen.
   N13: Die Cloud hebt die letzten 5 Stände auf (Tabelle user_state_hist, Trigger höchstens alle 6 h, Migration 20261129_state_history.sql).
        Unter Mehr → Sicherung: „Frühere Cloud-Stände“ mit Wiederherstellen. Vor dem Überschreiben sichert der Trigger den aktuellen Stand. */

/* ---------- N36 ---------- */
const rfPace = a => (num(a.dist) > 0.2 && num(a.dur) > 0 ? ((num(a.moving) || num(a.dur) * 60) / num(a.dist)) : null);
function rfData(a) {
  const T = ACT_MAP[a.type];
  if (!T || !T.cardio || !num(a.dur)) return null;
  const pace = rfPace(a),
    hr = num(a.avgHr);
  const from = addDays(a.date, -42);
  const near = (x, y) => x && y && Math.abs(x / y - 1) <= 0.35;
  const prev = S.activities
    .filter(b => b !== a && b.type === a.type && !b.coachFor && b.date >= from && (b.date < a.date || (b.date === a.date && (b.start || 0) < (a.start || 0))))
    .filter(b => (num(a.dist) ? near(num(a.dist), num(b.dist)) : near(num(a.dur), num(b.dur))))
    .sort((x, y) => (x.date < y.date ? 1 : -1))[0];
  const z = {};
  if (prev) {
    z.pd = prev.date;
    const pp = rfPace(prev);
    if (pace && pp) z.dp = Math.round(pace - pp); /* s/km, negativ = schneller */
    if (hr && num(prev.avgHr)) z.dh = Math.round(hr - num(prev.avgHr));
  }
  /* Intervalle gegen Zielpace */
  const iv = (a.ivs || []).filter(x => x.k === 'hi' && x.dist > 50 && x.sec > 0);
  const zs = typeof rzZones === 'function' ? rzZones() : null;
  if (iv.length && zs && T.m === 'pace') {
    const long = iv.reduce((t, x) => t + (x.plan || x.sec), 0) / iv.length >= 360;
    const zz = zs.find(q => q.k === (long ? 'T' : 'I'));
    const tol = 5; /* s/km Spielraum */
    let inZ = 0,
      fast = 0,
      slow = 0;
    iv.forEach(x => {
      const p = x.sec / (x.dist / 1000);
      if (p < zz.fast - tol) fast++;
      else if (p > zz.slow + tol) slow++;
      else inZ++;
    });
    z.iv = { n: iv.length, inZ, fast, slow, zk: zz.k, lo: zz.fast, hi: zz.slow };
  }
  if (z.dp == null && z.dh == null && !z.iv) return null;
  return z;
}
function rfText(z) {
  const out = [];
  if (z.iv) {
    const v = z.iv;
    out.push($tf('{i} von {n} Intervallen in der Zielpace ({a}–{b} /km).', { i: v.inZ, n: v.n, a: fmtPace(v.lo), b: fmtPace(v.hi) }));
    if (v.fast === v.n) out.push($t('Alle schneller als die Zielpace: Zeit für einen neuen Lauftest, damit deine Zonen wieder passen.'));
    else if (v.fast > v.slow && v.fast >= Math.ceil(v.n / 3)) out.push($t('Nächstes Mal: die ersten Wiederholungen bewusst ruhiger angehen, damit die letzten nicht einbrechen.'));
    else if (v.slow >= Math.ceil(v.n / 3)) out.push($t('Nächstes Mal: Pausen etwas länger oder eine Wiederholung weniger, damit die Qualität stimmt.'));
    else if (v.inZ === v.n) out.push($t('Sauber gelaufen. Wenn sich das öfter so anfühlt, sind die Zonen bald reif für einen neuen Test.'));
  }
  if (z.dp != null || z.dh != null) {
    const d = fmtDay(z.pd);
    const fast = z.dp != null && z.dp <= -5,
      slow = z.dp != null && z.dp >= 5;
    const hrLo = z.dh != null && z.dh <= -3,
      hrHi = z.dh != null && z.dh >= 3;
    let s;
    if (fast && !hrHi) s = $tf('{s} s/km schneller als am {d}', { s: -z.dp, d });
    else if (fast && hrHi) s = $tf('{s} s/km schneller als am {d}, dafür Puls +{h}', { s: -z.dp, d, h: z.dh });
    else if (!fast && !slow && hrLo) s = $tf('Gleiches Tempo wie am {d} mit {h} Schlägen weniger Puls', { d, h: -z.dh });
    else if (slow && hrLo) s = $tf('{s} s/km ruhiger als am {d}, Puls {h} niedriger', { s: z.dp, d, h: -z.dh });
    else if (slow) s = $tf('{s} s/km langsamer als am {d}', { s: z.dp, d });
    else if (hrHi) s = $tf('Gleiches Tempo wie am {d}, Puls +{h}', { d, h: z.dh });
    else s = $tf('Ähnlich wie am {d}', { d });
    out.push(/[.!]$/.test(s) ? s : s + '.');
    if ((fast && !hrHi) || (!fast && !slow && hrLo)) out.push($t('Ein gutes Zeichen für deine Grundlage.'));
    else if (hrHi && !fast) out.push($t('Höherer Puls bei gleichem Tempo: Wärme, Schlaf oder Müdigkeit können dahinterstecken. Nächstes Mal locker halten.'));
  }
  return out;
}
hbFilter('viewFree', 'gaps5', function (h, id) {
  const a = S.activities.find(x => x.id === id);
  if (!a) return h;
  let z;
  try {
    z = rfData(a);
  } catch (e) {
    return h;
  }
  if (!z) return h;
  const t = rfText(z);
  if (!t.length) return h;
  const card = '<div class="fz rf"><div class="lbl">' + $t('Fazit') + '</div><p style="margin:0">' + esc(t[0]) + '</p>' + t.slice(1).map(x => '<p class="small" style="margin:6px 0 0">' + esc(x) + '</p>').join('') + '</div>';
  const i = h.indexOf('<div class="card');
  return i < 0 ? h + card : h.slice(0, i) + card + h.slice(i);
});

/* ---------- N13 ---------- */
const HIST = { list: null, busy: false };
function histCount(st) {
  let tr = 0,
    days = 0;
  Object.values((st && st.sessions) || {}).forEach(s => s && s.logs && Object.keys(s.logs).length && tr++);
  tr += ((st && st.activities) || []).length;
  Object.values((st && st.days) || {}).forEach(d => d && ((d.entries || []).length || d.weight) && days++);
  return { tr, days };
}
async function histLoad() {
  HIST.busy = true;
  try {
    HIST.list = await api('/rest/v1/user_state_hist?user_id=eq.' + AUTH.uid + '&select=id,saved_at,state_at,reason,state&order=saved_at.desc&limit=5');
  } catch (e) {
    HIST.list = [];
    HIST.err = errTxt(e);
  }
  HIST.busy = false;
  histSheet();
}
function histSheet() {
  const cur = histCount(S);
  const L = HIST.list;
  const dt = s => (s ? new Date(s).toLocaleString(LANG === 'de' ? 'de-DE' : LANG === 'ru' ? 'ru-RU' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '–');
  openSheet(
    sheetHead($t('Frühere Cloud-Stände')) +
      '<p class="small muted" style="margin-top:8px">' +
      $t('Die Cloud hebt die letzten 5 Stände auf (höchstens einer alle 6 Stunden). Beim Wiederherstellen wird dein jetziger Stand vorher ebenfalls gesichert.') +
      '</p><p class="small">' +
      $tf('Jetzt auf diesem Gerät: {t} Trainings, {d} Tage mit Essen oder Gewicht.', { t: cur.tr, d: cur.days }) +
      '</p>' +
      (L === null
        ? '<p class="small">' + $t('Einen Moment …') + '</p>'
        : !L.length
          ? '<p class="small">' + (HIST.err ? esc(HIST.err) : $t('Noch keine früheren Stände. Der erste entsteht beim nächsten Abgleich.')) + '</p>'
          : L.map(x => {
              const c = histCount(x.state);
              return (
                '<div class="row" style="justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--line)"><span><b>' +
                esc(dt(x.state_at || x.saved_at)) +
                '</b><br><span class="small muted">' +
                $tf('{t} Trainings, {d} Tage', { t: c.tr, d: c.days }) +
                (x.reason === 'restore' ? ' · ' + $t('vor einer Wiederherstellung') : '') +
                '</span></span><button class="btn sm" data-act="histPick" data-id="' +
                x.id +
                '" type="button">' +
                $t('Wiederherstellen') +
                '</button></div>'
              );
            }).join(''))
  );
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'histOpen') {
    HIST.list = null;
    HIST.err = null;
    histSheet();
    histLoad();
  } else if (a === 'histPick') {
    const x = (HIST.list || []).find(y => String(y.id) === b.dataset.id);
    if (!x) return;
    const c = histCount(x.state);
    openSheet(
      sheetHead($t('Stand wiederherstellen?')) +
        '<p class="small" style="margin-top:8px">' +
        $tf('Alle Daten auf diesem Gerät und in der Cloud werden durch diesen Stand ersetzt ({t} Trainings, {d} Tage). Dein jetziger Stand bleibt als früherer Stand gespeichert.', { t: c.tr, d: c.days }) +
        '</p><div class="row" style="margin-top:12px;gap:8px"><div class="grow"></div><button class="btn" data-act="histOpen" type="button">' +
        $t('Zurück') +
        '</button><button class="btn brand" data-act="histGo" data-id="' +
        x.id +
        '" type="button">' +
        $t('Wiederherstellen') +
        '</button></div>'
    );
  } else if (a === 'histGo') {
    const x = (HIST.list || []).find(y => String(y.id) === b.dataset.id);
    if (!x || HIST.busy) return;
    HIST.busy = true;
    try {
      const keep = { planAt: S.meta.planAt };
      const prevH = typeof smHashes === 'function' ? smHashes(S) : null;
      S = loadState(JSON.stringify(x.state));
      /* Review Befund 9: alle Einträge des wiederhergestellten Stands neu stempeln (und Fehlendes als gelöscht), sonst holen
         andere Geräte mit neueren Stempeln den überschriebenen Stand beim nächsten Sync zurück */
      if (prevH) {
        const now = Date.now(),
          cur = smHashes(S),
          st = (S.meta.st = {});
        for (const k in cur) st[k] = now;
        for (const k in prevH) if (!(k in cur)) st[k] = now;
        SMH = cur;
      }
      S.meta.onboarded = true;
      if (keep.planAt) S.meta.planAt = keep.planAt;
      S.meta.restoredAt = new Date().toISOString();
      S.meta.forcePush = true;
      S.meta.modAt = Date.now();
      applyPlan();
      persist();
      await pushState();
      closeSheet();
      toast(SYNC.err ? $t('Sync fehlgeschlagen: ') + SYNC.err : $t('Stand wiederhergestellt'));
      render();
    } catch (err) {
      toast(errTxt(err));
    }
    HIST.busy = false;
  }
});
hbFilter('viewMehr', 'gaps5', function (h) {
  if (typeof AUTH === 'undefined' || !AUTH || (typeof VIEW !== 'undefined' && VIEW)) return h;
  const j = h.indexOf('<div id="backupBox"></div>');
  if (j < 0) return h;
  return h.slice(0, j) + '<div class="row" style="margin-top:10px"><button class="btn" data-act="histOpen" type="button">' + $t('Frühere Cloud-Stände') + '</button></div>' + h.slice(j);
});
