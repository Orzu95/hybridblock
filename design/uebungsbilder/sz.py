from poses import *
O=sc_
# ---------- Foam Rolling (Körper rollt über die Rolle, Hände und Füße bleiben stehen)
FO=dict(stand=0,boden=0)
def FR(name,ids,az,P,rol,d=(.14,0,0),mit=''): # mit: Beine, die gestreckt mitgleiten
    def sh(u):
        q=dict(P);p=q['pel'];q['pel']=(p[0]+d[0]*u,p[1]+d[1]*u,p[2])
        for s in mit.split(): f=q[s]['f'];q[s]=dict(q[s],f=(f[0]+d[0]*u,f[1]+d[1]*u,f[2]))
        return q
    M(name,ids,az,sh(-.5),sh(.5),lambda o,t:rol((t-.5)*d[0]/2,(t-.5)*d[1]/2),opt=FO)
FR('foam_adduktoren','adductor_foam_rolling',38,D_(pro_(),dict(pel=(0,0,.235),pitch=82,sp=-12,nk=-20),elb(.36),dict(lf=dict(f=(-.87,.08,.10),fd=(-1,0,-.2),up=(0,0,-1)),rf=dict(f=(-.20,-.84,.13),k=(1,-.55,.1),fd=(-.2,-1,-.1)))),lambda x,y:roller((.15+x,-.27+y,.075),(1,.25,0),.60),d=(.02,.11,0),mit='lf')
FR('foam_lat','lat_foam_rolling',14,dict(pel=(0,0,.19),pitch=82,turn=-90,nk=0,sb=4,L=arm('L',d=(1,0,-.02),ax=(0,-1,0),fist=.2),R=dict(h=(.40,-.44,.04),fd=(.3,-1,0),ax=(1,0,0),e=(0,-.3,1)),lf=dict(f=(-.86,0,.09),k=(.2,-1,0),fd=(-.2,-1,0)),rf=dict(f=(-.32,-.46,.08),k=(.3,-1,1),fd=(.2,-1,0))),lambda x,y:roller((.37+x,-.05,.075),(0,1,0),.60),d=(.13,0,0),mit='lf')
FR('foam_beinbeuger','hamstring_foam_rolling',18,D_(sup(.215),dict(pitch=-63,sp=8,nk=14),arms(h=(-.42,.26,.035),fd=(-1,.3,0),ax='S',e=(-1,.3,0)),dict(lf=dict(f=(.87,.09,.17),k=(0,0,1),fd=(.3,0,1)),rf=dict(f=(.87,-.09,.17),k=(0,0,1),fd=(.3,0,1)))),lambda x,y:roller((.34+x,0,.073),L=.75),mit='lf rf')
FR('foam_hueftbeuger','hip_flexor_foam_rolling',26,D_(pro_(),dict(pel=(0,0,.245),pitch=84,sp=-12,nk=-22),elb(.38),dict(lf=dict(f=(-.87,.10,.10),fd=(-1,0,-.2),up=(0,0,-1)),rf=dict(f=(-.87,-.10,.10),fd=(-1,0,-.2),up=(0,0,-1)))),lambda x,y:roller((-.07+x,0,.075),L=.85),d=(.12,0,0),mit='lf rf')
FB=lambda d_,e:D_(sup(.212),dict(pitch=-90,nk=4),arms(d=d_,ax=(-1,0,0),e=e,fist=.1),legs(.48,.15,.08,k=(0,.1,1),fd=(1,0,0)))
M('foam_brust','pec_foam_rolling',44,FB((-.12,.25,1),(0,1,-.2)),FB((-.25,1,-.16),(0,0,-1)),lambda o,t:roller((-.33,0,.075),(1,0,0),.95),opt=FO)
def f(s):
    o=fig(sup(.13),pitch=-70 if s else -62,sp=-44 if s else -4,nk=0 if s else 10,**arms(h=(-.60 if s else -.50,.09,.34 if s else .62),ax='D',e=(-.3,1,.2),fist=.4),**BENT);roller((-.33,0,.075),L=.6)
O('bws_rolle','tspine_roller',14,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Mobilität
def f(s):
    o=fig(pel=(-.04-.34*s,0,.50-.17*s),pitch=82-4*s,sp=0,nk=-10,**puh(.44,.17),lf=dict(f=(.0-.0*s,.86,.08),k=(1,.3,1),fd=(1,.15,0)),rf=dict(f=(-.44,-.12,.07),k=(1,0,-.6),fd=(-1,0,-.1),up=(0,0,-1)))
O('adductor_rock','adductor_rock_back',30,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    q=dict(k=(0,0,1)) if 0 else {}
    o=fig(pel=(0,0,.955),**dict(L=arm('L',d=(.1,.35,-1),ax='N'),R=dict(h=(.28,-.42,1.02),ax=(1,0,0))),rf=foot('R',0),lf=dict(f=(.30,.16,.52),k=(1,.15,.2),fd=(.6,0,-.8)) if not s else dict(f=(-.38,.42,.60),k=(-.1,1,0),fd=(-.3,.5,-.8)))
    cyl((.28,-.46,0),(.28,-.46,1.04),.02,FRAME);cyl((.18,-.46,1.03),(.40,-.46,1.03),.02,FRAME)
O('hip_cars','hip_cars',42,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Sprünge, Laufen
JA=arms(d=(-.75,.25,-.75),ax='N');JO=arms(d=(.35,.15,1),ax='N')
def drop(s):
    plybox(-.95,-.28,.45)
    if s==0: return fig(stand(-.42,1.40),**legs(-.38,z=.53)) if 0 else fig(pel=(-.42,0,1.405),**legs(-.37,z=.53),**arms(d=(.1,.2,-1),ax='N'))
    if s==1: return fig(pel=(.24,0,.68),pitch=36,nk=-14,**legs(.48,.15,out=10),**arms(d=(-.6,.25,-.8),ax='N'))
    if s==2: return fig(pel=(.55,0,1.28),pitch=4,**legs(.50,.10,.42,fd=(.5,0,-1)),**JO)
    if s==3: return fig(pel=(.85,0,1.02),pitch=26,nk=-10,**legs(.50,.11,.36,k=(1,.1,.4),fd=(.3,0,-1)),**arms(d=(1,.2,.6),ax='N'))
    for y in(-.42,.42): cyl((.95,y,0),(.95,y,.42),.018,FRAME);box((.95,y,.015),(.4,.05,.03),FRAME)
    cyl((.95,-.42,.42),(.95,.42,.42),.016,BAND);return fig(pel=(.92,0,1.18),pitch=30,nk=-10,**legs(1.05,.11,.62,k=(1,.1,.8),fd=(.8,0,-.6)),**arms(d=(1,.25,.2),ax='N'))
O('altitude_drop','altitude_drop',18,lambda:drop(0),lambda:drop(1))
O('tiefsprung_hoch','depth_broad_vert',18,lambda:drop(0),lambda:drop(2))
O('tiefsprung_weit','depth_broad',18,lambda:drop(0),lambda:drop(3))
O('tiefsprung_huerde','hurdle_jump',18,lambda:drop(0),lambda:drop(4))
def load(x=0): return fig(pel=(x-.20,0,.66),pitch=46,nk=-18,**legs(x,.13),**JA)
O('broad_jump','broad broad_cont',10,lambda:load(-.5),lambda:fig(pel=(.45,0,.98),pitch=34,nk=-14,**legs(.72,.12,.52,k=(1,.1,.8),fd=(.9,0,.2)),**arms(d=(1,.2,.35),ax='N')))
O('burpee_broad','burpee_broad_jump',12,lambda:fig(line(-1.1,.25),**puh(.18)),lambda:fig(pel=(.45,0,.98),pitch=34,nk=-14,**legs(.72,.12,.52,k=(1,.1,.8),fd=(.9,0,.2)),**arms(d=(1,.2,.35),ax='N')))
O('pogo','pogo_jumps iso_jumps',26,lambda:fig(pel=(0,0,.90),**legs(0,.08),**arms(d=(.25,.35,-1),ax='N')),lambda:fig(pel=(0,0,1.10),**legs(-.01,.08,.225,fd=(.55,0,-.9)),**arms(d=(.25,.35,-1),ax='N')))
def run(x=0,z=1.02,lead='L',p=10,ld=(.40,.50),tr=(-.62,.42),j=0,kn=.55,lk=None):
    l=dict(f=(x+ld[0],.09,ld[1]+j),k=(1,0,.5),fd=(1,0,-.1));t=dict(f=(x+tr[0],-.09,tr[1]+j),k=(1,0,-.6),fd=(.3,0,-1))
    a=dict(L=arm('L',h=(x-.30,.30,1.12+j),ax=(.4,0,1),e=(-1,.3,.2)),R=arm('R',h=(x+.34,.20,1.36+j),ax=(-.3,0,1),e=(-.3,.3,-1)))
    return dict(pel=(x,0,z+j),pitch=p,tw=-10,lf=l,rf=t,**a)
O('sprunglauf','bound',8,lambda:fig(run(-.1,.95,p=16),lf=dict(f=(.16,.09,.44),k=(1,0,.3),fd=(.6,0,-.8)),rf=dict(f=(-.52,-.08,.19),fd=(.55,0,-.85))),lambda:fig(run(.35,1.16,p=8),lf=dict(f=(.74,.09,.72),k=(1,0,.5),fd=(1,0,-.2)),rf=dict(f=(-.28,-.09,.66),k=(1,0,-.5),fd=(-.3,0,-1))))
O('dreisprung','triple_jump',8,lambda:load(-.4),lambda:fig(run(.35,1.14,p=12),lf=dict(f=(1.0,.09,.62),k=(.6,0,1),fd=(1,0,.2)),rf=dict(f=(-.36,-.09,.62),k=(1,0,-.5),fd=(-.3,0,-1))))
O('skip_hoehe','skip_for_height',12,lambda:fig(run(-.05,.95,p=8),lf=dict(f=(.18,.09,.42),k=(1,0,.3),fd=(.6,0,-.8)),rf=dict(f=(-.10,-.08,.10))),lambda:fig(pel=(0,0,1.24),pitch=0,lf=dict(f=(.26,.09,.82),k=(1,0,.5),fd=(.9,0,-.3)),rf=dict(f=(-.06,-.08,.36),fd=(.4,0,-1)),L=arm('L',d=(-.5,.25,-1),ax='N'),R=arm('R',d=(.35,.12,1),ax='N')))
O('anlauf_sprung','jump_appr',12,lambda:fig(pel=(-.28,0,.78),pitch=20,lf=dict(f=(.14,.10,.08),k=(1,0,0)),rf=dict(f=(-.70,-.10,.17),fd=(.6,0,-.8)),**arms(d=(-1,.25,-.45),ax='N')),lambda:fig(pel=(.05,0,1.28),pitch=-4,**legs(-.08,.09,.42,fd=(.4,0,-1)),**JO))
O('prime_times','prime_times',6,lambda:fig(pel=(0,0,1.0),pitch=-6,lf=dict(f=(.62,.09,.38),k=(0,0,1),fd=(.6,0,.9)),rf=dict(f=(-.16,-.09,.135),fd=(.7,0,-.7)),L=arm('L',h=(-.28,.30,1.18),ax=(.4,0,1)),R=arm('R',h=(.34,.20,1.38),ax=(-.3,0,1))),lambda:fig(pel=(0,0,1.0),pitch=-6,rf=dict(f=(.62,-.09,.38),k=(0,0,1),fd=(.6,0,.9)),lf=dict(f=(-.16,.09,.135),fd=(.7,0,-.7)),R=arm('R',h=(-.28,.30,1.18),ax=(.4,0,1)),L=arm('L',h=(.34,.20,1.38),ax=(-.3,0,1))))
O('tuck_jump_einbeinig','single_leg_tuck_jump',22,lambda:fig(pel=(-.10,0,.80),pitch=24,nk=-8,lf=foot('L',0,.04),rf=dict(f=(-.34,-.11,.42),k=(1,0,-.3),fd=(-.3,0,-1)),**arms(d=(-.6,.25,-.85),ax='N')),lambda:fig(pel=(0,0,1.28),pitch=16,lf=dict(f=(.30,.07,1.0),k=(1,0,1),fd=(.9,0,-.4)),rf=dict(f=(.10,-.11,.78),k=(1,0,.2),fd=(.5,0,-1)),**arms(h=(.44,.18,1.42),ax='U')))
def f(s):
    plybox(.30,.92,.50)
    if s==0: return fig(pel=(-.20,0,.72),pitch=38,nk=-14,lf=foot('L',-.06,.03),rf=dict(f=(-.44,-.11,.34),k=(1,0,-.3),fd=(-.3,0,-1)),**JA)
    return fig(pel=(.44,0,1.12),pitch=40,nk=-14,lf=foot('L',.60,.03,.58),rf=dict(f=(.16,-.12,.80),k=(1,0,-.1),fd=(-.2,0,-1)),**arms(h=(.92,.20,1.36),ax='U'))
O('box_jump_einbeinig','box_sl',16,lambda f=f:f(0),lambda f=f:f(1))
def f(s,w=0):
    plybox(.10,.62,.40);H=arms(d=(.02,.14,-1),ax='N')
    if s==0: o=fig(pel=(-.06,0,.86),pitch=16,lf=foot('L',.32,.10,.48),rf=foot('R',-.16,.10),**(H if w else arms(d=(-.5,.25,-.9),ax='N')))
    else: o=fig(pel=(.24,0,1.52),pitch=2,lf=dict(f=(.24,.09,.66),fd=(.5,0,-1)),rf=dict(f=(.16,-.10,.68),fd=(.4,0,-1)),**(H if w else JO))
    if w: dbs(o)
O('stepup_jump','step_up_jump',16,lambda f=f:f(0),lambda f=f:f(1))
O('stepup_jump_kh','single_leg_dumbbell_step_u',16,lambda f=f:f(0,1),lambda f=f:f(1,1))
O('kneeling_jump','kneeling_jump',14,lambda:fig(pel=(-.06,0,.50),pitch=18,**arms(d=(-.7,.25,-.7),ax='N'),lf=dict(f=(-.44,.13,.07),k=(1,0,-.9),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(-.44,-.13,.07),k=(1,0,-.9),fd=(-1,0,-.1),up=(0,0,-1))),lambda:fig(squat(.40,-.22,40,.17),**arms(h=(.40,.14,.78),ax='U',e=(-.3,.5,-1))))
O('richtungswechsel','change_of_direction',62,lambda:fig(run(0,.98,p=14)),lambda:fig(pel=(-.05,.18,.68),pitch=34,sb=10,nk=-10,rf=dict(f=(.05,-.52,.085),k=(1,-.25,0),fd=(1,.15,0)),lf=dict(f=(.08,.42,.08),k=(1,.4,0),fd=(1,.5,0)),L=arm('L',h=(.38,.50,.92),ax='U'),R=arm('R',h=(.30,.28,.78),ax='U')))
def f(s):
    g=1 if s else -1
    o=fig(pel=(0,g*.12,.74),pitch=18,tw=-g*18,lf=dict(f=(.10 if s else -.30,.56 if s else .10,.08 if s else .15),k=(1,.3,0),fd=(1,.2,0) if s else (.7,0,-.7)),rf=dict(f=(-.30 if s else .10,-.10 if s else -.56,.15 if s else .08),k=(1,-.3,0),fd=(.7,0,-.7) if s else (1,-.2,0)),L=dict(h=(.40,-g*.10+.17,1.12),ax=(0,0,1),e=(-.3,1,-.5)),R=dict(h=(.40,-g*.10-.17,1.12),ax=(0,0,1),e=(-.3,-1,-.5)));plate((o['hand.L']+o['hand.R'])/2,(1,0,0),.16,.03)
O('euro_step','euro_step_drill_with_plate',68,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Stütz
O('body_saw','body_saw',6,lambda:fig(plank()),lambda:fig(line(-1.02,.33),**elb(.47)))
O('army_crawl','army_plank_crawl',20,lambda:fig(line(-.84,.30),L=elb(.60)['L'],R=elb(.30)['R'],rf=dict(f=(-.56,-.16,.12),k=(.5,-1,0),**TOE)),lambda:fig(line(-.72,.30),L=elb(.42)['L'],R=elb(.72)['R'],lf=dict(f=(-.44,.16,.12),k=(.5,1,0),**TOE)))
O('davinci','davinci',22,lambda:fig(line(),PUH),lambda:fig(line(),PUH,L=arm('L',d=(1,.1,.22),ax='U')))
def slid(x,y=0): box((x,y,.008),(.20,.16,.014),FRAME,bev=.004)
def f(s,r=0):
    z=.0
    if s==0: o=fig(line(-.84,.62,.14),PUH);fx=-.84
    else: o=fig(pel=(.03,0,.92),pitch=138,nk=10,**puh(.44),lf=dict(f=(-.38,.09,.14),k=(1,0,0),**TOE),rf=dict(f=(-.38,-.09,.14),k=(1,0,0),**TOE));fx=-.38
    if r: box((fx,0,.055),(.24,.30,.05),PAD);cyl((-1.3,0,.018),(.0,0,.018),.022,STEEL)
    else: slid(fx+.02,.09);slid(fx+.02,-.09)
O('slider_pike','slider_pike',6,lambda f=f:f(0),lambda f=f:f(1))
O('rower_pike','rower_pike_up',6,lambda f=f:f(0,1),lambda f=f:f(1,1))
def f(s):
    o=fig(line(y=.05 if not s else .16),**(arms(h=(.47,.14,.035),**FLAT,e=(-1,.6,.2)) if not s else arms(h=(.47,.34,.035),**FLAT,e=(-1,.6,.2))))
O('plank_walk','lateral_plank_walk',58,lambda f=f:f(0),lambda f=f:f(1))
TAP=dict(h=(.40,.24,.50),ax=(.3,0,1),e=(.2,-1,-.4),fist=.1)
O('schultertippen','plank_tap',24,lambda:fig(line(y=.18),PUH),lambda:fig(line(y=.18),PUH,R=TAP))
O('schultertippen_pushup','shoulder_tap_push_up',24,lambda:fig(line(sz=.24,y=.18),PUH),lambda:fig(line(y=.18),PUH,R=TAP))
def f(s):
    post(1.25,-.2,.9);o=fig(plank(),R=arm('R',h=(.86,.16,.30),ax='N',e=(-1,.2,.2)) if not s else arm('R',h=(.42,.24,.27),ax='N',e=(-1,.25,.6)));band((1.25,-.2,.30),o['hand.R']);handle(o,'R')
O('plank_bandzug','plank_band_pull',18,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    ball((.60,0,.30),.30,FRAME);x=.52+.14*s
    o=fig(line(-.86,.80,.125),**arms(h=(x+.22,.10,.63),ax=(0,-.5,1),e=(-.1,.2,-1),fist=.9))
O('stir_pot','stir_pot',14,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    for y in(-.30,.30): box((.47,y,.07),(.34,.26,.14),FRAME)
    if not s: o=fig(line(sz=.66),**arms(h=(.47,.30,.175),**FLAT,e=(-1,.6,.2)))
    else: o=fig(line(sz=.24),**arms(h=(.47,.13,.035),**FLAT,e=(-1,.35,.3)))
O('fall_liegestuetz','drop_pushup depth_pushup',30,lambda f=f:f(0),lambda f=f:f(1))
O('t_liegestuetz','hand_release_t_push_up',50,lambda:fig(pro_(.12),lf=dict(f=(-.87,.09,.12),**TOE),rf=dict(f=(-.87,-.09,.12),**TOE),**arms(d=(.05,1,.03),ax='N',fist=0)),lambda:fig(line(),PUH))
def f(s):
    o=fig(line(sz=.615 if not s else .26),L=puh()['L'],R=puh()['R'] if not s else dict(h=(.98,-.20,.055),fd=(1,0,0),ax=(0,1,0),e=(0,0,1)));x=(.47 if not s else .98);slid(x-.02,-.24 if not s else -.20)
O('rollout_liegestuetz','single_arm_rollout_push_up',24,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    post(-1.15,-.0,.02) if 0 else None
    if not s: o=fig(line(-.86,.24,.34),PUH,lf=dict(f=(-.86,.07,.34),fd=(-1,0,-.2),up=(0,0,-1)),rf=dict(f=(-.86,-.07,.34),fd=(-1,0,-.2),up=(0,0,-1)));fx=-.92
    else: o=fig(pel=(-.0,0,.62),pitch=82,sp=12,nk=-10,**PUH,lf=dict(f=(-.14,.07,.34),k=(1,0,-.2),fd=(-1,0,-.3),up=(0,0,-1)),rf=dict(f=(-.14,-.07,.34),k=(1,0,-.2),fd=(-1,0,-.3),up=(0,0,-1)));fx=-.22
    for s_ in(-1,1): tube([(-.60,0,1.75),(fx,s_*.07,.42),(fx-.05,s_*.12,.30),(fx-.05,s_*.02,.30),(fx,s_*.07,.42)],.009,BAND)
O('atomic_pushup','atomic_push_up',10,lambda f=f:f(0),lambda f=f:f(1))
def f():
    bench(-.80,-.36,.42);o=fig(sup(.54),**arms(h=(.02,.20,.72),ax='P',fist=.3),lf=dict(f=(.885,.09,.50),k=(0,0,1),fd=(.2,0,1)),rf=dict(f=(.885,-.09,.50),k=(0,0,1),fd=(.2,0,1)))
    bench(.70,1.14,.42)
O('chinese_plank','chinese_plank',16,f)
# Seitstütz (linke Seite unten, Blick zur Kamera)
SPE=dict(h=(.53,-.27,.045),fd=(0,-1,0),ax=(1,0,0),e=(0,0,-1),fist=.8)
def side(z=.36,**k): return dict(pel=(0,0,z),pitch=78,turn=-90,nk=0,L=SPE,lf=dict(f=(-.86,0,.10),k=(0,-1,.1),fd=(-.25,-1,0)),rf=dict(f=(-.86,-.02,.20),k=(0,-1,.1),fd=(-.25,-1,0)),**k)
def f(s,b):
    K=dict(lf=dict(f=(-.42,.38,.07),k=(-.9,-1,0),fd=(-.4,1,0)),rf=dict(f=(-.42,.38,.16),k=(-.9,-1,0),fd=(-.4,1,0)))
    if s: K=dict(lf=dict(f=(-.46,.30,.07),k=(-1,-.3,-.35),fd=(-.4,1,0)),rf=dict(f=(-.44,.22,.20),k=(-.7,-.5,1),fd=(-.4,1,0)))
    o=fig(side(.16 if not s else .36),K,pitch=70 if not s else 74,R=dict(h=(-.02,-.12,.34 if not s else .55),ax=(1,0,0),fist=.6,e=(.3,0,1)))
    if b:
        a=(o['kn.L']*.75+o['hip.L']*.25);c=(o['kn.R']*.75+o['hip.R']*.25);y=np.array([0,.07,0]);z=np.array([0,0,.075]);tube([a-z+y,a-z-y,c+z-y,c+z+y],.014,BAND,True)
O('clamshell_seitstuetz','clamshell_side_plank',16,lambda f=f:f(0,0),lambda f=f:f(1,0))
O('clamshell_seitstuetz_band','banded_clamshell_side_plan',16,lambda f=f:f(0,1),lambda f=f:f(1,1))
def f(s):
    post(.30,-1.15,1.0);o=fig(side(),R=dict(h=(.46,-.62,.56),ax=(1,0,0)) if not s else dict(h=(.28,-.10,.72),ax=(1,0,0),e=(-.3,1,.5)));band((.30,-1.15,.55),o['hand.R']);handle(o,'R')
O('seitstuetz_band','side_plank_band_pull',-32,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    o=fig(side(),R=dict(h=(.46,-.46,.24),ax=(1,0,0)) if not s else dict(h=(.46,-.02,1.17),ax=(1,0,0)));db(o,'R')
O('powell_raise','side_plank_powell_raise',10,lambda f=f:f(0),lambda f=f:f(1))
O('side_v_up','side_v_up',6,lambda:fig(pel=(0,0,.14),pitch=90,turn=-90,L=dict(h=(.34,-.52,.03),fd=(.2,-1,0),ax=(1,0,0)),R=dict(h=(.62,.05,.36),ax=(0,0,-1),e=(.5,0,1),fist=.3),lf=dict(f=(-.885,0,.09),k=(0,-1,0),fd=(-.5,-1,0)),rf=dict(f=(-.885,0,.20),k=(0,-1,0),fd=(-.5,-1,0))),lambda:fig(pel=(0,0,.15),pitch=68,turn=-90,sb=-26,L=dict(h=(.34,-.52,.03),fd=(.2,-1,0),ax=(1,0,0)),R=dict(h=(.34,.05,.74),ax=(0,0,-1),e=(.2,0,1),fist=.3),lf=dict(f=(-.72,0,.58),k=(0,-1,0),fd=(-.5,-1,.3)),rf=dict(f=(-.67,0,.68),k=(0,-1,0),fd=(-.5,-1,.3))))
# ---------- Bauchlage
BL=dict(lf=dict(f=(-.885,.09,.11),fd=(-1,0,-.25),up=(0,0,-1)),rf=dict(f=(-.885,-.09,.11),fd=(-1,0,-.25),up=(0,0,-1)))
def bl(sp=-20,**k): return fig(pro_(),sp=sp,**k)
O('blackburns','blackburns',42,lambda:bl(**arms(d=(1,.55,.12),ax='U',fist=0)),lambda:bl(**arms(d=(-.95,.45,.16),ax='U',fist=0)))
O('snow_angels','prone_snow_angels',42,lambda:bl(**arms(d=(-1,.28,.12),ax='P',fist=0)),lambda:bl(**arms(d=(1,.28,.12),ax='P',fist=0)))
def f(s):
    o=bl(**(arms(d=(1,.38,.14),ax='P') if not s else arms(h=(.50,.40,.34),ax='P',e=(-1,1,-.2))));grip(o)
O('stick_yw','prone_stick_y_w_raise',42,lambda f=f:f(0),lambda f=f:f(1))
O('y_handcuff','prone_y_handcuff',42,lambda:bl(**arms(d=(1,.55,.12),ax='U',fist=0)),lambda:bl(**arms(h=(.02,.07,.30),ax='S',e=(.2,1,.2),fist=.1)))
O('ywti','prone_y_w_t_i_hold',42,lambda:bl(**arms(d=(1,.6,.12),ax='U',fist=0)),lambda:bl(**arms(d=(.1,1,.12),ax='U',fist=0)))
def f(s,b=1):
    post(1.25,0,.5) if 0 else None
    k=lambda y,u:dict(f=(-.885,y,.10),fd=(-1,0,-.25),up=(0,0,-1)) if not u else dict(f=(-.38,y,.50),k=(-.3,0,-1),fd=(-.1,0,1),up=(1,0,0))
    o=fig(pro_(),**arms(h=(.55,.16,.06),ax='P',e=(.2,1,0),fist=.2),lf=k(.09,s and b!=1),rf=k(-.09,s))
    cyl((-1.75,-.3,.06),(-1.75,.3,.06),.03,FRAME);box((-1.75,0,.02),(.3,.5,.04),FRAME)
    for q in(['.R'] if b==1 else ['.L','.R']): a=o['an'+q];band((-1.75,a[1],.07),a+np.array([-.02,0,.0]));ring(a,(1,0,0) if not s else (0,0,1),.062,.010,BAND)
O('beinbeuger_band','banded_leg_curl',10,lambda f=f:f(0,2),lambda f=f:f(1,2))
O('beinbeuger_band_einbeinig','single_leg_band_leg_curl',10,lambda f=f:f(0,1),lambda f=f:f(1,1))
