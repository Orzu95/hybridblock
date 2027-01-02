import numpy as np
from body import *
Vb=V[:nb].copy()
n_=lambda a:np.asarray(a,float)/max(np.linalg.norm(a),1e-9)
def rot(ax,deg):
    a=n_(ax);t=np.radians(deg);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]])
    return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def fr(u,k):
    u=n_(u);k=np.asarray(k,float);k=k-u*(k@u)
    if np.linalg.norm(k)<1e-4:
        k=np.array([1.,0,0]) if abs(u[0])<.9 else np.array([0,0,1.]);k=k-u*(k@u)
    k=n_(k);return np.stack([u,k,np.cross(u,k)],1)
def mp(u0,k0,u1,k1): return fr(u1,k1)@fr(u0,k0).T
# Nachbarschaft für Glättung
import scipy.sparse as sp
_e=set()
for f in F:
    for a,b in zip(f,f[1:]+f[:1]): _e.add((a,b));_e.add((b,a))
_e=np.array(list(_e));A=sp.csr_matrix((np.ones(len(_e)),(_e[:,0],_e[:,1])),(nb,nb));A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
# Gesicht glätten (Schaufensterpuppe statt Gesichtszüge)
hw=WM[:,[i for i,b in enumerate(names) if b in('head',) or any(x in b for x in('eye','oris','levator','tongue','orbi','jaw','risor','special','temporalis','oculi'))]].sum(1)
# Kopf: glatter Ovalkopf wie bei einer Schaufensterpuppe
hc=np.array([.040,0,1.695]);hr=np.array([.099,.077,.122])
def ell(P):
    d=(P-hc)/hr;l=np.linalg.norm(d,axis=1,keepdims=True);e=hc+d/np.maximum(l,1e-6)*hr
    t=np.clip((hc[2]-e[:,2])/.122,0,1);e[:,0]+=.012*t*(e[:,0]>.04);e[:,1]*=1-.16*t;return e
X=Vb.copy();zz=Vb[:,2]+ (Vb[:,0]-.02)*.35
mh=np.clip((zz-1.612)/.035,0,1)
X=X*(1-mh[:,None])+ell(X)*mh[:,None]
nm=np.clip((zz-1.50)/.03,0,1)*(hw>.02)
for i in range(40): X=X+.5*(nm*(mh<.98)+.35*(mh>=.98))[:,None]*(A@X-X)*(hw>.02)[:,None]
X=X*(1-(mh>.98)[:,None])+ell(X)*(mh>.98)[:,None]
sf=WM[:,[i for i,b in enumerate(names) if b.startswith('toe') or b.startswith('foot')]].sum(1)
Vb=X;shoe=np.clip((sf-.35)/.2,0,1)*(V[:nb,2]<.105)
def normals(P):
    N=np.zeros_like(P)
    for q in (0,1):
        T=np.array([[f[0],f[1+q],f[(2+q)%len(f)]] for f in F]);c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
        for j in range(3): np.add.at(N,T[:,j],c)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
Nb=normals(Vb)
bw=lambda *b:WM[:,[ix[x+s] for x in b for s in('.L','.R')]].sum(1)
# Muskelfelder
ss=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
x,y,z=Vb.T;ay=abs(y);nx=Nb[:,0];nyo=Nb[:,1]*np.sign(y)
leg=bw('upperleg01','upperleg02');low=bw('lowerleg01','lowerleg02');arm=bw('upperarm01','upperarm02');sho=bw('shoulder01','upperarm01')
tor=1-np.clip(leg+low+arm+bw('lowerarm01','lowerarm02','wrist','foot')+hw,0,1)
tor=np.where(ay<.30,tor,0)
# Richtung am Oberarm: vorn/hinten um die Armachse
ua=n_(head['lowerarm01.L']-head['upperarm01.L']);fa0=n_(head['wrist.L']-head['lowerarm01.L']);fw=fa0-ua*(fa0@ua);fw=n_(fw)
Nm=Nb.copy();Nm[:,1]*=np.sign(y)
bf=Nm@fw
MU={
'q':leg*ss(nx,-.05,.45)*ss(z,.52,.58)*(1-ss(z,.86,.93)),
'h':leg*ss(-nx,-.05,.45)*ss(z,.52,.58)*(1-ss(z,.80,.86)),
'g':ss(-nx,-.15,.35)*ss(z,.80,.86)*(1-ss(z,1.0,1.06))*(ay<.24),
'c':low*ss(-nx,-.15,.35)*ss(z,.24,.31)*(1-ss(z,.45,.50)),
'ch':ss(nx,0,.35)*ss(z,1.19,1.24)*(1-ss(z,1.42,1.46))*(1-ss(ay,.16,.20)),
'b':ss(-nx+.9*np.clip(nyo,0,1)*(x<.03),.05,.45)*ss(z,1.06,1.14)*(1-ss(z,1.42,1.48))*(1-ss(ay,.19,.23))*(x<.05),
'ab':ss(nx,.1,.45)*ss(z,.95,1.0)*(1-ss(z,1.19,1.24))*(1-ss(ay,.11,.15)),
'fd':ss(sho,.25,.6)*ss(Nm@n_([1,.35,.1]),.25,.75)*ss(z,1.30,1.35),
'sd':ss(sho,.25,.6)*ss(Nm@n_([0,.9,.45]),.45,.85)*ss(z,1.30,1.35),
'rd':ss(sho,.25,.6)*ss(Nm@n_([-1,.35,.15]),.25,.75)*ss(z,1.30,1.35),
't':ss(arm,.4,.8)*ss(-bf,0,.4)*(1-ss(z,1.36,1.41)),
'bi':ss(arm,.4,.8)*ss(bf,.1,.5)*(1-ss(z,1.36,1.41)),
'tr':ss(Nm@n_([-1,0,.9]),.15,.6)*ss(z,1.36,1.42)*(1-ss(z,1.56,1.62))*(1-ss(ay,.15,.19))*(1-ss(sho,.5,.8)),
'fa':ss(bw('lowerarm01','lowerarm02'),.5,.9),
'ob':ss(Nm[:,1],.25,.7)*ss(z,.97,1.02)*(1-ss(z,1.17,1.24))*(ay<.24)*(1-ss(arm,.2,.5)),
}
for k in MU:
    m=np.asarray(MU[k],float)
    for _ in range(5): m=.5*m+.5*(A@m)
    MU[k]=np.clip(m*1.15,0,1)
shorts=((z>.66)&(z<1.01)&(ay<.27)&(bw('wrist','lowerarm02','lowerarm01')<.1)).astype(float);shorts=np.maximum(shorts,shoe)
TQ=(tor>.5)|(bw('neck01') if 0 else WM[:,[i for i,b in enumerate(names) if b.startswith('neck')]].sum(1)>.5)|(bw('clavicle','shoulder01')>.4)
# Handruhelage
def hrest(s):
    fd=n_(tail['finger3-3'+s]-head['finger3-1'+s]);ax=n_(head['finger2-1'+s]-head['finger5-1'+s]);return fd,ax
FAST=False
SPINE=['spine05','spine04','spine03','spine02','spine01']
def pose(pel=(0,0,.97),pitch=0,yaw=0,roll=0,turn=0,sp=0,sb=0,tw=0,nk=0,hyaw=0,L=None,R=None,lf=None,rf=None,hp=0):
    """L/R: Arm: d=Richtung+r=Streckung oder h=Zielpunkt (Griffmitte); e=Ellbogenrichtung; ax=Griffachse (kleiner Finger→Daumen); fd=Fingerrichtung (flache Hand); fist 0..1
       lf/rf: Fuß: f=Knöchel; k=Knierichtung; fd=Fußrichtung; toe=Zehen beugen"""
    G={};P={}
    R0=rot([0,0,1],yaw)@rot([0,1,0],pitch)@rot([0,0,1],turn)@rot([1,0,0],roll)
    hipc=(head['upperleg01.L']+head['upperleg01.R'])/2
    def put(b,Rb):
        p=par[b]
        G[b]=Rb;P[b]=P[p]+G[p]@(head[b]-head[p])
    G['root']=R0;P['root']=np.array(pel,float)+R0@(head['root']-hipc)
    for s in('.L','.R'): put('pelvis'+s,R0)
    Rs=R0
    for i,b in enumerate(SPINE):
        w=[.16,.24,.24,.24,.12][i]
        Rs=Rs@rot([0,0,1],tw*w)@rot([0,1,0],sp*w)@rot([1,0,0],sb*w);put(b,Rs)
    Rc=Rs
    for b in('breast.L','breast.R'): put(b,G['spine02'])
    Rn=Rc
    for b in('neck01','neck02','neck03','head'):
        Rn=Rn@rot([0,0,1],hyaw/4)@rot([0,1,0],nk/4);put(b,Rn)
    out={}
    for s,a in(('.L',L),('.R',R)):
        a=dict(a or {'d':(0,(.12 if s=='.L' else -.12),-1)});sg=1 if s=='.L' else -1
        sh0=P['spine01']+Rc@(head['upperarm01'+s]-head['spine01'])
        len_u=np.linalg.norm(head['lowerarm01'+s]-head['upperarm01'+s]);len_f=np.linalg.norm(head['wrist'+s]-head['lowerarm01'+s]);hand=.085
        LA=len_u+len_f
        if 'hc' in a: a['h']=P['spine01']+Rc@(np.array([-.10,0,.10])+np.array(a['hc'],float))
        if 'uf' in a: d=Rc@np.array(a['dcl'],float)
        elif 'h' in a: T=np.array(a['h'],float);d=T-sh0
        else: d=n_(a['d'])*a.get('r',.995)*LA
        dl=Rc.T@n_(d);el=np.degrees(np.arccos(np.clip(-dl[2],-1,1)))
        up=np.clip((el-55)/125,0,1)*34+a.get('shr',0);fwd=np.clip(dl[0],-1,1)*14+a.get('pro',0)
        Rcl=Rc@rot([1,0,0],sg*up)@rot([0,0,1],-sg*fwd)
        put('clavicle'+s,Rcl)
        S_=P['clavicle'+s]+Rcl@(head['upperarm01'+s]-head['clavicle'+s])
        # Handorientierung zuerst grob
        fd0,ax0=hrest(s)
        if 'h' in a:
            Wt=np.array(a['h'],float)
            if 'fd' in a: Wt=Wt-n_(a['fd'])*hand
            else:
                for _ in range(3): Wt=np.array(a['h'],float)-n_(Wt-S_ if a.get('wd') is None else a['wd'])*0 - n_(np.array(a['h'],float)-S_)*hand*.0
        else: Wt=S_+d
        # bei Griffziel: Handgelenk liegt vor der Griffmitte entlang des Unterarms (iterativ)
        if 'sc' in a: Wt=S_+Rc@np.array(a['sc'],float)
        if 'uf' in a: uu,ff=a['uf'];Wt=S_+Rc@(n_(uu)*len_u+n_(ff)*len_f)
        pole=np.array(a.get('e',Rc@np.array([-1.,sg*.35,-.25])),float)
        if 'ec' in a: pole=Rc@np.array(a['ec'],float)
        if 'pc' in a: pole=Rc@np.array(a['pc'],float)
        corr=np.zeros(3);PN=lambda Rh:rot(Rh@ax0,(-1 if s=='.L' else 1)*90)@(Rh@fd0)
        for itr in range(6):
         tgt=Wt.copy()
         for it in range(6):
             v=tgt+corr-S_;D=np.clip(np.linalg.norm(v),.06,LA*.999);u=n_(v)
             c=(len_u**2+D**2-len_f**2)/(2*len_u*D);c=np.clip(c,-1,1)
             pk=pole-u*(pole@u);pk=n_(pk) if np.linalg.norm(pk)>1e-3 else n_(np.cross(u,[0,0,1]))
             E=S_+u*c*len_u+pk*np.sqrt(max(0,1-c*c))*len_u
             Wr=S_+u*D;f1=n_(Wr-E)
             break
         u1=n_(E-S_);u0=head['lowerarm01'+s]-head['upperarm01'+s];f0=head['wrist'+s]-head['lowerarm01'+s]
         e0=-(f0-n_(u0)*(f0@n_(u0)))
         e1=pk if c<.9995 else pk
         Ru=mp(u0,e0,u1,e1)
         put('shoulder01'+s,Rcl);Gs=Rcl
         put('upperarm01'+s,Ru);P['upperarm01'+s]=S_
         put('upperarm02'+s,Ru)
         k0=-(u0-n_(f0)*(u0@n_(f0)));k1=-(u1-f1*(u1@f1))
         if np.linalg.norm(k1)<.02: k1=-e1
         else: k1=k1
         Rf=mp(f0,k0,f1,k1)
         # Drehung des Unterarms für die Griffachse
         ax=a.get('ax');tws=0
         if ax is None: ax=Rf@ax0
         ax=n_(ax);a0=Rf@ax0;q=lambda v:v-f1*(v@f1)
         if np.linalg.norm(q(ax))>.15:
             A0=n_(q(a0));A1=n_(q(ax));tws=np.degrees(np.arctan2(np.cross(A0,A1)@f1,A0@A1))
         put('lowerarm01'+s,rot(f1,tws*.35)@Rf);P['lowerarm01'+s]=E
         put('lowerarm02'+s,rot(f1,tws*.8)@Rf)
         Rh=rot(f1,tws)@Rf
         if 'rel' in a:
             Rh=Rf@a['rel'];ax_=Rh@ax0;qa=q(ax_)
             if np.linalg.norm(qa)>.15: A1=n_(qa);tws=np.degrees(np.arctan2(np.cross(n_(q(a0)),A1)@f1,n_(q(a0))@A1));put('lowerarm01'+s,rot(f1,tws*.35)@Rf);P['lowerarm01'+s]=E;put('lowerarm02'+s,rot(f1,tws*.8)@Rf)
         elif 'fd' in a: Rh=mp(fd0,ax0,np.array(a['fd'],float),ax)
         else:
             # Hand gerade zum Unterarm, dann Griffachse ausrichten
             Rh=mp(fd0,ax0,Rh@fd0*.35+f1*.65,Rh@ax0)
             c0=Rh@ax0;w=np.cross(c0,ax);ang=np.degrees(np.arctan2(np.linalg.norm(w),c0@ax))
             if ang>1: Rh=rot(w,min(ang,a.get('wm',45)))@Rh
         put('wrist'+s,Rh);P['wrist'+s]=Wr
         if 'h' not in a or 'fd' in a or 'sc' in a or 'uf' in a: break
         corr=corr+(np.array(a['h'],float)-(Wr+Rh@fd0*.078+PN(Rh)*.026))
        fist=a.get('fist',0 if 'fd' in a else 1)
        for b in names:
            if b.endswith(s) and (b.startswith('metacarpal')): put(b,Rh)
        axh=Rh@ax0;
        for fi in range(1,6):
            Rg=Rh
            for j in range(1,4):
                b=f'finger{fi}-{j}{s}'
                if b not in BN: continue
                ang=fist*([62,82,50][j-1] if fi>1 else [18,30,45][j-1])
                # Beugung zur Handfläche
                pn=np.cross(Rh@fd0,axh)*(1 if s=='.L' else -1)
                sgn=-1 if s=='.L' else 1
                Rg=rot(axh,sgn*ang)@Rg if fi>1 else rot(Rh@fd0,-sgn*ang*.6)@Rg
                put(b,Rg)
        out['hand'+s]=Wr+Rh@fd0*.078+(PN(Rh)*.026 if 'fd' not in a else 0);out['ax'+s]=Rh@ax0;out['pn'+s]=PN(Rh); out['Rf'+s]=Rf;out['Rh'+s]=Rh;out['pk'+s]=pk;out['dcl'+s]=Rc.T@d;out['fist'+s]=fist;out['sh'+s]=S_;out['el'+s]=E;out['wr'+s]=Wr
    for s,a in(('.L',lf),('.R',rf)):
        sg=1 if s=='.L' else -1
        a=dict(a or {'f':(0,sg*.12,.08)})
        if 'f' not in a: a['f']=(0,sg*.12,.08)
        H_=P['pelvis'+s]+R0@(head['upperleg01'+s]-head['pelvis'+s])
        K0=head['lowerleg01'+s];A0_=head['foot'+s];lu=np.linalg.norm(K0-head['upperleg01'+s]);ll=np.linalg.norm(A0_-K0)
        if 'uf' in a: a['f']=H_+R0@(n_(a['uf'][0])*lu+n_(a['uf'][1])*ll)
        v=np.array(a['f'],float)-H_;D=np.clip(np.linalg.norm(v),.15,(lu+ll)*.9995);u=n_(v)
        pole=np.array(a.get('k',R0@np.array([1.,sg*.18,.0])),float)
        if 'pc' in a: pole=R0@np.array(a['pc'],float)
        c=np.clip((lu**2+D**2-ll**2)/(2*lu*D),-1,1);pk=pole-u*(pole@u);pk=n_(pk) if np.linalg.norm(pk)>1e-3 else n_(R0@np.array([0,0,1.]))
        K=H_+u*c*lu+pk*np.sqrt(max(0,1-c*c))*lu;An=H_+u*D
        u0=K0-head['upperleg01'+s];f0=A0_-K0;kz=np.array([1.,0,0])
        R1=mp(u0,kz,K-H_,pk);put('upperleg01'+s,R1);P['upperleg01'+s]=H_;put('upperleg02'+s,R1)
        kk=pk;f1=n_(An-K);k2=kk-f1*(kk@f1)
        if np.linalg.norm(k2)<.05: k2=n_(K-H_)
        R2=mp(f0,kz,An-K,k2);put('lowerleg01'+s,R2);P['lowerleg01'+s]=K;put('lowerleg02'+s,R2)
        fd=a.get('fd')
        if fd is None:
            h=np.array([pk[0],pk[1],0]);fd=n_(h) if np.linalg.norm(h)>.3 else R2@np.array([1.,0,0])
        fd=n_(fd);upv=a.get('up',R2@np.array([0,0,1.]))
        Rf=mp(np.array([1.,sg*.0,0]),np.array([0,0,1.]),fd,upv)
        if 'rel' in a: Rf=R2@a['rel']
        if 'Rw' in a: Rf=a['Rw']
        put('foot'+s,Rf);P['foot'+s]=An;out['R2'+s]=R2;out['Rt'+s]=Rf;out['kpk'+s]=pk
        tb=a.get('toe',0);side=Rf@np.array([0,1.,0])
        for b in names:
            if b.endswith(s) and b.startswith('toe'): put(b,rot(side,-tb*(1 if b[4:6]=='-1' or '-1' in b else 1))@Rf)
        out['an'+s]=An;out['kn'+s]=K;out['hip'+s]=H_
    for b in names:
        if b not in G: put(b,G[par[b]]) if par[b] in G else None
    for _ in range(4):
        for b in names:
            if b not in G and par[b] in G: put(b,G[par[b]])
    out['head']=P['head'];out['chest']=P['spine02']+G['spine02']@np.array([.12,0,.06]);out['back']=P['spine02']+G['spine02']@np.array([-.13,0,.08]);out['neck']=P['spine01']+G['spine01']@np.array([-.10,0,.10]);out['Rc']=Rc;out['Rp']=R0;out['pel']=np.array(pel,float)
    if FAST: return None,out
    Q=np.zeros_like(Vb)
    for b,i in ix.items():
        w=WM[:,i]
        m=w>1e-5
        if m.any(): Q[m]+=w[m,None]*((Vb[m]-head[b])@G[b].T+P[b])
    sk=Q[TQ];lc=(sk-out['neck'])@Rc
    def seat(y=.16,z0=.085,r_=.0165):
        # Höhe am Rumpf fest, dann von hinten heranschieben, bis die Stange aufliegt
        g=sk[np.abs(lc[:,1])<y];l=(g-P['spine01'])@Rc;dz=np.abs(l[:,2]-z0);m=dz<r_
        xb=(l[m,0]-np.sqrt(r_**2-dz[m]**2)).min();return P['spine01']+Rc@np.array([xb,0,z0])
    def auf(z0=-.05,r_=.15,s=-1):
        # Punkt, an dem eine Scheibe auf Rücken (s=-1) oder Brust (s=1) aufliegt
        l=(sk-P['spine01'])@Rc;m=(np.abs(l[:,1])<r_)&(np.abs(l[:,2]-z0)<r_);xb=(l[m,0]*s).max()*s;return P['spine01']+Rc@np.array([xb,0,z0])
    out['auf']=auf;out['seat']=seat;out['neck0']=out['neck'];out['neck']=seat()
    for s in('.L','.R'): out['foot'+s]=Q[(sf>.55)&(WM[:,ix['foot'+s]]+WM[:,[i for i,b in enumerate(names) if b.startswith('toe') and b.endswith(s)]].sum(1)>.55)]
    return Q,out
