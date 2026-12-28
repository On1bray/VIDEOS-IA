#!/usr/bin/env node
// Uso: node animacion2d/render.js carpeta [--audio a.wav] [--salida v.mp4] [--fotos 1,2.5] [--desde s --hasta s] [--procesos 4] [--escala 1]
// La carpeta trae escenas.json {"guiones":[...],"fps":30,"duracion":s}; los guiones definen window.VIDEO.cuadro(g, t).
const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const dir = path.resolve(process.argv[2]), cfg = JSON.parse(fs.readFileSync(dir + '/escenas.json')), fps = cfg.fps || 30, NP = +arg('procesos', 4), esc = +arg('escala', 1), tmp = arg('tmp', dir + '/.tmp');
const W = Math.round(1080 * esc), H = Math.round(1920 * esc);
async function pagina() {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 400, height: 400 } });
  p.on('pageerror', e => { console.error('ERROR', e.stack); process.exitCode = 1; }); p.on('console', m => console.log('·', m.text()));
  await p.setContent(`<canvas id=c width=${W} height=${H}></canvas>`);
  for (const f of ['nucleo', 'personaje', 'luces']) await p.addScriptTag({ path: `${__dirname}/${f}.js` });
  if (cfg.datos) await p.evaluate(d => { window.DATOS = d; }, JSON.parse(fs.readFileSync(path.join(dir, cfg.datos))));
  for (const f of cfg.guiones) await p.addScriptTag({ path: path.join(dir, f) });
  await p.evaluate(e => { window.g = document.getElementById('c').getContext('2d', { willReadFrequently: true, alpha: false }); g.scale(e, e); }, esc);
  const foto = t => p.evaluate(t => { g.save(); VIDEO.cuadro(g, t); g.restore(); return document.getElementById('c').toDataURL('image/jpeg', .96).slice(23); }, t).then(s => Buffer.from(s, 'base64'));
  return { b, foto };
}
(async () => {
  fs.mkdirSync(tmp, { recursive: true }); const t0 = Date.now();
  if (arg('fotos')) { const ts = arg('fotos').split(',').map(Number); await Promise.all([...Array(Math.min(NP, ts.length))].map(async (_, k) => { const q = await pagina(); for (let i = k; i < ts.length; i += NP) fs.writeFileSync(`${tmp}/f${String(i).padStart(3, '0')}.jpg`, await q.foto(ts[i])); await q.b.close(); })); console.log('fotos', ((Date.now() - t0) / 1000).toFixed(1) + 's'); return; }
  // Bloques cortos repartidos entre procesos para equilibrar la carga
  const F0 = Math.round(+arg('desde', 0) * fps), F1 = Math.round(+arg('hasta', cfg.duracion) * fps), B = 120, bl = []; for (let i = F0; i < F1; i += B) bl.push([i, Math.min(F1, i + B)]);
  let sig = 0; await Promise.all([...Array(NP)].map(async () => { const q = await pagina(); while (sig < bl.length) { const k = sig++, [a, z] = bl[k];
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', fps, '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-crf', '19', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '1', `${tmp}/p${String(k).padStart(3, '0')}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = a; i < z; i++) if (!ff.stdin.write(await q.foto(i / fps))) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); } await q.b.close(); }));
  fs.writeFileSync(tmp + '/lista.txt', bl.map((_, k) => `file 'p${String(k).padStart(3, '0')}.mp4'`).join('\n')); const au = arg('audio');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', tmp + '/lista.txt', ...(au ? ['-i', au, '-c:a', 'aac', '-b:a', '256k'] : []), '-c:v', 'copy', '-movflags', '+faststart', arg('salida', dir + '/video.mp4')]);
  console.log('listo', F1 - F0, 'cuadros', ((Date.now() - t0) / 1000).toFixed(0) + 's');
})();
