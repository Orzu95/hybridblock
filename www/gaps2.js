'use strict';
/* ======================= LÜCKEN ZU openGym, PAKET B (Nov. 2026) =======================
   1. Progressionsregel pro Übung (S.settings.prog[exId]): auto (RPE-Steuerung, Standard) · linear (alle Wdh. geschafft → +Schritt)
      · double (erst Wdh. bis Obergrenze, dann +Gewicht) · triple (Wdh. → +1 Satz bis +2 → +Gewicht). Jede Zielvorgabe erklärt sich;
      verfehlte Wdh. erhöhen nie das Gewicht, 3× in Folge verfehlt → 10 % leichter.
   2. Module an/aus (S.settings.mods): Essen, Lernen, Workouts on Demand, Challenges. Aus = Reiter/Karten/Einstiege verschwinden,
      Daten bleiben. Vorlagen „Nur Training“ / „Alles“.
   3. Import: Gewicht aus Apple Health (export.zip oder export.xml); FitNotes-CSV läuft über den CSV-Import (Spalten werden erkannt).
   4. Bildschirm blinkt am Pausenende (S.settings.flash), für laute Studios. */

/* ---------- 1. Progressionsregel ---------- */
const PG_RULES = () => ({
  auto: [$t('Automatisch (RPE)'), $t('Die App rechnet aus RPE und Verlauf. Standard.')],
  linear: [$t('Linear'), $t('Alle Sätze mit allen Wiederholungen geschafft → nächstes Mal ein Gewichtsschritt mehr.')],
  double: [$t('Doppelte Progression'), $t('Erst die Wiederholungen bis zur Obergrenze steigern, dann Gewicht erhöhen und unten neu anfangen.')],
  triple: [$t('Dreifache Progression'), $t('Erst Wiederholungen, dann bis zu 2 Sätze mehr, dann Gewicht.')]
});
const pgRule = ex => ((S.settings.prog || {})[ex] || 'auto');
const PG_OK = t => !['main', 'time', 'power', 'free', 'bo', 'bw', 'carry'].includes(t);
function pgHist(w, k, exId) {
  const out = [];
  for (let ww = w; ww >= 1 && out.length < 4; ww--)
    ORDER.forEach(kk => {
      if (ww === w && kk === k) return;
      const s = peekSess(ww, kk);
      if (!s || !s.logs) return;
      Object.values(s.logs).forEach(lg => {
        if (lg.ex !== exId) return;
        const sets = (lg.sets || []).filter(x => x && x.done && num(x.r) != null);
        if (sets.length) out.push({ d: s.date || '', sets, n: (lg.sets || []).length });
      });
    });
  (S.activities || []).forEach(a =>
    (a.exercises || []).forEach(e => {
      if (e.ex !== exId) return;
      const sets = (e.sets || []).filter(x => x && x.done && num(x.r) != null);
      if (sets.length) out.push({ d: a.date || '', sets, n: (e.sets || []).length });
    })
  );
  return out.sort((a, b) => String(b.d).localeCompare(String(a.d)));
}
function pgPlan(w, k, spec, exId) {
  const rule = pgRule(exId);
  const rng = repRange(spec.reps) || { lo: 8, hi: 12 };
  const hist = pgHist(w, k, exId);
  if (!hist.length) return { txt: $t('Erste Einheit: Gewicht wählen, mit dem du die Wiederholungen sauber schaffst.'), cls: 'first', reps: rng.lo, rule };
  const last = hist[0];
  const lw = Math.max(...last.sets.map(x => num(x.w) || 0));
  const minR = Math.min(...last.sets.map(x => num(x.r) || 0));
  const allHi = last.sets.length >= spec.sets && last.sets.every(x => num(x.r) >= rng.hi);
  const inc = incFor(exId);
  const missed = h => h.sets.length < spec.sets || h.sets.some(x => num(x.r) < rng.lo);
  if (hist.length >= 3 && hist.slice(0, 3).every(missed) && lw) {
    const load = r25(lw * 0.9);
    return { load, reps: rng.lo, txt: fmt(load) + $t(' kg') + ' · ' + $t('3 Mal in Folge Wiederholungen verfehlt: 10 % leichter und neu aufbauen.'), cls: 'hold', rule };
  }
  if (rule === 'linear') {
    const ok = last.sets.length >= spec.sets && last.sets.every(x => num(x.r) >= rng.hi);
    const load = ok && lw ? lw + inc : lw;
    return { load, reps: rng.hi, txt: fmt(load) + ' ' + $t('kg') + ' × ' + rng.hi + ' · ' + (ok ? $tf('Letztes Mal alles geschafft, also +{n} kg.', { n: fmt(inc) }) : $t('Letztes Mal nicht alle Wiederholungen, also gleiches Gewicht.')), cls: '', rule };
  }
  if (rule === 'double' || rule === 'triple') {
    if (allHi) {
      if (rule === 'triple' && (last.n || spec.sets) < spec.sets + 2)
        return { load: lw, reps: rng.hi, addSet: 1, txt: fmt(lw) + ' ' + $t('kg') + ' × ' + rng.hi + ' · ' + $t('Obergrenze in allen Sätzen geschafft: heute einen Satz mehr (+ Satz), Gewicht gleich.'), cls: '', rule };
      return { load: lw + inc, reps: rng.lo, txt: fmt(lw + inc) + ' ' + $t('kg') + ' × ' + rng.lo + ' · ' + $tf('Obergrenze {n} Wdh. in allen Sätzen geschafft: +{i} kg und unten neu anfangen.', { n: rng.hi, i: fmt(inc) }), cls: '', rule };
    }
    const reps = Math.min(rng.hi, Math.max(rng.lo, minR + 1));
    return { load: lw, reps, txt: fmt(lw) + ' ' + $t('kg') + ' × ' + reps + ' · ' + $tf('Gleiches Gewicht, Ziel {n} Wdh. in jedem Satz (bis {h}, dann mehr Gewicht).', { n: reps, h: rng.hi }), cls: '', rule };
  }
  return null;
}
hbWrap('planSuggestion', 'gaps2', function (__next, w, k, spec, exId, rd) {
  if (pgRule(exId) !== 'auto' && PG_OK(spec.type)) {
    const p = pgPlan(w, k, spec, exId);
    if (p) return p;
  }
  return __next.apply(this, Array.prototype.slice.call(arguments, 1));
});
const __g2_set = setSuggestion;
setSuggestion = function (w, k, spec, exId, i, base) {
  if (base && base.rule && base.rule !== 'auto') return { load: base.load ?? null, reps: base.reps, why: '' };
  return __g2_set.apply(this, arguments);
};
hbWrap('exCard', 'gaps2', function (__next, w, k, spec) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  if (!PG_OK(spec.type)) return h;
  const ex = actualEx(w, k, spec);
  const lnk = '<button class="lnk small g2pg" data-act="g2Pg" data-ex="' + esc(ex) + '" type="button">' + $t('Progression') + ': ' + PG_RULES()[pgRule(ex)][0] + '</button>';
  const i = h.indexOf('<div class="sets">');
  return i < 0 ? h : h.slice(0, i) + lnk + h.slice(i);
});
function pgSheet(ex) {
  const cur = pgRule(ex);
  openSheet(
    sheetHead($t('Progression')) +
      '<p class="small muted" style="margin-top:6px">' +
      esc(LIB[ex] ? LIB[ex].name : ex) +
      '</p><div class="plist">' +
      Object.entries(PG_RULES())
        .map(([k, [n, d]]) => '<div class="it" data-act="g2PgSet" data-ex="' + esc(ex) + '" data-v="' + k + '"><div class="grow"><b>' + n + '</b><small>' + d + '</small></div>' + (k === cur ? '<span class="dot green"></span>' : '') + '</div>')
        .join('') +
      '</div><p class="small muted">' +
      $t('Gilt für diese Übung in allen Plänen. Hauptübungen mit Prozent- oder RPE-Vorgaben bleiben bei der Plan-Steuerung.') +
      '</p>'
  );
}

/* ---------- 2. Module ---------- */
const MODS = () => [
  ['essen', $t('Essen'), $t('Ernährung, Kalorien, Makros')],
  ['lernen', $t('Lernen'), $t('Wissensbank, Quiz, Fakt des Tages')],
  ['ondemand', $t('Workouts on Demand'), $t('Schnelle geführte Workouts')],
  ['challenges', $t('Challenges und Bestenliste'), $t('Mit Freunden und Team')],
  ['community', $t('Community-Pläne'), $t('Pläne anderer Nutzer ansehen und eigene veröffentlichen')],
  ['fasten', $t('Essenspausen-Timer'), $t('Intervallfasten als zeitliche Struktur')],
  ['webhook', $t('Webhook'), $t('Für Smart Home und Automatisierung')]
];
/* Startausstattung (Business-Analyse 01.12.): diese Module sind aus, solange der Nutzer nichts gewählt hat.
   Wer eine Funktion schon nutzt, behält sie. */
const MOD_OFF = {
  ondemand: () => (S.odSaved || []).length > 0 || (S.activities || []).some(a => a && a.src === 'ondemand'),
  challenges: () => !!(S.settings.lb && S.settings.lb.on),
  community: () => false,
  fasten: () => !!(S.settings.fast && S.settings.fast.on),
  webhook: () => !!(S.settings.hook && S.settings.hook.url)
};
const modOn = m => {
  const v = (S.settings.mods || {})[m];
  if (v !== undefined) return v !== false;
  if (!MOD_OFF[m]) return true;
  try {
    return !!MOD_OFF[m]();
  } catch (e) {
    return false;
  }
};
function modApply() {
  const b = document.body;
  if (!b) return;
  MODS().forEach(([m]) => b.classList.toggle('nomod-' + m, !modOn(m)));
}
function modStrip(h) {
  if (modOn('essen') && modOn('lernen') && modOn('ondemand') && modOn('challenges') && modOn('fasten')) return h;
  const t = document.createElement('template');
  t.innerHTML = h;
  const kill = el => el && el.remove();
  if (!modOn('lernen')) t.content.querySelectorAll('.fct, .qzcard, #quizcard').forEach(kill);
  if (!modOn('essen'))
    t.content.querySelectorAll('.card').forEach(c => {
      const h2 = c.querySelector('h2');
      if (h2 && h2.textContent.trim() === $t('Ernährung')) kill(c);
    });
  if (!modOn('ondemand')) t.content.querySelectorAll('a[href="#ondemand"]').forEach(kill);
  if (!modOn('challenges')) t.content.querySelectorAll('a[href="#challenges"]').forEach(kill);
  if (!modOn('fasten')) t.content.querySelectorAll('#facard').forEach(kill);
  return t.innerHTML;
}
['viewHeute', 'viewTraining', 'viewMehr'].forEach(v =>
  hbWrap(v, 'gaps2mods', function (__next) {
    return modStrip(__next.apply(this, Array.prototype.slice.call(arguments, 1)));
  })
);
hbWrap('render', 'gaps2mods', function (__next) {
  const off = { essen: 'essen', lernen: 'lernen', wissen: 'lernen', ondemand: 'ondemand', challenges: 'challenges' }[route.name];
  if (off && !modOn(off)) {
    location.replace('#heute');
    return;
  }
  const r = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  modApply();
  return r;
});
function modCard() {
  return (
    '<div class="card" id="modcard"><h2>' +
    $t('Module') +
    '</h2><p class="small muted" style="margin:0 0 8px">' +
    $t('Blende Bereiche aus, die du nicht brauchst. Deine Daten bleiben erhalten.') +
    '</p><div class="row" style="gap:6px;margin-bottom:6px"><button class="btn sm fog" data-act="g2ModAll" data-v="0" type="button">' +
    $t('Nur Training') +
    '</button><button class="btn sm fog" data-act="g2ModAll" data-v="1" type="button">' +
    $t('Alles') +
    '</button></div>' +
    MODS()
      .map(
        ([m, n, d]) =>
          '<label class="g2mod"><span class="grow"><b>' + n + '</b><small>' + d + '</small></span><input type="checkbox" data-g2mod="' + m + '"' + (modOn(m) ? ' checked' : '') + '></label>'
      )
      .join('') +
    '<label class="g2mod"><span class="grow"><b>' +
    $t('Bildschirm blinkt am Pausenende') +
    '</b><small>' +
    $t('Für laute Studios, zusätzlich zu Ton und Vibration') +
    '</small></span><input type="checkbox" data-g2flash' +
    (S.settings.flash ? ' checked' : '') +
    '></label></div>'
  );
}
hbWrap('viewMehr', 'gaps2card', function (__next) {
  const h = __next.apply(this, Array.prototype.slice.call(arguments, 1));
  const i = h.lastIndexOf('</div>');
  return i < 0 ? h + modCard() : h.slice(0, i) + modCard() + h.slice(i);
});
document.addEventListener('change', e => {
  const m = e.target.dataset && e.target.dataset.g2mod;
  if (m) {
    S.settings.mods = Object.assign({}, S.settings.mods, { [m]: e.target.checked });
    save();
    modApply();
  } else if (e.target.hasAttribute && e.target.hasAttribute('data-g2flash')) {
    S.settings.flash = e.target.checked;
    save();
  }
});

/* ---------- 3. Gewicht aus Apple Health ---------- */
function g2HealthPick() {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = '.zip,.xml,application/zip,text/xml';
  inp.onchange = async () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    toast($t('Apple-Health-Export wird gelesen …'));
    try {
      let xml;
      if (/\.zip$/i.test(f.name)) {
        const buf = new Uint8Array(await f.arrayBuffer());
        const files = fflate.unzipSync(buf, { filter: x => /(^|\/)export\.xml$/.test(x.name) });
        const k = Object.keys(files)[0];
        if (!k) throw new Error('noxml');
        xml = fflate.strFromU8(files[k]);
      } else xml = await f.text();
      const n = g2HealthParse(xml);
      save();
      render();
      toast(n ? $tf('{n} Gewichtswerte übernommen', { n }) : $t('Keine neuen Gewichtswerte gefunden.'));
    } catch (e) {
      toast($t('Die Datei konnte nicht gelesen werden. Bitte export.zip aus der Health-App wählen.'));
    }
  };
  inp.click();
}
function g2HealthParse(xml) {
  const re = /<Record[^>]*type="HKQuantityTypeIdentifierBodyMass"[^>]*>/g;
  const byDay = {};
  let m;
  while ((m = re.exec(xml))) {
    const tag = m[0];
    const a = n => (tag.match(new RegExp(n + '="([^"]*)"')) || [])[1];
    let v = parseFloat(a('value'));
    const unit = a('unit') || 'kg';
    const d = (a('startDate') || '').slice(0, 10);
    if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    if (/lb/i.test(unit)) v *= 0.45359237;
    if (v < 30 || v > 300) continue;
    byDay[d] = v;
  }
  let n = 0;
  Object.entries(byDay).forEach(([d, v]) => {
    S.days[d] = S.days[d] || {};
    if (num(S.days[d].weight) != null) return;
    S.days[d].weight = String(Math.round(v * 10) / 10);
    S.days[d].weightSrc = 'apple';
    n++;
  });
  return n;
}
hbFilter('viewMehr', 'gaps2imp', function (h) {
  const i = h.indexOf('<div id="backupBox"></div>');
  if (i < 0) return h;
  return h.slice(0, i) + '<div class="row" style="margin-top:10px"><button class="btn" data-act="g2Health" type="button">' + $t('Gewicht aus Apple Health') + '</button></div>' + h.slice(i);
});

/* ---------- 4. Blinken am Pausenende ---------- */
const __g2_beep = beep;
beep = function () {
  const r = __g2_beep.apply(this, arguments);
  if (S.settings.flash) {
    let el = document.getElementById('g2flash');
    if (!el) {
      el = document.createElement('div');
      el.id = 'g2flash';
      document.body.appendChild(el);
    }
    el.classList.remove('on');
    void el.offsetWidth;
    el.classList.add('on');
  }
  return r;
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act;
  if (a === 'g2Pg') pgSheet(b.dataset.ex);
  else if (a === 'g2PgSet') {
    const p = Object.assign({}, S.settings.prog);
    if (b.dataset.v === 'auto') delete p[b.dataset.ex];
    else p[b.dataset.ex] = b.dataset.v;
    S.settings.prog = p;
    save();
    closeSheet();
    render();
  } else if (a === 'g2ModAll') {
    const on = b.dataset.v === '1';
    S.settings.mods = Object.fromEntries(MODS().map(([m]) => [m, on]));
    save();
    render();
  } else if (a === 'g2Health') g2HealthPick();
});
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.g2pg{display:block;margin:4px 0 6px;color:var(--muted)}.g2mod{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line,#eee)}.g2mod small{display:block;color:var(--muted);font-size:13px}.g2mod input{width:22px;height:22px}' +
    'body.nomod-essen #tabbar a[data-r="essen"],body.nomod-lernen #tabbar a[data-r="lernen"]{display:none}' +
    '#g2flash{position:fixed;inset:0;pointer-events:none;z-index:9500;background:#fff;opacity:0}#g2flash.on{animation:g2fl 1.2s ease-out}@keyframes g2fl{0%,40%{opacity:.85}20%,60%{opacity:0}30%{opacity:.85}100%{opacity:0}}';
  document.head.appendChild(st);
})();
