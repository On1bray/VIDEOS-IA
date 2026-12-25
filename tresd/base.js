import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { T };
export const limitar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const entrarSalir = x => { x = limitar(x); return x * x * x * (x * (x * 6 - 15) + 10); };
export const suavizar = x => 1 - Math.pow(1 - limitar(x), 3);
export const mezclar = (a, b, k) => a + (b - a) * k;
export const tramo = (t, a, b) => entrarSalir((t - a) / (b - a));
export const rebote = (x, k = 8) => x <= 0 ? 0 : 1 - Math.exp(-k * x) * Math.cos(k * 1.15 * x);
export const semilla = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export const aleatorioSemilla = s => () => ((s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6d2b79f5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296));
export const claves = (t, K) => {
  if (t <= K[0][0]) return K[0].slice(1);
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = entrarSalir((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[i].slice(1).map((v, j) => mezclar(K[i - 1][j + 1], v, u)); }
  return K[K.length - 1].slice(1);
};
export const VISEMAS_3D = { a: [.62, .85], e: [.72, .5], i: [.74, .3], o: [.44, .78], u: [.32, .48], m: [.5, .04], f: [.5, .2], l: [.58, .36], x: [.5, .26] };
export function visema(c) {
  c = String(c).toLowerCase().normalize('NFD')[0];
  return 'aeiou'.includes(c) ? c : 'mbp'.includes(c) ? 'm' : 'fv'.includes(c) ? 'f' : 'ldntrs'.includes(c) ? 'l' : /[a-zñ]/.test(c) ? 'x' : null;
}
export function crearTiempos({ lineas = [], amplitudes = [], fps = 30 } = {}) {
  const amplitud = t => amplitudes.length ? amplitudes[limitar(Math.round(t * fps), 0, amplitudes.length - 1)] || 0 : 0;
  function boca(t, quien) {
    const l = lineas.find(l => (quien === undefined || l.q == quien) && t >= l.a - .08 && t < l.b + .06);
    if (!l) return null;
    let w = 0, h = 0, n = 0;
    for (let d = -.02; d <= .07; d += .015) {
      const q = t + .02 + d;
      let v = null;
      for (const [c, a, b] of l.c || []) if (q >= a && q < b) { v = visema(c); break; }
      const m = v ? VISEMAS_3D[v] : [.5, .05];
      w += m[0]; h += m[1]; n++;
    }
    return [w / n, h / n * limitar(.65 + amplitud(t) * 3.4, .6, 1.3)];
  }
  return {
    amplitud,
    boca,
    palabra(i, texto, ocurrencia = 0) {
      const x = lineas[i].c.map(c => c[0]).join('').toLowerCase();
      let q = -1;
      for (let j = 0; j <= ocurrencia; j++) q = x.indexOf(texto.toLowerCase(), q + 1);
      if (q < 0) throw Error('palabra no encontrada: ' + i + ' ' + texto);
      return lineas[i].c[q][1];
    }
  };
}
export const materialFisico = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: .32, metalness: .05, clearcoat: .8, clearcoatRoughness: .18, ...o });
export const materialBasico = (c, o = {}) => new T.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
export const malla = (g, m, x = 0, y = 0, z = 0, sombra = 1) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); if (sombra) { q.castShadow = true; q.receiveShadow = true; } return q; };
export const cajaRedondeada = (w, h, d, r, m, x, y, z) => malla(new RoundedBoxGeometry(w, h, d, 7, Math.min(r, d / 2 - .001, h / 2 - .001, w / 2 - .001)), m, x, y, z);
export const grupo = (...c) => { const g = new T.Group(); g.add(...c); return g; };
const texturaResplandor = (() => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i <= 16; i++) { const u = i / 16; g.addColorStop(u, `rgba(255,255,255,${Math.pow(1 - u, 2.6)})`); }
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return new T.CanvasTexture(c);
})();
export { texturaResplandor };
export const resplandor = (c, w, h, o, x = 0, y = 0, z = 0) => {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: texturaResplandor, color: c, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
  m.position.set(x, y, z); m.renderOrder = 2; return m;
};
export function lienzo(w, h, px, dibujar, o = {}) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  const x = c.getContext('2d'), t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: !!o.profundidad, fog: false }));
  m.userData = { c, x, t, s: c.width / w }; m.renderOrder = o.orden ?? 3;
  if (dibujar) dibujar(x, c.width, c.height);
  return m;
}
export const fuenteCss = (peso, tamano, familia = 'sans-serif') => `${peso} ${tamano}px ${familia}`;
export function rectRedondeado(x, a, b, w, h, r, relleno, borde, ancho) {
  x.beginPath(); x.roundRect(a, b, w, h, r);
  if (relleno) { x.fillStyle = relleno; x.fill(); }
  if (borde) { x.strokeStyle = borde; x.lineWidth = ancho || 3; x.stroke(); }
}
export function textoCanvas(x, s, a, b, tamano, color = '#fff', peso = 700, alineacion = 'left', familia = 'sans-serif') {
  x.font = fuenteCss(peso, tamano, familia); x.fillStyle = color; x.textAlign = alineacion; x.textBaseline = 'middle'; x.fillText(s, a, b);
}
const medidor = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
export const anchoTexto = (s, tamano, peso = 700, familia = 'sans-serif') => { medidor.font = fuenteCss(peso, tamano, familia); return medidor.measureText(s).width; };
export function rotulo(s, h, color = '#fff', peso = 800, familia = 'sans-serif') {
  const wpx = anchoTexto(s, 100, peso, familia) + 30, wu = wpx / 100 * h;
  const m = lienzo(wu, h * 1.4, Math.min(4096, Math.max(256, wpx * (h > .5 ? 3.4 : 2.2))), (x, W, H) => textoCanvas(x, s, W / 2, H * .52, H / 1.4, color, peso, 'center', familia));
  m.userData.w = wu; return m;
}
export function ficha(s, h, fondo = 0x2a1758, color = '#fff', o = {}) {
  const { familia = 'sans-serif', ...material } = o;
  const wpx = anchoTexto(s, 100, 700, familia), wu = wpx / 100 * h * .52 + h * .75;
  const m = materialFisico(fondo, { roughness: .4, emissive: fondo, emissiveIntensity: .15, clearcoat: .3, ...material });
  const g = grupo(cajaRedondeada(wu, h, h * .36, h * .24, m));
  const l = rotulo(s, h * .52, color, 700, familia); l.position.z = h * .19; g.add(l);
  g.userData = { w: wu, m, l }; return g;
}
export function planoVideo(tex, w, h, r = .12) {
  const m = new T.ShaderMaterial({
    transparent: true,
    uniforms: { map: { value: tex }, crop: { value: new T.Vector4(0, 0, 1, 1) }, size: { value: new T.Vector2(w, h) }, rad: { value: r }, dim: { value: 1 }, op: { value: 1 }, tint: { value: new T.Vector3(1, 1, 1) } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map;uniform vec4 crop;uniform vec2 size;uniform float rad,dim,op;uniform vec3 tint;varying vec2 v;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=aces(texture2D(map,crop.xy+v*crop.zw).rgb*tint*1.05)*dim;vec2 q=abs(v-.5)*size-size*.5+rad;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-rad;float a=1.-smoothstep(-fwidth(d),fwidth(d)*.2,d);gl_FragColor=vec4(c,a*op);\n#include <colorspace_fragment>\n}`
  });
  const q = new T.Mesh(new T.PlaneGeometry(1, 1), m);
  q.scale.set(w, h, 1); q.renderOrder = 2;
  q.userData.set = (w2, h2, c) => { q.scale.set(w2, h2, 1); m.uniforms.size.value.set(w2, h2); if (c) m.uniforms.crop.value.set(...c); };
  return q;
}
export const opacidad = (o, v) => {
  o.visible = v > .004;
  o.traverse(q => {
    if (!q.material) return;
    if (q.material.uniforms?.op) q.material.uniforms.op.value = v;
    else {
      if (q.userData.o0 === undefined) q.userData.o0 = q.material.opacity;
      q.material.transparent = true; q.material.opacity = q.userData.o0 * v;
    }
  });
};
const ARRIBA = new T.Vector3(0, 1, 0), D = new T.Vector3();
export const cilindro = (r0, r1, m, segmentos = 28) => malla(new T.CylinderGeometry(r1, r0, 1, segmentos, 1), m);
export function tender(q, a, b) {
  D.subVectors(b, a);
  const l = D.length();
  q.position.addVectors(a, b).multiplyScalar(.5);
  q.scale.set(1, l, 1);
  q.quaternion.setFromUnitVectors(ARRIBA, D.normalize());
}
export function codo(a, b, l1, l2, direccion) {
  const d = new T.Vector3().subVectors(b, a);
  let L = d.length();
  const mx = l1 + l2 - .01;
  if (L > mx) { d.multiplyScalar(mx / L); b.copy(a).add(d); L = mx; }
  const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L), hh = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const u = d.clone().normalize(), p = direccion.clone().addScaledVector(u, -direccion.dot(u)).normalize();
  return a.clone().addScaledVector(u, k).addScaledVector(p, hh);
}
export const TINTA = '#24152b';
export const UNIFORMES = {
  reflejoCentro: { value: new T.Vector3(0, 1.4, 0) },
  luzInterior: { value: .5 },
  sol: { value: new T.Vector3(.42, .80, .43).normalize() },
  mapaSombra: { value: null },
  matrizSombra: { value: new T.Matrix4() },
  t: { value: 0 },
  auxiliar: { value: null },
  resolucion: { value: new T.Vector2() }
};
let siguienteId = 1;
export const nuevoId = () => siguienteId++;
const VS = `in vec2 uv2; out vec3 vN,vW,vO,vNo; out vec2 vU; out float vD; out vec3 vC; in vec3 vcol; uniform mat4 sM; out vec4 vS;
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
const FS = `precision highp float; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
in vec3 vN,vW,vO,vNo,vC; in vec2 vU; in float vD; in vec4 vS; uniform vec3 sun,col; uniform sampler2D mS,sm,map,mL,mR,mF,mB,mT; uniform float id,luz,brillo,corte,t,inter,inL;
uniform vec3 cajaMin,cajaMax,centro,colorInterior,colorBajo; uniform vec4 reflejoRect; uniform vec2 reflejoCentro; uniform float reflejoFuerza,reflejoEscala,radioHueco; uniform vec2 huecoA,huecoB;
void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec4 b=vec4(col,1.); float gl=brillo;
#ifdef MAPA
 b=texture(map,vU); if(b.a<.5) discard;
#endif
#ifdef VCOL
 b.rgb=vC;
#endif
#ifdef PANELES
 vec3 m=normalize(vNo); vec3 u=(vO-cajaMin)/max(cajaMax-cajaMin,vec3(.0001)); float dentro=0.;
 if(all(greaterThan(vO,cajaMin))&&all(lessThan(vO,cajaMax))&&dot(m,vO-centro)<0.) dentro=1.;
 if(dentro>.5) b.rgb=colorInterior;
 else if(m.y>.45) b=texture(mT,vec2(u.x,u.z));
 else if(m.y<-.6) b.rgb=colorBajo;
 else if(abs(m.x)>abs(m.z)) b=vO.x>centro.x?texture(mR,vec2(u.z,u.y)):texture(mL,vec2(u.z,u.y));
 else b=vO.z>centro.z?texture(mF,vec2(u.x,u.y)):texture(mB,vec2(u.x,u.y));
 if(dentro<.5&&vO.x<centro.x&&m.y<.45&&vO.y>reflejoRect.z&&vO.y<reflejoRect.w&&vO.z>reflejoRect.x&&vO.z<reflejoRect.y){ vec2 r=vec2((vO.z-reflejoCentro.x)/reflejoEscala+.5,(vO.y-reflejoCentro.y)/reflejoEscala); if(r.x>0.&&r.x<1.&&r.y>0.&&r.y<1.){ vec4 k=texture(mS,r); b.rgb=mix(b.rgb,k.rgb,step(.5,k.a)*reflejoFuerza); } }
 float rA=min(length(vec2(vO.z-huecoA.x,vO.y-huecoA.y)),length(vec2(vO.z-huecoB.x,vO.y-huecoB.y))); if(dentro<.5&&radioHueco>0.&&rA<radioHueco&&abs(m.x)<.75) b.rgb=vec3(.13,.11,.16);
 gl=b.a<.97?.9:brillo;
#endif
 vec3 c=b.rgb; float L=dot(n,sun); float s=1.;
 vec3 q=vS.xyz/vS.w*.5+.5; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ float e=0.; vec2 px=vec2(1./4096.); for(int i=0;i<4;i++){ vec2 of=vec2(float(i&1)-.5,float(i>>1)-.5)*px; e+=step(q.z-.0016-.004*(1.-abs(L)),texture(sm,q.xy+of).r);} s=smoothstep(.45,.55,e/4.); }
 float l=smoothstep(.07,.10,L)*s; if(inter>.5) l=smoothstep(.18,.21,dot(n,normalize(vec3(-.55,.75,-.45)))); l=mix(l,1.,luz);
 vec3 som=mix(c*vec3(.60,.55,.74),c*c*vec3(.7,.6,.8)+c*vec3(.18,.15,.25),.35);
#ifdef PANELES
 som=c*vec3(.83,.83,.92);
#endif
 c=mix(som,c*vec3(1.03,1.01,.97),l);
 if(inter>.5) c=mix(c*vec3(.76,.73,.82),c,l), c=mix(som,b.rgb*vec3(.76,.73,.82),step(l,.5)); if(inter>.5&&l>.5) c=b.rgb;
 if(gl>0.&&luz<.5){ vec3 v=normalize(cameraPosition-vW); float h=dot(n,normalize(v+sun)); c=mix(c,vec3(1.),gl*.75*l*smoothstep(corte,corte+.004,h)); c+=gl*.05*smoothstep(.72,.74,1.-abs(dot(n,v))); }
 if(inter>.5) c*=mix(vec3(.62,.58,.80),vec3(1.),inL)*inL;
 o0=vec4(c,1.); vec3 nv=mat3(viewMatrix)*n; o1=vec4(nv.xy,vD,id); }`;
const vec3 = (v, d) => new T.Vector3(...(v || d));
export function materialToon(o = {}) {
  const d = {};
  if (o.mapa) d.MAPA = 1;
  if (o.colorVertice) d.VCOL = 1;
  if (o.paneles) d.PANELES = 1;
  if (o.viento) d.VIENTO = 1;
  const caja = o.caja || {};
  const u = {
    inL: UNIFORMES.luzInterior, inter: { value: o.interior || 0 }, sun: UNIFORMES.sol, sm: UNIFORMES.mapaSombra, sM: UNIFORMES.matrizSombra, t: UNIFORMES.t,
    col: { value: new T.Color().setStyle(o.color || '#ffffff', T.LinearSRGBColorSpace) },
    map: { value: o.mapa || null }, id: { value: o.id || nuevoId() }, luz: { value: o.luz || 0 }, brillo: { value: o.brillo || 0 }, corte: { value: o.corte || .985 },
    cajaMin: { value: vec3(caja.min, [-1, 0, -1]) }, cajaMax: { value: vec3(caja.max, [1, 2, 1]) }, centro: { value: vec3(caja.centro, [0, 1, 0]) },
    colorInterior: { value: new T.Color(caja.colorInterior || '#80787a') }, colorBajo: { value: new T.Color(caja.colorBajo || '#332b3d') },
    reflejoRect: { value: new T.Vector4(...(caja.reflejoRect || [0, 0, 0, 0])) },
    reflejoCentro: { value: new T.Vector2(...(caja.reflejoCentro || [0, 1.05])) },
    reflejoFuerza: { value: caja.reflejoFuerza ?? 1 }, reflejoEscala: { value: caja.reflejoEscala || .56 },
    radioHueco: { value: caja.radioHueco || 0 },
    huecoA: { value: new T.Vector2(...(caja.huecoA || [0, 0])) }, huecoB: { value: new T.Vector2(...(caja.huecoB || [0, 0])) },
    mS: { value: o.paneles?.reflejo || null },
    mL: { value: o.paneles?.izquierda || null }, mR: { value: o.paneles?.derecha || null },
    mF: { value: o.paneles?.frente || null }, mB: { value: o.paneles?.atras || null }, mT: { value: o.paneles?.techo || null }
  };
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: FS, uniforms: u, defines: d, side: o.frenteSolo ? T.FrontSide : T.DoubleSide });
}
const FX = `precision highp float; layout(location=0) out vec4 o0; in vec3 vN,vW,vO,vNo,vC; in vec2 vU; in float vD; in vec4 vS; uniform sampler2D aux; uniform vec2 res; uniform float t,sem,mod; uniform vec3 col;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return no(p)*.55+no(p*2.1+3.)*.3+no(p*4.3+7.)*.15;}
void main(){ float z=texture(aux,gl_FragCoord.xy/res).z; if(vD>z+.006) discard; vec2 u=vU;
#if FXK==0
 float x=(u.x-.5)*2.; float k=fb(vec2(u.x*3.+sem,u.y*1.8-t*2.3+sem*3.)); float a=(1.-abs(x)*1.05-(k-.5)*1.1*(.3+u.y))-u.y*(1.05+.35*sin(t*7.+sem*9.))+.10; a*=smoothstep(.0,.10,u.y+.05);
 if(a<0.) discard; vec3 c=a<.07?vec3(.52,.12,.10):a<.26?vec3(.96,.38,.08):a<.46?vec3(1.,.66,.12):vec3(1.,.93,.55); o0=vec4(c,.96);
#elif FXK==1
 vec2 p=(u-.5)*2.; float k=fb(p*1.6+vec2(sem,sem*2.-t*.55)); float a=1.-length(p)-(k-.5)*1.3; float b=smoothstep(.02,.05,a)*.33+smoothstep(.28,.31,a)*.25+smoothstep(.52,.55,a)*.16; o0=vec4(vec3(.80,.84,.92),b*mod);
#else
 vec3 n=normalize(vN); vec3 v=normalize(cameraPosition-vW); float f=1.-abs(dot(n,v)); float b=no(vO.xy*28.+vO.z*22.+sem); float w=smoothstep(.70,.72,b)*.55; float e=smoothstep(.87,.90,f); o0=vec4(mix(vec3(1.),vec3(.16,.10,.20),e),max(mix(.17,.62,w),e*.9)*mod);
#endif
}`;
export function efecto(tipo, o = {}) {
  const u = { aux: UNIFORMES.auxiliar, res: UNIFORMES.resolucion, t: UNIFORMES.t, sM: UNIFORMES.matrizSombra, sem: { value: o.semilla || 0 }, mod: { value: o.modulacion ?? 1 }, col: { value: new T.Color(1, 1, 1) } };
  return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: FX, uniforms: u, defines: { FXK: tipo }, transparent: true, depthTest: tipo == 2, depthWrite: tipo == 2, side: tipo == 2 ? T.FrontSide : T.DoubleSide });
}
const QV = `out vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}`;
const INK = `precision highp float; in vec2 u; layout(location=0) out vec4 o; uniform sampler2D c,a; uniform vec2 res; uniform float t,esc;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){ float fr=floor(t*8.); vec2 px=1./res; vec2 w=(vec2(no(u*vec2(60.,106.)+fr*7.),no(u*vec2(60.,106.)+fr*3.+50.))-.5)*1.6*esc*px; vec2 q=u+w; vec4 A=texture(a,q);
 float g=(.75+1.15*smoothstep(9.,1.2,A.z)); float e=0.;
 for(int k=0;k<2;k++){ float r=g*(k==0?1.:1.75)*esc; vec4 v[4]; v[0]=texture(a,q+vec2(r,0.)*px); v[1]=texture(a,q-vec2(r,0.)*px); v[2]=texture(a,q+vec2(0.,r)*px); v[3]=texture(a,q-vec2(0.,r)*px); float s=0.;
  for(int i=0;i<4;i++){ if(abs(v[i].w-A.w)>.5&&A.z<=v[i].z+.004) s=1.; else if(abs(v[i].w-A.w)>.5) s=max(s,.55); }
  float d1=abs(v[0].z+v[1].z-2.*A.z),d2=abs(v[2].z+v[3].z-2.*A.z); s=max(s,smoothstep(.030,.045,max(d1,d2)/max(A.z,.4)));
  vec3 n0=vec3(v[0].xy,sqrt(max(0.,1.-dot(v[0].xy,v[0].xy)))),n1=vec3(v[1].xy,sqrt(max(0.,1.-dot(v[1].xy,v[1].xy)))),n2=vec3(v[2].xy,sqrt(max(0.,1.-dot(v[2].xy,v[2].xy)))),n3=vec3(v[3].xy,sqrt(max(0.,1.-dot(v[3].xy,v[3].xy))));
  s=max(s,smoothstep(.40,.62,max(1.-dot(n0,n1),1.-dot(n2,n3)))*.92); e=max(e,s*(k==0?1.:.8)); }
 float lej=smoothstep(8.,30.,A.z); vec3 C=texture(c,u).rgb; if(A.w<.5) e*=.0; e*=mix(1.,.62,lej);
 C=mix(C,mix(vec3(.12,.07,.16),C*.42,lej*.6),clamp(e,0.,1.)); o=vec4(C,1.); }`;
export function crearMotor(ancho, alto, escala = 1, o = {}) {
  const R = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  R.outputColorSpace = T.LinearSRGBColorSpace; R.setPixelRatio(1); R.setSize(ancho, alto);
  (o.contenedor || document.body).append(R.domElement); R.autoClear = false;
  const w = Math.round(ancho * escala), h = Math.round(alto * escala);
  const rt = new T.WebGLRenderTarget(w, h, { count: 2 });
  rt.textures[0].type = T.UnsignedByteType; rt.textures[0].minFilter = rt.textures[0].magFilter = T.LinearFilter;
  rt.textures[1].type = T.FloatType; rt.textures[1].minFilter = rt.textures[1].magFilter = T.NearestFilter;
  const r2 = new T.WebGLRenderTarget(w, h, { depthBuffer: true });
  UNIFORMES.auxiliar.value = rt.textures[1]; UNIFORMES.resolucion.value.set(w, h);
  R.getContext().getExtension('EXT_color_buffer_float');
  const oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new T.Mesh(new T.PlaneGeometry(2, 2));
  q.frustumCulled = false;
  const qs = new T.Scene(); qs.add(q);
  const tinta = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: QV, fragmentShader: INK, depthTest: false, depthWrite: false, uniforms: { c: { value: rt.textures[0] }, a: { value: rt.textures[1] }, res: UNIFORMES.resolucion, t: UNIFORMES.t, esc: { value: escala } } });
  const copia = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { c: { value: r2.texture }, p: { value: new T.Vector2(.25 / ancho, .25 / alto) }, f: { value: 1 } }, fragmentShader: `precision highp float; in vec2 u; out vec4 o; uniform sampler2D c; uniform vec2 p; uniform float f; void main(){ vec3 k=(texture(c,u+p).rgb+texture(c,u-p).rgb+texture(c,u+vec2(p.x,-p.y)).rgb+texture(c,u+vec2(-p.x,p.y)).rgb)*.25; float g=dot(k,vec3(.3,.59,.11)); k=mix(vec3(g),k,1.10); o=vec4(k*f,1.);}` });
  function sombra(escena, o2 = {}) {
    const S = o2.tamano || 4096, destino = new T.WebGLRenderTarget(S, S, { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
    const alcance = o2.alcance || 7;
    const c = new T.OrthographicCamera(-alcance, alcance, alcance, -alcance, .1, o2.lejos || 40);
    c.position.copy(UNIFORMES.sol.value).multiplyScalar(o2.distancia || 18);
    c.lookAt(...(o2.mira || [0, .5, 0])); c.updateMatrixWorld();
    UNIFORMES.matrizSombra.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const m = new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, vertexShader: `out float d; void main(){ vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\n gl_Position=projectionMatrix*modelViewMatrix*p; d=gl_Position.z*.5+.5;}`, fragmentShader: `precision highp float; in float d; out vec4 o; void main(){o=vec4(d,0.,0.,1.);}` });
    const ocultos = [];
    escena.traverse(obj => { if (obj.userData.sinSombra && obj.visible) { obj.visible = false; ocultos.push(obj); } });
    escena.overrideMaterial = m;
    R.setRenderTarget(destino); R.setClearColor(0xffffff, 1); R.clear(); R.render(escena, c);
    escena.overrideMaterial = null; ocultos.forEach(obj => obj.visible = true);
    UNIFORMES.mapaSombra.value = destino.texture;
    return destino;
  }
  function pinta(escena, efectos, camara, fundido = 1) {
    R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); R.render(escena, camara);
    q.material = tinta; R.setRenderTarget(r2); R.clear(); R.render(qs, oc);
    if (efectos) R.render(efectos, camara);
    q.material = copia; copia.uniforms.f.value = fundido;
    R.setRenderTarget(null); R.render(qs, oc); R.getContext().finish();
  }
  return { renderizador: R, sombra, pinta };
}
export function prepararGeometria(g) {
  const n = g.attributes.position.count;
  if (!g.attributes.vcol) g.setAttribute('vcol', new T.BufferAttribute(new Float32Array(n * 3), 3));
  return g;
}
export async function cargarMallas(urlJson = 'mallas.json', urlBin = 'mallas.bin') {
  const J = await (await fetch(urlJson)).json(), B = await (await fetch(urlBin)).arrayBuffer(), o = {};
  for (const d of J) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(B, d.p, d.v * 3), 3));
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(B, d.m, d.v * 3), 3, true));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(d.v * 2), 2));
    if (d.c != null) g.setAttribute('vcol', new T.BufferAttribute(new Uint8Array(B, d.c, d.v * 3), 3, true));
    g.setIndex(new T.BufferAttribute(new Uint32Array(B, d.i, d.t * 3), 1));
    o[d.n] = prepararGeometria(g);
  }
  return o;
}
export function texturaCanvas(w, h, dibujar, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round';
  dibujar(x, w, h);
  const t = new T.CanvasTexture(c);
  t.anisotropy = o.anisotropia ?? 8; t.colorSpace = o.espacioColor ?? T.NoColorSpace;
  if (o.repetir) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter;
  return t;
}
export function crearEntorno(o = {}) {
  return {
    suelo: { ancho: 3, profundidad: 10, x: -.52, z: 5.2, ...(o.suelo || {}) },
    muros: o.muros || [],
    vehiculos: o.vehiculos || [],
    arboles: o.arboles || [],
    banderas: o.banderas || [],
    personas: o.personas || [],
    objetos: o.objetos || []
  };
}
