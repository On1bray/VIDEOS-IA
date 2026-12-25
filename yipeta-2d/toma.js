import {T,motor} from './motor.js'; import {construir,anima,G} from './escena.js'; import {E} from './entorno.js';
G.E=E; G.humoK=t=>t>57?Math.min(1,(t-57)/2):.25; G.fuegoK=t=>t<56?1:Math.max(.35,1-(t-56)/3);
{const d=new URLSearchParams(location.search).get('den');if(d)G.den=d==='1';}
const q=new URLSearchParams(location.search),W=+q.get('w')||1080,H=W*16/9,M=motor(W,H,+q.get('e')||1.5); const {S,F}=await construir(); M.sombra(S);
let R=null; try{R=await(await fetch('camara.json')).json()}catch(e){}
const cam=new T.PerspectiveCamera(45,9/16,.04,200);
window.libre=(p,m,f,t=1)=>{cam.fov=f;cam.updateProjectionMatrix();cam.position.set(...p);cam.up.set(0,1,0);cam.lookAt(...m);cam.updateMatrixWorld();anima(t,cam);M.pinta(S,F,cam);return document.querySelector('canvas').toDataURL('image/jpeg',.94)};
window.cuadro=n=>{const t=n/30,c=R.c[n];cam.fov=R.fov;cam.updateProjectionMatrix();cam.position.set(c[0],c[1],c[2]);cam.quaternion.set(c[3],c[4],c[5],c[6]);cam.updateMatrixWorld();anima(t,cam);if(window.extra)window.extra(t,cam,G,T);M.pinta(S,F,cam,n>2054?Math.max(0,(2068-n)/14):1);return document.querySelector('canvas').toDataURL('image/jpeg',.95)};
window.listo=1;
