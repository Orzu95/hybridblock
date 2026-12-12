'use strict';
/* ======================= CHAT IN ECHTZEIT (CJ5, Dez. 2026) =======================
   Supabase Realtime „Broadcast“ ohne Datenbank-Änderung: Jedes Konto hört auf seinem eigenen Kanal hbc-<uid>.
   Nach dem Senden schickt die App nur einen Klingel-Hinweis {f: Absender} an den Kanal des Empfängers – keine Inhalte.
   Der Empfänger lädt daraufhin die Nachrichten wie bisher über die geschützte Schnittstelle (RLS). Der bisherige Abruf
   (8 s im offenen Chat, 20 s Übersicht, 60 s ungelesen) bleibt als Rückfall, z. B. für automatische Nachrichten. */
const RT = { ws: null, uid: null, ref: 0, hb: null, retry: 0, t: null, live: false };
function rtUrl() {
  return SB.url.replace(/^https/, 'wss') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(SB.key) + '&vsn=1.0.0';
}
function rtSend(o) {
  if (RT.ws && RT.ws.readyState === 1) RT.ws.send(JSON.stringify(Object.assign({ ref: String(++RT.ref) }, o)));
}
function rtStop() {
  clearInterval(RT.hb);
  clearTimeout(RT.t);
  if (RT.ws)
    try {
      RT.ws.onclose = null;
      RT.ws.close();
    } catch (e) {}
  RT.ws = null;
  RT.uid = null;
  RT.live = false;
}
async function rtStart() {
  RT.t = null;
  /* automatisierte Tests: keine echte Verbindung, außer der Test fordert sie an */
  if (navigator.webdriver && !window.__wantRt) return;
  if (typeof WebSocket === 'undefined' || typeof chatOn !== 'function' || !chatOn()) return rtStop();
  if (RT.ws && RT.uid === AUTH.uid) return;
  clearInterval(RT.hb);
  if (RT.ws)
    try {
      RT.ws.onclose = null;
      RT.ws.close();
    } catch (e) {}
  let tk;
  try {
    tk = await token();
  } catch (e) {
    return;
  }
  const ws = new WebSocket(rtUrl());
  RT.ws = ws;
  RT.uid = AUTH.uid;
  ws.onopen = () => {
    RT.retry = 0;
    rtSend({ topic: 'realtime:hbc-' + RT.uid, event: 'phx_join', payload: { config: { broadcast: { self: false }, presence: { key: '' } }, access_token: tk }, join_ref: '1' });
    RT.hb = setInterval(() => rtSend({ topic: 'phoenix', event: 'heartbeat', payload: {} }), 25000);
  };
  ws.onmessage = e => {
    let m;
    try {
      m = JSON.parse(e.data);
    } catch (x) {
      return;
    }
    if (m.event === 'phx_reply' && m.payload && m.payload.status === 'ok' && m.topic !== 'phoenix') RT.live = true;
    if (m.event === 'broadcast' && m.payload && m.payload.event === 'msg') rtPing(m.payload.payload || {});
  };
  ws.onclose = () => {
    clearInterval(RT.hb);
    RT.ws = null;
    RT.live = false;
    RT.t = setTimeout(rtStart, Math.min(60000, 2000 * Math.pow(2, RT.retry++)));
  };
  ws.onerror = () => {};
}
/* Hinweis eingetroffen: Nachrichten neu laden */
function rtPing(p) {
  try {
    if (typeof chatUnread === 'function') chatUnread();
    if (route.name === 'chat' && typeof chatPair === 'function') {
      const pr = chatPair(route.arg);
      if (pr && (!p.f || p.f === pr.coach_id || p.f === pr.athlete_id)) {
        const ta = document.getElementById('chat-text');
        ui.chatDraft = ta ? ta.value : ui.chatDraft;
        chatLoad(pr)
          .then(() => {
            render();
            chatMarkRead(pr);
          })
          .catch(() => {});
      }
    }
    if (typeof m3On === 'function' && m3On() && typeof chatsLoad === 'function') chatsLoad().then(() => render()).catch(() => {});
  } catch (e) {}
}
/* Nach dem Senden den Empfänger anklingeln */
async function rtNotify(to) {
  if (!to) return;
  try {
    const tk = await token();
    await fetch(SB.url + '/realtime/v1/api/broadcast', {
      method: 'POST',
      headers: { apikey: SB.key, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ topic: 'hbc-' + to, event: 'msg', payload: { f: AUTH.uid } }] })
    });
  } catch (e) {}
}
const _chatSendRt = chatSend;
chatSend = async function (pair) {
  const r = await _chatSendRt.apply(this, arguments);
  rtNotify(pair.coach_id === AUTH.uid ? pair.athlete_id : pair.coach_id);
  return r;
};
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') rtStart();
});
setInterval(() => {
  if (typeof AUTH !== 'undefined' && AUTH && !VIEW && !RT.ws && !RT.t) rtStart();
  else if ((!AUTH || VIEW) && RT.ws) rtStop();
}, 5000);
