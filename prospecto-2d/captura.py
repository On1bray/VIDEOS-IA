# Pasa el seguimiento del video original (33 puntos por persona) a puntos relativos a la cadera, suavizados sin perder los gestos rapidos.
# Unidades del muñeco: pierna = 392. Tambien la altura de la cintura en las lagartijas (cint.json).
import json,glob,os,numpy as np
from scipy.ndimage import gaussian_filter1d as g,median_filter as med,percentile_filter as pf
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
P=[12,11,14,13,16,15,24,23,26,25,28,27,30,29,32,31,0]  # R,L de hombro codo muñeca cadera rodilla tobillo talon punta, nariz
D={}
for f in sorted(glob.glob('mov/[TH]_*.json'))+sorted(glob.glob('mov/k[TH]_*.json')):
    b=os.path.basename(f).lstrip('k');D.setdefault((b[0],int(b[2:-5])),{}).update({int(k):v for k,v in json.load(open(f)).items()})
SEG=[('T',1),('H',1),('T',628),('T',690),('H',974),('T',974),('T',1235),('H',1235),('H',1332),('T',1410),('H',1410),('T',1885),('H',1885),('T',2219),('H',2219),('H',2727),('H',2991),('T',3000),('H',3173),('T',3173),('T',3499),('H',3504),('H',3692),('T',3692),('H',3862),('T',3866),('T',3994)]
FUERA={('H',1):[(82,108)],('H',1885):[(1994,2016)],('H',2219):[(2296,2306),(2434,2467),(2532,2541)],('T',3173):[(3427,3442)],('T',3499):[(3499,3507),(3677,3685)],('H',3504):[(3504,3506),(3513,3685)],('T',3692):[(3786,3847)],('T',3866):[(3866,3912)],('H',2727):[(2900,2990)],('T',2085):[],('H',2991):[(3166,3172)]}
# cortes de camara dentro de una toma del original: no se suaviza a traves de ellos
CORTES={('T',1885):[1921],('H',1885):[1921],('H',2991):[2996,3166]}
O={'T':{},'H':{}}
# personas que se acercan o se alejan de la camara: la escala se mide en una ventana corta
VIENE={('T',3692):17,('H',2727):25,('T',3866):17,('T',3994):17,('H',2219):31,('H',2991):31}
PARTES=[]
for k in SEG:
    c=[0]+CORTES.get(k,[])+[9999];PARTES+=[(k,c[i],c[i+1]) for i in range(len(c)-1)]
for k,c0,c1 in PARTES:
    q={n:v for n,v in D[k].items() if c0<=n<c1};ns=sorted(q)
    if len(ns)<8:continue
    a=ns[0];A=np.array([[q[n]['o'][i][:2] for i in P]+[list(np.mean([q[n]['o'][7][:2],q[n]['o'][8][:2]],0))] for n in ns],float);s=np.array([q[n]['s'] for n in ns])
    ok=s>.45
    for i,j in FUERA.get(k,[]):ok[max(0,i-a):max(0,j-a+1)]=False
    if c0 in(2996,):ok[:max(0,3001-a)]=True
    if ok.sum()<5:print('sin datos',k);continue
    t=np.arange(len(ns));B=A.copy()
    for i in range(B.shape[1]):
        for c in(0,1):B[:,i,c]=med(np.interp(t,t[ok],A[ok,i,c]),3,mode='nearest')
    leg=np.max([np.hypot(*(B[:,6+z]-B[:,8+z]).T)+np.hypot(*(B[:,8+z]-B[:,10+z]).T) for z in(0,1)],0);W=min(VIENE.get(k,91),len(t)//2*2+1)
    tor=np.hypot(*((B[:,0]+B[:,1])/2-(B[:,6]+B[:,7])/2).T);L=pf(leg,88,W,mode='nearest');Tq=pf(tor,88,W,mode='nearest');L=np.clip(L,Tq/.74,Tq/.50);L=g(L,8 if W>40 else 4,mode='nearest')
    # suavizado segun la velocidad: quieto = firme, gesto = fiel
    C=np.empty_like(B)
    for i in range(B.shape[1]):
        f1=g(B[:,i],.95,axis=0,mode='nearest');f2=g(B[:,i],5,axis=0,mode='nearest');v=np.hypot(*np.gradient(g(B[:,i],2,axis=0,mode='nearest'),axis=0).T)/L*392;w=np.clip((v-1.0)/2.6,0,1);w=g(w,2,mode='nearest')[:,None];C[:,i]=f1*w+f2*(1-w)
    hip=(C[:,6]+C[:,7])/2;an=np.maximum(C[:,10,1],C[:,11,1]);an1=np.maximum(g(B[:,10,1],1),g(B[:,11,1],1));an1=an1-g(an1,9,mode='nearest') if k in VIENE else an1;base=g(pf(an1,85,41,mode='nearest'),6);lift=np.clip((base-an1)/L*392-6,0,90)
    ww=g(ok.astype(float),2.5,mode='nearest')*(ok|(g(ok.astype(float),2.5)>.5));ww=np.clip((ww-.5)*2,0,1)
    if ok.all():ww[:]=1
    Z=(C-hip[:,None])/L[:,None,None]*392
    # gestos tan rapidos que el video los deja borrosos: brazo derecho arriba
    for (kk,m,sg) in [(('T',974),1086,2.2),(('T',974),1104,2.2)]:
        if kk==k:
            e=np.exp(-((np.array(ns)-m)/sg)**2/2)[:,None];Z[:,2]=Z[:,2]*(1-e)+(Z[:,0]+[6,-138])*e;Z[:,4]=Z[:,4]*(1-e)+(Z[:,0]+[22,-262])*e;Z[:,5]=Z[:,5]*(1-e)+(Z[:,1]+[70,90])*e;Z[:,3]=Z[:,3]*(1-e)+(Z[:,1]+[14,110])*e
    if c0==1921:hip[:,0]+=O[k[0]][1920][1]-hip[0,0]
    tr=float(np.percentile(tor/L*392,88));tr=min(300,max(215,tr))
    for j,n in enumerate(ns):
        if ww[j]>.02 and 1<=n<=4037:O[k[0]][n]=[round(float(ww[j]),2),round(float(hip[j,0]),1),round(float(L[j]),1),round(float(lift[j])),*[int(round(float(v))) for v in Z[j].ravel()],int(tr)]
for n in range(2996,3000):O['T'][n]=O['T'][3000]
json.dump(O,open('obra/captura.json','w'),separators=(',',':'))
# cintura
c={'T':np.full(4039,np.nan),'H':np.full(4039,np.nan)}
for r in json.load(open('cint.json')):
    usa='cen' if (r['id'],r['a'])==('T',1613) else 'top';v=np.array(r[usa]);v=np.interp(np.arange(len(v)),np.where(~np.isnan(v))[0],v[~np.isnan(v)]);v=-g(med(v,3),1.1);lo=pf(v,12,75);hi=pf(v,88,75);lo=g(lo,14);hi=g(hi,14);hi=np.maximum(hi,lo+(.45*np.max(hi-lo) if usa=='cen' else .35*np.median(hi-lo)));c[r['id']][r['a']:r['b']+1]=np.clip((v-lo)/(hi-lo),-.12,1.15)*(1.55 if usa=='cen' else 1)
for k in c:c[k]=np.where(np.isnan(c[k]),.35,c[k])
d=json.load(open('obra/datos.json'));d['c']={k:[round(float(z),3) for z in v] for k,v in c.items()};json.dump(d,open('obra/datos.json','w'))
