// ---- utilidades ----
const R=(x,y,w,h,f,q='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${q}/>`;
const RR=(x,y,w,h,r,f,s=K,g=LW)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${g}"/>`;
const clip=(d,s)=>{const id='c'+uid++;return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`};
const osc=(t,f,a)=>Math.sin(t*f)*a, mod=(a,n)=>((a%n)+n)%n;
const elip=(x,y,a,b)=>`M${x-a} ${y}A${a} ${b} 0 1 0 ${x+a} ${y}A${a} ${b} 0 1 0 ${x-a} ${y}z`;
// interpola claves [t,...valores] con suavizado
const kf=(t,Q)=>{if(t<=Q[0][0])return Q[0].slice(1);for(let i=1;i<Q.length;i++)if(t<Q[i][0]){const u=io((t-Q[i-1][0])/(Q[i][0]-Q[i-1][0]));return Q[i].slice(1).map((v,j)=>mix(Q[i-1][j+1],v,u))}return Q[Q.length-1].slice(1)};
const CAM=(s,x,y,z,r=0)=>G(`translate(540 960) rotate(${r}) scale(${z}) translate(${-x} ${-y})`,s);
const PIEL='#6b412a',PIELS='#4a2a1a',PALMA='#a9745a';
const DEF=`<defs><radialGradient id="vig" cx=".5" cy=".46" r=".78"><stop offset=".62" stop-color="#2b0f3a" stop-opacity="0"/><stop offset="1" stop-color="#2b0f3a" stop-opacity=".32"/></radialGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc4ee"/><stop offset="1" stop-color="#d9f3f4"/></linearGradient></defs>`;
// ---- quien vende: polo azul, falda lila, bulto cruzado, sandalias ----
const ST={v:{sk:PIEL,sd:PIELS,w:98,ch:204,jw:42,sw:124,bw:50,manga:.55,cam:'#2f55c4',cam2:'#2f55c4',hip:46,lw:50,falda:1,nr:1,pest:1,by:152,
 torso:o=>p('M-60 236Q-130 246-136 330L-122 610H122L136 330Q130 246 60 236Q0 280-60 236z','#2f55c4')+p('M-120 590H120Q140 700 128 806Q0 826-128 806Q-140 700-120 590z','#d8b8f2')+sh('M120 590Q140 700 128 806Q96 814 70 816Q90 700 78 590z',.14)+sh('M136 330L122 590H84Q104 470 96 250Q130 258 136 330z',.18)+p('M-62 234L-16 300L0 262L16 300L62 234L36 222H-36z','#274aae',K,6)+ln('M0 268V350',K,5)+el(0,312,5,5,'#fff',K,3)+ln('M-92 262L84 500',K,46)+ln('M-92 262L84 500','#24407c',32)+G('translate(62 512) rotate(14)',RR(-62,-52,130,140,30,'#24407c')+ln('M-44 4H50',K,6)+ln('M-44-14H50','#4f6fb8',5)+RR(-40,20,86,50,14,'#2c4c92',K,5)),
 atras:o=>p('M-128-20Q-150 130-118 236Q-60 262 0 256T118 236Q150 130 128-20z','#1b1418')+[-96,-70,-44,44,70,96].map(x=>ln(`M${x} 40V236`,'#33262c',5)).join(''),
 pelo:o=>p('M-104 96Q-140-104 0-110Q140-104 104 96L112 210Q88 218 84 190L88 30Q60-30 6-46Q-60-34-88 30L-84 190Q-88 218-112 210z','#1b1418')+ln('M4-106Q0-74 6-48','#3a2c33',5)+[-1,1].map(d=>ln(`M${d*30}-96Q${d*88}-60 ${d*100} 40M${d*56}-84Q${d*106}-40 ${d*106} 90`,'#33262c',5)).join(''),
 barba:(o,x)=>[-1,1].map(d=>el(d*106,146,17,19,'none',K,11)+el(d*106,146,17,19,'none','#ffd35a',5)).join(''),
 pie:()=>p('M-24-12H22Q54 4 52 26H-26z',PIEL)+p('M-32 30H64V44H-32z','#c9a77a')+p('M-6 0Q24-14 48 16L40 30H-14z','#f0d3a4',K,6)}};
const vende=(t,q={})=>persona({st:ST.v,t,m:talk('v',t,[34,2,6]),habla:1,...q});
// ---- mano en primer plano (mano en h, codo en e) ----
function manoG(h,e,tp='abierta',s=1){const a=Math.atan2(h[1]-e[1],h[0]-e[0])*57.3+90;const w=[h[0]-(h[0]-e[0])*.0,h[1]];let m='';
 const dedo=(x,y,r,l,g=36)=>G(`translate(${x} ${y}) rotate(${r})`,ln(`M0 0V${-l}`,K,g+13)+ln(`M0 0V${-l}`,PIEL,g)+el(0,-l-3,g*.27,g*.3,'#d9a58c','none',0));
 if(tp=='abierta')m=dedo(-44,-60,-14,86)+dedo(-15,-74,-4,104)+dedo(16,-74,5,98)+dedo(44,-60,15,76)+dedo(60,6,58,62,40)+p('M-64 40Q-76-40-58-76Q0-104 60-74Q78-30 60 44Q0 78-64 40z',PIEL,'none',0)+ln('M-64 46Q-76-40-60-72M64 34Q72 12 68-30',K,7)+ln('M-28-58v-16M2-64v-18M30-58v-16',PIELS,5);
 else m=p('M-62 34Q-76-50-52-84Q0-112 54-84Q76-50 60 38Q0 72-62 34z',PIEL)+[-34,-6,24].map(x=>ln(`M${x} -96Q${x+4}-66 ${x+2}-46`,PIELS,7)).join('')+dedo(48,-22,-62,58,38);
 return ln(`M${e}L${h[0]} ${h[1]}`,K,(94+13)*s)+ln(`M${e}L${h[0]} ${h[1]}`,PIEL,94*s)+G(`translate(${h}) rotate(${a}) scale(${s})`,m)}
// ---- A: patio ----
function caldero(t,s=1){let b='';const O=elip(0,0,250,118);
 for(let i=0;i<80;i++){const a=seedr(i)*6.28,r=Math.sqrt(seedr(i+7)),u=mod(t*(1.4+seedr(i+3))+seedr(i+11),1);b+=`<circle cx="${Math.cos(a)*r*215}" cy="${Math.sin(a)*r*98}" r="${4+u*15}" fill="#fff8e6" opacity="${.9*(1-u)}" stroke="#e8b26a" stroke-width="3"/>`}
 const pz=[...Array(13)].map((_,i)=>{const a=i*2.4+.5,r=Math.sqrt((i+.4)/13)*1.02;return G(`translate(${Math.cos(a)*r*200+osc(t,5+i,5)} ${Math.sin(a)*r*88+osc(t,7+i,4)}) rotate(${i*50+osc(t,4+i,8)})`,p('M-44 8Q-50-22-14-26Q24-34 44-8Q48 18 16 22Q-28 30-44 8z',['#e8682c','#d8541f','#f08a3c'][i%3],K,5)+ln('M-22-6q16-10 34 0','#ffb56a',6))}).join('');
 return p('M-290-20V-330Q-220-372-200-330T-120-350T-40-345T40-350T120-345T200-330T290-330V-20Q0-120-290-20z','#6d6a52')+[-220,-140,-60,20,100,180,250].map(x=>ln(`M${x} -322V-70`,'#4b4937',9)).join('')+el(10,-290,22,16,'#d8d6c4',K,5)
 +p('M-290 0Q-270 190-120 210H120Q270 190 290 0z','#2a2630')+el(0,0,290,140,'#3a3542')+p(O,'#c98a3a')+clip(O,`<ellipse cx="0" cy="0" rx="250" ry="118" fill="#e8b45c"/><ellipse cx="0" cy="10" rx="200" ry="84" fill="#f3cf86" opacity=".7"/>`+pz+b)+p(O,'none')+ln('M-286 10L-350 46M286 10L350 46',K,34)+ln('M-286 10L-350 46M286 10L350 46','#4a4552',18)}
const colador=()=>ln('M0-420V-90',K,16)+ln('M0-420V-90','#9fa9b8',7)+el(0,0,120,96,'#b9c6d8')+el(0,0,92,70,'#7f93b8',K,5)+[...Array(16)].map((_,i)=>el(-60+(i%4)*40,-42+Math.floor(i/4)*28,6,5,'#dfe8f2','none',0)).join('');
const fogon=(t)=>ln('M-150 200L-240 760M150 200L240 760M0 210V700',K,40)+ln('M-150 200L-240 760M150 200L240 760M0 210V700','#3f3a48',22)+RR(-190,190,380,90,26,'#3f3a48')+el(150,310,34,34,'#f2f2f2')+caldero(t);
const vestido=(x,y,c,d)=>G(`translate(${x} ${y})`,ln('M0-190V-120',K,14)+p('M-34-150Q0-168 34-150L30-120H-30z','#f0d9c0',K,5)+p('M-46-122L-20-108L0-120L20-108L46-122Q58-30 40 10Q70 150 84 290H-84Q-70 150-40 10Q-58-30-46-122z',c)+[...Array(12)].map((_,i)=>el(-36+(i%4)*24,-70+i*28,4,4,d,'none',0)).join('')+ln('M0 290V360',K,12)+ln('M-50 366H50',K,12));
const nubes=t=>[[200,140],[820,60]].map(([x,y],i)=>G(`translate(${x+t*4} ${y}) scale(${1-i*.2})`,'<path d="M-130 30q0-50 56-46q24-54 84-38q46-24 72 20q56-2 56 44q0 24-30 24H-104q-26 0-26-4z" fill="#fff" opacity=".9"/>')).join('');
function patio(t,q){let s=R(-900,-600,3600,1700,'url(#sky)')+nubes(t);
 s+=[[960,420,170],[1160,360,210],[1420,420,190],[1700,380,220]].map(([x,y,r],i)=>el(x,y,r,r*.8,i%2?'#4fae68':'#3f9a5a')).join('')+R(700,640,2000,440,'#d8cdbd')+ln('M700 640H2700',K,6)+RR(1120,700,300,130,30,'#eef0f2')+RR(1170,650,190,90,24,'#7f98b8')+el(1190,830,34,34,'#2a2632')+el(1350,830,34,34,'#2a2632');
 // reja negra
 s+=[...Array(9)].map((_,i)=>ln(`M${830+i*32} 330V1000`,K,9)).join('')+ln('M826 380H1090M826 640H1090M826 940H1090',K,11);
 // tienda: pared blanca y vitrina
 s+=p('M-900-600H640V1240H-900z','#f7f4ee')+p('M20 60H400V900H20z','#c65b52')+R(44,84,332,792,'#8fc3dc')+p('M60 860L250 100H330L140 860z','#fff','none',0,'opacity=".3"')+[[110,360,'#f07ab8'],[230,330,'#c98ff0'],[320,390,'#f2a24a']].map(([x,y,c])=>p(`M${x-34} ${y}l18-22h32l18 22 -14 22v86h-40v-86z`,c,K,5)).join('')+ln('M640-600V1240',K,8)+R(560,150,80,850,'#e9e2d4')+ln('M560 150V1000',K,5);
 s+=vestido(748,600,'#6fd3b0','#e8fff6')+vestido(880,640,'#4f8fe0','#ffd35a')+vestido(690,690,'#ee5f6a','#ffd0d4');
 // toldo azul + bolsa
 s+='<g transform="translate(0 175)">'+p('M-900-900H2700V-40L1500 70L700-10L560 40L-900 150z','#1f63d8')+ln('M560 40L300-400M700-10L1000-420M560 40Q640-20 700-10','#174ba8',12)+ln('M620 10V1040',K,26)+ln('M620 10V1040','#5a6478',13)+p('M-200 40Q40 60 110 190Q190 380 120 560Q40 640-60 590Q-160 620-300 560V40z','#2f8ae6')+ln('M-60 120Q60 260 20 540M40 180Q110 320 80 520','#1f6cc0',9)+'</g>';
 // jardinera con plantas
 s+=p('M-900 1010H420L250 1330L-900 1700z','#f2efe8')+p('M250 1330L420 1010V1070L270 1400L-900 1800V1700z','#cfc7b8')+[-330,-230,-120,-20,70,160,250,330].map((x,i)=>G(`translate(${x} ${1130-i*6})`,[-62,-38,-14,12,36,60].map((a,j)=>G(`rotate(${a+osc(t,1.6+j*.2,2)})`,p('M-13 0Q-18-120 0-230Q18-120 13 0z',j%2?'#5da56a':'#3f8a56',K,5))).join(''))).join('');
 // piso
 s=s+p('M-900 1800L270 1400L420 1080H2700V3200H-900z','#b9b0a4')+ln('M420 1080H2700M270 1400L420 1080',K,6)+ln('M620 1300L2400 1360M200 1900L1800 2000M900 1080L1300 2300','#a1978a',7)+[[500,1700,90],[980,1830,120],[300,1560,60]].map(([x,y,w])=>el(x,y,w,12,'#a89e92','none',0)).join('');
 // tanque rojo y manguera
 s+=ln(`M330 1390Q560 1520 760 1560T1230 1560`,K,20)+ln(`M330 1390Q560 1520 760 1560T1230 1560`,'#e23a3a',10)+RR(230,1260,160,250,48,'#f0503a')+ln('M236 1390H384','#c23424',8)+p('M268 1262V1216H352V1262','none')+RR(290,1226,40,40,8,'#8f8a94',K,5);
 s+=G('translate(1130 1190) scale(.62)',fogon(t));
 if(q)s+=G(`translate(${q.x} ${q.y||655}) scale(${q.s||1.06})`,'<ellipse cx="0" cy="1036" rx="170" ry="20" fill="#2b1626" opacity=".28"/>'+vende(t,q));
 return s}
// ---- B: caldero de cerca ----
function cocina(t){let s=R(-1500,-1600,3600,4200,'#cfc6b8')+[[-1100,-900],[-500,-1000],[-900,-300],[-300,-500],[-1200,300]].map(([x,y],i)=>p(`M${x} ${y}l420-60l60 260l-430 70z`,i%2?'#d8d0c2':'#c4baa9','#a1978a',6)).join('')+p('M-1500-100Q-700 20-900 1200L-1500 2600z','#b9b0a4');
 s+=p('M10-1600H200L170 40H20z','#5f7fa6')+ln('M70-1500L80 0M130-1500L126 0','#48668c',9)+p('M330-560Q560-640 900-600V120Q700 200 480 90Q300-140 330-560z','#2f8ae6')+ln('M480-520Q440-200 560 60M700-560Q640-200 720 80','#1f6cc0',10)+p('M400-760H880L840-520Q640-470 440-520z','#b6e04c')+el(640,-760,240,60,'#d4f07a')+p('M420-900Q640-1010 860-900L830-780Q640-720 450-780z','#f4f4f2')+p('M560-930Q640-990 760-930Q860-920 900-960','none',K,44)+p('M560-930Q640-990 760-930Q860-920 900-960','none','#a8693c',28);
 s+=G(`translate(-250 -640) rotate(${osc(t,1.7,3)} 0 -420)`,colador())+p('M330 330L1300 700V900L330 500z','#a8794f')+p('M330 520L1300 960V1160L330 700z','#96683f')+ln('M-1200 900Q-600 560-60 640T400 420',K,28)+ln('M-1200 900Q-600 560-60 640T400 420','#e23a3a',15);
 return s+G('scale(1.25)',fogon(t))+[0,1,2].map(i=>{const u=mod(t*.5+i/3,1);return `<path d="M${-120+i*120} ${-120-u*360}q40-50 0-100t0-100" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" opacity="${.35*Math.sin(u*3.14)}"/>`}).join('')}
// ---- C: vitrina ----
const bandeja=(w,s)=>p(`M${-w} -10L${-w*.84} -90H${w*.84}L${w} -10z`,'#cfd8e0')+s+p(`M${-w} -10L${w} -10L${w*.86} 110H${-w*.86}z`,'#aab4be')+p(`M${-w-14} -14H${w+14}V18H${-w-14}z`,'#dfe6ec')+ln(`M${-w+30} 50H${w-60}`,'#8b97a3',7);
const jamon=(x,y,r,a=0)=>G(`translate(${x} ${y}) rotate(${a})`,el(0,14,r,r*.96,'#c9666c')+el(0,0,r,r*.96,'#f29a9c')+[[-.4,-.3],[.3,-.5],[.5,.2],[-.2,.4],[.05,0],[-.6,.1],[.2,.6]].map(([u,v])=>el(u*r,v*r,5,5,'#d97a80','none',0)).join('')+`<path d="M${-r*.7} ${-r*.4}Q${-r*.3} ${-r*.85} ${r*.2} ${-r*.8}" fill="none" stroke="#ffc4c2" stroke-width="9" stroke-linecap="round"/>`);
const chor=(x,y,a)=>G(`translate(${x} ${y}) rotate(${a})`,p('M-120 0Q-124-46-70-44Q0-62 70-44Q124-46 120 0Q124 40 66 42Q0 34-66 42Q-124 40-120 0z','#c47a4c')+ln('M-80-20Q0-38 78-20','#e8a878',10)+ln('M-126 0l-16-6M126 0l16-6',K,10));
function vitrina(t){let s=R(-1700,-1500,3800,3600,'#cfc6b8')+R(-1700,-1500,3800,1000,'url(#sky)')+R(-1700,-760,3800,300,'#6fc0d0')+R(-700,-840,420,380,'#f2c46a')+ln('M-1700-460H2100',K,7)+el(-1000,-900,300,220,'#4fae68')+G('translate(900 -560)',RR(-260,-150,620,190,40,'#2f6a56')+RR(-160,-250,380,130,34,'#9fc3d0')+el(-130,40,64,64,'#2a2632')+el(230,40,64,64,'#2a2632'));
 s+=p('M-1700 900H2100V2200H-1700z','#eceae6')+ln('M-1700 900H2100',K,7);
 s+=RR(-800,-700,1420,1800,10,'#f3e2b8')+R(-790,-690,1400,560,'#dff1f2','opacity=".85"')+R(-790,-130,1400,640,'#ecd9a8')+R(-790,510,1400,580,'#e3c98c');
 // estante alto: palillos, servilletas
 s+=RR(-800,-330,1420,30,4,'#8fd8c0')+G('translate(-330 -350)',[...Array(16)].map((_,i)=>ln(`M${-170+i*22} 10L${-120+i*20} -60`,'#c99a64',13)).join('')+p('M-120-70L190-120L230-30L-90-10z','#2fa05a')+p('M-60-70L140-96L160-50L-40-32z','#e8fff0',K,5))+G('translate(250 -340)',p('M-130 0V-240H130V0z','#fff')+[...Array(9)].map((_,i)=>ln(`M-126 ${-26*i-14}H126`,'#d8dbe2',5)).join(''));
 // orejita
 s+=RR(-800,118,1420,30,4,'#a8b4bd')+G('translate(-400 20)',bandeja(320,p('M-250-60Q-270-220-130-250Q-40-330 60-240Q190-260 250-130Q280-60 230-20H-230z','#a85f34')+p('M-200-70Q-220-190-110-200Q-20-190-40-90Q-100-30-200-70z','#c98042')+p('M20-80Q-10-210 100-220Q220-200 200-90Q120-20 20-80z','#8f4a2a')+ln('M-160-90Q-160-160-106-160Q-70-150-80-110M60-100Q50-170 110-176Q160-160 150-110','#6d3520',9)+p('M-90-10Q-110-80-50-80T20-70T100-70T160-10z','#d9935a')+ln('M-60-20q10-40 30-10t30 0t30-6t30 6','#8f4a2a',7)+ln('M-190-160Q-150-200-110-190M90-206Q130-214 160-190','#f0b878',9)));
 // jamoneta
 s+=G('translate(290 20)',bandeja(290,jamon(-60,-170,92,8)+jamon(70,-190,96,-6)+jamon(-160,-90,96)+jamon(-40,-110,96,20)+jamon(170,-100,98,10)+jamon(60,-60,104,-12)));
 // chorizos
 s+=RR(-800,560,1420,30,4,'#a8b4bd')+G('translate(-440 470)',bandeja(280,''))+G('translate(250 470)',bandeja(330,chor(-150,-70,-14)+chor(110,-90,10)+chor(-20,-130,-4)+chor(190,-30,22)+chor(-60,-30,6)+chor(60,-14,-16)));
 s+=p('M-760 1080L-300-680H-160L-620 1080zM120 1080L560-560H600V-200L240 1080z','#fff','none',0,'opacity=".16"');
 // marco de aluminio
 s+=[[-830,-740,50,1880],[590,-740,56,1880]].map(a=>RR(...a,4,'#b4bec8')).join('')+RR(-850,-770,1520,60,4,'#c9d2da')+RR(-850,1080,1520,60,4,'#b4bec8')+ln('M606-700V1080','#eef3f7',9);
 // plancha negra y cubeta
 s+=p('M-900 1260Q-500 1060-60 1150Q260 1230 330 1600L200 2200H-1000z','#2a2632')+ln('M-600 1240Q-300 1140-60 1230','#4a4552',12)+cubeta({x:950,y:560,r:330,c:'#b9a4c8',f:0,lid:0,t});
 return s}
// ---- D: mesa de cubetas ----
const COM={
 yautia:(r,t)=>`<ellipse cx="0" cy="0" rx="${r}" ry="${r*.6}" fill="#b39aae"/>`+[.8,.6,.4,.2].map((k,i)=>`<path d="${elip(osc(i,3,8),4,r*k,r*.56*k)}" fill="none" stroke="${i%2?'#cbb6c6':'#957c92'}" stroke-width="9"/>`).join('')+[...Array(9)].map((_,i)=>{const a=i*2.4;return `<path d="M${Math.cos(a)*r*.55} ${Math.sin(a)*r*.3}q22-16 44 0" fill="none" stroke="#dccbd8" stroke-width="8" stroke-linecap="round"/>`}).join(''),
 guiso:(r,t,g=0)=>`<ellipse cx="0" cy="0" rx="${r}" ry="${r*.6}" fill="#4a2618"/><ellipse cx="${-r*.2}" cy="${r*.12}" rx="${r*.6}" ry="${r*.3}" fill="#6b3a20" opacity=".7"/>`+trozos(r,g,22,['#8a4a28','#6d3620','#a35c34'],t)+brillo(r,t),
 roja:(r,t,g=0)=>`<ellipse cx="0" cy="0" rx="${r}" ry="${r*.6}" fill="#a81e14"/><path d="${elip(0,0,r*.95,r*.56)}" fill="none" stroke="#f08a1e" stroke-width="14" opacity=".8"/>`+trozos(r,g,34,['#d8452a','#b83020','#e8663c'],t)+brillo(r,t),
 blanca:(r,t,g=0)=>`<ellipse cx="0" cy="0" rx="${r}" ry="${r*.6}" fill="#efe6cc"/>`+[...Array(20)].map((_,i)=>{const a=i*2.4+g*(1-.18*seedr(i)),q=Math.sqrt(seedr(i+2))*.8;return G(`translate(${Math.cos(a)*q*r} ${Math.sin(a)*q*r*.56}) rotate(${i*47+g*30})`,ln('M-34 0Q-12-18 10 0T44-2','#c9b98f',21)+ln('M-34 0Q-12-18 10 0T44-2','#fffaf0',12))}).join('')+brillo(r,t),
 espagueti:(r,t)=>`<ellipse cx="0" cy="0" rx="${r}" ry="${r*.6}" fill="#d85a14"/>`+[...Array(110)].map((_,i)=>{const a=i*2.4,q=Math.sqrt((i+.5)/110)*.92,w=70+seedr(i+9)*60;return `<path d="M${Math.cos(a)*q*r-w/2} ${Math.sin(a)*q*r*.56}q${w*.3} ${-40+seedr(i+1)*30} ${w*.6} 0t${w*.6} ${-10+seedr(i+3)*24}" fill="none" stroke="${['#ff9a3c','#f47a20','#ffb25a','#b84a10'][i%4]}" stroke-width="10" stroke-linecap="round"/>`}).join('')};
const trozos=(r,g,n,C,t)=>[...Array(n)].map((_,i)=>{const a=i*2.4+g*(1-.16*seedr(i+31)),q=Math.sqrt((i+.5)/n)*.82;return G(`translate(${Math.cos(a)*q*r} ${Math.sin(a)*q*r*.56+osc(t,3+i%5,2)}) rotate(${i*53+g*25})`,p('M-26-14L10-22L28-4L20 18L-14 20L-30 4z',C[i%3],K,4)+ln('M-12-8L8-12','#ffb48a',5))}).join('');
const brillo=(r,t)=>`<ellipse cx="${-r*.35+osc(t,1.4,8)}" cy="${-r*.28}" rx="${r*.24}" ry="${r*.06}" fill="#fff" opacity=".35"/>`;
const tapa=(r,c,t,al=.62)=>`<path d="${elip(0,0,r*1.06,r*.68)}" fill="${c}" fill-opacity="${al}" stroke="${K}" stroke-width="7"/><path d="${elip(0,-10,r*.94,r*.58)}" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".8" stroke-width="6"/>`+[...Array(12)].map((_,i)=>{const a=i*30/57.3;return `<path d="M${Math.cos(a)*r*.4} ${-26+Math.sin(a)*r*.24}L${Math.cos(a)*r*.93} ${-10+Math.sin(a)*r*.57}" stroke="#fff" stroke-opacity=".7" stroke-width="6"/>`}).join('')+[...Array(20)].map((_,i)=>{const a=seedr(i+20)*6.28,q=.5+seedr(i)*.4;return `<circle cx="${Math.cos(a)*q*r}" cy="${-10+Math.sin(a)*q*r*.58}" r="${4+seedr(i+4)*5}" fill="#fff" opacity=".65"/>`}).join('')+`<path d="${elip(0,-26,r*.4,r*.24)}" fill="${c}" fill-opacity=".5" stroke="${K}" stroke-width="5"/>`+el(0,-26,r*.1,r*.075,'#f4f2fa',K,5)+p(`M${-r*.1} -26V${-26-r*.11}Q0 ${-26-r*.2} ${r*.1} ${-26-r*.11}V-26`,'#f4f2fa',K,5)+`<path d="M${-r*.8} ${-r*.26}Q${-r*.5} ${-r*.56} ${-r*.05} ${-r*.56}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".9"/>`;
// lid: 0 cerrada … 1 fuera; aj = entreabierta
function cubeta(o){const {x,y,r,c,t}=o;const h=r*(o.h||1.05),b=r*.8;const by=p(`M${-r} 0L${-b} ${h}Q0 ${h+r*.42} ${b} ${h}L${r} 0z`,'#eceaf6');
 let s=`<ellipse cx="${r*.12}" cy="${h+r*.16}" rx="${r*1.02}" ry="${r*.34}" fill="#2b1626" opacity=".25"/>`+by+clip(`M${-r} 0L${-b} ${h}Q0 ${h+r*.42} ${b} ${h}L${r} 0z`,p(`M${-r} ${r*.42}Q0 ${r*.94} ${r} ${r*.42}V${h+r}H${-r}z`,c,'none',0)+p(`M${-r} ${r*.42}Q0 ${r*.94} ${r} ${r*.42}V${h+r}H${-r}z`,'#fff','none',0,'opacity=".12"')+`<path d="M${-r*.72} ${r*.4}L${-r*.6} ${h}" stroke="#fff" stroke-width="26" opacity=".5" stroke-linecap="round"/>`)+p(`M${-r} 0L${-b} ${h}Q0 ${h+r*.42} ${b} ${h}L${r} 0z`,'none');
 s+=`<path d="M${-r*.98} ${r*.16}Q0 ${h+r*.95} ${r*.98} ${r*.16}" fill="none" stroke="${K}" stroke-width="22"/><path d="M${-r*.98} ${r*.16}Q0 ${h+r*.95} ${r*.98} ${r*.16}" fill="none" stroke="#f6f4fc" stroke-width="11"/>`;
 s+=`<path d="${elip(0,0,r*1.03,r*.65)}" fill="#e4e0f2" stroke="${K}" stroke-width="7"/><path d="${elip(0,4,r*.94,r*.57)}" fill="#cfc8e4" stroke="${K}" stroke-width="4"/>`;
 if(o.f){s+=clip(elip(0,4,r*.93,r*.565),G(`translate(0 ${r*.16}) scale(.92)`,COM[o.f](r,t,o.g||0))+`<path d="${elip(0,4,r*.93,r*.565)}" fill="none" stroke="#2b1626" stroke-opacity=".22" stroke-width="34"/>`)}
 else s+=clip(elip(0,4,r*.93,r*.565),R(-r,-r,2*r,2*r,c));
 if(o.dentro)s+=o.dentro;
 const l=o.lid||0;if(l<.995)s+=G(`translate(${-r*1.7*l} ${-r*.05-r*1.0*Math.sin(l*2.2)}) rotate(${-32*l}) scale(1 ${1-.25*Math.sin(l*3.14)})`,tapa(r,o.ct||c,t));
 if(o.aj)s+=''; return G(`translate(${x} ${y})`,s)}
const cucharon=(x,y,hx,hy,c='#aab4be')=>ln(`M${x} ${y}L${hx} ${hy}`,K,36)+ln(`M${x} ${y}L${hx} ${hy}`,'#e4e8ec',21)+el(x,y,66,46,c)+el(x-4,y-6,46,28,'#7d8894',K,4)+`<ellipse cx="${x-14}" cy="${y-14}" rx="18" ry="8" fill="#fff" opacity=".7"/>`;
const jeep=(t)=>G('translate(1150 -480)',`<ellipse cx="80" cy="190" rx="560" ry="40" fill="#2b1626" opacity=".3"/>`+p('M-420 130V-60Q-420-110-360-110H760V130z','#1f4f43')+p('M-430 60H760V150H-430z','#d8c49a')+p('M-340-110L-250-320H760V-110z','#1f4f43')+p('M-270-130L-200-280H60V-130zM100-130V-280H760V-130z','#8fb3c4')+[-190,520].map(x=>p(`M${x-140} 150Q${x-130}-10 ${x} -10T${x+140} 150z`,'#d8c49a')+el(x,150,112,112,'#2a2632')+el(x,150,66,66,'#cfd4da',K,6)+[0,60,120].map(a=>G(`translate(${x} 150) rotate(${a})`,ln('M0-50V50','#7d8590',12))).join('')).join(''));
const motero=(t)=>{const u=(t-26.7)/1.7;if(u<0||u>1)return '';return G(`translate(${mix(-1000,1500,u)} ${-330+osc(t,20,3)}) scale(1.5)`,el(-120,40,56,56,'#2a2632')+el(130,40,56,56,'#2a2632')+el(-120,40,28,28,'#cfd4da',K,5)+el(130,40,28,28,'#cfd4da',K,5)+p('M-150-30H20Q60-90 110-60L130-10L40 40H-80z','#2456d6')+ln('M10-20L50 30',K,50)+ln('M10-20L50 30','#33405f',36)+p('M-50-20Q-70-180 0-190Q60-180 50-20z','#33303c')+ln('M10-150L70-80L110-90',K,40)+ln('M10-150L70-80L110-90','#a56b43',27)+el(6,-238,48,52,'#a56b43')+p('M-46-240Q-46-300 6-300T56-240z','#d8262f'))};
function mesa(t,o){let s=R(-2600,-2000,5200,5200,'#aaa294')+[...Array(60)].map((_,i)=>el(-1800+seedr(i)*4000,-600+seedr(i+50)*3000,10+seedr(i+7)*14,5+seedr(i+8)*5,i%2?'#978f82':'#bdb5a7','none',0)).join('')+p('M-2600-2000H2600V-700L700-620L200-670L-2600-560z','#cfc6b8')+ln('M-2600-560L200-670L700-620L2600-700',K,8)+[[-300,-690],[360,-690]].map(([x,y])=>[-40,-14,14,40].map(a=>G(`translate(${x} ${y}) rotate(${a})`,p('M-16 0Q-22-70 0-130Q22-70 16 0z','#4fae68',K,5))).join('')).join('')+R(-1300,-1200,640,520,'#6fc8dc')+ln('M-1300-1200V-680H-660V-1200',K,8)+R(-1130,-1100,180,420,'#f2c46a')+[[500,-420,150],[-300,-380,190],[1400,-50,130],[1500,500,160]].map(([x,y,w])=>p(`M${x-w} ${y}q${w*.6}-40 ${w} -14t${w} 20q-${w*.7} 44-${w} 24t-${w}-30z`,'#968e80','none',0)).join('');
 s+=motero(t)+jeep(t);
 // mesa blanca
 s+=p('M-1500 70H1130L1290 1900H-1500z','#d3d0ca')+p('M-1500 40H1110L1240 1700H-1500z','#f4f2ee')+ln('M-1500 90H1112','#dcd8d0',6);
 // esquina de la vitrina
 s+=p('M-1500-1300H-520L-640 100H-1500z','#ecd9a8')+p('M-1500-240H-640L-670 40H-1500z','#c98f52')+[-1000,-880,-760].map((x,i)=>jamon(x,-120+i*10,90)).join('')+p('M-520-1300H-460L-590 130H-650z','#b4bec8')+ln('M-1500 100H-640',K,20)+ln('M-1500 100H-640','#c9d2da',9);
 s+=p('M-1500 760Q-1000 640-800 860Q-720 1100-860 1500L-1500 1700z','#2a2632')+ln('M-900 900L-640 470',K,30)+ln('M-900 900L-640 470','#8b97a3',16);
 // cesta con cubiertos
 s+=RR(120,1130,860,560,70,'#7f8fae')+RR(170,1180,760,460,50,'#a9b8d2')+[...Array(11)].map((_,i)=>ln(`M${190+i*70} 1150V1176M${190+i*70} 1646V1672`,'#dfe7f2',13)).join('')+p('M380 1250L430 1230L450 1600H400z','#dfe6ec')+cucharon(620,1290,650,1590)+ln('M800 1300V1600',K,28)+ln('M800 1300V1600','#cfd8e0',15)+el(800,1290,40,56,'#cfd8e0');
 const B=o.B,C=[['espagueti',0,0,330,'#e8641c','#f7a48c'],['blanca',700,40,345,'#efe6cc','#f1eff8'],['yautia',-330,600,290,'#b39aae','#cfc8ee'],['guiso',270,640,270,'#5a3220','#b9c2e0'],['roja',860,740,315,'#b02418','#c9a0c8'],['pink',-90,1290,285,'#e8a0b8','#d8b0d8']];
 for(const [n,x,y,r,c,ct] of C)s+=cubeta({x,y,r,c,ct,t,f:n=='pink'?0:n,h:n=='espagueti'||n=='blanca'?1.35:.95,...(B[n]||{})})+(o.tras&&o.tras[n]||'');
 return s+(o.manos||'')}
