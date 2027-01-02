# Paket 3: Olympisch, Kettlebell, Tragen, Laufen, Kondition
from poses import *
from s2 import *
from s2 import atx,bridge
from sz import JA,JO,run
VP=lambda y=.25:D_(dict(pel=(.03,0,1.0)),legs(-.02,.13,.13,fd=(.8,0,-.6)),arms(h=(.13,y,.83),ax='P',x='z',xt=174,shr=10))   # volle Streckung
FL_=lambda y,**q:DA(y,**q)                                  # vom Boden
HA_=lambda y,x=.17,z=.66:D_(dict(pel=(-.18,0,.89),pitch=40,nk=-14),legs(0,.12),arms(h=(x,y,z),ax='P',x='r',xt=173))  # aus dem Hang
NS=dict(a=dict(stand=0),v=dict(stand=0))
OHQ=lambda z=.80,x=-.12,p=12,w=.19:sq(z,x,p,w,16,**OHS)
def hp(y,z=1.30,bar=.20): return D_(dict(pel=(.03,0,1.0)),legs(-.02,.13,.13,fd=(.8,0,-.6)),arms(h=(.18,y,z),ax='P',e=(0,1,.5)))
def rk(o,t): (brk if t>.6 else bar2)(*((o,t) if t>.6 else (o,)))
def oly(n,A,B,eq=bh,via=None,az=34,**k): N(n,az,A,B,eq,via=via if via is not None else [VP(.56)],opt=NS,**k)
oly('power_snatch',DA(.56,z=.56,p=66),OHQ());oly('snatch_block_floor snatch_cx',DA(.56,z=.56,p=66),sq(.45,-.25,28,.17,20,**OHS))
oly('hang_snatch',HA_(.56),OHQ());oly('hang_snatch_full',HA_(.56),sq(.45,-.25,28,.17,20,**OHS));oly('muscle_snatch',DA(.56,z=.56,p=66),st(.14,**OHS),via=[VP(.56),hp(.50,1.32)])
def blk(h): return lambda o,t:(bh(o,t),[box((.13,.66*g,h/2),(.50,.16,h),FRAME) for g in(1,-1)])
def blkc(h): return lambda o,t:(rk(o,t),[box((.13,.66*g,h/2),(.50,.16,h),FRAME) for g in(1,-1)])
BLA=lambda y:D_(dict(pel=(-.20,0,.76),pitch=46,nk=-14),legs(0,.12),arms(h=(.12,y,.505),ax='P',x='bz'))
oly('snatch_block',BLA(.56),OHQ(),blk(.28))
N('drop_snatch',42,D_(st(.13),arms(hc=(.05,.56,.04),ax='P',e=(-.2,.3,-1))),sq(.45,-.25,28,.20,20,**OHS),lambda o,t:bar2(o) if t>.3 else bar2(o))
N('snatch_lift_off',34,DA(.56,z=.56,p=66),D_(dict(pel=(-.28,0,.74),pitch=62,nk=-20),legs(0,.12),arms(h=(.10,.56,.50),ax='P',x='bz')),bh)
N('clean_lift_off',34,DA(.25),D_(dict(pel=(-.27,0,.78),pitch=56,nk=-18),legs(0,.12),arms(h=(.10,.25,.50),ax='P',x='bz')),bh)
CF=sq(.44,-.22,16,**RACK);CPW=D_(dict(pel=(-.10,0,.82),pitch=10),legs(0,.18,out=14),RACK);CST=D_(st(.15,12),RACK)
VC=VP(.25)
oly('clean_block_floor clean_cx',DA(.25),CF,rk,[VC],36);oly('clean_block',BLA(.25),CPW,blkc(.28),[VC],36);oly('hang_clean_full',HA_(.25),CF,rk,[VC],36)
oly('muscle_clean',DA(.25),CST,rk,[VC,hp(.25,1.22)],36)
oly('clean_and_jerk',DA(.25),D_(dict(pel=(.0,0,.72),pitch=2),dict(lf=dict(f=(.40,.11,.08),k=(1,.05,0)),rf=dict(f=(-.44,-.11,.15),k=(1,0,-.6),fd=(.6,0,-.8))),OH1),lambda o,t:(brk if .45<t<.9 else bar2)(*((o,t) if .45<t<.9 else (o,))),[VC,CF,CST],38)
oly('clean_pull',DA(.25),VC);oly('clean_high_pull',DA(.25),hp(.25,1.24),via=[VC]);oly('hang_clean_high_pull hang_high_pull',HA_(.25),hp(.25,1.24),via=[VC])
oly('muscle_clean_and_press',DA(.25),D_(st(.15),OH1),lambda o,t:(brk if .55<t<.9 else bar2)(*((o,t) if .55<t<.9 else (o,))),[VC,CST],38)
SJ=D_(dict(pel=(.0,0,.74),pitch=2),dict(lf=dict(f=(.40,.11,.08),k=(1,.05,0)),rf=dict(f=(-.44,-.11,.15),k=(1,0,-.6),fd=(.6,0,-.8))),OH1)
DIP_=D_(dict(pel=(-.03,0,.84)),legs(0,.15),OH0)
N('split_jerk',30,D_(st(.13),OH0),SJ,bh,via=[DIP_]);N('shoulder_to_overhead',38,D_(st(.15),OH0),D_(st(.15),OH1),bh,via=[DIP_])
BTN=arms(hc=(.03,.34,.03),ax='P',e=(-.3,.4,-1))
N('jerk_btn',38,D_(st(.13),BTN),D_(dict(pel=(-.12,0,.76),pitch=12,nk=-6),legs(0,.20,out=14),OH1),bh)
N('thruster',40,sq(.44,-.22,16,**RACK),D_(st(.17,18),OH1),lambda o,t:bar2(o) if t>.5 else brk(o,t))
N('snatch_grip_thruster',40,D_(sq(.44,-.24,20),arms(hc=(.05,.56,.04),ax='P',e=(-.2,.3,-1))),D_(st(.17,18),OHS),bh)
N('wall_ball',20,D_(sq(.46,-.26,24,.18,20),arms(hc=(.40,.13,-.02),ax=(0,0,1),e=(-.2,.8,-1),fist=.1)),D_(dict(pel=(0,0,1.0)),legs(-.02,.18,.12,fd=(.85,0,-.5)),arms(d=(.30,.12,1),ax=(-.3,0,1),fist=.1)),lambda o,t:(wall(1.15,1.4,2.9),ball((o['hand.L']+o['hand.R'])/2+(np.array([.06,0,.02]) if t<.5 else np.array([.30,0,.42])),.16,FRAME)),mus={'q':1,'g':1,'fd':1})
# ---------- Kurzhantel und Kettlebell olympisch
DF_=lambda y=.20,x=.10,z=.16:D_(dict(pel=(-.28,0,.54),pitch=58,nk=-20),legs(0,.14),arms(h=(x,y,z),ax='P',x='bz'))
DVP=lambda:D_(dict(pel=(.03,0,1.0)),legs(-.02,.13,.13,fd=(.8,0,-.6)),arms(h=(.12,.20,.83),ax='P',x='z',xt=174))
DHP=lambda:D_(dict(pel=(.01,0,.965)),legs(0,.14),arms(h=(.27,.22,1.16),ax='P',e=(-.5,1,.1)))
DTOP=D_(st(.15),arms(d=(.02,.08,1),ax='P'));DRK=D_(st(.15),DBR)
N('dumbbell_power_clean',34,DF_(),D_(dict(pel=(-.10,0,.84),pitch=10),legs(0,.17,out=14),DBR),d2,via=[DVP(),DHP()],opt=NS)
N('hang_clean_db',34,D_(HA_(.20)),D_(dict(pel=(-.10,0,.84),pitch=10),legs(0,.17,out=14),DBR),d2,via=[DVP(),DHP()],opt=NS)
N('db_clean_press',34,DF_(),DTOP,d2,via=[DVP(),DHP(),DRK],opt=NS)
N('dumbbell_external_rotation',44,DF_(),D_(st(.15),arms(h=(.02,.50,1.62),ax='P',e=(0,1,-.2))),d2,via=[DVP(),D_(st(.15),arms(h=(.18,.36,1.22),ax='P',e=(0,1,.3)))],opt=NS)
def kbm(o,t):
    for s,g in(('L',1),('R',-1)):
        h=o['hand.'+s];u=n_(h-o['el.'+s])
        if t>.9: kettlebell(h,(-.55,.5*g,-.75),(1,-.3*g,0))
        elif t>.55: kettlebell(h,(.25,.45*g,-1),(0,-.6*g,1))
        else: kettlebell(h,(0,0,-1),(0,1,0))
DK_=arms(d=(.02,.08,1),ax=(1,-.3,0))
def kbr2(o,t): kbm(o,min(t,.8) if t<.5 else .7)
N('double_kettlebell_clean',40,DF_(.16,.06,.26),D_(st(.17),KBR),kbr2,via=[D_(dict(pel=(.03,0,.99)),legs(0,.17),arms(h=(.16,.20,.95),ax='P',e=(-.5,.6,-.5)))],opt=NS)
N('db_clean_press_kb',40,DF_(.16,.06,.26),D_(st(.17),DK_),kbm,via=[D_(dict(pel=(.03,0,.99)),legs(0,.17),arms(h=(.16,.20,.95),ax='P',e=(-.5,.6,-.5))),D_(st(.17),KBR)],opt=NS)
R1=lambda a,o_=None:dict(R=a,L=o_ or arm('L',d=(.10,.45,-1),ax='N',fist=.2))
def dr(o,t): db(o,'R')
SNA=D_(dict(pel=(-.28,0,.54),pitch=58,nk=-20),legs(0,.20,out=16),R1(arm('R',h=(.10,.02,.14),ax='P',x='bz')))
SNH=D_(dict(pel=(-.20,0,.80),pitch=46,nk=-16),legs(0,.17,out=12),R1(arm('R',h=(.10,.04,.50),ax='P',x='z')))
SNP=D_(dict(pel=(.02,0,.99)),legs(0,.17),R1(arm('R',h=(.20,.14,1.28),ax='P',e=(0,1,.6))))
SNT=D_(st(.18),R1(arm('R',d=(.0,.06,1),ax='P')))
N('db_snatch one_arm_dumbbell_snatch',40,SNA,SNT,dr,via=[SNP],opt=NS);N('db_snatch_hang',40,SNH,SNT,dr,via=[SNP],opt=NS)
SRK=D_(st(.15),R1(arm('R',hc=(.24,.20,.02),ax='N',e=(.6,.4,-1))))
N('single_arm_hang_clean_and',40,SNH,D_(st(.15),R1(arm('R',d=(0,.06,1),ax='N'))),dr,via=[SRK,D_(dict(pel=(-.03,0,.85)),legs(0,.15),R1(arm('R',hc=(.24,.20,.02),ax='N',e=(.6,.4,-1))))],opt=NS)
# Devil Press
def fh(dz=.13): return arms(h=(.47,.24,dz),ax='N',e=(-1,.6,.2))
DPA=D_(line(sz=.26),fh(.10));DPB=D_(dict(pel=(-.02,0,.56),pitch=70,nk=-24),legs(.16,.22,out=16),arms(h=(.30,.16,.12),ax='N',x='bz'))
N('devil_press',22,DPA,D_(dict(pel=(.20,0,.955)),legs(.20,.17),arms(d=(.02,.08,1),ax='N')),d2,via=[DPB,D_(dict(pel=(.06,0,.84),pitch=30,nk=-12),legs(.18,.20,out=14),arms(h=(.26,.18,.72),ax='N'))],opt=dict(stand=0,lift=.04))
DP1=D_(line(sz=.26),L=arm('L',h=(.47,.24,.035),**FLAT,e=(-1,.6,.2)),R=arm('R',h=(.47,.24,.10),ax='N',e=(-1,.6,.2)))
N('single_arm_devil_press',22,DP1,D_(dict(pel=(.20,0,.955)),legs(.20,.17),R1(arm('R',d=(.02,.06,1),ax='N'))),dr,via=[D_(dict(pel=(-.02,0,.56),pitch=70,nk=-24),legs(.16,.22,out=16),R1(arm('R',h=(.30,.06,.12),ax='N',x='bz'),arm('L',h=(.34,.24,.04),**FLAT))),D_(dict(pel=(.06,0,.84),pitch=30,nk=-12),legs(.18,.20,out=14),R1(arm('R',h=(.26,.12,.72),ax='N')))],opt=dict(stand=0,lift=.04))
N('sumo_deadlift_high_pull',54,D_(dict(pel=(-.16,0,.52),pitch=42,nk=-14),legs(0,.36,out=34),arms(h=(.09,.10,.235),ax='P',x='bz')),D_(dict(pel=(.02,0,.91)),legs(0,.36,out=34),arms(h=(.16,.10,1.20),ax='P',e=(0,1,.5))),bh,opt=dict(a=dict(stand=0)))
N('kettlebell_high_pull',50,D_(dict(pel=(-.16,0,.52),pitch=42,nk=-14),legs(0,.30,out=28),arms(h=(.05,.04,.32),ax='P',x='bz')),D_(st(.28,26),arms(h=(.18,.04,1.24),ax='P',e=(0,1,.5))),lambda o,t:kettlebell((o['hand.L']+o['hand.R'])/2,(.1,0,-1),(0,1,0)),opt=dict(a=dict(stand=0)))
sw=EQS['kettlebell_swing'];SWA=D_(dict(pel=(-.34,0,.80),pitch=70,nk=-20),legs(0,.24,out=14),arms(h=(-.18,.04,.60),ax='P',x='r'))
N('dumbbell_swing',20,SWA,D_(dict(pel=(.02,0,.955),pitch=-4),legs(0,.24,out=14),arms(h=(.60,.04,1.34),ax='P',x='r')),lambda o,t:dumbbell((o['hand.L']+o['hand.R'])/2+n_((o['hand.L']+o['hand.R'])/2-(o['el.L']+o['el.R'])/2)*.03,(0,1,0) if 0 else n_(o['hand.L']-o['el.L']+o['hand.R']-o['el.R']),.30,.07),opt=dict(arm='arc'))
N('kb_swing_american',20,SWA,D_(dict(pel=(.02,0,.955),pitch=-2),legs(0,.24,out=14),arms(h=(.16,.05,2.0),ax='P',x='r')),sw,opt=dict(arm='arc'))
def e(o,t): h=o['hand.R'];kettlebell(h,n_(h-o['el.R']),(0,1,0))
N('kb_swing_sa',20,D_(dict(pel=(-.34,0,.80),pitch=70,nk=-20),legs(0,.24,out=14),R1(dict(h=(-.18,-.02,.60),ax=(0,1,0),x='r'),arm('L',d=(-.5,.4,-.7),ax='N',fist=.3))),D_(dict(pel=(.02,0,.955),pitch=-4),legs(0,.24,out=14),R1(dict(h=(.60,-.12,1.34),ax=(0,1,0),x='r'),arm('L',d=(.1,.4,-1),ax='N',fist=.3))),e,opt=dict(arm='arc'))
# Windmill, TGU
def kR(o,t): kbo(o,'R')
WMA=D_(dict(pel=(0,0,.93)),dict(lf=dict(f=(.05,.24,.08),k=(1,.5,0)),rf=dict(f=(-.02,-.22,.08),k=(1,.1,0),fd=(.8,.6,0))),R=arm('R',d=(0,.05,1),ax=(1,.4,0)),L=arm('L',d=(.05,.15,-1),ax='N',fist=.1))
WMB=D_(dict(pel=(-.08,-.12,.90),pitch=52,tw=-62,nk=0,hyaw=-46),dict(lf=dict(f=(.05,.24,.08),k=(1,.5,0)),rf=dict(f=(-.02,-.22,.08),k=(1,.1,0),fd=(.8,.6,0))),R=dict(d=(.0,-.02,1),ax=(1,.4,0)),L=dict(d=(-.02,.02,-1),ax=(1,0,0),fist=.1))
N('windmill',62,WMA,WMB,kR,opt=dict(stand=0))
LG=dict(lf=dict(f=(.86,.30,.08),k=(0,.1,1),fd=(.3,.1,1)),rf=dict(f=(.46,-.16,.08),k=(0,-.1,1),fd=(1,-.1,0)))
TG1=D_(SUP,LG,R=arm('R',h=(-.44,.20,.70),ax=(0,-.4,1) if 0 else 'P',x='z'),L=arm('L',d=(.35,1,-.1),ax='P',fist=.1))
TG2=D_(dict(pel=(0,0,.10),pitch=-30,nk=0),LG,R=dict(d=(0,-.04,1),ax=(1,.4,0)),L=dict(h=(-.44,.34,.035),fd=(-.8,.6,0),ax=(-.6,-.8,0),e=(-.4,1,.3)))
TG3=D_(dict(pel=(-.10,.02,.48),pitch=30,roll=0,nk=-10),dict(lf=dict(f=(-.50,.14,.13),k=(.6,0,-1),fd=(.2,0,-1),up=(1,0,0)),rf=dict(f=(.34,-.14,.08),k=(1,-.1,.2))),R=dict(d=(0,-.03,1),ax=(1,.4,0)),L=arm('L',d=(.3,.3,-1),ax='N',fist=.1))
TG4=D_(st(.14),R=dict(d=(0,-.03,1),ax=(1,.4,0)),L=arm('L',d=(.1,.4,-1),ax='N',fist=.1))
def e(o,t): kbo(o,'R') if t>.1 else kettlebell(o['hand.R'],(-.35,-.7,-.6),(0,1,0))
N('turkish_get_up',26,TG1,TG4,e,via=[TG2,TG3],opt=dict(lift=.05))
N('turkish_sit_up',20,D_(SUP,LONG,R=arm('R',h=(-.44,.20,.70),ax='P',x='z'),L=arm('L',d=(.35,1,-.1),ax='P',fist=.1)),D_(dict(pel=(0,0,.10),pitch=-2,nk=0),LONG,R=dict(d=(0,-.04,1),ax=(1,.4,0)),L=arm('L',d=(.2,.6,-.7),ax='P',fist=.1)),e)
# ---------- Gehen und Tragen (Umlauf)
def gait(ph,z=.935,s=.27,w=.09,p=3,lift=.11,x=0):
    q=dict(pel=(x,0,z+.012*math.cos(4*math.pi*ph)),pitch=p,nk=-p*.4)
    for n,g,o_ in(('lf',1,0),('rf',-1,.5)):
        u=(ph+o_)%1
        if u<.56:
            a=u/.56;fx=s-2*s*a;h=max(0,a-.62)/.38;q[n]=dict(f=(x+fx,g*w,.08+.085*h),k=(1,g*.05,0),fd=(1,0,.25*max(0,1-a*5)-.75*h))
        else:
            a=(u-.56)/.44;fx=-s+2*s*a;h=math.sin(math.pi*a);q[n]=dict(f=(x+fx,g*w,.08+.085*(1-a)*(1-a)+lift*h),k=(1,g*.05,0),fd=(1,0,-.75*(1-a)**1.5+.25*a))
    return q
SWG=lambda ph,a=.16:{s:arm(s,hc=(.02+a*g*math.cos(2*math.pi*ph),.25,-.62),ax='N',e=(-1,.3,0)) for s,g in(('L',-1),('R',1))}
def C(name,ids,az,arms_,eq,mus=None,z=.935,s=.27,p=3,**k): LOOP(name,ids,az,lambda ph:D_(gait(ph,z,s,p=p),arms_(ph) if callable(arms_) else arms_),eq,mus,1.2,**k)
SL_=lambda l,r:dict(L=arm('L',**l),R=arm('R',**r))
LD=dict(d=(.02,.14,-1),ax='N');FREI=dict(d=(.10,.35,-1),ax='N',fist=.4);OHK=dict(d=(.02,.05,1),ax=(1,-.3,0));RKK=dict(hc=(.25,.18,-.11),ax=(0,-.5,1),e=(.1,.5,-1))
KH1=lambda o,s:kettlebell(o['hand.'+s],ax=(1,0,0))
def kq(o,s): g=1 if s=='L' else -1;kettlebell(o['hand.'+s],(.25,.45*g,-1),(0,-.6*g,1))
TRG={'fa':1,'tr':1,'ab':.5};SCH={'ab':1,'fd':1,'sd':1}
C('carry_oh','carry_oh',36,SL_(FREI,OHK),lambda o,t:kbo(o,'R'),SCH);C('farmer_oh','farmer_oh',36,SL_(OHK,OHK),lambda o,t:(kbo(o,'L'),kbo(o,'R')),SCH)
C('farmer_rack','farmer_rack kettlebell_march front_rack_march',40,SL_(RKK,RKK),lambda o,t:kbr(o,t),{'ab':1,'b':.5,'q':.5});C('carry_rack','carry_rack',40,SL_(FREI,RKK),lambda o,t:kq(o,'R'),{'ab':1,'ob':1})
def e(o,t): box(o['chest']+o['Rc']@np.array([-.10,0,-.02]),(.33,.37,.42),DARK,o['Rc'],.05)
C('weighted_vest_walk','weighted_vest_walk',34,SWG,e,{'q':1,'g':1,'c':1})
from sq import bag
BG=arms(hc=(.40,.14,-.20),ax=(0,-.2,1),e=(-.2,1,-.8),fist=.3)
C('sandbag_carry','sandbag_carry odd_object_carry',34,BG,lambda o,t:bag(o['chest']+o['Rc']@np.array([.19,0,-.10]),(0,1,0),.14,.62),{'b':1,'ab':1,'bi':1})
N('front_rack_hold',46,st(.14,RACK) if 0 else D_(st(.15),RACK),None,brk)
C('farmer_press','farmer_press',38,lambda ph:SL_(LD,dict(hc=(.24-.16*math.sin(math.pi*ph),.20,.02+.62*math.sin(math.pi*ph)),ax='N',e=(.6,.4,-1))),lambda o,t:dbs(o),{'fd':1,'sd':1,'t':1,'ab':.5})
WCP=lambda ph:(lambda u:arms(**(dict(hc=(.12+.22*math.sin(math.pi*min(1,u*2))-.0*u,.22,-.64+.66*min(1,u*2)),ax='N',e=(-.3,.2,-1)) if u<.5 else dict(hc=(.14-.06*(u-.5)*2,.20,.02+.60*(u-.5)*2),ax='N',e=(.5,.4,-1)))))(.5-.5*math.cos(2*math.pi*ph))
C('walk_curl_press','walk_curl_press',36,WCP,d2,{'bi':1,'fd':1,'sd':1})
# ---------- Laufen
RP=[(.30,.10,.1),(.12,.08,0),(-.10,.08,-.1),(-.34,.17,-.9),(-.52,.34,-1.2),(-.36,.52,-1.0),(.02,.50,-.5),(.36,.36,-.1)]
def cr(P,u):
    n=len(P);i=int(u*n)%n;f=u*n-int(u*n);a,b,c,d=[np.array(P[(i+j)%n],float) for j in(-1,0,1,2)];return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def laufen(ph,sc=1.,p=12,zz=.95,up=0,kh=1.,slope=0):
    q=dict(pel=(0,0,zz+.035*math.cos(4*math.pi*(ph-.02)+math.pi)),pitch=p,nk=-p*.5)
    for n,g,o_ in(('lf',1,0),('rf',-1,.5)):
        x,z,u=cr(RP,(ph+o_)%1);x*=sc;z=.08+(z-.08)*kh;q[n]=dict(f=(x,g*.08,z+x*slope),k=(1,g*.04,.1),fd=(1,0,u+slope))
    for s,g,o_ in(('L',1,.5),('R',-1,0)):
        c=math.cos(2*math.pi*(ph+o_-.02));q[s]=arm(s,hc=(.17+.25*c*min(1.,sc+.1),.21-.05*c,-.22+.14*c),ax=(.5,-.2,1),e=(-1,.25,-.5-.3*c))
    return q
LM={'q':1,'g':1,'h':1,'c':1}
LOOP('sprint','sprint_acc sprint_fly',10,lambda ph:laufen(ph,1.12,16,.95,kh=1.1),None,LM,.62);LOOP('laufen','timed_mile_run',12,lambda ph:laufen(ph,.78,6,.955,kh=.72),None,LM,.72)
def e(o,t):
    a=-math.degrees(math.atan(.18));box((0,0,.14-.03),(2.3,.8,.05),FRAME,rig.rot([0,1,0],a))
    for x in(-.2,1.0): h=.14+x*.18-.05;box((x,0,h/2),(.08,.7,h),DARK)
def bergl(ph):
    q=laufen(ph,1.0,24,.95,kh=1.1,slope=.18);q['pel']=sh3_(q['pel'],.14)
    for n in('lf','rf'): q[n]['f']=sh3_(q[n]['f'],.14)
    return q
sh3_=lambda v,d:(v[0],v[1],v[2]+d)
LOOP('bergsprint','sprint_acc_hill',10,bergl,e,LM,.66)
KP=[(.06,.08,0),(.02,.08,0),(-.02,.08,0),(-.06,.10,-.2),(-.06,.28,-.6),(.10,.50,-.3),(.24,.56,-.1),(.18,.28,-.1)]
def skip(ph):
    q=laufen(ph,1.,3,.955)
    for n,g,o_ in(('lf',1,0),('rf',-1,.5)): x,z,u=cr(KP,(ph+o_)%1);q[n]=dict(f=(x,g*.09,max(.08,z)),k=(1,g*.04,.2),fd=(1,0,u))
    return q
LOOP('skippings','sprint_drill',14,skip,None,LM,.62)
def stop(k): return dict(pel=(0,0,.66),pitch=10,nk=-2,lf=dict(f=(.44,.12,.08),k=(1,.1,0)),rf=dict(f=(-.16,-.14,.10),k=(1,-.1,0),fd=(.95,0,-.3)))
def rel(ph,dx): q=laufen(ph,1.05,14,.95);q['pel']=(q['pel'][0]+dx,0,q['pel'][2]);[q[n].update(f=(q[n]['f'][0]+dx,*q[n]['f'][1:])) for n in('lf','rf')];return q
N('sprint_to_stop',12,rel(.06,-1.1),D_(stop(1),arms(hc=(.34,.24,-.14),ax='U',e=(-1,.5,-.5))),via=[rel(.56,-.5)],mus=LM,opt=dict(stand=0))
# ---------- Rad, SkiErg, Seil, Battle Ropes
def rad(ph):
    q=dict(pel=(-.10,0,.965),pitch=26,nk=-12)
    for n,g,o_ in(('lf',1,0),('rf',-1,.5)): a=2*math.pi*(ph+o_);q[n]=dict(f=(.05+.17*math.sin(a),g*.12,.40+.17*math.cos(a)),k=(1,g*.06,.3),fd=(1,0,-.12-.2*math.cos(a)))
    q.update(arms(h=(.46,.20,1.20),ax=(.3,-1,0),e=(-.3,1,-.7)));return q
def e(o,t):
    cyl((.72,-.05,.34),(.72,.05,.34),.27,DARK);ring((.72,-.055,.34),(0,1,0),.23,.010,STEEL);cyl((.72,0,.34),(.05,0,.34),.03,FRAME);cyl((.02,0,.30),(-.12,0,.80),.03,FRAME);box((-.13,0,.845),(.26,.18,.07),PAD,bev=.03);cyl((.52,0,.34),(.44,0,1.12),.03,FRAME)
    for x in(-.35,.95): cyl((x,-.28,.03),(x,.28,.03),.03,FRAME)
    cyl((-.35,0,.03),(.95,0,.03),.03,FRAME);cyl((.02,0,.03),(.02,0,.32),.03,FRAME);cyl((.72,0,.03),(.72,0,.34),.02,FRAME);cyl((.05,-.06,.34),(.05,.06,.34),.10,STEEL);cyl((.46,-.26,1.19),(.46,.26,1.19),.017,DARK)
    for s in'LR': f=o['an.'+s]+np.array([.06,0,-.065]);cyl((.05,f[1]*.6,.34),(f[0],f[1]*.6,f[2]),.014,STEEL);box(f+[0,0,-.01],(.12,.10,.025),FRAME,bev=.006)
LOOP('ergometer','bike_int',20,rad,e,{'q':1,'g':1,'c':.6},.8)
def e(o,t):
    for y in(-.14,.14): cyl((.62,y,0),(.62,y,2.15),.03,FRAME)
    box((.62,0,.03),(.6,.6,.05),FRAME);box((.62,0,1.0),(.12,.30,.42),DARK,bev=.03);cyl((.60,-.2,2.12),(.60,.2,2.12),.04,STEEL)
    for s,g in(('L',1),('R',-1)): cable((.58,.10*g,2.10),o['hand.'+s]);handle(o,s,.14)
SKA=D_(dict(pel=(-.02,0,.97),pitch=6),legs(-.02,.13,.10),arms(h=(.36,.13,1.95),ax='P',e=(.2,1,0),x='z',xt=160));SKB=D_(dict(pel=(-.24,0,.80),pitch=58,nk=-14),legs(-.02,.13,.08),arms(h=(-.14,.20,.72),ax='P',e=(-1,.6,.4)))
N('row_erg_ski',18,SKA,SKB,e,mus={'b':1,'ab':1,'t':1,'g':.5},opt=dict(b=dict(stand=0)))
def sj(z0,h): 
    def f(ph):
        a=max(0,math.sin(2*math.pi*ph));z=z0+h*a;return D_(dict(pel=(0,0,z)),legs(-.02,.07,.10+h*a,fd=(.85,0,-.5),k=(1,.05,0)),arms(hc=(.14,.36,-.44),ax=(.2,1,0),e=(-1,.3,-.2)))
    return f
def rope(o,t,n=1):
    a=2*math.pi*(t*n+.25);L,R=o['hand.L'],o['hand.R'];c=(L+R)/2;u=np.array([math.sin(a),0,-math.cos(a)]);P=[]
    for i in range(25): w=i/24*math.pi;P.append(c+np.array([0,.30*math.cos(w)*1.0+.22*math.copysign(abs(math.cos(w))**.5,math.cos(w)),0])*1.0+u*(1.08 if u[2]<0 else 1.02)*math.sin(w)**.6)
    P[0]=L;P[-1]=R;tube(P,.007,ROPE);handle(o,'L',.14);handle(o,'R',.14)
LOOP('seilspringen','jump_rope',38,sj(.955,.09),rope,{'c':1,'q':.5},.55);LOOP('double_unders','jump_rope_du',38,sj(.955,.20),lambda o,t:rope(o,t,2),{'c':1,'q':.5},.75)
def br(ph):
    return D_(sq(.66,-.22,34,.18,14),{s:arm(s,hc=(.40,.16,-.16+.24*math.sin(2*math.pi*(ph+o_))),ax=(.3,0,1),e=(-.6,.4,-1)) for s,o_ in(('L',0),('R',.5))})
def e(o,t):
    for s,g,o_ in(('L',1,0),('R',-1,.5)):
        h=o['hand.'+s];P=[h-np.array([.06,0,0])]
        for i in range(40): x=i/39;P.append(np.array([h[0]+x*2.5,h[1]*(1-x)+.06*g*x,max(.03,h[2]*(1-x)**2+.03+.26*(1-x)*math.sin(2*math.pi*(t+o_-x*2.2))*min(1,x*6)*(1 if h[2]*(1-x)**2>.1 else .6))]))
        tube(P,.022,ROPE)
    post(2.75,0,.5)
LOOP('battle_ropes','battle_ropes',20,br,e,{'sd':1,'fd':1,'ab':1},.7)
# ---------- Burpees, Boxsprünge, Medizinball
def bxj(o,t): plybox(.72,1.32,.50)
BUA=line(-.80,sz=.20,**puh(.45,.27));BUA2=D_(dict(pel=(.06,0,.50),pitch=72,nk=-24),legs(.30,.16,.10,out=12,fd=(.9,0,-.3)),arms(h=(.44,.20,.035),**FLAT,e=(-1,.6,.2)))
BUC=D_(dict(pel=(.14,0,.66),pitch=44,nk=-16),legs(.34,.14),JA);BUT=D_(dict(pel=(.80,0,1.0),pitch=36,nk=-12),legs(1.02,.14,.58),arms(h=(1.40,.18,1.26),ax='U',e=(0,1,-.5),fist=.4));BUS=D_(dict(pel=(1.02,0,1.455)),legs(1.02,.12,.58),HA)
N('burpee_box_jump',14,BUA,BUS,bxj,via=[BUA2,BUC,BUT],opt=dict(lift=.05,s2=dict(hop=.22)))
LAND=D_(dict(pel=(1.55,0,.80),pitch=28,nk=-10),legs(1.66,.14),arms(hc=(.30,.24,-.20),ax='U',e=(-1,.5,-.5)))
N('burpee_box_jump_over',14,BUA,LAND,bxj,via=[BUA2,BUC,BUT],opt=dict(lift=.05,s2=dict(hop=.22),s3=dict(hop=.18)))
N('alternating_lunge_box_jump',16,D_(ST,HA),D_(dict(pel=(.42,0,.98),pitch=36,nk=-12),legs(.64,.13,.58),arms(h=(1.0,.18,1.24),ax='U',e=(0,1,-.5),fist=.4)),lambda o,t:plybox(.34,.94,.50),via=[RL(**HA),D_(dict(pel=(-.24,0,.66),pitch=44,nk=-16),legs(-.04,.13),JA)],opt=dict(s2=dict(hop=.20)))
MB=lambda h:arms(h=h,ax=(0,0,1),e=(-.3,1,-.5),fist=.1)
def mb(o,t): ball((o['hand.L']+o['hand.R'])/2,.14,FRAME)
def e(o,t): ball((o['hand.L']+o['hand.R'])/2 if t<.9 else np.array([.34,0,.14]),.14,FRAME)
N('mb_wall_slam',22,D_(dict(pel=(.02,0,.99)),legs(-.02,.17,.11,fd=(.9,0,-.4)),arms(d=(.02,.14,1),ax=(-1,0,.2),fist=.1)),D_(dict(pel=(-.28,0,.66),pitch=68,nk=-16),legs(0,.18,out=14),arms(h=(.30,.16,.42),ax=(.5,0,1),fist=.1)),e,mus={'ab':1,'b':1,'t':.5})
MR=lambda tw,x,y,z,hx:D_(dict(pel=(0,0,.86),pitch=14,tw=tw,hyaw=hx),legs(0,.24,out=14),L=dict(h=(x,y+.13,z),ax=(0,0,1),fist=.1,e=(-.3,1,-.5)),R=dict(h=(x,y-.13,z),ax=(0,0,1),fist=.1,e=(-.3,-1,-.5)))
def wy(y): box((.1,y,1.05),(1.5,.08,2.1),WALL,bev=.004)
def e(o,t): wy(1.35);ball((o['hand.L']+o['hand.R'])/2 if t<.9 else np.array([.25,1.10,1.28]),.14,FRAME)
N('mb_wall_rot',24,MR(-46,.18,-.34,.90,20),MR(44,.34,.42,1.16,-10),e,mus={'ab':1,'ob':1})
N('lateral_medicine_ball_hit',24,MR(-36,.24,-.20,1.16,20),MR(40,.30,.48,1.24,-10),e,mus={'ab':1,'ob':1,'ch':.6})
