const LANG = process.argv[2] || 'de';
/* Unübersetzte Stellen: schlägt fehl, wenn auf Englisch oder Russisch noch deutscher Text sichtbar wäre.
   Teil A (ohne Browser, jede Sprache): 1) jeder feste Text in $t(), $tf() und $tp() wird so zerlegt, wie i18n.js es tut, und braucht einen
   Wörterbucheintrag; 2) beide Wörterbücher haben dieselben Schlüssel; 3) jedes Objekt der Form { de, en, ru } ist vollständig.
   Teil B (Browser, nur en und ru): öffnet die App ohne Backend, geht durch erste Einrichtung, alle Ansichten in drei Stufen, Dialoge der
   Hauptansichten, alle Plan-Detailseiten und Vorschaukarten, Einheiten der 32 neuen Pläne aus der ersten, mittleren und letzten Woche sowie die
   Coach-Ansichten und sucht in jedem sichtbaren Text nach deutschen Resten.
   Bewusste Ausnahmen stehen in tests/untranslated-ok.json. Aufruf: node tests/untranslated.cjs de|en|ru [-v] */
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const acorn = require('acorn');
const ROOT = path.join(__dirname, '..', 'www');
const OKF = JSON.parse(fs.readFileSync(path.join(__dirname, 'untranslated-ok.json'), 'utf8'));
const VERBOSE = process.argv.includes('-v');
const fails = [];
let steps = 0;
const ok = (cond, label, info) => { steps++; if (!cond) fails.push(label + (info !== undefined ? ' → ' + JSON.stringify(info) : '')); };
const SAME = new Set(OKF.gleich);
const TECH = new Set(OKF.technisch);
const LETTERS = /[A-Za-zÄÖÜäöüß]{2}/;

/* ---------- Wörterbücher und Quelltexte ---------- */
const loadDict = l => {
  const ctx = vm.createContext({ I18N: { en: {}, ru: {} } });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'lang-' + l + '.js'), 'utf8'), ctx);
  return ctx.I18N[l];
};
const DICT = { en: loadDict('en'), ru: loadDict('ru') };
const files = fs.readdirSync(ROOT).filter(f => f.endsWith('.js') && !/^lang-/.test(f));
const stat = n => {
  if (!n) return null;
  if (n.type === 'Literal' && typeof n.value === 'string') return n.value;
  if (n.type === 'TemplateLiteral' && !n.expressions.length) return n.quasis[0].value.cooked;
  if (n.type === 'BinaryExpression' && n.operator === '+') { const a = stat(n.left), b = stat(n.right); return a != null && b != null ? a + b : null; }
  return null;
};
/* Feste Texte eines Arguments: der Wert selbst oder, bei „a ? 'X' : 'Y'“ und „x || 'Y'“, jeder feste Zweig */
const branches = (n, out) => {
  const s = stat(n);
  if (s != null) out.push(s);
  else if (n && n.type === 'ConditionalExpression') { branches(n.consequent, out); branches(n.alternate, out); }
  else if (n && n.type === 'LogicalExpression') { branches(n.left, out); branches(n.right, out); }
  return out;
};
const litVal = v => (v.type === 'Literal' ? v.value : v.type === 'ArrayExpression' ? v.elements.map(litVal) : v.type === 'ObjectExpression' ? Object.fromEntries(v.properties.filter(p => p.key).map(p => [p.key.name || p.key.value, litVal(p.value)])) : v.type === 'TemplateLiteral' && !v.expressions.length ? v.quasis[0].value.cooked : undefined);
const calls = []; // { f, line, fn, s, b }
const langObjs = []; // { f, line, de, en, ru }
for (const f of files) {
  let ast;
  try { ast = acorn.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'), { ecmaVersion: 'latest', sourceType: 'script', locations: true }); } catch (e) { ok(false, 'Datei lesbar: ' + f, e.message); continue; }
  const walk = n => {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && /^\$t[fp]?$/.test(n.callee.name) && n.arguments.length) {
      const b = n.callee.name === '$tp' && n.arguments[1] ? stat(n.arguments[1]) : null;
      for (const s of branches(n.arguments[0], [])) calls.push({ f, line: n.loc.start.line, fn: n.callee.name, s, b });
    }
    if (n.type === 'ObjectExpression') {
      const m = {};
      n.properties.forEach(p => { if (p.key) m[p.key.name || p.key.value] = p.value; });
      if (m.de && (m.en || m.ru) && Object.keys(m).every(k => /^(de|en|ru)$/.test(k))) langObjs.push({ f, line: n.loc.start.line, de: litVal(m.de), en: m.en && litVal(m.en), ru: m.ru && litVal(m.ru) });
    }
    for (const k in n) { const v = n[k]; if (k === 'loc' || !v) continue; if (Array.isArray(v)) v.forEach(walk); else if (typeof v.type === 'string') walk(v); }
  };
  walk(ast);
}

/* ---------- Teil A ---------- */
const staticCheck = lang => {
  /* i18n.js selbst ausführen (ohne den Teil für den Sprachwechsel, der das DOM braucht), damit die Zerlegung dieselbe ist wie in der App */
  const ctx = vm.createContext({ localStorage: { getItem: k => (k === 'hb_lang' ? lang : null), setItem() {} }, navigator: { language: lang }, document: { documentElement: {}, write() {} }, console });
  const src = fs.readFileSync(path.join(ROOT, 'i18n.js'), 'utf8');
  vm.runInContext(src.slice(0, src.indexOf('/* Hinweis vor dem Neustart')), ctx, { filename: 'i18n.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'lang-' + lang + '.js'), 'utf8'), ctx);
  vm.runInContext('var __miss = []; const __o = $tx; $tx = function (x) { const m = /^(\\s*)([\\s\\S]*?)(\\s*)$/.exec(x); if (m[2] && I18N[LANG][m[2]] == null) __miss.push(m[2]); return __o(x); };', ctx);
  const miss = new Map();
  for (const c of calls) {
    ctx.__s = c.s;
    ctx.__b = c.b;
    vm.runInContext('__miss.length = 0; ' + (c.fn === '$tp' && c.b != null ? '$tp(__s, __b)' : '$t(__s)') + ';', ctx);
    for (const m of vm.runInContext('__miss.slice()', ctx)) {
      /* nur Stücke, die im deutschen Ausgangstext stehen (sonst ist es schon die Übersetzung), mit Buchstaben und ohne Ausnahme */
      if (!LETTERS.test(m) || (c.s + ' ' + (c.b || '')).indexOf(m) < 0 || SAME.has(m) || TECH.has(m)) continue;
      if (!miss.has(m)) miss.set(m, c.f + ':' + c.line);
    }
  }
  ok(calls.length > 5000, lang + ': feste Texte in $t() gefunden', calls.length);
  ok(!miss.size, lang + ': Texte in $t() ohne Wörterbucheintrag (' + miss.size + ')', [...miss].slice(0, 25).map(x => x[0] + ' ⟵ ' + x[1]));
  /* { de, en, ru }-Objekte */
  const bad = [];
  const shape = (a, b, at) => {
    if (typeof a === 'string') { if (a.trim() && (typeof b !== 'string' || !b.trim())) bad.push(at + ' fehlt: ' + a.slice(0, 50)); return; }
    if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length) bad.push(at + ' andere Länge'); else a.forEach((x, i) => shape(x, b[i], at + '[' + i + ']')); return; }
    if (a && typeof a === 'object') { if (!b || typeof b !== 'object') bad.push(at + ' fehlt'); else for (const k of Object.keys(a)) shape(a[k], b[k], at + '.' + k); }
  };
  for (const o of langObjs) if (o.de !== undefined) shape(o.de, o[lang], o.f + ':' + o.line + ' ' + lang);
  ok(langObjs.length > 1000, lang + ': Objekte mit { de, en, ru } gefunden', langObjs.length);
  ok(!bad.length, lang + ': Objekte mit { de, en, ru } vollständig (' + bad.length + ')', bad.slice(0, 15));
};
{
  const a = Object.keys(DICT.en), b = new Set(Object.keys(DICT.ru));
  const onlyEn = a.filter(k => !b.has(k)), onlyRu = [...b].filter(k => DICT.en[k] == null);
  ok(!onlyEn.length && !onlyRu.length, 'beide Wörterbücher haben dieselben Schlüssel', { nurEn: onlyEn.slice(0, 8), nurRu: onlyRu.slice(0, 8) });
  for (const l of LANG === 'de' ? ['en', 'ru'] : [LANG]) staticCheck(l);
}
const finish = () => {
  console.log((fails.length ? 'FEHLER ' : 'OK ') + steps + ' Prüfungen' + (fails.length ? '\n - ' + fails.join('\n - ') : ''));
  process.exit(fails.length ? 1 : 0);
};
if (LANG === 'de') finish();

/* ---------- Teil B ---------- */
/* Deutsche Wörter erkennen: alles, was in deutschen Schlüsseln vorkommt, aber in keinem Text der Zielsprache */
const words = s => String(s).toLowerCase().match(/[a-zäöüß]{3,}/g) || [];
const D = DICT[LANG];
const keyW = new Set(), valW = new Set(OKF.woerter.map(w => w.toLowerCase()));
for (const k of Object.keys(D)) { if (D[k] !== k) words(k).forEach(w => keyW.add(w)); words(D[k]).forEach(w => valW.add(w)); }
const addVals = v => { if (typeof v === 'string') words(v).forEach(w => valW.add(w)); else if (Array.isArray(v)) v.forEach(addVals); else if (v && typeof v === 'object') Object.values(v).forEach(addVals); };
for (const o of langObjs) addVals(o[LANG]);
for (const t of OKF.gleich) words(t).forEach(w => valW.add(w));
/* Die Datenschutzerklärung zeigt die App aus privacypolicy.html in der gewählten Sprache: deren Wörter gelten als übersetzt */
{
  const m = fs.readFileSync(path.join(ROOT, 'privacypolicy.html'), 'utf8').match(new RegExp('<section lang="' + LANG + '"[^>]*>([\\s\\S]*?)</section>'));
  ok(!!m, 'privacypolicy.html hat einen Abschnitt in dieser Sprache');
  if (m) words(m[1].replace(/<[^>]+>/g, ' ')).forEach(w => valW.add(w));
}
/* Die Wissensbasis bringt Titel und Folien je Sprache in einer eigenen Datei mit */
{
  const f = path.join(ROOT, 'evidence-' + LANG + '.json');
  ok(fs.existsSync(f), 'Wissensbasis hat eine Datei für diese Sprache');
  if (fs.existsSync(f)) addVals(JSON.parse(fs.readFileSync(f, 'utf8')));
}
const VALS = new Set(Object.values(D));
let germanOnly = new Set();
const SKIPTXT = OKF.muster.map(m => new RegExp(m));
const RU_UNIT = /(^|[\d\s~≈(/·×])(kg|kcal|kJ|km\/h|km|cm|mm|ml|min|Wo\.|Std\.)(?![A-Za-zА-Яа-яЁё])/;
const judge = t => {
  const x = t.replace(/^@[a-z-]+ /, '');
  if (!/[A-Za-zÄÖÜäöüß]{2}/.test(x) || SAME.has(x) || SKIPTXT.some(r => r.test(x))) return null;
  /* genau ein deutscher Schlüssel, obwohl es eine andere Übersetzung gibt (z. B. „kg“ im Russischen); nicht, wenn der Text auch in der Zielsprache so vorkommt */
  const ws = words(x);
  if (D[x] != null && D[x] !== x && !VALS.has(x) && !(ws.length && ws.every(w => valW.has(w)))) return 'steht so als deutscher Text im Wörterbuch';
  if (/[äöüßÄÖÜ]/.test(x)) return 'Umlaut';
  const gw = ws.filter(w => germanOnly.has(w));
  if (gw.length) return 'deutsches Wort: ' + [...new Set(gw)].slice(0, 4).join(', ');
  if (LANG === 'ru' && RU_UNIT.test(x)) return 'Einheit in lateinischer Schrift';
  return null;
};

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0].replace(/\/$/, '/index.html')));
  if (!p.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(p, (e, buf) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    res.end(buf);
  });
});
/* Testdaten wie in smoke.cjs; Namen beginnen mit „Zz“, damit sie nicht als deutscher Text gelten */
const SEED = `(() => {
  S.meta.onboarded = true; S.meta.consent = { v: 1, at: 1 };
  Object.assign(S.settings, { sex: 'm', age: 31, height: 180, startWeight: 82, goalWeight: 78, goalRate: 0.5, carbCycle: true });
  S.plan = makePlan('gk3'); applyPlan(); S.block.startedOn = addDays(today(), -9); S.block.startAt = addDays(today(), -9);
  const k = ORDER[0]; const s = sess(1, k); s.date = addDays(today(), -8); s.done = true; s.logs = s.logs || {};
  planFor(1, k).forEach(p => { s.logs[p.slot] = Array.from({ length: p.sets || 3 }, () => ({ w: 60, r: 8, rpe: 8, done: true })); });
  for (let i = 24; i >= 0; i--) { const d = addDays(today(), -i); const o = dayObj(d); o.weight = 82 - (24 - i) * 0.05; o.complete = i > 0;
    o.entries = [{ id: uid(), name: 'Zzseed Aa', kcal: 650, p: 60, f: 15, c: 60, meal: 'b', qty: 500, unit: 'g' }, { id: uid(), name: 'Zzseed Bb', kcal: 1500, p: 80, f: 40, c: 200, meal: 'l', qty: 400, unit: 'g' }]; }
  S.health = S.health || {}; for (let i = 10; i >= 0; i--) { const d = addDays(today(), -i); S.health[d] = { steps: 8000 + i * 100, rhr: 52, sleep: 7.2, hrv: 60 }; }
  const a = newActivity(Object.keys(ACT_MAP).find(t => ACT_MAP[t].run) || Object.keys(ACT_MAP)[0], addDays(today(), -2)); Object.assign(a, { dur: '42', dist: '7.5', rpe: 5 });
  S.meta.pause = null; save(); return { key: sKey(1, k), act: a.id };
})()`;
const COACH = `(() => { AUTH = { uid: 'c1', access_token: 'x', expires_at: 9e9, profile: { role: 'admin', username: 'zzcoach' } };
  ADMIN.clients = [{ id: 'a1', username: 'zzathlet', display_name: 'Zzathlet Zz', summary: Object.assign({}, makeSummary(), { shift: 'coach', late: 1, lateList: [] }), updated_at: new Date().toISOString() }];
  ADMIN.states = ADMIN.states || {}; return 1; })()`;
/* Schaltflächen, die der Test nicht drückt: Sprachwechsel, Abmelden, Löschen, Export, Kamera, Bluetooth, Konto und Ähnliches */
const SKIP = /^(lang|langGo|setLang|logout|signout|delete|wipe|reset|export|import|scan|torch|share|install|reload|backup|restore|pdf|print|csv|mic|voice|photo|cam|gps|rec|track|pay|buy|passkey|bio|hrm|ble|bluetooth|pair|nfc|wake|notif|push|perm|acc[A-Z])/i;

(async () => {
  const { chromium } = require('playwright');
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.abort());
  await ctx.addInitScript(() => { window.close = () => {}; window.open = () => null; window.print = () => {}; });
  const page = await ctx.newPage();
  page.on('dialog', d => d.dismiss().catch(() => {}));
  const seen = new Map();
  let where = 'Start', shots = 0;
  const t0 = Date.now();
  const SKIPSEL = OKF.bereiche.join(',');
  const snap = async w => {
    where = w;
    shots++;
    const list = await page.evaluate(skip => {
      const out = [];
      const walk = el => {
        if (el.nodeType === 3) { const t = el.nodeValue.replace(/\s+/g, ' ').trim(); if (t) out.push(t); return; }
        if (el.nodeType !== 1) return;
        const tn = el.tagName;
        if (tn === 'SCRIPT' || tn === 'STYLE' || tn === 'TEMPLATE' || tn === 'NOSCRIPT' || (skip && el.matches(skip))) return;
        for (const a of ['aria-label', 'title', 'placeholder', 'alt']) { const v = el.getAttribute(a); if (v && v.trim()) out.push('@' + a + ' ' + v.replace(/\s+/g, ' ').trim()); }
        if (tn === 'INPUT' && /^(button|submit|reset)$/.test(el.type) && el.value) out.push(el.value);
        el.childNodes.forEach(walk);
      };
      walk(document.body);
      return out;
    }, SKIPSEL).catch(() => []);
    for (const t of list) if (!seen.has(t)) seen.set(t, w);
  };
  const ev = (f, a) => page.evaluate(f, a).catch(() => null);
  /* Ansicht öffnen: auf den Wechsel der Adresse warten statt auf eine feste Zeit; „wait“ nur für Ansichten, die Daten nachladen */
  const visit = async (h, label, wait) => {
    await ev(x => new Promise(r => {
      try { closeSheet(); } catch (e) {}
      try { pcClose(); } catch (e) {}
      if (location.hash === x) return r();
      addEventListener('hashchange', () => setTimeout(r, 0), { once: true });
      setTimeout(r, 500);
      location.hash = x;
    }), h);
    if (wait) await page.waitForTimeout(wait);
    await ev(() => render());
    await snap(label || h);
  };
  const SEL = '#view [data-act], #tabs [data-act], nav [data-act]';
  const clickAll = async (h, tag) => {
    await visit(h, tag + ' ' + h);
    const list = (await ev(s => Array.from(document.querySelectorAll(s)).map(b => b.dataset.act + (b.dataset.v ? ':' + b.dataset.v : '')), SEL)) || [];
    const done = new Set();
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (SKIP.test(a) || done.has(a)) continue;
      done.add(a);
      await visit(h, tag + ' ' + h);
      const hit = await ev(([s, n]) => { const b = document.querySelectorAll(s)[n]; if (!b) return false; b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); return true; }, [SEL, i]);
      if (!hit) continue;
      await page.waitForTimeout(80);
      await snap(tag + ' ' + h + ' → ' + a);
    }
  };
  const mark = n => VERBOSE && console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s  ' + n + '  (' + shots + ' Aufnahmen, ' + seen.size + ' Texte)');

  /* 1) Erster Start: Einwilligung, Einrichtung, Anmeldung */
  await page.goto(base);
  await page.evaluate(l => { localStorage.clear(); localStorage.setItem('hb_lang', l); }, LANG);
  await page.reload();
  await page.waitForTimeout(900);
  await snap('Erster Start');
  for (let i = 0; i < 14; i++) {
    const moved = await ev(() => { const b = Array.from(document.querySelectorAll('button, a.btn')).filter(x => x.offsetParent !== null && !x.disabled && /brand|primary/.test(x.className)).pop(); if (!b) return false; b.click(); return true; });
    await page.waitForTimeout(150);
    await snap('Erster Start, Schritt ' + (i + 1));
    if (!moved) break;
  }
  mark('Erster Start');
  /* 2) Mit Daten: jede Ansicht in drei Stufen, dann die Schaltflächen der Hauptansichten */
  await page.evaluate(l => { localStorage.clear(); localStorage.setItem('hb_notour', '1'); localStorage.setItem('hb_lang', l); }, LANG);
  await page.reload();
  await page.waitForTimeout(800);
  ok(await ev(() => LANG), 'App geladen', await ev(() => typeof S));
  ok((await ev(() => LANG)) === LANG && (await ev(() => Object.keys(I18N[LANG] || {}).length)) > 1000, 'Sprache und Wörterbuch geladen');
  const ids = await page.evaluate(SEED);
  const routes = ['#heute', '#training', '#training/' + ids.key, '#frei/' + ids.act, '#essen', '#ernaehrung', '#verlauf', '#mehr', '#library', '#wissen', '#lernen', '#datenschutz', '#track', '#planend'];
  for (const lv of [1, 2, 3]) { await ev(v => setLv(v), lv); for (const h of routes) await visit(h, 'Stufe ' + lv + ' ' + h, 120); }
  mark('Ansichten in drei Stufen');
  for (const h of routes) await clickAll(h, 'Klick');
  mark('Schaltflächen');
  await ev(() => { S.meta.pause = { why: 'sick', from: addDays(today(), -3) }; save(); });
  for (const h of ['#heute', '#training', '#essen']) await visit(h, 'Pause ' + h, 60);
  await ev(() => { S.meta.pause = null; save(); });
  /* Unterseiten, die von Lernen, Wissen, Plänen und Einstellungen aus verlinkt sind */
  for (const h of ['#lernen', '#wissen', '#library', '#mehr']) {
    await visit(h, h, 120);
    const links = (await ev(() => Array.from(new Set(Array.from(document.querySelectorAll('#view a[href^="#"]')).map(a => a.getAttribute('href')))).slice(0, 300))) || [];
    for (const l of links) await visit(l, 'Unterseite ' + l);
  }
  mark('Unterseiten');
  /* 3) Alle Pläne: Detailseite und Vorschaukarte */
  const plans = (await ev(() => Object.keys(LIBRARY))) || [];
  const p8 = (await ev(() => Object.keys(P8))) || [];
  ok(p8.length === 32 && plans.length >= 32, '32 neue Pläne vorhanden', [p8.length, plans.length]);
  /* Die Namen der 32 neuen Pläne bleiben in jeder Sprache gleich */
  const names = (await ev(() => Object.keys(P8).map(id => [LIBRARY[id].name, $t(LIBRARY[id].name)]))) || [];
  ok(names.length === 32 && names.every(n => n[0] && n[0] === n[1]), 'Namen der neuen Pläne bleiben unübersetzt', names.filter(n => n[0] !== n[1]));
  for (const n of names) { SAME.add(n[0]); words(n[0]).forEach(w => valW.add(w)); }
  for (const id of plans) await visit('#library/' + id, 'Plan-Detail ' + id);
  await visit('#library', '#library', 60);
  for (const id of plans) {
    await ev(x => pcPreview(x), id);
    await page.waitForTimeout(30);
    await snap('Vorschaukarte ' + id);
    await ev(() => { try { pcClose(); } catch (e) {} });
  }
  mark('Plan-Detailseiten und Vorschaukarten');
  /* 4) Gruppen-Bezeichnungen aller Pläne (z. B. „Paar“, „Runde 1“): jede braucht einen Wörterbucheintrag */
  const sup = await ev(() => {
    const m = {};
    for (const id of Object.keys(LIBRARY)) {
      let p;
      try { p = makePlan(id); } catch (e) { continue; }
      if (!p || !p.sessions) continue;
      for (const s of Object.values(p.sessions)) (s.add || []).forEach(it => [it].concat(it.wk || []).forEach(o => { if (o && typeof o.sup === 'string' && o.sup && !/^[A-Z]\d{0,2}(R\d)?$/.test(o.sup) && !/^\d+$/.test(o.sup)) m[o.sup] = (I18N[LANG]['Gruppe: ' + o.sup] != null || I18N[LANG][o.sup] != null) ? 1 : 0; }));
    }
    return m;
  });
  ok(sup && Object.keys(sup).length > 30, 'Gruppen-Bezeichnungen gefunden', sup && Object.keys(sup).length);
  ok(sup && !Object.keys(sup).some(k => !sup[k]), 'jede Gruppen-Bezeichnung hat einen Wörterbucheintrag', sup && Object.keys(sup).filter(k => !sup[k]));
  /* 5) Einheiten der 32 neuen Pläne: erste, mittlere und letzte Woche */
  for (const id of p8) {
    const o = await ev(x => {
      try {
        const p = makePlan(x);
        if (!p || !p.sessions) return null;
        S.plan = p; S.sessions = {}; applyPlan(); S.block.startedOn = addDays(today(), -2); S.block.startAt = S.block.startedOn; save();
        const ws = [...new Set([1, Math.ceil(S.plan.weeks / 2), S.plan.weeks])];
        return ORDER.flatMap(k => ws.map(w => [sKey(w, k), w, k]));
      } catch (e) { return null; }
    }, id);
    ok(!!o && o.length > 0, 'Plan startbar: ' + id);
    if (!o) continue;
    await visit('#training', 'Plan ' + id + ' #training');
    for (const [key, w, k] of o) await visit('#training/' + key, 'Plan ' + id + ', Woche ' + w + ', Einheit ' + k);
  }
  mark('Einheiten der neuen Pläne');
  /* 6) Coach */
  await ev(() => { S.plan = makePlan('gk3'); S.sessions = {}; applyPlan(); save(); });
  await page.evaluate(COACH).catch(() => {});
  for (const h of ['#heute', '#admin', '#admin/a1', '#termine', '#chats', '#library', '#mehr']) await clickAll(h, 'Coach');
  await ev(() => { PE.uid = 'a1'; PE.draft = JSON.parse(JSON.stringify(S.plan)); PE.name = 'Zzathlet'; });
  await visit('#plan/a1', 'Coach #plan/a1', 120);
  mark('Coach');
  await browser.close();
  server.close();

  germanOnly = new Set([...keyW].filter(w => !valW.has(w)));
  const found = [];
  for (const [t, w] of seen) { const why = judge(t); if (why) found.push(JSON.stringify(t).slice(0, 140) + ' ⟵ ' + w + ' [' + why + ']'); }
  ok(seen.size > 4000, 'genug sichtbare Texte gesammelt', seen.size);
  ok(!found.length, 'sichtbare Texte ohne deutsche Reste (' + found.length + ' von ' + seen.size + ')', found.slice(0, VERBOSE ? 2000 : 40));
  finish();
})().catch(e => { console.log('FEHLER Abbruch: ' + String(e && e.stack || e).slice(0, 400)); process.exit(1); });
