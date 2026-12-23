const BG={dia:calle('sky'),tarde:calle('tarde'),cuarto:cuarto(),interior:interior(),esquina:esquina(),fachada:fachada()};
const T2=A(7)-1,T3=A(16)-1.6,T4=A(26)-2.4,T5=A(35)-1.2,sn=Math.sin,S95=.95;
const cam=(x,y,s,r=0)=>`translate(540 960) rotate(${r}) scale(${s}) translate(${-x} ${-y})`;
const TEL=(r=0,x=0,y=-34)=>({d:movil(0),r,x,y}), ABAJO=d=>[d*150,640,'puno'];
// ---- actuación base ----
const Y=(t,o={})=>{const h=says('yompi',t);return {st:ST.yompi,t,ph:1.2,m:talk('yompi',t,o.rest||[38,1,9]),habla:1,e:h?1.1:1,by:h?-10-rms(t)*60:-3,bi:-4,tilt:h?3*sn(t*3.1):1.5*sn(t*1.3),lean:h?1.6*sn(t*2.2):0,hl:gest(t,o.pl||[[-215,170],[-165,430],[-200,280]].map((a,i)=>[...a,i==1?'punta':'abierta']),.9,3),hr:[190,230,'puno',TEL(8)],...o}};
const M=(t,o={})=>{const h=says('maikel',t),r=laugh(t)||o.risa;const b=sn(t*22);let q={st:ST.maikel,t,ph:.4,m:talk('maikel',t,[32,1,-2]),habla:1,e:.86,lid:h?.1:.28,by:h?-6:0,bi:4,bR:h?0:-9,tilt:h?3*sn(t*2.7):0,hl:h?gest(t,[[-190,420,'abierta'],[-175,330,'abierta'],[-150,500,'abierta']],1,5):ABAJO(-1),hr:h?gest(t,[[200,340,'punta'],[185,420,'abierta'],[195,300,'abierta']],1.05,9):ABAJO(1),...o};
 if(r)q={...q,feliz:1,m:[58,44+10*b,9],lean:(o.lado||6)+3*b,tilt:4*b,dy:8*b,by:-14,bR:0,hl:[-30+6*b,520,'puno'],hr:o.apunta||[70+6*b,560,'abierta']};return q};
const C=(t,o={})=>{const h=says('carmen',t);return {st:ST.carmen,t,ph:2,m:talk('carmen',t,[30,1,-7]),habla:1,e:h?1.05:.9,lid:h?0:.22,bi:h?16:12,bo:-7,by:h?-2:3,tilt:h?3*sn(t*3.4):0,lean:h?1.5*sn(t*2.8):0,hl:[-168,560,'puno'],hr:h?gest(t,[[185,300,'punta'],[170,400,'abierta'],[190,250,'punta']],.8,2):[168,560,'puno'],...o}};
const V=(t,o={})=>({st:ST.vecino,t,ph:.9,m:talk('vecino',t,[26,1,-2]),habla:1,by:says('vecino',t)?-14:-6,bR:says('vecino',t)?-8:0,tilt:says('vecino',t)?3*sn(t*3):0,hl:[-95,470,'puno',{d:pan(),y:-40}],hr:says('vecino',t)?gest(t,[[185,380,'abierta'],[170,450,'abierta']],.8,4):ABAJO(1),...o});
// ---- interfaz genérica de directo (sin texto ni marcas) ----
const ROS=[1,2,16,17,34,41,44].flatMap(i=>{const x=L[i].c.map(c=>c[0]).join('').toLowerCase(),r=[];let k=-1;while((k=x.indexOf('rosa',k+1))>=0)r.push(L[i].c[k][2]+.1);return r.map(t=>[i,t])});
const TIKI=[1,16,34,44,7].map(i=>W(i,'tikitiki'));
function live(t,o={}){let s='';
 for(let i=0;i<9;i++){const u=(t*.42+i/9)%1;s+=`<g opacity="${(1-u).toFixed(2)}">${cora(930+46*sn(u*9+i*2)-u*40,1500-u*900,(.7+.5*seedr(i))*io(u*6),['#ff3d6e','#ff8fb1','#ffc93c','#7fe3ff'][i%4])}</g>`}
 for(const [i,a] of ROS){const u=(t-a)/1.5;if(u>0&&u<1){if(i==41)s+=rosa(560+60*sn(u*6),200+u*1250,2.4,40*sn(u*7),1);else for(let k=0;k<(i==34?12:9);k++){const v=u*1.5-seedr(k+3)*.5;if(v>0&&v<1)s+=rosa(90+seedr(k)*900,1950-v*2150,1.1+seedr(k+9)*.9,60*sn(v*5+k))}}}
 for(const a of TIKI){const u=t-a;if(u>0&&u<.9)for(let k=0;k<5;k++){const v=(u-k*.14)/.4;if(v>0&&v<1){const x=300+seedr(k+20)*480,y=1100+seedr(k+31)*300;s+=`<g opacity="${1-v}">${el(x,y,30+v*110,30+v*110,'none','#fff',12)}</g>`}}}
 s+=`<rect x="46" y="70" width="400" height="104" rx="52" fill="#1d1a2b" opacity=".55"/>`+el(100,122,40,40,'#26c4b4','#fff',5)+el(100,112,15,17,'#b0713f','none',0)+`<path d="M72 146q28-24 56 0q-12 16-28 16t-28-16z" fill="#c8f03c"/>`+R(158,98,150,16,'#fff',' rx="8"')+R(158,128,100,12,'#fff',' rx="6" opacity=".6"')+`<circle cx="386" cy="122" r="30" fill="#ff3d6e"/>`+ln('M386 107v30M371 122h30','#fff',8);
 s+=`<rect x="850" y="84" width="180" height="76" rx="38" fill="#1d1a2b" opacity=".55"/><circle cx="894" cy="122" r="${15+4*sn(t*6)}" fill="#ff2f4f"/>`+p('M930 122Q962 90 994 122Q962 154 930 122z','none','#fff',7)+el(962,122,9,9,'#fff','none',0);
 const n=Math.floor(t/.75),f=io((t/.75-n)/.3);for(let k=0;k<4;k++){const j=n-k,y=1660-(k-1+f)*98,w=170+seedr(j)*230;s+=`<g opacity="${k==3?1-f:k?1:f}"><rect x="46" y="${y}" width="${w+110}" height="80" rx="40" fill="#1d1a2b" opacity=".5"/>`+el(88,y+40,28,28,['#ff8fb1','#ffd95e','#7fd0e8','#a6e07a','#b9a4f0'][((j%5)+5)%5],'#fff',4)+el(80,y+36,3,3,K,K,2)+el(96,y+36,3,3,K,K,2)+ln(`M79 ${y+48}q9 8 18 0`,K,4)+(j%3?R(130,y+22,w-10,12,'#fff',' rx="6"')+R(130,y+46,(w-10)*.6,12,'#fff',' rx="6" opacity=".65"'):[0,1,2].map(q=>cora(150+q*50,y+42,.7,'#ff3d6e')).join(''))+'</g>'}
 return s+`<rect x="13" y="13" width="1054" height="1894" rx="60" fill="none" stroke="#14111f" stroke-width="30"/><path d="M0 0H90Q26 14 14 90V0zM1080 0V90Q1066 26 990 0zM0 1920V1830Q14 1906 90 1920zM1080 1920V1830Q1066 1906 990 1920z" fill="#14111f"/>`+(o.x||'')}
const rayos=(c1,c2,t,x=540,y=900)=>{let s=R(0,0,1080,1920,c1);for(let i=0;i<12;i++){const a=i*30+t*14,r=1500,c=v=>`${x+r*Math.cos(v/57.3)} ${y+r*sn(v/57.3)}`;s+=`<path d="M${x} ${y}L${c(a)}L${c(a+15)}z" fill="${c2}"/>`}return s};
// ---- ESCENA 1 ----
const tw=A(1)-1.75,tp=A(3)-.5,ZP=W(0,'¡pero');
function s1(t,o={}){const wake=t>=ZP,k=t<tw?0:pop(t-tw,8),br=6*sn(t*2.7);let y,yy=1010+br;
 if(!wake){const u=(t%2.3)/2.3;y=Y(t,{lid:1,tilt:15,m:[22,14+16*sn(u*6.28)**2,0],by:0,lean:0,hl:ABAJO(-1),hr:ABAJO(1)});}
 else{yy=mix(1010,722,wake?pop(t-ZP,7):0);const tk=io((t-tw+.1)/.3),bk=io((t-tw-.35)/.35);
  y=Y(t,{hr:t<A(0)?0:t<tw+.3?go([170,360,'abierta'],[372,430,'abierta'],tk):go([372,430,'puno',TEL()],[212,185,'puno',TEL(8)],bk)});
  if(t<tw-.1){const r=pop(t-ZP,7);y={...y,hl:[-205,mix(400,60,r),'puno'],hr:[205,mix(400,60,r),'puno'],e:1.15,by:-14,gl:0}}
  else if(t<A(1)-.05)y={...y,hl:go([-205,60,'puno'],[-70,-70,'abierta'],io((t-tw-.7)/.3)),px:t>tw+.7?10:14,wob:7}
  if(o.pov)y={...y,hr:[330,560,'puno'],px:0};
  else if(t>A(1)){y.px=11;y.py=-3;y.turn=.3}
  if(t>tp&&t<A(4)-.1)y={...y,px:12,turn:.8,e:1.25,by:-16,wob:6};
  if(t>=A(4)-.1){y={...y,turn:.7,px:12,by:says('yompi',t)?-6:0,bi:8,bo:-8,hl:gest(t,[[-190,250,'punta'],[-160,420,'abierta']],1,2)};if(says('yompi',t)&&t>A(6))y={...y,hl:gest(t,[[-190,90,'punta'],[-205,170,'punta']],.6,2),tilt:-5+3*sn(t*5)}}}
 const op=t<tp?0:pop(t-tp,8);let mk='';if(t>tp)mk=G(`translate(${mix(1180,1000,io((t-tp)/.35))} 560) scale(.95)`,persona(M(t,{turn:-.7,px:-11,lid:t<A(3)+.3?0:.2,e:t<A(3)?1.2:.95,...(t<A(3)+1.4?{hl:gest(t,[[-190,180,'abierta'],[-200,260,'abierta']],.5,2),hr:gest(t,[[200,180,'abierta'],[190,260,'abierta']],.5,7)}:{})})));
 let s=BG.cuarto+'<path d="M112 252H418L900 1500H300z" fill="url(#luz)" opacity=".5"/>'+`<clipPath id="pt"><path d="M856 300H2000V1600H700V1442H856z"/></clipPath><g clip-path="url(#pt)">${mk}</g>`;
 const w=mix(288,40,op);s+=p(`M1144 446L${1144-w} ${446+(288-w)*-.12}V${1442+(288-w)*.14}L1144 1442z`,'#ff8a4c')+(w>100?el(1144-w+34,960,14,14,'#ffc93c'):'');
 s+=ventilador(t)+'<clipPath id="cama"><rect x="-400" y="-500" width="1700" height="2010"/></clipPath><g clip-path="url(#cama)">'+G(`translate(410 ${yy}) scale(.95)`,persona({...y,solo:1,brazosAtras:!wake}))+'</g>';
 if(!wake){const u=(t%2.3)/2.3;s+=el(452,1140+br,8+34*sn(u*3.14),8+34*sn(u*3.14),'#bfefff',K,5,'opacity=".85"')}
 s+=manta(wake?6*sn(t*5)*(says('yompi',t)?1:.2):br)+mesita()+botella()+(t<tw+.3?G('translate(806 1150) rotate(10)',movil(1,t>tw-.1?'#fff':'#7fe3ff')):'')+ropa();
 if(t>tw-.1&&t<tw+.35)s+=[-1,1].map(d=>ln(`M${806+d*56} 1090l${d*24}-14M${806+d*60} 1130h${d*28}`,'#fff',10)).join('');
 if(t>tp&&t<tp+.4)s+=[0,1,2,3].map(i=>el(860-60*(t-tp)*4-i*20,1420-i*40,26*(1-(t-tp)*2.3)+2,26*(1-(t-tp)*2.3)+2,'#fff',K,4)).join('');
 return s}
function sueno(t){const u=t-W(0,'convencido');let s=rayos('#5a2fa8','#7440cc',t,540,700);[[-1,'#ff6fd0'],[1,'#7fe3ff'],[0,'#fff3a0']].forEach(([d,c],i)=>s+=`<path d="M${540+d*420} -40L${540+d*120+160*sn(t*1.6+i)-150} 1560H${540+d*120+160*sn(t*1.6+i)+150}z" fill="${c}" opacity=".28"/>`);
 s+=p('M-60 1500H1140V2000H-60z','#e8433f')+p('M-60 1480H1140V1530H-60z','#ffc93c');
 s+=poner({...Y(t,{gl:1,rest:[52,20,10],hl:gest(t,[[-225,60,'abierta'],[-205,-20,'punta'],[-90,210,'abierta']],.7,1),hr:gest(t,[[215,40,'puno',TEL(10)],[225,120,'puno',TEL(-10)]],.8,4)}),...paso(t,.5,6),lean:5*sn(t*3)},540,540+20*sn(t*6),.98);
 for(let i=0;i<9;i++){const x=20+i*130,h=60*Math.abs(sn(t*5+i*1.7));s+=ln(`M${x} 1990V${1760-h}`,K,64)+ln(`M${x} 1990V${1760-h}`,'#2b1450',50)+G(`translate(${x} ${1730-h})`,mano(i%3?'abierta':'punta','#2b1450'))}
 for(let i=0;i<5;i++){const q=(t*1.3+i*.37)%1,n=Math.floor(t*1.3+i*.37);if(q<.16)s+=G(`translate(${seedr(n+i*9)*1000+40} ${300+seedr(n*3+i)*900}) scale(${1-q*4})`,p('M0-110L22-22L110 0L22 22L0 110L-22 22L-110 0L-22-22z','#fff','none',0))}
 for(let i=0;i<7;i++){const v=(t*.35+i/7)%1;s+=rosa(seedr(i+2)*1000+40,-80+v*1700,1.2,v*300+i*50)}
 // marco de nube
 let c='';for(let i=0;i<26;i++){const a=i/26*6.283;c+=`<circle cx="${540+610*Math.cos(a)}" cy="${960+1040*sn(a)}" r="${170+14*sn(t*2+i)}" fill="#fff"/>`}return s+c}
const tela=(x,y,f=1)=>G(`translate(${x} ${y}) scale(${f} 1)`,ln('M0 0L170 150M0 0L60 200M0 0L220 50M150 40Q110 60 118 104Q70 90 42 138M88 24Q64 36 70 62Q40 54 25 80','#fff',5));
function gagT(t){const u=t-W(0,'no trabajaba');let s=rayos('#ffb02e','#ffc24f',t);const d=pop(u,8);s+=G(`translate(540 1000) scale(${d}) rotate(${3*sn(t*8)*Math.exp(-u*2)})`,p('M-60 60V420H60V60z','#c98a5a')+p('M-190-20H190V90H-190z','#8f8aa8')+p('M190-20Q290 20 300 120Q240 90 190 90z','#8f8aa8')+p('M-250-120Q-250-360 0-370Q250-360 250-120z','#ffe04a')+p('M-300-120H300Q310-70 270-66H-270Q-310-70-300-120z','#f0c420')+ln('M-60-364V-124M60-364V-124','#c99a10',10))+tela(330,690)+tela(800,880,-1);
 const y=1000+130*sn(u*3);return s+ln(`M760 0V${y}`,'#fff',5)+G(`translate(760 ${y}) rotate(${8*sn(t*6)})`,[-1,1].map(d=>[0,1,2].map(i=>ln(`M${d*20} ${i*14-10}l${d*50} ${-26+i*22+6*sn(t*20+i)}l${d*14} 34`,K,8)).join('')).join('')+el(0,0,36,42,'#3a2a5a')+eye(-13,8,{px:4,py:3,rx:11,ry:12,pr:5,skin:'#000'})+eye(13,8,{px:4,py:3,rx:11,ry:12,pr:5,skin:'#000'}))}
function gagE(t){const u=t-W(0,'no estudiaba');let s=rayos('#3f8fc9','#569fd8',t);['#e8433f','#4fb768','#ff8a4c','#6c57c8'].forEach((c,i)=>{const v=(u-i*.09)/.16,y=1240-i*112-(1-cl(v))*900;s+=G(`translate(${540+[0,-26,20,-10][i]} ${y})`,p('M-270-54H270V54H-270z',c)+p('M-250-36H284V36H-250z','#fff6e0')+ln('M-240-12H276M-240 12H276','#cfc4a8',5)+ln('M-270-54V54',K,14)+p('M-270-54H270V-34H-270z',c)+p('M-270 34H270V54H-270z',c))});
 if(u>.45)for(let i=0;i<10;i++){const v=u-.45,d=i%2?1:-1;s+=`<g opacity="${cl(1-v*.9)*.85}">${el(540+d*(260+v*200+i*14),1290-i*46-v*70,50+v*50,44+v*44,'#efe6d0','#cbbd9c',5)}</g>`}
 return s+(u>.45?tela(262,840):"")}
function gagD(t){const u=t-W(0,'no tenía'),o=pop(u-.15,7);let s=rayos('#2fa88c','#41ba9d',t);s+=G(`translate(540 1060) rotate(${4*sn(u*9)*Math.exp(-u*2)})`,G(`translate(0 -40) scale(1 ${mix(.1,-1,cl(o,0,1.1))})`,p('M-330 0V250Q-330 280-300 280H300Q330 280 330 250V0z','#8a5138')+p('M-296 20V222Q-296 244-270 244H270Q296 244 296 222V20z','#ffb3a0')+ln('M-296 90H296M-296 160H296','#d98876',7))+p('M-330-40V230Q-330 262-298 262H298Q330 262 330 230V-40z','#8a5138')+ln('M-300-10V232H300V-10','#e0b088',5)+p('M-280-40H280V-20H-280z','#3a2036')+el(0,110,34,34,'#ffc93c'));
 const v=Math.max(0,u-.45),x=540+v*260*sn(v*5),y=1000-v*420;if(v>0)s+=G(`translate(${x} ${y}) rotate(${20*sn(v*9)})`,[-1,1].map(d=>G(`scale(${d*(.35+.65*Math.abs(sn(t*24)))} 1)`,p('M4 0Q60-90 120-50Q130 10 60 20Q100 60 50 76Q10 60 4 0z','#d8cfe8')+el(74,-26,12,12,'#8f7cb0',K,4))).join('')+el(0,10,13,46,'#6b5a7a')+ln('M-4-34q-10-26-24-30M4-34q10-26 24-30',K,5));
 return s+(u>.5?tela(268,800):"")}
// ---- ESCENA 2 ----
const llega=B(7)-.7;
function s2(t,o={}){const yx=mix(-1080,300,cl((t-T2)/(llega-T2))),an=t<llega,mx=mix(-1700,-100,cl((t-T2-.6)/(llega+.4-T2-.6))),ma=t<llega+.4;
 let y=Y(t,{hl:[-195,150,'puno',TEL(-8)],hr:gest(t,[[215,170,'abierta'],[190,330,'abierta'],[215,80,'punta']],.8,6),gl:t<A(8)-.2?1:mix(1,0,io((t-A(8)+.2)/.25)),turn:an?-.2:.7,px:an?-10:12});
 if(an)y={...y,...paso(t,1,8.72),tilt:4*sn(t*4)};
 if(t>=A(8)-.2&&t<A(9)-.1)y.hr=gest(t,[[185,330,'abierta'],[-40,230,'punta'],[205,250,'abierta']],1.1,6);
 if(t>A(9)-.1&&t<A(10))y={...y,px:-8,by:-14,sudor:t>B(9)?1:0};
 if(t>B(10)&&t<A(13))y={...y,sudor:1,rest:[24,1,-3],bi:-14,by:2,px:t<A(12)?14*sn(t*4):8,hr:t<A(12)?[120,-40,'abierta']:[112+8*sn(t*14),-34,'puno'],m:talk('yompi',t,[24,1,-3])};
 if(t>=A(13)&&t<A(15))y={...y,m:[22,1,-5],bi:-14,sudor:1,lean:-5,e:1.15,hr:[120,440,'abierta'],turn:t>A(14)?-.6:.7,px:t>A(14)?-12:12};
 if(t>=A(15)-.1)y={...y,turn:0,px:0,bi:12,bo:-8,hr:gest(t,[[215,150,'abierta'],[130,330,'punta'],[220,240,'abierta']],.6,6),...(o.pov?{hl:[-330,560,'puno']}:{})};
 let c=C(t,{turn:-.6,px:-11});if(t<A(8)-.1)c={...c,lid:.45,py:6,hr:[60+50*sn(t*5),540,'puno',{d:p('M-46-6Q0-26 46-6V24H-46z','#7fe3ff'),y:-2}]};
 if(t>B(8)-1.5&&t<A(9))c={...c,bR:-16,lid:.3};if(t>A(13)&&t<B(13)+.3){const g=Math.exp(-Math.max(0,t-W(13,'primero'))*6)*(t>W(13,'primero')?1:0);c={...c,hr:[180,mix(330,560,g),g>.3?'puno':'punta'],dy:10*g,bi:20}}
 if(t>A(14))c={...c,rest:0,m:[34,1,t>A(14)+1?6:-3]};
 let m=M(t,{turn:.6,px:11,lado:-6});if(ma)m={...m,...paso(t+.2,1,8.72)};if(t>=A(14)-.05&&t<B(14)+.1)m={...m,feliz:0,lid:0,hr:gest(t,[[215,260,'punta'],[200,330,'abierta']],.8,4),m:talk('maikel',t,[50,1,9])};if(t>B(14)+.1)m={...m,feliz:1,m:[46,1,9]};
 const cl1={t,ph:.3,px:t<llega?mix(-14,14,cl((t-T2)/4)):13,by:-8,turn:t<T2+2?-.5:.6,hl:[-60,560+6*sn(t*3),'puno'],hr:[90,548,'puno',{d:G('rotate(90)',domino(0,0,0)),y:-26}],m:t>B(13)&&t<A(15)?[44,18+8*sn(t*20),8]:[28,1,3]};
 let s=BG.interior+G('translate(-800 720) scale(.9)',persona({...cl1,st:ST.c1,solo:1}))+G('translate(-540 730) scale(.9)',persona({...cl1,st:ST.c2,ph:1.7,solo:1}))+mesaD();
 s+=G('translate(800 545) scale(.95)',persona({...c,solo:1}))+mostrador()+poner(m,mx,640)+poner(y,yx,660);return s}
// ---- ESCENA 3 ----
const nv=A(22)-1.1;
function s3(t,o={}){const pone=io((t-T3-.35)/.4),so=io((t-T3-.8)/.3),rec=t>A(21)+.9;
 let y=Y(t,{px:-11,turn:-.4,hl:t<T3+.8?go([-150,260,'puno',TEL()],[-262,478,'puno',TEL()],pone):gest(t,[[-215,170,'abierta'],[-130,330,'punta'],[-205,60,'abierta'],[-95,205,'abierta']],.75,8),hr:gest(t,[[215,170,'abierta'],[130,330,'punta'],[205,60,'abierta']],.85,2)});
 if(o.pov)y={...y,turn:0,px:0};
 if(t>A(17)-.1&&t<B(17)+.1)y={...y,bi:-14,by:-10,hl:[-28,470+8*sn(t*6),'abierta'],hr:gest(t,[[120,330,'punta'],[165,250,'punta']],1,2)};
 if(t>A(18)-.35&&t<B(21)+.1)y={...y,turn:-.8,px:-13,e:t<A(18)?1.3:1.05,bi:t>A(19)?10:-4,bo:-7,hl:says('yompi',t)?gest(t,[[-50,420,'abierta'],[-170,250,'punta'],[-60,400,'punta']],.8,3):[-150,560,'puno'],hr:says('yompi',t)?gest(t,[[60,430,'abierta'],[215,150,'abierta'],[190,300,'punta']],.7,3):[150,560,'puno'],gl:t>A(21)+1.2?io((t-A(21)-1.2)/.2):0};
 if(t>B(21)-.05)y={...y,gl:mix(1,0,io((t-B(21))/.3)),turn:.8,px:13,hl:says('yompi',t)?gest(t,[[-190,200,'abierta'],[-215,120,'abierta']],.7,3):[-150,470,'abierta'],hr:[232,190,'puno',TEL(10)]};
 if(t>B(25)+.05)y={...y,m:[24,1,-7],bi:-16,by:4,lid:.2,hr:[205,mix(190,440,io((t-B(25))/.6)),'puno',TEL(10)],hl:ABAJO(-1)};
 const me=pop(t-A(18)+.55,7),mk=t>A(18)-.6?poner(M(t,{turn:.7,px:12,...(t>B(23)?{feliz:1,m:[48,1,10]}:{})}),mix(-420,60,cl(me,0,1.06)),650):'';
 const vx=t<A(23)-.2?mix(1500,835,cl((t-nv)/2.1)):mix(835,1560,io((t-B(25)-.1)/1.4)),vw=t<nv+2.1||t>B(25)+.1;
 const v=t>nv-.1?poner({...V(t,{turn:t>B(25)?.8:-.7,px:t>B(25)?12:-12,by:t>nv+2&&t<A(23)?-16:-6,e:t>nv+2&&t<A(23)?1.2:1}),...(vw?paso(t,1,9.5):{})},vx,660):'';
 let s=BG.esquina+mk+(o.pov?'':muro())+(!o.pov&&t>T3+.8&&t<B(21)-.05?G('translate(166 1106) rotate(-8)',movil(1)):'')+poner(y,420,670)+v;return s}
// ---- ESCENA 4 y 5 ----
const nt=A(26)-1.75,cup=W(30,'cupón');
const cupon=(t,k=1)=>G(`scale(${k})`,p('M-230-120H230V-40Q190 0 230 40V120H-230V40Q-190 0-230-40z','#fff')+p('M-230-120H-90V120H-230V40Q-190 0-230-40z','#ff3d6e')+`<path d="M-90-110V110" stroke="${K}" stroke-width="6" stroke-dasharray="14 12"/>`+G(`translate(-150 0) scale(1.1)`,rosa(0,-20,1))+el(68,0,86,86,'#ffc93c')+el(68,0,66,66,'none','#c98a10',6)+p('M94-44H46L42-4Q92-18 96 16Q92 46 40 36','none',K,15));
function pantalla(t,rev){const u=t-(rev?cup:nt);let s=rayos(rev?'#6c57c8':'#26c4b4',rev?'#7d69d8':'#3fd2c2',t);const b=pop(u,8),sh=rev?0:8*sn(t*70)*Math.exp(-u*3);
 s+=G(`translate(${540+sh} 1010) rotate(${-4+sh*.3})`,p('M-330-690Q-330-760-260-760H260Q330-760 330-690V690Q330 760 260 760H-260Q-330 760-330 690z','#1d1a2b',K,10)+R(-296,-720,592,1440,'#3a2f7a',' rx="44"')+R(-296,-20,592,740,'#4f3da0',' rx="44"')+el(0,-690,14,14,'#000')+[0,1,2,3,4,5,6,7].map(i=>`<rect x="${-250+(i%4)*132}" y="${330+Math.floor(i/4)*150}" width="104" height="104" rx="26" fill="${['#ff8fb1','#ffd95e','#7fe3ff','#a6e07a','#f0884a','#b9a4f0','#fff','#5fc8b4'][i]}"/>`).join('')+
  (rev?G(`translate(0 -160) rotate(${3*sn(t*3)})`,cupon(t,b*1.12)):G(`translate(0 ${mix(-900,-430,cl(b,0,1.1))})`,`<rect x="-268" y="-110" width="536" height="220" rx="44" fill="#fff" stroke="${K}" stroke-width="7"/>`+G(`translate(-165 0) rotate(${18*sn(t*22)*Math.exp(-u)})`,p('M-60 40Q-46 20-46-16Q-46-64 0-66Q46-64 46-16Q46 20 60 40z','#ffc93c')+el(0,54,16,14,'#ffc93c')+el(0,-74,10,10,'#ffc93c'))+R(-60,-46,270,30,'#6c57c8',' rx="15"')+R(-60,4,190,24,'#c9c2d8',' rx="12"')+el(238,-92,30,30,'#ff2f4f'))));
 const g=p('M210 1920Q160 1560 236 1420Q290 1380 300 1450V1920z',ST.yompi.sk,K,9)+[0,1,2].map(i=>p(`M${900} ${1180+i*110}q-70-10-76 36q0 40 76 36z`,ST.yompi.sk,K,8)).join('');
 for(let i=0;i<(rev?0:8);i++){const v=u*1.4-i*.06;if(v>0&&v<1)s+=`<g opacity="${1-v}">${cora(540+Math.cos(i*.785)*v*620,560+sn(i*.785)*v*620,1.4,['#ffd95e','#ff8fb1'][i%2])}</g>`}
 return s+g}
function s4(t,o={}){const j=t>A(26)-.2&&t<B(26)+.1?Math.abs(sn((t-A(26))*6.283)):0;
 let y=Y(t,{turn:-.3,px:0,hr:[178,235,'puno',TEL(6)],hl:gest(t,[[-215,120,'abierta'],[-200,30,'puno'],[-190,250,'punta']],.8,5)});
 if(t<nt)y={...y,px:11,py:8,lid:.35,m:[24,1,-1],by:4,tilt:4,hl:[60+10*sn(t*7),330+14*sn(t*4),'punta'],hr:[120,310,'puno',TEL(4)]};
 else if(t<A(26)-.2)y={...y,px:9,py:3,e:1.35,m:[40,cl((t-nt-.6)*70,1,46),10],by:-24,hr:[130,270,'puno',TEL(4)],hl:[-110,190,'abierta'],wob:8};
 else if(t<B(26)+.1)y={...y,dy:-j*110,feet:[[-54-j*20,1000-j*130],[54+j*20,1000-j*130]],sq:1+.05*j-.03*(1-j),hl:[-190,-20+40*(1-j),'puno'],hr:[195,-40+40*(1-j),'puno',TEL(8)],e:1.2,by:-20,wob:8};
 if(t>A(27)-.1&&t<A(30))y={...y,turn:-.7,px:-12};
 if(t>=A(30)-.1&&t<B(30)+.1)y={...y,turn:0,px:0,by:-18,hr:[200,-10,'puno',TEL(6)],lean:3*sn(t*3)};
 if(t>=B(30)+.1&&t<A(32)-.1)y={...y,m:[54,16,11],e:1.1,by:-16,lean:0,tilt:0,hr:[200,40,'puno',{d:G('rotate(0)',movil(1,'#ffd95e')),r:6}],hl:[-168,560,'puno']};
 if(t>=A(32)-.1&&t<B(32)+.1)y={...y,turn:-.3,px:-9,gl:t>W(32,'¡esto')?io((t-W(32,'¡esto'))/.2):0,hl:t>W(32,'¡esto')?gest(t,[[-215,20,'abierta'],[-225,140,'abierta']],1,5):gest(t,[[-190,250,'punta'],[-200,150,'punta']],.5,5),bi:8,bo:-6};
 if(t>B(32)&&t<B(33)+.1)y={...y,gl:1,m:[34,1,t>W(33,'Tú')?-7:6],tilt:-4,lean:-3,hl:[-168,540,'puno'],hr:[205,70,'puno',TEL(6)]};
 if(t>B(33)+.1)y={...y,gl:mix(1,0,io((t-B(33)-.1)/.3)),turn:0,px:0,...(o.pov?{hr:[330,560,'puno']}:{})};
 let m=M(t,{turn:.6,px:12,lado:9});
 if(t>A(26)-.2&&t<A(27))m={...m,e:1.2,lid:0,by:-18,bR:0,lean:-4,m:[22,16,0]};
 if(t>=A(27)&&t<B(29)+.1)m={...m,e:1.12,lid:0,by:-14,bR:0};
 if(t>B(29)&&t<A(31)-.1)m={...m,e:t>cup?1.15:1,lid:t>B(30)+.2?.3:0,by:t>B(30)?-2:-14,bR:t>B(30)?-14:0,m:t>B(30)?[24,1,-2]:[24,12,0],py:-8};
 if(t>=A(31)-.1&&t<A(32))m={...m,e:1.4,lid:0,by:-26,bR:0,pr:9,hl:gest(t,[[-190,260,'abierta'],[-200,200,'abierta']],.5,2),hr:gest(t,[[200,260,'abierta'],[190,200,'abierta']],.5,2)};
 if(t>B(32)&&t<A(33))m={...m,m:[40,1,6],sq:.98,by:-10};
 if(t>=W(33,'Tú')-.1&&t<B(33)+.1)m={...m,feliz:1,m:talk('maikel',t,[50,10,9]),hr:[215,300,'punta'],hl:[-20,520,'puno'],lean:4+3*sn(t*11)};
 if(t>B(33)+.1)m={...m,feliz:1,m:[52,20+10*sn(t*20),9],lean:6+2*sn(t*20),hl:[-20,520,'puno'],hr:[60,560,'abierta']};
 let ex='';if(t>W(32,'¡esto')-.2&&t<A(33)){const u=(t-W(32,'¡esto')+.2)/3;ex=G(`translate(${mix(-700,900,u)} ${mix(330,60,u)}) rotate(-10)`,ln('M-130 6H-460','#fff',14)+p('M-130 0Q-120-34-60-36H90Q150-30 160 4Q120 30 60 32H-70Q-120 30-130 0z','#fff')+p('M-130 0L-166-70H-120L-80-30z','#e8433f')+p('M-20 10L-70 90H-20L60 14z','#3f8fc9')+[0,1,2,3].map(i=>el(10+i*30,-8,8,9,'#7fe3ff',K,4)).join(''))}
 return BG.fachada+ex+poner(m,-110,690)+(t<nt||j==0?'':'')+poner(y,300,690)}
const sale=A(35)-.9;
function s5(t,o={}){const L5=(q)=>io((t-q)/.25);
 let y=Y(t,{turn:0,px:0,hl:[-195,170,'puno',TEL(-8)],hr:gest(t,[[215,170,'abierta'],[190,300,'abierta'],[130,330,'punta']],.85,7)});
 if(t<A(36)-.1&&t>A(35)-.05)y={...y,turn:.8,px:13,e:1.3,by:-20,m:[24,14,-2],hr:[180,420,'abierta'],wob:7};
 if(t>=A(36)-.1&&t<A(37))y={...y,turn:.5,px:11};
 if(t>=A(37)&&t<A(38)-.05){const k=L5(W(37,'desayunos'));y={...y,sudor:1,turn:.5,px:11,bi:-16,m:[26,1,-6],lean:-6*k,hl:go([-195,170,'puno',TEL(-8)],[-6,236,'puno',TEL(0)],k),hr:[130,430,'abierta'],dy:26*k}}
 if(t>=A(38)-.05&&t<A(39))y={...y,sudor:1,turn:.6,px:10,bi:-12,hr:gest(t,[[160,430,'abierta'],[190,330,'abierta']],.9,7)};
 if(t>=A(39)&&t<A(41)-.5)y={...y,turn:t>B(39)+1?-.5:.6,px:t>B(39)+1?-12:11,m:[24,1,-7],bi:-16,by:4,hr:ABAJO(1),hl:[-170,400,'puno',TEL(-8)],lean:-2};
 if(t>=A(41)-.5&&t<A(43)-.2){const l=t>B(41)-3?cl((t-B(41)+3)/2.2):0;y={...y,turn:0,px:0,py:4,bi:-20,bo:8,by:2,e:1.12,pr:19,lid:0,lagrima:l&&l<1?l+.01:0,m:talk('yompi',t,[26,1,-7]),tilt:8+2*sn(t*1.4),hr:gest(t,[[30,430,'abierta'],[50,410,'abierta'],[70,300,'abierta']],1.8,7),...(o.pov?{hl:[-330,560,'puno']}:{})}}
 if(t>=A(43)-.2&&t<A(44)-.2)y={...y,m:[46,14,10],gl:L5(A(43)+.5),by:-12,hr:[205,90,'abierta'],hl:[-200,20,'puno',TEL(-6)]};
 if(t>=A(44)-.2)y={...y,gl:1,hl:[-330,560,'puno'],hr:gest(t,[[205,90,'abierta'],[215,170,'abierta']],.6,7),wob:4};
 const cx=mix(690,640,io((t-sale)/.8)),LB={d:libreta(),y:-50,r:-6};
 let c=C(t,{turn:-.7,px:-12,hl:[-168,560,'puno'],hr:[185,330,'puno',LB]});if(t<sale+.9)c={...c,...paso(t,1,10.5),falda:1};
 if(says('carmen',t))c={...c,bi:19,hl:gest(t,[[-230,270,'punta'],[-215,330,'punta'],[-190,200,'abierta']],.65,3),hr:[178,300+20*sn(t*8),'puno',LB]};
 const gp=W(37,'tres');if(t>gp-.2&&t<gp+.9){const h=t<gp?0:Math.exp(-(t-gp)*4);c={...c,hr:[120,360,'puno',LB],hl:[mix(-60,80,h),mix(250,300,h),'abierta']}}
 if(t>B(39)&&t<A(42)-.1)c={...c,hl:[-60,470,'puno'],hr:[90,440,'puno',LB],lid:.35};
 if(t>A(43)-.2)c={...c,turn:-.4,lid:.5,tilt:3*sn(t*5),m:[28,1,-8]};
 let m=M(t,{turn:.6,px:12,lado:8});if(t>A(40)-.05&&t<B(40)+.1)m={...m,feliz:0,lid:0,hr:gest(t,[[215,280,'punta'],[205,350,'abierta']],.8,4),m:talk('maikel',t,[50,1,9])};
 if(t>B(40)+.1&&t<A(43)-.2)m={...m,feliz:1,m:[46,12+8*sn(t*18),9],hr:[70,-10+0,'abierta'],lean:3*sn(t*9)*.6};
 if(t>A(43)-.2)m={...m,tilt:5*sn(t*4),m:[26,1,-3]};
 const abre=io((t-sale+.15)/.3);
 return BG.fachada+poner(m,-110,690)+(t>sale-.1?poner(c,cx,mix(600,690,io((t-sale)/.7)),mix(.86,.95,io((t-sale)/.7))):'')+(o.sinY?'':poner(y,o.yx??290,o.yy??700))}
// remate: se aleja calle arriba
function fin(t){const u=cl((t-tf)/(END-tf)),fy=mix(1640,1130,Math.pow(u,.8)),s=.95*(fy-860)/740,ta=W(44,'tikitiki');
 let r=BG.tarde;const w=paso(t,1,8.2);r+=poner({st:ST.yompi,t,back:1,...w,tilt:5*sn(t*4.1),hr:[190,-60+14*sn(t*8),'puno',{d:movil(1),r:6}],hl:t>ta-.1?[-215,-10+50*sn(t*13),'abierta']:[-170,430+60*sn(t*8.2),'puno'],wob:5},540+30*sn(t*1.3)*(1-u),fy-1000*s,s);
 for(let i=0;i<6;i++){const v=(t-ta)*.6-i*.1;if(v>0&&v<1)r+=`<g opacity="${1-v}">${cora(540+190*s+(i%2?1:-1)*v*90,fy-1080*s-v*260,.9,['#ff3d6e','#ffc93c'][i%2])}</g>`}
 return r}
const tf=W(44,'tikitiki')-.35;
// ---- PLANOS: [inicio, escena(q), cámara(t), interfaz] ----
const L2=(t,a,b)=>io((t-a)/(b-a)),mv=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const PL=[
[0,q=>BG.dia+poner({...V(q),...paso(q,1,8)},mix(1250,300,q/6),560+0,.62)+G(`translate(${mix(-60,560,q/4.5)} 1560) scale(1.5)`,gallina(q)),t=>mv([540,760,1.18],[540,960,1],L2(t,.2,3.2))],
[W(0,'vivía'),q=>s1(q),t=>mv([420,1130,1.0],[415,1150,1.3],L2(t,W(0,'vivía'),W(0,'convencido')))],
[W(0,'convencido'),sueno,0],
[W(0,'no trabajaba'),gagT,0],[W(0,'no estudiaba'),gagE,0],[W(0,'no tenía'),gagD,0],
[ZP,q=>s1(q),t=>mv([415,1000,1.55],[415,960,1.45],L2(t,ZP,ZP+.4))],
[tw-.25,q=>s1(q),()=>[500,1080,1.12]],
[A(1)-.25,q=>s1(q,{pov:1}),t=>[408+6*sn(t*2.1),905+8*sn(t*1.7),1.95,2.4*sn(t*1.1)],1],
[W(1,'tikitiki')-.25,q=>s1(q),()=>[470,1000,1.42]],
[A(2)-.2,q=>s1(q,{pov:1}),t=>[408+6*sn(t*2.3),870+8*sn(t*1.6),2.15,2.6*sn(t*1.2+1)],1],
[W(2,'¡aquí')-.15,q=>s1(q),()=>[500,1060,1.18]],
[tp-.12,q=>s1(q),()=>[600,1060,1.0]],
[W(3,'¡son')-.1,q=>s1(q),()=>[985,860,1.75]],
[A(4)-.2,q=>s1(q),()=>[415,920,1.8]],
[A(5)-.12,q=>s1(q),()=>[985,800,2.1]],
[A(6)-.15,q=>s1(q),()=>[415,860,2.1]],
[T2,q=>s2(q),t=>[mix(-1000,240,cl((t-T2)/(llega-T2)))+20,1080,1.2]],
[W(7,'¡tikitiki')-.12,q=>s2(q,{pov:0}),t=>[mix(-1080,300,cl((t-T2)/(llega-T2))),870,1.95]],
[A(8)-.3,q=>s2(q),()=>[540,1060,1.06]],
[W(8,'yo le voy')-.12,q=>s2(q),()=>[310,870,1.8]],
[B(8)+.05,q=>s2(q),()=>[800,760,2.0]],
[A(10)-.12,q=>s2(q),()=>[310,830,2.1]],
[A(11)-.35,q=>s2(q),()=>[800,730,2.25]],
[B(11)+.1,q=>s2(q),()=>[305,820,2.15]],
[A(13)-.12,q=>s2(q),()=>[790,800,1.75]],
[W(13,'después')-.12,q=>s2(q),()=>[540,1060,1.06]],
[B(13)+.08,q=>s2(q),()=>[-90,900,1.6]],
[W(14,'para que')-.1,q=>s2(q),()=>[300,1080,.9]],
[A(15)-.15,q=>s2(q),()=>[305,860,1.9]],
[W(15,'¡estamos')-.12,q=>s2(q),()=>[300,1080,.9]],
[T3,q=>s3(q),()=>[330,1090,1.12]],
[A(16)-.2,q=>s3(q,{pov:1}),t=>[420,870,1.75,.6*sn(t)],1],
[W(16,'¡los que')-.12,q=>s3(q),()=>[340,1040,1.3]],
[W(16,'tikitiki')-.2,q=>s3(q,{pov:1}),t=>[420,850,1.85,.6*sn(t)],1],
[A(17)-.25,q=>s3(q,{pov:1}),t=>[420,810,2.2,.6*sn(t)],1],
[W(17,'¡una rosa',1)-.12,q=>s3(q),()=>[370,950,1.6]],
[A(18)-.55,q=>s3(q),()=>[260,1060,1.22]],
[A(19)-.12,q=>s3(q),()=>[415,870,1.95]],
[A(20)-.1,q=>s3(q),()=>[70,850,1.95]],
[A(21)-.1,q=>s3(q),()=>[250,1040,1.3]],
[W(21,'cuando')-.1,q=>s3(q),()=>[415,850,2.05]],
[nv,q=>s3(q),()=>[450,1090,.98]],
[A(23)-.25,q=>s3(q),()=>[830,860,1.9]],
[A(24)-.15,q=>s3(q),()=>[425,850,2.0]],
[B(24)+.12,q=>s3(q),()=>[830,820,2.2]],
[A(25)-.1,q=>s3(q),()=>[450,1090,.98]],
[T4,q=>s4(q),()=>[100,1100,1.12]],
[nt,q=>pantalla(q),0],
[nt+.85,q=>s4(q),()=>[300,850,2.2]],
[A(26)-.2,q=>s4(q),()=>[110,1050,1.05]],
[A(27)-.12,q=>s4(q),()=>[-100,880,1.9]],
[A(28)-.1,q=>s4(q),()=>[300,880,1.95]],
[A(29)-.12,q=>s4(q),()=>[-105,840,2.2]],
[A(30)-.2,q=>s4(q),()=>[300,860,1.8]],
[cup-.05,q=>pantalla(q,1),0],
[B(30)+.08,q=>s4(q),()=>[95,1090,1.12]],
[A(31)-.12,q=>s4(q),t=>mv([-105,860,2.0],[-105,840,2.35],L2(t,A(31)-.1,A(31)+.2))],
[A(32)-.12,q=>s4(q),()=>[300,880,1.85]],
[W(32,'¡esto')-.15,q=>s4(q),()=>[110,960,1.05]],
[A(33)-.12,q=>s4(q),()=>[-100,930,1.65]],
[W(33,'Tú')-.12,q=>s4(q),()=>[95,1060,1.15]],
[A(34)-.35,q=>s4(q),()=>[300,900,1.75]],
[W(34,'tikitiki')-.2,q=>s4(q,{pov:1}),t=>[300,850,1.95,2.2*sn(t*1.3)],1],
[T5,q=>s5(q),()=>[430,1080,1.1]],
[A(36)-.15,q=>s5(q),()=>[300,890,1.85]],
[A(37)-.12,q=>s5(q),()=>[650,870,1.8]],
[W(37,'¡y yo')-.12,q=>s5(q),()=>[450,1000,1.4]],
[A(38)-.15,q=>s5(q),()=>[290,870,2.0]],
[A(39)-.12,q=>s5(q),()=>[640,840,2.0]],
[W(39,'la de')-.1,q=>s5(q),()=>[450,1000,1.4]],
[B(39)+.08,q=>s5(q),()=>[-105,900,1.65]],
[W(40,'para pagar')-.1,q=>s5(q),()=>[270,1080,1.12]],
[A(41)-.55,q=>s5(q,{pov:1}),t=>[290,850,mix(1.9,2.1,L2(t,A(41),B(41))),2*sn(t*.9)],1],
[A(42)-.1,q=>s5(q),()=>[430,1010,1.35]],
[A(43)-.25,q=>s5(q),()=>[270,1080,1.1],0,.16],
[W(43,'que no influ')-.1,q=>s5(q),()=>[290,870,1.9],0,.23],
[W(43,'pedía')-.15,q=>s5(q,{sinY:1}),()=>[265,1010,1.12],0,.3],
[A(44)-.2,q=>s5(q,{yx:290,pov:1}),t=>[290,850,1.9,2.4*sn(t*1.4)],1,.3],
[tf,fin,()=>[540,1060,1.08]]];
PL.forEach((x,i)=>{if(i&&x[0]<=PL[i-1][0])console.log('orden',i,x[0])});window.PL=PL;
window.draw=i=>{uid=0;const t=i/24,q=Math.floor(i/2)/12,el0=document.getElementById('r');if(t>B(44)+.95){el0.innerHTML='<svg width="1080" height="1920"><rect width="1080" height="1920" fill="#000"/></svg>';return}
 let k=PL.length-1;while(PL[k][0]>t)k--;const [a,f,c,ui,tarde]=PL[k],qq=Math.max(q,a);let s=f(qq);if(c)s=G(cam(...c(t)),s);
 if(tarde)s+=R(0,0,1080,1920,'#ff6a3c',` opacity="${tarde}" style="mix-blend-mode:multiply"`);
 el0.innerHTML=`<svg width="1080" height="1920" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">${DEF}${s}<rect width="1080" height="1920" fill="url(#vig)"/>${ui?live(t):''}</svg>`};
