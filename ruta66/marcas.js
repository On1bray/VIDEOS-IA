// exporta los tiempos de cada acción para que audio.py los use
const {chromium}=require("playwright"),fs=require("fs");(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto("file://"+__dirname+"/index.html");fs.writeFileSync(__dirname+"/marcas.json",JSON.stringify(await p.evaluate(()=>({...T,T5}))));await b.close()})()
