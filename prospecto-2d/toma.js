// Monta cada cuadro: escenario fijo + muñecos con poses clave + bocas sincronizadas
const D=await(await fetch('datos.json')).json();await Promise.all(['30px Lilita','800 30px Mont','600 30px Mont','italic 800 30px Mont','30px Kaushan'].map(q=>document.fonts.load(q,'Aú')));
const W=1080,H=1920,FIN=4037,cv=document.querySelector('canvas');cv.width=W;cv.height=H;const c0=cv.getContext('2d');usa(c0);telas();
const lam=(X0,w,f,e=1.15)=>{const c=document.createElement('canvas');c.width=w*e;c.height=H*e;usa(c.getContext('2d'));x.scale(e,e);x.translate(-X0,0);f();const b=document.createElement('canvas');b.width=c.width;b.height=c.height;const y=b.getContext('2d');y.filter=`blur(${1.5*e}px)`;y.drawImage(c,0,0);y.filter='none';y.globalAlpha=.42;y.drawImage(c,0,0);usa(c0);return{c:b,X0,w}};
const FO={},DEF={G:[-60,2060,setG],L:[-260,1500,setL],P:[-20,1140,setP],C:[-260,1720,setC],T:[-20,1500,setT],B:[-20,1140,setB]},fondo=k=>FO[k]||(FO[k]=lam(...DEF[k]));
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mx=(a,b,t)=>a+(b-a)*t,suave=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
const en=(t,n,s)=>{let i=0;while(i+1<t.length&&t[i+1][0]<=n)i++;if(i+1>=t.length)return[...t[i].slice(1),0,0];const A=t[i],B=t[i+1],u=(n-A[0])/(B[0]-A[0]),v=s?suave(u):u;return[...A.slice(1).map((a,k)=>mx(a,B[k+1],v)),B[1]-A[1],B[2]-A[2]]};
// pasos dados hasta n (en largos de cuerpo) para que los pies no patinen
const pasos=(t,n)=>{let d=0;for(let i=0;i+1<t.length;i++){const A=t[i],B=t[i+1];if(n<=A[0])break;const u=Math.min(1,(n-A[0])/(B[0]-A[0])),es=Math.abs(B[3]-A[3])>.6?0:Math.abs(B[3]-A[3])/((A[3]+B[3])/2)*900;d+=u*Math.max(es,Math.hypot(B[1]-A[1],(B[2]-A[2])*1.5)/((A[3]+B[3])/2))}return d};
const NUM=['t','c','h','pa','pf','la','lf','al','ce'],DIS=['ma','mf','fd','ca','r','leg'];
const mezcla=(p,q,u)=>{if(u<=0)return{...p};if(u>=1)return{...q};const e=suave(u),o={};for(const k of NUM)o[k]=mx(p[k],q[k],e);for(const k of DIS)o[k]=(u<.45?p:q)[k];for(const k of['a','f'])o[k]=[mx(p[k][0],q[k][0],e),mx(p[k][1],q[k][1],e)];return o};
const PZ=q=>POSE[q]||POSE.quieto;
const secu=(E,n)=>{let i=0;while(i+1<E.length&&E[i+1][0]<=n)i++;if(!i)return{...PZ(E[0][1])};const b=E[i][4]||8,q=PZ(E[i][1]);if(E[i-1][1]=='FL'||E[i-1][1]=='FF')return{...q};let p=PZ(E[i-1][1]);const b1=E[i-1][4]||8;if(i>1&&E[i][0]-E[i-1][0]<b1)p=mezcla(PZ(E[i-2][1]),p,(E[i][0]-E[i-1][0])/b1);return mezcla(p,q,(n-E[i][0]+1)/b)};
const habla=(id,n)=>{const q=Math.floor(n/3)*3;let m=0;for(let i=q;i<q+3;i++)m=Math.max(m,D.b[id]?.[cl(i,1,FIN)]||0);return m};
const callado=(id,n)=>{for(let i=n-7;i<=n+7;i++)if((D.b[id]?.[cl(i,1,FIN)]||0)>.1)return false;return true};
const reb=u=>u<=0?0:u>=1?1:1+2.2*(u-1)**3+1.2*(u-1)**2;
const titulo=(a,X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);TX(a,0,0,132,'#fff','#0d0a12',34);TX(a,0,0,132,'#fff','#e0202f',18);TX(a,0,0,132,degr(0,-60,0,54,'#fff6b0','#ffd21f','#ff9d12'));x.restore()};
const gota=(X,Y,r,g,a)=>{x.save();x.globalAlpha=a;x.translate(X,Y);x.rotate(g);x.scale(r,r);C([[0,-1.3],[.55,-.1],[.5,.55],[0,.85],[-.5,.55],[-.55,-.1]],'#8fd6ff',NE,.14);C([[-.22,.0],[-.28,.35],[-.05,.55]],null,'#fff',.14,false);x.restore()};
const PAR={T:47,H:11,B:73,C:29,D:61},parpa=(id,n)=>(n+PAR[id])%{T:101,H:113,B:131,C:89,D:97}[id]<5?1:0;
const cara=(id,n,p,extra={})=>{const op=habla(id,n),ho=callado(id,n),q3=Math.floor(n/3),se=(q3*7+id.charCodeAt(0)*3)%5;let bo=op<.10?0:op<.30?1:op<.55?2:se==0?4:se==1?2:3;if(ho)bo=extra.esf?(Math.floor(n/14)%3?1:6):p&&p.ce>.45?6:0;const ve=Math.floor((n+id.charCodeAt(0)*17)/47)%4==3;return{b:bo,op:ho?0:op*.9,al:(p?p.al:0)+(ho?0:op*4),ce:extra.esf&&ho?-.4:(p?p.ce:0),parp:parpa(id,n),mira:ve?-2:4,...extra}};
const vaiven=(A,n,k)=>{const v=(j)=>{const a=en(A.t,j),b=en(A.t,j-1);return(a[0]-b[0])/(a[2]||1)};let q=0;for(let i=0;i<8;i++)q+=v(Math.max(A.t[0][0]+1,n-i))*(1-i/8);return cl(-q*.012,-.5,.5)+Math.sin(n*.11+k)*.03};
function actor(id0,A,n,o,pos){const id=id0[0],[X,Y,s,dx,dy]=en(A.t,n);let mi=1,es=0,cur=A.e[0],i0=0;A.e.forEach((e,i)=>{if(e[0]<=n){cur=e;i0=i;if(e[2])mi=e[2];if(e[3]!==undefined)es=e[3]}});
 const va=vaiven(A,n,id.charCodeAt(0));x.save();
 if(cur[1]=='FL'||cur[1]=='FF'){let u=D.u[id][n];const t0=n-cur[0];if(t0<10&&n<300&&i0)u=mx(cur[1]=='FL'?.95:.75,u,suave(t0/10));const tr=Math.sin(n*1.9)*.006*(u>.25?1:.4);u=cl(u+tr,0,1);
  x.translate(X,Y);x.scale(mi*s,s);const c=cara(id,n,null,{esf:1,m:mi,va:va+Math.sin(n*.09)*.05}),f=A.fl||{};
  const cb=Math.sin(n*.07+id.charCodeAt(0))*2+(c.op?-6:0);
  if(cur[1]=='FL')flexL(id,{...f,u,cb:(f.cb??34)+cb},c);else flexF(id,{...f,u,cb},c);
  x.restore();pos[id]={X:X+(cur[1]=='FL'?mi*s*130:0),Y:Y-s*(cur[1]=='FL'?170+150*u:160+128*u),u:s*100,fl:1};return}
 let p=secu(A.e,n);const corre=p.leg,p1=en(A.t,n-4),p2=en(A.t,n+4),vx=(p2[0]-p1[0])/8/s,vy=(p2[1]-p1[1])/8/s*1.5,vs=Math.abs(p2[2]-p1[2])/s*110,FJ=['levanta','manosPiso','rodilla','estocada','estocada2','recoge','recoge2','salto','cae','baja1','jBajo','jAlto'],fijo=FJ.includes(cur[1]),ra=i0&&FJ.includes(A.e[i0-1][1])?cl((n-cur[0]+1)/9,0,1):1;
 const am0=ra*(corre?1:fijo||A.salta?0:cl((Math.max(Math.hypot(vx,vy),vs)-.9)/1.6,0,1));
 if(am0>0){const fase=corre?n/(corre=='corre'?13:14)*2*Math.PI:pasos(A.t,n)/170*Math.PI,S=Math.sin(fase),K=Math.cos(fase),lat=corre=='corre'?1:corre=='correF'?0:Math.min(1,Math.abs(vx)/(Math.abs(vy)+vs+1e-3)),fr=es||lat<.6,atr=!fr&&Math.sign(vx)!=mi?-1:1,am=(fr?14:88*Math.max(.5,lat))*(corre?1.25:1),lv=(fr?52:36)*(corre?1.8:1),w={};
  if(fr){w.pa=8;w.pf=-8}else if(corre){w.pa=40;w.pf=-60}else{w.pa=52;w.pf=-52}
  w.pa+=am*S*atr;w.pf-=am*S*atr;w.la=Math.max(0,K*atr)*lv;w.lf=Math.max(0,-K*atr)*lv;w.h=(corre?p.h:4)+(fr?5:12)*Math.abs(S);for(const k in w)p[k]=mx(p[k],w[k],am0);if(fr&&am0>.15)p.rec=1;
  const li=q=>Math.abs(q[0])<20&&Math.abs(q[1])<12,mz=(q,v)=>[mx(q[0],v[0],am0),mx(q[1],v[1],am0)];if(corre=='corre'){p.a=[-20-60*S,40-40*S];p.f=[30+60*S,110+30*S]}else if(corre){p.a=[-28,-46+46*S];p.f=[28,46+46*S];if(es){p.a=[-30,-60+60*S];p.f=[30,60+60*S]}}
  else{if(li(p.a))p.a=mz(p.a,[(es?-10:-6)-(fr?5:26)*S*atr,(es?0:6)-(fr?14:24)*S*atr]);if(li(p.f))p.f=mz(p.f,[(es?10:8)+(fr?5:26)*S*atr,(es?0:12)+(es?-1:1)*(fr?14:24)*S*atr])}
  if(!corre)p.t+=fr?0:3*am0}
 if(A.salta&&['abierto','cerrado','abiertoP'].includes(cur[1])){const k=(n-cur[0])/8;if(k<1)p.h-=26*Math.sin(Math.PI*cl(k,0,1))}
 const ho=callado(id,n),frr=Math.floor(n/45);if(!ho){const v=k=>[0,2,-1,1,-2][(k*3+id.charCodeAt(0))%5];p.c+=mx(v(frr-1),v(frr),suave((n-frr*45)/8))+Math.sin(n*.42)*1.3*habla(id,n)}
 p.h+=Math.sin(n*.08+id.charCodeAt(0))*1.6;
 const ob={};if(A.o)for(const k in A.o)if(!(A.od&&n<A.od)&&!(A.oh&&n>=A.oh))ob[k]=A.o[k];
 x.translate(X,Y+s*36);x.scale(mi*s,s);x.translate(0,-(PL*2+46)+p.h);gente(id,{...p,v:es,sa:-1,sf:1},{...cara(id,n,p),m:mi,va,obj:ob});x.restore();
 const an=(p.t+p.c*.4)*Math.PI/180;pos[id]={X:X+mi*s*Math.sin(an)*430,Y:Y+s*(36-(PL*2+46)+p.h-Math.cos(an)*430),u:s*100}}
// los tres de los pufs
function pufs(n){const w=Math.sin(n*.12);pufA(560,1500,1.30);
 x.save();x.translate(330,1500);x.scale(.92,.92);pufA(20,40,1.75);x.save();x.translate(-20,-60);x.rotate(-.42);gente('C',po({a:[-30,44],f:[118,-128+w*3],mf:'palma',fd:2,ma:'suelta',c:-6,h:240,pa:260,pf:300}),{...cara('C',n,null,{parp:1}),m:1,va:0,sinSombra:1});x.restore();x.restore();
 x.save();x.translate(975,1690);x.scale(-1,1);x.scale(1.02,1.02);x.translate(0,-230);gente('B',po({a:[30,70],f:[36,60+w*2],c:-3+w,h:190,pa:120,pf:150}),{...cara('B',n,null,{b:Math.floor(n/12)%3?5:0}),m:-1,va:0});x.restore();
 x.save();x.translate(690,1470);x.rotate(.30);x.scale(-.9,.9);gente('D',po({a:[-20,80],f:[96,-150],mf:'palma',fd:2,c:4+w,h:240,pa:240,pf:280}),{...cara('D',n,null,{b:5}),m:-1,va:0,sinSombra:1});x.restore();
 pufA(270,1745,1.72);pufA(690,1775,1.62);x.save();x.translate(850,1610);x.rotate(.3);zapN('D',[0,0]);x.restore()}
window.cuadro=n=>{usa(c0);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,W,H);
 const t=TOMAS.find(q=>n<=q[1]),[a,b,l,cam,Q,o]=t,[ox,oy,z]=en(cam,n,1),B=fondo(l);x.setTransform(z,0,0,z,-ox*z,-oy*z);x.imageSmoothingQuality='high';x.drawImage(B.c,B.X0,0,B.w,H);const M=x.getTransform(),pos={};
 for(const q of o.lad||[])ladrillo(...q);
 if(o.pufC)pufA(1410,1300,.92);
 const vis=id=>{const v=o.vis?.[id];if(!v)return true;for(let i=0;i<v.length;i+=2)if(n>=v[i]&&n<=v[i+1])return true;return false};
 const E=Object.keys(Q).filter(vis).map(id=>[en(Q[id].t,n)[1],()=>{if(id=='C2'||id=='D2'){const c=id=='C2',[X,Y]=en(Q[id].t,n);pufA(X+(c?20:-10),Y-40,.86);x.save();x.translate(X,Y-150);x.rotate(c?-.35:.25);x.scale(c?.40:-.40,.40);gente(id[0],po({a:[-20,70],f:[40,-60],fd:1,h:240,pa:250,pf:290}),{...cara(id[0],n,null),m:c?1:-1,va:0,sinSombra:1});x.restore();pufA(X-(c?30:-40),Y+44,.84);return}actor(id,Q[id],n,o,pos)}]);
 for(const[X,Y,k,d]of o.gl||[])if(!d||n>=d)E.push([Y,()=>guanteA([X,Y-40*k],.05,k)]);
 for(const[X,Y,i,j]of o.bol||[])if(n>=i&&n<=j)E.push([Y,()=>bola([X,Y-14],15)]);
 if(l=='C')E.push([1530,()=>maceta(1180,1530,1.15,31)]);if(l=='L'&&o.fr)E.push([1020,()=>maceta(170,1020,.95,12)]);
 E.sort((p,q)=>p[0]-q[0]).forEach(e=>{x.setTransform(M);x.globalAlpha=1;e[1]()});x.setTransform(M);
 if(o.pufs)pufs(n);
 if(o.vuela&&n>=o.vuela[0]){const[i,j,X0,Y0,X1,Y1,alt]=o.vuela,u=(n-i)/34;if(u<=1){bola([mx(X0,X1,u),mx(Y0,Y1,u)-Math.sin(u*Math.PI)*alt],20*(1-.35*u))}}
 if(l=='P')poste(70,1700);if(l=='C')maceta(1180+(o.pufC?0:0),1890,1.9,31);
 // sudor del esfuerzo
 for(const id in pos){const p=pos[id];if(!p.fl||n<130)continue;for(let i=0;i<3;i++){const q=((n+i*17+(id=='H'?9:0))%51)/51,k=i%2?-1:1,r=p.u;gota(p.X+k*r*(1.0+.9*q),p.Y-r*(.7+.9*q-1.9*q*q),r*.15,k*(-.7+1.3*q),Math.min(1,(1-q)*3))}}
 x.setTransform(1,0,0,1,0,0);{const v=x.createRadialGradient(540,900,760,540,960,1320);v.addColorStop(0,'#1a080000');v.addColorStop(1,'#1a08005a');x.fillStyle=v;x.fillRect(0,0,W,H)}
 for(const[p,,i,j]of TIT)if(n>=i&&n<=j){const u=reb((n-i)/8);if(u>.02)titulo(p,540,1690,u)}
 return cv.toDataURL('image/jpeg',.95)};window.listoYa=true;
