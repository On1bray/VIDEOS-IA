// motor de dibujo y personajes articulados
const K='#2b1626',LW=7;let uid=0;
const p=(d,f,s=K,w=LW,x='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const ln=(d,c=K,w=LW)=>p(d,'none',c,w), sh=(d,o=.18)=>`<path d="${d}" fill="#3a0f4a" opacity="${o}"/>`;
const el=(x,y,a,b,f,s=K,w=LW,t='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}" ${t}/>`;
const limb=(d,c,w)=>ln(d,K,w+14)+ln(d,c,w);
const G=(t,s)=>`<g transform="${t}">${s}</g>`;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=x=>1-Math.pow(1-cl(x),3), io=x=>{x=cl(x);return x*x*(3-2*x)}, mix=(a,b,k)=>a+(b-a)*k;
const pop=(x,k=9)=>x<0?0:1-Math.exp(-k*x)*Math.cos(k*1.7*x); // aparece con rebote
const VI={a:[50,52,4],e:[54,30,8],i:[56,18,12],o:[34,46,0],u:[22,28,0],m:[44,1,2],f:[46,9,2],l:[46,20,4],x:[42,12,0]};
const vis=c=>{c=c.toLowerCase().normalize('NFD')[0];return 'aeiou'.includes(c)?c:'mbp'.includes(c)?'m':'fv'.includes(c)?'f':'ldntrs'.includes(c)?'l':/[a-zñ]/.test(c)?'x':null};
function mouth(x,y,[w,h,c],o={}){const id='m'+uid++,b=o.up?-c*2:c*2;
 if(h<5)return ln(`M${x-w} ${y-b*.4}Q${x} ${y+b} ${x+w} ${y-b*.4}`,K,9);
 const d=`M${x-w} ${y-b*.4}Q${x} ${y-h*.45+b*.3} ${x+w} ${y-b*.4}Q${x+w*.92} ${y+h*1.15} ${x} ${y+h*1.2}Q${x-w*.92} ${y+h*1.15} ${x-w} ${y-b*.4}z`;
 return `<clipPath id="${id}"><path d="${d}"/></clipPath>`+p(d,'#64162a')+`<g clip-path="url(#${id})"><rect x="${x-w}" y="${y-h}" width="${2*w}" height="${h*.98+Math.min(h*.3,12)}" fill="#fff"/><ellipse cx="${x}" cy="${y+h*1.25}" rx="${w*.7}" ry="${h*.55}" fill="#ea6a7d"/>${o.gold?`<rect x="${x+10}" y="${y-h}" width="16" height="${h*.98+Math.min(h*.3,12)}" fill="#ffc93c"/>`:''}</g>`+p(d,'none')}
function eye(x,y,o){const id='e'+uid++,rx=o.rx||34,ry=(o.ry||38)*(o.e??1),op=cl(1-(o.lid||0),.06,1);
 if(op<.12)return ln(`M${x-rx} ${y}Q${x} ${y+16} ${x+rx} ${y}`,K,10);
 return `<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/></clipPath>`+el(x,y,rx,ry,'#fff')+`<g clip-path="url(#${id})"><circle cx="${x+o.px}" cy="${y+o.py}" r="${o.pr||15}" fill="#3a1d17"/><circle cx="${x+o.px-5}" cy="${y+o.py-6}" r="${(o.pr||15)/3}" fill="#fff"/>${o.lid?p(`M${x-rx-9} ${y-ry-9}H${x+rx+9}V${y-ry+2*ry*(1-op)}Q${x} ${y-ry+2*ry*(1-op)+8} ${x-rx-9} ${y-ry+2*ry*(1-op)}z`,o.skin):''}</g>`+el(x,y,rx,ry,'none')}
const blink=(t,ph)=>{const u=(t+ph)%2.6;return u<.09?1:u<.17?.55:0};
const at=(o)=>{};const seedr=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const A=i=>L[i].a,B=i=>L[i].b,W=(i,s,k=0)=>{const x=L[i].c.map(c=>c[0]).join('').toLowerCase();let q=-1;for(let j=0;j<=k;j++)q=x.indexOf(s.toLowerCase(),q+1);if(q<0)throw Error('W '+i+' '+s);return L[i].c[q][1]};
const rms=t=>RMS[Math.min(NF-1,Math.max(0,Math.round(t*30)))];
const line=t=>L.find(l=>t>=l.a-.06&&t<l.b+.06), says=(q,t)=>{const l=line(t);return l&&l.q==q};
const laugh=t=>LAUGH.some(([a,b])=>t>=a&&t<b);
function talk(who,t,rest){const l=L.find(l=>l.q==who&&t>=l.a-.1&&t<l.b+.08);if(!l)return rest;let s=[0,0,0],n=0;
 for(let d=-.02;d<=.071;d+=.018){const q=t+.02+d;let v=null;for(const [c,a,b] of l.c)if(q>=a&&q<b){v=vis(c);break}const m=v?VI[v]:[rest[0],rest[1]*.5,rest[2]];s=s.map((z,i)=>z+m[i]);n++}
 s=s.map(z=>z/n);s[1]*=cl(.8+rms(t)*3.2,.8,1.6);return s}
// poses de mano que cambian cada `d` s con interpolación suave
function gest(t,P,d=.95,sd=0){const k=Math.floor(t/d),f=io((t/d-k)/.32),pick=j=>P[Math.floor(seedr(j+sd)*P.length)];const a=pick(k-1),b=pick(k);const u=f;return [mix(a[0],b[0],u)+3*Math.sin(t*5+sd),mix(a[1],b[1],u)-rms(t)*40+3*Math.sin(t*4+sd),u>.5?b[2]:a[2],b[3]]}
const go=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),u>.5?b[2]:a[2],u>.5?b[3]:a[3]];
// ---- manos: dedos hacia arriba ----
function mano(t,c){const pal=p('M-24 22Q-30-20-22-28H22Q30-18 24 22Q0 34-24 22z',c);
 if(t=='abierta')return [-19,-7,6,18].map((x,i)=>p(`M${x-6} -20L${x-8+(i-1.5)*3} ${-58-[0,8,6,-4][i]}q6-9 13 0L${x+7} -20z`,c,K,5)).join('')+p('M22 10Q42-4 44-22Q36-32 30-22L18-6z',c,K,5)+pal;
 if(t=='punta')return p('M-20-20V-74Q-12-86-4-74V-20z',c,K,6)+pal+ln('M4-28v16M14-26v14',K,4)+p('M-24 6Q-4-12 14 0Q20 10 8 14Q-8 10-24 20z',c,K,5);
 if(t=='pulgar')return pal+p('M-22-10Q-30-56-18-64Q-4-64-6-22z',c,K,6)+ln('M2-24v10M12-22v10',K,4);
 return pal+ln('M-10-28v15M1-29v15M12-27v14',K,4)}
function ik(sx,sy,x,y,l1,l2,side,up){let dx=x-sx,dy=y-sy,d=Math.hypot(dx,dy)||1;const mx=l1+l2-3;if(d>mx){x=sx+dx*mx/d;y=sy+dy*mx/d;dx=x-sx;dy=y-sy;d=mx}
 const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a)),px=sx+dx*a/d,py=sy+dy*a/d;const c=[[px-dy*h/d,py+dx*h/d],[px+dy*h/d,py-dx*h/d]];
 const e=c[0][0]*side+c[0][1]*(up?-.7:.7)>c[1][0]*side+c[1][1]*(up?-.7:.7)?c[0]:c[1];return [e,[x,y]]}
function brazo(o,d,h){const st=o.st,sw=st.sw,S=[d*(sw-14),306];const [e,w]=ik(S[0],S[1],h[0],h[1],158,150,d);const ang=Math.atan2(w[1]-e[1],w[0]-e[0])*57.3+90;
 const m=[mix(S[0],e[0],st.manga||.62),mix(S[1],e[1],st.manga||.62)];let s=ln(`M${S}L${e}L${w}`,K,st.bw+14)+ln(`M${S}L${e}L${w}`,st.sk,st.bw);
 if(st.larga)s=ln(`M${S}L${e}L${mix(e[0],w[0],.8)} ${mix(e[1],w[1],.8)}`,K,st.bw+26)+ln(`M${e}L${w}`,K,st.bw+10)+ln(`M${e}L${w}`,st.sk,st.bw-4)+ln(`M${S}L${e}L${mix(e[0],w[0],.8)} ${mix(e[1],w[1],.8)}`,st.cam,st.bw+12);
 else if(!st.sinm)s+=ln(`M${S}L${m}`,K,st.bw+32)+ln(`M${S}L${m}`,st.cam2||st.cam,st.bw+18);
 const k=h[2]||'puno',pr=h[3];let ob='';const R=pr?.r??0;
 if(pr){ob=G(`translate(${w[0]+(pr.x||0)} ${w[1]+(pr.y||-34)}) rotate(${R}) scale(${pr.s||1})`,pr.d)}
 return s+ob+G(`translate(${w}) rotate(${pr?R:ang}) scale(${d} 1)`,mano(pr?'puno':k,st.sk))}
function pierna(o,d,f){const st=o.st,H=[d*st.hip,700];const [e,w]=ik(H[0],H[1],f[0],f[1],152,152,d);
 if(st.falda){return ln(`M${H}L${e}L${w}`,K,54)+ln(`M${H}L${e}L${w}`,st.sk,40)+G(`translate(${w}) scale(${d} 1)`,st.pie())}
 const c=[mix(H[0],e[0],.95),mix(H[1],e[1],.95)];let s=ln(`M${H}L${e}L${w}`,K,st.lw+14)+ln(`M${H}L${e}L${w}`,st.corto?st.sk:st.pan,st.lw);
 if(st.corto)s+=ln(`M${H}L${c}`,K,st.lw+38)+ln(`M${H}L${c}`,st.pan,st.lw+24);else if(st.raya)s+=ln(`M${H[0]+d*14} ${H[1]}L${e[0]+d*14} ${e[1]}L${w[0]+d*14} ${w[1]}`,st.raya,7);
 return s+G(`translate(${w}) scale(${d} 1)`,st.pie())}
const cab=(w,ch,jw,j,sk)=>p(`M${-w} 10Q${-w+2} ${ch-44+j*.6} ${-jw} ${ch-10+j}Q0 ${ch+12+j} ${jw} ${ch-10+j}Q${w-2} ${ch-44+j*.6} ${w} 10Q${w-8}-74 0-76T${-w} 10z`,sk);
// persona completa. origen = centro alto de la cara; pies en y≈1000
function persona(o){const st=o.st;o={m:[36,1,6],e:1,px:0,py:0,pr:14,lid:0,bi:0,bo:0,by:0,turn:0,tilt:0,lean:0,t:0,feet:[[-44,1000],[44,1000]],gl:0,...o};
 const j=o.m[1]>26?(o.m[1]-26)*.5:0;o.j=j;const T=o.turn*24,sk=st.sk;let leg=o.solo?'':pierna(o,-1,o.feet[0])+pierna(o,1,o.feet[1]);
 const br=Math.sin(o.t*2.4+(o.ph||0))*3;let f='';
 f+=el(-st.w-2-T*.25,72,19-o.turn*6,28,sk)+el(st.w+2-T*.25,72,19+o.turn*6,28,sk)+cab(st.w,st.ch,st.jw,j,sk);
 if(!o.back){f+=sh(`M${st.w-34} -30Q${st.w-20} 120 24 ${st.ch+2+j}Q${st.w-4} ${st.ch-36} ${st.w} 10z`,.15);
  if(st.tras)f+=st.barba(o,T);
  f+=el(-62+T,128,20,13,'#e0533f','none',0,'opacity=".28"')+el(62+T,128,20,13,'#e0533f','none',0,'opacity=".28"');
  const ey=58,dx=42;
  if(o.feliz)f+=[-1,1].map(s=>ln(`M${s*dx+T-30} ${ey+10}Q${s*dx+T} ${ey-34} ${s*dx+T+30} ${ey+10}`,K,11)).join('');
  else f+=[-1,1].map(s=>eye(s*dx+T,ey,{e:o.e*(s<0?o.eL||1:1),px:o.px+T*.3,py:o.py,pr:o.pr,lid:Math.max(o.lid,blink(o.t,o.ph||0)),skin:sk,rx:32-Math.max(0,s*o.turn)*5,ry:36})).join('');
  if(st.pest&&!o.feliz)f+=[-1,1].map(s=>ln(`M${s*(dx+30)+T} ${ey-12}l${s*12}-10`,K,6)).join('');
  f+=ln(`M${-78+T} ${8+o.by+o.bo}Q${-48+T} ${-12+o.by} ${-14+T} ${4+o.by+o.bi}`,K,13)+ln(`M${14+T} ${4+o.by+o.bi+(o.bR||0)}Q${48+T} ${-12+o.by+(o.bR||0)*1.6} ${78+T} ${8+o.by+o.bo+(o.bR||0)}`,K,13);
  f+=st.nr?p(`M${T*1.4-17} 108Q${T*1.4} 78 ${T*1.4+17} 108Q${T*1.4+20} 122 ${T*1.4} 122T${T*1.4-17} 108z`,sk,K,6):ln(`M${T*1.4-9} 100q9 15 21 2`,st.sd,8);
  f+=mouth(T*1.1,st.by||150,[o.m[0]*.94,o.m[1]*.86,o.m[2]],{});
  if(!st.tras)f+=st.barba(o,T);
  if(o.sudor)for(let i=0;i<3;i++){const u=(o.t*1.3+i*.33)%1,d=i%2?1:-1;f+=p(`M${d*(st.w+8+u*50)} ${-10-60*Math.sin(u*2.6)-13}q-12 18 0 25q12-7 0-25z`,'#8fe3ff',K,4,`opacity="${1-u*u}"`)}
  if(o.lagrima)f+=p(`M${-52+T} ${98+o.lagrima*70}q-14 22 0 31q14-9 0-31z`,'#8fe3ff',K,4)}
 
 f+=st.pelo(o);if(o.back)f+=p(`M${-st.w+2} -34Q${-st.w-4} 120-52 172Q0 184 52 172Q${st.w+4} 120 ${st.w-2} -34Q0-60 ${-st.w+2} -34z`,'#2a1a1e',K,5);
 if(st.lentes&&!o.back){const y=mix(-30,58,o.gl)+(o.gly||0),T2=T*mix(.5,1,o.gl);f+=ln(`M${-st.w} ${y-6}L${-84+T2} ${y-10}M${st.w} ${y-6}L${84+T2} ${y-10}`,K,9)+p(`M${-88+T2} ${y-26}H${-6+T2}Q${-6+T2} ${y+26} ${-46+T2} ${y+28}Q${-86+T2} ${y+26} ${-88+T2} ${y-26}zM${6+T2} ${y-26}H${88+T2}Q${86+T2} ${y+26} ${46+T2} ${y+28}Q${6+T2} ${y+26} ${6+T2} ${y-26}z`,'#1f1830')+ln(`M${-8+T2} ${y-18}h16`,K,8)+ln(`M${-72+T2} ${y-12}l22 24M${22+T2} ${y-12}l22 24`,'#8f7cd0',7)}
 const up=(st.atras?G(`rotate(${o.tilt} 0 200)`,st.atras(o)):'')+st.torso(o)+p('M-32 184h64v66q-32 28-64 0z',st.sd)+st.cuello?.(o)+G(`translate(0 ${-rms(o.t)*(o.habla?26:0)}) rotate(${o.tilt} 0 200)`,f);
 const arms=(o.hl?brazo(o,-1,o.hl):'')+(o.hr?brazo(o,1,o.hr):'');
 return leg+G(`translate(0 ${br+(o.dy||0)}) rotate(${o.lean} 0 690) scale(1 ${o.sq||1})`,(o.brazosAtras?arms+up:up+arms)).replace(/undefined/g,'')}
const poner=(o,x,y,s=.95)=>G(`translate(${x} ${y}) scale(${s})`,`<ellipse cx="0" cy="1036" rx="150" ry="18" fill="#3a0f4a" opacity="${o.solo?0:.28}"/>`+persona(o));
// caminata frontal: devuelve pies y rebote
const paso=(t,on=1,v=8.7)=>{const a=Math.sin(t*v),b=Math.sin(t*v+Math.PI);return {feet:[[-40,1000-Math.max(0,a)*64*on],[40,1000-Math.max(0,b)*64*on]],dy:-Math.abs(Math.cos(t*v))*14*on,lean:a*2.2*on}};
