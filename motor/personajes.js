// Muñecos de papel recortado (sticker con borde blanco) + sistema de vestuario.
// Unidades locales: los pies están en y=0 y la cabeza hacia arriba (negativo). Alto ≈ 930.
(() => {
const TAU = Math.PI * 2;
const lz = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tono = (hex, k) => { // k<0 oscurece, k>0 aclara
  if (hex.length === 4) hex = '#' + [...hex.slice(1)].map(c => c + c).join('');
  const n = parseInt(hex.slice(1), 16), f = k < 0 ? 0 : 255, a = Math.abs(k);
  const m = v => Math.round(v + (f - v) * a);
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
};
const gradH = (g, x0, x1, c, k = .2) => { const l = g.createLinearGradient(x0, 0, x1, 0); l.addColorStop(0, tono(c, .1)); l.addColorStop(.55, c); l.addColorStop(1, tono(c, -k)); return l; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const circ = (g, x, y, r, r2) => { g.beginPath(); g.ellipse(x, y, r, r2 ?? r, 0, 0, TAU); };
const linea = (g, pts, w, c) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.stroke(); };

// ---- REPARTO ---------------------------------------------------------------
const REPARTO = {
  yunior: { piel: '#c98d5e', pelo: 'rizos', colorPelo: '#241a16', puntas: '#e8b44a', barba: 'bozo', ceja: 1, panza: .93 },
  tia:    { piel: '#8a5636', pelo: 'rolos', colorPelo: '#3a2620', traje: 'bata', labios: '#c2243f' },
  chef:   { piel: '#f0c7a4', pelo: 'calvo', bigote: '#a8542a', traje: 'chef', extras: ['gorro_chef'], panza: 1.16 },
  banquera: { piel: '#e0ac80', pelo: 'corto', colorPelo: '#7a2f24', traje: 'saco_vino', extras: ['lentes_leer'], labios: '#b3202c' },
  primo:  { piel: '#5f3b28', pelo: 'afro', colorPelo: '#17110f', traje: 'camiseta_verde' },
  mili:   { piel: '#a86a43', pelo: 'trenzas', colorPelo: '#241512', traje: 'vestido_amarillo', labios: '#d12b55' },
  kenia:  { piel: '#6b4029', pelo: 'afro_alto', colorPelo: '#1b1210', traje: 'vestido_fucsia', labios: '#e0366a' },
  rosa:   { piel: '#dca57a', pelo: 'largo', colorPelo: '#6a3a1e', traje: 'vestido_turquesa', labios: '#cf2f3f' },
  tato:   { piel: '#94603d', pelo: 'gorra_pelo', colorPelo: '#20150f', traje: 'camiseta_naranja', extras: ['gorra_azul'] },
  abuelo: { piel: '#7a4c31', pelo: 'canoso', colorPelo: '#dcd9d4', bigote: '#e8e5e0', traje: 'guayabera' },
};

// ---- TRAJES (ropa completa) ------------------------------------------------
const TRAJES = {
  flow:      { torso: 'seda', color: '#17151c', patron: '#e3b341', piernas: '#f3f0e8', zapato: '#ffffff', suela: '#e3b341' },
  flow_base: { torso: 'franelilla', color: '#f4f4f4', piernas: '#f3f0e8', zapato: '#6d6a68', suela: '#444' },
  beisbol:   { torso: 'jersey', color: '#f7f5ef', piernas: '#2458b8', zapato: '#ffffff', suela: '#d1263a' },
  casual:    { torso: 'hoodie', color: '#7d8791', piernas: '#3f4a5c', zapato: '#4a4d55', suela: '#c9c9c9' },
  cocina:    { torso: 'chef', color: '#eceae4', piernas: '#3b3d45', zapato: '#22242a', suela: '#111' },
  chef:      { torso: 'chef', color: '#ffffff', piernas: '#2c2e36', zapato: '#1c1d22', suela: '#000' },
  delivery:  { torso: 'abrigo', color: '#1f9e8f', piernas: '#33415c', zapato: '#7a4d2a', suela: '#2d1c10' },
  limpieza:  { torso: 'uniforme', color: '#3a72b8', piernas: '#2f5f9d', zapato: '#22262e', suela: '#111' },
  bata:      { torso: 'vestido', color: '#c86fb0', lunares: '#fff', zapato: '#7f5bd0', suela: '#5b3da3' },
  saco_vino: { torso: 'saco', color: '#6d2138', piernas: '#2b2029', zapato: '#1a1216', suela: '#000' },
  guayabera: { torso: 'guayabera', color: '#cfe3ee', piernas: '#6d5a44', zapato: '#3a2718', suela: '#1c120a' },
  camiseta_verde:   { torso: 'camiseta', color: '#2f9e57', piernas: '#4c5b78', zapato: '#fff', suela: '#2f9e57' },
  camiseta_naranja: { torso: 'camiseta', color: '#e8792b', piernas: '#30343f', zapato: '#fff', suela: '#e8792b' },
  vestido_amarillo: { torso: 'vestido', color: '#efb52b', zapato: '#fff', suela: '#d99a12' },
  vestido_fucsia:   { torso: 'vestido', color: '#d9347f', zapato: '#7a1746', suela: '#4e0c2b' },
  vestido_turquesa: { torso: 'vestido', color: '#20a7a2', zapato: '#fff', suela: '#0f7773' },
};

// ---- POSES: ángulos [brazo, antebrazo] en grados desde "abajo"; + = hacia afuera
const POSES = {
  normal:   { i: [14, 6],   d: [14, 6] },
  cadera:   { i: [48, -52], d: [48, -52] },
  arriba:   { i: [138, 172], d: [138, 172], baila: 10 },
  saludo:   { i: [14, 6],   d: [120, 168], baila: 12 },
  presume:  { i: [62, 118], d: [62, 118], baila: 4 },
  sostiene: { i: [14, 6],   d: [26, 140], baila: 3 },
  sostiene2:{ i: [30, -48], d: [30, -48] },
  mic:      { i: [120, 160], d: [40, 188], baila: 8 },
  brindis:  { i: [30, 70],  d: [128, 172], baila: 6 },
  trapea:   { i: [22, -40], d: [40, 40], baila: 10 },
  friega:   { i: [34, 52], d: [30, 74], baila: 12 },
  senala:   { i: [14, 6],   d: [84, 90], baila: 3 },
  regaña:   { i: [48, -52], d: [84, 122], baila: 8 },
  frio:     { i: [26, -78], d: [26, -78], baila: 3 },
  triste:   { i: [8, 2],    d: [8, 2] },
  abraza:   { i: [80, 84],  d: [80, 84], baila: 3 },
};

// ---- TORSO -----------------------------------------------------------------
function torso(g, tr, T) {
  const c = T.color, w = 118 * (T.panza || 1);
  const forma = (ancho = w, alto = -318) => {
    g.beginPath(); g.moveTo(-60, -612); g.quadraticCurveTo(-w * .92, -606, -w, -560);
    g.lineTo(-ancho, alto - 14); g.quadraticCurveTo(-ancho, alto, -ancho + 16, alto);
    g.lineTo(ancho - 16, alto); g.quadraticCurveTo(ancho, alto, ancho, alto - 14);
    g.lineTo(w, -560); g.quadraticCurveTo(w * .92, -606, 60, -612); g.closePath();
  };
  g.save();
  if (tr === 'vestido') {
    g.beginPath(); g.moveTo(-70, -606); g.lineTo(-88, -560); g.quadraticCurveTo(-84, -470, -78, -440);
    g.quadraticCurveTo(-130, -330, -158, -222); g.quadraticCurveTo(0, -196, 158, -222);
    g.quadraticCurveTo(130, -330, 78, -440); g.quadraticCurveTo(84, -470, 88, -560); g.lineTo(70, -606);
    g.quadraticCurveTo(0, -560, -70, -606); g.closePath(); g.fillStyle = gradH(g, -150, 150, c, .3); g.fill(); g.clip();
    if (T.lunares) { g.fillStyle = T.lunares; for (let y = -600, k = 0; y < -200; y += 38, k++) for (let x = -160 + (k % 2) * 22; x < 170; x += 44) { circ(g, x, y, 6); g.fill(); } }
    else for (let i = -3; i <= 3; i++) linea(g, [[i * 18, -432], [i * 42, -205]], 3, tono(c, -.25));
    g.fillStyle = tono(c, -.4); g.fillRect(-100, -452, 200, 18);
    g.restore(); return;
  }
  forma(); g.fillStyle = gradH(g, -w, w, c, tr === 'seda' ? .5 : .16); g.fill(); g.clip();
  const oscuro = tono(c, -.25);
  if (tr === 'seda') { // camisa barroca negro y oro, abierta
    g.strokeStyle = T.patron; g.lineWidth = 6; g.lineCap = 'round';
    for (let y = -600, k = 0; y < -300; y += 58, k++) for (let x = -130 + (k % 2) * 34; x < 150; x += 68) {
      g.beginPath(); g.arc(x, y, 17, .4, 4.6); g.stroke(); g.beginPath(); g.arc(x + 19, y + 12, 9, 3.4, 7.6); g.stroke();
      g.fillStyle = tono(T.patron, .25); circ(g, x, y, 5); g.fill();
    }
    g.fillStyle = T.piel; g.beginPath(); g.moveTo(-40, -616); g.lineTo(0, -470); g.lineTo(40, -616); g.fill();
    g.fillStyle = tono(T.patron, -.05); g.beginPath(); g.moveTo(-46, -618); g.lineTo(-74, -560); g.lineTo(0, -462); g.lineTo(-34, -560); g.fill();
    g.beginPath(); g.moveTo(46, -618); g.lineTo(74, -560); g.lineTo(0, -462); g.lineTo(34, -560); g.fill();
    linea(g, [[0, -462], [0, -310]], 4, T.patron);
  } else if (tr === 'chef') {
    linea(g, [[-26, -600], [-26, -310]], 3, oscuro);
    g.fillStyle = '#33363f'; for (let y = -540; y < -340; y += 48) { circ(g, -44, y, 7); g.fill(); circ(g, 14, y, 7); g.fill(); }
    linea(g, [[-52, -606], [0, -566], [52, -606]], 16, tono(c, -.12));
  } else if (tr === 'abrigo') {
    for (let y = -560; y < -310; y += 52) { linea(g, [[-140, y], [0, y + 10], [140, y]], 6, tono(c, -.28)); linea(g, [[-140, y - 12], [0, y - 2], [140, y - 12]], 7, tono(c, .16)); }
    linea(g, [[0, -610], [0, -310]], 8, '#0c3e3a'); g.fillStyle = tono(c, -.2); rr(g, -76, -632, 152, 48, 22); g.fill();
    g.fillStyle = '#d8f35a'; g.fillRect(-140, -418, 280, 16);
  } else if (tr === 'uniforme') {
    linea(g, [[0, -600], [0, -310]], 4, oscuro); linea(g, [[-52, -608], [0, -556], [52, -608]], 14, tono(c, .3));
    g.fillStyle = tono(c, -.15); rr(g, 24, -520, 66, 62, 8); g.fill();
    g.fillStyle = '#fff'; rr(g, -94, -520, 74, 30, 5); g.fill(); g.fillStyle = '#22324a'; g.font = '800 18px Figtree'; g.textAlign = 'center'; g.fillText('YUNIOR', -57, -498);
    g.fillStyle = '#f2d13c'; g.fillRect(-140, -372, 280, 14);
  } else if (tr === 'hoodie') {
    g.fillStyle = tono(c, -.18); g.beginPath(); g.moveTo(-70, -340); g.lineTo(-52, -430); g.lineTo(52, -430); g.lineTo(70, -340); g.fill();
    linea(g, [[-60, -610], [0, -574], [60, -610]], 26, tono(c, -.14)); linea(g, [[-18, -580], [-20, -520]], 5, '#eee'); linea(g, [[18, -580], [20, -510]], 5, '#eee');
  } else if (tr === 'jersey') { // franela de béisbol
    for (const x of [-96, -64, 64, 96]) linea(g, [[x, -600], [x, -310]], 3, 'rgba(36,88,184,.35)');
    linea(g, [[0, -580], [0, -310]], 9, '#2458b8'); linea(g, [[-54, -608], [0, -562], [54, -608]], 15, '#d1263a');
    g.font = '900 76px Figtree'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#fff'; g.strokeText('RD', 0, -440); g.fillStyle = '#d1263a'; g.fillText('RD', 0, -440); g.font = '900 44px Figtree'; g.fillStyle = '#2458b8'; g.fillText('809', 56, -360);
  } else if (tr === 'saco') {
    g.fillStyle = '#f6efe8'; g.beginPath(); g.moveTo(-34, -616); g.lineTo(0, -450); g.lineTo(34, -616); g.fill();
    linea(g, [[-46, -612], [0, -450], [46, -612]], 13, tono(c, -.25)); linea(g, [[0, -450], [0, -310]], 4, tono(c, -.4));
    g.fillStyle = '#e3b341'; circ(g, 0, -420, 7); g.fill();
  } else if (tr === 'guayabera') {
    for (const x of [-62, -46, 46, 62]) linea(g, [[x, -600], [x, -310]], 4, tono(c, -.16));
    linea(g, [[0, -580], [0, -310]], 3, oscuro); linea(g, [[-46, -610], [0, -560], [46, -610]], 14, tono(c, .5));
    g.fillStyle = tono(c, -.08); rr(g, -92, -400, 62, 56, 6); g.fill(); rr(g, 30, -400, 62, 56, 6); g.fill();
  } else if (tr === 'franelilla') {
    g.fillStyle = T.piel; g.beginPath(); g.ellipse(0, -622, 58, 60, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(-124, -580, 36, 62, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(124, -580, 36, 62, 0, 0, TAU); g.fill();
  } else { g.fillStyle = T.piel; circ(g, 0, -618, 46, 26); g.fill(); linea(g, [[-118, -330], [118, -330]], 4, oscuro); }
  g.restore();
}

// ---- PIERNAS Y ZAPATOS -----------------------------------------------------
function piernas(g, T, nuevosTenis) {
  const c = T.piernas || T.piel, dx = 46;
  for (const s of [-1, 1]) {
    const w = T.piernas ? 78 : 44; g.fillStyle = gradH(g, s * dx - w / 2, s * dx + w / 2, c, .2);
    rr(g, s * dx - w / 2, -345, w, 318, 10); g.fill();
    if (T.piernas) { linea(g, [[s * dx - w / 2 + 6, -52], [s * dx + w / 2 - 6, -52]], 3, tono(c, -.2)); }
    const z = nuevosTenis > 0 ? { zapato: '#ffffff', suela: '#e3b341' } : T;
    g.save(); g.translate(s * dx + s * 6, 0); if (nuevosTenis > 0) g.scale(nuevosTenis, nuevosTenis);
    g.fillStyle = gradH(g, -50, 50, z.zapato, .14); g.beginPath(); g.moveTo(-46, -8); g.lineTo(-44, -44); g.quadraticCurveTo(0, -64, 44, -44); g.lineTo(50, -8); g.closePath(); g.fill();
    g.fillStyle = z.suela; rr(g, -52, -16, 104, 16, 8); g.fill();
    if (z.zapato === '#ffffff') { linea(g, [[-16, -42], [16, -42]], 4, '#bbb'); linea(g, [[-18, -30], [18, -30]], 4, '#bbb'); }
    g.restore();
  }
  if (T.piernas) { g.fillStyle = tono(c, -.08); g.fillRect(-84, -345, 168, 38); }
}

// ---- COSAS QUE SE SOSTIENEN (origen = la mano) -----------------------------
const COSAS = {
  plato(g) { g.fillStyle = '#fff'; circ(g, 0, -14, 74, 22); g.fill(); g.fillStyle = '#d9e1e6'; circ(g, 0, -17, 50, 12); g.fill(); },
  plato_sucio(g) { g.save(); g.rotate(-.2); g.fillStyle = '#f7f7f4'; circ(g, 26, -36, 76); g.fill(); g.strokeStyle = '#cdd6da'; g.lineWidth = 6; circ(g, 26, -36, 50); g.stroke(); g.fillStyle = '#b5562b'; circ(g, 12, -30, 20, 12); g.fill(); circ(g, 46, -54, 12, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, r] of [[-30, 10, 16], [-8, 24, 12], [60, 14, 14]]) { circ(g, x, y, r); g.fill(); } g.restore(); },
  mopa(g) { linea(g, [[30, -330], [-14, 300]], 15, '#c89b5d'); g.save(); g.translate(-14, 300); g.fillStyle = '#c2352b'; rr(g, -40, -10, 80, 28, 8); g.fill(); for (let i = -4; i <= 4; i++) linea(g, [[i * 9, 16], [i * 15, 100]], 13, i % 2 ? '#e9e6dc' : '#d2cec0'); g.restore(); },
  escoba(g) { linea(g, [[24, -330], [-10, 300]], 14, '#3b7dd8'); g.fillStyle = '#e8bf4c'; g.beginPath(); g.moveTo(-40, 296); g.lineTo(26, 296); g.lineTo(52, 400); g.lineTo(-70, 400); g.fill(); for (let i = 0; i < 6; i++) linea(g, [[-32 + i * 11, 304], [-56 + i * 19, 396]], 3, '#b98d22'); },
  microfono(g) { linea(g, [[0, 26], [0, -50]], 24, '#25262c'); g.fillStyle = '#b9bec8'; circ(g, 0, -74, 32); g.fill(); for (let i = -2; i <= 2; i++) { linea(g, [[i * 11, -100], [i * 11, -48]], 2, '#7c828e'); linea(g, [[-28, -74 + i * 11], [28, -74 + i * 11]], 2, '#7c828e'); } },
  botella(g) { g.fillStyle = '#1d6b3a'; rr(g, -26, -170, 52, 150, 14); g.fill(); rr(g, -11, -236, 22, 80, 6); g.fill(); g.fillStyle = '#e3b341'; rr(g, -13, -246, 26, 34, 5); g.fill(); g.fillStyle = '#f5ecd2'; g.fillRect(-26, -120, 52, 56); g.fillStyle = '#a02323'; g.font = '900 15px Figtree'; g.textAlign = 'center'; g.fillText('BULTO', 0, -87); },
  billetes(g) { for (let i = -2; i <= 2; i++) { g.save(); g.rotate(i * .3); g.translate(0, -78); billete(g, 62, 116); g.restore(); } },
  telefono(g) { g.fillStyle = '#14161d'; rr(g, -32, -98, 64, 118, 12); g.fill(); g.fillStyle = '#9fe0ff'; rr(g, -26, -90, 52, 100, 7); g.fill(); g.fillStyle = '#e8456a'; circ(g, 0, -40, 13); g.fill(); },
  cupon(g) { g.save(); g.rotate(-.12); g.fillStyle = '#ffd84a'; rr(g, -92, -126, 184, 104, 10); g.fill(); g.setLineDash([10, 8]); g.strokeStyle = '#b3282d'; g.lineWidth = 5; rr(g, -82, -116, 164, 84, 6); g.stroke(); g.setLineDash([]); g.fillStyle = '#b3282d'; g.textAlign = 'center'; g.font = '900 34px Figtree'; g.fillText('PIZZA', 0, -76); g.font = '800 24px Figtree'; g.fillText('2 x 1', 0, -46); g.restore(); },
  huevo(g) { COSAS.plato(g); g.fillStyle = '#fdfaf0'; circ(g, -14, -30, 46, 20); g.fill(); g.fillStyle = '#fff'; circ(g, 22, -30, 34, 13); g.fill(); g.fillStyle = '#f5a71c'; circ(g, 24, -36, 13, 9); g.fill(); },
  sancocho(g) { g.fillStyle = '#b5452b'; g.beginPath(); g.ellipse(0, -22, 86, 60, 0, 0, Math.PI); g.fill(); g.fillStyle = '#e59b33'; circ(g, 0, -22, 86, 24); g.fill(); for (const [x, y, c] of [[-40, -26, '#f3dc7a'], [10, -30, '#8a4a22'], [44, -22, '#f3dc7a'], [-8, -14, '#4f9a3e']]) { g.fillStyle = c; circ(g, x, y, 17, 9); g.fill(); } },
  maleta(g) { g.strokeStyle = '#333'; g.lineWidth = 11; rr(g, -40, -4, 80, 66, 14); g.stroke(); g.fillStyle = '#d23b4e'; rr(g, -100, 50, 200, 262, 26); g.fill(); for (let i = -2; i <= 2; i++) linea(g, [[i * 36, 74], [i * 36, 288]], 7, '#a92739'); g.fillStyle = '#222'; circ(g, -68, 320, 15); g.fill(); circ(g, 68, 320, 15); g.fill(); },
  medalla_mano(g) { g.fillStyle = '#f4c531'; circ(g, 0, -60, 46); g.fill(); },
  timon(g) { },
};
function billete(g, w, h) { g.fillStyle = '#2f9e63'; rr(g, -w / 2, -h / 2, w, h, 5); g.fill(); g.strokeStyle = '#c9f2d6'; g.lineWidth = 3; rr(g, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 3); g.stroke(); g.fillStyle = '#c9f2d6'; circ(g, 0, 0, w * .26); g.fill(); g.fillStyle = '#1e7246'; g.font = `900 ${w * .3}px Figtree`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('20', 0, 1); g.textBaseline = 'alphabetic'; }

// ---- PELO ------------------------------------------------------------------
const HY = -765;
function peloAtras(g, P) {
  g.fillStyle = P.colorPelo;
  if (P.pelo === 'largo') { g.beginPath(); g.moveTo(-140, HY - 20); g.quadraticCurveTo(-200, HY + 190, -150, HY + 260); g.lineTo(150, HY + 260); g.quadraticCurveTo(200, HY + 190, 140, HY - 20); g.fill(); }
  if (P.pelo === 'afro') { for (let i = 0; i < 16; i++) { const a = Math.PI + i / 15 * Math.PI; circ(g, Math.cos(a) * 130, HY - 18 + Math.sin(a) * 128, 46); g.fill(); } }
  if (P.pelo === 'afro_alto') { circ(g, 0, HY - 165, 92, 78); g.fill(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; circ(g, Math.cos(a) * 82, HY - 165 + Math.sin(a) * 70, 24); g.fill(); } }
  if (P.pelo === 'trenzas') for (const s of [-1, 1]) for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { circ(g, s * (128 + k * 26), HY + i * 28, 19, 18); g.fill(); if (i === 8) { g.fillStyle = '#e3b341'; circ(g, s * (128 + k * 26), HY + i * 28, 12); g.fill(); g.fillStyle = P.colorPelo; } }
}
function peloDelante(g, P, tapado) {
  g.fillStyle = P.colorPelo;
  const casquete = (y = -30) => { g.beginPath(); g.moveTo(-136, HY + 12); g.quadraticCurveTo(-142, HY - 150, 0, HY - 152); g.quadraticCurveTo(142, HY - 150, 136, HY + 12); g.quadraticCurveTo(110, HY - 62, 60, HY - 78); g.quadraticCurveTo(0, HY - 92 + (y + 30), -60, HY - 78); g.quadraticCurveTo(-110, HY - 62, -136, HY + 12); g.fill(); };
  switch (P.pelo) {
    case 'rizos': {
      g.save(); g.globalAlpha = .55; casquete(); g.restore(); for (const s of [-1, 1]) { linea(g, [[s * 132, HY - 52], [s * 104, HY - 74]], 5, P.piel); linea(g, [[s * 134, HY - 34], [s * 110, HY - 54]], 5, P.piel); } if (tapado) break;
      const b = [[-98, -104], [-58, -132], [-14, -144], [32, -142], [76, -126], [108, -98], [-78, -150], [-34, -176], [12, -184], [58, -172], [92, -146], [-10, -112], [40, -110], [-52, -98], [84, -92]];
      for (const [x, y] of b) { g.fillStyle = P.colorPelo; circ(g, x, HY + y, 31); g.fill(); }
      for (const [x, y] of b) { g.strokeStyle = tono('#241a16', .22); g.lineWidth = 4; g.beginPath(); g.arc(x, HY + y, 15, 2, 6); g.stroke(); }
      for (const [x, y] of b.slice(6, 11).concat([[-98, -104], [108, -98], [-14, -144], [76, -126]])) { g.fillStyle = P.puntas; circ(g, x, HY + y - 9, 19); g.fill(); g.strokeStyle = tono(P.puntas, -.3); g.lineWidth = 4; g.beginPath(); g.arc(x, HY + y - 9, 9, 2, 6); g.stroke(); }
      break; }
    case 'rolos': casquete(); for (const [x, y] of [[-96, -92], [-54, -132], [0, -146], [54, -132], [96, -92], [-28, -96], [28, -96]]) { g.fillStyle = '#ef7fb4'; rr(g, x - 30, HY + y - 22, 60, 42, 16); g.fill(); for (let i = -1; i <= 1; i++) linea(g, [[x + i * 16, HY + y - 18], [x + i * 16, HY + y + 16]], 4, '#b64a80'); } break;
    case 'corto': casquete(); g.beginPath(); g.moveTo(-140, HY - 40); g.quadraticCurveTo(-170, HY + 60, -128, HY + 104); g.lineTo(-108, HY - 30); g.fill(); g.beginPath(); g.moveTo(140, HY - 40); g.quadraticCurveTo(170, HY + 60, 128, HY + 104); g.lineTo(108, HY - 30); g.fill(); break;
    case 'canoso': for (const s of [-1, 1]) { circ(g, s * 132, HY - 6, 22, 50); g.fill(); } break;
    case 'calvo': break;
    case 'gorra_pelo': g.save(); g.globalAlpha = .8; casquete(); g.restore(); break;
    default: casquete();
  }
}

// ---- CARA ------------------------------------------------------------------
function cara(g, P, tipo, parpadeo, habla) {
  const y = HY + 8, negro = '#1b1512';
  const cej = (dy, giro) => { for (const s of [-1, 1]) linea(g, [[s * 82, y - 44 + dy - giro * 12], [s * 34, y - 46 + dy + giro * 12]], 9, P.bigote && P.pelo === 'canoso' ? '#e8e5e0' : tono(P.colorPelo || '#5a2f1a', .02)); };
  const ojos = (r, py = 0, px = 0) => { for (const s of [-1, 1]) { if (parpadeo) { linea(g, [[s * 56 - 20, y], [s * 56 + 20, y]], 7, negro); continue; } g.fillStyle = '#fff'; circ(g, s * 56, y, r); g.fill(); g.fillStyle = negro; circ(g, s * 56 + px, y + py, r * .55); g.fill(); g.fillStyle = '#fff'; circ(g, s * 56 + px + 5, y + py - 6, r * .17); g.fill(); } };
  const felices = () => { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 56, y + 10, 24, Math.PI * 1.12, Math.PI * 1.88); g.lineWidth = 9; g.strokeStyle = negro; g.lineCap = 'round'; g.stroke(); } };
  const boca = (f) => { g.fillStyle = '#5a1720'; f(); };
  const sonrisaAbierta = () => boca(() => { g.beginPath(); g.moveTo(-42, y + 58); g.quadraticCurveTo(0, y + 68, 42, y + 58); g.quadraticCurveTo(34, y + 108, 0, y + 108); g.quadraticCurveTo(-34, y + 108, -42, y + 58); g.fill(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(-50, y + 52, 100, 20); g.fillStyle = '#e4586b'; circ(g, 0, y + 110, 26, 16); g.fill(); g.restore(); if (P.labios) { g.strokeStyle = P.labios; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-42, y + 58); g.quadraticCurveTo(0, y + 68, 42, y + 58); g.quadraticCurveTo(34, y + 108, 0, y + 108); g.quadraticCurveTo(-34, y + 108, -42, y + 58); g.closePath(); g.stroke(); } });
  const curva = (d, w = 34) => { g.beginPath(); g.moveTo(-w, y + 72); g.quadraticCurveTo(0, y + 72 + d, w, y + 72); g.lineWidth = 9; g.strokeStyle = P.labios || negro; g.lineCap = 'round'; g.stroke(); };
  // mejillas y nariz
  g.fillStyle = 'rgba(214,84,70,.17)'; circ(g, -88, y + 44, 24, 17); g.fill(); circ(g, 88, y + 44, 24, 17); g.fill();
  linea(g, [[-9, y + 30], [0, y + 36], [9, y + 30]], 6, tono(P.piel, -.32));
  if (P.barba === 'candado') { g.strokeStyle = P.colorPelo; g.lineWidth = 11; g.beginPath(); g.moveTo(-52, y + 52); g.quadraticCurveTo(-54, y + 126, 0, y + 128); g.quadraticCurveTo(54, y + 126, 52, y + 52); g.quadraticCurveTo(0, y + 40, -52, y + 52); g.stroke(); g.fillStyle = P.colorPelo; circ(g, 0, y + 128, 26, 13); g.fill(); }
  if (P.barba === 'bozo') { g.save(); g.globalAlpha = .5; linea(g, [[-34, y + 48], [-6, y + 44]], 6, P.colorPelo); linea(g, [[34, y + 48], [6, y + 44]], 6, P.colorPelo); g.restore(); }
  switch (tipo) {
    case 'feliz': cej(-10, -.4); felices(); sonrisaAbierta(); break;
    case 'picaro': cej(-4, .5); ojos(21, 0, 7); curva(22); break;
    case 'triste': cej(0, -1); ojos(24, 7); curva(-24, 28); break;
    case 'cansado': cej(4, -.8); ojos(24, 9); g.fillStyle = P.piel; for (const s of [-1, 1]) g.fillRect(s * 56 - 28, y - 28, 56, 24); for (const s of [-1, 1]) linea(g, [[s * 56 - 24, y - 4], [s * 56 + 24, y - 4]], 6, negro); g.fillStyle = 'rgba(70,30,60,.25)'; for (const s of [-1, 1]) { circ(g, s * 56, y + 28, 22, 6); g.fill(); } curva(-10, 26); break;
    case 'sorpresa': cej(-20, -.3); ojos(29); boca(() => { circ(g, 0, y + 80, 17, 22); g.fill(); }); break;
    case 'enojado': cej(6, 1.3); ojos(22, 2); if (habla) sonrisaAbierta(); else curva(-18); break;
    case 'habla': cej(-6, 0); ojos(24); habla ? sonrisaAbierta() : curva(16); break;
    default: cej(0, 0); ojos(24); curva(18);
  }
  if (P.ceja) linea(g, [[70, y - 74], [62, y - 32]], 6, P.piel);
  if (P.bigote) { g.fillStyle = P.bigote; g.beginPath(); g.moveTo(0, y + 44); g.quadraticCurveTo(-52, y + 34, -66, y + 70); g.quadraticCurveTo(-30, y + 66, 0, y + 62); g.quadraticCurveTo(30, y + 66, 66, y + 70); g.quadraticCurveTo(52, y + 34, 0, y + 44); g.fill(); }
}

// ---- ACCESORIOS: capa, punto de anclaje y dibujo ---------------------------
// `capa`: 'torso' (sobre la ropa), 'cabeza', 'mano_i', 'mano_d', 'atras', 'pies'
const ACCESORIOS = {
  cadena: { capa: 'torso', ancla: [0, -520], f(g) { g.strokeStyle = '#8a5f10'; g.lineWidth = 20; g.beginPath(); g.moveTo(-58, -608); g.quadraticCurveTo(-46, -474, 0, -468); g.quadraticCurveTo(46, -474, 58, -608); g.stroke(); g.setLineDash([13, 5]); g.strokeStyle = '#ffd34d'; g.lineWidth = 15; g.stroke(); g.setLineDash([]); g.fillStyle = '#ffd34d'; circ(g, 0, -442, 34); g.fill(); g.strokeStyle = '#9a6b12'; g.lineWidth = 5; circ(g, 0, -442, 26); g.stroke(); g.fillStyle = '#7a530c'; g.font = '900 36px Figtree'; g.textAlign = 'center'; g.fillText('Y', 0, -429); } },
  delantal: { capa: 'torso', ancla: [0, -400], f(g) { linea(g, [[-52, -606], [-58, -540]], 12, '#2c3444'); linea(g, [[52, -606], [58, -540]], 12, '#2c3444'); g.fillStyle = gradH(g, -110, 110, '#3b465c', .25); g.beginPath(); g.moveTo(-64, -546); g.lineTo(64, -546); g.lineTo(112, -450); g.lineTo(118, -196); g.lineTo(-118, -196); g.lineTo(-112, -450); g.fill(); g.fillStyle = '#4d5a74'; rr(g, -60, -390, 120, 84, 10); g.fill(); g.fillStyle = 'rgba(190,225,245,.55)'; for (const [x, y, r] of [[-70, -470, 13], [40, -500, 10], [70, -260, 16], [-40, -240, 11]]) { circ(g, x, y, r, r * 1.2); g.fill(); } } },
  bufanda: { capa: 'torso', ancla: [0, -610], f(g) { linea(g, [[-66, -622], [0, -596], [66, -622]], 48, '#d8453e'); linea(g, [[44, -600], [56, -450]], 42, '#c23a34'); for (let i = 0; i < 4; i++) linea(g, [[40 + i * 11, -440], [40 + i * 12, -416]], 6, '#ffd9d0'); } },
  medalla: { capa: 'torso', ancla: [0, -480], f(g) { linea(g, [[-52, -606], [0, -470]], 20, '#c1272d'); linea(g, [[52, -606], [0, -470]], 20, '#20489b'); g.fillStyle = '#f7c631'; circ(g, 0, -440, 48); g.fill(); g.strokeStyle = '#b07d10'; g.lineWidth = 6; circ(g, 0, -440, 38); g.stroke(); g.fillStyle = '#8a5f0c'; g.font = '900 48px Figtree'; g.textAlign = 'center'; g.fillText('1', 0, -423); } },
  reloj: { capa: 'mano_i', f(g) { g.fillStyle = '#e0a92c'; rr(g, -36, -62, 72, 26, 9); g.fill(); g.fillStyle = '#ffd34d'; circ(g, 0, -49, 27); g.fill(); g.fillStyle = '#fff'; circ(g, 0, -49, 18); g.fill(); linea(g, [[0, -49], [0, -60]], 4, '#222'); linea(g, [[0, -49], [8, -45]], 4, '#222'); } },
  guantes: { capa: 'manos', f(g) { g.fillStyle = '#ffd23c'; circ(g, 0, 0, 42); g.fill(); rr(g, -38, -64, 76, 50, 12); g.fill(); g.fillStyle = '#e0ad14'; rr(g, -40, -70, 80, 16, 7); g.fill(); } },
  lentes: { capa: 'cabeza', ancla: [0, HY], f(g) { const l = g.createLinearGradient(0, HY - 40, 0, HY + 44); l.addColorStop(0, '#ff8a2a'); l.addColorStop(.5, '#d6336c'); l.addColorStop(1, '#5b2bbd'); g.fillStyle = '#ffd34d'; rr(g, -134, HY - 42, 268, 84, 40); g.fill(); g.fillStyle = l; rr(g, -126, HY - 34, 252, 68, 34); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-96, HY - 26); g.lineTo(-62, HY - 26); g.lineTo(-88, HY + 24); g.lineTo(-112, HY + 14); g.fill(); g.beginPath(); g.moveTo(-48, HY - 26); g.lineTo(-36, HY - 26); g.lineTo(-62, HY + 26); g.lineTo(-74, HY + 26); g.fill(); } },
  lentes_leer: { capa: 'cabeza', ancla: [0, HY], f(g) { g.strokeStyle = '#1c1c22'; g.lineWidth = 8; circ(g, -56, HY + 8, 38); g.stroke(); circ(g, 56, HY + 8, 38); g.stroke(); linea(g, [[-18, HY + 4], [18, HY + 4]], 8, '#1c1c22'); } },
  arete: { capa: 'cabeza', ancla: [-136, HY + 40], f(g) { for (const s of [-1, 1]) { g.fillStyle = '#e8fbff'; g.save(); g.translate(s * 140, HY + 46); g.rotate(.78); g.fillRect(-10, -10, 20, 20); g.restore(); } } },
  gorro_lana: { capa: 'cabeza', ancla: [0, HY - 120], tapa: 1, f(g) { g.fillStyle = gradH(g, -140, 140, '#d8453e', .25); g.beginPath(); g.moveTo(-142, HY - 52); g.quadraticCurveTo(-140, HY - 192, 0, HY - 194); g.quadraticCurveTo(140, HY - 192, 142, HY - 52); g.fill(); g.fillStyle = '#fff2ea'; rr(g, -152, HY - 88, 304, 52, 24); g.fill(); circ(g, 0, HY - 202, 34); g.fill(); } },
  casco: { capa: 'cabeza', ancla: [0, HY - 110], tapa: 1, f(g) { g.fillStyle = gradH(g, -150, 150, '#ffb11f', .25); g.beginPath(); g.moveTo(-154, HY - 46); g.quadraticCurveTo(-150, HY - 204, 0, HY - 206); g.quadraticCurveTo(150, HY - 204, 154, HY - 46); g.quadraticCurveTo(0, HY - 92, -154, HY - 46); g.fill(); for (const x of [-72, 0, 72]) { g.fillStyle = '#3a2a10'; circ(g, x, HY - 140, 13, 34); g.fill(); } linea(g, [[-130, HY - 40], [-92, HY + 118], [0, HY + 142], [92, HY + 118], [130, HY - 40]], 8, '#23252d'); g.fillStyle = '#d9ff4a'; g.fillRect(-20, HY - 98, 40, 16); } },
  gorra_azul: { capa: 'cabeza', ancla: [0, HY - 100], tapa: 1, f(g) { g.fillStyle = gradH(g, -140, 140, '#2458b8', .3); g.beginPath(); g.moveTo(-140, HY - 54); g.quadraticCurveTo(-134, HY - 184, 0, HY - 186); g.quadraticCurveTo(134, HY - 184, 140, HY - 54); g.quadraticCurveTo(0, HY - 90, -140, HY - 54); g.fill(); g.fillStyle = '#173d85'; g.beginPath(); g.moveTo(-120, HY - 66); g.quadraticCurveTo(0, HY - 110, 120, HY - 66); g.quadraticCurveTo(150, HY - 26, 100, HY - 34); g.quadraticCurveTo(0, HY - 64, -100, HY - 34); g.quadraticCurveTo(-150, HY - 26, -120, HY - 66); g.fill(); g.fillStyle = '#fff'; g.font = '900 52px Figtree'; g.textAlign = 'center'; g.fillText('RD', 0, HY - 112); } },
  gorro_chef: { capa: 'cabeza', ancla: [0, HY - 120], tapa: 1, f(g) { g.fillStyle = '#fff'; for (const [x, y, r] of [[-78, -196, 62], [0, -226, 76], [78, -196, 62]]) { circ(g, x, HY + y, r); g.fill(); } g.fillStyle = '#ececec'; rr(g, -124, HY - 176, 248, 104, 14); g.fill(); for (let i = -3; i <= 3; i++) linea(g, [[i * 34, HY - 166], [i * 34, HY - 84]], 4, '#cfcfcf'); } },
  redecilla: { capa: 'cabeza', ancla: [0, HY - 110], f(g) { g.save(); g.beginPath(); g.moveTo(-138, HY - 40); g.quadraticCurveTo(-150, HY - 214, 6, HY - 220); g.quadraticCurveTo(158, HY - 214, 138, HY - 40); g.quadraticCurveTo(0, HY - 90, -138, HY - 40); g.fillStyle = 'rgba(220,235,245,.28)'; g.fill(); g.clip(); g.strokeStyle = 'rgba(240,248,255,.75)'; g.lineWidth = 3; for (let i = -12; i < 14; i++) { g.beginPath(); g.moveTo(i * 26 - 90, HY - 230); g.lineTo(i * 26 + 90, HY - 30); g.moveTo(i * 26 + 90, HY - 230); g.lineTo(i * 26 - 90, HY - 30); g.stroke(); } g.restore(); linea(g, [[-134, HY - 46], [-60, HY - 80], [60, HY - 80], [134, HY - 46]], 12, '#f4f8fb'); } },
  mochila: { capa: 'atras', ancla: [0, -500], f(g) { g.fillStyle = '#e4572e'; rr(g, -176, -660, 352, 330, 24); g.fill(); g.fillStyle = '#b83f1c'; g.fillRect(-176, -420, 352, 16); } , correas(g) { linea(g, [[-82, -600], [-88, -400]], 20, '#b83f1c'); linea(g, [[82, -600], [88, -400]], 20, '#b83f1c'); } },
  tenis: { capa: 'pies', f() { } },
};

// ---- ARMADO DEL MUÑECO -----------------------------------------------------
const manga = { jersey: .55, seda: 1, chef: 1, abrigo: 1, uniforme: .5, hoodie: 1, saco: 1, guayabera: .5, camiseta: .5, vestido: .35, franelilla: 0 };
const brazo = (s, pose, extra) => { const [a, b] = pose; const A = (a + extra * .4) * Math.PI / 180, B = (b + extra) * Math.PI / 180; const h = [s * 104, -566]; const c = [h[0] + s * Math.sin(A) * 132, h[1] + Math.cos(A) * 132]; const m = [c[0] + s * Math.sin(B) * 122, c[1] + Math.cos(B) * 122]; return { h, c, m, B }; };

function dibujar(g, o) {
  const P = { ...REPARTO[o.quien] }; const tn = o.traje || P.traje || 'casual'; const T = { ...TRAJES[tn], piel: P.piel, panza: P.panza };
  const acc = { }; (P.extras || []).forEach(k => acc[k] = 1); (o.extras || []).forEach(e => { if (typeof e === 'string') acc[e] = 1; else acc[e.k] = e.s; });
  const conS = (k, f) => { const s = acc[k]; if (!s) return; const d = ACCESORIOS[k]; g.save(); if (d.ancla && s !== 1) { g.translate(...d.ancla); g.scale(s, s); g.translate(-d.ancla[0], -d.ancla[1]); } f ? f(d) : d.f(g); g.restore(); };
  const capa = n => Object.keys(acc).filter(k => ACCESORIOS[k] && ACCESORIOS[k].capa === n);
  capa('atras').forEach(k => conS(k));
  const inc = o.cabeza || 0; const enCabeza = f => { g.save(); g.translate(0, -640); g.rotate(inc * Math.PI / 180); g.translate(0, 640); f(); g.restore(); };
  enCabeza(() => peloAtras(g, P));
  piernas(g, T, acc.tenis || 0);
  g.fillStyle = tono(P.piel, -.16); g.fillRect(-32, -660, 64, 70);
  const ts = o.trajeEscala ?? 1; g.save(); if (ts !== 1) { g.translate(0, -460); g.scale(ts, ts); g.translate(0, 460); } torso(g, T.torso, T); g.restore();
  capa('atras').forEach(k => ACCESORIOS[k].correas && ACCESORIOS[k].correas(g));
  ['delantal', 'bufanda', 'cadena', 'medalla'].forEach(k => conS(k));
  // brazos
  const pose = POSES[o.pose] || POSES.normal, amp = pose.baila || 0;
  for (const s of [-1, 1]) {
    const b = brazo(s, s < 0 ? pose.i : pose.d, amp * (o.fase || 0) * (s < 0 ? 1 : -1) * (o.pose === 'arriba' ? -s : 1));
    linea(g, [b.h, b.c, b.m], 52, tono(P.piel, -.05));
    const mg = manga[T.torso] ?? .5, col = T.torso === 'vestido' ? T.color : T.color;
    if (mg > 0) { const fin = mg >= 1 ? [b.h, b.c, [b.c[0] + (b.m[0] - b.c[0]) * .72, b.c[1] + (b.m[1] - b.c[1]) * .72]] : [b.h, [b.h[0] + (b.c[0] - b.h[0]) * mg * 1.5, b.h[1] + (b.c[1] - b.h[1]) * mg * 1.5]]; g.lineCap = 'round'; linea(g, fin, T.torso === 'abrigo' ? 84 : 70, tono(col, s > 0 ? -.2 : -.1)); linea(g, fin, T.torso === 'abrigo' ? 70 : 58, T.torso === 'seda' ? '#24202b' : tono(col, s > 0 ? -.07 : .03));
      if (T.torso === 'seda') { g.setLineDash([4, 22]); linea(g, fin, 14, T.patron); g.setLineDash([]); }
      if (T.torso === 'abrigo') { g.setLineDash([3, 34]); g.lineCap = 'butt'; g.beginPath(); fin.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.lineWidth = 68; g.strokeStyle = tono(col, -.3); g.stroke(); g.setLineDash([]); } }
    const cosa = s > 0 ? o.sostiene : o.sostieneIzq;
    g.save(); g.translate(...b.m);
    if (cosa && COSAS[cosa.k || cosa]) { const e = cosa.s || 1; g.save(); g.scale(e, e); COSAS[cosa.k || cosa](g); g.restore(); }
    g.fillStyle = tono(P.piel, .02); circ(g, 0, 0, 35); g.fill(); g.strokeStyle = tono(P.piel, -.22); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 32, .3, 2.2); g.stroke();
    g.save(); g.rotate(Math.PI * 0 - s * b.B);
    if (acc.guantes) { g.scale(acc.guantes, acc.guantes); ACCESORIOS.guantes.f(g); }
    if (acc.reloj && s < 0) { g.scale(acc.reloj, acc.reloj); ACCESORIOS.reloj.f(g); }
    g.restore(); g.restore();
  }
  // cabeza
  enCabeza(() => {
    g.fillStyle = tono(P.piel, -.1); circ(g, -134, HY + 14, 24, 32); g.fill(); circ(g, 134, HY + 14, 24, 32); g.fill();
    const l = g.createRadialGradient(-40, HY - 50, 20, 0, HY, 175); l.addColorStop(0, tono(P.piel, .12)); l.addColorStop(.6, P.piel); l.addColorStop(1, tono(P.piel, -.2));
    g.fillStyle = l; g.beginPath(); g.moveTo(-134, HY - 20); g.bezierCurveTo(-134, HY - 190, 134, HY - 190, 134, HY - 20); g.bezierCurveTo(138, HY + 90, 78, HY + 148, 0, HY + 148); g.bezierCurveTo(-78, HY + 148, -138, HY + 90, -134, HY - 20); g.fill();
    const tapado = Object.keys(acc).some(k => ACCESORIOS[k]?.tapa);
    peloDelante(g, P, tapado); cara(g, P, o.cara || 'normal', o.parpadeo, o.habla);
    capa('cabeza').forEach(k => conS(k));
  });
}

// ---- STICKER: borde blanco + sombra + grano de papel, con caché --------------
const W = 1000, H = 1260, OX = 500, OY = 1130, cache = new Map();
let ruido;
function grano() { if (ruido) return ruido; const c = lz(256, 256), g = c.getContext('2d'), d = g.createImageData(256, 256); let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s % 256; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 20; } g.putImageData(d, 0, 0); return ruido = c; }
function sticker(clave, w, h, pinta, borde = 11) {
  if (cache.has(clave)) { const v = cache.get(clave); cache.delete(clave); cache.set(clave, v); return v; }
  const a = lz(w, h), g = a.getContext('2d'); g.save(); pinta(g); g.restore();
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(grano(), 'repeat'); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  const m = lz(w, h), gm = m.getContext('2d'); gm.drawImage(a, 0, 0); gm.globalCompositeOperation = 'source-in'; gm.fillStyle = '#fbf9f4'; gm.fillRect(0, 0, w, h);
  const b = lz(w, h), gb = b.getContext('2d'); for (let i = 0; i < 18; i++) gb.drawImage(m, Math.cos(i / 18 * TAU) * borde, Math.sin(i / 18 * TAU) * borde);
  const f = lz(w, h), gf = f.getContext('2d'); gf.shadowColor = 'rgba(0,0,0,.5)'; gf.shadowBlur = 20; gf.shadowOffsetX = 7; gf.shadowOffsetY = 12; gf.drawImage(b, 0, 0); gf.shadowColor = 'transparent'; gf.drawImage(a, 0, 0);
  cache.set(clave, f); if (cache.size > 70) cache.delete(cache.keys().next().value); return f;
}
function personaje(g, o, x, y, e, giro = 0, voltea) {
  const im = sticker('p' + JSON.stringify(o), W, H, k => { k.translate(OX, OY); dibujar(k, o); });
  g.save(); g.translate(x, y); g.rotate(giro); g.scale(voltea ? -e : e, e); g.drawImage(im, -OX, -OY); g.restore();
}
window.P = { REPARTO, TRAJES, POSES, ACCESORIOS, COSAS, personaje, sticker, billete, tono, gradH, rr, circ, linea, lz, grano, TAU };
})();
