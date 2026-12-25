# Poses rastreadas + transcripcion -> datos.json (movimiento y labios por cuadro)
import json,sys,re,wave,numpy as np
from scipy.ndimage import gaussian_filter1d as gf, median_filter
S=sys.argv[1]
T=json.load(open(S+'/trk.json')); D={n:json.load(open(f'{S}/ps/{n:04d}.json')) for n in range(1,2000)}
def tr(*r):
    o={}
    for i,a,b in r:
        for n,d in zip(T[i]['f'],T[i]['d']):
            if a<=n<=b:o[n]=d['k']
    return o
def pick(a,b,f):
    o={}
    for n in range(a,b+1):
        c=[(f(n,d),d) for d in D[n]];c=[q for q in c if q[0] is not None]
        if c:o[n]=min(c,key=lambda q:q[0])[1]['k']
    return o
def cerca(x,y,r=60): return lambda n,d:(lambda v:v if v<r else None)(np.hypot(d['k'][0][0]*2-x,d['k'][0][1]*2-y)) if d['k'][0][2]>.6 else None
F=9999
# (quien, escala, de, hasta, puntos)
I=[('M',1.0,1,756,tr((0,1,756))),('A',1.25,1,756,tr((1,1,756))),('H',1.18,1,756,tr((2,1,756))),
('F',.78,86,756,tr((3,86,204),(6,205,277),(8,278,613),(15,614,756))),('G',.78,137,190,tr((4,137,190))),
('P',.95,234,430,tr((7,234,296),(9,308,430))),('R',.85,515,652,tr((11,509,535),(13,548,590),(14,607,652))),('R',.85,665,722,tr((16,665,722))),
('D',1.38,757,1065,tr((18,757,1065))),('A',1.5,757,1065,tr((20,757,1065))),
('H',1.45,757,952,{**pick(757,840,cerca(1206,266,45)),**tr((21,841,944))}),
('M',1.62,796,834,pick(796,829,lambda n,d:-d['b'][2] if d['k'][0][1]*2>285 and d['b'][3]*2>950 and d['b'][2]*2>1450 else None)),
('P',1.45,949,1065,{n:k for n,k in tr((21,951,1065)).items() if n<1034 or n>1062}),
('M',1.0,1066,1287,tr((24,1066,1287))),('A',1.25,1066,1287,tr((25,1066,1287))),('H',1.22,1066,1287,tr((27,1066,1287))),('F',.78,1066,1287,tr((26,1066,1287))),
('P',1.1,1066,1287,tr((28,1066,1178),(32,1179,1287))),
('D',1.38,1288,1363,tr((34,1288,1363))),('A',1.5,1288,1363,tr((37,1288,1302),(39,1303,1337),(42,1338,1363))),
('H',1.45,1288,1363,pick(1288,1346,lambda n,d:(lambda v:v if v<30 else None)(np.hypot(d['k'][0][0]*2-np.interp(n,[1288,1302,1311,1346],[917,922,950,966]),d['k'][0][1]*2-291)))),
('M',1.62,1294,1363,tr((38,1294,1363))),('P',1.45,1288,1360,tr((35,1288,1306),(41,1333,1341))),
('M',1.0,1364,1706,tr((45,1364,1706))),('H',1.22,1364,1707,tr((44,1364,1707))),('A',1.25,1364,1707,tr((43,1364,1707))),('P',.85,1364,1468,tr((47,1364,1468))),
('F',.78,1364,1707,tr((48,1385,1403),(49,1415,1532),(50,1546,1707))),('P',.85,1654,1707,tr((51,1654,1707))),
('M',.68,1708,1761,tr((53,1708,1761))),('H',.78,1708,1763,tr((54,1708,1763))),('D',.68,1708,1763,tr((55,1708,1763))),
('M',1.0,1764,1999,tr((57,1764,1985),(66,1987,1999))),('H',1.22,1764,1999,tr((58,1764,1985),(68,1987,1999))),('A',1.25,1764,1999,tr((59,1764,1985),(67,1987,1999))),
('F',.78,1764,1999,tr((60,1764,1985),(69,1987,1999))),('P',.82,1764,1857,tr((61,1764,1857))),('P',.82,1955,1999,tr((65,1957,1984)))]
# ---- labios: silabas con tiempo -> forma de boca, abierta segun el volumen real
w=wave.open(S+'/a.wav');au=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)
N=2106;env=np.array([np.sqrt((au[max(0,int((n/30-.018)*16000)):int((n/30+.03)*16000)]**2).mean()+1) if n/30*16000<len(au)-900 else 1 for n in range(N+1)])
lo=np.percentile(env,12);hi=np.percentile(env,88);env=np.clip((env-lo)/(hi-lo),0,1.25)
VIS=dict(a=(1,.95),e=(.62,1.12),i=(.34,1.22),o=(.78,.55),u=(.36,.42),m=(0,.9),b=(0,.9),p=(0,.9),f=(.12,1),v=(.08,1),l=(.42,.95),r=(.36,.95),s=(.2,1.12),z=(.2,1.1),c=(.26,1),n=(.28,1),t=(.24,1.02),d=(.3,1),k=(.3,1),g=(.32,.95),j=(.36,1),h=(.36,1),y=(.3,1.1),q=(.3,.8),w=(.3,.5),x=(.25,1))
NUM={'6:00':'seis','8:30':'ocho y media','2':'dos','a.m.':'a eme','a.m.,':'a eme','f--':'fa'}
W=[w for w in json.load(open(S+'/stt.json'))['words'] if w['type']=='word']
def quien(w):
    t=w['start']; s=w['speaker_id'][-1]
    if s=='0':return 'M'
    if s=='1':return 'H'
    return 'P' if t<33.7 else 'A'
bo={k:np.zeros((N+1,2))+[0,1] for k in 'MHPA'}
for i,w_ in enumerate(W):
    t=NUM.get(w_['text'].lower(),w_['text']).lower()
    for a,b in zip('áéíóúñ','aeioun'):t=t.replace(a,b)
    t=re.sub('[^a-z]','',t).replace('qu','k').replace('gui','gi').replace('ll','y').replace('ch','c')
    if not t: continue
    a,b=w_['start'],max(w_['end'],w_['start']+.09); p=np.array([1.7 if c in 'aeiou' else .8 for c in t]);p=np.r_[0,np.cumsum(p)]/p.sum()
    for n in range(int(a*30),int(b*30)+2):
        u=(n/30+.012-a)/(b-a)
        if not -.02<=u<=1.02: continue
        j=min(len(t)-1,int(np.searchsorted(p,np.clip(u,0,1),'right')-1)); bo[quien(w_)][min(N,n)]=VIS[t[j]]
for k in bo:
    B=bo[k]; op=B[:,0]*(.45+.65*np.minimum(1,env)); m=(B[:,0]==0)
    op=gf(op,.55); bo[k]=np.c_[op,gf(B[:,1],.8)]
# risa de quien lleva capucha (cuadros 895-940): se ve en el original
for n in range(893,945): bo['H'][n]=(.62+.22*np.sin(n*1.15),1.35)
# ---- movimiento
out=[]
for q,sc,a,b,K in I:
    b=min(b,1999); n=np.arange(a,b+1); ks=sorted(k for k in K if a<=k<=b)
    P=np.full((len(n),17,3),np.nan)
    for k in ks:P[k-a]=np.array(K[k])*[2,2,1]
    c=np.nan_to_num(P[...,2]); X=np.zeros((len(n),17,2)); V=np.zeros((len(n),17))
    for j in range(17):
        ok=c[:,j]>(.35 if j>4 else .5)
        if j>4 and ok.sum()>6: # salto aislado = error del detector
            for ax in(0,1):
                v=np.interp(n,n[ok],P[ok,j,ax]);md=median_filter(v,7,mode='nearest');mal=np.abs(v-md)>38*sc; ok=ok&~mal
        V[:,j]=gf(ok.astype(float),2,mode='nearest')
        if ok.sum()>=2:
            for ax in(0,1):
                v=np.interp(n,n[ok],P[ok,j,ax]); X[:,j,ax]=gf(v,1.5 if j in(9,10) else 2.0 if j>4 else 1.8,mode='nearest')
        else: X[:,j]=np.nan
    for j,o in((5,6),(6,5)):
        if not np.isfinite(X[0,j,0]):
            r=np.where(np.isfinite(P[:,j,0]))[0]; X[:,j]=X[:,o] if np.isfinite(X[0,o,0]) else np.array([np.interp(n,n[r],gf(P[r,j,z],2)) for z in(0,1)]).T
    # cara: giro y cabeceo
    e=c>.5; f=np.zeros(len(n));p=np.zeros(len(n));bk=np.zeros(len(n));hx=np.full(len(n),np.nan);hy=hx.copy(); H=47*sc
    for i in range(len(n)):
        if not np.isfinite(P[i,0,0]): f[i]=np.nan;p[i]=np.nan;bk[i]=np.nan;continue
        no,eL,eR=P[i,0,:2],P[i,3,:2],P[i,4,:2]
        if e[i,0]:
            if e[i,3] and e[i,4]: m=(eL+eR)/2; f[i]=np.clip((no[0]-m[0])/(H*.95),-1,1); p[i]=(no[1]-m[1])/H; hx[i]=m[0];hy[i]=m[1]
            else:
                o=eL if e[i,3] else eR if e[i,4] else None
                if o is None: f[i]=np.nan;p[i]=np.nan
                else:
                    r=abs(P[i,1,0]-P[i,2,0])/(H*.92) if e[i,1] and e[i,2] else .2
                    f[i]=np.sign(no[0]-o[0])*np.sqrt(max(.12,1-min(1,r)**2)) if r>.3 else np.sign(no[0]-o[0]);p[i]=(no[1]-o[1])/H
            if np.isfinite(f[i]): hx[i]=no[0]-f[i]*H*.80;hy[i]=no[1]-np.clip(p[i],-.4,1)*H*.5
        else: bk[i]=1;f[i]=np.nan;p[i]=np.nan
        if bk[i]:
            m=[o for o,z in((eL,e[i,3]),(eR,e[i,4])) if z]
            if m: m=np.mean(m,0);hx[i],hy[i]=m
    def rell(v,s,d=0):
        ok=np.isfinite(v)
        return gf(np.interp(n,n[ok],v[ok]),s,mode='nearest') if ok.sum()>1 else np.full(len(n),float(d))
    nk=(X[:,5]+X[:,6])/2
    okh=np.isfinite(hx)&np.isfinite(nk[:,0])
    dx=rell(np.where(okh,hx-nk[:,0],np.nan),1.8,0);dy=rell(np.where(okh,hy-nk[:,1],np.nan),2.2,-70*sc)
    f=rell(f,2.4);p=rell(p,2.4,.15);bk=rell(bk,2)
    ag=rell(np.where(e[:,1]&e[:,2],np.arctan2(P[:,1,1]-P[:,2,1],np.maximum(8,np.abs(P[:,1,0]-P[:,2,0]))),np.nan),3)
    for i,nn in enumerate(n):
        if ks and (nn<ks[0]-14 or nn>ks[-1]+14) and q in 'FGRP': continue
        out.append((int(nn),dict(q=q,s=sc,k=[None if not np.isfinite(X[i,j,0]) else [round(X[i,j,0],1),round(X[i,j,1],1),round(V[i,j],2)] for j in range(5,17)],h=[round(nk[i,0]+dx[i],1),round(nk[i,1]+dy[i],1)],f=round(f[i],3),p=round(p[i],3),b=round(bk[i],2),a=round(ag[i],3))))
R=[[] for _ in range(2000)]
for nn,d in out:R[nn].append(d)
json.dump(dict(c=R,m={k:np.round(v,3).tolist() for k,v in bo.items()}),open('datos.json','w'),separators=(',',':'))
import os;print(os.path.getsize('datos.json')/1e6,'MB')
for t in(330,455,800,1000,1650):print(t,[(d['q'],d['h'],d['f'],d['p'],d['b']) for d in R[t]])
