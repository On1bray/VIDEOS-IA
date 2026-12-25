const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),D=__dirname;
(async()=>{const s=http.createServer((q,r)=>fs.readFile(D+q.url,(e,b)=>{r.setHeader('content-type',q.url.endsWith('.js')?'text/javascript':q.url.endsWith('.html')?'text/html':'application/octet-stream');r.end(b)})).listen(0);await new Promise(r=>s.on('listening',r));
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://127.0.0.1:${s.address().port}/index.html`);await p.waitForFunction('window.listoYa');
const R=await p.evaluate(()=>Array.from({length:2860},(_,i)=>window.revisa(i+1)));const M={};const pon=(k,n)=>{(M[k]=M[k]||[]).push(n)};
R.forEach((o,i)=>{const n=i+1;for(const q in o){const[x,y,r,Y,pie,h,mov]=o[q];const fuera=x-r*.8<0||x+r*.8>1080||y-r*1.1<0;const lejos=x+r<0||x-r>1080;if(fuera&&!lejos)pon(q+(h?' HABLA':'')+' cabeza cortada',n);if(lejos&&h)pon(q+' HABLA fuera',n);if(pie>1920&&!lejos)pon(q+' pies fuera',n);
 for(const w in o)if(w!=q&&o[w][3]>Y){const d=Math.hypot(o[w][0]-x,o[w][1]-y);if(d<(r+o[w][2])*.62)pon(q+(h?' HABLA':'')+' tapado por '+w,n)}}
 for(const q of'PSLN'){}});
for(const k in M){const v=M[k],g=[];for(const n of v){const u=g[g.length-1];if(u&&n-u[1]<4)u[1]=n;else g.push([n,n])}console.log(k,g.map(a=>a.join('-')).join(' '))}
await b.close();s.close()})()
