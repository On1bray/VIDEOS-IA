// Monta cada cuadro: camara fija por toma + escenario + muñecos con poses sostenidas
const D=await(await fetch('datos.json')).json();await Promise.all(['30px Lilita','800 30px Mont','600 30px Mont','italic 800 30px Mont','30px Kaushan'].map(q=>document.fonts.load(q,'Aú')));
const W=1080,H=1920,cv=document.querySelector('canvas');cv.width=W;cv.height=H;const c0=cv.getContext('2d');
const lam=(X0,Y0,w,h,e,f)=>{const c=document.createElement('canvas');c.width=w*e;c.height=h*e;usa(c.getContext('2d'));x.scale(e,e);x.translate(-X0,-Y0);f();const b=document.createElement('canvas');b.width=c.width;b.height=c.height;const y=b.getContext('2d');y.filter=`blur(${2.0*e*(w<1200?.55:1)}px)`;y.drawImage(c,0,0);y.filter='none';y.globalAlpha=.34;y.drawImage(c,0,0);usa(c0);return{c:b,X0,Y0,w,h}};
const FO={},fondo=k=>FO[k]||(FO[k]=k=='A'?lam(-130,-60,1500,1760,1.7,()=>{sala()}):k=='B'?lam(-420,-60,1500,1760,1.7,()=>patio(1)):lam(-60,-190,1080,1560,2.6,()=>{x.save();x.transform(.673,.049,-.049,.673,236.104,-58.218);x.translate(501,-7);x.scale(.652,.652);patio(2);x.restore();izqPatio();PO([[300,588],[338,584],[346,596],[306,601]],'#191722',LN,1.6);guante(356,626,.86)}));
const LUG={A:{y:1090,s:.80},B:{y:1150,s:.80},C:{y:880,s:.54}};
const suave=u=>u<=0?0:u>=1?1:u*u*(3-2*u),mx=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const camara=(t)=>{const[a,b,l,f,Q]=t,{y,s}=LUG[l],B=fondo(l);let cx,cy,z;
 if(f[0]=='K'){[,cx,cy,z]=f}else{const xs=[...f[1]].map(q=>Q[q][0]),mn=Math.min(...xs),mxx=Math.max(...xs),hy=y-s*868;
  if(f[0]=='C'){z=2.05/s;cx=mn+Q[f[1]][1]*s*46;cy=hy+(f[2]||0)+(960-600)/z}
  else{z=Math.min(1.62/s,W/(mxx-mn+s*(f[0]=='G'?300:460)));cx=(mn+mxx)/2;cy=hy+(960-(f[0]=='G'?760:600))/z}}
 z=Math.max(z,W/B.w,H/B.h);const vw=W/z/2,vh=H/z/2;return[cl(cx,B.X0+vw,B.X0+B.w-vw),cl(cy,B.Y0+vh,B.Y0+B.h-vh),z]};
const NUM=['t','c','h','pa','pf','la','lf','al','ce'],DIS=['ma','mf','fd','ca','r'];
const mezcla=(p,q,u)=>{if(u<=0)return{...p};if(u>=1)return{...q};const e=suave(u),o={};for(const k of NUM)o[k]=mx(p[k],q[k],e);for(const k of DIS)o[k]=(u<.45?p:q)[k];for(const k of['a','f']){const cr=Math.abs(p[k][0]-q[k][0])>150;o[k]=[mx(p[k][0],q[k][0],e),mx(p[k][1],q[k][1],e)]}return o};
const secu=(E,n,b)=>{let i=0;while(i+1<E.length&&E[i+1][0]<=n)i++;const[k,q]=E[i];if(!i)return POSE[q];let p=POSE[E[i-1][1]];if(i>1&&E[i][0]-E[i-1][0]<b)p=mezcla(POSE[E[i-2][1]],p,(E[i][0]-E[i-1][0])/b);return mezcla(p,POSE[q],(n-k+1)/b)};
const habla=(id,n)=>{const q=Math.floor(n/3)*3;let m=0;for(let i=q;i<q+3;i++)m=Math.max(m,D.b[id][Math.min(i,2859)]||0);return m};
const callado=(id,n)=>{for(let i=n-8;i<=n+8;i++)if((D.b[id][cl(i,0,2859)]||0)>.1)return false;return true};
// bolas del entrenamiento: ciclo de 60 cuadros
const CR=60,rol=(n,q)=>{const u=(n-1419)%CR;if(q=='S')return secu([[0,'jarra'],[1,'tira'],[10,'tira2'],[24,'jarra'],[46,'aplaude']],u,7);return secu([[-9,'jarra'],[0,'agach'],[18,'agachB'],[34,'tira'],[43,'tira2'],[54,'agach']],u,6)};
const bolaR=(u,XP,XS,Y)=>{if(u<12||u>=54)return null;if(u<24){const q=(u-12)/12;return[mx(XS-60,XP+62,q),Y-10-Math.abs(Math.sin(q*9.4))*34*(1-q),q*9]}if(u<45)return null;const q=(u-45)/9;return[mx(XP+90,XS-40,q),Y-250-90*Math.sin(q*3.1),q*7]};
const pelota=(X,Y,r,g)=>{x.save();x.translate(X,Y);x.rotate(g);EL(0,0,r,r,'#d3ea3a',NE,2);lineas([[-r*.85,-r*.4],[-r*.1,-r*.1],[r*.2,r*.9]],'#fbffe6',2.4);x.restore()};
// ---- titulos y efectos
const reb=u=>u<=0?0:u>=1?1:1+2.2*(u-1)**3+1.2*(u-1)**2;
const TIT=[['¡14 AÑOS','Y MEDIO!',126,186],['¡10 MILLONES!','',528,574],['¡5 TEMPORADAS!','',697,729],['¡4 MILLONES!','',1815,1862],['¡14 AÑOS','Y MEDIO!',2506,2530]];
const titulo=(a,b,X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);const f=(t,y,z)=>{TX(t,0,y,z,'#fff','#0d0a12',34);TX(t,0,y,z,'#fff','#e0202f',18);TX(t,0,y,z,degr(0,y-z*.45,0,y+z*.4,'#fff6b0','#ffd21f','#ff9d12'))};if(b){f(a,-62,112);f(b,56,112)}else f(a,0,a.length>13?108:126);x.restore()};
const gota=(X,Y,r,g,a)=>{x.save();x.globalAlpha=a;x.translate(X,Y);x.rotate(g);x.scale(r,r);C([[0,-1.3],[.55,-.1],[.5,.55],[0,.85],[-.5,.55],[-.55,-.1]],'#8fd6ff',NE,.14);C([[-.22,.0],[-.28,.35],[-.05,.55]],null,'#fff',.14,false);x.restore()};
const olor=(X,Y,r,n,a)=>{x.save();x.globalAlpha=a;x.translate(X,Y);const A=[];for(let i=0;i<=8;i++)A.push([Math.sin(i*1.05+n*.13)*r*.20,-i*r*.17]);C(A,null,NE,r*.20,false);C(A,null,'#8fdc3c',r*.12,false);C(A.slice(3),null,'#d6ff8a',r*.04,false);x.restore()};
const parpa=(id,n)=>{const k=(n+{P:11,S:47,L:73,N:29}[id])%{P:97,S:113,L:131,N:89}[id];return k<5?1:0};
window.cuadro=n=>{usa(c0);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.fillStyle='#0b0a1a';x.fillRect(0,0,W,H);
 const FIN=2860,m=Math.min(n,FIN),t=TOMAS.find(q=>m<=q[1]),[a,b,l,f,Q,E,o={}]=t,{y,s}=LUG[l],B=fondo(l);let[cx,cy,z]=camara(t);if(n>FIN)z*=1+.05*suave((n-FIN)/110);
 const kk=Math.max(H/B.h,z),vh=H/kk/2;cy=cl(cy,B.Y0+vh,B.Y0+B.h-vh);x.setTransform(z,0,0,z,W/2-cx*z,H/2-cy*z);const M=x.getTransform();
 x.imageSmoothingQuality='high';x.drawImage(B.c,B.X0,B.Y0,B.w,B.h);
 const ord=Object.keys(Q).sort((p,q)=>(Q[p][2]||0)-(Q[q][2]||0)),pos={};
 for(const id of ord){let[X,mi,dy=0]=Q[id],p;
  const ev=Array.isArray(E)?E.filter(e=>e[0]==id).map(e=>[e[1],e[2]]):null;
  if(o.and&&o.and[id]){const[p0,p1]=o.and[id],u=(m-a)/(b-a);X=mx(p0,p1,u);mi=Math.sign(p1-p0);const ph=Math.abs(X-p0)/s/176*Math.PI+(id=='S'?1.3:0),S=Math.sin(ph),K=Math.cos(ph);p=po({pa:52+88*S,pf:-52-88*S,la:Math.max(0,K)*34,lf:Math.max(0,-K)*34,h:8+16*Math.abs(S),a:[-26*S-4,-26*S+14],f:[26*S+4,26*S+22],t:4})}
  else if(E==='roleta')p=rol(m,id);
  else p=secu(ev&&ev.length?ev:[[a,BASE[l][id]]],m,7);
  const op=n>FIN?0:habla(id,m),ho=n>FIN||callado(id,m),q3=Math.floor(m/3),se=(q3*7+id.charCodeAt(0)*3)%5,rie=(o.r||'').includes(id);
  let bo=op<.10?0:op<.30?1:op<.55?2:se==0?4:se==1?2:3;if(ho)bo=rie?5:p.ce>.7?6:0;
  // cabeza: pequeños cambios sostenidos al hablar; asiente si dice que si
  const fr=Math.floor(m/26);let c=p.c;if(!ho){const v=k=>[0,3,-2,2,-3][(k*3+id.charCodeAt(0))%5];c+=mx(v(fr-1),v(fr),suave((m-fr*26)/6))}
  if(o.si==id)c+=6*Math.max(0,Math.sin((m-a)*.42))*(m-a<30);
  const tem=(p===POSE.empuja||p===POSE.empuja2)?0:0;
  x.setTransform(M);x.translate(X,y+dy);x.scale(mi*s*(1+dy*.0012),s*(1+dy*.0012));x.translate(0,-(PL*2+22+24)+p.h);
  const ve=Math.floor((m+id.charCodeAt(0)*17)/47)%4==3;
  titere(id,{...p,c,sa:-1,sf:1},{b:bo,op:ho?0:op*.9,al:p.al+(ho?0:op*4),ce:p.ce,m:mi,parp:parpa(id,m),mira:ve?-3:4,obj:id=='S'&&l=='B'?(m<939?'pa':null):null});
  const ks=s*(1+dy*.0012),T=(X0,Y0)=>[X+mi*ks*X0,y+dy+ks*(Y0-(PL*2+46)+p.h)],an=(p.t+c*.4)*Math.PI/180;pos[id]={c:T(Math.sin(an)*430,-Math.cos(an)*430),t:T(0,-150),u:ks*100}}
 x.setTransform(M);
 if(E==='roleta'){const w=bolaR((m-1419)%CR,Q.P[0],Q.S?Q.S[0]:Q.P[0]+380,y+4);if(w)pelota(w[0],w[1],11,w[2])}
 const P0=pos.P;if(P0&&(E==='roleta'||o.g||m>=1673&&m<=1709||m>=1710&&m<1736))for(let i=0;i<4;i++){const q=((m+i*9)%36)/36,k=i%2?-1:1,r=P0.u;gota(P0.c[0]+k*r*(1.05+1.1*q),P0.c[1]-r*(.5+1.0*q-2.0*q*q),r*(.15+.02*i),k*(-.7+1.3*q),Math.min(1,(1-q)*3))}
 if(P0&&o.o)[[-1.5,.4],[1.5,.1],[-1.25,2.6],[1.35,2.4]].forEach(([p,q],i)=>{const v=((m+i*15)%60)/60,r=P0.u;olor(P0.c[0]+p*r,P0.c[1]+(q-.7*v)*r,r*.85,m+i*9,Math.min(1,v*5,(1-v)*3)*Math.min(1,(m-a+4)/10))});
 x.setTransform(1,0,0,1,0,0);{const v=x.createRadialGradient(540,860,700,540,960,1300);v.addColorStop(0,'#05031800');v.addColorStop(1,'#05031870');x.fillStyle=v;x.fillRect(0,0,W,H)}
 for(const[p,q,i,j]of TIT)if(n>=i&&n<=j){const u=reb((n-i)/8);if(u>.02)titulo(p,q,540,1560,u)}
 if(n>2945){x.fillStyle=`rgba(0,0,0,${Math.min(1,(n-2945)/30)})`;x.fillRect(0,0,W,H)}
 return cv.toDataURL('image/jpeg',.95)};
window.listoYa=true;
