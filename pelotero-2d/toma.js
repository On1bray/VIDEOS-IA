// Monta cada cuadro: camara medida + escenario pintado + personajes + chistes
const D=await(await fetch('datos.json')).json();await Promise.all(['30px Lilita','800 30px Mont','600 30px Mont','italic 800 30px Mont','30px Kaushan'].map(q=>document.fonts.load(q,'Aú')));
const W=1080,H=1920,K=1.5,cv=document.querySelector('canvas');cv.width=W;cv.height=H;const c0=cv.getContext('2d');
const lam=(X0,Y0,w,h,e,f)=>{const c=document.createElement('canvas');c.width=w*e;c.height=h*e;usa(c.getContext('2d'));x.scale(e,e);x.translate(-X0,-Y0);f();const b=document.createElement('canvas');b.width=c.width;b.height=c.height;const y=b.getContext('2d');y.filter=`blur(${1.35*e}px)`;y.drawImage(c,0,0);y.filter='none';y.globalAlpha=.30;y.drawImage(c,0,0);usa(c0);return{c:b,X0,Y0,w,h}};
const frenteAncho=()=>{const p=new Path2D('M-100 1500L250 1424L613 1356L890 1310L1500 1140V2000H-100Z');pasto(p,-60,1150,1460,1900,33,['#1f6a34','#0f4522','#3a9a4a'],3600);PO([[-100,1480],[250,1404],[613,1336],[890,1290],[1500,1120],[1500,1142],[890,1314],[613,1360],[250,1428],[-100,1506]],degr(0,1290,0,1500,'#6f9cc4','#4b6fa6'),TI,2.4);for(const a of[[[455,1395],[620,1366],[770,1440],[560,1476]],[[600,1500],[800,1456],[1010,1560],[760,1640]]])PO(a,'#b9bfd8',TI,2.4);foco(1180,1212,1.4)};
const colAncha=()=>{F(1152,-60,96,860,degr(1152,0,1248,0,'#7f8fe0','#d6dcff','#8c98e6'));for(let i=1;i<9;i++)L([[1152+i*10.6,-60],[1152+i*10.6,770]],'#5f6cc4',2);L([[1152,-60],[1152,800]],TI,2.4);L([[1248,-60],[1248,800]],TI,2.4);R(1140,770,120,22,'#c3caf6',TI,2.4);R(1132,790,136,24,'#a3aeea',TI,2.4)};
const FO={};const fondo=k=>FO[k]||(FO[k]=k=='A'?lam(-130,-60,1500,1760,1.5,()=>{sala()}):k=='W'?lam(-130,-60,1500,1760,1.5,()=>{sala();colAncha();frenteAncho()}):k=='B'?lam(-420,-60,1500,1440,1.5,()=>patio(1)):lam(-60,-190,1080,1560,3.1,()=>{x.save();x.transform(.673,.049,-.049,.673,236.104,-58.218);x.translate(501,-7);x.scale(.652,.652);patio(2);x.restore();izqPatio();PO([[300,588],[338,584],[346,596],[306,601]],'#191722',LN,1.6);guante(356,626,.86)}));
const pinf=k=>{const f=fondo(k);x.drawImage(f.c,f.X0,f.Y0,f.w,f.h)};
const M=a=>new DOMMatrix([a[0],a[3],a[1],a[4],a[2],a[5]]);const toma=n=>D.s.find(s=>n>=s[0]&&n<=s[1])[2];
// ---- chistes dibujados
const reb=u=>u<=0?0:u>=1?1:1+2.2*(u-1)**3+1.2*(u-1)**2;
const TIT=[['¡14 AÑOS','Y MEDIO!',125,190],['¡14 AÑOS','Y MEDIO!',416,446],['¡10 MILLONES!','',528,590],['¡4 MILLONES!','',1815,1860],['¡14 AÑOS','Y MEDIO!',2500,2556]];
const titulo=(a,b,X,Y,s,g)=>{x.save();x.translate(X,Y);x.rotate(g);x.scale(s,s);const f=(t,y,z)=>{TX(t,0,y,z,'#fff','#0d0a12',34);TX(t,0,y,z,'#fff','#e0202f',18);TX(t,0,y,z,degr(0,y-z*.45,0,y+z*.4,'#fff6b0','#ffd21f','#ff9d12'))};if(b){f(a,-62,112);f(b,56,112)}else f(a,0,126);x.restore()};
const gota=(X,Y,r,g,a)=>{x.save();x.globalAlpha=a;x.translate(X,Y);x.rotate(g);x.scale(r,r);C([[0,-1.3],[.55,-.1],[.5,.55],[0,.85],[-.5,.55],[-.55,-.1]],'#8fd6ff',TI,.14);C([[-.22,.0],[-.28,.35],[-.05,.55]],null,'#fff',.14,false);x.restore()};
const olor=(X,Y,r,n,a)=>{x.save();x.globalAlpha=a;x.translate(X,Y);const A=[];for(let i=0;i<=8;i++)A.push([Math.sin(i*1.05+n*.16)*r*.20,-i*r*.17]);C(A,null,TI,r*.20,false);C(A,null,'#8fdc3c',r*.12,false);C(A.slice(3),null,'#d6ff8a',r*.04,false);x.restore()};
const parp=n=>{const k=(n+37)%104;return k<4||(k>9&&k<12&&n%3==0)?1:0};
const gesto=(id,n,s,d)=>{const k=d.k,E=k[s>0?2:3],Q=k[s>0?4:5],arr=Q[1]<E[1]-.05*d.u,lej=Math.abs(Q[0]-(k[0][0]+k[1][0])/2)>.75*d.u;if(id=='L'&&n<109)return'punta';if(id=='S'&&n>=109&&n<=938)return s<0?'puno':'suelta';if(id=='N'&&n<940)return'puno';if(id=='P'&&n>=1375&&n<1720)return'abierta';if(id=='P'&&n>=1950&&n<2075)return'abierta';return arr||lej?'abierta':'suelta'};
// vista de cabeza por toma: lado y espalda sin parpadeos
const VI={};for(const[a,b]of D.s)for(const q of'PSLN'){const N=[];for(let n=a;n<=b;n++)if(D.c[n][q])N.push(n);if(!N.length)continue;const med=(f,h,w)=>{let s=null;return N.map((n,i)=>{let v=0,k=0;for(let j=Math.max(0,i-w);j<=Math.min(N.length-1,i+w);j++){v+=f(D.c[N[j]][q]);k++}v/=k;if(s===null)s=v>=0?1:-1;else if(v>h)s=1;else if(v<-h)s=-1;return s})};const L=med(d=>Math.sin(d.y),.16,8),B=med(d=>-Math.cos(d.y)-.34,.12,9);
 const PF=med(d=>Math.abs(Math.sin(d.y))-.80,.06,7),v=N.map((n,i)=>B[i]>0?2:PF[i]>0?1:0);for(const mn of[6,12]){let i=0;while(i<v.length){let j=i;while(j<v.length&&v[j]==v[i])j++;if(j-i<mn&&v.length>mn){const w=i>0?v[i-1]:v[j];for(let k=i;k<j;k++)v[k]=w}i=j}}N.forEach((n,i)=>VI[q+n]=[L[i],v[i]])}
const cabeza2=(id,p,u,d,e,m,n)=>{const[l,at]=VI[id+m]||[1,0],op=n>2859?0:D.b[id][m]||0,s=Math.sin(d.y),i6=(n*7+id.charCodeAt(0)*13),risa={N:[[297,340],[850,900],[2010,2060]],P:[[2090,2130]],S:[],L:[]}[id].some(([a,b])=>m>=a&&m<=b);let b=op<.10?(risa?5:0):op<.32?1:op<.62?2:(Math.floor(n/5)*7+id.charCodeAt(0))%4==0?4:3;const r=u*.315,g=(Math.max(-.12,Math.min(.62,(d.p-.10)*.75))+0)+op*.02*Math.sin(n*.6);
 pintaCabeza(id,p[0]+l*u*.02,p[1]-u*.045,r,{m:l,v:at,d:Math.max(-9,Math.min(7,(Math.abs(s)-.62)*18)),op,al:op*5+(risa?3:0),b,g,parp:parp(n+id.charCodeAt(0)*31),mira:2.5,abre:1+.12*op})};
window.cuadro=n=>{usa(c0);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle='#0b0a1a';x.fillRect(0,0,W,H);
 const FIN=2859,m=Math.min(n,FIN),t=toma(m),z=n>FIN?1+.06*(n-FIN)/122:1;
 const cam=new DOMMatrix([z,0,0,z,W/2*(1-z),900*(1-z)]).multiply(new DOMMatrix([K,0,0,K,0,0])).multiply(M(D.T[m]).inverse()),mundo=D.X[t]?cam.multiply(M(D.X[t]).inverse()):cam;
 x.setTransform(mundo);x.imageSmoothingQuality='high';pinf(t=='A'?'A':t=='G'||t=='E'?'W':t=='C'?'C':'B');if(t=='A'&&m>=1055)guante(D.T[1060][0]*688+D.T[1060][2],D.T[1060][4]*812+D.T[1060][5],1.35);
 const G=D.c[m],Q=['P','S','L','N'].filter(q=>G[q]).sort((a,b)=>G[a].z-G[b].z);const inf={};
 x.setTransform(cam);for(const q of Q){const d=G[q],r=persona(q,d,{fino:1.75/(K*Math.hypot(...[0,3].map(i=>D.T[m][i]).map(v=>v/(D.T[m][0]**2+D.T[m][3]**2)))),cab:(id,p,u,dd,e)=>cabeza2(id,p,u,dd,e,m,n),mi:gesto(q,m,1,d),md:gesto(q,m,-1,d)});inf[q]=r;
  if(q=='S'&&(t=='B'||t=='S')){const M=r.mD,E=d.k[3],l=Math.hypot(M[0]-E[0],M[1]-E[1])||1,u=d.u,p=[M[0]+(M[0]-E[0])/l*u*.12,M[1]+(M[1]-E[1])/l*u*.12-u*.05];EL(p[0],p[1],u*.082,u*.082,degr(p[0]-u*.06,p[1]-u*.08,p[0]+u*.06,p[1]+u*.08,'#eaff6e','#c2dc2c','#7f9a14'),TI,r.g*1.6);C([[p[0]-u*.07,p[1]-u*.03],[p[0]-u*.01,p[1]-u*.01],[p[0]+u*.02,p[1]+u*.075]],null,'#fbffe0',r.g*1.4,false)}}
 x.setTransform(mundo);if(t=='A'||t=='G'||t=='E')frenteSala();if(t=='B'||t=='S')frentePatio();x.setTransform(cam);
 if(G.W)senora(G.W.h,n);if(G.U)nuca(...G.U.h,70,'#b3202c');if(G.V)nuca(G.V.h[0],G.V.h[1]+20,86,'#1d1a26');
 // efectos sobre el pelotero
 const p=inf.P;if(p){const[X,Y]=p.cab,r=p.u*.30;if(m>=1375&&m<1690||m>=1950&&m<2060)for(let i=0;i<5;i++){const q=((m+i*7)%34)/34,s=i%2?-1:1;gota(X+s*r*(1.1+1.3*q),Y-r*(.6+1.0*q-2.1*q*q),r*(.17+.03*i),s*(-.7+1.3*q),Math.min(1,(1-q)*3))}
  if(m>=2205&&m<2410){const f=Math.min(1,(m-2205)/12,(2410-m)/12);[[-1.5,3.4],[1.45,3.0],[-1.2,1.2],[1.3,.9]].forEach(([a,b],i)=>{const q=((m+i*13)%52)/52;olor(X+a*r,Y+(b-1.0*q)*r,r*.95,n+i*9,f*Math.min(1,q*5,(1-q)*3))})}}
 // luz final
 x.setTransform(1,0,0,1,0,0);{const v=x.createRadialGradient(540,860,620,540,960,1250);v.addColorStop(0,'#05031800');v.addColorStop(1,'#05031899');x.fillStyle=v;x.fillRect(0,0,W,H)}
 for(const[a,b,i,f]of TIT)if(n>=i&&n<=f){const s=reb((n-i)/9)*Math.min(1,(f+1-n)/5);if(s>.02)titulo(a,b,540,1610,s,.022*Math.sin((n-i)*.35))}
 if(n>2945){x.fillStyle=`rgba(0,0,0,${Math.min(1,(n-2945)/30)})`;x.fillRect(0,0,W,H)}
 return cv.toDataURL('image/jpeg',.95)};
window.listoYa=true;
