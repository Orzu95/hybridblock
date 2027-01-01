from poses import *
O=sc_
# ---------- Kabel, Band
def f(s):
    cablestack(-1.15,-.12,2.0,.22);o=fig(pel=(.02,0,.95),lf=foot('L',-.14,.11),rf=foot('R',.20,.11),pitch=4,R=dict(h=(-.34,-.24,.88),ax=(0,-1,0),e=(-1,-.1,0)) if not s else dict(h=(.06,-.26,1.34),ax=(0,-1,0),e=(-1,-.1,-.5)),L=arm('L',h=(.05,.24,.98),ax='N',e=(-.3,1,0)));cable((-1.1,-.12,.22),o['hand.R']);handle(o,'R')
O('bayesian_curl','bayes',14,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    for g in(1,-1):
        cablestack(.05,1.25*g,2.1,1.62)
    o=fig(pel=(0,0,.955),**legs(0,.14),**(arms(d=(.02,1,.04),ax=(1,0,0)) if not s else arms(h=(.06,.22,1.66),ax=(1,0,0),e=(0,1,.1))));[ (cable((.05,1.20*g,1.62),o['hand.'+q]),handle(o,q)) for g,q in((1,'L'),(-1,'R'))]
O('high_cable_curl','cable_curl_high',82,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    for g in(1,-1): cablestack(-.25,1.15*g,2.1,.25)
    o=fig(pel=(0,0,.95),pitch=6,lf=foot('L',.16,.1),rf=foot('R',-.16,.1),**(arms(h=(.02,.46,.86),ax=(1,0,.2),e=(-1,.3,0)) if not s else arms(h=(.52,.07,1.42),ax=(-.2,0,1),e=(-.3,1,-.4))));[(cable((-.25,1.10*g,.25),o['hand.'+q]),handle(o,q)) for g,q in((1,'L'),(-1,'R'))]
O('low_high_fly','cable_fly_low',62,lambda f=f:f(0),lambda f=f:f(1))
def inc(x0=-.62,z0=.47,ang=35,L=.85,seat=True):
    a=math.radians(ang);p=np.array([0.,0,z0]);pad(p+[0,0,0],p+np.array([-math.cos(a)*L,0,math.sin(a)*L]))
    if seat: box((.22,0,z0-.06),(.34,.28,.085),PAD,bev=.025)
    cyl((.15,0,.05),(-.10,0,z0-.08),.03,FRAME);cyl((-.55,0,.03),(-.42,0,z0+math.sin(a)*.38),.03,FRAME);cyl((-.60,0,.04),(.35,0,.04),.03,FRAME)
    for x in(-.58,.32): cyl((x,-.25,.03),(x,.25,.03),.025,FRAME)
def INC(ang=35,**k): a=math.radians(ang);return dict(pel=(.09,0,.585),pitch=-(90-ang),nk=8,**legs(.52,.20,k=(1,.2,.6)),**k)
def f(s,fl=1):
    inc()
    for g in(1,-1): cablestack(-.35,1.25*g,2.0,.25)
    A=arms(h=(-.10,.66,.98),ax=(-.6,0,.6) if fl else 'P',e=(-.2,1,-.6)) if not s else arms(h=(.02,.07,1.42),ax=(-.6,0,.7) if fl else 'P',e=(0,1,-.2))
    o=fig(INC(),A);[(cable((-.35,1.20*g,.25),o['hand.'+q]),handle(o,q)) for g,q in((1,'L'),(-1,'R'))]
O('incline_cable_fly','incline_cable_fly low_cable_fly_press',62,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    cablestack(0,1.05,2.0,.14);o=fig(pel=(0,0,.955),rf=dict(f=(0,-.02,.08),k=(1,0,0)) ,lf=dict(f=(.10,-.06,.20),k=(1,0,0)) if 0 else dict(f=(0,.12,.10),k=(1,0,0)),**HANG)
def f(s):
    # Standbein links (am Kabel), Arbeitsbein rechts
    cablestack(.02,1.10,2.0,.14)
    o=fig(pel=(0,.02*s,.955),sb=4*s,lf=dict(f=(-.04,.09,.08),k=(1,0,0)),rf=dict(f=(.08,-.06,.13),k=(1,0,0)) if not s else dict(f=(.04,-.56,.28),k=(1,-.1,0),fd=(1,-.1,0)),L=dict(h=(.06,.78,1.06),ax=(0,0,1),e=(-.4,.4,-1)),R=arm('R',h=(.04,.22,.98),ax='N',e=(-.2,1,0)));cyl((.06,.84,.9),(.06,.84,1.3),.016,STEEL) if 0 else None;cable((.02,1.05,.14),o['an.R']+np.array([0,.05,0]));ring(o['an.R']+np.array([0,0,.03]),(0,0,1),.058,.012,BAND)
O('kabel_abduktion','cable_abd',72,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    cablestack(.55,.75,2.1,.20);o=fig(pel=(0,0,.95),**legs(0,.13),R=dict(h=(.34,.22,.84),ax=(.6,0,.8)) if not s else dict(d=(.50,-.55,1),ax=(-.5,.2,.6)),L=arm('L',h=(.04,.24,.98),ax='N',e=(-.3,1,0)));cable((.52,.70,.20),o['hand.R']);handle(o,'R')
O('kabel_y_raise','cable_y',58,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    cablestack(.10,-1.05,2.1,1.55);o=fig(pel=(0,0,.955),**legs(0,.12),L=dict(h=(.24,-.20,1.34),ax=(0,0,1),e=(.9,.5,-.6)) if not s else dict(h=(.30,.52,1.02),ax=(.2,0,1),e=(.4,.2,-1)),R=arm('R',h=(.05,.22,.98),ax='N',e=(-.3,1,0)));cable((.10,-1.0,1.55),o['hand.L']);handle(o,'L')
O('cross_body_trizeps','cross_ext',74,lambda f=f:f(0),lambda f=f:f(1))
def chop(s,up,bd,kn):
    """up: Zug von unten nach oben; kn: halbkniend; Anker links (+y)"""
    hi=1.95 if not kn else 1.65;lo=.25
    az=lo if up else hi
    if bd: post(.10,1.35,2.05)
    else: cablestack(.10,1.30,2.15,az)
    b=1.44 if not kn else 1.02
    HI=(.34,.46,b+.28);LO=(.34,.40,b-.68);HI2=(.34,-.46,b+.28);LO2=(.34,-.42,b-.66)
    h=(LO if up else HI) if not s else (HI2 if up else LO2);g=1 if not s else -1
    lg=legs(0,.20,out=12) if not kn else dict(lf=dict(f=(-.42,.08,.15),k=(.6,0,-1),fd=(.2,0,-1),up=(1,0,0)),rf=dict(f=(.34,-.12,.08),k=(1,-.1,.2)))
    o=fig(pel=(0,0,.92 if not kn else .52),pitch=6 if h[2]>b else 16,tw=g*26,hyaw=g*8,**lg,L=dict(h=(h[0],h[1]+.04,h[2]),ax=(0,-.2,1)),R=dict(h=(h[0],h[1]-.05,h[2]-.03),ax=(0,.2,1)));m_=(o['hand.L']+o['hand.R'])/2
    (band if bd else cable)((.10,1.33 if bd else 1.25,az),m_)
O('woodchop_abwaerts','high_to_low_cable_rotation',66,lambda:chop(0,0,0,0),lambda:chop(1,0,0,0))
O('chop_band_halbkniend','half_kneeling_high_to_low',66,lambda:chop(0,0,1,1),lambda:chop(1,0,1,1))
O('woodchop_aufwaerts','low_to_high_cable_rotation',66,lambda:chop(0,1,0,0),lambda:chop(1,1,0,0))
O('chop_band_aufwaerts','low_to_high_band_chop',66,lambda:chop(0,1,1,0),lambda:chop(1,1,1,0))
def f(s):
    cablestack(.62,0,2.15,1.95);o=fig(pel=(-.06,0,.94),pitch=12,**legs(-.05,.12),**(arms(h=(.28,.05,1.18),ax=(-.3,0,1),e=(-.8,.25,-1)) if not s else arms(h=(.20,.16,.80),ax=(.8,0,.5),e=(-1,.2,0))));k=np.array([.34,0,1.36 if not s else 1.02]);cable((.56,0,1.95),k);[tube([k,o['hand.'+q]],.012,ROPE) for q in'LR']
O('trizeps_seil','tri_pd_rope',20,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    post(1.35,0,1.9);o=fig(pel=(0,0,.95),**legs(0,.13),**(arms(h=(.34,.44,1.38),ax=(0,-1,0),e=(.1,1,0)) if not s else arms(h=(.04,.46,1.70),ax=(0,-1,0),e=(.1,1,-.05))));[(band((1.33,.03*g,1.40),o['hand.'+q]),handle(o,q)) for g,q in((1,'L'),(-1,'R'))]
O('aussenrotation_90_band','scarecrow_band',40,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    o=fig(pel=(0,0,.955),**legs(0,.12),**(arms(h=(.10,.46,1.13),ax=(0,-1,0),e=(0,1,.25)) if not s else arms(h=(.06,.46,1.72),ax=(0,-1,0),e=(0,1,-.1))));dbs(o)
O('scarecrow','scarecrow',66,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Kurzhanteln stehend
def f(s):
    o=fig(stand(),**(arms(d=(.35,.45,-1),ax=(.3,-1,.2)) if not s else arms(h=(.50,.09,1.38),ax=(.2,0,1),e=(-.2,1,-.3))));dbs(o)
O('fliegende_stand','standing_dumbbell_fly',56,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    o=fig(stand(),**(HANG if not s else arms(d=(.45,.55,1),ax=(-.6,0,.5))));dbs(o)
O('y_raise','y_raise',56,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    o=fig(stand(),**(arms(d=(.16,.10,-1),ax='P') if not s else arms(d=(.08,.10,1),ax='P')));dbs(o)
O('frontheben_ueberkopf','full_range_front_raise',42,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    o=fig(pel=(0,0,.955),**legs(0,.11),**arms(h=(-.20,.24,.84 if not s else .87),ax='P',e=(-1,.2,0),wd=None));bar2(o)
def f(s):
    o=fig(pel=(0,0,.955),**legs(0,.11),**arms(d=(-.30,.10,-1),ax='P' if 1 else 'S',fist=.35 if not s else 1));c=(o['hand.L']+o['hand.R'])/2;barbell(c+np.array([-.0,0,-.03 if not s else .015]))
O('wrist_curl_hinten','wrist_btb',215,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Halbkniend, Langsitz
HK=dict(lf=dict(f=(.36,.12,.08),k=(1,.1,.2)),rf=dict(f=(-.42,-.10,.15),k=(.6,0,-1),fd=(.2,0,-1),up=(1,0,0)))
def f(s,w):
    P=dict(pel=(0,0,.52),**HK)
    if w=='lh': o=fig(P,arms(h=(.14,.26,1.06),ax='P',e=(.1,.5,-1)) if not s else arms(d=(.02,.14,1),ax='P'));bar2(o,L=1.8)
    if w=='kh2': o=fig(P,arms(h=(.24,.13,1.10),ax='S',e=(.1,.3,-1)) if not s else arms(d=(.02,.10,1),ax='P'));dbs(o)
    if w in('kh','kb'):
        o=fig(P,R=dict(h=(.10,-.22,1.10),ax=(.7,.5,0) if w=='kh' else (0,.5,1),e=(.1,-.5,-1)) if not s else dict(d=(.02,-.06,1),ax=(1,.3,0)),L=arm('L',d=(.15,.5,-.8),ax='N'))
        if w=='kh': db(o,'R')
        else: kettlebell(o['hand.R'],(.25,-.45,-1) if not s else (-.55,-.5,-.75),(0,.6,1) if not s else (1,.3,0))
O('halbkniend_lh','hk_press',40,lambda f=f:f(0,'lh'),lambda f=f:f(1,'lh'))
O('halbkniend_arnold','half_kneeling_arnold_press',40,lambda f=f:f(0,'kh2'),lambda f=f:f(1,'kh2'))
O('halbkniend_kh','hk_press_db',40,lambda f=f:f(0,'kh'),lambda f=f:f(1,'kh'))
O('halbkniend_kb','hk_press_kb',40,lambda f=f:f(0,'kb'),lambda f=f:f(1,'kb'))
def f(s,w):
    P=dict(pel=(0,0,.125),**legs(.86,.22,.08,k=(0,.1,1),fd=(.25,.05,1)))
    if w=='lh': o=fig(P,arms(h=(.16,.28,.66),ax='P',e=(.1,.5,-1)) if not s else arms(d=(.02,.16,1),ax='P'));bar2(o,L=1.8)
    if w=='kb':
        o=fig(P,arms(h=(.10,.20,.68),ax=(0,-.5,1),e=(.1,.5,-1)) if not s else arms(d=(.02,.08,1),ax=(1,-.3,0)));[kettlebell(o['hand.'+q],(.25,.45*g,-1) if not s else (-.55,.5*g,-.75),(0,-.6*g,1) if not s else (1,-.3*g,0)) for g,q in((1,'L'),(-1,'R'))]
    if w=='alt':
        U=lambda q:arm(q,d=(.02,.08,1),ax='N');D=lambda q:arm(q,h=(.10,.24,.70),ax='N',e=(.1,.5,-1));o=fig(P,L=U('L') if not s else D('L'),R=D('R') if not s else U('R'));dbs(o)
    if w=='sa': o=fig(P,R=arm('R',h=(.10,.24,.70),ax='N',e=(.1,.5,-1)) if not s else arm('R',d=(.02,.08,1),ax='N'),L=arm('L',d=(.35,.6,-.7),ax='N'));db(o,'R')
O('z_press','zpress',34,lambda f=f:f(0,'lh'),lambda f=f:f(1,'lh'))
O('z_press_kb','zpress_kb',34,lambda f=f:f(0,'kb'),lambda f=f:f(1,'kb'))
O('z_press_alternierend','alternating_dumbbell_z_pre',34,lambda f=f:f(0,'alt'),lambda f=f:f(1,'alt'))
O('z_press_einarmig','zpress_sa',34,lambda f=f:f(0,'sa'),lambda f=f:f(1,'sa'))
# ---------- Schrägbank, Bauchlage
def face(ang=35):
    a=math.radians(ang);p=np.array([.0,0,.52]);u=np.array([math.cos(a),0,math.sin(a)]);pad(p,p+u*.86);cyl((.10,0,.04),(.30,0,.62),.03,FRAME);cyl((.62,0,.04),(.56,0,.80),.03,FRAME);cyl((.05,0,.04),(.68,0,.04),.03,FRAME)
    for x in(.08,.66): cyl((x,-.25,.03),(x,.25,.03),.025,FRAME)
def FACE(ang=35,**k): a=math.radians(ang);return dict(pel=(-.03,0,.66),pitch=90-ang,nk=-10,lf=dict(f=(-.58,.14,.14),k=(1,.1,-.4),fd=(.6,0,-.8)),rf=dict(f=(-.58,-.14,.14),k=(1,-.1,-.4),fd=(.6,0,-.8)),**k)
def f(w,s):
    face();HG=arms(d=(.05,.12,-1),ax='N')
    A={'t':arms(d=(.02,1,-.02),ax=(1,0,0)),'fly':arms(d=(-.05,1,-.04),ax=(1,0,0)),'front':arms(d=(1,.18,.55),ax='U'),'clean':arms(h=(.56,.34,1.10),ax=(0,-1,0),e=(-.3,1,-.2)),'lat':arms(d=(.35,1,.0),ax=(1,0,0))}[w]
    o=fig(FACE(),HG if not s else A);dbs(o)
O('t_raise_schraegbank','batwing_t_raise',52,lambda f=f:f('t',0),lambda f=f:f('t',1))
O('reverse_fly_schraegbank','rev_fly_incline',52,lambda f=f:f('fly',0),lambda f=f:f('fly',1))
O('frontheben_schraegbank','incline_front_raise',20,lambda f=f:f('front',0),lambda f=f:f('front',1))
O('clean_schraegbank','incline_dumbbell_clean',34,lambda f=f:f('clean',0),lambda f=f:f('clean',1))
def f(s):
    # Seitlage auf der Schrägbank, Blick zur Kamera
    face(35);a=35
    o=fig(pel=(.02,0,.70),pitch=90-a,turn=-90,nk=0,sb=0,L=dict(h=(.80,-.32,1.0),ax=(0,0,1),e=(1,-.3,0),fist=.3),R=dict(h=(.28,-.16,.98),ax=(1,0,0)) if not s else dict(h=(.28,-.06,1.52),ax=(1,0,0)),lf=dict(f=(-.56,-.05,.09),k=(0,-1,0),fd=(-.1,-1,0)),rf=dict(f=(-.40,-.28,.09),k=(0,-1,0),fd=(.0,-1,0)));db(o,'R')
O('seitheben_schraegbank','lat_incline side_raise_lying_incl',6,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    inc();o=fig(INC(),**(arms(h=(-.62,.20,1.00),ax='P',e=(-.2,.3,1)) if not s else arms(h=(-.34,.20,1.46),ax='P')));bar2(o,L=1.5,pl=.16)
O('skull_crusher_schraegbank','skull_incline',26,lambda f=f:f(0),lambda f=f:f(1))
def f(s,fr=0):
    bench(-.10,.90,.86,legs=False);
    for x in(.05,.75): cyl((x,-.22,.03),(x,.22,.03),.03,FRAME);cyl((x,0,.03),(x,0,.78),.035,FRAME)
    for y in(-.2,.2): cyl((.60,y,.80),(.60,y,.52),.016,STEEL);cyl((.60,y-.05,.52),(.60,y+.05,.52),.018,DARK)
    lg=legs(-.42,.09,.16,k=(-.2,0,1) if 0 else (1,0,-.2),fd=(.3,0,-1)) if not s else dict(lf=dict(f=(-.98,.09,1.02),k=(0,0,-1),fd=(-1,0,-.2),up=(0,0,-1)),rf=dict(f=(-.98,-.09,1.02),k=(0,0,-1),fd=(-1,0,-.2),up=(0,0,-1)))
    if fr: lg=dict(lf=dict(f=(-.34,.05,.30),k=(.2,1,-.6),fd=(-.2,-.6,-1)),rf=dict(f=(-.34,-.05,.30),k=(.2,-1,-.6),fd=(-.2,.6,-1))) if not s else dict(lf=dict(f=(-.60,.05,.90),k=(-.3,1,-.1),fd=(-1,-.5,0),up=(0,0,-1)),rf=dict(f=(-.60,-.05,.90),k=(-.3,-1,-.1),fd=(-1,.5,0),up=(0,0,-1)))
    o=fig(pel=(-.14,0,.985),pitch=90,nk=-14,**lg,**arms(h=(.60,.20,.53),ax='P',e=(0,1,0)))
O('reverse_hyper','rev_hyper',14,lambda f=f:f(0),lambda f=f:f(1))
O('reverse_hyper_frog','reverse_hyper_frog_pump',-36,lambda f=f:f(0,1),lambda f=f:f(1,1))
def f(s):
    box((.20,0,.66),(.34,.40,.16),PAD,bev=.07);cyl((.20,0,.04),(.20,0,.60),.04,FRAME);box((-.40,0,.72),(.05,.42,.34),FRAME);cyl((-.50,0,.04),(-.45,0,.9),.03,FRAME);cyl((-.55,0,.04),(.45,0,.04),.035,FRAME)
    for x in(-.5,.42): cyl((x,-.28,.03),(x,.28,.03),.03,FRAME)
    for y in(-.13,.13): cyl((-.20,y-.08,.82),(-.20,y+.08,.82),.05,PAD)
    K=dict(f=(-.28,.10,.72),k=(.2,0,-1),fd=(-.25,0,-1),up=(1,0,0));
    if not s: o=fig(pel=(.60,0,.80),pitch=88,nk=-8,**dict(lf=dict(K,f=(-.27,.10,.74)),rf=dict(K,f=(-.27,-.10,.74))),**arms(h=(1.0,.09,.60),ax='U',e=(.3,1,-.4)))
    else: o=fig(pel=(.16,0,1.20),pitch=4,**dict(lf=dict(K,f=(-.27,.10,.74)),rf=dict(K,f=(-.27,-.10,.74))),**arms(h=(.38,.08,1.44),ax='U',e=(.2,1,-.6)))
O('glute_ham_raise','ghr',10,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Maschinen
def f(s):
    box((-.02,0,.44),(.40,.40,.09),PAD,bev=.03);cyl((0,0,.03),(0,0,.40),.04,FRAME);box((.40,0,1.02),(.10,.26,.46),PAD,bev=.03);cyl((.50,0,.05),(.50,0,1.2),.04,FRAME);cyl((-.1,0,.04),(1.0,0,.04),.035,FRAME);cyl((1.0,0,.04),(1.0,0,1.95),.045,FRAME);cyl((1.0,0,1.95),(.70,0,1.95),.035,FRAME)
    o=fig(pel=(.02,0,.60),pitch=6,nk=-6,**legs(.40,.20),**(arms(h=(.56,.24,1.52),ax='P') if not s else arms(h=(.20,.34,1.18),ax='P',e=(-1,.6,-.1))))
    for g,q in((1,'L'),(-1,'R')): h=o['hand.'+q];cyl((.95,.28*g,1.90),h+np.array([.02,0,.02]),.022,STEEL);handle(o,q,.16);plate((.98,.40*g,1.45),(0,1,0),.17,.05);cyl((.98,.05*g,1.45),(.98,.40*g,1.45),.02,STEEL)
O('high_row','high_row',34,lambda f=f:f(0),lambda f=f:f(1))
def f(s,dec=0):
    a=70 if dec else 52;r=math.radians(a);box((.0,0,.44),(.42,.38,.09),PAD,bev=.03);pad((-.18,0,.50),(-.18-math.cos(r)*.85,0,.50+math.sin(r)*.85));cyl((0,0,.03),(0,0,.40),.04,FRAME);cyl((-.60,0,.03),(-.52,0,1.25),.045,FRAME);cyl((-.62,0,.04),(.35,0,.04),.035,FRAME);
    for x in(-.6,.33): cyl((x,-.3,.03),(x,.3,.03),.03,FRAME)
    sh=np.array([-.05-.47*math.cos(r),0,.60+.47*math.sin(r)]);d=np.array([math.cos(math.radians(-28 if dec else 48)),0,math.sin(math.radians(-28 if dec else 48))])
    h=sh+d*(.16 if not s else .55);y=.34 if not s else .24
    o=fig(pel=(-.04,0,.60),pitch=-(90-a),nk=10,**legs(.44,.20),**arms(h=(h[0],y,h[2]),ax='P',e=(-.4,1,-.5)))
    for g,q in((1,'L'),(-1,'R')): k=o['hand.'+q];pv=np.array([-.45,.42*g,1.55 if not dec else 1.45]) if 1 else 0;cyl(pv,k+np.array([0,.10*g,0]),.024,STEEL);cyl(k+np.array([0,.10*g,0]),k-np.array([0,.07*g,0]),.018,DARK);plate(pv+np.array([.10,.10*g,-.02]),(0,1,0),.17,.05)
    cyl((-.45,-.42,1.55 if not dec else 1.45),(-.45,.42,1.55 if not dec else 1.45),.035,FRAME);cyl((-.52,0,1.2),(-.45,0,1.55 if not dec else 1.45),.04,FRAME)
O('schraegbank_maschine','incl_machine',34,lambda f=f:f(0),lambda f=f:f(1))
O('negativ_brustpresse','machine_press_decline',34,lambda f=f:f(0,1),lambda f=f:f(1,1))
def f(s):
    # Beinpresse 45°, ein Bein
    pad((-.14,0,.34),(-.86,0,.80),.42);pad((-.14,0,.34),(.20,0,.44),.42);cyl((-.5,0,.04),(-.5,0,.5),.04,FRAME);cyl((-.6,0,.04),(1.5,0,.04),.04,FRAME)
    u=n_([1,0,1]);c=np.array([.0,0,.52])+u*.93
    for y in(-.34,.34): cyl((.15,y,.20),(1.45,y,1.50),.026,STEEL);cyl((1.45,y,0),(1.45,y,1.50),.03,FRAME)
    R=np.stack([u,[0,1,0],np.cross(u,[0,1,0])],1);off=.10 if not s else .155
    box(c+u*off+np.array([-.05,0,.05]),(.05,.60,.50),FRAME,R)
    for g in(1,-1): plate(c+u*(off+.14)+np.array([0,.42*g,0]),(0,1,0),.20,.06);cyl(c+u*(off+.14)+np.array([0,.25*g,0]),c+u*(off+.14)+np.array([0,.45*g,0]),.02,STEEL)
    an=c-u*.02;ft=n_(u*.35+np.array([-1,0,1])*.9) if not s else n_(u*.95+np.array([-1,0,1])*.62)
    o=fig(pel=(-.02,0,.50),pitch=-60,nk=18,rf=dict(f=tuple(an+np.array([0,-.10,0])),k=(-.6,-.1,1),fd=tuple(n_(np.array([-1,0,1])*.9-u*.35) if not s else n_(np.array([-1,0,1])*.8+u*.45))),lf=dict(f=(.62,.22,.08),k=(1,.2,1)),**arms(h=(-.02,.26,.40),ax='N',e=(-1,.5,0)))
O('wadenheben_beinpresse_einbeinig','calf_lp_sl',16,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    cyl((.34,0,.04),(.34,0,1.15),.04,FRAME);box((.28,0,.92),(.09,.34,.20),PAD,bev=.03);cyl((-.5,0,.04),(.6,0,.04),.035,FRAME);cyl((.45,-.28,1.15),(.45,.28,1.15),.018,STEEL);cyl((.34,0,1.15),(.45,0,1.15),.02,FRAME)
    for x in(-.48,.58): cyl((x,-.28,.03),(x,.28,.03),.03,FRAME)
    a=(-.02,-.10,.14) if not s else (-.40,-.10,.62)
    o=fig(pel=(.06,0,.955),pitch=10,lf=dict(f=(.06,.10,.08),k=(1,0,0)),rf=dict(f=(.02,-.10,.12),k=(1,0,0)) if not s else dict(f=(-.38,-.10,.58),k=(.6,0,-1),fd=(-.3,0,-1)),**arms(h=(.45,.20,1.17),ax='P',e=(-1,.6,0)));k=o['an.R']+np.array([-.075,0,.03]) if not s else o['an.R']+np.array([-.02,0,.08]);cyl(k-np.array([0,.09,0]),k+np.array([0,.09,0]),.045,PAD);pv=np.array([.10,-.30,.53]);e=k+np.array([0,-.18,0]);cyl(pv,e,.02,STEEL);cyl(e,k,.016,STEEL);cyl(pv,(.34,-.02,.53),.022,FRAME)
O('beinbeuger_stehend','standing_single_leg_leg_cu',14,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    wall(-.28);o=fig(pel=(-.08,0,.93),pitch=-2,**legs(.10,.12),**(arms(h=(-.15,.44,1.60),ax='P',e=(-.2,1,-1),fist=.1) if not s else arms(h=(-.15,.24,2.0),ax='P',e=(-.2,1,-.3),fist=.1)))
O('wall_slide','wall_slide tspine',56,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    wall(-.34);o=fig(pel=(-.12,0,.92),pitch=-4,**legs(.24,.11,fd=(1,0,0) if not s else (1,0,.55),z=.08 if not s else .095,k=(1,0,0) if 0 else None),**arms(h=(.0,.24,.92),ax='N',e=(-.6,1,0)))
O('tibialis_raise','wall_tibialis_raise',20,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    smith(.62 if not s else 1.05,-.52 if not s else -.66,.72) if 0 else None
    z=.52 if not s else .96;x=-.34 if not s else -.52
    smith(z+.08,x-.02);o=fig(pel=(0,0,.50),pitch=88,nk=-10,**puh(.44,.17),lf=dict(f=(-.42,.12,.07),k=(1,0,-.8),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(x,-.10,z),k=(.4,0,-1) if not s else (-.2,0,-1),fd=(-.1,0,1) if 0 else (-1,0,.1) if 0 else (.9,0,.2) if 0 else (-.35,0,1) if 0 else (1,0,0) if 0 else (-.9,0,.0) if 0 else (1,0,.05),up=(0,0,-1)) if 0 else dict(f=(x,-.10,z),k=(.4,0,-1) if not s else (-.1,0,-1),fd=(1,0,0),up=(0,0,-1)))
O('kickback_multipresse','smith_machine_kickback',24,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Ringe, Stange
def rings(a,b,top=2.35,w=.25):
    for h,g in((a,1),(b,-1)):
        h=np.asarray(h,float);ring(h+np.array([0,0,.085]),(1,0,.1),.095,.013,STEEL);tube([h+np.array([0,0,.18]),(0,w*g,top)],.010,BAND)
    cyl((0,-.7,top),(0,.7,top),.03,FRAME)
def f(s):
    a=math.radians(36 if not s else 48);ank=np.array([.95,0,.10]) ;u=np.array([-math.cos(a),0,math.sin(a)]);p=ank+u*.89
    o=fig(pel=tuple(p),pitch=-(90-math.degrees(a)),nk=6,lf=dict(f=(.95,.08,.10),k=(0,0,1),fd=(.3,0,1)),rf=dict(f=(.95,-.08,.10),k=(0,0,1),fd=(.3,0,1)),**(arms(h=(-.16,.22,1.32),ax='N') if not s else dict(L=dict(h=(-.10,.86,1.34),ax=(1,0,0)),R=dict(h=(-.14,-.20,1.16),ax=(1,0,0),e=(-1,-.4,-.4)))));rings(o['hand.L'],o['hand.R'],2.3,.3)
O('archer_ring_row','archer_ring_row',40,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    plybox(.42,.86,.55);pullbar(0,2.05)
    o=fig(pel=(-.02,0,.92) if not s else (-.02,0,1.42),pitch=-10 if not s else -14,nk=-4,**legs(.56,.10,.63,k=(.6,0,1),fd=(1,0,.3)),**arms(h=(0,.30,2.05),ax='P',e=(-.3,1,-.6)))
O('klimmzug_fuesse_erhoeht','feet_elevated_pull_up',26,lambda f=f:f(0),lambda f=f:f(1))
