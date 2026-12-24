# uso: python escena.py SALIDA ANCHO MUESTRAS cuadros(0,30,60 | a-b | a-b/paso)
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.dirname(os.path.abspath(__file__)))
from geo import *; from cabeza import *; from mats import mats; from cuerpos import *; from set3d import *; import anim
from mathutils import Euler,Quaternion
OUT,W,SP,FR=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; M=mats(); FU=bpy.data.fonts.load(os.getcwd()+'/fuentes/lilita.ttf')
oA=dict(piel='#7a4a30',rub='#96502f',labio='#a4544c',pelo='#120c0b',mand=.80,nar=1.12,lab=1.15,cue=.40,gb=.045,barba='llena',ojos=1,sombra=.85)
oB=dict(piel='#d9a182',rub='#e08a70',labio='#c4706a',pelo='#3a2218',mand=.78,nar=.92,lab=.85,cue=.44,gb=.05,barba='chivo',ojos=0,stub=.35,sombra=.9)
mA=dict(M,piel=M['pA'],pelo=M['peloA'],parp=M['parA'],gorra=M['gorA']); mB=dict(M,piel=M['pB'],pelo=M['peloB'],parp=M['parB'],gorra=M['gorB'])
A=cabeza('A',oA,mA); gorra(A['e'],mA,0); B=cabeza('B',oB,mB); gorra(B['e'],mB,1); lentes(M,B['e'])
# L cursiva calcada de la gorra original
LP=[(318,160),(262,182),(212,240),(212,300),(262,346),(340,350),(420,335),(490,295),(520,232),(500,170),(440,142),(402,180),(402,280),(418,390),(424,500),(408,590),(370,662),(300,702),(240,676),(242,622),(310,598),(390,614),(470,650),(560,668),(632,640),(646,585),(618,548),(585,545)]
def sup(u,v,e_=.012): x=(u-425)*.00098; z=.90-(v-430)*.00098; return np.array((x,.10-(1.17+e_)*np.sqrt(max(0,1-(x/1.055)**2-((z-.38)/1.10)**2)),z))*HS
q=cable([sup(*p) for p in LP],.0062,M['bordado'],A['e']); q.data.splines[0].order_u=3
for k,p in enumerate(q.data.splines[0].points): p.radius=.55 if k in(0,len(LP)-1) else .85 if k in(1,len(LP)-2) else 1
# aretes, garabatos de la gorra y coleta
for x in(-1,1): q=torno([(1e-4,-.006),(.006,0),(1e-4,.006)],M['plata'],10,A['e']); q.location=(x*1.045*HS,-.004,-.27*HS)
def gara(pts):
    P=[]
    for a,z in pts: a=np.radians(a); r=np.sqrt(max(0,1-((z-.38)/1.06)**2)); P.append(np.array((1.085*r*np.sin(a),.10-1.20*r*np.cos(a),z))*HS)
    cable(P,.0042,M['bordado'],B['e'])
for a0 in(-62,-38,-14,10,34,58): 
    gara([(a0,.70),(a0+5,.86),(a0+9,.70),(a0+13,.88)]); gara([(a0+14,.74),(a0+18,.80),(a0+15,.92),(a0+10,.96)])
for i in range(7): a=i*51; gara([(-28+5*np.cos(np.radians(a)),1.10+.06*np.sin(np.radians(a))),(-28+13*np.cos(np.radians(a)),1.10+.15*np.sin(np.radians(a)))])
def pel(P): x,y,z=P; return U(ell(P,(0,1.02,-.32),(.42,.30,.62)),ell(P,(0,.80,.15),(.80,.42,.45)),.2)+.03*ruido((x,y,z*.25),22)
V,F=malla(pel,(-1,.2,-1.2),(1,1.6,.8),.04); obj('coleta',V*HS,F,M['peloB'],None,B['e'])
TA=torsoA(M); TB=torsoB(M); piernas(M); silla((HA[0],HA[1]+.02),YA,M); silla((HB[0],HB[1]+.03),YB,M); fondo(M); luces()
bA,bB=botella(M),botella(M); LE=vacio('lentesA'); g=lentes(dict(M,marco=M['marcoW'],lente=mat('lenteA','#10131c',ro=.05,met=.5,coat=1)),LE)
PE=vacio('pen'); torno([(1e-4,-.07),(.0025,-.062),(.0058,-.05),(.0058,.07),(1e-4,.075)],M['pen'],12,PE)
tab=vacio('tabla'); caj((0,0,0),(.115,.155,.004),M['negM'],.002,None,tab); 
for i in range(3): caj((.003*i,.002*i,.006+.002*i),(.105,.145,.0012),M['papel'],.0005,(0,0,.03*i),tab)
caj((0,.14,.013),(.035,.012,.006),M['plata'],.003,None,tab); tab.location=(-.50,-.33,.945); tab.rotation_euler=(-.12,.05,-.25)
for i in range(9): caj((-.01+.01*(i%3),.10-.022*i,.0125),(.07-.012*(i%3),.0012,.0004),M['pen'],0,None,tab)
dum=np.zeros((3,3)); dF=np.array([[0,1,2]])
ARM={k:obj(k,dum,dF,M[m]) for k,m in(('mAl','manga'),('mAr','manga'),('mBl','hB'),('mBr','hB'),('hAl','hA'),('hAr','hA'),('hBl','hB'),('hBr','hB'),('pAl','manga'),('pAr','manga'))}
# rótulo inicial
RO=vacio('rotulo')
for i,(tx,z,k) in enumerate((('3 LIBRA',.085,1),('DE YUKA',-.095,1.0))):
    av=[{'I':.066,' ':.07}.get(c_,.108) for c_ in tx]; x=-sum(av)/2
    for j,ch in enumerate(tx):
        if ch==' ': continue
        for cap_,mm,ex,bv,dy in((0,'lima',.014,.003,-.016),(1,'negM',.006,.015,.012)):
            c=bpy.data.curves.new('t','FONT'); c.body=ch; c.font=FU; c.size=.20; c.align_x='CENTER'; c.extrude=ex; c.bevel_depth=bv; c.bevel_resolution=3; c.offset=0; c.materials.append(M[mm]); o=bpy.data.objects.new('t',c); s.collection.objects.link(o); o.parent=RO; o.location=(x+sum(av[:j])+av[j]/2,dy,z+.018*np.sin(j*1.9+i)-.05); o.rotation_euler=(np.pi/2,.10*np.sin(j*2.3+i*2),0)
cam=bpy.data.cameras.new('c'); CO=bpy.data.objects.new('c',cam); s.collection.objects.link(CO); s.camera=CO; cam.sensor_fit='HORIZONTAL'
s.render.engine='CYCLES'; cy=s.cycles; cy.samples=SP; cy.use_adaptive_sampling=False; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_input_passes='RGB_ALBEDO_NORMAL'; cy.denoising_prefilter='ACCURATE'; s.render.threads_mode='FIXED'; s.render.threads=int(os.environ.get('HILOS','4')); cy.max_bounces=3; cy.diffuse_bounces=1; cy.glossy_bounces=2; cy.transmission_bounces=2; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=3; cy.seed=3; s.render.use_persistent_data=True
cy.use_light_tree=False; cy.use_auto_tile=False
s.render.resolution_x=W; s.render.resolution_y=W*16//9; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Punchy'; s.view_settings.exposure=.72; s.render.image_settings.file_format='JPEG'; s.render.image_settings.quality=96
nz=lambda v:v/np.linalg.norm(v)
def marco_mano(d,p,mir):
    Z=nz(np.array(d)); X=np.array(p)*mir; X=nz(X-Z*(X@Z)); Y=np.cross(Z,X); return np.stack([X,Y,Z],1)
def m4(R,t): m=Matrix(np.c_[np.r_[R,[[0,0,0]]],np.r_[t,1]].tolist()); return m
def codo(S_,W_,l1,l2,polo):
    d=W_-S_; L=np.linalg.norm(d); l=l1+l2-.004
    if L>l: k=L/l; l1*=k; l2*=k
    x=(l1*l1-l2*l2+L*L)/(2*L); h=np.sqrt(max(0,l1*l1-x*x)); u=d/L; p=np.array(polo,float); p=nz(p-u*(p@u)); return S_+u*x+p*h
def brazo(k,TM,hom,a,mir,l1,l2,polo,rad,man):
    S_=np.array(TM@Vector(hom)); Wp=a[:3]; E_=codo(S_,Wp,l1,l2,polo); R=marco_mano(a[3:6],a[6:9],mir); V,F=mano(np.clip(a[9:13],0,1),a[13],(a[14],a[15]),mir); remalla(ARM['h'+k],V@R.T+Wp,F)
    fin=Wp+R[:,2]*.0; V,F=tubo(S_,E_,fin if not man else Wp-nz(Wp-E_)*.012,rad); remalla(ARM['m'+k],V,F)
    if man: u=nz(Wp-E_); V,F=tubo(Wp-u*.050,Wp-u*.026,Wp-u*.002,lambda u,a:np.interp(u,[0,.4,1,1.7,2],[.036,.043,.044,.042,.037])*(1+.02*np.sin(a*16)),n=64,m=16); remalla(ARM['p'+k],V,F)
    return R,Wp
manga=lambda u,a: np.interp(u,[0,.4,.9,1.1,1.5,1.85,2],[.082,.078,.068,.066,.060,.058,.040])*(1+.045*np.sin(a*3+u*9)*np.exp(-((u-1)/.45)**2)+.04*np.sin(u*34+a*2)*ss(np.asarray(u),1.35,1.75))
musc=lambda u,a: np.interp(u,[0,.18,.42,.62,.92,1.06,1.28,1.6,1.9,2],[.066,.078,.068,.066,.050,.049,.055,.044,.031,.029])*(1+.07*np.cos(a)*np.exp(-((u-.55)/.22)**2))
def poner(R,k):
    for o in R['KM']:
        kb=o.data.shape_keys.key_blocks
        for n,v in k.items(): kb[n].value=float(v)
def cuadro(i):
    t=i/30; E=anim.estado(t); rd=np.radians
    for T,H,Y,(inc,lad) in((TA,HA,YA,E['tA']),(TB,HB,YB,E['tB'])): T.matrix_world=Matrix.Translation(H)@Euler((rd(inc),rd(lad),Y)).to_matrix().to_4x4()
    for T,R,c,(nx,ny,nzz) in((TA,A,E['cA'],(0,-.02,.545)),(TB,B,E['cB'],(0,-.015,.545))):
        base=(T.matrix_world@Vector((nx,ny,nzz))); q=Matrix.Rotation(rd(c[0]),4,'Z')@Matrix.Rotation(rd(c[1]),4,'X')@Matrix.Rotation(rd(c[2]),4,'Y'); R['e'].matrix_world=Matrix.Translation(base)@q@Matrix.Translation((0,0,1.30*HS))
    poner(A,E['bA']); poner(B,E['bB']); mx,mz=E['mir']; cu=E['aso']
    for k,(g_,ir) in enumerate(A['ojos']):
        g_.rotation_euler=(-mz*1.0*0,0,0); g_.scale=(1+.10*cu,)*3
        for q in ir: q.rotation_euler=Euler((np.pi/2-mz,0,mx+(.04 if k==0 else -.04)))
        up,lo=A['par'][k]; b=E['par']; up.rotation_euler=(-.55+E['lid']*1.4+b*.62,0,0); lo.rotation_euler=(.42-.10*E['risa']*2.6-.12*cu*-1,0,0)
    for R,(dz,ro) in((A,E['ceA']),(B,E['ceB'])):
        for j,q in enumerate(R['cejas']): 
            sg=-1 if j==0 else 1; q.location.z=((.37 if R is A else .45)+dz*2.2)*HS; q.rotation_euler=(0,sg*ro,0)
    bpy.context.view_layer.update(); a=TA.matrix_world; b=TB.matrix_world
    R,w=brazo('Al',a,(.20,.0,.43),E['hl'],1,.29,.27,tuple(np.array((.35,-.25,-1.))*(1-(kp:=anim.io((E['hl'][2]-1.13)/.25)))+np.array((.7,-.5,-.8))*kp),manga,1); bA.matrix_world=m4(np.stack([R[:,1],np.cross(R[:,0],R[:,1]),R[:,0]],1),w+R@np.array([-.035,.050,.092]))
    LE.matrix_world=m4(np.stack([nz(np.array([.50,-.45,-.70])),nz(np.cross(nz(np.array([.35,-.70,.62])),nz(np.array([.50,-.45,-.70])))) ,nz(np.cross(nz(np.array([.50,-.45,-.70])),nz(np.cross(nz(np.array([.35,-.70,.62])),nz(np.array([.50,-.45,-.70]))))))],1),w+R@np.array([.055,.015,.150])+np.array([-.075,-.01,.055]))@Matrix.Diagonal((.62,.62,.62,1))
    R,w=brazo('Ar',a,(-.20,.0,.43),E['hr'],-1,.28,.25,(-.8,.3,-.6),manga,1); pz=nz(R@np.array([-.55,-.55,-.35])) ; px=nz(np.cross(pz,[0,1,.1])); PE.matrix_world=m4(np.stack([px,np.cross(pz,px),pz],1),w+R@np.array([-.050,.045,.105])+pz*.045)
    R,w=brazo('Br',b,(-.195,.0,.425),E['br'],-1,.27,.25,(-.6,.2,-.8),musc,0); bB.matrix_world=m4(np.stack([R[:,1],np.cross(-R[:,0],R[:,1]),-R[:,0]],1),w+R@np.array([.045,.050,.092]))
    brazo('Bl',b,(.195,.0,.425),E['bl'],1,.28,.26,(.8,.1,-.7),musc,0)
    # rótulo
    k=anim.io(t/.01)*anim.io((3.3-t)/.18); RO.location=(-.12,-.95,1.03+.008*np.sin(t*6)); kk=max(.001,k*(1+.03*np.sin(t*9))); RO.scale=(kk,)*3; 
    for o in RO.children: o.hide_render=k<.01
    c1=5.1<=t<5.8333; c2=32.2333<=t<33.4333
    if c1 or c2:
        z=0; p=Vector((-.30,-3.0+z,1.60)); tg=Vector((-.27,0,1.50)); cam.lens=108
    else: p=Vector((-.03,-4.35,1.50)); tg=Vector((-.03,0,1.14)); cam.lens=83
    CO.location=p; CO.rotation_euler=(tg-p).to_track_quat('-Z','Y').to_euler(); cam.dof.use_dof=False
    return c1 or c2
if FR=='todos': L=list(range(anim.NF))
elif '-' in FR: q=FR.split('/'); a,b=map(int,q[0].split('-')); L=list(range(a,b,int(q[1]) if len(q)>1 else 1))
else: L=[int(x) for x in FR.split(',')]
BOR=os.environ.get('BORDE')
if __name__=='__main__':
    for i in L:
        f=f'{OUT}/{i:04d}.jpg'
        if os.path.exists(f): continue
        t0=time.time(); c=cuadro(i); s.render.use_border=bool(BOR) and not c; s.render.use_crop_to_border=False
        if BOR: s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=map(float,BOR.split(','))
        s.render.filepath=f+'.tmp.jpg'; t1=time.time(); bpy.ops.render.render(write_still=True); os.rename(f+'.tmp.jpg',f); print('CUADRO',i,round(t1-t0,2),round(time.time()-t1,2),flush=True)
