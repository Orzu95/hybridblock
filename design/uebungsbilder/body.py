# Figur: MakeHuman-Grundkörper (CC0), eigene Posen-Steuerung (Vorwärtskinematik + Zwei-Knochen-IK), Meter, z oben, Blick nach +x, links = +y
import numpy as np, json
import os
D=os.environ['MH_DATA'].rstrip('/')+'/'
def load():
    V=[];F=[];cur=''
    for l in open(D+'3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='g': cur=p[1]
        elif p[0]=='f' and cur in('body',): F.append([int(x.split('/')[0])-1 for x in p[1:]])
    V=np.array(V)
    for t,w in (('caucasian-male-young',1.),('universal-male-young-maxmuscle-averageweight',1.15),('universal-male-young-averagemuscle-averageweight',-.15),('proportions/male-young-maxmuscle-averageweight-idealproportions',.6)):
        for l in open(D+'targets/macrodetails/'+t+'.target'):
            if l[0]=='#' or not l.strip(): continue
            a=l.split();V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
    V=V/10.0 # dm -> m
    V=np.stack([V[:,2],V[:,0],V[:,1]],1) # x vorn, y links, z oben
    return V,F
V,F=load()
sk=json.load(open(D+'rigs/default.mhskel'));J={k:V[v].mean(0) for k,v in sk['joints'].items()}
BN=sk['bones'];head={b:J[BN[b]['head']] for b in BN};tail={b:J[BN[b]['tail']] for b in BN}
nb=max(max(f) for f in F)+1
zmin=V[:nb,2].min()
V=V-[0,0,zmin]
for d in (head,tail):
    for k in d: d[k]=d[k]-[0,0,zmin]
H=V[:nb,2].max();S=1.80/H
V=V*S
for d in (head,tail):
    for k in d: d[k]=d[k]*S
par={b:BN[b]['parent'] for b in BN}
W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
names=list(BN);ix={b:i for i,b in enumerate(names)}
WM=np.zeros((nb,len(names)))
for b,l in W.items():
    for v,w in l:
        if v<nb: WM[v,ix[b]]+=w
WM/=np.maximum(WM.sum(1,keepdims=True),1e-9)
if __name__=='__main__':
    print(nb,len(F),H,S)
    for b in ('root','pelvis.L','spine05','spine04','spine03','spine02','spine01','neck01','head','clavicle.L','shoulder01.L','upperarm01.L','lowerarm01.L','wrist.L','upperleg01.L','lowerleg01.L','foot.L','toe1-1.L','finger3-1.L','finger3-2.L'): print(b,par[b],head[b].round(3),tail[b].round(3))
    print(WM.sum(1).min())
