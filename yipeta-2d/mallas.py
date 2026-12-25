# mallas orgánicas (campos de distancia) que luego se entintan como dibujo 2D
import numpy as np, json, sys
from skimage.measure import marching_cubes
sin,cos,exp=np.sin,np.cos,np.exp
def ell(P,c,r):
    q=[(P[i]-c[i])/r[i] for i in range(3)]; k=np.sqrt(sum(v*v for v in q))+1e-9
    return k*(k-1)/(np.sqrt(sum((q[i]/r[i])**2 for i in range(3)))+1e-9)
def cap(P,a,b,r1,r2=None):
    r2=r1 if r2 is None else r2; a=np.array(a,float); d=np.array(b,float)-a
    t=np.clip(sum((P[i]-a[i])*d[i] for i in range(3))/(d@d+1e-12),0,1)
    return np.sqrt(sum((P[i]-a[i]-t*d[i])**2 for i in range(3)))-(r1+(r2-r1)*t)
def caja(P,c,b,r):
    q=[np.abs(P[i]-c[i])-b[i]+r for i in range(3)]
    return np.sqrt(sum(np.maximum(v,0)**2 for v in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def U(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def I(a,b,k): return -U(-a,-b,k)
def S(a,b,k): return -U(-a,b,k)
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ru(P,f,s=0): x,y,z=P; return (sin(x*f+s+1.7*sin(y*f*.7+s))*sin(y*f*1.1+1.3*sin(z*f*.8+s))+sin(z*f*.9+2*sin(x*f*.6+s)))*.5
def poli(u,v,pts):   # distancia con signo a polígono convexo o no
    d=np.full(np.broadcast(u,v).shape,1e9); s=np.ones_like(d); n=len(pts)
    for i in range(n):
        a=pts[i]; b=pts[i-1]; ex,ey=b[0]-a[0],b[1]-a[1]; wx,wy=u-a[0],v-a[1]
        t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1); d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2)
        c1=v>=a[1]; c2=v<b[1]; c3=ex*wy>ey*wx; f=(c1&c2&c3)|(~c1&~c2&~c3); s=np.where(f,-s,s)
    return s*np.sqrt(d)
OUT=[]; BIN=[]; off=0
def exp_(n,f,lo,hi,h,col=None):
    global off
    ax=[np.arange(lo[i],hi[i]+h,h) for i in range(3)]; P=np.meshgrid(*ax,indexing='ij',sparse=True)
    v=np.broadcast_to(f(P),[len(a) for a in ax]).astype(np.float32); V,F,_,_=marching_cubes(v,0,spacing=(h,)*3); V=(V+np.array(lo)).astype(np.float32)
    e=h*.6; Q=[V[:,i:i+1].astype(float) for i in range(3)]
    # normales analíticas suaves
    N=np.concatenate([f([Q[j]+(e if j==i else 0) for j in range(3)])-f([Q[j]-(e if j==i else 0) for j in range(3)]) for i in range(3)],1); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    C=col(Q,N) if col else None
    a=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); 
    if (a*N[F[:,0]]).sum()<0: F=F[:,::-1]
    d=dict(n=n,v=len(V),t=len(F)); 
    for k,A in (('p',V),('m',(N*127).astype(np.int8)),('i',F.astype(np.uint32)),('c',C)):
        if A is None: continue
        b=np.ascontiguousarray(A).tobytes(); b+=b'\0'*(-len(b)%4); d[k]=off; BIN.append(b); off+=len(b)
    OUT.append(d); print(n,len(V),len(F),flush=True)
def hx(s): s=s.lstrip('#'); return np.array([int(s[i:i+2],16) for i in (0,2,4)],float)
def pinta(base,*caps):
    def c(Q,N):
        n=len(N); o=np.tile(hx(base),(n,1))
        for fn,h in caps: m=np.asarray(fn(Q,N)).reshape(-1); o=np.where(m[:,None]>0,hx(h),o)
        return o.astype(np.uint8)
    return c
# ---------- carrocería ----------
FL,RE,ZF,ZR=1.45,-1.35,2.24,-2.36
def cuerpo(P):
    x,y,z=P; ax=np.abs(x)
    # planta: ancho según z (esquinas redondeadas)
    w=.855-.20*ss(z,1.75,2.35)**1.5-.10*ss(-z,1.95,2.45)
    yc=1.0+.10*ss(-z,-2.2,-.9)          # capó sube hacia el parabrisas
    top=np.where(z>.9,yc-.05*ss(ax,.45,.85),1.10)
    bx=ax-w+ .05*((y-.72)/.4)**2; by=np.maximum(y-top,.30-y); bz=np.maximum(z-(2.22-.16*(x/.8)**2-.10*np.abs(y-.62)),-2.34+.05*(x/.8)**2-z)
    r=.09; q=[bx+r,by+r,bz+r]; d=np.sqrt(sum(np.maximum(v,0)**2 for v in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
    # cabina
    c=poli(z,y,[(.98,1.02),(.22,1.68),(.0,1.735),(-1.9,1.725),(-2.18,1.62),(-2.33,1.02)]); hw=.80-.17*ss(y,1.05,1.78); g=I(c,ax-hw,.07); d=U(d,g,.03)
    # parachoques
    d=U(d,I(caja(P,(0,.50,2.0),(.86-.0*z,.155,.33),.08),ax-(.88-.17*ss(z,1.85,2.42)**1.4),.05),.02)
    d=U(d,caja(P,(0,.55,-2.27),(.84,.13,.17),.07),.02)
    # pestañas de las ruedas
    for zc in (FL,RE):
        rr=np.sqrt((z-zc)**2+(y-.36)**2); fl=np.maximum(np.maximum(np.maximum(rr-.50,ax-.89),.70-ax),.31-y); d=U(d,fl,.05)
    for zc in (FL,RE):
        rr=np.sqrt((z-zc)**2+(y-.36)**2); d=S(d,np.maximum(rr-.435,.45-ax),.02)
    # estribo
    d=U(d,I(caja(P,(0,.36,.05),(.875,.07,.98),.04),.5-ax,.02),.03)
    # hueco del interior y ventanas delanteras abiertas
    hc=poli(z,y,[(.80,1.02),(.17,1.63),(.0,1.675),(-1.88,1.665),(-2.08,1.60),(-2.2,1.02)]); hue=U(I(np.maximum(hc,1.0-y),ax-hw+.045,.05),caja(P,(0,.76,-.45),(.71,.34,1.22),.10),.04); d=S(d,hue,.015)
    vent=poli(z,y,[(.70,1.13),(.30,1.55),(.20,1.60),(-.13,1.60),(-.13,1.13)]); d=S(d,np.maximum(vent,.5-ax),.012)
    # lado golpeado (-x): guardafangos arrancado y puerta hundida
    gm=np.maximum(np.maximum(x+.60,np.maximum(z-1.99,.93-z)),.42-y); d=S(d,gm,.02)
    a=exp(-((z-.62)/.30)**2-((y-.80)/.24)**2)*(x<0); d=d+a*(.032+.024*ru(P,17))+ (x<0)*exp(-((z+1.35)/.35)**2-((y-.86)/.05)**2)*.02*(1+sin(z*40))
    return d
def cuer():
    exp_('cuerpo',cuerpo,(-1,.2,-2.55),(1,1.85,2.5),.0175)
# ---------- comida ----------
def pollo(sd,osc):
    r=np.random.default_rng(sd); a=r.uniform(-.25,.25,4)
    def f(P):
        x,y,z=P; b=ell(P,(0,-.005,0),(.118,.082,.088)); b=U(b,ell(P,(.05,.028,.01),(.07,.062,.075)),.03); b=U(b,cap(P,(.10,.0,0),(.145,-.01,0),.035,.026),.02)
        for s in(-1,1):
            b=U(b,cap(P,(-.055,-.035,.05*s),(-.095+a[0]*.1,-.115,.062*s+a[1]*.05),.044,.026),.014); b=U(b,cap(P,(-.095+a[0]*.1,-.115,.062*s+a[1]*.05),(-.045+a[2]*.2,-.175,.05*s),.024,.013),.010); b=U(b,ell(P,(-.040+a[2]*.2,-.186,.05*s),(.019,.016,.017)),.006)
            b=U(b,cap(P,(.065,.01,.07*s),(.03,-.045,.108*s),.026,.02),.01); b=U(b,cap(P,(.03,-.045,.108*s),(.075,-.075,.098*s),.018,.011),.008)
        return b+.0045*ru(P,55,sd)
    if osc: c=pinta('#5a3222',(lambda Q,N:ru(Q,30,sd)-.05,'#3b2020'),(lambda Q,N:ru(Q,44,sd+2)-.62,'#8a4d26'),(lambda Q,N:-Q[1]-.165,'#c98d55'))
    else: c=pinta('#c8712a',(lambda Q,N:ru(Q,30,sd)-.28,'#97481d'),(lambda Q,N:ru(Q,40,sd+3)-.66,'#4a241a'),(lambda Q,N:ru(Q,26,sd+5)-.7,'#e89a45'),(lambda Q,N:-Q[1]-.172,'#e8c08a'))
    exp_('pollo%d%s'%(sd,'o' if osc else ''),f,(-.17,-.23,-.15),(.2,.12,.15),.0052,c)
def pierna():
    def f(P):
        x,y,z=P; d=ell(P,(-.06,0,0),(.17,.075,.095)); d=U(d,cap(P,(.02,.005,0),(.17,.005,.0),.068,.036),.05); d=U(d,cap(P,(.17,.005,0),(.215,.005,0),.026,.019),.012); d=U(d,ell(P,(.232,.008,.012),(.026,.022,.022)),.01); d=U(d,ell(P,(.235,.004,-.014),(.022,.02,.018)),.008); return d+.0035*ru(P,45)
    c=pinta('#7e2a1c',(lambda Q,N:ru(Q,34,1)-.35,'#5a1a17'),(lambda Q,N:ru(Q,24,4)-.62,'#a8452a'),(lambda Q,N:np.minimum(-.05-Q[0]+.02*ru(Q,40),Q[2]-.028)+.0*Q[1],'#b9785a'),(lambda Q,N:Q[0]-.185+.006*ru(Q,60),'#e0b98a'),(lambda Q,N:Q[0]-.226,'#8a5236'))
    exp_('pierna',f,(-.26,-.1,-.12),(.28,.1,.12),.0055,c)
def bolsa(n,sd,r,nudo,h=.0065):
    def f(P):
        x,y,z=P; a=np.arctan2(z,x); yy=y/r[1]
        d=ell(P,(0,0,0),r); d=d-.007*sin(a*7+sd+2*sin(y*14))*ss(yy,-.1,1)-.012*ru(P,13,sd)
        if n=='azul': yb=(y+r[1])/(2*r[1]); q=[x/(.30+.78*ss(yb,-.05,.62)),y,z/(.30+.78*ss(yb,-.05,.62))]; d=(ell(q,(0,0,0),r)*.8+.011*sin(a*8+1.3*sin(y*17))*ss(-y,-.09,.10)+.010*ru(P,15,2))
        if nudo>0:
            d=U(d,cap(P,(0,r[1]*.9,0),(0,r[1]*1.12,0),.026,.018),.045)
            t=ell(P,(.0,r[1]*1.12+nudo*.55,0),(nudo*.75,nudo*.6,nudo*.42))+.012*sin(a*5+sd); d=U(d,t,.012)
        return d
    m=max(r)+.06; exp_(n,f,(-m,-m,-m),(m,r[1]*1.2+nudo*1.4+.03,m),h)
def panes():
    def f(P):
        x,y,z=P; d=1e9
        for i,(dz,dy) in enumerate(((-.052,0),(.052,.006),(0,.06))):
            u=x; e=ell([x,y-dy,z-dz],(0,0,0),(.215,.050,.058))+.006*exp(-((np.sin(x*18+i)-.9)/.25)**2)*(y>dy); d=np.minimum(d,e) if i else e
        return d
    exp_('teleras',f,(-.25,-.09,-.14),(.25,.14,.14),.0065,pinta('#e2a75c',(lambda Q,N:N[:,1:2]-.55+.25*ru(Q,20),'#d08a3e'),(lambda Q,N:-N[:,1:2]-.35,'#f1cd8f')))
    def g(P):
        x,y,z=P; a=np.arctan2(y,z); d=ell(P,(0,.02,0),(.265,.105,.135)); d=np.minimum(d,1); d=d-.006*sin(a*8+x*14)-.006*ru(P,18); 
        d=U(d,cap(P,(.25,.01,0),(.30,.0,0),.02,.03),.05); return U(d,ell(P,(.335,.0,0),(.045,.02,.075))+.01*sin(z*90),.02)
    exp_('fundapan',g,(-.32,-.12,-.18),(.41,.17,.18),.008)
def mono():
    def f(P):
        x,y,z=P; d=ell(P,(0,0,.018),(.022,.026,.022))
        for s in(-1,1):
            u=(x*s-.075); prof=.050+.022*u/.07; e=np.maximum(np.maximum(np.abs(u)-.068,np.abs(y-.012)-prof),np.abs(z-.012)-(.026-.012*np.abs(u)/.07));  d=U(d,e,.014)
            # colas
            px=x*s; t=-y; c=.045+.30*t; e2=np.maximum(np.maximum(np.abs(px-c)-(.028+.12*t),np.maximum(-t+.0,t-.155+.5*np.abs(px-c)-.02)),np.abs(z-.004-.012*sin(t*30))-.007); d=U(d,e2,.008)
        return d
    exp_('mono',f,(-.18,-.2,-.05),(.18,.11,.07),.0048)
def persona():
    # torso sentado con franela; brazos se hacen aparte en JS
    def f(P):
        x,y,z=P; d=caja(P,(0,.26,0),(.17-.02*ss(y,.0,.5),.27,.105),.09); d=U(d,cap(P,(-.17,.45,0),(.17,.45,0),.075),.07); d=U(d,cap(P,(0,.50,0),(0,.58,.01),.055),.03); return d
    exp_('torso',f,(-.32,-.06,-.2),(.32,.62,.2),.012,pinta('#2f5fb5',(lambda Q,N:Q[1]-.535,'#5a3526')))
    def h(P):
        x,y,z=P; d=ell(P,(0,0,0),(.082,.105,.098)); d=U(d,ell(P,(0,-.055,.03),(.058,.055,.062)),.03); d=U(d,cap(P,(0,-.005,.09),(0,-.022,.108),.012,.017),.012)
        for s in(-1,1): d=U(d,ell(P,(.083*s,-.01,-.005),(.013,.026,.018)),.008)
        d=U(d,cap(P,(-.022,-.052,.09),(.022,-.052,.09),.010),.01); return d
    exp_('cabeza',h,(-.12,-.14,-.13),(.12,.13,.14),.005,pinta('#5f3828',(lambda Q,N:.02+Q[1]*1-.045-.35*np.maximum(Q[2],0)-(Q[2]>.07)*.03,'#201519')))
def asiento():
    def r(P): x,y,z=P; return S(caja(P,(0,.33,0),(.235-.03*ss(y,.3,.7),.34,.075),.07)+.0*x,ell(P,(0,.32,.20),(.17,.36,.16)),.05)
    exp_('respaldo',r,(-.27,-.05,-.14),(.27,.72,.14),.011)
    def c(P): x,y,z=P; return S(caja(P,(0,0,0),(.25,.085,.26),.075),ell(P,(0,.19,-.02),(.17,.16,.24)),.05)
    exp_('cojin',c,(-.29,-.12,-.30),(.29,.13,.30),.011)
    def k(P): return caja(P,(0,0,0),(.13,.085,.05),.045)
    exp_('cabecera',k,(-.16,-.11,-.08),(.16,.11,.08),.01)
def tablero():   # consola: x ancho, z hacia adelante
    def f(P):
        x,y,z=P; d=I(caja(P,(0,.86,.62),(.72,.16,.27),.10),(y-.915)*.48-(z-.385)*.88,.05); d=U(d,caja(P,(.02,.92,.42),(.20,.13,.12),.05),.06); d=U(d,caja(P,(.0,.62,.34),(.135,.17,.12),.04),.05); d=U(d,caja(P,(.36,.98,.42),(.19,.07,.10),.05),.06)
        d=U(d,cap(P,(-.70,.76,.40),(-.18,.76,.40),.09),.05); d=U(d,caja(P,(0,.44,.05),(.115,.075,.46),.04),.03); return d
    exp_('tablero',f,(-.78,.3,-.5),(.78,1.14,.95),.013)
def papel():
    def f(P):
        x,y,z=P; q=P; d=ell(P,(0,0,0),(.13,.09,.11)); 
        for i in range(10):
            a=np.random.default_rng(i).normal(size=3); a/=np.linalg.norm(a); t=(P[0]*a[0]+P[1]*a[1]+P[2]*a[2]); d=d+.014*np.abs(((t*13+i*.37)%1)-.5)
        return d-.03
    exp_('papelalu',f,(-.18,-.15,-.17),(.18,.15,.17),.009)
def manos():
    def f(P):
        d=caja(P,(0,0,.045),(.040,.015,.045),.014)
        for i,(x0,L) in enumerate(((-.030,.055),(-.0105,.066),(.010,.062),(.029,.048))):
            m=(x0*1.15,-.022,.088+L*.55); d=U(d,U(cap(P,(x0,0,.085),m,.0115,.0105),cap(P,m,(x0*1.1,-.055,.088+L*.6),.0105,.009),.003),.006)
        return U(d,U(cap(P,(-.03,0,.02),(-.062,-.018,.055),.015,.013),cap(P,(-.062,-.018,.055),(-.058,-.040,.085),.0125,.010),.003),.010)
    exp_('manocur',f,(-.09,-.08,-.02),(.06,.03,.15),.0042)
    def g(P):   # señalando
        d=caja(P,(0,0,.045),(.040,.017,.045),.015); d=U(d,U(cap(P,(-.03,0,.085),(-.033,-.002,.13),.012,.011),cap(P,(-.033,-.002,.13),(-.034,-.006,.172),.011,.0085),.003),.006)
        for x0 in(-.0105,.010,.028): m=(x0,-.030,.110); d=U(d,U(cap(P,(x0,0,.085),m,.012,.011),cap(P,m,(x0,-.050,.075),.011,.010),.003),.005)
        return U(d,U(cap(P,(-.03,-.002,.02),(-.058,-.03,.05),.015,.013),cap(P,(-.058,-.03,.05),(-.02,-.055,.078),.0125,.010),.003),.010)
    exp_('manosen',g,(-.09,-.09,-.02),(.06,.03,.2),.0042)
cuer(); [pollo(i,o) for i in(1,2,3) for o in(0,1)]; pierna()
bolsa('bolsa1',1,(.135,.085,.115),.07); bolsa('bolsa2',4,(.150,.080,.105),.0); bolsa('bolsa3',7,(.12,.10,.115),.085); bolsa('azul',3,(.125,.145,.12),0); bolsa('cola',9,(.05,.03,.05),.0,.004)
panes(); mono(); persona(); asiento(); tablero(); papel(); manos()
open('mallas.bin','wb').write(b''.join(BIN)); json.dump(OUT,open('mallas.json','w')); print(off/1e6,'MB')
