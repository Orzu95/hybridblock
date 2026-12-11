/* Hybridblock – Bearbeitungskontext: Für wen wird gerade geplant?
   Im Plan-Editor und in der Bibliothek „für Athlet“ dürfen nie die eigenen Einstellungen des Coaches wirken
   (Schwerpunkte, Geräte, ausgeschlossene Übungen, Geschlecht, Fragebogen).
   - eigener Plan (oder Coach-Ansicht, S ist dann der Athlet): S.settings
   - Athlet aus dem Team: dessen gespeicherte Einstellungen (werden bei Bedarf nachgeladen)
   - Vorlage: neutral, nur Ziel/Niveau/Tage aus den Vorlagen-Tags */
'use strict';
const TGT_NEUTRAL = Object.freeze({ prio: Object.freeze([]), missingEq: Object.freeze([]), noEx: Object.freeze([]), sex: '', q: Object.freeze({}) });
/* Wer ist gerade Ziel? 'me' | 'tpl:…' | Athleten-uid */
function tgtUid() {
  if (typeof route === 'undefined' || !route) return 'me';
  if (route.name === 'plan' && typeof planTarget === 'function') return planTarget(route.arg);
  if (route.name === 'library' && typeof ui !== 'undefined' && ui.libFor) return ui.libFor;
  return 'me';
}
const TGT_LOAD = {},
  TGT_MEMO = {};
function tgtAthSettings(uid) {
  const st = ADMIN.states && ADMIN.states[uid];
  if (st === undefined && !TGT_LOAD[uid] && typeof loadClientState === 'function') {
    TGT_LOAD[uid] = 1;
    loadClientState(uid)
      .catch(() => (ADMIN.states[uid] = null))
      .finally(() => {
        if (tgtUid() === uid) render();
      });
  }
  const s = (st && st.state && st.state.settings) || TGT_NEUTRAL.q;
  const intake = ((ADMIN.reqs && ADMIN.reqs[uid]) || {}).intake || TGT_NEUTRAL.q;
  const c = TGT_MEMO[uid];
  if (c && c.s === s && c.i === intake) return c.v;
  const v = Object.assign({}, TGT_NEUTRAL, s, { prio: s.prio, q: Object.assign({}, intake, s.q || {}) });
  TGT_MEMO[uid] = { s, i: intake, v };
  return v;
}
function tgtSettings(uid) {
  uid = uid || tgtUid();
  if (uid === 'me') return (typeof S !== 'undefined' && S && S.settings) || TGT_NEUTRAL;
  if (typeof isTplUid === 'function' && isTplUid(uid)) {
    const t = typeof tplById === 'function' ? tplById(uid.slice(4)) : null;
    const g = (t && t.tags) || {};
    return Object.assign({}, TGT_NEUTRAL, { q: { goal: g.goal, level: g.level, days: g.days, focus: g.focus } });
  }
  return tgtAthSettings(uid);
}
const tgtIsMe = () => tgtUid() === 'me';
/* Schwerpunkt-Muskeln des Ziels (gleiche Regel wie prioMuscles, aber für beliebige Einstellungen) */
function tgtPrio(st) {
  st = st || tgtSettings();
  if (Array.isArray(st.prio)) return st.prio.filter(m => MUSCLES[m]).slice(0, 4);
  const fo = (st.q || {}).focus;
  return fo === 'lower' ? ['g', 'q', 'h'] : fo === 'upper' ? ['ch', 'b', 'sd'] : [];
}
