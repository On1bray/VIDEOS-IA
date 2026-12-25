import json
import os
from multiprocessing import Pool

import numpy as np

try:
    import bpy
    from mathutils import Vector
except ImportError:
    bpy = None
    Vector = None

try:
    from materiales import lineal, rgb
except ImportError:
    def lineal(h):
        h = h.lstrip('#')
        return np.array([((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (0, 2, 4)])

    def rgb(h):
        h = h.lstrip('#')
        return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)


def elipsoide(P, c, r):
    q = [(P[i] - c[i]) / r[i] for i in range(3)]
    k = np.sqrt(q[0] ** 2 + q[1] ** 2 + q[2] ** 2) + 1e-9
    k2 = np.sqrt(sum((q[i] / r[i]) ** 2 for i in range(3))) + 1e-9
    return k * (k - 1) / k2


def capsula(P, a, b, r1, r2=None):
    r2 = r1 if r2 is None else r2
    a = np.array(a, float)
    d = np.array(b, float) - a
    t = np.clip(sum((P[i] - a[i]) * d[i] for i in range(3)) / (d @ d + 1e-12), 0, 1)
    return np.sqrt(sum((P[i] - a[i] - t * d[i]) ** 2 for i in range(3))) - (r1 + (r2 - r1) * t)


def caja_sdf(P, c, b, r):
    q = [np.abs(P[i] - c[i]) - b[i] + r for i in range(3)]
    return np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r


def toro(P, c, R, r, inclinacion=0, escala_y=1):
    x, y, z = P[0] - c[0], P[1] - c[1], P[2] - c[2]
    ct, st = np.cos(inclinacion), np.sin(inclinacion)
    y, z = y * ct + z * st, -y * st + z * ct
    return np.sqrt((np.sqrt(x * x + (y / escala_y) ** 2) - R) ** 2 + z * z) - r


def union(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def interseccion(a, b, k):
    return -union(-a, -b, k)


def resta(a, b, k):
    return -union(-a, b, k)


def suave(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ruido(P, f, s=0):
    x, y, z = P
    return (np.sin(x * f + s + 1.7 * np.sin(y * f * .7 + s)) * np.sin(y * f * 1.1 + 1.3 * np.sin(z * f * .8 + s)) + np.sin(z * f * .9 + 2 * np.sin(x * f * .6 + s))) * .5


def poligono_sdf(u, v, puntos):
    d = np.full(np.broadcast(u, v).shape, 1e9)
    s = np.ones_like(d)
    n = len(puntos)
    for i in range(n):
        a = puntos[i]
        b = puntos[i - 1]
        ex, ey = b[0] - a[0], b[1] - a[1]
        wx, wy = u - a[0], v - a[1]
        t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
        d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        c1 = v >= a[1]
        c2 = v < b[1]
        c3 = ex * wy > ey * wx
        f = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3)
        s = np.where(f, -s, s)
    return s * np.sqrt(d)


def malla_sdf(f, lo, hi, h):
    from skimage.measure import marching_cubes
    ax = [np.arange(lo[i], hi[i] + h, h) for i in range(3)]
    P = np.meshgrid(*ax, indexing='ij', sparse=True)
    v = np.broadcast_to(f(P), [len(a) for a in ax]).astype(np.float32)
    V, F, _, _ = marching_cubes(v, 0, spacing=(h,) * 3)
    return V + np.array(lo), F[:, ::-1]


def pintar(base, *capas):
    def color(Q, N):
        n = len(N)
        salida = np.tile(rgb(base), (n, 1))
        for fn, tono in capas:
            mascara = np.asarray(fn(Q, N)).reshape(-1)
            salida = np.where(mascara[:, None] > 0, rgb(tono), salida)
        return salida.astype(np.uint8)
    return color


class ExportadorMallas:
    def __init__(self):
        self.indice = []
        self.bloques = []
        self.desplazamiento = 0

    def agregar(self, nombre, f, lo, hi, h, color=None):
        from skimage.measure import marching_cubes
        ax = [np.arange(lo[i], hi[i] + h, h) for i in range(3)]
        P = np.meshgrid(*ax, indexing='ij', sparse=True)
        v = np.broadcast_to(f(P), [len(a) for a in ax]).astype(np.float32)
        V, F, _, _ = marching_cubes(v, 0, spacing=(h,) * 3)
        V = (V + np.array(lo)).astype(np.float32)
        e = h * .6
        Q = [V[:, i:i + 1].astype(float) for i in range(3)]
        N = np.concatenate([
            f([Q[j] + (e if j == i else 0) for j in range(3)]) - f([Q[j] - (e if j == i else 0) for j in range(3)])
            for i in range(3)], 1)
        N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
        C = color(Q, N) if color else None
        a = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
        if (a * N[F[:, 0]]).sum() < 0:
            F = F[:, ::-1]
        d = dict(n=nombre, v=len(V), t=len(F))
        for clave, arreglo in (('p', V), ('m', (N * 127).astype(np.int8)), ('i', F.astype(np.uint32)), ('c', C)):
            if arreglo is None:
                continue
            b = np.ascontiguousarray(arreglo).tobytes()
            b += b'\0' * (-len(b) % 4)
            d[clave] = self.desplazamiento
            self.bloques.append(b)
            self.desplazamiento += len(b)
        self.indice.append(d)
        return d

    def guardar(self, ruta_json, ruta_bin):
        with open(ruta_bin, 'wb') as salida:
            salida.write(b''.join(self.bloques))
        with open(ruta_json, 'w') as salida:
            json.dump(self.indice, salida)
        return self.desplazamiento


def objeto(nombre, V, F, material, color=None, padre=None):
    me = bpy.data.meshes.new(nombre)
    V = np.asarray(V, np.float32)
    F = np.asarray(F, np.int32)
    k = F.shape[1]
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', V.ravel())
    me.loops.add(F.size)
    me.loops.foreach_set('vertex_index', F.ravel())
    me.polygons.add(len(F))
    me.polygons.foreach_set('loop_start', np.arange(0, F.size, k))
    me.update(calc_edges=True)
    me.validate()
    me.shade_smooth()
    if color is not None:
        atributo = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        atributo.data.foreach_set('color', np.c_[color, np.ones(len(color))].astype(np.float32).ravel())
    me.materials.append(material)
    o = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(o)
    if padre:
        o.parent = padre
    return o


def remalla(o, V, F):
    material = o.data.materials[0]
    vieja = o.data
    temporal = objeto('temporal', V, F, material)
    o.data = temporal.data
    bpy.data.objects.remove(temporal)
    bpy.data.meshes.remove(vieja)


def vacio(nombre, padre=None):
    e = bpy.data.objects.new(nombre, None)
    bpy.context.scene.collection.objects.link(e)
    e.parent = padre
    return e


def caja_objeto(centro, semiejes, material, radio=.006, rotacion=None, padre=None, nombre='caja'):
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2)
    bmesh.ops.scale(bm, vec=semiejes, verts=bm.verts)
    if radio:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(radio, min(semiejes) * .9), segments=3, affect='EDGES', profile=.5)
    me = bpy.data.meshes.new(nombre)
    bm.to_mesh(me)
    bm.free()
    if radio:
        me.shade_smooth()
    me.materials.append(material)
    o = bpy.data.objects.new(nombre, me)
    bpy.context.scene.collection.objects.link(o)
    o.location = centro
    if rotacion is not None:
        o.rotation_euler = rotacion
    if padre:
        o.parent = padre
    return o


def viga(a, b, ancho, material, profundidad=None, radio=.005):
    a, b = Vector(a), Vector(b)
    o = caja_objeto((a + b) / 2, (ancho / 2, (profundidad or ancho) / 2, (b - a).length / 2), material, radio)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = (b - a).to_track_quat('Z', 'Y')
    return o


def torno(perfil, material, segmentos=40, padre=None, nombre='torno'):
    perfil = np.array(perfil, float)
    a = np.linspace(0, 2 * np.pi, segmentos, endpoint=False)
    V = np.concatenate([np.c_[r * np.cos(a), r * np.sin(a), np.full(segmentos, z)] for r, z in perfil])
    F = []
    for i in range(len(perfil) - 1):
        for j in range(segmentos):
            F.append((i * segmentos + j, i * segmentos + (j + 1) % segmentos,
                      (i + 1) * segmentos + (j + 1) % segmentos, (i + 1) * segmentos + j))
    return objeto(nombre, V, F, material, padre=padre)


def cable(puntos, radio, material, padre=None, ciclico=False, nombre='cable'):
    c = bpy.data.curves.new(nombre, 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = radio
    c.bevel_resolution = 4
    s = c.splines.new('NURBS')
    s.points.add(len(puntos) - 1)
    for p, q in zip(s.points, puntos):
        p.co = (*q, 1)
    s.use_endpoint_u = True
    s.use_cyclic_u = ciclico
    s.order_u = 4
    s.resolution_u = 6
    c.materials.append(material)
    o = bpy.data.objects.new(nombre, c)
    bpy.context.scene.collection.objects.link(o)
    if padre:
        o.parent = padre
    return o


def tubo(A, E, B, radio, segmentos=28, pasos=46, esquina=.32):
    A, E, B = [np.array(v, float) for v in (A, E, B)]
    p1 = E + (A - E) * esquina
    p2 = E + (B - E) * esquina
    U = np.linspace(0, 2, pasos)
    C = []
    for u in U:
        if u < 1 - esquina:
            C.append(A + (E - A) * u)
        elif u > 1 + esquina:
            C.append(E + (B - E) * (u - 1))
        else:
            t = (u - 1 + esquina) / (2 * esquina)
            C.append((1 - t) ** 2 * p1 + 2 * t * (1 - t) * E + t * t * p2)
    C = np.array(C)
    T = np.gradient(C, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    normal = np.cross(E - A, B - E)
    if np.linalg.norm(normal) < 1e-5:
        normal = np.array([1., 0, 0])
    normal /= np.linalg.norm(normal)
    a = np.linspace(0, 2 * np.pi, segmentos, endpoint=False)
    V = []
    for c, t, u in zip(C, T, U):
        x = normal - t * (normal @ t)
        x /= np.linalg.norm(x) + 1e-9
        y = np.cross(t, x)
        r = radio(u, a)
        V.append(c + np.outer(np.cos(a) * r, x) + np.outer(np.sin(a) * r, y))
    V = np.concatenate(V + [C[:1], C[-1:]])
    F = []
    j = np.arange(segmentos)
    k = (j + 1) % segmentos
    for i in range(pasos - 1):
        F.append(np.c_[i * segmentos + j, i * segmentos + k, (i + 1) * segmentos + k, (i + 1) * segmentos + j])
    e = pasos * segmentos
    F.append(np.c_[np.full(segmentos, e), k, j, j])
    q = (pasos - 1) * segmentos
    F.append(np.c_[np.full(segmentos, e + 1), q + j, q + k, q + k])
    F = np.concatenate(F)
    T3 = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
    T3 = T3[(T3[:, 1] != T3[:, 2]) & (T3[:, 0] != T3[:, 2])]
    return V, T3


def mano_malla(curvatura, apertura=.5, pulgar=(.5, .3), espejo=1, h=.0046):
    segmentos = []
    for j in range(4):
        c = curvatura[j]
        x0 = [.030, .0105, -.0095, -.028][j]
        L = [.036, .040, .037, .030][j]
        sp = (1.5 - j) * .13 * apertura * (1 - c * .7)
        p = np.array([x0, 0, .088 - (j == 3) * .007])
        t = 0
        r = .0125 - (j == 3) * .0015
        for k, (da, l) in enumerate(((1.25, L), (1.6, L * .72), (1.0, L * .6))):
            t += c * da + .05
            q = p + l * np.array([np.sin(sp), np.sin(t) * np.cos(sp), np.cos(t) * np.cos(sp)])
            segmentos.append((p, q, r - k * .001, r - (k + 1) * .0011))
            p = q
    a, b = pulgar
    p = np.array([.026, .006, .022])
    d1 = np.array([np.cos(b * 1.3) * (.35 + .6 * a), np.sin(b * 1.3) * .9, .55])
    d1 /= np.linalg.norm(d1)
    q = p + d1 * .044
    d2 = d1 + np.array([-.35 * (1 - a) - b * .5, b * .35, .35])
    d2 /= np.linalg.norm(d2)
    w = q + d2 * .034
    segmentos += [(p, q, .0165, .0135), (q, w, .0135, .0112)]

    def f(P):
        d = caja_sdf(P, (0, 0, .050), (.040, .0165, .045), .015)
        d = union(d, capsula(P, (0, 0, -.012), (0, 0, .03), .0225, .027), .016)
        g = None
        for i, (p, q, r1, r2) in enumerate(segmentos[:12]):
            e = capsula(P, p, q, r1, r2)
            if i % 3 == 0:
                g2 = e
            else:
                g2 = union(g2, e, .003)
            if i % 3 == 2:
                g = g2 if g is None else union(g, g2, .0022)
        d = union(d, g, .009)
        t = union(capsula(P, *segmentos[12]), capsula(P, *segmentos[13]), .004)
        return union(d, t, .010)

    V, F = malla_sdf(f, (-.062, -.05, -.04), (.10, .125, .215), h)
    V = V * 1.22
    if espejo < 0:
        V[:, 0] *= -1
        F = F[:, ::-1]
    return V, F


def bolsa_sdf(radios, semilla=1, nudo=0, estrecha_abajo=False):
    def f(P):
        x, y, z = P
        a = np.arctan2(z, x)
        yy = y / radios[1]
        d = elipsoide(P, (0, 0, 0), radios)
        d = d - .007 * np.sin(a * 7 + semilla + 2 * np.sin(y * 14)) * suave(yy, -.1, 1) - .012 * ruido(P, 13, semilla)
        if estrecha_abajo:
            yb = (y + radios[1]) / (2 * radios[1])
            q = [x / (.30 + .78 * suave(yb, -.05, .62)), y, z / (.30 + .78 * suave(yb, -.05, .62))]
            d = elipsoide(q, (0, 0, 0), radios) * .8 + .011 * np.sin(a * 8 + 1.3 * np.sin(y * 17)) * suave(-y, -.09, .10) + .010 * ruido(P, 15, 2)
        if nudo > 0:
            d = union(d, capsula(P, (0, radios[1] * .9, 0), (0, radios[1] * 1.12, 0), .026, .018), .045)
            t = elipsoide(P, (0, radios[1] * 1.12 + nudo * .55, 0), (nudo * .75, nudo * .6, nudo * .42)) + .012 * np.sin(a * 5 + semilla)
            d = union(d, t, .012)
        return d
    return f


def papel_arrugado_sdf(radios=(.13, .09, .11), semilla=0):
    def f(P):
        d = elipsoide(P, (0, 0, 0), radios)
        for i in range(10):
            a = np.random.default_rng(semilla + i).normal(size=3)
            a /= np.linalg.norm(a)
            t = P[0] * a[0] + P[1] * a[1] + P[2] * a[2]
            d = d + .014 * np.abs(((t * 13 + i * .37) % 1) - .5)
        return d - .03
    return f


ESCALA_CABEZA = .168
Z_BOCA = -.62
ALTO_BOCA = .10
ANCHO_BOCA = .29


def _alto_boca(x):
    return ALTO_BOCA * np.sqrt(np.clip(1 - (x / ANCHO_BOCA) ** 2, 0, 1))


def claves_boca(V):
    x, frente, z = V[:, 0], -V[:, 1], V[:, 2]
    d = z - Z_BOCA
    h = _alto_boca(x)
    ad = np.abs(d)
    sg = np.sign(d)
    fr = suave(frente, .30, .62)
    fuera = np.maximum(ad - h, 0)
    w = np.exp(-(fuera / .17) ** 2) * np.exp(-(np.maximum(np.abs(x) - .27, 0) / .16) ** 2) * fr
    K = {}
    O = np.zeros_like(V)
    D = O.copy()
    dentro = np.where(h > 1e-4, np.minimum(ad / np.maximum(h, 1e-4), 1), 1)
    D[:, 2] = -sg * (h - .006) * dentro * np.where(h > .006, 1, 0) * w
    K['cerrada'] = D
    D = O.copy()
    bajo = np.where(d < 0, np.clip(ad / np.maximum(h, .02), 0, 1), 0) * (lambda k: np.sqrt(np.clip(1 - (x / .36) ** 2, 0, 1)) * (1 - k) + k)(suave(fuera, .04, .30)) * suave(z, -1.75, -1.1) * np.exp(-(np.maximum(np.abs(x) - .30, 0) / .34) ** 2) * suave(frente, -.05, .55)
    alto = np.where(d > 0, 1, 0) * w * np.clip(ad / np.maximum(h, .02), 0, 1)
    D[:, 2] = -.25 * bajo + .035 * alto
    D[:, 1] = .05 * bajo
    K['abierta'] = D
    w2 = np.exp(-(fuera / .22) ** 2) * np.exp(-(np.maximum(np.abs(x) - .3, 0) / .2) ** 2) * fr
    D = O.copy()
    D[:, 0] = x * .34 * w2
    D[:, 1] = .05 * np.abs(x) / .3 * w2
    K['ancha'] = D
    D = O.copy()
    D[:, 0] = -x * .40 * w2
    D[:, 1] = -.09 * w2
    K['redonda'] = D
    D = O.copy()
    c = np.clip(np.abs(x) / .3, 0, 1.2) ** 2
    D[:, 2] = .13 * c * w2 + .05 * np.exp(-((np.abs(x) - .45) ** 2 + (z + .3) ** 2) / .05) * fr
    D[:, 0] = np.sign(x) * .09 * c * w2
    D[:, 1] = .05 * c * w2 - .04 * np.exp(-((np.abs(x) - .45) ** 2 + (z + .3) ** 2) / .05) * fr
    K['sonrisa'] = D
    return K


def poner_claves_boca(o, V):
    o.shape_key_add(name='Basis')
    for nombre, D in claves_boca(V).items():
        k = o.shape_key_add(name=nombre)
        k.data.foreach_set('co', ((V + D) * ESCALA_CABEZA).astype(np.float32).ravel())
        k.slider_min = -2
        k.slider_max = 3


def cabeza_sdf(P, o):
    x, y, z = P
    frente = -y
    ax = np.abs(x)
    Q = (ax, frente, z)
    d = elipsoide(Q, (0, -.12, .33), (.98, 1.08, 1.05))
    d = union(d, elipsoide(Q, (0, .13, -.36), (o.get('mandibula', .9), .84, .86)), .32)
    d = union(d, elipsoide(Q, (0, .66, -.98), (.33, .28, .24)), .28)
    d = union(d, elipsoide(Q, (.43, .56, -.27), (.33, .33, .28)), .22)
    d = union(d, capsula(Q, (0, .83, .40), (.46, .73, .40), .13, .12), .16)
    d = resta(d, elipsoide(Q, (.36, 1.05, .10), (.27, .26, .23)), .12)
    n = o.get('nariz', 1)
    d = union(d, capsula(Q, (0, .84, .22), (0, 1.04, -.12), .085, .11), .13)
    d = union(d, elipsoide(Q, (0, 1.09, -.17), (.165 * n, .155, .135)), .09)
    d = union(d, elipsoide(Q, (.15 * n, .98, -.21), (.105, .13, .095)), .05)
    d = resta(d, elipsoide(Q, (.075 * n, 1.06, -.31), (.045, .075, .04)), .03)
    d = union(d, elipsoide(Q, (0, .80, -.60), (.40, .24, .30)), .16)
    labio = o.get('labio_tamano', 1)
    d = union(d, capsula(Q, (.05, 1.0, -.50), (.30, .87, -.60), .066 * labio, .04), .045)
    d = union(d, capsula(Q, (0, .985, -.735), (.28, .87, -.63), .082 * labio, .04), .045)
    d = resta(d, elipsoide(Q, (0, .92, Z_BOCA), (ANCHO_BOCA, .42, ALTO_BOCA)), .018)
    oreja = elipsoide(Q, (.99, -.10, .02), (.12, .27, .34))
    oreja = resta(oreja, elipsoide(Q, (1.11, -.02, .03), (.08, .17, .24)), .05)
    d = union(d, oreja, .07)
    cuello = o.get('cuello', .42)
    return union(d, capsula(Q, (0, -.18, -.55), (0, -.10, -1.85), cuello, cuello * 1.12), .22)


def crear_cabeza(nombre, o, materiales):
    o = {'piel': '#a8683f', 'rubor': '#c46a5a', 'labio': '#a84a52', 'pelo': '#201519', 'barba': 'llena', 'grosor_barba': .04, 'ojos': 1, **o}
    e = vacio(nombre)
    sd = lambda P: cabeza_sdf(P, o)
    V, F = malla_sdf(sd, (-1.25, -1.4, -1.95), (1.25, 1.25, 1.5), .030)
    x, frente, z = V[:, 0], -V[:, 1], V[:, 2]
    ax = np.abs(x)
    c = np.tile(lineal(o['piel']), (len(V), 1))

    def mezclar_color(k, color):
        nonlocal c
        c = c * (1 - k[:, None]) + np.asarray(color) * k[:, None]

    mezclar_color(.45 * np.exp(-((ax - .45) ** 2 + (z + .25) ** 2) / .07) * suave(frente, .4, .7), lineal(o['rubor']))
    mezclar_color(.35 * np.exp(-(x ** 2 + (z + .17) ** 2) / .03) * suave(frente, .9, 1.05), lineal(o['rubor']))
    labio = 1 - suave(np.maximum(np.abs(z - Z_BOCA) - (.10 + .085 * np.sqrt(np.clip(1 - (x / .34) ** 2, 0, 1))), (ax - .33) * 1.2), -.02, .015)
    mezclar_color(labio * suave(frente, .7, .8) * .85, lineal(o['labio']))
    cavidad = suave(-elipsoide((ax, frente, z), (0, .92, Z_BOCA), (ANCHO_BOCA + .01, .44, ALTO_BOCA + .012)), -.01, .012) * (1 - suave(frente, .86, .95))
    mezclar_color(cavidad, lineal('#3a0a10'))
    if o.get('sombra_pelo'):
        k = suave(z, .0, .35) * suave(-frente, -.45, -.1) * suave(ax, .55, .8) + suave(-frente, -.1, .15) * suave(z, -.55, -.3)
        mezclar_color(np.clip(k, 0, 1) * o['sombra_pelo'], lineal(o['pelo']))
    if o.get('barba_corta'):
        k = suave(-z, .32, .55) * suave(frente, .0, .3) * (1 - labio) * suave(z, -1.25, -.95)
        mezclar_color(k * o['barba_corta'], lineal(o['pelo']))
    cara = objeto(nombre + '_cara', V * ESCALA_CABEZA, F, materiales['piel'], c, e)
    poner_claves_boca(cara, V)
    con_claves = [cara]

    def barba(P):
        x, y, z = P
        frente = -y
        ax = np.abs(x)
        Q = (ax, frente, z)
        d = sd(P) - o['grosor_barba'] - .012 * ruido((ax, frente, z * .35), 40)
        if o['barba'] == 'llena':
            zt = -.45 - .22 * suave(ax, .28, .5) + 1.15 * np.maximum(0, ax - .55) ** 1.1 + 1.2 * np.maximum(0, ax - .84)
            r = np.maximum(z - zt, -(frente + .10))
            r = np.maximum(r, -(z + 1.22))
        else:
            zt = -.43 - .55 * np.maximum(0, ax - .36)
            r = np.maximum(z - zt, ax - .43 + .15 * np.abs(z + .8))
            r = np.maximum(r, .42 - frente)
            d = union(d, elipsoide(Q, (0, .80, -1.22), (.27, .25, .46)) + .018 * ruido((ax, frente, z * .3), 30), .12)
            r = np.maximum(np.minimum(r, elipsoide(Q, (0, .80, -1.24), (.36, .36, .5))), z - zt)
        d = interseccion(d, r, .05)
        return resta(d, elipsoide(Q, (0, 1.02, -.615), (.345, .42, .215)), .04)

    if o['barba']:
        V, F = malla_sdf(barba, (-1.2, -1.45, -1.85), (1.2, .2, .45), .026)
        b = objeto(nombre + '_barba', V * ESCALA_CABEZA, F, materiales['pelo'], padre=e)
        poner_claves_boca(b, V)
        con_claves.append(b)
    V, F = malla_sdf(lambda P: np.maximum(elipsoide((np.abs(P[0]), -P[1], P[2]), (0, .56, -.47), (.30, .37, .16)), P[2] + .50 + 0 * P[0] + 0 * P[1]),
                     (-.4, -1.1, -.8), (.4, -.1, -.2), .02)
    objeto(nombre + '_dientes', V * ESCALA_CABEZA, F, materiales['diente'], padre=e)
    V, F = malla_sdf(lambda P: elipsoide((P[0], -P[1], P[2]), (0, .60, -.74), (.21, .30, .07)), (-.4, -1.1, -.95), (.4, -.1, -.5), .025)
    lengua = objeto(nombre + '_lengua', V * ESCALA_CABEZA, F, materiales['lengua'], padre=e)
    poner_claves_boca(lengua, V)
    con_claves.append(lengua)
    resultado = {'raiz': e, 'con_claves': con_claves}
    if o.get('ojos'):
        resultado['ojos'] = []
        resultado['parpados'] = []
        for s in (-1, 1):
            g = vacio('ojo', e)
            g.location = (s * .36 * ESCALA_CABEZA, -.775 * ESCALA_CABEZA, .115 * ESCALA_CABEZA)
            r = .262
            a = np.linspace(0, np.pi, 26)
            torno([(max(1e-4, r * np.sin(t) * ESCALA_CABEZA), -r * np.cos(t) * ESCALA_CABEZA) for t in a], materiales['blanco'], 36, g)
            iris = []
            for rr, clave, k in ((.128, 'iris', 1.004), (.062, 'negro', 1.012)):
                t = np.linspace(1e-3, np.arcsin(rr / r), 9)
                q = torno([(r * k * np.sin(u) * ESCALA_CABEZA, r * k * np.cos(u) * ESCALA_CABEZA) for u in t], materiales[clave], 32, g)
                q.rotation_euler = (np.pi / 2, 0, 0)
                iris.append(q)
            resultado['ojos'].append((g, iris))
            t = np.linspace(1e-3, np.pi / 2, 14)
            parpados = []
            for arriba in (1, -1):
                q = torno([(r * 1.075 * np.sin(u) * ESCALA_CABEZA, r * 1.075 * np.cos(u) * ESCALA_CABEZA * arriba) for u in t] + [(r * ESCALA_CABEZA, 0.)],
                          materiales.get('parpado', materiales['piel_solida']), 36, g)
                parpados.append(q)
            resultado['parpados'].append(parpados)
    resultado['cejas'] = []
    for s in (-1, 1):
        def ceja(P):
            return union(capsula(P, (-.19, 0, 0), (0, -.02, .045), .036, .05),
                         capsula(P, (0, -.02, .045), (.21, .09, -.01), .05, .022), .03) + .006 * ruido(P, 60)
        V, F = malla_sdf(ceja, (-.3, -.12, -.1), (.3, .2, .14), .014)
        if s < 0:
            V[:, 0] *= -1
            F = F[:, ::-1]
        q = objeto('ceja', V * ESCALA_CABEZA, F, materiales['pelo'], padre=e)
        q.location = (s * .37 * ESCALA_CABEZA, -.975 * ESCALA_CABEZA, .37 * ESCALA_CABEZA)
        resultado['cejas'].append(q)
    return resultado


def gorra(padre, materiales, atras=False, texto=None, fuente=None):
    s = -1 if atras else 1

    def f(P):
        x, y, z = P
        frente = -y * s
        zc = z - .06 * frente
        d = elipsoide((x, frente, z), (0, -.10 * s, .38), (1.055, 1.17, 1.10 if not atras else 1.06))
        a = np.arctan2(x, frente + .1)
        d = d + .014 * np.exp(-(np.abs(np.sin(a * 3)) / .035) ** 2) * suave(z, .6, .8)
        cupula = interseccion(d, (.50 if not atras else .58) - zc, .04)
        cupula = resta(cupula, elipsoide((x, frente, z), (0, -.10 * s, .30), (.99, 1.10, 1.06)), .02)
        visera = np.abs(z - (.635 if not atras else .60) + .20 * x * x + .10 * (frente - .95)) - .026
        r = np.sqrt((x / .90) ** 2 + ((frente - .75) / 1.16) ** 2) - 1
        visera = interseccion(np.maximum(visera, r * .8), -(d + .03), .02)
        visera = np.maximum(visera, .25 - frente)
        d = union(cupula, visera, .035)
        return union(d, elipsoide((x, frente, z), (0, -.10 * s, 1.485 if not atras else 1.44), (.10, .10, .05)), .02)

    V, F = malla_sdf(f, (-1.25, -2.1 if not atras else -1.4, .2), (1.25, 1.4 if not atras else 2.1, 1.65), .026)
    o = objeto('gorra', V * ESCALA_CABEZA, F, materiales['gorra'], padre=padre)
    if texto:
        curva = bpy.data.curves.new('texto', 'FONT')
        curva.body = texto
        curva.size = .74
        curva.align_x = 'CENTER'
        if fuente:
            curva.font = fuente
        curva.extrude = .03
        curva.bevel_depth = .012
        curva.resolution_u = 8
        temporal = bpy.data.objects.new('texto', curva)
        bpy.context.scene.collection.objects.link(temporal)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(temporal.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(temporal)
        V2 = np.array([v.co[:] for v in me.vertices])
        x, z = V2[:, 0], V2[:, 1] * 1.05 + .76
        yy = 1.18 * np.sqrt(np.clip(1 - (x / 1.065) ** 2 - ((z - .38) / 1.11) ** 2, 0.02, 1)) + (.20 if atras else 0)
        B = np.c_[x, -yy + .10, z]
        B[:, 1] -= V2[:, 2] + .01
        me.vertices.foreach_set('co', (B * ESCALA_CABEZA).astype(np.float32).ravel())
        me.materials.clear()
        me.materials.append(materiales['bordado'])
        q = bpy.data.objects.new('texto', me)
        bpy.context.scene.collection.objects.link(q)
        q.parent = padre
    return o


def lentes(materiales, padre=None):
    a = np.linspace(-1.22, 1.22, 61)
    b = np.linspace(-1, 1, 17)
    A, B = np.meshgrid(a, b, indexing='ij')
    arriba = .215 + 0 * A
    abajo = .265 - .15 * np.exp(-(A / .13) ** 2) - .09 * (np.abs(A) / 1.22) ** 2
    Z = .14 + np.where(B > 0, B * arriba, B * abajo)
    X = 1.02 * np.sin(A)
    frente = .13 + 1.03 * np.cos(A) - .05 * B
    V = np.c_[X.ravel(), -frente.ravel(), Z.ravel()]
    n = 17
    F = [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(60) for j in range(16)]
    o = objeto('lente', V * ESCALA_CABEZA, F, materiales['lente'], padre=padre)
    modificador = o.modifiers.new('solido', 'SOLIDIFY')
    modificador.thickness = .004
    borde_arriba = [V[i * n + 16] * ESCALA_CABEZA for i in range(0, 61, 3)]
    grupo_lentes = [o, cable(borde_arriba, .0052, materiales['marco'], padre),
                    cable([V[i * n] * ESCALA_CABEZA for i in range(0, 61, 2)], .0036, materiales['marco'], padre)]
    for s in (-1, 1):
        grupo_lentes.append(cable([np.array(p) * ESCALA_CABEZA for p in
                                   ((s * .955, -.47, .2), (s * 1.02, -.35, .2), (s * 1.06, 0, .17), (s * 1.03, .25, .05))],
                                  .006, materiales['marco'], padre))
    return grupo_lentes


def rotar_z(v, a):
    c, s = np.cos(a), np.sin(a)
    return np.array([v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]])


def crear_torso(materiales, o=None):
    o = o or {}
    cerrado = o.get('cerrado', True)
    e = vacio('torso')

    def cuerpo(P):
        x, y, z = P
        Q = (np.abs(x), y, z)
        escala = o.get('escala', 1)
        d = elipsoide(Q, (0, .01, .03), (.20 * escala, .165, .13))
        d = union(d, elipsoide(Q, (0, -.015, .2), (.205 * escala, .165, .19)), .07)
        d = union(d, elipsoide(Q, (0, -.005, .37), (.225 * escala, .155, .17)), .07)
        d = union(d, capsula(Q, (0, .02, .47), (.19 * escala, .015, .435), .085, .085), .06)
        if cerrado:
            d = union(d, toro(P, (0, .005, .545), .125, .05, -.32, 1.05), .025)
            d = union(d, elipsoide(Q, (0, .165, .47), (.16, .075, .13)), .05)
            d = union(d, toro(P, (0, 0, -.03), .185, .03, 0, .85), .02)
        return d

    def f(P):
        x, y, z = P
        d = cuerpo(P) + .005 * ruido((x, y, z * 1.6), 26) * suave(z, .42, .2)
        if not cerrado:
            d = resta(d, elipsoide(P, (0, -.03, .585), (.105, .13, .10)), .012)
            d = resta(d, elipsoide((np.abs(x), y, z), (.262, 0, .44), (.075, .13, .13)), .012)
        return d

    V, F = malla_sdf(f, (-.33, -.25, -.16), (.33, .29, .65), .0062)
    color = None
    if o.get('color_atributo'):
        color = np.tile(lineal(o['color_atributo']), (len(V), 1))
    objeto('torso', V, F, materiales.get('ropa_atributo' if color is not None else 'ropa'), color, e)
    if o.get('cadena'):
        for R, dz in ((.085, 0), (.10, -.03)):
            n = 46
            for i in range(n):
                t = (i / (n - 1) - .5) * 2
                px = .088 * np.sin(t * 2.0) * (1.05 if R > .09 else .9)
                pz = .545 - (.118 - dz * 1.2) * (1 - abs(t) ** 1.6)
                py = -.115 - .075 * np.cos(t * 1.4) + .10 * abs(t) ** 2
                q = torno([(1e-4, -.0062), (.0052, -.003), (.0062, 0), (.0052, .003), (1e-4, .0062)], materiales['plata'], 8, e, 'eslabon')
                q.location = (px, py - .034 + .012 * abs(t), pz)
    if o.get('cordones'):
        for s in (-1, 1):
            cable([(s * .065, -.165, .50), (s * .075, -.186, .44), (s * .078, -.190, .37)], .0038, materiales['marco_claro'], e)
    return e


def crear_zapato(materiales, o=None):
    o = o or {}
    e = vacio('zapato')

    def f(P):
        d = capsula(P, (0, .035, -.035), (0, -.10, -.052), .043, .040)
        d = union(d, elipsoide(P, (0, -.125, -.055), (.046, .062, .034)), .03)
        d = union(d, capsula(P, (0, .015, -.03), (0, .02, .035), .042, .043), .03)
        d = union(d, elipsoide(P, (0, -.05, -.01), (.028, .07, .03)), .03)
        return np.maximum(d, -(P[2] + .078)) + .0015 * np.sin(P[1] * 170) * suave(P[2], -.02, -.05)

    V, F = malla_sdf(f, (-.07, -.21, -.09), (.07, .10, .09), .0052)
    color = None
    if o.get('degradado'):
        y, z = V[:, 1], V[:, 2]
        p, q, r = [lineal(c) for c in o['degradado']]
        a = suave(-y, -.05, .06)[:, None]
        b = suave(-y, .08, .17)[:, None]
        color = (p * (1 - a) + q * a) * (1 - b) + r * b
        w = (np.sin(z * 230 + y * 60) > .72)[:, None]
        color = color * (1 - w) + np.array([.9, .9, .95]) * w
    objeto('zapato', V, F, materiales['calzado_atributo' if color is not None else 'calzado'], color, e)

    def suela(P):
        x, y, z = P
        r = np.sqrt((x / (.046 + .008 * np.sin((y + .02) * 12) ** 2)) ** 2 + ((y + .052) / .135) ** 2)
        return np.maximum((r - 1) * .045, np.abs(z + .084 + .05 * np.maximum(0, -y - .12)) - .0135)

    V, F = malla_sdf(suela, (-.08, -.22, -.12), (.08, .12, -.05), .0055)
    objeto('suela', V, F, materiales['suela'], padre=e)
    for i in range(4):
        y = -.035 - .022 * i
        z = .024 - .011 * i - .003 * i * i
        cable([(-.030, y, z - .016), (0, y - .008, z + .006), (.030, y + .004, z - .014)], .0036, materiales['marco_claro'], e)
    for s in (-1, 1):
        cable([(0, -.022, .034), (s * .03, -.035, .046), (s * .042, -.03, .02)], .003, materiales['marco_claro'], e)
    return e


def crear_piernas(materiales, poses):
    creadas = []
    for pose in poses:
        cadera = np.array(pose['cadera'], float)
        rodilla = np.array(pose['rodilla'], float)
        tobillo = np.array(pose['tobillo'], float)
        radios = pose.get('radios', [(0, .105), (.6, .092), (1, .078), (1.35, .070), (2, .040)])
        us = [p[0] for p in radios]
        rs = [p[1] for p in radios]
        V, F = tubo(cadera, rodilla, tobillo, lambda u, a, us=us, rs=rs: np.interp(u, us, rs) * (1 + 0 * a))
        objeto('pierna', V, F, materiales[pose.get('material', 'ropa_oscura')])
        if pose.get('corto'):
            mitad = cadera + (rodilla - cadera) * pose['corto']
            V, F = tubo(cadera, (cadera + mitad) / 2, mitad,
                        lambda u, a: np.interp(u, [0, 1, 2], [.13, .118, .112]) * (1 + 0 * a))
            objeto('pantalon_corto', V, F, materiales[pose.get('material_corto', 'ropa')])
        if pose.get('media'):
            d = rodilla - tobillo
            d /= np.linalg.norm(d)
            V, F = tubo(tobillo - d * .03, tobillo + d * .03, tobillo + d * .10,
                        lambda u, a: np.interp(u, [0, 1, 1.8, 2], [.046, .044, .045, .049]) * (1 + 0 * a))
            objeto('media', V, F, materiales['blanco'])
        zapato = crear_zapato(materiales, pose.get('zapato'))
        zapato.location = tobillo + np.array([0, 0, -.02])
        zapato.rotation_euler = pose.get('rotacion_zapato', (.15, 0, 0))
        zapato.scale = (pose.get('escala_zapato', 1.18),) * 3
        creadas.append(zapato)
    return creadas


def crear_silla(centro, giro, materiales, o=None):
    o = o or {}
    m = materiales['silla']
    T = lambda x, y, z: np.array([centro[0], centro[1], 0]) + rotar_z((x, y, z), giro)
    w, d = o.get('ancho', .29), o.get('fondo', .25)
    for sx in (-1, 1):
        viga(T(sx * w, -d, 0), T(sx * w, -d, 1.0), .036, m)
        viga(T(sx * w, d + .06, 0), T(sx * w, d, 1.03), .036, m)
        viga(T(sx * w, -d - .015, 1.0), T(sx * w, d + .02, 1.06), .042, m, .03)
        viga(T(sx * w, -d, .27), T(sx * w, d, .27), .03, m)
    viga(T(-w, -d, .30), T(w, -d, .30), .034, m)
    viga(T(-w, d, .27), T(w, d, .27), .03, m)
    viga(T(-w, -d, .67), T(w, -d, .67), .03, m)
    viga(T(-w, d, .67), T(w, d, .67), .03, m)
    caja_objeto(T(0, 0, .69), (w, d, .02), materiales['asiento'], .01, (0, 0, giro))
    caja_objeto(T(0, d + .03, 1.12), (w + .01, .014, .12), materiales['asiento'], .01, (-.1, 0, giro))


def crear_botella(materiales, o=None):
    o = o or {}
    e = vacio('botella')
    torno([(1e-4, -.105), (.027, -.105), (.031, -.10), (.031, 0), (.029, .022), (.017, .055),
           (.0125, .075), (.0125, .115), (.015, .117), (.015, .126), (.0125, .128), (1e-4, .128)],
          materiales['vidrio'], 30, e)
    torno([(.0316, -.085), (.0318, -.085), (.0318, -.015), (.0316, -.015)], materiales['etiqueta'], 30, e)
    torno([(.032, -.055), (.0322, -.055), (.0322, -.043), (.032, -.043)], materiales['rojo'], 30, e)
    torno([(.0133, .078), (.0137, .078), (.0137, .104), (.0133, .104)], materiales['etiqueta'], 24, e)
    return e


def crear_vaso(materiales, posicion=(0, 0, 0), escala=1):
    o = torno([(1e-4, 0), (.030 * escala, 0), (.040 * escala, .12 * escala),
               (.036 * escala, .12 * escala), (.028 * escala, .01 * escala)], materiales['hierro'], 24)
    o.location = posicion
    return o


def crear_fondo(materiales, o=None):
    o = o or {}
    caja_objeto(o.get('piso_centro', (0, -1.2, -.05)), o.get('piso_semiejes', (4, 4.5, .05)), materiales['piso'], 0)
    for pared in o.get('paredes', [((-1.6, 1.95, 1.6), (1.95, .05, 2.2), 'pared'),
                                    ((1.9, 2.15, 1.6), (1.6, .05, 2.2), 'pared_clara'),
                                    ((0, .6, 3.45), (4, 2.2, .05), 'pared_clara')]):
        caja_objeto(pared[0], pared[1], materiales[pared[2]], 0)
    for estante in o.get('estantes', []):
        x, y, z, ancho = estante
        caja_objeto((x, y, z), (ancho, .22, .018), materiales['madera'], .004)
        viga((x - ancho, y - .21, z - .035), (x + ancho, y - .21, z - .035), .03, materiales['hierro'])
    for caja in o.get('cajas', []):
        centro, semiejes, clave = caja[:3]
        caja_objeto(centro, semiejes, materiales[clave], caja[3] if len(caja) > 3 else .01,
                    caja[4] if len(caja) > 4 else None)
    for posicion in o.get('botellas', []):
        b = crear_botella(materiales)
        b.location = posicion
    for posicion in o.get('vasos', []):
        crear_vaso(materiales, posicion)
    for cable_puntos, radio in o.get('cables', []):
        cable(cable_puntos, radio, materiales['hierro'])


def crear_luces(o=None):
    o = o or {}
    escena = bpy.context.scene
    mundo = bpy.data.worlds.new('mundo')
    escena.world = mundo
    mundo.use_nodes = True
    fondo = mundo.node_tree.nodes['Background']
    fondo.inputs[0].default_value = (*o.get('color_mundo', (.62, .66, .80)), 1)
    fondo.inputs[1].default_value = o.get('fuerza_mundo', .42)
    luces = o.get('luces', [
        ((1.5, -2.6, 2.9), (0, -.1, 1.2), 105, (1, .90, .78), 1.0),
        ((-1.7, -1.9, 1.9), (-.2, 0, 1.1), 38, (.62, .76, 1), 1.0),
        ((-.2, -1.6, 3.0), (-.3, -1.2, 0), 30, (.30, .55, 1), .6),
        ((.2, 1.0, 3.2), (0, 1.9, 1.5), 42, (1, .80, .55), 1.2),
        ((.55, .95, 2.7), (0, -.1, 1.4), 32, (1, .84, .66), .5),
    ])
    creadas = []
    for posicion, mira, energia, color, tamano in luces:
        datos = bpy.data.lights.new('luz', 'AREA')
        datos.energy = energia
        datos.color = color
        datos.size = tamano
        obj = bpy.data.objects.new('luz', datos)
        escena.collection.objects.link(obj)
        obj.location = posicion
        obj.rotation_euler = (Vector(mira) - Vector(posicion)).to_track_quat('-Z', 'Y').to_euler()
        creadas.append(obj)
    return creadas


def suavizar_anim(u):
    u = min(1, max(0, u))
    return u * u * (3 - 2 * u)


def claves_anim(t, K):
    if t <= K[0][0]:
        return np.array(K[0][1:], float)
    for a, b in zip(K, K[1:]):
        if t < b[0]:
            u = suavizar_anim((t - a[0]) / (b[0] - a[0]))
            return np.array(a[1:], float) * (1 - u) + np.array(b[1:], float) * u
    return np.array(K[-1][1:], float)


def retener_claves(L, transicion=.28):
    K = []
    for i, (t, *v) in enumerate(L):
        if i and t - transicion > K[-1][0] + .02:
            K.append([t - transicion, *K[-1][1:]])
        K.append([t, *v])
    return K


VISEMAS_ANIM = dict(a=(.62, .25, 0), e=(.40, .55, 0), i=(.20, .85, 0), o=(.48, 0, .75),
                    u=(.20, 0, 1.0), m=(0, .1, 0), f=(.08, .35, 0), l=(.24, .35, 0),
                    x=(.20, .2, .05), r=(0, .05, 0))


def visema_anim(c):
    return c if c in 'aeiou' else 'm' if c in 'mbp' else 'f' if c in 'fv' else 'l' if c in 'ldntrsyj' else 'x'


def boca_anim(quien, t, palabras, amplitudes=None, fps=30):
    A = np.zeros(3)
    n = 0
    for d in np.linspace(-.05, .05, 7):
        s = t + .025 + d
        v = 'r'
        for palabra, a, b, hablante in palabras:
            if hablante == quien and a <= s < b:
                v = visema_anim(palabra[min(len(palabra) - 1, int((s - a) / (b - a) * len(palabra)))])
                break
        A += VISEMAS_ANIM[v]
        n += 1
    A /= n
    if amplitudes is not None and len(amplitudes):
        A[0] *= .72 + min(1.0, amplitudes[min(len(amplitudes) - 1, int(t * fps))]) * .62
    return A


def risa_anim(t, intervalos):
    return max([v * min(suavizar_anim((t - a) / .25), suavizar_anim((b - t) / .3)) for a, b, v in intervalos] + [0])


def pose_mano(x, y, z, direccion, palma, dedos):
    return (x, y, z, *direccion, *palma, *dedos)


def ajustar_color(im, saturacion=1.14, contraste=1.05, centro=.45):
    x = np.asarray(im, np.float32) / 255
    gris = (x @ np.array([.2126, .7152, .0722], np.float32))[..., None]
    x = gris + (x - gris) * saturacion
    return np.clip(centro + (x - centro) * contraste, 0, 1)


def componer_cuadro(im, placa=None, mascara=None, franja=None, mascara_franja=None, fundido=1):
    im = np.asarray(im, np.float32)
    if placa is not None and mascara is not None:
        im = np.asarray(placa, np.float32) * (1 - mascara) + im * mascara
    if franja is not None and mascara_franja is not None:
        im = im * (1 - mascara_franja) + np.asarray(franja, np.float32) * mascara_franja
    return ajustar_color(im) * fundido


def mascara_banda(alto, ancho, y0, y1, suavidad=24, x0=None, x1=None):
    y = np.arange(alto)
    a = np.clip((y - y0) / suavidad, 0, 1) * np.clip((y1 - y) / suavidad, 0, 1)
    mascara = np.repeat(a[:, None], ancho, 1)
    if x0 is not None and x1 is not None:
        x = np.arange(ancho)
        mascara = mascara * (np.clip((x - x0) / suavidad, 0, 1) * np.clip((x1 - x) / suavidad, 0, 1))[None, :]
    return mascara[:, :, None].astype(np.float32)


def procesar_lote(entrada, salida, numeros, placa=None, mascara=None, patron='%04d.jpg', procesos=4, fundido_final=None):
    from PIL import Image
    os.makedirs(salida, exist_ok=True)
    placa_im = np.asarray(Image.open(placa).convert('RGB')).astype(np.float32) if placa else None
    total = max(numeros) + 1 if numeros else 0

    def trabajo(n):
        im = np.asarray(Image.open(os.path.join(entrada, patron % n)).convert('RGB')).astype(np.float32)
        usar_placa = placa_im if placa_im is not None and im[:440].mean() < 5 else None
        fundido = min(1, max(0, (total - n) / fundido_final)) if fundido_final else 1
        x = componer_cuadro(im, usar_placa, mascara if usar_placa is not None else None, fundido=fundido)
        Image.fromarray((x * 255 + .5).astype(np.uint8)).save(os.path.join(salida, patron % n), quality=96, subsampling=0)

    with Pool(procesos) as pool:
        pool.map(trabajo, numeros, 8)
