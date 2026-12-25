// Motor de actuacion + guion de escenas. T = segundo del video, t = segundo dentro de la escena, d = duracion, q = cuadro.
let DAT={},Q=0,TT=0;
const voz=id=>{const b=DAT[id];if(!b)return 0;return Math.max(b[Q]||0,((b[Q-1]||0)+(b[Q+1]||0))/2.2)};
const g=(X,Y,s,f,r=0,m=1)=>{x.save();x.translate(X,Y);x.rotate(r);x.scale(s*m,s);f();x.restore()};
const cam=(cx,cy,z,f,r=0,sh=0)=>{x.save();x.translate(540+(sh?Math.sin(Q*2.9)*sh:0),960+(sh?Math.cos(Q*3.7)*sh:0));x.rotate(r+(sh?Math.sin(Q*2.1)*sh*.0006:0));x.scale(z,z);x.translate(-cx,-cy);f();x.restore()};
const ent=(a,b,T=TT)=>cl((T-a)/(b-a)),en=(a,b)=>TT>=a&&TT<b,tem=(a,k=18,d=.35)=>TT>=a&&TT<a+d?k*(1-(TT-a)/d):0;
const mx=(A,B,t)=>{const o={};for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const u=A[k],v=B[k];if(Array.isArray(u||v))o[k]=[0,1].map(i=>lerp((u||v)[i],(v||u)[i],t));else if(typeof(u??v)=='number'&&!['fd','ka','kf','r','ca'].includes(k))o[k]=lerp(u??0,v??0,t);else o[k]=t<.45?u:v;if(o[k]===undefined)delete o[k]}return o};
const mxE=(A,B,t)=>{const o={};for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const u=A[k],v=B[k],z=k=='ip'||k=='ab'?1:0;if(typeof(u??v)=='number')o[k]=lerp(u??z,v??z,cl(t));else o[k]=t<.45?u:v;if(o[k]===undefined)delete o[k]}return o};
// claves: [segundo,pose,expresion]. op: w fase al caminar, corre, p ajustes de pose, e ajustes de cara, exa/exf objeto en mano
let OCU=null;const act=(id,X,Y,s,m,K,op={})=>{if(id==OCU)return;let i=0;while(i<K.length-1&&TT>=K[i+1][0])i++;const k=K[i],ka=K[Math.max(0,i-1)];let u=i?cl((TT-k[0])/.24):1;
 let p=mx({h:0,t:0,c:0,...POSE[ka[1]]},{h:0,t:0,c:0,...POSE[k[1]]},u<1?reb(u):1),e=mxE(EX[ka[2]],EX[k[2]],u*1.6),f=id.charCodeAt(0)*1.7,v=voz(id)*(op.mudo?0:1);
 p={...p,...(op.p||{})};p.c+=Math.sin(Q*.055+f)*1.3+v*-3.2;p.t+=Math.sin(Q*.04+f)*.7;p.sx=(1-u)*(i?.05:0)*Math.sin(u*6)+Math.sin(Q*.09+f)*.004+v*-.012;const B=Math.sin(Q*.09+f)*2.4;p.a=[p.a[0],p.a[1]+B-v*7];p.f=[p.f[0]+v*4,p.f[1]+B-v*9];
 if(op.w!=null){const w=op.w,A=op.corre?86:54;p.pa=(p.pa||0)+Math.sin(w)*A+18;p.pf=(p.pf||0)-Math.sin(w)*A-18;p.la=Math.max(0,Math.cos(w))*(op.corre?62:30);p.lf=Math.max(0,-Math.cos(w))*(op.corre?62:30);p.ga=-Math.max(0,-Math.sin(w))*-.4*(op.corre?1.4:1);p.h=(p.h||0)+(op.corre?18:6)-Math.abs(Math.cos(w))*(op.corre?14:7);if(op.corre){p.t=15;if(!op.man){p.a=[-20-Math.sin(w)*110,-96];p.f=[70+Math.sin(w)*110,-110];p.ma=p.mf='puno';p.fd=0}}else if(op.braz){p.a=[-80-Math.sin(w)*46,-4];p.f=[84+Math.sin(w)*46,-8]}}
 const bl=(Q+Math.floor(f*13))%97,o={...e,...(op.e||{}),op:v,q:Q,m,parp:bl<4&&!(e.pl>.9)&&!op.fijo,exa:op.exa,exf:op.exf,nosom:op.nosom,ropa:op.ropa,baj:op.baj};
 x.save();x.translate(X,Y);x.scale(s*m,s);x.translate(0,-(PL*2+22)+(p.h||0));if(window.REG&&!op.mudo&&!OCU){const M=x.getTransform(),A=(p.t+0)*Math.PI/180,hx_=Math.sin(A)*374,hy_=-Math.cos(A)*374;REG.push([id,M.a*hx_+M.c*hy_+M.e,M.b*hx_+M.d*hy_+M.f,Math.hypot(M.a,M.b)*85,DAT[id]?DAT[id][Q]||0:0])}if(op.alfa!=null)x.globalAlpha=op.alfa;muneco(id,p,o);x.restore()};
const ob=(k,r=0,s=1,dx=0,dy=0)=>({dib:()=>{x.save();x.translate(dx,dy);x.rotate(r);x.scale(s,s);OB[k](Q);x.restore()}}),obA=(k,r=0,s=1)=>({pre:()=>{x.save();x.rotate(r);x.translate(18,0);x.rotate(0);x.scale(s,s);OB[k](Q);x.restore()}});
const PLL=(X,Y,s,o={},m=1,r=0)=>g(X,Y,s,()=>pollo({q:Q,...o}),r,m);
const VIE=[
// 1. la comida familiar: aparece el pollo
[0,1.93,(t,d)=>cam(540,960,1.02+.10*sua(t/d),()=>{fondo('comedor');const u=sua((t-.85)/.3);if(u>0)brilla(540,1000,900*u,Q,.45);
 act('T',165,1620,1.02,1,[[0,'quieto','feliz'],[1.0,'arriba','hambre']]);act('S',400,1560,.95,1,[[0,'cintura','feliz'],[1.06,'boca','susto']]);act('M',690,1560,.95,-1,[[0,'cintura','feliz'],[1.1,'hombros','feliz']]);act('B',925,1620,1.0,-1,[[0,'barriga','feliz'],[1.0,'arriba','hambre']]);
 mesa(1240);fuente(180,1330,1.25,'m');fuente(905,1330,1.25,'e');fuente(140,1455,1.05,'p');fuente(950,1460,1.05,'m');
 if(u>0)luzR(540,1200,430*u,'#fff27a',.75);
 g(540,1440,1.0,()=>{P(cam_([[-250,-12],[250,-12],[210,42],[-210,42]],.2),'#d5dbe6',NE,6);lin([[-190,14],[190,14]],'#fff',5)});
 if(t>.8)PLL(540,1432,1.12,{ex:t>1.45?'malo':'inoc',nosom:1,parp:t<1.4,br:[-.55,-.55],sq:t<1.3?Math.sin((t-.8)*18)*.06:0});
 const c=sua((t-.85)/.42);g(540+c*420,1440-c*900,1,()=>{P(cam_([[-226,-8],[-220,-190],[-130,-390],[0,-450],[130,-390],[220,-190],[226,-8]],.55),'#d9e0ea',NE,7);C([[-160,-120],[-130,-280],[-60,-360]],null,'#fff',20,false);R(-242,-24,484,30,'#b9c1d2',NE,6,12);EL(0,-470,28,26,'#b9c1d2',NE,6)},c*.9)})],
// 2. la doña acusa
[1.93,3.30,(t,d)=>cam(560,880,1.0+.16*reb(t*3),()=>{fondo('cocina');act('D',430,1880,1.78,1,[[0,'cintura','bravo'],[2.02,'acusa','acusa'],[2.7,'explica','bravo']])},0,tem(1.95,14))],
// 3. entra el pollo como villano
[3.30,5.92,(t,d)=>cam(540,960,1+.07*t/d,()=>{rayos('#ff8a2a','#ffa94a',Q*.006,540,1000);const c=ent(3.24,3.62),y=lerp(-500,1520,c*c),l=TT>3.62;
 brilla(540,1100,900*reb((TT-3.6)*3),Q,l?.5:0);P(cam_([[60,1520],[200,1460],[880,1460],[1020,1520],[880,1600],[200,1600]],.5),'#d9601a',NE,7);charco(540,1530,330*sua((TT-4)/1.4),36,'#ffe95c');
 PLL(540,y,2.05,{nosom:!l,ex:TT>4.25?'risa':'malo',op:TT>4.25&&TT<5.1?.45+.5*Math.abs(Math.sin(TT*19)):0,br:TT>4.25&&TT<5.15?[1.1+.25*Math.sin(TT*19),1.1+.25*Math.sin(TT*19)]:TT>5.15?[-1.0,-1.0]:[.6,.6],gafas:TT>5.2,sq:l?.22*Math.exp(-(TT-3.62)*9)*Math.cos((TT-3.62)*26):-.12,c:TT>5.15?-6:0});
 if(TT>4.86&&TT<5.2){const k=ent(4.86,5.2);g(540,lerp(-100,610,k*k),2.05,()=>{for(const X of[-22,30])P(cam_([[X-28,-20],[X+28,-20],[X+22,6],[X,14],[X-22,6]],.35),'#17121f',NE,4)})}
 polvo(540,1540,ent(3.62,4.1),460,9,'#ffe0a0')},0,tem(3.62,30))],
// 4. rueda de sospechosos
[5.92,7.80,(t,d)=>cam(560,960,1+.05*t/d,()=>{fondo('rueda');const S=[[470,'M'],[690,'S'],[905,'P']],i=TT<6.6?0:TT<7.15?1:2;
 S.forEach(([X,k],j)=>{x.globalAlpha=1;if(k=='P')PLL(X,1420,.92,{ex:'inoc',br:[-.9,-.9]});else act(k,X,1420,.86,1,k=='M'?[[0,'cintura','silba'],[6.3,'hombros','culpa']]:[[0,'quieto','normal'],[6.6,'hombros','susto']])});
 const X=lerp(S[Math.max(0,i-1)][0],S[i][0],i?reb((TT-[0,6.6,7.15][i])*4):1);x.save();x.globalAlpha=.60;const p=new Path2D();p.rect(-300,-300,1800,2700);p.ellipse(X,1050,185,470,0,0,7);x.fillStyle='#120d24';x.fill(p,'evenodd');x.restore();x.globalAlpha=1;EL(X,1050,185,470,null,'#fff6c8',7);
 act('D',240,1900,1.30,1,[[0,'cintura','sospecha'],[6.45,'lupa','sospecha']],{exf:TT>6.55?ob('lupa',.35,1.15,16,0):null})})],
// 5. sale del horno
[7.80,9.02,(t,d)=>cam(540,980,1+.10*sua(t/d),()=>{fondo('cocina');g(650,1500,1,()=>{R(-330,-760,660,790,'#e9edf4',NE,8,18);R(-330,-760,660,120,'#c5cddb',NE,7,18);for(const X of[-240,-120,0,120,240])EL(X,-700,30,30,'#3a3d4a',NE,5);R(-270,-590,540,460,'#2a1016',NE,8,12);luzR(0,-330,330,'#ff7a1a',.95);const p=new Path2D();p.rect(-262,-582,524,444);recorta(p,()=>{for(let i=0;i<9;i++){const h=80+40*Math.sin(Q*.5+i*2);C([[-270+i*62,-130],[-250+i*62,-130-h],[-210+i*62,-130]],i%2?'#ffb43a':'#ff6a1a',null,0)}});
  R(-300,-100,600,60,'#d5dbe6',NE,7,8)});
 const c=reb((TT-7.95)*3);PLL(650,1560-c*20,1.0+.42*cl(c,0,1.2),{ex:'malo',br:[.3+.2*Math.sin(Q*.4),.3],op:.35,nosom:1,gota:1});
 for(let i=0;i<7;i++){const u=(t*1.1+i/7)%1;x.globalAlpha=.6*(1-u);EL(340+i*90+Math.sin(i*9+Q*.05)*30,1240-u*640,56+u*70,50+u*60,'#fff7e6',null,0);x.globalAlpha=1}
 act('D',268,1880,1.16,1,[[0,'acusa','bravo'],[8.5,'patras','susto']])})],
// 6. el desorden en el pasillo
[9.02,11.05,(t,d)=>cam(540+10*Math.sin(Q*.5)*(TT<9.9?1:.3),960,1.0,()=>{fondo('pasillo');const ce=TT>9.62;puerta(800,1300,ce?0:1,1);
 const v=ent(9.02,9.6);if(v<1)act('B',lerp(-50,800,v),1340,.92-.1*v,1,[[0,'barriga','peor']],{w:Q*1.05,corre:1,man:1});if(ce){golpe(800,980,200,(TT-9.62)/.5);if(TT>10){x.globalAlpha=.9;for(const X of[-70,0,70])lin([[800+X,640],[800+X*1.2,600]],'#ffe23f',9);x.globalAlpha=1}}
 [['S',620,.95,.18],['R',400,1.05,.30],['T',180,1.15,.42]].forEach(([id,X,s,r],i)=>{const u=ent(9.02+r,9.75+r),bo=u>=1;act(id,lerp(-260-i*200,X,1-(1-u)**2),1450+i*110,s,1,[[0,'retuerce','peor'],[10.15+i*.1,i==1?'cabeza':'retuerce',i==1?'susto':'peor']],bo?{w:Q*.9,p:{h:26}}:{w:Q*1.1,corre:1,man:1})});
 polvo(420,1640,ent(9.4,10.1),420,8);if(TT<9.9)ralla(Q,600,1500,'#fff',95);olor(800,640,Q)},0,tem(9.62,26))],
// 7. "asi que ya ustedes saben"
[11.05,13.02,(t,d)=>cam(540,lerp(900,800,sua(t/d)),1.05+.22*sua(t/d),()=>{fondo('cocina');act('D',500,1900,1.72,1,[[0,'hombros','bravo'],[11.62,'cruza','sospecha'],[12.25,'dedo','sospecha']],{e:{mx:.15}})})],
// 8. interrogatorio: el moro o el pollo
[13.02,19.30,(t,d)=>{const a=sua((TT-16.12)/.35),z=TT<13.6?1.0:TT<16.12?1+.22*sua((TT-13.6)/.5):lerp(1.22,1.24,a)+.10*sua((TT-17.8)/.6),fx=TT<16.12?lerp(540,390,sua((TT-13.6)/.5)):lerp(390,700,a);cam(fx,lerp(960,1010,cl(z-1)*4),z,()=>{fondo('inter');
 act('D',540,1560,1.02,TT<16.12?-1:1,[[0,'cruza','sospecha'],[13.95,'senala','acusa'],[15.0,'cintura','sospecha'],[16.3,'acusa','bravo'],[17.8,'cintura','sospecha']]);
 const lx=540+Math.sin(TT<16.12?-.42:lerp(-.42,.42,a)+.03*Math.sin(Q*.1))*430;x.save();x.globalAlpha=.17;PO([[540+(lx-540)*.5-60,470],[540+(lx-540)*.5+60,470],[lx+330,1420],[lx-330,1420]],'#fff3b0',null,0);x.restore();
 g(540,-100,1,()=>{L([[0,0],[0,520]],NE,12);P(cam_([[-40,510],[40,510],[110,610],[-110,610]],.2),'#4fae4a',NE,7);EL(0,614,46,22,'#fff6c8',NE,5)},TT<16.12?.17:lerp(.17,-.17,a)+.02*Math.sin(Q*.1));
 mesa(1330,'#39435f','#8a94ad');
 g(270,1445,1.32,()=>moro({q:Q,ce:.9,sm:-.7,ip:.8,al:8,mx:TT>15.2?1:.2,sud:TT>13.6,b:TT>13.6&&TT<15.2?'apret':null,br:TT>15.15?[0,1.0]:[.2*Math.abs(Math.sin(Q*.3)),0],t:Math.sin(Q*.9)*(TT>13.6&&TT<16.1?1.2:0)}));
 const w=sua((TT-17.85)/1.2);charco(790,1462,300*w,40*w+4,'#ffe95c');for(let i=0;i<5;i++){const h=170*sua((TT-18.2-i*.09)/.8);if(h>4)P(cam_([[610+i*88,1452],[640+i*88,1452],[636+i*88,1470+h*.8],[640+i*88,1484+h],[625+i*88,1498+h],[610+i*88,1484+h],[614+i*88,1470+h*.8]],.5),'#ffe95c',NE,4)}
 PLL(790,1455,1.18,{ex:TT<16.3?'inoc':TT<17.7?'susto':'duro',gafas:TT>18.6,c:TT>18.6?-6:0,br:TT>16.3&&TT<17.7?[1.0,1.0]:[-.8,-.8],nosom:1,ojo:TT<16.12?{mx:.6}:null})},0,tem(16.14,16))}],
// 9. preso
[19.30,22.0,(t,d)=>cam(540,960,1+.06*sua(t/d),()=>{fondo('celda');PLL(650,1540,1.5,{ex:TT<20.35?'inoc':TT<20.95?'susto':'duro',br:TT>20.35?[1.15,1.15]:[-.6,-.6],c:TT>21?4:0});const y=lerp(-1900,0,ent(20.12,20.32)**2);
 g(0,y,1,()=>{for(let i=0;i<11;i++){const X=-120+i*132;L([[X,-200],[X,1600]],NE,44);L([[X,-200],[X,1600]],'#8d94aa',30);L([[X-7,-200],[X-7,1600]],'#c9cfde',7)}for(const Y of[260,1560]){R(-300,Y,1700,50,'#6f768c',NE,7)}});
 if(TT>20.35){for(const[X,k]of[[570,1],[740,-1]])g(X,1130,1.25,()=>P(cam_([[-26,-20],[26,-22],[34,0],[26,22],[-26,22],[-34,0]],.5),POL.c,NE,5))}
 polvo(540,1610,ent(20.32,20.95),520,10,'#c9cede');act('D',240,1900,1.32,1,[[0,'acusa','acusa'],[20.4,'explica2','bravo'],[21.15,'limpia','picaro']],{p:TT>21.3?{a:[96+16*Math.sin(Q*.7),-150],f:[120-16*Math.sin(Q*.7),-168]}:null})},0,tem(20.32,34))],
// 10. "yo me tuve que morir hoy"
[22.0,23.92,(t,d)=>cam(470,1010,1.30+.08*sua(t/d),()=>{fondo('cuarto');g(560,1560,1,()=>{cama();P(cam_([[-450,-300],[-420,-400],[-250,-420],[-170,-350],[-190,-280],[-420,-270]],.5),'#fff',NE,6)});
 const s=TT<23.45?sua((TT-22.75)/.5):1-reb((TT-23.45)*4),y=lerp(0,-430,s);
 g(268,1118,1,()=>cabeza('V',0,0,1.12,-.72,{...(TT>23.55?EX.susto:EX.peor),op:voz('V'),q:Q,b:TT>22.7&&TT<23.4&&voz('V')<.1?'lengua':EX.peor.b,x:0}));
 g(560,1560,1,()=>{const r=Math.sin(Q*.12)*6;P(cam_([[-215,-270],[-170,-372-r],[-40,-430-r],[140,-420-r],[400,-400],[500,-330],[500,-120],[470,-60],[-270,-60],[-290,-170]],.45),'#ff8fb0',NE,6);for(let i=0;i<6;i++)for(let j=0;j<3;j++)TX('♥',-190+i*120+(j%2)*50,-330+j*96,46,'#ffc4d6')});
 if(s>.03){x.save();x.globalAlpha=.74;alaA(560,1130+y*1.0,1.25,Q);act('V',560,1480+y,.92,1,[[0,'quieto','triste'],[22.95,'hombros','triste']],{mudo:1,nosom:1,e:{verde:0}});aur(560,740+y+Math.sin(Q*.2)*6,1.1);x.restore()}},0,tem(23.5,16))],
// 11. dudando
[23.92,25.95,(t,d)=>cam(540,900,1.08+.08*t/d,()=>{fondo('cuarto');act('V',500,1900,1.72,1,[[0,'barriga','mal'],[24.45,'dedo','mal'],[25.5,'explica2','sospecha']],{e:{verde:.3}});if(t>.4&&t<1.5)for(let i=0;i<3;i++)TX('?',760+i*70,520-i*60-Math.sin(Q*.2+i)*14,110+i*20,'#ffe23f',NE,16,.2)})],
// 12. "fue el cerdo"
[25.95,27.86,(t,d)=>cam(540,960,1+.06*t/d,()=>{rayos('#ff7f9e','#ff9ab3',-Q*.005,620,1000);const j=TT>26.5,a=ent(26.5,27.0);g(640,1400,1.62*(1+.10*Math.exp(-Math.max(0,t)*9)*Math.cos(t*30)),()=>{P(cam_([[-230,-14],[230,-14],[180,46],[-180,46]],.2),'#d5dbe6',NE,5);cerdito(TT<26.5?{al:14,ip:.55,ab:1.15,ce:.5,sm:0,q:Q}:{ce:-1,sm:-1,pl:.2,q:Q,mx:-.8+Math.sin(Q*.9)*.1})});
 {const X=lerp(664,980,a),Y=1155+(j?a*a*900-Math.sin(a*3.1)*180:0);g(X,Y,1.1,()=>{P(cam_([[0,-34],[34,-44],[50,-8],[28,36],[0,30],[-28,36],[-50,-8],[-34,-44]],.6),'#e5322d',NE,5);L([[0,-34],[8,-58]],NE,7);C([[8,-54],[34,-70],[38,-50]],'#4fae4a',NE,4);EL(-22,-12,8,12,'#ff8a80',null,0)},a*5)}
 if(j){for(const[X,Y]of[[880,820],[930,870]])lin([[X,Y],[X+36,Y-36]],NE,12)}
 act('V',190,1900,1.22,1,[[0,'acusa','mal'],[27.0,'explica2','mal']],{e:{verde:.3}})})],
// 13. en el baño, escribiendo
[27.86,29.75,(t,d)=>cam(540,1000,1.04+.08*sua(t/d),()=>{fondo('bano');g(470,1640,1.5,inodoro);
 act('V',500,1760,1.36,1,[[0,'escribe','mal'],[28.9,'escribe','peor']],{p:{h:128,pa:70,pf:92,f:[118,-150+Math.abs(Math.sin(Q*.9))*12],a:[84,-120],ma:'puno',mf:'punta',af:.7,t:8},exa:ob('telT',.35,1.15,10,-14)});g(890,1130,1.25,()=>OB.papel(.6+.4*sua(t)));for(let i=0;i<4;i++){const u=(t*1.3+i/4)%1;x.globalAlpha=1-u;R(690+i*24+u*60,980-u*330-i*10,96,60,'#4cd964',NE,5,22);for(const q of[24,48,72])EL(690+i*24+u*60+q,1010-u*330-i*10,7,7,'#fff',null,0);x.globalAlpha=1}olor(330,1080,Q)})],
// 14. viva de casualidad
[29.75,32.36,(t,d)=>cam(540,980,1.02+.07*t/d,()=>{fondo('bano');const k=sua((TT-31.35)/.4);act('V',500,1840,1.62,1,[[0,'pulgar','mal'],[30.5,'pulgar','ido'],[31.35,'retuerce','ido']],{p:TT<31.35?{t:Math.sin(Q*.22)*9,c:-Math.sin(Q*.22)*10,h:18+14*Math.abs(Math.sin(Q*.3))}:{h:lerp(30,150,k),pa:-40,pf:44,t:18},e:{verde:.42}});estr(540,560+k*170,170,Q,6)})],
// 15. la carrera
[32.36,34.42,(t,d)=>{const c=TT>33.35;cam(c?600:540,960,c?1.06:1,()=>{fondo('pasillo');const v=ent(32.36,33.3);puerta(860,1330,c?0:sua((TT-32.7)/.3),1);if(!c){act('V',lerp(40,840,v*v*.35+v*.65),1560-v*150,1.28-.28*v,1,[[0,'barriga','peor']],{w:Q*1.25,corre:1});for(let i=0;i<4;i++){const u=((Q+i*5)%20)/20;x.globalAlpha=1-u;EL(lerp(40,840,v)-150-i*70-u*60,1560-v*150-20-u*50,40+u*26,34+u*20,'#f2e3cf',NE,4);x.globalAlpha=1}ralla(Q,520,1500,'#fff',120)}
 else{golpe(860,1010,330,(TT-33.35)/.55);const s=Math.sin(Q*2.2);g(860,1330,1,()=>{});for(const[X,Y,r]of[[640,760,-.4],[1050,700,.5],[620,1180,-.2]])lin([[X+s*5,Y],[X+Math.sin(r)*70,Y-60],[X+Math.sin(r)*30+s*8,Y-110]],'#ffe23f',11);olor(860,600,Q,'#a6c93a',4);const u=sua((TT-33.5)/.8);P(cam_([[830,1330],[900,1330],[lerp(860,470,u)+60,1330+330*u],[lerp(860,470,u),1330+330*u]],.1),'#fff',NE,5);g(lerp(860,440,u),1300+330*u,1.3,()=>OB.papel(0),-u*7);polvo(860,1340,ent(33.35,34.0),300,8)}},0,tem(33.35,38,.6)+(c?3:0))}],
// 16. dolores a las dos de la mañana
[34.42,36.30,(t,d)=>cam(540,980,1.02+.08*t/d,()=>{fondo('cuarto');const r=TT>35.45;g(810,540,r?1.18:1,()=>reloj(0,0,170,r?Q*2:0));if(r)for(const k of[-1,1])for(const e of[0,1])lin([[810+k*(230+e*36),430-e*20],[810+k*(262+e*40),540],[810+k*(230+e*36),650+e*20]],'#ffe23f',11);
 act('V',420,1870,1.55,1,[[0,'retuerce','peor'],[35.3,'cabeza','ojera']],{p:TT<35.3?{pa:-30+Math.sin(Q*.5)*8}:null});if(TT<35.5){const s=reb((TT-34.6)*4),X=800,Y=1270;if(s>0){L([[560,1370],[X-120*s,Y]],NE,9);x.save();x.translate(X,Y);x.scale(s,s);const p=new Path2D();p.arc(0,0,210,0,7);P(p,'#ff9a8a',NE,10);recorta(p,()=>{for(let i=0;i<5;i++)EL(-150+i*80,150+Math.sin(Q*.3+i)*12,60,40,'#a6c93a',NE,4);PLL(0,150-Math.abs(Math.sin(Q*.45))*46,.72,{ex:'risa',op:.7,nosom:1,br:[1+.5*Math.sin(Q*.6),1-.5*Math.sin(Q*.6)],pn:Math.sin(Q*.45)*.6,pf:-Math.sin(Q*.45)*.6})});P(p,null,'#fff',5);x.restore()}}},0,TT>35.45?4:0)],
// 17. sin dormir: ojos
[36.30,37.50,(t,d)=>cam(540,960,1+.16*sua(t/d),()=>{fondo('cuarto');act('V',510,3000,3.0,1,[[0,'quieto','ojera']],{fijo:1,e:{ip:.55+.05*Math.sin(Q*1.7)}})})],
// 18. el reportero de la familia
[37.50,39.62,(t,d)=>cam(540,940,1.02+.06*t/d,()=>{fondo('hospital');act('R',470,1880,1.66,1,[[0,'selfi','llama'],[37.62,'saluda','feliz'],[39.05,'muestra','feliz']],{p:TT>37.7&&TT<39.05?{a:[-150+34*Math.sin(Q*.55),-376]}:null,exf:ob('telT',-.25,1.2,14,-24)})})],
// 19. Beto con la familia
[39.62,43.28,(t,d)=>{const a=sua((TT-40.75)/.7);cam(lerp(430,575,a),lerp(980,1010,a),lerp(1.10,1.0,a),()=>{fondo('hospital');
 [['S',545,.86,'retuerce','peor'],['M',770,.86,'cabeza','ojera'],['V',985,.86,'barriga','nausea']].forEach(([id,X,s,p,e],i)=>{suero(X+92,1330,560,Q+i*9);act(id,X,1390,s,i%2?-1:1,[[0,p,e]],{e:{verde:.42}});});
 g(745,1640,1.08,()=>{suero(320,-10,520,Q);camilla();cabeza('B',-190,-300,.95,-1.15,{...EX[TT>41?'nausea':'ido'],q:Q,verde:.6,sud:1});P(cam_([[-120,-210],[-100,-280],[-20,-350-Math.sin(Q*.13)*9],[80,-340-Math.sin(Q*.13)*9],[170,-280],[290,-270],[300,-190],[-110,-190]],.5),'#8fd0e0',NE,6);lin([[-60,-250],[60,-262],[260,-230]],'#5fa9b8',5)});
 act('R',215,1890,1.30,1,[[0,'muestra','llama'],[40.75,'explica','serio']],{exf:TT<40.75?ob('telT',-.25,1.15,14,-24):null});olor(620,1200,Q,'#a6c93a',2)})}],
// 20. la radiografia
[43.28,45.52,(t,d)=>cam(540,960,1.02+.08*sua(t/d),()=>{fondo('hospital');g(700,860,1,()=>{R(-300,-520,600,860,'#e9edf4',NE,9,20);R(-264,-484,528,788,'#0d2340',NE,6,8);luzR(0,-100,420,'#3f8fd6',.55);L([[0,-440],[0,250]],'#cfeaff',18);for(let i=0;i<6;i++){const w=130+Math.sin(i*.6+.5)*40,Y=-380+i*56;C([[0,Y],[-w*.7,Y-10],[-w,Y+46],[-w*.6,Y+70]],null,'#cfeaff',15,false);C([[0,Y],[w*.7,Y-10],[w,Y+46],[w*.6,Y+70]],null,'#cfeaff',15,false)}const e=1+.04*Math.sin(Q*.5);P(cam_([[-150,20],[-90,-50],[40,-30],[150,-50],[186,60],[140,210],[0,246],[-130,200]].map(q=>q.map(v=>v*e)),.55),'#1e4a7a','#cfeaff',9);PLL(6,214,.60,{ex:TT>44?'risa':'inoc',nosom:1,gota:0,op:TT>44?.6:0,br:[1.0+.5*Math.sin(Q*.55),-.6]})});
 act('O',320,1890,1.36,1,[[0,'senala','serio'],[44.0,'patras','susto']]);act('R',880,1960,1.10,-1,[[0,'selfi','serio'],[44.05,'cabeza','susto']])},0,tem(44.0,14))],
// 21. en vivo
[45.52,48.42,(t,d)=>cam(540,960,1,()=>{F(-10,-10,1100,1940,'#17121f');const p=new Path2D();p.roundRect(40,60,1000,1800,60);x.save();x.clip(p);cam(540,900,1.02+.04*t/d,()=>{fondo('hospital');const k=ent(46.5,47.9);PLL(lerp(1250,770,Math.sqrt(Math.sin(k*3.14))),1560,1.0,{gafas:1,ex:'malo',br:[.9,.4],pn:Math.sin(Q*.5)*.5,pf:-Math.sin(Q*.5)*.5},-1);act('R',450,1880,1.66,1,[[0,'selfi','llama'],[45.95,'dedo','llama'],[46.7,'pulgar','feliz'],[47.6,'explica2','feliz']])});x.restore();P(p,null,NE,30);P(p,null,'#fff',8);
 const b=.5+.5*Math.sin(Q*.25);R(96,130,250,84,'#e5322d',NE,6,22);EL(140,172,14+4*b,14+4*b,'#fff',null,0);TX('EN VIVO',244,175,44,'#fff');
 for(let i=0;i<9;i++){const u=(t*.55+i/9)%1,X=900+Math.sin(u*9+i*2)*46;x.globalAlpha=Math.min(1,(1-u)*2);TX('♥',X,1640-u*1050,70+(i%3)*22,['#ff4d6d','#ffd042','#ff8fb0'][i%3],NE,10);x.globalAlpha=1}})],
// 22. "ya ustedes saben"... y le llega el turno
[48.42,50.35,(t,d)=>cam(540,900,1.04+.10*sua(t/d),()=>{fondo('hospital');const s=TT>49.75;act('R',500,1900,1.70,1,[[0,'hombros','feliz'],[49.2,'cintura','picaro'],[49.75,'barriga','susto'],[50.02,'retuerce','peor']],{e:s?{verde:.45*sua((TT-49.75)/.4)}:null});if(s){for(const[X,Y,r]of[[300,1420,-1],[770,1420,1]])lin([[X,Y-50],[X+r*30,Y-20],[X,Y+10],[X+r*30,Y+40]],'#ffe23f',12);veloz(Q,'#fff',.5)}},0,tem(49.75,16))],
// 23. el tio en el patio
[50.35,54.70,(t,d)=>cam(lerp(560,520,sua((TT-51.3)/.6)),lerp(1000,900,sua((TT-51.3)/.6)),lerp(1.0,1.20,sua((TT-51.3)/.6)),()=>{fondo('patio');g(880,1620,1.05,()=>perro({q:Q,cg:-.05,len:.6,op:.3+.2*Math.sin(Q*.5),sm:1,mx:-.8}),0,-1);act('T',430,1880,1.56,1,[[0,'quieto','serio'],[50.55,'explica','serio'],[51.45,'corta','bravo'],[52.35,'serio','serio'],[52.9,'corta','serio'],[53.65,'hombros','serio']])})],
// 24. Sandra le trae desperdicio
[54.70,58.45,(t,d)=>{const v=ent(54.75,55.95),X=lerp(1330,850,1-(1-v)**1.6),pu=sua((TT-56.05)/.35),co=TT>56.75;cam(560,1000,1.02+.05*t/d,()=>{fondo('patio');
 act('T',220,1700,1.20,1,[[0,'acusa','acusa'],[56.3,'agachaS','bravo'],[57.45,'explica2','bravo']]);
 act('S',X,1640,1.26,-1,[[0,'plato','feliz'],[56.0,'agacha','feliz'],[56.45,'cintura','feliz']],{w:v<1?Q*.42:null,exf:TT<56.32?ob('plato',0,1.05,-26,-22):null});
 if(TT>=56.32)g(640,1790,1.35,()=>{if(TT<57.15)OB.plato();else{P(cam_([[-92,-10],[92,-10],[60,16],[-60,16]],.2),'#fff',NE,G1);L([[-20,-18],[30,-26]],NE,16);L([[-20,-18],[30,-26]],'#fff3df',9)}});
 g(420,1800,1.18,()=>perro(co?{q:Q,baja:0,cy:lerp(0,96,sua((TT-56.75)/.18)),cg:.55*sua((TT-56.75)/.18)+(TT<57.4?Math.sin(Q*1.7)*.12:0),op:TT<57.4?.5+.5*Math.sin(Q*1.7):.2,len:TT>57.4?.8:0,sm:1,vc:1.6,co:.8,pb:.3}:{q:Q,cg:-.18,op:.5,len:.9,vc:1.5,co:.8,ip:1.15}));if(co&&TT<57.4)for(let i=0;i<6;i++){const u=((Q+i*4)%14)/14;EL(640+Math.cos(i*2)*120*u,1740-130*u+90*u*u,9,7,i%2?'#ffd91f':'#8a5a3c',NE,3)}})}],
// 25. "malo, malo"
[58.45,62.22,(t,d)=>{const k=sua((TT-58.7)/1.8);cam(570,1040,1.02+.14*sua(t/d),()=>{fondo('patio');act('T',230,1660,1.22,1,[[0,'agachaS','triste'],[59.6,'explica2','triste'],[60.7,'agachaS','triste'],[61.9,'cabeza','susto']]);const w=Math.sin(Q*.16);g(600,1780,1.46,()=>perro({q:Q,verde:.62*k,baja:34*k+6*w*k,rot:.05*w*k,cx:12*w*k,cg:.16*k+.12*w*k,esp:TT>60.6?Q*.16:0,ce:1,tr:1,pl:TT>60.6?0:.35*k,co:.08,gc:lerp(-2.2,2.4,k),sud:1,or:-20*k,len:TT>61.4?.8:0}));if(TT>60.6)estr(815,1230,170,Q,5);olor(560,1330,Q,'#a6c93a',3)})}],
// 26. se desploma
[62.22,64.45,(t,d)=>{const c=ent(62.3,62.95),l=TT>62.95;cam(560,1100,l?1.08:1.12,()=>{fondo('patio');act('T',240,1640,1.20,1,[[0,'cabeza','susto'],[63.4,'boca','triste']]);if(!l){const e=sua((c-.55)/.45),w=Math.sin(c*9)*(1-e);g(590+w*26,1780,1.46*(1+.10*e),()=>perro({q:Q,verde:.62,esp:Q*.2,tr:1,ce:1,co:.1,len:1,baja:34+72*e,rot:w*.09+.10*e,cx:w*14,cy:20*e,cg:.12*w+.3*e}))}else g(570,1790,1.46,()=>perro({modo:'tirado',x:1,len:1,q:Q,verde:.55,tr:1,pat:TT<63.5?1-ent(62.95,63.5):0}));polvo(620,1800,ent(62.95,63.7),480,10,'#f0d2a4');if(TT>63.2)estr(810,1580,150,Q,5)},0,tem(62.95,32,.45))}],
// 27. el alma del perro
[64.45,65.70,(t,d)=>cam(560,1040,1.04,()=>{fondo('patio');x.fillStyle='#1b103055';x.fillRect(-300,-300,1700,2600);x.save();x.globalAlpha=.5;PO([[480,-300],[760,-300],[980,1800],[260,1800]],'#fff6c8',null,0);x.restore();g(570,1790,1.46,()=>perro({modo:'tirado',x:1,len:1,q:Q,verde:.4,tr:1}));act('T',215,1760,1.20,1,[[0,'llora','llanto']]);const y=1250-340*sua(t/d);x.save();x.globalAlpha=.86;g(660,y,1.2,()=>perro({q:Q,nosom:1,sm:1,ce:.5,co:.2,pb:.25}));alaA(640,y-215,1.35,Q);aur(850,y-395,1.3);x.restore()})],
// 28. Morena es la culpable
[65.70,68.02,(t,d)=>cam(540,960,1+.10*reb((TT-66.42)*3)+.02*t,()=>{if(TT<66.42){F(-300,-300,1700,2600,'#1b1030');x.save();x.globalAlpha=.9;PO([[570,-300],[710,-300],[1000,1800],[300,1800]],'#fff3b0',null,0);EL(650,1800,360,60,'#fff3b0',null,0);x.restore()}else{rayos('#d92f3f','#ef5560',Q*.01,650,900);golpe(660,960,560,(TT-66.42)/1.6)}
 act('M',660,1800,1.5,-1,[[0,'bandeja','silba'],[66.42,'bandeja','culpa']],{exf:ob('bandeja',0,1.25,-40,-20),p:TT>66.42?{c:Math.sin(Q*1.1)*2.5}:null});act('T',185,1930,1.18,1,[[0,'acusa','bravo']])},0,tem(66.42,30,.45))],
// 29. bota agüita
[68.02,72.72,(t,d)=>{const h=sua((TT-69.3)/1.6),ab=TT>71.3&&TT<72.3,Y=1770;cam(560,1060,1.04+.05*t/d,()=>{fondo('patio');charco(620,Y+26,lerp(120,680,h),lerp(16,120,h),'#6fd0ff');act('T',225,1700,1.20,1,[[0,'agachaS','triste'],[69.0,'explica2','susto'],[70.1,'dedo','susto'],[71.2,'senala','triste']],{exf:TT>70.15&&TT<71.2?ob('paraguas',0,1.0,0,10):null});
 g(440,Y+6*Math.sin(Q*.12)*h,1.46,()=>perro({modo:'tirado',x:ab?0:1,pl:ab?.45:0,mx:-.6,q:Q,verde:.5,tr:1,op:.5,cg:-.12,len:0}));const B=[806,Y-16];if(TT>69.1){for(let i=0;i<26;i++){const u=((Q*1.1+i*1.9)%50)/50,k=(i%5-2)*.1;const X=B[0]+u*(190+k*260),yy=B[1]-u*760*(1+k)+u*u*860;EL(X,yy,15-u*4,18-u*4,'#8fdcff','#2f8fc9',4)}C([[B[0]-6,B[1]],[B[0]+62,B[1]-190],[B[0]+128,B[1]-190],[B[0]+190,B[1]+60]],null,'#2f8fc9',42,false);C([[B[0]-6,B[1]],[B[0]+62,B[1]-190],[B[0]+128,B[1]-190],[B[0]+190,B[1]+60]],null,'#8fdcff',30,false);C([[B[0],B[1]-10],[B[0]+60,B[1]-196],[B[0]+120,B[1]-200]],null,'#e6f8ff',8,false)}
 if(TT>70)g(lerp(1250,300,ent(70,72.7)),Y+90+Math.sin(Q*.2)*10,1.25,()=>OB.pato(),Math.sin(Q*.2)*.12,-1)})}],
// 30. todos contra Morena
[72.72,75.22,(t,d)=>cam(540,1000,1.0+.08*sua(t/d),()=>{fondo('patio');act('S',250,1400,1.0,1,[[0,'quieto','serio'],[73.75,'acusa','bravo']]);act('R',842,1400,1.0,-1,[[0,'quieto','serio'],[73.82,'acusa','bravo']]);act('M',545,1640,1.2,1,[[0,'hombros','silba'],[73.7,'cabeza','culpa']],{p:TT>73.7?{t:Math.sin(Q*1.1)*1.5}:null});act('T',175,1890,1.16,1,[[0,'cintura','bravo'],[72.95,'acusa','bravo'],[74.4,'explica','bravo'],[74.85,'acusa','bravo']]);act('D',915,1890,1.12,-1,[[0,'cruza','sospecha'],[73.9,'acusa','acusa']]);if(TT>73.7&&TT<74.5)veloz(Q,'#fff',.7)},0,tem(73.7,20))],
// 31. "si ese perro se muere"
[75.22,77.72,(t,d)=>cam(540,1080,1.04+.10*sua(t/d),()=>{fondo('patio');g(600,1790,1.46,()=>perro({modo:'tirado',x:1,len:1,q:Q,verde:.45,tr:1}));act('T',250,1800,1.42,1,[[0,'agachaS','triste'],[75.9,'llora','llanto'],[76.55,'agachaS','llanto'],[77.35,'llora','llanto']])})],
// 32. final: el perro resucita al ver el pollo
[77.72,79.30,(t,d)=>{const a=TT>78.42,v=ent(78.45,79.05);cam(560,1060,1.04,()=>{fondo('patio');act('T',250,1740,1.24,1,[[0,'llora','llanto'],[78.45,'patras','susto']]);const X=a?lerp(800,1650,v*v*.6+v*.4):lerp(-60,700,ent(77.72,78.4));
 if(!a)g(560,1800,1.46,()=>perro({modo:'tirado',x:TT<78.1?1:0,q:Q,verde:.3*(1-ent(78.1,78.3)),len:TT<78.1?1:0,ip:1.2,al:14,mx:.8,sm:1}));
 PLL(X,1640-Math.abs(Math.sin(Q*(a?.9:.45)))*(a?70:26),.98,{ex:a?'susto':'malo',op:a?.8:0,gafas:!a,br:a?[1+.6*Math.sin(Q*1.2),1-.6*Math.sin(Q*1.2)]:[.2,.2],pn:Math.sin(Q*.45)*.6,pf:-Math.sin(Q*.45)*.6,t:a?10:0});
 if(a){g(lerp(330,1250,v*v*.75+v*.25),1800-Math.abs(Math.sin(Q*.6))*50,1.5,()=>perro({q:Q,paso:Q*.85,op:.9,len:.8,sm:1,ip:1.2,co:.8,al:8}));polvo(420,1810,ent(78.45,79.1),420,9,'#f0d2a4');ralla(Q,900,1700,'#fff',-110)}})}]];
