from poses import *
O=sc_
# ---------- Rückenlage / Bauch
def f(s,sm=0):
    L_=VERT if not s else legs(-.02,.07,1.21,k=(-1,0,0),fd=(-.5,0,1))
    if sm:
        z=1.10 if not s else 1.30;L_=legs(-.02,.12,z-.07,k=(.4,0,1),fd=(-1,0,.0))
    o=fig(sup(.125 if not s else .345),L_,arms(d=(1,.35,-.06 if not s else -.02),ax='P'),pitch=-90 if not s else -116,nk=8 if not s else 26)
    if s: pass
    if sm: smith(z,-.06)
O('beckenheben_bauch','bottoms_up supine_abdominal_hip_thrus',8,lambda f=f:f(0),lambda f=f:f(1))
O('beckenheben_multipresse','smith_machine_abdominal_hi',26,lambda f=f:f(0,1),lambda f=f:f(1,1))
def cr(sp=0,**k): return fig(sup(.125),sp=sp,nk=8+sp*.5,**k)
O('toe_touch_crunch','toe_touch_crunch l_crunch',8,lambda:cr(2,**VERT,**arms(d=(.05,.05,1),ax='P',fist=0)),lambda:cr(44,**VERT,**arms(h=(-.02,.07,.90),ax='P',fist=0)))
O('alternating_toe_touch','alternating_toe_touch',8,lambda:cr(2,**LONG,**arms(d=(-1,.15,.15),ax='P',fist=0)),lambda:cr(46,lf=LONG['lf'],rf=VERT['rf'],L=arm('L',h=(.0,-.06,.92),ax='P',fist=0),R=arm('R',d=(.6,1,-.55),ax='P',fist=0)))
def f(s):
    o=fig(sup(.125),sp=2+20*s,nk=4+10*s,lf=LONG['lf'],rf=BENT['rf'],**arms(h=(-.10,.06,.05),ax='P',e=(0,1,-.2),fist=.1))
O('modified_curl_up','modified_curl_up',12,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    o=fig(sup(.125),sp=18+6*s,nk=14,**legs(.86,.07,.30,k=(0,.1,1),fd=(.6,0,1)),**(arms(h=(-.36,.06,.74),ax='P') if not s else arms(h=(-1.02,.07,.42),ax='P')));db(o,'L',ax=(0,1,0)) if 0 else dumbbell((o['hand.L']+o['hand.R'])/2,(0,1,0),.34)
O('hollow_pullover','hollow_body_pullover',8,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    if not s: o=fig(sup(.125),BENT,**arms(h=(-.38,.17,.34),ax='N',e=(.6,1,-.4)))
    else: o=fig(pel=(0,0,.125),pitch=-4,sp=8,**BENT,**arms(d=(.02,.10,1),ax='N'))
    dbs(o)
O('situp_press','press_sit_up',14,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    if not s: o=fig(sup(.125),**legs(.87,.09,.16,k=(0,.1,1),fd=(.6,0,1)),**arms(d=(1,.3,.12),ax='N'))
    else: o=fig(pel=(0,0,.125),pitch=-14,sp=14,lf=LONG['lf'],rf=dict(f=(.40,-.10,.36),k=(.3,0,1),fd=(1,0,-.1)),L=arm('L',h=(.34,.12,.66),ax='U',e=(-.5,.2,-1)),R=arm('R',h=(-.34,.28,.34),ax='U',e=(-1,.3,.3)))
O('sprinter_situp','sprinter_sit_up',10,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    x,z=(.86,.30) if not s else (.02,.99)
    o=fig(sup(.125),**ADOWN,**legs(x,.17,z,k=(0,.1,1) if not s else (-1,0,0),fd=(.5,-.15,1) if not s else (-.6,-.1,1)));ball((x+(.06 if not s else .0),0,z+.04),.20,FRAME)
O('beinheben_ball','stability_ball_leg_raise',10,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    if not s: o=fig(sup(.125),**legs(.86,.09,.20,k=(0,.1,1),fd=(.5,0,1)),**arms(h=(-.96,.20,.34),ax=(0,0,1),fist=.1));ball((-.98,0,.34),.20,FRAME)
    else: o=fig(sup(.125),sp=40,nk=20,**legs(.42,.18,.84,k=(0,0,1),fd=(-.2,0,1)),**arms(h=(.10,.19,.86),ax=(0,0,1),fist=.1));ball((.26,0,.86),.20,FRAME)
O('swiss_ball_pass','swiss_ball_hand_to_foot_pa',10,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    z=.78 if not s else .88
    smith(z,-.44);o=fig(sup(.125),BENT,sp=2+24*s,nk=4,**arms(h=(-.44+.0*s,.26,z),ax='P'))
O('crunch_multipresse','smith_machine_crunch',28,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    box((.55,0,.40),(.34,.34,.10),PAD,bev=.03);cyl((.55,0,.03),(.55,0,.36),.04,FRAME);box((.55,0,.02),(1.0,.5,.04),FRAME)
    for y in(-.14,.14): cyl((1.20,y-.08,.60),(1.20,y+.08,.60),.055,PAD);cyl((1.30,y-.08,.42),(1.30,y+.08,.42),.055,PAD)
    cyl((.75,0,.36),(1.45,0,.44),.03,FRAME);cyl((1.42,-.2,.40),(1.42,.2,.40),.02,FRAME);cyl((1.42,0,.04),(1.42,0,.5),.03,FRAME)
    lg=legs(1.27,.12,.50,k=(0,.1,1),fd=(.2,0,1))
    if not s: o=fig(pel=(.50,0,.57),pitch=-104,sp=-16,nk=-8,**lg,**arms(d=(-.6,.1,-.6) if 0 else (-1,.15,.1),ax='P',fist=.2))
    else: o=fig(pel=(.50,0,.57),pitch=14,sp=22,**lg,**arms(h=(1.15,.12,.70),ax='P',fist=.2))
O('ghd_situp','situp_w_ghd',8,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    a=arms(h=(-1.0,.30,.20),ax='P',fist=.9) if not s else arms(h=(-.44,.62,.60),ax='P')
    o=fig(sup(.125),BENT,**a);tube([o['hand.L'],o['hand.R']],.012,BAND)
O('band_pullover','supine_band_pullover_apart',34,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    cablestack(1.35,0,1.6,.18);ba=(1.30,0,.18)
    o=fig(sup(.125),**legs(.60,.13,.08,k=(0,.1,1),fd=(1,0,0)),**(arms(h=(.06,.14,.26),ax='P',e=(0,1,.1)) if not s else arms(h=(-.34,.14,.30),ax='P',e=(-.1,1,.25))));grip(o);cable(ba,(o['hand.L']+o['hand.R'])/2)
O('upright_row_liegend','cable_upright',24,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    bench(.42,1.05,.42);o=fig(sup(.125 if not s else .40),pitch=-90 if not s else -113,**ADOWN,**legs(.60,.11,.53,k=(-.3,.1,1),fd=(.5,0,1)))
O('beinbeuger_bruecke','ham_bridge',10,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    o=fig(sup(.38 if not s else .27),pitch=-116 if not s else -102,**ADOWN,**legs(.34 if not s else .74,.11,.09,k=(.1,.1,1),fd=(1,0,.5)))
O('hamstring_walkout','ham_walk',10,lambda f=f:f(0),lambda f=f:f(1))
O('beinheben_einzeln','active_straight_leg_raise',10,lambda:fig(sup(.125),**ADOWN,**LONG),lambda:fig(sup(.125),**ADOWN,lf=LONG['lf'],rf=dict(f=(.10,-.08,.97),k=(-1,0,.2),fd=(-.4,0,1))))
def f(s):
    o=fig(sup(.125 if not s else .34),pitch=-90 if not s else -112,**arms(h=(.06,.14,.36 if not s else .50),ax=(0,0,-1),e=(-.5,1,-.5)),lf=dict(f=(.34,.05,.10),k=(.2,1,.55),fd=(.5,-1,.1)),rf=dict(f=(.34,-.05,.10),k=(.2,-1,.55),fd=(.5,1,.1)));dumbbell((o['hand.L']+o['hand.R'])/2,(0,1,0),.36,.075)
O('frog_pump','frog_pump_db',36,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Landmine
def LM(h,piv=(1.95,0,.05)): landmine(h,piv)
def f(s,b):
    lg=legs(0) if not b else dict(lf=foot('L',.02,.10),rf=dict(f=(-.34,-.10,.14),k=(1,-.1,0),fd=(.7,0,-.7)))
    h=(.26,-.02,.86) if not s else (.44,-.02,.36)
    o=fig(pel=(-.02,0,.94) if not s else (-.30,0,.84),pitch=4 if not s else 70,nk=0 if not s else -22,**lg,**arms(h=(h[0],.045,h[2]),ax='N'));LM((h[0],0,h[2]))
O('landmine_rdl','landmine_romanian_deadlift',24,lambda f=f:f(0,0),lambda f=f:f(1,0))
O('landmine_rdl_bstance','b_stance_landmine_rdl',24,lambda f=f:f(0,1),lambda f=f:f(1,1))
def f(s):
    o=fig(pel=(0,0,.125),pitch=-4,**LONG,**(arms(h=(.28,.045,.56),ax=(0,-.3,1),e=(-.3,.8,-1)) if not s else arms(h=(.46,.045,.98),ax=(0,-.3,1))));LM((.28,0,.56) if not s else (.46,0,.98),(2.05,0,.05))
O('landmine_langsitz','landmine_goblet_z_press',24,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    K=dict(lf=dict(f=(-.40,.14,.07),k=(1,0,-.9),fd=(-1,0,-.1),up=(0,0,-1)),rf=dict(f=(-.40,-.14,.07),k=(1,0,-.9),fd=(-1,0,-.1),up=(0,0,-1)))
    o=fig(pel=(0,0,.515),pitch=4+6*s,**K,**(arms(h=(.28,.045,.92),ax=(0,-.3,1),e=(-.3,.8,-1)) if not s else arms(h=(.52,.045,1.32),ax=(0,-.3,1))));LM((.28,0,.92) if not s else (.52,0,1.32),(2.05,0,.05))
O('landmine_kniestand','tall_kneeling_landmine_gob',24,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    h=(.30,0,1.16) if not s else (.34,-.20,.78)
    o=fig(pel=(0,0,.90) if not s else (-.22,-.22,.56),pitch=6 if not s else 34,nk=0 if not s else -10,lf=foot('L',0,.44,out=14),rf=foot('R',0,.44,out=14),**dict(L=dict(h=(h[0],h[1]+.045,h[2]),ax=(0,-.3,1),e=(-.3,.8,-1)),R=dict(h=(h[0],h[1]-.045,h[2]),ax=(0,.3,1),e=(-.3,-.8,-1))));LM(h)
O('landmine_seitkniebeuge','landmine_lateral_squat',58,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    if not s: h=(.16,-.24,1.02);o=fig(pel=(-.12,0,.62),pitch=8,lf=dict(f=(.34,.10,.08),k=(1,0,0)),rf=dict(f=(-.62,-.10,.17),k=(1,0,-.6),fd=(.6,0,-.8)),R=dict(h=h,ax=(0,0,1),e=(-.6,-.4,-1)),L=arm('L',d=(.1,.4,-1),ax='N'))
    else: h=(.50,-.14,1.70);o=fig(pel=(.10,0,.97),pitch=6,lf=dict(f=(.10,.06,.08),k=(1,0,0)),rf=dict(f=(.42,-.10,.62),k=(1,0,.6),fd=(.9,0,-.3)),R=dict(h=h,ax=(0,0,1)),L=arm('L',d=(-.2,.4,-1),ax='N'))
    LM(h)
O('landmine_hip_lock','landmine_lunge_to_hip_lock',20,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    h=(.56,0,1.46) if not s else (.30,-.52,.94)
    o=fig(pel=(0,0,.93) if not s else (-.04,-.03,.86),pitch=8 if not s else 14,tw=0 if not s else -34,hyaw=0 if not s else 10,lf=foot('L',0,.24,out=14) if not s else dict(f=(-.02,.26,.11),k=(1,-.3,0),fd=(1,-.5,-.2)),rf=foot('R',0,.24,out=14),L=dict(h=(h[0],h[1]+.045,h[2]),ax=(0,-.3,1)),R=dict(h=(h[0],h[1]-.045,h[2]),ax=(0,.3,1)));LM(h)
O('landmine_rotation','landmine_rotation',52,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    if not s: h=(.28,-.44,.90);o=fig(pel=(-.06,-.02,.84),pitch=16,tw=-34,lf=dict(f=(-.02,.24,.11),k=(1,-.3,0),fd=(1,-.5,-.2)),rf=foot('R',0,.24,out=14),L=dict(h=(.28,-.395,.90),ax=(0,-.3,1)),R=dict(h=(.28,-.485,.90),ax=(0,.3,1)))
    else: h=(.58,.02,1.62);o=fig(pel=(.02,0,.94),pitch=8,tw=22,lf=foot('L',0,.24,out=14),rf=dict(f=(-.02,-.24,.12),k=(1,.3,0),fd=(1,.5,-.3)),R=dict(h=h,ax=(0,.2,1)),L=arm('L',h=(.10,.24,.98),ax='N'))
    LM(h)
O('landmine_rotation_press','landmine_rotation_to_press',52,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    h=(.22,-.14,.72) if not s else (.22,-.14,1.30)
    o=fig(pel=(0,0,.94),pitch=8,**legs(0,.14),R=dict(h=h,ax=(0,1,0),e=(-.1,-1,.8)),L=arm('L',h=(.06,.22,.98),ax='N',e=(-.3,1,0)));LM(h,(1.95,-.14,.05))
O('landmine_upright','single_arm_landmine_uprigh',48,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    piv=(-1.55,-.34,.05);h=(.22,-.34,.36) if not s else (-.02,-.36,.78)
    o=fig(pel=(-.30,0,.80),pitch=68,nk=-20,tw=0 if not s else -10,lf=foot('L',.10,.10),rf=foot('R',-.38,.12),L=arm('L',h=(.14,.14,.62),ax='P',e=(-.5,1,0)),R=dict(h=h,ax=(1,0,0),e=(-.6,-.4,1)));LM(h,piv)
O('meadows_row','db_row_meadows',32,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Ausfallschritte, Kniebeugen
def f(s,b):
    lg=legs(0,.12) if not s else dict(lf=dict(f=(.10,.06,.08),k=(1,.1,0)),rf=dict(f=(-.52,.34,.17),k=(.8,.15,-.8),fd=(.7,-.2,-.8)))
    P=dict(pel=(-.01,0,.955)) if not s else dict(pel=(-.12,.06,.56),pitch=12)
    A=arms(h=(-.02+(.0 if not s else -.02),.38,1.42 if not s else 1.02),ax='P',e=(-.3,.3,-1)) if b else arms(h=(.28,.05,1.22 if not s else .86),ax='U',e=(-.3,1,-.6))
    o=fig(P,lg,A)
    if b: barbell(o['neck'],n=1)
O('curtsy','lat_lunge_curtsy crossover_lunge',62,lambda f=f:f(0,0),lambda f=f:f(1,0))
O('curtsy_lh','back_rack_curtsy_squat',48,lambda f=f:f(0,1),lambda f=f:f(1,1))
O('seitausfall_hinten','lat_lunge',50,lambda:fig(stand(),arms(h=(.28,.05,1.22),ax='U',e=(-.3,1,-.6))),lambda:fig(pel=(-.16,-.08,.62),pitch=24,nk=-8,lf=foot('L',.10,.10),rf=dict(f=(-.46,-.52,.14),k=(1,-.3,0),fd=(1,-.1,-.5)),**arms(h=(.30,.05,.92),ax='U',e=(-.3,1,-.6))))
def f(s):
    plybox(-.30,.22,.36)
    if not s: return fig(pel=(-.01,0,1.31),lf=foot('L',0,.05,.44),rf=dict(f=(.02,-.14,.50),k=(1,0,0)),**arms(h=(.28,.05,1.56),ax='U',e=(-.3,1,-.6)))
    return fig(pel=(-.16,.06,.94),pitch=18,nk=-6,lf=foot('L',0,.05,.44),rf=dict(f=(-.50,.34,.15),k=(1,.1,-.2),fd=(.7,-.1,-.7)),**arms(h=(.26,.05,1.24),ax='U',e=(-.3,1,-.6)))
O('curtsy_step_down','curtsy_step_down',24,lambda f=f:f(0),lambda f=f:f(1))
def f(s,w=0):
    plybox(-.34,.16,.34);A=arms(h=(.10,.20,1.64 if not s else 1.36),ax=(0,-.4,1),e=(-.2,.5,-1)) if w else arms(h=(.34,.06,1.60 if not s else 1.30),ax='U',e=(-.3,1,-.6))
    if not s: o=fig(pel=(-.01,0,1.29),lf=foot('L',0,.07,.42),rf=dict(f=(.16,-.11,.48),k=(1,0,0),fd=(1,0,.1)),**A)
    else: o=fig(pel=(-.14,0,.98),pitch=20,nk=-8,lf=foot('L',0,.07,.42),rf=dict(f=(.34,-.11,.10),k=(1,0,.3),fd=(1,0,.35)),**A)
    if w:
        for q in'LR': kettlebell(o['hand.'+q],(-.35,0,-1) if 0 else (.25,(.35 if q=='L' else -.35),-1),(0,-1,.4) if q=='L' else (0,1,.4))
O('box_step_down','box_step_down low_box_heel_tap',24,lambda f=f:f(0),lambda f=f:f(1))
O('box_step_down_kb','double_kb_front_rack_step',36,lambda f=f:f(0,1),lambda f=f:f(1,1))
def f(s):
    if not s: o=fig(stand(),arms(d=(.02,.30,1),ax='P'))
    else: o=fig(pel=(-.02,0,.56),pitch=4,lf=dict(f=(.38,.10,.08),k=(1,0,0)),rf=dict(f=(-.48,-.10,.17),k=(1,0,-.9),fd=(.6,0,-.8)),**arms(d=(.02,.30,1),ax='P'))
    bar2(o,L=1.8)
O('overhead_lunge','walk_lunge_oh',34,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    o=fig(squat(.44,-.24,16,.17,nk=0),**(arms(h=(.12,.32,1.06),ax='P',e=(.2,.5,-1)) if not s else arms(h=(.06,.46,1.46),ax='P',e=(-.2,1,-.2))));bar2(o)
O('sots_press','sots_press',38,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    post(1.25,.0,1.2)
    A=arms(h=(.30,.05,1.24),ax='U',e=(-.3,1,-.6)) if not s else arms(h=(.10,.05,.98),ax='U',e=(-.3,1,-.6))
    o=fig(stand(-.02),A,pel=(-.06,0,.94)) if not s else fig(pel=(-.44,0,.52),pitch=14,**legs(0,.15),**A)
    k=(o['kn.L'],o['kn.R']);b=np.array([-.065,0,-.02]);tube([(1.22,.02,.50),k[0]+b+[.05,.07,0],k[0]+b,k[1]+b,k[1]+b+[.05,-.07,0],(1.22,-.02,.50)],.014,BAND)
O('spanish_squat','spanish_squat',18,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    lg=dict(lf=dict(f=(.16,.24,.08),k=(1,.5,0),fd=(1,.4,0)),rf=dict(f=(-.20,-.24,.08),k=(1,-.9,0),fd=(1,-.9,0)))
    z=.28 if not s else .80
    o=fig(pel=(-.06,0,.54) if not s else (-.02,0,.90),pitch=18 if not s else 4,**lg,L=dict(h=(.24,.0,z),ax=(0,0,1) if 0 else (0,-1,0),e=(0,1,0)),R=dict(h=(-.24,.0,z),ax=(0,1,0),e=(0,-1,0)));barbell((0,0,z),(1,0,0),1.9)
O('straddle_squat','straddle_barbell_squat',58,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    o=fig(squat(.56,-.30,40),R=dict(h=(.06,-.36,.40),ax=(1,0,0)),L=arm('L',d=(.35,.2,-1),ax='N')) if not s else fig(stand(),R=dict(d=(.0,-.16,-1),ax=(1,0,0)))
    kettlebell(o['hand.R'],ax=(1,0,0))
O('suitcase_deadlift','suitcase_deadlift',40,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    bench(-.55,.45,.46);A=arms(h=(-.02,.40,1.0),ax='P',e=(-.2,.3,-1)) if not s else arms(h=(.44,.40,.86),ax='P',e=(-.6,.3,-.8))
    o=fig(pel=(0,0,.56),pitch=0 if not s else 58,nk=0 if not s else -20,**legs(.20,.40,out=22),**(arms(h=(-.02,.42,1.04),ax='P',e=(-.3,.3,-1)) if not s else arms(h=(.38,.42,.92),ax='P',e=(-.6,.3,-.6))));barbell(o['neck'],L=1.9)
O('good_morning_sitzend','good_morning_seated',34,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Carry
def carry(a): return dict(pel=(0,0,.95),pitch=3,lf=dict(f=(.28,.09,.09),k=(1,0,0),fd=(1,0,.25)),rf=dict(f=(-.30,-.09,.15),k=(1,0,0),fd=(.8,0,-.6)),**a)
def f():
    o=fig(carry(dict(L=arm('L',d=(.02,.05,1),ax='N'),R=arm('R',d=(.02,.12,-1),ax='N'))));dbs(o)
O('cross_body_carry','cross_body_carry',40,f)
def f():
    o=fig(carry(dict(L=arm('L',d=(.02,.05,1),ax=(1,-.3,0)),R=arm('R',h=(.10,.18,1.30),ax=(0,-.5,1),e=(.1,.5,-1)))));kettlebell(o['hand.L'],(-.5,.5,-.8),(1,0,0));kettlebell(o['hand.R'],(.25,-.45,-1),(0,1,.4))
O('mixed_rack_carry','mixed_rack_overhead_carry',40,f)
def f(r):
    if r==1:
        o=fig(pel=(-.16,0,.74),pitch=-14,**dict(lf=dict(f=(.16,.11,.08),k=(1,0,0)),rf=dict(f=(-.34,-.11,.12),k=(1,0,0),fd=(1,0,-.3))),**arms(h=(.44,.16,.98),ax='N'));sled(1.75,0,-1)
        for q in'LR': band(o['hand.'+q],(1.40,.18 if q=='L' else -.18,.42));handle(o,q)
    else:
        o=fig(pel=(.06,0,.82),pitch=34,nk=-16,lf=dict(f=(.34,.10,.08),k=(1,0,0)),rf=dict(f=(-.50,-.10,.18),k=(1,0,0),fd=(.6,0,-.8)),**arms(h=(.10,.34,.86),ax='N',e=(-1,.3,0)));sled(-1.55,0,1)
        for q in(1,-1): band((-1.15,.16*q,.42),(-.14,.17*q,.95),(.05,.17*q,.96) )
        band((.05,.17,.96),(.17,.10,.93),(.17,-.10,.93),(.05,-.17,.96))
O('schlitten_rueckwaerts','reverse_sled_drag sled_push_pull',18,lambda f=f:f(1))
O('schlitten_vorwaerts','sled_drag',18,lambda f=f:f(0))
def f(s):
    sled(.95,0,1) if 0 else None
    x=.78 if not s else 1.02
    o=fig(pel=(-.06,0,.80),pitch=28,nk=-12,lf=dict(f=(.22,.11,.08),k=(1,0,0)),rf=dict(f=(-.50,-.11,.16),k=(1,0,0),fd=(.6,0,-.8)),**(arms(h=(.50,.22,1.06),ax='U',e=(-1,.8,-.2)) if not s else arms(h=(.74,.22,1.10),ax='U',e=(-.5,.8,-.3))))
    hx=.50 if not s else .74
    sx=hx+.30
    box((sx+.1,0,.05),(.85,.52,.05),FRAME)
    for y in(-.22,.22): cyl((hx,y,.06),(hx,y,1.22),.022,STEEL)
    cyl((sx+.15,0,.06),(sx+.15,0,.5),.022,STEEL)
    for i in range(3): cyl((sx+.15,0,.09+i*.06),(sx+.15,0,.14+i*.06),.20,DARK)
O('sled_press','walking_sled_press',18,lambda f=f:f(0),lambda f=f:f(1))
# ---------- Olympisch
def f(a,b):
    w=.44
    if a=='hang': o=fig(hinge(-.16,.90,34,nk=-14),arms(h=(.20,w,.66),ax='P'))
    if a=='floor': o=fig(pel=(-.24,0,.54),pitch=48,nk=-26,**legs(0,.15,out=16),**arms(h=(.13,w,.235),ax='P'))
    if a=='high': o=fig(pel=(.02,0,1.0),pitch=-4,**legs(-.02,.13,.13,fd=(.8,0,-.6)),**arms(h=(.16,w,1.20),ax='P',e=(-.2,1,.9)))
    if a=='pull': o=fig(pel=(.02,0,1.0),pitch=-4,**legs(-.02,.13,.13,fd=(.8,0,-.6)),**arms(h=(.13,w,.82),ax='P',shr=16))
    bar2(o,L=2.1)
O('hang_snatch_high_pull','hang_snatch_high_pull',36,lambda f=f:f('hang',0),lambda f=f:f('high',0))
O('snatch_high_pull','snatch_high_pull',36,lambda f=f:f('floor',0),lambda f=f:f('high',0))
O('snatch_pull','snatch_pull',36,lambda f=f:f('floor',0),lambda f=f:f('pull',0))
def f(s):
    if not s: o=fig(pel=(-.30,0,.80),pitch=66,nk=-22,**legs(0,.24,out=14),R=dict(h=(-.10,-.02,.52),ax=(0,1,0)),L=arm('L',d=(-.35,.45,-1),ax='N'));kettlebell(o['hand.R'],(-.75,0,-.7),(0,1,0))
    else: o=fig(pel=(0,0,.955),**legs(0,.24,out=14),R=dict(d=(.02,-.08,1),ax=(1,.4,0)),L=arm('L',d=(.05,.35,-1),ax='N'));kettlebell(o['hand.R'],(-.6,-.45,-.75),(1,.4,0))
O('kettlebell_snatch','db_snatch_kb kb_half_snatch kb_switch_snatch kettlebell_hang_snatch',34,lambda f=f:f(0),lambda f=f:f(1))
def bag(c,ax,r=.13,L=.62): c=np.asarray(c,float);a=n_(ax);ball(c,1,DARK,(r,r,L/2),np.stack([rig.fr(a,[0,0,1] if abs(a[2])<.9 else [1,0,0])[:,1],rig.fr(a,[0,0,1] if abs(a[2])<.9 else [1,0,0])[:,2],a],1));[ring(c+a*s*L*.30,a,r*.82,.010,FRAME) for s in(-1,1)]
def f(s):
    if not s: o=fig(squat(.42,-.28,52,.24,24),**arms(h=(.30,.26,.20),ax=(-.3,0,1),e=(-.2,1,.2),fist=.5));bag((.28,0,.20),(0,1,0),.15,.72)
    else: o=fig(pel=(0,0,.955),sb=0,**legs(0,.18),L=dict(h=(.24,.20,1.46),ax=(0,-1,.3),e=(.2,1,-.6),fist=.4),R=arm('R',h=(.24,-.10,1.36),ax=(0,-.3,1),e=(.1,1,-.6),fist=.4));bag((.02,.25,1.61),(1,0,.05),.125,.70)
O('sandbag_schulter','sandbag_to_shoulder',40,lambda f=f:f(0),lambda f=f:f(1))
def f(s):
    if not s: o=fig(pel=(-.28,0,.56),pitch=46,nk=-22,**legs(0,.24,out=18),**arms(h=(.10,.12,.30),ax=(0,0,1),fist=.1));ball((.10,0,.30),.13,FRAME)
    elif s==1: o=fig(pel=(.03,0,1.02),pitch=2,**legs(-.02,.2,.13,fd=(.8,0,-.6)),**arms(d=(.75,.15,.8),ax=(0,0,1) if 0 else (-.6,0,.6),fist=.05));ball((.86,0,2.16),.13,FRAME)
    else: o=fig(pel=(.03,0,1.02),pitch=-8,sp=-8,nk=-20,**legs(-.02,.2,.13,fd=(.8,0,-.6)),**arms(d=(-.12,.15,1),ax=(-1,0,0),fist=.05));ball((-.52,0,2.28),.13,FRAME)
O('medball_scoop','mb_toss',52,lambda f=f:f(0),lambda f=f:f(1))
O('medball_rueckwaerts','mb_toss_oh',30,lambda f=f:f(0),lambda f=f:f(2))
def f(s):
    if not s: o=fig(pel=(0,0,.93),pitch=4,lf=foot('L',.16,.11),rf=foot('R',-.18,.11),**arms(h=(.24,.11,1.24),ax=(0,0,1),e=(-.5,1,-.2),fist=.1));ball((.26,0,1.24),.13,FRAME)
    else: o=fig(pel=(.06,0,.92),pitch=12,lf=foot('L',.20,.11),rf=dict(f=(-.20,-.11,.12),k=(1,0,0),fd=(.9,0,-.4)),**arms(d=(1,.08,-.02),ax=(0,-.4,1),fist=0));ball((1.06,0,1.28),.13,FRAME)
O('medball_brustpass','mb_chest',26,lambda f=f:f(0),lambda f=f:f(1))
O('burpee_rower','burpee_over_rower',36,lambda:(rower(.0),fig(pel=(0,-.62,.12),pitch=90,nk=-14,lf=dict(f=(-.87,-.53,.12),**TOE),rf=dict(f=(-.87,-.71,.12),**TOE),L=dict(h=(.42,-.40,.035),fd=(1,0,0),ax=(0,-1,0),e=(-1,.5,.4)),R=dict(h=(.42,-.84,.035),fd=(1,0,0),ax=(0,1,0),e=(-1,-.5,.4)))),lambda:(rower(.0),fig(pel=(0,.02,.98),pitch=20,sb=-6,lf=dict(f=(-.10,.20,.52),k=(1,.1,.3),fd=(.6,0,-.8)),rf=dict(f=(-.12,-.02,.50),k=(1,.1,.3),fd=(.6,0,-.8)),L=dict(h=(.30,.46,1.16),ax=(0,0,1)),R=dict(h=(.34,-.34,1.20),ax=(0,0,1)))))
def rower(x):
    cyl((-1.15,0,.20),(.75,0,.30),.035,STEEL);box((-.55,0,.29),(.26,.30,.05),PAD);cyl((-1.1,-.22,.03),(-1.1,.22,.03),.03,FRAME);cyl((-1.1,0,.03),(-1.1,0,.20),.025,FRAME)
    cyl((.95,-.06,.42),(.95,.06,.42),.27,DARK);cyl((.75,0,.03),(.80,0,.34),.03,FRAME);cyl((.78,-.25,.03),(.78,.25,.03),.03,FRAME);ring((.95,-.065,.42),(0,1,0),.22,.008,STEEL)
