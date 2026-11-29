import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

/* Webhook-Weiterleitung für die Web-Version (dort erlaubt die Content-Security-Policy keine Verbindungen zu fremden Adressen).
   Nur für angemeldete Nutzer. Ziel muss https sein, keine lokalen oder privaten Adressen, Inhalt höchstens 4 KB,
   höchstens 40 Aufrufe pro Stunde und Nutzer (pro Instanz). Die Signatur (Feld sig) berechnet die App selbst. */
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const HITS = new Map<string, number[]>();

function badHost(h: string) {
  h = h.toLowerCase().replace(/^\[|\]$/g, '');
  if (h === 'localhost' || /\.(local|localhost|internal|lan|home|arpa)$/.test(h) || !h.includes('.') && !h.includes(':')) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) {
    const [a, b] = h.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  if (h.includes(':')) return h === '::1' || /^(fc|fd|fe80|::ffff)/.test(h) || h === '::';
  return false;
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const token = (req.headers.get('authorization') || '').replace(/^Bearer /i, '');
  const { data: u } = await db.auth.getUser(token);
  const uid = u && u.user && u.user.id;
  if (!uid) return json({ error: 'auth' }, 401);
  const now = Date.now();
  const list = (HITS.get(uid) || []).filter(t => now - t < 3600_000);
  if (list.length >= 40) return json({ error: 'limit' }, 429);
  list.push(now);
  HITS.set(uid, list);
  let b: { url?: string; body?: string };
  try {
    b = await req.json();
  } catch {
    return json({ error: 'json' }, 400);
  }
  let url: URL;
  try {
    url = new URL(String(b.url || ''));
  } catch {
    return json({ error: 'url' }, 400);
  }
  if (url.protocol !== 'https:' || url.username || url.password || (url.port && url.port !== '443') || badHost(url.hostname)) return json({ error: 'url' }, 400);
  const body = String(b.body || '');
  if (body.length > 4096) return json({ error: 'size' }, 413);
  try {
    const r = await fetch(url, { method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/json', 'User-Agent': 'Hybridblock-Webhook' }, body, signal: AbortSignal.timeout(6000) });
    return json({ ok: r.ok, status: r.status });
  } catch {
    return json({ ok: false, status: 0 });
  }
});
