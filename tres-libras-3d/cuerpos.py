from geo import *
YA,YB=np.radians(-14),np.radians(-32)
HA=Vector((-.36,.06,.80)); HB=Vector((.44,-.03,.80))
def vacio(n,padre=None):
    e=bpy.data.objects.new(n,None); bpy.context.scene.collection.objects.link(e); e.parent=padre; return e
def torsoA(M):
    e=vacio('torsoA'); 
    def f(P):
        x,y,z=P; ax=np.abs(x); Q=(ax,y,z); d=ell(Q,(0,.01,.03),(.20,.165,.13)); d=U(d,ell(Q,(0,-.015,.2),(.205,.165,.19)),.07); d=U(d,ell(Q,(0,-.005,.37),(.225,.155,.17)),.07); d=U(d,cap(Q,(0,.02,.47),(.19,.015,.435),.085,.085),.06)
        d=U(d,toro(P,(0,.005,.545),.125,.05,-.32,1.05),.025); d=U(d,ell(Q,(0,.165,.47),(.16,.075,.13)),.05); d=U(d,toro(P,(0,0,-.03),.185,.03,0,.85),.02)
        w=ss(z,.42,.2); return d+.0055*ruido((x*1.,y*1.,z*1.6),26)*w-.004*np.abs(np.sin(z*30+x*9*np.sign(x)))*ss(z,.14,.0)
    V,F=malla(f,(-.33,-.25,-.16),(.33,.29,.65),.0062); x,y,z=V.T; c=np.tile(lin('#060608'),(len(V),1)); wh=np.array([.86,.86,.88]); fr=ss(-y,.02,.06)
    # trazos blancos de brocha
    def arco(cx,cz,R,a0,a1,w):
        a=np.arctan2(z-cz,x-cx); r=np.hypot(x-cx,z-cz); u=(np.mod(a-a0,2*np.pi))/(a1-a0); return (1-ss(np.abs(r-R)-w*np.sin(np.clip(u,0,1)*np.pi)**.6,-.003,.004))*(u<1)
    k=np.maximum(arco(-.085,.245,.075,.9,5.2,.016),arco(.03,.40,.15,4.95,6.2,.021)); k=np.maximum(k,(arco(.19,.22,.07,1.7,3.4,.012))); k=k*fr; c=c*(1-k[:,None])+wh*k[:,None]
    obj('hoodieA',V,F,M['hoodie'],c,e)
    # cadenas y medallón
    for R,dz,mm in((.085,.0,'plata'),(.10,-.03,'plata')):
        n=46
        for i in range(n):
            t=(i/(n-1)-.5)*2; px=.088*np.sin(t*2.0)*(1.05 if R>.09 else .9); pz=.545-(.118-dz*1.2)*(1-abs(t)**1.6); py=-.115-.075*np.cos(t*1.4)+(.10*abs(t)**2)+(.0 if R>.09 else .006)
            q=torno([(1e-4,-.0062),(.0052,-.003),(.0062,0),(.0052,.003),(1e-4,.0062)],M[mm],8,e,'esl'); q.location=(px,py-.034+.012*abs(t),pz)
    md=torno([(1e-4,.006),(.026,.006),(.030,.008),(.034,.006),(.034,-.004),(1e-4,-.005)],M['plata'],36,e); md.location=(0,-.226,.372); md.rotation_euler=(np.pi/2,0,0)
    for i in range(18): a=i*np.pi/9; q=torno([(1e-4,.004),(.0036,0),(1e-4,-.002)],M['blanco'],6,e); q.location=(.030*np.cos(a),-.233,.372+.030*np.sin(a)); q.rotation_euler=(np.pi/2,0,0)
    md.name='med'
    for s in(-1,1): cable([(s*.065,-.165,.50),(s*.075,-.186,.44),(s*.078,-.190,.37)],.0038,M['marcoW'],e)
    return e
def torsoB(M):
    e=vacio('torsoB')
    def cu(P):
        x,y,z=P; ax=np.abs(x); Q=(ax,y,z); d=ell(Q,(0,.01,.03),(.175,.145,.12)); d=U(d,ell(Q,(0,-.01,.19),(.165,.135,.18)),.07); d=U(d,ell(Q,(0,-.0,.355),(.212,.14,.155)),.07); d=U(d,ell(Q,(.085,-.085,.37),(.095,.07,.075)),.05); return U(d,cap(Q,(0,.015,.485),(.165,.01,.435),.062,.07),.05)
    def f(P):
        x,y,z=P; d=cu(P)+.004*ruido((x,y,z*1.7),24)*ss(z,.40,.2)-.002
        d=S(d,ell((x,y,z),(0,-.03,.585),(.105,.13,.10)),.012); return S(d,ell((np.abs(x),y,z),(.262,0,.44),(.075,.13,.13)),.012)
    V,F=malla(f,(-.30,-.24,-.14),(.30,.22,.62),.0062); obj('tank',V,F,M['tank'],None,e)
    V,F=malla(lambda P:np.maximum(cu(P)+.007,.33-P[2]),(-.30,-.24,.30),(.30,.22,.62),.008); obj('piel',V,F,M['hB'],None,e)
    for k,(dz,mm,rr) in enumerate(((.15,'plata',.0058),(.115,'cabl',.0045),(.175,'rojo',.0042))):
        n=54 if k!=1 else 60
        for i in range(n):
            t=(i/(n-1)-.5)*2; q=torno([(1e-4,-rr),(rr*.85,-rr*.5),(rr,0),(rr*.85,rr*.5),(1e-4,rr)],M[mm if (k!=1 or i%3) else 'blanco'],8,e,'esl'); q.location=(.092*np.sin(t*1.9),-.146-.030*np.cos(t*1.5)+.15*abs(t)**2.2,.545-dz*(1-abs(t)**1.7))
    q=torno([(1e-4,.008),(.014,.005),(.016,0),(1e-4,-.006)],M['rojo'],20,e); q.location=(0,-.186,.365); q.rotation_euler=(np.pi/2,0,0)
    return e
def rot(v,a): c,s=np.cos(a),np.sin(a); return np.array([v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]])
def zapato(tipo,M,col=None):
    e=vacio('zap')
    def f(P):   # punta hacia -y, talón en y=.07; tobillo en el origen, suela z=-.085
        x,y,z=P; d=cap(P,(0,.035,-.035),(0,-.10,-.052),.043,.040); d=U(d,ell(P,(0,-.125,-.055),(.046,.062,.034)),.03); d=U(d,cap(P,(0,.015,-.03),(0,.02,.035),.042,.043),.03); d=U(d,ell(P,(0,-.05,-.01),(.028,.07,.03)),.03); return np.maximum(d,-(z+.078))+.0015*np.sin(y*170)*ss(z,-.02,-.05)
    V,F=malla(f,(-.07,-.21,-.09),(.07,.10,.09),.0052); x,y,z=V.T
    if tipo=='B':
        p,q,r=lin('#8f7be0'),lin('#f08fd0'),lin('#f6ef9a'); a=ss(-y,-.05,.06)[:,None]; b=ss(-y,.08,.17)[:,None]; c=(p*(1-a)+q*a)*(1-b)+r*b; w=(np.sin(z*230+y*60)>.72)[:,None]; c=c*(1-w)+np.array([.9,.9,.95])*w; obj('z',V,F,M['zapB'],c,e)
    else: obj('z',V,F,M['zapA'],None,e)
    def su(P): x,y,z=P; r=np.sqrt((x/(.046+.008*np.sin((y+.02)*12)**2))**2+((y+.052)/.135)**2); return np.maximum((r-1)*.045,np.abs(z+.084+.05*np.maximum(0,-y-.12))-.0135)
    V,F=malla(su,(-.08,-.22,-.12),(.08,.12,-.05),.0055); obj('s',V,F,M['suela' if tipo=='B' else 'zapA'],None,e)
    for i in range(4):
        y=-.035-.022*i; z=.024-.011*i-.003*i*i
        cable([(-.030,y,z-.016),(0,y-.008,z+.006),(.030,y+.004,z-.014)],.0036,M['cordW' if tipo=='B' else 'cord'],e)
    for s in(-1,1): cable([(0,-.022,.034),(s*.03,-.035,.046),(s*.042,-.03,.02)],.003,M['cordW' if tipo=='B' else 'cord'],e)
    return e
def piernas(M):
    # A: malla negra + short; B: short celeste, piernas
    def pr(pts):
        us=[p[0] for p in pts]; rs=[p[1] for p in pts]; return lambda u,a: np.interp(u,us,rs)*(1+0*a)
    for s,kn,an,yaw in((-1,(-.60,-.36,.83),(-.66,-.30,.40),-.55),(1,(-.36,-.40,.83),(-.36,-.33,.37),-.10)):
        h=np.array(HA)+rot((s*.10,0,.02),YA); V,F=tubo(h,kn,an,pr([(0,.105),(.6,.092),(1,.078),(1.35,.070),(2,.040)])); obj('piA',V,F,M['malla'])
        kn2=h+(np.array(kn)-h)*.68; V,F=tubo(h,(h+kn2)/2,kn2,pr([(0,.13),(1,.118),(2,.112)])); V=V+.004*np.c_[ruido(V.T*[[1],[1],[1]],40)]*0+0; obj('shA',V,F,M['malla'])
        V,F=tubo(h+np.array([s*.085+.02,-.05,.03]),h+(kn2-h)*.5+np.array([s*.10,-.02,.03]),kn2+np.array([s*.09,0,.02]),pr([(0,.03),(1,.035),(2,.03)])); obj('fr',V,F,M['verde']) if s>0 else None
        z=zapato('A',M); z.location=np.array(an)+np.array([0,0,-.02]); z.rotation_euler=(.18,0,yaw); z.scale=(1.18,)*3; z.name='zapA%d'%s
    for s,kn,an,yaw in((-1,(-.02,-.40,.85),(.10,-.30,.42),-.75),(1,(.27,-.47,.85),(.33,-.37,.38),-.60)):
        h=np.array(HB)+rot((s*.095,0,.02),YB)
        V,F=tubo(h,kn,an,lambda u,a: np.interp(u,[0,.55,.92,1.08,1.4,2],[.105,.092,.070,.064,.064,.036])*(1+.06*np.cos(a)*ss(np.asarray(u),1.05,1.3)*ss(np.asarray(-u),-1.8,-1.5))); obj('piB',V,F,M['hB'])
        k2=h+(np.array(kn)-h)*.60; V,F=tubo(h,(h+k2)/2,k2,lambda u,a: np.interp(u,[0,1,1.7,2],[.128,.124,.128,.126])*(1+.035*np.sin(a*5+u*2)*u/2),n=60); obj('shB',V,F,M['short'])
        an=np.array(an); d=(np.array(kn)-an); d/=np.linalg.norm(d); V,F=tubo(an-d*.03,an+d*.03,an+d*.10,pr([(0,.046),(1,.044),(1.8,.045),(2,.049)])); obj('med',V,F,M['media'])
        z=zapato('B',M); z.location=an+np.array([0,0,-.02]); z.rotation_euler=(.12,0,yaw); z.scale=(1.18,)*3
    # pretina y cordones
    cable([np.array(HB)+rot(p,YB) for p in((-.01,-.16,.055),(-.03,-.20,.03),(-.02,-.21,-.03))],.0045,M['cabl'])
def silla(c,yaw,M):
    m=M['silla']; T=lambda x,y,z: np.array([c[0],c[1],0])+rot((x,y,z),yaw); w,d=.29,.25
    for sx in(-1,1):
        viga(T(sx*w,-d,0),T(sx*w,-d,1.0),.036,m); viga(T(sx*w,d+.06,0),T(sx*w,d,1.03),.036,m); viga(T(sx*w,-d-.015,1.0),T(sx*w,d+.02,1.06),.042,m,.03); viga(T(sx*w,-d,.27),T(sx*w,d,.27),.03,m)
    viga(T(-w,-d,.30),T(w,-d,.30),.034,m); viga(T(-w,d,.27),T(w,d,.27),.03,m); viga(T(-w,-d,.67),T(w,-d,.67),.03,m); viga(T(-w,d,.67),T(w,d,.67),.03,m)
    caj(T(0,0,.69),(w,d,.02),M['asiento'],.01,(0,0,yaw)); caj(T(0,d+.03,1.12),(w+.01,.014,.12),M['asiento'],.01,(-.1,0,yaw))
def botella(M):
    e=vacio('bot'); torno([(1e-4,-.105),(.027,-.105),(.031,-.10),(.031,.0),(.029,.022),(.017,.055),(.0125,.075),(.0125,.115),(.015,.117),(.015,.126),(.0125,.128),(1e-4,.128)],M['vidrioV'],30,e)
    torno([(.0316,-.085),(.0318,-.085),(.0318,-.015),(.0316,-.015)],M['etiq'],30,e); torno([(.032,-.055),(.0322,-.055),(.0322,-.043),(.032,-.043)],M['rojo'],30,e); torno([(.0133,.078),(.0137,.078),(.0137,.104),(.0133,.104)],M['etiq'],24,e); return e
