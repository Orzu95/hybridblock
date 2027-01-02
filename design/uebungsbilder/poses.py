import json,math
from scene import *
DAT=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'muskeln.json')))
m=lambda v:(v[0],-v[1],v[2])
AXS={'P':(0,-1,0),'S':(0,1,0),'N':(1,0,0),'U':(0,0,1),'D':(0,0,-1),'B':(-1,0,0)}
def arm(s='L',hc=None,h=None,d=None,ax='P',e=None,**k):
    a={} ;f=(lambda v:v) if s=='L' else m
    if h is not None: a['h']=f(h)
    if hc is not None: a['hc']=f(hc)
    for q in('sc','ec'):
        if q in k: a[q]=f(k.pop(q))
    if d is not None: a['d']=f(d)
    a['ax']=f(AXS[ax] if isinstance(ax,str) else ax)
    if e is not None: a['e']=f(e)
    for q in k: a[q]=f(k[q]) if q=='fd' else k[q]
    return a
def arms(**k): return dict(L=arm('L',**k),R=arm('R',**k))
def foot(s,x=0,y=.11,z=.08,out=8,k=None,fd=None,**q):
    g=1 if s=='L' else -1;t=math.tan(math.radians(out));r=dict(f=(x,g*y,z),k=k or (1,g*t,0));
    if fd is not None: r['fd']=fd
    r.update(q);return r
def legs(x=0,y=.11,z=.08,out=8,k=None,fd=None,**q): return dict(lf=foot('L',x,y,z,out,k,fd,**q),rf=foot('R',x,y,z,out,m(k) if k else None,m(fd) if fd else None,**q))
MUS={}
def fig(*ds,**kw):
    q={}
    for d in ds: q.update(d)
    q.update(kw);return figure(MUS,**q)
HANG=arms(d=(0,.10,-1),ax='N');FLAT=dict(fd=(1,0,0),ax='P')
def stand(x=0,z=.955,**k): return dict(pel=(x,0,z),**legs(x+.01),**{**HANG,**k})
def squat(z=.50,x=-.30,p=36,y=.17,out=18,nk=None,**k): return dict(pel=(x,0,z),pitch=p,nk=-p*.5 if nk is None else nk,**legs(0,y,out=out),**k)
def hinge(x=-.26,z=.86,p=72,sp=0,nk=-20,**k): return dict(pel=(x,0,z),pitch=p,sp=sp,nk=nk,**legs(0),**k)
TOE=dict(fd=(.25,0,-1),up=(1,0,.2))
def line(ax_=-.84,sz=.615,az_=.125,y=.09,pike=0,**k):
    """gestreckter Körper, Kopf nach +x, auf den Zehen"""
    a=math.asin((sz-az_)/1.36);hx=ax_+.905*math.cos(a);hz=az_+.905*math.sin(a)
    return dict(pel=(hx,0,hz),pitch=90-math.degrees(a),nk=-12,lf=dict(f=(ax_,y,az_),**TOE),rf=dict(f=(ax_,-y,az_),**TOE),**k)
PUH=arms(h=(.47,.24,.035),**FLAT,e=(-1,.6,.2))
def puh(x=.47,y=.24,z=.035): return arms(h=(x,y,z),**FLAT,e=(-1,.6,.2))
def elb(x=.42,y=.18): return arms(h=(x+.27,y,.045),fd=(1,0,0),ax=(0,-.4,1),e=(-.2,0,-1),fist=.8)
def plank(**k): return line(sz=.345,**{**elb(.47),**k})
SUP=dict(pel=(0,0,.125),pitch=-90,nk=8)
def sup(z=.125,**k): return dict(pel=(0,0,z),pitch=-90,nk=8,**k)
ADOWN=arms(d=(1,.35,-.06),ax='P')
BENT=legs(.50,.13,.08,k=(0,.1,1),fd=(1,0,0))
LONG=legs(.905,.09,.08,k=(0,.1,1),fd=(.35,0,1))
VERT=legs(.03,.07,1.02,k=(-1,0,0),fd=(-.5,0,1))
def pro_(z=.125,**k): return dict(pel=(0,0,z),pitch=90,nk=-18,lf=dict(f=(-.885,.09,.10),fd=(-1,0,-.25),up=(0,0,-1)),rf=dict(f=(-.885,-.09,.10),fd=(-1,0,-.25),up=(0,0,-1)),**k)
def sit(z=.56,x=0,fx=.40,p=0,**k): return dict(pel=(x,0,z),pitch=p,**legs(fx,.15),**k)
def bar2(o,**k): barbell((o['hand.L']+o['hand.R'])/2,**k)
def db(o,s,ax=None,**k): dumbbell(o['hand.'+s],o['ax.'+s] if ax is None else ax,**k)
def dbs(o,**k): db(o,'L',**k);db(o,'R',**k)
def handle(o,s,L=.13): h=o['hand.'+s];a=o['ax.'+s];cyl(h-a*L/2,h+a*L/2,.016,DARK)
def grip(o): a=o['hand.L'];b=o['hand.R'];d=n_(b-a);cyl(a-d*.06,b+d*.06,.0145)
def landmine(h,piv=(1.95,0,.05),ext=.10):
    h=np.asarray(h,float);p=np.asarray(piv,float);u=n_(h-p);e=h+u*ext;cyl(p,e,.0145);cyl(h-u*.30,e,.024);plate(h-u*.27,u,.19,.05);box((p[0]+.03,p[1],.03),(.30,.24,.05),FRAME);cyl(p-u*.02,p+u*.16,.034,FRAME)
def stepbox(x0,x1,h,w=.55,y=0): plybox(x0,x1,h,y,w)
def sled(x,y=0,face=1):
    box((x,y,.05),(.85,.50,.05),FRAME);
    for s in(-1,1): cyl((x-face*.30,y+s*.20,.06),(x-face*.30,y+s*.20,1.0),.024,STEEL)
    cyl((x+face*.1,y,.06),(x+face*.1,y,.5),.022,STEEL);
    for i in range(3): cyl((x+face*.1,y,.09+i*.06),(x+face*.1,y,.14+i*.06),.20,DARK)
def rack(x,y=.62,h=2.1):
    for s in(-1,1): cyl((x,s*y,0),(x,s*y,h),.03,FRAME);box((x,s*y,.025),(.6,.08,.05),FRAME)
    cyl((x,-y,h),(x,y,h),.03,FRAME)
def smith(bar_z,x=0,y=.72):
    for s in(-1,1): cyl((x,s*y,0),(x,s*y,2.0),.018,STEEL);cyl((x-.28,s*(y+.10),0),(x-.28,s*(y+.10),2.05),.03,FRAME)
    cyl((x-.28,-y-.1,2.05),(x-.28,y+.1,2.05),.03,FRAME);barbell((x,0,bar_z),L=1.75,pl=.17)
def pullbar(x=0,z=2.3,w=.62):
    cyl((x,-w,z),(x,w,z),.016)
    for s in(-1,1): cyl((x,s*w,0),(x,s*w,z+.02),.028,FRAME)
def roller(c,ax=(0,1,0),L=.42,r=.072): c=np.asarray(c,float);a=n_(ax);cyl(c-a*L/2,c+a*L/2,r,FRAME);ring(c+a*L/2,a,r*.65,.008,STEEL);ring(c-a*L/2,a,r*.65,.008,STEEL)
def band(*p,r=.009): tube([np.asarray(q,float) for q in p],r,BAND)
def wall(x,w=1.5,h=2.1): box((x,0,h/2),(.08,w,h),WALL,bev=.004)
def post(x,y=0,h=1.9): cyl((x,y,0),(x,y,h),.03,FRAME);box((x,y,.02),(.35,.35,.04),FRAME)
SC=[]
def sc_(name,ids,az,A,B=None,**k): SC.append((name,ids.split(),az,A,B,k))

ANI={};MUX={}
def mix(a,b,t):
    if t<=0: return a
    if t>=1: return b
    if isinstance(a,dict) and isinstance(b,dict):
        q={}
        for k in {**a,**b}:
            x,y=a.get(k),b.get(k)
            if x is None or y is None:
                z=x if y is None else y
                q[k]=mix(x or 0,y or 0,t) if isinstance(z,(int,float)) else z
            else: q[k]=mix(x,y,t)
        return q
    if isinstance(a,(tuple,list,np.ndarray)) and isinstance(b,(tuple,list,np.ndarray)): return tuple(x+(y-x)*t for x,y in zip(a,b))
    if isinstance(a,(int,float)) and isinstance(b,(int,float)): return a+(b-a)*t
    return a if t<.5 else b
def D_(*ds,**kw):
    q={}
    for d in ds: q.update(d)
    q.update(kw);return q
EQS={}
def M(name,ids,az,A,B=None,eq=None,via=None,mus=None,**k):
    """Bewegung von A nach B (über via), Geräte über eq(o,t)."""
    def F(P,t):
        def g():
            o=figure(MUS,**P)
            if eq: eq(o,t)
            return o
        return g
    EQS[name]=eq
    if mus: MUX[name]=mus
    if via: k['via']=[F(P,(i+1)/(len(via)+1)) for i,P in enumerate(via)]
    assert name not in [s[0] for s in SC],name
    SC.append((name,ids.split(),az,F(A,0),F(B,1) if B else None,k))
def N(ids,*a,**k): M(ids.split()[0],ids,*a,**k)
def LOOP(name,ids,az,pose,eq=None,mus=None,sek=1.1,**k):
    """Umlauf: pose(ph) für ph 0..1, läuft nahtlos im Kreis"""
    def g(ph):
        o=figure(MUS,**pose(ph))
        if eq: eq(o,ph)
        return o
    if mus: MUX[name]=mus
    k['loop']=g;LOOPS[name]=sek;SC.append((name,ids.split(),az,lambda:g(0),None,k))
LOOPS={}
