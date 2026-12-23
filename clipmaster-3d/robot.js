import {T,cl,io,mix,sn,PH,BA,mesh,rbox,grp,glow,palo,tender,codo,boca,rms} from './base.js';
export function crearRobot(icono){
 const vio=PH(0x8455ff,{roughness:.26,clearcoat:1,clearcoatRoughness:.08}),osc=PH(0x4b29b8,{roughness:.34}),cla=PH(0xb79bff,{roughness:.3}),neg=PH(0x06040c,{envMapIntensity:.3,roughness:.08,clearcoat:1,clearcoatRoughness:.02}),luz=BA(0xc9a8ff),ros=BA(0xff7ac0),art=PH(0x1c1236,{roughness:.5});
 const g=new T.Group(),cuerpo=new T.Group(),cab=new T.Group();g.add(cuerpo);cuerpo.add(cab);cab.position.y=.86;
 // cabeza
 cab.add(rbox(2.5,1.86,1.55,.56,vio,0,.95,0),rbox(2.54,.16,1.2,.08,osc,0,.95,-.06),rbox(2.12,1.46,.3,.4,osc,0,.95,.69),rbox(2.0,1.34,.3,.36,neg,0,.95,.74));
 const c=document.createElement('canvas');c.width=1536;c.height=1000;const x=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 const cara=new T.Mesh(new T.PlaneGeometry(1.84,1.198),new T.MeshBasicMaterial({map:tex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));cara.position.set(0,.95,.897);cara.renderOrder=3;cab.add(cara);
 for(const s of[-1,1]){const e=mesh(new T.CylinderGeometry(.36,.4,.24,48),osc,s*1.33,.95,-.02);e.rotation.z=Math.PI/2;const r=new T.Mesh(new T.TorusGeometry(.24,.035,16,48),luz);r.rotation.y=Math.PI/2;r.position.set(s*1.456,.95,-.02);const q=mesh(new T.CylinderGeometry(.13,.13,.27,32),cla,s*1.33,.95,-.02);q.rotation.z=Math.PI/2;cab.add(e,r,q)}
 const ant=new T.Group();ant.position.set(0,1.86,-.05);ant.add(mesh(new T.CylinderGeometry(.13,.2,.14,32),osc,0,.05,0),mesh(new T.CylinderGeometry(.038,.05,.5,20),cla,0,.32,0));const bola=mesh(new T.SphereGeometry(.15,32,24),BA(0xd6b8ff),0,.66,0,0),hal=glow(0x9a5cff,1.6,1.6,.9,0,.66,.05);ant.add(bola,hal);cab.add(ant);
 // cuerpo
 cuerpo.add(mesh(new T.CylinderGeometry(.34,.4,.34,40),art,0,.82,0),rbox(1.62,1.42,1.12,.54,vio,0,.05,0));
 const pe=rbox(.74,.74,.14,.18,neg,0,.16,.53);cuerpo.add(pe);const em=new T.Mesh(new T.PlaneGeometry(.56,.56),new T.MeshBasicMaterial({map:icono,transparent:true,toneMapped:false}));em.position.set(0,.16,.606);em.renderOrder=3;cuerpo.add(em);
 cuerpo.add(mesh(new T.CylinderGeometry(.5,.34,.24,48),osc,0,-.74,0));const an=new T.Mesh(new T.TorusGeometry(.36,.05,16,60),luz);an.rotation.x=Math.PI/2;an.position.y=-.88;const ha=glow(0x8b4dff,2.2,1.1,.75,0,-1.0,.1);cuerpo.add(an,ha);
 // brazos
 const B=[-1,1].map(s=>{const o={s,h:mesh(new T.SphereGeometry(.27,32,24),osc),a:palo(.14,.16,cla),e:mesh(new T.SphereGeometry(.17,28,20),osc),f:palo(.19,.15,vio),m:new T.Group()};
  const pal=rbox(.36,.4,.2,.1,vio,0,.16,0),mu=mesh(new T.CylinderGeometry(.17,.19,.1,28),osc,0,-.05,0);o.d=[-.115,0,.115].map((dx,i)=>{const p=new T.Group();p.position.set(dx,.33,0);p.add(mesh(new T.CapsuleGeometry(.052,.17,8,16),cla,0,.1,0));return p});const pu=new T.Group();pu.position.set(-s*.18,.12,.03);pu.rotation.z=s*.85;pu.add(mesh(new T.CapsuleGeometry(.055,.13,8,16),cla,0,.09,0));o.m.add(pal,mu,...o.d,pu);cuerpo.add(o.h,o.a,o.e,o.f,o.m);return o});
 const v=(a)=>new T.Vector3(...a);
 g.userData.pose=(t,o={})=>{o={ry:0,hy:0,hp:0,hz:0,L:[-1.15,-.55,.35],Rr:[1.15,-.55,.35],gL:'abierta',gR:'abierta',feliz:0,mx:0,my:0,esc:1,...o};
  g.position.set(o.x||0,(o.y||0)+.07*sn(t*2.1),o.z||0);g.scale.setScalar(o.esc);g.rotation.set(o.rx||0,o.ry,(o.rz||0)+.018*sn(t*1.7));
  const r=rms(t);cab.rotation.set(o.hp+.03*sn(t*1.9)-r*.35,o.hy+.05*sn(t*1.13),o.hz+.03*sn(t*2.3)+.05*sn(t*3.7)*cl(r*6));cab.position.y=.86+.02*sn(t*2.1+.6);ant.rotation.z=.09*sn(t*5.1)+.06*sn(t*3.1)-o.hy*.12;hal.scale.setScalar(.85+.18*sn(t*4)+r*1.6);ha.scale.setScalar(.95+.1*sn(t*7));ha.rotation.y=hal.rotation.y=-(o.ry);
  B.forEach(b=>{const S=v([b.s*.86,.36,0]),H=v(b.s<0?o.L:o.Rr);H.y+=.03*sn(t*2.3+b.s)+r*.18;H.x+=.02*sn(t*1.7+b.s);const E=codo(S,H,.72,.74,v([b.s*.8,-.75,-.35]));b.h.position.copy(S);b.e.position.copy(E);tender(b.a,S,E);tender(b.f,E,H);b.m.position.copy(H);
   const d=new T.Vector3().subVectors(H,E).normalize();b.m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);const G=b.s<0?o.gL:o.gR;b.m.rotateY(b.s<0?(o.tL||0):(o.tR||0));b.d.forEach((p,i)=>{const cr=G=='punta'?(i==1?0:1.75):G=='puno'?1.7:.12+.08*sn(t*3+i);p.rotation.set(cr,0,(1-i)*(G=='abierta'?.16:0))})});
  // rostro
  const w=c.width,h=c.height;x.clearRect(0,0,w,h);x.save();x.translate(w/2+o.mx*70,h/2-20-o.my*50);const u=(t+.4)%3.1,bl=u<.07?.12:u<.13?.5:1;x.fillStyle='#fff';x.strokeStyle='#fff';x.lineCap='round';x.shadowColor='#b48cff';x.shadowBlur=60;
  for(const s of[-1,1]){const X=s*330;if(o.feliz>.5){x.lineWidth=62;x.beginPath();x.arc(X,40,118,Math.PI*1.12,Math.PI*1.88);x.stroke()}else{const H=290*bl*(1+(o.wow||0)*.14)*(1+r*.25);x.beginPath();x.roundRect(X-88,-60-H/2,176,H,Math.min(88,H/2));x.fill()}}
  const m=boca(t);x.shadowColor='#ff5cb0';x.shadowBlur=46;x.fillStyle=x.strokeStyle='#ff86c6';if(m&&m[1]>.09){const W=m[0]*300,H=Math.max(26,m[1]*200);x.beginPath();x.roundRect(-W/2,215-H*.4,W,H,Math.min(W,H)/2);x.fill();if(H>70){x.shadowBlur=0;x.fillStyle='#7c1650';x.beginPath();x.roundRect(-W/2+20,215-H*.4+20,W-40,H-40,Math.min(W-40,H-40)/2);x.fill()}}else{x.lineWidth=27;x.beginPath();x.arc(0,150,o.feliz>.5?122:104,Math.PI*.2,Math.PI*.8);x.stroke()}
  x.restore();tex.needsUpdate=true};
 g.userData.neg=neg;return g}
