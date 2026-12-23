// OUT=carpeta node render.js            -> todos los cuadros;  node render.js 0,20,60 -> solo esos;  node render.js 100-600
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const a=process.argv[2];const NF=+fs.readFileSync(__dirname+'/tiempos.js','utf8').match(/NF=(\d+)/)[1];
let F=[...Array(NF).keys()];if(a&&a.includes('-')){const [x,y]=a.split('-').map(Number);F=F.slice(x,y)}else if(a)F=a.split(',').map(Number);
const out=process.env.OUT||__dirname+'/cuadros';fs.mkdirSync(out,{recursive:true});const b=await chromium.launch();let k=0,bad=new Set();
await Promise.all([0,1,2,3].map(async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log(e.message));await p.goto('file://'+__dirname+'/episodio.html');
while(k<F.length){const i=F[k++];try{const u=await p.evaluate(i=>{draw(i);return /NaN|undefined/.test(document.getElementById('r').innerHTML)},i);if(u)bad.add(i)}catch(e){console.log(i,e.message.slice(0,300));process.exit(1)}await p.screenshot({path:`${out}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:95})}}));await b.close();if(bad.size)console.log('NaN en',[...bad].slice(0,20))})()
