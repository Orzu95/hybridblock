"""Übungsvarianten: von vorhandenen Motiven abgeleitet (V), mit ihnen verknüpft (A) oder neu gestellt (N)."""
import copy,math
import engine as E,tab,s1 as S1_
from poses import *
from s6 import *
from s1 import preach,ez,seatm,ezb,eqf,F0
import s7
from s1 import ST,st,sq,hi,BACK,RACK,CHEST,HA,DBH,brk,bn,bh,LP,V_,press,SI,SG,BN,eqb,E1,OH0,OH1,hg,PU,latm,SL,eqp,RR,IR,SE,CU
from s2 import kbr,kbo,HT,HTA,htb,bxr,wedge,cage,bdf,bdk,atx,hl,AIR,JU,CR_,bridge,CRX,DBR
from s3 import KH1,BLA,blkc,blk,rk,VC,VP,oly,OHS,DRK,R1,TRG,NS,gait,skip,laufen,LM
from s3 import CF as CLF
from s4 import PKL,DOG,BNA,BNB,smh,cageb,HIPL,seat,col,lev,asst
from s5 import rowm,bxs,trx,ir,pb,TOB
from sp import HK,inc,INC,face,FACE,rings
from sz import side,SPE,JA,JO
def TU(n): return next(s for s in SC if s[0]==n)
def A(ids,motif): TU(motif)[1].extend(ids.split())
def UN(i,motif): TU(motif)[1].remove(i)
MEM={}
def V(ids,base,k=None,eq=None,add=None,az=None,mus=None,opt=None,name=None,x=None,hold=0,bi=0):
    """Variante: k(kw,ende) ändert die Haltung, eq ersetzt die Geräte, add ergänzt sie; bi=1: einarmige Streckung gilt für beide Arme"""
    _,_,az0,fa,fb,kk=TU(base);kk=dict(kk);name=name or ids.split()[0]
    assert name not in [s[0] for s in SC],name
    def w(f,e,t):
        def g(*a):
            if k: E.HOOK[0]=lambda kw:k(copy.deepcopy(kw),e if not a else a[0])
            if eq: E.MUTE[0]=1
            try: f(*a)
            finally: E.HOOK[0]=None;E.MUTE[0]=0
            o=E.LAST[0];u=t if not a else a[0]
            if eq: eq(o,u)
            if add: add(o,u)
        return g
    via=kk.get('via') or []
    if via: kk['via']=[w(f,'v',(i+1)/(len(via)+1)) for i,f in enumerate(via)]
    if kk.get('loop'): kk['loop']=w(kk['loop'],'l',0);LOOPS[name]=LOOPS[base]
    kk['opt']={**(kk.get('opt') or {}),**(opt or {})}
    T=copy.deepcopy(tab.T.get(base,{'x':[],'opt':{},'set':[]}))
    if bi: T['x']=[(a[0],'A',*a[2:]) if a[1]=='R' else a for a in T['x']]
    T['x']+=list(x or []);T['opt'].update(opt or {});tab.T[name]=T
    if mus or base in MUX and kk.get('loop'): MUX[name]=mus or MUX[base]
    EQS[name]=eq or EQS.get(base)
    SC.append((name,ids.split(),az0 if az is None else az,w(fa,'a',0),w(fb,'b',1) if fb and not hold else None,kk if not hold else {q:v for q,v in kk.items() if q!='via'}))
# ---------- Werkzeuge
def K(a=None,b=None,v=None):
    a=a or {};b=a if b is None else b
    return lambda kw,e:D_(kw,a if e in('a','l') or not isinstance(e,str) else b if e=='b' else (v if v is not None else a))
def xb(q): return {s:{**q[s],'x':'b'} for s in'LR'}
def GR(y,ax,e=(-.2,1,-.8)): return K(xb(PU(y,ax,e)),PU(y,ax,e))          # Griff an der Stange
def GRn(y,ax,e=(-.2,1,-.8)): return K(PU(y,ax,e),xb(PU(y,ax,e)))         # negativ: erst oben, dann hängend
def KY(y,**q): # Griffbreite
    def f(kw,e):
        for s,g in(('L',1),('R',-1)): h=kw[s]['h'];kw[s]={**kw[s],'h':(h[0],g*y,h[2]),**({a:(arm(s,ax=b)['ax'] if a=='ax' and isinstance(b,str) else arm(s,e=b)['e'] if a=='e' else b) for a,b in q.items()})}
        return kw
    return f
def both(*fs):
    def f(kw,e):
        for g in fs: kw=g(kw,e)
        return kw
    return f
def keep(*ps): # Körperteile bleiben in der Anfangshaltung
    mem={}
    def f(kw,e):
        for p in ps:
            if e=='a': mem[p]=copy.deepcopy(kw.get(p))
            elif p in mem: kw[p]=copy.deepcopy(mem[p])
        return kw
    return f
def mir(a): return {q:(m(v) if q in('h','hc','d','ax','e','fd','sc','ec') else v) for q,v in a.items()}
def bil(kw,e): kw['L']=mir(kw['R']);return kw
def bilR(kw,e): kw['R']=mir(kw['L']);return kw
Lh=dict(L=HA['L'])
def belt(o,t=0): c=o['pel']+np.array([.16,0,-.46]);plate(c,(1,0,0),.17,.05);[tube([c+[0,0,.05],o['pel']+np.array([.12,.14*g,.02])],.006,STEEL) for g in(1,-1)]
def mid(o): return (o['hand.L']+o['hand.R'])/2
def cbar(x,z=.16,w=.26,y=0,ezr=0):
    def f(o,t): cablestack(x,y,2.1,z);c=mid(o);cable((x-.05*np.sign(x),y,z),c);a=n_(o['hand.L']-o['hand.R']);ezb(o,.001) if 0 else cyl(c-a*w,c+a*w,.014,STEEL)
    return f
def crope(x,z):
    def f(o,t): cablestack(x,0,2.15,z);c=mid(o);q=np.array([x-.05*np.sign(x),0,z]);k_=c+n_(q-c)*.12;cable(q,k_);[tube([k_,o['hand.'+s]],.012,ROPE) for s in'LR']
    return f
def c2(x,y,z,cross=0):
    def f(o,t):
        for s,g in(('L',1),('R',-1)):
            g2=-g if cross else g;cablestack(x,y*g2,2.1,z);cable((x,(y-.05)*g2,z),o['hand.'+s]);handle(o,s)
    return f
def smx(x,key='h'): # Multipresse mit fester Schiene
    return lambda o,t:smith((mid(o) if key=='h' else o['neck'])[2],x)
def ssb(o,t=0):
    n=o['neck'];barbell(n)
    for s,g in(('L',1),('R',-1)): h=o['hand.'+s];a=n+np.array([0,.12*g,0]);cyl(a-[0,.06*g,0],a+[0,.05*g,0],.045,PAD);tube([a,o['sh.'+s]*[1,0,1]+[.06,.13*g,.09],h+[0,0,.0]],.022,PAD);handle(o,s,.10)
SSB=arms(hc=(.30,.14,.02),ax=(-.2,0,1),e=(-.1,.5,-1))
def NO(o,t): pass
def dbf(o,t): dbs(o)
L1=lambda o,key:{**o,**{k_+'.R':o[k_+'.L']*[1,-1,1] for k_ in key}}
# ---------- Rumpf
PKF=dict(lf=dict(f=(-.84,.10,.125),fd=(.5,0,-.9),k=(1,0,.3)),rf=dict(f=(-.84,-.10,.125),fd=(.5,0,-.9),k=(1,0,.3)))
def stroll(y,z): return D_(dict(pel=(-.70,0,.92),pitch=140,nk=4),PKF,arms(h=(-.05,y,z),ax='P',x='x',xt=168)),D_(line(sz=.44),PKF,arms(h=(.98,y,z),ax='P',x='x',xt=170))
N('ab_wheel_stand',14,*stroll(.11,.11),EQS['ab_wheel'],mus=AB1,opt=dict(rollen=1,stand=0))
N('bb_rollout_stand',16,*stroll(.24,.225),bh,mus=AB1,opt=dict(rollen=1,stand=0))
V('dragon_neg_tuck','dragon_neg',lambda kw,e:(lambda a:(lambda r,p:D_(kw,legs(p[0]+.32*math.cos(r)-.30*math.sin(r),.08,p[2]+.32*math.sin(r)+.30*math.cos(r),k=(-math.sin(r)-.5*math.cos(r),.05,math.cos(r)-.5*math.sin(r)),fd=(math.cos(r),0,math.sin(r)+.2))))(math.radians(a),kw['pel']))(-90-kw['pitch']));A('dragon_neg_full','dragon_neg')
V('decline_crunch_rot','decline_crunch_bw',lambda kw,e:D_(kw,tw=0 if e=='a' else 30,sp=0 if e=='a' else 36),mus=ABO)
CP0=dict(stand=0)
cpe=EQS['captain']
N('captain_straight',24,CAP(legs(.0,.07,.15,fd=(.35,0,-1)),0,0),CAP(legs(.84,.07,1.14,k=(0,.1,1),fd=(.6,0,.8)),14,-6),cpe,mus=AB1,opt=CP0)
N('captain_twist',24,CAP(legs(.0,.07,.15,fd=(.35,0,-1)),0,0),CAP(dict(lf=dict(f=(.28,.40,.86),k=(.4,.7,1),fd=(.5,.2,-.7)),rf=dict(f=(.32,.24,.86),k=(.4,.7,1),fd=(.5,.2,-.7))),16,-6),cpe,mus=ABO,opt=CP0)
V('hlr_oblique','hanging_leg_raise',K({},dict(lf=dict(f=(.72,.52,1.24),k=(0,.3,1),fd=(.6,.3,.7)),rf=dict(f=(.76,.38,1.24),k=(0,.3,1),fd=(.6,.3,.7)))),mus=ABO)
def e(o,t): pullbar(0,2.30);[(tube([(0,.24*g,2.3),o['el.'+s]+[-.02,0,.06]],.014,BAND),ring(o['el.'+s]*.8+o['sh.'+s]*.2,n_(o['el.'+s]-o['sh.'+s]),.075,.016,BAND)) for s,g in(('L',1),('R',-1))]
ST_=arms(h=(.22,.20,2.02),ax='N',e=(.8,.3,.4))
V('hlr_straps','hanging_leg_raise',lambda kw,e:{**kw,**ST_},eq=e)
tab.T['hlr_straps']['x']=[]
def e(o,t): hx=EQS['hipflex_plank'];hx and hx(o,t);bdf(o,t)
V('hipflex_plank_band','hipflex_plank',add=bdf)
def xl(kw,e):
    for s,g in(('lf',1),('rf',-1)):
        f=kw[s]['f']
        if f[0]>-.6: kw[s]={**kw[s],'f':(f[0]+.04,-g*.16,f[2]),'k':(.8,-g*.8,-.3)}
    return kw
V('hipflex_plank_cross','hipflex_plank',xl,mus=ABO)
STA=lambda p:arms(h=p,ax='P',fist=.2)
def e(o,t): post(-1.55,0,.5);[band((-1.50,.02*g,.35),o['hand.'+s]) for s,g in(('L',1),('R',-1))]
V('dead_bug_band','dead_bug',lambda kw,e:D_(kw,arms(h=(-.46,.17,.66),ax='P',x='z',xt=172)),eq=e,mus=AB1)
def bbl(kw,e):
    for s,g in(('L',1),('R',-1)):
        if 'h' in kw[s]: kw[s]=dict(h=(-.30,g*.17,.66),fd=(.6,-.3*g,1),ax=(.8,0,-.5),e=(-.6,g,-.2))
    return kw
V('dead_bug_ball','dead_bug',bbl,eq=lambda o,t:ball((-.12,0,.66),.20,FRAME),mus=AB1)
DW=lambda b:arms(h=(-.96,.10,.34),ax='U',e=(0,1,.2),x='f',xt=168) if b else arms(h=(-.47,.10,.68),ax='U',e=(0,1,.1),x='z',xt=168)
V('dead_bug_weight','dead_bug',lambda kw,e:D_(kw,DW(e!='v')),eq=lambda o,t:dumbbell(mid(o),(0,1,0),.30,.065),mus=AB1)
# ---------- Klimmzug, Latzug
V('assisted_pu_band','klimmzug',add=lambda o,t:band((0,.03,2.29),o['kn.L']+[.02,0,-.06],o['kn.R']+[.02,0,-.06],(0,-.03,2.29)))
V('assisted_pu_chin','assisted_pu',GR(.17,'S',(.3,.3,-1)))
V('assisted_pu_neutral','assisted_pu',GR(.24,'N',(.2,.5,-1)),eq=lambda o,t:(EQS['klimmzug_neutral'](o,t),asst(o,t)))
V('chinup_ring','pullup_ring',K(xb(PU(.20,'S',(.3,.4,-1))),PU(.18,'S',(.3,.4,-1))))
V('chinup_neg','neg_pu',GRn(.17,'S',(.3,.3,-1)));V('neg_pu_neutral','neg_pu',GRn(.24,'N',(.2,.5,-1)),eq=EQS['klimmzug_neutral']);V('neg_pu_w','neg_pu',add=belt,az=150)
V('neutral_pu_w','klimmzug_neutral',add=belt)
def e(o,t):
    pullbar(0,2.30,.78)
    for g in(1,-1): cyl((-.17,.42*g,2.30),(.17,.42*g,2.30),.016)
V('neutral_pu_wide','klimmzug_neutral',GR(.42,'N',(.1,1,-1)),eq=e)
A('lat_stretch_hang','passive_hang');A('latpd_heavy','latzug')
V('latpd_med','latzug',KY(.30),eq=lambda o,t:latm(o,t,.44))
def lkn(o,t,w=.58):
    cyl((-.25,0,.04),(.85,0,.04),.035,FRAME);box((-.12,0,.02),(.62,.44,.04),PAD)
    for dy in(-.16,.16): cyl((.80,dy,0),(.80,dy,2.25),.022,FRAME)
    for i in range(8): box((.80,0,.16+i*.055),(.11,.24,.046),DARK,bev=.005)
    cyl((.80,0,2.25),(.10,0,2.25),.03,FRAME);cyl((.10,-.02,2.20),(.10,.02,2.20),.05,STEEL);c=mid(o);cable((.10,0,2.18),c);a=n_(o['hand.L']-o['hand.R']);tube([c-a*w+np.array([0,0,-.07]),c-a*(w-.14),c+a*(w-.14),c+a*w+np.array([0,0,-.07])],.014,STEEL)
TK4=lambda z=.55:D_(dict(pel=(0,0,z)),dict(lf=dict(f=(-.42,.12,.09),k=(1,0,-1),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(-.42,-.12,.09),k=(1,0,-1),fd=(-1,0,-.1),up=(0,0,-1))))
def lk(kw,e):
    for s in'LR': h=kw[s]['h'];kw[s]['h']=(h[0],h[1],h[2]-.05)
    return D_(kw,TK4(.55))
V('latpd_kneel','latzug',lk,eq=lkn,opt=dict(stand=0))
V('sa_latpd_iliac','latzug_einarmig',lambda kw,e:D_(kw,R=dict(h=(.30,.02,1.62),ax=(1,0,0),e=(.2,-.5,-1)) if e=='a' else dict(h=(.04,-.26,.86),ax=(1,.3,0),e=(-1,-.5,-.1)),pitch=4 if e=='a' else -8))
def e(o,t): cablestack(1.10,0,2.15,2.0);cable((1.05,0,2.0),o['hand.R']);handle(o,'R')
V('sa_pd_sa','straight_arm_pulldown',lambda kw,e:both(KY(.13),K(Lh))(kw,e),eq=e)
LSC=lambda sh,z:D_(SL,pitch=-6,**arms(h=(.10,.34,z),ax='P',e=(-.2,1,-.8),x='z',xt=174,shr=sh))
N('scap_pu_latpd',214,LSC(8,1.66),LSC(-24,1.58),lambda o,t:latm(o,t,.50),mus={'b':1,'tr':1})
def e(o,t): post(1.35,0,1.9);band((1.32,0,1.30),o['hand.R']);handle(o,'R')
RTA=lambda z:dict(L=HA['L'],R=dict(h=(.62,-.10,z),ax=(0,0,1),e=(0,-1,-.3),x='f',xt=170));RTB=lambda z:dict(L=HA['L'],R=dict(h=(.10,-.28,z-.10),ax=(0,.2,1),e=(-1,-.4,-.1)))
N('rot_row_band',34,D_(st(.15),RTA(1.30),tw=14),D_(st(.15),RTB(1.30),tw=-32),e)
HKr=dict(lf=dict(f=(.36,.12,.08),k=(1,.1,.2)),rf=HK['rf'])
def e(o,t): cablestack(1.35,0,2.0,.85);cable((1.30,0,.85),o['hand.R']);handle(o,'R')
N('rot_row_kneel',34,D_(dict(pel=(0,0,.535)),HKr,RTA(.88),tw=14),D_(dict(pel=(0,0,.535)),HKr,RTB(.90),tw=-32),e,opt=dict(stand=0))
# ---------- Rudern
SEAL=lambda a:D_(dict(pel=(0,0,.985),pitch=90,nk=-12),dict(lf=dict(f=(-.885,.09,.96),k=(-.2,0,-1),fd=(-.5,0,-1),up=(-1,0,0)),rf=dict(f=(-.885,-.09,.96),k=(-.2,0,-1),fd=(-.5,0,-1),up=(-1,0,0))),a)
N('bb_row_seal',20,SEAL(arms(h=(.48,.30,.42),ax='P',x='z',xt=172)),SEAL(arms(h=(.36,.32,.745),ax='P',e=(-.3,1,.7))),lambda o,t:(bench(-.62,.66,.86,0,.26),bh(o,t)))
V('cable_row_wide_neut','kabelrudern',KY(.30,ax='N',e=(-.6,1,-.2)),eq=lambda o,t:(rowm(o,t,.38),handle(o,'L',.13),handle(o,'R',.13)))
V('cable_row_sup','kabelrudern',KY(.17,ax='S',e=(-1,.2,-.5)),eq=lambda o,t:rowm(o,t,.27))
def e(o,t): face();cablestack(1.45,0,1.6,.40);[(cable((1.40,0,.40),o['hand.'+s]),handle(o,s)) for s in'LR']
N('cable_row_cs',34,FACE(**arms(h=(.74,.16,.72),ax='N',x='f',xt=170)),FACE(**arms(h=(.26,.26,.78),ax='N',e=(-.8,.5,.6))),e)
tb=EQS['tbar_cs']
def trow(y,ax,up=.78,e_=(-.6,.6,1)): return FACE(**arms(h=(.34,y,.36),ax=ax,x='z',xt=172)),FACE(**arms(h=(.24,y+.03,up),ax=ax,e=e_))
N('row_wide',34,*trow(.42,'P',.80,(-.2,1,.8)),tb);N('tbar_cs_wide',34,*trow(.38,'P',.80,(-.2,1,.8)),tb);N('row_close',34,*trow(.09,'N',.78,(-.9,.2,1)),tb)
FL_=arm('L',h=(.46,.20,.62),ax=(.8,0,.6),e=(-.6,1,-.2),fist=.6)
def one(y=.20): a,b=trow(y,'N');return D_(a,L=FL_),D_(b,L=FL_)
N('row_sa',34,*one(),lambda o,t:(face(),db(o,'R')))
N('tbar_cs_sa',34,*one(),lambda o,t:tb({**o,'hand.L':o['hand.R']+np.array([0,.02,0])},t) if 0 else tb({**o,'hand.L':o['hand.R'],'ax.L':o['ax.R']},t))
IRE=lambda a,**k:(lambda r:D_(dict(pel=(.90-.905*math.cos(r),0,.55+.905*math.sin(r)),pitch=-(90-a),nk=6),dict(lf=dict(f=(.90,.08,.55),k=(0,0,1),fd=(.3,0,1)),rf=dict(f=(.90,-.08,.55),k=(0,0,1),fd=(.3,0,1))),k))(math.radians(a))
N('inv_row_elev',34,IRE(-3,**arms(h=(-.02,.28,1.02),ax='P',e=(.2,1,-.5),x='b' if 0 else 'z',xt=170)),IRE(11,**arms(h=(-.02,.28,1.02),ax='P',e=(.3,1,-.8))),lambda o,t:(ir(o,t),bench(.78,1.16,.47,0,.7)))
V('inv_row_wide','inverted_row',KY(.46,e=(0,1,-.4)))
V('ring_row_wide','ring_row',lambda kw,e:KY(.24 if e=='a' else .40,ax='P',e=(-.2,1,.0))(kw,e))
V('high_row_sa','high_row',keep('L'));V('high_row_neut','high_row',lambda kw,e:KY(.15 if e=='a' else .20,ax='N',e=(-1,.2,-.5))(kw,e))
# ---------- Drücken
NB=(.7,.6,-.5)
N('cg_bench_smith',34,BNA(.17,-.38,e=NB),BNB(.17,.80,-.38,e=NB),eqb(smh));N('smith_bench_wide',34,BNA(.48,-.38),BNB(.48,.80,-.38),eqb(smh))
N('cg_bench_board',34,BNB(.17,.92,e=NB),BNA(.17,e=NB),lambda o,t:(bench(-.92,.20,.46),cageb(.92),bh(o,t)))
V('bench_larsen','bankdruecken',K(legs(.90,.12,.50,k=(0,.1,1),fd=(.35,0,1))))
A('incl_bb_pause','schraegbank_lh');V('incl_machine_sa','schraegbank_maschine',keep('L'))
V('incl_pushup_close','incl_pushup',KY(.13,e=(-1,.3,.1)));V('incl_pushup_wide','incl_pushup',KY(.44,e=(-.5,1,.1)))
DIA=dict(fd=(1,-.5,0),ax=(.4,-1,0),e=(-1,.6,.2))
def dia(z):
    def f(kw,e): h=kw['L']['h'];return D_(kw,arms(h=(h[0]-.02,.065,z),**DIA,**({q:kw['L'][q] for q in('x','xt') if q in kw['L']})))
    return f
V('diamond_knee','knee_pushup',dia(.035));V('diamond_elev','incl_pushup',dia(.475))
WP_=arms(h=(.44,.44,.035),fd=(1,.35,0),ax=(.35,-1,0),e=(-.5,1,.1))
V('pushup_wide','liegestuetz',K(WP_))
V('pushup_band','liegestuetz',add=lambda o,t:band(*[o['hand.L']+[0,0,.03],o['sh.L']+o['Rc']@np.array([-.03,.07,-.05]),o['sh.L']+o['Rc']@np.array([-.125,-.04,-.06]),o['sh.R']+o['Rc']@np.array([-.125,.04,-.06]),o['sh.R']+o['Rc']@np.array([-.03,-.07,-.05]),o['hand.R']+[0,0,.03]]))
V('machine_press_neut','machine_press',lambda kw,e:KY(.26 if e=='a' else .20,ax='N',e=(-1,.4,-.3))(kw,e));V('machine_ohp_sa','machine_ohp',keep('L'));V('pecdeck_sa','pecdeck',keep('L'))
def fsc(o,t):
    seat()
    for s,g in(('L',1),('R',-1)): cablestack(-.10,1.25*g,2.0,1.02);cable((-.10,1.20*g,1.02),o['hand.'+s]);handle(o,s)
N('cable_fly_seated',56,D_(SE,arms(h=(.10,.66,1.0),ax='N',e=(-.4,.5,-.2),x='f',xt=158)),D_(SE,arms(h=(.52,.07,1.0),ax='U',e=(0,1,0),x='f',xt=158)),fsc,opt=dict(arm='arc'))
N('ohp_pin',42,D_(st(),OH0),D_(st(),OH1),lambda o,t:(cage(1.47),bh(o,t)))
V('dip_assist_band','dips',add=lambda o,t:band((.05,.27,1.30),o['kn.L']+[.02,0,-.06],o['kn.R']+[.02,0,-.06],(.05,-.27,1.30)))
V('dip_machine_rev','dip_machine',lambda kw,e:both(KY(.36),K(dict(pitch=24,nk=-8)))(kw,e));V('dip_w_ring','ring_dips',add=belt)
V('bench_dip_elev','bench_dip',lambda kw,e:D_(kw,legs(.99,.11,.50,k=(0,.1,1),fd=(.35,0,1))),add=lambda o,t:bench(.84,1.22,.42,0,.5))
V('support_hold','dips',hold=1,az=40,mus={'t':1,'tr':1,'ab':.5});V('support_hold_ring','ring_dips',hold=1,az=36,mus={'t':1,'tr':1,'ab':.5})
V('band_press_sa','band_press',K(Lh),eq=lambda o,t:(band(o['hand.R'],o['an.R']+[.02,0,-.06]),handle(o,'R')))
V('zpress_db','z_press',lambda kw,e:KY(.30,ax='P')(kw,e) if e=='a' else D_(kw,arms(d=(.02,.12,1),ax='P')),eq=dbf)
yd=D_(dict(pel=(-.07,0,.69),pitch=160,nk=-14),PKL,arms(h=(.50,.22,.035),**FLAT,e=(-.5,1,.3)))
N('yoga_pushup_pike',14,DOG,yd,mus={'fd':1,'sd':.6,'t':.75});A('yoga_pushup_dive','yoga_pushup')
def e(o,t): cablestack(1.35,0,1.6,.3)
def mbk(o,t): ball((.27+.80*t,0,.86+.02*t),.13,FRAME)
V('mb_chest_kneel','medball_brustpass',lambda kw,e:D_(kw,TK4(),pitch=2 if e=='a' else 12,**{s:{**kw[s],'h':(kw[s]['h'][0],kw[s]['h'][1],kw[s]['h'][2]-.38)} if 'h' in kw[s] else kw[s] for s in'LR'}),eq=mbk,opt=dict(stand=0))
V('mb_wall','medball_brustpass',add=lambda o,t:wall(1.55,1.5,2.2))
# ---------- Schulter
cu=lambda o,t:cbar(.75,.16,.27)(o,t)
V('cable_upright_stand','upright_row',eq=cu)
V('cable_upright_rope','upright_row',K(arms(h=(.18,.05,.82),ax='U',x='z',xt=172),arms(h=(.18,.22,1.30),ax=(-.1,-.3,1),e=(-.1,1,.6))),eq=crope(.75,.16))
V('upright_row_ez','upright_row',KY(.20),eq=ez);V('upright_row_wide','upright_row',KY(.34))
V('cable_y_bilat','kabel_y_raise',bil,eq=c2(.60,.60,.20,1),bi=1,az=40)
def e(o,t): cablestack(.02,.72,2.1,.9) if 0 else post(.0,.62,1.9);db(o,'R')
LEA=lambda b:D_(dict(pel=(0,.10,.93),roll=0),dict(lf=dict(f=(.03,.40,.08),k=(1,0,0)),rf=dict(f=(.03,.30,.08),k=(1,0,0))),sb=0,L=dict(h=(.0,.585,1.34),ax=(0,0,1),e=(-.3,.3,-1),x=None),R=dict(d=(.05,-.32,-1),ax=(1,0,0)) if not b else dict(d=(.14,-1,.05),ax=(1,0,0)))
def lean(kw,g=-13): kw=dict(kw);kw['roll']=g;return kw
N('lat_lean',62,lean(LEA(0)),lean(LEA(1)),e,opt=dict(stand=0,arm='arc'))
def cs_(x,z):
    def f(o,t): cablestack(x,1.05,2.1,z);cable((x,1.0,z),o['hand.R']);handle(o,'R')
    return f
V('lat_cable_behind','seitheben_kabel',K(dict(R=dict(h=(-.17,.02,.84),ax=(1,0,0),e=(-.4,-1,-.2))),dict(R=dict(d=(.10,-1,.0),ax=(1,0,0)))),eq=cs_(-.24,.16),az=120)
V('lat_cable_hip','seitheben_kabel',eq=cs_(.14,.92));V('lat_machine_sa','lat_machine',keep('L'))
V('rev_pec_sa','rev_pec',keep('L'))
V('pull_apart_diag','pull_apart',K({},dict(L=arm('L',d=(.18,.80,.72),ax='P'),R=arm('R',d=(.18,.80,-.72),ax='P'))),opt=dict(arm='arc'))
V('scarecrow_cable','aussenrotation_90_band',eq=lambda o,t:(cablestack(1.35,0,2.1,1.38),[(cable((1.30,.02*g,1.38),o['hand.'+s]),handle(o,s)) for s,g in(('L',1),('R',-1))]))
V('shrug_trap','shrugs_kh',eq=EQS['trap_bar'],az=36);V('shrug_cable','shrugs_kh',eq=c2(.02,.85,.16),az=36)
N('shrug_incline',34,FACE(**arms(d=(.05,.08,-1),ax='N',shr=-6)),FACE(**arms(d=(.05,.08,-1),ax='N',shr=24)),lambda o,t:(face(),dbs(o)),mus={'tr':1,'rd':.5,'b':.5})
V('y_raise_band','y_raise',K({},arms(d=(.45,.50,1),ax=(-.6,0,.5))),eq=lambda o,t:[(band(o['hand.'+s],o['an.'+s]+[.02,0,-.06]),handle(o,s,.10)) for s in'LR'] and band(o['an.L']+[.02,0,-.06],o['an.R']+[.02,0,-.06]))
YF=lambda z,sp:D_(pro_(),pitch=90-sp*.4,sp=-sp,nk=-4,**arms(d=(1,.50,z),ax='U',fist=.2))
N('y_raise_floor',24,YF(-.10,0),YF(.16,6),mus={'tr':1,'rd':1,'sd':.5},opt=dict(boden=0))
N('y_raise_trx',36,RR(36,**arms(h=(.16,.14,1.36),ax='P',e=(0,1,-.3),x='f',xt=170)),RR(60,**arms(h=(.16,.36,1.80),ax='P',e=(0,1,-.3),x='f',xt=170)),trx,mus={'tr':1,'rd':1,'sd':.6},opt=dict(arm='arc'))
def faz(x,z):
    def f(o,t): cablestack(x,0,2.15,z);k_=mid(o)+np.array([.20,0,.02]);cable((x-.05,0,z),k_);[tube([k_,o['hand.'+s]],.012,ROPE) for s in'LR']
    return f
def low(d,q):
    def f(kw,e):
        for s in'LR':
            if 'h' in kw[s]: h=kw[s]['h'];kw[s]['h']=(h[0]+.06,h[1],h[2]-d)
        return D_(kw,q)
    return f
V('face_kneel','face_pull',low(.40,D_(dict(pel=(0,0,.535),pitch=-3),HK)),eq=faz(1.35,1.34),opt=dict(stand=0))
V('face_seated','face_pull',low(.825,D_(dict(pel=(0,0,.115),pitch=-3),legs(.84,.13,.16,k=(0,.15,1),fd=(.15,0,1)))),eq=lambda o,t:(faz(1.35,.92)(o,t),box((1.0,0,.14),(.06,.6,.28),FRAME)),opt=dict(stand=0,boden=0))
# ---------- Arme
V('band_curl_hammer','band_curl',K(arms(d=(.10,.10,-1),ax='N'),CU(.22,(.2,0,1))))
V('bayes_bilat','bayesian_curl',bil,eq=c2(-1.15,.42,.22),bi=1,az=30)
V('bb_curl_drag','langhantel_curl',K({},arms(h=(.145,.22,1.20),ax='S',e=(-1,.25,-.4))),opt=dict(arm='chord'),az=24)
V('cable_curl_rev','cable_curl',lambda kw,e:D_(kw,arms(h=(.16,.20,.80),ax='P',x='z',xt=172) if e=='a' else arms(h=(.28,.20,1.28),ax='P',e=(-.25,.15,-1))))
HP_=lambda b:arms(h=(.43,.17,1.13),ax=(-.6,0,1),e=(.4,.1,-1)) if b else arms(h=(.62,.17,.74),ax=(.6,0,1),e=(.2,.1,-1))
V('hammer_preacher','preacher_curl',K(HP_(0),HP_(1)),eq=lambda o,t:(preach(o,t),dbs(o)))
V('rev_curl_db','reverse_curl',eq=dbf);A('towel_curl_trx','towel_curl')
V('cross_ext_bilat','cross_body_trizeps',bilR,eq=c2(.10,1.05,1.75,1),bi=1,az=36,x=[('b','A','z',172)])
CX=BN(L=HIPL,R=dict(h=(-.47,-.17,1.1),ax=(-1,0,0),e=(-.4,-1,0),x='z',xt=172))
N('cross_ext_db',40,CX,D_(CX,R=dict(h=(-.47,.08,.82),ax=(-1,0,0),e=(0,-.5,1))),lambda o,t:(bench(-.92,.20,.46),db(o,'R')))
V('skull_behind','skull_crusher',K(arms(h=(-.70,.13,1.08),ax='P',e=(-.2,.15,1),x='f',xt=170),arms(h=(-.96,.13,.66),ax='P',e=(-.5,.15,1))))
V('tri_oh_bar','trizeps_ueberkopf_kabel',lambda kw,e:KY(.14,ax='P')(kw,e),eq=lambda o,t:(cablestack(-.95,0,2.15,.25),cable((-.90,0,.25),mid(o)),ezb(o,.001) if 0 else cyl(o['hand.L']+[0,.10,0],o['hand.R']-[0,.10,0],.0145,STEEL)))
N('tri_oh_katana',30,D_(TOB,arms(h=(-.10,.20,1.50),ax=(.3,0,1),e=(.5,.9,.5))),D_(TOB,arms(d=(.14,.62,1),ax=(.5,-.6,.2))),c2(-.85,.55,.95,1))
wr=EQS['wrist_curl_bb'];cwr=lambda o,t:(bxs(o,t),cbar(1.15,.16,.22)(o,t))
V('wrist_curl_cable','wrist_curl_bb',eq=cwr,mus={'fa':1});V('wrist_ext_cable','wrist_ext_bb',eq=cwr,mus={'fa':1})
V('wrist_btb_cable','wrist_curl_hinten',eq=lambda o,t:(lambda c:(cablestack(-.95,0,2.1,.16),cable((-.90,0,.16),c),cyl(c-[0,.28,0],c+[0,.28,0],.0145,STEEL)))(mid(o)+np.array([0,0,-.03+.045*t])),az=150)
# ---------- Beine: Kniebeugen
V('fs_cross','front_squat',K(arms(hc=(.19,-.14,.10),ax=(0,-.6,1),e=(1,.5,.05),fist=.5)))
FSb=lambda o:((o['sh.L']+o['sh.R'])/2+o['Rc']@np.array([.105,0,.085]))
def fix(f,x): # Becken so schieben, dass die Stange auf der Schiene bleibt
    def g(kw,e):
        o=E.fast(E.solve({a:b for a,b in kw.items()}));kw['pel']=(kw['pel'][0]+x-f(o)[0],*kw['pel'][1:]);return kw
    return g
V('fs_smith','front_squat',both(lambda kw,e:D_(kw,legs(.16,.17,out=18)),fix(FSb,.06)),eq=lambda o,t:smith(FSb(o)[2],.06))
A('goblet_pause','goblet_squat');A('squat_jump_pause','squat_jump')
V('kb_fs_sa','kb_fs',K(dict(L=arm('L',d=(.35,1,-.05),ax='P',fist=.2))),eq=lambda o,t:kettlebell(o['hand.R'],(.25,-.45,-1),(0,.6,1)))
ABF=arms(d=(1,.08,.12),ax='N',fist=.2)
V('bw_squat_sumo','kniebeuge_bw',lambda kw,e:D_(kw,legs(0,.42,out=38),dict(pel=(0,0,.87)) if e=='a' else dict(pel=(-.14,0,.47),pitch=18,nk=-6)),az=46)
N('bw_squat_heels',38,hl(st(.17,18,**arms(d=(.25,.12,-1),ax='N',fist=.2))),hl(sq(.40,-.20,20,**ABF)),lambda o,t:wedge())
PIS=lambda b:D_(dict(pel=(.0,.02,.955)) if not b else dict(pel=(-.20,.02,.33),pitch=40,nk=-14),dict(lf=dict(f=(0,.05,.08),k=(1,.05,.1)),rf=dict(f=(.34,-.10,.20),k=(1,0,.6),fd=(.9,0,.3)) if not b else dict(f=(.68,-.10,.36),k=(.2,0,1),fd=(.5,0,.9))),arms(d=(.5,.12,-.6) if not b else (1,.06,.10),ax='N',fist=.2))
N('bw_squat_pistol',16,PIS(0),PIS(1),opt=dict(stand=0,a=dict(leg1='L')))
def e(o,t): post(.78,0,1.5);cyl((.70,-.22,1.02),(.70,.22,1.02),.02,STEEL);cyl((.70,0,1.02),(.78,0,1.02),.02,FRAME)
V('assist_squat','kniebeuge_bw',lambda kw,e:D_(kw,arms(h=(.68,.14,1.02),ax='P',e=(-.3,.5,-1)),dict(pel=(-.02,0,.955)) if e=='a' else dict(pel=(-.24,0,.42),pitch=18,nk=-6)),eq=e)
LB=arms(hc=(-.06,.42,-.10),ax='P',e=(-.5,.3,-1));lbb=lambda o,t:barbell(o['neck']+o['Rc']@np.array([-.035,0,-.075]))
V('squat_low','kniebeuge',lambda kw,e:D_(kw,LB,{} if e=='a' else dict(pel=(-.36,0,.47),pitch=46,nk=-22)),eq=lbb)
V('squat_ssb','kniebeuge',lambda kw,e:D_(kw,SSB,{} if e=='a' else dict(pel=(-.24,0,.45),pitch=24,nk=-10)),eq=ssb)
V('good_morning_ssb','good_morning',K(SSB),eq=ssb)
GMS=lambda b:D_(st(.15,10) if not b else D_(dict(pel=(-.34,0,.84),pitch=66,nk=-26),legs(.10,.15,out=10)),legs(.10,.15,out=10),BACK)
V('good_morning_smith','good_morning',lambda kw,e:fix(lambda o:o['neck'],.0)(GMS(e=='b'),e),eq=smx(.0,'n'))
# Hack Squat
V('hack_wide','hack_squat',K(legs(.56,.28,.267,k=(1,.45,.5),fd=(.84,.28,.45))))
def hackr(o,t):
    R=rig.rot([0,1,0],28);u=R@np.array([0,0,1.]);p=o['pel'];c=p+u*.28+R@np.array([.165,0,0]);box(c,(.09,.42,.80),PAD,R,.025)
    for g in(1,-1):
        box(o['sh.'+'LR'[g<0]]+R@np.array([0,g*.02,.09]),(.22,.11,.06),PAD,R,.025);a=np.array([-.16,g*.40,.10]);cyl(a-u*.11,a+u*1.95,.026,STEEL);plate(c+R@np.array([.10,g*.48,-.1]),(0,1,0),.20,.06);cyl(c+R@np.array([.10,g*.20,-.1]),c+R@np.array([.10,g*.50,-.1]),.02,STEEL)
    b=np.array([-.16,0,.10])+u*1.95;cyl(b-[0,.42,0],b+[0,.42,0],.03,FRAME);cyl((b[0],0,0),b,.035,FRAME);box((-.52,0,.14),(.55,.62,.04),FRAME,R)
HRF=legs(-.48,.15,.215,k=(1,.15,.3),fd=(.88,0,-.47));HRG=arms(hc=(.24,.20,.06),ax=(0,-1,0),e=(.5,.4,-1))
N('hack_rev',22,D_(dict(pel=(-.06,0,.985),pitch=28,nk=-10),HRF,HRG),D_(dict(pel=(-.38,0,.50),pitch=30,nk=-12),HRF,HRG),hackr,opt=dict(stand=0),mus={'q':1,'g':1,'h':.5})
N('hack_bb',40,D_(dict(pel=(-.06,0,.50),pitch=26,nk=-8),legs(.02,.14),arms(h=(-.24,.26,.235),ax='P',e=(-1,.2,0),x='bz')),D_(st(.14),arms(h=(-.15,.26,.78),ax='P',e=(-1,.2,0),x='z',xt=172)),bh)
def pendm(o,t):
    R=rig.rot([0,1,0],o['tilt'] if 'tilt' in o else -24);u=o['Rp']@np.array([0,0,1.]);f=o['Rp']@np.array([1.,0,0]);c=o['pel']+u*.28-f*.165;pv=np.array([-1.05,0,.62]);box(c,(.09,.44,.95),PAD,o['Rp'],.025)
    for g in(1,-1):
        box(o['sh.'+'LR'[g<0]]+u*.09-f*.02+np.array([0,g*.02,0]),(.22,.11,.06),PAD,o['Rp'],.025);cyl(pv+[0,.30*g,0],c-f*.06+[0,.24*g,0],.026,STEEL);cyl((pv[0],.30*g,0),pv+[0,.30*g,0],.03,FRAME);plate(pv*[1,0,1]+(pv-c)*[.25,0,.25]+np.array([0,.40*g,0]),(0,1,0),.18,.06)
    cyl(pv-[0,.34,0],pv+[0,.46,0] if 0 else pv+[0,.34,0],.035,FRAME);cyl(pv+(pv-c)*[.25,0,.25]-[0,.44,0],pv+(pv-c)*[.25,0,.25]+[0,.44,0],.02,STEEL);cyl(pv,pv+(pv-c)*.25,.026,STEEL);cyl((-1.05,0,.04),(.55,0,.04),.035,FRAME);box((.52,0,.14),(.55,.62,.04),FRAME,rig.rot([0,1,0],-28))
V('pend','hack_squat',lambda kw,e:D_(kw,{} if e=='a' else dict(pel=(.26,0,.58),pitch=-14,nk=2)),eq=pendm)
# Beinpresse
q_=n_([-1,0,1])*-.11
LPL=lambda r:(lambda f:D_(LP(r,V_),legs(f[0],.09,f[2],k=(-.7,.1,1),fd=V_)))(np.array([.0,0,.52])+n_([1,0,1])*r+q_)
pup=lambda q:lambda o,t:press({**o,'an.L':o['an.L']-q,'an.R':o['an.R']-q},t)
N('legpress_low',20,LPL(.86),LPL(.45),pup(q_),x_ if 0 else None)
def lph1(r): a=LP1(r);f=np.array([.0,0,.52])+n_([1,0,1])*r+n_([-1,0,1])*.11;a['lf']=dict(f=(f[0],.14,f[2]),k=(-.7,.25,1),fd=V_);return a
from s2 import LP1,press1
N('sl_legpress_high',24,lph1(.868),lph1(.47),lambda o,t:press1({**o,'an.L':o['an.L']-n_([-1,0,1])*.11},t))
def lpz(o,t):
    seatm(z=.46);x=o['an.L'][0]+.09;box((x,0,.72),(.05,.56,.62),FRAME);cyl((-.5,0,.04),(1.55,0,.04),.04,FRAME)
    for y in(-.20,.20): cyl((.25,y,.30),(1.45,y,.30),.024,STEEL);cyl((x+.03,y,.30),(x+.03,y,.50),.022,STEEL)
    for dy in(-.16,.16): cyl((1.45,dy,0),(1.45,dy,1.5),.022,FRAME)
    for i in range(8): box((1.45,0,.14+i*.055),(.11,.24,.046),DARK,bev=.005)
    cyl((1.45,-.18,1.5),(1.45,.18,1.5),.026,FRAME)
LH=lambda x:D_(SI,legs(x,.14,.72,k=(-.2,.2,1),fd=(.05,0,1)),SG)
N('legpress_horiz',20,LH(.40),LH(.80),lpz);LH1=lambda x:D_(LH(x),rf=dict(f=(.34,-.16,.10),k=(1,-.1,1)));N('sl_legpress_horiz',20,LH1(.40),LH1(.80),lpz)
# Einbeinig: Split Squats, Ausfallschritte
V('bss_bb','bulgarian_split_squat',K(BACK),eq=lambda o,t:(bxr(),bn(o,t)));gob=EQS['goblet_squat'];V('bss_goblet','bulgarian_split_squat',K(CHEST),eq=lambda o,t:(bxr(),gob(o,t)))
V('bss_contra','bulgarian_split_squat',K(Lh),eq=lambda o,t:(bxr(),db(o,'R')))
def dfc(kw,e): p=kw['pel'];kw['pel']=(p[0],0,p[2]+(.12 if e=='a' else .05));kw['lf']={**kw['lf'],'f':(.26,.10,.20)};return kw
V('bss_deficit','bulgarian_split_squat',dfc,add=lambda o,t:plybox(.08,.48,.12))
V('split_bb_front','split_bb',K(RACK),eq=brk);V('split_squat_goblet','split_squat',K(CHEST),eq=gob)
V('rev_lunge_goblet','ausfallschritt_rueck_kh',K(CHEST),eq=gob)
SL1=D_(dict(pel=(0,0,.945)),legs(.10,.10),BACK);SL2=D_(dict(pel=(-.05,0,.55),pitch=4,lf=dict(f=(.16,.10,.08),k=(1,.05,0)),rf=dict(f=(-.56,-.10,.16),k=(1,0,-.8),fd=(.6,0,-.8))),BACK)
SL1['lf']=dict(f=(.16,.10,.08),k=(1,.05,0));SL1['rf']=dict(f=(.16,-.10,.08),k=(1,-.05,0))
fn=fix(lambda o:o['neck'],-.04);N('rev_lunge_smith',26,fn(dict(SL1),'a'),fn(dict(SL2),'b'),smx(-.04,'n'),opt=dict(stand=0,a=dict(stand=0)))
V('walk_lunge_bb','ausfallschritt_gehen_kh',K(BACK),eq=bn);V('walk_lunge_goblet','ausfallschritt_gehen_kh',K(CHEST),eq=gob)
LAT=lambda b:D_(dict(pel=(0,.02,.90) if not b else (0,.36,1.335)),dict(lf=dict(f=(.02,.36,.46),k=(1,.1,.2)),rf=dict(f=(0,-.12,.08),k=(1,0,0)) if not b else dict(f=(.02,.16,.48),k=(1,0,0))),DBH,roll=0)
N('stepup_lat',58,LAT(0),LAT(1),lambda o,t:(box((.02,.42,.19),(.55,.74,.38),FRAME,bev=.01),dbs(o)),opt=dict(stand=0))
def sg(kw,e): p=kw['pel'];kw['lf']={**kw['lf'],'f':(.34,.10,.60)};kw.update(dict(pitch=34,nk=-12,pel=(-.10,0,.92)) if e=='a' else dict(pel=(.34,0,1.475),rf=dict(f=(.34,-.10,.60),k=(1,0,0))));return kw
V('stepup_glute','step_up',sg,eq=lambda o,t:(plybox(.14,.66,.52),dbs(o)),mus={'g':1,'q':.6})
# Shrimp, Sissy
SHR=lambda b,z0=0,two=0:(lambda f:D_(dict(pel=(0,.03,.955+z0),pitch=4) if not b else dict(pel=(-.14,.03,.40+z0),pitch=44,nk=-16),dict(lf=dict(f=(.0,.05,.08+z0),k=(1,.05,0)),rf=dict(f=f,k=(.5,0,-1),fd=(-.7,0,.5),up=(-.5,0,-.7))),R=dict(h=(f[0]-.02,f[1]-.01,f[2]+.05),ax=(0,1,0),e=(-1,-.4,.2)),L=arm('L',d=(1,.12,.05),ax='N',fist=.2) if not two else dict(h=(f[0]-.02,f[1]+.06,f[2]+.05),ax=(0,-1,0),e=(-1,.6,.2))))((-.34,-.10,.66+z0) if not b else (-.52,-.10,.44+z0))
N('shrimp',16,SHR(0),SHR(1),opt=dict(stand=0));N('shrimp_twohand',16,SHR(0,0,1),SHR(1,0,1),opt=dict(stand=0));N('shrimp_elev',16,SHR(0,.20),D_(SHR(1,.20),pel=(-.14,.03,.50)),lambda o,t:plybox(-.14,.20,.20,.05,.34),opt=dict(stand=0))
SIH=dict(L=dict(h=(.28,.50,1.08),ax=(0,0,1),e=(-.3,1,-.6)))
SIS=lambda b,a:D_(dict(pel=(0,0,.955)) if not b else dict(pel=(.17,0,.70),pitch=-28,nk=10),legs(0,.10) if not b else legs(0,.10,.155,fd=(.55,0,-.85),k=(1,.05,-.1)),a)
spst=lambda o,t:post(.28,.56,1.9)
N('sissy',16,SIS(0,D_(SIH,R=HA['R'])),SIS(1,D_(SIH,R=HA['R'])),spst);PLh=arm('R',hc=(.30,.02,-.06),ax='U',e=(.2,1,-.8),fist=.4)
N('sissy_w',16,SIS(0,D_(SIH,R=PLh)),SIS(1,D_(SIH,R=PLh)),lambda o,t:(spst(o,t),plc(o,t)))
def e(o,t):
    cyl((-.10,-.24,.40),(-.10,.24,.40),.065,PAD);cyl((.12,-.24,.19),(.12,.24,.19),.05,PAD)
    for g in(1,-1): cyl((-.10,.27*g,.05),(-.10,.27*g,.42),.022,FRAME);cyl((.12,.27*g,.05),(.12,.27*g,.20),.02,FRAME);cyl((-.40,.27*g,.03),(.30,.27*g,.03),.025,FRAME)
    box((.03,0,.02),(.42,.50,.035),FRAME)
SBF=legs(.0,.11,.115);N('sissy_bench',16,D_(dict(pel=(-.01,0,.99)),SBF,arms(hc=(.32,-.06,-.12),ax=(0,-.6,1),e=(.2,1,-.8),fist=.2)),D_(dict(pel=(-.42,0,.52),pitch=12,nk=-4),SBF,ABF),e,opt=dict(boden=0))
# ---------- Hüfte, Gesäß, Beinbeuger
A('ht_pause','hip_thrust');hteq=EQS['hip_thrust']
def e(o,t): bench(-1.0,-.34,.40);c=o['pel']+o['Rp']@np.array([.155,0,.02]);smith(c[2],.20)
V('ht_smith','hip_thrust',both(fix(lambda o:o['pel']+o['Rp']@np.array([.155,0,.02]),.14)) if 0 else None,eq=lambda o,t:(bench(-1.0,-.34,.40),(lambda c:smith(c[2],c[0]))(o['pel']+o['Rp']@np.array([.155,0,.02]))))
def hdb(o,t): bench(-1.0,-.34,.40);dumbbell(o['pel']+o['Rp']@np.array([.17,0,.02]),(0,1,0),.38,.075)
HTD=arms(hc=(.33,.14,-.55),ax=(0,0,1),e=(-.2,1,-.3),fist=.5)
V('ht_db','hip_thrust',K(HTD),eq=hdb);V('ht_db_band','hip_thrust',K(HTD),eq=lambda o,t:(hdb(o,t),bdk(o,t)))
V('glute_bridge_kas','hip_thrust',lambda kw,e:D_(kw,dict(pel=(.105,0,.43),pitch=-78,nk=24)) if e=='a' else kw)
V('sl_ht_bb','sl_ht',K(HB_:=arms(hc=(.33,.30,-.56),ax='P',e=(-.2,1,-.3))),eq=hteq)
V('ht_machine_sl','ht_machine',lambda kw,e:D_(kw,(lambda q:{'rf':q['rf']})(__import__('s2').h1(kw['pel'][2]))))
def frg(kw,e): return D_(kw,arms(d=(1,.35,-.30 if e=='a' else -.62),ax='P',fist=.1))
V('frog_pump','frog_pump',frg,eq=NO,name='frog_pump_bw');V('frog_pump_band','frog_pump',frg,eq=bdk)
V('glute_bridge_sl','bw_bridge_sl',K(dict(L=arm('L',hc=(.36,.16,-.50),ax=(0,-1,0),e=(-.2,1,-.3)))),add=lambda o,t:dumbbell(o['hip.L']*.6+o['hip.R']*.4+o['Rp']@np.array([.13,0,.03]),(0,1,0),.30,.065) if 0 else dumbbell(o['hip.L']+o['Rp']@np.array([.20,-.02,.05]),(0,1,0),.30,.07))
def rup(kw,e): z=kw['pel'][2];x=kw['pel'][0];return D_(kw,rf=dict(f=(x+.34,-.11,z+.83),k=(-1,0,.4),fd=(-.3,0,1)))
V('ham_bridge_sl','beinbeuger_bruecke',rup);V('ham_walk_elev','hamstring_walkout',lambda kw,e:D_(kw,bridge(.42,.44,feet=legs(.42,.11,.50,k=(.1,.1,1),fd=(.8,0,.6))) if e=='a' else bridge(.86,.36,feet=legs(.86,.11,.50,k=(.1,.1,1),fd=(.6,0,.8)))),add=lambda o,t:bench(.28,1.12,.42,0,.5))
def e(o,t): a=o['an.L'];box((a[0]-.02,a[1],.008),(.20,.14,.016),FRAME,bev=.004)
V('slide_curl_sl','slide_curl',rup,eq=e);A('slide_curl_ecc','slide_curl')
V('ghr_w','glute_ham_raise',K(CRX),add=plc);V('ghr_band','glute_ham_raise',K(CRX),add=lambda o,t:(post(-1.75,0,1.9),[band((-1.70,0,1.75),o['chest']+o['Rc']@np.array([.05,.17*g,.05])) for g in(1,-1)]))
V('nordic_band','nordic',add=lambda o,t:(post(-1.45,0,1.9),[band((-1.40,0,1.70),o['chest']+o['Rc']@np.array([.05,.17*g,.05])) for g in(1,-1)]))
def e(o,t): pad((.72,0,.60),(-.42,0,.60),.30);[(cyl((x,0,.04),(x,0,.52),.035,FRAME),cyl((x,-.24,.03),(x,.24,.03),.03,FRAME)) for x in(-.25,.55)];cyl((-.25,0,.04),(.55,0,.04),.03,FRAME);a=(o['an.L']+o['an.R'])/2;k_=(o['kn.L']+o['kn.R'])/2;u=n_(a-k_);dumbbell(a+u*.07,u,.30,.065)
def nar(kw,e):
    for s,g in(('lf',1),('rf',-1)): f=kw[s]['f'];kw[s]={**kw[s],'f':(f[0],.055*g,f[2])}
    return kw
V('curl_lying_db','beinbeuger_liegend',nar,eq=e)
cse=EQS['beinbeuger_sitzend'];V('curl_seated_sl','beinbeuger_sitzend',lambda kw,e:D_(kw,rf=dict(f=(.34,-.16,.12),k=(1,-.1,1),fd=(1,0,.1))),eq=lambda o,t:cse(L1(o,('an','kn')),t))
V('curl_seated_lean','beinbeuger_sitzend',K(D_(dict(pitch=26,nk=-8),arms(h=(.30,.16,.80),ax='P',e=(-.3,1,-.2)))))
V('calf_se_sl','wadenheben_sitzend',lambda kw,e:D_(kw,rf=dict(f=(.16,-.17,.09),k=(.8,-.1,1))),eq=lambda o,t:EQS['wadenheben_sitzend'](L1(o,('kn','an')),t))
def e(o,t): bench(-.36,.14,.462,0,.36);box((.50,0,.07),(.20,.56,.10),FRAME);dbs(o)
V('calf_se_db','wadenheben_sitzend',lambda kw,e:D_(kw,arms(h=(.27,.15,.685 if e=='a' else .735),ax='P',e=(-.8,1,-.2))),eq=e)
V('calf_smith_sl','calf_smith',lambda kw,e:D_(kw,rf=dict(f=(-.22,-.09,kw['lf']['f'][2]+.22),k=(1,0,-.4),fd=(.2,0,-1))))
def sle(o,t): R=rig.rot([0,1,0],0);box((-.04,0,.415),(.46,.44,.09),PAD,bev=.03);pad((-.22,0,.46),(-.58,0,1.08),.42);cyl((-.10,0,.04),(-.10,0,.38),.04,FRAME);cyl((-.55,0,.04),(.30,0,.04),.035,FRAME);[cyl((x,-.30,.03),(x,.30,.03),.03,FRAME) for x in(-.52,.28)];cyl((-.48,0,.04),(-.42,0,.78),.035,FRAME)
def lel(o,t):
    a=S1_.seatm;S1_.seatm=lambda *q,**k_:sle(o,t)
    try: EQS['beinstrecker'](o,t)
    finally: S1_.seatm=a
V('legext_lean','beinstrecker',K(D_(dict(pitch=-32,nk=14),arms(h=(-.10,.28,.50),ax='N',e=(-1,.5,0)))),eq=lel)
V('rev_hyper_bench','reverse_hyper',K(arms(h=(.66,.17,.84),ax='N',e=(-.3,1,-.2))),eq=lambda o,t:bench(-.14,.92,.86,0,.26));V('rev_hyper_sl','reverse_hyper',keep('rf'))
def kb_(y=-.10,**k_):
    def f(kw,e):
        if e=='b': r=kw['rf'];kw['rf']={**r,'f':(r['f'][0]+.06,-.42,r['f'][2])}
        return kw
    return f
V('cable_kick_diag','cable_kick',kb_())
V('cable_kick_bent','cable_kick',lambda kw,e:D_(kw,dict(pel=(-.16,0,.945),pitch=52,nk=-16),arms(h=(.90,.14,1.00),ax='U',e=(0,1,-.4)),{} if e=='a' else dict(rf=dict(f=(-.84,-.10,.52),k=(.5,0,-1),fd=(.7,0,-.7),x='r',xt=168))))
V('band_abd_stand','kabel_abduktion',eq=lambda o,t:(post(.06,.84,1.5),bdf(o,t)))
CLA=lambda b:dict(pel=(0,0,.175),pitch=88,turn=-90,nk=0,sb=3,L=arm('L',d=(1,0,-.02),ax=(0,-1,0),fist=.2),R=dict(h=(.34,-.34,.035),fd=(.3,-1,0),ax=(1,0,0),e=(0,-.3,1)),lf=dict(f=(-.50,-.10,.09),k=(.2,-1,0),fd=(-.4,-1,0)),rf=dict(f=(-.50,-.10,.19),k=(.2,-1,.05) if not b else (.1,-.55,1),fd=(-.4,-1,0)))
N('band_abd_clam',16,CLA(0),CLA(1),bdk,mus={'g':1})
V('cossack_bw','cossack',K(ABF),eq=NO)
V('rdl_smith','rdl',eq=lambda o,t:smith(mid(o)[2],.12));V('db_rdl_b_smith','db_rdl_b_bb',eq=lambda o,t:smith(mid(o)[2],.15));A('sldl_deficit','rdl_deficit')
V('sl_rdl_contra','sl_rdl',lambda kw,e:D_(kw,KY(.06 if 0 else .14)(kw,e)['R'] and {},L=arm('L',d=(.15,.5,-1),ax='N',fist=.3)),eq=lambda o,t:db(o,'R'))
V('sumo_rdl_db','sumo_rdl',KY(.10,ax='N'),eq=dbf);A('sumo_dl_pause','sumo_kreuzheben');A('trap_low','trap_bar')
V('sumo_dl_block','sumo_kreuzheben',K(D_(dict(pel=(-.15,0,.66),pitch=36,nk=-12),arms(h=(.10,.13,.445),ax='P')),{}),add=lambda o,t:[plybox(-.12,.34,.21,.80*g,.34) for g in(1,-1)])
# Copenhagen, Side Plank
V('copenhagen_short','copenhagen',lambda kw,e:D_(kw,rf=dict(f=(-.60,.32,.53),k=(-.9,-.9,.1),fd=(-.3,1,0)),lf=dict(f=(-.50,.30,.10 if e=='a' else .30),k=(-.9,-.9,-.2),fd=(-.3,1,0))),eq=lambda o,t:bench(-.86,-.30,.44,.10,.50));A('copenhagen_dyn','copenhagen')
SPK=lambda z,p:D_(side(z),dict(pitch=p,lf=dict(f=(-.44,.36,.08),k=(-1,-.35,-.25),fd=(-.2,1,0)),rf=dict(f=(-.44,.34,.18),k=(-1,-.35,-.1),fd=(-.2,1,0)),R=dict(h=(-.02,-.10,z+.19),ax=(1,0,0),fist=.5,e=(.3,0,1))))
N('side_plank_knee',12,SPK(.17,74),SPK(.31,70),mus=ABO)
hyp=EQS['hyperextension']
HYS=lambda sb:dict(pel=(-.05,0,.90),pitch=45,turn=-90,nk=0,sb=sb,lf=dict(f=(-.62,-.06,.30),k=(0,-1,0),fd=(.2,-1,.1)),rf=dict(f=(-.70,.10,.30),k=(0,-1,0),fd=(.2,-1,.1)),**CRX)
N('side_bend_45',14,HYS(-40),HYS(4),hyp,mus={'ob':1,'ab':.5},opt=dict(stand=0))
V('side_bend_cable','seitbeugen',lambda kw,e:D_(kw,sb=20 if e=='a' else -24,R=arm('R',d=(.06,.10 if e=='a' else .42,-1),ax='N')),eq=lambda o,t:(cablestack(.02,-1.0,2.0,.16),cable((.02,-.95,.16),o['hand.R']),handle(o,'R')))
# ---------- Rumpf: Pallof, Stir the Pot
V('pallof_band','pallof',eq=lambda o,t:(post(.16,1.35,1.6),band((.16,1.32,1.26),mid(o))))
N('pallof_oh',48,PLF((.62,.03,1.26),0,'r'),D_(st(.17),arms(d=(.10,.03,1),ax=(-1,0,.1))),lambda o,t:(cablestack(.16,1.35,2.1,1.30),cable((.16,1.30,1.30),mid(o)),handle(o,'L',.12)),mus=ABO,opt=dict(arm='arc'))
def stk(kw,e): return D_(kw,dict(pel=(.05,0,.44),pitch=40,nk=-16,lf=dict(f=(-.62,.11,.09),k=(1,0,-.9),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(-.62,-.11,.09),k=(1,0,-.9),fd=(-1,0,-.1),up=(0,0,-1))))
V('stir_pot_knee','stir_pot',stk)
# ---------- Beweglichkeit
TSB=lambda b:D_(dict(pel=(-.16,0,.475),pitch=70,nk=-8) if not b else dict(pel=(-.34,0,.44),pitch=88,sp=-10,nk=4),QK,arms(h=(.42,.13,.74),ax=(-1,0,.1),e=(.6,.1,-1)) if not b else arms(h=(.38,.13,.74),ax=(-1,0,.1),e=(.6,.1,-1)))
N('tspine_bench',18,TSB(0),TSB(1),lambda o,t:bench(.25,.60,.45,0,1.0),mus={'b':.75,'tr':.75},opt=dict(stand=0))
OBK=lambda b:dict(pel=(0,0,.175),pitch=88,turn=-90,nk=0,sb=3,tw=0 if not b else -52,hyaw=0 if not b else -20,L=dict(h=(.46,-.54,.05),fd=(0,-1,0),ax=(1,0,0),e=(1,0,0)),R=dict(d=(.05,-1,.02),ax=(1,0,0),fist=.1) if not b else dict(d=(.05,.85,.30),ax=(1,0,0),fist=.1),lf=dict(f=(-.46,-.30,.09),k=(.5,-1,0),fd=(-.5,-1,0)),rf=dict(f=(-.46,-.30,.19),k=(.5,-1,0),fd=(-.5,-1,0)))
N('tspine_rot_openbook',16,OBK(0),OBK(1),mus={'b':.75,'c_':0},opt=dict(arm='arc'))
N('tspine_rot_quad',40,D_(TSA,tw=-24,nk=0,L=dict(h=(.46,-.42,.07),ax=(1,0,0),e=(0,1,.3),fist=.1)),D_(TSA,tw=46,hyaw=20,L=dict(d=(.04,.30,1),ax=(1,0,0),fist=.1)),mus={'b':.75},opt=dict(stand=0,arm='arc'))
BRZ=lambda b:dict(pel=(0,0,.175),pitch=88,turn=-90,nk=0,sb=3,tw=-12 if not b else -66,hyaw=0 if not b else -34,rf=dict(f=(-.14,-.46,.24),k=(.7,-1,.1),fd=(-.4,-1,0)),L=dict(h=(.16,-.36,.22),ax=(1,0,.3),e=(.6,-.4,-.6),fist=.5),lf=dict(f=(-.50,.36,.12),k=(-1,-.2,0),fd=(.2,1,0)),R=dict(h=(-.42,.34,.20),ax=(1,0,0),e=(.2,1,.6)))
N('brettzel',18,BRZ(0),BRZ(1),mus={'q':1,'b':.6})
# ---------- Kettlebell, Olympisch, Tragen, Laufen
SWL=dict(legs(0,.24,out=14));Rb=dict(h=(-.18,-.02,.60),ax=(0,1,0),x='r');Lf_=arm('L',d=(-.5,.4,-.7),ax='N',fist=.3)
def e(o,t): h=o['hand.R'] if t<=.5 else o['hand.L'];s='R' if t<=.5 else 'L';kettlebell(h,n_(h-o['el.'+s]),(0,1,0))
N('kb_swing_alt',20,D_(dict(pel=(-.34,0,.80),pitch=70,nk=-20),SWL,R=Rb,L=Lf_),D_(dict(pel=(-.34,0,.80),pitch=70,nk=-20),SWL,L=mir(Rb),R=mir(Lf_)),e,via=[D_(dict(pel=(.02,0,.955),pitch=-4),SWL,R=dict(h=(.60,-.05,1.34),ax=(0,1,0),x='r'),L=dict(h=(.60,.05,1.34),ax=(0,-1,0),x='r'))],opt=dict(arm='arc'))
UN('clean_block','clean_block');A('clean_block_power','clean_block');UN('snatch_block','snatch_block');A('snatch_block_power','snatch_block')
N('clean_block',36,BLA(.25),CLF,blkc(.28),via=[VC],opt=NS,name='x') if 0 else M('clean_block_voll','clean_block',36,BLA(.25),CLF,blkc(.28),via=[VC],opt=NS)
M('snatch_block_voll','snatch_block',34,BLA(.56),sq(.45,-.25,28,.17,20,**OHS),blk(.28),via=[VP(.56)],opt=NS)
V('db_clean_press_sa','db_clean_press',K(dict(L=arm('L',d=(.25,.60,-.8),ax='N',fist=.2))),eq=lambda o,t:db(o,'R'))
V('farmer_trap','farmer_carry',eq=EQS['trap_bar']);V('plate_pinch_carry','farmer_carry',K(arms(d=(.02,.16,-1),ax='N',fist=.35)),eq=EQS['plate_pinch'],mus={'fa':1,'tr':.5})
def slw(kw,e):
    x=kw['pel'][0];return D_(kw,dict(pel=(x+.02,0,.68),pitch=84,nk=-28),arms(h=(.44,.20,.52),ax='U',e=(-.5,1,-.2)))
V('sled_push_low','sled_push',slw);A('sled_sprint_heavy','schlitten_vorwaerts');TU('sled_push')
# Laufen, Springen
S3A=D_(dict(pel=(-.30,0,.80),pitch=112,nk=-20),dict(lf=dict(f=(-.10,.10,.13),k=(1,.05,-.1),fd=(.6,0,-.7)),rf=dict(f=(-.62,-.10,.14),k=(1,0,-.4),fd=(.5,0,-.85))),R=dict(h=(.28,-.14,.06),ax=(0,1,0),e=(-1,-.2,.1)),L=arm('L',d=(-1,.15,.25),ax='N',fist=.3))
S3B=D_(dict(pel=(.14,0,.90),pitch=50,nk=-14),dict(lf=dict(f=(-.50,.10,.20),k=(1,0,-.3),fd=(.35,0,-.95)),rf=dict(f=(.24,-.10,.42),k=(1,0,.2),fd=(.9,0,-.4))),R=arm('R',d=(-.8,.25,-.5),ax='N',fist=.3),L=dict(h=(.72,.16,1.18),ax=(-.5,0,1),e=(.2,.4,-1)))
N('sprint_acc_3pt',12,S3A,S3B,mus={'q':1,'g':1,'h':.6},opt=dict(stand=0,boden=0))
A('sprint_drill_highknee','skippings')
def ask(ph):
    q=skip(ph);h=.055*max(0,math.sin(4*math.pi*ph+.6));q['pel']=(q['pel'][0],0,q['pel'][2]+h)
    for s in('lf','rf'): f=q[s]['f'];q[s]={**q[s],'f':(f[0],f[1],f[2]+h*(1 if f[2]<.2 else .6)),**({'fd':(.75,0,-.65)} if f[2]<.12 and h>.02 else {})}
    return q
LOOP('a_skip','sprint_drill_askip',14,ask,None,LM,1.0)
def bsl(kw,e): kw['rf']=dict(f=(-.88,-.10,.40),k=(1,0,-.3),fd=(.4,0,-1)) if e=='a' else dict(f=(.05,-.10,.66),k=(1,0,-.1),fd=(.3,0,-1));return kw
V('broad_sl','broad_jump',bsl)
V('box_seated','box_jump',lambda kw,e:kw if e=='b' else D_(dict(pel=(-.50,0,.53),pitch=24,nk=-8),legs(-.06,.13),arms(d=(-.75,.2,-.75),ax='N',fist=.4)),add=lambda o,t:plybox(-.78,-.34,.40),opt=dict(a=dict(boden=0)))
V('iso_jumps_sl','pogo',lambda kw,e:D_(kw,rf=dict(f=(-.32,-.09,kw['pel'][2]-.52),k=(1,0,-.2),fd=(.3,0,-1))))
V('jump_appr_bilat','anlauf_sprung',lambda kw,e:kw if e=='b' else D_(dict(pel=(-.24,0,.68),pitch=40,nk=-14),dict(lf=dict(f=(.08,.13,.08),k=(1,.05,0)),rf=dict(f=(-.08,-.13,.08),k=(1,-.05,0))),JA))
def jra(kw,ph):
    ph=0 if isinstance(ph,str) else ph
    for s,o_ in(('lf',0),('rf',.5)):
        u=math.sin(2*math.pi*(ph+o_));f=kw[s]['f']
        if u>0: kw[s]=dict(f=(f[0]-.10*u,f[1],f[2]+.20*u),k=(1,0,.1),fd=(.6,0,-.8))
    return kw
V('jump_rope_alt','seilspringen',jra,mus={'c':1,'q':.5})
WKN=dict(lf=dict(f=(.34,.16,.08),k=(1,.3,.2)),rf=dict(f=(-.44,-.14,.10),k=(1,-.2,-.9),fd=(-1,0,-.1),up=(0,0,-1)))
N('windmill_kneel',52,D_(dict(pel=(0,0,.535)),WKN,R=arm('R',d=(0,.05,1),ax=(1,.4,0)),L=arm('L',d=(.10,.20,-1),ax='N',fist=.1)),D_(dict(pel=(-.06,-.10,.50),pitch=56,tw=-62,nk=0,hyaw=-46),WKN,R=dict(d=(.0,-.02,1),ax=(1,.4,0)),L=dict(h=(.34,.02,.045),fd=(1,.3,0),ax=(0,-1,0),e=(0,1,.2))),EQS['windmill'],opt=dict(stand=0),mus=MUX.get('windmill') or ABO)
V('windmill_db','windmill',eq=lambda o,t:dumbbell(o['hand.R'],(1,.4,0)))
# ---------- Recherchierte Übungen (Quellen siehe offene Punkte N14)
ESW=dict(lf=dict(f=(.20,.16,.08),k=(1,.2,0)),rf=dict(f=(-.20,-.16,.10),k=(1,-.5,0),fd=(.8,-.5,-.1)));GL=dict(L=arm('L',hc=(.26,.14,.14),ax='U',e=(.2,.3,-1)))
def rhb(o,t): post(-1.30,-.30,1.7);band((-1.27,-.30,1.36),o['el.R']);ring(o['el.R'],n_(o['el.R']-o['sh.R']),.055,.012,BAND)
N('band_roundhouse_elbow',46,D_(dict(pel=(0,0,.92),pitch=4,tw=-38,yaw=0),ESW,GL,R=arm('R',hc=(.16,.07,.0),ax='P',e=(0,1,.02))),D_(dict(pel=(.05,0,.92),pitch=8,tw=52,hyaw=-30),ESW,GL,R=arm('R',hc=(.18,.05,.0),ax='P',e=(.35,1,-.05))),rhb,mus={'ab':1,'ob':1,'fd':.5},opt=dict(stand=0))
TRI=[(.06,.12,-1),(.10,1,.02),(1,.10,.04)]
def tri(ph):
    i=int(ph*3)%3;t=ph*3-int(ph*3);t=.5-.5*math.cos(math.pi*t);a,b=[n_(np.array(TRI[j%3],float)) for j in(i,i+1)];w=math.acos(float(np.clip(a@b,-1,1)));d=(math.sin((1-t)*w)*a+math.sin(t*w)*b)/math.sin(w);return D_(st(),arms(d=tuple(d),ax=(1,-.2-.8*abs(d[0])*(d[2]>-.5),.1)))
LOOP('dumbbell_triangles','dumbbell_triangles',50,tri,d2,{'sd':1,'fd':1,'rd':.5},3.6)
LMB=dict(lf=dict(f=(.06,.22,.08),k=(1,.3,0)),rf=dict(f=(-.02,-.24,.08),k=(1,-.3,0)))
def lmx(o,t): landmine(mid(o),(1.75,0,.05))
LG2=lambda x,y,z:dict(L=dict(h=(x,y+.03,z),ax=(-.6,0,1),e=(-.3,1,-.6)),R=dict(h=(x-.03,y-.03,z-.05),ax=(-.6,0,1),e=(-.3,-1,-.6)))
N('bar_rotation',52,D_(dict(pel=(0,.02,.90),pitch=10,tw=42),LMB,LG2(.28,.42,.82)),D_(dict(pel=(0,-.02,.90),pitch=10,tw=-42),LMB,LG2(.28,-.42,.82)),lmx,via=[D_(dict(pel=(0,0,.94),pitch=4),LMB,LG2(.50,0,1.50))],mus={'ab':1,'ob':1,'fd':.5},opt=dict(stand=0))
N('bar_pull_to_press',52,D_(dict(pel=(-.12,-.02,.78),pitch=34,tw=-36,nk=-10),LMB,LG2(.30,-.36,.56)),D_(dict(pel=(.03,0,.955),pitch=4),LMB,LG2(.58,.04,1.78)),lmx,via=[D_(dict(pel=(-.02,0,.92),pitch=8,tw=-8),LMB,LG2(.34,-.06,1.18))],mus={'ab':1,'ob':1,'fd':.7},opt=dict(stand=0))
def dyb(o,t): post(1.45,0,1.7);[(band((1.42,.03*g,1.12),o['hand.'+s]),handle(o,s)) for s,g in(('L',1),('R',-1))]
N('dynamic_band_pull',34,D_(dict(pel=(-.14,0,.84),pitch=34,nk=-10),legs(.02,.15),arms(h=(.66,.16,1.02),ax='N',x='f',xt=170)),D_(dict(pel=(-.06,0,.94),pitch=-4),legs(.02,.15),arms(h=(.06,.27,1.12),ax='N',e=(-1,.3,-.1))),dyb,opt=dict(stand=0))
NT=lambda z,x,b:D_(SUP,dict(lf=dict(f=(.50,.13,.13),k=(0,.1,1),fd=(1,0,.1)),rf=dict(f=(.50,-.13,.08),k=(0,-.1,1),fd=(1,0,0)) if not b else dict(f=(.30,-.12,.42),k=(-.1,-.1,1),fd=(1,0,-.15))),FLB,nk=8)
N('non_tripod',14,NT(0,0,0),NT(0,0,1),mus={'ab':1})
CHD=lambda b:D_(SUP,dict(lf=dict(f=(.40,.11,.52),k=(0,.1,1),fd=(.4,0,1)),rf=dict(f=(.40,-.11,.52),k=(0,-.1,1),fd=(.4,0,1)) if not b else dict(f=(.52,-.11,.14),k=(0,-.1,1),fd=(.6,0,1))),FLB,nk=8)
N('chair_drill',14,CHD(0),CHD(1),mus={'ab':1})
N('reactive_squat',42,st(.17,18,**BACK),D_(st(.17,18,**BACK),dict(pel=(0,0,1.0)),legs(-.02,.17,.125,out=18,fd=(.85,.2,-.5))),bn,via=[sq(.62,-.22,28,**BACK)],opt=dict(b=dict(stand=0)))
CRL=lambda b:D_(dict(pel=(-.02,0,.66),pitch=4) if not b else dict(pel=(.10,0,.47),pitch=-4),dict(lf=dict(f=(.34,.10,.08),k=(1,.05,0)),rf=dict(f=(-.52,-.10,.15),k=(1,0,-.9),fd=(.5,0,-.85))),L=HA['L'],R=HA['R'] if not b else arm('R',d=(.05,-.10,1),ax='N',fist=.1))
N('contract_relax_lunge',20,CRL(0),CRL(1),mus={'q':1,'g':1},opt=dict(stand=0,arm='arc'))
A('a_squat','kniebeuge_bw')
N('overhead_fly',56,D_(st(),arms(d=(.12,1,.02),ax='N',x=None)),D_(st(),arms(d=(.06,.14,1),ax='N')),d2,mus={'sd':1,'fd':.6,'tr':.5},opt=dict(arm='arc'))
PRN=dict(pel=(0,0,.125),pitch=90,nk=-10)
LC_=lambda b:dict(lf=dict(f=(-.885,.09,.12),k=(-.2,0,-1),fd=(-.6,0,-1),up=(-1,0,0)),rf=dict(f=(-.885,-.09,.12),k=(-.2,0,-1),fd=(-.6,0,-1),up=(-1,0,0))) if not b else dict(lf=dict(f=(-.38,.09,.56),k=(-.4,0,-1),fd=(-1,0,.2),up=(0,0,1)),rf=dict(f=(-.38,-.09,.56),k=(-.4,0,-1),fd=(-1,0,.2),up=(0,0,1)))
def plcF(s):
    def g():
        o=figure(MUS,**D_(PRN,LC_(s),arms(h=(.66,.14,.05),fd=(.2,-1,0),ax=(1,0,0),e=(0,1,.1),fist=.2)))
        a,b=o['an.L'],o['an.R'];x=-1.42;figure(MUS,**D_(dict(pel=(x,0,.50),pitch=34 if not s else 24,nk=4),dict(lf=dict(f=(x-.36,.14,.09),k=(1,0,-1),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(x-.36,-.14,.09),k=(1,0,-1),fd=(-1,0,-.1),up=(0,0,-1))),L=dict(h=tuple(a+[-.06,.01,.06]),ax=(0,-1,.1),e=(-.3,1,0),fist=.7),R=dict(h=tuple(b+[-.06,-.01,.06]),ax=(0,1,.1),e=(-.3,-1,0),fist=.7)))
    return g
SC.append(('partner_leg_curl',['partner_leg_curl'],16,plcF(0),plcF(1),dict(opt=dict(partner=1,boden=0,stand=0,arm='chord'))));MUX['partner_leg_curl']={'h':1}
PIR=lambda b:D_(dict(pel=(0,0,.115),pitch=14,sp=10 if not b else 18,nk=-4),legs(.90,.06,.09 if not b else .34,k=(0,.1,1),fd=(.8,0,.5)),arms(h=(.34,.22,.05),fd=(1,.2,0),ax=(0,-1,0),e=(-.6,1,.1)))
N('pike_raise',16,PIR(0),PIR(1),mus={'ab':1,'q':.5},opt=dict(boden=0,stand=0))
N('nasal_breathing',14,D_(SUP,BENT,arms(hc=(.15,.03,-.30),ax=(.1,-1,.3),fd=(0,-1,.1),e=(-.2,1,-.2)),nk=8),None,mus={'ab':.0,'zz':1})
DSP=lambda a:D_(dict(pel=(0,0,.72),pitch=2),dict(lf=dict(f=(.34,.11,.08),k=(1,.05,0)),rf=dict(f=(-.38,-.11,.15),k=(1,0,-.6),fd=(.6,0,-.8))),a);DUP=arms(d=(.02,.10,1),ax='N')
N('db_complex',34,DSP(DBR),D_(hi(-.30,.86,76),arms(h=(.13,.20,.44),ax='P')),d2,via=[DSP(DUP),sq(.52,-.24,18,**DBR),D_(st(.14),DUP)],mus={'q':1,'g':1,'h':1,'fd':1},opt=NS)
