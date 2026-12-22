#!/usr/bin/env node
// node motor/render.js <carpeta episodio> [--fps 30] [--procesos 4] [--tiempos tiempos.json] [--audio mezcla.wav] [--salida x.mp4]
//   --fotos 1.5,20,...  guarda fotogramas sueltos en vez de renderizar      --desde/--hasta  renderiza un tramo
const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const dir = path.resolve(process.argv[2]), M = __dirname, fps = +arg('fps', 30), N = +arg('procesos', 4), tmp = arg('tmp', path.join(dir, '.tmp'));
const ep = JSON.parse(fs.readFileSync(dir + '/episodio.json')), ti = JSON.parse(fs.readFileSync(path.join(dir, arg('tiempos', 'tiempos.json')))), ve = JSON.parse(fs.readFileSync(M + '/../plantillas/vestuario.json'));
async function pagina() {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.error('ERROR', e.message); process.exitCode = 1; });
  const css = [400, 500, 700, 800, 900].map(w => `@font-face{font-family:Figtree;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${M}/fuentes/figtree-latin-${w}-normal.woff2`, 'base64')})}`).join('');
  await p.setContent(`<style>${css}body{margin:0}</style><canvas id=c width=1080 height=1920></canvas>`); await p.evaluate(() => Promise.all([400, 500, 700, 800, 900].map(w => document.fonts.load(w + ' 20px Figtree'))));
  for (const f of ['personajes', 'fondos', 'escenas']) await p.addScriptTag({ path: `${M}/${f}.js` });
  const logo = path.join(M, '../marca/logo.png'); if (fs.existsSync(logo)) await p.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); window.MARCA = i; }, 'data:image/png;base64,' + fs.readFileSync(logo, 'base64'));
  const total = await p.evaluate(([e, t, v]) => { window.g = document.getElementById('c').getContext('2d', { willReadFrequently: true }); return Motor.cargar(e, t, v); }, [ep, ti, ve]);
  const foto = t => p.evaluate(t => { Motor.cuadro(g, t); return document.getElementById('c').toDataURL('image/jpeg', .95).slice(23); }, t).then(s => Buffer.from(s, 'base64')); return { b, p, total, foto };
}
(async () => {
  fs.mkdirSync(tmp, { recursive: true }); const uno = await pagina();
  fs.writeFileSync(dir + '/sonidos.json', JSON.stringify(await uno.p.evaluate(() => Motor.sonidos())));
  if (arg('fotos')) { let ts = arg('fotos'); ts = ts === 'escenas' ? await uno.p.evaluate(() => Motor.escenas().map(s => s.b - .12)) : ts.split(',').map(Number); let i = 0; for (const t of ts) fs.writeFileSync(`${tmp}/f${String(i++).padStart(3, '0')}.jpg`, await uno.foto(t)); await uno.b.close(); return; }
  if (arg('solo-sonidos')) { await uno.b.close(); return; }
  const a = +arg('desde', 0), z = +arg('hasta', uno.total), F0 = Math.round(a * fps), F1 = Math.round(z * fps); await uno.b.close(); let hechos = 0; const t0 = Date.now(), partes = [];
  await Promise.all([...Array(N)].map(async (_, k) => { const i0 = F0 + Math.floor((F1 - F0) * k / N), i1 = F0 + Math.floor((F1 - F0) * (k + 1) / N), sal = `${tmp}/parte${k}.mp4`; partes[k] = sal; const q = await pagina();
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-threads', '1', sal], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = i0; i < i1; i++) { const im = await q.foto(i / fps); if (!ff.stdin.write(im)) await new Promise(r => ff.stdin.once('drain', r)); if (++hechos % 300 === 0) console.log(hechos, '/', F1 - F0, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } ff.stdin.end(); await new Promise(r => ff.on('close', r)); await q.b.close(); }));
  fs.writeFileSync(tmp + '/lista.txt', partes.map(p => `file '${p}'`).join('\n')); const au = arg('audio');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', tmp + '/lista.txt', ...(au ? ['-i', au, '-c:a', 'aac', '-b:a', '192k'] : []), '-c:v', 'copy', '-movflags', '+faststart', '-shortest', arg('salida', dir + '/video.mp4')]); console.log('listo', ((Date.now() - t0) / 1000).toFixed(0) + 's');
})();
