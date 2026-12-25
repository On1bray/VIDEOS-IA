// cuadro(n): n = 1..2106 igual que el original
let DAT;const BG={};
const lienzo=(f)=>{const c=document.createElement('canvas');c.width=W*ES;c.height=H*ES;const o=x;usa(c.getContext('2d'));x.scale(ES,ES);f();usa(o);return c};
const W=1464,H=1436;let ES=1;
const orden={G:0,R:0,F:1,D:3,P:2,H:4,M:5,A:6};
// decide de frente / perfil / espalda por tramos, sin cambios de menos de 10 cuadros
function modos(){const C=[1,757,1066,1288,1364,1708,1764,2000];for(const q of'MHAPDFRG')for(let s=0;s<7;s++){const D=[];for(let n=C[s];n<C[s+1];n++)for(const d of DAT.c[n])if(d.q==q){d.n=n;D.push(d)}if(!D.length)continue;
 const L=(f,put)=>{let r=[];for(const d of D){const v=f(d),u=r[r.length-1];if(u&&u.v==v)u.d.push(d);else r.push({v,d:[d]})}for(;;){if(r.length<2)break;let i=0;r.forEach((a,j)=>{if(a.d.length<r[i].d.length)i=j});if(r[i].d.length>=10)break;const a=r[i-1],b=r[i+1],t=!a?b:!b?a:a.d.length>=b.d.length?a:b;r[i].v=t.v;const m=[];for(const a of r){const u=m[m.length-1];if(u&&u.v==a.v)u.d=u.d.concat(a.d);else m.push(a)}r=m}for(const a of r)for(const d of a.d)put(d,a.v)};
 const U=UMB[q]||.86;L(d=>(d.b>.55||q=='F'?'E':Math.abs(d.f)>=U?'P':'F')+(d.f<0?'-':'+'),(d,v)=>{d.mc=v[0];d.ms=v[1]=='-'?-1:1});
 L(d=>{const a=d.k[0],b=d.k[1];if(q=='F')return'E';const z=a&&b?cl((a[0]-b[0])/(1.72*ROP[q].w*d.s),-1,1):0;return(d.b>.5&&z<.25)||z<-.38?'E':Math.abs(z)<.38?'L':'F'},(d,v)=>{d.mb=v})}}
const listo=(async()=>{const q=new URLSearchParams(location.search);ES=+(q.get('e')||1);await Promise.all(['30px Lilita','800 30px Mont','600 30px Mont','30px Kaushan','30px Rocker'].map(q=>document.fonts.load(q,'Aú')));DAT=await(await fetch('datos.json')).json();modos();
 const cv=document.querySelector('canvas');cv.width=W*ES;cv.height=H*ES;usa(cv.getContext('2d'));
 BG.A0=lienzo(()=>fondoA1(false));BG.A1=lienzo(()=>fondoA1(true));BG.A2=lienzo(fondoA2);BG.AF=lienzo(frenteA);BG.AB=lienzo(bancoFrente);BG.B1=lienzo(fondoB);BG.B2=lienzo(sillasB);BG.B3=lienzo(frenteB);BG.C1=lienzo(fondoC);BG.C2=lienzo(mesaC);BG.C3=lienzo(frenteC);window.listoYa=1})().catch(e=>console.error('FALLO '+(e&&(e.message||e))+' '+(e&&e.stack)));
const pon=c=>x.drawImage(c,0,0,W,H);
const sombra=(d,al=.22)=>{const a=d.k[10],b=d.k[11];if(!a||!b||a[2]+b[2]<.6)return;x.globalAlpha=al;EL((a[0]+b[0])/2,Math.max(a[1],b[1])+34*d.s,Math.abs(a[0]-b[0])/2+70*d.s,20*d.s,'#3a1c10',null,0);x.globalAlpha=1};
const sudor=(d,n)=>{for(let i=0;i<5;i++){const t=((n*1.0+i*7)%26)/26,s=i%2?1:-1,X=d.h[0]+s*(70+t*70+i*5)*d.s,Y=d.h[1]+(-60-90*t+190*t*t)*d.s;x.globalAlpha=1-t*t;x.save();x.translate(X,Y);x.rotate(s*(1.1-1.6*t));x.scale(d.s,d.s);P('M0 -13C9 0 9 11 0 11C-9 11 -9 0 0 -13Z','#8fd4f5',TI,3);x.restore()}x.globalAlpha=1};
const tramo=(n,T,V)=>{let i=0;while(i<T.length-2&&n>T[i+1])i++;const u=cl((n-T[i])/(T[i+1]-T[i]),0,1);return V[i]+(V[i+1]-V[i])*u};
const mueve=(d,dx)=>({...d,h:[d.h[0]+dx,d.h[1]],k:d.k.map(p=>p&&[p[0]+dx,p[1],p[2]])});
// M entra y sale por la derecha: el cuerpo se arrastra fuera del cuadro
function entradaM(n,c){if(n>=757&&n<796){const o=mueve(DAT.c[796].find(d=>d.q=='M'),tramo(n,[757,780,786,789,792,796],[380,330,190,122,78,0])),T=[757,763,770,778,785,790,796],w=DAT.c[796].find(d=>d.q=='M').k;o.k[5]=[tramo(n,T,[1215,1230,1282,1258,1180,1130,w[5][0]]),tramo(n,T,[320,330,368,398,424,436,w[5][1]]),1];o.k[3]=[tramo(n,T,[1480,1490,1510,1500,1430,1370,w[3][0]]),tramo(n,T,[400,406,432,452,464,470,w[3][1]]),1];return c.filter(d=>d.q!='M').concat(o)}
 if(n>=818&&n<842){let f=n;while(!DAT.c[f].some(d=>d.q=='M'))f--;return c.filter(d=>d.q!='M').concat(mueve(DAT.c[f].find(d=>d.q=='M'),tramo(n,[818,822,826,829,832,835,838,842],[0,40,75,105,190,300,420,600])))}
 const de=(f,q)=>DAT.c[f].find(d=>d.q==q),sin=(...q)=>c.filter(d=>!q.includes(d.q));
 if(n>=944&&n<976){let r=c;const h=de(943,'H');if(h){r=r.filter(d=>d.q!='H').concat(mueve(h,tramo(n,[943,949,955,961,967,975],[0,25,45,60,110,330])))}if(n<955)r=r.filter(d=>d.q!='P').concat(mueve(de(955,'P'),tramo(n,[944,949,955],[260,95,0])));return r}
 if(n>=1009&&n<1066)return c.map(d=>d.q=='P'?{...d,mc:'E',mb:'E'}:d);
 if(n>=1726&&n<1764)return sin('M').concat(mueve(de(1725,'M'),tramo(n,[1725,1730,1735,1740,1746],[0,-60,-160,-330,-600])));
 if(n>=1288&&n<1314)return c.map(d=>{if(d.q!='M')return d;const o=mueve(d,tramo(n,[1288,1294,1299,1302,1305,1309,1314],[500,400,200,115,55,35,0]));o.k[4]=d.k[4];o.k[5]=d.k[5];return o});
 if(n>=1336&&n<1364){const M=c.find(d=>d.q=='M');return c.map(d=>d.q=='P'?mueve(d,tramo(n,[1340,1344,1350,1364],[0,20,200,400])):d.q=='H'&&M?mueve(d,(M.h[0]+38-d.h[0])*tramo(n,[1338,1348,1364],[0,1,1])):d)}
 return c}
window.cuadro=n0=>{const n=Math.min(n0,1999),t=n0/30;x.setTransform(ES,0,0,ES,0,0);const c=entradaM(n,DAT.c[n].slice()).map(d=>d.q=='A'&&!((n>=757&&n<1066)||(n>=1288&&n<1364))?{...d,b:1,mc:'E',mb:'E'}:d).sort((a,b)=>orden[a.q]-orden[b.q]),esB=(n>=757&&n<1066)||(n>=1288&&n<1364),esC=n>=1708&&n<1764,B=DAT.m;
 const pj=(f)=>c.filter(f).forEach(d=>persona(d,n0,B));
 if(esB){pon(BG.B1);arbolLuz(t);
  pj(d=>d.q=='D');pj(d=>d.q=='H');pon(BG.B2);const izqH=c.find(d=>d.q=='H');if(izqH&&n<960)pj(d=>d.q=='H');
  pj(d=>d.q=='P'&&!(n>1330&&n<1364));if(n>1330&&n<1364)pj(d=>d.q=='P');pj(d=>d.q=='M');pj(d=>d.q=='A');pon(BG.B3)}
 else if(esC){pon(BG.C1);pj(d=>d.q=='D');pon(BG.C2);c.filter(d=>d.q!='D').forEach(d=>sombra(d));pj(d=>d.q=='H');pj(d=>d.q=='M');pon(BG.C3)}
 else{pon(n<292?BG.A0:BG.A1);const atr=d=>d.q=='F'||d.q=='R'||d.q=='G'||(d.q=='P'&&(n<300||n>1300));
  c.filter(d=>atr(d)&&(d.q!='R'||n<600)&&d.q!='F').forEach(d=>sombra(d));pj(atr);pon(BG.A2);if(n<262)banco(905,690,64,300);
  c.filter(d=>'MHP'.includes(d.q)&&!atr(d)).forEach(d=>sombra(d));
  pj(d=>d.q=='P'&&!atr(d)&&n<1000);if(n>=1696&&n<1708){pj(d=>d.q=='M');pj(d=>d.q=='H')}else{pj(d=>d.q=='H');pj(d=>d.q=='M')}pj(d=>d.q=='P'&&!atr(d)&&n>=1000);pon(BG.AB);pj(d=>d.q=='A');pon(BG.AF);
  const M=c.find(d=>d.q=='M');if(M&&((n>425&&n<510)||(n>590&&n<650)||(n>1640&&n<1700)))sudor(M,n)}
 if(n0>2040){x.globalAlpha=cl((n0-2040)/50,0,1);x.fillStyle='#000';x.fillRect(0,0,W,H);x.globalAlpha=1}
 return document.querySelector('canvas').toDataURL('image/jpeg',.94)};
