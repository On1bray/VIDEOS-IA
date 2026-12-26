# seguimiento -> datos del muñeco (pixeles de la toma; camara 2 en coordenadas de la toma 8)
import json,glob,numpy as np
from scipy.ndimage import gaussian_filter1d as g,median_filter as med
SEG=[(1,164),(165,211),(212,318),(319,379),(380,441),(442,499),(500,650),(651,762),(763,1059)]
ESC={'A':[.47,.41,.49,.41,.47,.41,.47,.41,.53],'B':[.50,.54,.53,.505,.50,.50,.52,.50,.545],'C':[.37,.66,.37,.66,.34,.63,.375,.72,.37]}
D={}
for f in glob.glob('bz_*.json'):D.setdefault(f[3],{}).update({int(k):v for k,v in json.load(open(f)).items()})
CB=json.load(open('camb.json'));SW=[(11,12),(13,14),(15,16),(17,18),(19,20),(21,22),(23,24),(25,26),(27,28),(29,30),(31,32),(7,8)]
MAL=json.load(open('mal.json')) if glob.glob('mal.json') else {}
def suave(v,s,lim=(3,13)):
    # v[n,...] ; rapido -> filtro corto, lento -> filtro largo
    v=med(v,(3,)+(1,)*(v.ndim-1),mode='nearest');a=g(v,.9,axis=0,mode='nearest');b=g(v,SIG,axis=0,mode='nearest');sp=np.gradient(g(v,1.8,axis=0,mode='nearest'),axis=0);sp=np.sqrt((sp**2).sum(-1,keepdims=True)) if v.ndim==3 else abs(sp);w=np.clip((sp/s-lim[0])/(lim[1]-lim[0]),0,1);w=g(w,2,axis=0,mode='nearest');return b+(a-b)*w
SIG=1.35
FLOW={'A':1.15,'B':.8,'C':.3}  # cuanto se marca de mas el golpe (0 = tal cual el video)
FJ=json.load(open('flujo.json'))
def flow(X,s,p,i,N):
    # el rebote al ritmo se marca; se promedia con el flujo optico donde los dos coinciden; los pies quedan plantados
    P=X.copy();hi=lambda v:g(v,1.7,axis=0,mode='nearest')-g(v,7,axis=0,mode='nearest');t=lambda v,m:m*np.tanh(v/m);Fz=FJ.get(f'{p}{i+1}');gn=FLOW[p]
    def banda(js,z):
        h=hi(X[:,js].mean(1))
        if Fz and Fz['N']==list(N):
            f=np.nan_to_num(np.array(Fz['z'][z][1],float))
            if i in(1,3,5):f=None
            if f is not None:
                f=hi(f)
                for e in(0,1):
                    if h[:,e].std()>.1 and np.corrcoef(h[:,e],f[:,e])[0,1]>.6:h[:,e]=(h[:,e]+f[:,e])/2
        return h
    H=banda([23,24],'H');S=banda([11,12],'S');C=banda([7,8],'C');H,S,C=t(H*gn,s*30),t(S*gn,s*30),t(C*gn,s*30)
    # contrapeso: cuando la cadera va a un lado, el pecho cede un poco al otro
    S[:,0]-=H[:,0]*.25;C[:,0]-=H[:,0]*.12
    sx=t(hi(X[:,11]-X[:,12])*gn,s*18);hx=t(hi(X[:,23]-X[:,24])*gn,s*14)
    P[:,[23,24]]+=H[:,None];P[:,11]+=S+sx/2;P[:,12]+=S-sx/2;P[:,23]+=hx/2;P[:,24]-=hx/2;P[:,:11]+=C[:,None]
    P[:,13]+=S*.9+sx*.35;P[:,14]+=S*.9-sx*.35
    for j in(15,17,19,21,16,18,20,22):P[:,j]+=S*.75
    P[:,25]+=H*.8;P[:,26]+=H*.8
    return P
def uw(a):return np.unwrap(a)
OUT={}
for p in 'ABC':
    for i,(a,b) in enumerate(SEG):
        N=[n for n in range(a,b+1) if n in D[p]]
        if not N:continue
        s=ESC[p][i];O=np.array([D[p][n]['o'] for n in N],float);X=O[...,:2].copy();Z=O[...,3].copy();n=len(N);cam=i in(1,3,5,7)
        if cam: # a coordenadas de la toma 8
            for k,m in enumerate(N):
                c,d,tx,ty=CB[str(m)];q=X[k]-[358,381];X[k]=np.stack([c*q[:,0]-d*q[:,1]+tx,d*q[:,0]+c*q[:,1]+ty],1)
        back=i in(1,3,5) and not(p=='C' and i==5);
        def swap(k):
            for u,v in SW:X[k,[u,v]]=X[k,[v,u]];Z[k,[u,v]]=Z[k,[v,u]]
        for k in range(n):
            w=(X[k,11,0]-X[k,12,0])+(X[k,23,0]-X[k,24,0])
            if back and not(p=='C' and N[k]<184) and w>0:swap(k)
            if i in(0,2,4) and p in 'AB' and w<0:swap(k)
            elif k and i in(8,7,5) and not back:
                e0=np.abs(X[k,[25,26,27,28,13,14,15,16]]-X[k-1,[25,26,27,28,13,14,15,16]]).sum();e1=np.abs(X[k,[26,25,28,27,14,13,16,15]]-X[k-1,[25,26,27,28,13,14,15,16]]).sum()
                if e1<e0*.55:swap(k)
        ok=np.ones(n,bool)
        for u,v in MAL.get(f'{p}{i+1}',[]):ok&=~((np.array(N)>=u)&(np.array(N)<=v))
        if not ok.all():
            t=np.arange(n)
            for j in range(33):
                for e in(0,1):X[:,j,e]=np.interp(t,t[ok],X[ok,j,e])
                Z[:,j]=np.interp(t,t[ok],Z[ok,j])
        Q=X;X=suave(Q,s);SIG=2.6;X[:,27:33]=suave(Q[:,27:33],s);SIG=1.35;X=flow(X,s,p,i,N);Z=g(med(Z,(5,1),mode='nearest'),3,axis=0,mode='nearest')
        H=(X[:,23]+X[:,24])/2;S=(X[:,11]+X[:,12])/2;C=(X[:,7]+X[:,8])/2
        # giro: por el ancho de los hombros, el lado lo da la profundidad y la nariz
        wd=(X[:,11,0]-X[:,12,0])/s/168;wh=(X[:,23,0]-X[:,24,0])/s/95;nz=(X[:,0,0]-C[:,0])/s;zz=np.arctan2(Z[:,11]-Z[:,12],X[:,11,0]-X[:,12,0])
        lado=np.sign(g(np.clip(nz/20,-1,1)*.7+np.sin(zz)*.5,6,mode='nearest'))
        cw=np.clip(g(wd,1.6,mode='nearest'),-1,1);yt=np.arctan2(g(lado*np.sqrt(1-cw**2),2.2,mode='nearest'),cw)
        chh=np.clip(g(wh*.5+wd*.5,1.8,mode='nearest'),-1,1);yc=np.arctan2(g(lado*np.sqrt(1-chh**2),2.2,mode='nearest'),chh)
        # cabeza
        hz=np.arctan2(Z[:,7]-Z[:,8],X[:,7,0]-X[:,8,0]);ew=(X[:,7,0]-X[:,8,0])/s;hy=np.arctan2(g(np.clip(nz/42,-1,1),2.5,mode='nearest'),g(np.clip(ew/60,-1,1),2.5,mode='nearest'))
        r=lambda u,v,k=1:np.arctan2((X[:,u,1]-X[:,v,1]),(X[:,u,0]-X[:,v,0]))
        def rollo(u,v,c):
            d=X[:,u]-X[:,v];sg=np.where(c>=0,1,-1);return np.clip(np.arctan2(d[:,1]*sg,np.maximum(abs(d[:,0]),s*60)),-.6,.6)*np.clip(abs(c)*1.4,0,1)
        v=S-H;L=np.hypot(*v.T);al=np.arctan2(v[:,0],-v[:,1]);tl=np.clip(L/(226*s),.45,1.12);rs=rollo(11,12,cw);rh=rollo(23,24,chh);sw=(g(H[:,0],1.5,mode='nearest')-g(H[:,0],7,mode='nearest'))/s;sw=.2*np.tanh(sw*.02/.2);a0=g(rh*.9+al*.45+sw,.8,mode='nearest');a1=g(rs*1.0+al*1.0-sw*.5,.8,mode='nearest')
        cv=C-S;ca=np.arctan2(cv[:,0],-cv[:,1]);er=np.clip(rollo(7,8,np.where(ew>=0,1,-1)*np.clip(abs(ew)/50,0,1)),-.5,.5);rol=g(np.clip(er*.8+ca*.6-np.roll(sw,2)*.45,-.75,.75),1.1,mode='nearest')
        # lado al que mira la cara: cambia solo cuando el giro es claro
        e=g(np.where(True,nz,0)-(0),5,mode='nearest');ld=[];q=1 if np.median(e[:12])>=0 else -1
        for z in e:
            if z*q<-7:q=-q
            ld.append(q)
        ld=g(np.array(ld,float),1.7,mode='nearest')
        def mano(w,ix,pk,th):
            d=(X[:,ix]+X[:,pk])/2-X[:,w];an=uw(np.arctan2(d[:,1],d[:,0]));t=X[:,th]-X[:,w];cr=g((np.cos(an)*t[:,1]-np.sin(an)*t[:,0])/s,3,mode='nearest');m=[];q=1
            for e in cr:
                if e>4:q=-1
                elif e<-4:q=1
                m.append(q)
            return an,np.array(m)
        aI,mI=mano(15,19,17,21);aD,mD=mano(16,20,18,22);zm=(Z[:,11]+Z[:,12])/2
        zI=g(-(Z[:,15]*.7+Z[:,13]*.3-zm)/s,3,mode='nearest');zD=g(-(Z[:,16]*.7+Z[:,14]*.3-zm)/s,3,mode='nearest')
        zp=g((Z[:,25]-Z[:,26])/s,3,mode='nearest')
        U=lambda j:(X[:,j]-H)/s
        for k,m in enumerate(N):
            OUT.setdefault(p,{})[m]=[round(float(q),4) for q in [H[k,0],H[k,1],s,yt[k],yc[k],a0[k],a1[k],al[k],tl[k]]]+[round(float(q),3) for q in [hy[k],rol[k],*(cv[k]/s),aD[k],aI[k],mD[k],mI[k],zD[k],zI[k],zp[k]]]+[round(float(q),1) for j in(14,16,13,15,26,28,32,25,27,31,12,11) for q in U(j)[k]]+[round(float(ld[k]),2)]
# ---- piso (poses de piso.py)
PI=json.load(open('piso.json'));pi_=np.pi;IT=lambda n,ks:float(np.interp(n,[k for k,_ in ks],[v for _,v in ks]))
YT={'B9b':lambda n:-1.62,'B8b':lambda n:IT(n,[(743,1.5),(762,1.7)]),'A7':lambda n:0 if n<521 else IT(n,[(521,pi_),(544,pi_),(557,2.15),(650,2.1)]),'B7':lambda n:IT(n,[(500,-1.75),(515,-1.7),(530,-1.55),(650,-1.55)]),'A8':lambda n:IT(n,[(651,-1.85),(735,-1.75),(752,-1.6)]),'B8':lambda n:pi_,'C7':lambda n:-1.25,'C6':lambda n:-1.45,'C8':lambda n:IT(n,[(735,1.75),(762,2.25)])}
RO={'B9b':lambda n:IT(n,[(763,-.3),(771,-.42),(782,-.3)]),'B8b':lambda n:.06,'A7':None,'B7':lambda n:IT(n,[(500,-.55),(509,-.95),(518,-1.0),(530,-1.12),(636,-1.12),(642,-.85),(650,-.8)]),'A8':lambda n:IT(n,[(651,-.62),(690,-.7),(720,-.5),(735,-.35),(741,-.4),(745,-.5),(752,-.35)]),'B8':None,'C7':lambda n:-.35,'C6':lambda n:-.1,'C8':lambda n:.06}
def rec(k,n,P):
    p=k[0];s=ESC[p][int(k[1])-1];q={j:np.array(v) for j,v in P.items()};H,S,Cc=q['H'],q['S'],q['C'];v=S-H;al=float(np.arctan2(v[0],-v[1]));L=np.hypot(*v)
    if k=='A7':
        if n<521:al=float(np.clip(al,-.3,.3)) if v[1]<0 else 0.
        elif n<528:al=al%(2*pi_);al=min(max(al,3.05 if n<523 else 2.45),3.25 if n<523 else 3.5)
    tl=float(np.clip(L/(226*s),.13 if k=='A7' and n<526 else .5,1.12));yt=YT[k](n);cv=Cc-S;ang=float(np.arctan2(cv[0],-cv[1]))
    ro=RO[k](n) if RO[k] else (np.clip(ang,-.35,.35) if (k=='A7' and n<521) else ang if k=='A7' else np.clip(ang,-.9,.9)*.8)
    if k=='A7' and n>=521:ro=ro%(2*pi_);ro=min(max(ro,1.62),3.2);ro=IT(n,[(521,3.1),(523,3.1),(527,ro)]) if n<527 else ro
    A=lambda a,b:float(np.arctan2(*(q[b]-q[a])[::-1]))
    # la mano se apoya: palma abierta hacia donde apunta en el video
    if k=='A7':aD,aI=(A('eD','mD'),A('eI','mI')) if n<524 else (IT(n,[(524,1.1),(530,.45),(650,.40)]),IT(n,[(524,1.0),(530,.25),(556,.22),(650,.10)]))
    elif k=='B7':aD,aI=(IT(n,[(500,2.1),(506,2.7),(512,2.95),(650,3.0)]),IT(n,[(500,1.9),(506,2.4),(512,2.85),(650,2.85)]))
    elif k=='A8':aD,aI=(IT(n,[(651,3.0),(741,3.0),(749,2.3),(752,2.1)]),IT(n,[(651,3.05),(741,3.05),(749,2.1),(752,2.0)]))
    elif k in('B8b','B9b'):aD,aI=A('eD','mD'),A('eI','mI')
    elif k[0]=='C':aD,aI=(1.6,1.5) if k!='C6' else (1.7,A('eI','mI'))
    else:aD,aI=(IT(n,[(651,-.5),(715,-.35),(727,.3)]),A('eI','mI'))
    zD,zI,zp={'B9b':(-1,1,-.5),'B8b':(1,-1,.5),'A7':(1 if n<521 or n>=546 else -1,1 if n<521 else -1,.5 if n>=521 else 0),'B7':(-1,1,-.5),'A8':(-1,1,-.5),'B8':(-1,-1,0),'C7':(1,-1,.5),'C6':(-1,1,-.5),'C8':(1,-1,.5)}[k]
    mD,mI={'B9b':(-1,-1),'B8b':(1,1),'A7':((1,-1) if n<521 else (1,1)),'B7':(-1,-1),'A8':(-1,-1),'B8':(1,-1),'C7':(1,1),'C6':(-1,-1),'C8':(1,1)}[k];ld=-1 if k in('B9b','B7','A8','C7','C6') else 1;U=lambda j:(q[j]-H)/s
    # hombros del dibujo en su sitio: se dan como referencia los mismos del muñeco
    c=np.cos(yt);u=np.array([np.cos(al),np.sin(al)]);w=(84 if p=='B' else 90)*c;sD=U('S')-u*w;sI=U('S')+u*w
    return [H[0],H[1],s,yt,yt,al,al,al,tl,yt,ro,*(cv/s),aD,aI,mD,mI,zD,zI,zp]+[float(e) for j in('eD','mD','eI','mI','kD','tD','pD','kI','tI','pI') for e in U(j)]+[*map(float,sD),*map(float,sI),ld,0 if k=='B9b' else 1]
for p in OUT:
    for n in OUT[p]:OUT[p][n]=OUT[p][n]+[0]
for k,F in PI.items():
    ns=sorted(map(int,F));a0_,b0_=SEG[int(k[1])-1]
    if k in('A7','B7','A8','B8'): # la cintura en el piso: mismo golpe, mas marcado
        h=np.array([F[str(n)]['H'] for n in ns],float);u=g(h,.8,axis=0,mode='nearest')-g(h,7,axis=0,mode='nearest');m_=ESC[k[0]][int(k[1])-1]*46;am=np.array([1. if (n>556 or k!='A7') and not(k[1]=='8' and n>715) and n>530 else 0. for n in ns]);am=g(am,3,mode='nearest')[:,None];u=m_*np.tanh(u*.75/m_)*am
        for q_,n in enumerate(ns):F[str(n)]['H']=(h[q_]+u[q_]).tolist()
    for n in ns:
        r=rec(k,n,F[str(n)]);o=OUT[k[0]].get(n);w=1.
        if o and ns[0]>a0_:w=min(w,(n-ns[0]+1)/(3 if k=='A7' else 5))
        if o and ns[-1]<b0_:w=min(w,(ns[-1]-n+1)/5)
        if w<1:
            for i in range(44):
                d=r[i]-o[i]
                if i in(3,4,9,13,14):d=(d+pi_)%(2*pi_)-pi_
                if i in(15,16):r[i]=r[i] if w>.5 else o[i]
                else:r[i]=o[i]+d*w
        if k!='B9b':r[45]=max(w,.51) if w>.5 else w
        OUT[k[0]][n]=[round(float(e),3) for e in r]
# ---- brazos corregidos a ojo (pixeles de la toma) y piernas del de los shorts cuando el cuadro no las muestra
from scipy.interpolate import PchipInterpolator as PC
BR=json.load(open('brazos.json'));ID={'eD':20,'mD':22,'eI':24,'mI':26,'kD':28,'tD':30,'kI':34,'tI':36}
for k,js in BR.items():
    p=k[0];i=int(k[1])-1;cam=i in(1,3,5,7)
    for j,tr in js.items():
        for tramo in tr:
            ks=sorted((int(a),v) for a,v in tramo.items());ns=[a for a,_ in ks];v=np.array([b for _,b in ks],float)
            if cam:
                for z,n in enumerate(ns):
                    c_,d_,tx,ty=CB[str(n)];x,y=v[z]-[358,381];v[z]=[c_*x-d_*y+tx,d_*x+c_*y+ty]
            f=PC(ns,v)
            for n in range(ns[0],ns[-1]+1):
                o=OUT[p][n];u=(f(n)-np.array(o[:2]))/o[2];w=1.;a,b=SEG[i]
                if ns[0]>a:w=min(w,(n-ns[0]+1)/3)
                if ns[-1]<b:w=min(w,(ns[-1]-n+1)/3)
                e=ID[j]
                for t in(0,1):o[e+t]=round(float(o[e+t]+(u[t]-o[e+t])*w),1)
                if j in('mD','mI'): # la mano sigue la direccion del antebrazo
                    an=float(np.arctan2(o[e+1]-o[e-1],o[e]-o[e-2]));h=13 if j=='mD' else 14;d=(an-o[h]+pi_)%(2*pi_)-pi_;o[h]=round(o[h]+d*w*.8,3)
for n in range(165,190): # se le ve la espalda todo el tramo
    o=OUT['B'][n];w=min(1,(190-n)/8)
    for q in(3,4):o[q]=round(float(o[q]+((-2.7-o[q]+np.pi)%(2*np.pi)-np.pi)*w),4)
for n in range(165,212):OUT['B'][n][17]=OUT['B'][n][18]=-20 # de espaldas: los brazos van por delante del pecho
for n,o in OUT['C'].items():
    if 319<=n<=379:o[17]=o[18]=-20
    i=[z for z,(a,b) in enumerate(SEG) if a<=n<=b][0]
    if i in(1,3,5,7):
        a=SEG[i][0];x=np.array([OUT['C'].get(m,o)[0] for m in range(a,n+1)]);dist=np.abs(np.diff(x)).sum()/o[2] if len(x)>1 else 0;m2=OUT['C'].get(n+4,o);m1=OUT['C'].get(n-4,o);vel=(m2[0]-m1[0])/8/o[2];am=np.clip(abs(vel)/6,0,1);dr=np.sign(vel) or 1;fa=dist/170*np.pi
        for q,(b0,l) in enumerate(((28,-1),(34,1))):
            back=np.cos(o[3])<0;hx=46*np.cos(o[4])*l;w=np.sin(fa+(0 if q==0 else np.pi));lift=max(0,np.cos(fa+(0 if q==0 else np.pi)));kx=hx+am*(w*70+18)*dr;ty=384-am*lift*34;tx=hx*1.1+am*w*150*dr
            o[b0:b0+6]=[round(float(e),1) for e in(kx,192-am*lift*8,tx,ty,tx+(38*dr if am>.3 else l*(-12 if back else 12)),ty+(12 if am>.3 else 22))]
# ---- piernas y giro donde otra persona las tapaba en el video: se toman del tramo vecino en que si se ven; las rodillas siguen a la cadera
def tapado(p,a,b,ref,fin=6,giro=True):
    O_=OUT[p];M_=np.array([[O_[n][0]+O_[n][28+2*j]*O_[n][2] for j in range(6)]+[O_[n][1]+O_[n][29+2*j]*O_[n][2] for j in range(6)] for n in ref]).mean(0);Hm=np.array([O_[n][:2] for n in ref]).mean(0);gy=[float(np.arctan2(np.mean([np.sin(O_[n][q]) for n in ref]),np.mean([np.cos(O_[n][q]) for n in ref]))) for q in(3,4)]
    for n in range(a,b+1):
        o=O_[n];w=1.
        if a>SEG[[z for z,(u,v) in enumerate(SEG) if u<=a<=v][0]][0]:w=min(w,(n-a+1)/fin)
        if b<SEG[[z for z,(u,v) in enumerate(SEG) if u<=b<=v][0]][1]:w=min(w,(b-n+1)/fin)
        w=w*w*(3-2*w)
        for j in range(6):
            f=.75 if j in(0,3) else 0
            for e in(0,1):
                v=(M_[j+6*e]+f*(o[e]-Hm[e])-o[e])/o[2];o[28+2*j+e]=round(float(o[28+2*j+e]+(v-o[28+2*j+e])*w),1)
        if giro:
            for q,k_ in((3,0),(4,1)):o[q]=round(float(o[q]+((gy[k_]-o[q]+np.pi)%(2*np.pi)-np.pi)*w),4)
tapado('A',165,197,range(196,211));tapado('A',487,499,range(476,488))
def puente(p,a,b):
    O_=OUT[p];ab=lambda n:np.array([[O_[n][0]+O_[n][28+2*j]*O_[n][2],O_[n][1]+O_[n][29+2*j]*O_[n][2]] for j in range(6)]);A_,B_=ab(a),ab(b)
    for n in range(a+1,b):
        o=O_[n];t=(n-a)/(b-a);t=t*t*(3-2*t);v=(A_+(B_-A_)*t-np.array(o[:2]))/o[2];o[28:40]=[round(float(e),1) for e in v.ravel()]
puente('B',190,209)
# ---- muñecas: giro seguido, sin brincos; la mano que se voltea lo hace en varios cuadros
wr=lambda d:(d+pi_)%(2*pi_)-pi_
def bl(d):s=np.sign(d);a=abs(d);return s*np.where(a<1.25,a,1.25*(pi_-a)/(pi_-1.25))
for p in OUT:
    for a,b in SEG:
        N=[n for n in range(a,b+1) if n in OUT[p]];
        if len(N)<8:continue
        A_=np.array([OUT[p][n] for n in N],float);piso_=A_[:,45]>.5
        for h,e,m in((13,20,15),(14,24,16)):
            fa=np.unwrap(np.arctan2(A_[:,e+3]-A_[:,e+1],A_[:,e+2]-A_[:,e]));rel=g(med(bl(wr(A_[:,h]-fa)),5,mode='nearest'),1.4,mode='nearest');an=g(fa,.6,mode='nearest')+rel;mm=g(med(A_[:,m],7,mode='nearest'),1.3,mode='nearest')
            for k,n in enumerate(N):
                if not piso_[k]:OUT[p][n][h]=round(float(wr(an[k])),3)
                OUT[p][n][m]=round(float(mm[k]),2)
json.dump(OUT,open('obra/datos.json','w'),separators=(',',':'));print({p:len(v) for p,v in OUT.items()})
