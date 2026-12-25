import argparse
import json
import os
import re
import sys
import wave

import numpy as np
from scipy.ndimage import gaussian_filter1d as gf
from scipy.ndimage import median_filter as mf
from scipy.optimize import linear_sum_assignment as hung

VISEMAS = dict(a=(1, .95), e=(.62, 1.12), i=(.34, 1.22), o=(.78, .55), u=(.36, .42),
               m=(0, .9), b=(0, .9), p=(0, .9), f=(.12, 1), v=(.08, 1), l=(.42, .95),
               r=(.36, .95), s=(.2, 1.12), z=(.2, 1.1), c=(.26, 1), n=(.28, 1),
               t=(.24, 1.02), d=(.3, 1), k=(.3, 1), g=(.32, .95), j=(.36, 1),
               h=(.36, 1), y=(.3, 1.1), q=(.3, .8), w=(.3, .5), x=(.25, 1))
PROPORCIONES = dict(h=.35, c=.18, ua=.60, fa=.50, th=.80, sh=.80)
MODELO_CABEZA = np.array([[0, -.15, .98], [.27, .06, .8], [-.27, .06, .8],
                          [.76, 0, -.05], [-.76, 0, -.05]])
GIROS = np.radians(np.arange(-180, 180, 10))
CABECEO = np.radians([-25, -10, 5, 20, 35, 50])


def _rotaciones():
    filas = []
    for y in GIROS:
        for p in CABECEO:
            x = MODELO_CABEZA[:, 0] * np.cos(y) + MODELO_CABEZA[:, 2] * np.sin(y)
            z = -MODELO_CABEZA[:, 0] * np.sin(y) + MODELO_CABEZA[:, 2] * np.cos(y)
            yy = MODELO_CABEZA[:, 1] * np.cos(p) - z * np.sin(p)
            zz = MODELO_CABEZA[:, 1] * np.sin(p) + z * np.cos(p)
            filas.append((x, -yy, zz))
    return [np.array([r[i] for r in filas]) for i in range(3)]


ROT = _rotaciones()


def rellena(n, v, sigma, defecto=0.0):
    ok = np.isfinite(v)
    if ok.sum() > 1:
        return gf(np.interp(n, n[ok], v[ok]), sigma, mode='nearest')
    return np.full(len(n), float(defecto))


def cabeza(K, u):
    c = K[:5, 2]
    v = c > .45
    if v.sum() < 1:
        return None
    r = .335 * u
    ex = ROT[2] > -.12
    wv = np.where(v, c, 0)
    X = ROT[0] * r
    Y = ROT[1] * r
    tx = ((K[:5, 0] - X) * wv).sum(1) / wv.sum()
    ty = ((K[:5, 1] - Y) * wv).sum(1) / wv.sum()
    e = (((K[:5, 0] - X - tx[:, None]) ** 2 + (K[:5, 1] - Y - ty[:, None]) ** 2) * wv).sum(1) / wv.sum() / (r * .16) ** 2
    e += 1.6 * ((ex != v) * np.where(v, 1.2, 1 - c)).sum(1) + .25 * np.abs(np.tile(CABECEO - .09, len(GIROS)))
    i = int(e.argmin())
    return GIROS[i // len(CABECEO)], CABECEO[i % len(CABECEO)], tx[i], ty[i], e.reshape(len(GIROS), len(CABECEO)).min(1)


def envolvente(ruta, n_fotogramas, fps):
    if not ruta or not os.path.exists(ruta):
        return np.ones(n_fotogramas + 1)
    with wave.open(ruta) as w:
        canales = w.getnchannels()
        tasa = w.getframerate()
        crudo = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float)
    if canales > 1:
        crudo = crudo.reshape(-1, canales).mean(1)
    env = np.ones(n_fotogramas + 1)
    for n in range(n_fotogramas + 1):
        a = max(0, int((n / fps - .018) * tasa))
        b = int((n / fps + .03) * tasa)
        if b <= len(crudo) and b > a:
            env[n] = np.sqrt((crudo[a:b] ** 2).mean() + 1)
    lo = np.percentile(env, 12)
    hi = np.percentile(env, 88)
    if hi <= lo:
        return np.ones(n_fotogramas + 1)
    return np.clip((env - lo) / (hi - lo), 0, 1.25)


def boca(cfg, base, ids, n_fotogramas, fps):
    modo = cfg.get('boca', 'amplitud')
    hablantes = {str(k): v for k, v in cfg.get('hablantes', {}).items()}
    ruta_audio = cfg.get('audio')
    if ruta_audio and not os.path.isabs(ruta_audio):
        ruta_audio = os.path.join(base, ruta_audio)
    env = envolvente(ruta_audio, n_fotogramas, fps)
    palabras = []
    ruta_stt = cfg.get('transcripcion')
    if ruta_stt:
        if not os.path.isabs(ruta_stt):
            ruta_stt = os.path.join(base, ruta_stt)
        if os.path.exists(ruta_stt):
            datos = json.load(open(ruta_stt))
            palabras = [w for w in datos.get('words', []) if w.get('type', 'word') == 'word']
    salida = {}
    if modo == 'visemas':
        sustituciones = cfg.get('sustituciones', {})
        bo = {k: np.zeros((n_fotogramas + 1, 2)) + [0, 1] for k in ids}
        for w in palabras:
            q = hablantes.get(str(w.get('speaker_id', ''))[-1:])
            if q not in bo:
                continue
            t = sustituciones.get(w['text'].lower(), w['text']).lower()
            for a, b in zip('áéíóúñ', 'aeioun'):
                t = t.replace(a, b)
            t = re.sub('[^a-z]', '', t).replace('qu', 'k').replace('gui', 'gi').replace('ll', 'y').replace('ch', 'c')
            if not t:
                continue
            a, b = w['start'], max(w['end'], w['start'] + .09)
            p = np.array([1.7 if c in 'aeiou' else .8 for c in t])
            p = np.r_[0, np.cumsum(p)] / p.sum()
            for n in range(int(a * fps), int(b * fps) + 2):
                u = (n / fps + .012 - a) / (b - a)
                if not -.02 <= u <= 1.02 or n < 0 or n > n_fotogramas:
                    continue
                j = min(len(t) - 1, int(np.searchsorted(p, np.clip(u, 0, 1), 'right') - 1))
                bo[q][n] = VISEMAS[t[j]]
        for k in bo:
            B = bo[k]
            op = gf(B[:, 0] * (.45 + .65 * np.minimum(1, env)), .55)
            salida[k] = np.round(np.c_[op, gf(B[:, 1], .8)], 3).tolist()
        return salida
    bo = {k: np.zeros(n_fotogramas + 1) for k in ids}
    for w in palabras:
        q = hablantes.get(str(w.get('speaker_id', ''))[-1:])
        if q not in bo:
            continue
        i0 = max(0, int(w['start'] * fps) + 1)
        i1 = min(n_fotogramas, int(w['end'] * fps) + 1)
        if i1 >= i0:
            bo[q][i0:i1 + 1] = np.clip((env[i0:i1 + 1] - .18) * 1.25, .12, 1)
    for k in bo:
        salida[k] = np.round(np.clip(gf(bo[k], .7), 0, 1), 2).tolist()
    return salida


def _ruta(base, valor, defecto):
    ruta = valor or defecto
    return ruta if os.path.isabs(ruta) else os.path.join(base, ruta)


def _detecciones(base, cfg, n):
    ruta = os.path.join(_ruta(base, cfg.get('detecciones'), 'ps'), f'{n:04d}.json')
    if not os.path.exists(ruta):
        return []
    return json.load(open(ruta))


def modo_pistas(cfg, base, n_fotogramas):
    pistas = json.load(open(_ruta(base, cfg.get('pistas'), 'trk.json')))
    factor = float(cfg.get('factor', 2.0))
    segmentos = cfg.get('segmentos', [])

    def de_pista(fuentes):
        o = {}
        for i, a, b in fuentes:
            for n, d in zip(pistas[i]['f'], pistas[i]['d']):
                if a <= n <= b:
                    o[n] = d['k']
        return o

    def elegir(a, b, cerca, conf):
        o = {}
        x, y, r = cerca
        for n in range(a, b + 1):
            mejor = None
            for d in _detecciones(base, cfg, n):
                k = d['k'][0]
                if k[2] <= conf:
                    continue
                dist = float(np.hypot(k[0] * factor - x, k[1] * factor - y))
                if dist < r and (mejor is None or dist < mejor[0]):
                    mejor = (dist, d['k'])
            if mejor:
                o[n] = mejor[1]
        return o

    salida = [[] for _ in range(n_fotogramas + 1)]
    for seg in segmentos:
        q = seg['id']
        sc = float(seg.get('escala', 1.0))
        a = int(seg['desde'])
        b = min(int(seg['hasta']), n_fotogramas)
        K = de_pista(seg.get('fuentes', []))
        for e in seg.get('elegir', []):
            K.update(elegir(int(e['desde']), int(e['hasta']), e['cerca'], float(e.get('conf', .6))))
        for d0, d1 in seg.get('excluir', []):
            for n in range(int(d0), int(d1) + 1):
                K.pop(n, None)
        n = np.arange(a, b + 1)
        ks = sorted(k for k in K if a <= k <= b)
        P = np.full((len(n), 17, 3), np.nan)
        for k in ks:
            P[k - a] = np.array(K[k], float) * [factor, factor, 1]
        c = np.nan_to_num(P[..., 2])
        X = np.zeros((len(n), 17, 2))
        V = np.zeros((len(n), 17))
        for j in range(17):
            ok = c[:, j] > (.35 if j > 4 else .5)
            if j > 4 and ok.sum() > 6:
                for ax in (0, 1):
                    v = np.interp(n, n[ok], P[ok, j, ax])
                    mal = np.abs(v - mf(v, 7, mode='nearest')) > 38 * sc
                    ok = ok & ~mal
            V[:, j] = gf(ok.astype(float), 2, mode='nearest')
            if ok.sum() >= 2:
                for ax in (0, 1):
                    v = np.interp(n, n[ok], P[ok, j, ax])
                    X[:, j, ax] = gf(v, 1.5 if j in (9, 10) else 2.0 if j > 4 else 1.8, mode='nearest')
            else:
                X[:, j] = np.nan
        for j, o in ((5, 6), (6, 5)):
            if not np.isfinite(X[0, j, 0]):
                r = np.where(np.isfinite(P[:, j, 0]))[0]
                if np.isfinite(X[0, o, 0]):
                    X[:, j] = X[:, o]
                elif len(r):
                    X[:, j] = np.array([np.interp(n, n[r], gf(P[r, j, z], 2)) for z in (0, 1)]).T
        e = c > .5
        f = np.zeros(len(n))
        p = np.zeros(len(n))
        bk = np.zeros(len(n))
        hx = np.full(len(n), np.nan)
        hy = hx.copy()
        H = 47 * sc
        for i in range(len(n)):
            if not np.isfinite(P[i, 0, 0]):
                f[i] = p[i] = bk[i] = np.nan
                continue
            no, eL, eR = P[i, 0, :2], P[i, 3, :2], P[i, 4, :2]
            if e[i, 0]:
                if e[i, 3] and e[i, 4]:
                    m = (eL + eR) / 2
                    f[i] = np.clip((no[0] - m[0]) / (H * .95), -1, 1)
                    p[i] = (no[1] - m[1]) / H
                    hx[i], hy[i] = m
                else:
                    o = eL if e[i, 3] else eR if e[i, 4] else None
                    if o is None:
                        f[i] = p[i] = np.nan
                    else:
                        r = abs(P[i, 1, 0] - P[i, 2, 0]) / (H * .92) if e[i, 1] and e[i, 2] else .2
                        f[i] = np.sign(no[0] - o[0]) * np.sqrt(max(.12, 1 - min(1, r) ** 2)) if r > .3 else np.sign(no[0] - o[0])
                        p[i] = (no[1] - o[1]) / H
                if np.isfinite(f[i]):
                    hx[i] = no[0] - f[i] * H * .80
                    hy[i] = no[1] - np.clip(p[i], -.4, 1) * H * .5
            else:
                bk[i] = 1
                f[i] = p[i] = np.nan
            if bk[i]:
                m = [o for o, z in ((eL, e[i, 3]), (eR, e[i, 4])) if z]
                if m:
                    hx[i], hy[i] = np.mean(m, 0)
        nk = (X[:, 5] + X[:, 6]) / 2
        okh = np.isfinite(hx) & np.isfinite(nk[:, 0])
        dx = rellena(n, np.where(okh, hx - nk[:, 0], np.nan), 1.8, 0)
        dy = rellena(n, np.where(okh, hy - nk[:, 1], np.nan), 2.2, -70 * sc)
        f = rellena(n, f, 2.4)
        p = rellena(n, p, 2.4, .15)
        bk = rellena(n, bk, 2)
        ag = rellena(n, np.where(e[:, 1] & e[:, 2],
                                 np.arctan2(P[:, 1, 1] - P[:, 2, 1], np.maximum(8, np.abs(P[:, 1, 0] - P[:, 2, 0]))),
                                 np.nan), 3)
        margen = seg.get('margen')
        for i, nn in enumerate(n):
            if margen is not None and ks and (nn < ks[0] - margen or nn > ks[-1] + margen):
                continue
            salida[nn].append(dict(
                id=q, s=sc,
                k=[None if not np.isfinite(X[i, j, 0]) else [round(float(X[i, j, 0]), 1), round(float(X[i, j, 1]), 1), round(float(V[i, j]), 2)] for j in range(5, 17)],
                h=[round(float(nk[i, 0] + dx[i]), 1), round(float(nk[i, 1] + dy[i]), 1)],
                f=round(float(f[i]), 3), p=round(float(p[i]), 3),
                b=round(float(bk[i]), 2), a=round(float(ag[i]), 3)))
    ids = sorted({s['id'] for s in segmentos})
    return salida, ids


def modo_anclas(cfg, base, n_fotogramas):
    T = {int(k): np.array(v, float) for k, v in json.load(open(_ruta(base, cfg.get('transformaciones'), 'T.json'))).items()}
    ruta_col = _ruta(base, cfg.get('colores'), 'col.json')
    C = json.load(open(ruta_col)) if os.path.exists(ruta_col) else {}
    tomas = cfg.get('tomas') or [[1, n_fotogramas, '']]
    escala_anclas = float(cfg.get('escala_anclas', 1.0))
    anclas = {int(n): {q: tuple(float(v) * escala_anclas for v in xy) for q, xy in d.items()}
              for n, d in cfg.get('anclas', {}).items()}
    proporciones = cfg.get('proporciones', {})
    apariencia = cfg.get('apariencia', {})
    escala_color = float(cfg.get('escala_color', 30.0))
    excluidos = {}
    for q, a, b in cfg.get('exclusiones', []):
        excluidos.setdefault(q, []).append((int(a), int(b)))

    def excluido(q, n):
        return any(a <= n <= b for a, b in excluidos.get(q, []))

    def coste_color(q, rasgos):
        esp = apariencia.get(q)
        if not esp or rasgos is None:
            return 0.0
        centro = np.array(esp.get('centro', []), float)
        v = np.array(rasgos, float)
        m = min(len(centro), len(v))
        if not m:
            return 0.0
        return float(esp.get('peso', 1.0)) * min(4.0, np.linalg.norm(v[:m] - centro[:m]) / escala_color)

    def a_mundo(n, p):
        return T[n][:, :2] @ np.array(p, float) + T[n][:, 2]

    salida = [[] for _ in range(n_fotogramas + 1)]
    informe = []
    for toma in tomas:
        a, b = int(toma[0]), min(int(toma[1]), n_fotogramas)
        etiqueta = toma[2] if len(toma) > 2 else ''
        N = np.arange(a, b + 1)
        L = len(N)
        an = sorted(n for n in anclas if a <= n <= b)
        if not an:
            continue
        ids = sorted({q for n in an for q in anclas[n]})
        B = {}
        pre = {}
        for q in ids:
            ns = [n for n in an if q in anclas[n]]
            P = np.array([a_mundo(n, anclas[n][q]) for n in ns])
            B[q] = np.stack([np.interp(N, ns, P[:, 0]), np.interp(N, ns, P[:, 1])], 1)
            pr = np.zeros(L, bool)
            for i, n in enumerate(N):
                izq = [m for m in an if m <= n]
                der = [m for m in an if m >= n]
                izq = izq[-1] if izq else der[0]
                der = der[0] if der else izq
                pr[i] = ((q in anclas[izq]) and (q in anclas[der])
                         or (q in anclas[izq] and n - izq <= (der - izq) / 2)
                         or (q in anclas[der] and der - n < (der - izq) / 2))
            pre[q] = pr
        seguidos = [q for q in ids if not proporciones or q in proporciones]
        R = {q: np.full((L, 17, 3), np.nan) for q in seguidos}
        ult = {}
        for i, n in enumerate(N):
            if n not in T:
                continue
            Dt = _detecciones(base, cfg, n)
            c = C.get(str(n), [])
            keep = []
            for j, d in sorted(enumerate(Dt), key=lambda t: -t[1].get('c', 0)):
                if d.get('c', 0) < float(cfg.get('conf_min', .28)):
                    continue
                K = np.array(d['k'], float)
                if any(((m := (K[:, 2] > .4) & (E[:, 2] > .4)).sum() >= 3
                        and np.median(np.linalg.norm(K[m, :2] - E[m, :2], axis=1)) < .05 * (d['b'][3] - d['b'][1] + 40))
                       for _, _, E, _ in keep):
                    continue
                h = K[:5, 2] > .4
                s = K[5:7, 2] > .3
                al = d['b'][3] - d['b'][1]
                if h.any():
                    p = K[:5, :2][h].mean(0)
                elif s.any():
                    p = K[5:7, :2][s].mean(0) - [0, .10 * al]
                else:
                    p = np.array([(d['b'][0] + d['b'][2]) / 2, d['b'][1]])
                keep.append((j, d, K, p))
            if not keep or not seguidos:
                continue
            M = np.full((len(keep), len(seguidos)), 30.)
            iT = np.linalg.inv(np.vstack([T[n], [0, 0, 1]]))[:2]
            for xi, (j, d, K, p) in enumerate(keep):
                rasgos = c[j] if j < len(c) else None
                for yi, q in enumerate(seguidos):
                    g = iT[:, :2] @ B[q][i] + iT[:, 2]
                    dd = np.linalg.norm((p - g) * [1, .6])
                    cerca = min(abs(n - m) for m in an)
                    v = (coste_color(q, rasgos) * (.35 + min(1, cerca / 20) * .65)
                         + min(6, max(0, dd - 30 - 1.5 * cerca) / 25)
                         + (0 if pre[q][i] else 1.5))
                    if q in ult and n - ult[q][0] < 25:
                        v += min(3, max(0, np.linalg.norm(a_mundo(n, p) - ult[q][1]) / T[n][0, 0] - 12 - 7 * (n - ult[q][0])) / 25)
                    M[xi, yi] = v
            for xi, yi in zip(*hung(M)):
                if M[xi, yi] < float(cfg.get('coste_max', 5.0)):
                    j, d, K, p = keep[xi]
                    q = seguidos[yi]
                    if excluido(q, n):
                        continue
                    K = K.copy()
                    K[:, :2] = (T[n][:, :2] @ K[:, :2].T).T + T[n][:, 2]
                    K[K[:, 2] < .35] = np.nan
                    R[q][i] = K
                    ult[q] = (n, a_mundo(n, p))
        for q in ids:
            if q not in seguidos:
                for i, n in enumerate(N):
                    if pre[q][i]:
                        salida[n].append(dict(id=q, h=[round(float(v), 1) for v in B[q][i]]))
                continue
            K = R[q]
            V = ~np.isnan(K[:, :, 2])
            X = K[:, :, :2]
            vis = V[:, 5:7].any(1) | V[:, :5].any(1)
            pr = {**PROPORCIONES, **proporciones.get(q, {})}
            if not vis.any():
                informe.append((etiqueta, a, b, q, 0))
                continue
            medio = lambda i, j: (X[:, i] + X[:, j]) / 2
            E = np.stack([np.linalg.norm(medio(5, 6) - medio(11, 12), axis=1),
                          *[np.linalg.norm(X[:, i] - X[:, j], axis=1) / pr[k]
                            for i, j, k in ((11, 13, 'th'), (12, 14, 'th'), (13, 15, 'sh'), (14, 16, 'sh'))]], 1)
            import warnings
            warnings.simplefilter('ignore')
            u = np.nanpercentile(E, 65, axis=1)
            ok = np.isfinite(u) & (np.isfinite(E).sum(1) >= 2)
            if ok.sum() < 3:
                ok = np.isfinite(u)
            if ok.sum() >= 3:
                u = np.interp(N, N[ok], u[ok])
                u = mf(u, min(41, L // 2 * 2 - 1 if L > 3 else 1), mode='nearest')
                u = gf(u, 10, mode='nearest')
            else:
                u = np.full(L, 150. * T[a][0, 0])
            if q in cfg.get('unidad_fija', {}):
                u[:] = float(cfg['unidad_fija'][q])
            Y = np.full((L, 17, 2), np.nan)
            for j in range(17):
                o = V[:, j]
                if o.sum() < 1:
                    continue
                for k in (0, 1):
                    v = X[:, j, k].copy()
                    idx = N[o]
                    z = v[o]
                    if len(z) >= 5:
                        md = mf(z, 5, mode='nearest')
                        z = np.where(np.abs(z - md) > .12 * u[o], md, z)
                    z = gf(np.interp(N, idx, z), 1.1 if j in (9, 10) else 1.5, mode='nearest')
                    dist = np.min(np.abs(N[:, None] - idx[None]), 1)
                    z[dist > 9] = np.nan
                    Y[:, j, k] = z
            nk = (Y[:, 5] + Y[:, 6]) / 2
            ec = np.full((L, 36), np.nan)
            pc = np.full(L, np.nan)
            hc = np.full((L, 2), np.nan)
            for i in range(L):
                r = cabeza(np.nan_to_num(R[q][i], nan=0), u[i])
                if r:
                    ec[i] = np.minimum(r[4], 14)
                    pc[i] = r[1]
                    hc[i] = r[2:4]
            ec = np.where(np.isfinite(ec), ec, 0)
            d = np.abs(np.subtract.outer(np.arange(36), np.arange(36)))
            d = np.minimum(d, 36 - d)
            tr = .9 * d ** 1.3
            co = ec[0].copy()
            bk = []
            for i in range(1, L):
                t = co[:, None] + tr
                j = t.argmin(0)
                bk.append(j)
                co = t.min(0) + ec[i]
            s = [int(co.argmin())]
            for j in bk[::-1]:
                s.append(int(j[s[-1]]))
            yaw = np.unwrap(GIROS[np.array(s[::-1])])
            for q1, a1, b1, v1 in cfg.get('giro_forzado', []):
                if q1 == q:
                    yaw[(N >= a1) & (N <= b1)] = v1
            yaw = gf(yaw, 2.6, mode='nearest')
            pit = rellena(N, pc, 3, .1)
            dx = rellena(N, np.where(np.abs(hc[:, 0] - nk[:, 0]) < .8 * u, (hc[:, 0] - nk[:, 0]) / u, np.nan), 2, 0)
            dy = rellena(N, np.where(np.abs(hc[:, 1] - nk[:, 1]) < .9 * u, (hc[:, 1] - nk[:, 1]) / u, np.nan), 2, -.42)
            base_xy = np.where(np.isfinite(nk[:, :1]), nk, hc - np.stack([dx * u, dy * u], 1))
            o = np.isfinite(base_xy[:, 0])
            g = B[q] + np.stack([0 * u, .42 * u], 1)
            if o.any():
                df = np.where(o[:, None], base_xy - g, np.nan)
                dist = np.min(np.abs(N[:, None] - N[o][None]), 1)
                f = np.exp(-dist / 14.)[:, None]
                df = np.stack([np.interp(N, N[o], df[o, k]) for k in (0, 1)], 1) * f
                base_xy = np.where(o[:, None], base_xy, g + df)
            else:
                base_xy = g
            base_xy = gf(base_xy, 1.6, axis=0, mode='nearest')
            sw = (Y[:, 5, 0] - Y[:, 6, 0]) / (2 * pr['h'] * u)
            hw = (Y[:, 11, 0] - Y[:, 12, 0]) / (2 * pr['c'] * u)
            ct = np.clip(np.where(np.isfinite(sw), sw, hw), -1, 1)
            ct = rellena(N, ct, 3, float('nan'))
            ct = np.where(np.isfinite(ct), ct, np.cos(yaw))
            sg = gf(np.sin(yaw), 6, mode='nearest')
            lado = np.where(sg >= 0, 1., -1.)
            by = np.arctan2(lado * np.sqrt(np.maximum(0, 1 - ct ** 2)), ct)
            J = Y.copy()
            hp = (J[:, 11] + J[:, 12]) / 2
            inc = np.stack([rellena(N, (hp - nk)[:, k] / u, 3, [0, 1][k]) for k in (0, 1)], 1)
            hp0 = base_xy + inc * u[:, None]
            for j, sgn in ((5, 1), (6, -1)):
                J[:, j] = np.where(np.isfinite(J[:, j]), J[:, j], base_xy + np.stack([sgn * pr['h'] * ct * u, 0 * u], 1))
            for j, sgn in ((11, 1), (12, -1)):
                J[:, j] = np.where(np.isfinite(J[:, j]), J[:, j], hp0 + np.stack([sgn * pr['c'] * ct * u, 0 * u], 1))
            for a1, b1, l, sgn in ((5, 7, 'ua', 1), (6, 8, 'ua', -1), (7, 9, 'fa', 1), (8, 10, 'fa', -1),
                                   (11, 13, 'th', 1), (12, 14, 'th', -1), (13, 15, 'sh', 1), (14, 16, 'sh', -1)):
                v = J[:, b1] - J[:, a1]
                v = np.stack([rellena(N, v[:, k] / u, 2.5, np.nan) for k in (0, 1)], 1)
                pd = np.stack([sgn * (.12 if l == 'ua' else .02) * np.ones(L), pr[l] * np.ones(L)], 1)
                v = np.where(np.isfinite(v), v, pd)
                J[:, b1] = np.where(np.isfinite(J[:, b1]), J[:, b1], J[:, a1] + v * u[:, None])
            for j in range(5, 17):
                J[:, j] = gf(J[:, j], 1.0, axis=0, mode='nearest')
            zo = gf(np.maximum(J[:, 15, 1], J[:, 16, 1]), 9, mode='nearest')
            nk = (J[:, 5] + J[:, 6]) / 2
            hq = (J[:, 11] + J[:, 12]) / 2
            ej = nk - hq
            ej /= np.linalg.norm(ej, axis=1)[:, None] + 1e-6
            pe = np.stack([-ej[:, 1], ej[:, 0]], 1)
            vv = np.stack([dx, dy + .05], 1)
            al = np.clip((vv * ej).sum(1), .30, .43)
            la = np.clip((vv * pe).sum(1), -.17, .17)
            h = nk + (ej * al[:, None] + pe * la[:, None]) * u[:, None]
            informe.append((etiqueta, a, b, q, round(float(vis.mean()), 2)))
            for i, n in enumerate(N):
                if not (pre[q][i] or vis[max(0, i - 4):i + 5].any()) or excluido(q, n):
                    continue
                salida[n].append(dict(
                    id=q, u=round(float(u[i]), 1),
                    k=[[round(float(v), 1) for v in p] for p in J[i, 5:17]],
                    h=[round(float(v), 1) for v in h[i]],
                    y=round(float(yaw[i]), 3), p=round(float(pit[i]), 3),
                    t=round(float(by[i]), 3), z=round(float(zo[i]), 1), v=int(vis[i])))
    ids = sorted({q for d in anclas.values() for q in d})
    return salida, ids, informe


def main(argv=None):
    ap = argparse.ArgumentParser(description='Convierte detecciones de pose en datos de seguimiento por fotograma.')
    ap.add_argument('--config', required=True, help='JSON con modo, rutas y parámetros')
    ap.add_argument('--base', default=None, help='carpeta base de las rutas (defecto: la del config)')
    ap.add_argument('--salida', default=None, help='JSON de salida')
    ap.add_argument('--modo', choices=['pistas', 'anclas'], default=None)
    ap.add_argument('--fotogramas', type=int, default=None)
    ap.add_argument('--fps', type=float, default=None)
    ap.add_argument('--audio', default=None, help='wav mono o estéreo para la envolvente de boca')
    ap.add_argument('--transcripcion', default=None, help='JSON con words[] (start, end, text, speaker_id)')
    args = ap.parse_args(argv)
    cfg = json.load(open(args.config))
    base = args.base or os.path.dirname(os.path.abspath(args.config))
    if args.modo:
        cfg['modo'] = args.modo
    if args.audio:
        cfg['audio'] = args.audio
    if args.transcripcion:
        cfg['transcripcion'] = args.transcripcion
    fps = float(args.fps or cfg.get('fps', 30))
    n_fotogramas = int(args.fotogramas or cfg.get('fotogramas', 0))
    if not n_fotogramas:
        if cfg.get('segmentos'):
            n_fotogramas = max(int(s['hasta']) for s in cfg['segmentos'])
        elif cfg.get('tomas'):
            n_fotogramas = max(int(t[1]) for t in cfg['tomas'])
        else:
            ap.error('falta fotogramas en el config o --fotogramas')
    if cfg.get('modo', 'pistas') == 'anclas':
        cuadros, ids, informe = modo_anclas(cfg, base, n_fotogramas)
        print(informe)
    else:
        cuadros, ids = modo_pistas(cfg, base, n_fotogramas)
    datos = dict(fps=fps, fotogramas=n_fotogramas, c=cuadros,
                 b=boca(cfg, base, ids, n_fotogramas, fps))
    if cfg.get('tomas'):
        datos['tomas'] = cfg['tomas']
    salida = args.salida or cfg.get('salida', 'datos.json')
    if not os.path.isabs(salida):
        salida = os.path.join(base, salida)
    with open(salida, 'w') as fh:
        json.dump(datos, fh, separators=(',', ':'))
    print(salida, round(os.path.getsize(salida) / 1e6, 3), 'MB')
    return 0


if __name__ == '__main__':
    sys.exit(main())
