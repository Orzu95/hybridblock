'use strict';
/* ======================= FORMCHECK-WERKZEUGE (Coach-Vergleich F-096, Dez. 2026) =======================
   Athlet: Video bis 2 min, Ton optional („Ton mitsenden“), Satzdaten (Gewicht × Wdh. @ RPE) werden mitgeschickt.
   Coach/Athlet im Player: Zeitlupe 0,25× / 0,5× / 1×, Einzelbild vor/zurück, Zeichnen (Linie, Winkel) auf dem
   angehaltenen Bild, Vergleich nebeneinander mit einem früheren Video derselben Übung (synchron). */

/* ---------- Senden: Vorab-Dialog mit Ton-Option und Satzdaten ---------- */
function fpSets(w, k, slot) {
  try {
    const lg = (sess(w, k).logs || {})[slot];
    return ((lg && lg.sets) || [])
      .filter(x => x && x.done && num(x.w) >= 0 && num(x.r) > 0)
      .map(x => ({ w: num(x.w), r: num(x.r), rpe: x.rpe != null && x.rpe !== '' ? num(x.rpe) : null }))
      .slice(0, 10);
  } catch (e) {
    return [];
  }
}
const fpSetTxt = sets =>
  (sets || []).map(x => fmt(x.w) + ' ' + $t('kg') + ' × ' + x.r + (x.rpe != null ? ' @' + fmt(x.rpe) : '')).join(' · ');
window.addEventListener(
  'click',
  e => {
    const b = e.target.closest && e.target.closest('[data-act="cmForm"]');
    if (!b) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    const d = b.dataset;
    ui.fpReq = { ex: d.ex, w: +d.w, k: d.k, slot: d.slot };
    const sets = fpSets(+d.w, d.k, d.slot);
    openSheet(
      sheetHead($t('Formcheck an den Coach')) +
        '<p class="small">' +
        $tf('Video bis {s} Sekunden, seitlich gefilmt. Die App verkleinert es vor dem Hochladen. Das Video wird nach {d} Tagen gelöscht.', { s: CM_MAX_S, d: CM_DAYS }) +
        '</p>' +
        (sets.length ? '<p class="small" style="margin-top:8px"><b>' + $t('Mitgeschickt:') + '</b> ' + esc(fpSetTxt(sets)) + '</p>' : '') +
        '<label class="cons-ok small"><input type="checkbox" id="fp-audio"' +
        (S.settings.cmAudio ? ' checked' : '') +
        '> <span>' +
        $t('Ton mitsenden (Atmung, Pressatmung, eigene Hinweise). Ohne Häkchen wird der Ton entfernt.') +
        '</span></label><button class="btn brand block" data-act="fpPick" type="button" style="margin-top:8px">' +
        $t('Video aufnehmen oder wählen') +
        '</button>'
    );
  },
  true
);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'fpPick') {
    S.settings.cmAudio = !!($('#fp-audio') || {}).checked;
    save();
    const q = ui.fpReq || {};
    closeSheet();
    cmPick('video/*', f =>
      cmFormUpload(f, { ex: q.ex, name: LIB[q.ex] ? LIB[q.ex].name : q.ex, w: q.w, k: q.k, slot: q.slot, date: today(), sets: fpSets(q.w, q.k, q.slot) })
    );
  } else if (a === 'fpRate') {
    document.querySelectorAll('#sheetCard video').forEach(v => (v.playbackRate = +b.dataset.r));
    ui.fpRate = +b.dataset.r;
    document.querySelectorAll('[data-act="fpRate"]').forEach(x => x.classList.toggle('on', x === b));
  } else if (a === 'fpStep') {
    document.querySelectorAll('#sheetCard video').forEach(v => {
      v.pause();
      v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + +b.dataset.d / 30));
    });
  } else if (a === 'fpPlay') {
    const vs = [...document.querySelectorAll('#sheetCard video')];
    const go = vs.some(v => v.paused);
    vs.forEach(v => (go ? v.play().catch(() => {}) : v.pause()));
  } else if (a === 'fpTool') {
    ui.fpTool = ui.fpTool === b.dataset.t ? null : b.dataset.t;
    fpToolBar();
  } else if (a === 'fpClear') {
    FP.shapes = [];
    FP.cur = null;
    fpDraw();
  } else if (a === 'fpCmp') fpCompare(b.dataset.id, b.dataset.other);
});

/* ---------- Player-Werkzeuge ---------- */
const FP = { shapes: [], cur: null };
function fpToolBar() {
  const t = ui.fpTool;
  document.querySelectorAll('[data-act="fpTool"]').forEach(x => x.classList.toggle('on', x.dataset.t === t));
  const cv = document.getElementById('fp-cv');
  if (cv) cv.style.pointerEvents = t ? 'auto' : 'none';
  if (t) {
    const v = document.getElementById('cm-v');
    if (v) v.pause();
  }
}
function fpDraw() {
  const cv = document.getElementById('fp-cv');
  if (!cv) return;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, cv.width, cv.height);
  g.lineWidth = Math.max(2, cv.width / 160);
  g.strokeStyle = '#ff5406';
  g.fillStyle = '#fff';
  g.font = '700 ' + Math.round(cv.width / 22) + 'px system-ui,sans-serif';
  const all = FP.shapes.concat(FP.cur ? [FP.cur] : []);
  all.forEach(s => {
    const P = s.p;
    g.beginPath();
    g.moveTo(P[0][0], P[0][1]);
    P.slice(1).forEach(q => g.lineTo(q[0], q[1]));
    g.stroke();
    P.forEach(q => {
      g.beginPath();
      g.arc(q[0], q[1], g.lineWidth * 1.6, 0, 7);
      g.fillStyle = '#ff5406';
      g.fill();
    });
    if (s.t === 'angle' && P.length === 3) {
      const a1 = Math.atan2(P[0][1] - P[1][1], P[0][0] - P[1][0]),
        a2 = Math.atan2(P[2][1] - P[1][1], P[2][0] - P[1][0]);
      let d = Math.abs(((a1 - a2) * 180) / Math.PI);
      if (d > 180) d = 360 - d;
      g.fillStyle = '#fff';
      g.strokeStyle = '#000';
      g.lineWidth = 3;
      const txt = Math.round(d) + '°';
      g.strokeText(txt, P[1][0] + 10, P[1][1] - 10);
      g.fillText(txt, P[1][0] + 10, P[1][1] - 10);
      g.strokeStyle = '#ff5406';
      g.lineWidth = Math.max(2, cv.width / 160);
    }
  });
}
function fpPt(e, cv) {
  const r = cv.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * cv.width, ((e.clientY - r.top) / r.height) * cv.height];
}
function fpAttach(v) {
  if (!v || v.dataset.fp) return;
  v.dataset.fp = '1';
  FP.shapes = [];
  FP.cur = null;
  ui.fpTool = null;
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:relative';
  v.parentNode.insertBefore(wrap, v);
  wrap.appendChild(v);
  const cv = document.createElement('canvas');
  cv.id = 'fp-cv';
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;touch-action:none';
  wrap.appendChild(cv);
  const size = () => {
    cv.width = v.clientWidth * 2;
    cv.height = v.clientHeight * 2;
    fpDraw();
  };
  v.addEventListener('loadedmetadata', size);
  setTimeout(size, 50);
  v.addEventListener('play', () => {
    if (FP.shapes.length) {
      FP.shapes = [];
      fpDraw();
    }
  });
  cv.addEventListener('pointerdown', e => {
    const t = ui.fpTool;
    if (!t) return;
    e.preventDefault();
    const p = fpPt(e, cv);
    if (t === 'line') FP.cur = { t, p: [p, p] };
    else {
      if (!FP.cur) FP.cur = { t, p: [p] };
      else FP.cur.p.push(p);
      if (FP.cur.p.length === 3) {
        FP.shapes.push(FP.cur);
        FP.cur = null;
      }
      fpDraw();
    }
  });
  cv.addEventListener('pointermove', e => {
    if (ui.fpTool === 'line' && FP.cur && e.buttons) {
      FP.cur.p[1] = fpPt(e, cv);
      fpDraw();
    }
  });
  cv.addEventListener('pointerup', () => {
    if (ui.fpTool === 'line' && FP.cur) {
      FP.shapes.push(FP.cur);
      FP.cur = null;
      fpDraw();
    }
  });
}
function fpBar(it) {
  const m = it.meta || {};
  const others = Object.values(CMX.items)
    .filter(x => x.id !== it.id && x.kind === 'form' && (x.meta || {}).ex === m.ex && x.owner_id === it.owner_id)
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .slice(0, 4);
  const rate = ui.fpRate || 1;
  const rb = r => '<button class="' + (rate === r ? 'on' : '') + '" data-act="fpRate" data-r="' + r + '" type="button">' + String(r).replace('.', ',') + '×</button>';
  return (
    '<div class="fp-bar">' +
    (m.sets && m.sets.length ? '<p class="small" style="margin:8px 0 0"><b>' + $t('Sätze:') + '</b> ' + esc(fpSetTxt(m.sets)) + '</p>' : '') +
    '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center"><div class="seg" style="margin:0">' +
    rb(0.25) +
    rb(0.5) +
    rb(1) +
    '</div><button class="btn sm" data-act="fpStep" data-d="-1" type="button" aria-label="' +
    esc($t('Ein Bild zurück')) +
    '">‹ 1</button><button class="btn sm" data-act="fpPlay" type="button">▶︎ ❚❚</button><button class="btn sm" data-act="fpStep" data-d="1" type="button" aria-label="' +
    esc($t('Ein Bild vor')) +
    '">1 ›</button></div><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" data-act="fpTool" data-t="line" type="button">' +
    $t('Linie') +
    '</button><button class="btn sm" data-act="fpTool" data-t="angle" type="button">' +
    $t('Winkel') +
    '</button><button class="btn sm" data-act="fpClear" type="button">' +
    $t('Löschen') +
    '</button></div>' +
    (others.length
      ? '<div class="small muted" style="margin-top:10px">' +
        $t('Vergleichen mit') +
        '</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">' +
        others
          .map(
            o =>
              '<button class="chip-btn" data-act="fpCmp" data-id="' +
              esc(it.id) +
              '" data-other="' +
              esc(o.id) +
              '" type="button">' +
              fmtDay(String(o.created_at).slice(0, 10)) +
              '</button>'
          )
          .join('') +
        '</div>'
      : '') +
    '<p class="src" style="margin-top:6px">' +
    $t('Zeichnungen gelten nur für das angehaltene Bild und werden nicht gespeichert. Winkel: drei Punkte tippen (Scheitel in der Mitte).') +
    '</p></div>'
  );
}
const _cmOpenFp = cmOpen;
cmOpen = async function (id) {
  const it = CMX.items[id];
  ui.fpRate = 1;
  const p = _cmOpenFp.apply(this, arguments);
  if (it && it.kind === 'form') {
    const v = document.getElementById('cm-v');
    if (v) {
      if ((it.meta || {}).audio) v.muted = false;
      v.insertAdjacentHTML('afterend', fpBar(it));
      fpAttach(v);
    }
  }
  return p;
};
async function fpCompare(id, other) {
  const a = CMX.items[id],
    b = CMX.items[other];
  if (!a || !b) return;
  const lab = it => fmtDay(String(it.created_at).slice(0, 10)) + (it.meta && it.meta.sets && it.meta.sets.length ? ' · ' + fpSetTxt(it.meta.sets.slice(-1)) : '');
  openSheet(
    sheetHead($t('Vergleich')) +
      '<div class="fp-cmp"><div><div class="small muted">' +
      esc(lab(b)) +
      '</div><video id="fp-v2" muted playsinline style="width:100%;border-radius:10px;background:#000"></video></div><div><div class="small muted">' +
      esc(lab(a)) +
      '</div><video id="fp-v1" muted playsinline style="width:100%;border-radius:10px;background:#000"></video></div></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px"><div class="seg" style="margin:0"><button data-act="fpRate" data-r="0.25" type="button">0,25×</button><button data-act="fpRate" data-r="0.5" type="button">0,5×</button><button class="on" data-act="fpRate" data-r="1" type="button">1×</button></div><button class="btn sm" data-act="fpStep" data-d="-1" type="button">‹ 1</button><button class="btn sm" data-act="fpPlay" type="button">▶︎ ❚❚</button><button class="btn sm" data-act="fpStep" data-d="1" type="button">1 ›</button></div>' +
      '<button class="btn block" data-act="cmOpen" data-id="' +
      esc(id) +
      '" type="button" style="margin-top:10px">' +
      $t('Zurück') +
      '</button>'
  );
  try {
    const [u1, u2] = await Promise.all([cmBlobUrl(a.path), cmBlobUrl(b.path)]);
    const v1 = document.getElementById('fp-v1'),
      v2 = document.getElementById('fp-v2');
    if (v1) v1.src = u1;
    if (v2) v2.src = u2;
  } catch (e) {
    toast($t('Datei konnte nicht geladen werden.'));
  }
}
