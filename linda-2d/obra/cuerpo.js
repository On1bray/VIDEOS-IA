// Cuerpo articulado: largos fijos, contorno parejo; el torso es un cilindro que gira con su estampado y dobla la cintura.
const mez=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],mas=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],men=(a,b)=>[a[0]-b[0],a[1]-b[1]],lar=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])||1,rot=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const cono=(a,ra,b,rb)=>{const p=new Path2D(),an=Math.atan2(b[1]-a[1],b[0]-a[0]),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=Math.acos(Math.max(-1,Math.min(1,(ra-rb)/d)));p.arc(a[0],a[1],ra,an+t,an-t+2*Math.PI);p.arc(b[0],b[1],rb,an-t,an+t);p.closePath();return p};
const LB=138,LA=128,PL=196;
// ropa: como se rellena cada segmento
const ROPA={A:{manga:1,pierna:1,media:'#f5f3f1',med2:'#d6d1d6'},B:{media:'#1b1a20',med2:'#33323b'},C:{manga:1,corto:1}};
const NEG='#23222a',NE2='#17161c',NE3='#3b3a46';
const estampa=(p,t,a,b,L0,esp)=>{x.save();x.clip(p);x.translate(a[0],a[1]);x.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));x.scale(lar(a,b)/L0,esp||1);pinta(t);x.restore()};
const seg=(S,osc)=>{x.lineJoin=x.lineCap='round';x.strokeStyle=NE;x.lineWidth=G1*2;S.forEach(s=>x.stroke(s.p));S.forEach(s=>{x.fillStyle=s.c;x.fill(s.p);if(s.t)estampa(s.p,s.t,s.a,s.b,s.L)});if(osc){const q=new Path2D();S.forEach(s=>q.addPath(s.p));x.save();x.globalAlpha=osc;x.fillStyle='#3a1600';x.fill(q);x.restore()}};
const pliegue=(S,E,M,w,c=NE)=>{const a1=Math.atan2(E[1]-S[1],E[0]-S[0]),a2=Math.atan2(M[1]-E[1],M[0]-E[0]),d=Math.abs((((a2-a1)/RAD+540)%360+360)%360-180);if(d<34)return;const v=mez(S,M,.5),u=[v[0]-E[0],v[1]-E[1]],l=Math.hypot(...u)||1,i=[E[0]+u[0]/l*w*.95,E[1]+u[1]/l*w*.95];lineas([i,mez(i,E,.45),mez(i,mez(E,S,.2),.75)],c,2.8)};
// ---- manos de cinco dedos (las poses se mezclan para que el cambio sea fluido)
const POSE={
 abierta:[[13,-6.4,21,-10.2,29,-13],[15.5,-2.1,25,-3.4,34,-4.8],[15,2.3,24,3.4,32.5,5.2],[12.8,6.2,19.5,9.4,26,12.6],[2.5,-5.5,8.5,-13,15.5,-18.5]],
 plana:[[13.5,-6.2,23,-6.8,32,-6.2],[15.5,-2,26,-2.1,35.5,-1.7],[15,2.2,24.5,2.5,33.5,2.8],[13,6.1,20.5,6.9,27.5,7.1],[2.5,-5.5,10,-11.2,18.5,-12]],
 relax:[[13.5,-6,21.5,-6.6,28,-3.6],[15.5,-2,24.5,-1.6,30.5,2.4],[14.8,2.2,22.5,3.6,27.5,8],[12.6,6,18.4,8.4,22,12.2],[2.5,-5.2,10.5,-9.8,18,-9.2]],
 punta:[[13,-6,23,-7,34,-7.4],[13,-2,22.4,-2,23,.2],[13,2.2,21.6,2.4,22,4.4],[12,6,18.8,6.6,19.2,8.2],[3,-5.4,10.5,-10.4,18.6,-8.8]],
 puno:[[12,-6,20.5,-6.4,21.6,-4.6],[13,-2,22.4,-2,23,.2],[13,2.2,21.6,2.4,22,4.4],[12,6,18.8,6.6,19.2,8.2],[3,-5.4,10.5,-10.4,18.6,-9.8]]};
const MANC={A:{d:PER.P.piel,s:'#8a5039',p:'#f8d3bd'},B:{d:PER.T.piel,s:'#3c2015',p:'#c08a6d'},C:{d:PER.C2.piel,s:'#6b3a25',p:'#e6b797'}};
function mano(p,ang,esc,P5,m,c){const F=typeof P5=='string'?POSE[P5]:P5;m=(m<0?-1:1)*Math.max(.35,Math.min(1,Math.abs(m)));x.save();x.translate(p[0],p[1]);x.rotate(ang);x.scale(esc,esc*m);const t=G1*.88/esc,an=[5.5,5.7,5.5,4.9,6],pal=new Path2D('M-8 -5.6Q2 -7.6 9 -8.9Q15.5 -9.4 16.8 -5L17 4.4Q15.6 8.8 9.5 8.8Q2 7.4 -8 5.6Z'),D=F.map(f=>{const d=new Path2D();d.moveTo(f[0],f[1]);d.quadraticCurveTo(f[2],f[3],f[4],f[5]);return d});x.lineCap='round';x.lineJoin='round';const tz=(i,w,s)=>{x.lineWidth=w;x.strokeStyle=s;x.stroke(D[i])};
 for(let i=0;i<5;i++)tz(i,an[i]+t*2,NE);x.strokeStyle=NE;x.lineWidth=t*2;x.stroke(pal);x.fillStyle=c.d;x.fill(pal);for(let i=0;i<5;i++)tz(i,an[i],c.d);
 x.globalAlpha*=.75;for(let i=0;i<4;i++){const a=i==3?F[4]:F[i],b=i==3?F[0]:F[i+1];if(i==3&&Math.hypot(a[2]-b[2],a[3]-b[3])>8.5)continue;const g=[(a[2]+b[2])/2,(a[3]+b[3])/2],d=Math.hypot(a[2]-b[2],a[3]-b[3]);if(d<7.4){const e=[(a[4]+b[4])/2,(a[5]+b[5])/2],d2=Math.hypot(a[4]-b[4],a[5]-b[5]);x.beginPath();x.moveTo((a[0]+b[0])/2+1,(a[1]+b[1])/2);x.quadraticCurveTo(g[0],g[1],d2<7?e[0]:lerp(g[0],e[0],.5),d2<7?e[1]:lerp(g[1],e[1],.5));x.strokeStyle=c.s;x.lineWidth=2.6/esc;x.stroke()}}for(let i=0;i<5;i++){const f=F[i],g=Math.atan2(f[5]-f[3],f[4]-f[2]);EL(f[4]+.6*Math.cos(g),f[5]+.6*Math.sin(g),1.7,1.35,c.p,null,0,g)}x.restore()}
const mezP=W=>{const r=[];for(let i=0;i<5;i++){const f=[0,0,0,0,0,0];for(const[k,w]of W)POSE[k][i].forEach((v,j)=>f[j]+=v*w);r.push(f)}return r};
const ESM=2.55;
// ---- brazo: S hombro, E codo, M muñeca ; h:{ang,pose,m}
const brazo=(id,S,E,M,h,osc)=>{const c=MANC[id],a=Math.atan2(M[1]-E[1],M[0]-E[0]);mano(mas(M,[Math.cos(a)*2,Math.sin(a)*2]),h.ang??a,ESM,h.pose||'relax',h.m||1,c);
 if(id=='B'){seg([{p:cono(mez(S,E,.45),31,E,27),c:c.d},{p:cono(E,27,M,18.5),c:c.d}],osc);const Q=mez(S,E,.70),u=[(E[0]-S[0])/lar(S,E),(E[1]-S[1])/lar(S,E)],n=[-u[1],u[0]],p=new Path2D(),A=Math.atan2(u[1],u[0]);p.arc(S[0],S[1],42,A+Math.PI/2,A+Math.PI*1.5);p.lineTo(Q[0]-n[0]*-38,Q[1]-n[1]*-38);p.lineTo(Q[0]-n[0]*38,Q[1]-n[1]*38);p.closePath();
  const p2=new Path2D();const k=[S[0]-n[0]*42,S[1]-n[1]*42],k2=[S[0]+n[0]*42,S[1]+n[1]*42],q1=mas(Q,n,-38),q2=mas(Q,n,38);p2.moveTo(...k2);p2.arc(S[0],S[1],42,A+Math.PI/2,A+Math.PI*1.5);p2.lineTo(...q1);p2.lineTo(...q2);p2.closePath();P(p2,osc?NE2:NEG,NE,G1);L([mas(q1,u,-9),mas(q2,u,-9)],NE3,2.4);pliegue(S,E,M,27,c.s);return}
 seg([{p:cono(S,42,E,36),c:PJ.a,t:TEX.bz,a:S,b:E,L:LB},{p:cono(E,35.5,mez(E,M,.95),27),c:PJ.a,t:TEX.an,a:E,b:M,L:LA}],osc);pliegue(S,E,M,36)};
// ---- pie: T tobillo, H talon, D punta
const pie=(id,T,D,osc,K)=>{const r=ROPA[id],dk=id=='C'?MANC.C.d:r.media,v=men(D,T),l=Math.hypot(...v)||1,u=[v[0]/l,v[1]/l],W=cl(l,34,92),F=mas(T,u,W),h=mas(T,u,-10);const ta=mas(h,[0,6]);
 seg([{p:cono(mez(K,T,.86),26,T,25),c:dk},{p:cono(ta,25,mez(ta,F,.62),25),c:dk},{p:cono(mez(ta,F,.55),25,F,18+7*(1-cl((W-34)/50))),c:dk}],osc);
 if(id=='C'){const n=[-u[1],u[0]],lado=Math.abs(u[0])>.5;if(lado){const sg=u[0]>0?1:-1,a=mas(mas(h,n,24*sg),u,-14),b=mas(mas(F,n,20*sg),u,20);L([a,b],NE,17);L([a,b],'#2a272c',11);C([mas(mas(F,u,-26),n,18*sg),mas(mas(F,u,-28),n,-16*sg),mas(mas(F,u,-4),n,-20*sg),mas(mas(F,u,4),n,16*sg)],'#1f1d22',NE,3.4)}else C([mas(mas(F,u,-20),n,-27),mas(mas(F,u,-4),n,-26),mas(mas(F,u,-4),n,26),mas(mas(F,u,-20),n,27)],'#1f1d22',NE,3.4)}
 if(id!='C'){const n=[-u[1],u[0]];if(Math.abs(u[0])>.3){const s=u[0]>0?1:-1;lineas([mas(mas(F,u,-20),n,-17*s),mas(F,u,-24),mas(mas(F,u,-20),n,8*s)].map(p=>p),id=='A'?r.med2:r.med2,2.6)}else{for(const k of[-8,0,8])L([mas(mas(F,n,k),u,4),mas(mas(F,n,k),u,12)],r.med2,2.2)}lineas([mas(T,n,-20),mas(T,[u[0]*7,u[1]*7]),mas(T,n,20)],r.med2,2.4)}};
const pierna=(id,H,K,T,D,osc)=>{
 if(id=='C'){const c=MANC.C.d;seg([{p:cono(mez(H,K,.6),44,K,34),c},{p:cono(K,34,mez(K,T,.35),36),c},{p:cono(mez(K,T,.35),36,T,22),c}],osc);pie(id,T,D,osc,K);const Q=mez(H,K,.86),u=[(K[0]-H[0])/lar(H,K),(K[1]-H[1])/lar(H,K)],n=[-u[1],u[0]],Z=[mas(H,n,60),mas(Q,n,66),mas(Q,n,-66),mas(H,n,-60)];PO(Z,osc?'#7f90a6':'#93a6bd',null,0);L([Z[0],Z[1],Z[2],Z[3]],NE,G1);L([mas(Z[1],u,-9),mas(Z[2],u,-9)],'#6d7d94',2.4);lineas([mas(mez(H,Q,.4),n,18),mas(mez(H,Q,.8),n,22)],'#7788a0',2.6);return}
 pie(id,T,D,osc,K);
 if(id=='B'){seg([{p:cono(H,58,K,47),c:NEG},{p:cono(K,46,mez(K,T,.95),30),c:NEG}],osc);{const e=mez(K,T,.90),u=[(T[0]-K[0])/lar(K,T),(T[1]-K[1])/lar(K,T)],n=[-u[1],u[0]];L([mas(e,n,30),mas(e,n,-30)],NE3,2.6)}pliegue(H,K,T,47,NE3);lineas([mez(H,K,.3),mez(H,K,.55),mez(H,K,.78)].map((p,i)=>mas(p,[(i-1)*3+16,0])),NE3,2.2);return}
 seg([{p:cono(H,62,K,55),c:PJ.a,t:TEX.mu,a:H,b:K,L:196},{p:cono(K,54,mez(K,T,.98),38),c:PJ.a,t:TEX.es,a:K,b:T,L:196}],osc);pliegue(H,K,T,55)};
// ---- torso
const PERF=[[-300,36,30],[-288,62,44],[-264,94,58],[-224,106,66],[-150,104,68],[-70,101,70],[0,101,72],[40,102,74]];
const PERB=[[-300,36,30],[-288,60,42],[-264,90,54],[-224,100,60],[-150,97,60],[-70,90,58],[0,90,60],[30,91,62]];
const niT=(T,y)=>{if(y<=T[0][0])return[T[0][1],T[0][2]];for(let i=1;i<T.length;i++)if(y<=T[i][0]){const u=(y-T[i-1][0])/(T[i][0]-T[i-1][0]);return[lerp(T[i-1][1],T[i][1],u),lerp(T[i-1][2],T[i][2],u)]}const z=T[T.length-1];return[z[1],z[2]]};
let OFF=null;
// dibuja el torso recto y girado en un lienzo y lo dobla por rebanadas a lo largo de la espalda
const torso=(id,q)=>{const e=Math.min(3.2,Math.max(.6,q.res||1.2)),W=300,H=400;if(!OFF)OFF=document.createElement('canvas');const cw=Math.ceil(W*e),ch=Math.ceil(H*e);if(OFF.width<cw||OFF.height<ch){OFF.width=Math.max(OFF.width,cw);OFF.height=Math.max(OFF.height,ch)}const v0=x;usa(OFF.getContext('2d'));x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,OFF.width,OFF.height);x.globalAlpha=1;x.setTransform(e,0,0,e,150*e,330*e);
 const th=q.yt,c=Math.cos(th),s=Math.sin(th),T=id=='B'?PERB:PERF,hw=y=>{const[w,d]=niT(T,y);return Math.sqrt(w*w*c*c+d*d*s*s)},ys=T.map(t=>t[0]),yb=ys[ys.length-1],D=[...ys.map(y=>[-hw(y),y]),[0,yb+6],...[...ys].reverse().map(y=>[hw(y),y])],p=camino(D,.42);
 P(p,id=='B'?NEG:PJ.a,NE,G1);recorta(p,()=>{
  if(id!='B'){const w0=104,d0=68,st=6*RAD;for(const[t,ph]of[[TEX.f1,0],[TEX.e1,Math.PI]])for(let a=-Math.PI/2;a<Math.PI/2-.001;a+=st){const A=a+ph,B=A+st,n=Math.cos((A+B)/2+th);if(n<-.12)continue;const X=z=>w0*Math.sin(z)*c+d0*Math.cos(z)*s,xa=X(A),xb=X(B),ta=w0*Math.sin(a),tb=w0*Math.sin(a+st);if(xb-xa<.05)continue;const kx=t.c.width/t.w,sx=(ta-t.X0)*kx,sw=(tb-ta)*kx;x.drawImage(t.c,sx,0,sw,t.c.height,xa-.3,t.Y0,xb-xa+.6,t.h)}
   if(Math.abs(s)>.35){const m=s>0?-1:1;x.globalAlpha=.16*Math.abs(s);C([[m*hw(-200)*1.1,-300],[m*hw(-200)*.35,-220],[m*hw(-100)*.2,-60],[m*hw(0)*.35,60],[m*150,60]],'#7a3d00',null,0);x.globalAlpha=1}}
  else{const X=(a,y)=>{const[w,d]=niT(T,y);return w*Math.sin(a)*c+d*Math.cos(a)*s};if(c>-.1)lineas([[X(-.5,-200),-200],[X(-.3,-186),-184],[X(0,-190),-190]],NE3,2.6);if(c>-.1)lineas([[X(.6,-120),-120],[X(.4,-90),-86],[X(.5,-40),-40]],NE3,2.4);if(c<.1){lineas([[X(Math.PI,-250),-250],[X(Math.PI,-120),-120],[X(Math.PI,-20),-20]],NE3,2.2);lineas([[X(Math.PI-.7,-200),-200],[X(Math.PI-.5,-170),-172]],NE3,2.6);lineas([[X(Math.PI+.7,-200),-200],[X(Math.PI+.5,-170),-172]],NE3,2.6)}x.globalAlpha=.5;const m=s>0?-1:1;C([[m*130,-300],[m*hw(-200)*.55,-210],[m*hw(-100)*.5,-60],[m*hw(0)*.6,60],[m*150,60]],NE2,null,0);x.globalAlpha=1;L([[-150,yb-9],[150,yb-9]],NE3,2.4)}});P(p,null,NE,G1);
 // cuello de la prenda y cadena
 {const X=(a,y,r)=>[44*r*Math.sin(a)*c+34*r*Math.cos(a)*s,y+Math.cos(a+th)*0],col=[],n=14;const yy=a=>-298+13*(.5+.5*Math.cos(a))*1.6-4;const A=[];for(let i=0;i<=n;i++){const a=-Math.PI/2+i*Math.PI/n-th;A.push([X(a,0,1)[0],yy(a)+7*Math.cos(a+th)])}lineas(A,NE,17);lineas(A,id=='B'?'#2e2d37':PJ.v,10);
  if(id!='C'&&c>-.35){const y1=id=='B'?-196:-206,F=[];for(let i=0;i<=10;i++){const u=-1+i/5;F.push([(u*46*c+(26+34*(1-u*u))*s),-292+(y1+292)*(1-u*u)*(1-.12*Math.abs(u))])}if(id=='A')lineas(F,'#201a18',4.2);else{lineas(F,NE,8.6);lineas(F,'#d9dde8',4.8);const z=F[5];P(camino([[z[0],z[1]-4],[z[0]+9,z[1]+6],[z[0]+6,z[1]+20],[z[0]-6,z[1]+20],[z[0]-9,z[1]+6]],.4),'#e7eaf3',NE,2.6)}}}
 usa(v0);
 // espalda curva: cadera (0,0) con giro a0, cuello con giro a1
 const h=(q.tl||1)*300,N=[Math.sin(q.a1)*0,0],u0=rot([0,-1],q.a0),u1=rot([0,-1],q.a1),um=rot([0,-1],q.al),Z=[um[0]*h,um[1]*h],c0=mas([0,0],u0,h*.36),c1=mas(Z,u1,-h*.36);
 const pt=t=>{const k=1-t;return[0,1].map(i=>3*k*k*t*c0[i]+3*k*t*t*c1[i]+t*t*t*Z[i])},an=t=>lerp(q.a0,q.a1,ss(0,1,t));
 const M=y=>{const t=-y/300;const p0=t<0?rot([0,y*(q.tl||1)],q.a0):t>1?mas(Z,u1,(t-1)*300*(q.tl||1)):pt(t);return{p:p0,a:an(cl(t))}},loc=(X,y)=>{const m=M(y);return mas(m.p,rot([X,0],m.a))};
 x.save();x.imageSmoothingQuality='high';const paso=9,ks=1-.19*(q.sube||0),yy=y=>-300+(y+300)*ks;for(let y=48;y>-330;y-=paso){const m=M(yy(y)),b=M(yy(y-paso)),l=lar(m.p,b.p);x.save();x.transform(1,0,0,1,m.p[0],m.p[1]);const g=Math.atan2(b.p[0]-m.p[0],-(b.p[1]-m.p[1]));x.rotate((m.a+b.a)/2*.5+g*.5);x.drawImage(OFF,0,(330+y-paso)*e,W*e,(paso+1.2)*e,-150,-l-.6,300,l*(paso+1.2)/paso+.6);x.restore()}x.restore();
 if(!q.lienzo){const y0=-292,y1=44,A=[],B=[];for(let i=0;i<=16;i++){const y=y0+(y1-y0)*i/16;A.push(loc(-hw(y),yy(y)));B.push(loc(hw(y),yy(y)))}if(q.sube>.3)lineas([A[A.length-1],loc(0,yy(y1+5)),B[B.length-1]],NE,G1*1.02);lineas(A,NE,G1*1.02);lineas(B,NE,G1*1.02)}
 return{loc,M}};
// geometria del torso sin dibujar (hombros, cuello)
const ejeT=q=>{const h=(q.tl||1)*300,u0=rot([0,-1],q.a0),u1=rot([0,-1],q.a1),um=rot([0,-1],q.al),Z=[um[0]*h,um[1]*h],c0=mas([0,0],u0,h*.36),c1=mas(Z,u1,-h*.36),pt=t=>{const k=1-t;return[0,1].map(i=>3*k*k*t*c0[i]+3*k*t*t*c1[i]+t*t*t*Z[i])};return(X,y)=>{const t=-y/300,a=lerp(q.a0,q.a1,ss(0,1,cl(t))),p0=t<0?rot([0,y*(q.tl||1)],q.a0):t>1?mas(Z,u1,(t-1)*300*(q.tl||1)):pt(t);return mas(p0,rot([X,0],a))}};
// q: {yt giro del torso, a0 giro de caderas, a1 giro de hombros, al inclinacion, tl largo, D/I:{E,M,h,z} brazos (derecho/izquierdo de la persona), PD/PI:{K,T,P,z}, cab:{...}}
function muneco(id,q){const L_=ejeT(q),c=Math.cos(q.yt),s=Math.sin(q.yt),hx=l=>[l*46*Math.cos(q.yc??q.yt),0],HD=rot(hx(-1),q.a0),HI=rot(hx(1),q.a0);
 // hombros sobre el cilindro (l=-1 derecho de la persona -> izquierda de la imagen cuando mira de frente)
 const sh=l=>L_(l*(id=='B'?84:90)*c+0*s,-226),SD=sh(-1),SI=sh(1),zD=q.D.z,zI=q.I.z;
 const P_=(k,H)=>pierna(id,H,mas(H,q[k].K),mas(H,q[k].T),mas(H,q[k].P),q[k].z<0?.20*Math.min(1,Math.abs(s)*1.5):0);
 const br=(k,S)=>brazo(id,S,mas(S,q[k].E),mas(S,q[k].M),q[k].h,q[k].z<0&&Math.abs(s)>.25?.16:0);
 if(!q.sinP){const o=[['PD',HD],['PI',HI]].sort((a,b)=>q[a[0]].z-q[b[0]].z);o.forEach(e=>P_(...e))}
 const at=[],de=[];for(const[k,S]of[['D',SD],['I',SI]])(q[k].z<0?at:de).push([k,S]);
 at.forEach(e=>br(...e));
 // pelvis
 {const w=(Y,g)=>Math.sqrt((g*c)**2+(g*.74*s)**2),u=q.sube||0,f=id=='B'?NEG:id=='C'?'#93a6bd':PJ.a;
  if(u>.02&&!q.pie){ // en el piso: cadera redonda, pretina a la vista
   const at_=-s*22*u,p=[[-w(0,97),-52],[w(0,97),-52],[w(0,112)+Math.max(0,at_),2],[w(0,112)+Math.max(0,at_),44],[w(0,78),84],[0,92],[-w(0,78),84],[-w(0,112)+Math.min(0,at_),44],[-w(0,112)+Math.min(0,at_),2]].map(z=>rot(z,q.a0));C(p,f,NE,G1,true,.42);
   x.save();x.clip(curva(p,true,.42));x.rotate(q.a0);if(id=='A'){cadena(-150,150,18,6.4,PJ.r);cadena(-150,150,40,6.4,PJ.v)}
   x.fillStyle=id=='A'?'#1d1a1c':id=='B'?'#a9c6ea':'#93a6bd';x.fillRect(-160,-60,320,46);L([[-160,-14],[160,-14]],NE,3);if(id=='B')L([[-160,-22],[160,-22]],'#7d9fcb',2.4);if(id!='A')L([[-160,40],[160,46]],id=='B'?NE3:'#6d7d94',2.4);x.restore();C(p,null,NE,G1,true,.42)}
  else{const p=[[-w(0,100),-46],[w(0,100),-46],[w(0,104),16],[w(0,92),52],[0,66],[-w(0,92),52],[-w(0,104),16]].map(z=>rot(z,q.a0));PO(p,f,null,0);if(id=='A'){x.save();x.clip(curva(p,true,.2));x.rotate(q.a0);cadena(-120,120,44,6.4,PJ.r);x.restore()}
   L([p[1],p[2],p[3]],NE,G1);L([p[0],p[6],p[5]],NE,G1);if(id!='A')lineas([rot([0,20],q.a0),rot([3,40],q.a0),rot([1,62],q.a0)],id=='B'?NE3:'#6d7d94',2.6);
   if(u>.05){const y0=-306+344*(1-.19*u),y1=48,b=[[-w(0,103),y0],[w(0,103),y0],[w(0,103),y1-14],[0,y1-9],[-w(0,103),y1-14]].map(z=>rot(z,q.a0)),b2=[[-w(0,103),y1-34],[0,y1-29],[w(0,103),y1-34],[w(0,103),y1-14],[0,y1-9],[-w(0,103),y1-14]].map(z=>rot(z,q.a0));if(y1-34>y0)PO(b,id=='B'?NEG:PELS[id].sub,null,0);PO(b2,id=='A'?'#7d1a2a':'#a9c6ea',NE,G1*.7)}}}
 // cuello
 const nu=L_(0,-284),hc=q.cab.p?q.cab.p:mas(nu,rot([0,-1],lerp(q.a1,q.cab.rol||0,.5)),128*(q.cab.cu||1));
 {const a=L_(0,-272),g=Math.atan2(hc[0]-a[0],-(hc[1]-a[1])),w=36,f=[Math.cos(g)*w,Math.sin(g)*w],pc=MANC[id].d,b=mez(a,hc,.62);PO([men(a,f),men(b,f),mas(b,f),mas(a,f)],pc,null,0);L([men(a,f),men(b,f)],NE,G1);L([mas(a,f),mas(b,f)],NE,G1);x.save();x.globalAlpha=.35;PO([mas(men(b,f),[0,-10]),mas(mas(b,f),[0,-10]),mas(mas(b,f),men(a,b),.45),mas(men(b,f),men(a,b),.25)],PELS[id].sub,null,0);x.restore()}
 const cab=()=>{x.save();x.translate(hc[0],hc[1]);const k=q.cab.k||1.02;x.scale(k,k);cabeza(id,q.cab);x.restore()},atras=Math.cos(q.cab.yaw)<-.2;
 const cuelloEnc=()=>0;
 if(q.cab.antes)cab();torso(id,q);
 // radio en la cintura
 if(id=='A'){const a=-62*RAD,X=100*Math.sin(a)*c+72*Math.cos(a)*s,n=Math.cos(a+q.yt);if(n>-.1){x.save();x.translate(...rot([X,30],q.a0));x.rotate(q.a0);x.scale(.45+.55*Math.max(0,n),1);R(-15,0,30,48,'#1d1c22',NE,3.4,5);R(-10,9,20,15,'#e9e6e4',NE,1.6,2);R(-9,30,18,4,'#4d4b57',null,0,2);L([[8,0],[9,-22]],'#1d1c22',5);x.restore()}}
 if(!q.cab.antes)cab();
 de.sort((a,b)=>q[a[0]].z-q[b[0]].z).forEach(e=>br(...e));
 return{SD,SI,hc}}
