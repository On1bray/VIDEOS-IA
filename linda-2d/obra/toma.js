// Cada toma: camara, luces, orden de capas y muñecos. n = cuadro del video de referencia (puede ser fraccion).
const K=1.6,SEG=[[1,164,'A'],[165,211,'B'],[212,318,'A'],[319,379,'B'],[380,441,'A'],[442,499,'B'],[500,650,'A'],[651,762,'B'],[763,1059,'A']];
const X0=[20,18,41,30,24,14,28,8,4],YA=-172,YB=-196;
let DAT,CAMB,BRI,CAPA={};
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const capa=(k,x0,y0,w,h,f)=>{const c=lienzo(w*K,h*K);usa(c.getContext('2d'));x.setTransform(K,0,0,K,-x0*K,-y0*K);f();CAPA[k]={c,x0,y0,w,h}};
const ponCapa=k=>{const q=CAPA[k];x.drawImage(q.c,q.x0,q.y0,q.w,q.h)};
const lerpA=(a,b,t)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return a+d*t};
const ANG=new Set([3,4,9,13,14]),FIJ=new Set([]);
const dato=(p,n)=>{const T=DAT[p],a=Math.floor(n),A=T[a];if(!A)return null;const g=SEG.find(s=>a>=s[0]&&a<=s[1]),B=T[a+1]&&a+1<=g[1]?T[a+1]:A,t=Math.abs(A[3]-B[3])>1.2&&Math.abs(Math.cos(A[3])-Math.cos(B[3]))>1.2?0:n-a;return A.map((v,i)=>FIJ.has(i)?(t<.5?v:B[i]):ANG.has(i)?lerpA(v,B[i],t):v+(B[i]-v)*t)};
const LADO=(id,n,v)=>id=='B'&&n>=731&&n<763?1:id=='C'&&n>=165&&n<212?-1:id=='C'&&n>=651&&n<763?1:v;
// de espaldas y acostado lejos, la cabeza se ve mas pequeña
const TAM=(id,n)=>id=='B'&&n>=651&&n<763?lerp(.70,1,ss(0,1,cl((n-712)/16))):id=='A'&&n>=651&&n<763?lerp(.86,1,cl((n-740)/14)):id=='A'&&n>=524&&n<651?.92:1;
// cuanto se le sube la camisa en el piso
const SUB=(id,n)=>id=='A'?(n<651?cl((n-521)/8)*(n>=500?1:0):n<763?cl((752-n)/10):0):id=='B'?(n>=500&&n<651?cl((n-500)/12):n>=651&&n<763?.9*(n<745?1:cl((752-n)/7,.35)):n>=763&&n<790?.8*cl((790-n)/8):0):0;
const lim=(v,m)=>{const l=Math.hypot(...v);return l>m?[v[0]*m/l,v[1]*m/l]:v};
// palmas juntas (aplauso, manos en rezo): se tocan y apuntan igual
const juntas=(id,q,L_,c)=>{const w0=id=='B'?84:90,SD=L_(-w0*c,-226),SI=L_(w0*c,-226),a=mas(SD,q.D.M),b=mas(SI,q.I.M),up=cl((-Math.sin(q.D.h.ang)-.2)/.4)*cl((-Math.sin(q.I.h.ang)-.2)/.4),w=ss(0,1,cl((125-lar(a,b))/50))*up;if(w<.01)return;
 const m=mez(a,b,.5),g=Math.atan2(Math.sin(q.D.h.ang)+Math.sin(q.I.h.ang),Math.cos(q.D.h.ang)+Math.cos(q.I.h.ang)),n=[-Math.sin(g),Math.cos(g)],sg=n[0]*(b[0]-a[0])+n[1]*(b[1]-a[1])>=0?1:-1;
 for(const[k,l,P0]of[['D',-1,a],['I',1,b]]){const T=mas(m,n,l*sg*14),d=men(mez(P0,T,w),P0);q[k].M=mas(q[k].M,d);q[k].E=mas(q[k].E,d,.5);q[k].h.ang=lerpA(q[k].h.ang,g+l*sg*.03,w);q[k].h.pose=mezP([['plana',w],['relax',1-w]])}};
// datos -> pose del muñeco. ex: gestos (cara, manos)
const pose=(id,d,ex={})=>{const n0=ex.n||0;const pt=i=>[d[20+i*2],d[21+i*2]],q={yt:d[3],yc:d[4],a0:d[5],a1:d[6],al:d[7],tl:d[8],sube:SUB(id,n0),res:Math.min(3,d[2]*K*1.35),pie:d[45]<=.5,...ex.q},L_=ejeT(q),c=Math.cos(q.yt);
 const nu=L_(0,-284),PS=d[45]>.5,vv=[d[11],d[12]-26*(1-d[45])],vl=Math.hypot(...vv)||1,uu=[vv[0]/vl,vv[1]/vl],hc0=mas(nu,uu,lerp(103,88*TAM(id,n0),d[45])),aga=id=='A'&&!ex.ref?cl(Math.min((n0-514)/4,(530-n0)/6)):0,hcab=mez(hc0,[Math.sin(d[7])*d[8]*226+d[11],-Math.cos(d[7])*d[8]*226+d[12]],aga),SM=[d[7]>9?0:Math.sin(d[7])*d[8]*226,-Math.cos(d[7])*d[8]*226],fa=cl(Math.hypot(hcab[0]-SM[0],hcab[1]-SM[1])/Math.max(40,Math.hypot(d[11],d[12])),1,1.75);
 const alto=v=>{if(PS)return v;const r=men(v,SM),h=-(r[0]*uu[0]*-1+r[1]*-1*uu[1]);const al=r[0]*uu[0]+r[1]*uu[1];if(al<=0)return v;const w=cl(1-(Math.abs(r[0]*uu[1]-r[1]*uu[0])-60)/120);const pe=[-uu[1],uu[0]],s=r[0]*pe[0]+r[1]*pe[1],af=Math.sign(s)*34*ss(0,1,cl((Math.abs(s)-46)/36))*ss(0,1,cl((al-30)/70))*cl((230-Math.abs(s))/90);return mas(mas(v,uu,al*(fa-1)*.55*w),pe,af)};
 const br=(l,e,m,s,ang,mm,z,pz)=>{const S=L_(l*(id=='B'?84:90)*c,-226),R=pt(s),D=men(S,R);const m0=pt(m),m1=alto(m0);let M0=men(m1,S);if(!PS){const e0=pt(e),l0=lar(R,m0),re=l0/(lar(R,e0)+lar(e0,m0)),w=ss(0,1,cl((re-.90)/.09))*ss(0,1,cl((l0-165)/60)),l=Math.hypot(...M0)||1;M0=mas(M0,M0,w*Math.max(0,262/l-1))}let E=men(mas(mas(pt(e),D,.5),men(m1,m0),.85),S),M=lim(M0,282);
  // la muñeca manda: el codo se acomoda para que el largo del brazo no cambie
  for(let k=0;k<8;k++){E=lim(E,146);E=mas(M,lim(men(E,M),140))}
  if(!PS){const f=Math.atan2(M[1]-E[1],M[0]-E[0]);let dd=ang-f;while(dd>Math.PI)dd-=2*Math.PI;while(dd<-Math.PI)dd+=2*Math.PI;const q_=Math.abs(dd);ang=f+Math.sign(dd)*(q_<1.25?q_:1.25*(Math.PI-q_)/(Math.PI-1.25))}
  return{E,M,z,h:{ang,m:mm,pose:pz||'relax'}}};
 q.D=br(-1,0,1,10,d[13],d[15],d[17],ex.pD);q.I=br(1,2,3,11,d[14],d[16],d[18],ex.pI);if(ex.zD!=null)q.D.z=ex.zD;if(ex.zI!=null)q.I.z=ex.zI;
 if(!PS&&id!='C')juntas(id,q,L_,c);
 if(id=='A'&&!PS)q.sube=Math.max(q.sube,.62*ss(0,1,cl((Math.max(-d[21],-d[25])-140)/80)));
 const pi=(l,k,t,p,z)=>{const H=rot([l*46*Math.cos(q.yc),0],q.a0),T=pt(t),R=[l*46*Math.cos(q.yc),0],Kn=mas(pt(k),men(H,R),.5);if(!PS&&id!='C'){const v=men(T,H),n=men(Kn,H),L=v[0]*v[0]+v[1]*v[1]||1,e=(n[0]*v[0]+n[1]*v[1])/L,b=men(n,[v[0]*e,v[1]*e]),bl=Math.hypot(...b)||1,k=26*Math.tanh(bl*.6/26)/bl;Kn[0]+=b[0]*k;Kn[1]+=b[1]*k}return{K:men(Kn,H),T:men(T,H),P:men(pt(p),H),z}};
 q.PD=pi(-1,4,5,6,d[19]);q.PI=pi(1,7,8,9,-d[19]);
 const LD=LADO(id,n0,d[44]);q.cab={yaw:d[9],rol:d[10],p:hcab,k:.93*TAM(id,n0),m:LD>=0?1:-1,ap:.7+.3*Math.min(1,Math.abs(LD)),esp:ESP(id,ex.n||0,ex.ref),...ex.cab};return q};
// media de tres instantes muy juntos: quita el temblor sin frenar el movimiento
const poseS=(id,d,ex)=>{const n=ex.n,q=pose(id,d,ex),s=SEG.find(z=>n<z[1]+1),L=[];for(const h of[-.9,.9]){const m=n+h;if(m<s[0]||m>s[1])return q;const e=dato(id,m);if(!e||Math.abs(Math.cos(e[3])-Math.cos(d[3]))>1.2)return q;L.push(pose(id,e,{...ex,n:m}))}
 const v=f=>{const a=f(q),b=f(L[0]),c=f(L[1]);return[a[0]*.4+(b[0]+c[0])*.3,a[1]*.4+(b[1]+c[1])*.3]};
 for(const k of['D','I']){const M=v(z=>z[k].M),E=v(z=>z[k].E),A=v(z=>[Math.cos(z[k].h.ang),Math.sin(z[k].h.ang)]);q[k].M=M;q[k].E=E;q[k].h.ang=Math.atan2(A[1],A[0])}
 q.cab.p=v(z=>z.cab.p);return q};
const CEN={};
const reflC=n=>{if(FUERA.has('C'))return;const d=dato('C',530);if(!d||n<534||n>650)return;const X=[[534,604],[548,592],[566,588],[584,590],[600,560],[616,585],[632,556],[650,572]];let i=0;while(i<X.length-2&&X[i+1][0]<n)i++;const u=ss(0,1,cl((n-X[i][0])/(X[i+1][0]-X[i][0]))),q=pose('C',d,{n,ref:1});q.yt=q.yc=2.7;q.cab.esp=true;q.cab.rol=.12*Math.sin(n*.2);q.sinP=1;x.save();x.translate(lerp(X[i][1],X[i+1][1],u),322+2*Math.sin(n*.39));x.scale(.2,.2);muneco('C',q);x.restore()};
// a quien se le ve la nuca en cada toma
const ESP=(id,n,ref)=>{let e=false;const i=SEG.findIndex(s=>n<s[1]+1);if(id=='B')e=i==1||i==3||i==5;if(id=='C')e=i==3||(i==1&&n>186)||i==0||i==4&&n<416;if(ref)return i==8?false:!e;if(id=='A'&&i==6&&n>=521)e=true;if(id=='B'&&i==7)e=n<731;if(id=='B'&&i==6)e=n<634;return e};
const bri=n=>{const a=Math.floor(n)-1,t=n-1-a;return BRI[a]+((BRI[a+1]??BRI[a])-BRI[a])*t};
const sombra=(X,Y,r,a=.38)=>som(X,Y,r,r*.17,a);
// el de los shorts (no baila) queda fuera del video
const FUERA=new Set(['C']);
const pers=(id,n,ex={})=>{if(FUERA.has(id))return;const d=dato(id,n);if(!d)return;ex={...ex,n};const q=poseS(id,d,ex);if(!ex.sinS)for(const k of['PD','PI']){const H=rot([(k=='PD'?-1:1)*46*Math.cos(q.yc),0],q.a0),T=mas(H,q[k].T);sombra(d[0]+T[0]*d[2],d[1]+(T[1]+26)*d[2],66*d[2]/.5)}
 x.save();x.translate(d[0],d[1]);x.scale(d[2],d[2]);muneco(id,q);x.restore()};
// reflejo en el espejo: el mismo muñeco visto por detras y volteado
const refl=(id,n,ex={})=>{if(FUERA.has(id))return;const d=dato(id,n);if(!d)return;const r=d.slice(),k=.52;for(let i=0;i<12;i++)r[20+i*2]*=-1;r[3]=Math.PI-d[3];r[4]=Math.PI-d[4];r[5]*=-1;r[6]*=-1;r[7]*=-1;r[9]=Math.PI-d[9];r[10]*=-1;r[11]*=-1;r[13]=Math.PI-d[13];r[14]=Math.PI-d[14];r[15]*=-1;r[16]*=-1;r[17]*=-1;r[18]*=-1;r[19]*=-1;r[44]*=1;const q=pose(id,r,{n,ref:1});q.cab.m*=-1;q.sinP=1;const X=356+(d[0]-356)*.55,Y=330+(d[1]-385)*.45;x.save();x.translate(X,Y);x.scale(-d[2]*k,d[2]*k);muneco(id,q);x.restore()};
const parp=(n,f)=>{const t=(n*.0333+f)%3.1;return t<.12?0:1};
function escena(n){const i=SEG.findIndex(s=>n<s[1]+1),s=SEG[i],A=s[2]=='A',b=bri(n);
 x.setTransform(1,0,0,1,0,0);x.fillStyle='#1a0a04';x.fillRect(0,0,1080,1920);
 const osc=A?cl((80-b)/30,0,1):cl((76-b)/44,0,1);
 if(A){x.setTransform(K,0,0,K,-X0[i]*K,-YA*K);ponCapa('A0');x.save();x.beginPath();x.rect(77,151,626,134);x.clip();for(const p of['C','A','B'])if(DAT[p][Math.floor(n)]&&!(CEN.sinR&&CEN.sinR(p,n)))refl(p,n);if(i==6)reflC(n);x.fillStyle='#5a2c10';x.globalAlpha=.20;x.fillRect(77,151,626,134);x.globalAlpha=1;x.restore();ponCapa('A1');
  if(CEN.C)CEN.C(n,i);else pers('C',n);ponCapa('A2');gente(n,i);ponCapa('A3')}
 else{const a=Math.floor(n),q0=CAMB[a],q1=CAMB[Math.min(a+1,s[1])],t=n-a,c=q0.map((v,j)=>v+(q1[j]-v)*t),e=c[0]*c[0]+c[1]*c[1];
  x.setTransform(K,0,0,K,-X0[i]*K,-YB*K);x.translate(358,381);x.transform(c[0]/e,-c[1]/e,c[1]/e,c[0]/e,0,0);x.translate(-c[2],-c[3]);ponCapa('B0');gente(n,i)}
 // luces del original: bajan y suben con la musica (sin destellos)
 x.setTransform(1,0,0,1,0,0);if(osc>.02){x.save();x.globalCompositeOperation='multiply';const g=x.createLinearGradient(0,0,0,1920),v=(o,k)=>{const f=1-osc*k;return`rgb(${Math.round(255*Math.min(1,f*1.02))},${Math.round(255*f*.985)},${Math.round(255*Math.min(1,f*1.06))})`};if(A){g.addColorStop(0,v(0,.50));g.addColorStop(.2,v(0,.24));g.addColorStop(.34,v(0,.22));g.addColorStop(.5,v(0,.34));g.addColorStop(1,v(0,.44))}else{g.addColorStop(0,v(0,.60));g.addColorStop(.4,v(0,.46));g.addColorStop(1,v(0,.42))}x.fillStyle=g;x.fillRect(0,0,1080,1920);x.restore()}
}
function gente(n,i){const eA={cab:{son:.3,ojo:parp(n,0)}},eB={cab:{son:.45,ojo:parp(n,1.3)}};
 if(SEG[i][2]=='A'){pers('A',n,eA);pers('B',n,eB)}
 else{pers('A',n,eA);pers('B',n,eB);bancoB();if(!(i==5&&n<442))pers('C',n)}}
async function monta(){[DAT,CAMB,BRI]=await Promise.all(['datos.json','camb.json','bri.json'].map(f=>fetch(f).then(r=>r.json())));await Promise.all(['600 30px Mont','800 30px Mont','30px Lilita'].map(f=>document.fonts.load(f)));telas();
 capa('A0',0,-180,716,1210,escA0);capa('A1',0,-180,716,1210,escA1);capa('A2',0,-180,716,1210,escA2);capa('A3',0,-180,716,1210,frenteA);capa('B0',-60,-240,1000,1290,()=>{escB();sueloB()})}
