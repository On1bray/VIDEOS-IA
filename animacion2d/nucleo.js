// Núcleo 2D: easing, claves, IK de dos huesos y extremidades continuas de ancho variable.
(() => {
  const N = window.N2 = {};
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
  N.TINTA = '#1d1020';
  N.lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  N.mez = (a, b, k) => a + (b - a) * k;
  N.azar = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // Bézier cúbica de tiempo (como cubic-bezier de CSS)
  N.bezier = (x1, y1, x2, y2) => x => {
    let u = x; const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
    for (let i = 0; i < 8; i++) { const d = 3 * (1 - u) ** 2 * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2); if (Math.abs(d) < 1e-5) break; u = N.lim(u - (f(x1, x2, u) - x) / d); }
    return f(y1, y2, u);
  };
  N.E = {
    lin: x => x, io: N.bezier(.45, 0, .55, 1), out: N.bezier(.16, .9, .3, 1), in: N.bezier(.6, 0, .9, .4),
    atras: x => 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2, antic: N.bezier(.5, -.35, .4, 1.25),
    elast: x => x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-9 * x) * sin((x * 9 - .75) * TAU / 3) + 1,
    rebote: x => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; }
  };
  // Tramo a→b con easing, recortado a 0..1
  N.tr = (t, a, b, e = 'io') => N.E[e](N.lim((t - a) / (b - a)));
  // Curva por claves: [[t, valor, easing], ...]
  N.K = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return N.mez(k[i - 1][1], k[i][1], N.tr(t, k[i - 1][0], k[i][0], k[i][2] || 'io')); return k[k.length - 1][1]; };
  // Mezcla de poses: números y arreglos de números
  N.mezP = (a, b, k) => { const r = { ...a }; for (const p in b) { const u = a[p], v = b[p]; r[p] = u === undefined ? v : Array.isArray(v) && Array.isArray(u) ? v.map((q, i) => N.mez(u[i], q, k)) : typeof v === 'number' && typeof u === 'number' ? N.mez(u, v, k) : k < .5 ? u : v; } return r; };
  // Pose por claves acumuladas: [[t, {parcial}, easing], ...]
  N.P = (t, base, k) => { let a = { ...base }, ta = null; for (const [tk, d, e] of k) { const b = { ...a, ...d }; if (t < tk) return ta === null ? b : N.mezP(a, b, N.tr(t, ta, tk, e || 'io')); a = b; ta = tk; } return a; };
  const cache = new Map();
  N.svg = d => { let p = cache.get(d); if (!p) cache.set(d, p = new Path2D(d)); return p; };
  // Forma SVG con contorno, sombra interior desplazada y brillo
  N.forma = (g, d, rell, o = {}) => {
    const p = typeof d === 'string' ? N.svg(d) : d; g.fillStyle = rell; g.fill(p);
    if (o.som || o.luz) { g.save(); g.clip(p);
      if (o.som) { const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(p, new DOMMatrix().translate(o.sx ?? -12, o.sy ?? -10)); g.fillStyle = o.som; g.fill(q, 'evenodd'); }
      if (o.luz) { const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(p, new DOMMatrix().translate(o.lx ?? 7, o.ly ?? 7)); g.fillStyle = o.luz; g.fill(q, 'evenodd'); }
      g.restore(); }
    if (o.ol !== 0) { g.strokeStyle = o.tinta || N.TINTA; g.lineWidth = o.ol || 6; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
  };
  N.linea = (g, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(typeof d === 'string' ? N.svg(d) : d); };
  N.circ = (g, x, y, r, col, ol = 0, ry = r, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), rot, 0, TAU); if (col) { g.fillStyle = col; g.fill(); } if (ol) { g.strokeStyle = N.TINTA; g.lineWidth = ol; g.stroke(); } };
  N.rect = (g, x, y, w, h, r, col, ol = 0, tinta) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (col) { g.fillStyle = col; g.fill(); } if (ol) { g.strokeStyle = tinta || N.TINTA; g.lineWidth = ol; g.lineJoin = 'round'; g.stroke(); } };
  N.con = (g, x, y, rot, sx, sy, f) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1 || sy !== 1) g.scale(sx, sy); f(); g.restore(); };
  // IK analítica de dos huesos; dir decide hacia dónde dobla la articulación
  N.ik = (ax, ay, bx, by, l1, l2, dir) => {
    let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1e-3; const m = (l1 + l2) * .995;
    if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
    const mn = Math.abs(l1 - l2) + 6; const dd = Math.max(d, mn);
    const c = N.lim((l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd), -1, 1), a = Math.atan2(dy, dx) + Math.acos(c) * dir;
    return { jx: ax + cos(a) * l1, jy: ay + sin(a) * l1, bx, by, ang: Math.atan2(by - ay - sin(a) * l1, bx - ax - cos(a) * l1) };
  };
  // Eje suavizado hombro-codo-muñeca: rectas unidas por una curva cuadrática
  N.eje = (ax, ay, jx, jy, bx, by, n = 22, red = .34) => {
    const p = [], q = [N.mez(jx, ax, red), N.mez(jy, ay, red)], r = [N.mez(jx, bx, red), N.mez(jy, by, red)], n1 = n * .3 | 0, n2 = n - 2 * n1;
    for (let i = 0; i < n1; i++) p.push([N.mez(ax, q[0], i / n1), N.mez(ay, q[1], i / n1)]);
    for (let i = 0; i < n2; i++) { const u = i / n2, v = 1 - u; p.push([v * v * q[0] + 2 * u * v * jx + u * u * r[0], v * v * q[1] + 2 * u * v * jy + u * u * r[1]]); }
    for (let i = 0; i <= n1; i++) p.push([N.mez(r[0], bx, i / n1), N.mez(r[1], by, i / n1)]);
    return p;
  };
  // Extremidad: eje + función de ancho → un solo contorno sin costuras
  N.miembro = (g, eje, ancho, col, som, o = {}) => {
    const n = eje.length, fin = Math.max(2, Math.round(n * (o.hasta ?? 1))), L = [], R = [], nor = [];
    for (let i = 0; i < fin; i++) { const a = eje[Math.max(0, i - 1)], b = eje[Math.min(n - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / h, ny = (b[0] - a[0]) / h, w = ancho(i / (n - 1)) / 2; nor.push([nx, ny, w]); L.push([eje[i][0] + nx * w, eje[i][1] + ny * w]); R.push([eje[i][0] - nx * w, eje[i][1] - ny * w]); }
    const p = new Path2D(), cap = (A, B, c, s) => { const a = Math.atan2(A[1] - c[1], A[0] - c[0]); p.arc(c[0], c[1], Math.hypot(A[0] - c[0], A[1] - c[1]), a, a + PI * s, s < 0); };
    p.moveTo(...L[0]); L.forEach(q => p.lineTo(...q));
    if (o.plano) p.lineTo(...R[fin - 1]); else cap(L[fin - 1], R[fin - 1], eje[fin - 1], -1);
    for (let i = fin - 1; i >= 0; i--) p.lineTo(...R[i]);
    if (!o.planoIni) cap(R[0], L[0], eje[0], -1); p.closePath();
    g.fillStyle = col; g.fill(p);
    if (som) { g.save(); g.clip(p); g.fillStyle = som; const lx = o.lx ?? .55, ly = .83;
      for (const s of [1, -1]) { g.beginPath(); const S = s > 0 ? L : R; S.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); for (let i = fin - 1; i >= 0; i--) { const [nx, ny, w] = nor[i], d = Math.max(0, (nx * lx + ny * ly) * s) * w * .85; g.lineTo(S[i][0] - nx * s * d, S[i][1] - ny * s * d); } g.fill(); } g.restore(); }
    g.strokeStyle = o.tinta || N.TINTA; g.lineWidth = o.ol ?? 6; g.lineJoin = 'round'; g.stroke(p); return p;
  };
  N.texto = (g, s, x, y, tam, col, o = {}) => { g.font = `${o.it ? 'italic ' : ''}${o.peso || 900} ${tam}px ${o.f || 'Inter, "DejaVu Sans"'}`; g.textAlign = o.al || 'center'; g.textBaseline = o.base || 'middle'; if (o.ol) { g.strokeStyle = o.tinta || N.TINTA; g.lineWidth = o.ol; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
  // Visemas: apertura y ancho de boca a partir de palabras con tiempo
  const V = { a: [1, .2], e: [.65, .7], i: [.35, 1], o: [.8, -.7], u: [.45, -1], m: [0, 0], b: [0, 0], p: [0, 0], f: [.12, .2], v: [.12, .2] };
  N.visema = (pal, t) => { for (const [w, a, b] of pal) if (t >= a - .05 && t < b + .06) { const l = w.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') || 'a', x = N.lim((t - a) / (b - a)) * l.length - .5, i = Math.floor(x), f = N.E.io(N.lim(x - i)), q = k => V[l[k]] || (k < 0 || k >= l.length ? [.05, 0] : [.28, .2]), u = q(i), v = q(i + 1); return { ab: N.mez(u[0], v[0], f), an: N.mez(u[1], v[1], f) }; } return { ab: 0, an: 0 }; };
})();
