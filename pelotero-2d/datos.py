"""Convierte las poses medidas en datos.json (camara + personajes por cuadro). Uso: python datos.py CARPETA"""
import json,os,sys,numpy as np
from scipy.optimize import linear_sum_assignment as hung
from scipy.ndimage import gaussian_filter1d as gf,median_filter as mf
W=sys.argv[1]+'/';D=os.path.dirname(os.path.abspath(__file__))+'/'
T={int(k):np.array(v) for k,v in json.load(open(W+'T.json')).items()};C=json.load(open(W+'col.json'))
shots=[(1,108,'A'),(109,130,'S'),(131,264,'A'),(265,375,'B'),(376,418,'A'),(419,688,'B'),(689,790,'A'),(791,938,'B'),(939,1134,'A'),(1135,1230,'C'),(1231,1286,'A'),(1287,2463,'C'),(2464,2500,'E'),(2501,2831,'C'),(2832,2860,'G')]
# posicion de cada cabeza en cuadros de referencia (px/2.667)
AN={10:'N105,105 P192,105 S220,130',60:'N55,98 P155,98 S160,128 L255,95',105:'N20,92 P120,95 S130,125 L250,95',
112:'P-8,125 L-2,112 S110,148 N190,132',128:'P28,130 L20,108 S158,150 N250,135',135:'N50,100 P175,100 S175,128',200:'N30,110 P157,100 S180,130 L285,100',262:'N15,105 P125,100 S133,128 L245,100',
270:'P-40,130 L-2,115 S118,155 N200,140',300:'P23,130 L42,125 S168,150 N288,140',340:'P52,135 L45,118 S185,145',372:'P52,140 L38,120 S205,150',
380:'N50,110 P210,110 S188,135',390:'N80,110 P210,105 S190,130',416:'N30,108 P165,105 S170,130',
422:'P18,130 L40,125 S155,150 N262,140',450:'P25,130 L50,125 S170,150 N272,140',500:'P55,130 L90,125 S188,152',560:'P55,130 L85,125 S200,150',600:'P55,130 L75,125 S200,150',620:'P62,130 L75,120 S225,150',685:'P65,130 L75,118 S228,150 N265,140',
692:'N115,105 P225,100 S225,128',740:'N65,105 P175,100 S180,125 L280,110',788:'N40,100 P148,100 S150,130 L250,95',
795:'P-22,130 L0,115 S130,155 N195,135',860:'P45,130 L45,115 S170,150 N220,135',910:'P30,130 L60,120 S120,165 N262,140',935:'P45,135 L52,108 S70,165',
942:'P85,92 N97,108 S190,125',1000:'P25,100 N67,105 S105,130',1060:'N110,110 S240,200',1130:'N145,110 S262,205',
1138:'P120,85 L245,45 S160,120',1180:'P100,105 L205,65 S140,130',1228:'P25,90 S110,115 L212,65',
1234:'P60,95 S102,130 N-2,112',1284:'N30,110 S95,125 P142,95',
1290:'P90,75 S145,110 L228,65',1340:'P152,80 S145,110 L237,70',1390:'S122,100 P168,80 L215,65 N250,70',1440:'S145,100 P155,75 N198,65 L245,60',1490:'P82,110 N135,85 S225,135',1540:'P48,115 N88,85 L212,80 S300,130',1590:'P55,110 N142,85 L198,80',1640:'P65,100 N170,85 L230,80',1690:'P112,95 N190,85 L240,80 S320,140',1740:'N90,85 L158,80 P240,100 S240,140',1790:'N80,80 L130,75 S60,110 P145,100',1840:'S20,100 P60,85 N155,80 L180,75',1890:'S5,105 P38,80 L235,75 N290,80',1940:'P35,125 S102,145 L245,125',1990:'P35,130 S262,120',2040:'P42,130 S290,120',2090:'P85,85 S230,125',2150:'P25,90 S225,90',2200:'P65,90 S165,95',2260:'P60,90 S165,90',2320:'P15,95 S115,90 L200,110',2380:'P30,90 S135,90 L260,85',2440:'P45,95 S133,90 L320,90',
2470:'N15,80 L272,75 W45,150',2497:'N30,75 L262,75 W50,150',
2505:'L125,88 S-8,115 N285,95',2520:'L120,88 S-10,115 N245,95',2532:'L118,88 S-10,115 N268,95 P-45,100',2545:'P35,98 S60,112 L182,90',2570:'P60,97 S110,112 L140,95',2595:'P46,105 L112,110 S105,112',2602:'P52,106 L112,108 S100,112',2606:'P60,107 L115,107',2620:'P72,112 L122,105',2650:'P145,112 L190,102',2680:'P155,95 L235,85',2700:'P140,112 L235,97',2720:'P160,110 L230,100',2745:'P160,110 L222,98',2770:'P145,112 L230,92',2795:'P135,106 L222,86',2815:'P132,92 L215,82',2831:'P133,90 L220,80',2840:'L142,60 N210,70 P235,60 U25,380 V90,440'}
AN={n:{t[0]:tuple(float(v)*2.6667 for v in t[1:].split(',')) for t in s.split()} for n,s in AN.items()}
w=lambda n,p:T[n][:,:2]@np.array(p,float)+T[n][:,2]
def ropa(c):
    b,g,r,mx,sd,cl,sat,m=c
    if m<20:return dict(P=1,S=1,L=1,N=1)
    return dict(P=max(0,.30-cl)*14,N=max(0,mx-14-120*cl)/9+max(0,b-14)/8,S=max(0,30-b)/9+max(0,mx-62)/12+max(0,g-22)/10+cl*9,L=max(0,70-mx)/14+max(0,cl-.10)*16+max(0,48-b)/12)
# proporciones respecto al torso (hombros-cadera)
MO=np.array([[0,-.15,.98],[.27,.06,.8],[-.27,.06,.8],[.76,0,-.05],[-.76,0,-.05]])
YW=np.radians(np.arange(-180,180,10));PT=np.radians([-25,-10,5,20,35,50]);ROT=[]
for y in YW:
    for p in PT:
        x=MO[:,0]*np.cos(y)+MO[:,2]*np.sin(y);z=-MO[:,0]*np.sin(y)+MO[:,2]*np.cos(y);Y=MO[:,1]*np.cos(p)-z*np.sin(p);Z=MO[:,1]*np.sin(p)+z*np.cos(p);ROT.append((x,-Y,Z))
ROT=[np.array([r[i] for r in ROT]) for i in range(3)]
RC=.335  # media altura de la cabeza / torso
def cabeza(K,u):
    c=K[:5,2];v=c>.45
    if v.sum()<1:return None
    r=RC*u;ex=(ROT[2]>-.12);wv=np.where(v,c,0)
    X=ROT[0]*r;Y=ROT[1]*r;tx=((K[:5,0]-X)*wv).sum(1)/wv.sum();ty=((K[:5,1]-Y)*wv).sum(1)/wv.sum()
    e=(((K[:5,0]-X-tx[:,None])**2+(K[:5,1]-Y-ty[:,None])**2)*wv).sum(1)/wv.sum()/(r*.16)**2
    e+=1.6*((ex!=v)*np.where(v,1.2,1-c)).sum(1)+.25*np.abs(np.tile(PT-.09,len(YW)))
    i=int(e.argmin());return YW[i//len(PT)],PT[i%len(PT)],tx[i],ty[i],e.reshape(len(YW),len(PT)).min(1)
# direcciones de cabeza corregidas a ojo
YA=[('P',2610,2672,.7),('P',2673,2790,1.25),('L',2600,2700,-.45),('L',2701,2800,-1.35)]
PR=dict(P=dict(h=.33,c=.17,ua=.60,fa=.50,th=.80,sh=.82),S=dict(h=.37,c=.19,ua=.58,fa=.48,th=.78,sh=.76),L=dict(h=.35,c=.17,ua=.60,fa=.52,th=.80,sh=.82),N=dict(h=.38,c=.20,ua=.58,fa=.48,th=.80,sh=.80))
sal=[{} for _ in range(2861)];rep=[]
for a,b,kk in shots:
    N=np.arange(a,b+1);L=len(N);an=sorted(n for n in AN if a<=n<=b);ids=sorted({q for n in an for q in AN[n]});B={};pre={}
    for q in ids:
        ns=[n for n in an if q in AN[n]];P=np.array([w(n,AN[n][q]) for n in ns]);B[q]=np.stack([np.interp(N,ns,P[:,0]),np.interp(N,ns,P[:,1])],1)
        pr=np.zeros(L,bool)
        for i,n in enumerate(N):
            l=[m for m in an if m<=n];r=[m for m in an if m>=n];l=l[-1] if l else r[0];r=r[0] if r else l;pr[i]=(q in AN[l]) and (q in AN[r]) or (q in AN[l] and n-l<=(r-l)/2) or (q in AN[r] and r-n<(r-l)/2)
        pre[q]=pr
    ids4=[q for q in ids if q in 'PSLN'];R={q:np.full((L,17,3),np.nan) for q in ids4};ult={}
    for i,n in enumerate(N):
        f=f'{W}ps/{n:04d}.json'
        if not os.path.exists(f):continue
        Dt=json.load(open(f));c=C.get(str(n),[]);keep=[]
        for j,d in sorted(enumerate(Dt),key=lambda t:-t[1]['c']):
            if d['c']<.28 or j>=len(c):continue
            K=np.array(d['k'],float)
            if any(((m:=(K[:,2]>.4)&(E[:,2]>.4)).sum()>=3 and np.median(np.linalg.norm(K[m,:2]-E[m,:2],axis=1))<.05*(d['b'][3]-d['b'][1]+40)) for _,_,E,_ in keep):continue
            h=K[:5,2]>.4;s=K[5:7,2]>.3;al=d['b'][3]-d['b'][1]
            p=K[:5,:2][h].mean(0) if h.any() else (K[5:7,:2][s].mean(0)-[0,.10*al] if s.any() else np.array([(d['b'][0]+d['b'][2])/2,d['b'][1]]))
            keep.append((j,d,K,p))
        if kk=='C' and n>2602 and keep: # la persona del fondo queda tapada
            mh=max(t[1]['b'][3]-t[1]['b'][1] for t in keep);keep=[t for t in keep if t[1]['b'][3]-t[1]['b'][1]>=.8*mh]
        if not keep:continue
        M=np.full((len(keep),len(ids4)),30.);iT=np.linalg.inv(np.vstack([T[n],[0,0,1]]))[:2]
        for x,(j,d,K,p) in enumerate(keep):
            rp=ropa(c[j])
            for y,q in enumerate(ids4):
                g=iT[:,:2]@B[q][i]+iT[:,2];dd=np.linalg.norm((p-g)*[1,.6]);near=min(abs(n-m) for m in an);v=min(4,rp[q])*(.35+min(1,near/20)*.65)+min(6,max(0,dd-30-1.5*near)/25)+(0 if pre[q][i] else 1.5)
                if q in ult and n-ult[q][0]<25:v+=min(3,max(0,np.linalg.norm(w(n,p)-ult[q][1])/T[n][0,0]-12-7*(n-ult[q][0]))/25)
                M[x,y]=v
        for x,y in zip(*hung(M)):
            if M[x,y]<5:
                j,d,K,p=keep[x];q=ids4[y];K=K.copy();K[:,:2]=(T[n][:,:2]@K[:,:2].T).T+T[n][:,2]
                K[(K[:,2]<.35)]=np.nan
                if q=='P' and kk=='A' and n<=790:K[7:]=np.nan  # medio cuerpo tapado por el scout
                if q=='S' and (921<=n<=938 or 1507<n<1545 or 2602<n<2832):continue
                R[q][i]=K;ult[q]=(n,w(n,p))
    for q in ids:
        if q not in 'PSLN':
            for i,n in enumerate(N):
                if pre[q][i]:sal[n][q]=dict(h=[round(float(v),1) for v in B[q][i]])
            continue
        K=R[q];V=~np.isnan(K[:,:,2]);X=K[:,:,:2];vis=V[:,5:7].any(1)|V[:,:5].any(1);pr=PR[q]
        if not vis.any():rep.append((kk,a,b,q,0));continue
        # escala
        m=lambda i,j:(X[:,i]+X[:,j])/2
        E=np.stack([np.linalg.norm(m(5,6)-m(11,12),axis=1),*[np.linalg.norm(X[:,i]-X[:,j],axis=1)/pr[k] for i,j,k in((11,13,'th'),(12,14,'th'),(13,15,'sh'),(14,16,'sh'))]],1)
        import warnings;warnings.simplefilter('ignore');u=np.nanpercentile(E,65,axis=1)
        ok=np.isfinite(u)&(np.isfinite(E).sum(1)>=2)
        if ok.sum()<3:ok=np.isfinite(u)
        if ok.sum()>=3:
            u=np.interp(N,N[ok],u[ok]);u=mf(u,min(41,L//2*2-1 if L>3 else 1),mode='nearest');u=gf(u,10,mode='nearest')
        else:u=np.full(L,150.*T[a][0,0])
        if q=='P' and kk=='A' and b<=790:u[:]=203.
        # limpieza temporal de cada articulacion
        Y=np.full((L,17,2),np.nan)
        for j in range(17):
            o=V[:,j]
            if o.sum()<1:continue
            for k in(0,1):
                v=X[:,j,k].copy();idx=N[o];z=v[o]
                if len(z)>=5:
                    md=mf(z,5,mode='nearest');z=np.where(np.abs(z-md)>.12*u[o],md,z)
                z=gf(np.interp(N,idx,z),1.1 if j in(9,10) else 1.5,mode='nearest');dist=np.min(np.abs(N[:,None]-idx[None]),1);z[dist>9]=np.nan;Y[:,j,k]=z
        nk=(Y[:,5]+Y[:,6])/2
        # cabeza
        ec=np.full((L,36),np.nan);pc=np.full(L,np.nan);hc=np.full((L,2),np.nan)
        for i in range(L):
            kq=np.nan_to_num(R[q][i],nan=0)
            r=cabeza(kq,u[i])
            if r:ec[i]=np.minimum(r[4],14);pc[i]=r[1];hc[i]=r[2:4]
        ec=np.where(np.isfinite(ec),ec,0);
        d=np.abs(np.subtract.outer(np.arange(36),np.arange(36)));d=np.minimum(d,36-d);tr=.9*d**1.3;co=ec[0].copy();bk=[]
        for i in range(1,L):t=co[:,None]+tr;j=t.argmin(0);bk.append(j);co=t.min(0)+ec[i]
        s=[int(co.argmin())]
        for j in bk[::-1]:s.append(int(j[s[-1]]))
        yaw=np.unwrap(YW[np.array(s[::-1])]);
        for q1,a1,b1,v1 in YA:
            if q1==q:yaw[(N>=a1)&(N<=b1)]=v1
        yaw=gf(yaw,2.6,mode='nearest')
        def rell(v,s,df):
            o=np.isfinite(v);return gf(np.interp(N,N[o],v[o]),s,mode='nearest') if o.sum()>1 else np.full(L,df)
        pit=rell(pc,3,.1)
        dx=rell(np.where(np.abs(hc[:,0]-nk[:,0])<.8*u,(hc[:,0]-nk[:,0])/u,np.nan),2,0);dy=rell(np.where(np.abs(hc[:,1]-nk[:,1])<.9*u,(hc[:,1]-nk[:,1])/u,np.nan),2,-.42)
        # base por si faltan hombros
        base=np.where(np.isfinite(nk[:,:1]),nk,hc-np.stack([dx*u,dy*u],1));base=np.where(np.isfinite(base),base,np.nan)
        o=np.isfinite(base[:,0]);off=np.zeros((L,2))
        g=B[q]+np.stack([0*u,.42*u],1)
        if o.any():
            df=np.where(o[:,None],base-g,np.nan);dist=np.min(np.abs(N[:,None]-N[o][None]),1);f=np.exp(-dist/14.)[:,None]
            df=np.stack([np.interp(N,N[o],df[o,k]) for k in(0,1)],1)*f;base=np.where(o[:,None],base,g+df);
        else:base=g
        base=gf(base,1.6,axis=0,mode='nearest')
        # orientacion del torso
        sw=(Y[:,5,0]-Y[:,6,0])/(2*pr['h']*u);hw=(Y[:,11,0]-Y[:,12,0])/(2*pr['c']*u);ct=np.clip(np.where(np.isfinite(sw),sw,hw),-1,1);ct=rell(ct,3,float('nan'))
        ct=np.where(np.isfinite(ct),ct,np.cos(yaw));sg=np.sin(yaw);sg=gf(sg,6,mode='nearest');lado=np.where(sg>=0,1.,-1.);by=np.arctan2(lado*np.sqrt(1-ct**2),ct)
        # completar el esqueleto
        J=Y.copy();up=np.array([0,1.])
        hp=(J[:,11]+J[:,12])/2;inc=np.stack([rell((hp-nk)[:,k]/u,3,[0,1][k]) for k in(0,1)],1);hp0=base+inc*u[:,None]
        for j,s in((5,1),(6,-1)):J[:,j]=np.where(np.isfinite(J[:,j]),J[:,j],base+np.stack([s*pr['h']*ct*u,0*u],1))
        for j,s in((11,1),(12,-1)):J[:,j]=np.where(np.isfinite(J[:,j]),J[:,j],hp0+np.stack([s*pr['c']*ct*u,0*u],1))
        for a1,b1,l,s in((5,7,'ua',1),(6,8,'ua',-1),(7,9,'fa',1),(8,10,'fa',-1),(11,13,'th',1),(12,14,'th',-1),(13,15,'sh',1),(14,16,'sh',-1)):
            v=J[:,b1]-J[:,a1];v=np.stack([rell(v[:,k]/u,2.5,np.nan) for k in(0,1)],1)
            pd=np.stack([s*(.12 if l in('ua',) else .02)*np.ones(L),pr[l]*np.ones(L)],1);v=np.where(np.isfinite(v),v,pd);J[:,b1]=np.where(np.isfinite(J[:,b1]),J[:,b1],J[:,a1]+v*u[:,None])
        for j in range(5,17):J[:,j]=gf(J[:,j],1.0,axis=0,mode='nearest')
        zo=gf(np.maximum(J[:,15,1],J[:,16,1]),9,mode='nearest')
        nk=(J[:,5]+J[:,6])/2;hq=(J[:,11]+J[:,12])/2;ej=nk-hq;ej/=np.linalg.norm(ej,axis=1)[:,None]+1e-6;pe=np.stack([-ej[:,1],ej[:,0]],1);vv=np.stack([dx,dy+.05],1)
        al=np.clip((vv*ej).sum(1),.30,.43);la=np.clip((vv*pe).sum(1),-.17,.17);h=nk+(ej*al[:,None]+pe*la[:,None])*u[:,None]
        rep.append((kk,a,b,q,round(float(vis.mean()),2)))
        for i,n in enumerate(N):
            if not(pre[q][i] or vis[max(0,i-4):i+5].any()) or (q=='S' and 2602<n<2832):continue
            sal[n][q]=dict(u=round(float(u[i]),1),k=[[round(float(v),1) for v in p] for p in J[i,5:17]],h=[round(float(v),1) for v in h[i]],y=round(float(yaw[i]),3),p=round(float(pit[i]),3),t=round(float(by[i]),3),z=round(float(zo[i]),1),v=int(vis[i]))
# bocas: volumen de la voz dentro de las palabras de cada quien
import wave,subprocess
if not os.path.exists(W+'m.wav'):subprocess.run(['ffmpeg','-v','error','-y','-i',W+'v.mp4','-ac','1','-ar','24000','-c:a','pcm_s16le',W+'m.wav'],check=True)
q=wave.open(W+'m.wav');A=np.frombuffer(q.readframes(q.getnframes()),np.int16)/32768.;H=800;ev=np.array([np.sqrt(np.mean(A[max(0,i*H-600):i*H+1000]**2)+1e-12) for i in range(2861)])
ev=ev/np.array([np.percentile(ev[max(0,i-60):i+61],92) for i in range(2861)])
BO={q:np.zeros(2861) for q in 'PSLN'}
for t in json.load(open(W+'stt.json'))['words']:
    if t.get('type','word')!='word':continue
    s0=t.get('speaker_id','')[-1:];q={'0':'L','1':'S','2':'P','4':'N','5':'L'}.get(s0)
    if s0=='0' and 56<t['start']<67:q='S'
    if q:
        i0,i1=int(t['start']*30)+1,min(2860,int(t['end']*30)+1);BO[q][i0:i1+1]=np.clip((ev[i0:i1+1]-.18)*1.25,.12,1)
BO={q:np.round(np.clip(gf(v,.7),0,1),2).tolist() for q,v in BO.items()}
def comp(a,b,A):return (np.vstack([a,[0,0,1]])@np.vstack([b,[0,0,1]])@A)[:2]
inv=lambda t:np.linalg.inv(np.vstack([t,[0,0,1]]))
SB=comp(T[300],[[1,0,148.9],[0,1,15.07]],inv(T[120]));GA=comp(T[1120],[[1.19,0,361.6],[0,1.19,68.1]],inv(T[2850]));EG=comp(T[2845],[[1,0,-41.56],[0,1,-45.36]],inv(T[2470]));EA=(np.vstack([GA,[0,0,1]])@np.vstack([EG,[0,0,1]]))[:2]
json.dump(dict(b=BO,X=dict(S=SB.ravel().tolist(),G=GA.ravel().tolist(),E=EA.ravel().tolist()),T=[None]+[[round(float(x),5) for x in T[n].ravel()] for n in range(1,2861)],s=shots,c=sal),open(D+'datos.json','w'),separators=(',',':'))
print(rep);print(os.path.getsize(D+'datos.json')/1e6,'MB')
