// Personajes de este video: T = entrenador, H = Hector, B/C/D = los de los pufs. Pijama navideña amarilla completa.
Object.assign(PER,{
T:{piel:'#6b4331',som:'#533123',sub:'#452719',labio:'#8a5247',lab2:'#a06a5c',pelo:'#17120f',barba:'#120e0d',ceja:'#0f0b0a',ojo:'#22130c',gorro:'#b8141f',gor2:'#8e0d17',zap:['#17161b','#2b2a31','#c4242f'],med:'#1d1c22'},
H:{...PER.P,zap:['#f4f2f5','#ffffff','#ee9fb0'],med:'#f3f3f6',gorro:'#7d1020',gor2:'#5c0a16'},
B:{piel:'#c98f69',som:'#a9724f',sub:'#946042',labio:'#aa6656',lab2:'#c58573',pelo:'#15131a',barba:'#231a18',ceja:'#171214',ojo:'#2c190f',zap:['#17161b','#2b2a31','#55545f'],med:'#c98f69'},
C:{...PER.N,piel:'#8a5a41',som:'#6d432f',sub:'#5e3826',zap:['#17161b','#2b2a31','#55545f'],med:'#8a5a41'},
D:{...PER.N,piel:'#9c6448',som:'#7d4c35',sub:'#6e412c',zap:['#17161b','#2b2a31','#55545f'],med:'#9c6448'}});
const PJ={a:'#f6c51d',s:'#dea714',v:'#1c7a3c',v2:'#135a2b',r:'#d3202c',c:'#fff7e4',n:'#17130f'};
// ---------- texturas de la pijama
const copo=(X,Y,r,f=PJ.c,g=0)=>{x.save();x.translate(X,Y);x.rotate(g);x.fillStyle=f;x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos,s=Math.sin;x.moveTo(c(a)*r*.10,s(a)*r*.10);x.lineTo(c(a-.30)*r*.62,s(a-.30)*r*.62);x.lineTo(c(a)*r,s(a)*r);x.lineTo(c(a+.30)*r*.62,s(a+.30)*r*.62);x.closePath()}x.fill();x.restore()};
const pino=(X,Y,h,w,f=PJ.v)=>{const p=[[X,Y-h]];for(let i=1;i<=3;i++){const t=i/3;p.push([X+w*.5*t,Y-h+h*t]);if(i<3)p.push([X+w*.22*t,Y-h+h*t])}const q=p.slice(1).reverse().map(([a,b])=>[2*X-a,b]);PO([...p,...q],f,PJ.v2,1.6)};
const zig=(X0,X1,Y,a,p,c,w)=>{const q=[];for(let X=X0,i=0;X<=X1;X+=p,i++)q.push([X,Y+(i%2?a:-a)]);L(q,c,w)};
const cadena=(X0,X1,Y,r,c)=>{for(let X=X0;X<=X1;X+=r*3.4){PO([[X-r,Y],[X,Y-r*.8],[X+r,Y],[X,Y+r*.8]],null,c,2.6);L([[X+r,Y],[X+r*2.4,Y]],c,2.6)}};
const fran=(X0,X1,Y0,Y1,c,n,r,g=0)=>{F0(X0,Y0,X1-X0,Y1-Y0,c);const d=(X1-X0)/n;for(let i=0;i<n;i++)copo(X0+d*(i+.5),(Y0+Y1)/2,r,PJ.c,g)};
const F0=(X,Y,w,h,f)=>{x.fillStyle=f;x.fillRect(X,Y,w,h)};
const tex=(X0,Y0,w,h,f,e=2.4)=>{const c=document.createElement('canvas');c.width=Math.ceil(w*e);c.height=Math.ceil(h*e);const v=x;usa(c.getContext('2d'));x.scale(e,e);x.translate(-X0,-Y0);f();usa(v);return{c,X0,Y0,w,h}};
const pinta=t=>{x.imageSmoothingQuality='high';x.drawImage(t.c,t.X0,t.Y0,t.w,t.h)};
const TEX={};
// logo: la S de dos olas con gorrito y SENDWAVE
const logoS=()=>{x.save();x.translate(8,-178);x.scale(.90,.90);
 C([[-44,-24],[-46,-46],[-30,-64],[2,-72],[34,-62],[46,-38]],PJ.r,PJ.n,2);C([[30,-60],[48,-48],[58,-26]],null,PJ.n,13,false);C([[30,-60],[48,-48],[58,-26]],null,PJ.r,9,false);
 const p=new Path2D('M46 -22C30 -46 -8 -50 -30 -36C-52 -20 -34 4 -4 6C22 8 34 12 46 26C48 0 30 -12 6 -14C-12 -16 -16 -22 -4 -24C12 -28 30 -28 46 -6Z');P(p,PJ.n,null,0);
 x.save();x.translate(-2,30);x.rotate(Math.PI);x.translate(-0,0);P(p,PJ.n,null,0);x.restore();
 C([[-48,-22],[-40,-40],[-8,-52],[28,-48],[48,-32],[46,-22],[26,-38],[-8,-42],[-36,-28]],'#fff',PJ.n,1.8);EL(58,-20,9,9,'#fff',PJ.n,1.8);x.restore();
 MO('SENDWAVE',8,-93,29,PJ.n,0,'center',.92)};
const casa3=()=>{x.save();x.translate(0,-214);x.scale(.86,.9);MO('CASA',-26,-4,34,PJ.n,0,'center',1.02,600);MO('3',44,4,62,PJ.n,0,'center',.95);MO('alofoke',-2,17,10,PJ.r);x.restore();
 EL(6,-138,38,38,'#fbe9a6',null,0);const q='#17130f';C([[-78,-138],[-72,-128],[-50,-126],[-44,-142],[-52,-140],[-60,-146],[-74,-146]],q,null,0);C([[-84,-120],[-70,-114],[-40,-118]],null,q,3,false);EL(-62,-150,6,6,PJ.r,null,0);for(let i=0;i<3;i++){const X=-18+i*34,Y=-134-i*5;C([[X-12,Y],[X,Y-5],[X+10,Y-3],[X+8,Y+4],[X-10,Y+5]],q,null,0);L([[X+8,Y-2],[X+13,Y-13]],q,4);L([[X+12,Y-14],[X+7,Y-22]],q,1.8);L([[X+13,Y-14],[X+17,Y-22]],q,1.8);L([[X-10,Y+3],[X-17,Y+11]],q,2.4);L([[X+7,Y+3],[X+15,Y+9]],q,2.4);L([[X-26,Y+3],[X-10,Y+1]],q,1.4)}
 x.save();x.translate(0,-14);C([[-92,-26],[-60,-40],[0,-44],[60,-40],[92,-26],[92,-14],[-92,-14]],'#fdf6ec',null,0);pino(-66,-34,46,32);pino(66,-32,52,36);PO([[-30,-66],[28,-66],[28,-32],[-30,-32]],'#c8202b','#5a0d12',2);PO([[-38,-62],[-16,-86],[18,-86],[38,-62]],'#fff','#8a99ad',2);R(10,-96,10,16,'#c8202b','#5a0d12',1.6);for(const X of[-22,-6,12])R(X,-58,10,12,'#ffd75a','#5a0d12',1.6);
 for(const[X,c,d]of[[-44,PJ.v,PJ.r],[-22,PJ.r,PJ.c],[6,PJ.v,PJ.r],[32,PJ.r,PJ.v]]){R(X,-28,18,14,c,'#3a0d10',1.4);L([[X+9,-28],[X+9,-14]],d,3)}x.restore()};
const telas=()=>{
 const flojo=(X0,X1,Y0,Y1,s,n)=>{const r=semilla(s);for(let i=0;i<n;i++)copo(X0+r()*(X1-X0),Y0+r()*(Y1-Y0),9+r()*5,'#fbdf6a',r())};
 const base=()=>{F0(-140,-330,280,420,PJ.a);flojo(-100,100,-240,-60,5,9)};
 const bajo=()=>{fran(-133,133,-14,14,PJ.r,11,10);L([[-140,-15],[140,-15]],'#9c1520',2);F0(-140,14,280,80,PJ.a)};
 const pinos=()=>{for(let i=0;i<9;i++)pino(-112+i*28,-15,i%2?44:60,30)};
 const yugo=(todo)=>{for(const s of todo?[0]:[-1,1]){x.save();if(s){x.translate(s*46,-268);x.rotate(s*.40)}else x.translate(0,-262);const a=s?(s<0?-110:-8):-140,b=s?(s<0?8:110):140;zig(a,b,-21,3.4,6,PJ.v,2.6);F0(a,-14,b-a,27,PJ.r);for(let X=a+13;X<b;X+=22)copo(X,-.5,11.5);zig(a,b,20,3.4,6,PJ.v,2.6);x.restore()}};
 for(const m of[1,-1]){TEX['f'+m]=tex(-140,-330,280,420,()=>{base();yugo(false);x.save();if(m<0){x.translate(16,0);x.scale(-1,1)}logoS();x.restore();pinos();bajo()});
  TEX['e'+m]=tex(-140,-330,280,420,()=>{base();yugo(true);x.save();x.scale(m,1);casa3();x.restore();bajo()})}
 // manga: brazo (0..138) y antebrazo (0..128); x = largo, y = ancho
 const bz=(X0,X1,c,n,r)=>{F0(X0,-70,X1-X0,140,c);const d=140/n;for(let i=0;i<n;i++)copo((X0+X1)/2,-70+d*(i+.5),r)};
 const zv=(X,c)=>{const q=[];for(let y=-70,i=0;y<=70;y+=8,i++)q.push([X+(i%2?5:-5),y]);L(q,c,4)};
 TEX.bz=tex(-60,-70,210,140,()=>{F0(-60,-70,210,140,PJ.a);zv(16,PJ.r);bz(30,82,PJ.v,3,21);for(const y of[-46.7,0,46.7]){PO([[34,y+23],[40,y+19],[46,y+23],[40,y+27]],PJ.c,null,0);PO([[66,y+23],[72,y+19],[78,y+23],[72,y+27]],PJ.c,null,0)}zv(96,PJ.r);flojo(108,140,-50,50,3,3)});
 TEX.an=tex(-60,-70,240,140,()=>{F0(-60,-70,240,140,PJ.a);flojo(-20,20,-50,50,8,3);zv(36,PJ.r);bz(48,76,PJ.v,5,12);bz(80,104,PJ.r,5,11);F0(106,-70,80,140,PJ.v)});
 TEX.mu=tex(-70,-80,300,160,()=>{F0(-70,-80,300,160,PJ.a);x.save();x.rotate(Math.PI/2);cadena(-78,80,-52,7,PJ.v);cadena(-74,80,-72,6,PJ.r);x.restore();bz(92,138,PJ.r,4,20)});
 TEX.es=tex(-70,-80,360,160,()=>{F0(-70,-80,360,160,PJ.a);for(let i=0;i<6;i++){x.save();x.translate(66,-70+i*28);x.rotate(-Math.PI/2);pino(0,0,i%2?46:60,29);x.restore()}x.save();x.rotate(Math.PI/2);cadena(-78,80,-82,6.5,PJ.v);x.restore();bz(98,138,PJ.r,4,18);zv(158,PJ.r);F0(180,-80,120,160,PJ.v)})};
// ---------- gorro
const pompon=(X,Y,r=19)=>{const a=[];for(let i=0;i<14;i++){const t=i*Math.PI/7,k=r*(i%2?1.05:.93);a.push([X+Math.cos(t)*k,Y+Math.sin(t)*k])}C(a,'#fbfaf7',NE,3);C([[X-r*.4,Y+r*.35],[X,Y+r*.55],[X+r*.45,Y+r*.25]],null,'#cfcbd2',2.2,false)};
const banda=a=>{C(a,'#fbfaf7',NE,G1,true,.5);recorta(curva(a,true,.5),()=>{for(let i=0;i<13;i++){const X=-92+i*15.5;C([[X,-26+(i%2)*9-20],[X+5,-20+(i%2)*9-20],[X+11,-24+(i%2)*9-20]],null,'#d8d4da',2.2,false)}})};
// k: 1 la punta cae hacia la cara, -1 hacia la nuca. va = vaiven
const gorro=(c,k,va=0,dy=0)=>{x.save();x.translate(0,dy);
 const cola=(s,X,Y)=>{x.save();x.translate(X,Y);x.rotate(va*.5);const p=s>0?[[-46,2],[10,-14],[44,4],[66,34],[72,62],[52,68],[36,44],[4,26]]:[[46,2],[-6,-16],[-40,2],[-62,34],[-68,66],[-46,70],[-30,44],[2,26]];C(p,c.gorro,NE,G1);C(s>0?[[4,8],[34,24],[52,56]]:[[-2,8],[-30,24],[-48,56]],null,c.gor2,3.4,false);x.save();x.translate(s*62,72);x.rotate(va*.6);pompon(0,12);x.restore();x.restore()};
 if(k<0)cola(-1,-44,-132);
 C([[-88,-44],[-94,-84],[-80,-124],[-46,-154],[2,-164],[46,-154],[78,-122],[88,-80],[86,-44],[0,-62]],c.gorro,NE,G1);recorta(curva([[-88,-44],[-94,-84],[-80,-124],[-46,-154],[2,-164],[46,-154],[78,-122],[88,-80],[86,-44],[0,-62]]),()=>{C([[-100,-40],[-98,-150],[-50,-164],[-66,-110],[-60,-40]],c.gor2,null,0)});lineas(k>0?[[-20,-158],[10,-140],[24,-112]]:[[20,-158],[-10,-142],[-28,-116]],c.gor2,3.4);
 if(k>0)cola(1,46,-132);
 banda([[-98,-40],[-88,-62],[-50,-76],[0,-82],[50,-78],[86,-66],[97,-46],[90,-26],[50,-32],[4,-34],[-46,-28],[-84,-14],[-98,-20]]);x.restore()};
const gorroE=(c,va=0)=>{C([[-90,-30],[-96,-84],[-86,-140],[-70,-158],[-30,-150],[0,-154],[34,-150],[72,-160],[88,-136],[96,-84],[90,-30]],c.gorro,NE,G1);lineas([[-60,-140],[-52,-90],[-56,-50]],c.gor2,3.2);lineas([[58,-140],[54,-90],[58,-50]],c.gor2,3.2);
 banda([[-98,-24],[-92,-50],[-50,-46],[0,-40],[50,-46],[92,-50],[98,-24],[88,-4],[44,8],[0,12],[-44,8],[-88,-4]]);
 x.save();x.translate(0,-120);x.rotate(va*.35);C([[-30,-24],[0,-34],[30,-24],[26,40],[16,104],[-16,104],[-26,40]],c.gorro,NE,G1);lineas([[0,-14],[3,40],[0,92]],c.gor2,3.2);pompon(0,122,21);x.restore()};
Object.assign(CAB,{
H(o){CAB.P({...o});gorro(PER.H,1,o.va||0,2)},
T(o){const c=PER.T,d=o.op*6;
 const f=camino([[-60,-30],[20,-44],[80,-30],[82,0],[80,24],[86,56],[84,90],[76,120+d],[57,143+d],[27,152+d],[-6,146+d],[-34,128+d*.6],[-55,98],[-68,44],[-76,0]],.5);P(f,c.piel,NE,G1);
 recorta(f,()=>{PO([[-90,-30],[-50,-30],[-48,16],[-53,42],[-90,42]],c.pelo,null,0);
  C([[-80,46],[-53,40],[-48,62],[-38,86],[-22,98],[-8,96],[-1,88],[8,82],[22,80],[38,81],[50,87],[57,96],[68,92],[78,78],[92,64],[92,184],[-80,184]],c.barba,null,0);C([[2,98],[12,94],[25,93],[40,94],[50,99],[47,117+d],[25,123+d],[5,117+d]],c.piel,null,0);x.globalAlpha=.35;C([[-46,54],[-30,58],[-14,72],[-24,84],[-40,72]],c.som,null,0);x.globalAlpha=1});P(f,null,NE,G1);lineas([[-53,16],[-48,42],[-52,48]],NE,2.2);
 oreja(-69,50,c);
 cejaB(-12,8,28,c,o.al,o.ce,1,1.1);cejaB(57,6,20,c,o.al,o.ce,-1,1.1);ojoR(-12,32,17,c,{...o,abre:(o.abre||1)*.92});ojoR(55,31,14,c,{...o,abre:(o.abre||1)*.92});lineas([[37,24],[33,38],[36,52]],c.sub,2.2);
 lineas([[3,62],[-2,73],[4,82],[14,80],[23,85],[32,80],[43,81],[50,74],[45,63]],NE,2.8);lineas([[11,77],[17,75]],NE,2.5);lineas([[33,77],[39,76]],NE,2.5);
 boca(25,107,.96,o.b,c);gorro(c,-1,o.va||0,4)},
B(o){const c=PER.B,d=o.op*6;
 const f=camino([[-66,-46],[-10,-70],[50,-68],[80,-40],[80,20],[86,54],[82,90],[70,118+d],[48,138+d],[22,145+d],[-8,138+d],[-38,118+d*.6],[-58,92],[-70,44],[-78,0]],.5);P(f,c.piel,NE,G1);
 recorta(f,()=>{PO([[-90,-60],[-46,-60],[-48,14],[-54,30],[-90,30]],c.pelo,null,0);C([[-2,122+d],[22,116+d],[46,122+d],[44,150+d],[0,150+d]],c.barba,null,0);x.globalAlpha=.5;C([[2,96],[24,90],[46,95],[24,97]],c.barba,null,0);x.globalAlpha=1});P(f,null,NE,G1);oreja(-70,46,c);
 P(camino([[-86,20],[-96,-20],[-92,-66],[-70,-104],[-40,-116],[-20,-130],[16,-122],[44,-128],[70,-104],[88,-84],[90,-50],[84,-18],[70,-38],[50,-30],[34,-44],[10,-30],[-14,-42],[-34,-28],[-48,-34],[-54,0],[-66,8]],.5),c.pelo,NE,G1);for(const q of[[[-70,-80],[-50,-100],[-24,-104]],[[-10,-60],[14,-88],[44,-92]],[[-60,-40],[-40,-64],[-20,-70]],[[40,-60],[60,-70],[74,-56]]])lineas(q,'#3d3946',3);
 cejaB(-12,2,25,c,o.al*.5,o.ce,1);cejaB(57,1,17,c,o.al*.5,o.ce,-1);
 for(const v of[[[-40,14],[-8,12],[18,15],[16,36],[-6,44],[-32,40]],[[36,15],[60,12],[82,14],[80,36],[60,43],[40,37]]])P(camino(v,.4),'#121118',NE,3);lineas([[16,20],[27,17],[38,20]],'#0e0d11',5);lineas([[-40,18],[-72,22]],'#0e0d11',5);lineas([[-28,20],[-14,34]],'#5a5868',3);lineas([[46,20],[56,32]],'#5a5868',3);
 lineas([[6,64],[2,74],[8,81],[17,79],[25,83],[32,79],[42,80],[47,74],[43,65]],NE,2.7);boca(25,103,.92,o.b,c)},
C(o){const g=PER.N;PER.N=PER.C;CAB.N(o);PER.N=g},D(o){const g=PER.N;PER.N=PER.D;CAB.N(o);PER.N=g}});
Object.assign(CABE,{
H(o){CABE.P(o);gorroE(PER.H,o.va||0)},
T(o){const c=PER.T;craneo(c);PO([[-72,-10],[72,-10],[70,50],[44,78],[-44,78],[-70,50]],degr(0,20,0,80,c.pelo,c.pelo+'00'),null,0);C([[-72,58],[-62,80],[-52,108],[-70,92]],c.barba,null,0);C([[72,58],[62,80],[52,108],[70,92]],c.barba,null,0);gorroE(c,o.va||0)},
B(o){const c=PER.B;craneo(c);C([[-84,30],[-94,-30],[-80,-84],[-44,-116],[0,-124],[44,-116],[80,-84],[94,-30],[84,30],[50,70],[0,78],[-50,70]],c.pelo,NE,G1);for(const X of[-50,-20,14,46])lineas([[X,-90],[X+8,-40],[X-2,10]],'#3d3946',3)}});
// ---------- cuerpo
MAN.agarra=c=>{MAN.puno(c)};
const LB=138,LA=128;
const largo=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])||1;
// segmentos con tela: contorno unico, relleno estampado
const estampa=(p,t,a,b,L0,esp)=>{x.save();x.clip(p);x.translate(a[0],a[1]);x.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));x.scale(largo(a,b)/L0,esp||1);pinta(t);x.restore()};
const tubo=(S,osc)=>{x.lineJoin=x.lineCap='round';x.strokeStyle=NE;x.lineWidth=G1*2;S.forEach(s=>x.stroke(s.p));S.forEach(s=>{x.fillStyle=PJ.a;x.fill(s.p);estampa(s.p,s.t,s.a,s.b,s.L)});if(osc){const q=new Path2D();S.forEach(s=>q.addPath(s.p));x.save();x.globalAlpha=.20;x.fillStyle='#5a2a00';x.fill(q);x.restore()}};
const BR=[47,43,40,31];
const doblez=(S,E,M,w)=>{const a1=Math.atan2(E[1]-S[1],E[0]-S[0]),a2=Math.atan2(M[1]-E[1],M[0]-E[0]),d=Math.abs(((a2-a1)*180/Math.PI+540)%360-180);if(d<34)return;const v=mez(S,M,.5),u=[v[0]-E[0],v[1]-E[1]],l=Math.hypot(...u)||1,i=[E[0]+u[0]/l*w*.95,E[1]+u[1]/l*w*.95];lineas([i,mez(i,E,.45),mez(i,mez(E,S,.2),.75)],NE,2.8)};
// brazo por puntos
const brazoP=(id,S,E,M,t,s,extra,osc)=>{const c=PER[id],an=90-Math.atan2(M[1]-E[1],M[0]-E[0])*180/Math.PI;if(t!='nada')mano(c,mas(M,pol(an,8)),an,t,s);
 tubo([{p:cono(S,BR[0],E,BR[1]),t:TEX.bz,a:S,b:E,L:LB},{p:cono(E,BR[2],mez(E,M,.93),BR[3]),t:TEX.an,a:E,b:M,L:LA}],osc);doblez(S,E,M,BR[1]);if(extra)extra(mas(M,pol(an,46)),an)};
const codo=(S,M,k,l1=LB,l2=LA)=>{const d=Math.min(l1+l2-.5,Math.max(Math.abs(l1-l2)+4,largo(S,M))),a=Math.atan2(M[1]-S[1],M[0]-S[0]),b=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));return[S[0]+Math.cos(a-b*k)*l1,S[1]+Math.sin(a-b*k)*l1]};
const alcance=(S,M,m)=>{const d=largo(S,M);return d<m?M:mez(S,M,m/d)};
const zapN=(id,p,g=0,esp=1)=>{const z=PER[id].zap;x.save();x.translate(...p);x.rotate(g);x.scale(esp,1);P(camino([[-32,-26],[-38,2],[-36,22],[20,24],[82,22],[92,10],[84,-4],[58,-12],[34,-30],[10,-36]],.42),z[0],NE,G1);P(camino([[-38,14],[20,18],[90,12],[92,24],[78,31],[10,32],[-34,30]],.3),z[1],NE,3);C([[-30,2],[-10,8],[14,0],[40,-6],[20,8],[-10,16],[-32,14]],z[2],null,0);for(let i=0;i<3;i++)L([[24+i*13,-23+i*7],[36+i*13,-10+i*5]],z[2],3.4);x.restore()};
const zapNE=(id,p,g=0)=>{const z=PER[id].zap;x.save();x.translate(...p);x.rotate(g);P(camino([[-26,-26],[-34,4],[-36,22],[36,22],[34,4],[26,-26]],.4),z[0],NE,G1);P(camino([[-38,16],[0,20],[38,16],[36,30],[-36,30]],.3),z[1],NE,3);C([[-10,-22],[10,-22],[12,10],[-12,10]],z[2],null,0);x.restore()};
// suela vista de frente (pies levantados atras)
const zapS=(id,p,g=0,k=1)=>{const z=PER[id].zap;x.save();x.translate(...p);x.rotate(g);x.scale(k,k);P(camino([[-26,30],[-34,-10],[-24,-44],[0,-54],[24,-44],[34,-10],[26,30],[0,38]],.5),z[1],NE,G1);for(let i=0;i<4;i++)L([[-18,-32+i*17],[18,-32+i*17]],z[2]==='#c4242f'?z[2]:'#c9c4d2',3);x.restore()};
const PIE=[60,52,50,37];
const piernaP=(id,H,K,T,osc,zp)=>{const e=(q)=>q;x.lineJoin='round';const c=PER[id],u=mez(K,T,1.0),d=[(T[0]-K[0])/largo(K,T),(T[1]-K[1])/largo(K,T)];
 const s=cono(mez(K,T,.9),25,[T[0]+d[0]*14,T[1]+d[1]*14],23);x.strokeStyle=NE;x.lineWidth=G1*2;x.stroke(s);x.fillStyle=c.med;x.fill(s);zp();
 tubo([{p:cono(H,PIE[0],K,PIE[1]),t:TEX.mu,a:H,b:K,L:PL},{p:cono(K,PIE[2],mez(K,T,.98),PIE[3]),t:TEX.es,a:K,b:T,L:PL}],osc);
 const q=Math.abs(((Math.atan2(T[1]-K[1],T[0]-K[0])-Math.atan2(K[1]-H[1],K[0]-H[0]))*180/Math.PI+540)%360-180);if(q>40)doblez(H,K,T,PIE[1])};
const TOR={pe:1.12,ci:1.10,do:1.00,la:14,ho:88};
const torso=(v,m)=>{const u=TOR,la=u.la,T=v?[[-34,-302],[-62,-288],[-88*u.pe,-262],[-98*u.pe,-222],[-97*u.pe,-150],[-92*u.ci,-70],[-92*u.do,la],[0,la+7],[92*u.do,la],[92*u.ci,-70],[97*u.pe,-150],[98*u.pe,-222],[88*u.pe,-262],[62,-288],[36,-302]]:[[-34,-300],[-62,-286],[-88*u.pe,-262],[-98*u.pe,-222],[-96*u.pe,-150],[-92*u.ci,-70],[-92*u.do,la],[0,la+7],[90*u.do,la],[92*u.ci,-70],[95*u.pe,-150],[94*u.pe,-222],[82*u.pe,-262],[60,-286],[40,-300]],p=camino(T,.42);P(p,PJ.a,NE,G1);recorta(p,()=>pinta(TEX[(v?'e':'f')+(m<0?-1:1)]));P(p,null,NE,G1)};
const cadena2=(id)=>{if(id=='H'){C([[-40,-292],[-24,-244],[10,-222],[42,-244],[50,-292]],null,NE,5,false);R(3,-228,15,16,'#eceaf2',NE,2.4,5)}else if(id=='T'){C([[-40,-292],[-26,-262],[8,-248],[40,-262],[50,-292]],null,NE,6,false);C([[-40,-292],[-26,-262],[8,-248],[40,-262],[50,-292]],null,'#dfe2ec',3.2,false);C([[-34,-292],[-18,-232],[10,-208],[38,-234],[46,-292]],null,'#241a18',3.4,false)}};
const bola=(m,r=21)=>{EL(m[0],m[1],r,r,'#fdfcf8',NE,3.4);for(const s of[-1,1]){C([[m[0]+s*r*.75,m[1]-r*.62],[m[0]+s*r*.30,m[1]],[m[0]+s*r*.75,m[1]+r*.62]],null,'#d2202c',2.6,false)}};
const guanteA=(m,g=0,k=1)=>{x.save();x.translate(...m);x.rotate(g);x.scale(k,k);C([[-44,26],[-54,-8],[-46,-44],[-28,-58],[-14,-50],[0,-64],[16,-52],[34,-54],[46,-30],[44,4],[58,-8],[66,6],[54,30],[28,46],[-14,48]],'#2438b8',NE,G1);for(const q of[[[-24,-50],[-20,-16],[-10,10]],[[2,-56],[2,-18],[4,8]],[[28,-46],[22,-14],[16,10]]])lineas(q,'#141f78',3.2);C([[-28,14],[2,2],[34,16],[20,36],[-14,38]],'#1a2990',NE,2.6);lineas([[-36,-6],[-6,-14],[40,-8]],'#f2f3ff',2.4);x.restore()};
const cuerpoSombra=(X,Y,w)=>{x.save();x.globalAlpha=.30;x.translate(X,Y);x.scale(1,.15);EL(0,0,w,w*.86,'#04200c',null,0);x.restore()};
// p: igual que en el pelotero + MA/MF (manos por puntos, respecto a la cadera), KA/KF lado del codo, FN/FF pies
function gente(id,p,o){const HN=[-44,0],HF=[42,0],fy=PL*2+22-p.h,FN=p.FN||[-60+p.pa,fy-(p.la||0)],FF=p.FF||[62+p.pf,fy-10-(p.lf||0)],m=o.m||1,esq=p.v;
 if(!o.sinSombra)cuerpoSombra((FN[0]+FF[0])/2+16,fy+18,Math.abs(FF[0]-FN[0])/2+130);
 const pie=(H,F,k,g,osc,mo)=>{let T=[F[0]-4,F[1]-22],q=p.rec?mez(H,T,.5):rod(H,T,k);if(mo){q=mez(q,mo[0],p.mo.w);T=mez(T,mo[1],p.mo.w);F=[T[0]+4,T[1]+22];g=(g||0)*(1-p.mo.w)+mo[2]*p.mo.w}piernaP(id,H,q,T,osc,()=>(p.v?zapNE:zapN)(id,F,g||0))};
 const Q=()=>{pie(HF,FF,p.kF||1,p.gF,true,p.mo&&p.mo.pf);pie(HN,FN,p.kN||(p.r==2?-1:1),p.gN,false,p.mo&&p.mo.pa)};
 if(!p.arriba)Q();
 x.save();x.rotate(p.t*Math.PI/180);const inv=q=>{const a=-p.t*Math.PI/180;return[q[0]*Math.cos(a)-q[1]*Math.sin(a),q[0]*Math.sin(a)+q[1]*Math.cos(a)]};
 const SN=[-TOR.ho+(p.v?-14:8),-222],SF=[TOR.ho+(p.v?14:-10),-222];
 const pza=q=>o.obj&&o.obj[q]?(M,a)=>{if(o.obj[q]=='bola')bola(M);else{x.save();x.translate(M[0],M[1]);x.rotate(-p.t*Math.PI/180);guanteA([0,6],0,1.15);x.restore()}}:null;
 const bra=(S,A,Mp,k,t,s,ex,osc,mo)=>{let E,M;if(Mp){M=alcance(S,inv(Mp),LB+LA-2);E=codo(S,M,k)}else{E=mas(S,pol(A[0],LB));M=mas(E,pol(A[1],LA))}if(mo){E=mez(E,mo[0],p.mo.w);M=mez(M,mo[1],p.mo.w)}brazoP(id,S,E,M,t,s,ex,osc)};
 const lej=()=>bra(SF,p.f,p.MF,p.KF||-1,p.mf,p.sf??1,pza('f'),!p.v&&!p.fd,p.mo&&p.mo.f),cer=()=>bra(SN,p.a,p.MA,p.KA||1,p.ma,p.sa??-1,pza('a'),false,p.mo&&p.mo.a);
 if(p.v){const ade=(q,M)=>M?0:Math.abs(q[0])>24&&Math.abs(q[0])<100||Math.abs(q[1])>70&&Math.abs(q[0])<100;const A=p.dv??(ade(p.a)?1:0),B=p.dw??(ade(p.f)?1:0);if(B)lej();if(A)cer();
  PO([[-92,-50],[92,-50],[100,14],[30,40],[-30,40],[-100,14]],PJ.a,null,0);torso(true,m);
  {const w=36;PO([[-w,-340],[w,-340],[w+4,-294],[-w-4,-294]],PER[id].piel,null,0);L([[-w,-336],[-w-3,-296]],NE,G1);L([[w,-336],[w+3,-296]],NE,G1);const K=[[-48,-300],[-20,-288],[20,-288],[48,-300]];lineas(K,NE,17);lineas(K,PJ.v,10)}
  x.save();x.translate(0,-290);x.rotate(p.c*Math.PI/180);x.translate(0,-139);CABE[id](o);x.restore();if(!B)lej();if(!A)cer();x.restore();return}
 if(!p.fd)lej();
 const cu=36,hp=[6,-288],pc=(X,Y)=>{const a=p.c*Math.PI/180,dx=X-hp[0],dy=Y-hp[1];return[hp[0]+dx*Math.cos(a)-dy*Math.sin(a),hp[1]+dx*Math.sin(a)+dy*Math.cos(a)]};
 PO([[-92,-50],[90,-50],[98,14],[30,40],[-30,40],[-98,14]],PJ.a,null,0);
 {const A=pc(-cu+2,-330),B=pc(cu+4,-330);PO([A,B,[cu+8,-270],[-cu-2,-270]],PER[id].piel,null,0);L([A,[-cu-2,-290]],NE,G1);L([B,[cu+8,-290]],NE,G1)}
 torso(false,m);{const a=[[-44,-302],[-32,-277],[8,-264],[43,-277],[50,-302]];C(a,PER[id].piel,null,0,true,.5);C(a,null,NE,17,false);C(a,null,PJ.v,10,false);cadena2(id)}
 if(p.fd&&p.fd!=2)lej();
 const cabz=()=>{x.save();x.translate(...hp);x.rotate(p.c*Math.PI/180);x.translate(-2-hp[0],-429-hp[1]);CAB[id](o);x.restore()};
 if(p.ca)cer();cabz();if(p.fd==2)lej();if(!p.ca)cer();
 x.restore();if(p.arriba)Q()}
// ---------- lagartijas
const palmaP=(id,p,g,s=1)=>{const c=PER[id];x.save();x.translate(...p);x.rotate(g);x.scale(s,1);P(camino([[-20,-22],[14,-20],[20,-8],[40,-14],[46,-8],[28,2],[52,2],[54,10],[30,10],[46,20],[42,26],[20,20],[24,32],[16,35],[4,22],[-6,26],[-22,16]],.36),c.piel,NE,3.4);x.restore()};
// de lado, cabeza a la derecha, espalda hacia la camara. u: 0 abajo, 1 arriba. ab: apertura de piernas; cb giro de la cabeza
function flexL(id,p,o){const u=p.u,c=p.cin??.35,Y=-(112+150*u)-5*(c-.4),S=[0,Y],A=[-690+(p.ac||0),-46],Hy=mx0(-62,-(172+40*u),c),dy=Hy-Y,H=[-Math.sqrt(Math.max(1,296*296-dy*dy)),Hy],cc=Math.max(0,Math.min(1,c));
 x.save();x.globalAlpha=.32;x.translate(-280,26);x.scale(1,.12);EL(0,0,480,330,'#04200c',null,0);x.restore();
 const ab=p.ab??70,g=Math.atan2(A[1]-H[1],A[0]-H[0]);
 const T2=[A[0]+(p.fx||30),A[1]-ab],T1=[A[0],A[1]+(p.ny||6)];
 const pr=(h,T,osc,k)=>{const K=mas(mez(h,T,.5),[0,(p.fd&&osc?-p.fd:0)+(1-cc)*(osc?6:16)-Math.max(0,c-1.2)*40]),gg=Math.atan2(T[1]-K[1],T[0]-K[0]);piernaP(id,h,K,T,osc,()=>{x.save();x.translate(T[0]+Math.cos(gg)*18,T[1]+Math.sin(gg)*18);x.rotate(gg-Math.PI/2);x.scale(k,1);zapN(id,[0,22]);x.restore()})};
 pr([H[0]-6,H[1]-30],T2,true,-1);
 // brazo lejano: codo hacia atras y arriba
 const loc=Math.atan2(S[1]-H[1],S[0]-H[0]),Sf=[S[0]-52,S[1]-46],Mf=[S[0]+64,-40],Sn=[S[0]-58,S[1]+40],Mn=[S[0]-20,22];
 {const E=codo(Sf,Mf,p.kf||-1);palmaP(id,mas(Mf,[6,14]),.1,1);brazoP(id,Sf,E,Mf,'nada',1,null,true)}
 pr([H[0]-4,H[1]+30],T1,false,-1);
 x.save();x.translate(...H);x.rotate(loc+Math.PI/2);x.scale(.86,1);torso(true,o.m||1);{const K=[[-46,-298],[-20,-288],[20,-288],[46,-298]];PO([[-34,-372],[34,-372],[40,-296],[-40,-296]],PER[id].piel,NE,G1);lineas(K,NE,17);lineas(K,PJ.v,10)}x.restore();
 const cab=()=>{x.save();const cx=S[0]+128,cy=S[1]-40+(p.ch||0);x.translate(cx,cy);x.rotate((p.cb??38)*Math.PI/180);x.scale(.98,.98);x.translate(0,-10);CAB[id](o);x.restore()};
 cab();{const E=codo(Sn,Mn,-1);palmaP(id,mas(Mn,[8,12]),.15,1);brazoP(id,Sn,E,Mn,'nada',1)}}
// de frente a la camara, cuerpo hacia el fondo. dx: hacia donde quedan los pies
function flexF(id,p,o){const u=p.u,c=p.cin??.35,dx=p.dx||0,Sy=-(118+128*u)-4*(c-.4),hy=-(118+128*u)-58-20*(1-u)-74*c;
 x.save();x.globalAlpha=.32;x.translate(dx*.3,10);x.scale(1,.2);EL(0,0,250,260,'#04200c',null,0);x.restore();
 const H=k=>[dx*.55+k*50,hy+6],T=k=>[dx+k*(p.sp||175),-(118+128*u)-86-20*(1-u)-(p.lv||66)-16];
 for(const k of[1,-1]){const h=H(k),t=T(k),K=mez(h,t,.5);zapS(id,[t[0]+k*6,t[1]-24],k*.25,.86);tubo([{p:cono(h,54,K,43),t:TEX.mu,a:mez(h,K,-.5),b:K,L:PL},{p:cono(K,42,t,30),t:TEX.es,a:K,b:t,L:PL}],k>0)}
 // espalda en escorzo
 const q=[[-108,Sy-6],[-92,Sy-58],[dx*.5-88,hy-30],[dx*.55-60,hy-52],[dx*.55,hy-60],[dx*.55+60,hy-52],[dx*.5+88,hy-30],[92,Sy-58],[108,Sy-6],[80,Sy+44],[0,Sy+58],[-80,Sy+44]],pp=curva(q,true,.5);P(pp,PJ.a,NE,G1);recorta(pp,()=>{x.save();x.transform(1,0,-dx*.55/300,.52,dx*.5,Sy+54+.52*0);x.translate(0,-330*.0);x.rotate(Math.PI);x.translate(0,300);pinta(TEX['e'+(o.m<0?-1:1)]);x.restore()});P(pp,null,NE,G1);
 for(const k of[-1,1]){const S=[k*92,Sy+4],M=[k*(p.mx||172),-24],E=[k*(150+66*(1-u)),mx0(Sy+4,-24,.42)-34*(1-u)];palmaP(id,mas(M,[k*4,14]),k>0?.25:-.25,k);brazoP(id,S,E,M,'nada',1,null,k>0)}
 x.save();x.translate(4,Sy-10+(p.ch||0));x.rotate((p.cb||0)*Math.PI/180);x.scale(.98,.96);CAB[id](o);x.restore()}
const mx0=(a,b,t)=>a+(b-a)*t;
