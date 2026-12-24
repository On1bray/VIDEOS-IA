from geo import *
HS=.168; ZM=-.62; H0=.10; HX=.29
def hx(x): return H0*np.sqrt(np.clip(1-(x/HX)**2,0,1))
def claves(V):   # V en unidades de cabeza (x, y(-frente), z) -> desplazamientos lineales
    x,f,z=V[:,0],-V[:,1],V[:,2]; d=z-ZM; h=hx(x); ad=np.abs(d); sg=np.sign(d); fr=ss(f,.30,.62); out=np.maximum(ad-h,0); w=np.exp(-(out/.17)**2)*np.exp(-(np.maximum(np.abs(x)-.27,0)/.16)**2)*fr
    K={}; O=np.zeros_like(V)
    D=O.copy(); ins=np.where(h>1e-4,np.minimum(ad/np.maximum(h,1e-4),1),1); D[:,2]=-sg*(h-.006)*ins*np.where(h>.006,1,0)*w; K['cerr']=D
    D=O.copy(); lo=np.where(d<0,np.clip(ad/np.maximum(h,.02),0,1),0)*(lambda k:np.sqrt(np.clip(1-(x/.36)**2,0,1))*(1-k)+k)(ss(out,.04,.30))*ss(z,-1.75,-1.1)*np.exp(-(np.maximum(np.abs(x)-.30,0)/.34)**2)*ss(f,-.05,.55); up=np.where(d>0,1,0)*w*np.clip(ad/np.maximum(h,.02),0,1); D[:,2]=-.25*lo+.035*up; D[:,1]=.05*lo; K['abre']=D
    w2=np.exp(-(out/.22)**2)*np.exp(-(np.maximum(np.abs(x)-.3,0)/.2)**2)*fr
    D=O.copy(); D[:,0]=x*.34*w2; D[:,1]=.05*np.abs(x)/.3*w2; K['ancho']=D
    D=O.copy(); D[:,0]=-x*.40*w2; D[:,1]=-.09*w2; K['o']=D
    D=O.copy(); c=np.clip(np.abs(x)/.3,0,1.2)**2; D[:,2]=.13*c*w2+.05*np.exp(-((np.abs(x)-.45)**2+(z+.3)**2)/.05)*fr; D[:,0]=np.sign(x)*.09*c*w2; D[:,1]=.05*c*w2-.04*np.exp(-((np.abs(x)-.45)**2+(z+.3)**2)/.05)*fr; K['sonr']=D
    return K
def poner_claves(o,V):
    o.shape_key_add(name='Basis')
    for n,D in claves(V).items():
        k=o.shape_key_add(name=n); k.data.foreach_set('co',((V+D)*HS).astype(np.float32).ravel()); k.slider_min=-2; k.slider_max=3
def piel_sdf(P,o):
    x,y,z=P; f=-y; ax=np.abs(x); Q=(ax,f,z); 
    d=ell(Q,(0,-.12,.33),(.98,1.08,1.05)); d=U(d,ell(Q,(0,.13,-.36),(o['mand'],.84,.86)),.32)
    d=U(d,ell(Q,(0,.66,-.98),(.33,.28,.24)),.28); d=U(d,ell(Q,(.43,.56,-.27),(.33,.33,.28)),.22)
    d=U(d,cap(Q,(0,.83,.40),(.46,.73,.40),.13,.12),.16)
    d=S(d,ell(Q,(.36,1.05,.10),(.27,.26,.23)),.12)
    n=o['nar']; d=U(d,cap(Q,(0,.84,.22),(0,1.04,-.12),.085,.11),.13); d=U(d,ell(Q,(0,1.09,-.17),(.165*n,.155,.135)),.09); d=U(d,ell(Q,(.15*n,.98,-.21),(.105,.13,.095)),.05); d=S(d,ell(Q,(.075*n,1.06,-.31),(.045,.075,.04)),.03)
    d=U(d,ell(Q,(0,.80,-.60),(.40,.24,.30)),.16)
    L=o['lab']; d=U(d,cap(Q,(.05,1.0,-.50),(.30,.87,-.60),.066*L,.04),.045); d=U(d,cap(Q,(0,.985,-.735),(.28,.87,-.63),.082*L,.04),.045)
    d=S(d,ell(Q,(0,.92,ZM),(HX,.42,H0)),.018)
    e=ell(Q,(.99,-.10,.02),(.12,.27,.34)); e=S(e,ell(Q,(1.11,-.02,.03),(.08,.17,.24)),.05); d=U(d,e,.07)
    return U(d,cap(Q,(0,-.18,-.55),(0,-.10,-1.85),o['cue'],o['cue']*1.12),.22)
def cabeza(nom,o,m):
    e=bpy.data.objects.new(nom,None); bpy.context.scene.collection.objects.link(e); hh=.030; sd=lambda P:piel_sdf(P,o)
    V,F=malla(sd,(-1.25,-1.4,-1.95),(1.25,1.25,1.5),hh); x,f,z=V[:,0],-V[:,1],V[:,2]; ax=np.abs(x)
    c=np.tile(lin(o['piel']),(len(V),1)); mz=lambda k,col: c*(1-k[:,None])+np.asarray(col)*k[:,None]
    c=mz(.45*np.exp(-((ax-.45)**2+(z+.25)**2)/.07)*ss(f,.4,.7),lin(o['rub'])); c=mz(.35*np.exp(-(x**2+(z+.17)**2)/.03)*ss(f,.9,1.05),lin(o['rub']))
    lab=1-ss(np.maximum(np.abs(z-ZM)-(.10+.085*np.sqrt(np.clip(1-(x/.34)**2,0,1))),(ax-.33)*1.2),-.02,.015); c=mz(lab*ss(f,.7,.8)*.85,lin(o['labio']))
    cav=ss(-ell((ax,f,z),(0,.92,ZM),(HX+.01,.44,H0+.012)),-.01,.012)*(1-ss(f,.86,.95)); c=mz(cav,lin('#3a0a10'))
    if o.get('sombra'):   # barba corta/rapado
        k=ss(z,.0,.35)*ss(-f,-.45,-.1)*ss(ax,.55,.8)+ss(-f,-.1,.15)*ss(z,-.55,-.3); c=mz(np.clip(k,0,1)*o['sombra'],lin(o['pelo']))
    if o.get('stub'):
        k=ss(-z,.32,.55)*ss(f,.0,.3)*(1-lab)*ss(z,-1.25,-.95); c=mz(k*o['stub'],lin(o['pelo']))
    h=obj(nom+'_cara',V*HS,F,m['piel'],c,e); poner_claves(h,V); KM=[h]
    # barba con volumen
    def bar(P):
        x,y,z=P; f=-y; ax=np.abs(x); Q=(ax,f,z); d=sd(P)-o['gb']-.012*ruido((ax*1.,f*1.,z*.35),40)
        if o['barba']=='llena': zt=-.45-.22*ss(ax,.28,.5)+1.15*np.maximum(0,ax-.55)**1.1+1.2*np.maximum(0,ax-.84); r=np.maximum(z-zt,-(f+.10)); r=np.maximum(r,-(z+1.22))
        else:
            zt=-.43-.55*np.maximum(0,ax-.36); r=np.maximum(z-zt,ax-.43+.15*np.abs(z+.8)); r=np.maximum(r,.42-f); 
            d=U(d,ell(Q,(0,.80,-1.22),(.27,.25,.46))+.018*ruido((ax,f,z*.3),30),.12)
            r=np.maximum(np.minimum(r,ell(Q,(0,.80,-1.24),(.36,.36,.5))),z-zt)
        d=I(d,r,.05); return S(d,ell(Q,(0,1.02,-.615),(.345,.42,.215)),.04)
    V,F=malla(bar,(-1.2,-1.45,-1.85),(1.2,.2,.45),.026); b=obj(nom+'_barba',V*HS,F,m['pelo'],padre=e); poner_claves(b,V); KM.append(b)
    # dientes y lengua
    V,F=malla(lambda P:np.maximum(ell((np.abs(P[0]),-P[1],P[2]),(0,.56,-.47),(.30,.37,.16)),P[2]+.50+0*P[0]+0*P[1]),(-.4,-1.1,-.8),(.4,-.1,-.2),.02); obj(nom+'_dientes',V*HS,F,m['diente'],padre=e)
    V,F=malla(lambda P:ell((P[0],-P[1],P[2]),(0,.60,-.74),(.21,.30,.07)),(-.4,-1.1,-.95),(.4,-.1,-.5),.025); l=obj(nom+'_lengua',V*HS,F,m['lengua'],padre=e); poner_claves(l,V); KM.append(l)
    R={'e':e,'KM':KM}
    # ojos, párpados y cejas
    if o.get('ojos'):
        R['ojos']=[];R['par']=[]
        for s in (-1,1):
            g=bpy.data.objects.new('ojo',None); bpy.context.scene.collection.objects.link(g); g.parent=e; g.location=(s*.36*HS,-.775*HS,.115*HS); r=.262
            a=np.linspace(0,np.pi,26); torno([(max(1e-4,r*np.sin(t)*HS),-r*np.cos(t)*HS) for t in a],m['blanco'],36,g)
            ir=[]
            for rr,mm,k in((.128,'iris',1.004),(.062,'negro',1.012)):
                t=np.linspace(1e-3,np.arcsin(rr/r),9); q=torno([(r*k*np.sin(u)*HS,r*k*np.cos(u)*HS) for u in t],m[mm],32,g); q.rotation_euler=(np.pi/2,0,0); ir.append(q)
            R['ojos'].append((g,ir)); t=np.linspace(1e-3,np.pi/2,14); ps=[]
            for up in (1,-1):
                q=torno([(r*1.075*np.sin(u)*HS,r*1.075*np.cos(u)*HS*up) for u in t]+[(r*1.0*HS,0.)],m['parp'],36,g); ps.append(q)
            R['par'].append(ps)
    R['cejas']=[]
    for s in (-1,1):
        def ce(P): return U(cap(P,(-.19,0,.0),(0,-.02,.045),.036,.05),cap(P,(0,-.02,.045),(.21,.09,-.01),.05,.022),.03)+.006*ruido(P,60)
        V,F=malla(ce,(-.3,-.12,-.1),(.3,.2,.14),.014)
        if s<0: V[:,0]*=-1; F=F[:,::-1]
        q=obj('ceja',V*HS,F,m['pelo'],padre=e); q.location=(s*.37*HS,-.975*HS,.37*HS); R['cejas'].append(q)
    return R
def gorra(e,m,atras,letra=None,fuente=None):
    s=-1 if atras else 1
    def f(P):
        x,y,z=P; F_=-y*s; zc=z-.06*F_; d=ell((x,F_,z),(0,-.10*s,.38),(1.055,1.17,1.10 if not atras else 1.06)); a=np.arctan2(x,F_+.1); d=d+.014*np.exp(-(np.abs(np.sin(a*3))/.035)**2)*ss(z,.6,.8)
        dome=I(d,(.50 if not atras else .58)-zc,.04); dome=S(dome,ell((x,F_,z),(0,-.10*s,.30),(.99,1.10,1.06)),.02)
        b=np.abs(z-(.635 if not atras else .60)+.20*x*x+.10*(F_-.95))-.026; r=np.sqrt((x/.90)**2+((F_-.75)/1.16)**2)-1; b=I(np.maximum(b,r*.8),-(d+.03),.02); b=np.maximum(b,.25-F_)
        d=U(dome,b,.035); 
        if atras: d=S(d,ell((x,-F_,z),(0,1.15,.60),(.42,.5,.24)),.03) if 0 else d
        return U(d,ell((x,F_,z),(0,-.10*s,1.485 if not atras else 1.44),(.10,.10,.05)),.02)
    V,F=malla(f,(-1.25,-2.1 if not atras else -1.4,.2),(1.25,1.4 if not atras else 2.1,1.65),.026); o=obj('gorra',V*HS,F,m['gorra'],padre=e)
    def pega(V2):   # proyecta marcas sobre la copa
        x,z=V2[:,0],V2[:,1]; 
        yy=1.18*np.sqrt(np.clip(1-(x/1.065)**2-((z-.38)/1.11)**2,0.02,1))+(0 if not atras else .20)
        return np.c_[x,-(yy-.10-(0 if not atras else 0)),z]
    if letra:
        c=bpy.data.curves.new('L','FONT'); c.body=letra; c.size=.74; c.align_x='CENTER'; c.font=fuente; c.extrude=.03; c.bevel_depth=.012; c.resolution_u=8; t=bpy.data.objects.new('L',c); bpy.context.scene.collection.objects.link(t); bpy.context.view_layer.update()
        me=bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); V=np.array([v.co[:] for v in me.vertices]); B=pega(np.c_[V[:,0],V[:,1]*1.05+.76]); B[:,1]-=V[:,2]+.01
        me.vertices.foreach_set('co',(B*HS).astype(np.float32).ravel()); me.materials.clear(); me.materials.append(m['bordado']); q=bpy.data.objects.new('L',me); bpy.context.scene.collection.objects.link(q); q.parent=e
    return o
def lentes(m,e=None,claro=None):   # visera deportiva
    a=np.linspace(-1.22,1.22,61); b=np.linspace(-1,1,17); A,B=np.meshgrid(a,b,indexing='ij'); up=.215+.0*A; dn=.265-.15*np.exp(-(A/.13)**2)-.09*(np.abs(A)/1.22)**2; Z=.14+np.where(B>0,B*up,B*dn); X=1.02*np.sin(A); Fw=.13+1.03*np.cos(A)-.05*B
    V=np.c_[X.ravel(),-Fw.ravel(),Z.ravel()]; n=17; F=[(i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1) for i in range(60) for j in range(16)]; o=obj('lente',V*HS,F,m['lente'],padre=e); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.004
    bor=[V[i*n+16]*HS for i in range(0,61,3)]; g=[o,cable(bor,.0052,m['marco'],e),cable([V[i*n]*HS for i in range(0,61,2)],.0036,m['marco'],e)]
    for s in(-1,1): g.append(cable([np.array(p)*HS for p in((s*.955,-.47,.2),(s*1.02,-.35,.2),(s*1.06,.0,.17),(s*1.03,.25,.05))],.006,m['marco'],e))
    return g
