'use strict';
/* ======================= VORLAGEN-ABO: ÄNDERUNGEN AN ZUGEWIESENE ATHLETEN (CJ8, Dez. 2026) =======================
   Beim Zuweisen merkt sich der Plan des Athleten pro Einheit und Übungs-Slot einen Fingerabdruck (plan.assign.fp).
   Ändert der Coach später die Vorlage, wird pro Athlet zusammengeführt:
   - Slot beim Athleten unverändert (Fingerabdruck gleich) → neue Fassung aus der Vorlage
   - Slot beim Athleten individuell angepasst → bleibt (geschützt), Fingerabdruck bleibt auf dem alten Stand
   - Slot beim Athleten neu hinzugefügt → bleibt; in der Vorlage gelöscht und beim Athleten unverändert → fällt weg
   Wochenplan (Tage) und Startdatum des Athleten bleiben immer. Optional: „alles überschreiben“ wie bisher. */
function tsHash(o) {
  const s = JSON.stringify(o == null ? null : o);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
const tsHead = s => {
  const c = Object.assign({}, s);
  delete c.add;
  return c;
};
function tsFp(plan) {
  const fp = {};
  (plan.sessions || []).forEach(s => {
    fp[s.k + '|_h'] = tsHash(tsHead(s));
    (s.add || []).forEach(x => (fp[s.k + '|' + x.slot] = tsHash(x)));
  });
  return fp;
}
/* Fingerabdruck beim Senden eines Vorlagen-Plans setzen (nur wenn noch keiner da ist: Einzel-Anpassungen ändern ihn nicht) */
hbWrap('pushPlan', 'tplsync', function (__next, uid, plan) {
  if (plan && plan.assign && plan.assign.tpl && !plan.assign.fp) plan.assign.fp = tsFp(plan);
  return __next.apply(this, Array.prototype.slice.call(arguments, 1));
});
/* Zusammenführen: tpl = neue Vorlage, cur = aktueller Plan des Athleten. Ergebnis + Zahl geschützter Stellen */
function tsMerge(tpl, cur, tplId) {
  const fp = (cur && cur.assign && cur.assign.tpl === tplId && cur.assign.fp) || null;
  const out = clone(tpl);
  let kept = 0;
  const nfp = {};
  if (!cur || !cur.sessions) {
    out.assign = Object.assign({}, cur && cur.assign, { fp: tsFp(out) });
    return { plan: out, kept };
  }
  const same = (key, obj) => fp && fp[key] === tsHash(obj);
  out.sessions = tpl.sessions.map(ts => {
    const cs = cur.sessions.find(s => s.k === ts.k);
    if (!cs) {
      Object.assign(nfp, tsFp({ sessions: [ts] }));
      return clone(ts);
    }
    const hk = ts.k + '|_h';
    let head;
    if (!fp || same(hk, tsHead(cs)) || tsHash(tsHead(cs)) === tsHash(tsHead(ts))) {
      head = tsHead(ts);
      nfp[hk] = tsHash(head);
    } else {
      head = tsHead(cs);
      nfp[hk] = fp[hk];
      kept++;
    }
    const add = [];
    const seen = {};
    (ts.add || []).forEach(x => {
      const key = ts.k + '|' + x.slot;
      seen[x.slot] = 1;
      const c = (cs.add || []).find(y => y.slot === x.slot);
      if (!c) {
        /* beim Athleten entfernt → bleibt entfernt; sonst neu aus der Vorlage */
        if (fp && fp[key]) {
          kept++;
          nfp[key] = fp[key];
        } else {
          add.push(clone(x));
          nfp[key] = tsHash(x);
        }
      } else if (tsHash(c) === tsHash(x) || same(key, c)) {
        add.push(clone(x));
        nfp[key] = tsHash(x);
      } else {
        add.push(clone(c));
        nfp[key] = fp ? fp[key] : tsHash(x);
        kept++;
      }
    });
    (cs.add || []).forEach(c => {
      if (seen[c.slot]) return;
      const key = ts.k + '|' + c.slot;
      if (fp && fp[key] && same(key, c)) return; /* in der Vorlage gelöscht, beim Athleten unverändert */
      add.push(clone(c));
      if (fp && fp[key]) nfp[key] = fp[key];
      kept++;
    });
    return ts.add || cs.add ? Object.assign(head, { add }) : head;
  });
  /* Einheiten nur beim Athleten (selbst ergänzt oder angepasst) bleiben */
  cur.sessions.forEach(cs => {
    if (out.sessions.some(s => s.k === cs.k)) return;
    const hk = cs.k + '|_h';
    if (fp && fp[hk] && same(hk, tsHead(cs)) && (cs.add || []).every(x => same(cs.k + '|' + x.slot, x))) return;
    out.sessions.push(clone(cs));
    kept++;
  });
  if (cur.dayMap) out.dayMap = clone(cur.dayMap);
  ['targets', 'note', 'cover', 'line', 'chk', 'cform', 'habits'].forEach(f => {
    if (cur[f] !== undefined && out[f] === undefined) out[f] = clone(cur[f]);
  });
  out.assign = Object.assign({}, cur.assign, { tpl: tplId, fp: nfp, upd: new Date().toISOString() });
  out.by = 'coach';
  return { plan: out, kept };
}
tplPropagateSheet = function (t) {
  const n = (t.assigned || []).length;
  if (!n) return;
  openSheet(
    sheetHead($t('Vorlage gespeichert')) +
      '<p style="margin-top:8px">' +
      $tf('Willst du die Änderung auch an die {n} zugewiesenen Athleten senden?', { n }) +
      '</p><p class="small muted">' +
      $t('Fortschritt, Planwoche und Trainingstage bleiben. Übungen, die du bei einzelnen Athleten angepasst hast, bleiben ebenfalls; nur unveränderte Stellen bekommen die neue Fassung.') +
      '</p><label class="cons-ok small"><input type="checkbox" id="ts-all"> <span>' +
      $t('Auch individuelle Anpassungen überschreiben') +
      '</span></label>' +
      '<button class="btn brand block" style="margin-top:8px" data-act="tplProp" data-id="' +
      t.id +
      '" type="button">' +
      $t('An alle zugewiesenen senden') +
      '</button><button class="btn block fog" style="margin-top:8px" data-act="closeSheet" type="button">' +
      $t('Nur für neue Zuweisungen') +
      '</button>'
  );
};
tplPropagate = async function (id) {
  const t = tplById(id);
  if (!t) return;
  const all = !!($('#ts-all') || {}).checked;
  let ok = 0,
    kept = 0,
    who = 0;
  for (const a of t.assigned || []) {
    let plan;
    try {
      if (all) {
        plan = clone(t.plan);
        plan.assign = { tpl: t.id, at: a.at, startAt: a.startAt };
        plan.by = 'coach';
      } else {
        const r = await api('/rest/v1/plans?user_id=eq.' + a.uid + '&select=plan');
        const cur = r && r[0] && r[0].plan;
        /* Athlet hat inzwischen einen anderen Plan → nicht anfassen */
        if (cur && cur.assign && cur.assign.tpl && cur.assign.tpl !== t.id) continue;
        const m = tsMerge(tplClean(t.plan), cur, t.id);
        plan = m.plan;
        plan.assign.at = plan.assign.at || a.at;
        plan.assign.startAt = plan.assign.startAt || a.startAt;
        if (m.kept) {
          kept += m.kept;
          who++;
        }
      }
      await pushPlan(a.uid, plan);
      if (ADMIN.plans) ADMIN.plans[a.uid] = plan;
      ok++;
    } catch (e) {
      logErr('tplsync:prop', e, 1);
    }
  }
  closeSheet();
  toast(
    kept
      ? $tf('An {n} Athleten gesendet · {k} individuelle Anpassungen bei {w} Athleten behalten', { n: ok, k: kept, w: who })
      : $tf('An {n} Athleten gesendet', { n: ok })
  );
};
