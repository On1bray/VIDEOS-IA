import cv2,numpy as np,json
from multiprocessing import Pool
from scipy.ndimage import gaussian_filter1d as g,median_filter as med
cv2.setNumThreads(1)
def feat(n):
    a=cv2.imread(f'src/{n:04d}.jpg');gr=cv2.createCLAHE(4,(8,8)).apply(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY));h=cv2.cvtColor(cv2.imread(f'luz/{n:04d}.jpg'),cv2.COLOR_BGR2HSV)
    m=((h[...,1]>150)&(h[...,2]>150)&(h[...,0]>21)&(h[...,0]<34)).astype(np.uint8);m=cv2.dilate(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5))),np.ones((31,31)));k,d=cv2.SIFT_create(1500,contrastThreshold=.015).detectAndCompute(gr,(1-m)*255);d=np.sqrt(d/(d.sum(1,keepdims=True)+1e-6)).astype(np.float32);return np.float32([p.pt for p in k]),d
R0=None
def f(n):
    global R0
    if R0 is None:R0=[feat(q) for q in(660,700,740)]
    F=feat(n);best=(None,0)
    for R in R0:
        m=cv2.BFMatcher().knnMatch(F[1],R[1],k=2);q=[p[0] for p in m if len(p)==2 and p[0].distance<.8*p[1].distance]
        if len(q)<6:continue
        M,i=cv2.estimateAffinePartial2D(F[0][[z.queryIdx for z in q]],R[0][[z.trainIdx for z in q]],ransacReprojThreshold=4,maxIters=5000)
        if i is not None and i.sum()>best[1]:best=(M,int(i.sum()))
    return n,best
if __name__=='__main__':
    S=[(165,211),(319,379),(442,499),(651,762)];N=[n for a,b in S for n in range(a,b+1)];r=dict(Pool(4).map(f,N,chunksize=10));C={}
    for a,b in S:
        v=np.array([[r[n][0][0,0],r[n][0][1,0],r[n][0][0,2],r[n][0][1,2]] if r[n][1]>=9 else [np.nan]*4 for n in range(a,b+1)]);t=np.arange(len(v));print(a,b,'mal',np.isnan(v[:,0]).sum(),'inl',np.median([r[n][1] for n in range(a,b+1)]))
        # referir al centro para suavizar bien
        v[:,2]+=v[:,0]*358-v[:,1]*381;v[:,3]+=v[:,1]*358+v[:,0]*381
        for j in range(4):ok=~np.isnan(v[:,j]);v[:,j]=g(med(np.interp(t,t[ok],v[ok,j]),7,mode='nearest'),2.5,mode='nearest')
        print(v[::12].round(2).tolist())
        for i,n in enumerate(range(a,b+1)):C[n]=[round(float(q),4) for q in v[i]]
    json.dump(C,open('camb.json','w'))
