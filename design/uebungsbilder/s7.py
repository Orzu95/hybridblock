# Neufassung älterer Motive: Gehen als Umlauf, Burpees und Umsetzen mit Zwischenschritten
from poses import *
import poses
from s6 import *
from s3 import C,SL_,LD,FREI,OHK,RKK,KH1,kq,TRG,SCH,gait,DA,VP,VC,CPW,rk,NS,HA_,BUA2,JA,JO
from s2 import kbo,d2
from sz import puh as _p
def WEG(*n): poses.SC[:]=[t for t in poses.SC if t[0] not in n]
WEG('farmer_carry','suitcase_carry','cross_body_carry','mixed_rack_carry','schlitten_rueckwaerts','schlitten_vorwaerts','sled_push','air_bike','burpee','burpee_broad','burpee_rower','power_clean','hang_power_clean')
C('farmer_carry','farmer',36,SL_(LD,LD),d2,TRG)
C('suitcase_carry','carry',36,SL_(FREI,LD),lambda o,t:KH1(o,'R'),{'ob':1,'fa':1,'tr':.5})
C('cross_body_carry','cross_body_carry',40,SL_(dict(d=(.02,.05,1),ax='N'),LD),d2,SCH)
C('mixed_rack_carry','mixed_rack_overhead_carry',40,SL_(OHK,RKK),lambda o,t:(kbo(o,'L'),kq(o,'R')),SCH)
def rw(ph): q=gait(1-ph,.80,.24,.11,-14,.08);q['pel']=(-.14,0,.79);q['nk']=8;q.update(arms(h=(.44,.16,.98),ax='N',x='r',xt=172));return q
def e(o,t):
    sled(1.75,0,-1)
    for q in'LR': band(o['hand.'+q],(1.40,.18 if q=='L' else -.18,.42));handle(o,q)
LOOP('schlitten_rueckwaerts','reverse_sled_drag sled_push_pull',18,rw,e,None,1.3)
def vw(ph): q=gait(ph,.86,.34,.10,30,.10,-.04);q['pel']=(.06,0,.86);q['nk']=-14;q.update(arms(hc=(.12,.30,-.50),ax='N',e=(-1,.3,0)));return q
def e(o,t):
    sled(-1.55,0,1);Rp=o['Rp'];p=o['pel'];w=[p+Rp@np.array(v) for v in((-.14,.15,.06),(.05,.18,.07),(.15,.10,.05),(.15,-.10,.05),(.05,-.18,.07),(-.14,-.15,.06))];band(*w)
    for q,i in((1,0),(-1,5)): band((-1.15,.16*q,.42),w[i])
LOOP('schlitten_vorwaerts','sled_drag',18,vw,e,None,1.1)
SPA7=dict(pel=(-.34,0,.74),pitch=62,nk=-22)
def spu(ph):
    q=gait(ph,.74,.36,.10,62,.14,-.60);q.update(SPA7);q.update(arms(h=(.42,.20,.92),ax='U',e=(-.5,1,-.5)))
    for n in('lf','rf'): f=q[n]['f'];q[n]=dict(f=(f[0],f[1],f[2]+.05),k=(1,0,.1),fd=(.75,0,-.66))
    return q
LOOP('sled_push','sled_push sled_sprint',16,spu,EQS['sled_push'],None,.8)
def abk(ph):
    a=2*math.pi*ph;q=dict(pel=(-.10,0,.965),pitch=14,nk=-4);c=math.cos(a)
    for n,g,o_ in(('lf',1,0),('rf',-1,math.pi)): b=a+o_;q[n]=dict(f=(.05+.18*math.sin(b),.12*g,.40+.18*math.cos(b)),k=(1,.08*g,.3),fd=(1,0,-.12-.2*math.cos(b)))
    for s,g in(('L',1),('R',-1)): q[s]=dict(h=(.42+.10*c*g,.24*g,1.31+.03*c*g),ax=(0,-1*g,.2),e=(-.4,g,-.6))
    return q
LOOP('air_bike','bike_int_assault steady_air_bike',20,abk,EQS['air_bike'],None,.9)
# Burpees
B1=line(sz=.20,**puh(.47,.27));B2=D_(dict(pel=(-.02,0,.50),pitch=72,nk=-24),legs(.16,.16,.10,out=12,fd=(.9,0,-.3)),arms(h=(.47,.22,.035),**FLAT,e=(-1,.6,.2)))
B3=D_(dict(pel=(.0,0,.66),pitch=42,nk=-16),legs(.18,.14),JA);B4=D_(dict(pel=(.20,0,1.22)),legs(.18,.10,.325,fd=(.5,0,-1)),arms(d=(.05,.12,1),ax='N',fist=.2))
N7=dict(stand=0,lift=.05)
M('burpee','burpee hand_release_burpee',12,B1,B4,via=[line(**puh(.47,.25)),B2,B3],opt=N7)
def sh(q,d): 
    q=dict(q);q['pel']=(q['pel'][0]+d,*q['pel'][1:])
    for s in('lf','rf'): q[s]={**q[s],'f':(q[s]['f'][0]+d,*q[s]['f'][1:])}
    for s in'LR':
        if s in q and 'h' in q[s]: q[s]={**q[s],'h':(q[s]['h'][0]+d,*q[s]['h'][1:])}
    return q
BJP=D_(dict(pel=(.45,0,.98),pitch=34,nk=-14),legs(.72,.12,.52,k=(1,.1,.8),fd=(.9,0,.2)),arms(d=(1,.2,.35),ax='N'))
M('burpee_broad','burpee_broad_jump',12,sh(B1,-.6),BJP,via=[sh(line(**puh(.47,.25)),-.6),sh(B2,-.6),sh(B3,-.6)],opt=N7)
from sq import rower
def sy(q,d):
    q=dict(q);q['pel']=(q['pel'][0],q['pel'][1]+d,q['pel'][2])
    for s in('lf','rf'): q[s]={**q[s],'f':(q[s]['f'][0],q[s]['f'][1]+d,q[s]['f'][2])}
    for s in'LR':
        if s in q and 'h' in q[s]: q[s]={**q[s],'h':(q[s]['h'][0],q[s]['h'][1]+d,q[s]['h'][2])}
    return q
RJ=dict(pel=(0,.02,.98),pitch=20,sb=-6,lf=dict(f=(-.10,.20,.52),k=(1,.1,.3),fd=(.6,0,-.8)),rf=dict(f=(-.12,-.02,.50),k=(1,.1,.3),fd=(.6,0,-.8)),L=dict(h=(.30,.46,1.16),ax=(0,0,1)),R=dict(h=(.34,-.34,1.20),ax=(0,0,1)))
M('burpee_rower','burpee_over_rower',36,sy(B1,-.62),RJ,lambda o,t:rower(0),via=[sy(sh(B2,-.05),-.62),sy(sh(B3,-.05),-.62)],opt=N7)
M('power_clean','power_clean',36,DA(.25),CPW,rk,via=[VC],opt=NS);M('hang_power_clean','hang_clean',36,HA_(.25),CPW,rk,via=[VC],opt=NS)
