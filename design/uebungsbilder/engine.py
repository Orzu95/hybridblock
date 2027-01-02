"""Bewegung aus Anfangs- und Endhaltung.
Löst Streckungen (Arme, Beine) auf Zielwinkel, mischt Haltungen im Gelenkraum und führt die Geräte mit."""
import math,sys,importlib
import numpy as np
import rig,scene,poses
from rig import n_,rot
GR=(rig.TQ)|(rig.leg*(rig.Vb[:,2]>.62)>.5)|(rig.hw>.5)
RE={f:getattr(scene,f) for f in('cyl','box','ball','tube','figure')}
ang=lambda a,b,c:math.degrees(math.acos(float(np.clip(n_(a-b)@n_(c-b),-1,1))))
def fast(kw):
    rig.FAST=True
    try: return rig.pose(**cp(kw))[1]
    finally: rig.FAST=False
def cp(kw): return {k:(dict(v) if isinstance(v,dict) else v) for k,v in kw.items()}
eA=lambda o,s:ang(o['sh.'+s],o['el.'+s],o['wr.'+s]);eK=lambda o,s:ang(o['hip.'+s],o['kn.'+s],o['an.'+s])
def solve1(f,lo,hi,n=18):
    """Nullstelle von f (monoton) zwischen lo und hi, sonst bester Rand"""
    a,b=f(lo),f(hi)
    if a*b>0: return lo if abs(a)<abs(b) else hi
    for _ in range(n):
        m=(lo+hi)/2;c=f(m)
        if a*c<=0: hi=m
        else: lo=m;a=c
    return (lo+hi)/2
def sh3(v,d): return tuple(np.asarray(v,float)+d)
def moved(kw,d,hands=True,feet=False):
    k=cp(kw);k['pel']=sh3(k.get('pel',(0,0,.97)),d)
    if hands:
        for s in'LR':
            if k.get(s) and 'h' in k[s]: k[s]['h']=sh3(k[s]['h'],d)
    if feet:
        for s in('lf','rf'):
            if k.get(s) and 'f' in k[s]: k[s]['f']=sh3(k[s]['f'],d)
    return k
def flat(a): 
    fd=a.get('fd');return fd is None or (abs(n_(fd)[2])<.3)
def solve(kw,opt=None):
    """opt: dict(stand=0) schaltet die Standkorrektur ab; fixh=1 lässt die Hände stehen"""
    opt=opt or {};kw=cp(kw);Z=np.array([0,0,1.])
    lf,rf=kw.get('lf') or {},kw.get('rf') or {}
    o=fast(kw);kl,kr=eK(o,'L'),eK(o,'R');p=kw.get('pitch',0)
    zf=[f.get('f',(0,0,.08))[2] for f in(lf,rf)]
    if opt.get('stand',1) and flat(lf) and flat(rf) and abs(zf[0]-zf[1])<.05 and kw['pel'][2]-max(zf)>.70 and abs(kl-kr)<25 and abs(kw.get('turn',0))<45:
        if p<50 and min(kl,kr)>134 and max(kl,kr)<171: tg=172
        elif p>=50 and 118<max(kl,kr)<152: tg=opt.get('hinge',156)
        else: tg=0
        if tg:
            f=lambda s:max(eK(fast(moved(kw,Z*s)),'L'),eK(fast(moved(kw,Z*s)),'R'))-tg
            kw=moved(kw,Z*solve1(f,0,.16),hands=not opt.get('fixh'))
    for s,q in(('L','lf'),('R','rf')):
        a=kw.get(q)
        if a and a.get('x'):
            tg=a.get('xt',172);o=fast(kw);H=o['hip.'+s];u=n_(np.array(a['f'])-H)
            def g(r): k=cp(kw);k[q]['f']=tuple(H+u*r);return eK(fast(k),s)-tg
            kw[q]['f']=tuple(H+u*solve1(g,.3,.93))
    if opt.get('kx'): # Becken schiebt sich nach hinten, bis die Beine den Zielwinkel haben (Rudern im Sitzen)
        g=lambda r:eK(fast(moved(kw,np.array([-r,0,0]))),'L')-opt['kx']
        kw=moved(kw,np.array([-solve1(g,-.1,.35),0,0]))
    if opt.get('leg1'): # Standbein strecken: ganzer Körper hebt sich, freier Fuß geht mit
        q=opt['leg1'];n='lf' if q=='L' else 'rf';keep=kw[n]['f'];tg=opt.get('leg1t',172)
        def mv(r): k=moved(kw,Z*r,hands=not opt.get('fixh'),feet=True);k[n]['f']=keep;return k
        kw=mv(solve1(lambda r:eK(fast(mv(r)),q)-tg,-.02,.14))
    for s in'LR':
        a=kw.get(s)
        if not a or not a.get('x') or 'h' not in a: continue
        m=a['x'];tg=a.get('xt',173);o=fast(kw);S=o['sh.'+s];h=np.array(a['h'],float)
        if m in('z','r','f','x'):
            d=h-S
            if m=='z': u=Z*(1 if d[2]>0 else -1)
            elif m=='x': u=np.array([1. if d[0]>0 else -1.,0,0])
            elif m=='r': u=n_(d*[1,0,1])
            else: u=n_(d)
            def g(r): k=cp(kw);k[s]['h']=tuple(h+u*r);return eA(fast(k),s)-tg
            lo=-.25
            kw[s]['h']=tuple(h+u*solve1(g,lo,.45))
        elif s=='L' or not(kw.get('L') or {}).get('x'):
            # Körper bewegt sich von den Händen weg, Hände bleiben
            feet=m=='b';u=Z*(-1 if h[2]>S[2] else 1)
            g=lambda r:eA(fast(moved(kw,u*r,hands=False,feet=feet)),s)-tg
            kw=moved(kw,u*solve1(g,-.25,.40),hands=False,feet=feet)
    if kw['pel'][2]<=.165 and p<45 and opt.get('boden',1):
        Q=rig.pose(**cp(kw))[0];kw['pel']=sh3(kw['pel'],np.array([0,0,-float(Q[GR,2].min())+.002]))
    if opt.get('pad'): # Rücken liegt auf dem Polster (Linie a-b, Oberkante)
        a,b=[np.array([v[0],0,v[1]]) for v in opt['pad']];u=n_(b-a);n=np.array([-u[2],0,u[0]]);n=n if n[2]>0 else -n
        Q=rig.pose(**cp(kw))[0];q=Q[(rig.TQ)&(np.abs(Q[:,1])<.14)];q=q[((q-a)@u>0)&((q-a)@u<np.linalg.norm(b-a))];kw['pel']=sh3(kw['pel'],-n*((q-a)@n).min())
    if opt.get('ball'): # Rücken liegt auf dem Ball (x,z,r)
        x,z,r=opt['ball'];c=np.array([x,0,z]);Q=rig.pose(**cp(kw))[0];q=Q[rig.TQ|(rig.leg*(rig.Vb[:,2]>.8)>.5)]
        kw['pel']=sh3(kw['pel'],np.array([0,0,solve1(lambda d:np.linalg.norm(q+np.array([0,0,d])-c,axis=1).min()-r,-.2,.2)]))
    for s in('L','R'):
        if kw.get(s): kw[s].pop('x',None);kw[s].pop('xt',None)
    for s in('lf','rf'):
        if kw.get(s): kw[s].pop('x',None);kw[s].pop('xt',None)
    return kw
# ---------- Mischen
def slv(a,b,t):
    a=n_(a);b=n_(b);w=math.acos(float(np.clip(a@b,-1,1)))
    if w<1e-4: return a
    if w>3.10:
        c=np.cross(a,[0,0,1.]);c=c if np.linalg.norm(c)>.1 else np.cross(a,[1.,0,0]);return rot(c,math.degrees(w)*t)@a
    return (math.sin((1-t)*w)*a+math.sin(t*w)*b)/math.sin(w)
def slR(A,B,t):
    R=A.T@B;c=float(np.clip((np.trace(R)-1)/2,-1,1));w=math.acos(c)
    if w<1e-4: return A
    if w>3.12: v,e=np.linalg.eigh((R+R.T)/2);ax=e[:,-1]
    else: ax=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]])
    return A@rot(ax,math.degrees(w)*t)
lp=lambda a,b,t:a+(b-a)*t
SCAL=('pitch','yaw','roll','turn','sp','sb','tw','nk','hyaw','hp')
def vx(o,s): # Achse der Hand
    return o['ax.'+s]
def mixarm(A,B,oA,oB,s,t,force=None):
    RA,RB=oA['Rc'],oB['Rc'];k='.'+s;q={'fist':lp(oA['fist'+k],oB['fist'+k],t),'shr':lp(A.get('shr',0),B.get('shr',0),t),'pro':lp(A.get('pro',0),B.get('pro',0),t),'wm':lp(A.get('wm',45),B.get('wm',45),t)}
    pole=slv(RA.T@oA['pk'+k],RB.T@oB['pk'+k],t)
    hA,hB=oA['hand'+k],oB['hand'+k];a0,a1=eA(oA,s),eA(oB,s)
    uA,uB=[n_(R.T@(o['el'+k]-o['sh'+k])) for R,o in((RA,oA),(RB,oB))];fA,fB=[n_(R.T@(o['wr'+k]-o['el'+k])) for R,o in((RA,oA),(RB,oB))]
    still=np.linalg.norm(hA-hB)<.03;up=math.degrees(math.acos(float(np.clip(uA@uB,-1,1))))
    hh='h' in A and 'h' in B
    chord=still or (hh and not(min(a0,a1)>140) and not(up<28 and abs(a0-a1)>25))
    if force=='arc' and not still: chord=False
    if force=='chord': chord=True
    flatb='fd' in A and 'fd' in B
    if chord and hh:
        q['h']=tuple(lp(np.array(A['h'],float),np.array(B['h'],float),t));q['pc']=pole
        if flatb: q['fd']=tuple(slv(A['fd'],B['fd'],t));q['ax']=tuple(slv(oA['ax'+k],oB['ax'+k],t));return q
        xa,xb=[np.array(z.get('ax') if z.get('ax') is not None else o['ax'+k],float) for z,o in((A,oA),(B,oB))]
        if n_(xa)@n_(xb)>.5 and 'fd' not in A and 'fd' not in B: q['ax']=tuple(slv(xa,xb,t));return q
        q['rel']=slR(oA['Rf'+k].T@oA['Rh'+k],oB['Rf'+k].T@oB['Rh'+k],t);return q
    if chord: # eine Seite ohne h: Handpunkt aus der Lösung
        q['h']=tuple(lp(hA,hB,t));q['pc']=pole;q['rel']=slR(oA['Rf'+k].T@oA['Rh'+k],oB['Rf'+k].T@oB['Rh'+k],t);return q
    q['uf']=(slv(uA,uB,t),slv(fA,fB,t));q['dcl']=lp(oA['dcl'+k],oB['dcl'+k],t);q['pc']=pole
    # am gestreckten Ende gilt die Ellbogenrichtung des gebeugten Endes
    if a0>165 and a1<165: q['pc']=n_(RB.T@oB['pk'+k])
    if a1>165 and a0<165: q['pc']=n_(RA.T@oA['pk'+k])
    xa,xb=oA['ax'+k],oB['ax'+k]
    if xa@xb>.9 and 'fd' not in A and 'fd' not in B: q['ax']=tuple(slv(xa,xb,t))
    else: q['rel']=slR(oA['Rf'+k].T@oA['Rh'+k],oB['Rf'+k].T@oB['Rh'+k],t)
    return q
def mixleg(A,B,oA,oB,s,t,force=None,lift=.07):
    k='.'+s;RA,RB=oA['Rp'],oB['Rp'];fa,fb=oA['an'+k],oB['an'+k];HA,HB=oA['hip'+k],oB['hip'+k]
    uA,uB=[n_(R.T@(o['kn'+k]-o['hip'+k])) for R,o in((RA,oA),(RB,oB))];gA,gB=[n_(R.T@(o['an'+k]-o['kn'+k])) for R,o in((RA,oA),(RB,oB))]
    pc=slv(RA.T@oA['kpk'+k],RB.T@oB['kpk'+k],t);ka,kb=eK(oA,s),eK(oB,s);dist=np.linalg.norm(fa-fb)
    up=math.degrees(math.acos(float(np.clip(uA@uB,-1,1))));rad=math.degrees(math.acos(float(np.clip(n_(RA.T@(fa-HA))@n_(RB.T@(fb-HB)),-1,1))))
    low=max(fa[2],fb[2])<.22
    if dist<.03: mode='c'
    elif low: mode='c'
    elif up<25 and abs(ka-kb)>25: mode='j'
    elif min(ka,kb)>150: mode='j'
    elif rad<18: mode='c'
    elif flat(A) and flat(B): mode='c'
    else: mode='j'
    if force: mode=force
    if mode=='c':
        f=lp(fa,fb,t);hd=np.linalg.norm((fa-fb)[:2])
        if hd>.15 and lift: f=f+np.array([0,0,lift*math.sin(math.pi*t)])
        return dict(f=tuple(f),pc=pc,Rw=slR(oA['Rt'+k],oB['Rt'+k],t))
    return dict(uf=(slv(uA,uB,t),slv(gA,gB,t)),pc=pc,rel=slR(oA['R2'+k].T@oA['Rt'+k],oB['R2'+k].T@oB['Rt'+k],t))
def mixpose(A,B,t,opt=None):
    opt=opt or {}
    if t<=0: return cp(A)
    if t>=1: return cp(B)
    if '_o' not in A: A['_o']=fast({k:v for k,v in A.items() if k!='_o'})
    if '_o' not in B: B['_o']=fast({k:v for k,v in B.items() if k!='_o'})
    oA,oB=A['_o'],B['_o'];q={k:lp(A.get(k) or 0,B.get(k) or 0,t) for k in SCAL}
    q['pel']=tuple(lp(np.array(A.get('pel',(0,0,.97)),float),np.array(B.get('pel',(0,0,.97)),float),t)+np.array([0,0,opt.get('hop',0)*4*t*(1-t)]))
    for s in'LR': q[s]=mixarm(A.get(s) or {},B.get(s) or {},oA,oB,s,t,opt.get('arm'+s,opt.get('arm')))
    for s,f in(('L','lf'),('R','rf')): q[f]=mixleg(A.get(f) or {},B.get(f) or {},oA,oB,s,t,opt.get('leg'+s,opt.get('leg')),opt.get('lift',.07))
    return q
# ---------- Szenen aufnehmen
LOG=[];KW=[];FEED=[None];HOOK=[None];MUTE=[0];LAST=[None]   # HOOK/MUTE/LAST: Ableiten von Varianten (s8.py)
def _fig(mus,**kw):
    if HOOK[0]: kw=HOOK[0](kw)
    KW.append(kw);use=kw
    if FEED[0] is not None: use=FEED[0][len(KW)-1]
    Q,o=rig.pose(**cp({k:v for k,v in use.items() if k!='_o'}));LOG.append(['fig',use]);LAST[0]=o;return o
def _p(f):
    def g(*a,**k):
        if not MUTE[0]: LOG.append([f,list(a),dict(k)])
    return g
def patch(mods):
    mods=[m for m in mods if m]
    for m in mods:
        for f in('cyl','box','ball','tube'):
            if hasattr(m,f): setattr(m,f,_p(f))
        m.figure=_fig
def runf(f,feed=None): LOG.clear();KW.clear();FEED[0]=feed;f();FEED[0]=None;return list(LOG),list(KW)
def num(x): return isinstance(x,(int,float,np.floating,np.integer)) and not isinstance(x,bool)
def ml(a,b,t):
    if a is None or b is None: return a if t<.5 else b
    if isinstance(a,int) and a==b: return a
    if num(a) and num(b): return a+(b-a)*t
    if isinstance(a,(list,tuple,np.ndarray)) and isinstance(b,(list,tuple,np.ndarray)) and len(a)==len(b):
        if isinstance(a,np.ndarray) and a.shape==(3,3): return slR(a,np.asarray(b),t)
        try:
            x,y=np.asarray(a,float),np.asarray(b,float);return x+(y-x)*t
        except Exception: return [ml(p,q,t) for p,q in zip(a,b)]
    return a if t<.5 else b
class Szene:
    def __init__(S,tup,table=None):
        S.name,S.ids,S.az,S.A,S.B,S.k=tup;S.k=dict(S.k);S.opt=S.k.pop('opt',{}) or {};S.opt={**S.opt,**((table or {}).get(S.name,{}).get('opt',{}))};ex=(table or {}).get(S.name,{})
        S.kA=[S._prep(k,'a',ex) for k in runf(S.A)[1]];S.kB=[S._prep(k,'b',ex) for k in runf(S.B)[1]] if S.B else None
        S.loop=S.k.pop('loop',None);S.via=S.k.pop('via',[]) if S.B else []
        S.F=[S.A,*S.via,S.B] if S.B else [S.A]
        S.KF=[S.kA]+[[S._prep(k,'v',ex) for k in runf(f)[1]] for f in S.via]+([S.kB] if S.B else [])
        if S.B: S._same=len(runf(S.A,S.kA)[0])==len(runf(S.B,S.kB)[0])
    def _prep(S,k,e,ex):
        k=cp(k)
        for end,part,mode,*tg in ex.get('x',[]):
            if end!=e and end!='*': continue
            for p in(part if isinstance(part,(list,tuple)) else {'A':('L','R'),'F':('lf','rf')}.get(part,(part,))):
                if k.get(p): k[p]['x']=mode; 
                if k.get(p) and tg: k[p]['xt']=tg[0]
        for end,kv in ex.get('set',[]):
            if end in(e,'*'): k.update(kv)
        return solve(k,{**S.opt,**S.opt.get(e,{})})
    def prims(S,t=0):
        if S.loop: 
            f=lambda:S.loop(t%1.);return runf(f,[solve(k,{'stand':0,'boden':0,**S.opt}) for k in runf(f)[1]])[0]
        n=len(S.F)-1
        if n==0 or t<=0: return runf(S.F[0],S.KF[0])[0]
        if t>=1: return runf(S.F[-1],S.KF[-1])[0]
        i=min(int(t*n),n-1);t=t*n-i;fa,fb,ka,kb=S.F[i],S.F[i+1],S.KF[i],S.KF[i+1]
        if t<1e-6: return runf(fa,ka)[0]
        kw=[mixpose(a,b,t,{**S.opt,**S.opt.get('s%d'%i,{})}) for a,b in zip(ka,kb)]
        if S.opt.get('rollen'): # Hände rollen auf fester Höhe, Arme bleiben gestreckt
            for k,a,b in zip(kw,ka,kb):
                for s in'LR': hA,hB=np.array(a[s]['h'],float),np.array(b[s]['h'],float);k[s]={'h':tuple(hA+(hB-hA)*t),'ax':a[s]['ax'],'x':'x','xt':170}
            kw=[solve(k,dict(stand=0,boden=0)) for k in kw]
        a=runf(fa,kw)[0];b=runf(fb,kw)[0]
        if len(a)!=len(b) or any(x[0]!=y[0] for x,y in zip(a,b)): return a if t<.5 else b
        return [x if x[0]=='fig' else [x[0],[ml(p,q,t) for p,q in zip(x[1],y[1])],{k:ml(v,y[2].get(k,v),t) for k,v in x[2].items()}] for x,y in zip(a,b)]
    def draw(S,t=0):
        scene.clear()
        nf=0
        for p in S.prims(t):
            if p[0]=='fig': nf+=1;RE['figure']({} if nf>1 and S.opt.get('partner') else poses.MUS,**cp({k:v for k,v in p[1].items() if k!='_o'}))
            else: RE[p[0]](*p[1],**p[2])
