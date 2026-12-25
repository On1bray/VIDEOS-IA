// Monta cada cuadro: camara fija por toma + escenario + muñecos con poses sostenidas
const D=await(await fetch('datos.json')).json();await Promise.all(['30px Lilita','800 30px Mont','600 30px Mont','italic 800 30px Mont','30px Kaushan'].map(q=>document.fonts.load(q,'Aú')));
const W=1080,H=1920,cv=document.querySelector('canvas');cv.width=W;cv.height=H;const c0=cv.getContext('2d');
const lam=(X0,Y0,w,h,e,f)=>{const c=document.createElement('canvas');c.width=w*e;c.height=h*e;usa(c.getContext('2d'));x.scale(e,e);x.translate(-X0,-Y0);f();const b=document.createElement('canvas');b.width=c.width;b.height=c.height;const y=b.getContext('2d');y.filter=`blur(${2.0*e*(w<1200?.55:1)}px)`;y.drawImage(c,0,0);y.filter='none';y.globalAlpha=.34;y.drawImage(c,0,0);usa(c0);return{c:b,X0,Y0,w,h}};
const frenteAncho=()=>{const p=new Path2D('M-100 1500L250 1424L613 1356L890 1310L1500 1140V2000H-100Z');pasto(p,-60,1150,1460,1900,33,['#1f6a34','#0f4522','#3a9a4a'],3600);PO([[-100,1480],[250,1404],[613,1336],[890,1290],[1500,1120],[1500,1142],[890,1314],[613,1360],[250,1428],[-100,1506]],degr(0,1290,0,1500,'#6f9cc4','#4b6fa6'),TI,2.4);for(const a of[[[455,1395],[620,1366],[770,1440],[560,1476]],[[600,1500],[800,1456],[1010,1560],[760,1640]]])PO(a,'#b9bfd8',TI,2.4);foco(1180,1212,1.4)};
const colAncha=()=>{F(1152,-60,96,860,degr(1152,0,1248,0,'#7f8fe0','#d6dcff','#8c98e6'));for(let i=1;i<9;i++)L([[1152+i*10.6,-60],[1152+i*10.6,770]],'#5f6cc4',2);L([[1152,-60],[1152,800]],TI,2.4);L([[1248,-60],[1248,800]],TI,2.4);R(1140,770,120,22,'#c3caf6',TI,2.4);R(1132,790,136,24,'#a3aeea',TI,2.4)};
// segundo pilar, al fondo, donde se hace el empuje
const pilar=()=>{F(268,-200,38,540,degr(268,0,306,0,'#d9c6d8','#f4ecfb','#b3a8dc'));for(let i=1;i<4;i++)L([[268+i*9,-200],[268+i*9,322]],'#7f74a866',1.4);L([[268,-200],[268,330]],LN,2);L([[306,-200],[306,330]],LN,2);R(262,320,50,10,'#efe0ee',LN,1.8);R(258,330,58,14,'#d3c8ec',LN,1.8);F(265,345,9,140,'#8f8cec')};
const FO={},fondo=k=>FO[k]||(FO[k]=k=='A'?lam(-130,-60,1500,1760,1.7,()=>{sala()}):k=='W'?lam(-130,-60,1500,1760,1.7,()=>{sala();colAncha();frenteAncho()}):k=='B'?lam(-420,-60,1500,1760,1.7,()=>patio(1)):lam(-60,-190,1080,1560,2.6,()=>{x.save();x.transform(.673,.049,-.049,.673,236.104,-58.218);x.translate(501,-7);x.scale(.652,.652);patio(2);x.restore();izqPatio();PO([[300,588],[338,584],[346,596],[306,601]],'#191722',LN,1.6);pilar()}));
const inter=(T,y)=>{if(y<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(y<=T[i][0])return mx(T[i-1][1],T[i][1],(y-T[i-1][0])/(T[i][0]-T[i-1][0]));return T.at(-1)[1]};
// tamano de la persona segun lo lejos que este (medido en el video)
const TAM={A:y=>inter([[690,152],[770,166],[900,205],[1030,226],[1170,262]],y),W:y=>inter([[690,152],[770,166],[900,205],[1030,226],[1300,300]],y),B:y=>inter([[980,210],[1070,220],[1120,240],[1220,262]],y),C:y=>inter([[350,86],[400,97],[450,109],[540,131],[620,145],[700,158],[1090,246]],y)};
const suave=u=>u<=0?0:u>=1?1:u*u*(3-2*u),mx=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const ESC=(l,y)=>TAM[l](y)*(l=='C'?3.65:3.3)/1000;
const lugar=(t,n)=>{let i=0;while(i+1<t.length&&t[i+1][0]<=n)i++;if(i+1>=t.length)return[t[i][1],t[i][2],0];const A=t[i],B=t[i+1],u=(n-A[0])/(B[0]-A[0]);return[mx(A[1],B[1],u),mx(A[2],B[2],u),Math.hypot(B[1]-A[1],(B[2]-A[2])*1.7)>6?[B[1]-A[1],(B[2]-A[2])*1.7]:0]};
const paso=(l,t,n)=>{let d=0;for(let i=0;i+1<t.length;i++){const A=t[i],B=t[i+1];if(n<=A[0])break;const u=Math.min(1,(n-A[0])/(B[0]-A[0]));d+=u*Math.hypot(B[1]-A[1],(B[2]-A[2])*1.7)/ESC(l,(A[2]+B[2])/2)}return d};
const vista=(l,c)=>{const B=fondo(l);let[cx,w,yb]=c;w=Math.min(w,B.w,(Math.min(yb,B.Y0+B.h)-B.Y0)*9/16);yb=Math.min(yb,B.Y0+B.h);const h=w*16/9;return[cl(cx,B.X0+w/2,B.X0+B.w-w/2),yb-h/2,W/w]};
const camara=(t,n)=>{const[a,b,l,c,Q]=t;if(typeof c[0]=='string'){const p=[...c[1]].map(q=>lugar(Q[q].t,a).concat(Q[q].e[0][2]||1)),s=Math.max(...p.map(q=>ESC(l,q[1]))),xs=p.map(q=>q[0]),mn=Math.min(...xs),mxx=Math.max(...xs),hy=Math.min(...p.map(q=>q[1]-ESC(l,q[1])*868));if(c[0]=='C'){const z=2.0/s;return vista(l,[mn+p[0][3]*s*50,W/z,hy+(1920-620)/z])}const z=Math.min(1.75/s,W/(mxx-mn+s*430));return vista(l,[(mn+mxx)/2,W/z,hy+(1920-600)/z])}
 if(typeof c[0]=='number')return vista(l,c);let i=0;while(i+1<c.length&&c[i+1][0]<=n)i++;if(i+1>=c.length)return vista(l,c[i].slice(1));const u=suave((n-c[i][0])/(c[i+1][0]-c[i][0]));return vista(l,[1,2,3].map(k=>mx(c[i][k],c[i+1][k],u)))};
const NUM=['t','c','h','pa','pf','la','lf','al','ce'],DIS=['ma','mf','fd','ca','r','leg','obj'];
const mezcla=(p,q,u)=>{if(u<=0)return{...p};if(u>=1)return{...q};const e=suave(u),o={};for(const k of NUM)o[k]=mx(p[k],q[k],e);for(const k of DIS)o[k]=(u<.45?p:q)[k];for(const k of['a','f']){const cr=Math.abs(p[k][0]-q[k][0])>150;o[k]=[mx(p[k][0],q[k][0],e),mx(p[k][1],q[k][1],e)]}return o};
const secu=(E,n,b)=>{let i=0;while(i+1<E.length&&E[i+1][0]<=n)i++;const[k,q]=E[i];if(!i)return POSE[q];let p=POSE[E[i-1][1]];if(i>1&&E[i][0]-E[i-1][0]<b)p=mezcla(POSE[E[i-2][1]],p,(E[i][0]-E[i-1][0])/b);return mezcla(p,POSE[q],(n-k+1)/b)};
const habla=(id,n)=>{const q=Math.floor(n/3)*3;let m=0;for(let i=q;i<q+3;i++)m=Math.max(m,D.b[id][Math.min(i,2859)]||0);return m};
const callado=(id,n)=>{for(let i=n-8;i<=n+8;i++)if((D.b[id][cl(i,0,2859)]||0)>.1)return false;return true};
function senora(h,n){const [X,Y]=h,s=Math.sin(n*.09)*4;x.save();x.translate(X,Y);const g=5;C([[-108,760],[-128,430],[-116,300],[118,300],[132,430],[120,560],[104,900],[20,900],[6,520],[-14,900],[-120,900]],degr(-120,0,130,0,'#e58aa8','#c25f86','#8f3f66'),TI,g);C([[4,330],[0,430],[6,540]],null,'#8a3a5e',4,false);
 const p=curva([[-70,20],[-150,60],[-176,200],[-150,330],[0,346],[150,330],[172,200],[150,60],[70,20]],true,.6);P(p,'#1d7a4a',TI,g);recorta(p,()=>{F(-200,96,400,70,'#eef0f4');F(-200,166,400,36,'#1d7a4a');F(-200,202,400,70,'#eef0f4');F(-200,272,400,90,'#1f2d86');C([[60,-10],[190,40],[190,360],[90,360],[110,180]],'#0d143f55',null,0);MO('mami',80,238,40,'#1d2340');for(const s of[-1,1])C([[s*120,90],[s*104,200],[s*112,330]],null,'#00000055',5,false)});
 C([[-150,60],[-196,190],[-176,330],[-140,330],[-128,200]],'#1d7a4a',TI,g);C([[150,60],[192,190],[178,330],[140,330],[126,200]],'#155c38',TI,g);EL(-160,352,22,26,'#8d5a40',TI,g);
 C([[-74,-20],[-80,-96],[-40,-152],[10,-160],[58,-138],[80,-80],[74,0],[62,60],[70,190+s],[46,330+s*2],[10,350+s*2],[-14,210+s],[-34,60]],'#17121b',TI,g);for(let i=0;i<9;i++)C([[-50+i*12,-110+Math.abs(i-4)*8],[-30+i*9,20],[-6+i*7,180+s],[2+i*5,310+s*2]],null,i%2?'#3a3044':'#07050a',4,false);x.restore()}
// ---- titulos y efectos
const reb=u=>u<=0?0:u>=1?1:1+2.2*(u-1)**3+1.2*(u-1)**2;
const TIT=[['¡14 AÑOS','Y MEDIO!',126,164],['¡10 MILLONES!','',528,574],['¡5 TEMPORADAS!','',697,729],['¡4 MILLONES!','',1815,1838],['¡14 AÑOS','Y MEDIO!',2506,2530]];
const titulo=(a,b,X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);const f=(t,y,z)=>{TX(t,0,y,z,'#fff','#0d0a12',34);TX(t,0,y,z,'#fff','#e0202f',18);TX(t,0,y,z,degr(0,y-z*.45,0,y+z*.4,'#fff6b0','#ffd21f','#ff9d12'))};if(b){f(a,-62,112);f(b,56,112)}else f(a,0,a.length>13?108:126);x.restore()};
const gota=(X,Y,r,g,a)=>{x.save();x.globalAlpha=a;x.translate(X,Y);x.rotate(g);x.scale(r,r);C([[0,-1.3],[.55,-.1],[.5,.55],[0,.85],[-.5,.55],[-.55,-.1]],'#8fd6ff',NE,.14);C([[-.22,.0],[-.28,.35],[-.05,.55]],null,'#fff',.14,false);x.restore()};
const olor=(X,Y,r,n,a)=>{x.save();x.globalAlpha=a;x.translate(X,Y);const A=[];for(let i=0;i<=8;i++)A.push([Math.sin(i*1.05+n*.13)*r*.20,-i*r*.17]);C(A,null,NE,r*.20,false);C(A,null,'#8fdc3c',r*.12,false);C(A.slice(3),null,'#d6ff8a',r*.04,false);x.restore()};
const parpa=(id,n)=>{const k=(n+{P:11,S:47,L:73,N:29}[id])%{P:97,S:113,L:131,N:89}[id];return k<5?1:0};
const guanteEn=(X,Y,l)=>guante(X,Y,TAM[l](Y)/170);
window.cuadro=n=>{usa(c0);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle='#0b0a1a';x.fillRect(0,0,W,H);
 const FIN=2860,m=Math.min(n,FIN),t=TOMAS.find(q=>m<=q[1]),[a,b,l,f,Q,o={}]=t,B=fondo(l);let[cx,cy,z]=camara(t,m);if(n>FIN){const k=1+.05*suave((n-FIN)/110);cy-=(1-1/k)*H/z*.12;z*=k}
 x.setTransform(z,0,0,z,W/2-cx*z,H/2-cy*z);const M=x.getTransform();
 x.imageSmoothingQuality='high';x.drawImage(B.c,B.X0,B.Y0,B.w,B.h);
 const pos={},L0=Object.keys(Q).map(id=>[id,lugar(Q[id].t,m)]),G0=o.gl&&m>=o.gl[0]?[['gl',[o.gl[1],o.gl[2],0]]]:[];
 for(const[id,[X,Y,mov]]of[...L0,...G0].sort((p,q)=>p[1][1]-q[1][1])){x.setTransform(M);if(id=='gl'){guanteEn(X,Y,l);continue}
  const s=ESC(l,Y);if(id=='W'){x.translate(X,Y-s*1000);x.scale(s*1.1,s*1.1);senora([0,0],n);continue}
  const ev=Q[id].e;let mi=1,es=0;for(const e of ev){if(e[0]>m)break;if(e[2])mi=e[2];if(e[3]!==undefined)es=e[3]}
  let p={...secu(ev,m,7),v:es};const fase=paso(l,Q[id].t,m)/176*Math.PI;
  if(mov){const S=Math.sin(fase),K=Math.cos(fase),lat=Math.min(1,Math.abs(mov[0])/(Math.abs(mov[1])+1e-3)),am=es?14:88*Math.max(.25,lat),atr=Math.sign(mov[0])==mi||lat<.4?1:-1,mm=es||lat<.4?1:0;
   p.pa=mm?8:52;p.pf=mm?-8:-52;p.pa+=am*S*atr;p.pf-=am*S*atr;p.la=Math.max(0,K*atr)*(mm?48:34);p.lf=Math.max(0,-K*atr)*(mm?48:34);p.h=8+14*Math.abs(S);p.r=1;
   const lib=q=>Math.abs(q[0])<20&&Math.abs(q[1])<12;if(lib(p.a))p.a=[(es?-8:-4)-(es?6:26)*S*atr,(es?0:14)-26*S*atr];if(lib(p.f))p.f=[(es?8:4)+(es?6:26)*S*atr,(es?0:22)+(es?-1:1)*26*S*atr];p.t+=es?0:3}
  if(p.leg=='drill'){const u=m/18*2*Math.PI,S=Math.sin(u),K=Math.cos(u);p.pa=62+74*S;p.pf=-62-74*S;p.la=S>0?34+56*S:24*Math.max(0,K);p.lf=S<0?34-56*S:24*Math.max(0,-K);p.h=44-12*Math.abs(S);p.a=[-14-34*S,84-14*S];p.f=[30+34*S,98+14*S];p.c+=3*S}
  if(p.leg=='push'){const u=m/16*2*Math.PI,S=Math.sin(u),K=Math.cos(u);p.pa=-128+58*S;p.pf=-222-58*S;p.la=70*Math.max(0,K);p.lf=70*Math.max(0,-K);p.h=52+8*Math.abs(S)}
  const op=n>FIN?0:habla(id,m),ho=n>FIN||callado(id,m),q3=Math.floor(m/3),se=(q3*7+id.charCodeAt(0)*3)%5,rie=(Array.isArray(o.r)?o.r.some(q=>q[0]==id&&m>=q[1]&&m<=q[2]):(o.r||'').includes(id));
  let bo=op<.10?0:op<.30?1:op<.55?2:se==0?4:se==1?2:3;if(ho)bo=rie?5:p.leg?(Math.floor(m/9)%2?1:6):p.ce>.7?6:0;
  const fr=Math.floor(m/45);let c=p.c;if(!ho){const v=k=>[0,2,-1,1,-2][(k*3+id.charCodeAt(0))%5];c+=mx(v(fr-1),v(fr),suave((m-fr*45)/8))}
  if(o.si==id&&m>440)c+=6*Math.max(0,Math.sin((m-440)*.8));
  x.translate(X,Y+s*36);x.scale(mi*s,s);x.translate(0,-(PL*2+46)+p.h);
  const ve=Math.floor((m+id.charCodeAt(0)*17)/47)%4==3;
  titere(id,{...p,c,sa:-1,sf:1},{b:bo,op:ho?0:op*.9,al:p.al+(ho?0:op*4),ce:p.ce,m:mi,parp:parpa(id,m),mira:ve?-3:4,obj:p.obj=='gl'?'gl':id=='S'&&m<939?'pa':null});
  const T=(X0,Y0)=>[X+mi*s*X0,Y+s*(36+Y0-(PL*2+46)+p.h)],an=(p.t+c*.4)*Math.PI/180;pos[id]={c:T(Math.sin(an)*430,-Math.cos(an)*430),t:T(0,-150),u:s*100}}
 x.setTransform(M);
 const P0=pos.P;if(P0&&o.sud&&m>=o.sud[0]&&m<=o.sud[1])for(let i=0;i<4;i++){const q=((m+i*9)%36)/36,k=i%2?-1:1,r=P0.u;gota(P0.c[0]+k*r*(1.05+1.1*q),P0.c[1]-r*(.5+1.0*q-2.0*q*q),r*(.15+.02*i),k*(-.7+1.3*q),Math.min(1,(1-q)*3))}
 if(P0&&o.o&&m>=o.o&&m<=(o.ofin||9999))[[-1.5,.4],[1.5,.1],[-1.25,2.6],[1.35,2.4]].forEach(([p,q],i)=>{const v=((m+i*15)%60)/60,r=P0.u;olor(P0.c[0]+p*r,P0.c[1]+(q-.7*v)*r,r*.85,m+i*9,Math.min(1,v*5,(1-v)*3)*Math.min(1,(m-2186+4)/10,(( o.ofin||9999)-m)/10))});
 x.setTransform(1,0,0,1,0,0);{const v=x.createRadialGradient(540,860,700,540,960,1300);v.addColorStop(0,'#05031800');v.addColorStop(1,'#05031870');x.fillStyle=v;x.fillRect(0,0,W,H)}
 for(const[p,q,i,j]of TIT)if(n>=i&&n<=j){const u=reb((n-i)/8);if(u>.02)titulo(p,q,540,1560,u)}
 if(n>2945){x.fillStyle=`rgba(0,0,0,${Math.min(1,(n-2945)/30)})`;x.fillRect(0,0,W,H)}
 return cv.toDataURL('image/jpeg',.95)};
window.revisa=n=>{const t=TOMAS.find(q=>n<=q[1]),[a,b,l,f,Q]=t,[cx,cy,z]=camara(t,n),o={};for(const id in Q){const[X,Y,mov]=lugar(Q[id].t,n),s=ESC(l,Y);let h=0,tt=0;const p=secu(Q[id].e,n,7),an=p.t*Math.PI/180,mi=(Q[id].e.filter(e=>e[0]<=n&&e[2]).pop()||[0,0,1])[2];const hx=X+mi*s*Math.sin(an)*430,hy=Y+s*(36-462+p.h-Math.cos(an)*430);o[id]=[540+(hx-cx)*z,960+(hy-cy)*z,125*s*z,Y,960+(Y+s*36-cy)*z,habla(id,n)>.1?1:0,mov?1:0]}return o};
window.listoYa=true;
