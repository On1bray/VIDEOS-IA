import argparse
import json
import multiprocessing as mp
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, uniform_filter

f32 = np.float32
CFG = {}
rng = np.random.default_rng(7)
W = H = FPS = N = 0
OX = OY = 160
Q = 1
WW = WH = 0
WORLD = None
VARIANTES = None
RUGOSO = None


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def col(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], f32) / 255


def tono(c, f):
    return np.clip(c * f, 0, 1).astype(f32)


def mezcla_col(a, b, m):
    return a + (b - a) * (m[..., None] if np.ndim(m) == 2 else m)


def redimensiona(a, w, h):
    a = np.asarray(a, f32)
    ys = np.clip((np.arange(h) + .5) * a.shape[0] / h - .5, 0, a.shape[0] - 1)
    xs = np.clip((np.arange(w) + .5) * a.shape[1] / w - .5, 0, a.shape[1] - 1)
    y0 = np.floor(ys).astype(int)
    x0 = np.floor(xs).astype(int)
    y1 = np.minimum(y0 + 1, a.shape[0] - 1)
    x1 = np.minimum(x0 + 1, a.shape[1] - 1)
    fy = (ys - y0).astype(f32)
    fx = (xs - x0).astype(f32)
    if a.ndim == 3:
        fy = fy[:, None, None]
        fx = fx[None, :, None]
    else:
        fy = fy[:, None]
        fx = fx[None, :]
    return (a[y0][:, x0] * (1 - fx) * (1 - fy) + a[y0][:, x1] * fx * (1 - fy)
            + a[y1][:, x0] * (1 - fx) * fy + a[y1][:, x1] * fx * fy).astype(f32)


def desenfoca(a, sigma):
    if sigma <= 0:
        return a
    ejes = (sigma, sigma, 0) if np.ndim(a) == 3 else sigma
    return gaussian_filter(a, ejes, mode='reflect').astype(f32)


def refleja(v, n):
    v = np.mod(v, 2 * n - 2)
    return np.where(v < n, v, 2 * n - 2 - v)


def muestrea(a, mx, my):
    h, w = a.shape[:2]
    mx = refleja(mx, w)
    my = refleja(my, h)
    x0 = np.floor(mx).astype(int)
    y0 = np.floor(my).astype(int)
    x1 = np.minimum(x0 + 1, w - 1)
    y1 = np.minimum(y0 + 1, h - 1)
    fx = (mx - x0).astype(f32)
    fy = (my - y0).astype(f32)
    if a.ndim == 3:
        fx = fx[..., None]
        fy = fy[..., None]
    return (a[y0, x0] * (1 - fx) * (1 - fy) + a[y0, x1] * fx * (1 - fy)
            + a[y1, x0] * (1 - fx) * fy + a[y1, x1] * fx * fy).astype(f32)


def fbm(w, h, celda, octavas=4, ax=1.0):
    salida = np.zeros((h, w), f32)
    amp = 1
    tot = 0
    for _ in range(octavas):
        gw = max(3, int(w / (celda * ax)) + 3)
        gh = max(3, int(h / celda) + 3)
        salida += amp * redimensiona(rng.random((gh, gw)).astype(f32), w, h)
        tot += amp
        amp *= .5
        celda = max(celda / 2, 1.5)
    salida /= tot
    return np.clip((salida - .5) * 1.9 + .5, 0, 1)


def rejilla(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(f32)
    return x, y


def lineas_fase(fase, oscuro, suave=.16):
    d = np.abs(fase - np.floor(fase) - .5) * 2
    return 1 - ss(oscuro - suave, oscuro + suave, d)


def trama(tono_v, per=13, ang=.55, deform=2.2, cruz=True):
    h, w = tono_v.shape
    x, y = rejilla(w, h)
    oscuro = np.clip(1 - tono_v, 0.02, .97)
    s = desenfoca(tono_v, 14)
    a = lineas_fase((x * np.cos(ang) + y * np.sin(ang)) / per + s * deform, oscuro * .85)
    if cruz:
        a = np.maximum(a, lineas_fase((x * np.cos(-ang) + y * np.sin(-ang) * 1.15) / per - s * deform, oscuro * .75 - .03))
    return a


def guilloche(w, h, per=.05, celda=420, oscuro=.38):
    x, y = rejilla(w, h)
    return lineas_fase((fbm(w, h, celda, 2) + .12 * np.sin(x / 170 + y / 240)) / per,
                       np.full((h, w), oscuro, f32), .25)


def hojas(w, h, n=9, tam=(170, 330)):
    tinta = np.zeros((h, w), f32)
    x, y = rejilla(w, h)
    for _ in range(n):
        cx, cy = rng.uniform(0, w), rng.uniform(0, h)
        largo = rng.uniform(*tam)
        a = rng.uniform(-2.2, -.9)
        u = ((x - cx) * np.cos(a) + (y - cy) * np.sin(a)) / largo
        v = (-(x - cx) * np.sin(a) + (y - cy) * np.cos(a)) / largo
        ancho = .30 * np.sin(np.clip(u * .5 + .5, 0, 1) * np.pi) ** .8 * (1.1 - .35 * u)
        dentro = (np.abs(v) < ancho) & (np.abs(u) < 1)
        nervio = lineas_fase((u - np.abs(v) * 1.3) * largo / 15, np.full((h, w), .42, f32), .25)
        nervio = np.maximum(nervio, 1 - ss(.008, .02, np.abs(v)))
        nervio = np.maximum(nervio, 1 - ss(.006, .022, np.abs(np.abs(v) - ancho)))
        tinta = np.where(dentro, nervio, tinta)
    return tinta


def fuente(ruta, px):
    if ruta and os.path.exists(ruta):
        return ImageFont.truetype(ruta, int(px))
    try:
        return ImageFont.load_default(size=int(px))
    except TypeError:
        return ImageFont.load_default()


def texto_mascara(w, h, elementos, ruta_fuente=None):
    im = Image.new('L', (w, h), 0)
    for s, px, x, y, a in elementos:
        f = fuente(ruta_fuente, px)
        b = f.getbbox(s)
        t = Image.new('L', (max(1, b[2] - b[0] + 40), max(1, b[3] - b[1] + 40)), 0)
        ImageDraw.Draw(t).text((15 - b[0], 10 - b[1]), s, 255, font=f)
        t = t.rotate(a, expand=True, resample=Image.BICUBIC)
        im.paste(255, (int(x), int(y)), t)
    return np.asarray(im, f32) / 255


def mano_alzada(w, h, n, px=(70, 130), garabatos=None, ruta_fuente=None):
    pool = garabatos or ['00', '12', '3,5', '7', '45', '1.200', '9,00', '27', '91', '6-6']
    tinta = texto_mascara(w, h, [(pool[rng.integers(len(pool))], int(rng.uniform(*px)),
                                   rng.uniform(-60, w - 100), rng.uniform(-20, h - 80),
                                   rng.uniform(5, 16)) for _ in range(n)], ruta_fuente)
    im = Image.new('L', (w, h), 0)
    dib = ImageDraw.Draw(im)
    for i in range(max(2, n // 6)):
        y0 = rng.uniform(0, h * 1.2)
        p = [(t * w, y0 - t * w * .2 + 14 * np.sin(t * 9 + i)) for t in np.linspace(0, 1, 40)]
        dib.line(p, fill=255, width=3, joint='curve')
    return np.maximum(tinta, np.asarray(im, f32) / 255).astype(f32)


def ojo(tono_v, cx, cy, s, espejo=1):
    h, w = tono_v.shape
    x, y = rejilla(w, h)
    u = (x - cx) / s * espejo
    v = (y - cy) / s + .10 * u
    g = lambda a, b, sa, sb: np.exp(-((u - a) / sa) ** 2 - ((v - b) / sb) ** 2)
    tono_v -= .34 * g(-.75, -.25, .45, .4) + .22 * g(.1, -.28, 1.1, .16) + .18 * g(.1, .5, 1, .12)
    arriba = -.36 * (1 - (u * .98) ** 2)
    abajo = .25 * (1 - (u * .98) ** 2)
    dentro = ss(0, .04, v - arriba) * ss(0, .04, abajo - v) * (np.abs(u) < 1.02)
    blanco = .93 - .3 * ss(-.15, -.36, v) - .25 * np.abs(u) ** 3
    r = np.hypot(u - .02, v + .06)
    iris = .25 + .3 * ss(.1, .3, r) * (.6 + .4 * np.sin(np.arctan2(v + .06, u) * 26))
    e = np.where(r < .31, iris, blanco)
    e = np.where(r < .13, .02, e)
    e = np.where(np.hypot(u + .09, v + .15) < .055, 1, e)
    tono_v[:] = tono_v * (1 - dentro) + e * dentro
    tono_v -= .85 * np.exp(-((v - arriba) / .045) ** 2) * (np.abs(u) < 1.05) * (1 - dentro * .6)
    tono_v -= .35 * np.exp(-((v - abajo) / .03) ** 2) * (np.abs(u) < 1)
    tono_v -= .5 * np.exp(-((v - (-.56 + .2 * u * u)) / .03) ** 2) * (np.abs(u) < 1.0)
    ceja = np.exp(-((v - (-.98 + .28 * (u - .1) ** 2)) / (.15 - .05 * u)) ** 2) * ss(1.35, 1.1, np.abs(u))
    tono_v -= ceja * (.55 + .35 * np.sin((u * 3 + v) * 26))


def montanas(w, h):
    x, y = rejilla(w, h)
    r = fbm(w, 8, 260, 5)[4]
    r2 = fbm(w, 8, 160, 5)[4]
    a = ss(-6, 6, y - (h * .45 + r * h * .35))
    b = ss(-6, 6, y - (h * .62 + r2 * h * .3))
    return .86 - a * (.35 + .25 * fbm(w, h, 60, 4)) - b * .25


def desgarra(m, cantidad=7):
    h, w = m.shape
    x, y = rejilla(w, h)
    return muestrea(m, x + (fbm(w, h, 26, 4) - .5) * cantidad * 4,
                    y + (fbm(w, h, 26, 4) - .5) * cantidad * 4)


def fragmentos(w, h, n, grande=700):
    im = Image.new('L', (w, h), 0)
    dib = ImageDraw.Draw(im)
    for _ in range(n):
        c = rng.uniform([0, 0], [w, h])
        k = rng.integers(3, 6)
        a = np.sort(rng.uniform(0, 6.28, k))
        r = rng.uniform(.15, .6, k) * grande
        dib.polygon([(c[0] + np.cos(a[i]) * r[i], c[1] + np.sin(a[i]) * r[i] * .45) for i in range(k)], fill=255)
    return desgarra(np.asarray(im, f32) / 255, 9)


def bloques(w, h, n, tam=(60, 190), x0=0.):
    m = np.zeros((h, w), f32)
    for _ in range(n):
        bw = int(rng.integers(tam[0], tam[1]))
        bh = int(rng.integers(tam[0] // 2, tam[1] // 2 + tam[0] // 2))
        x = int(rng.uniform(x0 * w, w) // 24 * 24)
        y = int(rng.uniform(0, h) // 24 * 24)
        m[y:y + bh, x:x + bw] = rng.uniform(.3, 1)
    return m


def pliegues(w, h, n=5):
    x, y = rejilla(w, h)
    o = np.zeros((h, w), f32)
    ondula = fbm(w, h, 90, 4) * 16
    desgaste = fbm(w, h, 45, 4)
    for _ in range(n):
        a = rng.choice([0, np.pi / 2]) + rng.normal(0, .16)
        c = rng.uniform(0, w), rng.uniform(0, h)
        d = (x - c[0]) * np.sin(a) - (y - c[1]) * np.cos(a) + ondula
        o = np.maximum(o, np.exp(-(d / 2.6) ** 2) * ss(.35, .7, desgaste))
    return o


def papel(w, h, c, var=.13):
    a = fbm(w, h, 330, 5) - .5
    b = fbm(w, h, 5, 2) - .5
    cr = pliegues(w, h)
    return c * (1 + var * 2 * a + .12 * b - .20 * cr)[..., None]


def afin(s, tx, ty, a=0., cx=0, cy=0):
    c, n = np.cos(a) * s, np.sin(a) * s
    return np.array([[c, -n, tx + cx - c * cx + n * cy],
                     [n, c, ty + cy - n * cx - c * cy]], float)


def compone(M, *otras):
    salida = np.vstack([M, [0, 0, 1]])
    for o in otras:
        salida = salida @ np.vstack([o, [0, 0, 1]])
    return salida[:2]


def mascara_texto(texto, M, w=None, h=None, desplazamiento=0):
    w = w or W
    h = h or H
    escala = float(np.hypot(M[0, 0], M[1, 0])) or 1
    base = CFG.get('tamano_base', 620)
    f = fuente(CFG.get('fuente'), base)
    caja = f.getbbox(texto)
    tw = max(1, caja[2] - caja[0])
    th = max(1, caja[3] - caja[1])
    im = Image.new('L', (tw + 80, th + 80), 0)
    ImageDraw.Draw(im).text((40 - caja[0], 40 - caja[1]), texto, 255, font=f)
    mascara = np.asarray(im, f32) / 255
    caja_total = f.getbbox(CFG.get('texto', texto))
    factor = max(1, caja_total[2] - caja_total[0]) / CFG.get('ancho_virtual', 1600)
    origen = np.array([desplazamiento - 40 / factor, -40 / factor], float)
    destino = M[:, :2] @ origen + M[:, 2]
    x, y = rejilla(w, h)
    inv = np.linalg.inv(M[:, :2])
    dx = x - destino[0]
    dy = y - destino[1]
    mx = (inv[0, 0] * dx + inv[0, 1] * dy) * factor
    my = (inv[1, 0] * dx + inv[1, 1] * dy) * factor
    dentro = (mx >= 0) & (mx < mascara.shape[1]) & (my >= 0) & (my < mascara.shape[0])
    salida = np.zeros((h, w), f32)
    salida[dentro] = muestrea(mascara, np.clip(mx, 0, mascara.shape[1] - 1),
                               np.clip(my, 0, mascara.shape[0] - 1))[dentro]
    if escala < .75:
        salida = desenfoca(salida, .55 / escala * .8)
    return np.clip(salida, 0, 1)


def deforma(img, M, w=None, h=None):
    w = w or W
    h = h or H
    x, y = rejilla(w, h)
    inv = np.linalg.inv(np.vstack([M, [0, 0, 1]]))[:2]
    mx = inv[0, 0] * x + inv[0, 1] * y + inv[0, 2]
    my = inv[1, 0] * x + inv[1, 1] * y + inv[1, 2]
    escala = float(np.hypot(M[0, 0], M[1, 0])) or 1
    if escala < .75:
        img = desenfoca(img, .55 / escala * .8)
    return muestrea(img, mx, my)


def aspecto(tipo, c_papel, c_tinta, w=None, h=None, per=13):
    w = w or W
    h = h or H
    p = papel(w, h, col(c_papel))
    tinta = col(c_tinta)
    t = .45 + .5 * fbm(w, h, 380, 3)
    if tipo == 'trama':
        k = trama(t - .02, per)
    elif tipo == 'fina':
        k = trama(t * .5 + .45, per * .75) * .8
    elif tipo == 'guilloche':
        k = guilloche(w, h) * .85
    elif tipo == 'hojas':
        k = np.maximum(hojas(w, h, 12), .55 * trama(t * .3 + .6, 10, 0.02, .8, False))
    elif tipo == 'mano':
        k = np.maximum(mano_alzada(w, h, 26, garabatos=CFG.get('garabatos'),
                                   ruta_fuente=CFG.get('fuente_mano')),
                       .6 * trama(t * .4 + .5, per))
    elif tipo == 'ojo':
        t = .80 + .25 * (fbm(w, h, 420, 3) - .5)
        ojo(t, w * .60, h * .50, max(60, h * .31))
        ojo(t, w * .03, h * .60, max(60, h * .31), -1)
        k = trama(t, 11, .5, 3.2)
        p = p * (.72 + .35 * np.clip(t, 0, 1))[..., None]
    elif tipo == 'montanas':
        m = montanas(w, h)
        k = trama(m, 11, .3, 4)
        p = p * (.45 + .6 * m)[..., None]
    elif tipo == 'foto':
        m = fbm(w, h, 300, 5, 2.2)
        q = fragmentos(w, h, 9, max(120, w * .42))
        m = np.clip(m * .45 + q * .55, 0, 1)
        k = trama(m, 9) * .4
        p = p * (.16 + 1.15 * m)[..., None]
    else:
        k = trama(t * .25 + .74, per) * .5
    return mezcla_col(p, tinta, np.clip(k * (.55 + .6 * fbm(w, h, 7, 2)), 0, 1))


def colores():
    base = CFG.get('colores') or ['0a86bd', '04202f', '2fc6ee', 'e8e6ea']
    fondo, tinta, acento, claro = [col(c) for c in base[:4]]
    return fondo, tinta, acento, claro


def construye_mundo():
    fondo, tinta, acento, claro = colores()
    x, y = rejilla(WW, WH)
    u = x / WW
    grande = fbm(WW, WH, 700, 5)
    gr = fbm(WW, WH, 5, 2)
    b = mezcla_col(np.broadcast_to(tono(fondo, .85), (WH, WW, 3)), acento,
                   np.clip(ss(.02, .4, u) * .8 + grande * .5 - .15, 0, 1))
    b = mezcla_col(b, tono(acento, 1.25), ss(.68, .9, u) * ss(.35, .7, grande + .15))
    b = mezcla_col(b, tono(acento, 1.1), bloques(WW, WH, 90, (110, 420), .1) * .38)
    b = mezcla_col(b, tono(fondo, .55), trama(.5 + .45 * grande, 17, .55) * .42 * (.4 + gr))
    b = mezcla_col(b, tono(fondo, .35),
                   mano_alzada(WW, WH, 46, (170, 300), CFG.get('garabatos'), CFG.get('fuente_mano')) * .62)
    b = mezcla_col(b, tono(claro, 1.05), bloques(WW, WH, 60, (60, 150), .74) * .25)
    b = b * (.80 + .42 * gr)[..., None]
    b = b * (1 - .6 * ss(.62, .8, fbm(WW, WH, 60, 5)) * ss(.22, .05, u))[..., None]
    lt = fbm(WW, WH, 9, 3)
    gx = np.gradient(desenfoca(lt, 1.6), axis=1)
    gy = np.gradient(desenfoca(lt, 1.6), axis=0)
    em = gx + gy
    bk = np.clip(.115 + em * 2.2 + .05 * (grande - .5), .01, .5)[..., None] * np.array([.92, .95, 1.12], f32)
    dk = np.clip(ss(.38, 1.0, .75 * fbm(WW, WH, 900, 6) + .25 * fbm(WW, WH, 60, 5)
                    + 1.25 * np.abs(u - .5) ** 1.5 + .10 * (y / WH) - .06), 0, 1)
    f = mezcla_col(np.broadcast_to(fondo, (WH, WW, 3)), tono(fondo, .45), dk)
    zona = fbm(WW, WH, 620, 2)
    z1 = ss(.50, .56, zona)
    z2 = ss(.46, .40, zona)
    tinta_m = np.maximum(trama(.62 - .25 * dk, 21, .55) * z1,
                         guilloche(WW, WH, .024, 900, .42) * (1 - z1) * (1 - .6 * z2))
    tinta_m = np.maximum(tinta_m, hojas(WW, WH, 7, (260, 460)) * .8 * z2)
    f = mezcla_col(f, tinta, tinta_m * .72)
    gt = (gr > .70 - .30 * dk).astype(f32)
    f = mezcla_col(f, tono(tinta, 1.3), desenfoca(gt, 1) * (.45 + .45 * dk))
    gm = bloques(WW, WH, 130, (90, 260), 0) * np.maximum(ss(.80, .86, y / WH), ss(.84, .88, u))
    f = mezcla_col(f, tono(tinta, 1.5), np.clip(gm, 0, 1) * .8)
    hl = np.maximum(lineas_fase(x / 47, np.full_like(x, .06), .06),
                    lineas_fase(y / 61, np.full_like(x, .06), .06)) * (gm > .1) * ss(.4, .6, gr)
    f = mezcla_col(f, tono(acento, 1.15), hl * .55)
    gm = bloques(WW, WH, 16, (120, 330), .3)
    f = mezcla_col(f, tono(tinta, 1.4), gm * ss(.2, .1, y / WH) * .85)
    wt = mezcla_col(np.broadcast_to(tono(claro, .92), (WH, WW, 3)), claro, grande)
    wt = mezcla_col(wt, tono(claro, 1.04), ss(.72, .82, u))
    wt = mezcla_col(wt, tono(claro, .78), bloques(WW, WH, 40, (110, 330), .55) * .45)
    kk = trama(.72 + .2 * grande - .3 * ss(.25, .07, u), 15, .55)
    wt = mezcla_col(wt, tono(claro, .48), kk * .5 * (.3 + gr))
    if CFG.get('subtexto'):
        wt = mezcla_col(wt, tono(claro, .5),
                        texto_mascara(WW, WH, [(CFG['subtexto'], max(28, WW // 24),
                                                WW * .08, WH * .78, 1)], CFG.get('fuente')) * .35)
    wt = wt * (.96 + .20 * gr - .34 * pliegues(WW, WH, 9))[..., None]
    wt = wt * (1 - .42 * ss(.26, .06, u) * (.35 + .65 * fbm(WW, WH, 120, 6)))[..., None]
    sp = (gr + .35 * fbm(WW, WH, 260, 4) < .33).astype(f32)
    wt = mezcla_col(wt, tono(claro, .42), desenfoca(sp, 1) * .5)
    return [np.clip(a, 0, 1).astype(f32) for a in (b, bk, f, wt)]


def variantes_texto():
    x, y = rejilla(WW, WH)
    gr = fbm(WW, WH, 6, 3)
    M = np.array([[Q, 0, OX * Q], [0, Q, OY * Q]], float)
    m = mascara_texto(CFG['texto'], M, WW, WH)
    salida = {}
    sp = ss(.30, .42, gr + .25 * fbm(WW, WH, 160, 3))
    salida['tiza'] = (m * sp)[..., None], np.broadcast_to(col('e9dcef'), (WH, WW, 3)).astype(f32)
    p = 38
    a = ((x + (np.floor(y / (p * .62)) % 2) * p / 2) % p) - p / 2
    b = (y % (p * .62)) - p * .31
    agujero = 1 - ss(9.5, 12, np.hypot(a, b * 1.05))
    salida['malla'] = (m * (1 - agujero * desenfoca(m, 3)) * (.75 + .3 * gr))[..., None], \
        np.broadcast_to(col('a9adb6'), (WH, WW, 3)).astype(f32)
    borde = np.clip(m - desenfoca(m, 2), 0, 1)
    tejido = np.maximum(lineas_fase(x / 13, np.full_like(x, .5)),
                        lineas_fase(y / 13, np.full_like(x, .5))) * ss(.25, .5, gr)
    salida['tejido'] = (np.clip(borde + m * tejido, 0, 1) * .9)[..., None], \
        np.broadcast_to(col('c9ccd2'), (WH, WW, 3)).astype(f32)
    aspero = desgarra(m, 5)
    salida['crema'] = (aspero * (.82 + .18 * ss(.2, .4, gr)))[..., None], papel(WW, WH, col('eee9d2'), .06)
    return {k: (a.astype(f32), np.asarray(b, f32)) for k, (a, b) in salida.items()}


PALETA_MACRO = [('8a8790', '0a0a0c'), ('d6dce4', '3a3a44'), ('49a9c9', '05080b'),
                ('f2b79e', '7a3b2c'), ('e9b4bf', '7c3a4c'), ('efe9ea', '2b141c'),
                ('fba79c', 'd8655f'), ('e85a4c', '8f1f1c'), ('1fa9d6', '0b4a78'),
                ('c9c6d2', '1c1c2a'), ('ffab63', 'cf6a24'), ('efb1dc', '4b1238'),
                ('5fb0c6', '1c5a78'), ('edb9d6', '6b1748'), ('b06aa8', '5c1f5f'),
                ('f0b9dc', '86265c'), ('1d93c4', '0b4f80'), ('ffc98e', '8c3510'),
                ('f1c3d6', '8a5a80'), ('c98a5e', '8a4f28'), ('b9cbe0', '14141d'),
                ('f0a552', 'a34f12'), ('7fa3bd', '2b3a4c'), ('f9c3c8', 'b8707e'),
                ('f6c4d8', '7d0f3c'), ('9fb0b6', '3b4a50'), ('f3b3cf', 'a04c78'),
                ('6a6fc4', '35307c')]
_cache_macro = {}


def macro(i):
    global rng
    if i in _cache_macro:
        return _cache_macro[i]
    for k in [k for k in _cache_macro if k < i - 1]:
        del _cache_macro[k]
    rng = np.random.default_rng(CFG.get('semilla', 7) * 1000 + 100 + i)
    texto = CFG['texto']
    efectos = CFG.get('efectos') or ['foto', 'ojo', 'trama', 'plano', 'guilloche', 'hojas', 'mano', 'fina', 'montanas']
    paleta = CFG.get('paleta') or PALETA_MACRO
    inicio = int(rng.integers(0, max(1, len(texto))))
    largo = int(rng.integers(1, 4))
    fragmento = texto[inicio:inicio + largo] or texto[:1]
    desplazamiento = desplazamiento_caracter(inicio)
    z = float(rng.uniform(2.3, 3.3))
    cx = desplazamiento + rng.uniform(0, max(80, CFG.get('ancho_virtual', 1600) / max(1, len(texto)) * largo))
    cy = CFG.get('alto_virtual', 620) * rng.uniform(.35, .65)
    ang = float(rng.uniform(-.06, .12))
    M = compone(afin(1, 0, 0, ang, W / 2, H / 2), afin(z, W / 2 - cx * z, H / 2 - cy * z))
    m = desgarra(mascara_texto(fragmento, M, desplazamiento=desplazamiento), 1.6)
    bg = aspecto(efectos[i % len(efectos)], *paleta[(2 * i) % len(paleta)])
    fg = aspecto(efectos[(i + 3) % len(efectos)], *paleta[(2 * i + 1) % len(paleta)])
    if i % 5 == 0:
        q = fragmentos(W, H, 9, max(120, W * .32))
        bg = mezcla_col(bg * .8, papel(W, H, col(CFG.get('acento_macro', 'd2142c'))), q)
    if i % 5 == 2:
        q = np.zeros((H, W), f32)
        q[int(H * .57):int(H * .86), int(W * .56):int(W * .94)] = 1
        fg = mezcla_col(fg, aspecto('trama', *paleta[(2 * i + 5) % len(paleta)]), desgarra(q, 2) * .8)
    sombra_m = desenfoca(np.roll(m, (10, 8), (0, 1)), 14)
    bg = bg * (1 - .38 * sombra_m)[..., None]
    c = mezcla_col(bg, fg, m)
    if i % 4 == 0:
        x, y = rejilla(W, H)
        e = ss(.22, .6, fbm(W, H, 330, 5, 1.6) + .75 * ss(0, .35, 1 - np.abs(y / H * 2 - 1)) - .12)
        c = c * (.03 + .97 * e)[..., None]
    salida = np.clip(c, 0, 1).astype(f32)
    _cache_macro[i] = salida
    return salida


def desplazamiento_caracter(i):
    texto = CFG['texto']
    if i <= 0:
        return 0
    f = fuente(CFG.get('fuente'), CFG.get('tamano_base', 620))
    caja = f.getbbox(texto)
    ancho = max(1, caja[2] - caja[0])
    return f.getlength(texto[:i]) / ancho * CFG.get('ancho_virtual', 1600)


def camara_en(f):
    u = f / max(1, N - 1)
    claves = [(0, 1.45), (.40, 1.45), (.46, 1.15), (.58, 1.08), (.64, 1.0), (1, .95)]
    s = float(np.interp(u, [c[0] for c in claves], [c[1] for c in claves]))
    cx = CFG.get('ancho_virtual', 1600) / 2
    cy = CFG.get('alto_virtual', 620) / 2
    return afin(s, W / 2 - cx * s, H / 2 - cy * s)


def deforma_mundo(img, M):
    C = M @ np.array([[1 / Q, 0, -OX], [0, 1 / Q, -OY], [0, 0, 1]], float)
    return deforma(img, C)


_vig = None


def post(c, f, cantidad=.34):
    global _vig
    if _vig is None:
        x, y = rejilla(W, H)
        _vig = ((x / W * 2 - 1) ** 2 * .6 + (y / H * 2 - 1) ** 2 * .55)
    c = c * (1 - cantidad * _vig)[..., None]
    g = desenfoca(redimensiona(c, max(8, W // 4), max(8, H // 4)), 9)
    c = c + .10 * redimensiona(g, W, H)
    r = np.random.default_rng(f + CFG.get('semilla', 7)).normal(0, .022, (H, W)).astype(f32)
    return np.clip(c + r[..., None], 0, 1)


def desenfoque_vertical(img, n):
    if n <= 1:
        return img
    return uniform_filter(img, size=(int(n), 1, 1), mode='reflect').astype(f32)


def sobre(vieja, nueva, p, v):
    if p >= 1:
        return nueva
    e = int(p * H)
    if e <= 0:
        return vieja
    al = .9 if p < .9 else .96
    o = vieja.copy()
    n = desenfoque_vertical(nueva, int(v * 260) | 1)
    s = n[H - e:] if p < .6 else n[H - e:] * .7 + n[:e] * .3
    borde = np.clip((e - np.arange(e)) / 40, 0, 1).astype(f32)[:, None, None] * al
    o[:e] = o[:e] * (1 - borde) + s * borde
    return o


def titulo(f):
    B, K, F, Wt = WORLD
    M = camara_en(f)
    u = f / max(1, N - 1)
    texto = CFG['texto']
    if u < .60:
        bg = deforma_mundo(K, M)
        x, y = rejilla(W, H)
        foco = np.exp(-((x - W * .58) / (W * .47)) ** 2 - ((y - H / 2) / (H * .52)) ** 2)
        bg = bg * (.25 + 1.7 * foco)[..., None]
        progreso = np.clip((u - .35) / .09, 0, 1)
        letras = max(1, int(np.ceil(progreso * len(texto))))
        parcial = texto[:letras]
        m = mascara_texto(parcial, M) * deforma_mundo(RUGOSO, M)
        c = mezcla_col(bg, deforma_mundo(B, M), m)
        if .48 <= u < .60:
            t = (u - .48) / .06
            if t <= 1.2:
                im = Image.new('L', (W, H), 0)
                puntos = []
                for i in range(61):
                    q = i / 60
                    px = W * (.18 + .64 * q)
                    py = H * (.30 + .38 * np.sin(q * np.pi * 1.4))
                    puntos.append((px, py))
                a = int(max(0, t - .75) * 60)
                b = int(min(1, t * 1.25) * 60)
                if b - a > 2:
                    ImageDraw.Draw(im).line(puntos[a:b], fill=255, width=max(2, W // 213), joint='curve')
                linea = np.asarray(im, f32) / 255
                brillo = np.clip(desenfoca(linea, 5) * 1.3 + desenfoca(linea, 28) * 1.6, 0, 1)
                c = c + brillo[..., None] * col(CFG.get('brillo', '8ff6ff')) * .9
            nombre = ['tiza', 'malla', 'tejido', 'crema'][min(3, int((u - .51) / .0225))] if u >= .51 else None
            if nombre:
                alfa, tex = VARIANTES[nombre]
                c = mezcla_col(c, deforma_mundo(tex, M), deforma_mundo(alfa, M))
        return c
    base = deforma_mundo(F, M) * 1.25
    indice = CFG.get('indice_giro', -1)
    if indice < 0:
        indice = len(texto) + indice
    giro_u = np.clip((u - .68) / .08, 0, 1)
    angulo = -np.radians(180 * (giro_u * giro_u * (3 - 2 * giro_u)))
    empuje = float(np.interp(u, [.68, .70, .715, .73, .745, .76], [0, .25, 1, .15, -.12, 0]))
    sub = 5 if .68 <= u <= .76 else 1
    acc = np.zeros((H, W, 3), f32)
    blanco = deforma_mundo(Wt, M)
    for s_i in range(sub):
        c = base.copy()
        for i, caracter in enumerate(texto):
            desp = desplazamiento_caracter(i)
            ancho_c = desplazamiento_caracter(i + 1) - desp if i + 1 < len(texto) else CFG.get('ancho_virtual', 1600) - desp
            local = afin(1, (6 + 14 * (i % 3)) * empuje * W / 1920, 0,
                         angulo if i == indice else 0,
                         desp + ancho_c / 2, CFG.get('alto_virtual', 620) / 2)
            G = compone(M, local)
            g = mascara_texto(caracter, G, desplazamiento=desp)
            c = c * (1 - .30 * desenfoca(g, 9) * (1 - g))[..., None]
            tex = blanco if i != indice else deforma_mundo(Wt, G)
            c = mezcla_col(c, tex, np.clip(g, 0, 1) * .975)
        acc += c
    c = acc / sub
    if CFG.get('subtexto'):
        m = texto_mascara(W, H, [(CFG['subtexto'], max(20, int(H * .07)), W * .08, H * .84, 0)],
                          CFG.get('fuente'))
        c = mezcla_col(c, col(CFG.get('colores', ['0a86bd', '04202f', '2fc6ee', 'e8e6ea'])[3]), m * .9)
    if .60 <= u < .615:
        c = c + (.30 if u < .607 else .10)
    return c


def fotograma(f):
    u = f / max(1, N - 1)
    macros = int(CFG.get('macros', 15))
    fin_macro = int(N * .33)
    if f < fin_macro:
        paso = max(1, fin_macro // macros)
        k = min(macros - 1, f // paso)
        j = (f - k * paso) / paso
        if k == 0 and j < .2:
            c = desenfoque_vertical(macro(0), [161, 71, 21, 1][min(3, f)]) * [.45, .7, .9, 1][min(3, f)]
        else:
            aterriza = [.13, .52, .86, .965, 1.0]
            indice = min(4, int(j * 5))
            v = [.35, .4, .25, .08, 0][indice]
            c = sobre(macro(k - 1) if k else macro(0), macro(k), aterriza[indice] if k else 1, v)
        return post(c, f, .22)
    if u < .35:
        t = titulo(int(N * .35))
        j = (u - .33) / .02
        corte = np.float32([[1, -.75 * (1 - j), .75 * (1 - j) * H * .35 - j * 160 * W / 1920], [0, 1, 0]])
        t = deforma(t, corte)
        c = sobre(macro(macros - 1), t, np.clip(j, 0, 1), .4 * (1 - j))
        return post(c, f, .4)
    c = post(titulo(f), f, .4 if u < .60 else .42)
    return c * float(np.interp(u, [.955, 1], [1, 0]))


def prepara():
    global W, H, FPS, N, OX, OY, Q, WW, WH, WORLD, VARIANTES, RUGOSO, rng, _vig
    W = int(CFG.get('ancho', 1920))
    H = int(CFG.get('alto', 1080))
    FPS = float(CFG.get('fps', 30))
    N = max(2, int(round(float(CFG.get('duracion', 7.5)) * FPS)))
    Q = int(CFG.get('escala_mundo', 1))
    OX = int(W * .083)
    OY = int(H * .148)
    WW = (W + 2 * OX) * Q
    WH = (H + 2 * OY) * Q
    CFG['ancho_virtual'] = W * .833
    f = fuente(CFG.get('fuente'), CFG.get('tamano_base', 620))
    caja = f.getbbox(CFG['texto'])
    CFG['alto_virtual'] = CFG['ancho_virtual'] * max(1, caja[3] - caja[1]) / max(1, caja[2] - caja[0])
    rng = np.random.default_rng(CFG.get('semilla', 7))
    _vig = None
    _cache_macro.clear()
    WORLD = construye_mundo()
    VARIANTES = variantes_texto()
    n = fbm(WW, WH, 70, 5)
    RUGOSO = ss(-.05, .05, .55 - n * .6)
    RUGOSO = np.minimum(RUGOSO, ss(-.03, .03, .75 - n * .6)).astype(f32)


def audio(ruta):
    sr = 48000
    n = int(N / FPS * sr)
    L = np.zeros((n, 2))
    r = np.random.default_rng(CFG.get('semilla', 7) + 3)
    en = lambda u: int(u * n)

    def agrega(s, u, g=1., pan=0.):
        i = max(0, en(u))
        s = s[:n - i]
        if len(s):
            L[i:i + len(s), 0] += s * g * (1 - max(0, pan))
            L[i:i + len(s), 1] += s * g * (1 + min(0, pan))

    def banda(x, lo, hi):
        X = np.fft.rfft(x)
        q = np.fft.rfftfreq(len(x), 1 / sr)
        return np.fft.irfft(X * np.exp(-(lo / np.maximum(q, 1)) ** 4) * np.exp(-(q / hi) ** 4), len(x))

    T = lambda d: np.arange(int(d * sr)) / sr

    def flick():
        t = T(.16)
        return banda(r.normal(size=len(t)), 900, 7000) * np.minimum(t / .045, 1) ** 2 * np.exp(-np.maximum(t - .045, 0) * 38)

    def tick():
        t = T(.05)
        return banda(r.normal(size=len(t)), 2500, 11000) * np.exp(-t * 140)

    def snap():
        t = T(.22)
        return banda(r.normal(size=len(t)), 700, 8000) * np.exp(-t * 26) + .5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 40)

    def bajo(fr, d):
        t = T(d)
        ph = 2 * np.pi * np.cumsum(fr * (1 + 2.6 * np.exp(-t * 38))) / sr
        return np.tanh(2.1 * np.sin(ph)) * np.exp(-t * 2.4 / d) * np.minimum(1, (d - t) / .03)

    def soplo(d, pk):
        t = T(d)
        e = np.where(t < pk, (t / pk) ** 2.5, np.exp(-(t - pk) * 9))
        return banda(r.normal(size=len(t)), 250, 3500) * e

    macros = int(CFG.get('macros', 15))
    for i in range(macros + 1):
        u = .33 * i / macros
        agrega(flick(), u - .004, .55, .35 * (-1) ** i)
        agrega(tick(), u + .013, .30 + .012 * i)
        if i % 4 == 2:
            agrega(snap(), u + .013, .32)
    t = T(2.45)
    dron = sum(np.sin(2 * np.pi * q * t + i) for i, q in enumerate([55, 82.4, 110.3, 164.8])) / 4
    agrega(dron * (t / 2.45) ** 2 * .5, 0, .5)
    t = T(1.0)
    agrega(banda(r.normal(size=len(t)), 1500, 9000) * t ** 3, .19, .35)
    for u, fr, d in [(.33, 43.65, .8), (.40, 43.65, .3), (.44, 51.9, .28), (.46, 43.65, .75),
                     (.53, 43.65, .28), (.56, 58.3, .28), (.58, 51.9, .3), (.60, 43.65, 1.0),
                     (.73, 38.9, 1.75)]:
        agrega(bajo(fr, d), u, .62)
    for u in (.35, .37, .42, .44, .60, .73):
        agrega(snap(), u, .5)
        agrega(tick(), u, .5)
    agrega(soplo(.6, .30), .67, 1.0)
    t = T(1.9)
    pad = sum(np.sin(2 * np.pi * q * t) * np.exp(-t * 1.6) for q in (155.6, 233.1, 311.1, 466.2)) / 4
    agrega(pad, .73, .30)
    e = np.zeros_like(L)
    for d, g in ((.031, .16), (.053, .12), (.087, .09), (.131, .06)):
        k = int(d * sr)
        e[k:] += L[:-k, ::-1] * g
    L = np.tanh((L + e) * 1.15)
    corte = en(.94)
    L[corte:] *= np.linspace(1, 0, n - corte)[:, None]
    pico = np.abs(L).max()
    if pico:
        L *= .89 / pico
    with wave.open(ruta, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((L * 32767).astype('<i2').tobytes())


def crudo(f):
    return (fotograma(f) * 255 + .5).astype('uint8').tobytes()


def main(argv=None):
    ap = argparse.ArgumentParser(description='Intro procedural con efectos de trama, guilloche, mano alzada y deformación.')
    ap.add_argument('--texto', default='TEXTO')
    ap.add_argument('--subtexto', default='')
    ap.add_argument('--duracion', type=float, default=7.5)
    ap.add_argument('--fps', type=float, default=30)
    ap.add_argument('--ancho', type=int, default=1920)
    ap.add_argument('--alto', type=int, default=1080)
    ap.add_argument('--salida', default='intro.mp4')
    ap.add_argument('--colores', default='0a86bd,04202f,2fc6ee,e8e6ea',
                    help='fondo,tinta,acento,claro en hex separados por comas')
    ap.add_argument('--paleta', default=None, help='JSON con pares [papel, tinta] para los macros')
    ap.add_argument('--efectos', default='foto,ojo,trama,plano,guilloche,hojas,mano,fina,montanas',
                    help='lista separada por comas: trama,fina,guilloche,hojas,mano,ojo,montanas,foto,plano')
    ap.add_argument('--garabatos', default=None, help='textos de mano alzada separados por ;')
    ap.add_argument('--fuente', default=None, help='ruta a una fuente TTF/OTF para el texto')
    ap.add_argument('--fuente-mano', default=None, help='ruta a una fuente TTF/OTF para la mano alzada')
    ap.add_argument('--semilla', type=int, default=7)
    ap.add_argument('--macros', type=int, default=15)
    ap.add_argument('--indice-giro', type=int, default=-1, help='carácter que gira al final; -1 es el último')
    ap.add_argument('--escala-mundo', type=int, default=1, choices=[1, 2])
    ap.add_argument('--sin-audio', action='store_true')
    ap.add_argument('--crf', type=int, default=21)
    ap.add_argument('--procesos', type=int, default=1)
    ap.add_argument('--fotogramas', default=None, help='lista de fotogramas separados por comas para una hoja de contacto')
    ap.add_argument('--salida-png', default='contacto.png')
    args = ap.parse_args(argv)
    CFG.update(dict(texto=args.texto, subtexto=args.subtexto, duracion=args.duracion,
                    fps=args.fps, ancho=args.ancho, alto=args.alto,
                    colores=[c.strip() for c in args.colores.split(',')],
                    efectos=[e.strip() for e in args.efectos.split(',') if e.strip()],
                    garabatos=[g for g in args.garabatos.split(';')] if args.garabatos else None,
                    fuente=args.fuente, fuente_mano=args.fuente_mano, semilla=args.semilla,
                    macros=args.macros, indice_giro=args.indice_giro,
                    escala_mundo=args.escala_mundo))
    if args.paleta:
        CFG['paleta'] = [tuple(p) for p in json.loads(args.paleta)]
    prepara()
    if args.fotogramas:
        fs = [int(v) for v in args.fotogramas.split(',')]
        ims = [redimensiona(fotograma(f), max(2, W // 2), max(2, H // 2)) for f in fs]
        while len(ims) % 2:
            ims.append(ims[0] * 0)
        hoja = np.vstack([np.hstack(ims[i:i + 2]) for i in range(0, len(ims), 2)])
        Image.fromarray((np.clip(hoja, 0, 1) * 255).astype('uint8')).save(args.salida_png)
        print(args.salida_png)
        return 0
    salida = args.salida
    wav = None
    comando = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
               '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-']
    if not args.sin_audio:
        wav = salida + '.wav'
        audio(wav)
        comando += ['-i', wav]
    comando += ['-c:v', 'libx264', '-crf', str(args.crf), '-preset', 'medium',
                '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                '-colorspace', 'bt709']
    if not args.sin_audio:
        comando += ['-c:a', 'aac', '-b:a', '256k']
    comando += ['-movflags', '+faststart', salida]
    p = subprocess.Popen(comando, stdin=subprocess.PIPE)
    if args.procesos > 1:
        with mp.get_context('fork').Pool(args.procesos) as pool:
            for b in pool.imap(crudo, range(N), chunksize=5):
                p.stdin.write(b)
    else:
        for f in range(N):
            p.stdin.write(crudo(f))
    p.stdin.close()
    codigo = p.wait()
    if wav and os.path.exists(wav):
        os.remove(wav)
    if codigo != 0:
        print('ffmpeg falló con código', codigo, file=sys.stderr)
        return codigo
    print(salida)
    return 0


if __name__ == '__main__':
    sys.exit(main())
