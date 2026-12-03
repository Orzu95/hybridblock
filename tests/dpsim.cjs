/* Ernährungsplan-Simulation (Review REV-007): Tagessumme in % des Ziels je Planart und Kalorienziel. Aufruf: node tests/dpsim.cjs */
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=path.join(__dirname,'..','www');const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,r)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0].replace(/\/$/,'/index.html')));fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'x'});r.end(b)})});
(async()=>{await new Promise(r=>server.listen(0,r));const br=await chromium.launch();const ctx=await br.newContext();await ctx.route('**/*supabase.co/**',r=>r.abort());
await ctx.addInitScript(()=>{localStorage.clear();localStorage.setItem('hb_notour','1');localStorage.setItem('hb_lang','de')});
const pg=await ctx.newPage();await pg.goto('http://localhost:'+server.address().port+'/');await pg.waitForTimeout(800);
const res=await pg.evaluate(()=>{S.meta.onboarded=true;const out={};
 for(const K of [1400,1800,2400,3000,3600]){ currentTargets=()=>({kcal:K,p:Math.round(K*0.3/4),f:Math.round(K*0.28/9),c:Math.round(K*0.42/4)});
  for(const pl of DP_PL().map(x=>x[0])){ const r=[];
   for(let sd=0;sd<6;sd++){ dpStart(pl); const st=dpState(); st.seed='s'+sd; st.w={};
    for(let i=0;i<7;i++){ const d=addDays(today(),i); dpEnsure(d); const w=st.w[d]; let k=0;
      dpSlots().forEach(s=>{ const rr=DP_R[w[s]]; if(rr) k+=dpScale(rr,dpSlotTarget(pl,d,s)).tot.kcal; }); r.push(k/K*100);} }
   r.sort((a,b)=>a-b); out[K+' '+pl]=[Math.round(r.reduce((a,b)=>a+b)/r.length),Math.round(r[0]),Math.round(r[r.length-1])]; } }
 return out;});
const by={};for(const [k,v] of Object.entries(res)){const [K]=k.split(' ');(by[K]=by[K]||[]).push(k.split(' ')[1]+':'+v.join('/'))}
for(const K in by)console.log(K, by[K].join('  '));await br.close();server.close()})();
