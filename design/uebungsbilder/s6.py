# Paket 6: Rumpf, Mobilität, Dehnen
from poses import *
from s5 import *
from s5 import bxs,trx,LT,HKP
from s4 import para,rg,PKL,DOG,RGH,col,seat
from s2 import bridge,sl2,bdk,bdf
from sz import slid,side,SPE
from sp import HK,rings,inc,INC
from s1 import HE,XC
AB1={'ab':1};ABO={'ab':1,'ob':1}
FLB=arms(d=(1,.30,-.10),ax='P',fist=.1)                       # Arme neben dem Körper
FD_=lambda t_=.0:(.3,0,1)
def su(sp=0,lg=BENT,ar=HE,nk=None,**k): return D_(SUP,lg,ar,sp=sp,nk=(8+sp*.3) if nk is None else nk,**k)
TTP=lambda x=.36,z=.44,f=.40:legs(x+f,.10,z,k=(0,.1,1),fd=(.8,0,.5))         # Tischposition
TUCK=lambda x=.20,z=.50:legs(x,.09,z,k=(-.6,.1,1),fd=(.7,0,.5))
LZ=lambda a,y=.07:(lambda r:legs(.905*math.cos(r),y,.125+.905*math.sin(r),k=(-math.sin(r),.05,math.cos(r)),fd=(.5*math.cos(r)-.6*math.sin(r),0,.9) if a<50 else (-.5,0,1)))(math.radians(a))
def roll_(z,p,lg,ar=FLB,sp=0,x=0,nk=10,**k): return D_(dict(pel=(x,0,z),pitch=p,sp=sp,nk=nk),lg,ar,k)
OB=dict(boden=0)
# ---------- Reverse Crunch, Beinheben
RCA=su(0,TTP(.16,.48,.34),FLB);RCB=roll_(.27,-112,legs(-.06,.10,.72,k=(-1,.1,.6),fd=(.1,0,1)),sp=30,x=-.05,nk=4)
N('rev_crunch',12,RCA,RCB,mus=AB1,opt=dict(b=OB))
def e(o,t): cablestack(1.55,0,1.2,.30);[(cable((1.5,0,.30),o['an.'+s]+[.02,0,.03]),ring(o['an.'+s],(1,0,.4),.06,.012,BAND)) for s in'LR']
N('cable_reverse_crunch',12,RCA,RCB,e,mus=AB1,opt=dict(b=OB))
def incr(o,t): pad((.16,0,.44),(-.86,0,.86),.34);cyl((.10,0,.05),(.10,0,.38),.03,FRAME);cyl((-.62,0,.04),(-.62,0,.70),.03,FRAME);cyl((-.72,0,.04),(.25,0,.04),.03,FRAME);[cyl((x,-.25,.03),(x,.25,.03),.025,FRAME) for x in(-.70,.23)];cyl((-.94,-.26,.92),(-.94,.26,.92),.018,STEEL);cyl((-.94,0,.92),(-.84,0,.84),.02,FRAME)
RBA=lambda z,x,p,lg,sp=0,nk=6:D_(dict(pel=(x,0,z),pitch=p,sp=sp,nk=nk),lg,arms(h=(-.94,.16,.94),ax='P',e=(-.2,1,.3)))
N('rev_crunch_bench',12,RBA(.60,.02,-67,legs(.50,.10,.74,k=(0,.1,1),fd=(.8,0,.5))),RBA(.72,-.03,-92,legs(-.02,.10,1.18,k=(-1,.1,.6),fd=(.1,0,1)),30),incr,mus=AB1,opt=dict(pad=((.16,.44),(-.86,.86))))
N('lying_leg_raise',10,su(0,LZ(3),FLB),su(0,LZ(86),FLB),mus=AB1);N('leg_raise_hold',10,su(6,LZ(28),FLB),None,mus=AB1)
def e(o,t): post(1.75,0,.5);[(band((1.7,0,.12),o['an.'+s]+[.03,0,.02]),ring(o['an.'+s],(1,0,.4),.06,.012,BAND)) for s in'LR']
N('band_leg_raise',10,su(0,LZ(3),FLB),su(0,LZ(80),FLB),e,mus=AB1)
def sc__(a,b): q=su(10,LZ(20),FLB);p=LZ(a);r_=LZ(b);q['lf']=p['lf'];q['rf']=r_['rf'];return q
N('scissor_kick',10,sc__(12,42),sc__(42,12),mus=AB1)
DFA=lambda a,sh=-.49:(lambda r:D_(dict(pel=(sh+.49*math.cos(r),0,.50+.49*math.sin(r)+.02),pitch=-90-a,nk=6+a*.3),(lambda c,s:legs(sh+1.395*math.cos(r),.07,.52+1.395*math.sin(r),k=(-math.sin(r),.05,math.cos(r)),fd=(.5,0,1) if a<50 else (-.3,0,1)))(0,0),arms(h=(-.80,.16,.46),ax='P',e=(-.3,1,.3))))(math.radians(a))
N('dragon_neg',10,DFA(58),DFA(6),lambda o,t:bench(-.96,.10,.42),mus=AB1)
def wp(y): q=su(0,VERT,arms(d=(-.05,1,-.10),ax='P',fist=.1));return q
def WP(g,ar):
    q=D_(SUP,ar,nk=8,roll=0,turn=0);s=.72*g;q['lf']=dict(x='r',xt=172,f=(.05,s+.07,.66),k=(-1,0,0),fd=(-.4,.7*g,.6));q['rf']=dict(x='r',xt=172,f=(.05,s-.07,.66),k=(-1,0,0),fd=(-.4,.7*g,.6));return q
WPM=lambda ar:D_(SUP,VERT,ar,nk=8);TA=arms(d=(-.05,1,-.12),ax='P',fist=.1);BU=arms(h=(-.44,.30,.70),ax='P',e=E1,x='z',xt=172)
N('windshield_wipers',62,WP(1,TA),WP(-1,TA),via=[WPM(TA)],mus=ABO);N('barbell_windshield_wipers',62,WP(1,BU),WP(-1,BU),bh,via=[WPM(BU)],mus=ABO)
# ---------- Crunches
CRH=lambda ar=HE:ar
PX=arms(hc=(.32,-.02,.02),ax='U',e=(.2,1,-.8),fist=.3)
def plc(o,t): plate(o['chest']+o['Rc']@np.array([.06,0,.02]),o['Rc']@np.array([1.,0,0]),.16,.035)
N('weighted_crunch',12,su(0,BENT,XC),su(36,BENT,XC,14),plc,mus=AB1)
def twc(tw,lg,sp=32): return su(sp,lg,HE,12,tw=tw)
def alt_leg(l,r): return {'lf':l['lf'],'rf':r['rf']}
CBL=dict(lf=BENT['lf'],rf=dict(f=(.42,.02,.46),k=(0,-1,.6),fd=(.2,1,.2)))
N('cross_body_crunch',18,su(0,CBL,HE),twc(-22,CBL),mus=ABO);N('oblique_crunch',18,twc(0,BENT,4),twc(20,BENT),mus=ABO)
BIC=lambda l:alt_leg(TUCK(.22,.48) if l else LZ(12),LZ(12) if l else TUCK(.22,.48))
N('bicycle_crunch',14,twc(-22,BIC(1),26),twc(22,BIC(0),26),mus=ABO)
K2E=lambda l:alt_leg(TUCK(.16,.50) if l else BENT,BENT if l else TUCK(.16,.50))
N('knee_to_elbow_crunch',14,su(0,BENT,HE),twc(-22,K2E(1)),mus=ABO)
def e(o,t): ball((o['an.L']+o['an.R'])/2+[-.06,0,-.34],.28,FRAME)
LOB=legs(.52,.13,.60,k=(0,.1,1),fd=(.8,0,.6))
N('legs_on_ball_crunch',12,su(0,LOB,HE),su(36,LOB,HE,14),e,mus=AB1)
TBL=TTP(.10,.46,.36)
N('tuck_crunch',12,su(0,TBL,HE),su(36,TUCK(.24,.50),HE,14),mus=AB1)
N('weighted_knee_crunch',12,su(0,TBL,XC),su(36,TUCK(.24,.50),XC,14),plc,mus=AB1)
def e(o,t): post(-1.45,0,.6);[band((-1.40,0,.20),o['hand.'+s]) for s in'LR']
BCH=arms(hc=(.14,.15,.24),ax=(0,-.5,-1),e=(.3,1,0))
N('banded_crunch',12,su(0,BENT,BCH),su(36,BENT,BCH,14),e,mus=AB1)
def e(o,t): ball((-.10,0,.30),.30,FRAME)
SBL=legs(.55,.18,.08,k=(.2,.2,1),fd=(1,.1,0));SB_=lambda sp,p,nk:D_(dict(pel=(.12,0,.50),pitch=p,sp=sp,nk=nk),SBL,HE)
N('stability_ball_crunch',14,SB_(-26,-84,-4),SB_(26,-78,14),e,mus=AB1,opt=dict(stand=0,ball=(-.10,.30,.30)))
# Negativbank
def dcr(o,t):
    pad((.12,0,.70),(-.84,0,.38),.30);cyl((.05,0,.04),(.05,0,.64),.035,FRAME);cyl((-.66,0,.04),(-.66,0,.38),.03,FRAME);cyl((-.70,0,.04),(.78,0,.04),.03,FRAME)
    for x in(-.68,.74): cyl((x,-.26,.03),(x,.26,.03),.028,FRAME)
    for x,z in((.44,.70),(.74,.58)): cyl((x,-.24,z),(x,.24,z),.05,PAD)
    cyl((.05,0,.55),(.44,0,.66),.03,FRAME);cyl((.44,0,.66),(.66,0,.40),.02,FRAME);cyl((.66,0,.04),(.66,0,.50),.03,FRAME);cyl((.66,0,.50),(.74,0,.58),.02,FRAME)
DL_=legs(.62,.12,.46,k=(.3,.1,1),fd=(1,0,.2))
DPP=dict(pad=((.12,.70),(-.84,.38)))
DC=lambda p,sp,nk,ar:D_(dict(pel=(-.04,0,.80),pitch=p,sp=sp,nk=nk),DL_,ar)
N('decline_crunch',14,DC(-108,0,6,XC),DC(-111,32,16,XC),lambda o,t:(dcr(o,t),plc(o,t)),mus=AB1,opt=DPP);N('decline_crunch_bw',14,DC(-108,0,6,HE),DC(-111,32,16,HE),dcr,mus=AB1,opt=DPP)
N('decline_sit_up',14,DC(-108,0,6,HE),DC(-34,34,10,HE),dcr,mus=AB1,opt=DPP);N('situp_w_decline',14,DC(-108,0,6,XC),DC(-34,34,10,XC),lambda o,t:(dcr(o,t),plc(o,t)),mus=AB1,opt=DPP)
# Hollow, V-up, Tuck-up
HOL=lambda a=12,sp=24,ar=arms(d=(-1,.14,.22),ax='P',fist=0):su(sp,LZ(a),ar,12)
def rk_(p): q=HOL(14);q['pitch']=-90+p;return q
N('hollow_rock',8,D_(HOL(27),pitch=-102),D_(HOL(3),pitch=-78),mus=AB1,opt=dict(leg='j'))
VB=D_(dict(pel=(0,0,.10),pitch=-42,sp=30,nk=10),legs(.56,.07,.80,k=(0,.1,1),fd=(.2,0,1)),arms(h=(.44,.08,.86),ax='P',fist=0))
TUB=D_(dict(pel=(0,0,.10),pitch=-32,sp=32,nk=8),legs(.42,.10,.30,k=(-.2,.1,1),fd=(.8,0,.4)),arms(h=(.40,.22,.48),ax='U',e=(-.3,1,-.4),fist=.2))
VA=D_(SUP,LONG,arms(d=(-1,.15,.08),ax='P',fist=0),nk=8)
N('tuck_up',10,VA,TUB,mus=AB1);N('tuck_up_to_v_up',10,VA,VB,via=[TUB,VA],mus=AB1)
def CV(g): 
    q=D_(dict(pel=(0,0,.10),pitch=-40,sp=30,nk=10,tw=18*g),LONG);a,b=('L','rf') if g<0 else ('R','lf');q[b]=dict(f=(.58,-.07*(1 if b=='rf' else -1),.78),k=(0,0,1),fd=(.2,0,1));q.update({a:arm(a,h=(.46,.0,.84),ax='P',fist=0),('R' if a=='L' else 'L'):arm('R' if a=='L' else 'L',d=(-.5,.8,-.8),ax='P',fist=.1)});return q
N('cross_body_v_up',14,VA,CV(-1),mus=ABO)
def kbt(o,t): kettlebell((o['hand.L']+o['hand.R'])/2,(0,0,1) if 0 else (0,0,-1),(0,1,0))
KTP=arms(h=(-.36,.045,.74),ax='P',x='z',xt=170)
def flu(a,b): q=su(20,LZ(10),KTP,12);q['lf']=LZ(a)['lf'];q['rf']=LZ(b)['rf'];return q
N('kb_hollow_flutter',10,flu(8,26),flu(26,8),lambda o,t:kettlebell((o['hand.L']+o['hand.R'])/2,(0,0,1),(0,1,0)),mus=AB1)
N('double_kb_hollow_hold',10,su(20,LZ(12),arms(h=(-.36,.18,.74),ax=(1,0,0),x='z',xt=170),12),None,lambda o,t:[kettlebell(o['hand.'+s],(-.5,.4*g,.7),(1,0,0)) for s,g in(('L',1),('R',-1))],mus=AB1)
# Bank: Knee Tucks, V-Crunch
XL=lambda *a,**k:{s:{**v,'x':'r','xt':170} for s,v in legs(*a,**k).items()}
def bq(o,t): bench(-.52,.20,.44)
BK=arms(h=(-.16,.17,.42),fd=(.3,.5,-1),ax=(0,-1,.2) if 0 else (.8,-.5,0),e=(-1,.3,0),fist=.5)
SB2=lambda p,lg,sp=0:D_(dict(pel=(.06,0,.555),pitch=p,sp=sp,nk=6),lg,BK)
N('flat_bench_leg_pull_in',12,SB2(-44,XL(.92,.08,.50,k=(0,.1,1),fd=(.5,0,1))),SB2(-26,legs(.40,.09,.62,k=(-.3,.1,1),fd=(.8,0,.3)),16),bq,mus=AB1)
N('bench_v_crunch',12,SB2(-52,XL(.94,.08,.46,k=(0,.1,1),fd=(.5,0,1))),D_(SB2(-28,XL(.72,.08,1.12,k=(-.3,.1,1),fd=(.2,0,1)),16)),bq,mus=AB1)
GF2=arms(h=(-.22,.24,.035),fd=(.6,.5,0),ax=(.5,-.8,0),e=(-1,.3,.2))
SGT=lambda p,lg,sp=0:D_(dict(pel=(0,0,.10),pitch=p,sp=sp,nk=6),lg,GF2)
N('seated_leg_tuck',12,SGT(-40,XL(.84,.08,.24,k=(0,.1,1),fd=(.5,0,1))),SGT(-22,legs(.36,.09,.32,k=(-.3,.1,1),fd=(.8,0,.3)),16),mus=AB1)
# ---------- Dead Bug, Bird Dog
def dbg(l):
    a='L' if l else 'R';b='R' if l else 'L';q=D_(SUP,nk=6);tp=TTP(.02,.50,.36);q['lf']=LZ(9)['lf'] if not l else tp['lf'];q['rf']=LZ(9)['rf'] if l else tp['rf'];q[a]=arm(a,d=(-1,.06,.22),ax='P',fist=.1);q[b]=arm(b,h=(-.46,.20,.66),ax='P',x='z',fist=.1);return q
DBM=D_(SUP,TTP(.02,.50,.36),arms(h=(-.46,.20,.66),ax='P',x='z',fist=.1),nk=6)
N('dead_bug',14,dbg(1),dbg(0),via=[DBM],mus=AB1)
QK=dict(lf=dict(f=(-.44,.11,.07),k=(1,0,-.9),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(-.44,-.11,.07),k=(1,0,-.9),fd=(-1,0,-.1),up=(0,0,-1)))
QH=arms(h=(.50,.20,.035),**FLAT,e=(-1,.5,.2),x='bz')
QP=D_(dict(pel=(-.02,0,.52),pitch=84,nk=-14),QK,QH)
def bdg(l): q=dict(QP);a='L' if l else 'R';b='rf' if l else 'lf';q[a]=arm(a,d=(1,.06,.14),ax='U',fist=.1);q[b]=dict(f=(-.90,-.10 if l else .10,.62),k=(0,0,-1),fd=(-.5,0,-1),up=(-1,0,0));return q
N('bird_dog',12,bdg(1),bdg(0),via=[QP],mus={'ab':1,'g':.6,'b':.6},opt=dict(stand=0))
# ---------- Maschine, Kabel
MC=D_(SE,arms(h=(.10,.17,1.36),ax='N',e=(.9,.3,.1)))
def e(o,t):
    seat();col(o);Rc=o['Rc'];c=o['chest']+Rc@np.array([.06,0,.16]);box(c,(.09,.36,.14),PAD,Rc,.03)
    for s,g in(('L',1),('R',-1)): handle(o,s,.14);h=o['hand.'+s];tube([c+Rc@np.array([0,.16*g,.03]),h,(-.18,.24*g,1.42 if t<.5 else 1.42),(-.34,.24*g,1.0)],.018,STEEL);cyl((-.34,.20*g,1.0),(-.34,.28*g,1.0),.04,FRAME)
N('machine_crunch',30,MC,D_(SE,pitch=12,sp=46,nk=12,**arms(hc=(.17,.17,.16),ax='N',e=(.9,.3,-.2))),e,mus=AB1)
PLF=lambda h,kn=0,x=None:D_(dict(pel=(0,0,.955)) if not kn else dict(pel=(0,0,.535)),legs(0,.17) if not kn else HK,arms(h=h,ax='U',e=(-.5,1,-.6),**({} if not x else dict(x=x,xt=170))))
def e(z): return lambda o,t:(cablestack(.16,1.35,2.1,z),cable((.16,1.30,z),(o['hand.L']+o['hand.R'])/2),handle(o,'L',.12))
N('pallof',48,PLF((.26,.03,1.24)),PLF((.62,.03,1.26),0,'r'),e(1.26),mus=ABO);N('pallof_kneel',48,PLF((.26,.03,.82),1),PLF((.62,.03,.84),1,'r'),e(.84),mus=ABO)
cc=EQS['cable_crunch']
N('crunch_oblique',26,D_(dict(pel=(-.08,0,.50),pitch=20,nk=4),KN,CC),D_(dict(pel=(-.16,0,.47),pitch=46,sp=50,tw=34,nk=14),KN,CC),cc,mus=ABO)
def e(o,t): cablestack(-.62,0,2.15,2.05);h=(o['hand.L']+o['hand.R'])/2;k=h+n_(np.array([-.57,0,2.05])-h)*.14;cable((-.57,0,2.05),k);[tube([k,o['hand.'+s]],.012,ROPE) for s in'LR']
CSH=arms(hc=(.22,.10,.16),ax='U',e=(.8,.5,-.5))
N('crunch_stand',22,D_(dict(pel=(0,0,.95),pitch=2),legs(0,.15),CSH),D_(dict(pel=(-.08,0,.94),pitch=18,sp=50,nk=14),legs(0,.15),CSH),e,mus=AB1,opt=dict(b=dict(stand=0)))
def e(o,t): plate((o['hand.L']+o['hand.R'])/2,n_(o['hand.L']-o['hand.R']),.16,.035)
SPT=lambda tw:D_(st(.20,14),tw=tw,hyaw=-tw*.3,L=dict(hc=(.46,.14,-.06),ax=(0,0,1),e=(-.4,1,-.6)),R=dict(hc=(.46,-.14,-.06),ax=(0,0,1),e=(-.4,-1,-.6)))
N('standing_plate_twist',46,SPT(48),SPT(-48),e,mus=ABO)
# ---------- Plank-Familie
PLK=plank(y=.10)
N('plank_w',16,plank(),None,lambda o,t:plate(o['auf'](-.10,.15)+o['Rc']@np.array([-.026,0,0]),o['Rc']@np.array([1.,0,0]),.19,.045),mus=AB1)
HP=line(**arms(h=(.47,.20,.035),**FLAT,e=(-1,.6,.2)))
N('plank_high',14,HP,None,mus=AB1)
def pf(q,s,**k): q=dict(q);q[s]={**q[s],**k};return q
N('single_leg_plank',14,pf(PLK,'rf',f=(-.84,-.10,.30),fd=(-.4,0,-1)),None,mus={'ab':1,'g':.5})
RPL=LT(RGH(.20,.20));N('ring_plank',20,RPL,None,rg(),mus=AB1)
N('single_arm_ring_plank',20,D_({**RPL,'lf':{**RPL['lf'],'f':(-.84,.24,.125)},'rf':{**RPL['rf'],'f':(-.84,-.24,.125)}},L=arm('L',h=(.47,.06,.20),ax='N',e=(-1,.5,.2)),R=arm('R',hc=(.02,.24,-.56),ax='N',e=(-.3,1,0),fist=.3)),None,lambda o,t:(lambda h:(cyl((h[0],h[1]-.3,1.9),(h[0],h[1]+.3,1.9),.025,FRAME),cyl((h[0],h[1],1.9),h+[0,0,.09],.007,ROPE),ring(h,(0,1,0),.085,.014,DARK)))(o['hand.L']),mus=ABO)
N('plank_march',14,pf(PLK,'lf',f=(-.84,.10,.30),fd=(-.4,0,-1)),pf(PLK,'rf',f=(-.84,-.10,.30),fd=(-.4,0,-1)),via=[PLK],mus={'ab':1,'g':.5})
N('plank_with_leg_slides',30,PLK,pf(pf(PLK,'lf',f=(-.80,.34,.125)),'rf',f=(-.80,-.34,.125)),sl2,mus=ABO,opt=dict(lift=0))
KIN=lambda y,x=-.06,z=.22:dict(f=(x-.20,y,z),k=(1,0,-.4),fd=(-.3,0,-1),up=(1,0,-.2))
def knee(q,s): q=dict(q);q[s]=KIN(.10 if s=='lf' else -.10);return q
def e(o,t): [ring(o['an.'+s]+[.06,0,-.01],(1,0,.3),.055,.010,BAND) for s in'LR'];band(o['an.L']+[.06,0,0],o['an.R']+[.06,0,0])
N('hipflex_plank',12,knee(HP,'lf'),knee(HP,'rf'),e,via=[HP],mus={'ab':1,'q':.6},opt=dict(lift=0))
def mc(hp_,sl=0):
    def f(ph):
        q=dict(hp_);u=.5-.5*math.cos(2*math.pi*ph)
        for s,g,w in(('lf',1,u),('rf',-1,1-u)): f0=np.array([-.84,.10*g,.125]);f1=np.array([-.10,.11*g,.125 if sl else .20]);p=f0+(f1-f0)*w;p[2]+=(0 if sl else .13*math.sin(math.pi*w));q[s]=dict(f=tuple(p),k=(1,.05*g,-.5*w),fd=(.25-.6*w,0,-1),up=(1,0,.2-.4*w))
        q['pel']=(q['pel'][0],0,q['pel'][2]+.03+(.11 if sl else .07)*math.sin(math.pi*u));return q
    return f
LOOP('mountain_climber','mountain_climber',12,mc(HP),None,{'ab':1,'q':.6},.75);LOOP('sliding_mountain_climber','sliding_mountain_climber',12,mc(HP,1),sl2,{'ab':1,'q':.6},1.0);LOOP('ring_mountain_climbers','ring_mountain_climbers',20,mc(RPL),rg(),{'ab':1,'q':.6},.85)
GRO=D_(dict(pel=(-.14,0,.50),pitch=74,nk=-20),dict(lf=dict(f=(.34,.36,.08),k=(.6,.6,1),fd=(1,.3,0)),rf=dict(f=(.34,-.36,.08),k=(.6,-.6,1),fd=(1,-.3,0))),arms(h=(.47,.14,.035),**FLAT,e=(-1,.3,.2)))
N('groiner',26,line(**arms(h=(.47,.14,.035),**FLAT,e=(-1,.3,.2))),GRO,mus={'ab':1,'q':.6},opt=dict(b=OB))
def bear(ph):
    q=dict(pel=(-.14,0,.50),pitch=80,nk=-16);w=lambda u:(-.5+u/.6 if u<.6 else .5-(u-.6)/.4);h=lambda u:0 if u<.6 else math.sin(math.pi*(u-.6)/.4)
    for a,g,o_ in(('L',1,0),('R',-1,.5)): u=(ph+o_)%1;q[a]=arm(a,h=(.40-.16*w(u),.20,.035+.07*h(u)),**FLAT,e=(-1,.5,.2))
    for a,g,o_ in(('lf',1,.5),('rf',-1,0)): u=(ph+o_)%1;q[a]=dict(f=(-.36-.16*w(u),.12*g,.13+.05*h(u)),k=(1,.1*g,.2),fd=(.35,0,-1),up=(1,0,.3))
    return q
LOOP('bear_crawl','bear_crawl',18,bear,None,{'ab':1,'fd':1,'q':.6},1.2)
def e(o,t): [cyl(o['an.'+s]+[.0,0,.0],(-.84,o['an.'+s][1],2.1),.007,BAND) for s in'LR'];cyl((-1.1,0,2.1),(-.6,0,2.1),.025,FRAME);[ring(o['an.'+s]+[.03,0,-.02],(1,0,.2),.06,.010,BAND) for s in'LR']
ELZ=elb(.47);BSA=line(-.84,sz=.345,az_=.30,**ELZ);BSB=line(-1.04,sz=.315,az_=.31,**ELZ)
N('body_saw_trx',10,BSA,BSB,e,mus=AB1,opt=dict(lift=0))
# Seitstütz
SDH=dict(h=(.02,-.10,.60),ax=(1,0,0),fist=.5,e=(.3,0,1))
SDN=side(.36,R=SDH);SDL=D_(side(.20),sb=-14,pitch=86,R=dict(h=(.02,-.10,.44),ax=(1,0,0),fist=.5,e=(.3,0,1)))
N('side_plank_dip',12,SDN,SDL,mus=ABO,opt=dict(boden=0))
STA=dict(f=(-.72,-.02,.74),k=(0,-1,.1),fd=(-.25,-1,0))
N('side_plank_star',12,side(.37,rf=dict(f=(-.86,-.02,.20),k=(0,-1,.1),fd=(-.25,-1,0)),R=dict(d=(0,0,1),ax=(1,0,0),fist=.1)) if 0 else D_(side(.37),R=dict(d=(.0,0,1),ax=(1,0,0),fist=.1)),D_(side(.37),rf=STA,R=dict(d=(0,0,1),ax=(1,0,0),fist=.1)),mus=dict(ob=1,ab=.6,g=.6))
N('side_plank_rot',12,D_(side(.37),R=dict(d=(0,0,1),ax=(1,0,0),fist=.1)),D_(side(.37),tw=-34,R=dict(h=(.34,.30,.22),ax=(1,0,0),fist=.1,e=(0,-1,.6))),mus=ABO)
SET=arm('R',hc=(.12,.16,.27),ax=(0,-.5,-1),e=(.1,1,.2),fist=.2)
N('side_plank_elbow_touch',12,D_(side(.37),R=dict(h=(.60,-.06,.66),ax=(1,0,0),fist=.2,e=(-.2,0,1))),D_(side(.37),tw=-34,nk=14,R=dict(h=(.62,-.22,.40),ax=(1,0,0),fist=.2,e=(-.2,-.8,-.9))),mus=ABO)
PTT=D_(dict(pel=(-.20,0,.80),pitch=132,nk=10),PKL,L=arm('L',h=(.50,.20,.035),**FLAT,e=(-.3,1,.3)),R=dict(h=(-.50,.10,.26),ax=(0,-1,0),fist=.1,e=(0,-1,.2)))
PTT['lf']={**PTT['lf'],'f':(-.84,.14,.12)};PTT['rf']={**PTT['rf'],'f':(-.84,-.14,.12)}
N('plank_toe_touch',14,line(y=.14,**arms(h=(.50,.20,.035),**FLAT,e=(-1,.6,.2))),PTT,mus=AB1)
# Ball, Rollouts
def e(o,t): a=(o['an.L']+o['an.R'])/2;ball((a[0]+.10*(1-t)+.02,0,.28),.28,FRAME)
BP_=arms(h=(.47,.22,.035),**FLAT,e=(-1,.6,.2))
N('exercise_ball_pull_in',12,line(az_=.60,sz=.62,y=.08,**BP_),D_(dict(pel=(.08,0,.74),pitch=112,nk=-10),legs(-.27,.09,.60,k=(1,.05,-.8),fd=(-1,0,-.3),up=(0,0,-1)),BP_),e,mus=AB1,opt=dict(leg='c',lift=0))
def e(o,t): bar2(o,L=1.5,pl=.13)
BRA=D_(dict(pel=(-.04,0,.50),pitch=72,sp=22,nk=-6),K2,arms(h=(.42,.24,.135),ax='P',x='bz',xt=170));BRB=D_(dict(pel=(.33,0,.36),pitch=82,sp=4,nk=-10),K2,arms(h=(1.28,.24,.135),ax='P',x='x',xt=170))
N('bb_rollout',16,BRA,BRB,e,mus=AB1,opt=dict(rollen=1))
def e(o,t): bar2(o,L=1.5,pl=.13);bench(-.74,-.02,.20,0,.36,legs=False);box((-.38,0,.07),(.60,.34,.14),FRAME)
dz=.20
BBA=D_(dict(pel=(-.06,0,.70),pitch=82,sp=20,nk=-6),{k:{**v,'f':(v['f'][0],v['f'][1],v['f'][2]+dz)} for k,v in K2.items()},arms(h=(.46,.24,.135),ax='P',x='bz',xt=170));BBB=D_(dict(pel=(.30,0,.53),pitch=90,sp=4,nk=-10),{k:{**v,'f':(v['f'][0],v['f'][1],v['f'][2]+dz)} for k,v in K2.items()},arms(h=(1.25,.24,.135),ax='P',x='x',xt=170))
N('bench_barbell_rollout',16,BBA,BBB,e,mus=AB1,opt=dict(rollen=1))
# Hängend
RGT=lambda q:{**q,**{s:{**q[s],'h':(0,.22 if s=='L' else -.22,2.30),'ax':(1,0,0)} for s in'LR'}}
def X2(q,f=0): q=X_(q);return {**q,**{s:{**q[s],'x':'r','xt':170} for s in('lf','rf')}} if f else q
T2B=HG(legs(.20,.08,2.14,k=(-.5,.1,.5),fd=(-.7,0,.6)),30,-46,-.16,1.33);HA0=HG(H0)
N('toes_to_rings',16,X2(RGT(HA0),1),X2(RGT(T2B),1),lambda o,t:rings(o['hand.L'],o['hand.R'],2.95,.26),mus=AB1)
N('knees_to_elbows',16,X2(HA0,1),X2(HG(legs(.40,.10,1.50,k=(.2,.1,1),fd=(.6,0,-.7)),36,-46,-.16,1.33)),eqh,mus=AB1);N('strict_knees_to_bar',16,X2(HA0,1),X2(HG(legs(.34,.10,1.58,k=(.0,.1,1),fd=(.6,0,-.5)),38,-70,-.26,1.48)),eqh,mus=AB1)
def e(o,t):
    for g in(1,-1): box((.10,.27*g,1.19),(.34,.09,.05),PAD,bev=.02);cyl((-.20,.27*g,.04),(-.20,.27*g,1.17),.03,FRAME);cyl((-.20,.27*g,1.17),(.20,.27*g,1.15),.025,FRAME);handle(o,'L' if g>0 else 'R',.14);cyl((.27,.27*g,1.16),o['hand.L' if g>0 else 'hand.R'],.018,STEEL)
    pad((-.13,0,1.05),(-.17,0,1.62),.28);cyl((-.20,-.27,.04),(-.20,.27,.04),.03,FRAME);cyl((-.20,-.27,1.0),(-.20,.27,1.0),.03,FRAME);[cyl((-.45,.27*g,.03),(.35,.27*g,.03),.03,FRAME) for g in(1,-1)]
CAH=arms(h=(.28,.27,1.27),ax='U',e=(-1,.05,-.6))
CAP=lambda lg,sp,p:D_(dict(pel=(.0,0,1.02),pitch=p,sp=sp,nk=6),lg,CAH)
N('captain',24,CAP(legs(.0,.07,.15,fd=(.35,0,-1)),0,0),CAP(legs(.40,.09,.86,k=(.3,.1,1),fd=(.6,0,-.7)),16,-8),e,mus=AB1,opt=dict(stand=0))
# ---------- Halo
KNB=D_(dict(pel=(-.02,0,.53)),K2)
HAL=lambda p_:(lambda a:D_(KNB,L=dict(h=(.02+.24*math.cos(a),.24*math.sin(a)+.05,1.28),ax=(0,0,1),e=(.3,1,-.2)),R=dict(h=(.02+.24*math.cos(a),.24*math.sin(a)-.05,1.28),ax=(0,0,1),e=(.3,-1,-.2))))(2*math.pi*p_)
def e(o,t): kettlebell((o['hand.L']+o['hand.R'])/2+[0,0,.10],(0,0,-1),(1,0,0) if 0 else (0,1,0))
LOOP('kneeling_hip_to_halo','kneeling_hip_to_halo',34,HAL,e,{'fd':1,'sd':1,'ab':1},2.2)
# ---------- Mobilität
MOB={'g':.6}
def n9(g,up=0):
    f=lambda x,y,z=.07:(x,y,z)
    q=dict(pel=(0,0,.10),pitch=8 if up else -10,nk=0)
    if g>0: q['lf']=dict(f=(.46,-.02,.07),k=(1,1,.05),fd=(.2,-1,-.2),up=(0,0,1) if 0 else (.9,0,.4));q['rf']=dict(f=(-.30,-.56,.07),k=(.9,-1,.05),fd=(-1,-.2,-.2),up=(0,0,1) if 0 else (0,-1,.3))
    else: q['rf']=dict(f=(.46,.02,.07),k=(1,-1,.05),fd=(.2,1,-.2),up=(.9,0,.4));q['lf']=dict(f=(-.30,.56,.07),k=(.9,1,.05),fd=(-1,.2,-.2),up=(0,1,.3))
    return q
N9M=D_(dict(pel=(0,0,.10),pitch=-8),legs(.50,.26,.08,k=(0,.1,1),fd=(1,.1,.1)))
N9H=arms(h=(-.26,.26,.035),fd=(-.7,.7,0),ax=(-.7,-.7,0),e=(-1,.4,.2));CLP=arms(hc=(.42,.05,-.06),ax='U',e=(-.1,1,-.6),fist=.3)
N('hip_9090',46,D_(n9(1),N9H),D_(n9(-1),N9H),via=[D_(N9M,N9H)],mus=MOB);N('hip_9090_lift',46,D_(n9(1,1),CLP),D_(n9(-1,1),CLP),via=[D_(N9M,CLP)],mus=MOB)
import engine as _en
QPS=_en.solve(QP,dict(stand=0))
TSA=D_(QPS,tw=0,L=arm('L',hc=(.12,.16,.27),ax=(0,-.5,-1),e=(.1,1,.2),fist=.2))
N('tspine_rot',40,D_(TSA,tw=-4,L=dict(hc=(.12,.16,.27),ax=(0,-.5,-1),e=(.5,-.3,-1),fist=.2)),D_(TSA,tw=48,hyaw=20,L=dict(hc=(.06,.17,.27),ax=(0,-.5,-1),e=(0,.6,1),fist=.2)),mus={'b':.6},opt=dict(stand=0))
LSA=dict(R=arm('R',hc=(.06,.26,-.50),ax=(.6,.2,.6),e=(-.3,1,0),fist=.3))
N('lat_stretch',78,D_(st(.15),LSA,L=arm('L',d=(.05,.10,1),ax='N',fist=.1)),D_(st(.15),LSA,sb=26,roll=5,L=arm('L',d=(.05,-.55,1),ax='N',fist=.1)),mus={'b':1,'ob':1})
def e(o,t): post(.66,0,1.9);cyl((.60,0,1.06),(.72,0,1.06),.02,STEEL)
N('lat_stretch_2',16,D_(st(.15),arms(h=(.62,.05,1.14),ax='U',e=(0,1,-.5))),D_(dict(pel=(-.34,0,.86),pitch=78,nk=6),legs(-.12,.15),arms(h=(.62,.05,1.14),ax='U',e=(0,1,-.5))),e,mus={'b':1})
def e(o,t): bench(.34,.64,.42,0,1.0)
LSB=lambda x,z,p:D_(dict(pel=(x,0,z),pitch=p,nk=6),QK,arms(h=(.44,.10,.74) if 0 else (.62,.12,.60),fd=(-.6,0,1),ax='P',e=(0,.4,-1),fist=.3))
N('lat_stretch_bench',16,LSB(-.06,.52,70),LSB(-.22,.46,92),e,mus={'b':1},opt=dict(stand=0))
# Dehnungen
FH=arms(d=(.05,.20,-1),ax='N',fist=.1)
LYK=lambda z,f2:D_(SUP,lf=dict(f=(.36,.13,z),k=(-.2,.1,1),fd=(1,0,0)),rf=dict(f=f2,k=(0,-1,.6),fd=(.1,1,.1)),nk=8)
GSA=D_(LYK(.08,(.30,.05,.47)),FLB);GSB=D_(LYK(.44,(.10,.05,.62)),arms(h=(.08,.14,.46),ax='P',e=(-.3,1,0)));GSB['lf']={**GSB['lf'],'f':(.28,.13,.46),'fd':(1,0,.2)}
N('glute_stretch',24,GSA,GSB,mus={'g':1})
def wl2(o,t): wall(.74)
QS=lambda z,x:D_(dict(pel=(0,0,.955)),lf=foot('L',0,.07),rf=dict(f=(x,-.10,z),k=(.3,0,-1),fd=(-.2,0,1),up=(-1,0,.2)),L=arm('L',h=(.66,.20,1.34),fd=(0,0,1),ax=(0,-1,0),e=(-.3,1,-.6)),R=arm('R',h=(x+.0,.11,z+.04),ax='P',e=(-1,.3,0),fist=.6))
N('quad_stretch',16,QS(.60,-.36),QS(.84,-.22),wl2,mus={'q':1},opt=dict(leg1='L',fixh=1))
CWH=arms(h=(.70,.20,1.34),fd=(0,0,1),ax=(0,-1,0),e=(-.3,1,-.6))
N('calf_stretch',16,D_(dict(pel=(-.02,0,.93),pitch=8,nk=-4),lf=foot('L',.26,.1),rf=dict(f=(-.44,-.1,.08),k=(1,0,0)),**CWH),D_(dict(pel=(.14,0,.875),pitch=16,nk=-8),lf=foot('L',.26,.1),rf=dict(f=(-.44,-.1,.08),k=(1,0,0)),**CWH),wl2,mus={'c':1},opt=dict(stand=0))
def e(o,t): bench(.50,.96,.42,0,.6)
HS_=lambda p,nk:D_(dict(pel=(-.06-.002*p,0,.95),pitch=p,nk=nk),lf=dict(f=(.70,.09,.50),k=(-.4,0,1),fd=(.2,0,1),x='r',xt=174),rf=foot('R',-.06,-.09))
N('hamstring_stretch',14,D_(HS_(4,0),arms(hc=(.16,.24,-.52),ax=(.6,.2,.6),e=(-.5,1,0),fist=.3)),D_(HS_(56,-10),arms(h=(.50,.12,.72),ax='P',e=(0,1,-.3),fist=.2)),e,mus={'h':1},opt=dict(leg1='R'))
N('adductor_stretch',60,D_(dict(pel=(0,0,.84)),dict(lf=dict(f=(0,.52,.08),k=(1,.2,0),fd=(1,.1,0)),rf=dict(f=(0,-.52,.08),k=(1,-.2,0))),HA),D_(dict(pel=(-.16,-.30,.60),pitch=24,nk=-8),dict(lf=dict(f=(0,.52,.08),k=(1,.2,0),fd=(1,.1,0)),rf=dict(f=(0,-.52,.08),k=(1,-.3,0))),HA),mus={'q':.0,'h':.6,'g':.0} if 0 else {'h':.6})
def pst(hz,up_):
    def e(o,t): cyl((.16,-.62,0),(.16,-.62,2.1),.045,FRAME);box((.16,-.62,.02),(.3,.3,.04),FRAME)
    A=lambda x,tw:D_(dict(pel=(x,0,.955),tw=tw),lf=foot('L',x+.20,.1),rf=dict(f=(x-.16,-.1,.08),k=(1,0,0)),L=HA['L'],R=dict(h=(.13,-.56,hz),fd=(0,0,1),ax=(0,1,0),e=(-.3,-1,-.6 if up_ else -1),fist=.1))
    return A(.02,0),A(.20,26),e
a_,b_,e_=pst(1.66,1);N('pec_stretch',52,a_,b_,e_,mus={'ch':1});a_,b_,e_=pst(1.86,1);N('pec_minor_stretch',52,a_,b_,e_,mus={'ch':1,'fd':.6})
CS0=dict(lf=dict(f=(.38,.12,.08),k=(1,.1,.2)),rf=dict(f=(-.46,-.10,.50),k=(.4,0,-1),fd=(-.1,0,1),up=(-1,0,0)))
def e(o,t): wall(-.58)
N('couch_stretch',18,D_(dict(pel=(-.06,0,.50),pitch=26,nk=-8),CS0,arms(h=(.30,.14,.62),ax='P',e=(-.3,1,0),fist=.3)),D_(dict(pel=(-.06,0,.53),pitch=-4),CS0,HA),e,mus={'q':1})
BF=lambda p,kz:D_(dict(pel=(0,0,.10),pitch=p,nk=-p*.3),dict(lf=dict(f=(.34,.03,.07),k=(.5,1,kz),fd=(.9,.1,.1) if 0 else (1,-.1,.1),up=(0,1,.3)),rf=dict(f=(.34,-.03,.07),k=(.5,-1,kz),fd=(1,.1,.1),up=(0,-1,.3))),arms(h=(.40,.05,.12),ax='N',e=(-.3,1,.2),fist=.6))
N('butterfly_stretch',54,BF(0,.5),BF(26,.15),mus={'h':.5,'q':.0} if 0 else {'h':.6})
PGL=dict(lf=dict(f=(.34,-.22,.07),k=(1,.8,.05),fd=(.1,-1,-.1),up=(.9,0,.5)),rf=dict(f=(-.88,-.10,.08),k=(.1,0,-1),fd=(-1,0,-.1),up=(0,0,-1)))
N('pigeon_pose',34,D_(dict(pel=(0,0,.17),pitch=4),PGL,arms(h=(.28,.26,.035),**FLAT,e=(-1,.5,.1))),D_(dict(pel=(0,0,.17),pitch=66,nk=-6),PGL,arms(h=(.66,.20,.035),**FLAT,e=(-.5,1,.1))),mus={'g':1},opt=dict(boden=0))
N('standing_forward_fold',16,D_(st(.10),FH),D_(dict(pel=(-.16,0,.95),pitch=112,sp=22,nk=16),legs(0,.10),arms(h=(.14,.12,.10),ax='P',fist=.1)),mus={'h':1,'c':.6},opt=dict(hinge=168))
HKF=dict(lf=dict(f=(.40,.12,.08),k=(1,.1,.2)),rf=dict(f=(-.42,-.10,.07),k=(.6,0,-1),fd=(-1,0,-.1),up=(0,0,-1)))
N('hip_flexor_stretch',18,D_(dict(pel=(-.04,0,.52),pitch=6),HKF,HA),D_(dict(pel=(.12,0,.44),pitch=-6),HKF,HA),mus={'q':1})
N('ankle_mobilization ankle_rocks',16,D_(dict(pel=(-.10,0,.52),pitch=12,nk=-4),HKF,arms(h=(.34,.10,.64),ax='P',e=(-.3,1,0),fist=.3)),D_(dict(pel=(.08,0,.47),pitch=22,nk=-8),dict(HKF,lf=dict(f=(.34,.12,.08),k=(1,.1,.2),fd=(1,.1,0))),arms(h=(.50,.10,.62),ax='P',e=(-.3,1,0),fist=.3)),mus={'c':1})
# Band-Abduktion sitzend, Moonwalk
def e(o,t): bxs(o,t);bdk(o,t)
BAS=lambda y,o_:D_(dict(pel=(-.02,0,.565),pitch=14),legs(.34,y,.08,k=(1,o_,.9),fd=(1,o_*.5,0)),arms(h=(-.04,.24,.50),ax='N',e=(-1,.5,0)))
N('band_abd',62,BAS(.11,.0),BAS(.17,.75),e,mus={'g':1})
def mw(ph):
    q=gait(ph,.80,.16,.18,34,.07);q['pel']=(-.18,0,.80);q['pitch']=34;q['nk']=-14;q.update(HA);return q
LOOP('band_moonwalk','band_moonwalk',30,lambda ph:mw(1-ph),bdf,{'g':1,'q':.5},1.3)
