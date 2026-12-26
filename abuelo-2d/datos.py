# Seguimiento -> datos de animacion (coordenadas de pantalla del original 480x848)
import json,glob,os,numpy as np,wave
from scipy.ndimage import gaussian_filter1d as g,median_filter as med
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));N=1247;T=np.arange(1,N+1)
K=[10,152,234,454,1,4,13,14,78,308,61,291,0,17,33,133,159,145,362,263,386,374,70,105,107,336,334,300,50,280,172,397];PAR={2:3,8:9,10:11,14:19,15:18,16:20,17:21,22:27,23:26,24:25,28:29,30:31}
def lee(p):
    d={}
    for f in sorted(glob.glob(f'mov/{p}_*.json')):d.update({int(k):v for k,v in json.load(open(f)).items()})
    return d
def suave(B,a,b,u0=1.2,u1=5.):
    B=np.asarray(B,float);f1=g(B,a,axis=0,mode='nearest');f2=g(B,b,axis=0,mode='nearest');v=np.hypot(*np.gradient(g(B,1.5,axis=0,mode='nearest'),axis=0).T);w=g(np.clip((v-u0)/(u1-u0),0,1),1.5,mode='nearest')[:,None];return f1*w+f2*(1-w)
def canon(F):
    A=[]
    for f in F:
        ex=f[3]-f[2];ex/=np.linalg.norm(ex);ey=f[1]-f[0];s=np.sqrt(np.linalg.norm(f[3]-f[2])*np.linalg.norm(ey));ey-=ex*(ey@ex);ey/=np.linalg.norm(ey);ez=np.cross(ex,ey);A.append((f-(f[2]+f[3])/2)@np.array([ex,ey,ez]).T/s)
    A=np.median(A,0);M=A.copy();inv={**PAR,**{v:k for k,v in PAR.items()}}
    for i in range(32):M[i]=A[inv.get(i,i)]*[-1,1,1]
    return (A+M)/2
def ajusta(C,f):
    a=C-C.mean(0);b=f-f.mean(0);U,S,Vt=np.linalg.svd(b.T@a);D=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]);Ro=U@D@Vt;s=(S*np.diag(D)).sum()/(a**2).sum();o=f.mean(0)-s*Ro@C.mean(0)
    return o[0],o[1],s,np.arctan2(-Ro[2,0],Ro[2,2]),np.arcsin(np.clip(-Ro[2,1],-1,1)),np.arctan2(-Ro[0,1],Ro[1,1])
fl=np.array([1,1,-1.])
# ---------- abuelo ----------
d=lee('M');F=np.array([d[n]['f'] for n in T],float)*fl;fs=np.array([d[n]['fs'] for n in T]);O=np.array([[q[:2] for q in d[n]['o']] for n in T],float)
C=canon(F[fs>.6]);ok=fs>.55;Q=np.array([ajusta(C,f) for f in F])
for c in range(6):Q[:,c]=np.interp(T,T[ok],med(Q[ok,c],3))
hc=suave(Q[:,:2],.8,2.4);esc=g(med(Q[:,2],21),9);ang=[g(med(Q[:,c],5),2.0) for c in(3,4,5)]
bo=np.hypot(*(F[:,7,:2]-F[:,6,:2]).T)/Q[:,2];bo=np.interp(T,T[ok],bo[ok]);w=wave.open('a.wav');a=np.frombuffer(w.readframes(-1),np.int16).astype(float);h=w.getframerate()/30
rms=np.array([np.sqrt((a[int(i*h):int((i+1)*h)]**2).mean()+1) for i in range(N)]);lv=np.log(rms);lo=np.percentile(lv,25);hi=np.percentile(lv,96);niv=np.clip((lv-lo)/(hi-lo),0,1)
habla=np.zeros(N)
for x0,x1 in((126,135),(165,226),(465,526),(675,902),(1110,1246)):habla[x0:x1]=1
habla=g(habla,3);med_=np.clip((bo-.006)/.06,0,1);boca=np.clip(med_*.75+habla*niv*.55*np.clip(.35+med_*2,0,1),0,1);boca=g(np.maximum(boca,np.clip((bo-.05)/.09,0,1)),.7)
an=lambda i,j:np.linalg.norm(F[:,i]-F[:,j],axis=1)
ojo=(np.hypot(*(F[:,16,:2]-F[:,17,:2]).T)/an(14,15)+np.hypot(*(F[:,20,:2]-F[:,21,:2]).T)/an(18,19))/2;ojo=g(np.clip((np.interp(T,T[ok],ojo[ok])-.17)/.13,0,1.1),1)
cej=(F[:,14,1]+F[:,19,1])/2-(F[:,23,1]+F[:,25,1])/2;cej=cej/Q[:,2];cej=g(med(np.interp(T,T[ok],cej[ok]),5),2.5);cej-=np.median(cej)
Pp=np.empty_like(O)
KW={134:(330,150),136:(392,148),138:(436,158),140:(470,165),141:(485,165),142:(490,170),143:(487,185),144:(478,215),145:(455,240)}
K2={438:(446,262),441:(440,222),444:(448,190),446:(478,188),448:(526,204),449:(548,214),450:(556,220),452:(552,228),455:(532,242),459:(492,262),464:(474,286),470:(460,304)}
def fuerza(O,i,KK,ex=3):
    ks=sorted(KK);r=range(ks[0],ks[-1]+1);v=np.array([KK[k] for k in ks],float);z=O[:,i].copy()
    for c in(0,1):z[ks[0]-1:ks[-1],c]=np.interp(list(r),ks,v[:,c])
    for j in range(ex):
        for n,s in((ks[0]-2-j,ks[0]-1),(ks[-1]+j,ks[-1]-1)):w=(ex-j)/(ex+1);z[n]=z[n]*(1-w)+z[s]*w
    O[:,i]=z
D={i:O[:,i]-O[:,15] for i in(17,19,21)}
fuerza(O,15,KW);fuerza(O,15,K2)
for n in list(range(132,147))+list(range(438,472)):
    s=O[n-1,11];v=O[n-1,15]-s;l=np.hypot(*v);u=v/(l+1e-6);L=62;h2=max(0,L*L-(l/2)**2)**.5;O[n-1,13]=s+v/2+np.array([-u[1],u[0]])*h2*(1 if u[0]>0 else -1)
    for i in(17,19,21):e_=v+s-O[n-1,13];D[i][n-1]=e_/np.hypot(*e_)*24
for i in D:O[:,i]=O[:,15]+D[i]
for i in range(33):Pp[:,i]=suave(np.c_[med(O[:,i,0],3,mode='nearest'),med(O[:,i,1],3,mode='nearest')],.8,3.2 if i not in(11,12,23,24) else 4.5)
for sh,el,wr in((11,13,15),(12,14,16)):
    S,E,Wr=Pp[:,sh],Pp[:,el].copy(),Pp[:,wr]
    for _ in range(6):
        for C_,lo_,hi_ in((S,80,102),(Wr,64,92)):
            v=E-C_;l=np.hypot(*v.T)[:,None]+1e-6;E=C_+v/l*np.clip(l,lo_,hi_)
    Pp[:,el]=suave(E,1.6,3.5)
R3=lambda a,k=2:np.round(a,k).tolist()
# se inclina menos hacia el nino tras el segundo golpe para que no le tape la cara
_t=np.arange(1,len(Pp)+1);_d=-34*np.interp(_t,[454,466,480,494],[0,1,1,0]);_d=suave(np.c_[_d,_d*0],3,9)[:len(Pp)]
Pp=Pp+_d[:,None,:];hc=np.asarray(hc)+_d
m=dict(o=R3(hc,1),s=R3(esc),yaw=R3(ang[0],3),pit=R3(ang[1],3),rol=R3(ang[2],3),boca=R3(boca),ojo=R3(ojo),cej=R3(cej,3),p=R3(Pp[:,:25],1))
print('hombre s',np.percentile(esc,[2,50,98]).round(1),'yaw',np.percentile(ang[0],[1,50,99]).round(2),'pit',np.percentile(ang[1],[1,50,99]).round(2),'rol',np.percentile(ang[2],[1,50,99]).round(2),'boca',np.percentile(boca,[10,50,90,99]).round(2),'largo brazo',np.percentile(np.hypot(*(Pp[:,11]-Pp[:,13]).T),[5,50,95]).round(),np.percentile(np.hypot(*(Pp[:,15]-Pp[:,13]).T),[5,50,95]).round())
# ---------- nino ----------
d=lee('N');nn=[n for n in sorted(d) if d[n]['fs']>.5];F=np.array([d[n]['f'] for n in nn],float)*fl;fz=np.array([d[n]['fs'] for n in nn]);nn=np.array(nn)
Cn=canon(F[(nn>1105)&(fz>.6)]);Q=np.array([ajusta(Cn,f) for f in F]);print('canon nino',[(k,c.round(2).tolist()) for k,c in zip(K,Cn) if k in(10,152,4,33,133,61,0,17,107,105,172)])
tn=np.arange(905,1248);V=np.empty((len(tn),6))
for c in range(6):V[:,c]=np.interp(tn,nn,med(Q[:,c],9 if c>1 else 5))
print('nino s',[(n,Q[np.abs(nn-n).argmin()].round(2).tolist()) for n in(930,960,1000,1052,1090,1130,1160,1186,1220,1240)])
json.dump(dict(m=m,vq=R3(V,3),c=json.load(open('mov/camara.json')),tapas=json.load(open('obra/tapas.json')),niv=R3(niv)),open('obra/datos.json','w'),separators=(',',':'))
W=np.array(json.load(open('mov/camara.json'))['w'])
def inv(n,p):a,b,tx,ty=W[n-1];z=complex(p[0]-tx,p[1]-ty)/complex(a,b);return z.real,z.imag
def fw(n,p):a,b,tx,ty=W[n-1];z=complex(*p)*complex(a,b)+complex(tx,ty);return round(z.real),round(z.imag)
b=inv(140,(510,140));print('nino mundo',b,[(n,fw(n,b)) for n in(100,120,140,160,180,200,230,425,440,450,460,475,491,510,526,545,565,700,924,1000)])
print('cabeza abuelo',[(n,hc[n-1].round().tolist()) for n in(140,450,470,491,526,560)])
