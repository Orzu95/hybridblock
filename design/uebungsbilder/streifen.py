"""Rendert die fertigen Bewegungsstreifen: python3 streifen.py <ordner> k/n [name…]
<name>-a.webp = Startbild, <name>-m.webp = Bilder untereinander. Haltungen ohne Bewegung: nur -a.webp in 512 px."""
import sys,os,math,json,time
import engine
from engine import *
import poses,sz,sp,sq,s1,s2,s3,s4,s5,s6,s7,tab,s8
from PIL import Image
patch([poses,scene,sz,sp,sq,s1,s2,s3,s4,s5,s6,s7,s8])
OV2=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'muskeln_extra.json')))
def plan(tup):
    """(Bilder, Sekunden, Umlauf)"""
    k=tup[5]
    if k.get('loop'): return 16,poses.LOOPS[tup[0]],1
    if not tup[4]: return 1,0,0
    n=len(k.get('via') or [])
    return (16,1.7,0) if not n else (24,2.5,0) if n==1 else (24,2.9,0) if n==2 else (32,min(4.4,1.3+.6*(n+1)),0)
if __name__=='__main__':
    out,part=sys.argv[1:3];nm=sys.argv[3:];i0,n0=map(int,part.split('/'));os.makedirs(out,exist_ok=True);PX,SMP=416,16
    sel=[t for t in poses.SC if not nm or t[0] in nm];sel.sort(key=lambda t:-plan(t)[0]);bad=0;T0=time.time()
    for i,tup in enumerate(sel):
        if i%n0!=i0: continue
        name=tup[0];n,_,lp_=plan(tup)
        if os.path.exists(f'{out}/{name}-{"m" if n>1 else "a"}.webp'): continue
        try:
            mu=poses.MUX.get(name) or OV2.get(name) or poses.DAT[tup[1][0]]['mus'];mx=max(mu.values(),default=1);poses.MUS.clear();poses.MUS.update({a:v/mx for a,v in mu.items()})
            S=Szene(tup,tab.T);P=[]
            ts=[0] if n==1 else [j/n for j in range(n)] if lp_ else [.5-.5*math.cos(math.pi*j/(n-1)) for j in range(n)]
            for t in ts[::2]+ts[-1:]: S.draw(t);P+=list(scene.PTS)
            W=Image.new('RGB',(PX,PX*n)) if n>1 else None
            for j,t in enumerate(ts):
                S.draw(t);c=scene.view(P,S.az,**S.k);engine.RE['box']((0,0,-.03),(60,60,.06),scene.FLOOR,bev=0,nt_=False);scene.lights(*c);f=f'/tmp/{name}.png';scene.render(f,PX if n>1 else 512,SMP if n>1 else 24)
                im=Image.open(f).convert('RGB')
                if n>1: W.paste(im,(0,j*PX))
                if j==0: im.save(f'{out}/{name}-a.webp',quality=82,method=6)
            if n>1: W.save(f'{out}/{name}-m.webp',quality=72,method=6)
            print(name,n,round(time.time()-T0),flush=True)
        except Exception as e:
            import traceback;bad+=1;print('FEHLER',name,repr(e),traceback.format_exc().splitlines()[-3:],flush=True)
    print('fertig',bad);sys.exit(1 if bad else 0)
