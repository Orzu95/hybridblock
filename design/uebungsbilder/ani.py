# Bewegung: N Zwischenbilder von Anfang (t=0) bis Ende (t=1), feste Kamera. python3 ani.py <ordner> <px> <samples> <N> k/n name…
import sys,os,math
from poses import *
import poses,s1
out,size,smp,N=sys.argv[1],*map(int,sys.argv[2:5]);i0,n0=map(int,sys.argv[5].split('/'));nm=sys.argv[6:]
os.makedirs(out,exist_ok=True);S={q[0]:q for q in SC}
ts=[.5-.5*math.cos(math.pi*i/(N-1)) for i in range(N)]
for name in nm:
    _,ids,az,A,B,k=S[name];F=ANI[name];mu=DAT[ids[0]]['mus'];mx=max(mu.values());poses.MUS.clear();poses.MUS.update({a:v/mx for a,v in mu.items()})
    P=[]
    for t in(0,.5,1): clear();F(t);P+=list(PTS)
    for i,t in enumerate(ts):
        if i%n0!=i0 or os.path.exists(f'{out}/{name}-{i:02d}.png'): continue
        clear();F(t);c=view(P,az,**k);floorplane();lights(*c);render(f'{out}/{name}-{i:02d}.png',size,smp)
print('fertig')
