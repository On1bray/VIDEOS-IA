const pegatina = (o = {}) => {
  const X = o.x || 0, Y = o.y || 0, k = o.escala || 1, forma = o.forma || 'ovalo';
  const fondo = o.fondo || '#ffffff', borde = o.borde || TINTA, acento = o.acento || '#cf1f30';
  const texto = o.texto || '', subtexto = o.subtexto || '', fuente = o.fuente || 'sans-serif';
  const ancho = o.ancho || 120, alto = o.alto || 84, grosor = o.grosor ?? 3;
  x.save(); x.translate(X, Y); x.rotate(o.rotacion || 0); x.scale(k, k);
  if (forma === 'rectangulo') R(-ancho / 2, -alto / 2, ancho, alto, fondo, borde, grosor, o.radio ?? 10);
  else if (forma === 'circulo') EL(0, 0, ancho / 2, ancho / 2, fondo, borde, grosor);
  else if (forma === 'escudo') C([[-ancho / 2, -alto / 2], [0, -alto * .62], [ancho / 2, -alto / 2], [ancho * .42, alto * .18], [0, alto * .62], [-ancho * .42, alto * .18]], fondo, borde, grosor);
  else if (forma === 'estrella') {
    const puntas = o.puntas || 12, pts = [];
    for (let i = 0; i < puntas * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / puntas, r = i % 2 ? .78 : 1; pts.push([Math.cos(a) * ancho / 2 * r, Math.sin(a) * alto / 2 * r]); }
    PO(pts, fondo, borde, grosor);
  } else EL(0, 0, ancho / 2, alto / 2, fondo, borde, grosor);
  if (o.franja) PO([[-ancho / 2, alto * .18], [ancho / 2, alto * .18], [ancho * .42, alto / 2], [-ancho * .42, alto / 2]], acento, null, 0);
  if (texto) TX(texto, 0, subtexto ? -alto * .14 : 0, o.tamano || alto * .34, o.colorTexto || borde, o.contornoTexto || null, o.grosorTexto || 0, o.inclinacion || 0, fuente);
  if (subtexto) TX(subtexto, 0, alto * .22, o.tamanoSub || alto * .2, o.colorSub || acento, null, 0, o.inclinacion || 0, fuente);
  x.restore();
};
const cinta = (o = {}) => {
  const colores = o.colores || ['#cf1f30', '#ffffff', '#2f4fa3'], s = o.escala || 1;
  x.save(); x.translate(o.x || 0, o.y || 0); x.rotate(o.rotacion || 0); x.scale(s, s);
  colores.forEach((c, i) => PO([[0, i * 10], [34, 6 + i * 10], [62, 40 + i * 6], [72, 86], [48, 46 + i * 4], [0, 20 + i * 8]], c, i ? null : TINTA, i ? 0 : 2));
  x.restore();
};
const insignia = (o = {}) => {
  const r = o.radio || 44, colores = o.colores || ['#ffffff', '#cf1f30', '#2f4fa3'];
  x.save(); x.translate(o.x || 0, o.y || 0); x.rotate(o.rotacion || 0);
  EL(0, 0, r, r, colores[0], o.borde || TINTA, o.grosor ?? 3);
  EL(0, 0, r * .78, r * .78, null, colores[1], Math.max(2, r * .07));
  if (o.texto) TX(o.texto, 0, o.subtexto ? -r * .16 : 0, o.tamano || r * .42, o.colorTexto || colores[2], null, 0, 0, o.fuente || 'sans-serif');
  if (o.subtexto) TX(o.subtexto, 0, r * .34, o.tamanoSub || r * .24, o.colorSub || colores[1], null, 0, 0, o.fuente || 'sans-serif');
  x.restore();
};
const letrero = (o = {}) => {
  const ancho = o.ancho || 220, alto = o.alto || 72;
  x.save(); x.translate(o.x || 0, o.y || 0); x.rotate(o.rotacion || 0); x.scale(o.escala || 1, o.escala || 1);
  R(-ancho / 2, -alto / 2, ancho, alto, o.fondo || '#ffffff', o.borde || TINTA, o.grosor ?? 3, o.radio ?? 12);
  if (o.texto) TX(o.texto, 0, o.subtexto ? -alto * .16 : 0, o.tamano || alto * .42, o.colorTexto || TINTA, o.contornoTexto || null, o.grosorTexto || 0, 0, o.fuente || 'sans-serif');
  if (o.subtexto) TX(o.subtexto, 0, alto * .26, o.tamanoSub || alto * .26, o.colorSub || o.acento || '#cf1f30', null, 0, 0, o.fuente || 'sans-serif');
  x.restore();
};
if (typeof module !== 'undefined' && module.exports) module.exports = { pegatina, cinta, insignia, letrero };
