'use strict';
/* ======================= PASSKEYS (N43, Web-Version) =======================
   Anmelden ohne Passwort per Fingerabdruck, Gesicht oder Geräte-PIN (WebAuthn über Supabase Auth, Beta seit 05/2026).
   Nur im Browser: in der Android-App passt die Herkunft (https://localhost) nicht zur Relying Party (orzu95.github.io);
   dafür bräuchte es später die Credential-Manager-Anbindung und Digital Asset Links.
   Erscheint erst, wenn Passkeys im Supabase-Dashboard eingeschaltet sind (Probe-Abfrage, Ergebnis pro Sitzung gemerkt).
   Endpunkte: /auth/v1/passkeys/registration/{options,verify}, /auth/v1/passkeys/authentication/{options,verify}, /auth/v1/passkeys[/id]. */
const PK = { ok: null, list: null, busy: false };
const pkNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const pkSupported = () => !pkNative() && !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);

/* base64url ↔ ArrayBuffer (Rückfall für Browser ohne parse…FromJSON / toJSON) */
const pkB2A = s => {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
};
const pkA2B = b =>
  btoa(String.fromCharCode(...new Uint8Array(b)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
function pkCreateOpts(o) {
  if (PublicKeyCredential.parseCreationOptionsFromJSON) return PublicKeyCredential.parseCreationOptionsFromJSON(o);
  return Object.assign({}, o, {
    challenge: pkB2A(o.challenge),
    user: Object.assign({}, o.user, { id: pkB2A(o.user.id) }),
    excludeCredentials: (o.excludeCredentials || []).map(c => Object.assign({}, c, { id: pkB2A(c.id) }))
  });
}
function pkGetOpts(o) {
  if (PublicKeyCredential.parseRequestOptionsFromJSON) return PublicKeyCredential.parseRequestOptionsFromJSON(o);
  return Object.assign({}, o, { challenge: pkB2A(o.challenge), allowCredentials: (o.allowCredentials || []).map(c => Object.assign({}, c, { id: pkB2A(c.id) })) });
}
function pkJSON(c) {
  if (typeof c.toJSON === 'function') return c.toJSON();
  const r = c.response,
    out = { id: c.id, rawId: pkA2B(c.rawId), type: c.type, clientExtensionResults: c.getClientExtensionResults(), authenticatorAttachment: c.authenticatorAttachment || undefined, response: { clientDataJSON: pkA2B(r.clientDataJSON) } };
  if (r.attestationObject) {
    out.response.attestationObject = pkA2B(r.attestationObject);
    if (r.getTransports) out.response.transports = r.getTransports();
  } else {
    out.response.authenticatorData = pkA2B(r.authenticatorData);
    out.response.signature = pkA2B(r.signature);
    if (r.userHandle) out.response.userHandle = pkA2B(r.userHandle);
  }
  return out;
}
const pkErr = e => {
  const c = (e && e.body && (e.body.error_code || e.body.code)) || (e && e.name) || '';
  if (c === 'NotAllowedError' || c === 'AbortError') return $t('Abgebrochen.');
  if (c === 'passkey_disabled') return $t('Passkeys sind noch nicht freigeschaltet.');
  if (c === 'webauthn_credential_exists') return $t('Dieses Gerät ist schon als Passkey gespeichert.');
  if (c === 'webauthn_credential_not_found') return $t('Dieser Passkey ist keinem Konto zugeordnet.');
  if (c === 'too_many_passkeys') return $t('Zu viele Passkeys. Lösch zuerst einen alten.');
  return errTxt(e);
};
const pkOpts = o => (o && o.options && o.options.publicKey) || (o && o.options) || o;

/* Ist die Funktion serverseitig an? (einmal pro Sitzung) */
async function pkProbe() {
  if (PK.ok !== null || !pkSupported()) return;
  const c = sessionStorage.getItem('hb_pk');
  if (c) {
    PK.ok = c === '1';
    return;
  }
  PK.ok = false;
  try {
    const r = await sbFetch('/auth/v1/passkeys/authentication/options', { method: 'POST', body: '{}' }, 8000);
    PK.ok = !!(r && r.challenge_id);
  } catch (e) {
    PK.ok = false;
  }
  try {
    sessionStorage.setItem('hb_pk', PK.ok ? '1' : '0');
  } catch (e) {}
  if (PK.ok && (route.name === 'start' || route.name === 'mehr')) render();
}

async function pkSignIn() {
  if (PK.busy) return;
  PK.busy = true;
  ONB.err = '';
  try {
    const o = await sbFetch('/auth/v1/passkeys/authentication/options', { method: 'POST', body: '{}' });
    const cred = await navigator.credentials.get({ publicKey: pkGetOpts(pkOpts(o)) });
    const j = await sbFetch('/auth/v1/passkeys/authentication/verify', { method: 'POST', body: JSON.stringify({ challenge_id: o.challenge_id, credential: pkJSON(cred) }) });
    const ses = j && (j.session || (j.access_token ? j : null));
    if (!ses || !ses.user) throw new Error('no_session');
    setAuth(ses);
    await loadProfile();
    PK.busy = false;
    await afterAuth();
  } catch (e) {
    PK.busy = false;
    ONB.err = pkErr(e);
    ONB.busy = false;
    render();
  }
}
async function pkLoad() {
  if (!AUTH) return;
  try {
    const r = await api('/auth/v1/passkeys');
    PK.list = Array.isArray(r) ? r : (r && r.passkeys) || [];
  } catch (e) {
    PK.list = [];
  }
  if (route.name === 'mehr') render();
}
async function pkAdd() {
  if (PK.busy) return;
  PK.busy = true;
  try {
    const o = await api('/auth/v1/passkeys/registration/options', { method: 'POST', body: '{}' });
    const cred = await navigator.credentials.create({ publicKey: pkCreateOpts(pkOpts(o)) });
    await api('/auth/v1/passkeys/registration/verify', { method: 'POST', body: JSON.stringify({ challenge_id: o.challenge_id, credential: pkJSON(cred) }) });
    toast($t('Passkey gespeichert. Ab jetzt kannst du dich ohne Passwort anmelden.'));
    PK.list = null;
    pkLoad();
  } catch (e) {
    toast(pkErr(e));
  }
  PK.busy = false;
}
async function pkDel(id) {
  try {
    await api('/auth/v1/passkeys/' + encodeURIComponent(id), { method: 'DELETE' });
  } catch (e) {
    toast(pkErr(e));
  }
  PK.list = null;
  pkLoad();
}

/* Anmeldeseite: Knopf „Mit Passkey anmelden“ über „Passwort vergessen?“ */
hbWrap('viewStart', 'passkey', function (__next) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (ONB.step !== 'login' || !pkSupported()) return h;
  pkProbe();
  if (!PK.ok) return h;
  const btn = '<button class="btn block fog" data-act="pkSignIn" type="button" style="margin-top:10px">🔑 ' + $t('Mit Passkey anmelden') + '</button>';
  const i = h.indexOf('<button class="btn block" data-act="onbForgot"');
  return i < 0 ? h : h.slice(0, i) + btn + h.slice(i);
});
/* Konto-Karte: Passkeys verwalten */
hbFilter('accountCard', 'passkey', function (h) {
  if (!AUTH || VIEW || !pkSupported()) return h;
  pkProbe();
  if (!PK.ok) return h;
  if (PK.list === null) {
    PK.list = [];
    pkLoad();
  }
  const fmtD = s => (s ? fmtDay(String(s).slice(0, 10)) : '–');
  return (
    h +
    '<div class="card" id="pkcard"><h2>' +
    $t('Passkeys') +
    '</h2><p class="small">' +
    $t('Anmelden ohne Passwort mit Fingerabdruck, Gesicht oder Geräte-PIN. Dein Passwort bleibt zusätzlich gültig.') +
    '</p>' +
    (PK.list.length
      ? '<div class="list" style="margin:8px 0">' +
        PK.list
          .map(
            p =>
              '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span>' +
              esc(p.friendly_name || $t('Passkey')) +
              '<br><span class="small muted">' +
              $t('Angelegt') +
              ' ' +
              fmtD(p.created_at) +
              (p.last_used_at ? ' · ' + $t('zuletzt genutzt') + ' ' + fmtD(p.last_used_at) : '') +
              '</span></span><button class="lnk small" data-act="pkDel" data-id="' +
              esc(p.id) +
              '" type="button">' +
              $t('Löschen') +
              '</button></div>'
          )
          .join('') +
        '</div>'
      : '') +
    '<button class="btn" data-act="pkAdd" type="button" style="margin-top:6px">' +
    $t('Passkey hinzufügen') +
    '</button><p class="small muted" style="margin-top:8px">' +
    $t('Gilt für die Web-Version. In der Android-App meldest du dich weiter mit Passwort an.') +
    '</p></div>'
  );
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'pkSignIn') pkSignIn();
  else if (a === 'pkAdd') pkAdd();
  else if (a === 'pkDel') pkDel(b.dataset.id);
});
