import sys,os,time
from poses import *
import sz
for x in ('sp','sq','s1'):
    if os.path.exists(x+'.py'): __import__(x)
out=sys.argv[1];size=int(sys.argv[2]);smp=int(sys.argv[3]);flt=sys.argv[4:] 
part=[a for a in flt if '/' in a];flt=[a for a in flt if '/' not in a];i0,n0=(map(int,part[0].split('/')) if part else (0,1))
os.makedirs(out,exist_ok=True)
import poses
OV=dict(broad_jump={'q':1,'g':1},medball_scoop={'q':1,'g':1},medball_brustpass={'ch':1,'t':1,'fd':1})
OV2=dict(shrugs_kh={'tr':1},shrugs_lh={'tr':1},farmer_carry={'fa':1,'tr':1,'ab':.5},suitcase_carry={'ob':1,'fa':1,'tr':.5},seitbeugen={'ob':1},rudergeraet={'q':1,'b':1,'g':.5},upright_row={'sd':1,'tr':.5},upright_row_kh={'sd':1,'tr':.5},side_plank={'ob':1,'ab':.5},russian_twist={'ab':1,'ob':1},good_morning={'h':1,'g':1})
bad=0
for i,(name,ids,az,A,B,k) in enumerate(SC):
    if flt and name not in flt: continue
    if i%n0!=i0: continue
    if os.path.exists(f'{out}/{name}-a.png') and not flt: continue
    try:
        poses.MUS.clear();mu=DAT[ids[0]]['mus'];mu=OV2.get(name) or mu or OV.get(name,{});mx=max(mu.values(),default=1);poses.MUS.update({a:v/mx for a,v in mu.items()})
        P=[]
        for f in(A,B):
            if f: clear();f();P+=list(PTS)
        for s,f in(('a',A),('b',B)):
            if not f: continue
            clear();f();c=view(P,az,**k);floorplane();lights(*c);render(f'{out}/{name}-{s}.png',size,smp)
    except Exception as e:
        import traceback;bad+=1;print('FEHLER',name,repr(e),traceback.format_exc().splitlines()[-3:])
print('fertig',bad,len(SC))
