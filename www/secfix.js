'use strict';
/* ======================= SICHERHEIT: FREMDE DATEN ENTSCHÄRFEN (Review 01.12.2026, Befund 2) =======================
   Zustand, Zusammenfassung und Plan eines Athleten schreibt der Athlet selbst. In der Coach-Ansicht landen diese Werte an manchen Stellen
   ohne esc() im HTML. Zweite Schutzschicht: Alles, was der Coach über andere Konten lädt (user_state, plans), wird beim Laden entschärft:
   in Texten und Schlüsseln werden < > " ' ` durch harmlose Ersatzzeichen ersetzt. Eigene Daten (user_id = AUTH.uid) bleiben unverändert. */
const DEFANG_MAP = { '<': '‹', '>': '›', '"': '″', "'": '’', '`': 'ʼ' };
const defangStr = s => (/[<>"'`]/.test(s) ? s.replace(/[<>"'`]/g, c => DEFANG_MAP[c]) : s);
function defang(x, depth) {
  depth = depth || 0;
  if (depth > 40 || x == null) return x;
  if (typeof x === 'string') return defangStr(x);
  if (Array.isArray(x)) return x.map(v => defang(v, depth + 1));
  if (typeof x === 'object') {
    const o = {};
    for (const k in x) if (Object.prototype.hasOwnProperty.call(x, k)) o[defangStr(k)] = defang(x[k], depth + 1);
    return o;
  }
  return x;
}
const FOREIGN_RX = /^\/rest\/v1\/(user_state|plans)\?user_id=(eq|in)\.\(?([0-9a-f,-]+)/i;
const __sec_api = api;
api = async function (path, opts) {
  const r = await __sec_api.apply(this, arguments);
  try {
    const m = typeof path === 'string' && (!opts || !opts.method || opts.method === 'GET') ? FOREIGN_RX.exec(path) : null;
    if (m && !(AUTH && m[3] === AUTH.uid)) return defang(r);
  } catch (e) {
    logErr('secfix:api', e, 1);
  }
  return r;
};
