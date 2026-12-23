import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {V,RMS,NF,FPS} from './tiempos.js';
export {T};
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),io=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)},ease=x=>1-Math.pow(1-cl(x),3),mix=(a,b,k)=>a+(b-a)*k,R=(t,a,b)=>io((t-a)/(b-a)),pop=(x,k=8)=>x<=0?0:1-Math.exp(-k*x)*Math.cos(k*1.15*x),sn=Math.sin,rnd=n=>{const x=sn(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
export const kf=(t,K)=>{if(t<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(t<K[i][0]){const u=io((t-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[i].slice(1).map((v,j)=>mix(K[i-1][j+1],v,u))}return K[K.length-1].slice(1)};
export const W=(i,s,k=0)=>{const x=V[i].c.map(c=>c[0]).join('').toLowerCase();let q=-1;for(let j=0;j<=k;j++)q=x.indexOf(s.toLowerCase(),q+1);if(q<0)throw Error('W '+i+' '+s);return V[i].c[q][1]};
export const rms=t=>RMS[cl(Math.round(t*FPS),0,NF-1)];
const VI={a:[.62,.85],e:[.72,.5],i:[.74,.3],o:[.44,.78],u:[.32,.48],m:[.5,.04],f:[.5,.2],l:[.58,.36],x:[.5,.26]};
const vis=c=>{c=c.toLowerCase().normalize('NFD')[0];return 'aeiou'.includes(c)?c:'mbp'.includes(c)?'m':'fv'.includes(c)?'f':'ldntrs'.includes(c)?'l':/[a-zñ]/.test(c)?'x':null};
export function boca(t){const l=V.find(l=>t>=l.a-.08&&t<l.b+.06);if(!l)return null;let w=0,h=0,n=0;for(let d=-.02;d<=.07;d+=.015){const q=t+.02+d;let v=null;for(const [c,a,b] of l.c)if(q>=a&&q<b){v=vis(c);break}const m=v?VI[v]:[.5,.05];w+=m[0];h+=m[1];n++}return [w/n,h/n*cl(.65+rms(t)*3.4,.6,1.3)]}
export const PH=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.32,metalness:.05,clearcoat:.8,clearcoatRoughness:.18,...o});
export const BA=(c,o={})=>new T.MeshBasicMaterial({color:c,toneMapped:false,...o});
export const mesh=(g,m,x=0,y=0,z=0,sh=1)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);if(sh){q.castShadow=true;q.receiveShadow=true}return q};
export const rbox=(w,h,d,r,m,x,y,z)=>mesh(new RoundedBoxGeometry(w,h,d,7,Math.min(r,d/2-.001,h/2-.001,w/2-.001)),m,x,y,z);
export const grp=(...c)=>{const g=new T.Group();g.add(...c);return g};
const gt=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=16;i++){const u=i/16;g.addColorStop(u,`rgba(255,255,255,${Math.pow(1-u,2.6)})`)}x.fillStyle=g;x.fillRect(0,0,256,256);return new T.CanvasTexture(c)})();export {gt};
export const glow=(c,w,h,o,x=0,y=0,z=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:gt,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));m.position.set(x,y,z);m.renderOrder=2;return m};
// lienzo como textura (textos nítidos)
export function lienzo(w,h,px,pw,o={}){const c=document.createElement('canvas');c.width=px;c.height=Math.round(px*h/w);const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:!!o.dw,fog:false}));m.userData={c,x,t,s:c.width/w};m.renderOrder=o.ro??3;if(pw)pw(x,c.width,c.height);return m}
export const F=(w,s)=>`${w} ${s}px Manrope`;
export function rr(x,a,b,w,h,r,f,s,lw){x.beginPath();x.roundRect(a,b,w,h,r);if(f){x.fillStyle=f;x.fill()}if(s){x.strokeStyle=s;x.lineWidth=lw||3;x.stroke()}}
export function tx(x,s,a,b,sz,c='#fff',w=700,al='left'){x.font=F(w,sz);x.fillStyle=c;x.textAlign=al;x.textBaseline='middle';x.fillText(s,a,b)}
const mc=document.createElement('canvas').getContext('2d');export const ancho=(s,sz,w=700)=>{mc.font=F(w,sz);return mc.measureText(s).width};
// texto plano 3D: alto de letra en unidades
export function rotulo(s,h,c='#fff',w=800,al=.5){const wpx=ancho(s,100,w)+30,wu=wpx/100*h;const m=lienzo(wu,h*1.4,Math.min(4096,Math.max(256,wpx*(h>.5?3.4:2.2))),(x,W,H)=>tx(x,s,W/2,H*.52,H/1.4,c,w,'center'));m.userData.w=wu;return m}
export function ficha(s,h,bg=0x2a1758,c='#fff',o={}){const wpx=ancho(s,100,700),wu=wpx/100*h*.52+h*.75;const m=PH(bg,{roughness:.4,emissive:bg,emissiveIntensity:.15,clearcoat:.3,...o});const g=grp(rbox(wu,h,h*.36,h*.24,m));const l=rotulo(s,h*.52,c,700);l.position.z=h*.19;g.add(l);g.userData={w:wu,m,l};return g}
// plano de vídeo con recorte y esquinas por shader
export function video(tex,w,h,r=.12){const m=new T.ShaderMaterial({transparent:true,uniforms:{map:{value:tex},crop:{value:new T.Vector4(0,0,1,1)},size:{value:new T.Vector2(w,h)},rad:{value:r},dim:{value:1},op:{value:1},tint:{value:new T.Vector3(1,1,1)}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D map;uniform vec4 crop;uniform vec2 size;uniform float rad,dim,op;uniform vec3 tint;varying vec2 v;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=aces(texture2D(map,crop.xy+v*crop.zw).rgb*tint*1.05)*dim;vec2 q=abs(v-.5)*size-size*.5+rad;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-rad;float a=1.-smoothstep(-fwidth(d),fwidth(d)*.2,d);gl_FragColor=vec4(c,a*op);#include <colorspace_fragment>\n}`.replace('#include','\n#include')});
const q=new T.Mesh(new T.PlaneGeometry(1,1),m);q.scale.set(w,h,1);q.renderOrder=2;q.userData.set=(w,h,c)=>{q.scale.set(w,h,1);m.uniforms.size.value.set(w,h);if(c)m.uniforms.crop.value.set(...c)};return q}
export const op=(o,v)=>{o.visible=v>.004;o.traverse(q=>{if(q.material){if(q.material.uniforms?.op)q.material.uniforms.op.value=v;else{if(q.userData.o0===undefined){q.userData.o0=q.material.opacity}q.material.transparent=true;q.material.opacity=q.userData.o0*v}}})};
// miembro articulado
const UP=new T.Vector3(0,1,0),D=new T.Vector3();
export function palo(r0,r1,m){const q=mesh(new T.CylinderGeometry(r1,r0,1,28,1),m);return q}
export function tender(q,a,b){D.subVectors(b,a);const l=D.length();q.position.addVectors(a,b).multiplyScalar(.5);q.scale.set(1,l,1);q.quaternion.setFromUnitVectors(UP,D.normalize())}
export function codo(a,b,l1,l2,h){const d=new T.Vector3().subVectors(b,a);let L=d.length();const mx=l1+l2-.01;if(L>mx){d.multiplyScalar(mx/L);b.copy(a).add(d);L=mx}const k=(l1*l1-l2*l2+L*L)/(2*L),hh=Math.sqrt(Math.max(0,l1*l1-k*k));const u=d.clone().normalize(),p=h.clone().addScaledVector(u,-h.dot(u)).normalize();return a.clone().addScaledVector(u,k).addScaledVector(p,hh)}
