const PALETA = { piel: '#d99b74', sombra: '#bd7d5a', sub: '#a86d4f', labio: '#b56f5e', labio2: '#cf8f7c', pelo: '#242121', barba: '#33221c', ceja: '#1d1412', ojo: '#2c190f', tela: '#3a5a8c', tela2: '#2c4470', pantalon: '#23222a', pantalon2: '#15141a', zapato: '#1c1b22', suela: '#f1f1f6' };
const G1 = 4.2, G2 = 2.5, AL = 138, AF = 128, PL = 208;
const lineas = (a, c = TINTA, w = G2) => C(a, null, c, w, false, .55);
const camino = (a, k = .5, cerr = true) => curva(a, cerr, k);
const pol = (a, l) => [Math.sin(a * Math.PI / 180) * l, Math.cos(a * Math.PI / 180) * l];
const mas = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mez = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const ojo = (X, Y, w, c, o, k = 1) => {
  if (o.parp) { lineas([[X - w, Y + 2], [X - w * .3, Y + 5], [X + w * .4, Y + 5], [X + w, Y + 1]], TINTA, 2.8); return; }
  const h = 7.6 * k * (o.abre || 1);
  const p = camino([[X - w, Y + 2], [X - w * .45, Y - h * .75], [X + w * .25, Y - h], [X + w * .8, Y - h * .35], [X + w, Y + 1], [X + w * .45, Y + h * .75], [X - w * .45, Y + h * .75]], .62);
  P(p, '#fcfaf7', null, 0);
  recorta(p, () => { const m = X + (o.mira ?? 4), r = h * .98; EL(m, Y - 1, r, r, c.ojo, TINTA, 1.3); EL(m, Y - 1, r * .5, r * .5, '#0b0706', null, 0); EL(m - r * .38, Y - r * .5, r * .22, r * .22, '#fff', null, 0); });
  lineas([[X - w, Y + 2], [X - w * .45, Y - h * .75], [X + w * .25, Y - h], [X + w * .8, Y - h * .35], [X + w + 2, Y + 1]], TINTA, 3.4);
  lineas([[X - w * .7, Y + h * .6], [X, Y + h * .86], [X + w * .7, Y + h * .55]], TINTA, 1.5);
};
const ceja = (X, Y, w, c, e, i, ld, g = 1) => {
  const q = (a, b) => [X + a * w * ld, Y + b * g - e - i * (-a) * 7];
  P(camino([q(1, -5), q(.4, -8), q(-.3, -9.5), q(-1.15, 4), q(-.35, -.5), q(.4, 2), q(1, 4.5)], .38), c.ceja, TINTA, 1.6);
};
const boca = (X, Y, s, t, c) => {
  x.save(); x.translate(X, Y); x.scale(s, s);
  if (t === 0 || t === 6) {
    const u = t === 6 ? 5 : 0;
    C([[-23, 2 + u], [-10, -6], [-2, -4.5], [4, -6.5], [14, -3.5], [23, 1 + u], [10, 3.5], [-8, 3.5]], c.labio, null, 0);
    C([[-19, 3 + u * .6], [-6, 3.5], [8, 3.5], [19, 2 + u * .6], [9, 12], [-7, 12.5]], c.labio2, null, 0);
    lineas([[-24, 2 + u], [-8, 3], [4, 2], [14, 3], [24, 1 + u]], TINTA, 2.4);
  } else if (t === 5) {
    const p = camino([[-28, -6], [-10, -3], [8, -3], [29, -8], [22, 9], [6, 18], [-10, 17], [-22, 8]], .5);
    P(p, '#3b1014', TINTA, 2.6);
    recorta(p, () => { C([[-30, -10], [30, -12], [24, 4], [4, 9], [-20, 5]], '#fdfbf8', null, 0); C([[-14, 20], [0, 10], [16, 19]], '#c9555c', null, 0); });
    P(p, null, TINTA, 2.6);
  } else if (t === 4) {
    P(camino([[-13, 2], [-8, -11], [2, -14], [12, -7], [14, 7], [7, 19], [-4, 20], [-12, 12]], .6), c.labio2, TINTA, 2.2);
    P(camino([[-7, 2], [-3, -6], [3, -7], [8, -1], [8, 7], [3, 13], [-3, 13], [-7, 8]], .6), '#2b0a0d', TINTA, 1.8);
  } else {
    const h = [0, 9, 17, 27][t] || 9, W = [0, 23, 24, 25][t] || 23;
    P(camino([[-W - 4, -1], [-W * .5, -9], [-2, -7], [W * .4, -10.5], [W + 4, -4], [W * .92, h * .45], [W * .45, h + 7], [-W * .35, h + 8], [-W * .9, h * .55]], .55), c.labio2, TINTA, 2.4);
    const p = camino([[-W + 1, -.5], [-W * .4, -4], [W * .4, -5], [W, -3], [W * .76, h * .5], [W * .36, h], [-W * .34, h], [-W * .74, h * .5]], .5);
    P(p, '#2b0a0d', null, 0);
    recorta(p, () => { C([[-W, -8], [W, -9], [W * .8, t === 1 ? 2 : 3.5], [0, t === 1 ? 3 : 5], [-W * .8, t === 1 ? 2.5 : 4]], '#fdfbf8', null, 0); if (t > 1) C([[-W * .55, h + 3], [-3, h * .56], [7, h * .54], [W * .55, h + 3]], '#c9555c', null, 0); });
    P(p, null, TINTA, 2);
  }
  x.restore();
};
const oreja = (X, Y, c) => {
  P(camino([[X + 13, Y - 32], [X - 2, Y - 38], [X - 15, Y - 26], [X - 16, Y - 2], [X - 9, Y + 22], [X - 1, Y + 34], [X + 10, Y + 34], [X + 15, Y + 24]], .55), c.piel, TINTA, G1);
  lineas([[X - 10, Y - 23], [X - 1, Y - 29], [X + 7, Y - 14], [X + 9, Y + 10], [X + 6, Y + 24]], TINTA, 2.2);
};

const gafas = (c, estilo) => {
  const color = estilo.gafasColor || '#17161c';
  const v = camino([[-42, 9], [-12, 5], [22, 8], [50, 5], [80, 9], [82, 26], [73, 46], [56, 51], [43, 43], [35, 31], [28, 31], [19, 45], [0, 53], [-22, 51], [-38, 37]], .45);
  x.save(); x.globalAlpha = estilo.gafasOpacidad ?? .88; P(v, degr(-40, 50, 76, 5, estilo.gafasColor2 || '#33293f', color), null, 0); x.restore();
  recorta(v, () => { x.globalAlpha = .2; PO([[-34, 60], [-8, 2], [4, 2], [-22, 60]], '#fff', null, 0); PO([[50, 60], [70, 2], [78, 2], [58, 60]], '#fff', null, 0); x.globalAlpha = 1; });
  P(v, null, TINTA, 3);
  P(camino([[-68, 14], [-44, 3], [-12, -1], [22, 3], [50, -1], [84, 3], [87, 14], [80, 13], [50, 10], [22, 13], [-12, 10], [-40, 14], [-66, 26]], .4), color, TINTA, 1.8);
};
const gorra = (c, estilo, o, dorso) => {
  const color = estilo.gorraColor || c.tela, oscuro = estilo.gorraOscuro || c.tela2;
  if (!dorso) P(camino([[-76, -30], [-104, -26], [-130, -12], [-134, 0], [-110, 4], [-78, 4]], .5), oscuro, TINTA, G1);
  const g = camino([[-84, 12], [-94, -36], [-90, -84], [-62, -116], [-10, -130], [40, -124], [74, -98], [86, -58], [85, -12], [46, -24], [4, -24], [-44, -10]], .5);
  P(g, color, TINTA, G1);
  recorta(g, () => {
    C([[-100, 10], [-94, -90], [-54, -132], [-72, -74], [-74, 10]], oscuro, null, 0);
    if (estilo.gorraTexto) { x.save(); x.translate(8, -62); x.scale(o.m || 1, 1); TX(estilo.gorraTexto, 0, 0, estilo.gorraTamano || 34, estilo.gorraTextoColor || '#ffffff', null, 0, 0, estilo.fuente || 'sans-serif'); x.restore(); }
  });
  lineas([[-12, -130], [-6, -92], [-2, -26]], oscuro, 2.4);
  EL(-10, -131, 8, 4, color, TINTA, 3);
  P(g, null, TINTA, G1);
  if (dorso) { P(camino([[-78, 14], [-40, 8], [0, 6], [40, 8], [78, 14], [92, 40], [60, 54], [0, 60], [-60, 54], [-92, 40]], .45), oscuro, TINTA, G1); }
};
const cabezaFrente = (c, estilo, o) => {
  const d = (o.op || 0) * 6;
  const f = camino([[-60, -30], [20, -44], [80, -30], [82, 0], [80, 24], [86, 58], [84, 92], [76, 122 + d], [56, 146 + d], [26, 156 + d], [-6, 150 + d], [-34, 130 + d * .6], [-55, 98], [-68, 44], [-76, 0]], .5);
  P(f, c.piel, TINTA, G1);
  recorta(f, () => {
    PO([[-90, -30], [-50, -30], [-48, 16], [-53, 42], [-90, 42]], c.pelo, null, 0);
    if (estilo.barba) {
      C([[-80, 46], [-53, 40], [-48, 66], [-37, 92], [-20, 106], [-6, 102], [0, 92], [8, 86], [22, 84], [38, 85], [50, 91], [56, 100], [68, 96], [78, 82], [92, 68], [92, 184], [-80, 184]], c.barba, null, 0);
      C([[3, 99], [12, 95], [25, 94], [40, 95], [49, 100], [46, 118 + d], [25, 124 + d], [6, 118 + d]], c.piel, null, 0);
    }
  });
  P(f, null, TINTA, G1);
  oreja(-69, 50, c);
  ceja(-12, 2, 25, c, (o.al || 0) * .5, o.ce || 0, 1);
  ceja(57, 1, 17, c, (o.al || 0) * .5, o.ce || 0, -1);
  ojo(-12, 30, 15, c, o);
  ojo(54, 29, 12, c, o);
  if (estilo.gafas) gafas(c, estilo);
  lineas([[4, 66], [0, 76], [6, 84], [15, 82], [23, 87], [31, 82], [42, 83], [48, 77], [44, 67]], TINTA, 2.7);
  boca(25, 108, .9, o.b || 0, c);
  if (estilo.pelo === 'largo') {
    const h = camino([[64, -60], [78, -34], [79, -20], [74, -34], [60, -62], [40, -65], [18, -66], [-8, -65], [-32, -62], [-50, -56], [-56, -40], [-64, -8], [-78, 14], [-86, 16], [-91, -10], [-88, -46], [-78, -74], [-58, -93], [-34, -104], [-6, -109], [20, -106], [42, -96], [58, -80]], .42);
    P(h, c.pelo, TINTA, G1);
    const q = camino([[-58, 34], [-76, 30], [-92, 42], [-99, 58], [-94, 70], [-103, 84], [-99, 100], [-105, 114], [-96, 130], [-82, 134], [-72, 146], [-58, 140], [-50, 126], [-46, 106], [-50, 84], [-46, 60]], .5);
    P(q, estilo.colaColor || c.pelo, TINTA, 3.6);
  } else if (estilo.pelo === 'gorra') gorra(c, estilo, o, false);
  else if (estilo.pelo !== 'ninguno') {
    const h = camino([[-80, 30], [-84, -20], [-76, -62], [-58, -82], [-30, -94], [0, -98], [30, -94], [58, -82], [76, -62], [84, -20], [80, 30], [40, 46], [-40, 46]], .42);
    P(h, c.pelo, null, 0);
    C([[-80, 30], [-84, -20], [-76, -62], [-58, -82], [-30, -94], [0, -98], [30, -94], [58, -82], [76, -62], [84, -20], [80, 30]], null, TINTA, G1, false, .42);
  }
};
const cabezaDorso = (c, estilo, o) => {
  for (const k of [-1, 1]) P(camino([[k * 72, 4], [k * 88, -2], [k * 95, 14], [k * 90, 40], [k * 80, 56], [k * 70, 52]], .5), c.piel, TINTA, G1);
  P(camino([[-74, -30], [74, -30], [77, 20], [70, 62], [54, 96], [40, 112], [-40, 112], [-54, 96], [-70, 62], [-77, 20]], .45), c.piel, TINTA, G1);
  if (estilo.pelo === 'gorra') { gorra(c, estilo, o, true); return; }
  if (estilo.pelo === 'ninguno') return;
  const largo = estilo.pelo === 'largo';
  const h = camino([[-60, -78], [-34, -100], [0, -108], [34, -100], [60, -78], [76, -40], [78, 4], [68, largo ? 74 : 44], [44, largo ? 88 : 60], [-44, largo ? 88 : 60], [-68, largo ? 74 : 44], [-78, 4], [-76, -40]], .45);
  P(h, c.pelo, TINTA, G1);
  recorta(h, () => { for (const X of [-66, -45, -24, -4, 16, 37, 58]) lineas([[X * .62, -112], [X * 1.02, -52], [X * .92, 10], [X * .3, largo ? 78 : 40]], estilo.peloLuz || c.sub, 3); });
  P(h, null, TINTA, G1);
};

const MANOS = {
  suelta(c) { P(camino([[-14, -19], [8, -24], [22, -30], [34, -22], [38, -8], [30, -10], [24, -14], [36, -2], [58, 8], [62, 16], [54, 19], [60, 25], [52, 30], [50, 34], [40, 34], [20, 28], [-14, 20]], .42), c.piel, TINTA, 3.4); lineas([[56, 17], [40, 12], [28, 8]], TINTA, 2); lineas([[52, 28], [38, 23], [26, 18]], TINTA, 2); },
  punta(c) { P(camino([[-14, -19], [10, -22], [28, -22], [54, -22], [82, -20], [86, -13], [80, -8], [46, -6], [52, 0], [50, 8], [48, 16], [42, 24], [26, 27], [-14, 20]], .38), c.piel, TINTA, 3.4); lineas([[46, -6], [32, -5], [26, 0]], TINTA, 2); lineas([[50, 8], [36, 7], [30, 9]], TINTA, 2); },
  puno(c) { P(camino([[-14, -19], [8, -23], [30, -24], [46, -18], [52, -6], [52, 8], [46, 20], [30, 25], [-14, 20]], .45), c.piel, TINTA, 3.4); lineas([[50, -8], [38, -8], [32, -5]], TINTA, 2); lineas([[52, 3], [38, 3], [32, 5]], TINTA, 2); lineas([[49, 14], [38, 13], [33, 14]], TINTA, 2); },
  palma(c) { P(camino([[-14, -18], [2, -24], [12, -42], [22, -50], [29, -45], [25, -32], [30, -24], [48, -28], [76, -34], [80, -27], [54, -16], [84, -16], [86, -8], [56, -3], [82, 2], [82, 10], [54, 10], [72, 17], [70, 24], [46, 23], [24, 24], [-14, 20]], .36), c.piel, TINTA, 3.4); lineas([[54, -16], [42, -13], [34, -13]], TINTA, 2); lineas([[56, -3], [42, -2], [34, -2]], TINTA, 2); lineas([[54, 10], [42, 9], [34, 8]], TINTA, 2); }
};
const mano = (c, p, a, t, s) => { x.save(); x.translate(p[0], p[1]); x.rotate(Math.PI / 2 - a * Math.PI / 180); x.scale(1.06, 1.06 * s); (MANOS[t] || MANOS.suelta)(c); x.restore(); };
const cono = (a, ra, b, rb) => { const p = new Path2D(), an = Math.atan2(b[1] - a[1], b[0] - a[0]), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = Math.acos(cl((ra - rb) / d, -1, 1)); p.arc(a[0], a[1], ra, an + t, an - t + 2 * Math.PI); p.arc(b[0], b[1], rb, an - t, an + t); p.closePath(); return p; };
const tramoCuerpo = (pp, f) => { x.lineJoin = x.lineCap = 'round'; x.strokeStyle = TINTA; x.lineWidth = G1 * 2; pp.forEach(p => x.stroke(p)); x.fillStyle = f; pp.forEach(p => x.fill(p)); };
const zapato = (c, p, g = 0, dorso = false) => {
  x.save(); x.translate(p[0], p[1]); x.rotate(g);
  if (dorso) {
    P(camino([[-26, -26], [-34, 4], [-36, 22], [36, 22], [34, 4], [26, -26]], .4), c.zapato, TINTA, G1);
    P(camino([[-38, 16], [0, 20], [38, 16], [36, 30], [-36, 30]], .3), c.suela, TINTA, 3);
  } else {
    P(camino([[-32, -26], [-38, 2], [-36, 22], [20, 24], [82, 22], [92, 10], [84, -4], [58, -12], [34, -30], [10, -36]], .42), c.zapato, TINTA, G1);
    P(camino([[-38, 16], [20, 20], [90, 14], [90, 24], [76, 30], [10, 31], [-34, 29]], .3), c.suela, TINTA, 3);
    for (let i = 0; i < 3; i++) L([[26 + i * 13, -22 + i * 7], [38 + i * 13, -10 + i * 5]], c.suela, 3);
  }
  x.restore();
};
const brazo = (c, estilo, S, a1, a2, t, s, extra) => {
  const b = estilo.anchosBrazo || [46, 43, 40, 33];
  const E = mas(S, pol(a1, AL)), M = mas(E, pol(a2, AF));
  mano(c, mas(M, pol(a2, 6)), a2, t, s);
  if (estilo.manga === 'corta') {
    tramoCuerpo([cono(E, b[2], M, b[3]), cono(mez(S, E, .5), b[2] * 1.05, E, b[2])], c.piel);
    const Q = mez(S, E, .93), n = pol(a1 + 90, 1), h = (p, k) => [p[0] + n[0] * k, p[1] + n[1] * k];
    const p = new Path2D(), A = Math.atan2(E[1] - S[1], E[0] - S[0]);
    p.arc(S[0], S[1], b[0], A + Math.PI / 2, A + Math.PI * 1.5);
    const q1 = h(Q, b[1]), q2 = h(Q, -b[1]);
    p.lineTo(q1[0], q1[1]); p.lineTo(q2[0], q2[1]); p.closePath();
    P(p, c.tela, TINTA, G1);
  } else {
    tramoCuerpo([cono(S, b[0], E, b[1]), cono(E, b[2], mez(E, M, .95), b[3])], c.tela);
    const dob = Math.abs(((a2 - a1 + 540) % 360) - 180);
    if (dob > 38) { const v = mez(S, M, .5), u = [v[0] - E[0], v[1] - E[1]], l = Math.hypot(u[0], u[1]) || 1, i = [E[0] + u[0] / l * b[1] * .95, E[1] + u[1] / l * b[1] * .95]; lineas([i, mez(i, E, .45), mez(i, mez(E, S, .2), .75)], TINTA, 2.8); }
  }
  if (extra) extra(mas(M, pol(a2, 48)), a2);
  return M;
};
const rodilla = (H, F, k) => { const d = Math.min(PL * 2 - .5, Math.hypot(F[0] - H[0], F[1] - H[1])), a = Math.atan2(F[1] - H[1], F[0] - H[0]), b = Math.acos(d / (2 * PL)); return [H[0] + Math.cos(a - b * k) * PL, H[1] + Math.sin(a - b * k) * PL]; };
const pierna = (c, estilo, H, F, k, oscura, dorso) => {
  const K = rodilla(H, F, k), T = [F[0] - 4, F[1] - 22], col = oscura ? c.pantalon2 : c.pantalon;
  if (estilo.pantalon === 'corto') {
    tramoCuerpo([cono(mez(K, T, .35), 34, T, 23)], oscura ? c.sombra : c.piel);
    zapato(c, F, 0, dorso);
    tramoCuerpo([cono(H, 52, K, 40), cono(K, 40, mez(K, T, .35), 36)], col);
  } else {
    zapato(c, F, 0, dorso);
    tramoCuerpo([cono(H, 56, K, 46), cono(K, 46, T, 36)], col);
    lineas([[K[0] + 28, K[1] - 14], [K[0] + 6, K[1] - 4]], c.pantalon2, 3);
  }
};
const POSE = { t: 0, c: 0, h: 0, pa: 8, pf: -8, la: 0, lf: 0, a: [-12, 18], f: [14, 22], ma: 'suelta', mf: 'suelta', sa: -1, sf: 1, v: 0, r: 1 };
const mezclaPose = (p, q, u) => {
  if (u <= 0) return { ...p };
  if (u >= 1) return { ...q };
  const e = suave(u), o = { ...p };
  for (const k of ['t', 'c', 'h', 'pa', 'pf', 'la', 'lf']) o[k] = mx(p[k] || 0, q[k] || 0, e);
  for (const k of ['a', 'f']) o[k] = [mx(p[k][0], q[k][0], e), mx(p[k][1], q[k][1], e)];
  for (const k of ['ma', 'mf', 'leg', 'obj']) o[k] = (u < .45 ? p : q)[k];
  return o;
};
const secuenciaPose = (E, n, b, poses) => {
  let i = 0;
  while (i + 1 < E.length && E[i + 1][0] <= n) i++;
  const k = E[i][0], q = E[i][1];
  if (!i) return { ...POSE, ...poses[q] };
  let p = { ...POSE, ...poses[E[i - 1][1]] };
  if (i > 1 && E[i][0] - E[i - 1][0] < b) p = mezclaPose({ ...POSE, ...poses[E[i - 2][1]] }, p, (E[i][0] - E[i - 1][0]) / b);
  return mezclaPose(p, { ...POSE, ...poses[q] }, (n - k + 1) / b);
};
function titere(opciones = {}) {
  const c = { ...PALETA, ...(opciones.paleta || {}) };
  const estilo = opciones.estilo || {};
  const p = { ...POSE, ...(opciones.pose || {}) };
  const o = { b: 0, op: 0, al: 0, ce: 0, m: 1, parp: 0, mira: 4, ...(opciones.cara || {}) };
  const u = { pe: 1.1, ci: 1.05, do: 1.05, la: 34, ho: 90, ...(estilo.cuerpo || {}) };
  const HN = [-42, 0], HF = [40, 0], fy = PL * 2 + 22 - p.h;
  const FN = [-60 + p.pa, fy - (p.la || 0)], FF = [62 + p.pf, fy - 10 - p.lf];
  x.save(); x.globalAlpha = .3; x.translate((FN[0] + FF[0]) / 2 + 20, fy + 18); x.scale(1, .14); EL(0, 0, Math.abs(FF[0] - FN[0]) / 2 + 120, 190, estilo.sombraColor || '#0c1040', null, 0); x.restore();
  pierna(c, estilo, HF, FF, p.r === 2 ? 1 : 1, true, !!p.v);
  pierna(c, estilo, HN, FN, p.r === 2 ? -1 : 1, false, !!p.v);
  x.save(); x.rotate(p.t * Math.PI / 180);
  const SN = [-u.ho + (p.v ? -6 : 10), -224], SF = [u.ho + (p.v ? 6 : -12), -224];
  const lej = () => brazo(c, estilo, SF, p.f[0], p.f[1], p.mf, p.sf, opciones.extraLejano);
  const cer = () => brazo(c, estilo, SN, p.a[0], p.a[1], p.ma, p.sa, opciones.extraCercano);
  const torso = () => {
    const la = u.la;
    const tp = camino([[-34, -300], [-62, -286], [-88 * u.pe, -262], [-98 * u.pe, -222], [-96 * (u.pe * .6 + u.ci * .4), -150], [-90 * u.ci, -70], [-86 * u.do, la], [0, la + 7], [84 * u.do, la], [90 * u.ci, -70], [95 * (u.pe * .6 + u.ci * .4), -150], [94 * u.pe, -222], [82 * u.pe, -262], [60, -286], [40, -300]], .42);
    PO([[-84 * u.do, -50], [82 * u.do, -50], [88 * u.do, 16], [30, 44], [-30, 44], [-88 * u.do, 16]], c.pantalon, null, 0);
    const cu = 36;
    PO([[-cu, -336], [cu, -336], [cu + 4, -270], [-cu - 4, -270]], c.piel, null, 0);
    P(tp, c.tela, TINTA, G1);
    recorta(tp, () => {
      if (estilo.rayas) for (let i = 0; i < 9; i++) { const A = [], X = -110 + i * 26; for (let j = 0; j <= 9; j++) A.push([X + Math.sin(j * 1.35 + i * 1.9) * 7, -300 + j * 38]); C(A, null, i % 2 ? c.tela2 : estilo.rayasColor || '#ffffff55', 5, false); }
      lineas([[0, -280], [0, 40]], c.tela2, 3);
      if (!p.v && estilo.texto) { x.save(); x.translate(4, -160); x.scale(o.m || 1, 1); TX(estilo.texto, 0, 0, estilo.textoTamano || 56, estilo.textoColor || '#ffffff', estilo.textoContorno || null, estilo.textoGrosor || 0, 0, estilo.fuente || 'sans-serif'); x.restore(); }
      if (p.v && estilo.numero) { x.save(); x.scale(o.m || 1, 1); TX(estilo.numero, 0, -150, estilo.numeroTamano || 110, estilo.numeroColor || '#ffffff', estilo.numeroContorno || null, estilo.numeroGrosor || 0, 0, estilo.fuente || 'sans-serif'); x.restore(); }
      if (!p.v && estilo.dibujo) estilo.dibujo(c, estilo);
    });
    P(tp, null, TINTA, G1);
  };
  const cabz = () => {
    x.save(); x.translate(6, -288); x.rotate(p.c * Math.PI / 180); x.translate(-8, -141);
    if (p.v) cabezaDorso(c, estilo, o); else cabezaFrente(c, estilo, o);
    x.restore();
  };
  if (p.v) { lej(); torso(); cabz(); cer(); }
  else { if (!p.fd) lej(); torso(); if (p.fd && p.fd !== 2) lej(); if (p.ca) cer(); cabz(); if (p.fd === 2) lej(); if (!p.ca) cer(); }
  x.restore();
}
if (typeof module !== 'undefined' && module.exports) module.exports = { PALETA, POSE, titere, mezclaPose, secuenciaPose, boca, ojo, ceja };
