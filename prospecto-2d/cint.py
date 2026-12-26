import cv2,numpy as np,json
from concurrent.futures import ThreadPoolExecutor as P
from cad import mask
# (id, a, b, columnas, filas) ventana de la cadera
V=[('T',84,198,(125,185),(420,560)),('H',108,198,(610,675),(320,450)),('H',199,459,(425,500),(480,700)),('T',199,459,(95,175),(300,420)),
('T',460,627,(80,150),(420,540)),('H',460,689,(600,680),(320,450)),('H',690,958,(330,420),(480,700)),('H',1420,1588,(330,420),(420,700)),('T',1420,1588,(190,270),(260,400)),
('T',1613,1825,(120,185),(305,460)),('H',1613,1825,(484,508),(300,440))]
def una(v):
    id,a,b,(x0,x1),(y0,y1)=v;ts=[];cs=[];fl=[];pg=None
    for n in range(a,b+1):
        m=cv2.morphologyEx(mask(n)[y0:y1,x0:x1],cv2.MORPH_OPEN,np.ones((3,3)));h=m.shape[0]
        top=np.where(m.any(0),m.argmax(0),np.nan);ts.append(np.nanmedian(top)+y0)
        ys=np.nonzero(m)[0];cs.append(ys.mean()+y0 if len(ys) else np.nan)
        g=cv2.cvtColor(cv2.imread(f'src/{n:04d}.jpg')[y0-20:y1+20,x0-20:x1+20],cv2.COLOR_BGR2GRAY)
        if pg is not None:
            f=cv2.calcOpticalFlowFarneback(pg,g,None,.5,3,21,3,5,1.2,0)[20:-20,20:-20];k=m>0;fl.append(np.median(f[k],0) if k.sum()>50 else [0,0])
        else:fl.append([0,0])
        pg=g
    f=np.cumsum(fl,0);return dict(id=id,a=a,b=b,top=[float(x) for x in ts],cen=[float(x) for x in cs],fx=f[:,0].tolist(),fy=f[:,1].tolist())
if __name__=='__main__':
    with P(4) as p:R=list(p.map(una,V))
    json.dump(R,open('cint.json','w'));o=[]
    for r in R:
        N=r['b']-r['a']+1;im=np.full((230,1250,3),255,np.uint8)
        for q in range(0,N,20):cv2.line(im,(int(q*1250/N),0),(int(q*1250/N),230),(225,225,225),1)
        for k,c in(('top',(0,0,220)),('cen',(0,150,0)),('fy',(220,0,0)),('fx',(200,160,0))):
            v=np.array(r[k]);v=v-np.nanmedian(v);e=2.2;p=[(int(i*1250/N),int(115+z*e)) for i,z in enumerate(v) if z==z];cv2.polylines(im,[np.array(p)],False,c,1,cv2.LINE_AA)
        cv2.putText(im,f"{r['id']} {r['a']}-{r['b']} (raya=20c, 1px={2.2})",(8,20),0,.6,(0,0,0),1);o.append(im)
    if len(o)%2:o.append(o[0]*0+255)
    cv2.imwrite('cint.png',np.vstack([np.hstack(o[i:i+2]) for i in range(0,len(o),2)]))
