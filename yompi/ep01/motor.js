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
function fachada(){let s=`<rect x="-900" y="-700" width="2900" height="1500" fill="url(#sky)"/><circle cx="190" cy="40" r="230" fill="#fff3c0" opacity=".45"/><circle cx="190" cy="40" r="110" fill="#fff6d8"/>`;
 [[620,70,1],[1040,190,.8],[-260,210,1]].forEach(([x,y,k])=>s+=G(`translate(${x} ${y}) scale(${k})`,'<path d="M-130 30q0-50 56-46q24-54 84-38q46-24 72 20q56-2 56 44q0 24-30 24H-104q-26 0-26-4z" fill="#fff" opacity=".85"/>'));
 // casas vecinas
 s+=p('M-900 330H-260V1430H-900z','#9ad0e8')+p('M1300 300H2000V1430H1300z','#ffd46b')+p('M1390 520h170v200h-170zM1650 520h170v200h-170z','#6fb7d8');
 // colmado
 s+=p('M-270 440H1310V1430H-270z','#ffd36e')+'<path d="M-270 1230H1310V1430H-270z" fill="#e8893c"/>'+ln('M-270 1230H1310','#b5622a',7);
 for(let y=560;y<1200;y+=90)s+=`<path d="M-266 ${y}H1306" stroke="#f2bf52" stroke-width="5"/>`;
 s+=p('M-330 400L-290 330H1330L1370 400V460H-330z','#3f8fc9');for(let x=-300;x<1360;x+=44)s+=`<path d="M${x} 338L${x-8} 456" stroke="#2f6fa3" stroke-width="7"/>`;
 // ventana con reja
 s+=p('M-60 560H440V880H-60z','#ffe7a3')+'<path d="M-56 700H436V716H-56zM-56 830H436V846H-56z" fill="#a8623f"/>';
 ['#e4576a','#3fb6a8','#f2b544','#6c7be8','#5dbb63','#e98f5a','#c86bd6'].forEach((c,i)=>{const x=-30+i*66;s+=p(`M${x} 700v-58q0-10 8-14v-24h18v24q8 4 8 14v58z`,c,K,4)+p(`M${x} 772h44v58h-44z`,['#f2b544','#6c7be8','#e4576a','#5dbb63'][i%4],K,4)});
 for(let x=-60;x<=440;x+=50)s+=ln(`M${x} 560V880`,'#3d4f8f',9);s+=ln('M-60 660H440M-60 780H440','#3d4f8f',7)+p('M-84 880H464V912H-84z','#fff6e0');
 // puerta azul
 s+=p('M560 600H800V1430H560z','#5a2f35')+p('M580 620H780V1430H580z','#3a2036')+'<rect x="600" y="760" width="150" height="20" fill="#a8623f"/><rect x="600" y="920" width="150" height="20" fill="#a8623f"/>'+['#f2b544','#e4576a','#5dbb63'].map((c,i)=>p(`M${612+i*46} 700h34v60h-34z`,c,K,4)+p(`M${612+i*46} 866h34v54h-34z`,['#6c7be8','#ffd95e','#ff8fb1'][i],K,4)).join('');
 s+=p('M786 600L900 640V1450L786 1430z','#2fa88c')+ln('M812 670L878 690V880L812 866zM812 940L878 956V1330L812 1318z','#1f7d68',7)+el(806,1040,9,12,'#ffc93c',K,4);
 // bombillo, silla roja y mesa
 s+=ln('M930 460V540',K,6)+el(930,562,22,26,'#fff3b0');
 s+=p('M980 1130Q1040 1110 1100 1130V1290H980z','#e23c3c')+ln('M1010 1150V1280M1040 1146V1280M1070 1150V1280','#a82430',7)+p('M966 1290H1114V1318H966z','#e23c3c')+ln('M980 1320L966 1450M1100 1320L1114 1450',K,22)+ln('M980 1320L966 1450M1100 1320L1114 1450','#e23c3c',10);
 // mata de mango
 s+=p('M-250 1440Q-210 1000-250 560H-150Q-170 1000-120 1440z','#8a5138');[[-200,420,220],[-60,340,170],[-330,330,190],[-170,220,200],[30,240,120],[-20,440,110]].forEach(([x,y,q],i)=>s+=el(x,y,q,q*.78,i%2?'#3f9e5b':'#4fb768'));[[-60,470],[60,360],[-150,560],[-250,520]].forEach(([x,y])=>s+=el(x,y,24,34,'#ffb02e',K,5));
 s+=ln('M-900 160Q300 330 2000 120','#3b2a4a',6)+ln('M-900 110Q400 250 2000 70','#3b2a4a',5);
 // acera y calle
 s+=p('M-900 1430H2000V1530H-900z','#e8d6bd')+'<path d="M-900 1500H2000V1530H-900z" fill="#c4a98e"/>';for(let x=-800;x<2000;x+=230)s+=`<path d="M${x} 1432l-20 68" stroke="#c4a98e" stroke-width="6"/>`;
 s+='<rect x="-900" y="1530" width="2900" height="1500" fill="#857a96"/><path d="M-900 1530H2000V1546H-900z" fill="#5e5470"/>';
 [[120,1800,90],[700,1880,130],[1000,1740,70],[-200,1760,80],[380,1960,110]].forEach(([x,y,w])=>s+=`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="13" fill="#6f6483"/>`);return s}
const at=(o)=>{};const seedr=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const A=i=>L[i].a,B=i=>L[i].b,W=(i,s,k=0)=>{const x=L[i].c.map(c=>c[0]).join('').toLowerCase();let q=-1;for(let j=0;j<=k;j++)q=x.indexOf(s.toLowerCase(),q+1);if(q<0)throw Error('W '+i+' '+s);return L[i].c[q][1]};
const rms=t=>RMS[Math.min(NF-1,Math.max(0,Math.round(t*24)))];
const line=t=>L.find(l=>t>=l.a-.06&&t<l.b+.06), says=(q,t)=>{const l=line(t);return l&&l.q==q};
const laugh=t=>LAUGH.some(([a,b])=>t>=a&&t<b);
function talk(who,t,rest){const l=L.find(l=>l.q==who&&t>=l.a-.1&&t<l.b+.08);if(!l)return rest;let s=[0,0,0],n=0;
 for(let d=-.02;d<=.071;d+=.018){const q=t+.02+d;let v=null;for(const [c,a,b] of l.c)if(q>=a&&q<b){v=vis(c);break}const m=v?VI[v]:[rest[0],rest[1]*.5,rest[2]];s=s.map((z,i)=>z+m[i]);n++}
 s=s.map(z=>z/n);s[1]*=cl(.8+rms(t)*3.2,.8,1.6);return s}
// poses de mano que cambian cada `d` s con interpolación suave
function gest(t,P,d=.95,sd=0){const k=Math.floor(t/d),f=io((t/d-k)/.32),pick=j=>P[Math.floor(seedr(j+sd)*P.length)];const a=pick(k-1),b=pick(k);const u=f;return [mix(a[0],b[0],u)+3*Math.sin(t*5+sd),mix(a[1],b[1],u)-rms(t)*40+3*Math.sin(t*4+sd),u>.5?b[2]:a[2],b[3]]}
const go=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),u>.5?b[2]:a[2],u>.5?b[3]:a[3]];
// ---- objetos ----
const rosa=(x,y,s=1,r=0,mar=0)=>G(`translate(${x} ${y}) rotate(${r}) scale(${s})`,ln('M0 10Q-6 44 4 78',K,13)+ln('M0 10Q-6 44 4 78',mar?'#8a7a3c':'#3f9e5b',6)+p('M0 46Q24 28 34 42Q22 58 0 52z',mar?'#9a8a4c':'#4fb768',K,5)+p('M-30-8Q-34-36-10-38Q0-50 14-38Q36-34 30-8Q22 18 0 18T-30-8z',mar?'#8d4a55':'#f0325c',K,6)+ln('M-12-14Q0-30 13-16Q12 0 0 0Q-12-2-6-12Q0-18 5-11',mar?'#5e2c38':'#a8123c',5));
const cora=(x,y,s,c)=>G(`translate(${x} ${y}) scale(${s})`,p('M0 26Q-38 0-28-20Q-14-36 0-14Q14-36 28-20Q38 0 0 26z',c,K,6));
const movil=(front,scr='#7fe3ff')=>front?p('M-34-64Q-34-74-24-74H24Q34-74 34-64V54Q34 64 24 64H-24Q-34 64-34 54z','#1d1a2b')+`<rect x="-27" y="-62" width="54" height="112" rx="5" fill="${scr}"/>`:p('M-34-64Q-34-74-24-74H24Q34-74 34-64V54Q34 64 24 64H-24Q-34 64-34 54z','#26c4b4')+p('M-26-66h26q6 0 6 6v26q0 6-6 6h-26z','#1d8f84',K,4)+el(-13,-54,6,6,'#111',K,2)+el(-13,-38,6,6,'#111',K,2)+cora(8,18,.5,'#fff');
const pan=()=>p('M-44-70H40L48 60H-50z','#f3dfb4')+p('M-30-70Q-34-120-14-124Q2-120-2-70zM0-70Q0-134 22-136Q38-128 32-70z','#d9964a',K,6)+ln('M-24-104l14 8M8-116l16 8M8-96l16 8','#a8642a',5);
const libreta=()=>p('M-44-54H40V54H-44z','#c23b4b')+p('M-32-54H40V46H-32z','#fff',K,5)+ln('M-20-30H28M-20-10H28M-20 10H28M-20 30H10','#8f8aa8',5)+ln('M-44-40v80','#7d1f30',6);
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
 else s+=ln(`M${S}L${m}`,K,st.bw+32)+ln(`M${S}L${m}`,st.cam2||st.cam,st.bw+18);
 const k=h[2]||'puno',pr=h[3];let ob='';const R=pr?.r??0;
 if(pr){ob=G(`translate(${w[0]+(pr.x||0)} ${w[1]+(pr.y||-34)}) rotate(${R}) scale(${pr.s||1})`,pr.d)}
 return s+ob+G(`translate(${w}) rotate(${pr?R:ang}) scale(${d} 1)`,mano(pr?'puno':k,st.sk))}
function pierna(o,d,f){const st=o.st,H=[d*st.hip,700];const [e,w]=ik(H[0],H[1],f[0],f[1],152,152,d);
 if(st.falda){return ln(`M${H}L${e}L${w}`,K,54)+ln(`M${H}L${e}L${w}`,st.sk,40)+G(`translate(${w}) scale(${d} 1)`,st.pie())}
 const c=[mix(H[0],e[0],.95),mix(H[1],e[1],.95)];let s=ln(`M${H}L${e}L${w}`,K,st.lw+14)+ln(`M${H}L${e}L${w}`,st.corto?st.sk:st.pan,st.lw);
 if(st.corto)s+=ln(`M${H}L${c}`,K,st.lw+38)+ln(`M${H}L${c}`,st.pan,st.lw+24);else if(st.raya)s+=ln(`M${H[0]+d*14} ${H[1]}L${e[0]+d*14} ${e[1]}L${w[0]+d*14} ${w[1]}`,st.raya,7);
 return s+G(`translate(${w}) scale(${d} 1)`,st.pie())}
const tenis=()=>p('M-30-16H26L32 0Q70 6 72 34H-32z','#fff')+ln('M-32 30H72',K,16)+ln('M-30 28H70','#d7d3e2',7)+ln('M4-4l16-6M14 6l16-6','#26c4b4',6);
const chanc=(c)=>()=>p('M-30-10H26Q62 6 58 26H-32z',CKK.sk||'#a8683f')+ln('M-40 32H64',K,20)+ln('M-40 32H64',c,9)+ln('M-20 24Q14-22 42 22',K,20)+ln('M-20 24Q14-22 42 22',c,10);const CKK={};
const zap=(c)=>()=>p('M-30-12H26L32 4Q66 8 68 34H-32z',c);
// ---- personajes ----
const cab=(w,ch,jw,j,sk)=>p(`M${-w} 10Q${-w+2} ${ch-44+j*.6} ${-jw} ${ch-10+j}Q0 ${ch+12+j} ${jw} ${ch-10+j}Q${w-2} ${ch-44+j*.6} ${w} 10Q${w-8}-74 0-76T${-w} 10z`,sk);
const ST={
yompi:{sk:'#b0713f',sd:'#80491f',w:98,ch:204,jw:26,sw:112,bw:42,manga:.7,cam:'#c8f03c',hip:36,lw:50,pan:'#2c2a4a',raya:'#fff',pie:tenis,nr:0,
 torso:o=>p('M-60 236Q-124 246-128 320L-112 706Q0 736 112 706L128 320Q124 246 60 236Q0 268-60 236z','#c8f03c')+`<g>${p('M-124 440L-80 400L-40 450L0 400L40 450L80 400L122 440L120 500L80 462L40 512L0 462L-40 512L-80 462L-121 500z','#ff3d9a',K,5)}${p('M-118 560L-80 526L-40 572L0 526L40 572L80 526L116 560L115 590L80 560L40 606L0 560L-40 606L-80 560L-116 590z','#26c4b4',K,5)}</g>`+sh('M128 320L112 706Q80 718 62 722Q92 480 88 246Q124 256 128 320z',.16),
 cuello:o=>o.back?'':ln('M-48 256Q0 372 48 256',K,20)+ln('M-48 256Q0 372 48 256','#ffc93c',11)+p('M0 312l20 22-20 26-20-26z','#ffc93c',K,5),
 pelo:o=>p('M-102 36Q-112-30-92-60Q0-104 92-60Q112-30 102 36L92 2Q60-36 0-36T-92 2z','#2a1a1e')+ln('M66-20l26-16','#b0713f',7)+[-78,-52,-26,0,26,52,78].map((x,i)=>{const h=74-Math.abs(x)*.28,w=Math.sin((o.t||0)*9+i)*(o.wob||1.5);return G(`translate(${x} -56) rotate(${x*.24+8+w})`,p(`M-17 8V${-h}Q0 ${-h-18} 17 ${-h}V8z`,i%2?'#3a2430':'#2a1a1e',K,6)+p(`M-17 ${-h+20}V${-h}Q0 ${-h-18} 17 ${-h}V${-h+20}Q0 ${-h+28}-17 ${-h+20}z`,'#1fd1d1',K,5))}).join(''),
 barba:(o,x)=>ln(`M${x-10} ${o.m[1]>14?192+o.m[1]*.4:188}h20`,'#2a1a1e',9)+el(-108,100,9,9,'#ffc93c',K,4)+el(108,100,9,9,'#ffc93c',K,4)},
maikel:{sk:'#8f5a38',sd:'#643a20',w:106,ch:200,jw:52,sw:128,bw:50,manga:.42,cam:'#e8433f',hip:42,lw:56,pan:'#27408f',corto:1,pie:null,nr:1,
 torso:o=>p('M-64 234Q-140 246-144 330L-128 712Q0 744 128 712L144 330Q140 246 64 234Q0 300-64 234z','#e8433f')+ln('M-64 236Q0 304 64 236','#fff',10)+p('M-142 360L-106 350L-98 722L-128 712zM142 360L106 350L98 722L128 712z','#fff',K,5)+ln('M-82 420H82M-82 446H82','#ffc93c',10)+sh('M144 330L128 712Q100 722 78 726Q108 480 100 250Q140 260 144 330z',.16),
 pelo:o=>p('M-108 30Q-128-30-104-70Q-90-112-46-112Q0-134 46-112Q90-112 104-70Q128-30 108 30L96-6Q50-34 0-32T-96-6z','#241820')+ln('M-60-84q12-10 24 0M0-96q12-10 24 0M46-78q12-8 22 2M-86-46q10-8 20 0','#4a3440',5),
 barba:(o,x)=>p(`M-104 90Q-100 196-54 ${204+(o.j||0)}Q0 ${222+(o.j||0)} 54 ${204+(o.j||0)}Q100 196 104 90Q92 150 62 168Q30 ${184+(o.j||0)} 0 ${184+(o.j||0)}T-62 168Q-92 150-104 90z`,'#241820',K,4)},
carmen:{sk:'#c48a5c',sd:'#96603a',w:108,ch:198,jw:42,sw:120,bw:48,manga:.6,cam:'#a685e2',hip:44,lw:40,falda:1,pie:null,nr:1,
 torso:o=>p('M-60 240Q-130 250-132 340L-116 540H116L132 340Q130 250 60 240Q0 290-60 240z','#a685e2')+ln('M0 276V530','#7d5cbd',5)+[320,390,460].map(y=>el(0,y,6,6,'#fff',K,3)).join('')+p('M-116 530H116Q150 700 156 870Q0 906-156 870Q-150 700-116 530z','#2f7d86')+ln('M-40 560Q-60 720-62 876M44 560Q64 720 68 876','#1f5c64',6)+p('M-120 520H120V552H-120z','#6b3a2a')+sh('M116 540Q150 700 156 870Q120 884 90 888Q100 700 70 552z',.18),
 atras:o=>el(0,-104,58,46,'#3a2a34')+ln('M-30-112Q0-130 30-112','#8f8494',7),
 pelo:o=>p('M-112 60Q-128-60-50-86Q0-104 50-86Q128-60 112 60Q104 0 60-30Q20-46-10-52Q-90-20-112 60z','#3a2a34')+ln('M-8-54Q-60-40-88 10','#a79cae',9)+ln('M20-52Q66-40 92-2','#5e4a58',6),
 barba:(o,x)=>el(-112,128,15,15,'none',K,11)+el(-112,128,15,15,'none','#ffc93c',5)+el(112,128,15,15,'none',K,11)+el(112,128,15,15,'none','#ffc93c',5)+ln('M-70 128q-8 14 0 28M72 128q8 14 0 28','#96603a',5)},
vecino:{sk:'#a56b43',sd:'#774522',w:94,ch:214,jw:36,sw:118,bw:46,manga:.66,cam:'#bfe0f2',hip:38,lw:56,pan:'#b59a6a',pie:zap('#5e3a26'),nr:1,
 torso:o=>p('M-60 238Q-130 248-134 330Q-150 560-124 716Q0 744 124 716Q150 560 134 330Q130 248 60 238L0 300z','#bfe0f2')+ln('M0 300V730M-66 270V724M66 270V724','#7fb0cc',6)+[360,440,520,600].map(y=>el(0,y,6,6,'#fff',K,3)).join(''),
 pelo:o=>p('M-98 34Q-108 0-98-30L-82-10L-86 30zM98 34Q108 0 98-30L82-10L86 30z','#8f8a94')+p('M-92-14Q-100-104-40-116Q0-100 40-116Q100-104 92-14z','#f0dca8')+p('M-96-34H96V-10H-96z','#6b3a2a',K,5)+p('M-168-6Q0-50 168-6Q150 22 0 6T-168-6z','#f0dca8'),
 barba:(o,x)=>p(`M${x-46} 140Q${x-20} 104 ${x} 116Q${x+20} 104 ${x+46} 140Q${x+20} 134 ${x} 132Q${x-20} 134 ${x-46} 140z`,'#8f8a94',K,5)}
};
ST.maikel.pie=()=>p('M-30-10H26Q62 6 58 26H-32z',ST.maikel.sk)+ln('M-40 32H64',K,20)+ln('M-40 32H64','#ffc93c',9)+ln('M-20 24Q14-22 42 22',K,20)+ln('M-20 24Q14-22 42 22','#ffc93c',10);
ST.carmen.pie=()=>p('M-24-12H22Q54 4 52 26H-26z',ST.carmen.sk)+p('M-28 4Q10-12 54 14V36H-30z','#6b3a2a');
const cliente=(b,c,sk,hair)=>({...ST[b],sk,cam:c,cam2:c,torso:o=>p('M-60 236Q-132 246-136 330L-120 712Q0 744 120 712L136 330Q132 246 60 236Q0 280-60 236z',c)+sh('M136 330L120 712Q90 722 70 726Q100 480 96 250Q132 260 136 330z',.16),pelo:hair,barba:()=>''});
ST.c1=cliente('vecino','#f0884a','#7d4c30',o=>p('M-98 20Q-110-60-60-84Q0-104 60-84Q110-60 98 20Q60-30 0-30T-98 20z','#ddd8e0'));
ST.c2=cliente('maikel','#5a9e6b','#c08a5e',o=>p('M-110 14Q-116-90 0-94Q116-90 110 14Q60-24 0-24T-110 14z','#2f6fc0')+p('M-60-20Q0-52 120-14Q130 4 60 0Q0-14-60-20z','#2f6fc0'));
ST.c1.pie=zap('#33304a');ST.c2.pie=tenis;
// persona completa. origen = centro alto de la cara; pies en y≈1000
function persona(o){const st=o.st;o={m:[36,1,6],e:1,px:0,py:0,pr:14,lid:0,bi:0,bo:0,by:0,turn:0,tilt:0,lean:0,t:0,feet:[[-44,1000],[44,1000]],gl:0,...o};
 const j=o.m[1]>26?(o.m[1]-26)*.5:0;o.j=j;const T=o.turn*24,sk=st.sk;let leg=o.solo?'':pierna(o,-1,o.feet[0])+pierna(o,1,o.feet[1]);
 const br=Math.sin(o.t*2.4+(o.ph||0))*3;let f='';
 f+=el(-st.w-2-T*.25,72,19-o.turn*6,28,sk)+el(st.w+2-T*.25,72,19+o.turn*6,28,sk)+cab(st.w,st.ch,st.jw,j,sk);
 if(!o.back){f+=sh(`M${st.w-34} -30Q${st.w-20} 120 24 ${st.ch+2+j}Q${st.w-4} ${st.ch-36} ${st.w} 10z`,.15);
  if(st.nr&&st.w==106)f+=st.barba(o,T);
  f+=el(-62+T,128,20,13,'#e0533f','none',0,'opacity=".28"')+el(62+T,128,20,13,'#e0533f','none',0,'opacity=".28"');
  const ey=58,dx=42;
  if(o.feliz)f+=[-1,1].map(s=>ln(`M${s*dx+T-30} ${ey+10}Q${s*dx+T} ${ey-34} ${s*dx+T+30} ${ey+10}`,K,11)).join('');
  else f+=[-1,1].map(s=>eye(s*dx+T,ey,{e:o.e*(s<0?o.eL||1:1),px:o.px+T*.3,py:o.py,pr:o.pr,lid:Math.max(o.lid,blink(o.t,o.ph||0)),skin:sk,rx:32-Math.max(0,s*o.turn)*5,ry:36})).join('');
  if(st===ST.carmen&&!o.feliz)f+=[-1,1].map(s=>ln(`M${s*(dx+30)+T} ${ey-12}l${s*12}-10`,K,6)).join('');
  f+=ln(`M${-78+T} ${8+o.by+o.bo}Q${-48+T} ${-12+o.by} ${-14+T} ${4+o.by+o.bi}`,K,13)+ln(`M${14+T} ${4+o.by+o.bi+(o.bR||0)}Q${48+T} ${-12+o.by+(o.bR||0)*1.6} ${78+T} ${8+o.by+o.bo+(o.bR||0)}`,K,13);
  f+=st.nr?p(`M${T*1.4-17} 108Q${T*1.4} 78 ${T*1.4+17} 108Q${T*1.4+20} 122 ${T*1.4} 122T${T*1.4-17} 108z`,sk,K,6):ln(`M${T*1.4-9} 100q9 15 21 2`,st.sd,8);
  f+=mouth(T*1.1,st===ST.vecino?158:150,[o.m[0]*.94,o.m[1]*.86,o.m[2]],{gold:st===ST.yompi});
  if(st.w!=106)f+=st.barba(o,T);
  if(o.sudor)for(let i=0;i<3;i++){const u=(o.t*1.3+i*.33)%1,d=i%2?1:-1;f+=p(`M${d*(st.w+8+u*50)} ${-10-60*Math.sin(u*2.6)-13}q-12 18 0 25q12-7 0-25z`,'#8fe3ff',K,4,`opacity="${1-u*u}"`)}
  if(o.lagrima)f+=p(`M${-52+T} ${98+o.lagrima*70}q-14 22 0 31q14-9 0-31z`,'#8fe3ff',K,4)}
 
 f+=st.pelo(o);if(o.back)f+=p(`M${-st.w+2} -34Q${-st.w-4} 120-52 172Q0 184 52 172Q${st.w+4} 120 ${st.w-2} -34Q0-60 ${-st.w+2} -34z`,'#2a1a1e',K,5);
 if(st===ST.yompi&&!o.back){const y=mix(-30,58,o.gl),T2=T*mix(.5,1,o.gl);f+=ln(`M${-st.w} ${y-6}L${-84+T2} ${y-10}M${st.w} ${y-6}L${84+T2} ${y-10}`,K,9)+p(`M${-88+T2} ${y-26}H${-6+T2}Q${-6+T2} ${y+26} ${-46+T2} ${y+28}Q${-86+T2} ${y+26} ${-88+T2} ${y-26}zM${6+T2} ${y-26}H${88+T2}Q${86+T2} ${y+26} ${46+T2} ${y+28}Q${6+T2} ${y+26} ${6+T2} ${y-26}z`,'#1f1830')+ln(`M${-8+T2} ${y-18}h16`,K,8)+ln(`M${-72+T2} ${y-12}l22 24M${22+T2} ${y-12}l22 24`,'#8f7cd0',7)}
 const up=(st.atras?G(`rotate(${o.tilt} 0 200)`,st.atras(o)):'')+st.torso(o)+p('M-32 184h64v66q-32 28-64 0z',st.sd)+st.cuello?.(o)+G(`translate(0 ${-rms(o.t)*(o.habla?26:0)}) rotate(${o.tilt} 0 200)`,f);
 const arms=(o.hl?brazo(o,-1,o.hl):'')+(o.hr?brazo(o,1,o.hr):'');
 return leg+G(`translate(0 ${br+(o.dy||0)}) rotate(${o.lean} 0 690) scale(1 ${o.sq||1})`,(o.brazosAtras?arms+up:up+arms)).replace(/undefined/g,'')}
const poner=(o,x,y,s=.95)=>G(`translate(${x} ${y}) scale(${s})`,`<ellipse cx="0" cy="1036" rx="150" ry="18" fill="#3a0f4a" opacity="${o.solo?0:.28}"/>`+persona(o));
// caminata frontal: devuelve pies y rebote
const paso=(t,on=1,v=8.7)=>{const a=Math.sin(t*v),b=Math.sin(t*v+Math.PI);return {feet:[[-40,1000-Math.max(0,a)*64*on],[40,1000-Math.max(0,b)*64*on]],dy:-Math.abs(Math.cos(t*v))*14*on,lean:a*2.2*on}};
