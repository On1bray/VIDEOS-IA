# movimiento fino por flujo optico (zonas del cuerpo) unido a la posicion lenta del esqueleto -> flujo.json
import cv2,json,glob,sys,numpy as np
from multiprocessing import Pool
from scipy.ndimage import gaussian_filter1d as g,median_filter as med
SEG=[(1,164),(165,211),(212,318),(319,379),(380,441),(442,499),(500,650),(651,762),(763,1059)]
D={}
for f in glob.glob('bz_*.json'):D.setdefault(f[3],{}).update({int(k):v for k,v in json.load(open(f)).items()})
R={'C':((7,8),26,26),'S':((11,12),40,26),'H':((23,24),36,24),'SD':((12,),18,18),'SI':((11,),18,18),'HD':((24,),18,20),'HI':((23,),18,20),'KD':((26,),17,24),'KI':((25,),17,24)}
def run(a):
    p,i=a;s,e=SEG[i];N=[n for n in range(s,e+1) if n in D[p]]
    im=lambda n:cv2.createCLAHE(3,(8,8)).apply(cv2.imread(f'src/{n:04d}.jpg' if glob.glob(f'src/{n:04d}.jpg') else glob.glob(f'src/*{n:04d}*')[0],0))
    X=np.array([[q[:2] for q in D[p][n]['o']] for n in N],float);X=g(med(X,(5,1,1),mode='nearest'),2,axis=0,mode='nearest');out={}
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);I=[im(n) for n in N];F=[dis.calc(I[k],I[k+1],None) for k in range(len(N)-1)]
    G=[cv2.GaussianBlur(cv2.magnitude(cv2.Sobel(a,5,1,0),cv2.Sobel(a,5,0,1)),(0,0),1) for a in I]
    for z,(js,rx,ry) in R.items():
        P=X[:,list(js)].mean(1);v=np.zeros((len(N),2))
        for k in range(len(N)-1):
            x,y=P[k];x0,x1,y0,y1=int(max(0,x-rx)),int(min(715,x+rx)),int(max(0,y-ry)),int(min(761,y+ry))
            if x1-x0<8 or y1-y0<8:continue
            f=F[k][y0:y1,x0:x1].reshape(-1,2);w=G[k][y0:y1,x0:x1].ravel();m=w>np.percentile(w,55);f=f[m];v[k+1]=np.median(f,0)
        c=np.cumsum(v,0);out[z]=(P,c)
    return p,i,N,{z:(a.tolist(),b.tolist()) for z,(a,b) in out.items()}
if __name__=='__main__':
    T=[(p,i) for p in 'AB' for i in(0,1,2,3,4,5,8)]
    with Pool(4) as q:r=q.map(run,T,1)
    json.dump({f'{p}{i+1}':{'N':N,'z':z} for p,i,N,z in r},open('flujo.json','w'))
    from scipy.signal import periodogram
    for p,i,N,z in r:
        o=[]
        for k in('C','S','H','KD','KI'):
            a=np.array(z[k][0]);b=np.array(z[k][1]);raw=np.array([[q[:2] for q in D[p][n]['o']] for n in N],float)[:,list(R[k][0])].mean(1);hi=lambda v:g(v,1,axis=0)-g(v,7,axis=0)
            A,B=hi(raw),hi(b);co=[np.corrcoef(A[:,j],B[:,j])[0,1] for j in(0,1)];fr,P=periodogram(B[:,1],nfft=1024);T_=1/np.maximum(fr,1e-6);m=(T_<28)&(T_>4)
            o.append(f'{k} esq {A[:,0].std():.1f}/{A[:,1].std():.1f} flujo {B[:,0].std():.1f}/{B[:,1].std():.1f} r {co[0]:.2f}/{co[1]:.2f} T{T_[np.argmax(P*m)]:.0f}')
        print(f'{p}{i+1}',' | '.join(o))
