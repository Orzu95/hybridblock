# Paket 1: die häufigsten Übungen der Pläne
from poses import *
from sp import inc,INC,face,FACE
# ---------- Haltungen
BACK=arms(hc=(.0,.40,-.03),ax='P',e=(-.3,.3,-1))
RACK=arms(d=(1,0,0),sc=(.075,.09,.0),ec=(1,0,-.1),ax='P',fd=(.35,-.1,1),fist=.75)
def brk(o,t): barbell((o['sh.L']+o['sh.R'])/2+o['Rc']@np.array([.105,0,.085]))
def bcl(o,t): (brk if t>=.5 else bar2)(*((o,t) if t>=.5 else (o,)))
CHEST=arms(hc=(.44,.05,-.20),ax='U',e=(-.1,.5,-1))
def st(y=.13,out=10,z=.955,**k): return D_(dict(pel=(0,0,z)),legs(0,y,out=out),k)
def sq(z=.46,x=-.28,p=32,y=.17,out=20,nk=None,**k): return D_(dict(pel=(x,0,z),pitch=p,nk=-p*.55 if nk is None else nk),legs(0,y,out=out),k)
def hi(x=-.28,z=.84,p=74,y=.12,**k): return D_(dict(pel=(x,0,z),pitch=p,nk=-p*.3),legs(0,y),k)
def bn(o,t): barbell(o['neck'])
def bh(o,t): bar2(o)
def d2(o,t): dbs(o)
def ezb(o,pl=.13):
    a,b=o['hand.L'],o['hand.R'];c=(a+b)/2;u=n_(a-b);f=n_(np.cross(u,[0,0,1]));p=lambda y,x=0:c+u*y+f*x
    tube([p(-.60),p(-.30),p(-.22,.025),p(-.12,-.02),p(-.05),p(.05),p(.12,-.02),p(.22,.025),p(.30),p(.60)],.0135,STEEL)
    for s in(1,-1): cyl(p(s*.40),p(s*.60),.022);cyl(p(s*.42),p(s*.47),pl,DARK);cyl(p(s*.415),p(s*.475),pl*.3,STEEL)
def ez(o,t): ezb(o)
# ---------- Kniebeugen
M('kniebeuge','squat squat_high pause_squat',42,st(.17,18,**BACK),sq(**BACK),bn)
M('front_squat','fs fs_pause',46,st(.17,18,**RACK),sq(.44,-.22,16,**RACK),brk)
def eq(o,t): c=(o['hand.L']+o['hand.R'])/2;dumbbell(c+o['Rc']@np.array([.0,0,-.06]),o['Rc']@np.array([0,0,1.]),.30,.075)
M('goblet_squat','goblet',42,st(.17,18,**CHEST),sq(.42,-.22,18,**CHEST),eq)
M('kniebeuge_bw','bw_squat',38,st(.17,18,**arms(d=(.25,.12,-1),ax='N',fist=.2)),sq(.44,-.28,34,**arms(d=(1,.08,.12),ax='N',fist=.2)))
def eq(o,t): bn(o,t);plybox(-.72,-.30,.40)
M('box_squat','box_squat box_squat_wide',34,st(.22,22,**BACK),sq(.505,-.46,42,.24,26,**BACK),eq)
DBH=arms(d=(.02,.14,-1),ax='N')
M('squat_jump_kh','squat_jump_w',28,sq(.62,-.22,34,.14,10,**DBH),D_(dict(pel=(0,0,1.20)),legs(-.02,.11,.325,fd=(.5,0,-1)),DBH),d2)
# Hack Squat
def eq(o,t):
    R=rot_=rig.rot([0,1,0],-28);u=R@np.array([0,0,1.]);p=o['pel']
    c=p+u*.30+R@np.array([-.165,0,0]);box(c,(.09,.44,.95),PAD,R,.025)
    for g in(1,-1):
        box(o['sh.'+'LR'[g<0]]+R@np.array([-.02,g*.02,.09]),(.22,.11,.06),PAD,R,.025);a=np.array([.16,g*.40,.10]);cyl(a-u*.11,a+u*1.95,.026,STEEL);plate(c+R@np.array([-.10,g*.48,-.1]),(0,1,0),.20,.06);cyl(c+R@np.array([-.10,g*.20,-.1]),c+R@np.array([-.10,g*.50,-.1]),.02,STEEL)
    b=np.array([.16,0,.10])+u*1.95;cyl(b-[0,.42,0],b+[0,.42,0],.03,FRAME);cyl((b[0],0,0),b,.035,FRAME);box((.52,0,.14),(.55,.62,.04),FRAME,rig.rot([0,1,0],-28))
HF=legs(.50,.14,.235,k=(1,.15,.5),fd=(.88,0,.47))
GR=arms(hc=(.24,.20,.06),ax=(0,-1,0),e=(.5,.4,-1))
M('hack_squat','hack',22,D_(dict(pel=(.10,0,1.058),pitch=-28,nk=6),HF,GR),D_(dict(pel=(.36,0,.57),pitch=-28,nk=6),HF,GR),eq)
# Beinpresse
def press(o,t):
    an=(o['an.L']+o['an.R'])/2;u=n_([1,0,1]);v=n_([-1,0,1]);R=np.stack([u,[0,1,0],np.cross(u,[0,1,0])],1);off=.10
    pad((-.14,0,.34),(-.86,0,.80),.42);pad((-.14,0,.34),(.20,0,.44),.42);cyl((-.5,0,.04),(-.5,0,.5),.04,FRAME);cyl((-.6,0,.04),(1.5,0,.04),.04,FRAME)
    for y in(-.34,.34): cyl((.10,y,.36),(1.32,y,1.58),.026,STEEL);cyl((1.32,y,0),(1.32,y,1.58),.03,FRAME);cyl((.10,y,.04),(.10,y,.36),.03,FRAME)
    c=an+u*off+v*.06;box(c,(.05,.60,.56),FRAME,R)
    q=c+u*.20-v*.20;box(q-u*.09,(.16,.60,.10),FRAME,R)
    for g in(1,-1): plate(q+np.array([0,.46*g,0]),(0,1,0),.20,.06);cyl(q+np.array([0,.25*g,0]),q+np.array([0,.50*g,0]),.02,STEEL)
def LP(r,ft): a=np.array([.0,0,.52])+n_([1,0,1])*r;return D_(dict(pel=(-.02,0,.50),pitch=-60,nk=18),legs(a[0],.14,a[2],k=(-.7,.25,1),fd=ft),arms(h=(-.02,.28,.40),ax='N',e=(-1,.5,0)))
V_=(-1,0,1)
M('beinpresse','legpress',20,LP(.868,V_),LP(.47,V_),press)
def eqc(o,t):
    press_=np.array(o['an.L']);press({**o,'an.L':np.array([.655,.14,1.175])+(t*.055)*np.array([.7,0,.7]),'an.R':np.array([.655,-.14,1.175])+(t*.055)*np.array([.7,0,.7])},t)
M('wadenheben_beinpresse','calf_lp',18,LP(.90,(-.55,0,1)),LP(.90,(-.15,0,1)),eqc)
# ---------- Maschinen Beine
def seatm(back=True,z=.46):
    box((-.04,0,z-.045),(.46,.44,.09),PAD,bev=.03)
    if back: pad((-.22,0,z+.02),(-.40,0,z+.72),.42)
    cyl((-.10,0,.04),(-.10,0,z-.08),.04,FRAME);cyl((-.55,0,.04),(.30,0,.04),.035,FRAME)
    for x in(-.52,.28): cyl((x,-.30,.03),(x,.30,.03),.03,FRAME)
    if back: cyl((-.45,0,.04),(-.36,0,z+.45),.035,FRAME)
SG=arms(h=(-.06,.28,.44),ax='N',e=(-1,.5,0))
def eq(o,t):
    seatm();a=(o['an.L']+o['an.R'])/2;k=(o['kn.L']+o['kn.R'])/2;u=n_(a-k);f=np.array([-u[2],0,u[0]]);f=f if f[0]>0 or f[2]>0 else -f;c=a+f*.085-u*.03;cyl(c-[0,.24,0],c+[0,.24,0],.055,PAD);h=np.array([k[0]-.02,0,k[2]-.05])
    for g in(1,-1): e=c+np.array([0,.27*g,0]);cyl(e,h+np.array([0,.27*g,0]),.02,STEEL);cyl(h+np.array([0,.27*g,0]),h+np.array([0,.20*g,0]),.035,FRAME)
    cyl(h-[0,.27,0],h+[0,.27,0],.018,STEEL)
SI=dict(pel=(-.06,0,.56),pitch=-14,nk=6)
M('beinstrecker','legext',18,D_(SI,legs(.30,.12,.16,k=(1,.0,1),fd=(1,0,.1)),SG),D_(SI,legs(.80,.12,.60,k=(.2,0,1),fd=(.5,0,1)),SG),eq)
def eq(o,t):
    seatm();a=(o['an.L']+o['an.R'])/2;k=(o['kn.L']+o['kn.R'])/2;u=n_(a-k);f=np.array([u[2],0,-u[0]]);c=a+f*.085-u*.02;cyl(c-[0,.24,0],c+[0,.24,0],.055,PAD);h=np.array([k[0]-.02,0,k[2]-.05])
    for g in(1,-1): cyl(c+np.array([0,.27*g,0]),h+np.array([0,.27*g,0]),.02,STEEL)
    q=np.array([.24,0,.70]);cyl(q-[0,.26,0],q+[0,.26,0],.055,PAD);cyl(q+[0,-.26,0],(.10,-.30,.42),.02,STEEL)
M('beinbeuger_sitzend','curl_seated',18,D_(SI,legs(.80,.12,.52,k=(.2,0,1),fd=(.5,0,1)),SG),D_(SI,legs(.20,.12,.16,k=(1,0,1),fd=(.9,0,.1)),SG),eq)
def eq(o,t):
    pad((.72,0,.60),(-.42,0,.60),.44);
    for x in(-.25,.55): cyl((x,0,.04),(x,0,.52),.035,FRAME);cyl((x,-.28,.03),(x,.28,.03),.03,FRAME)
    cyl((-.25,0,.04),(.55,0,.04),.03,FRAME);a=(o['an.L']+o['an.R'])/2;k=(o['kn.L']+o['kn.R'])/2;u=n_(a-k);f=np.array([u[2],0,-u[0]]);c=a+f*.085-u*.03;c=c if c[2]>a[2]-.02 or t>.3 else a+np.array([0,0,.085]);cyl(c-[0,.22,0],c+[0,.22,0],.055,PAD);h=np.array([-.46,0,.60])
    for g in(1,-1): cyl(c+np.array([0,.25*g,0]),h+np.array([0,.25*g,0]),.02,STEEL);cyl(h+np.array([0,.25*g,0]),(-.25,.05*g,.50),.02,FRAME)
PR=dict(pel=(0,0,.725),pitch=90,nk=-14);HL=arms(h=(.60,.24,.46),ax='N',e=(0,1,.1))
M('beinbeuger_liegend','curl_lying',14,D_(PR,dict(lf=dict(f=(-.885,.10,.70),k=(-.2,0,-1),fd=(-.5,0,-1),up=(-1,0,0)),rf=dict(f=(-.885,-.10,.70),k=(-.2,0,-1),fd=(-.5,0,-1),up=(-1,0,0))),HL),D_(PR,dict(lf=dict(f=(-.34,.10,1.14),k=(-.4,0,-1),fd=(-1,0,.3),up=(0,0,1)),rf=dict(f=(-.34,-.10,1.14),k=(-.4,0,-1),fd=(-1,0,.3),up=(0,0,1))),HL),eq)
def eq(o,t):
    box((.14,0,.06),(.26,.62,.12),FRAME);cyl((.62,0,0),(.62,0,1.75),.045,FRAME);z=(o['sh.L'][2]+o['sh.R'][2])/2+.11;x=(o['sh.L'][0]+o['sh.R'][0])/2
    for g in(1,-1): box((x,.175*g,z),(.24,.11,.07),PAD,bev=.025);cyl((x+.08,.175*g,z+.02),(.62,.10*g,z+.02),.022,STEEL);handle(o,'LR'[g<0],.12);cyl(o['hand.'+'LR'[g<0]],(.45,.14*g,z+.02),.014,STEEL)
    cyl((.62,-.12,z+.02),(.62,.12,z+.02),.03,FRAME)
CA=lambda z,a,u:D_(dict(pel=(0,0,z)),legs(.02,.10,a,fd=(1,0,u),k=(1,.05,0)),arms(hc=(.44,.24,-.08),ax='U',e=(0,.5,-1)))
M('wadenheben_stehend','calf_st',22,CA(1.062,.165,.34),CA(1.192,.295,-.62),eq)
def eq(o,t):
    box((-.06,0,.42),(.40,.36,.09),PAD,bev=.03);cyl((-.06,0,.04),(-.06,0,.40),.04,FRAME);cyl((-.35,0,.04),(.75,0,.04),.035,FRAME);box((.50,0,.07),(.20,.56,.10),FRAME);k=(o['kn.L']+o['kn.R'])/2+np.array([-.06,0,.115]);cyl(k-[0,.27,0],k+[0,.27,0],.055,PAD);e=np.array([.72,0,.34])
    for g in(1,-1): cyl(k+[0,.27*g,0],e+[0,.27*g,0],.02,STEEL);plate((.66,.36*g,k[2]+.02),(0,1,0),.15,.05)
    cyl((.66,-.36,k[2]+.02),(.66,.36,k[2]+.02),.018,STEEL);cyl(e-[0,.27,0],e+[0,.27,0],.02,STEEL);cyl((.72,0,.04),e,.035,FRAME);g=(o['hand.L']+o['hand.R'])/2;cyl(k,g,.016,STEEL);cyl(g-[0,.22,0],g+[0,.22,0],.015,DARK)
CS=lambda a,u:D_(dict(pel=(-.06,0,.525),pitch=6),legs(.38,.13,a,k=(.6,.05,1),fd=(1,0,u)),arms(h=(.545,.15,1.0+(a-.16)*.95),ax='P',e=(-.5,.6,-1)))
M('wadenheben_sitzend','calf_se',22,CS(.165,.34),CS(.265,-.50),eq)
def eq(o,t):
    seatm();
    for s,g in(('L',1),('R',-1)): k=o['kn.'+s];c=k+np.array([.0,.105*g,-.02]);box(c,(.20,.05,.17),PAD,bev=.02);cyl(c+[0,.02*g,-.05],(.10,.20*g,.20),.022,STEEL)
    cyl((.10,-.2,.20),(.10,.2,.20),.025,FRAME);cyl((.10,0,.04),(.10,0,.20),.03,FRAME)
AB=lambda y,o_:D_(SI,legs(.44,y,.10,k=(1,o_,.9),fd=(1,o_*.6,0)),SG)
M('abduktoren','abduct',64,AB(.09,.0),AB(.40,.75),eq)
# ---------- Ausfallschritte
def spl(z,x=0,f=.34,b=-.42,bz=.16,p=4,**k): return D_(dict(pel=(x,0,z),pitch=p,lf=dict(f=(f,.10,.08),k=(1,.05,0)),rf=dict(f=(b,-.10,bz),k=(1,0,-.8),fd=(.6,0,-.8))),k)
HIP=arms(h=(.02,.20,.0),ax='N')
HA=arms(hc=(.14,.30,-.52),ax=(.6,.2,.6),e=(-.5,1,0),fist=.3)
M('split_squat','split_squat',26,spl(.895,**HA),spl(.55,-.02,.34,-.42,**HA))
M('split_squat_kh','split_squat_db',26,spl(.895,**DBH),spl(.55,-.02,.34,-.42,**DBH),d2)
def eq(o,t): bench(-1.02,-.50,.42) ;dbs(o)
def eq(o,t): box((-.72,0,.385),(.30,.95,.09),PAD,bev=.03);[cyl((-.72,y,.03),(-.72,y,.34),.03,FRAME) for y in(-.34,.34)];cyl((-.72,-.34,.06),(-.72,.34,.06),.025,FRAME);dbs(o)
BS=lambda z,x,p:D_(dict(pel=(x,0,z),pitch=p,nk=-p*.4,lf=dict(f=(.26,.10,.08),k=(1,.05,0)),rf=dict(f=(-.66,-.10,.50),k=(1,0,-1),fd=(-1,0,-.15),up=(0,0,-1))),DBH)
M('bulgarian_split_squat','bss',22,BS(.945,.02,8),BS(.56,-.06,18),eq)
ST=st(.10,6)
LU=lambda **k:spl(.55,.10,.46,-.32,**k)
M('ausfallschritt_gehen_kh','walk_lunge',26,D_(ST,DBH),LU(**DBH),d2)
M('ausfallschritt_gehen','walk_lunge_bw',26,D_(ST,HA),LU(**HA))
RL=lambda **k:spl(.55,-.24,.08,-.68,p=10,**k)
M('ausfallschritt_rueck_kh','rev_lunge',26,D_(ST,DBH),RL(**DBH),d2)
M('ausfallschritt_rueck_lh','rev_lunge_bb',40,D_(ST,BACK),RL(**BACK),bn)
def eq(o,t): plybox(.14,.66,.42);dbs(o)
M('step_up','stepup',20,D_(dict(pel=(-.06,0,.935),pitch=14,nk=-6,lf=dict(f=(.34,.10,.50),k=(1,.05,.2)),rf=dict(f=(-.16,-.10,.08),k=(1,0,0))),DBH),D_(dict(pel=(.34,0,1.375),pitch=0,nk=0,lf=dict(f=(.34,.10,.50),k=(1,.05,.2)),rf=dict(f=(.34,-.10,.50),k=(1,0,0))),DBH),eq)
CL=arms(hc=(.42,.05,-.18),ax='U',e=(-.1,1,-.7))
M('side_lunge','lat_lunge_side',62,D_(dict(pel=(0,0,.90)),legs(0,.42,out=10),CL),D_(dict(pel=(-.22,-.28,.54),pitch=36,nk=-14,lf=dict(f=(0,.42,.08),k=(1,.2,0)),rf=dict(f=(0,-.42,.08),k=(1,-.25,0))),CL))
# ---------- Hüfte
M('kreuzheben','dl dl_pause',34,D_(dict(pel=(-.27,0,.60),pitch=58,nk=-20),legs(0,.12),arms(h=(.12,.24,.235),ax='P')),D_(st(.12),arms(h=(.13,.24,.79),ax='P')),bh)
M('sumo_kreuzheben','sumo_dl',58,D_(dict(pel=(-.20,0,.52),pitch=42,nk=-14),legs(0,.44,out=38),arms(h=(.09,.13,.235),ax='P')),D_(dict(pel=(.02,0,.88),pitch=-3),legs(0,.44,out=38),arms(h=(.13,.13,.72),ax='P')),bh)
M('rdl','rdl sldl',30,D_(st(.12),arms(h=(.13,.25,.79),ax='P')),D_(hi(-.30,.86,76),arms(h=(.11,.25,.50),ax='P')),bh)
M('rdl_kh','rdl_db sldl_db',30,D_(st(.12),arms(h=(.13,.20,.79),ax='P')),D_(hi(-.30,.86,76),arms(h=(.13,.18,.48),ax='P')),d2)
M('good_morning','good_morning',24,D_(st(.15,10),BACK),D_(dict(pel=(-.27,0,.90),pitch=66,nk=-26),legs(0,.15,out=10),BACK),bn,opt=dict(hinge=160))
def eq(o,t):
    c=(o['hand.L']+o['hand.R'])/2;z=c[2];H=[(0,.34),(.30,.22),(.30,-.22),(0,-.34),(-.30,-.22),(-.30,.22)];tube([(c[0]+x,y,z) for x,y in H],.018,STEEL,True)
    for g in(1,-1): cyl((c[0],.34*g,z),(c[0],.80*g,z),.022);plate((c[0],.50*g,z),(0,1,0),.225,.05);plate((c[0],.56*g,z),(0,1,0),.225,.05)
M('trap_bar','trap',30,D_(dict(pel=(-.24,0,.62),pitch=44,nk=-16),legs(0,.14),arms(h=(.03,.30,.30),ax='N')),D_(st(.14),arms(h=(.03,.30,.80),ax='N')),eq)
def eq(o,t): c=(o['hand.L']+o['hand.R'])/2;a=(o['el.L']+o['el.R'])/2;kettlebell(c,n_(c-a),(0,1,0))
M('kettlebell_swing','kb_swing',20,D_(dict(pel=(-.34,0,.80),pitch=70,nk=-20),legs(0,.24,out=14),arms(h=(-.18,.04,.60),ax='P')),D_(dict(pel=(.02,0,.955),pitch=-4),legs(0,.24,out=14),arms(h=(.60,.04,1.34),ax='P')),eq)
def eq(o,t): dbs(o)
M('sl_rdl','sl_rdl',14,D_(dict(pel=(0,0,.955),lf=dict(f=(0,.06,.08),k=(1,0,0)),rf=dict(f=(-.08,-.08,.12),k=(1,0,0),fd=(.8,0,-.6))),arms(h=(.13,.18,.79),ax='P')),D_(dict(pel=(-.10,0,.89),pitch=82,nk=-24,lf=dict(f=(0,.06,.08),k=(1,0,0)),rf=dict(f=(-.96,-.09,.94),k=(-.1,0,-1),fd=(-.3,0,-1),up=(-1,0,.1))),arms(h=(.30,.16,.46),ax='P')),eq)
def eq(o,t):
    box((-.42,0,.38),(.05,.42,.06),FRAME) ;u=n_([1,0,1]);c=np.array([-.02,0,.80]);R=np.stack([u,[0,1,0],np.cross(u,[0,1,0])],1)
    for g in(1,-1): box(c+np.array([.02,.12*g,-.05]),(.30,.17,.09),PAD,R,.03)
    cyl((-.62,0,.22),(.06,0,.78),.035,FRAME);cyl((.02,0,.04),(.02,0,.74),.04,FRAME);cyl((-.75,0,.04),(.35,0,.04),.035,FRAME);box((-.74,0,.15),(.05,.44,.26),FRAME,rig.rot([0,1,0],45))
    for x in(-.72,.33): cyl((x,-.28,.03),(x,.28,.03),.03,FRAME)
    for g in(1,-1): cyl((-.50,.03*g,.26),(-.50,.22*g,.26),.05,PAD)
HY=dict(lf=dict(f=(-.66,.11,.26),k=(1,0,-1),fd=(.75,0,-.65)),rf=dict(f=(-.66,-.11,.26),k=(1,0,-1),fd=(.75,0,-.65)))
CR=arms(hc=(.30,-.06,-.12),ax=(0,-.6,1),e=(.2,1,-.8),fist=.2)
M('hyperextension','hyper45',10,D_(dict(pel=(-.05,0,.90),pitch=128,nk=-6),HY,CR),D_(dict(pel=(-.05,0,.90),pitch=44,nk=-6),HY,CR),eq)
def eq(o,t):
    bench(-1.0,-.34,.40);c=o['pel']+o['Rp']@np.array([.155,0,.02]);barbell(c)
HB=arms(hc=(.33,.30,-.56),ax='P',e=(-.2,1,-.3))
M('hip_thrust','ht',54,D_(dict(pel=(.05,0,.235),pitch=-50,nk=26),legs(.58,.15,.08,k=(.2,.1,1),fd=(1,.1,0)),HB),D_(dict(pel=(.12,0,.52),pitch=-90,nk=22),legs(.58,.15,.08,k=(.2,.1,1),fd=(1,.1,0)),HB),eq)
# ---------- Drücken liegend
def BN(**k): return D_(dict(pel=(0,0,.575),pitch=-90,nk=4),legs(.40,.25,.08,k=(.7,.25,1),fd=(1,.2,0)),k)
def eqb(f): return lambda o,t:(bench(-.92,.20,.46),f(o,t))
E1=(.35,1,-.7)
M('bankdruecken','bench bench_pause',34,BN(**arms(h=(-.43,.36,1.15),ax='P',e=E1)),BN(**arms(h=(-.32,.36,.80),ax='P',e=E1)),eqb(bh))
M('bankdruecken_eng','cg_bench',34,BN(**arms(h=(-.43,.17,1.17),ax='P',e=(.7,.6,-.5))),BN(**arms(h=(-.28,.17,.80),ax='P',e=(.7,.6,-.5))),eqb(bh))
M('bankdruecken_kh','db_bench',34,BN(**arms(h=(-.44,.17,1.17),ax='P',e=E1)),BN(**arms(h=(-.38,.42,.78),ax='P',e=(.2,1,-.9))),eqb(d2))
M('fliegende_kh','pecdeck_db',34,BN(**arms(h=(-.45,.10,1.17),ax='B',e=(0,1,-.2))),BN(**arms(h=(-.44,.66,.70),ax='B',e=(0,.2,-1))),eqb(d2))
M('skull_crusher','skull',30,BN(**arms(h=(-.52,.13,1.16),ax='P',e=(-.2,.15,1))),BN(**arms(h=(-.80,.13,.80),ax='P',e=(-.2,.15,1))),eqb(ez))
M('skull_crusher_kh','skull_db',30,BN(**arms(h=(-.52,.14,1.16),ax='B',e=(-.2,.15,1))),BN(**arms(h=(-.82,.15,.78),ax=(-.4,0,-1),e=(-.2,.15,1))),eqb(d2))
FL=D_(SUP,BENT)
M('bodendruecken','floor_press',34,D_(FL,arms(h=(-.43,.34,.72),ax='P',e=E1)),D_(FL,arms(h=(-.36,.40,.42),ax='P',e=(.3,1,-.9))),bh)
M('schraegbank_kh','incl',34,INC(**arms(h=(-.25,.17,1.43),ax='P',e=(.3,1,-.7))),INC(**arms(h=(-.12,.42,1.02),ax='P',e=(.2,1,-.9))),lambda o,t:(inc(),dbs(o)))
M('schraegbank_lh','incl_bb',34,INC(**arms(h=(-.25,.35,1.42),ax='P',e=(.3,1,-.7))),INC(**arms(h=(-.05,.36,1.09),ax='P',e=(.3,1,-.9))),lambda o,t:(inc(),bar2(o)))
M('schraegbank_fliegende','pecdeck_db_incl',44,INC(**arms(h=(-.25,.10,1.44),ax=(-.8,0,.6),e=(0,1,-.2))),INC(**arms(h=(-.22,.68,.94),ax=(-.8,0,.6),e=(0,.2,-1))),lambda o,t:(inc(),dbs(o)))
M('schraegbank_curl','incline_curl',30,INC(**arms(d=(.02,.14,-1),ax='N',e=(-1,.1,0))),INC(**arms(h=(-.02,.27,.86),ax='S',e=(-.5,.1,-1))),lambda o,t:(inc(),dbs(o)))
# ---------- Schulterdrücken
def seat(z=.46):
    box((.02,0,z-.045),(.38,.34,.09),PAD,bev=.03);pad((-.19,0,z),(-.27,0,z+.78),.30);cyl((0,0,.04),(0,0,z-.08),.04,FRAME);cyl((-.42,0,.04),(.28,0,.04),.03,FRAME);cyl((-.34,0,.04),(-.27,0,z+.40),.03,FRAME)
    for x in(-.40,.26): cyl((x,-.25,.03),(x,.25,.03),.025,FRAME)
SE=D_(dict(pel=(-.02,0,.565),pitch=-5),legs(.40,.20,k=(1,.2,.6)))
U0=arms(h=(.06,.34,1.10),ax='P',e=(.1,.6,-1));U1=arms(d=(.03,.12,1),ax='P')
M('schulterdruecken_kh_sitzend','db_ohp',42,D_(SE,arms(h=(.02,.36,1.20),ax='P',e=(.1,.6,-1))),D_(SE,arms(d=(.03,.06,1),ax='P')),lambda o,t:(seat(),dbs(o)))
M('arnold_press','arnold',42,D_(SE,arms(h=(.28,.12,1.14),ax='S',e=(.2,.2,-1))),D_(SE,arms(d=(.03,.06,1),ax='P')),lambda o,t:(seat(),dbs(o)))
OH0=arms(hc=(.30,.27,.02),ax='P',e=(.3,.4,-1));OH1=arms(d=(.02,.16,1),ax='P')
M('schulterdruecken_lh','ohp',42,D_(st(),OH0),D_(st(),OH1),bh)
M('schulterdruecken_kh_stehend','db_ohp_stand',42,D_(st(),arms(h=(.06,.36,1.54),ax='P',e=(.1,.6,-1))),D_(st(),arms(d=(.02,.08,1),ax='P')),d2)
M('push_press','push_press',38,D_(dict(pel=(-.03,0,.84)),legs(0,.15),OH0),D_(dict(pel=(0,0,.965)),legs(0,.15),OH1),bh)
M('power_jerk','split_jerk_power',38,D_(st(.13),OH0),D_(dict(pel=(-.12,0,.76),pitch=12,nk=-6),legs(0,.20,out=14),OH1),bh)
# ---------- Seitheben, hintere Schulter
M('seitheben','lat',66,D_(st(),arms(d=(.08,.12,-1),ax='N')),D_(st(),arms(d=(.15,1,-.03),ax='N')),d2)
def eq(o,t): cablestack(.10,1.05,2.1,.16);cable((.10,1.0,.16),o['hand.R']);handle(o,'R')
LC=dict(L=arm('L',h=(.03,.24,.98),ax='N',e=(-.3,1,0)))
M('seitheben_kabel','lat_cable',70,D_(st(),LC,R=dict(h=(.18,.02,.84),ax=(1,0,0),e=(-.2,-1,-.3))),D_(st(),LC,R=dict(d=(.14,-1,.0),ax=(1,0,0))),eq)
M('frontheben','front_raise',34,D_(st(),arms(d=(.14,.08,-1),ax='P')),D_(st(),arms(d=(1,.10,.02),ax='P')),d2)
M('reverse_flys','rev_fly rear_delt_swing',52,D_(hi(-.26,.88,76),arms(d=(.02,.10,-1),ax='N')),D_(hi(-.26,.88,76),arms(d=(.02,1,.05),ax='N')),d2)
M('upright_row','upright_row',44,D_(st(),arms(h=(.14,.16,.79),ax='P')),D_(st(),arms(h=(.15,.17,1.28),ax='P',e=(.05,1,.55))),bh)
M('upright_row_kh','upright_row_db',44,D_(st(),arms(h=(.14,.16,.79),ax='P')),D_(st(),arms(h=(.15,.20,1.28),ax='P',e=(.05,1,.55))),d2)
M('shrugs_kh','shrug',222,D_(st(),arms(d=(.02,.10,-1),ax='N',shr=-4)),D_(st(),arms(d=(.02,.10,-1),ax='N',shr=20)),d2)
M('shrugs_lh','shrug_bb',222,D_(st(),arms(d=(.16,.08,-1),ax='P',shr=-4)),D_(st(),arms(d=(.16,.08,-1),ax='P',shr=20)),bh)
def eqf(b):
    def eq(o,t):
        post(1.35,0,1.95) if b else cablestack(1.35,0,2.15,1.72);k=(o['hand.L']+o['hand.R'])/2+np.array([.20,0,.02]);q=np.array([1.30,0,1.72])
        if b: [band(q,o['hand.'+s]) for s in'LR']
        else: cable(q,k);[tube([k,o['hand.'+s]],.012,ROPE) for s in'LR']
    return eq
F0=D_(dict(pel=(-.06,0,.94),pitch=-4),dict(lf=foot('L',.14,.11),rf=foot('R',-.14,.11)))
FA,FB=arms(h=(.55,.09,1.58),ax='U',e=(0,1,-.3)),arms(h=(.10,.34,1.68),ax=(-.5,0,1),e=(-.2,1,.05))
M('face_pull','face',30,D_(F0,FA),D_(F0,FB),eqf(0));M('face_pull_band','face_band',30,D_(F0,FA),D_(F0,FB),eqf(1))
# ---------- Ziehen
def eqp(w=0,nt=0,z=2.30):
    def eq(o,t):
        pullbar(0,z)
        if nt:
            for y in(.24,-.24): cyl((-.17,y,z),(.17,y,z),.016);
            for x in(-.17,.17): cyl((x,-.24,z),(x,.24,z),.016)
        if w: c=o['pel']+np.array([.16,0,-.46]);plate(c,(1,0,0),.17,.05);[tube([c+[0,0,.05],o['pel']+np.array([.12,.14*g,.02])],.006,STEEL) for g in(1,-1)]
    return eq
def hg(z,p,x=0,**k): return D_(dict(pel=(x,0,z),pitch=p,nk=-p*.5),legs(x-.22,.08,z-.80,k=(1,.1,.1),fd=(.1,0,-1)),k)
def PU(y,ax,e=(-.2,1,-.8)): return arms(h=(0,y,2.30),ax=ax,e=e)
M('klimmzug','pullup',206,hg(1.245,0,-.02,**PU(.30,'P')),hg(1.66,-16,-.10,**PU(.30,'P')),eqp())
M('klimmzug_gewicht','pullup_w',34,hg(1.245,0,-.02,**PU(.30,'P')),hg(1.66,-16,-.10,**PU(.30,'P')),eqp(1))
M('chin_up','chinup',30,hg(1.245,0,-.02,**PU(.17,'S',(.3,.3,-1))),hg(1.66,-14,-.12,**PU(.17,'S',(.4,.3,-1))),eqp())
M('klimmzug_neutral','neutral_pu',30,hg(1.245,0,-.02,**PU(.24,'N',(.2,.5,-1))),hg(1.66,-14,-.12,**PU(.24,'N',(.3,.5,-1))),eqp(0,1))
def latm(o,t,w):
    box((0,0,.45),(.36,.36,.09),PAD,bev=.03);cyl((0,0,.04),(0,0,.42),.04,FRAME);cyl((-.25,0,.04),(.85,0,.04),.035,FRAME);cyl((.26,-.24,.72),(.26,.24,.72),.06,PAD);cyl((.26,0,.70),(.55,0,.60),.025,FRAME)
    for dy in(-.16,.16): cyl((.80,dy,0),(.80,dy,2.25),.022,FRAME)
    for i in range(8): box((.80,0,.16+i*.055),(.11,.24,.046),DARK,bev=.005)
    cyl((.80,0,2.25),(.10,0,2.25),.03,FRAME);cyl((.10,-.02,2.20),(.10,.02,2.20),.05,STEEL);c=(o['hand.L']+o['hand.R'])/2
    if w=='one': cable((.10,0,2.18),o['hand.R']);handle(o,'R');return
    cable((.10,0,2.18),c);a=n_(o['hand.L']-o['hand.R'])
    if w: 
        tube([c-a*w+np.array([0,0,-.07]),c-a*(w-.14),c+a*(w-.14),c+a*w+np.array([0,0,-.07])],.014,STEEL)
SL=D_(dict(pel=(0,0,.60)),legs(.36,.17,k=(1,.1,.6)))
M('latzug','latpd latpd_wide',214,D_(SL,pitch=-4,**arms(h=(.10,.42,1.62),ax='P',e=(-.2,1,-.8))),D_(SL,pitch=-14,**arms(h=(.17,.42,1.18),ax='P',e=(-.3,1,-1))),lambda o,t:latm(o,t,.60))
M('latzug_untergriff','latpd_close_sup',34,D_(SL,pitch=-4,**arms(h=(.10,.14,1.64),ax='S',e=(.3,.3,-1))),D_(SL,pitch=-16,**arms(h=(.17,.15,1.14),ax='S',e=(-.5,.3,-1))),lambda o,t:latm(o,t,.34))
M('latzug_einarmig','sa_latpd',34,D_(SL,pitch=-4,R=dict(h=(.10,-.16,1.66),ax=(1,0,0),e=(.2,-.5,-1)),L=arm('L',h=(.22,.17,.72),ax='P',fist=.4)),D_(SL,pitch=-8,R=dict(h=(.16,-.22,1.14),ax=(1,.3,0),e=(-.5,-.5,-1)),L=arm('L',h=(.22,.17,.72),ax='P',fist=.4)),lambda o,t:latm(o,t,'one'))
def eq(o,t):
    box((-.05,0,.34),(.62,.34,.09),PAD,bev=.03);cyl((-.2,0,.04),(-.2,0,.30),.035,FRAME);cyl((-.4,0,.04),(1.35,0,.04),.035,FRAME);box((.86,0,.30),(.05,.56,.34),FRAME,rig.rot([0,1,0],22));cablestack(1.25,0,1.5,.55);c=(o['hand.L']+o['hand.R'])/2;cable((1.2,0,.55),c+[.08,0,0]);[tube([c+[.10,0,0],o['hand.'+s]+np.array([0,0,z])],.011,STEEL) for s in'LR' for z in(-.05,.05)];handle(o,'L',.12);handle(o,'R',.12)
RW=legs(.78,.13,.30,k=(.3,.15,1),fd=(.35,0,1))
M('kabelrudern','cable_row cable_row_v',26,D_(dict(pel=(-.02,0,.49),pitch=14,nk=-4),RW,arms(h=(.66,.06,.80),ax='U')),D_(dict(pel=(-.02,0,.49),pitch=-4),RW,arms(h=(.20,.06,.74),ax='U',e=(-1,.35,-.4))),eq)
def eq(o,t): face();dbs(o)
M('rudern_brustauflage','row db_row_incline batwing_row',34,FACE(**arms(d=(.05,.08,-1),ax='N')),FACE(**arms(h=(.20,.28,.80),ax='N',e=(-.6,.5,1))),eq)
M('langhantelrudern','bb_row',32,D_(hi(-.26,.86,68),arms(h=(.17,.30,.50),ax='P')),D_(hi(-.26,.86,68),arms(h=(.06,.30,.86),ax='P',e=(-.5,.8,1))),bh)
M('langhantelrudern_untergriff','bb_row_sup',32,D_(hi(-.24,.87,60),arms(h=(.18,.22,.56),ax='S')),D_(hi(-.24,.87,60),arms(h=(.02,.22,.88),ax='S',e=(-.8,.3,.8))),bh)
M('kh_rudern_beidarmig','db_row_bilat',34,D_(hi(-.26,.86,70),arms(h=(.18,.20,.48),ax='N')),D_(hi(-.26,.86,70),arms(h=(.04,.26,.84),ax='N',e=(-.6,.4,1))),d2)
def eq(o,t): bench(-.36,.78,.44,.16);db(o,'R')
RB=dict(pel=(-.14,0,.83),pitch=78,nk=-22,lf=dict(f=(-.50,.14,.50),k=(1,0,-1),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(-.20,-.22,.08),k=(1,-.1,0)),L=dict(h=(.42,.17,.47),fd=(1,0,0),ax=(0,-1,0),e=(-.4,1,0)))
M('kh_rudern_einarmig','db_row',18,D_(RB,R=dict(h=(.34,-.20,.36),ax=(1,0,0))),D_(RB,tw=-8,R=dict(h=(.06,-.24,.80),ax=(1,0,0),e=(-.7,-.25,1))),eq)
def eq(o,t):
    z=1.02
    for g in(1,-1): cyl((0,.72*g,0),(0,.72*g,1.5),.03,FRAME);box((0,.72*g,.025),(.6,.08,.05),FRAME)
    cyl((0,-1.0,z),(0,1.0,z),.015)
def IR(a,**k): r=math.radians(a);an=np.array([.90,0,.10]);p=an+.905*np.array([-math.cos(r),0,math.sin(r)]);return D_(dict(pel=tuple(p),pitch=-(90-a),nk=6),dict(lf=dict(f=(.90,.08,.10),k=(0,0,1),fd=(.3,0,1)),rf=dict(f=(.90,-.08,.10),k=(0,0,1),fd=(.3,0,1))),k)
M('inverted_row','inv_row',34,IR(13,**arms(h=(0,.28,1.02),ax='P',e=(.2,1,-.5))),IR(32,**arms(h=(0,.28,1.02),ax='P',e=(.3,1,-.8))),eq)
def eq(o,t):
    from sp import rings
    rings(o['hand.L'],o['hand.R'],2.3,.26)
def RR(a,**k): r=math.radians(a);an=np.array([.95,0,.10]);p=an+.905*np.array([-math.cos(r),0,math.sin(r)]);return D_(dict(pel=tuple(p),pitch=-(90-a),nk=6),dict(lf=dict(f=(.95,.08,.10),k=(0,0,1),fd=(.3,0,1)),rf=dict(f=(.95,-.08,.10),k=(0,0,1),fd=(.3,0,1))),k)
M('ring_row','ring_row',36,RR(24,**arms(h=(-.08,.22,1.36),ax='N',e=(0,1,-.6))),RR(50,**arms(h=(-.14,.22,1.24),ax='N',e=(-.4,.5,-1))),eq)
def eqs(z,w):
    def eq(o,t): cablestack(1.10,0,2.15,z);c=(o['hand.L']+o['hand.R'])/2;cable((1.05,0,z),c);a=n_(o['hand.L']-o['hand.R']);cyl(c-a*w,c+a*w,.014,STEEL)
    return eq
PL=D_(dict(pel=(-.10,0,.93),pitch=26,nk=-10),legs(-.02,.12))
M('straight_arm_pulldown','sa_pd',24,D_(PL,arms(h=(.60,.20,1.60),ax='P',e=(0,1,0))),D_(PL,arms(h=(.24,.20,.80),ax='P',e=(-.2,1,0))),eqs(2.0,.32))
def eqt(o,t): cablestack(.62,0,2.15,1.98);c=(o['hand.L']+o['hand.R'])/2;cable((.56,0,1.98),c);a=n_(o['hand.L']-o['hand.R']);cyl(c-a*.24,c+a*.24,.014,STEEL)
TP=D_(dict(pel=(-.06,0,.94),pitch=10),legs(-.05,.12))
M('trizeps_pressdown','tri_pd tri_pd_bar',26,D_(TP,arms(h=(.27,.14,1.20),ax='P',e=(-.8,.2,-1))),D_(TP,arms(h=(.22,.14,.80),ax='P',e=(-1,.2,0))),eqt)
def eq(o,t): cablestack(-.95,0,2.15,.25);c=(o['hand.L']+o['hand.R'])/2;k=c+n_(np.array([-.95,0,.25])-c)*.14;cable((-.90,0,.25),k);[tube([k,o['hand.'+s]],.012,ROPE) for s in'LR']
TO=D_(dict(pel=(.02,0,.93),pitch=14,nk=-6),dict(lf=foot('L',.26,.1),rf=dict(f=(-.22,-.10,.11),k=(1,0,0),fd=(.9,0,-.35))))
M('trizeps_ueberkopf_kabel','tri_oh',18,D_(TO,arms(h=(-.18,.07,1.56),ax='U',e=(.5,.25,1))),D_(TO,arms(h=(.42,.08,1.92),ax=(-.6,0,1),e=(.3,.4,1))),eq)
def eq(o,t): c=(o['hand.L']+o['hand.R'])/2;dumbbell(c+np.array([0,0,-.03]),n_(c-(o['el.L']+o['el.R'])/2+[0,0,.0001]),.30,.07)
M('trizeps_ueberkopf_kh','db_oh_ext',32,D_(st(),arms(h=(-.20,.05,1.56),ax='B',e=(.3,.25,1))),D_(st(),arms(h=(.0,.05,2.0),ax='B',e=(.3,.4,1))),eq)
M('trizeps_kickback','db_kick',22,D_(hi(-.24,.88,66),arms(h=(.16,.20,.66),ax='N',e=(-1,.1,.7))),D_(hi(-.24,.88,66),arms(h=(-.30,.20,.98),ax='N',e=(-.2,.2,1))),d2)
# ---------- Curls
C0=lambda ax:arms(d=(.08,.10,-1),ax=ax);CU=lambda y,ax:arms(h=(.24,y,1.34),ax=ax,e=(-.25,.15,-1))
M('hammer_curl','hammer',38,D_(st(),C0('N')),D_(st(),CU(.22,(.2,0,1))),d2)
M('kh_curl','db_curl',42,D_(st(),C0('N')),D_(st(),CU(.24,'S')),d2)
M('langhantel_curl','bb_curl',42,D_(st(),arms(h=(.14,.22,.80),ax='S')),D_(st(),CU(.22,'S')),bh)
M('ez_curl','curl',42,D_(st(),arms(h=(.14,.17,.80),ax='S')),D_(st(),CU(.17,'S')),ez)
M('reverse_curl','rev_curl',42,D_(st(),arms(h=(.14,.20,.80),ax='P')),D_(st(),arms(h=(.28,.20,1.28),ax='P',e=(-.25,.15,-1))),bh)
def preach(o,t):
    box((-.16,0,.45),(.32,.32,.09),PAD,bev=.03);cyl((-.16,0,.04),(-.16,0,.42),.04,FRAME);pad((.16,0,.98),(.52,0,.66),.56);cyl((.30,0,.04),(.30,0,.80),.035,FRAME);cyl((-.35,0,.04),(.55,0,.04),.035,FRAME)
    for x in(-.33,.53): cyl((x,-.25,.03),(x,.25,.03),.03,FRAME)
PS=D_(dict(pel=(-.16,0,.56),pitch=20,nk=-4),dict(lf=dict(f=(.20,.30,.08),k=(1,.5,.5)),rf=dict(f=(.20,-.30,.08),k=(1,-.5,.5))))
PA,PB=dict(h=(.62,.17,.74),ax='S',e=(.2,.1,-1)),dict(h=(.43,.17,1.13),ax='S',e=(.4,.1,-1))
M('preacher_curl','preacher',34,D_(PS,arms(**PA)),D_(PS,arms(**PB)),lambda o,t:(preach(o,t),ezb(o)))
OFF=dict(L=arm('L',h=(.34,.16,.90),ax=(0,-1,0),e=(0,1,-.3),fist=.2))
M('preacher_curl_kh','preacher_db',34,D_(PS,OFF,R=arm('R',**PA)),D_(PS,OFF,R=arm('R',**PB)),lambda o,t:(preach(o,t),db(o,'R')))
# ---------- Stütz, Dips
M('liegestuetz','pushup',18,line(**puh(.47,.27)),line(sz=.235,**puh(.47,.27)))
M('diamant_liegestuetz','diamond',26,line(**arms(h=(.44,.06,.035),fd=(1,-.5,0),ax=(.4,-1,0),e=(-1,.6,.2))),line(sz=.235,**arms(h=(.44,.06,.035),fd=(1,-.5,0),ax=(.4,-1,0),e=(-1,.6,.2))))
def eqd(w):
    def eq(o,t):
        for g in(1,-1): cyl((-.35,.27*g,1.28),(.40,.27*g,1.28),.02,STEEL);cyl((.36,.27*g,0),(.36,.27*g,1.28),.03,FRAME);cyl((-.30,.27*g,0),(-.30,.27*g,1.28),.03,FRAME);cyl((-.45,.27*g,.03),(.55,.27*g,.03),.03,FRAME)
        cyl((.50,-.27,.03),(.50,.27,.03),.03,FRAME)
        if w: c=o['pel']+np.array([.08,0,-.40]);plate(c,(1,0,0),.17,.05);[tube([c+[0,0,.05],o['pel']+np.array([.12,.14*g,.02])],.006,STEEL) for g in(1,-1)]
    return eq
def DP(z,x,p): return D_(dict(pel=(x,0,z),pitch=p,nk=-p*.3),legs(x-.38,.08,z-.60,k=(1,.1,-.2),fd=(-.4,0,-1)),arms(h=(.05,.27,1.285),ax='N',e=(-1,.25,.1)))
M('dips','dip dip_neg',28,DP(1.40,0,8),DP(1.06,-.10,26),eqd(0));M('dips_gewicht','dip_w',28,DP(1.40,0,8),DP(1.06,-.10,26),eqd(1))
def eq(o,t):
    from sp import rings
    rings(o['hand.L'],o['hand.R'],2.45,.26)
M('ring_dips','dip_ring',28,DP(1.40,0,6),DP(1.06,-.10,24),eq)
M('plank','plank plank_rkc',14,plank())
M('side_plank','side_plank',12,D_(dict(pel=(0,0,.36),pitch=78,turn=-90,nk=0,L=dict(h=(.53,-.27,.045),fd=(0,-1,0),ax=(1,0,0),e=(0,0,-1),fist=.8),lf=dict(f=(-.86,0,.10),k=(0,-1,.1),fd=(-.25,-1,0)),rf=dict(f=(-.86,-.02,.20),k=(0,-1,.1),fd=(-.25,-1,0)),R=dict(h=(-.02,-.10,.56),ax=(1,0,0),fist=.5,e=(.3,0,1)))))
# ---------- Bauch
def eq(o,t): cablestack(.95,0,2.15,1.95);c=(o['hand.L']+o['hand.R'])/2;k=c+n_(np.array([.90,0,1.95])-c)*.14;cable((.90,0,1.95),k);[tube([k,o['hand.'+s]],.012,ROPE) for s in'LR']
KN=dict(lf=dict(f=(-.44,.12,.07),k=(1,0,-.9),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(-.44,-.12,.07),k=(1,0,-.9),fd=(-1,0,-.1),up=(0,0,-1)))
CC=arms(hc=(.30,.10,.16),ax='U',e=(.6,.5,-.8))
M('cable_crunch','crunch',20,D_(dict(pel=(-.08,0,.50),pitch=20,sp=0,nk=4),KN,CC),D_(dict(pel=(-.16,0,.47),pitch=50,sp=56,nk=16),KN,CC),eq)
HE=arms(hc=(.12,.16,.27),ax=(0,-.5,-1),e=(.1,1,.2),fist=.2)
M('crunch','floor_crunch',12,D_(SUP,BENT,HE,sp=0,nk=8),D_(SUP,BENT,arms(hc=(.20,.13,.26),ax=(0,-.5,-1),e=(.1,1,.2),fist=.2),sp=36,nk=14))
XC=arms(hc=(.32,-.08,-.10),ax=(0,-.6,1),e=(.2,1,-.8),fist=.2)
M('sit_up','situp_w_bw',12,D_(SUP,BENT,XC,sp=0,nk=8),D_(dict(pel=(0,0,.125),pitch=-26,sp=34,nk=10),BENT,XC))
M('sit_up_gewicht','situp_w',18,D_(SUP,BENT,XC,sp=0,nk=8),D_(dict(pel=(0,0,.125),pitch=-26,sp=34,nk=10),BENT,XC),lambda o,t:plate(o['chest']+o['Rc']@np.array([.06,0,.02]),o['Rc']@np.array([1.,0,0]),.16,.035))
def eqh(o,t): pullbar(0,2.30)
def HG(lg,sp=0,p=0,x=-.02,z=1.245): return D_(dict(pel=(x,0,z),pitch=p,sp=sp,nk=4),lg,arms(h=(0,.25,2.30),ax='P',e=(-.2,1,-.8)))
H0=legs(-.04,.07,.37,fd=(.35,0,-1))
M('hanging_leg_raise','hlr',16,HG(H0),HG(legs(.86,.07,1.34,k=(0,.1,1),fd=(.6,0,.8)),14,-14),eqh)
M('hanging_knee_raise','hlr_knee',16,HG(H0),HG(legs(.34,.08,1.04,k=(.5,.1,1),fd=(.6,0,-.7)),22,-16),eqh)
M('toes_to_bar','hlr_ttb',16,HG(H0),HG(legs(.20,.08,2.14,k=(-.5,.1,.5),fd=(-.7,0,.6)),30,-46,-.16,1.33),eqh)
def eq(o,t): c=(o['hand.L']+o['hand.R'])/2;plate(c,n_(o['hand.L']-o['hand.R']),.15,.035)
RT=D_(dict(pel=(0,0,.068),pitch=-34,sp=10,nk=10),legs(.62,.07,.28,k=(0,.1,1),fd=(.7,0,.6)))
M('russian_twist','russian_twist plate_twist',42,D_(RT,tw=38,hyaw=10,L=dict(h=(.02,.46,.34),ax=(.6,0,.6),e=(-.5,1,0)),R=dict(h=(.13,.25,.34),ax=(.6,0,.6),e=(.3,-.4,-1))),D_(RT,tw=-38,hyaw=-10,L=dict(h=(.13,-.25,.34),ax=(.6,0,.6),e=(.3,.4,-1)),R=dict(h=(.02,-.46,.34),ax=(.6,0,.6),e=(-.5,-1,0))),eq)
def eq(o,t): c=(o['hand.L']+o['hand.R'])/2;cyl(c-[0,.18,0],c+[0,.18,0],.014,STEEL);cyl(c-[0,.035,0],c+[0,.035,0],.10,DARK);ring(c+[0,.035,0],(0,1,0),.085,.008,FRAME);ring(c-[0,.035,0],(0,1,0),.085,.008,FRAME)
K2=dict(lf=dict(f=(-.42,.11,.07),k=(1,0,-1),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(-.42,-.11,.07),k=(1,0,-1),fd=(-1,0,-.1),up=(0,0,-1)))
M('ab_wheel','ab_wheel',14,D_(dict(pel=(-.04,0,.50),pitch=72,sp=22,nk=-6),K2,arms(h=(.42,.11,.11),ax='P')),D_(dict(pel=(.33,0,.36),pitch=82,sp=4,nk=-10),K2,arms(h=(1.28,.11,.11),ax='P')),eq)
M('seitbeugen','side_bend',74,D_(st(.13),sb=0,R=arm('R',d=(.02,.12,-1),ax='N'),L=dict(hc=(.24,.20,.24),ax=(0,-.5,-1),e=(0,1,.4),fist=.3)),D_(st(.13),sb=28,R=arm('R',d=(.02,.0,-1),ax='N'),L=dict(hc=(.24,.20,.24),ax=(0,-.5,-1),e=(0,1,.4),fist=.3)),lambda o,t:db(o,'R'))
M('v_up','v_up',8,D_(SUP,LONG,arms(d=(-1,.15,.08),ax='P',fist=0)),D_(dict(pel=(0,0,.13),pitch=-42,sp=30,nk=10),legs(.56,.07,.80,k=(0,.1,1),fd=(.2,0,1)),arms(h=(.44,.08,.86),ax='P',fist=0)))
# ---------- Tragen, Ganzkörper
WK=dict(pel=(0,0,.95),pitch=3,lf=dict(f=(.28,.09,.09),k=(1,0,0),fd=(1,0,.25)),rf=dict(f=(-.30,-.09,.15),k=(1,0,0),fd=(.8,0,-.6)))
M('farmer_carry','farmer',36,D_(WK,DBH),None,d2)
def eq(o,t): kettlebell(o['hand.R'],ax=(1,0,0))
M('suitcase_carry','carry',36,D_(WK,L=arm('L',d=(.10,.35,-1),ax='N',fist=.4),R=arm('R',d=(.02,.14,-1),ax='N')),None,eq)
def eq(o,t): plybox(.34,.94,.50)
M('box_jump','box box_jump_over',14,D_(dict(pel=(-.24,0,.66),pitch=44,nk=-16),legs(-.04,.13),arms(d=(-.75,.2,-.75),ax='N',fist=.4)),D_(dict(pel=(.42,0,.98),pitch=36,nk=-12),legs(.64,.13,.58),arms(h=(1.0,.18,1.24),ax='U',e=(0,1,-.5),fist=.4)),eq)
M('burpee','burpee hand_release_burpee',12,line(sz=.20,**puh(.47,.27)),D_(dict(pel=(.20,0,1.24),pitch=0),legs(.12,.10,.38,fd=(.5,0,-1)),arms(d=(.05,.12,1),ax='N',fist=.2)))
HC=D_(hi(-.18,.89,40),arms(h=(.16,.24,.66),ax='P'));CT=D_(dict(pel=(-.10,0,.82),pitch=10),legs(0,.18,out=14),RACK)
M('hang_power_clean','hang_clean',36,HC,CT,bcl)
M('power_clean','power_clean',36,D_(dict(pel=(-.27,0,.60),pitch=56,nk=-20),legs(0,.13),arms(h=(.13,.25,.235),ax='P')),CT,bcl)
def eq(o,t):
    x0=.0;cyl((-1.0,0,.20),(.95,0,.30),.035,STEEL);sx=o['pel'][0];box((sx,0,.20+(sx+1.0)*.051+.06),(.28,.30,.05),PAD,bev=.02);cyl((-.95,-.22,.03),(-.95,.22,.03),.03,FRAME);cyl((-.95,0,.03),(-.95,0,.20),.025,FRAME);cyl((1.15,-.06,.44),(1.15,.06,.44),.27,DARK);ring((1.15,-.065,.44),(0,1,0),.22,.008,STEEL);cyl((.95,0,.03),(1.0,0,.36),.03,FRAME);cyl((.98,-.25,.03),(.98,.25,.03),.03,FRAME);box((.72,0,.34),(.05,.40,.26),FRAME,rig.rot([0,1,0],32));c=(o['hand.L']+o['hand.R'])/2;cable((1.0,0,.56),c);cyl(c-[0,.22,0],c+[0,.22,0],.015,DARK)
RE=dict(lf=dict(f=(.64,.10,.38),k=(.2,.1,1),fd=(.55,0,.85)),rf=dict(f=(.64,-.10,.38),k=(.2,-.1,1),fd=(.55,0,.85)))
M('rudergeraet','row_erg row_erg_steady',14,D_(dict(pel=(.14,0,.445),pitch=26,nk=-8),RE,arms(h=(.76,.17,.72),ax='P')),D_(dict(pel=(-.20,0,.43),pitch=-20,nk=8),RE,arms(h=(.02,.17,.72),ax='P',e=(-1,.6,-.2))),eq)
def eq(o,t):
    hx=(o['hand.L'][0]+o['hand.R'][0])/2;box((hx+.42,0,.05),(.95,.55,.05),FRAME)
    for y in(-.20,.20): cyl((hx,y,.06),(hx,y,1.08),.024,STEEL)
    cyl((hx+.50,0,.06),(hx+.50,0,.5),.022,STEEL);[cyl((hx+.50,0,.09+i*.06),(hx+.50,0,.14+i*.06),.21,DARK) for i in range(3)]
SP=lambda a,b:D_(dict(pel=(-.34,0,.72),pitch=62,nk=-22),dict(lf=a,rf=b),arms(h=(.42,.20,.92),ax='U',e=(-.5,1,-.5)))
fF=lambda y:dict(f=(-.22,y,.13),k=(1,0,0),fd=(.85,0,-.5));fB=lambda y:dict(f=(-.98,y,.18),k=(1,0,-.1),fd=(.55,0,-.85))
M('sled_push','sled_push sled_sprint',16,SP(fF(.10),fB(-.10)),SP(fB(.10),fF(-.10)),eq)
def eq(o,t):
    cyl((.72,-.05,.42),(.72,.05,.42),.34,DARK);ring((.72,-.055,.42),(0,1,0),.30,.010,STEEL);ring((.72,-.055,.42),(0,1,0),.16,.008,STEEL);cyl((.72,0,.42),(.05,0,.36),.03,FRAME);cyl((-.15,0,.30),(-.12,0,.80),.03,FRAME);box((-.12,0,.845),(.26,.20,.08),PAD,bev=.035);cyl((-.15,0,.30),(.10,0,.32),.03,FRAME)
    for x in(-.35,.95): cyl((x,-.28,.03),(x,.28,.03),.03,FRAME)
    cyl((-.35,0,.03),(.95,0,.03),.03,FRAME);cyl((-.15,0,.03),(-.15,0,.30),.03,FRAME);cyl((.72,0,.03),(.72,0,.40),.02,FRAME);cyl((.10,-.05,.32),(.10,.05,.32),.10,STEEL)
    for s in'LR': f=o['an.'+s]+np.array([.06,0,-.06]);cyl((.10,f[1]*.6,.32),(f[0],f[1]*.6,f[2]),.014,STEEL);box(f+[0,0,-.01],(.12,.10,.025),FRAME,bev=.006);h=o['hand.'+s];g=1 if s=='L' else -1;cyl(h,(.30,.20*g,.40),.018,STEEL);handle(o,s,.14)
def AB_(l,r,hl,hr): return D_(dict(pel=(-.10,0,.965),pitch=14,nk=-4),dict(lf=dict(f=l,k=(1,.08,.3),fd=(1,0,-.1)),rf=dict(f=r,k=(1,-.08,.3),fd=(1,0,-.1)),L=dict(h=hl,ax=(0,-1,.2),e=(-.4,1,-.6)),R=dict(h=hr,ax=(0,1,.2),e=(-.4,-1,-.6))))
M('air_bike','bike_int_assault steady_air_bike',20,AB_((.10,.12,.58),(.0,-.12,.22),(.52,.24,1.34),(.32,-.24,1.28)),AB_((.0,.12,.22),(.10,-.12,.58),(.32,.24,1.28),(.52,-.24,1.34)),eq)
# ---------- Kabel Brust
def eq(o,t): [ (cablestack(-.15,1.25*g,2.1,1.65),cable((-.15,1.20*g,1.65),o['hand.'+s]),handle(o,s)) for g,s in((1,'L'),(-1,'R'))]
CF=D_(dict(pel=(0,0,.94),pitch=12,nk=-4),dict(lf=foot('L',.20,.1),rf=dict(f=(-.20,-.10,.10),k=(1,0,0),fd=(.95,0,-.3))))
M('cable_fly','cable_fly cable_fly_high',64,D_(CF,arms(h=(.10,.66,1.40),ax='N',e=(-.3,.4,.2))),D_(CF,arms(h=(.54,.06,1.04),ax='U',e=(-.1,1,.3))),eq)
# ---------- Varianten: im Wechsel, sitzend, aufrecht, vorgeneigt
def ALT(name,id,az,base,lo,hi_,eq): M(name,id,az,D_(base,L=arm('L',**hi_),R=arm('R',**lo)),D_(base,L=arm('L',**lo),R=arm('R',**hi_)),eq)
ALT('kh_curl_wechsel','db_curl_alt',42,st(),dict(d=(.08,.10,-1),ax='N'),dict(h=(.24,.24,1.34),ax='S',e=(-.25,.15,-1)),d2)
ALT('schulterdruecken_kh_wechsel','db_ohp_alt',42,st(),dict(h=(.06,.36,1.54),ax='P',e=(.1,.6,-1)),dict(d=(.02,.08,1),ax='P'),d2)
ALT('frontheben_wechsel','front_raise_alt',34,st(),dict(d=(.14,.08,-1),ax='P'),dict(d=(1,.10,.02),ax='P'),d2)
ALT('schraegbank_curl_wechsel','incline_curl_alt',30,INC(),dict(d=(.02,.14,-1),ax='N',e=(-1,.1,0)),dict(h=(-.02,.27,.86),ax='S',e=(-.5,.1,-1)),lambda o,t:(inc(),dbs(o)))
def eq(o,t): seat();c=(o['hand.L']+o['hand.R'])/2;dumbbell(c+np.array([0,0,-.03]),n_(c-(o['el.L']+o['el.R'])/2+[0,0,.0001]),.30,.07)
M('trizeps_ueberkopf_kh_sitzend','db_oh_ext_seated',36,D_(SE,arms(h=(-.20,.05,1.20),ax='B',e=(.3,.25,1))),D_(SE,arms(h=(-.02,.05,1.64),ax='B',e=(.3,.4,1))),eq)
M('dips_aufrecht','dip_triceps',28,DP(1.40,0,2),DP(1.07,-.02,8),eqd(0))
M('dips_vorgeneigt','dip_chest',28,DP(1.39,-.05,18),DP(1.08,-.18,42),eqd(0))
M('chin_up_gewicht','chinup_w',34,hg(1.245,0,-.02,**PU(.17,'S',(.3,.3,-1))),hg(1.66,-14,-.12,**PU(.17,'S',(.4,.3,-1))),eqp(1))
