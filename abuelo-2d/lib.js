// Pinceles: relleno plano + tinta. Coordenadas = pixeles del original x2 (1464x1436).
const INK='#1b1320';
let x; const usa=c=>{x=c};
const P=(d,f,s=INK,w=4)=>{const p=typeof d==='string'?new Path2D(d):d;if(f){x.fillStyle=f;x.fill(p)}if(s&&w){x.strokeStyle=s;x.lineWidth=w;x.lineJoin='round';x.lineCap='round';x.stroke(p)}};
const PO=(a,f,s=INK,w=4,cerr=true)=>{const p=new Path2D();a.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));if(cerr)p.closePath();P(p,f,s,w)};
const R=(X,Y,W,H,f,s=INK,w=4,r=0)=>{const p=new Path2D();p.roundRect(X,Y,W,H,r);P(p,f,s,w)};
const EL=(X,Y,a,b,f,s=INK,w=4,g=0)=>{const p=new Path2D();p.ellipse(X,Y,Math.abs(a),Math.abs(b),g,0,7);P(p,f,s,w)};
const L=(a,s=INK,w=4)=>PO(a,null,s,w,false);
const TX=(t,X,Y,z,f,s=null,w=0,g=0,fu='Lilita',al='center',sx=1)=>{x.save();x.translate(X,Y);x.rotate(g);x.scale(sx,1);x.font=fu.includes('0px')?fu.replace('0px',z+'px'):`${z}px ${fu}`;x.textAlign=al;x.textBaseline='middle';x.lineJoin='round';if(s){x.strokeStyle=s;x.lineWidth=w;x.strokeText(t,0,0)}x.fillStyle=f;x.fillText(t,0,0);x.restore()};
const semilla=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// curva suave cerrada/abierta por puntos
const curva=(a,cerr=true,k=.5)=>{const p=new Path2D(),n=a.length,g=i=>cerr?a[(i+n)%n]:a[Math.min(n-1,Math.max(0,i))];p.moveTo(...a[0]);for(let i=0;i<(cerr?n:n-1);i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2),q=k/3;p.bezierCurveTo(p1[0]+(p2[0]-p0[0])*q,p1[1]+(p2[1]-p0[1])*q,p2[0]-(p3[0]-p1[0])*q,p2[1]-(p3[1]-p1[1])*q,p2[0],p2[1])}if(cerr)p.closePath();return p};
const C=(a,f,s=INK,w=4,cerr=true,k=.55)=>P(curva(a,cerr,k),f,s,w);
const degr=(X0,Y0,X1,Y1,...c)=>{const g=x.createLinearGradient(X0,Y0,X1,Y1);c.forEach((q,i)=>g.addColorStop(i/(c.length-1),q));return g};
const recorta=(p,f)=>{x.save();x.clip(p);f();x.restore()};
