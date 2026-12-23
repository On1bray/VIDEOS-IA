// node render.js            -> cuadros/*.jpg (240) ;  node render.js 0,20,60 -> solo esos
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const L=process.argv[2]?process.argv[2].split(',').map(Number):[...Array(240).keys()];
const out=process.env.OUT||__dirname+'/cuadros';fs.mkdirSync(out,{recursive:true});const b=await chromium.launch();let k=0;
await Promise.all([0,1,2,3].map(async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log(e.message));await p.goto('file://'+__dirname+'/escena1.html');
while(k<L.length){const i=L[k++];await p.evaluate(i=>draw(i),i);await p.screenshot({path:`${out}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:96})}}));await b.close()})()
