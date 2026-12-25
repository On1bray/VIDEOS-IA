import { T, limitar, materialFisico, materialBasico, malla, cajaRedondeada, grupo, resplandor, cilindro, tender, codo } from './base.js';
const v = a => new T.Vector3(...a);
export function crearRobot(o = {}) {
  const colores = { principal: 0x8455ff, oscuro: 0x4b29b8, claro: 0xb79bff, pantalla: 0x06040c, luz: 0xc9a8ff, acento: 0xff7ac0, articulacion: 0x1c1236, ...(o.colores || {}) };
  const tiempos = o.tiempos || null;
  const vio = materialFisico(colores.principal, { roughness: .26, clearcoat: 1, clearcoatRoughness: .08 });
  const osc = materialFisico(colores.oscuro, { roughness: .34 });
  const cla = materialFisico(colores.claro, { roughness: .3 });
  const neg = materialFisico(colores.pantalla, { envMapIntensity: .3, roughness: .08, clearcoat: 1, clearcoatRoughness: .02 });
  const luz = materialBasico(colores.luz);
  const art = materialFisico(colores.articulacion, { roughness: .5 });
  const g = new T.Group(), cuerpo = new T.Group(), cab = new T.Group();
  g.add(cuerpo); cuerpo.add(cab); cab.position.y = .86;
  cab.add(cajaRedondeada(2.5, 1.86, 1.55, .56, vio, 0, .95, 0), cajaRedondeada(2.54, .16, 1.2, .08, osc, 0, .95, -.06), cajaRedondeada(2.12, 1.46, .3, .4, osc, 0, .95, .69), cajaRedondeada(2.0, 1.34, .3, .36, neg, 0, .95, .74));
  const c = document.createElement('canvas'); c.width = 1536; c.height = 1000;
  const x = c.getContext('2d'), tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const cara = new T.Mesh(new T.PlaneGeometry(1.84, 1.198), new T.MeshBasicMaterial({ map: tex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  cara.position.set(0, .95, .897); cara.renderOrder = 3; cab.add(cara);
  for (const s of [-1, 1]) {
    const e = malla(new T.CylinderGeometry(.36, .4, .24, 48), osc, s * 1.33, .95, -.02); e.rotation.z = Math.PI / 2;
    const r = new T.Mesh(new T.TorusGeometry(.24, .035, 16, 48), luz); r.rotation.y = Math.PI / 2; r.position.set(s * 1.456, .95, -.02);
    const q = malla(new T.CylinderGeometry(.13, .13, .27, 32), cla, s * 1.33, .95, -.02); q.rotation.z = Math.PI / 2;
    cab.add(e, r, q);
  }
  const ant = new T.Group(); ant.position.set(0, 1.86, -.05);
  ant.add(malla(new T.CylinderGeometry(.13, .2, .14, 32), osc, 0, .05, 0), malla(new T.CylinderGeometry(.038, .05, .5, 20), cla, 0, .32, 0));
  const bola = malla(new T.SphereGeometry(.15, 32, 24), materialBasico(o.colorBola ?? 0xd6b8ff), 0, .66, 0, 0);
  const hal = resplandor(o.colorResplandor ?? 0x9a5cff, 1.6, 1.6, .9, 0, .66, .05);
  ant.add(bola, hal); cab.add(ant);
  cuerpo.add(malla(new T.CylinderGeometry(.34, .4, .34, 40), art, 0, .82, 0), cajaRedondeada(1.62, 1.42, 1.12, .54, vio, 0, .05, 0));
  const pe = cajaRedondeada(.74, .74, .14, .18, neg, 0, .16, .53); cuerpo.add(pe);
  if (o.icono) {
    const em = new T.Mesh(new T.PlaneGeometry(.56, .56), new T.MeshBasicMaterial({ map: o.icono, transparent: true, toneMapped: false }));
    em.position.set(0, .16, .606); em.renderOrder = 3; cuerpo.add(em);
  }
  cuerpo.add(malla(new T.CylinderGeometry(.5, .34, .24, 48), osc, 0, -.74, 0));
  const an = new T.Mesh(new T.TorusGeometry(.36, .05, 16, 60), luz); an.rotation.x = Math.PI / 2; an.position.y = -.88;
  const ha = resplandor(o.colorResplandor ?? 0x8b4dff, 2.2, 1.1, .75, 0, -1.0, .1);
  cuerpo.add(an, ha);
  const B = [-1, 1].map(s => {
    const b = { s, h: malla(new T.SphereGeometry(.27, 32, 24), osc), a: cilindro(.14, .16, cla), e: malla(new T.SphereGeometry(.17, 28, 20), osc), f: cilindro(.19, .15, vio), m: new T.Group() };
    const pal = cajaRedondeada(.36, .4, .2, .1, vio, 0, .16, 0), mu = malla(new T.CylinderGeometry(.17, .19, .1, 28), osc, 0, -.05, 0);
    b.d = [-.115, 0, .115].map(dx => { const p = new T.Group(); p.position.set(dx, .33, 0); p.add(malla(new T.CapsuleGeometry(.052, .17, 8, 16), cla, 0, .1, 0)); return p; });
    const pu = new T.Group(); pu.position.set(-s * .18, .12, .03); pu.rotation.z = s * .85;
    pu.add(malla(new T.CapsuleGeometry(.055, .13, 8, 16), cla, 0, .09, 0));
    b.m.add(pal, mu, ...b.d, pu);
    cuerpo.add(b.h, b.a, b.e, b.f, b.m);
    return b;
  });
  g.userData.pose = (t, p = {}) => {
    p = { ry: 0, hy: 0, hp: 0, hz: 0, izquierda: [-1.15, -.55, .35], derecha: [1.15, -.55, .35], gestoIzquierda: 'abierta', gestoDerecha: 'abierta', feliz: 0, mx: 0, my: 0, escala: 1, ...p };
    const r = p.amplitud ?? tiempos?.amplitud(t) ?? 0;
    g.position.set(p.x || 0, (p.y || 0) + .07 * Math.sin(t * 2.1), p.z || 0);
    g.scale.setScalar(p.escala);
    g.rotation.set(p.rx || 0, p.ry, (p.rz || 0) + .018 * Math.sin(t * 1.7));
    cab.rotation.set(p.hp + .03 * Math.sin(t * 1.9) - r * .35, p.hy + .05 * Math.sin(t * 1.13), p.hz + .03 * Math.sin(t * 2.3) + .05 * Math.sin(t * 3.7) * limitar(r * 6));
    cab.position.y = .86 + .02 * Math.sin(t * 2.1 + .6);
    ant.rotation.z = .09 * Math.sin(t * 5.1) + .06 * Math.sin(t * 3.1) - p.hy * .12;
    hal.scale.setScalar(.85 + .18 * Math.sin(t * 4) + r * 1.6);
    ha.scale.setScalar(.95 + .1 * Math.sin(t * 7));
    ha.rotation.y = hal.rotation.y = -p.ry;
    B.forEach(b => {
      const S = v([b.s * .86, .36, 0]), H = v(b.s < 0 ? p.izquierda : p.derecha);
      H.y += .03 * Math.sin(t * 2.3 + b.s) + r * .18;
      H.x += .02 * Math.sin(t * 1.7 + b.s);
      const E = codo(S, H, .72, .74, v([b.s * .8, -.75, -.35]));
      b.h.position.copy(S); b.e.position.copy(E);
      tender(b.a, S, E); tender(b.f, E, H);
      b.m.position.copy(H);
      b.m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3().subVectors(H, E).normalize());
      const gesto = b.s < 0 ? p.gestoIzquierda : p.gestoDerecha;
      b.m.rotateY(b.s < 0 ? (p.giroIzquierda || 0) : (p.giroDerecha || 0));
      b.d.forEach((dedo, i) => {
        const cr = gesto == 'punta' ? (i == 1 ? 0 : 1.75) : gesto == 'puno' ? 1.7 : .12 + .08 * Math.sin(t * 3 + i);
        dedo.rotation.set(cr, 0, (1 - i) * (gesto == 'abierta' ? .16 : 0));
      });
    });
    const w = c.width, h = c.height;
    x.clearRect(0, 0, w, h); x.save(); x.translate(w / 2 + p.mx * 70, h / 2 - 20 - p.my * 50);
    const u = (t + .4) % 3.1, bl = u < .07 ? .12 : u < .13 ? .5 : 1;
    x.fillStyle = o.colorOjos || '#fff'; x.strokeStyle = o.colorOjos || '#fff'; x.lineCap = 'round';
    x.shadowColor = o.sombraOjos || '#b48cff'; x.shadowBlur = 60;
    for (const s of [-1, 1]) {
      const X = s * 330;
      if (p.feliz > .5) { x.lineWidth = 62; x.beginPath(); x.arc(X, 40, 118, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); }
      else { const H = 290 * bl * (1 + (p.sorpresa || 0) * .14) * (1 + r * .25); x.beginPath(); x.roundRect(X - 88, -60 - H / 2, 176, H, Math.min(88, H / 2)); x.fill(); }
    }
    const bocaForma = p.boca ?? tiempos?.boca(t, p.quien);
    x.shadowColor = o.sombraBoca || '#ff5cb0'; x.shadowBlur = 46;
    x.fillStyle = x.strokeStyle = o.colorBoca || '#ff86c6';
    if (bocaForma && bocaForma[1] > .09) {
      const W = bocaForma[0] * 300, H = Math.max(26, bocaForma[1] * 200);
      x.beginPath(); x.roundRect(-W / 2, 215 - H * .4, W, H, Math.min(W, H) / 2); x.fill();
      if (H > 70) { x.shadowBlur = 0; x.fillStyle = o.colorBocaInterior || '#7c1650'; x.beginPath(); x.roundRect(-W / 2 + 20, 215 - H * .4 + 20, W - 40, H - 40, Math.min(W - 40, H - 40) / 2); x.fill(); }
    } else { x.lineWidth = 27; x.beginPath(); x.arc(0, 150, p.feliz > .5 ? 122 : 104, Math.PI * .2, Math.PI * .8); x.stroke(); }
    x.restore(); tex.needsUpdate = true;
  };
  g.userData.materialPantalla = neg;
  return g;
}
export function crearPersona(o = {}) {
  o = { piel: 0xa8683f, ropa: 0x3a7bd5, pelo: 0x2a1a1e, ...o };
  const SK = materialFisico(o.piel, { roughness: .55, clearcoat: .15 });
  const RO = materialFisico(o.ropa, { roughness: .75, clearcoat: 0 });
  const PE = materialFisico(o.pelo, { roughness: .6, clearcoat: .2 });
  const g = new T.Group(), H = new T.Group();
  const to = malla(new T.CapsuleGeometry(.5, .75, 12, 32), RO, 0, -.75, 0); to.scale.set(1.05, 1, .72);
  g.add(to, malla(new T.CylinderGeometry(.17, .2, .4, 24), SK, 0, .12, 0));
  const cu = malla(new T.TorusGeometry(.23, .07, 14, 32), RO, 0, .03, .02); cu.rotation.x = Math.PI / 2;
  g.add(cu, H); H.position.y = .2;
  const ca = malla(new T.SphereGeometry(.5, 48, 36), SK, 0, .48, 0); ca.scale.set(.9, 1.06, .92);
  const mj = malla(new T.SphereGeometry(.38, 36, 28), SK, 0, .24, .06); mj.scale.set(.93, .8, .92);
  H.add(ca, mj);
  for (const s of [-1, 1]) {
    H.add(malla(new T.SphereGeometry(.1, 20, 16), SK, s * .46, .44, -.02));
    const e = malla(new T.SphereGeometry(.098, 24, 18), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .2 }), s * .17, .5, .38, 0);
    e.scale.set(.95, 1.1, .62); H.add(e);
  }
  const iris = [-1, 1].map(s => { const q = malla(new T.SphereGeometry(.054, 20, 16), new T.MeshStandardMaterial({ color: o.iris ?? 0x2a140c, roughness: .12 }), s * .17, .5, .432, 0); q.scale.z = .45; H.add(q); return q; });
  const par = [-1, 1].map(s => { const q = malla(new T.SphereGeometry(.108, 24, 18), SK, s * .17, .5, .376, 0); q.scale.set(1, 1.1, .68); H.add(q); return q; });
  const ce = [-1, 1].map(s => { const q = malla(new T.CapsuleGeometry(.024, .15, 6, 12), PE, s * .175, .68, .41, 0); q.rotation.z = Math.PI / 2 - s * .12; H.add(q); return q; });
  const na = malla(new T.SphereGeometry(.07, 20, 16), SK, 0, .36, .47, 0); na.scale.set(.9, 1, .8); H.add(na);
  const bo = malla(new T.SphereGeometry(.11, 24, 16), new T.MeshStandardMaterial({ color: 0x5a1420, roughness: .5 }), 0, .17, .375, 0);
  const di = malla(new T.SphereGeometry(.1, 20, 12), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .3 }), 0, .2, .385, 0);
  H.add(bo, di);
  const cs = (r, p0, p1, sx, sy, sz, y, z) => { const q = malla(new T.SphereGeometry(r, 48, 30, 0, Math.PI * 2, 0, p1), PE, 0, y, z); q.scale.set(sx, sy, sz); q.rotation.x = p0; return q; };
  if (o.peloLargo) {
    H.add(cs(.54, -.5, 1.75, .97, 1.06, .97, .5, -.03));
    const b = malla(new T.CapsuleGeometry(.36, .5, 10, 28), PE, 0, .12, -.26); b.scale.set(1.25, 1, .62); H.add(b);
    for (const s of [-1, 1]) { const mm = malla(new T.CapsuleGeometry(.11, .5, 8, 18), PE, s * .44, .22, .02); mm.rotation.z = s * .1; H.add(mm); }
  } else {
    H.add(cs(.525, -.55, 1.42, .95, 1.1, .98, .52, -.02));
    for (let i = 0; i < 9; i++) H.add(malla(new T.SphereGeometry(.17, 18, 14), PE, -.32 + (i % 5) * .16, .97 + (i > 4 ? -.02 : .02), .17 - (i > 4 ? .24 : 0)));
    if (o.barba) { const b = malla(new T.SphereGeometry(.4, 36, 20, 0, Math.PI * 2, Math.PI * .56, Math.PI * .44), PE, 0, .27, .06); b.scale.set(.98, .86, .98); H.add(b); }
  }
  if (o.audifonos) {
    H.add(malla(new T.TorusGeometry(.53, .035, 12, 40, Math.PI), materialFisico(o.colorAudifonos ?? 0x1a1428), 0, .5, -.02));
    for (const s of [-1, 1]) { const cc = malla(new T.CylinderGeometry(.15, .15, .12, 28), materialFisico(o.colorAudifonosAcento ?? 0x8a5cff), s * .52, .46, -.02); cc.rotation.z = Math.PI / 2; H.add(cc); }
  }
  const B = [-1, 1].map(s => {
    const b = { s, h: malla(new T.SphereGeometry(.19, 24, 18), RO), a: cilindro(.14, .18, RO), e: malla(new T.SphereGeometry(.14, 20, 16), RO), f: cilindro(.1, .13, o.mangaCorta ? SK : RO), m: new T.Group() };
    b.m.add(cajaRedondeada(.2, .24, .11, .055, SK, 0, .1, 0));
    for (let i = 0; i < 4; i++) b.m.add(malla(new T.CapsuleGeometry(.026, .11, 6, 10), SK, -.072 + i * .048, .27 - (i == 0 || i == 3 ? .02 : 0), 0));
    const p = malla(new T.CapsuleGeometry(.03, .09, 6, 10), SK, -s * .12, .12, .02); p.rotation.z = s * .7; b.m.add(p);
    g.add(b.h, b.a, b.e, b.f, b.m);
    return b;
  });
  g.userData = {
    cabeza: H,
    pose(t, q = {}) {
      q = { hy: 0, hp: 0, hz: 0, habla: 0, sonrie: 0, izquierda: [-.5, -1.15, .6], derecha: [.5, -1.15, .6], px: 0, py: 0, ...q };
      H.rotation.set(q.hp + .04 * Math.sin(t * 2.7), q.hy + .06 * Math.sin(t * 1.6), q.hz + .04 * Math.sin(t * 2.2));
      const k = q.habla ? Math.abs(Math.sin(t * 11.3) * Math.sin(t * 7.1 + 1)) * .9 + .1 : 0;
      bo.scale.set(.95 + q.sonrie * .35 - k * .2, .16 + k * .75 + q.sonrie * .25, .5);
      di.scale.set(.85 + q.sonrie * .35 - k * .2, .1 + q.sonrie * .18, .5);
      di.visible = k > .2 || q.sonrie > .3;
      di.position.y = .2 + .02 * q.sonrie;
      const u = (t + (o.fase || 0)) % 2.9, b = u < .1 ? 1 : 0;
      par.forEach(p => p.position.set(p.position.x, b ? .5 : .545, b ? .384 : .34));
      iris.forEach((p, i) => p.position.set((i ? .17 : -.17) + q.px * .035, .5 + q.py * .03, .432));
      ce.forEach(cc => cc.position.y = .68 + .03 * k + .03 * q.sonrie);
      B.forEach(bb => {
        const S = v([bb.s * .5, -.28, 0]), M = v(bb.s < 0 ? q.izquierda : q.derecha);
        const E = codo(S, M, .62, .62, v([bb.s * .7, -.8, -.4]));
        bb.h.position.copy(S); bb.e.position.copy(E);
        tender(bb.a, S, E); tender(bb.f, E, M);
        bb.m.position.copy(M);
        bb.m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3().subVectors(M, E).normalize());
        bb.m.rotateY(bb.s * (q.giroMano || 0));
      });
    }
  };
  return g;
}
export function crearEstudio(o = {}) {
  const colores = { pared: 0x20505a, liston: 0x8a5232, mesa: 0x7a4a2c, neon: 0xff8ad0, neonCentro: 0xfff0fa, planta: 0x2f8a55, microfono: 0x15121c, ...(o.colores || {}) };
  const s = new T.Scene();
  if (o.entorno) { s.environment = o.entorno; s.environmentIntensity = o.intensidadEntorno ?? .55; }
  s.add(malla(new T.PlaneGeometry(16, 8), materialFisico(colores.pared, { roughness: .9, clearcoat: 0 }), 0, 1, -2.6));
  for (let i = 0; i < 16; i++) s.add(cajaRedondeada(.22, 3.6, .12, .03, materialFisico(colores.liston, { roughness: .7, clearcoat: 0 }), -3 + i * .4, 1.2, -2.5));
  s.add(cajaRedondeada(6, .16, 1.7, .06, materialFisico(colores.mesa, { roughness: .5 }), 0, -1.3, .9));
  if (o.neon !== false) {
    const neon = grupo(malla(new T.TorusGeometry(.5, .045, 12, 60), materialBasico(colores.neon), 0, 0, 0, 0));
    const tri = new T.Mesh(new T.CylinderGeometry(.26, .26, .05, 3), materialBasico(colores.neonCentro));
    tri.rotation.set(Math.PI / 2, Math.PI / 2, 0); neon.add(tri); neon.position.set(0, 1.75, -2.35);
    s.add(neon, resplandor(colores.neon, 3.4, 3.4, .55, 0, 1.75, -2.2));
  }
  for (const x of [-4.1, 4.1]) s.add(malla(new T.CylinderGeometry(.05, .05, 2.6, 16), materialFisico(0x222222), x, -.4, -1.6), malla(new T.CylinderGeometry(.3, .46, .6, 32, 1, true), materialBasico(0xffd9a0, { side: T.DoubleSide }), x, 1.1, -1.6, 0), resplandor(0xffb060, 3.6, 3.6, .6, x, 1.1, -1.3));
  const planta = new T.Group();
  for (let i = 0; i < 14; i++) {
    const h = malla(new T.SphereGeometry(.3, 16, 12), materialFisico(colores.planta, { roughness: .6 }));
    h.scale.set(.28, 1.15, .12);
    const p = new T.Group(); h.position.y = .42; p.add(h);
    p.rotation.set(Math.sin(i * 2.4) * .6, i * 2.4, .5 + .3 * Math.sin(i));
    planta.add(p);
  }
  planta.position.set(-2.9, -.6, -1.5); s.add(planta);
  const definiciones = o.personas || [
    { piel: 0xa8683f, ropa: 0xf2b431, pelo: 0x1d1216, audifonos: 1, fase: .3, posicion: [-1.15, .15, 0], giro: .34 },
    { piel: 0xd99a6c, ropa: 0x2fa79b, pelo: 0x3a1c14, peloLargo: 1, audifonos: 1, fase: 1.5, posicion: [1.15, .1, 0], giro: -.34 }
  ];
  const personas = definiciones.map(d => {
    const p = crearPersona(d);
    p.position.set(...(d.posicion || [0, 0, 0]));
    p.rotation.y = d.giro || 0;
    s.add(p);
    return p;
  });
  for (const x of [-.72, .72]) {
    const mm = materialFisico(colores.microfono, { roughness: .35 });
    s.add(malla(new T.CapsuleGeometry(.105, .17, 10, 24), mm, x, -.42, .98), malla(new T.CylinderGeometry(.025, .025, .7, 12), mm, x, -.9, .98), malla(new T.CylinderGeometry(.2, .22, .05, 28), mm, x, -1.2, .98));
  }
  (o.tazas || [[1.9, 0xffffff], [-1.9, 0x7b4dff]]).forEach(([x, color]) => s.add(malla(new T.CylinderGeometry(.13, .11, .3, 28), materialFisico(color), x, -1.07, 1.1)));
  const k = new T.DirectionalLight(0xfff0dd, 2.6); k.position.set(2.5, 4, 5);
  const r1 = new T.PointLight(colores.neon, 16, 9); r1.position.set(0, 2, -1.6);
  const r2 = new T.PointLight(0x7a5cff, 26, 10); r2.position.set(-3.6, 2, 1.5);
  s.add(k, r1, r2);
  const camara = new T.PerspectiveCamera(o.fov || 32, o.aspecto || 16 / 9, .1, 40);
  const tomas = o.tomas || [[0, .5, 6.6, 0, .22, 0], [-.9, .62, 4.1, -1.1, .52, 0], [.9, .58, 4.1, 1.1, .48, 0], [.35, .75, 5.0, .1, .42, 0]];
  return {
    escena: s,
    camara,
    personas,
    pose(toma, t, hablando = null) {
      const habA = hablando !== null ? hablando === 0 : toma == 1 || (toma == 0 && (t % 5) < 2.8) || toma == 3;
      const gesto = (f, a) => [a[0] + .16 * Math.sin(t * 3.1 + f), a[1] + .2 * Math.sin(t * 4.3 + f * 2), a[2]];
      if (personas[0]) personas[0].userData.pose(t, { habla: habA ? 1 : 0, sonrie: toma == 3 ? 1 : toma == 0 ? .4 : 0, hy: toma == 1 ? -.12 : .3, hz: toma == 3 ? .14 * Math.sin(t * 6) : 0, hp: toma == 3 ? -.16 + .06 * Math.sin(t * 9) : 0, izquierda: habA ? gesto(0, [-.62, -.42, .62]) : [-.45, -1.2, .62], derecha: toma == 1 ? gesto(1.7, [.62, -.38, .6]) : [.42, -1.2, .62], px: toma == 1 ? .3 : .8 });
      if (personas[1]) personas[1].userData.pose(t + 1, { habla: hablando !== null ? hablando === 1 : toma == 2 || (toma == 0 && !habA) ? 1 : 0, sonrie: toma == 3 ? 1 : .35, hy: toma == 2 ? .12 : -.35, hz: toma == 3 ? .12 * Math.sin(t * 6.4 + 1) : 0, hp: toma == 3 ? -.12 + .06 * Math.sin(t * 8 + 1) : 0, derecha: toma == 2 ? gesto(.6, [.62, -.4, .62]) : [.45, -1.2, .62], izquierda: toma == 2 ? gesto(2.4, [-.6, -.36, .6]) : toma == 3 ? [-.12, -.35, .55] : [-.42, -1.2, .62], px: toma == 2 ? -.3 : -.8 });
      const q = tomas[toma] || tomas[0];
      camara.position.set(q[0] + .1 * Math.sin(t * .5), q[1], q[2]);
      camara.lookAt(q[3], q[4], q[5]);
      camara.updateMatrixWorld();
    },
    cara(indice) {
      const p = new T.Vector3(0, .42, .2);
      s.updateMatrixWorld();
      personas[indice].userData.cabeza.localToWorld(p).project(camara);
      return [p.x * .5 + .5, p.y * .5 + .5];
    }
  };
}
