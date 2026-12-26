// Texturas de la pijama navideña y piezas base
const NE='#1a1013',G1=4.6,G2=2.8;const lineas=(a,c=NE,w=G2)=>C(a,null,c,w,false,.55);const camino=(a,k=.5,cerr=true)=>curva(a,cerr,k);
const MO=(t,X,Y,z,f,g=0,al='center',sx=1,w=800)=>{x.save();x.translate(X,Y);x.rotate(g);x.scale(sx,1);x.font=`${w} ${z}px Mont`;x.textAlign=al;x.textBaseline='middle';x.fillStyle=f;x.fillText(t,0,0);x.restore()};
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
