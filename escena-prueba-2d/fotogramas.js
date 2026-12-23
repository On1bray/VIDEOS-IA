const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
await Promise.all([1,2,3,4].map(async i=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log(i,e.message));
await p.goto('file://'+__dirname+'/escena.html#'+i);await p.evaluate(()=>document.fonts.load('100px P').then(()=>document.fonts.ready));await p.waitForTimeout(200);await p.screenshot({path:__dirname+`/fotograma-${i}.png`})}));await b.close()})()
