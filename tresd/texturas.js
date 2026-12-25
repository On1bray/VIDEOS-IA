import { texturaCanvas, aleatorioSemilla, TINTA } from './base.js';
export { aleatorioSemilla };
export const trazoCanvas = (x, d, relleno, borde, ancho) => { const p = new Path2D(d); if (relleno) { x.fillStyle = relleno; x.fill(p); } if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.stroke(p); } };
export const poligonoCanvas = (x, puntos, relleno, borde, ancho, abierto) => {
  x.beginPath();
  puntos.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p));
  if (!abierto) x.closePath();
  if (relleno) { x.fillStyle = relleno; x.fill(); }
  if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.stroke(); }
};
export const elipseCanvas = (x, a, b, c, d, relleno, borde, ancho, rotacion = 0) => {
  x.beginPath(); x.ellipse(a, b, c, d, rotacion, 0, 7);
  if (relleno) { x.fillStyle = relleno; x.fill(); }
  if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.stroke(); }
};
export const rectCanvas = (x, a, b, c, d, r, relleno, borde, ancho) => {
  x.beginPath(); x.roundRect(a, b, c, d, r);
  if (relleno) { x.fillStyle = relleno; x.fill(); }
  if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.stroke(); }
};
export const textoCanvas2 = (x, s, a, b, tamano, relleno, borde, ancho, familia = 'sans-serif', alineacion = 'center') => {
  x.font = `${tamano}px ${familia}`; x.textAlign = alineacion; x.textBaseline = 'alphabetic';
  if (borde) { x.strokeStyle = borde; x.lineWidth = ancho; x.strokeText(s, a, b); }
  x.fillStyle = relleno; x.fillText(s, a, b);
};
export const escalaMetros = (escala, x0, alto) => x => { x.translate(-x0 * escala, alto); x.scale(escala, -escala); };
export const ayudantes = { trazoCanvas, poligonoCanvas, elipseCanvas, rectCanvas, textoCanvas2, tinta: TINTA };
export function vehiculoCanvas(x, a, b, escala, color, alto = 1) {
  x.save(); x.translate(a, b); x.scale(escala, escala);
  trazoCanvas(x, alto ? 'M-150 40Q-165 0-120-10L-70-22L-30-70Q-20-80 0-80H90Q115-80 125-55L140-15Q160 0 155 40z' : 'M-160 40Q-170 5-120 0L-70-8L-25-48Q-15-56 0-56H50Q65-56 80-42L115-8Q160 0 160 40z', color, '#1c1830', 7);
  trazoCanvas(x, alto ? 'M-58-22L-22-62H28V-22zM40-22V-62H88L108-22z' : 'M-55-8L-15-44H20V-8zM30-8V-44H50L85-8z', '#20283f', '#1c1830', 4);
  trazoCanvas(x, 'M-150 12L-118 6L-112 18L-150 24z', '#fff8d8', '#1c1830', 4);
  trazoCanvas(x, 'M-140 30H145', 0, 'rgba(20,16,40,.45)', 5);
  for (const q of [-92, 92]) {
    elipseCanvas(x, q, 42, 33, 33, '#1d1a26', '#0f0d16', 5);
    elipseCanvas(x, q, 42, 19, 19, '#d7dbe4', '#1c1830', 4);
    for (let i = 0; i < 5; i++) { const t = i * 1.257; trazoCanvas(x, `M${q} 42L${q + 17 * Math.cos(t)} ${42 + 17 * Math.sin(t)}`, 0, '#555a6b', 5); }
  }
  x.restore();
}
export function fondoDegradado(x, w, h, colores = ['#0c7fc2', '#1693d4', '#0a6cb0'], lineas = 'rgba(120,215,245,.45)') {
  const g = x.createLinearGradient(0, 0, 0, h);
  colores.forEach((c, i) => g.addColorStop(i / (colores.length - 1), c));
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = lineas; x.lineWidth = 10;
  for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, h * (.15 + i * .16)); x.bezierCurveTo(w * .3, h * (i * .16 - .2), w * .6, h * (.5 + i * .16), w, h * (i * .16)); x.stroke(); }
}
export const letrero = ({ lineas = [], ancho = 4096, alto = 1024, fondo = undefined, vehiculos = [], familia = 'sans-serif' } = {}) => texturaCanvas(ancho, alto, (x, w, h) => {
  fondoDegradado(x, w, h, fondo);
  lineas.forEach((l, i) => textoCanvas2(x, l.texto, l.x ?? w / 2, l.y ?? h * (.3 + i * .3), l.tamano || 200, l.color || '#fff', l.borde, l.anchoBorde || 16, familia));
  vehiculos.forEach(vh => vehiculoCanvas(x, vh.x, vh.y, vh.escala || 1, vh.color || '#e6e9ee', vh.alto));
  trazoCanvas(x, `M12 12H${w - 12}V${h - 12}H12z`, 0, '#123a66', 24);
});
export const bloquesCanvas = (x, w, h, color, linea, bw = 150, bh = 75) => {
  x.fillStyle = color; x.fillRect(0, 0, w, h);
  x.strokeStyle = linea; x.lineWidth = 5;
  for (let j = 0; j * bh < h; j++) {
    x.beginPath(); x.moveTo(0, j * bh); x.lineTo(w, j * bh); x.stroke();
    for (let i = 0; i * bw < w + bw; i++) { const a = i * bw + (j % 2) * bw / 2; x.beginPath(); x.moveTo(a, j * bh); x.lineTo(a, j * bh + bh); x.stroke(); }
  }
};
export const muro = ({ ancho = 4096, alto = 1024, color = '#1d5a96', linea = '#184e85', lineas = [], familia = 'sans-serif', semilla = 3 } = {}) => texturaCanvas(ancho, alto, (x, w, h) => {
  bloquesCanvas(x, w, h, color, linea);
  const g = aleatorioSemilla(semilla);
  for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(12,48,92,.35)'; x.beginPath(); x.ellipse(g() * w, h - g() * 200, 60 + g() * 200, 30 + g() * 70, 0, 0, 7); x.fill(); }
  lineas.forEach((l, i) => textoCanvas2(x, l.texto, l.x ?? w / 2, l.y ?? h * (.4 + i * .3), l.tamano || 240, l.color || '#fff', l.borde, l.anchoBorde || 20, familia));
});
export const edificio = ({ ancho = 2048, alto = 2048, color = '#a8674f', ventanas = [], semilla = 8 } = {}) => texturaCanvas(ancho, alto, (x, w, h) => {
  x.fillStyle = color; x.fillRect(0, 0, w, h);
  const g = aleatorioSemilla(semilla);
  for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${i % 2 ? '140,80,60' : '190,125,100'},.25)`; x.fillRect(g() * w, g() * h, 80 + g() * 300, 20 + g() * 60); }
  x.strokeStyle = '#7d4637'; x.lineWidth = 9;
  for (const y of [500, 1080, 1660]) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
  const lista = ventanas.length ? ventanas : [160, 760, 1010, 1620, 1830].flatMap(a => [180, 760, 1340].map(b => [a, b]));
  for (const [a, b] of lista) {
    rectCanvas(x, a, b, 190, 210, 8, '#4c6078', TINTA, 12);
    x.fillStyle = '#89a0b4';
    for (let i = 0; i < 5; i++) x.fillRect(a + 12, b + 16 + i * 38, 166, 16);
  }
});
export const fachadas = ({ ancho = 4096, alto = 1024, casas = [], familia = 'sans-serif' } = {}) => texturaCanvas(ancho, alto, (x, w, h) => {
  x.clearRect(0, 0, w, h);
  const ventana = (a, b, s = 1) => { rectCanvas(x, a, b, 100 * s, 120 * s, 4, '#3a4a63', TINTA, 8); trazoCanvas(x, `M${a + 50 * s} ${b}v${120 * s}M${a} ${b + 60 * s}h${100 * s}`, 0, '#8ba0b6', 6); };
  casas.forEach(casa => {
    x.fillStyle = casa.color || '#b98a6a';
    x.fillRect(casa.x || 0, casa.y || 0, casa.ancho || 900, casa.alto || h);
    trazoCanvas(x, `M${casa.x || 0} ${casa.y || 0}h${casa.ancho || 900}v${casa.alto || h}h${-(casa.ancho || 900)}z`, 0, TINTA, 9);
    (casa.ventanas || []).forEach(([a, b, s]) => ventana(a, b, s));
    if (casa.letrero) textoCanvas2(x, casa.letrero, (casa.x || 0) + (casa.ancho || 900) / 2, casa.letreroY || 300, casa.letreroTamano || 120, casa.letreroColor || '#fff', casa.letreroBorde, 14, familia);
    if (casa.puerta) rectCanvas(x, casa.puerta[0], casa.puerta[1], casa.puerta[2], casa.puerta[3], 0, casa.puertaColor || '#5a4a4a', TINTA, 9);
  });
});
export const cielo = ({ ancho = 4096, alto = 2048, colores = ['#2a78d6', '#4f9fe8', '#a5d5f6'], nubes = 34, semilla = 21 } = {}) => texturaCanvas(ancho, alto, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h * .55);
  colores.forEach((c, i) => g.addColorStop(i / (colores.length - 1), c));
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = aleatorioSemilla(semilla);
  for (let i = 0; i < nubes; i++) {
    const a = r() * w, b = h * (.30 + r() * .17), s = .35 + r() * .75, n = 6 + r() * 5 | 0, B = [];
    for (let k = 0; k < n; k++) B.push([a + (k - n / 2) * 62 * s + r() * 30, b - Math.sin(k / (n - 1) * 3.14) * 70 * s * (.6 + r() * .7), (44 + r() * 46) * s]);
    for (const desplazamiento of [0, -w, w]) {
      for (const [p, q, z] of B) elipseCanvas(x, p + desplazamiento, q + 16 * s, z, z * .86, '#c3d8f0');
      x.beginPath(); x.rect(a - n * 40 * s - 60 + desplazamiento, b - 6, n * 90 * s + 120, 30 * s); x.fillStyle = '#c3d8f0'; x.fill();
      for (const [p, q, z] of B) elipseCanvas(x, p + desplazamiento - 5 * s, q - 5 * s, z * .92, z * .78, '#ffffff');
    }
  }
});
export const grava = ({ tamano = 2048, fondo = '#82808d', colores = ['#b4b2ba', '#a3a0ab', '#c9c6ca', '#949099', '#aca69f', '#bdb9c2'], cantidad = 5200, semilla = 4 } = {}) => texturaCanvas(tamano, tamano, (x, w, h) => {
  x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  const r = aleatorioSemilla(semilla);
  for (let i = 0; i < cantidad; i++) {
    const a = r() * w, b = r() * h, s = 11 + r() * 15, q = r() * 3, c = colores[r() * colores.length | 0], e = .6 + r() * .3;
    for (const p of [0, -w, w]) for (const v of [0, -h, h]) if (a + p > -40 && a + p < w + 40 && b + v > -40 && b + v < h + 40) {
      elipseCanvas(x, a + p, b + v, s, s * e, c, '#4a4658', 3.2, q);
      elipseCanvas(x, a + p - s * .22, b + v - s * .22, s * .4, s * .24, 'rgba(255,255,255,.35)', 0, 0, q);
    }
  }
}, { repetir: 1 });
export const hierba = ({ tamano = 1024, fondo = '#5cae3e', colores = ['#4a9934', '#74c550', '#3f8a30', '#86d25e'], cantidad = 2600, semilla = 6 } = {}) => texturaCanvas(tamano, tamano, (x, w, h) => {
  x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  const r = aleatorioSemilla(semilla);
  for (let i = 0; i < cantidad; i++) { const a = r() * w, b = r() * h; trazoCanvas(x, `M${a} ${b}l${r() * 12 - 6} ${-10 - r() * 16}`, 0, colores[r() * colores.length | 0], 4); }
}, { repetir: 1 });
export const asfalto = ({ tamano = 512, fondo = '#8b8a93', semilla = 6 } = {}) => texturaCanvas(tamano, tamano, (x, w, h) => {
  x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  const r = aleatorioSemilla(semilla);
  for (let i = 0; i < 120; i++) elipseCanvas(x, r() * w, r() * h, 3, 2, '#777683');
}, { repetir: 1 });
export const rejilla = ({ tamano = 256, color = '#8f9bab' } = {}) => texturaCanvas(tamano, tamano, (x, w, h) => {
  x.clearRect(0, 0, w, h); x.strokeStyle = color; x.lineWidth = 15;
  x.stroke(new Path2D(`M0 ${h / 2}L${w / 2} 0L${w} ${h / 2}L${w / 2} ${h}z`));
}, { repetir: 1 });
export const etiqueta = ({ texto = '', fondo = '#ffffff', color = '#222222', franja = '#222222', texto2 = '', familia = 'sans-serif', ancho = 1024, alto = 512 } = {}) => texturaCanvas(ancho, alto, (x, w, h) => {
  x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  x.fillStyle = franja; x.fillRect(0, 0, w, 70); x.fillRect(0, h - 70, w, 70);
  for (const a of [w / 4, 3 * w / 4]) {
    textoCanvas2(x, texto, a, texto2 ? 270 : 300, texto.length > 6 ? 120 : 150, color, TINTA, 14, familia);
    if (texto2) textoCanvas2(x, texto2, a, 390, 80, '#fff', TINTA, 10, familia);
  }
});
export const tela = ({ tamano = 512, fondo = '#c5222f', franja = '#1d5b3a', detalle = '#f5e6b8', oscuro = '#17131f' } = {}) => texturaCanvas(tamano, tamano, (x, w, h) => {
  x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  x.globalAlpha = .75; x.fillStyle = franja;
  for (let i = 0; i < 4; i++) { x.fillRect(i * 128 + 30, 0, 38, h); x.fillRect(0, i * 128 + 30, w, 38); }
  x.globalAlpha = 1;
  for (let i = 0; i < 4; i++) {
    x.fillStyle = detalle; x.fillRect(i * 128 + 92, 0, 8, h); x.fillRect(0, i * 128 + 92, w, 8);
    x.fillStyle = oscuro; x.fillRect(i * 128 + 10, 0, 9, h); x.fillRect(0, i * 128 + 10, w, 9);
  }
}, { repetir: 1 });
export const alfombra = ({ tamano = 512, fondo = '#6d6872', colores = ['#5b5661', '#7f7a85', '#4f4a57'], semilla = 8 } = {}) => texturaCanvas(tamano, tamano, (x, w, h) => {
  x.fillStyle = fondo; x.fillRect(0, 0, w, h);
  const r = aleatorioSemilla(semilla);
  for (let i = 0; i < 900; i++) { const a = r() * w, b = r() * h; trazoCanvas(x, `M${a} ${b}l${r() * 10 - 5} ${r() * 10 - 5}`, 0, colores[r() * colores.length | 0], 4); }
}, { repetir: 1 });
export const panelVehiculo = ({ vista = 'lado', ancho = 2048, alto = 1024, fondo = 'rgba(243,243,238,.95)', cristal = '#1c1a2a', detalle = '#cfd0da', texto = '', familia = 'sans-serif' } = {}) => texturaCanvas(ancho, alto, (x, w, h) => {
  x.fillStyle = fondo; x.globalCompositeOperation = 'copy'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
  if (vista === 'techo') {
    x.translate(w / 2, h); x.scale(w / 2, -w / 2); x.translate(0, 2.5);
    trazoCanvas(x, 'M-.71.965Q0 1.03.71.965L.60.27Q0 .32-.60.27z', cristal, TINTA, .022);
    poligonoCanvas(x, [[-.45, .9], [-.25, .92], [-.12, .32], [-.26, .31]], '#3d4a70');
    poligonoCanvas(x, [[.32, .92], [.38, .92], [.40, .31], [.35, .31]], '#3d4a70');
    rectCanvas(x, -.36, -.42, .72, .42, .06, '#2a3350', TINTA, .014);
    return;
  }
  const escala = vista === 'lado' ? w / 5 : w / 2;
  escalaMetros(escala, vista === 'lado' ? -2.5 : -1, h)(x);
  if (vista === 'lado') {
    poligonoCanvas(x, [[-2.5, .30], [2.5, .30], [2.5, .47], [1.9, .50], [-2.5, .49]], detalle);
    trazoCanvas(x, 'M.78 1.09L.36 1.60Q.32 1.64.2 1.64H-.17V1.09z', cristal, TINTA, .030);
    trazoCanvas(x, 'M-.17 1.09V1.64H-.98L-1.04 1.09z', cristal, TINTA, .030);
    trazoCanvas(x, 'M-1.10 1.10L-1.06 1.61Q-1.05 1.645-1 1.645H-1.75C-1.98 1.645-2.10 1.55-2.12 1.38C-2.13 1.20-2.06 1.12-1.95 1.10z', cristal, TINTA, .030);
    trazoCanvas(x, 'M-.62 1.12V1.62', 0, TINTA, .022);
    trazoCanvas(x, 'M.93 1.06C.90.9.90.7.86.42M-.155 1.06C-.14.8-.15.6-.17.42M-1.06 1.07C-1.05.98-1.0.90-.93.80C-.87.70-.86.55-.86.43M.86.425H-.86', 0, 'rgba(20,16,30,1)', .011);
    for (const a of [-.02, -.86]) rectCanvas(x, a - .02, .93, .145, .062, .026, '#dcdde6', TINTA, .008);
  } else if (vista === 'frente') {
    poligonoCanvas(x, [[-1, .34], [1, .34], [1, .44], [-1, .44]], detalle);
    trazoCanvas(x, 'M-.44.955L.44.955L.40.80Q.38.745.30.745H-.30Q-.38.745-.40.80z', '#2a2632', TINTA, .014);
    for (const s of [-1, 1]) {
      x.save(); x.scale(s, 1);
      trazoCanvas(x, 'M.47.945Q.70.955.86.925L.95.90V.72Q.72.705.52.725Q.46.735.465.80z', '#8b907f', TINTA, .016);
      elipseCanvas(x, .68, .435, .066, .044, '#d3d4dd', TINTA, .010);
      x.restore();
    }
  } else {
    trazoCanvas(x, 'M-.64 1.13Q-.67 1.13-.66 1.17L-.60 1.60Q-.59 1.64-.55 1.64H.55Q.59 1.64.60 1.60L.66 1.17Q.67 1.13.64 1.13z', cristal, TINTA, .022);
    for (const s of [-1, 1]) {
      x.save(); x.scale(s, 1);
      trazoCanvas(x, 'M.735 1.09H1V.72H.745Q.72.72.72.76V1.05Q.72 1.09.735 1.09z', '#d3202c', TINTA, .014);
      x.restore();
    }
    if (texto) { x.save(); x.translate(0, .985); x.scale(-1, -1); textoCanvas2(x, texto, 0, 0, .09, '#33394d', 0, 0, familia); x.restore(); }
  }
});
