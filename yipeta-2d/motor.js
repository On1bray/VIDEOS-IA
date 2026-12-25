// motor: sombreado plano de caricatura + línea de tinta
import * as T from './npm/three.module.js';
export {T};
export const TINTA='#24152b';
export const U={ojo:{value:new T.Vector3(0,1.4,0)},inL:{value:.5},sun:{value:new T.Vector3(.42,.80,.43).normalize()},sm:{value:null},sM:{value:new T.Matrix4()},t:{value:0},aux:{value:null},res:{value:new T.Vector2()}};
let nid=1; export const ID=()=>nid++;
const VS=`in vec2 uv2; out vec3 vN,vW,vO,vNo; out vec2 vU; out float vD; out vec3 vC; in vec3 vcol; uniform mat4 sM; out vec4 vS;
#ifdef VIENTO
uniform float t;
#endif
void main(){ vec4 p=vec4(position,1.); vec3 nn=normal;
#ifdef USE_INSTANCING
 p=instanceMatrix*p; nn=mat3(instanceMatrix)*nn;
#endif
 vO=position; vNo=normal; vec4 w=modelMatrix*p;
#ifdef VIENTO
 w.z+=sin(t*3.+w.x*2.+w.y*3.)*.05*(1.-uv.y); w.x+=cos(t*2.3+w.z*1.7)*.04*(1.-uv.y);
#endif
 vW=w.xyz; vN=normalize(mat3(modelMatrix)*nn); vU=uv; vC=vcol; vec4 v=viewMatrix*w; vD=-v.z; vS=sM*w; gl_Position=projectionMatrix*v; }`;
const FS=`precision highp float; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
in vec3 vN,vW,vO,vNo,vC; in vec2 vU; in float vD; in vec4 vS; uniform vec3 sun,col; uniform vec3 ojo; uniform sampler2D mS,sm,map,mL,mR,mF,mB,mT; uniform float id,luz,brillo,corte,t,inter,inL;
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec4 b=vec4(col,1.); float gl=brillo;
#ifdef MAPA
 b=texture(map,vU); if(b.a<.5) discard; b.rgb=pow(b.rgb,vec3(1.));
#endif
#ifdef VCOL
 b.rgb=vC;
#endif
#ifdef CARRO
 vec3 m=normalize(vNo); float dentro=0.; if(abs(vO.x)<.76&&vO.y<1.66&&vO.y>.42&&vO.z>-1.7&&vO.z<.80&& dot(m,vO-vec3(0.,1.,-.45))<0.) dentro=1.;
 if(dentro>.5) b.rgb=vec3(.50,.47,.48);
 else if(m.y>.45) b=texture(mT,vec2(vO.x/2.+.5,(vO.z+2.5)/5.));
 else if(m.y<-.6&&vO.y<.45) b.rgb=vec3(.2,.17,.24);
 else if(abs(m.x)>abs(m.z)*1.0||(vO.z>-2.1&&vO.z<1.9)) b= vO.x>0.?texture(mR,vec2((vO.z+2.5)/5.,vO.y/2.)):texture(mL,vec2((vO.z+2.5)/5.,vO.y/2.));
 else b= vO.z>0.?texture(mF,vec2(vO.x/2.+.5,vO.y/2.)):texture(mB,vec2(vO.x/2.+.5,vO.y/2.));
 if(dentro<.5&&vO.x<0.&&m.y<.45&&vO.y>1.12&&vO.y<1.61&&((vO.z>-.96&&vO.z<-.20&&abs(vO.z+.62)>.012)||(vO.z>-2.07&&vO.z<-1.12))){ vec2 r=vec2((vO.z-ojo.z)/.56+.5,(vO.y-1.05)/.56); if(r.x>0.&&r.x<1.&&r.y>0.&&r.y<1.){ vec4 k=texture(mS,r); b.rgb=mix(b.rgb,k.rgb,step(.5,k.a)*ojo.x); } }
 float rA=min(length(vec2(vO.z-1.45,vO.y-.36)),length(vec2(vO.z+1.35,vO.y-.36))); if(dentro<.5&&rA<.445&&abs(m.x)<.75) b.rgb=vec3(.13,.11,.16);
 gl=b.a<.97?.9:brillo;
#endif
 vec3 c=b.rgb; float L=dot(n,sun); float s=1.;
 vec3 q=vS.xyz/vS.w*.5+.5; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ float e=0.; vec2 px=vec2(1./4096.); for(int i=0;i<4;i++){ vec2 of=vec2(float(i&1)-.5,float(i>>1)-.5)*px; e+=step(q.z-.0016-.004*(1.-abs(L)),texture(sm,q.xy+of).r);} s=smoothstep(.45,.55,e/4.);}
 float l=smoothstep(.07,.10,L)*s;  if(inter>.5) l=smoothstep(.18,.21,dot(n,normalize(vec3(-.55,.75,-.45)))); l=mix(l,1.,luz);
 vec3 som=mix(c*vec3(.60,.55,.74),c*c*vec3(.7,.6,.8)+c*vec3(.18,.15,.25),.35); 
#ifdef CARRO
 som=c*vec3(.83,.83,.92);
#endif
 
 c=mix(som,c*vec3(1.03,1.01,.97),l);
 if(inter>.5) c=mix(c*vec3(.76,.73,.82),c,l), c=mix(som,b.rgb*vec3(.76,.73,.82),step(l,.5)); if(inter>.5&&l>.5) c=b.rgb; if(gl>.0&&luz<.5){ vec3 v=normalize(cameraPosition-vW); float h=dot(n,normalize(v+sun)); c=mix(c,vec3(1.),gl*.75*l*smoothstep(corte,corte+.004,h)); c+=gl*.05*smoothstep(.72,.74,1.-abs(dot(n,v))); }
 if(inter>.5) c*=mix(vec3(.62,.58,.80),vec3(1.),inL)*inL; o0=vec4(c,1.); vec3 nv=mat3(viewMatrix)*n; o1=vec4(nv.xy,vD,id); }`;
export function mat(o={}){
  const d={}; if(o.map)d.MAPA=1; if(o.vcol)d.VCOL=1; if(o.carro)d.CARRO=1; if(o.viento)d.VIENTO=1;
  const u={inL:U.inL,inter:{value:o.inter||0},sun:U.sun,sm:U.sm,sM:U.sM,t:U.t,col:{value:new T.Color().setStyle(o.c||'#ffffff',T.LinearSRGBColorSpace)},map:{value:o.map||null},id:{value:o.id||ID()},luz:{value:o.luz||0},brillo:{value:o.br||0},corte:{value:o.corte||.985}};
  if(o.carro){u.ojo=U.ojo;u.mS={value:o.carro.mS};} if(o.carro) for(const k of['mL','mR','mF','mB','mT'])u[k]={value:o.carro[k]};
  return new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,uniforms:u,defines:d,side:o.un?T.FrontSide:T.DoubleSide});
}
const FX=`precision highp float; layout(location=0) out vec4 o0; in vec3 vN,vW,vO,vNo,vC; in vec2 vU; in float vD; in vec4 vS; uniform sampler2D aux; uniform vec2 res; uniform float t,sem,mod; uniform vec3 col;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return no(p)*.55+no(p*2.1+3.)*.3+no(p*4.3+7.)*.15;}
void main(){ float z=texture(aux,gl_FragCoord.xy/res).z; if(vD>z+.006) discard; vec2 u=vU;
#if FXK==0
 // fuego: capas planas con borde
 float x=(u.x-.5)*2.; float k=fb(vec2(u.x*3.+sem,u.y*1.8-t*2.3+sem*3.)); float a=(1.-abs(x)*1.05-(k-.5)*1.1*(.3+u.y))-u.y*(1.05+.35*sin(t*7.+sem*9.))+.10; a*=smoothstep(.0,.10,u.y+.05);
 if(a<.0) discard; vec3 c=a<.07?vec3(.52,.12,.10):a<.26?vec3(.96,.38,.08):a<.46?vec3(1.,.66,.12):vec3(1.,.93,.55); o0=vec4(c,.96);
#elif FXK==1
 // humo por bandas
 vec2 p=(u-.5)*2.; float k=fb(p*1.6+vec2(sem,sem*2.-t*.55)); float a=1.-length(p)-(k-.5)*1.3; float b=smoothstep(.02,.05,a)*.33+smoothstep(.28,.31,a)*.25+smoothstep(.52,.55,a)*.16; o0=vec4(vec3(.80,.84,.92),b*mod);
#else
 // plástico transparente: brillos y contorno
 vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vW); float f=1.-abs(dot(n,v)); float b=no(vO.xy*28.+vO.z*22.+sem); float w=smoothstep(.70,.72,b)*.55; float e=smoothstep(.87,.90,f); o0=vec4(mix(vec3(1.),vec3(.16,.10,.20),e),max(mix(.17,.62,w),e*.9)*mod);
#endif
}`;
export function fx(k,o={}){ const u={aux:U.aux,res:U.res,t:U.t,sM:U.sM,sem:{value:o.sem||0},mod:{value:o.mod??1},col:{value:new T.Color(1,1,1)}};
  return new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FX,uniforms:u,defines:{FXK:k},transparent:true,depthTest:k==2,depthWrite:k==2,side:k==2?T.FrontSide:T.DoubleSide}); }
// ---- tinta
const QV=`out vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}`;
const INK=`precision highp float; in vec2 u; layout(location=0) out vec4 o; uniform sampler2D c,a; uniform vec2 res; uniform float t,esc;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){ float fr=floor(t*8.); vec2 px=1./res; vec2 w=(vec2(no(u*vec2(60.,106.)+fr*7.),no(u*vec2(60.,106.)+fr*3.+50.))-.5)*1.6*esc*px; vec2 q=u+w; vec4 A=texture(a,q); 
 float g=(.75+1.15*smoothstep(9.,1.2,A.z)); float e=0.; 
 for(int k=0;k<2;k++){ float r=g*(k==0?1.:1.75)*esc; vec4 v[4]; v[0]=texture(a,q+vec2(r,0.)*px); v[1]=texture(a,q-vec2(r,0.)*px); v[2]=texture(a,q+vec2(0.,r)*px); v[3]=texture(a,q-vec2(0.,r)*px); float s=0.;
  for(int i=0;i<4;i++){ if(abs(v[i].w-A.w)>.5&&A.z<=v[i].z+.004) s=1.; else if(abs(v[i].w-A.w)>.5) s=max(s,.55);}
  float d1=abs(v[0].z+v[1].z-2.*A.z),d2=abs(v[2].z+v[3].z-2.*A.z); s=max(s,smoothstep(.030,.045,max(d1,d2)/max(A.z,.4)));
  vec3 n0=vec3(v[0].xy,sqrt(max(0.,1.-dot(v[0].xy,v[0].xy)))),n1=vec3(v[1].xy,sqrt(max(0.,1.-dot(v[1].xy,v[1].xy)))),n2=vec3(v[2].xy,sqrt(max(0.,1.-dot(v[2].xy,v[2].xy)))),n3=vec3(v[3].xy,sqrt(max(0.,1.-dot(v[3].xy,v[3].xy))));
  s=max(s,smoothstep(.40,.62,max(1.-dot(n0,n1),1.-dot(n2,n3)))*.92); e=max(e,s*(k==0?1.:.8)); }
 float lej=smoothstep(8.,30.,A.z); vec3 C=texture(c,u).rgb; if(A.w<.5) e*=.0; e*=mix(1.,.62,lej);
 C=mix(C,mix(vec3(.12,.07,.16),C*.42,lej*.6),clamp(e,0.,1.)); o=vec4(C,1.); }`;
export function motor(W,H,ESC){
  const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true}); R.outputColorSpace=T.LinearSRGBColorSpace; R.setPixelRatio(1); R.setSize(W,H); document.body.append(R.domElement); R.autoClear=false;
  const w=Math.round(W*ESC),h=Math.round(H*ESC); const rt=new T.WebGLRenderTarget(w,h,{count:2}); rt.textures[0].type=T.UnsignedByteType; rt.textures[0].minFilter=rt.textures[0].magFilter=T.LinearFilter; rt.textures[1].type=T.FloatType; rt.textures[1].minFilter=rt.textures[1].magFilter=T.NearestFilter;
  const r2=new T.WebGLRenderTarget(w,h,{depthBuffer:true}); U.aux.value=rt.textures[1]; U.res.value.set(w,h); R.getContext().getExtension('EXT_color_buffer_float');
  const oc=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2)); q.frustumCulled=false; const qs=new T.Scene(); qs.add(q);
  const ink=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:QV,fragmentShader:INK,depthTest:false,depthWrite:false,uniforms:{c:{value:rt.textures[0]},a:{value:rt.textures[1]},res:U.res,t:U.t,esc:{value:ESC}}});
  const cop=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:QV,depthTest:false,depthWrite:false,uniforms:{c:{value:r2.texture},p:{value:new T.Vector2(.25/W,.25/H)},f:{value:1}},fragmentShader:`precision highp float; in vec2 u; out vec4 o; uniform sampler2D c; uniform vec2 p; uniform float f; void main(){ vec3 k=(texture(c,u+p).rgb+texture(c,u-p).rgb+texture(c,u+vec2(p.x,-p.y)).rgb+texture(c,u+vec2(-p.x,p.y)).rgb)*.25; float g=dot(k,vec3(.3,.59,.11)); k=mix(vec3(g),k,1.10); o=vec4(k*f,1.);}`});
  // mapa de sombra fijo
  function sombra(esc){ const S=4096,s=new T.WebGLRenderTarget(S,S,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter}); const c=new T.OrthographicCamera(-7,7,7,-7,.1,40); c.position.copy(U.sun.value).multiplyScalar(18); c.lookAt(0,.5,0); c.updateMatrixWorld();
    U.sM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse); const m=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,vertexShader:`out float d; void main(){ vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\n gl_Position=projectionMatrix*modelViewMatrix*p; d=gl_Position.z*.5+.5;}`,fragmentShader:`precision highp float; in float d; out vec4 o; void main(){o=vec4(d,0.,0.,1.);}`});
    const oc=[]; esc.traverse(o=>{if(o.userData.sinSombra&&o.visible){o.visible=false;oc.push(o)}}); esc.overrideMaterial=m; R.setRenderTarget(s); R.setClearColor(0xffffff,1); R.clear(); R.render(esc,c); esc.overrideMaterial=null; oc.forEach(o=>o.visible=true); U.sm.value=s.texture; }
  function pinta(esc,efx,cam,f=1){ R.setRenderTarget(rt); R.setClearColor(0x000000,0); R.clear(); R.render(esc,cam); q.material=ink; R.setRenderTarget(r2); R.clear(); R.render(qs,oc); if(efx)R.render(efx,cam); q.material=cop; cop.uniforms.f.value=f; R.setRenderTarget(null); R.render(qs,oc); R.getContext().finish(); }
  return {R,sombra,pinta};
}
// ---- mallas
const _blanco=(g)=>{const n=g.attributes.position.count; if(!g.attributes.vcol)g.setAttribute('vcol',new T.BufferAttribute(new Float32Array(n*3),3)); return g;};
export const geo=g=>_blanco(g);
export async function mallas(){ const J=await(await fetch('mallas.json')).json(),B=await(await fetch('mallas.bin')).arrayBuffer(),o={};
  for(const d of J){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(B,d.p,d.v*3),3)); g.setAttribute('normal',new T.BufferAttribute(new Int8Array(B,d.m,d.v*3),3,true)); g.setAttribute('uv',new T.BufferAttribute(new Float32Array(d.v*2),2)); if(d.c!=null)g.setAttribute('vcol',new T.BufferAttribute(new Uint8Array(B,d.c,d.v*3),3,true)); g.setIndex(new T.BufferAttribute(new Uint32Array(B,d.i,d.t*3),1)); o[d.n]=_blanco(g);} return o; }
export function lienzo(w,h,f,o={}){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); x.lineJoin=x.lineCap='round'; f(x,w,h); const t=new T.CanvasTexture(c); t.anisotropy=8; t.colorSpace=T.NoColorSpace; if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;} t.generateMipmaps=true; t.minFilter=T.LinearMipmapLinearFilter; return t; }
