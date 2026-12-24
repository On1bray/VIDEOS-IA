from geo import *
from cuerpos import vacio
import random
def ron(M,x,y,z,s=1):
    o=torno([(1e-4,0),(.040*s,0),(.042*s,.01),(.042*s,.17*s),(.036*s,.20*s),(.015*s,.225*s),(.014*s,.28*s),(1e-4,.28*s)],M['ron'],24); o.location=(x,y,z); t=torno([(.0165*s,.262*s),(.0175*s,.262*s),(.0175*s,.31*s),(1e-4,.31*s)],M['negM'],20); t.location=(x,y,z); e=torno([(.0425*s,.05),(.0428*s,.05),(.0428*s,.13),(.0425*s,.13)],M['papelO'],24); e.location=(x,y,z)
def vaso(M,x,y,z): o=torno([(1e-4,0),(.030,0),(.040,.12),(.036,.12),(.028,.01)],M['hierro'],24); o.location=(x,y,z)
def fondo(M):
    M['papelO']=mat('papelO','#e9cf9a',ro=.5)
    caj((0,-1.2,-.05),(4,4.5,.05),M['piso'],0)
    caj((-1.6,1.95,1.6),(1.95,.05,2.2),M['pared'],0); caj((1.9,2.15,1.6),(1.6,.05,2.2),M['pared2'],0); caj((0,.6,3.45),(4,2.2,.05),M['pared2'],0)
    # pilares de madera
    caj((.28,1.62,1.6),(.10,.10,2.0),M['madera'],.012); caj((.28,1.60,.30),(.135,.135,.55),M['madera'],.015)
    caj((1.12,.28,1.6),(.105,.105,2.0),M['madera2'],.012); caj((1.12,.26,.30),(.15,.15,.52),M['madera2'],.015)
    # estante de hierro
    for x in(-1.55,-1.0,-.25):
        for y in(1.35,1.75): viga((x,y,0),(x,y,3.1),.035,M['hierro'])
    for z in(1.62,2.22,2.75):
        caj((-.9,1.55,z),(.68,.22,.018),M['repisa'],.004); viga((-1.57,1.34,z-.035),(-.23,1.34,z-.035),.03,M['hierro'])
    caj((-.62,1.72,2.50),(.36,.02,.24),M['repisa'],.004)
    # letras del panel: barras turquesa
    for i,(h) in enumerate((.10,.14,.08,.13)): caj((-.84+i*.14,1.68,2.50),(.018,.012,h),M['turq'],.008)
    for x,z,q in((-1.38,1.638,'r'),(-1.22,1.638,'v'),(-.86,1.638,'r'),(-.75,1.638,'r'),(-.62,1.638,'v'),(-.47,1.638,'r'),(-.36,1.638,'v'),(-1.35,2.238,'r'),(-1.2,2.238,'r'),(-.9,2.238,'v'),(-.78,2.238,'r'),(-.5,2.238,'r'),(-.38,2.238,'v')): ron(M,x,1.52,z) if q=='r' else vaso(M,x,1.5,z)
    # mostrador de mármol con botellas
    caj((-1.15,1.12,.52),(.42,.26,.52),M['marmol'],.01); caj((-.75,1.12,1.02),(.85,.29,.025),M['marmol'],.008); caj((-.35,1.20,.60),(.40,.20,.38),M['repisa'],.006)
    for x,y in((-1.32,1.05),(-1.10,1.12),(-.62,1.1),(-.05,1.12)): ron(M,x,y,1.045,.95)
    from cuerpos import botella
    for x,y in((-1.46,1.0),(-1.39,.95),(-1.52,.94)): b=botella(M); b.location=(x,y,1.16); b.scale=(1.1,)*3
    for x in(-.82,.08): vaso(M,x,1.05,1.045)
    # cuadro izquierdo
    caj((-1.72,1.0,1.85),(.04,.34,.75),M['repisa'],.01); caj((-1.675,1.0,1.85),(.006,.29,.68),mat('cua','#2f7f5a',mad='#d8453a',ro=.5,bs=5),0)
    # pantalla de comida (sin marcas)
    caj((.60,2.05,1.78),(.17,.025,.42),M['negM'],.03); caj((.60,2.02,1.78),(.15,.006,.39),M['pantalla'],.02)
    for i in range(16): random.seed(i); caj((.60+random.uniform(-.10,.10),2.0,1.55+random.uniform(-.04,.05)),(.014,.008,.05),mat('papa','#ffae2a',ro=.5,emi=1.1),.005,(0,random.uniform(-1,1),0))
    caj((.66,1.99,1.63),(.055,.01,.07),mat('cajr','#e0301e',ro=.5,emi=.6),.008); caj((.60,2.0,1.98),(.05,.008,.05),mat('icn','#ff7a1c',ro=.5,emi=1.2),.015)
    # nevera blanca y tina
    caj((1.02,2.0,1.45),(.34,.10,.62),M['blancoP'],.06); caj((1.02,1.90,1.50),(.27,.02,.50),mat('nv','#ffe9dd',ro=.4,emi=.35),.04); caj((1.10,1.87,1.62),(.10,.008,.045),M['naranja'],.02); caj((1.10,1.87,1.36),(.13,.008,.03),mat('fr2','#e23a22',ro=.4),.02)
    caj((.86,1.15,.78),(.36,.24,.20),M['blancoP'],.03); caj((.86,1.13,.985),(.40,.27,.022),M['blancoP'],.015); caj((.86,1.15,.30),(.30,.20,.30),M['blancoP'],.02)
    for i in range(9): caj((.66+i*.055,1.0,1.03),(.035,.03,.02),M['naranja'],.012,(0,.2*(i%3),.3*i))
    # pie de micrófono y cables
    viga((-.06,1.0,0),(-.06,1.0,1.95),.018,M['hierro']); q=torno([(1e-4,0),(.018,.005),(.02,.05),(1e-4,.06)],M['hierro'],16); q.location=(-.06,.98,1.93); viga((.50,1.75,0),(.50,1.75,1.9),.016,M['hierro'])
    random.seed(4)
    def rollo(cx,cy,R,n):
        for k in range(n):
            ph=random.uniform(0,6); r=R*random.uniform(.6,1.1); cable([(cx+random.uniform(-.05,.05)+r*np.cos(ph+a*.8)*1.3,cy+r*np.sin(ph+a*.8)*.9+random.uniform(-.03,.03),.012+.008*k) for a in range(9)],.0075,M['cabl'])
    rollo(.95,.0,.17,5); rollo(.75,-.55,.20,4); rollo(-1.05,.45,.16,4); rollo(.2,.5,.2,3)
    cable([(-1.3,-.7,.01),(-1.0,-.5,.01),(-.85,-.75,.01),(-1.0,-1.0,.01),(-1.25,-1.0,.01)],.008,M['cabl']); cable([(1.3,-1.1,.01),(.9,-1.0,.01),(.7,-1.25,.01),(1.0,-1.5,.01),(1.3,-1.4,.01)],.008,M['cabl'])
    caj((1.04,-.12,.10),(.07,.05,.045),M['negM'],.01); caj((1.04,-.12,.155),(.075,.055,.012),mat('naro','#ff5a1a',ro=.4,emi=.3),.006)
    # guante y pelota
    e=vacio('guante')
    def g(P):
        x,y,z=P; d=ell(P,(0,0,.05),(.12,.10,.06))
        for i in range(4): a=-.5+i*.28; d=U(d,cap(P,(-.02+.10*np.sin(a),0,.06),(-.03+.17*np.sin(a),-.05,.09+.11*np.cos(a*.9)),.036,.030),.03)
        d=U(d,cap(P,(.09,-.04,.05),(.15,-.07,.14),.036,.030),.03); d=U(d,cap(P,(.13,-.07,.15),(.08,-.05,.18),.018,.018),.03); return S(d,ell(P,(.03,-.10,.10),(.085,.09,.07)),.03)
    V,F=malla(g,(-.2,-.2,-.03),(.25,.14,.30),.008); obj('gu',V,F,M['azulG'],None,e); b=torno([(max(1e-4,.052*np.sin(t)),-.052*np.cos(t)) for t in np.linspace(0,np.pi,18)],M['pelota'],28,e); b.location=(.04,-.10,.085)
    cable([(.17,-.09,.14),(.22,-.10,.18),(.26,-.12,.14)],.004,M['azulG'],e); e.location=(-.52,-1.02,.01); e.rotation_euler=(0,0,.2); e.scale=(1.1,)*3
def luces():
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; bg=w.node_tree.nodes.get('Background') if w.node_tree else None
    if bg is None: w.use_nodes=True; bg=w.node_tree.nodes['Background']
    bg.inputs[0].default_value=(.62,.66,.80,1); bg.inputs[1].default_value=.42
    def luz(p,t,e,c,sz):
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=sz; o=bpy.data.objects.new('l',l); s.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    luz((1.5,-2.6,2.9),(0,-.1,1.2),105,(1,.90,.78),1.0); luz((-1.7,-1.9,1.9),(-.2,0,1.1),38,(.62,.76,1),1.0); luz((-.2,-1.6,3.0),(-.3,-1.2,0),30,(.30,.55,1),.6); luz((.2,1.0,3.2),(0,1.9,1.5),42,(1,.80,.55),1.2); luz((.55,.95,2.7),(0,-.1,1.4),32,(1,.84,.66),.5)
