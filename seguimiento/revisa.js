const fs = require('fs');
const http = require('http');
const path = require('path');

const ayuda = `Uso: node revisa.js [opciones]
  --dir <carpeta>     sirve la carpeta y abre index.html (defecto: .)
  --url <url>         abre esta URL en vez de servir --dir
  --desde <n>         primer fotograma (defecto: 1)
  --hasta <n>         último fotograma (defecto: el de los datos)
  --ancho <px>        ancho de salida para los límites (defecto: 1080)
  --alto <px>         alto de salida para los límites (defecto: 1920)
  --json <ruta>       escribe el informe también como JSON
  --help              muestra esta ayuda`;
const args = process.argv.slice(2);
const opt = { dir: '.', desde: 1, ancho: 1080, alto: 1920 };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--help' || a === '-h') { console.log(ayuda); process.exit(0); }
  else if (a === '--dir') opt.dir = args[++i];
  else if (a === '--url') opt.url = args[++i];
  else if (a === '--desde') opt.desde = +args[++i];
  else if (a === '--hasta') opt.hasta = +args[++i];
  else if (a === '--ancho') opt.ancho = +args[++i];
  else if (a === '--alto') opt.alto = +args[++i];
  else if (a === '--json') opt.json = args[++i];
  else { console.error('opción no reconocida: ' + a); console.error(ayuda); process.exit(2); }
}

const tipos = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
async function main() {
  let servidor = null, url = opt.url;
  if (!url) {
    const raiz = path.resolve(opt.dir);
    servidor = http.createServer((q, r) => {
      const ruta = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
      if (!ruta.startsWith(raiz)) { r.statusCode = 403; r.end(); return; }
      fs.readFile(ruta, (e, b) => {
        if (e) { r.statusCode = 404; r.end(); return; }
        r.setHeader('content-type', tipos[path.extname(ruta)] || 'application/octet-stream');
        r.end(b);
      });
    }).listen(0);
    await new Promise(r => servidor.on('listening', r));
    url = `http://127.0.0.1:${servidor.address().port}/index.html`;
  }
  let chromium;
  try { ({ chromium } = require('playwright')); }
  catch (e) { console.error('falta playwright: npm install playwright && npx playwright install chromium'); process.exit(1); }
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  pagina.on('pageerror', e => console.log('ERR', e.message));
  await pagina.goto(url);
  await pagina.waitForFunction('window.listoYa || (window.Seguimiento && window.Seguimiento.listo())');
  const hasta = opt.hasta || await pagina.evaluate(() => {
    const d = window.Seguimiento && window.Seguimiento.datos();
    return d ? (d.fotogramas || d.c.length - 1) : 0;
  });
  const R = await pagina.evaluate(([desde, hasta]) => {
    const f = window.Seguimiento ? n => window.Seguimiento.revisa(n) : window.revisa;
    const salida = [];
    for (let n = desde; n <= hasta; n++) salida.push(f(n));
    return salida;
  }, [opt.desde, hasta]);
  const M = {};
  const pon = (k, n) => { (M[k] = M[k] || []).push(n); };
  R.forEach((o, i) => {
    const n = opt.desde + i;
    for (const q in o) {
      const [x, y, r, Y, pie, habla, mov] = o[q];
      const fuera = x - r * .8 < 0 || x + r * .8 > opt.ancho || y - r * 1.1 < 0;
      const lejos = x + r < 0 || x - r > opt.ancho;
      if (fuera && !lejos) pon(q + (habla ? ' HABLA' : '') + ' cabeza cortada', n);
      if (lejos && habla) pon(q + ' HABLA fuera', n);
      if (pie > opt.alto && !lejos) pon(q + ' pies fuera', n);
      for (const w in o) if (w !== q && o[w][3] > Y) {
        const d = Math.hypot(o[w][0] - x, o[w][1] - y);
        if (d < (r + o[w][2]) * .62) pon(q + (habla ? ' HABLA' : '') + ' tapado por ' + w, n);
      }
    }
  });
  const informe = {};
  for (const k in M) {
    const g = [];
    for (const n of M[k]) { const u = g[g.length - 1]; if (u && n - u[1] < 4) u[1] = n; else g.push([n, n]); }
    informe[k] = g;
    console.log(k, g.map(a => a.join('-')).join(' '));
  }
  if (!Object.keys(M).length) console.log('sin avisos');
  if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(informe, null, 2));
  await navegador.close();
  if (servidor) servidor.close();
}
main().catch(e => { console.error(e.message); process.exit(1); });
