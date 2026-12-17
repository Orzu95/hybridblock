const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=path.join(__dirname,'..','www'),LANG=process.argv[2]||'de';
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp'};
const server=http.createServer((q,s)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0].replace(/\/$/,'/index.html')));fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);return s.end();}s.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'application/octet-stream'});s.end(b);});});
(async()=>{await new Promise(r=>server.listen(0,r));const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});
await c.route('**/*supabase.co/**',r=>r.abort());await c.route(/openfoodfacts|openfreemap|exercise-dataset/,r=>r.abort());
await c.addInitScript(l=>{if(!sessionStorage.getItem('i')){localStorage.clear();localStorage.setItem('hb_notour','1');localStorage.setItem('hb_lang',l);sessionStorage.setItem('i','1');}},LANG);
const p=await c.newPage();/* feste Uhr (Mittwoch): die Modul-Planung hängt vom Wochentag ab */await p.clock.setSystemTime(new Date('2026-12-16T10:00:00'));const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('http://localhost:'+server.address().port+'/');await p.waitForTimeout(900);
const fails=[];let steps=0;const ok=(c,l,i)=>{steps++;if(!c)fails.push(l+(i!==undefined?' → '+JSON.stringify(i):''));};
const ev=(f,a)=>p.evaluate(f,a);const go=async h=>{await ev(x=>{location.hash=x;},h);await p.waitForTimeout(400);};
/* Plan: 3× Kraft, HIIT, Z2 + Iron Grip */
await ev(()=>{S.meta.onboarded=true;S.meta.consent={v:1,at:1};Object.assign(S.settings,{sex:'m',age:31,height:180,startWeight:82,mode:'days'});
S.plan=makePlan('gk3');S.plan.sessions.push({k:'H',kind:'hiit'});
JSON.parse(JSON.stringify(PLAN_TPL.irongrip.sessions())).forEach(x=>{x.mod='irongrip';S.plan.sessions.push(x);});S.plan.mods=['irongrip'];
const t=parseISO(today()).getDay();S.settings.dayMap={A:(t+3)%7,B:(t+4)%7,H:(t+5)%7,C:t,Z:(t+1)%7,U1:'',U2:'',U3:''};
applyPlan();S.block.startedOn=today();S.block.startAt=today();save();});
const w=await ev(()=>curWeek());
ok(await ev(()=>ORDER.join()==='A,B,Z,C,H'&&ORDER_ALL.length===8),'Module nicht in ORDER, aber in ORDER_ALL');
let P=await ev(w=>mdPlan(w),w);
const U=Object.values(P.units);
ok(U.length===3&&U.every(x=>x.st==='plan'),'3 Einheiten geplant',U);
ok(new Set(U.map(x=>x.d)).size===3,'jede Einheit an eigenem Tag',U);
ok(U.every(x=>x.host!=='Z')||U.some(x=>x.ask),'Z2 mit unklarem Ort nur mit Rückfrage',U);
/* Z2 draußen: nie an Z */
await ev(()=>{S.settings.mdVen={Z:'out'};save();});
P=await ev(w=>mdPlan(w),w);
ok(Object.values(P.units).every(x=>x.host!=='Z'),'Z2 draußen: kein Modul',P.units);
/* Z2 im Gym erlaubt */
await ev(()=>{S.settings.mdVen={Z:'gym'};save();});
ok(await ev(w=>mdVenue(w,'Z')==='gym',w),'Z2 im Gym erkannt');
/* Schwimmen im Log -> draußen */
await ev(w=>{const s=sess(w,'Z');s.cardio=Object.assign({},s.cardio,{dev:$t('Schwimmen')});},w);
ok(await ev(w=>mdVenue(w,'Z')==='out',w),'Schwimmen = kein Gym');
await ev(w=>{delete sess(w,'Z').cardio.dev;S.settings.mdVen={};save();},w);
/* schwerer Tag: C mit 2 schweren Hauptübungen */
await ev(()=>{const c=S.plan.sessions.find(x=>x.k==='C');c.add=[S_('hv1','squat',4,'3',9,240,'main'),S_('hv2','dl',4,'2',9,240,'main')].concat(c.add||[]);applyPlan();save();});
ok(await ev(w=>mdHeavy(w,'C'),w),'schwere Einheit erkannt');
P=await ev(w=>mdPlan(w),w);
ok(Object.values(P.units).every(x=>x.host!=='C'),'kein Modul am schweren Tag',P.units);
await ev(()=>{const c=S.plan.sessions.find(x=>x.k==='C');c.add=c.add.filter(x=>!/^hv/.test(x.slot));applyPlan();save();});
/* Testwoche zählt als schwer */
ok(await ev(w=>{const ph=S.plan.phases?S.plan.phases.slice():null;S.plan.phases=Array(NW()).fill('test');const r=mdHeavy(w,'A');S.plan.phases=ph;return r;},w),'Testwoche = schwer');
/* heute: Hinweis auf Heute + Frage am Ende */
P=await ev(w=>mdPlan(w),w);
let td=await ev(()=>today());
const tx=P.days[td];
ok(!!tx&&!!tx.host,'heute an einer Einheit geplant',P.days);
const HK=tx.host;
await go('#heute');
ok(await ev(()=>!!document.querySelector('.md-today [data-act="mdNo"]')),'Heute: Karte mit „Heute nicht“');
if(process.env.SHOT)await p.screenshot({path:'/tmp/md-heute-'+LANG+'.png'});
await ev(([w,k])=>{finSheet(w,k,true);},[w,HK]);await p.waitForTimeout(300);
ok(await ev(()=>!!document.querySelector('#sheet .md-offer [data-act="mdGo"]')),'Ende der Einheit: Frage „Noch Kraft?“');
if(process.env.SHOT){await ev(()=>document.querySelector('#sheet .md-offer').scrollIntoView());await p.screenshot({path:'/tmp/md-fin-'+LANG+'.png'});}
/* sehr harte Einheit -> Empfehlung nein */
await ev(([w,k])=>{const s=sess(w,k);s.date=today();s.end={dur:'70',rpe:'9.5'};save();closeSheet();finSheet(w,k,false);},[w,HK]);await p.waitForTimeout(300);
ok(await ev(()=>!document.querySelector('#sheet .md-offer')),'RPE 9,5: heute kein Angebot (zu hart)');
await ev(([w,k])=>{const s=sess(w,k);s.end={dur:'50',rpe:'7'};save();closeSheet();},[w,HK]);
/* Heute nicht -> neuer Tag */
await ev(([w,k])=>{finSheet(w,k,false);},[w,HK]);await p.waitForTimeout(300);
await ev(()=>document.querySelector('#sheet .md-offer [data-act="mdNo"]').click());await p.waitForTimeout(300);
P=await ev(w=>mdPlan(w),w);
ok(!P.days[td]&&Object.values(P.units).filter(x=>x.st==='plan').length>=2,'abgelehnt: auf andere Tage verteilt',P.units);
await ev(()=>closeSheet());
/* Training: Modul-Karte, Markierung, keine U-Einheiten in der Woche */
await go('#training');
ok(await ev(()=>document.querySelectorAll('.md-card .md-li').length===3&&document.querySelectorAll('.md-chip').length>=1),'Training: Modul-Karte und Markierung');
ok(await ev(()=>![...document.querySelectorAll('.wkcard a.wku')].some(a=>/w\d+-U\d/.test(a.getAttribute('href')))),'keine Modul-Einheit als eigener Tag');
/* Modul-Einheit erledigt -> Fortschritt */
await ev(w=>{const u=Object.keys(mdPlan(w).units)[0];const s=sess(w,u);s.date=today();planFor(w,u).forEach(p=>{s.logs[p.slot]={ex:p.ex,sets:Array.from({length:p.sets},()=>({w:'10',r:'12',done:true}))};});save();},w);
P=await ev(w=>mdPlan(w),w);
ok(Object.values(P.units).filter(x=>x.st==='done').length===1,'erledigte Einheit zählt',P.units);
ok(await ev(()=>ORDER_ALL.includes('U1')&&typeof prevLog==='function'),'Vorwerte über alle Einheiten');
ok(!errs.length,'keine JS-Fehler',errs);
console.log(fails.length?'FEHLER ('+fails.length+'/'+steps+'):\n- '+fails.join('\n- '):'OK modday '+LANG+': '+steps+' Prüfungen');
await b.close();server.close();process.exit(fails.length?1:0);})();
