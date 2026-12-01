const LANG = process.argv[2] || 'de';
/* Lücken openGym N43 Passkeys. Aufruf: node tests/passkey.cjs de|ru
   Alt: Desktop D7 Teil 1 (Essen und Training in 2 Spalten) und Teil 2 (Wochenplaner, Tag kopieren, Rezept mit Kochgewicht, Verlauf 2×2). Aufruf: node tests/d7.cjs de|ru
   Basis: Ablauf-Test: spielt die wichtigsten Abläufe mit echten Klicks durch (ohne Backend) und prüft, was danach gespeichert ist.
   Ergänzt tests/smoke.cjs, das nur das Anzeigen aller Ansichten prüft. Aufruf: node tests/flows.cjs */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'www');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0].replace(/\/$/, '/index.html')));
  fs.readFile(p, (e, buf) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    res.end(buf);
  });
});
const fails = [];
let steps = 0;
const ok = (cond, label, info) => { steps++; if (!cond) fails.push(label + (info !== undefined ? ' → ' + JSON.stringify(info) : '')); };

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, geolocation: { latitude: 50.1, longitude: 8.6, accuracy: 5 }, permissions: ['geolocation'], });
  await ctx.route('**/*supabase.co/**', r => r.abort());
  await ctx.route(/openfoodfacts|openfreemap|exercise-dataset/, r => r.abort());
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('pki')) { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); sessionStorage.setItem('pki', '1'); } }, LANG);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.accept()); page.on('console', m => /hook|CSP|Refused/i.test(m.text()) && console.log('CON', m.text()));
  const go = async h => { await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(350); };
  const ev = (f, a) => page.evaluate(f, a);
  const boot = async () => { await page.goto(base); await page.waitForTimeout(700); };
  await boot();
  await page.evaluate(() => { localStorage.setItem('hb_setall', '1'); }); /* Einstellungen: alle Bereiche aufgeklappt (seit hb-v151) */
  /* Attrappen: Supabase-Passkey-Endpunkte, WebAuthn im Browser, afterAuth */
  await ev(() => {
    window.__pk = [];
    sessionStorage.removeItem('hb_pk');
    const tok = { access_token: 'at', refresh_token: 'rt', expires_in: 3600, user: { id: 'u1' } };
    sbFetch = async (p, o) => {
      window.__pk.push(p);
      if (p === '/auth/v1/passkeys/authentication/options') return { challenge_id: 'c1', options: { challenge: 'AAAA', rpId: 'localhost' } };
      if (p === '/auth/v1/passkeys/authentication/verify') { const b = JSON.parse(o.body); if (b.challenge_id !== 'c1' || b.credential.id !== 'cred1') throw new Error('bad'); return tok; }
      if (p === '/auth/v1/passkeys/registration/options') return { challenge_id: 'c2', options: { challenge: 'AAAA', rp: { id: 'localhost', name: 'HB' }, user: { id: 'AAAA', name: 'x', displayName: 'x' }, pubKeyCredParams: [] } };
      if (p === '/auth/v1/passkeys/registration/verify') return { id: 'pk1' };
      if (p === '/auth/v1/passkeys') return [{ id: 'pk1', friendly_name: 'Chrome', created_at: '2026-11-29T10:00:00Z' }];
      if (p.indexOf('/rest/v1/profiles') === 0) return [{ id: 'u1', username: 'orzu', role: 'athlete' }];
      if (p.indexOf('/functions/v1/hb-auth') === 0) return { email: false, has: true };
      return [];
    };
    Object.defineProperty(navigator, 'credentials', { value: { get: async () => ({ id: 'cred1', toJSON: () => ({ id: 'cred1', type: 'public-key', response: {} }) }), create: async () => ({ id: 'cred2', toJSON: () => ({ id: 'cred2', type: 'public-key', response: {} }) }) }, configurable: true });
    PublicKeyCredential.parseRequestOptionsFromJSON = o => o;
    PublicKeyCredential.parseCreationOptionsFromJSON = o => o;
    afterAuth = async () => { window.__aa = 1; };
    ONB.step = 'login';
  });
  await go('#start'); await page.waitForTimeout(400); await ev(() => render()); await page.waitForTimeout(400);
  ok(await ev(() => !!document.querySelector('[data-act="pkSignIn"]')), 'Knopf „Mit Passkey anmelden“');
  await page.click('[data-act="pkSignIn"]'); await page.waitForTimeout(600);
  ok(await ev(() => window.__aa === 1 && AUTH && AUTH.uid === 'u1' && AUTH.access_token === 'at'), 'Anmeldung per Passkey setzt die Sitzung');
  /* Verwaltung */
  await ev(() => { S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 }; save(); });
  await go('#mehr'); await page.waitForTimeout(700);
  ok(await ev(() => !!document.getElementById('pkcard') && /Chrome/.test(document.getElementById('pkcard').textContent)), 'Passkey-Liste unter Mehr');
  await page.click('[data-act="pkAdd"]'); await page.waitForTimeout(500);
  ok(await ev(() => window.__pk.includes('/auth/v1/passkeys/registration/verify')), 'Passkey hinzufügen ruft verify');
  /* ohne Freischaltung kein Knopf */
  await ev(() => { PK.ok = null; sessionStorage.removeItem('hb_pk'); const f = sbFetch; sbFetch = async (p, o) => { if (p === '/auth/v1/passkeys/authentication/options') { const e = new Error('x'); e.body = { error_code: 'passkey_disabled' }; throw e; } return f(p, o); }; AUTH = null; ONB.step = 'login'; });
  await go('#start'); await page.waitForTimeout(400); await ev(() => render()); await page.waitForTimeout(300);
  ok(await ev(() => !document.querySelector('[data-act="pkSignIn"]')), 'ausgeblendet, solange Passkeys aus sind');
  ok(!errs.length, 'keine JS-Fehler', errs.slice(0, 3));
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
})();
