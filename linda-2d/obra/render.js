// node render.js SALIDA 'a-b/paso' | 'n,n,n' [escala]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const [,,out,arg,e='1']=process.argv,ty={'.js':'text/javascript','.html':'text/html','.json':'application/json','.ttf':'font/ttf','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(er,b)=>{if(er){r.statusCode=404;return r.end()}r.setHeader('content-type',ty[path.extname(f)]||'application/octet-stream');r.end(b)})}).listen(0,'127.0.0.1');await new Promise(r=>s.on('listening',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',String(e.message||e.name||e),String(e.stack).slice(0,500)));p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,300)));
await p.goto(`http://127.0.0.1:${s.address().port}/index.html`);await p.waitForFunction('window.listoYa',null,{timeout:60000});
let L=arg.includes('-')?(()=>{const [r,k='1']=arg.split('/'),[a,c]=r.split('-').map(Number);return Array.from({length:Math.floor((c-a)/k)+1},(_,i)=>a+i*k)})():arg.split(",").filter(q=>q).map(Number);const t=Date.now();
for(const n of L){const f=`${out}/${String(n).padStart(4,'0')}.jpg`;if(fs.existsSync(f))continue;fs.writeFileSync(f+'.t',Buffer.from((await p.evaluate(n=>window.cuadro(n),n)).split(',')[1],'base64'));fs.renameSync(f+'.t',f)}
console.log('ms/cuadro',(Date.now()-t)/L.length);await b.close();s.close()})();
