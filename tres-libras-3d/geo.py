# geometría orgánica por campos de distancia (numpy) -> mallas de Blender
import bpy, numpy as np
from mathutils import Matrix, Vector
from skimage.measure import marching_cubes
def ell(P,c,r):
    q=[(P[i]-c[i])/r[i] for i in range(3)]; k=np.sqrt(q[0]**2+q[1]**2+q[2]**2)+1e-9
    k2=np.sqrt(sum((q[i]/r[i])**2 for i in range(3)))+1e-9; return k*(k-1)/k2
def cap(P,a,b,r1,r2=None):
    r2=r1 if r2 is None else r2; a=np.array(a,float); d=np.array(b,float)-a
    t=np.clip(sum((P[i]-a[i])*d[i] for i in range(3))/(d@d+1e-12),0,1)
    return np.sqrt(sum((P[i]-a[i]-t*d[i])**2 for i in range(3)))-(r1+(r2-r1)*t)
def caja(P,c,b,r):
    q=[np.abs(P[i]-c[i])-b[i]+r for i in range(3)]
    return np.sqrt(sum(np.maximum(v,0)**2 for v in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def toro(P,c,R,r,tilt=0,sy=1):
    x,y,z=P[0]-c[0],P[1]-c[1],P[2]-c[2]; ct,st=np.cos(tilt),np.sin(tilt); y,z=y*ct+z*st,-y*st+z*ct
    return np.sqrt((np.sqrt(x*x+(y/sy)**2)-R)**2+z*z)-r
def U(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def I(a,b,k): return -U(-a,-b,k)
def S(a,b,k): return -U(-a,b,k)   # a menos b
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ruido(P,f,s=0): x,y,z=P; return (np.sin(x*f+s+1.7*np.sin(y*f*.7+s))*np.sin(y*f*1.1+1.3*np.sin(z*f*.8))+np.sin(z*f*.9+2*np.sin(x*f*.6+s)))*.5
def malla(f,lo,hi,h):
    ax=[np.arange(lo[i],hi[i]+h,h) for i in range(3)]; P=np.meshgrid(*ax,indexing='ij',sparse=True)
    v=f(P); v=np.broadcast_to(v,[len(a) for a in ax]).astype(np.float32); V,F,_,_=marching_cubes(v,0,spacing=(h,)*3); return V+np.array(lo),F[:,::-1]
def obj(n,V,F,mat,col=None,padre=None):
    me=bpy.data.meshes.new(n); V=np.asarray(V,np.float32); F=np.asarray(F,np.int32); k=F.shape[1]
    me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel())
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,k)); me.update(calc_edges=True); me.validate(); me.shade_smooth()
    if col is not None:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype(np.float32).ravel())
    me.materials.append(mat); o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o)
    if padre: o.parent=padre
    return o
def remalla(o,V,F):   # cambia la malla de un objeto en cada cuadro
    m=o.data.materials[0]; old=o.data; t=obj('tmp',V,F,m); o.data=t.data; bpy.data.objects.remove(t); bpy.data.meshes.remove(old)
def lin(h): h=h.lstrip('#'); return np.array([((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)])
_m={}
def mat(n,c='#888888',ro=.5,sub=0,met=0,trans=0,attr=0,bump=0,bs=60,coat=0,emi=0,sheen=0,bstretch=None,ior=1.45,mad=None,alpha=1):
    if n in _m: return _m[n]
    m=bpy.data.materials.new(n); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); s=b.inputs
    C=(*lin(c),1); s['Base Color'].default_value=C; s['Roughness'].default_value=ro; s['Metallic'].default_value=met; s['Transmission Weight'].default_value=trans; s['IOR'].default_value=ior
    s['Coat Weight'].default_value=coat; s['Coat Roughness'].default_value=.12; s['Sheen Weight'].default_value=sheen; s['Alpha'].default_value=alpha
    if sub: s['Subsurface Weight'].default_value=sub; s['Subsurface Scale'].default_value=.02; s['Subsurface Radius'].default_value=(1,.35,.2)
    if emi: s['Emission Color'].default_value=C; s['Emission Strength'].default_value=emi
    if attr: a=N.new('ShaderNodeVertexColor'); a.layer_name='Col'; L.new(a.outputs[0],s['Base Color'])
    if bump or mad:
        t=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); L.new(t.outputs['Object'],mp.inputs[0])
        if bstretch: mp.inputs['Scale'].default_value=bstretch
        no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=bs; no.inputs['Detail'].default_value=3; L.new(mp.outputs[0],no.inputs['Vector'])
        if bump: bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.006; L.new(no.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],s['Normal'])
        if mad:
            r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.68
            r.color_ramp.elements[0].color=C; r.color_ramp.elements[1].color=(*lin(mad),1); L.new(no.outputs[0],r.inputs[0]); L.new(r.outputs[0],s['Base Color'])
    _m[n]=m; return m
def caj(c,b,m,r=.006,rot=None,padre=None,n='caja'):
    import bmesh; bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2); bmesh.ops.scale(bm,vec=b,verts=bm.verts)
    if r: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(r,min(b)*.9),segments=3,affect='EDGES',profile=.5)
    me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); me.shade_smooth() if r else None; me.materials.append(m); o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o)
    o.location=c; 
    if rot is not None: o.rotation_euler=rot
    if padre: o.parent=padre
    return o
def viga(a,b,w,m,d=None,r=.005):
    a,b=Vector(a),Vector(b); o=caj((a+b)/2,(w/2,(d or w)/2,(b-a).length/2),m,r); o.rotation_mode='QUATERNION'; o.rotation_quaternion=(b-a).to_track_quat('Z','Y'); return o
def torno(perf,m,n=40,padre=None,nm='torno'):
    perf=np.array(perf,float); a=np.linspace(0,2*np.pi,n,endpoint=False); V=np.concatenate([np.c_[r*np.cos(a),r*np.sin(a),np.full(n,z)] for r,z in perf]); F=[]
    for i in range(len(perf)-1):
        for j in range(n): F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    return obj(nm,V,F,m,padre=padre)
def cable(pts,r,m,padre=None,cyc=False):
    c=bpy.data.curves.new('cable','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('NURBS'); s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*q,1)
    s.use_endpoint_u=True; s.use_cyclic_u=cyc; s.order_u=4; s.resolution_u=6; c.materials.append(m); o=bpy.data.objects.new('cable',c); bpy.context.scene.collection.objects.link(o)
    if padre: o.parent=padre
    return o
def tubo(A,E,B,rad,n=28,m=46,corner=.32,plano=None):
    A,E,B=[np.array(v,float) for v in (A,E,B)]; p1=E+(A-E)*corner; p2=E+(B-E)*corner; U_=np.linspace(0,2,m); C=[]
    for u in U_:
        if u<1-corner: C.append(A+(E-A)*u)
        elif u>1+corner: C.append(E+(B-E)*(u-1))
        else: t=(u-1+corner)/(2*corner); C.append((1-t)**2*p1+2*t*(1-t)*E+t*t*p2)
    C=np.array(C); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; nrm=np.cross(E-A,B-E); 
    if np.linalg.norm(nrm)<1e-5: nrm=np.array([1.,0,0])
    nrm/=np.linalg.norm(nrm); a=np.linspace(0,2*np.pi,n,endpoint=False); V=[]
    for c,t,u in zip(C,T,U_):
        x=nrm-t*(nrm@t); x/=np.linalg.norm(x)+1e-9; y=np.cross(t,x); r=rad(u,a); V.append(c+np.outer(np.cos(a)*r,x)+np.outer(np.sin(a)*r,y))
    V=np.concatenate(V+[C[:1],C[-1:]]); F=[]; j=np.arange(n); k=(j+1)%n
    for i in range(m-1): F.append(np.c_[i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j])
    e=n*m; F.append(np.c_[np.full(n,e),k,j,j]); q=(m-1)*n; F.append(np.c_[np.full(n,e+1),q+j,q+k,q+k]); F=np.concatenate(F)
    T3=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]); T3=T3[(T3[:,1]!=T3[:,2])&(T3[:,0]!=T3[:,2])]; return V,T3
def mano(curl,ab=.5,th=(.5,.3),mir=1,h=.0046):
    """dedos +z, palma mira a +y, pulgar a +x (mir=1, izquierda) ; curl 0..1 por dedo indice..meñique"""
    seg=[]; 
    for j in range(4):
        c=curl[j]; x0=[.030,.0105,-.0095,-.028][j]; L=[.036,.040,.037,.030][j]; sp=(1.5-j)*.13*ab*(1-c*.7); p=np.array([x0,0,.088-(j==3)*.007]); t=0; r=.0125-(j==3)*.0015
        for k,(da,l) in enumerate(((1.25,L),(1.6,L*.72),(1.0,L*.6))):
            t+=c*da+.05; q=p+l*np.array([np.sin(sp),np.sin(t)*np.cos(sp),np.cos(t)*np.cos(sp)]); seg.append((p,q,r-k*.001,r-(k+1)*.0011)); p=q
    a,b=th; p=np.array([.026,.006,.022]); d1=np.array([np.cos(b*1.3)*(.35+.6*a),np.sin(b*1.3)*.9,.55]); d1/=np.linalg.norm(d1); q=p+d1*.044; d2=d1+np.array([-.35*(1-a)-b*.5,b*.35,.35]); d2/=np.linalg.norm(d2); w=q+d2*.034; seg+= [(p,q,.0165,.0135),(q,w,.0135,.0112)]
    def f(P):
        d=caja(P,(0,0,.050),(.040,.0165,.045),.015); d=U(d,cap(P,(0,0,-.012),(0,0,.03),.0225,.027),.016)
        g=None
        for i,(p,q,r1,r2) in enumerate(seg[:12]):
            e=cap(P,p,q,r1,r2); 
            if i%3==0: g2=e
            else: g2=U(g2,e,.003)
            if i%3==2: g=g2 if g is None else U(g,g2,.0022)
        d=U(d,g,.009); t=U(cap(P,*seg[12]),cap(P,*seg[13]),.004); return U(d,t,.010)
    V,F=malla(f,(-.062,-.05,-.04),(.10,.125,.215),h); V=V*1.22
    if mir<0: V[:,0]*=-1; F=F[:,::-1]
    return V,F
