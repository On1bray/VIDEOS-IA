export const TINTA = '#2b1626';
export const ANCHO_TRAZO = 7;
let uid = 0;
export const trazo = (d, relleno, borde = TINTA, ancho = ANCHO_TRAZO, extra = '') => `<path d="${d}" fill="${relleno}" stroke="${borde}" stroke-width="${ancho}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
export const linea = (d, color = TINTA, ancho = ANCHO_TRAZO) => trazo(d, 'none', color, ancho);
export const sombra = (d, opacidad = .18, color = '#3a0f4a') => `<path d="${d}" fill="${color}" opacity="${opacidad}"/>`;
export const elipse = (x, y, rx, ry, relleno, borde = TINTA, ancho = ANCHO_TRAZO, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${relleno}" stroke="${borde}" stroke-width="${ancho}" ${extra}/>`;
export const extremidad = (d, color, ancho, borde = TINTA) => linea(d, borde, ancho + 14) + linea(d, color, ancho);
export const grupo = (transform, contenido) => `<g transform="${transform}">${contenido}</g>`;
export const limitar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suavizar = x => 1 - Math.pow(1 - limitar(x), 3);
export const entrarSalir = x => { x = limitar(x); return x * x * (3 - 2 * x); };
export const mezclar = (a, b, k) => a + (b - a) * k;
export const rebote = (x, k = 9) => x < 0 ? 0 : 1 - Math.exp(-k * x) * Math.cos(k * 1.7 * x);
export const semilla = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
export const VISEMAS = { a: [50, 52, 4], e: [54, 30, 8], i: [56, 18, 12], o: [34, 46, 0], u: [22, 28, 0], m: [44, 1, 2], f: [46, 9, 2], l: [46, 20, 4], x: [42, 12, 0] };
export function visema(c) {
  c = String(c).toLowerCase().normalize('NFD')[0];
  return 'aeiou'.includes(c) ? c : 'mbp'.includes(c) ? 'm' : 'fv'.includes(c) ? 'f' : 'ldntrs'.includes(c) ? 'l' : /[a-zñ]/.test(c) ? 'x' : null;
}
export function boca(x, y, forma, o = {}) {
  const [w, h, curva] = forma, id = 'm' + uid++, b = o.arriba ? -curva * 2 : curva * 2, tinta = o.tinta || TINTA;
  if (h < 5) return linea(`M${x - w} ${y - b * .4}Q${x} ${y + b} ${x + w} ${y - b * .4}`, tinta, 9);
  const d = `M${x - w} ${y - b * .4}Q${x} ${y - h * .45 + b * .3} ${x + w} ${y - b * .4}Q${x + w * .92} ${y + h * 1.15} ${x} ${y + h * 1.2}Q${x - w * .92} ${y + h * 1.15} ${x - w} ${y - b * .4}z`;
  const diente = o.diente ? `<rect x="${x + 10}" y="${y - h}" width="16" height="${h * .98 + Math.min(h * .3, 12)}" fill="${o.diente}"/>` : '';
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + trazo(d, o.fondo || '#64162a', tinta) + `<g clip-path="url(#${id})"><rect x="${x - w}" y="${y - h}" width="${2 * w}" height="${h * .98 + Math.min(h * .3, 12)}" fill="#fff"/><ellipse cx="${x}" cy="${y + h * 1.25}" rx="${w * .7}" ry="${h * .55}" fill="${o.lengua || '#ea6a7d'}"/>${diente}</g>` + trazo(d, 'none', tinta);
}
export function ojo(x, y, o = {}) {
  const id = 'e' + uid++, rx = o.rx || 34, ry = (o.ry || 38) * (o.e ?? 1), op = limitar(1 - (o.parpado || 0), .06, 1), tinta = o.tinta || TINTA;
  if (op < .12) return linea(`M${x - rx} ${y}Q${x} ${y + 16} ${x + rx} ${y}`, tinta, 10);
  const px = o.px || 0, py = o.py || 0, pr = o.pr || 15;
  return `<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/></clipPath>` + elipse(x, y, rx, ry, '#fff', tinta) + `<g clip-path="url(#${id})"><circle cx="${x + px}" cy="${y + py}" r="${pr}" fill="${o.iris || '#3a1d17'}"/><circle cx="${x + px - 5}" cy="${y + py - 6}" r="${pr / 3}" fill="#fff"/>${o.parpado ? trazo(`M${x - rx - 9} ${y - ry - 9}H${x + rx + 9}V${y - ry + 2 * ry * (1 - op)}Q${x} ${y - ry + 2 * ry * (1 - op) + 8} ${x - rx - 9} ${y - ry + 2 * ry * (1 - op)}z`, o.piel, tinta) : ''}</g>` + elipse(x, y, rx, ry, 'none', tinta);
}
export const parpadeo = (t, fase = 0, periodo = 2.6) => { const u = (t + fase) % periodo; return u < .09 ? 1 : u < .17 ? .55 : 0; };
export function crearLineaTiempo({ lineas = [], amplitudes = [], fps = 30, risas = [] } = {}) {
  const amplitud = t => amplitudes.length ? amplitudes[Math.min(amplitudes.length - 1, Math.max(0, Math.round(t * fps)))] || 0 : 0;
  const lineaEn = t => lineas.find(l => t >= l.a - .06 && t < l.b + .06);
  function habla(quien, t, reposo = [36, 1, 6]) {
    const l = lineas.find(l => l.q == quien && t >= l.a - .1 && t < l.b + .08);
    if (!l) return reposo;
    let s = [0, 0, 0], n = 0;
    for (let d = -.02; d <= .071; d += .018) {
      const q = t + .02 + d;
      let v = null;
      for (const [c, a, b] of l.c || []) if (q >= a && q < b) { v = visema(c); break; }
      const m = v ? VISEMAS[v] : [reposo[0], reposo[1] * .5, reposo[2]];
      s = s.map((z, i) => z + m[i]); n++;
    }
    s = s.map(z => z / n);
    s[1] *= limitar(.8 + amplitud(t) * 3.2, .8, 1.6);
    return s;
  }
  function gesto(t, poses, duracion = .95, sem = 0) {
    const k = Math.floor(t / duracion), u = entrarSalir((t / duracion - k) / .32);
    const elegir = j => poses[Math.floor(semilla(j + sem) * poses.length)];
    const a = elegir(k - 1), b = elegir(k);
    return [mezclar(a[0], b[0], u) + 3 * Math.sin(t * 5 + sem), mezclar(a[1], b[1], u) - amplitud(t) * 40 + 3 * Math.sin(t * 4 + sem), u > .5 ? b[2] : a[2], b[3]];
  }
  return {
    inicio: i => lineas[i].a,
    fin: i => lineas[i].b,
    palabra(i, texto, ocurrencia = 0) {
      const x = lineas[i].c.map(c => c[0]).join('').toLowerCase();
      let q = -1;
      for (let j = 0; j <= ocurrencia; j++) q = x.indexOf(texto.toLowerCase(), q + 1);
      if (q < 0) throw Error('palabra no encontrada: ' + i + ' ' + texto);
      return lineas[i].c[q][1];
    },
    amplitud,
    lineaEn,
    dice: (quien, t) => { const l = lineaEn(t); return !!l && l.q == quien; },
    rie: t => risas.some(([a, b]) => t >= a && t < b),
    habla,
    gesto
  };
}
export const interpolarPose = (a, b, u) => [mezclar(a[0], b[0], u), mezclar(a[1], b[1], u), u > .5 ? b[2] : a[2], u > .5 ? b[3] : a[3]];
export function mano(tipo, color, tinta = TINTA) {
  const palma = trazo('M-24 22Q-30-20-22-28H22Q30-18 24 22Q0 34-24 22z', color, tinta);
  if (tipo == 'abierta') return [-19, -7, 6, 18].map((x, i) => trazo(`M${x - 6} -20L${x - 8 + (i - 1.5) * 3} ${-58 - [0, 8, 6, -4][i]}q6-9 13 0L${x + 7} -20z`, color, tinta, 5)).join('') + trazo('M22 10Q42-4 44-22Q36-32 30-22L18-6z', color, tinta, 5) + palma;
  if (tipo == 'punta') return trazo('M-20-20V-74Q-12-86-4-74V-20z', color, tinta, 6) + palma + linea('M4-28v16M14-26v14', tinta, 4) + trazo('M-24 6Q-4-12 14 0Q20 10 8 14Q-8 10-24 20z', color, tinta, 5);
  if (tipo == 'pulgar') return palma + trazo('M-22-10Q-30-56-18-64Q-4-64-6-22z', color, tinta, 6) + linea('M2-24v10M12-22v10', tinta, 4);
  return palma + linea('M-10-28v15M1-29v15M12-27v14', tinta, 4);
}
export function ik(sx, sy, x, y, l1, l2, lado, arriba) {
  let dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy) || 1;
  const mx = l1 + l2 - 3;
  if (d > mx) { x = sx + dx * mx / d; y = sy + dy * mx / d; dx = x - sx; dy = y - sy; d = mx; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), px = sx + dx * a / d, py = sy + dy * a / d;
  const c = [[px - dy * h / d, py + dx * h / d], [px + dy * h / d, py - dx * h / d]];
  const e = c[0][0] * lado + c[0][1] * (arriba ? -.7 : .7) > c[1][0] * lado + c[1][1] * (arriba ? -.7 : .7) ? c[0] : c[1];
  return [e, [x, y]];
}
export function brazo(o, lado, manoPose) {
  const st = o.estilo, tinta = st.tinta || TINTA, S = [lado * (st.hombro - 14), st.hombroY ?? 306];
  const [e, w] = ik(S[0], S[1], manoPose[0], manoPose[1], st.brazo1 ?? 158, st.brazo2 ?? 150, lado);
  const ang = Math.atan2(w[1] - e[1], w[0] - e[0]) * 57.3 + 90;
  const m = [mezclar(S[0], e[0], st.manga ?? .62), mezclar(S[1], e[1], st.manga ?? .62)];
  let s = linea(`M${S}L${e}L${w}`, tinta, st.anchoBrazo + 14) + linea(`M${S}L${e}L${w}`, st.piel, st.anchoBrazo);
  if (st.mangaLarga) s = linea(`M${S}L${e}L${mezclar(e[0], w[0], .8)} ${mezclar(e[1], w[1], .8)}`, tinta, st.anchoBrazo + 26) + linea(`M${e}L${w}`, tinta, st.anchoBrazo + 10) + linea(`M${e}L${w}`, st.piel, st.anchoBrazo - 4) + linea(`M${S}L${e}L${mezclar(e[0], w[0], .8)} ${mezclar(e[1], w[1], .8)}`, st.ropa, st.anchoBrazo + 12);
  else if (!st.sinManga) s += linea(`M${S}L${m}`, tinta, st.anchoBrazo + 32) + linea(`M${S}L${m}`, st.ropa2 || st.ropa, st.anchoBrazo + 18);
  const objeto = manoPose[3], R = objeto?.r ?? 0;
  const dibujoObjeto = objeto ? grupo(`translate(${w[0] + (objeto.x || 0)} ${w[1] + (objeto.y ?? -34)}) rotate(${R}) scale(${objeto.s || 1})`, objeto.d) : '';
  return s + dibujoObjeto + grupo(`translate(${w}) rotate(${objeto ? R : ang}) scale(${lado} 1)`, mano(objeto ? 'puno' : manoPose[2] || 'puno', st.piel, tinta));
}
export function pierna(o, lado, pie) {
  const st = o.estilo, tinta = st.tinta || TINTA, H = [lado * st.cadera, st.caderaY ?? 700];
  const [e, w] = ik(H[0], H[1], pie[0], pie[1], st.pierna1 ?? 152, st.pierna2 ?? 152, lado);
  if (st.falda) return linea(`M${H}L${e}L${w}`, tinta, 54) + linea(`M${H}L${e}L${w}`, st.piel, 40) + grupo(`translate(${w}) scale(${lado} 1)`, st.pie(o));
  const c = [mezclar(H[0], e[0], .95), mezclar(H[1], e[1], .95)];
  let s = linea(`M${H}L${e}L${w}`, tinta, st.anchoPierna + 14) + linea(`M${H}L${e}L${w}`, st.corto ? st.piel : st.pantalon, st.anchoPierna);
  if (st.corto) s += linea(`M${H}L${c}`, tinta, st.anchoPierna + 38) + linea(`M${H}L${c}`, st.pantalon, st.anchoPierna + 24);
  else if (st.raya) s += linea(`M${H[0] + lado * 14} ${H[1]}L${e[0] + lado * 14} ${e[1]}L${w[0] + lado * 14} ${w[1]}`, st.raya, 7);
  return s + grupo(`translate(${w}) scale(${lado} 1)`, st.pie(o));
}
export const formaCabeza = (w, alto, mandibula, j, piel, tinta = TINTA) => trazo(`M${-w} 10Q${-w + 2} ${alto - 44 + j * .6} ${-mandibula} ${alto - 10 + j}Q0 ${alto + 12 + j} ${mandibula} ${alto - 10 + j}Q${w - 2} ${alto - 44 + j * .6} ${w} 10Q${w - 8}-74 0-76T${-w} 10z`, piel, tinta);
export const calzado = (color = '#ffffff', acento = '#26c4b4', tinta = TINTA) => () => trazo('M-30-16H26L32 0Q70 6 72 34H-32z', color, tinta) + linea('M-32 30H72', tinta, 16) + linea('M-30 28H70', '#d7d3e2', 7) + linea('M4-4l16-6M14 6l16-6', acento, 6);
export const sandalia = (color, piel, tinta = TINTA) => () => trazo('M-30-10H26Q62 6 58 26H-32z', piel, tinta) + linea('M-40 32H64', tinta, 20) + linea('M-40 32H64', color, 9) + linea('M-20 24Q14-22 42 22', tinta, 20) + linea('M-20 24Q14-22 42 22', color, 10);
export const zapato = (color, tinta = TINTA) => () => trazo('M-30-12H26L32 4Q66 8 68 34H-32z', color, tinta);
export function crearEstilo(o = {}) {
  const st = {
    piel: '#b0713f', pielOscura: '#80491f', anchoCabeza: 98, altoCabeza: 204, mandibula: 26,
    hombro: 112, anchoBrazo: 42, manga: .7, ropa: '#3a7bd5', cadera: 36, anchoPierna: 50,
    pantalon: '#2c2a4a', nariz: 0, bocaY: 150, peloColor: '#2a1a1e', tinta: TINTA, ...o
  };
  st.pie = o.pie || calzado(o.calzadoColor, o.calzadoAcento, st.tinta);
  st.torso = o.torso || (() => trazo('M-60 236Q-132 246-136 330L-120 712Q0 744 120 712L136 330Q132 246 60 236Q0 280-60 236z', st.ropa, st.tinta) + sombra('M136 330L120 712Q90 722 70 726Q100 480 96 250Q132 260 136 330z', .16));
  st.pelo = o.pelo || (() => trazo(`M${-st.anchoCabeza - 4} 36Q${-st.anchoCabeza - 14} -30 ${-st.anchoCabeza + 6} -60Q0-104 ${st.anchoCabeza - 6} -60Q${st.anchoCabeza + 14} -30 ${st.anchoCabeza + 4} 36L${st.anchoCabeza - 6} 2Q60-36 0-36T${-st.anchoCabeza + 6} 2z`, st.peloColor, st.tinta));
  st.barba = o.barba || (() => '');
  return st;
}
export function persona(o) {
  const st = o.estilo, tinta = st.tinta || TINTA;
  o = { boca: [36, 1, 6], e: 1, px: 0, py: 0, pr: 14, parpado: 0, cejaInterior: 0, cejaExterior: 0, cejaY: 0, giro: 0, inclinacion: 0, balanceo: 0, t: 0, pies: [[-44, 1000], [44, 1000]], gafas: 0, amplitud: 0, ...o };
  const j = o.boca[1] > 26 ? (o.boca[1] - 26) * .5 : 0;
  o.mandibula = j;
  const T = o.giro * 24, piel = st.piel;
  const piernas = o.solo ? '' : pierna(o, -1, o.pies[0]) + pierna(o, 1, o.pies[1]);
  const respiracion = Math.sin(o.t * 2.4 + (o.fase || 0)) * 3;
  let f = elipse(-st.anchoCabeza - 2 - T * .25, 72, 19 - o.giro * 6, 28, piel, tinta) + elipse(st.anchoCabeza + 2 - T * .25, 72, 19 + o.giro * 6, 28, piel, tinta) + formaCabeza(st.anchoCabeza, st.altoCabeza, st.mandibula, j, piel, tinta);
  if (!o.espalda) {
    f += sombra(`M${st.anchoCabeza - 34} -30Q${st.anchoCabeza - 20} 120 24 ${st.altoCabeza + 2 + j}Q${st.anchoCabeza - 4} ${st.altoCabeza - 36} ${st.anchoCabeza} 10z`, .15);
    if (st.barbaDetras) f += st.barba(o, T);
    f += elipse(-62 + T, 128, 20, 13, '#e0533f', 'none', 0, 'opacity=".28"') + elipse(62 + T, 128, 20, 13, '#e0533f', 'none', 0, 'opacity=".28"');
    const ey = 58, dx = 42;
    if (o.feliz) f += [-1, 1].map(s => linea(`M${s * dx + T - 30} ${ey + 10}Q${s * dx + T} ${ey - 34} ${s * dx + T + 30} ${ey + 10}`, tinta, 11)).join('');
    else f += [-1, 1].map(s => ojo(s * dx + T, ey, { e: o.e * (s < 0 ? o.eIzquierda || 1 : 1), px: o.px + T * .3, py: o.py, pr: o.pr, parpado: Math.max(o.parpado, parpadeo(o.t, o.fase || 0)), piel, rx: 32 - Math.max(0, s * o.giro) * 5, ry: 36, tinta, iris: st.iris })).join('');
    if (st.pestanas && !o.feliz) f += [-1, 1].map(s => linea(`M${s * (dx + 30) + T} ${ey - 12}l${s * 12}-10`, tinta, 6)).join('');
    f += linea(`M${-78 + T} ${8 + o.cejaY + o.cejaExterior}Q${-48 + T} ${-12 + o.cejaY} ${-14 + T} ${4 + o.cejaY + o.cejaInterior}`, tinta, 13) + linea(`M${14 + T} ${4 + o.cejaY + o.cejaInterior + (o.cejaDerecha || 0)}Q${48 + T} ${-12 + o.cejaY + (o.cejaDerecha || 0) * 1.6} ${78 + T} ${8 + o.cejaY + o.cejaExterior + (o.cejaDerecha || 0)}`, tinta, 13);
    f += st.nariz ? trazo(`M${T * 1.4 - 17} 108Q${T * 1.4} 78 ${T * 1.4 + 17} 108Q${T * 1.4 + 20} 122 ${T * 1.4} 122T${T * 1.4 - 17} 108z`, piel, tinta, 6) : linea(`M${T * 1.4 - 9} 100q9 15 21 2`, st.pielOscura, 8);
    f += boca(T * 1.1, st.bocaY ?? 150, [o.boca[0] * .94, o.boca[1] * .86, o.boca[2]], { diente: st.diente, tinta });
    if (!st.barbaDetras) f += st.barba(o, T);
    if (o.sudor) for (let i = 0; i < 3; i++) { const u = (o.t * 1.3 + i * .33) % 1, d = i % 2 ? 1 : -1; f += trazo(`M${d * (st.anchoCabeza + 8 + u * 50)} ${-10 - 60 * Math.sin(u * 2.6) - 13}q-12 18 0 25q12-7 0-25z`, '#8fe3ff', tinta, 4, `opacity="${1 - u * u}"`); }
    if (o.lagrima) f += trazo(`M${-52 + T} ${98 + o.lagrima * 70}q-14 22 0 31q14-9 0-31z`, '#8fe3ff', tinta, 4);
  }
  f += st.pelo(o);
  if (o.espalda) f += trazo(`M${-st.anchoCabeza + 2} -34Q${-st.anchoCabeza - 4} 120-52 172Q0 184 52 172Q${st.anchoCabeza + 4} 120 ${st.anchoCabeza - 2} -34Q0-60 ${-st.anchoCabeza + 2} -34z`, st.peloColor || '#2a1a1e', tinta, 5);
  if (st.gafas && !o.espalda) {
    const y = mezclar(-30, 58, o.gafas) + (o.gafasY || 0), T2 = T * mezclar(.5, 1, o.gafas);
    f += linea(`M${-st.anchoCabeza} ${y - 6}L${-84 + T2} ${y - 10}M${st.anchoCabeza} ${y - 6}L${84 + T2} ${y - 10}`, tinta, 9) + trazo(`M${-88 + T2} ${y - 26}H${-6 + T2}Q${-6 + T2} ${y + 26} ${-46 + T2} ${y + 28}Q${-86 + T2} ${y + 26} ${-88 + T2} ${y - 26}zM${6 + T2} ${y - 26}H${88 + T2}Q${86 + T2} ${y + 26} ${46 + T2} ${y + 28}Q${6 + T2} ${y + 26} ${6 + T2} ${y - 26}z`, st.gafasColor || '#1f1830', tinta) + linea(`M${-8 + T2} ${y - 18}h16`, tinta, 8) + linea(`M${-72 + T2} ${y - 12}l22 24M${22 + T2} ${y - 12}l22 24`, '#8f7cd0', 7);
  }
  const arriba = (st.detras ? grupo(`rotate(${o.inclinacion} 0 200)`, st.detras(o)) : '') + st.torso(o) + trazo('M-32 184h64v66q-32 28-64 0z', st.pielOscura, tinta) + (st.cuello ? st.cuello(o) : '') + grupo(`translate(0 ${-o.amplitud * (o.habla ? 26 : 0)}) rotate(${o.inclinacion} 0 200)`, f);
  const brazos = (o.manoIzquierda ? brazo(o, -1, o.manoIzquierda) : '') + (o.manoDerecha ? brazo(o, 1, o.manoDerecha) : '');
  return piernas + grupo(`translate(0 ${respiracion + (o.dy || 0)}) rotate(${o.balanceo} 0 690) scale(1 ${o.aplastar || 1})`, o.brazosAtras ? brazos + arriba : arriba + brazos).replace(/undefined/g, '');
}
export const poner = (o, x, y, escala = .95) => grupo(`translate(${x} ${y}) scale(${escala})`, `<ellipse cx="0" cy="1036" rx="150" ry="18" fill="#3a0f4a" opacity="${o.solo ? 0 : .28}"/>` + persona(o));
export const paso = (t, activo = 1, velocidad = 8.7) => {
  const a = Math.sin(t * velocidad), b = Math.sin(t * velocidad + Math.PI);
  return { pies: [[-40, 1000 - Math.max(0, a) * 64 * activo], [40, 1000 - Math.max(0, b) * 64 * activo]], dy: -Math.abs(Math.cos(t * velocidad)) * 14 * activo, balanceo: a * 2.2 * activo };
};
export const objeto = (d, o = {}) => ({ d, ...o });
export const flor = (x, y, escala = 1, rotacion = 0, colores = {}) => grupo(`translate(${x} ${y}) rotate(${rotacion}) scale(${escala})`, linea('M0 10Q-6 44 4 78', TINTA, 13) + linea('M0 10Q-6 44 4 78', colores.tallo || '#3f9e5b', 6) + trazo('M0 46Q24 28 34 42Q22 58 0 52z', colores.hoja || '#4fb768', TINTA, 5) + trazo('M-30-8Q-34-36-10-38Q0-50 14-38Q36-34 30-8Q22 18 0 18T-30-8z', colores.petalo || '#f0325c', TINTA, 6) + linea('M-12-14Q0-30 13-16Q12 0 0 0Q-12-2-6-12Q0-18 5-11', colores.centro || '#a8123c', 5));
export const corazon = (x, y, escala = 1, color = '#e23c3c') => grupo(`translate(${x} ${y}) scale(${escala})`, trazo('M0 26Q-38 0-28-20Q-14-36 0-14Q14-36 28-20Q38 0 0 26z', color, TINTA, 6));
export const telefono = (frente = true, pantalla = '#7fe3ff', cuerpo = '#26c4b4') => frente ? trazo('M-34-64Q-34-74-24-74H24Q34-74 34-64V54Q34 64 24 64H-24Q-34 64-34 54z', '#1d1a2b') + `<rect x="-27" y="-62" width="54" height="112" rx="5" fill="${pantalla}"/>` : trazo('M-34-64Q-34-74-24-74H24Q34-74 34-64V54Q34 64 24 64H-24Q-34 64-34 54z', cuerpo) + trazo('M-26-66h26q6 0 6 6v26q0 6-6 6h-26z', '#1d8f84', TINTA, 4) + elipse(-13, -54, 6, 6, '#111', TINTA, 2) + elipse(-13, -38, 6, 6, '#111', TINTA, 2) + corazon(8, 18, .5, '#fff');
export const libreta = (color = '#c23b4b') => trazo('M-44-54H40V54H-44z', color) + trazo('M-32-54H40V46H-32z', '#fff', TINTA, 5) + linea('M-20-30H28M-20-10H28M-20 10H28M-20 30H10', '#8f8aa8', 5) + linea('M-44-40v80', '#7d1f30', 6);
