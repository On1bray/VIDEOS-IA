// Personaje articulado: cadera → torso → cuello → cabeza; torso → brazos → manos → dedos; cadera → piernas → pies.
// Un solo modelo por personaje: todas las escenas lo dibujan con dibuja(g, modelo, pose).
(() => {
  const { TINTA, lim, mez, svg, forma, linea, circ, con, ik, eje, miembro, texto, E } = N2, PJ = window.PJ = {};
  // Manos: 4 dedos [ángulo, doblez, largo] + pulgar [ángulo, doblez, largo]
  PJ.MANO = {
    rel: [.02, .55, 27, .06, .6, 30, .1, .65, 28, .16, .7, 23, -.75, .35, 24], abierta: [-.34, .05, 34, -.1, .03, 38, .13, .03, 36, .4, .05, 29, -1.15, .1, 28],
    puno: [.05, 2.5, 19, .05, 2.5, 20, .05, 2.5, 19, .1, 2.5, 17, -.2, .9, 22], apunta: [-.04, .04, 36, .05, 2.5, 20, .05, 2.5, 19, .1, 2.5, 17, -.6, .9, 22],
    pulgar: [.05, 2.5, 19, .05, 2.5, 20, .05, 2.5, 19, .1, 2.5, 17, -1.5, -.05, 31], agarra: [.1, 1.5, 24, .12, 1.55, 25, .14, 1.6, 24, .18, 1.6, 21, -.55, 1.1, 24],
    paz: [-.24, .02, 37, .16, .02, 39, .05, 2.5, 19, .1, 2.5, 17, -.2, 1.2, 22], pinza: [-.15, .95, 29, .1, 1.3, 27, .2, 1.1, 27, .35, .8, 24, -.45, .45, 31]
  };
  PJ.BASE = { x: 0, y: 0, tor: 0, est: 1, homb: 0, cab: 0, giro: 0, cabeceo: 0, cy: 0, ax: -118, ay: -58, bx: 118, by: -58, ca: 1, cb: -1, ra: null, rb: null, ma: PJ.MANO.rel, mb: PJ.MANO.rel, atrasB: 0, adelA: 1, pax: -36, pay: 0, pbx: 36, pby: 0, para: 0, parb: 0, dpa: 0, dpb: 0, rod: 0, ojo: .88, mx: 0, my: 0, ceja: 0, cejaAng: 0, cejaD: 0, ab: 0, an: 0, son: .5, len: 0, gafas: 0, gafY: 0, rubor: 0, lagx: 0, lagy: 0, sin: '' };
  PJ.mano = (g, x, y, rot, m, c, esp, piel, som, unas, obj) => con(g, x, y, rot, c, c * esp, () => {
    const W = 14, dedo = (bx, by, a, b, l) => { const x1 = bx + Math.cos(a) * l * .52, y1 = by + Math.sin(a) * l * .52, x2 = x1 + Math.cos(a + b) * l * .55, y2 = y1 + Math.sin(a + b) * l * .55; const p = new Path2D(); p.moveTo(bx, by); p.quadraticCurveTo(x1, y1, x2, y2); linea(g, p, TINTA, W + 8); linea(g, p, piel, W); if (unas) con(g, x2, y2, a + b, 1, 1, () => { circ(g, 3, 0, 6, unas, 0, 4.6); }); };
    const D = by => [31, by];
    if (obj) obj(g);
    dedo(10, -13, m[12], m[13], m[14] * 1.1);
    forma(g, 'M-6,-15 C6,-21 28,-22 36,-15 C41,-8 41,10 35,17 C26,22 6,20 -6,14 Z', piel, { som, sx: -2, sy: -7, ol: 5 });
    [[-12, 0], [-3.5, 3], [5, 6], [12.5, 9]].forEach(([by, i]) => dedo(...D(by), m[i], m[i + 1], m[i + 2]));
    g.fillStyle = piel; g.beginPath(); g.ellipse(24, 0, 11, 14, 0, 0, 7); g.fill();
    linea(g, 'M20,-8 q3,8 0,15', som, 2.5);
  });
  const boca = (g, P, M) => {
    const w = 25 + P.an * 9 + P.son * 5, o = Math.max(0, P.ab) * 31, s = P.son * 11, l = P.len * 6, p = new Path2D();
    p.moveTo(-w, -s + l); p.bezierCurveTo(-w * .5, s * .35 - o * .25, w * .5, s * .35 - o * .25, w, -s - l); p.bezierCurveTo(w * .75, s * .6 + o * 1.25, -w * .75, s * .6 + o * 1.25, -w, -s + l);
    if (o > 2.5) { g.fillStyle = '#4a0f1e'; g.fill(p); g.save(); g.clip(p); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-w * .8, -s - 6, w * 1.6, 9 + s * .75 + o * .18, 6); g.fill(); circ(g, 0, o * .95 + s * .5, w * .55, '#e8566b', 0, o * .42); g.restore(); if (M.labio) { linea(g, p, TINTA, 11); linea(g, p, M.labio, 6); } else linea(g, p, TINTA, 5.5); }
    else { const q = new Path2D(); q.moveTo(-w, -s + l); q.bezierCurveTo(-w * .5, s * .9, w * .5, s * .9, w, -s - l); if (M.labio) { const k = new Path2D(`M${-w * .8},${-s * .55} Q${-w * .35},${s * .2 - 11} 0,${s * .5 - 6} Q${w * .35},${s * .2 - 11} ${w * .8},${-s * .55} Q0,${s * .9 + 17} ${-w * .8},${-s * .55}Z`); forma(g, k, M.labio, { ol: 4 }); linea(g, q, TINTA, 4); } else { linea(g, q, TINTA, 6); linea(g, `M-9,${(s * .6 + 14).toFixed(1)} q9,5 18,0`, M.sPiel, 4); } }
  };
  const ojo = (g, P, M, lado, k) => con(g, 0, 0, 0, k, 1, () => {
    const h = M.ojo || 1, rx = 20 * h, ry = 24 * h, a = lim(P.ojo * (lado > 0 ? 1 - (P.guino || 0) : 1), 0, 1.4), oy = ry * Math.min(a, 1.15);
    if (a < .1) { linea(g, `M${-rx},0 Q0,${P.son > .6 ? -15 : 11} ${rx},0`, TINTA, 7); if (M.pest) linea(g, `M${lado * rx},0 l${lado * 11},${P.son > .6 ? 5 : -5}`, TINTA, 5); return; }
    if (M.sombraOjo) circ(g, 0, -4, rx + 5, M.sombraOjo, 0, oy + 6);
    const p = new Path2D(); p.ellipse(0, 0, rx, oy, 0, 0, 7); g.fillStyle = '#fffdf8'; g.fill(p); g.save(); g.clip(p);
    const mx = P.mx * 8, my = P.my * 8, ir = 13.5 * h * (M.ir || 1) * (a > 1.15 ? .78 : 1); circ(g, mx, my, ir, M.iris || '#5a2f17'); circ(g, mx, my, ir * .55, '#120810'); circ(g, mx - 4.5, my - 5, 4.2 * h, '#fff'); circ(g, mx + 4, my + 5, 2, '#fff8'); g.fillStyle = '#2a103022'; g.fillRect(-40, -oy - 2, 80, oy * .5); g.restore();
    linea(g, p, TINTA, 3.5); const l = new Path2D(); l.ellipse(0, 0, rx, oy, 0, Math.PI * 1.02, Math.PI * 1.98); linea(g, l, TINTA, M.pest ? 8 : 6.5);
    if (M.pest) for (const i of [0, 1, 2]) { const t = i * .38 + .12, x = lado * Math.cos(t) * rx, y = -Math.sin(t) * oy; linea(g, `M${x.toFixed(1)},${y.toFixed(1)} l${lado * (11 - i * 3)},${-7 - i * 3}`, TINTA, 4.5); }
  });
  const gafas = (g, f, P, c) => { const y = -8 + P.gafY, d = 37;
    const L = 'M-32,-21 L32,-21 Q36,17 9,23 L-10,23 Q-35,17 -32,-21Z';
    linea(g, `M${f - 60},${y - 14} L-92,${y - 8} M${f + 60},${y - 14} L92,${y - 8}`, '#d9a520', 7);
    for (const s of [-1, 1]) con(g, f + s * d, y, 0, (1 - Math.abs(P.giro) * (s * P.giro > 0 ? .34 : .05)), 1, () => { forma(g, L, c, { ol: 6 }); g.save(); g.clip(svg(L)); linea(g, 'M-26,30 L8,-34 M-8,32 L24,-30', '#ffffff66', 9); g.restore(); linea(g, 'M-32,-21 L32,-21', '#f3c53a', 5); });
    linea(g, `M${f - 9},${y - 12} q9,-6 18,0`, '#f3c53a', 6); };
  const cabeza = (g, M, P) => {
    const y = P.giro, f = y * 40, q = y * 13, by = P.cabeceo * 14, lx = P.lagx, ly = P.lagy;
    if (M.peloAtras) M.peloAtras(g, P);
    // oreja lejana, cráneo, oreja cercana
    const or = (s, x) => con(g, x, 8, 0, s, 1, () => { forma(g, 'M4,-20 C-22,-30 -27,6 -10,21 C-4,26 4,20 6,14Z', M.piel, { som: M.sPiel, sx: 4, sy: -6, ol: 6 }); linea(g, 'M-3,-9 q-11,4 -5,17', M.sPiel, 4); M.arete && M.arete(g, P, lx); });
    if (!M.orejasOcultas) { if (y > -.15) or(-1, 88 - y * 18); if (y < .15) or(1, -88 - y * 18); }
    const J = M.quijada || 1, c = new Path2D(`M${-88 + q * .4},-20 C${-90 + q * .3},-128 ${90 + q * .3},-128 ${88 + q * .4},-20 C${90 + q * .6},34 ${66 * J + q},72 ${34 * J + q},92 Q${q},103 ${-34 * J + q},92 C${-66 * J + q},72 ${-90 + q * .6},34 ${-88 + q * .4},-20Z`);
    forma(g, c, M.piel, { som: M.sPiel, sx: -13 + q * .4, sy: -9, luz: M.lPiel, lx: 6, ly: 6, ol: 7 });
    if (!M.orejasOcultas) { if (y > .15) or(1, -88 + y * 34); if (y < -.15) or(-1, 88 + y * 34); }
    g.save(); g.clip(c); if (M.barba) M.barba(g, f, q, by, M); if (P.rubor || M.rubor) for (const s of [-1, 1]) circ(g, f + s * 50, 30 + by, 17, `rgba(235,70,80,${.18 * (M.rubor || 0) + .4 * P.rubor})`, 0, 11); g.restore();
    con(g, f * 1.02, 49 + by * .8, 0, 1 - Math.abs(y) * .14, 1, () => boca(g, P, M));
    // ojos y cejas
    for (const s of [-1, 1]) { const k = 1 - Math.abs(y) * (s * y > 0 ? .34 : .04), ex = f + s * (38 - Math.abs(y) * 3); con(g, ex, -6 + by, 0, 1, 1, () => ojo(g, P, M, s, k));
      con(g, ex, -43 + by - P.ceja * 13 - (s > 0 ? P.cejaD * 12 : 0), s * (P.cejaAng * .38) + (s > 0 ? -P.cejaD * .16 : 0), k * s, 1, () => { forma(g, M.cejaP || 'M-21,6 C-12,-6 8,-10 23,0 C10,-2 -8,3 -20,11Z', M.pelo, { ol: 4, tinta: M.pelo }); if (M.corteCeja && s > 0) linea(g, 'M10,-9 L5,9', M.piel, 5); }); }
    // nariz
    con(g, f * 1.28, 20 + by, 0, 1, 1, () => { const d = y >= -.05 ? 1 : -1; linea(g, d > 0 ? 'M3,-13 C12,-1 17,7 8,10 C2,12 -8,11 -11,5' : 'M-3,-13 C-12,-1 -17,7 -8,10 C-2,12 8,11 11,5', M.sPiel2 || '#7a3d22', 5); });
    if (M.peloFrente) M.peloFrente(g, P, f, q, by);
    if (P.gafas > .01) con(g, 0, by - (1 - P.gafas) * 58, 0, 1, 1, () => gafas(g, f, P, M.lente || '#17131f'));
  };
  PJ.dibuja = (g, M, P0, o = {}) => {
    const P = { ...PJ.BASE, ...P0 }, s = (o.s || 1), fl = o.voltea ? -1 : 1, B = M.cuerpo || {}, lx = .55 * fl; g.save(); g.translate(P.x, P.y); g.scale(s * fl, s);
    const HX = B.hombro || 74, HY = -(B.torso || 212), a = 1 - Math.abs(P.giro) * .22, LA = B.brazo || 102, LB = B.ante || 98, LP = B.muslo || 160, LQ = B.pant || 158, gb = B.grosorBrazo || 1, est = P.est;
    // espacio del torso → raíz
    const rt = (x, y) => { y *= est; const c = Math.cos(P.tor), q = Math.sin(P.tor); return [x * c - y * q, x * q + y * c]; };
    const pierna = lado => { const S = lado < 0, hx = lado * (B.cadera || 34) * a, [tx, ty, r, dp] = S ? [P.pax, P.pay, P.para, P.dpa] : [P.pbx, P.pby, P.parb, P.dpb];
      const suelo = LP + LQ - 4, d = dp || (Math.abs(P.giro) > .25 ? Math.sign(P.giro) : lado * .72), fx = tx, fy = suelo + ty, k = ik(hx, 0, fx, fy, LP, LQ, d * (P.rod || 0) >= 0 ? (Math.abs(P.giro) > .25 ? -Math.sign(P.giro) : -lado * .999) : 1);
      const e = eje(hx, -6, k.jx, k.jy, k.bx, k.by, 24, .3);
      M.zapato(g, k.bx, k.by, r, d); miembro(g, e, u => M.anchoPierna(u), S ? M.pantalon : (M.pantalonB || M.pantalon), M.sPantalon, { plano: 1, lx: .55 }); M.pliegues && M.pliegues(g, k, e, hx); };
    const brazo = lado => { const S = lado < 0, [sx, sy] = rt(lado * HX * a + (lado > 0 ? 1 : 1) * P.giro * 8, HY + 27 - P.homb * 14 - (S ? P.homA || 0 : P.homB || 0) * 14), [tx, ty, c, r, m, ob] = S ? [P.ax, P.ay, P.ca, P.ra, P.ma, P.objA] : [P.bx, P.by, P.cb, P.rb, P.mb, P.objB];
      const k = ik(sx, sy, tx, ty, LA, LB, c), e = eje(sx, sy, k.jx, k.jy, k.bx, k.by, 24, .26), rot = r === null || r === undefined ? k.ang : r;
      const esp = (S ? P.espA : P.espB) || (Math.cos(k.ang) < 0 || (Math.abs(Math.cos(k.ang)) < .5 && S) ? -1 : 1);
      PJ.mano(g, k.bx, k.by, rot, m, B.mano || 1, esp, M.piel, M.sPiel, M.unas, ob);
      miembro(g, e, u => gb * (u < .5 ? mez(44, 37, u * 2) : mez(39, 26, u * 2 - 1)), M.piel, M.sPiel, { lx: .55 }); g.fillStyle = M.piel; circ(g, k.bx + Math.cos(rot) * 5, k.by + Math.sin(rot) * 5, 10.5 * gb, M.piel);
      if (M.muneca) con(g, mez(k.bx, k.jx, .14), mez(k.by, k.jy, .14), k.ang, 1, 1, () => M.muneca(g, S));
      M.manga && M.manga(g, e, S, miembro); };
    if (o.soloBrazoA) { brazo(-1); g.restore(); return; }
    // melena trasera va detrás del cuerpo
    const [nx, ny] = rt(P.giro * 7, HY + 4 - P.homb * 4), cab = () => con(g, nx, ny, P.tor * .4 + P.cab, 1, 1, () => { g.translate(P.giro * 9, -(B.cuello || 34) - 78 + P.cy); cabeza(g, M, P); });
    if (M.melena) con(g, nx, ny, P.tor * .4 + P.cab, 1, 1, () => { g.translate(P.giro * 9, -(B.cuello || 34) - 78 + P.cy); M.melena(g, P); });
    if (P.sin.indexOf('B') < 0 && P.atrasB) brazo(1);
    if (P.sin.indexOf('P') < 0) { if (P.giro >= 0) { pierna(1); pierna(-1); } else { pierna(-1); pierna(1); } }
    con(g, 0, 0, P.tor, 1, est, () => { M.bajo && M.bajo(g, a, P); const n = new Path2D(`M${-22 + P.giro * 7},${HY - 52} L${22 + P.giro * 7},${HY - 52} L30,${HY + 16} Q0,${HY + 40} -30,${HY + 16}Z`); forma(g, n, M.piel, { ol: 6 }); g.save(); g.clip(n); circ(g, P.giro * 14, HY - 42, 44, M.sPiel, 0, 38); g.restore(); M.torso(g, a, P, HY, HX); });
    if (P.sin.indexOf('A') < 0 && !P.adelA) brazo(-1); if (P.sin.indexOf('B') < 0 && !P.atrasB && !P.adelB) brazo(1); if (P.entre) P.entre(g);
    cab();
    if (P.sin.indexOf('B') < 0 && !P.atrasB && P.adelB) brazo(1);
    if (P.sin.indexOf('A') < 0 && P.adelA) brazo(-1); g.restore();
  };
  // Ciclo de caminata: fase en pasos (1 = un paso). Devuelve parcial de pose para giro > 0.
  PJ.camina = (f, o = {}) => { const z = o.zancada || 84, al = o.alza || 46, pie = q => { q = ((q % 2) + 2) % 2; if (q < 1.08) { const u = q / 1.08; return [mez(z, -z, u), 0, u < .14 ? mez(-.38, 0, u / .14) : u > .74 ? mez(0, .62, (u - .74) / .26) : 0]; } const u = (q - 1.08) / .92; return [mez(-z, z, E.io(u)), -Math.sin(u * Math.PI) * al, mez(.62, -.38, E.io(u))]; };
    const a = pie(f), b = pie(f + 1), c = Math.cos(f * Math.PI), bal = Math.abs(Math.sin(f * Math.PI)); const br = o.brazo ?? 74;
    return { pax: a[0], pay: a[1], para: a[2], pbx: b[0], pby: b[1], parb: b[2], y: (o.y || 0) + 15 - bal * 17, ca: 1, cb: 1, ax: -66 - c * br, ay: -8 - Math.abs(c) * 20 + (c < 0 ? -30 * -c : 0), bx: 62 + c * br, by: -8 - Math.abs(c) * 20 + (c > 0 ? -30 * c : 0), tor: .035 + c * .025, cab: -c * .03, cy: bal * 4 - 2, homA: c * .5, homB: -c * .5, atrasB: 1 }; };
})();
