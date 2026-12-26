// Monta cada cuadro: escenario fijo + muñecos con poses clave + bocas sincronizadas
const D=await(await fetch('datos.json')).json();await Promise.all(['30px Lilita','800 30px Mont','600 30px Mont','italic 800 30px Mont','30px Kaushan'].map(q=>document.fonts.load(q,'Aú')));
const MO=await(await fetch('captura.json')).json();const W=1080,H=1920,FIN=4037,cv=document.querySelector('canvas');cv.width=W;cv.height=H;const c0=cv.getContext('2d');usa(c0);telas();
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
// ---- movimiento medido en el video original
const vista=(A,n)=>{let mi=1,es=0;for(const e of A.e){if(e[0]>n)break;if(e[2])mi=e[2];if(e[3]!==undefined)es=e[3]}return[mi,es]};
const PT=(R,i)=>[R[4+i*2],R[5+i*2]];
// que brazo real corresponde al brazo cercano del muñeco, con memoria para que no salte
const lado=(id,A,a,b)=>{if(A.lado)return A.lado;const L=A.lado={};let q=null;const o=n=>{const R=MO[id][n];return R&&R[0]>.3?(R[6]-R[4])*vista(A,n)[0]:null};let s=0,k=0;for(let n=a;n<=b;n++){const v=o(n);if(v!==null){s+=v;k++}}q=s>=0?1:-1;const F=[];for(let n=a;n<=b;n++){let w=0,c=0;for(let j=-13;j<=13;j++){const v=n+j<a||n+j>b?null:o(n+j);if(v!==null){w+=v;c++}}w=c?w/c:0;if(Math.abs(w)>58)q=Math.sign(w);F.push(q)}
 for(let i=0;i<F.length;i++){let v=0;for(let j=-3;j<=3;j++)v+=F[cl(i+j,0,F.length-1)];L[a+i]=v/7}return L};
const uni=(v,L,mn)=>{const d=Math.hypot(...v)||1,l=cl(d,L*mn,L);return[v[0]/d*l,v[1]/d*l]};
const sum=(a,b)=>[a[0]+b[0],a[1]+b[1]],res=(a,b)=>[a[0]-b[0],a[1]-b[1]],mz=(a,b,t)=>[mx(a[0],b[0],t),mx(a[1],b[1],t)],gir=(v,g)=>{g*=Math.PI/180;return[v[0]*Math.cos(g)-v[1]*Math.sin(g),v[0]*Math.sin(g)+v[1]*Math.cos(g)]};
// tramos donde la persona se agacha hacia la camara (el torso se acorta en la imagen)
const AGA=[['T',66,86],['T',628,689],['T',692,960],['H',960,1000],['T',1074,1124],['T',3356,3470],['T',3692,3702]],agacha=(id,n)=>{let m=.12;for(const[k,a,b]of AGA)if(k==id)m=Math.max(m,suave((n-a+7)/8)*suave((b+7-n)/8));return m};
function mide(id,A,n,p,mi,es,a,b){const R=MO[id][n];if(!R||A.sinmo)return;const w=R[0],q=i=>{const v=PT(R,i);return[v[0]*mi,v[1]]},ld=lado(id,A,a,b)[n];
 // indices: par (derecho), impar (izquierdo). ld=1: izquierdo es el lejano (f)
 const J=k=>{const D=q(k),I=q(k+1);return{f:mz(D,I,(ld+1)/2),a:mz(I,D,(ld+1)/2)}},sh=J(0),el=J(2),mu=J(4),hi=J(6),ro=J(8),to=J(10),ta=J(12),pu=J(14),na=q(16),or=q(17),sm=mz(sh.a,sh.f,.5);
 const lar0=sm[1]-or[1],pr0=1-cl(Math.abs(sh.f[0]-sh.a[0])/110,0,1),tl=Math.hypot(...sm),lean=Math.atan2(sm[0],-sm[1])*180/Math.PI,rr=cl(tl/(R[40]-8),.25,1),ex=Math.acos(rr)*180/Math.PI*(es?.25:.72*(1-pr0))*agacha(id,n);let t=cl(lean+ex*suave((1-rr)/.08)*(1-Math.abs(Math.sin(lean*Math.PI/180)))+(es?0:cl((72-lar0)/36,0,1)*9*agacha(id,n)),-34,88);
 const nk=res(or,sm),an=Math.atan2(nk[0],-nk[1])*180/Math.PI-lean,dx=Math.abs(sh.f[0]-sh.a[0]),pr=1-cl(dx/140,0,1),lar=-gir(nk,-lean)[1];
 let c=es?cl(an*.35,-14,14):cl(pr*.5*(an-20)+(1-pr)*.35*an+cl((86-lar)/50,-.25,1)*16,-12,27);if(Math.abs(t)>40)c=cl(c-(t-40)*.8,-34,20);
 const br=(l,S)=>{const s=gir(S,t),e=sum(s,uni(res(el[l],sh[l]).map(v=>v*.95),138,.72)),m=sum(e,uni(res(mu[l],el[l]).map(v=>v*1.06),128,.72));return[e,m]};
 const SN=[-88+(es?-14:8),-222],SF=[88+(es?14:-10),-222],Q={a:br('a',SN),f:br('f',SF)},ce=gir([0,-222],t),jun=cl(1-Math.hypot(...res(mu.a,mu.f))/130,0,1)*.85*cl((Math.min(mu.a[1],mu.f[1])-sm[1]+30)/60,0,1);
 const o={w};for(const l of['a','f']){const m=sum(ce,res(mu[l],sm)),d=[(m[0]-Q[l][1][0])*jun,(m[1]-Q[l][1][1])*jun];o[l]=[gir(sum(Q[l][0],[d[0]*.45,d[1]*.45]),-t),gir(sum(Q[l][1],d),-t)]}
 const pi=(l,H)=>{const k=sum(H,uni(res(ro[l],hi[l]),196,.62)),T=sum(k,uni(res(to[l],ro[l]),196,.62)),v=res(pu[l],ta[l]);return[k,T,es||v[0]<22?0:cl(Math.atan2(v[1],v[0])-.35,0,1.2)]};
 o.pa=pi('a',[-44,0]);o.pf=pi('f',[42,0]);
 // los dos pies apoyados quedan al mismo nivel
 const ya=o.pa[1][1],yf=o.pf[1][1]+10;if(Math.abs(to.a[1]-to.f[1])<34&&Math.abs(ya-yf)<60){const y=Math.max(ya,yf);o.pa[1][1]=y;o.pf[1][1]=y-10}
 {const y=Math.max(o.pa[1][1],o.pf[1][1]);for(const l of['pa','pf'])o[l][2]*=suave((y-o[l][1][1]-34)/50)}
 const fy=Math.max(o.pa[1][1]+22,o.pf[1][1]+22+10,o.pa[0][1]+44,o.pf[0][1]+44);
 p.t=mx(p.t,t,w);p.c=mx(p.c,c,w);p.h=mx(p.h,414-fy,w);if(A.salta)p.h-=R[3]*w*.8;p.mo=o;
 const T=[o.pa[1],o.pf[1]];p.FN=mz(p.FN||[-60+p.pa,392+22-p.h-(p.la||0)],[T[0][0]+4,T[0][1]+22],w);p.FF=mz(p.FF||[62+p.pf,392+12-p.h-(p.lf||0)],[T[1][0]+4,T[1][1]+22],w);
 if(w>.5){const M=o.f[1],N=o.a[1];if(es){p.dv=N[0]>-74?1:0;p.dw=M[0]<74?1:0}else{p.fd=M[1]<-292&&M[0]<96?2:M[0]<44?1:0;p.ca=0}
  const lib=k=>k=='suelta'||k=='palma';}}
// desplazamiento real de la cadera entre las posiciones clave
const corr=(id,A,n,s)=>{if(A.sinmo)return 0;const P=j=>{const R=MO[id][j];return R&&R[0]>.6?R[1]*392/R[2]:null},R0=MO[id][n],v=R0?R0[1]*392/R0[2]:null;if(v===null)return 0;const t=A.t;let i=0;while(i+1<t.length&&t[i+1][0]<=n)i++;const a=P(t[i][0]),b=t[i+1]?P(t[i+1][0]):a;if(a===null&&b===null)return 0;const u=t[i+1]?(n-t[i][0])/(t[i+1][0]-t[i][0]):0,k=a===null?b:b===null?a:mx(a,b,u);let d=(v-k)*s;return cl(d,-130,130)*MO[id][n][0]};
function actor(id0,A,n,o,pos,ran){const id=id0[0],[X0,Y,s,dx,dy]=en(A.t,n),X=ran[2]?.[id0]??X0;let mi=1,es=0,cur=A.e[0],i0=0;A.e.forEach((e,i)=>{if(e[0]<=n){cur=e;i0=i;if(e[2])mi=e[2];if(e[3]!==undefined)es=e[3]}});
 const va=vaiven(A,n,id.charCodeAt(0));x.save();
 if(cur[1]=='FL'||cur[1]=='FF'){let u=D.u[id][n];const t0=n-cur[0];if(t0<10&&n<300&&i0)u=mx(cur[1]=='FL'?.95:.75,u,suave(t0/10));const tr=Math.sin(n*1.9)*.006*(u>.25?1:.4);u=cl(u+tr,0,1);
  x.translate(X,Y);x.scale(mi*s,s);const c=cara(id,n,null,{esf:1,m:mi,va:va+Math.sin(n*.09)*.05}),f=A.fl||{};
  const cb=Math.sin(n*.07+id.charCodeAt(0))*2+(c.op?-6:0);let cin=D.c[id][n],ac=0;if(id=='H'&&n>957&&n<974){const k=suave((n-957)/14);cin=mx(cin,2.5,k);ac=270*k;u=mx(u,1,k)}if(id=='T'&&n>614&&n<628&&cur[1]=='FL'){const k=suave((n-614)/13);cin=mx(cin,2,k);ac=160*k;u=mx(u,.9,k)}
  if(cur[1]=='FL')flexL(id,{...f,u,cin,ac,cb:(f.cb??34)+cb},c);else flexF(id,{...f,u,cin,cb},c);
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
 if(MO[id]&&id0.length==1)mide(id,A,n,p,mi,es,ran[0],ran[1]);const ob={};if(A.o)for(const k in A.o)if(!(A.od&&n<A.od)&&!(A.oh&&n>=A.oh))ob[k]=A.o[k];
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
 const XS={};for(const id in Q)if(MO[id]&&vis(id)){const A=Q[id],[X0,,s]=en(A.t,n),R=MO[id][n];let X=X0+corr(id,A,n,s);const cu=A.e.filter(e=>e[0]<=n).pop()||A.e[0];if(R&&cu[1][0]!='F'){const g=195*s;if(s<1.3)X=mx(X,cl(X,ox+g-700*suave((100-R[1])/90),ox+W/z-g+700*suave((R[1]-600)/90)),R[0])}XS[id]=X}
 if(XS.T!==undefined&&XS.H!==undefined){const a=en(Q.T.t,n),h=en(Q.H.t,n),F=q=>(q.e.filter(e=>e[0]<=n).pop()||q.e[0])[1][0]=='F';if(!F(Q.T)&&!F(Q.H)&&(l=='C'||l=='P')){const k=1-suave((Math.abs(a[1]-h[1])-150)/80),mn=265*(a[2]+h[2])/2*k,d=XS.H-XS.T,sg=(h[0]-a[0])>=0?1:-1;if(d*sg<mn){const f=(mn-d*sg)/2*sg;XS.T-=f;XS.H+=f}}}
 const E=Object.keys(Q).filter(vis).map(id=>[en(Q[id].t,n)[1],()=>{if(id=='C2'||id=='D2'){const c=id=='C2',[X,Y]=en(Q[id].t,n);pufA(X+(c?20:-10),Y-40,.86);x.save();x.translate(X,Y-150);x.rotate(c?-.35:.25);x.scale(c?.40:-.40,.40);gente(id[0],po({a:[-20,70],f:[40,-60],fd:1,h:240,pa:250,pf:290}),{...cara(id[0],n,null),m:c?1:-1,va:0,sinSombra:1});x.restore();pufA(X-(c?30:-40),Y+44,.84);return}actor(id,Q[id],n,o,pos,[a,b,XS])}]);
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
