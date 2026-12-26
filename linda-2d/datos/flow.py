# cuanto del movimiento al ritmo (periodos 6-22 cuadros) del video llega al dibujo
import json,glob,numpy as np
from scipy.signal import butter,filtfilt
from scipy.ndimage import median_filter as med
SEG=[(1,164),(165,211),(212,318),(319,379),(380,441),(442,499),(500,650),(651,762),(763,1059)]
D={}
for f in glob.glob('bz_*.json'):D.setdefault(f[3],{}).update({int(k):v for k,v in json.load(open(f)).items()})
O=json.load(open('obra/datos.json'));CB=json.load(open('camb.json'))
b,a=butter(2,[2/24,2/6],'band');bp=lambda v:filtfilt(b,a,v,axis=0)
def amp(v):return np.sqrt((bp(v)**2).mean(0))
print('             cadera x/y        hombros x/y       cabeza x/y      rodD y   rodI y  codos  (px video -> px dibujo)')
for p in 'AB':
    for i,(s,e) in enumerate(SEG):
        if i in(6,7):continue
        N=[n for n in range(s,e+1) if n in D[p] and str(n) in O[p]];X=np.array([[q[:2] for q in D[p][n]['o']] for n in N],float);X=med(X,(3,1,1),mode='nearest')
        if i in(1,3,5):
            for k,m in enumerate(N):
                c,d,tx,ty=CB[str(m)];q=X[k]-[358,381];X[k]=np.stack([c*q[:,0]-d*q[:,1]+tx,d*q[:,0]+c*q[:,1]+ty],1)
        R=np.array([O[p][str(n)] for n in N]);H=R[:,:2];sc=R[:,2:3];P=lambda j:H+R[:,20+2*j:22+2*j]*sc
        r=[((X[:,23]+X[:,24])/2,H),((X[:,11]+X[:,12])/2,(P(10)+P(11))/2),((X[:,7]+X[:,8])/2,(P(10)+P(11))/2+R[:,11:13]*sc)]
        l=[]
        for u,v in r:
            A,B=amp(u),amp(v);l.append(f'{A[0]:.1f}/{A[1]:.1f}->{B[0]:.1f}/{B[1]:.1f}')
        for j,jj in((26,4),(25,7)):
            l.append(f'{np.hypot(*amp(X[:,j])):.1f}->{np.hypot(*amp(P(jj))):.1f}')
        l.append(f'{np.hypot(*amp(X[:,14])):.1f}->{np.hypot(*amp(P(0))):.1f}')
        l.append(f'mu {np.hypot(*amp(X[:,16])):.1f}->{np.hypot(*amp(P(1))):.1f}')
        ty=np.unwrap(R[:,3]);l.append('giro %.0f° incl %.1f° cad %.1f°'%tuple(np.degrees(amp(R[:,[3,6,5]]))))
        print(p,'S%d'%(i+1),'  '.join(l))
