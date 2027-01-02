# Paket 5: Ziehen, Rudern, Arme
from poses import *
from s4 import *
from s4 import smh,bnd,bfe,LT,LM_,asst,AKN,seat
from sp import rings,HK,inc,INC,face,FACE
from s1 import preach,latm,eqp,hg,PU,eqs,eqt,PL,TP,SL,PS,PA,PB,OFF,IR,RR
X_=lambda q:{**q,**{s:{**q[s],'x':'b'} for s in'LR'}}
pb=lambda o,t:pullbar(0,2.30)
# ---------- Klimmzüge
PUA=lambda y,ax,e=(-.2,1,-.8):X_(hg(1.245,0,-.02,**PU(y,ax,e)));PUB=lambda y,ax,e=(-.2,1,-.8),z=1.66,p=-16,x=-.10:hg(z,p,x,**PU(y,ax,e))
N('neg_pu',206,PUB(.30,'P'),PUA(.30,'P'),pb);N('pullup_wide',206,PUA(.46,'P'),PUB(.46,'P',z=1.63),lambda o,t:pullbar(0,2.30,.78))
N('pullup_chest',206,PUA(.32,'P'),PUB(.32,'P',(-.9,1,-.5),1.80,-26,-.20),pb);N('pullup_close',30,PUA(.11,'P',(.3,.6,-1)),PUB(.11,'P',(.3,.7,-1),p=-14,x=-.13),pb);N('chinup_close',30,PUA(.09,'S',(.3,.3,-1)),PUB(.09,'S',(.4,.3,-1),p=-14,x=-.13),pb)
SCP=lambda sh,z:X_(hg(z,0,-.02,**arms(h=(0,.30,2.30),ax='P',e=(-.2,1,-.8),shr=sh)))
N('scap_pu',206,SCP(0,1.245),SCP(-26,1.30),pb,mus={'b':1,'tr':1})
def rgp(o,t): rings(o['hand.L'],o['hand.R'],2.75,.26)
N('pullup_ring',206,PUA(.26,'P'),PUB(.24,'N',(.2,.6,-1)),rgp)
LL=lambda q:{**q,**legs(q['pel'][0]+.90,.07,q['pel'][2]+.02,k=(0,.1,1),fd=(.6,0,1))}
LA=LL(PUA(.30,'P'))
def lhg(z,p,x,ar,kn=0,xx=1):
    q=D_(dict(pel=(x,0,z),pitch=p,nk=4),legs(x+.90,.07,z+.02,k=(0,.1,1),fd=(.6,0,1)) if not kn else legs(x+.36,.08,z-.30,k=(.3,.1,1),fd=(.7,0,-.5)),ar);return X_(q) if xx else q
PUU=arms(h=(0,.30,2.30),ax='P',e=(-.2,1,-.8))
N('pullup_l',150,lhg(1.245,-6,-.02,PUU),lhg(1.64,-16,-.12,PUU,xx=0),pb);N('l_hang',20,lhg(1.245,-6,-.02,PUU),None,pb);N('tuck_l_hang',20,lhg(1.245,-8,-.02,PUU,1),None,pb)
N('passive_hang',30,X_(D_(dict(pel=(0,0,1.245)),H0,PUU)),None,pb)
# Seil klettern
def e(o,t): cyl((.16,0,.02),(.16,0,2.9),.021,ROPE);cyl((-.35,0,2.9),(.55,0,2.9),.03,FRAME)
RC=lambda z,l,r,kz:D_(dict(pel=(-.06,0,z),pitch=-4,nk=-6),legs(.16,.05,kz,k=(1,.5,.3),fd=(.8,0,-.5)),L=dict(h=(.16,0,l),ax=(0,0,1),e=(-.3,1,-.6)),R=dict(h=(.16,0,r),ax=(0,0,1),e=(-.3,-1,-.6)))
N('rope_climb',34,RC(1.06,1.72,1.94,.62),RC(1.36,2.16,1.94,.72),e,via=[RC(1.10,1.72,1.94,.86)],mus={'b':1,'bi':1,'fa':1,'ab':.5},opt=dict(stand=0,lift=0))
# Muscle-up
def MU_(z,x,p,h,ax,e,kn=-.22): return D_(dict(pel=(x,0,z),pitch=p,nk=-p*.4),legs(x+kn,.08,z-.82,k=(1,.1,.1),fd=(.1,0,-1)),arms(h=h,ax=ax,e=e))
MA=X_(MU_(1.245,-.02,0,(0,.28,2.30),'P',(-.2,1,-.8)));MV=MU_(1.80,-.22,-14,(0,.28,2.30),'P',(-.9,1,-.5),.16);MW_=MU_(2.06,-.20,44,(0,.28,2.30),'P',(-1,.8,.5),.06);MT=X_(MU_(2.42,-.10,8,(0,.28,2.30),'P',(-1,.6,.1),.02))
N('burpee_bar_muscle_up',22,D_(line(-.60,sz=.20,**puh(.67,.27))),MT,pb,via=[D_(dict(pel=(.0,0,.56),pitch=66,nk=-22),legs(.16,.15),arms(h=(.55,.20,.035),**FLAT,e=(-1,.6,.2))),MA,MV,MW_],mus={'b':1,'ch':1,'t':1,'q':.6},opt=dict(stand=0))
RT_=lambda q,y=.25:{**q,**{s:{**q[s],'h':(0,y if s=='L' else -y,2.30),'ax':(1,0,0)} for s in'LR'}}
N('muscle_up',22,RT_(MA),RT_(MT),lambda o,t:rings(o['hand.L'],o['hand.R'],3.3,.26),via=[RT_(MV,.20),RT_(MW_,.20)],mus={'b':1,'ch':1,'t':1})
N('burpee_pull_up',26,D_(line(-.60,sz=.20,**puh(.67,.27))),PUB(.30,'P',p=-12,x=-.08),pb,via=[D_(dict(pel=(.0,0,.56),pitch=66,nk=-22),legs(.16,.15),arms(h=(.55,.20,.035),**FLAT,e=(-1,.6,.2))),PUA(.30,'P')],mus={'b':1,'bi':.6,'q':.6,'ch':.6},opt=dict(stand=0))
# ---------- Latzug
LTA=lambda y,ax,e:D_(SL,pitch=-4,**arms(h=(.10,y,1.62),ax=ax,e=e,x='z',xt=172))
N('latpd_close_pro',34,LTA(.13,'P',(.2,.7,-1)),D_(SL,pitch=-14,**arms(h=(.17,.13,1.16),ax='P',e=(-.3,.9,-1))),lambda o,t:latm(o,t,.30))
def e(o,t): latm({**o,'hand.L':(o['hand.L']+o['hand.R'])/2+[0,.05,.05],'hand.R':(o['hand.L']+o['hand.R'])/2+[0,-.05,.05]},t,0);[ (handle(o,s,.12),cyl(o['hand.'+s],(o['hand.L']+o['hand.R'])/2+[0,0,.09],.012,STEEL)) for s in'LR']
N('latpd_v',34,LTA(.05,'N',(.3,.5,-1)),D_(SL,pitch=-18,**arms(h=(.20,.05,1.14),ax='N',e=(-.6,.5,-1))),e)
def e(o,t):
    latm({**o,'hand.L':o['hand.L']+[0,0,.05],'hand.R':o['hand.R']+[0,0,.05]},t,.44)
    for s in'LR': h=o['hand.'+s];handle(o,s,.14);[cyl(h+[d,0,0],h+[d*.3,0,.06],.011,STEEL) for d in(-.06,.06)]
N('latpd_neut_wide',214,LTA(.38,'N',(0,1,-.8)),D_(SL,pitch=-14,**arms(h=(.16,.38,1.18),ax='N',e=(-.3,1,-1))),e)
def e(o,t): cablestack(.95,-.16,2.25,2.12);cable((.90,-.16,2.12),o['hand.R']);handle(o,'R')
HKP=D_(dict(pel=(0,0,.535)),HK,L=arm('L',h=(.30,.14,.60),ax='P',fist=.3))
N('sa_latpd_kneel',30,D_(HKP,pitch=10,R=dict(h=(.42,-.16,1.60),ax=(1,0,0),e=(.2,-.5,-1),x='f',xt=172)),D_(HKP,pitch=0,R=dict(h=(.16,-.24,.98),ax=(1,.3,0),e=(-1,-.4,-.8))),e)
def e(o,t): h=(o['hand.L']+o['hand.R'])/2;cablestack(1.10,0,2.15,2.0);k=h+n_(np.array([1.05,0,2.0])-h)*.14;cable((1.05,0,2.0),k);[tube([k,o['hand.'+s]],.012,ROPE) for s in'LR']
SPA=lambda y:D_(PL,arms(h=(.60,y,1.60),ax='P',e=(0,1,0),x='r',xt=166));SPB=lambda y:D_(PL,arms(h=(.20,y,.80),ax='P',e=(-.2,1,0),x='r',xt=166))
N('sa_pd_rope',24,SPA(.07),SPB(.22),e,opt=dict(arm='arc'))
N('sa_pd_band',24,SPA(.16),SPB(.18),lambda o,t:(post(1.10,0,2.05),[band((1.06,0,1.96),o['hand.'+s]) for s in'LR']),opt=dict(arm='arc'))
def e(o,t): bench(-.92,.20,.46);c=(o['hand.L']+o['hand.R'])/2;u=n_(c-(o['sh.L']+o['sh.R'])/2);dumbbell(c+u*.06,u,.30,.07)
N('sa_pd_db',20,BN(**arms(h=(-.46,.045,1.1),ax='B',e=(.2,1,.2),x='z',xt=160)),BN(**arms(h=(-1.02,.045,.66),ax=(-.2,0,-1),e=(0,1,.4),x='r',xt=158)),e,opt=dict(arm='arc'))
def e(o,t): c=(o['hand.L']+o['hand.R'])/2;u=n_(c-(o['sh.L']+o['sh.R'])/2);kettlebell(c,u,(0,1,0));post(-1.55,0,.6);band((-1.50,0,.25),c)
N('banded_kb_pullover',16,D_(SUP,BENT,arms(h=(-.46,.06,.68),ax='P',e=(.2,1,.2),x='z',xt=164)),D_(SUP,BENT,arms(h=(-1.02,.06,.26),ax='P',e=(0,1,.4),x='r',xt=160)),e,opt=dict(arm='arc'))
# ---------- Rudern
def rowm(o,t,w):
    box((-.05,0,.34),(.62,.34,.09),PAD,bev=.03);cyl((-.2,0,.04),(-.2,0,.30),.035,FRAME);cyl((-.4,0,.04),(1.35,0,.04),.035,FRAME);box((.86,0,.30),(.05,.56,.34),FRAME,rig.rot([0,1,0],22));cablestack(1.25,0,1.5,.55)
    if w: c=(o['hand.L']+o['hand.R'])/2;cable((1.2,0,.55),c);cyl(c-[0,w,0],c+[0,w,0],.014,STEEL)
    else: cable((1.2,0,.55),o['hand.R']+[.07,0,0]);handle(o,'R',.12);[tube([o['hand.R']+[.08,0,0],o['hand.R']+np.array([0,0,z])],.010,STEEL) for z in(-.05,.05)]
RWA=D_(dict(pel=(-.02,0,.49),pitch=14,nk=-4),RW);RWB=D_(dict(pel=(-.02,0,.49),pitch=-4),RW)
N('cable_row_wide',150,D_(RWA,arms(h=(.66,.36,.84),ax='P',e=(0,1,-.2),x='r',xt=170)),D_(RWB,arms(h=(.24,.38,.90),ax='P',e=(-.6,1,.1))),lambda o,t:rowm(o,t,.50),opt=dict(kx=155))
RL_=arm('L',h=(.34,.16,.56),ax=(0,-1,0),fist=.3,e=(-.3,1,0))
N('cable_row_sa',26,D_(RWA,L=RL_,R=dict(h=(.66,-.14,.80),ax=(0,0,1),x='r',xt=172)),D_(RWB,tw=-10,L=RL_,R=dict(h=(.16,-.20,.76),ax=(0,0,1),e=(-1,-.35,-.3))),lambda o,t:rowm(o,t,0),opt=dict(kx=155))
PEN=dict(pel=(-.27,0,.80),pitch=86,nk=-28)
N('bb_row_pendlay',32,D_(PEN,legs(0,.13),arms(h=(.16,.30,.235),ax='P',x='bz')),D_(PEN,legs(0,.13),pel=(-.27,0,.84),**arms(h=(.10,.30,.74),ax='P',e=(-.4,.8,1))),bh,opt=dict(stand=0))
N('bb_row_wide',32,D_(hi(-.26,.86,74),arms(h=(.18,.42,.50),ax='P',x='z')),D_(hi(-.26,.86,74),arms(h=(.16,.44,.86),ax='P',e=(-.1,1,1))),bh)
def e(o,t):
    h=(o['hand.L']+o['hand.R'])/2;p=np.array([-1.55,0,.05]);u=n_(h-[0,0,.03]-p);b=h-[0,0,.05];cyl(p,b+u*.42,.0145,STEEL);cyl(b+u*.10,b+u*.42,.024);plate(b+u*.20,u,.19,.05);plate(b+u*.26,u,.19,.05);box((p[0]-.03,0,.03),(.30,.24,.05),FRAME);[cyl(o['hand.'+s],b,.012,STEEL) for s in'LR'];handle(o,'L',.12);handle(o,'R',.12)
N('bb_row_landmine',18,D_(hi(-.26,.86,62,.20),arms(h=(.18,.055,.52),ax='N',x='z')),D_(hi(-.26,.86,62,.20),arms(h=(.06,.055,.84),ax='N',e=(-1,.5,.7))),e)
def e(o,t):
    face();h=(o['hand.L']+o['hand.R'])/2;p=np.array([-1.15,0,.16]);cyl(p,h,.02,STEEL);u=n_(h-p);cyl(h,h+u*.30,.022,STEEL);plate(h+u*.20,u,.17,.05);cyl((p[0],-.2,.06),(p[0],.2,.06),.03,FRAME);cyl((p[0],0,.05),p,.03,FRAME);cyl(o['hand.L'],o['hand.R'],.014,STEEL);handle(o,'L',.12);handle(o,'R',.12)
N('tbar_cs',34,FACE(**arms(h=(.34,.22,.36),ax='N',x='z')),FACE(**arms(h=(.24,.24,.78),ax='N',e=(-.6,.6,1))),e)
def gk(o,t): [kettlebell(o['hand.'+s],(0,0,-1),(1,0,0)) for s in'LR']
GOR=D_(dict(pel=(-.28,0,.74),pitch=76,nk=-24),legs(0,.30,out=16));GD=dict(h=(.16,.16,.31),ax='N',x='bz');GDf=dict(h=(.16,.16,.31),ax='N',x='bz');GU=dict(h=(.02,.24,.74),ax='N',e=(-.7,.3,1))
GX=lambda l,r,tw:D_(GOR,tw=tw,L=arm('L',**l),R=arm('R',**r))
N('db_row_gorilla',30,GX(GDf,GU,-10),GX(GU,GDf,10),gk,opt=dict(stand=0))
re_=EQS['kh_rudern_einarmig'];RBL=dict(RB);RBL['L']={**RB['L'],'x':'z','xt':170}
N('rot_row',18,D_(RBL,tw=12,R=dict(h=(.34,-.10,.36),ax=(0,1,0),x='z')),D_(RBL,tw=-30,R=dict(h=(.06,-.26,.84),ax=(1,0,0),e=(-.7,-.25,1))),re_)
N('dumbbell_arc_row',18,D_(RBL,R=dict(h=(.60,-.18,.42),ax=(1,0,.2),x='f')),D_(RBL,tw=-8,R=dict(h=(-.06,-.24,.84),ax=(1,0,0),e=(-.7,-.25,1))),re_,via=[D_(RBL,R=dict(h=(.34,-.19,.36),ax=(1,0,0),x='z'))])
N('kettlebell_batwing_row',34,FACE(**arms(d=(.05,.08,-1),ax='N')),FACE(**arms(h=(.18,.30,.80),ax='N',e=(-.6,.5,1))),lambda o,t:(face(),gk(o,t)))
DBP=arms(h=(.47,.17,.065),ax='N',e=(-1,.5,.2));RNT=LT(DBP,y=.22)
RNU=D_(RNT,R=arm('R',h=(.24,.22,.48),ax='N',e=(-.8,.3,1)),tw=-5)
N('renegade_row',20,RNT,RNU,d2,via=[RNT,D_(RNT,L=arm('L',h=(.24,.22,.48),ax='N',e=(-.8,.3,1)),tw=5),RNT] if 0 else None)
PRT=LT(arms(h=(.47,.18,.035),**FLAT,e=(-1,.5,.2)),y=.22);PRT=D_(PRT,R=arm('R',h=(.47,.18,.065),ax='N',e=(-1,.5,.2)))
N('plank_row',20,PRT,D_(PRT,R=arm('R',h=(.24,.22,.48),ax='N',e=(-.8,.3,1)),tw=-5),dr)
def slp(x): sled(x,0,1)
def e(o,t): x=2.1-.25*t;slp(x);[cable((x-.34,.14*g,.30),o['hand.'+s],.011) for s,g in(('L',1),('R',-1))]
SQP=lambda a:D_(sq(.64,-.34,8,.17,14),a)
N('sled_pull',20,SQP(arms(h=(.34,.14,.92),ax='U',x='r')),SQP(arms(h=(.0,.20,.86),ax='U',e=(-1,.4,-.2))),e)
def wsr(ph):
    u=.5-.5*math.cos(4*math.pi*ph);q=gait(1-ph,.88,.20,.11,-6,.08);q['pel']=(-.06,0,.87);q.update(arms(hc=(.60-.44*u,.14+.06*u,-.28-.06*u),ax='U',e=(-1,.4,-.3)));return q
LOOP('walking_sled_row','walking_sled_row',20,wsr,lambda o,t:(slp(2.0),[cable((1.66,.14*g,.30),o['hand.'+s],.011) for s,g in(('L',1),('R',-1))]),{'b':1,'bi':.6,'q':.5},1.6)
ir=EQS['inverted_row']
N('inv_row_sup',34,IR(13,**arms(h=(0,.24,1.02),ax='S',e=(.4,.4,-1))),IR(32,**arms(h=(0,.24,1.02),ax='S',e=(.6,.4,-1))),ir)
def trx(o,t): a=np.array([-.02,0,2.5]);[(band(a,o['hand.'+s]+[0,0,.06],r=.008),handle(o,s,.13),[tube([o['hand.'+s]+[0,0,.06],o['hand.'+s]+np.array(o['ax.'+s])*d],.006,BAND) for d in(-.06,.06)]) for s in'LR'];cyl((-.4,0,2.5),(.4,0,2.5),.03,FRAME)
RNA=lambda a,y=.16,ax='N':RR(a,**arms(h=(-.08,y,1.36),ax=ax,e=(0,1,-.6)));RNB=lambda a,y=.22,ax='N':RR(a,**arms(h=(-.14,y,1.24),ax=ax,e=(-.4,.5,-1)))
N('inv_row_trx',36,RNA(24),RNB(50),trx)
def r1(o,t): 
    h=o['hand.R'];top=2.35;cyl((h[0],h[1]-.3,top),(h[0],h[1]+.3,top),.025,FRAME);cyl((h[0],h[1],top),h+[0,0,.09],.007,ROPE);ring(h+[0,0,.0],(1,0,0) if 0 else (0,1,0),.085,.014,DARK)
S1=lambda a,h,ax,e,tw:RR(a,tw=tw,L=arm('L',hc=(.14,.28,-.52),ax=(.6,.2,.6),e=(-.5,1,0),fist=.3),R=dict(h=h,ax=ax,e=e,**({'x':'f','xt':172} if a<40 else {})))
N('ring_row_sa',36,S1(27,(-.08,-.10,1.36),(1,0,0),(0,-1,-.6),6),S1(50,(-.14,-.18,1.24),(1,0,0),(-.4,-.5,-1),-8),r1)
def RE_(a,**k):
    q=RR(a,**k);r=math.radians(a);an=np.array([.95,0,.55]);p=an+.905*np.array([-math.cos(r),0,math.sin(r)]);q['pel']=tuple(p);q['lf']=dict(f=(.95,.08,.55),k=(0,0,1),fd=(.3,0,1));q['rf']=dict(f=(.95,-.08,.55),k=(0,0,1),fd=(.3,0,1));return q
rr_=EQS['ring_row'];bxe=lambda o,t:(rr_(o,t),bench(.72,1.10,.47,0,.7))
N('ring_row_elev',36,RE_(-4,**arms(h=(-.20,.22,1.20),ax='N',e=(0,1,-.6))),RE_(16,**arms(h=(-.20,.24,1.06),ax='N',e=(-.4,.5,-1))),bxe)
SR=lambda sh,a:RR(a,**arms(h=(-.08,.22,1.36),ax='N',e=(0,1,-.6),pro=sh))
N('scapular_ring_row',36,SR(16,23),SR(-22,28),rr_,mus={'b':1,'tr':.6})
N('ring_face_pull',36,RR(40,**arms(h=(.04,.10,1.52),ax='P',e=(0,1,-.3),x='f',xt=172)),RR(56,**arms(h=(.06,.32,1.50),ax=(.5,0,1),e=(-.2,1,.1))),rr_,mus={'rd':1,'b':.6})
N('towel_curl',36,RR(36,**arms(h=(-.02,.13,1.48),ax='S',e=(.4,.3,-1),x='f',xt=172)),RR(56,**arms(h=(.10,.13,1.48),ax='S',e=(1,.3,.3))),trx,mus={'bi':1,'b':.5})
RTX=lambda a,h,e:(lambda q:D_(q,arms(h=h,ax='P',e=e)))(line(-.95,sz=a))
N('ring_triceps_extension',20,LT(arms(h=(.46,.13,.62),ax='P',e=(.2,.3,1)),ax_=-.84),line(sz=.78,**arms(h=(.76,.13,.62),ax='P',e=(.5,.2,-1))),rg(2.3))
# ---------- Bizeps
def bxs(o,t): bench(-.22,.30,.455)
CCN=D_(dict(pel=(-.05,0,.545),pitch=44,nk=-10),dict(lf=dict(f=(.26,.34,.08),k=(1,.6,.3)),rf=dict(f=(.26,-.34,.08),k=(1,-.6,.3))),L=arm('L',h=(.34,.28,.56),ax=(0,-1,0),fist=.3,e=(-.3,1,.2)))
N('db_curl_conc',112,D_(CCN,R=dict(h=(.34,-.16,.20),ax=(0,-1,0) if 0 else (.3,1,0),e=(.2,-1,0),x='z')),D_(CCN,R=dict(h=(.30,-.04,.84),ax=(.3,1,0),e=(.1,-.6,-1))),lambda o,t:(bxs(o,t),dr(o,t)))
N('db_curl_seated',42,D_(SEB,arms(d=(.06,.14,-1),ax='N')),D_(SEB,arms(h=(.24,.24,.96),ax='S',e=(-.25,.15,-1))),lambda o,t:(bxs(o,t),d2(o,t)))
SPA_=lambda ax:arms(d=(.12,.06,-1),ax=ax);SPB_=lambda ax,y=.17:arms(h=(.58,y,1.04),ax=ax,e=(.15,.1,-1))
N('db_curl_spider',34,FACE(**SPA_('S')),FACE(**SPB_('S')),lambda o,t:(face(),d2(o,t)));N('curl_spider',34,FACE(**arms(h=(.44,.17,.40),ax='S',x='z')),FACE(**SPB_('S')),lambda o,t:(face(),ezb(o)))
N('db_curl_z',42,D_(st(),C0('S')),D_(st(),arms(h=(.28,.24,1.26),ax='P',e=(-.25,.15,-1))),d2,via=[D_(st(),CU(.24,'S'))])
N('band_curl',42,D_(st(.15),arms(d=(.10,.10,-1),ax='S')),D_(st(.15),CU(.22,'S')),bfe)
def lc(ez=0,sa=0):
    def e(o,t):
        cablestack(.95,0,2.1,.16)
        if sa: cable((.90,0,.16),o['hand.R']);handle(o,'R');return
        c=(o['hand.L']+o['hand.R'])/2;cable((.90,0,.16),c)
        if ez=='r': [tube([c+n_(np.array([.9,0,.16])-c)*.12,o['hand.'+s]],.012,ROPE) for s in'LR']
        else: a=n_(o['hand.L']-o['hand.R']);tube([c-a*.28,c-a*.20+[.02,0,0],c-a*.10-[.015,0,0],c,c+a*.10-[.015,0,0],c+a*.20+[.02,0,0],c+a*.28],.014,STEEL) if ez else cyl(c-a*.28,c+a*.28,.014,STEEL)
    return e
CA0=lambda y,ax:D_(st(),arms(h=(.16,y,.80),ax=ax,x='z',xt=172))
N('cable_curl',34,CA0(.22,'S'),D_(st(),CU(.22,'S')),lc());N('cable_curl_ez',34,CA0(.17,'S'),D_(st(),CU(.17,'S')),lc(1));N('cable_curl_rope',34,CA0(.08,'N'),D_(st(),CU(.10,(.2,0,1))),lc('r'))
N('cable_curl_sa',34,E0(dict(h=(.16,.20,.80),ax='S',x='z',xt=172)),E0(dict(h=(.24,.22,1.34),ax='S',e=(-.25,.15,-1))),lc(0,1))
N('hammer_cross',44,D_(st(),C0('N')),D_(st(),L=arm('L',**C0('N')['L']) if 0 else C0('N')['L'],R=arm('R',h=(.24,-.02,1.30),ax=(.0,.5,1),e=(-.3,.3,-1))),d2)
N('hammer_incline',30,INC(**arms(d=(.02,.14,-1),ax='N',e=(-1,.1,0))),INC(**arms(h=(-.02,.25,.88),ax=(-.3,0,1),e=(-.5,.1,-1))),lambda o,t:(inc(),dbs(o)))
def e(o,t): inc();c=(o['hand.L']+o['hand.R'])/2;cablestack(.98,0,2.0,.16);cable((.93,0,.16),c);cyl(c-[0,.26,0],c+[0,.26,0],.014,STEEL)
N('incline_cable_curl',34,INC(**arms(d=(.35,.03,-1),ax='S',e=(-1,.1,0))),INC(**arms(h=(.0,.20,.92),ax='S',e=(-.5,.1,-1))),e)
def e(o,t): bxs(o,t);cablestack(.90,-.10,2.0,.16);cable((.85,-.10,.16),o['hand.R']);handle(o,'R')
N('seated_cable_concentration',150,D_(CCN,R=dict(h=(.36,-.14,.20),ax=(.3,1,0),e=(.2,-1,0),x='z')),D_(CCN,R=dict(h=(.30,-.04,.84),ax=(.3,1,0),e=(.1,-.6,-1))),e)
N('bb_curl_wide',42,D_(st(),HB(.33,'S')),D_(st(),CU(.34,'S')),bh);N('bb_curl_narrow',42,D_(st(),HB(.11,'S')),D_(st(),CU(.10,'S')),bh)
def ezw(o,t): ezb(o)
N('curl_wide',42,D_(st(),HB(.25,'S')),D_(st(),CU(.26,'S')),ezw);N('curl_close',42,D_(st(),HB(.07,'S')),D_(st(),CU(.07,'S')),ezw);N('rev_curl_ez',42,D_(st(),HB(.17,'P')),D_(st(),arms(h=(.28,.17,1.28),ax='P',e=(-.25,.15,-1))),ezw)
N('crazy8',42,D_(st(),HB(.17,'S')),D_(st(),CU(.17,'S')),ezw,via=[D_(st(),arms(h=(.36,.17,1.08),ax='S',e=(-.25,.15,-1)))])
def e(o,t):
    box((-.16,0,.45),(.32,.32,.09),PAD,bev=.03);cyl((-.16,0,.04),(-.16,0,.42),.04,FRAME);pad((.16,0,.98),(.52,0,.66),.56);cyl((.30,0,.04),(.30,0,.80),.035,FRAME);cyl((-.35,0,.04),(.85,0,.04),.035,FRAME);el=(o['el.L']+o['el.R'])/2;p=np.array([el[0],0,el[2]]);c=(o['hand.L']+o['hand.R'])/2;cyl(c-[0,.30,0],c+[0,.30,0],.014,STEEL)
    for g in(1,-1): cyl(c+[0,.30*g,0],p+[0,.34*g,0],.018,STEEL);cyl(p+[0,.30*g,0],p+[0,.38*g,0],.04,FRAME);cyl(p+[0,.34*g,0],(.62,.34*g,.04),.022,FRAME)
    cyl((.62,-.34,.04),(.62,.34,.04),.03,FRAME)
    for i in range(7): box((.84,0,.14+i*.055),(.11,.24,.046),DARK,bev=.005)
    for dy in(-.15,.15): cyl((.84,dy,0),(.84,dy,1.2),.02,FRAME)
PRA=D_(PS,arms(**PA));PRB=D_(PS,arms(**PB))
N('preacher_machine',34,PRA,PRB,e)
N('preacher_cable',34,PRA,PRB,lambda o,t:(preach(o,t),cablestack(1.25,0,2.0,.16),cable((1.20,0,.16),(o['hand.L']+o['hand.R'])/2),cyl((o['hand.L']+o['hand.R'])/2-[0,.26,0],(o['hand.L']+o['hand.R'])/2+[0,.26,0],.014,STEEL)))
# ---------- Unterarm und Griff
WSI=D_(dict(pel=(-.05,0,.545),pitch=34,nk=-12),legs(.34,.13))
WR=lambda ax,u:arms(h=(.50,.13,.585+.05*u),fd=(1,0,.75*u),ax=ax,e=(-1,.2,-.2),fist=1)
for i,ax,eq_ in(('wrist_curl','S',d2),('wrist_curl_bb','S',bh),('wrist_ext','P',d2),('wrist_ext_bb','P',bh)):
    N(i,24,D_(WSI,WR(ax,-1)),D_(WSI,WR(ax,1)),(lambda f:lambda o,t:(bxs(o,t),f(o,t)))(eq_),mus={'fa':1})
N('bb_hold',36,D_(st(.15),HB(.25)),None,lambda o,t:bar2(o,n=2),mus={'fa':1,'tr':1})
def e(o,t): [plate(o['hand.'+s]+[0,0,-.20],(0,1,0),.20,.045) for s in'LR']
N('plate_pinch',36,D_(st(.15),arms(d=(.02,.16,-1),ax='N',fist=.35)),None,e,mus={'fa':1})
def e(o,t): post(1.25,0,1.6);[band((1.20,0,1.45),o['hand.'+s]) for s in'LR']
N('band_fin',30,D_(F0,FA),D_(F0,FB),e,mus={'rd':1,'sd':.6,'bi':.6})
# ---------- Trizeps
def pdw(w=0):
    def e(o,t):
        cablestack(.62,0,2.15,1.98);c=(o['hand.L']+o['hand.R'])/2
        if w=='v': k=c+[0,0,.10];cable((.56,0,1.98),k);[tube([k,o['hand.'+s]+[0,0,-.03]],.013,STEEL) for s in'LR']
        elif w=='1': cable((.56,0,1.98),o['hand.R']);handle(o,'R')
        else: cable((.56,0,1.98),c);cyl(c-[0,.24,0],c+[0,.24,0],.014,STEEL)
    return e
TD=lambda y,ax,a=1.20:D_(TP,arms(h=(.27,y,a),ax=ax,e=(-.8,.2,-1)));TU=lambda y,ax:D_(TP,arms(h=(.22,y,.80),ax=ax,e=(-1,.2,0),x='r',xt=174))
N('tri_pd_rev',26,TD(.14,'S'),TU(.14,'S'),pdw());N('tri_pd_v',26,TD(.08,(0,-.6,.8)),TU(.08,(0,-.6,.8)),pdw('v'))
N('tri_pd_band',26,TD(.10,'U'),TU(.13,(.6,0,.6)),lambda o,t:(post(.62,0,2.1),[band((.58,0,2.0),o['hand.'+s]) for s in'LR']))
N('tri_pd_sa',26,D_(TP,L=HA['L'],R=arm('R',h=(.27,.18,1.20),ax='P',e=(-.8,.2,-1))),D_(TP,L=HA['L'],R=arm('R',h=(.22,.18,.80),ax='P',e=(-1,.2,0),x='r',xt=174)),pdw('1'))
def e(o,t): cablestack(1.05,-.10,2.1,.95);cable((1.0,-.10,.95),o['hand.R']);handle(o,'R')
KB_=dict(h=(.55,.16,.98),ax='P',e=(-.5,1,-.4))
N('db_kick_cable',18,D_(hi(-.24,.88,58),L=arm('L',h=(.46,.24,.60),ax='P',e=(-.3,1,0),fist=.4) if 0 else arm('L',hc=(.20,.24,-.50),ax=(.6,.2,.6),e=(-.5,1,0),fist=.3),R=arm('R',h=(.16,.20,.68),ax='N',e=(-1,.1,.7))),D_(hi(-.24,.88,58),L=arm('L',hc=(.20,.24,-.50),ax=(.6,.2,.6),e=(-.5,1,0),fist=.3),R=arm('R',h=(-.30,.20,.94),ax='N',e=(-.2,.2,1),x='r',xt=172)),e)
N('db_kick_bench',28,FACE(**arms(h=(.28,.24,.50),ax='N',e=(-1,.3,.8))),FACE(**arms(h=(-.22,.25,.74),ax='N',e=(-.2,.3,1),x='r',xt=172)),lambda o,t:(face(),d2(o,t)))
def e(o,t): cablestack(-.95,-.08,2.15,.25);cable((-.90,-.08,.25),o['hand.R']);handle(o,'R')
N('tri_oh_sa',18,D_(TO,L=HA['L'],R=arm('R',h=(-.18,.13,1.56),ax='U',e=(.5,.25,1))),D_(TO,L=HA['L'],R=arm('R',h=(.42,.13,1.92),ax='P',e=(.3,.4,1),x='f',xt=172)),e)
def e(o,t): [band((-.16,.03*g,.03),o['hand.'+s]) for s,g in(('L',1),('R',-1))]
TOB=D_(dict(pel=(.02,0,.94),pitch=4,nk=-2),dict(lf=foot('L',.16,.1),rf=dict(f=(-.18,-.10,.08),k=(1,0,0))))
N('tri_oh_band',18,D_(TOB,arms(h=(-.20,.09,1.52),ax='U',e=(.4,.25,1))),D_(TOB,arms(h=(.04,.10,2.0),ax='P',e=(.3,.4,1),x='z',xt=172)),e)
def e(o,t): cablestack(-1.0,0,2.15,1.55);c=(o['hand.L']+o['hand.R'])/2;k=c+n_(np.array([-1.0,0,1.55])-c)*.14;cable((-.95,0,1.55),k);[tube([k,o['hand.'+s]],.012,ROPE) for s in'LR']
TH=D_(dict(pel=(-.02,0,.90),pitch=44,nk=-8),dict(lf=foot('L',.28,.1),rf=dict(f=(-.26,-.10,.11),k=(1,0,0),fd=(.9,0,-.35))))
N('horizontal_overhead_tricep',18,D_(TH,arms(h=(.16,.07,1.50),ax='U',e=(1,.3,.4))),D_(TH,arms(h=(.92,.08,1.52),ax='P',e=(.3,.5,1),x='r',xt=172)),e)
OE=lambda a:D_(st(),L=HA['L'],R=arm('R',**a))
N('db_oh_ext_sa',32,OE(dict(h=(-.16,.08,1.54),ax='B',e=(.3,.35,1))),OE(dict(d=(.0,.06,1),ax='B')),dr)
N('db_oh_ext_ez',36,D_(SEB,arms(h=(-.20,.12,1.20),ax='P',e=(.3,.25,1))),D_(SEB,arms(h=(-.02,.12,1.64),ax='P',e=(.3,.4,1),x='z',xt=172)),lambda o,t:(bxs(o,t),ezb(o)))
def e(o,t): bench(-.92,.20,.46);cablestack(-1.55,0,2.0,.30);c=(o['hand.L']+o['hand.R'])/2;cable((-1.50,0,.30),c);cyl(c-[0,.24,0],c+[0,.24,0],.014,STEEL)
SKA_=BN(**arms(h=(-.56,.13,1.12),ax='P',e=(-.2,.15,1),x='z',xt=172));SKB_=BN(**arms(h=(-.82,.13,.80),ax='P',e=(-.2,.15,1)))
N('skull_cable',30,SKA_,SKB_,e)
N('skull_decline',30,DE(**arms(h=(-.50,.13,1.0),ax='P',e=(-.2,.15,1),x='z',xt=172)),DE(**arms(h=(-.84,.13,.72),ax='P',e=(-.2,.15,1))),lambda o,t:(decl(),ezb(o)),opt=dict(pad=((.10,.66),(-.84,.36))))
RO1=D_(FL,arms(h=(-.43,.17,.66),ax='B',e=E1,x='z',xt=172))
N('rolling_dumbbell_triceps_e',30,RO1,D_(FL,arms(h=(-.28,.17,.34),ax='B',e=(.7,.5,-.6))),d2,via=[D_(FL,arms(h=(-.80,.15,.30),ax=(-.4,0,-1),e=(-.2,.15,1)))])
TKN=D_(dict(pel=(0,0,.53),pitch=0),dict(lf=dict(f=(-.42,.11,.07),k=(1,0,-1),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(-.42,-.11,.07),k=(1,0,-1),fd=(-1,0,-.1),up=(0,0,-1))))
toe=EQS['trizeps_ueberkopf_kh']
N('tall_kneeling_triceps_exte',28,D_(TKN,arms(h=(-.20,.05,1.15),ax='B',e=(.3,.25,1))),D_(TKN,arms(h=(.0,.05,1.60),ax='B',e=(.3,.4,1),x='z',xt=170)),toe)
