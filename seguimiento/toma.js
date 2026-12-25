const Seguimiento = (() => {
  let DAT = null, CFG = {}, W = 1080, H = 1920, ES = 1, lienzoEl = null, listoYa = false;
  const PALETAS = [
    { tela: '#3a5a8c', piel: '#d99b74', pantalon: '#23222a' },
    { tela: '#8c3a4a', piel: '#e6ab90', pantalon: '#2a2d3b' },
    { tela: '#3a8c5a', piel: '#8f5b3e', pantalon: '#1b1b21' },
    { tela: '#6a4a8c', piel: '#a87050', pantalon: '#23222a' }
  ];
  const mueve = (d, dx, dy = 0) => ({ ...d, h: d.h && [d.h[0] + dx, d.h[1] + dy], k: d.k && d.k.map(p => p && [p[0] + dx, p[1] + dy, p[2]]) });
  const bocaEn = (datos, id, n) => {
    const v = datos && datos.b && datos.b[id] ? datos.b[id][cl(n, 0, datos.b[id].length - 1)] : 0;
    return Array.isArray(v) ? v[0] : (v || 0);
  };
  const camaraEn = (cam, n, ancho, alto) => {
    if (!cam) return [ancho / 2, alto / 2, 1];
    if (typeof cam[0] === 'number') return cam;
    let i = 0;
    while (i + 1 < cam.length && cam[i + 1][0] <= n) i++;
    if (i + 1 >= cam.length) return cam[i].slice(1);
    const u = suave((n - cam[i][0]) / (cam[i + 1][0] - cam[i][0]));
    return [1, 2, 3].map(k => mx(cam[i][k], cam[i + 1][k], u));
  };
  const tomaEn = n => (CFG.tomas || []).find(t => n >= t.desde && n <= t.hasta) || null;
  function modos() {
    const cortes = CFG.segmentos || (CFG.tomas || []).map(t => [t.desde, t.hasta]);
    const tramos = cortes.length ? cortes : [[1, DAT.fotogramas || DAT.c.length - 1]];
    const ids = [...new Set(DAT.c.flatMap(c => (c || []).map(d => d.id)))];
    for (const q of ids) for (const [desde, hasta] of tramos) {
      const D = [];
      for (let n = desde; n <= hasta && n < DAT.c.length; n++) for (const d of DAT.c[n] || []) if (d.id === q) { d.n = n; D.push(d); }
      if (!D.length) continue;
      const suaviza = (f, put) => {
        let r = [];
        for (const d of D) { const v = f(d), u = r[r.length - 1]; if (u && u.v === v) u.d.push(d); else r.push({ v, d: [d] }); }
        for (;;) {
          if (r.length < 2) break;
          let i = 0;
          r.forEach((a, j) => { if (a.d.length < r[i].d.length) i = j; });
          if (r[i].d.length >= (CFG.modoMinimo || 10)) break;
          const a = r[i - 1], b = r[i + 1], t = !a ? b : !b ? a : a.d.length >= b.d.length ? a : b;
          r[i].v = t.v;
          const m = [];
          for (const a2 of r) { const u = m[m.length - 1]; if (u && u.v === a2.v) u.d = u.d.concat(a2.d); else m.push(a2); }
          r = m;
        }
        for (const a of r) for (const d of a.d) put(d, a.v);
      };
      const U = (CFG.umbral || {})[q] ?? .86;
      suaviza(d => ((d.b || 0) > .55 ? 'E' : Math.abs(d.f || 0) >= U ? 'P' : 'F') + ((d.f || 0) < 0 ? '-' : '+'),
        (d, v) => { d.mc = v[0]; d.ms = v[1] === '-' ? -1 : 1; });
      suaviza(d => {
        if (!d.k || !d.k[0] || !d.k[1]) return 'E';
        const ancho = (CFG.anchos || {})[q] || 100;
        const z = cl((d.k[0][0] - d.k[1][0]) / (1.72 * ancho * (d.s || 1)), -1, 1);
        return ((d.b || 0) > .5 && z < .25) || z < -.38 ? 'E' : Math.abs(z) < .38 ? 'L' : 'F';
      }, (d, v) => { d.mb = v; });
    }
  }
  const sombra = (d, al = .22) => {
    if (!d.k || !d.k[10] || !d.k[11]) return;
    const a = d.k[10], b = d.k[11], s = d.s || (d.u ? d.u / 150 : 1);
    x.globalAlpha = al;
    EL((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 34 * s, Math.abs(a[0] - b[0]) / 2 + 70 * s, 20 * s, CFG.sombraColor || '#1a1020', null, 0);
    x.globalAlpha = 1;
  };
  const gotas = (d, n) => {
    const s = d.s || (d.u ? d.u / 150 : 1);
    for (let i = 0; i < 5; i++) {
      const t = ((n + i * 7) % 26) / 26, lado = i % 2 ? 1 : -1;
      const X = d.h[0] + lado * (70 + t * 70 + i * 5) * s, Y = d.h[1] + (-60 - 90 * t + 190 * t * t) * s;
      x.globalAlpha = 1 - t * t;
      x.save(); x.translate(X, Y); x.rotate(lado * (1.1 - 1.6 * t)); x.scale(s, s);
      P('M0 -13C9 0 9 11 0 11C-9 11 -9 0 0 -13Z', '#8fd4f5', TINTA, 3);
      x.restore();
    }
    x.globalAlpha = 1;
  };
  const miembro = (a, b, grosor, color) => {
    if (!a || !b) return;
    L([a, b], TINTA, grosor + 7);
    L([a, b], color, grosor);
  };
  const pegatinaPersona = (d, n) => {
    const ids = [...new Set(DAT.c.flatMap(c => (c || []).map(q => q.id)))];
    const pal = (CFG.colores || {})[d.id] || PALETAS[Math.max(0, ids.indexOf(d.id)) % PALETAS.length];
    const s = d.s || (d.u ? d.u / 150 : 1);
    const k = d.k || [];
    const j = i => k[i] ? [k[i][0], k[i][1]] : null;
    miembro(j(6), j(8), 34 * s, pal.pantalon); miembro(j(8), j(10), 26 * s, pal.pantalon);
    miembro(j(7), j(9), 34 * s, pal.pantalon); miembro(j(9), j(11), 26 * s, pal.pantalon);
    miembro(j(1), j(3), 26 * s, pal.tela); miembro(j(3), j(5), 20 * s, pal.piel);
    if (j(0) && j(1) && j(6) && j(7)) PO([j(0), j(1), j(7), j(6)], pal.tela, TINTA, 4 * s);
    miembro(j(0), j(2), 26 * s, pal.tela); miembro(j(2), j(4), 20 * s, pal.piel);
    if (d.h) {
      const r = (d.u ? d.u * .34 : 52 * s);
      EL(d.h[0], d.h[1], r, r * 1.08, pal.piel, TINTA, 4 * s);
      if ((d.b || 0) <= .55) {
        const f = d.f ?? (d.y !== undefined ? Math.sin(d.y) : 0);
        const ex = f * r * .42, ey = (d.p || 0) * r * .2;
        for (const lado of [-1, 1]) {
          const anchoOjo = r * .16 * (1 - Math.abs(f) * .45);
          EL(d.h[0] + ex + lado * r * .34, d.h[1] + ey - r * .08, Math.max(2, anchoOjo), r * .2, '#ffffff', TINTA, 2 * s);
          EL(d.h[0] + ex + lado * r * .34 + f * r * .06, d.h[1] + ey - r * .08, r * .07, r * .1, TINTA, null, 0);
        }
        const op = bocaEn(DAT, d.id, n);
        EL(d.h[0] + ex, d.h[1] + ey + r * .42, r * .2, Math.max(2, r * .26 * op), op > .08 ? '#5a2430' : pal.piel, TINTA, 2.5 * s);
      }
    }
  };
  const desplaza = (lista, n) => lista.map(d => {
    let out = d;
    for (const e of CFG.desplaza || []) {
      if (e.id !== d.id || n < e.desde || n > e.hasta) continue;
      const claves = e.claves || [[e.desde, 0, 0], [e.hasta, 0, 0]];
      let i = 0;
      while (i + 1 < claves.length && claves[i + 1][0] <= n) i++;
      if (i + 1 >= claves.length) out = mueve(out, claves[i][1], claves[i][2] || 0);
      else {
        const u = suave((n - claves[i][0]) / (claves[i + 1][0] - claves[i][0]));
        out = mueve(out, mx(claves[i][1], claves[i + 1][1], u), mx(claves[i][2] || 0, claves[i + 1][2] || 0, u));
      }
    }
    return out;
  });
  const ordena = lista => {
    const orden = CFG.orden;
    const rango = d => Array.isArray(orden) ? orden.indexOf(d.id) : (orden || {})[d.id] ?? 0;
    const pie = d => d.k && d.k[10] && d.k[11] ? Math.max(d.k[10][1], d.k[11][1]) : (d.h ? d.h[1] : 0);
    return lista.slice().sort((a, b) => orden ? rango(a) - rango(b) : pie(a) - pie(b));
  };
  async function inicia(cfg = {}) {
    CFG = cfg;
    W = cfg.ancho || 1080;
    H = cfg.alto || 1920;
    ES = cfg.escala || +(new URLSearchParams(location.search).get('e') || 1);
    if (cfg.fuentes && document.fonts) await Promise.all(cfg.fuentes.map(f => document.fonts.load(f, 'Aú')));
    DAT = typeof cfg.datos === 'string' || !cfg.datos
      ? await (await fetch(cfg.datos || 'datos.json')).json()
      : cfg.datos;
    modos();
    lienzoEl = typeof cfg.lienzo === 'string' ? document.querySelector(cfg.lienzo) : (cfg.lienzo || document.querySelector('canvas'));
    lienzoEl.width = W * ES;
    lienzoEl.height = H * ES;
    usa(lienzoEl.getContext('2d'));
    listoYa = true;
    if (cfg.alias !== false && typeof window !== 'undefined') {
      window.cuadro = cuadro;
      window.revisa = revisa;
      window.listoYa = true;
    }
    return DAT;
  }
  function cuadro(n0) {
    const n = cl(Math.round(n0), 0, DAT.c.length - 1);
    const toma = tomaEn(n);
    const [cx, cy, z] = camaraEn((toma && toma.camara) || CFG.camara, n, W, H);
    x.setTransform(ES, 0, 0, ES, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = CFG.fondoColor || '#101018';
    x.fillRect(0, 0, W, H);
    x.setTransform(ES * z, 0, 0, ES * z, ES * (W / 2 - cx * z), ES * (H / 2 - cy * z));
    const fondo = (toma && CFG.fondos && CFG.fondos[toma.fondo]) || CFG.fondo;
    if (fondo) fondo(n, toma, { DAT, CFG, W, H });
    let lista = desplaza((DAT.c[n] || []).slice(), n);
    if (CFG.filtra) lista = CFG.filtra(lista, n, toma);
    lista = ordena(lista);
    if (CFG.sombras !== false) lista.forEach(d => sombra(d));
    const dibuja = CFG.persona || pegatinaPersona;
    for (const d of lista) dibuja(d, n, { DAT, CFG, boca: bocaEn(DAT, d.id, n), toma });
    for (const e of CFG.efectos || []) {
      if (n < e.desde || n > e.hasta) continue;
      const d = lista.find(q => q.id === e.id);
      if (d && e.tipo === 'gotas' && d.h) gotas(d, n);
    }
    if (CFG.frente) CFG.frente(n, toma, { DAT, CFG, W, H, lista });
    x.setTransform(ES, 0, 0, ES, 0, 0);
    if (CFG.vineta) {
      const v = x.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .55, W / 2, H / 2, Math.max(W, H) * .72);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, `rgba(0,0,0,${CFG.vineta})`);
      x.fillStyle = v;
      x.fillRect(0, 0, W, H);
    }
    if (CFG.fundido && n0 > CFG.fundido[0]) {
      x.globalAlpha = cl((n0 - CFG.fundido[0]) / Math.max(1, CFG.fundido[1] - CFG.fundido[0]), 0, 1);
      x.fillStyle = CFG.fundidoColor || '#000000';
      x.fillRect(0, 0, W, H);
      x.globalAlpha = 1;
    }
    return lienzoEl.toDataURL('image/jpeg', CFG.calidad ?? .94);
  }
  function revisa(n0) {
    const n = cl(Math.round(n0), 0, DAT.c.length - 1);
    const toma = tomaEn(n);
    const [cx, cy, z] = camaraEn((toma && toma.camara) || CFG.camara, n, W, H);
    const antes = {};
    for (const d of DAT.c[Math.max(0, n - 3)] || []) antes[d.id] = d.h;
    const o = {};
    for (const d of desplaza((DAT.c[n] || []).slice(), n)) {
      if (!d.h) continue;
      const s = d.s || (d.u ? d.u / 150 : 1);
      const r = (d.u ? d.u * .34 : 52 * s) * z;
      const pie = d.k && d.k[10] && d.k[11] ? Math.max(d.k[10][1], d.k[11][1]) : d.h[1] + 300 * s;
      const mov = antes[d.id] ? Math.hypot(d.h[0] - antes[d.id][0], d.h[1] - antes[d.id][1]) > 2 : false;
      o[d.id] = [W / 2 + (d.h[0] - cx) * z, H / 2 + (d.h[1] - cy) * z, r,
        pie, H / 2 + (pie - cy) * z, bocaEn(DAT, d.id, n) > .1 ? 1 : 0, mov ? 1 : 0];
    }
    return o;
  }
  return { inicia, cuadro, revisa, mueve, camaraEn, bocaEn, datos: () => DAT, listo: () => listoYa };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Seguimiento;
