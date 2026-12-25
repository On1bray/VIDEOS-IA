// Muñecos articulados dibujados con codigo. Cabeza = 260 de alto, todos miran a la derecha (m=-1 los refleja). Origen: cadera.
const NE='#1a1013',G1=4.6,G2=2.8;
const lin=(a,c=NE,w=G2)=>C(a,null,c,w,false,.55),cam_=(a,k=.5,ce=true)=>curva(a,ce,k);
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mzc=(a,b,t)=>{if(!t)return a;const p=hx(a),q=hx(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sua=t=>{t=cl(t);return t*t*(3-2*t)},reb=t=>{t=cl(t);const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const PER={
D:{n:'don',piel:'#b97b52',som:'#97603e',sub:'#7a4a31',labio:'#a05a4a',ceja:'#4d4340',ojo:'#3d2416',tela:'#34549c',te2:'#24407f',pan:'#8b6a48',zap:'#8a4b2c',fem:0,he:84,ci:88,ca:78,br:[36,32,30,25],manga:1},
V:{n:'tía',piel:'#cf9670',som:'#ad7452',sub:'#905c43',labio:'#b5545a',ceja:'#2b1b18',ojo:'#5a3520',tela:'#9fd3e6',te2:'#74b0cb',pan:'#9fd3e6',zap:'#f4f0ff',fem:1,he:66,ci:62,ca:76,br:[30,28,30,25],manga:2},
R:{n:'sobrina',piel:'#9a6444',som:'#794a31',sub:'#643c28',labio:'#c8374f',ceja:'#1a1110',ojo:'#3a2114',tela:'#2fb3a0',te2:'#1f8c80',pan:'#2c4a86',zap:'#f5f5f8',fem:1,he:66,ci:56,ca:72,br:[29,26,25,20],manga:1},
T:{n:'tío',piel:'#a86f4a',som:'#885337',sub:'#70432d',labio:'#a05a4a',ceja:'#3d3532',ojo:'#3a2115',tela:'#f6f3ea',te2:'#d6d1c6',pan:'#8a7a4e',zap:'#2166c9',fem:0,he:84,ci:98,ca:80,br:[36,32,30,25],manga:0,corto:1},
S:{n:'Sandra',piel:'#dba57f',som:'#bb825e',sub:'#9c674b',labio:'#d2495a',ceja:'#5a3a22',ojo:'#5b4326',tela:'#ffb43a',te2:'#df8d1c',pan:'#3b5b9a',zap:'#ffffff',fem:1,he:62,ci:56,ca:72,br:[28,25,24,19],manga:1},
M:{n:'Morena',piel:'#7c4b33',som:'#5f3625',sub:'#4c2b1e',labio:'#b02a3c',ceja:'#140c0b',ojo:'#2a160d',tela:'#dc2f45',te2:'#ad1d33',pan:'#7c4b33',zap:'#dc2f45',fem:1,he:64,ci:56,ca:80,br:[29,26,25,20],manga:0,falda:'#dc2f45'},
B:{n:'Beto',piel:'#c48f67',som:'#a36f4c',sub:'#865840',labio:'#a9655a',ceja:'#2a1c18',ojo:'#46301c',tela:'#bfe3ea',te2:'#94c4ce',pan:'#bfe3ea',zap:'#fff',fem:0,he:78,ci:88,ca:78,br:[34,30,28,23],manga:1},
O:{n:'doctor',piel:'#e0b08c',som:'#c08a66',sub:'#a0704f',labio:'#b56a5e',ceja:'#6a6462',ojo:'#3c4a55',tela:'#fbfcff',te2:'#d3d9e6',pan:'#4a5a78',zap:'#22242c',fem:0,he:74,ci:68,ca:70,br:[32,29,28,24],manga:2}};
// expresiones: al alza cejas, ce tristeza(+)/enojo(-), pl parpado, pb parpado bajo, ip iris, sm sonrisa
const EX={normal:{sm:.15},feliz:{sm:1,al:5,pb:.22},bravo:{ce:-1,sm:-.7,pl:.2,al:-3},acusa:{ce:-.8,sm:-.3,al:0,ip:.85},sospecha:{ce:-.45,pl:.42,pb:.2,sm:-.35},
susto:{al:16,ce:.4,ip:.55,sm:-.4,ab:1.14,min:.5},triste:{ce:1,sm:-.9,pl:.24,al:3},mal:{ce:.9,sm:-.8,pl:.46,pb:.12,verde:.42,oj:1,sud:1},peor:{ce:1.1,sm:-1,pl:.3,verde:.55,oj:1,sud:1,b:'apret'},
llanto:{ce:1.2,sm:-1.1,pl:.2,pb:.25,lag:1},picaro:{sm:.9,al:6,ce:-.4,pl:.3},risa:{sm:1.2,al:9,pb:.3,min:.55},serio:{sm:-.25,ce:-.3,pl:.14},ojera:{ce:.6,sm:-.6,pl:.06,rojo:1,oj:1,ip:.62,verde:.2},
nausea:{ce:.9,sm:-.6,pl:.35,verde:.6,sud:1,b:'onda',oj:1},ido:{ce:.8,sm:-.5,pl:.5,verde:.3,oj:1,b:'lengua'},llama:{sm:.6,al:8},culpa:{al:12,ce:.9,sm:-.2,ip:.6,sud:1,b:'apret'},silba:{al:10,ce:.4,b:'silba',my:-6},hambre:{sm:1,al:8,ip:1.15,b:'lengua'},duerme:{pl:1,sm:-.2}};
const ojoG=(X,Y,a,b,c,o,ld)=>{const pl=cl(o.parp?1:(o.pl||0)),A=o.ab||1;a*=A;b*=A;
 if(pl>.94){lin([[X-a,Y+2],[X-a*.3,Y+b*.32],[X+a*.4,Y+b*.3],[X+a,Y]],NE,4);if(c.fem)for(const q of[-.7,-.2])lin([[X+a*q,Y+b*.24],[X+a*q-4,Y+b*.24+8]],NE,2.6);return}
 const p=new Path2D();p.ellipse(X,Y,a,b,0,0,7);P(p,'#fffdf8',null,0);
 recorta(p,()=>{if(o.rojo)for(const[u,v,w,z]of[[-1,-.3,-.45,-.1],[-1,.35,-.5,.3],[1,-.2,.55,-.15],[1,.4,.5,.25],[-.5,.9,-.3,.5]])lin([[X+a*u,Y+b*v],[X+a*(u+w)/2,Y+b*(v+z)/2+3],[X+a*w,Y+b*z]],'#e0453f',2);
  const r=b*.50*(o.ip||1),mx=X+(o.mx||0)*a*.42+a*.12,my=Y+(o.my||0)*b*.07+1;if(o.esp){for(let i=0;i<3;i++){const q=new Path2D();for(let j=0;j<40;j++){const g=j*.42+o.esp,rr=j*b*.022;j?q.lineTo(X+Math.cos(g)*rr,Y+Math.sin(g)*rr):q.moveTo(X,Y)}P(q,null,NE,2.6)}}
  else{EL(mx,my,r,r,c.ojo,NE,2);EL(mx,my,r*.56,r*.56,'#120908',null,0);EL(mx-r*.34,my-r*.40,r*.30,r*.30,'#fff',null,0);EL(mx+r*.32,my+r*.36,r*.14,r*.14,'#fff',null,0)}
  x.globalAlpha=.16;F_(X-a,Y-b,2*a,b*.55,'#3a2030');x.globalAlpha=1;
  const T=(o.ce||0)*b*.18*ld,ly=Y-b+2*b*pl;PO([[X-a-4,Y-b-9],[X+a+4,Y-b-9],[X+a+4,ly-T],[X-a-4,ly+T]],c.som,null,0);if(pl>.03||T)L([[X-a-4,ly+T],[X+a+4,ly-T]],NE,3.4);
  if(o.pb){const by=Y+b-2*b*o.pb;C([[X-a-4,Y+b+9],[X-a-4,by+6],[X,by-3],[X+a+4,by+6],[X+a+4,Y+b+9]],c.piel,NE,2.4,true,.4)}});
 P(p,null,NE,3.4);lin([[X-a*.98,Y-b*.25],[X-a*.55,Y-b*.88],[X+a*.1,Y-b*1.02],[X+a*.72,Y-b*.74],[X+a,Y-b*.2]],NE,5);
 if(c.fem){const s=ld>0?-1:1;for(const[q,w]of[[.92,-.42],[.74,-.74]])lin([[X+s*a*q,Y+b*w],[X+s*a*(q+.28),Y+b*(w-.18)],[X+s*a*(q+.42),Y+b*(w-.42)]],NE,3)}
 if(o.oj){lin([[X-a*.8,Y+b+5],[X,Y+b+11],[X+a*.8,Y+b+5]],mzc(c.sub,'#5a4a78',.5),4);lin([[X-a*.5,Y+b+13],[X,Y+b+17],[X+a*.5,Y+b+13]],mzc(c.sub,'#5a4a78',.4),2.4)}};
const F_=(X,Y,W,H,f)=>{x.fillStyle=f;x.fillRect(X,Y,W,H)};
const cejaG=(X,Y,w,c,o,ld)=>{const e=o.al||0,i=o.ce||0,g=c.fem?.72:1.15,q=(a,b)=>[X+a*w*ld,Y+b*g-e+i*a*-9*1];// a=1 punta interior
 P(cam_([q(-1.1,5),q(-.4,-6),q(.4,-8),q(1,-6),q(1.02,4),q(.4,3),q(-.4,4)],.45),c.ceja,NE,1.8)};
const bocaG=(X,Y,w,o,c)=>{let op=Math.max(o.op||0,o.min||0),sm=o.sm||0,b=o.b;if(b&&o.op>.12&&b!='silba')b=null;x.save();x.translate(X,Y);
 if(b=='apret'){const p=cam_([[-w,2-sm*4],[-w*.5,-11],[w*.5,-12],[w,0-sm*4],[w*.6,16],[-w*.6,17]],.4);P(p,'#fffdf4',NE,3.6);recorta(p,()=>{for(let i=-3;i<4;i++)L([[i*w*.28,-14],[i*w*.28+1,20]],NE,2.2);lin([[-w,3],[-w*.3,5],[w*.3,1],[w,4]],NE,2.6)});P(p,null,NE,3.6)}
 else if(b=='onda')lin([[-w,2],[-w*.6,-7],[-w*.2,5],[w*.2,-6],[w*.6,5],[w,-3]],NE,4.6);
 else if(b=='silba'){P(cam_([[-9,0],[0,-11],[11,0],[0,11]],.6),c.labio,NE,3);EL(1,0,4,4.5,'#2b0a0d',null,0)}
 else if(b=='lengua'){lin([[-w,-sm*7],[0,4+sm*5],[w,-sm*7-3]],NE,4.4);P(cam_([[2,5],[24,2],[27,22],[15,31],[3,22]],.5),'#ee7280',NE,3);lin([[14,6],[15,20]],'#b8434f',2.2)}
 else if(op<.07){if(c.fem){C([[-w*.8,-sm*8],[-w*.2,-7],[w*.05,-4],[w*.3,-7],[w*.8,-sm*8-2],[w*.3,9+sm*3],[-w*.2,9+sm*3]],c.labio,null,0)}lin([[-w*.92,-sm*9],[-w*.3,2+sm*3],[w*.3,2+sm*3],[w*.92,-sm*9-2]],NE,4.2);lin([[-w*.92-4,-sm*9-4],[-w*.92,-sm*9],[-w*.92+2,-sm*9+5]],NE,2.6);if(!c.fem)lin([[-w*.3,14],[0,16],[w*.3,13]],c.sub,2.4)}
 else{const W=w*(1.02-.16*op+.12*Math.max(0,sm)),h=10+op*38,cy=-sm*9,T=[[-W,cy],[-W*.45,-8-op*3+sm*4],[W*.05,-6-op*2+sm*4],[W*.5,-9-op*3+sm*4],[W,cy-2]],B=[[W*.82,h*.42],[W*.36,h*.86],[-W*.30,h*.88],[-W*.80,h*.45]],p=cam_([...T,...B],.5);
  if(c.fem){x.save();x.lineJoin='round';P(p,c.labio,c.labio,13);P(p,null,NE,0);x.restore();P(cam_([...T.map(q=>[q[0]*1.13,q[1]-6]),...B.map(q=>[q[0]*1.12,q[1]+7])],.5),null,NE,2.6)}
  P(p,'#4a1018',NE,c.fem?2.4:4);recorta(p,()=>{C([[-W*.9,-16],[W*.9,-18],[W*.84,3+op*3],[0,6+op*5],[-W*.84,4+op*3]],'#fffdf6',null,0);if(op>.25)C([[-W*.62,h+6],[-W*.2,h*.56],[W*.12,h*.60],[W*.3,h*.54],[W*.66,h+6]],'#ea6a75',null,0)});P(p,null,NE,c.fem?2.4:4)}
 x.restore()};
const orejaG=(X,Y,c)=>{P(cam_([[X+14,Y-30],[X-4,Y-36],[X-18,Y-20],[X-17,Y+6],[X-8,Y+26],[X+8,Y+30],[X+16,Y+20]],.55),c.piel,NE,G1);lin([[X-9,Y-20],[X+3,Y-24],[X+8,Y-6],[X+2,Y+10]],c.sub,3)};
const narizG=(c,t)=>{if(t=='f')lin([[34,58],[43,74],[35,84],[22,82]],NE,3.4);else if(t=='g'){P(cam_([[14,62],[26,46],[48,50],[62,70],[56,90],[34,95],[14,90],[6,76]],.55),c.piel,null,0);lin([[16,64],[6,76],[12,90],[28,92],[42,96],[58,88],[62,72],[50,54]],NE,3.6);lin([[22,86],[29,83]],NE,3)}
 else{lin([[38,50],[52,70],[46,84],[30,86],[20,82]],NE,3.6);lin([[27,82],[34,79]],NE,3)}};
// cara completa en tres cuartos
const cara=(id,o,k)=>{const c={...PER[id]},v=o.verde||0;for(const q of['piel','som','sub'])c[q]=mzc(c[q],'#a9c25a',v);c.labio=mzc(c.labio,'#8d9a5c',v*.7);const d=Math.max(o.op||0,o.min||0)*13;
 const f=cam_(k.f(d),.5);P(f,c.piel,NE,G1);recorta(f,()=>{x.globalAlpha=.5;C([[-95,40],[-62,44],[-50,84],[-20,116],[10,134],[0,175],[-95,150]],c.som,null,0);x.globalAlpha=1;if(k.piel)k.piel(c,d);if(o.rub!==0&&!v){x.globalAlpha=.30;EL(-26,76,22,13,'#ff5f5f',null,0);EL(74,76,13,12,'#ff5f5f',null,0);x.globalAlpha=1}});P(f,null,NE,G1);
 orejaG(-74,42,c);const e=k.ojo||[25,29];ojoG(-14,24,e[0],e[1],c,o,1);ojoG(52,23,e[0]*.8,e[1]*.96,c,o,-1);
 if(k.antes)k.antes(c,o,d);narizG(c,k.nariz);if(k.bigote)k.bigote(c,d);bocaG(24,k.by||104,k.bw||31,o,c);if(k.despues)k.despues(c,o,d);
 cejaG(-16,-16-(k.cy||0),29,c,o,1);cejaG(56,-18-(k.cy||0),20,c,o,-1);
 if(o.lag){const t=(o.q||0)*.09;for(const[X,s]of[[-22,1],[62,.8]]){C([[X-9*s,46],[X+9*s,46],[X+12*s,90],[X+6*s,138],[X-8*s,138],[X-13*s,90]],'#8fdcff','#3b8fc9',2.6);for(let i=0;i<3;i++){const y=50+((t+i/3)%1)*84;lin([[X-4*s,y],[X+4*s,y+8]],'#fff',3)}}}
 return c};
const FM=d=>[[-64,-60],[4,-84],[66,-64],[82,-18],[78,24],[86,54],[80,92],[62,120+d],[36,139+d],[6,139+d],[-26,122+d*.6],[-54,92],[-74,46],[-82,-6]],FH=d=>[[-66,-60],[4,-84],[68,-64],[84,-18],[81,24],[90,56],[88,96],[74,128+d],[46,146+d],[6,147+d],[-32,130+d*.6],[-60,96],[-78,46],[-84,-6]],FG=d=>[[-68,-60],[4,-84],[70,-64],[88,-18],[86,22],[98,58],[96,102],[76,134+d],[44,150+d],[2,150+d],[-40,134+d*.6],[-70,98],[-84,46],[-88,-6]];
const aro=(X,Y,r)=>{EL(X,Y,r,r*1.1,null,NE,8);EL(X,Y,r,r*1.1,null,'#ffd042',4)};
const CAB={
D(o){// don: boina, lentes y barba entrecana
 PO([[-92,-40],[-60,-50],[-58,40],[-84,40]],'#5a4e4a',null,0);
 const c=cara('D',o,{f:FG,nariz:'g',cy:4,by:112,bw:29,ojo:[22,25],piel:(c,d)=>{PO([[-100,-50],[-60,-50],[-57,34],[-100,34]],'#5a4e4a',null,0);const b=cam_([[-100,30],[-60,34],[-54,66],[-34,88],[-8,92],[22,90],[56,90],[84,84],[108,60],[112,175],[-20,185],[-110,150]],.4);P(b,'#5a4e4a',NE,3);const q=semilla(9);for(let i=0;i<26;i++){const X=-70+q()*160,Y=98+q()*50+d*.6;lin([[X,Y],[X+3,Y+9]],i%2?'#a59b96':'#352c2a',2.6)}},
  bigote:()=>P(cam_([[28,90],[50,84],[74,90],[84,104],[60,101],[40,99],[28,97],[12,101],[-12,106],[-26,106],[-10,92],[10,86]],.5),'#5a4e4a',NE,3),
  despues:()=>{for(const[X,a,b]of[[-14,33,30],[52,27,28]]){const p=new Path2D();p.ellipse(X,28,a,b,0,0,7);x.globalAlpha=.14;P(p,'#bfeaff',null,0);x.globalAlpha=1;P(p,null,NE,7.4);P(p,null,'#c98a2f',3.4)}lin([[18,25],[25,22]],NE,6);lin([[-47,25],[-74,28]],NE,6)}});
 const g=cam_([[-86,-18],[-108,-44],[-104,-84],[-66,-112],[-6,-122],[58,-112],[108,-80],[122,-48],[104,-34],[60,-48],[4,-56],[-44,-46]],.5);P(g,'#8a5a3a',NE,G1);recorta(g,()=>{C([[-120,-20],[-112,-90],[-70,-116],[-78,-70],[-70,-30]],'#6b4128',null,0);for(let i=-5;i<7;i++){lin([[i*24,-130],[i*24-10,-30]],'#a8734c',2);lin([[-120,-124+i*14+40],[130,-120+i*14+40]],'#a8734c',2)}});P(g,null,NE,G1);P(cam_([[14,-60],[64,-54],[112,-38],[136,-18],[104,-22],[56,-36],[10,-42]],.5),'#6b4128',NE,G1);EL(4,-120,9,6,'#8a5a3a',NE,3)},
V(o){// tía: gorro de dormir de satén
 const c=cara('V',o,{f:FM,nariz:'f',by:104,bw:29,ojo:[25,30],antes:(c)=>{lin([[-6,72],[-14,88]],c.sub,2.6)}});
 lin([[-62,-28],[-72,0],[-64,22]],'#2b1b18',7);
 const g=cam_([[-84,-4],[-104,-40],[-98,-92],[-62,-130],[-8,-142],[44,-132],[80,-98],[90,-52],[84,-34],[50,-52],[4,-58],[-42,-46],[-70,-22]],.5);P(g,'#7b3fa8',NE,G1);recorta(g,()=>{C([[-110,0],[-104,-80],[-70,-130],[-60,-90],[-76,-30]],'#5d2a86',null,0);for(const[a,b,e]of[[[-30,-138],[-22,-100],[-34,-54]],[[14,-142],[20,-104],[12,-60]],[[52,-126],[52,-96],[44,-56]],[[-70,-112],[-56,-80],[-66,-36]]])lin([a,b,e],'#5d2a86',3.4);lin([[-6,-128],[20,-126],[40,-116]],'#b98ade',6);for(const[X,Y]of[[-44,-96],[0,-84],[34,-94],[62,-74],[-14,-116]])TX('✦',X,Y,20,'#f4d35e')});P(g,null,NE,G1);
 P(cam_([[-90,2],[-84,-18],[-46,-46],[4,-60],[52,-54],[88,-34],[92,-20],[50,-38],[4,-42],[-42,-28],[-76,4]],.5),'#9a5bc9',NE,G1);aro(-74,82,8)},
R(o){// sobrina: trenzas largas con anillas doradas y cinta amarilla
 const vv=Math.sin((o.q||0)*.10)*5,tr=(q,k)=>{const p=[q[0],q[1],[q[2][0]+vv*.5,q[2][1]],[q[3][0]+vv,q[3][1]]];lin(p,NE,25);lin(p,k?'#3a2320':'#2a1815',17);for(let j=0;j<3;j++)for(let i=1;i<7;i++){const t=(j+i/7),n=Math.min(2,Math.floor(t)),u=t-n,X=lerp(p[n][0],p[n+1][0],u),Y=lerp(p[n][1],p[n+1][1],u);if(i%2)lin([[X-6,Y-5],[X,Y],[X+6,Y-5]],'#5c3a33',2.6)}const e=p[3];R(e[0]-12,e[1]-30,24,13,'#ffd042',NE,3,4)};
 tr([[-30,-70],[-84,-10],[-88,90],[-70,196]],1);tr([[-40,-60],[-100,0],[-112,96],[-104,214]],0);tr([[-50,-60],[-112,10],[-134,90],[-136,186]],1);
 const c=cara('R',o,{f:FM,nariz:'f',by:106,bw:30,ojo:[26,30]});
 P(cam_([[-60,44],[-72,16],[-62,-22],[-40,-44],[4,-60],[52,-58],[84,-28],[84,-60],[62,-94],[10,-112],[-46,-104],[-86,-66],[-98,-14],[-92,30],[-80,56]],.45),'#2a1815',NE,G1);for(const q of[[[-34,-104],[-44,-76],[-60,-34]],[[-4,-111],[-8,-84],[-16,-56]],[[28,-108],[26,-86],[20,-62]],[[56,-96],[58,-78],[56,-60]]])lin(q,'#5c3a33',3);
 const v=[[-94,8],[-82,-34],[-46,-66],[4,-82],[52,-79],[86,-52]];lin(v,NE,32);lin(v,'#ffc93a',23);lin([[-84,-20],[-46,-58],[4,-75],[50,-73]],'#fff0b0',4);
 P(cam_([[34,-84],[10,-122],[26,-134],[48,-104]],.5),'#ffc93a',NE,G1);P(cam_([[46,-86],[66,-128],[86,-120],[62,-84]],.5),'#ffc93a',NE,G1);EL(46,-88,14,13,'#e8a51c',NE,G1);aro(-74,92,15)},
T(o){// tío: sombrero de paja y bigote canoso
 const c=cara('T',o,{f:FG,nariz:'g',cy:0,by:116,bw:30,ojo:[22,25],piel:(c)=>{PO([[-95,-50],[-60,-50],[-58,34],[-95,34]],'#8d8580',null,0);x.globalAlpha=.24;C([[-90,70],[-58,76],[-30,120],[20,134],[70,124],[100,90],[110,170],[-90,170]],'#6d645f',null,0);x.globalAlpha=1},antes:(c)=>{lin([[-52,60],[-58,80],[-50,98]],c.sub,3);lin([[-44,38],[-56,42]],c.sub,2.8);lin([[-44,46],[-54,54]],c.sub,2.8)},
  bigote:(c,d)=>{P(cam_([[30,90],[46,84],[66,90],[82,108],[62,108],[46,105],[30,102],[12,107],[-6,112],[-22,114],[-8,96],[10,86]],.5),'#9a918b',NE,3.2);for(const X of[2,16,44,58])lin([[X,93],[X-5,103]],'#6d645f',2.4)}});
 const ala=cam_([[-128,-14],[-96,-40],[-40,-52],[30,-56],[96,-42],[132,-18],[118,-6],[70,-24],[10,-32],[-50,-24],[-104,2]],.5);
 const g=cam_([[-74,-36],[-70,-92],[-48,-124],[-10,-120],[24,-128],[58,-108],[74,-78],[78,-36],[40,-48],[-10,-50],[-46,-44]],.5);P(g,'#e9c476',NE,G1);recorta(g,()=>{for(let i=-4;i<6;i++){lin([[i*22-20,-130],[i*22-6,-80],[i*22-14,-30]],'#c99b47',2.4);lin([[-90,-120+i*18],[0,-128+i*18],[90,-112+i*18]],'#c99b47',2)}C([[-84,-64],[-40,-72],[20,-76],[84,-62],[84,-36],[20,-52],[-40,-50],[-84,-38]],'#b3202c',NE,3)});P(g,null,NE,G1);P(ala,'#f3d48c',NE,G1);lin([[-104,-18],[-40,-38],[30,-42],[104,-26]],'#c99b47',2.6)},
S(o){// Sandra: moño alto y aros grandes
 P(cam_([[-20,-104],[-46,-128],[-40,-164],[-6,-180],[30,-168],[40,-134],[18,-106]],.55),'#7a4a24',NE,G1);lin([[-24,-150],[0,-164],[22,-150]],'#a4693a',4);lin([[-28,-132],[-4,-146],[24,-132]],'#5a3418',3);
 const c=cara('S',o,{f:FM,nariz:'f',by:104,bw:29});P(cam_([[-60,44],[-72,16],[-60,-24],[-40,-44],[4,-60],[52,-58],[84,-28],[82,-60],[60,-92],[10,-110],[-46,-102],[-84,-66],[-96,-14],[-90,30],[-78,56]],.45),'#7a4a24',NE,G1);lin([[-70,-60],[-36,-86],[10,-98]],'#a4693a',5);lin([[-82,-20],[-62,-56],[-20,-78]],'#5a3418',3);C([[-26,-104],[0,-112],[24,-105],[22,-94],[-2,-100],[-24,-93]],'#ff5a7a',NE,3);aro(-74,94,20)},
M(o){// Morena: afro grande, flor y aros
 const afro=cam_([[-20,-168],[18,-176],[56,-160],[92,-134],[112,-96],[110,-52],[96,-20],[78,-30],[-50,10],[-62,66],[-96,84],[-126,58],[-140,14],[-138,-34],[-126,-84],[-98,-126],[-60,-154]],.75);P(afro,'#22130f',NE,G1);recorta(afro,()=>{const r=semilla(41);for(let i=0;i<70;i++){const a=r()*6.28,d=40+r()*120,X=-14+Math.cos(a)*d,Y=-50+Math.sin(a)*d;lin([[X-9,Y+4],[X-3,Y-7],[X+8,Y-3],[X+4,Y+7]],i%3?'#4a2c21':'#6b4230',3)}});P(afro,null,NE,G1);
 const c=cara('M',o,{f:FM,nariz:'',by:106,bw:31,ojo:[26,30]});P(cam_([[-60,50],[-68,14],[-54,-22],[-24,-52],[20,-64],[62,-52],[82,-20],[92,-40],[70,-84],[10,-100],[-60,-84],[-92,-30],[-92,30],[-80,56]],.6),'#22130f',null,0);lin([[-60,50],[-68,14],[-54,-22],[-24,-52],[20,-64],[62,-52],[82,-20]],NE,G1);for(const[X,Y]of[[-50,-50],[-14,-76],[26,-84],[60,-66],[-76,0],[-78,30]])lin([[X-9,Y+4],[X-3,Y-7],[X+8,Y-3],[X+4,Y+7]],'#5a3628',3);
 for(let i=0;i<6;i++){const a=i*1.047;EL(-64+Math.cos(a)*18,-84+Math.sin(a)*18,13,13,'#ffd23f',NE,3)}EL(-64,-84,11,11,'#e8582a',NE,3);aro(-74,94,18)},
B(o){// Beto: calvo con chivita
 const c=cara('B',o,{f:FG,nariz:'g',by:112,bw:32,piel:(c,d)=>{PO([[-95,-30],[-64,-24],[-60,36],[-95,36]],'#2a1c18',null,0);C([[-4,130+d],[24,124+d],[54,130+d],[44,160+d],[4,160+d]],'#2a1c18',null,0)}});lin([[-86,-20],[-78,-60],[-50,-80]],c.som,3);lin([[-10,-66],[20,-72],[44,-66]],'#ffffff66',7);for(const a of[0,1,2])lin([[-10+a*14,-82],[-14+a*18,-104],[-2+a*20,-118]],NE,3.4)},
O(o){// doctor
 const c=cara('O',o,{f:FH,nariz:'g',by:110,bw:29,ojo:[21,24],piel:()=>PO([[-95,-60],[-58,-60],[-56,36],[-95,36]],'#c9c6c4',null,0),bigote:()=>P(cam_([[28,92],[52,88],[70,102],[46,102],[28,99],[8,104],[-12,104],[6,90]],.5),'#d9d6d4',NE,3),despues:()=>{for(const[X,a]of[[-14,31],[52,25]]){EL(X,26,a,27,null,NE,7);EL(X,26,a,27,null,'#e9eef7',3)}lin([[17,24],[27,22]],NE,5);lin([[-45,24],[-74,26]],NE,5)}});
 P(cam_([[-84,-6],[-96,-50],[-72,-94],[-20,-112],[40,-106],[78,-76],[84,-30],[60,-60],[10,-70],[-40,-56],[-62,-20]],.5),'#dcdad8',NE,G1);lin([[-70,-50],[-30,-84],[30,-90]],'#fff',5)}};
// ---- cuerpo
const mas=(a,b)=>[a[0]+b[0],a[1]+b[1]],mez=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const cono=(a,ra,b,rb)=>{const p=new Path2D(),an=Math.atan2(b[1]-a[1],b[0]-a[0]),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=Math.acos(cl((ra-rb)/d,-1,1));p.arc(a[0],a[1],ra,an+t,an-t+2*Math.PI);p.arc(b[0],b[1],rb,an-t,an+t);p.closePath();return p};
const tramo=(pp,f)=>{x.lineJoin=x.lineCap='round';x.strokeStyle=NE;x.lineWidth=G1*2;pp.forEach(p=>x.stroke(p));x.fillStyle=f;pp.forEach(p=>x.fill(p))};
const AL=112,AF=106,PL=140;
const ik=(S,H,l1,l2,k)=>{let d=Math.hypot(H[0]-S[0],H[1]-S[1]),m=l1+l2-.6;if(d>m){H=mez(S,H,m/d);d=m}d=Math.max(d,Math.abs(l1-l2)+2);const a=Math.atan2(H[1]-S[1],H[0]-S[0]),b=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[[S[0]+Math.cos(a+b*k)*l1,S[1]+Math.sin(a+b*k)*l1],H]};
const MAN={
suelta(c){P(cam_([[-14,-19],[8,-24],[22,-30],[34,-22],[38,-8],[30,-10],[24,-14],[36,-2],[56,8],[60,16],[54,20],[58,26],[50,30],[40,34],[20,28],[-14,20]],.42),c.piel,NE,3.8);lin([[54,18],[40,13],[28,8]],NE,2.4);lin([[24,-14],[18,-10],[14,-2]],NE,2.4)},
punta(c){P(cam_([[-14,-19],[10,-22],[28,-22],[54,-22],[82,-20],[86,-13],[80,-7],[46,-5],[52,0],[50,8],[48,16],[42,24],[26,27],[-14,20]],.38),c.piel,NE,3.8);lin([[46,-5],[32,-5],[26,0]],NE,2.4);lin([[50,8],[36,7],[30,9]],NE,2.4);P(cam_([[8,-20],[22,-12],[36,-2],[34,6],[24,4],[10,-4]],.5),c.piel,NE,3)},
puno(c){P(cam_([[-14,-19],[8,-23],[30,-24],[46,-18],[52,-6],[52,8],[46,20],[30,25],[-14,20]],.45),c.piel,NE,3.8);lin([[50,-8],[38,-8],[32,-5]],NE,2.4);lin([[52,4],[38,4],[32,6]],NE,2.4);P(cam_([[6,-20],[24,-16],[38,-8],[40,0],[32,3],[18,-2]],.5),c.piel,NE,3)},
palma(c){P(cam_([[-14,-18],[2,-24],[12,-42],[22,-50],[29,-45],[25,-32],[30,-24],[48,-28],[76,-34],[80,-27],[54,-16],[84,-16],[86,-8],[56,-3],[82,2],[82,10],[54,10],[72,17],[70,24],[46,23],[24,24],[-14,20]],.36),c.piel,NE,3.8);lin([[54,-16],[42,-13],[34,-13]],NE,2.4);lin([[56,-3],[42,-2],[34,-2]],NE,2.4);lin([[54,10],[42,9],[34,8]],NE,2.4)},
pulgar(c){P(cam_([[-14,-16],[2,-24],[10,-46],[18,-62],[31,-60],[32,-42],[30,-26],[46,-20],[52,-6],[52,8],[46,20],[30,25],[-14,20]],.42),c.piel,NE,3.8);for(const q of[-6,5,14])lin([[51,q],[38,q],[32,q+2]],NE,2.4)}};
const zapG=(id,p,g,c)=>{x.save();x.translate(...p);x.rotate(g);if(id=='D'){P(cam_([[-32,-14],[-36,8],[-26,18],[30,18],[34,-20],[4,-26]],.5),c.piel,NE,G1);P(cam_([[14,-32],[-2,-4],[0,20],[76,20],[84,8],[68,-12],[40,-28]],.5),c.zap,NE,G1);P(cam_([[-40,14],[20,17],[86,13],[86,25],[20,29],[-40,26]],.3),'#e8d3a8',NE,3.4);lin([[12,-26],[2,-2],[4,14]],'#c98a5a',5)}
 else if(id=='V'){P(cam_([[-34,-22],[-38,6],[-30,22],[40,24],[74,20],[78,4],[60,-14],[34,-26],[4,-28]],.5),c.zap,NE,G1);{EL(44,-12,5,5,NE,null,0);EL(62,-6,5,5,NE,null,0);P(cam_([[24,-24],[22,-48],[34,-44],[40,-24]],.5),c.zap,NE,3);lin([[-34,14],[20,16],[74,12]],'#c9bfe6',4)}}
 else if(id=='T'){P(cam_([[-30,-18],[-32,8],[-10,16],[40,17],[72,14],[74,4],[56,-6],[24,-22],[4,-26]],.5),c.piel,NE,G1);for(const q of[56,64])lin([[q,2],[q+4,9]],NE,2.4);P(cam_([[-38,12],[20,16],[82,11],[82,24],[20,28],[-38,24]],.3),c.zap,NE,3.6);lin([[0,-20],[36,-8],[54,12]],NE,11);lin([[0,-20],[36,-8],[54,12]],c.zap,6)}
 else if(id=='M'){P(cam_([[-26,-24],[-30,4],[-26,26],[-14,26],[-10,8],[20,16],[72,20],[80,10],[50,-6],[24,-24]],.4),c.zap,NE,G1)}
 else{P(cam_([[-32,-26],[-38,2],[-36,22],[20,24],[82,22],[90,10],[82,-4],[58,-12],[34,-30],[10,-36]],.42),c.zap,NE,G1);P(cam_([[-38,14],[20,18],[88,12],[88,24],[76,30],[10,31],[-34,29]],.3),id=='O'?'#0f1015':'#e34a4a',NE,3.4);for(let i=0;i<3;i++)L([[26+i*13,-22+i*7],[36+i*13,-11+i*5]],id=='O'?'#555':'#9aa1bb',3)}x.restore()};
const pierG=(id,H,Q,k,c,osc)=>{const[K,F]=ik(H,[Q[0],Q[1]-24],PL,PL,k),des=id=='M'||c.corto,col=osc?mzc(c.pan,'#150b18',.22):c.pan,pi=osc?c.som:c.piel;
 zapG(id,[F[0]+4,F[1]+24],Q[2]||0,c);const g=id=='T'||id=='D'&&c.corto?[38,30,24]:c.fem?[42,32,24]:[42,35,30];
 if(des){tramo([cono(H,g[0],K,g[1]),cono(K,g[1],F,g[2]*.85)],pi);if(c.corto&&c.st){x.save();x.translate(...H);x.rotate(Math.atan2(K[1]-H[1],K[0]-H[0]));const q=cam_([[-54,6],[-44,-34],[-6,-52],[50,-50],[97,-49],[100,-46],[104,0],[101,46],[97,49],[40,52],[-20,54],[-48,40]],.42);P(q,col,NE,G1);recorta(q,()=>{x.globalAlpha=.22;C([[-70,60],[-60,20],[0,30],[110,26],[110,70]],'#7a5a78',null,0);x.globalAlpha=1;if(c.cor&&!osc)for(const[X,Y,z]of[[-18,-14,24],[24,18,24],[54,-22,24],[12,-34,18]])TX('♥',X,Y,z,c.cor);lin([[88,-52],[92,0],[89,52]],NE,2.6)});P(q,null,NE,G1);lin([[-2,-46],[12,-30]],NE,2.6);x.restore()}
 else if(c.corto){const z=c.st;tramo([cono(H,z?54:48,mez(H,K,z?.42:.96),z?46:44)],col);if(c.cor)for(const u of z?[-.12,.34]:[.35,.85]){const q=mez(H,K,u);TX('♥',q[0],q[1],30,c.cor)}}}else{tramo([cono(H,g[0]+4,K,g[1]+4),cono(K,g[1]+4,F,g[2]+4)],col);if(id=='R'||id=='S'){const u=mez(K,F,.97),n=[-(F[1]-K[1])/PL,(F[0]-K[0])/PL],w=g[2]+4;L([[u[0]+n[0]*w,u[1]+n[1]*w],[u[0]-n[0]*w,u[1]-n[1]*w]],mzc(col,'#ffffff',.45),5)}}};
const brazG=(id,S,h,mn,k,c,osc,ex,an)=>{const[E,M]=ik(S,h,AL,AF,k),b=c.br,t=osc?mzc(c.tela,'#150b18',.12):c.tela,pi=osc?mzc(c.piel,c.som,.45):c.piel,a=Math.atan2(M[1]-E[1],M[0]-E[0])+(an||0),ho=ex&&ex.pre;
 x.save();x.translate(...M);x.rotate(a);if(ho)ex.pre(a);x.scale(1.02,(h[2]||1)*1.02);(MAN[mn]||MAN.suelta)({...c,piel:pi});x.restore();if(ex&&ex.dib){x.save();x.translate(...mas(M,[Math.cos(a)*30,Math.sin(a)*30]));ex.dib(a);x.restore()}
 const des=c.manga<2;tramo([cono(S,b[0],E,b[1]),cono(E,b[1],M,b[3])],des?pi:t);if(c.manga==2){const u=mez(E,M,.9),n=[-(M[1]-E[1])/AF,(M[0]-E[0])/AF],w=b[3]+4;L([[u[0]+n[0]*w,u[1]+n[1]*w],[u[0]-n[0]*w,u[1]-n[1]*w]],c.te2,6)}
 if(c.manga==1){tramo([cono(S,b[0]+5,mez(S,E,.62),b[0]+7)],t);const u=mez(S,E,.74),n=[-(E[1]-S[1])/AL,(E[0]-S[0])/AL],w=b[0]+6;L([[u[0]+n[0]*w,u[1]+n[1]*w],[u[0]-n[0]*w,u[1]-n[1]*w]],c.te2,5)}return M};
// ropa sobre el torso
const ROPA={
D(){const r=semilla(7);for(let i=0;i<34;i++){const X=-130+(i%6)*52+(Math.floor(i/6)%2)*26,Y=-220+Math.floor(i/6)*62;for(let j=0;j<5;j++)EL(X+Math.cos(j*1.257)*9,Y+Math.sin(j*1.257)*9,6.5,6.5,i%2?'#fff0a8':'#fff',null,0);EL(X,Y,5,5,'#e8582a',null,0)}lin([[12,-230],[14,-60],[12,170]],'#24407f',4);for(let i=0;i<4;i++)EL(13,-176+i*52,6.5,6.5,'#fff',NE,2.6)},
V(){for(let i=0;i<20;i++){const X=-110+(i%4)*62+(Math.floor(i/4)%2)*30,Y=-210+Math.floor(i/4)*56;TX(i%3?'★':'☾',X,Y,24,i%3?'#fff8c8':'#fff')}lin([[10,-226],[14,-120],[12,60]],'#74b0cb',4);for(let i=0;i<4;i++)EL(13,-176+i*50,6,6,'#fff',NE,2.6)},
R(){for(let i=0;i<8;i++)F_(-140,-196+i*42,280,17,i%2?'#ffd23f':'#1f8c80');lin([[12,-220],[14,-150]],NE,3);EL(13,-176,4,4,'#fff',NE,2)},
T(){for(let i=-6;i<7;i++)lin([[i*17,-230],[i*19,-90],[i*17,50]],'#e3ded2',3);lin([[-40,-60],[10,-46],[62,-62]],'#d6d1c6',4)},
S(){C([[-50,-120],[10,-104],[64,-122]],null,'#df8d1c',4,false);C([[4,-100],[-10,-120],[-26,-108],[4,-78],[34,-108],[20,-120]],'#ff5a7a',NE,2.6)},
M(){lin([[-50,-60],[0,-50],[54,-60]],'#ad1d33',5);for(let i=0;i<9;i++)lin([[-60+i*15,-44],[-90+i*22,170]],'#ad1d33',4)},
B(){for(let i=0;i<20;i++)EL(-110+(i%5)*52,-220+Math.floor(i/5)*62,6,6,'#5fa9b8',null,0)},
O(){PO([[-34,-240],[14,-150],[56,-240]],'#7fc4e8',NE,3);PO([[4,-206],[22,-206],[20,-150],[13,-138],[6,-150]],'#d43a4a',NE,2.6);lin([[13,-150],[13,170]],'#b9c1d2',4);R(34,-140,46,44,null,'#b9c1d2',4,4);lin([[46,-156],[46,-130]],'#d43a4a',5);lin([[58,-156],[58,-130]],'#2166c9',5);lin([[-34,-226],[-30,-150],[8,-116],[44,-150],[52,-226]],NE,9);lin([[-34,-226],[-30,-150],[8,-116],[44,-150],[52,-226]],'#59627a',4.6);EL(8,-104,13,13,'#cfd6e4',NE,3.4)}};
// p: a/f=[x,y] mano cercana/lejana, ka/kf codo, ma/mf mano, fd lejano delante (2=ante la cara), t tronco, c cabeza, h baja cadera, pa/pf pies, la/lf alzan
function muneco(id,p,o){const c={...PER[id],...(o.ropa||{})},v=o.verde||0;for(const q of['piel','som','sub'])c[q]=mzc(c[q],'#a9c25a',v);
 const fy=PL*2+22-(p.h||0),FN=[-34+(p.pa||0),fy-(p.la||0),p.ga||0],FF=[44+(p.pf||0),fy-7-(p.lf||0),p.gf||0];
 const sent=(p.h||0)>112;c.st=sent;if(!o.nosom&&!sent){x.save();x.globalAlpha=.26;x.translate((FN[0]+FF[0])/2+14,PL*2+22-(p.h||0)+4);x.scale(1,.15);EL(0,0,Math.abs(FF[0]-FN[0])/2+92,150,'#1b1030',null,0);x.restore()}
 pierG(id,[28,0],FF,p.r==2?1:-1,c,true);const cerca=()=>{pierG(id,[-28,0],FN,p.r==2?1:-1,c,false);
 if(o.baj){const A=[FN[0]-6,FN[1]-34],B=[FF[0]+8,FF[1]-34];P(cam_([[A[0]-40,A[1]-20],[A[0]+10,A[1]-32],[(A[0]+B[0])/2,A[1]-14],[B[0]+16,B[1]-30],[B[0]+46,B[1]-8],[B[0]+40,B[1]+26],[(A[0]+B[0])/2,A[1]+30],[A[0]-34,A[1]+30],[A[0]-48,A[1]+4]],.5),o.baj,NE,G1);lin([[A[0]-26,A[1]+6],[A[0]+16,A[1]+12],[A[0]+34,A[1]+2]],NE,3);lin([[B[0]-14,B[1]+4],[B[0]+18,B[1]+12],[B[0]+34,B[1]]],NE,3)}};if(!sent)cerca();
 const he=c.he,SN=[-he+8,-196],SF=[he-10,-196];
 x.save();x.rotate((p.t||0)*Math.PI/180);x.scale(1+(p.sx||0),1-(p.sx||0));
 const lej=()=>brazG(id,SF,p.f,p.mf,p.kf??((p.f[1]<-230||p.f[0]>130)?1:-1),c,true,o.exf,p.af),cer=()=>brazG(id,SN,p.a,p.ma,p.ka??((p.a[1]<-230)?-1:1),c,false,o.exa,p.aa);
 if(!p.fd)lej();
 // falda
 if(c.falda){const u=Math.sin((o.q||0)*.12)*4,z=id=='D'?168:150,w=id=='D'?124:138,A=Math.min(0,(p.pa||0))*.45,B=Math.max(0,(p.pf||0))*.45,q=sent?cam_([[-c.ci,-60],[-c.ca-10,14],[-c.ca+8,62],[20,74],[104,112],[176,118],[196,60],[178,-6],[c.ca,-34],[c.ci,-60]],.42):cam_([[-c.ci,-60],[-c.ca-6,10],[-w+A+u,z],[-w*.4+A+u,z+13],[0,z+8],[w*.4+B+u,z+13],[w+B+u,z],[c.ca+4,10],[c.ci,-60]],.32);P(q,c.falda,NE,G1);recorta(q,()=>{ROPA[id]();x.globalAlpha=.25;C([[-150,-80],[-90,-40],[-84,80],[-100,200],[-190,200]],c.te2,null,0);x.globalAlpha=1;if(id=='D'){lin([[-w+A,z-12],[0,z-4],[w+B,z-12]],'#fff',9)}});P(q,null,NE,G1)}
 else PO([[-c.ca,-44],[c.ca-4,-44],[c.ca,24],[24,46],[-24,46],[-c.ca,24]],c.pan,null,0);
 PO([[-28,-262],[36,-262],[40,-196],[-32,-196]],c.piel,null,0);L([[-28,-260],[-30,-212]],NE,G1);L([[36,-256],[38,-212]],NE,G1);
 const ba=id=='O'?150:id=='T'||id=='B'||id=='D'?26:18,T=[[-30,-228],[-he+4,-220],[-he-14,-188],[-he-4,-130],[-c.ci,-64],[-c.ca,ba],[0,ba+8],[c.ca-2,ba],[c.ci+(id=='T'?16:2),-64],[he-2,-130],[he+10,-188],[he-6,-220],[36,-228]],tp=cam_(T,.42);
 P(tp,c.tela,NE,G1);recorta(tp,()=>{ROPA[id]();x.globalAlpha=.30;C([[-140,-240],[-he+6,-180],[-c.ci+20,-60],[-c.ca+20,60],[-160,60]],c.te2,null,0);x.globalAlpha=1});P(tp,null,NE,G1);
 if(id=='T'||id=='M'||id=='S'||id=='B'){const q=cam_([[-34,-234],[-26,-196],[6,-178],[36,-196],[42,-234]],.5);P(q,c.piel,null,0);lin([[-34,-230],[-26,-196],[6,-178],[36,-196],[42,-230]],NE,G1)}
 if(id=='T'){for(const q of[-1,1])lin([[q*4,-168],[q*10,-184]],'#6d645f',2.6);lin([[-30,-222],[-16,-176],[8,-152],[34,-178],[40,-222]],'#ffd042',4.6)}
 if(id=='M')lin([[-28,-222],[6,-190],[38,-222]],'#ffd042',5);
 if(id=='D'||id=='V'||id=='R'){P(cam_([[-36,-236],[-44,-208],[-12,-196],[8,-206],[-18,-232]],.4),c.te2,NE,G1*.8);P(cam_([[42,-236],[48,-208],[26,-196],[8,-206],[26,-232]],.4),c.te2,NE,G1*.8)}
 if(sent){x.save();x.rotate(-(p.t||0)*Math.PI/180);cerca();x.restore()}
 x.globalAlpha=.35;C([[-26,-262],[34,-262],[30,-236],[4,-226],[-24,-238]],c.sub,null,0);x.globalAlpha=1;
 if(p.fd==1)lej();
 const cab=()=>{x.save();x.translate(4,-248);x.rotate((p.c||0)*Math.PI/180);x.translate(-4,248);x.translate(-6,-374);CAB[id](o);sudor(o);x.restore()};
 if(p.ca)cer();cab();if(p.fd==2)lej();if(!p.ca)cer();x.restore()}
const sudor=o=>{if(!o.sud)return;const t=(o.q||0)/34;for(let i=0;i<3;i++){const u=(t+i*.37)%1,X=[-98,104,-60][i],Y=[-40,-20,-96][i]+u*70;x.globalAlpha=1-u;C([[X,Y-14],[X+8,Y+2],[X,Y+10],[X-8,Y+2]],'#9be3ff','#3b8fc9',2.6);x.globalAlpha=1}};
// cabeza suelta (para acostados)
const cabeza=(id,X,Y,s,g,o,m=1)=>{x.save();x.translate(X,Y);x.rotate(g);x.scale(s*m,s);CAB[id](o);sudor(o);x.restore()};
const POSE={quieto:{a:[-88,0],f:[88,-4]},acusa:{a:[-66,-30],ma:'puno',ka:1,f:[262,-236],mf:'punta',t:4,c:3,pf:18},senala:{a:[150,-196],ma:'punta',f:[84,-30],t:3},cintura:{a:[-64,-34],ma:'puno',f:[66,-36],mf:'puno'},cruza:{a:[56,-116],ma:'suelta',ka:1,f:[-40,-136],mf:'suelta',fd:1},
explica:{a:[40,-140],ma:'palma',f:[196,-160],mf:'palma',c:2},explica2:{a:[86,-176],ma:'palma',f:[210,-120],mf:'palma',c:-3},hombros:{a:[-196,-176],ma:'palma',ka:-1,f:[204,-180],mf:'palma',kf:1,c:6},cabeza:{a:[-92,-366],ma:'palma',f:[96,-372],mf:'palma',fd:2,c:0},
barriga:{a:[4,-66],ma:'suelta',f:[48,-52],mf:'suelta',fd:1,t:9,c:5,h:20},retuerce:{a:[14,-70],ma:'puno',f:[52,-48],mf:'puno',fd:1,t:20,c:-10,h:46,pa:-16,pf:22,r:1},arriba:{a:[-136,-404],ma:'palma',ka:-1,f:[146,-404],mf:'palma',kf:1,c:-6},lupa:{a:[-64,-34],ma:'puno',f:[186,-300],mf:'puno',t:9,c:4},
ojos:{a:[-66,-34],ma:'puno',f:[150,-316],mf:'punta',af:-2.6,fd:2,c:2},dedo:{a:[-66,-34],ma:'puno',f:[150,-360],mf:'punta',c:-2},selfi:{a:[-74,-26],ma:'puno',f:[226,-300],mf:'puno',c:-3},saluda:{a:[-150,-376],ma:'palma',ka:-1,f:[226,-300],mf:'puno',c:4},muestra:{a:[-190,-150],ma:'palma',ka:-1,f:[226,-300],mf:'puno',c:-2},
tel:{a:[70,-214],ma:'puno',f:[92,-196],mf:'puno',fd:1,c:10},pulgar:{a:[-70,-20],ma:'suelta',f:[170,-216],mf:'pulgar',c:-4},plato:{a:[132,-156],ma:'palma',f:[168,-150],mf:'palma',t:-3},bandeja:{a:[112,-150],ma:'palma',f:[176,-150],mf:'palma',t:-3},boca:{a:[-70,-26],ma:'puno',f:[86,-286],mf:'palma',af:-1.1,fd:2,c:-4},
llora:{a:[-40,-318],ma:'puno',f:[98,-322],mf:'puno',fd:2,t:6,c:8,h:12},agacha:{a:[96,-10],ma:'palma',f:[196,-28],mf:'palma',t:24,c:-14,h:104,pa:-34,pf:40},agachaS:{a:[-30,-20],ma:'suelta',f:[222,-60],mf:'punta',t:18,c:-6,h:96,pa:-34,pf:40},limpia:{a:[96,-150],ma:'palma',f:[120,-168],mf:'palma',fd:1,c:-3},
serio:{a:[30,-126],ma:'palma',f:[170,-128],mf:'palma',c:4},corta:{a:[-150,-110],ma:'palma',ka:-1,f:[190,-108],mf:'palma',c:0},escribe:{a:[96,-120],ma:'puno',f:[130,-150],mf:'suelta',c:14},jeringa:{a:[-64,-34],ma:'puno',f:[176,-280],mf:'puno',c:-3},patras:{a:[-150,-250],ma:'palma',ka:-1,f:[170,-260],mf:'palma',t:-12,c:-8,pa:-40,pf:20}};
