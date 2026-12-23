"""Intro RAU7S recreada desde cero: 1920x1080, 30 fps, 7.5 s.
Uso: python3 intro.py salida.mp4      (o  --frames 10,40,80 prueba.png)"""
import sys, os, subprocess, wave, multiprocessing as mp
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
W, H, FPS, N = 1920, 1080, 30, 225
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)
f32 = np.float32
def ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def col(h): return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], f32)/255
def mix(a, b, m): return a+(b-a)*(m[..., None] if m.ndim == 2 else m)

# ---------- ruido y grabado ----------
def fbm(w, h, cell, octs=4, ax=1.0):
    out = np.zeros((h, w), f32); amp = 1; tot = 0
    for _ in range(octs):
        gw, gh = max(3, int(w/(cell*ax))+3), max(3, int(h/cell)+3)
        out += amp*cv2.resize(rng.random((gh, gw)).astype(f32), (w, h), interpolation=cv2.INTER_CUBIC)
        tot += amp; amp *= .5; cell = max(cell/2, 1.5)
    out /= tot
    return np.clip((out-.5)*1.9+.5, 0, 1)
def grid(w, h):
    y, x = np.mgrid[0:h, 0:w].astype(f32); return x, y
def lines(phase, dark, soft=.16):
    """tinta 0..1; dark = grosor relativo de la línea"""
    d = np.abs(phase-np.floor(phase)-.5)*2
    return 1-ss(dark-soft, dark+soft, d)
def hatch(tone, per=13, ang=.55, warp=2.2, cross=True):
    h, w = tone.shape; x, y = grid(w, h); dark = np.clip(1-tone, 0.02, .97)
    s = cv2.GaussianBlur(tone, (0, 0), 14)
    a = lines((x*np.cos(ang)+y*np.sin(ang))/per+s*warp, dark*.85)
    if cross: a = np.maximum(a, lines((x*np.cos(-ang)+y*np.sin(-ang)*1.15)/per-s*warp, dark*.75-.03))
    return a
def guilloche(w, h, per=.05, cell=420, dark=.38):
    x, y = grid(w, h)
    return lines((fbm(w, h, cell, 2)*1.0+.12*np.sin(x/170+y/240))/per, np.full((h, w), dark, f32), .25)
def leaves(w, h, n=9, size=(170, 330)):
    ink = np.zeros((h, w), f32); x, y = grid(w, h)
    for i in range(n):
        cx, cy = rng.uniform(0, w), rng.uniform(0, h); L = rng.uniform(*size); a = rng.uniform(-2.2, -.9)
        u = ((x-cx)*np.cos(a)+(y-cy)*np.sin(a))/L; v = (-(x-cx)*np.sin(a)+(y-cy)*np.cos(a))/L
        wd = .30*np.sin(np.clip(u*.5+.5, 0, 1)*np.pi)**.8*(1.1-.35*u)
        inside = (np.abs(v) < wd) & (np.abs(u) < 1)
        rib = lines((u-np.abs(v)*1.3)*L/15, np.full((h, w), .42, f32), .25)
        rib = np.maximum(rib, 1-ss(.008, .02, np.abs(v)))
        rib = np.maximum(rib, 1-ss(.006, .022, np.abs(np.abs(v)-wd)))
        ink = np.where(inside, rib, ink)
    return ink
def text(w, h, items, font='Caveat.ttf'):
    im = Image.new('L', (w, h), 0)
    for s, px, x, y, a in items:
        f = ImageFont.truetype(f'{HERE}/fonts/{font}', px); b = f.getbbox(s)
        t = Image.new('L', (b[2]+40, b[3]+40), 0); ImageDraw.Draw(t).text((15, 10), s, 255, font=f)
        t = t.rotate(a, expand=True, resample=Image.BICUBIC); im.paste(255, (int(x), int(y)), t)
    return np.asarray(im, f32)/255
def handwriting(w, h, n, px=(70, 130)):
    pool = ['538', '16,68', '00', '3.750,00', '74,0', '6-6', 'R$ 50', '1.200', '27', '45,10', '91', 'Paulo', '15.530', '9,00']
    ink = text(w, h, [(pool[rng.integers(len(pool))], int(rng.uniform(*px)), rng.uniform(-60, w-100), rng.uniform(-20, h-80), rng.uniform(5, 16)) for _ in range(n)])
    im = np.zeros((h, w), np.uint8)
    for i in range(max(2, n//6)):
        y0 = rng.uniform(0, h*1.2); p = [(int(t*w), int(y0-t*w*.2+14*np.sin(t*9+i))) for t in np.linspace(0, 1, 40)]
        cv2.polylines(im, [np.int32(p)], False, 255, 3, cv2.LINE_AA)
    return np.maximum(ink, im/255.).astype(f32)
def eye(tone, cx, cy, s, flip=1):
    h, w = tone.shape; x, y = grid(w, h); u = (x-cx)/s*flip; v = (y-cy)/s+.10*u
    g = lambda a, b, sa, sb: np.exp(-((u-a)/sa)**2-((v-b)/sb)**2)
    tone -= .34*g(-.75, -.25, .45, .4)+.22*g(.1, -.28, 1.1, .16)+.18*g(.1, .5, 1, .12)
    up, lo = -.36*(1-(u*.98)**2), .25*(1-(u*.98)**2)
    ins = ss(0, .04, v-up)*ss(0, .04, lo-v)*(np.abs(u) < 1.02)
    white = .93-.3*ss(-.15, -.36, v)-.25*np.abs(u)**3
    r = np.hypot(u-.02, v+.06); iris = .25+.3*ss(.1, .3, r)*(.6+.4*np.sin(np.arctan2(v+.06, u)*26))
    e = np.where(r < .31, iris, white); e = np.where(r < .13, .02, e); e = np.where(np.hypot(u+.09, v+.15) < .055, 1, e)
    tone[:] = tone*(1-ins)+e*ins
    tone -= .85*np.exp(-((v-up)/.045)**2)*(np.abs(u) < 1.05)*(1-ins*.6)+.35*np.exp(-((v-lo)/.03)**2)*(np.abs(u) < 1)
    tone -= .5*np.exp(-((v-(-.56+.2*u*u))/.03)**2)*(np.abs(u) < 1.0)
    brow = np.exp(-((v-(-.98+.28*(u-.1)**2))/(.15-.05*u))**2)*ss(1.35, 1.1, np.abs(u))
    tone -= brow*(.55+.35*np.sin((u*3+v)*26))
def mountains(w, h):
    x, y = grid(w, h); r = fbm(w, 8, 260, 5)[4]; r2 = fbm(w, 8, 160, 5)[4]
    a = ss(-6, 6, y-(h*.45+r*h*.35)); b = ss(-6, 6, y-(h*.62+r2*h*.3))
    return .86-a*(.35+.25*fbm(w, h, 60, 4))-b*.25
def shards(w, h, n, big=700):
    m = np.zeros((h, w), np.uint8)
    for _ in range(n):
        c = rng.uniform([0, 0], [w, h]); k = rng.integers(3, 6); a = np.sort(rng.uniform(0, 6.28, k)); r = rng.uniform(.15, .6, k)*big
        cv2.fillPoly(m, [np.int32(c+np.stack([np.cos(a)*r, np.sin(a)*r*.45], 1))], 255, cv2.LINE_AA)
    return tear(m.astype(f32)/255, 9)
def tear(m, amt=7):
    h, w = m.shape; x, y = grid(w, h)
    return cv2.remap(m, x+(fbm(w, h, 26, 4)-.5)*amt*4, y+(fbm(w, h, 26, 4)-.5)*amt*4, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def blocks(w, h, n, sz=(60, 190), x0=0.):
    """retícula de recuadros tipo hilo de seguridad / píxel"""
    m = np.zeros((h, w), f32)
    for _ in range(n):
        bw, bh = rng.integers(*sz), rng.integers(sz[0]//2, sz[1]//2+sz[0]//2); x = int(rng.uniform(x0*w, w)//24*24); y = int(rng.uniform(0, h)//24*24)
        m[y:y+bh, x:x+bw] = rng.uniform(.3, 1)
    return m
def folds(w, h, n=5):
    """dobleces casi rectos, con desgaste irregular"""
    x, y = grid(w, h); o = np.zeros((h, w), f32); wob = fbm(w, h, 90, 4)*16; wear = fbm(w, h, 45, 4)
    for _ in range(n):
        a = rng.choice([0, np.pi/2])+rng.normal(0, .16); c = rng.uniform(0, w), rng.uniform(0, h)
        d = (x-c[0])*np.sin(a)-(y-c[1])*np.cos(a)+wob; o = np.maximum(o, np.exp(-(d/2.6)**2)*ss(.35, .7, wear))
    return o
def paper(w, h, c, var=.13):
    a = fbm(w, h, 330, 5)-.5; b = fbm(w, h, 5, 2)-.5; cr = folds(w, h)
    return c*(1+var*2*a+.12*b-.20*cr)[..., None]

# ---------- letras (dibujadas a mano, coordenadas del cuadro final) ----------
def bez(*p, n=14):
    p = np.array(p, float); t = np.linspace(0, 1, n)[:, None]
    return list(map(tuple, (1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]))
def corner(a, c, b): # esquina redondeada a->b con vértice c
    a, b, c = map(np.array, (a, b, c)); return bez(a, a+(c-a)*.58, b+(c-b)*.58, b)
R = [[(145, 215)]+corner((365, 215), (465, 215), (465, 320))+bez((465, 495), (465, 545), (440, 563), (413, 568))+bez((413, 568), (445, 573), (465, 585), (465, 625))+[(465, 840), (318, 840)]+corner((318, 660), (318, 645), (303, 645))+corner((302, 645), (287, 645), (287, 660))+[(287, 840), (145, 840)],
     [(287, 358), (318, 358), (318, 522), (287, 522)]]
A = [[(582, 215), (722, 215), (842, 840), (693, 840), (685, 787), (633, 787), (625, 840), (476, 840)], [(655, 418), (675, 643), (638, 643)]]
U = [[(830, 215), (973, 215)]+corner((973, 678), (973, 692), (990, 692))+corner((991, 692), (1008, 692), (1008, 678))+[(1008, 215), (1152, 215)]+corner((1152, 735), (1152, 840), (1045, 840))+corner((937, 840), (830, 840), (830, 735))]
SV = [[(1163, 215), (1481, 215), (1481, 232), (1338, 840), (1204, 840), (1308, 358), (1163, 358)]]
S = [[(1772, 425)]+corner((1772, 312), (1772, 209), (1668, 209))+corner((1592, 209), (1488, 209), (1488, 312))+bez((1488, 440), (1488, 480), (1495, 497), (1520, 512))+[(1625, 578)]+bez((1625, 578), (1645, 590), (1650, 598), (1650, 620))+[(1650, 688), (1622, 688), (1622, 598), (1488, 598)]+corner((1488, 742), (1488, 846), (1592, 846))+corner((1672, 846), (1776, 846), (1776, 742))+bez((1776, 575), (1776, 535), (1768, 518), (1744, 503))+[(1636, 436)]+bez((1636, 436), (1617, 424), (1612, 415), (1612, 395))+corner((1612, 356), (1612, 342), (1626, 342))+corner((1627, 342), (1641, 342), (1641, 356))+[(1641, 425)]]
GL = dict(R=R, A=A, U=U, S=S); GL['7'] = SV
def aff(s, tx, ty, a=0., cx=0, cy=0):
    c, n = np.cos(a)*s, np.sin(a)*s
    return np.array([[c, -n, tx+cx-c*cx+n*cy], [n, c, ty+cy-n*cx-c*cy]], float)
def raster(names, M, w=W, h=H):
    m = np.zeros((h*2, w*2), np.uint8)
    for k in names:
        ps = [np.int32((np.array(p)@M[:, :2].T+M[:, 2])*2*16) for p in GL[k]]
        g = np.zeros_like(m); cv2.fillPoly(g, ps, 255, cv2.LINE_AA, 4); m = np.maximum(m, g)
    return cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(f32)/255

# ---------- 15 planos macro ----------
def look(kind, c_paper, c_ink, w=W, h=H, per=13):
    p = paper(w, h, col(c_paper)); ink = col(c_ink); t = .45+.5*fbm(w, h, 380, 3)
    if kind == 'mesh': k = hatch(t-.02, per)
    elif kind == 'fine': k = hatch(t*.5+.45, per*.75)*.8
    elif kind == 'gui': k = guilloche(w, h)*.85
    elif kind == 'leaf': k = np.maximum(leaves(w, h, 12), .55*hatch(t*.3+.6, 10, 0.02, .8, False))
    elif kind == 'hand': k = np.maximum(handwriting(w, h, 26), .6*hatch(t*.4+.5, per))
    elif kind == 'eye':
        t = .80+.25*(fbm(w, h, 420, 3)-.5); eye(t, w*.60, h*.50, 330); eye(t, w*.03, h*.60, 330, -1); k = hatch(t, 11, .5, 3.2)
        p = p*(.72+.35*np.clip(t, 0, 1))[..., None]
    elif kind == 'mount': m = mountains(w, h); k = hatch(m, 11, .3, 4); p = p*(.45+.6*m)[..., None]
    elif kind == 'photo':
        m = fbm(w, h, 300, 5, 2.2); q = shards(w, h, 9, 800); m = np.clip(m*.45+q*.55, 0, 1); k = hatch(m, 9)*.4; p = p*(.16+1.15*m)[..., None]
        p = p*(1-.6*text(w, h, [('50', 420, 40, 560, 12), ('REAIS', 150, 480, 760, 12)], 'Anton-Regular.ttf')[..., None])
    elif kind == 'flat': k = hatch(t*.25+.74, per)*.5
    return mix(p, ink, np.clip(k*(.55+.6*fbm(w, h, 7, 2)), 0, 1))
def macro(i):
    global rng
    rng = np.random.default_rng(100+i)
    # (letras, zoom, centro, giro, fondo, relleno, extra)
    T = [('A7', 3.0, (1290, 470), .10, ('photo', '8a8790', '0a0a0c'), ('eye', 'd6dce4', '3a3a44'), 'red'),
         ('RA', 3.1, (470, 560), .04, ('photo', '49a9c9', '05080b'), ('mesh', 'f2b79e', '7a3b2c'), 'dark'),
         ('U7', 2.6, (1180, 600), 0, ('photo', 'e8e6ea', '08080a'), ('mesh', 'e9b4bf', '7c3a4c'), 'dark'),
         ('7S', 3.0, (1420, 420), .05, ('eye', 'efe9ea', '2b141c'), ('flat', 'fba79c', 'd8655f'), ''),
         ('RAU', 2.3, (660, 560), -.03, ('gui', 'e85a4c', '8f1f1c'), ('leaf', '1fa9d6', '0b4a78'), 'patch'),
         ('AU', 2.9, (900, 620), .02, ('mesh', 'c9c6d2', '1c1c2a'), ('flat', 'ffab63', 'cf6a24'), 'leaf'),
         ('UR', 2.7, (980, 420), .06, ('hand', 'efb1dc', '4b1238'), ('leaf', '5fb0c6', '1c5a78'), 'swirl'),
         ('AS', 3.0, (1560, 520), -.04, ('eye', 'edb9d6', '6b1748'), ('fine', 'b06aa8', '5c1f5f'), ''),
         ('A7', 3.3, (1300, 330), .05, ('mesh', 'f0b9dc', '86265c'), ('gui', '1d93c4', '0b4f80'), ''),
         ('7', 3.0, (1230, 620), .12, ('eye', 'ffc98e', '8c3510'), ('fine', 'b98a55', '6b4420'), ''),
         ('U', 3.0, (1010, 560), 0, ('leaf', 'f1c3d6', '8a5a80'), ('fine', 'c98a5e', '8a4f28'), 'mesh'),
         ('UA', 2.8, (930, 520), .03, ('mount', 'b9cbe0', '14141d'), ('leaf', 'f0a552', 'a34f12'), 'leaf'),
         ('A', 2.9, (620, 520), .03, ('leaf', '7fa3bd', '2b3a4c'), ('flat', 'f9c3c8', 'b8707e'), 'lica'),
         ('RA', 2.9, (560, 470), -.06, ('eye', 'f6c4d8', '7d0f3c'), ('mesh', '9fb0b6', '3b4a50'), ''),
         ('A', 2.6, (660, 610), 0, ('fine', 'f3b3cf', 'a04c78'), ('leaf', '6a6fc4', '35307c'), 'mesh')][i]
    let, z, (cx, cy), a, bg, fg, ex = T
    M = aff(z, W/2-cx*z, H/2-cy*z); r = aff(1, 0, 0, a, W/2, H/2)
    M = (np.vstack([r, [0, 0, 1]])@np.vstack([M, [0, 0, 1]]))[:2]
    m = tear(raster(let, M), 1.6); B = look(*bg); F = look(*fg)
    if ex == 'red':
        q = shards(W, H, 9, 620); B = mix(B*.8, paper(W, H, col('d2142c')), q)
    if ex == 'patch':
        q = np.zeros((H, W), f32); q[620:930, 1080:1800] = 1; F = mix(F, look('mesh', '9fd4ee', '2374ad'), tear(q, 2)*.8)
    if ex == 'leaf': q = ss(-60, 60, grid(W, H)[0]-1240); B = mix(B, look('leaf', '90aed0', '2d4266'), q)
    if ex == 'mesh': q = ss(.45, .6, fbm(W, H, 500, 2)); B = mix(B, look('mesh', bg[1], bg[2]), q)
    if ex == 'lica': F = mix(F, col('7a4a56'), text(W, H, [('REPUBLICA', 130, 330, 400, 11)], 'Anton-Regular.ttf')*.75)
    if ex == 'swirl':
        q = np.zeros((H, W), np.uint8); cv2.ellipse(q, (900, 160), (420, 380), 0, 0, 200, 255, 26, cv2.LINE_AA); cv2.line(q, (620, 1000), (1250, 300), 255, 24, cv2.LINE_AA)
        F = mix(F, col('f3b4e0'), q/255.*.9)
    # sombra de recorte de papel
    sh = cv2.GaussianBlur(np.roll(m, (10, 8), (0, 1)), (0, 0), 14); B = B*(1-.38*sh)[..., None]
    c = mix(B, F, m)
    if ex in ('red', 'dark'):  # bordes quemados
        e = ss(.22, .6, fbm(W, H, 330, 5, 1.6)+.75*ss(0, .35, 1-np.abs(grid(W, H)[1]/H*2-1))-.12); c = c*(.03+.97*e)[..., None]
    return np.clip(c, 0, 1).astype(f32)

# ---------- mundo del título (2x, con margen) ----------
OX, OY, Q = 160, 160, 2
WW, WH = (W+2*OX)*Q//1, (H+2*OY)*Q//1
def wcam(M): # cámara (mundo->pantalla) desde el lienzo 2x
    return M@np.array([[1/Q, 0, -OX], [0, 1/Q, -OY], [0, 0, 1]], float)
def warp(img, M, interp=cv2.INTER_AREA):
    s = np.hypot(M[0, 0], M[1, 0])/1.
    if s < .75: # prefiltrado para no crear moiré
        img = cv2.GaussianBlur(img, (0, 0), .55/s*.8)
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
def build_world():
    x, y = grid(WW, WH); u = x/WW
    big = fbm(WW, WH, 700, 5); gr = fbm(WW, WH, 5, 2)
    # letras azules
    b = mix(np.broadcast_to(col('0a86bd'), (WH, WW, 3)), col('2fc6ee'), np.clip(ss(.02, .4, u)*.8+big*.5-.15, 0, 1))
    b = mix(b, col('45dfe0'), ss(.68, .9, u)*ss(.35, .7, big+.15))
    bl = blocks(WW, WH, 90, (110, 420), .1); b = mix(b, col('5cc4f4'), bl*.38)
    k = hatch(.5+.45*big, 17, .55); b = mix(b, col('075a8c'), k*.42*(.4+gr))
    b = mix(b, col('0a3b5e'), handwriting(WW, WH, 46, (170, 300))*.62)
    tb = blocks(WW, WH, 60, (60, 150), .74); b = mix(b, col('b8f4f2'), tb*.25)
    b *= (.80+.42*gr)[..., None]; b *= (1-.6*ss(.62, .8, fbm(WW, WH, 60, 5))*ss(.22, .05, u))[..., None]
    # cuero negro
    lt = fbm(WW, WH, 9, 3); em = cv2.Sobel(cv2.GaussianBlur(lt, (0, 0), 1.6), cv2.CV_32F, 1, 1, ksize=5)
    bk = np.clip(.115+em*.05+.05*(big-.5), .01, .5)[..., None]*np.array([.92, .95, 1.12], f32)
    # fondo cian del final
    dk = np.clip(ss(.38, 1.0, .75*fbm(WW, WH, 900, 6)+.25*fbm(WW, WH, 60, 5)+1.25*np.abs(u-.5)**1.5+.10*(y/WH)-.06), 0, 1)
    f = mix(np.broadcast_to(col('1fb4da'), (WH, WW, 3)), col('0d5f86'), dk)
    zone = fbm(WW, WH, 620, 2); z1 = ss(.50, .56, zone); z2 = ss(.46, .40, zone)
    ink = np.maximum(hatch(.62-.25*dk, 21, .55)*z1, guilloche(WW, WH, .024, 900, .42)*(1-z1)*(1-.6*z2))
    ink = np.maximum(ink, leaves(WW, WH, 7, (260, 460))*.8*z2)
    f = mix(f, col('04202f'), ink*.72)
    gt = ((gr > .70-.30*dk)).astype(f32); f = mix(f, col('05293c'), cv2.GaussianBlur(gt, (0, 0), 1)*(.45+.45*dk))
    gm = blocks(WW, WH, 130, (90, 260), 0)*np.maximum(ss(.80, .86, y/WH), ss(.84, .88, u)); f = mix(f, col('052c44'), np.clip(gm, 0, 1)*.8)
    hl = np.maximum(lines(x/47, np.full_like(x, .06), .06), lines(y/61, np.full_like(x, .06), .06))*(gm > .1)*ss(.4, .6, gr); f = mix(f, col('5fd0ea'), hl*.55)
    gm = blocks(WW, WH, 16, (120, 330), .3); f = mix(f, col('06293a'), gm*ss(.2, .1, y/WH)*.85)
    # letras blancas
    wt = mix(np.broadcast_to(col('d9d6e0'), (WH, WW, 3)), col('ecebf2'), big); wt = mix(wt, col('eef0e6'), ss(.72, .82, u))
    wt = mix(wt, col('b9b6c6'), blocks(WW, WH, 40, (110, 330), .55)*.45)
    kk = np.maximum(hatch(.72+.2*big-.3*ss(.25, .07, u), 15, .55), 0); wt = mix(wt, col('6d6a7c'), kk*.5*(.3+gr))
    wt = mix(wt, col('77747f'), text(WW, WH, [('REPUBLICA', 92, 2360, 770, 1), ('REP', 84, 2520, 1600, 1)], 'Anton-Regular.ttf')*.35)
    wt *= (.96+.20*gr-.34*folds(WW, WH, 9))[..., None]
    wt *= (1-.42*ss(.26, .06, u)*(.35+.65*fbm(WW, WH, 120, 6)))[..., None]
    sp = (gr+.35*fbm(WW, WH, 260, 4) < .33).astype(f32); wt = mix(wt, col('5c596b'), cv2.GaussianBlur(sp, (0, 0), 1)*.5)
    return [np.clip(a, 0, 1).astype(f32) for a in (b, bk, f, wt)]
def seven_tex():
    """texturas del 7 que cambia cada 5 cuadros"""
    x, y = grid(WW, WH); gr = fbm(WW, WH, 6, 3)
    def world(n, grow=0):
        m = raster(n, np.array([[Q, 0, OX*Q], [0, Q, OY*Q]], float), WW, WH)
        if grow: k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*abs(grow)+1,)*2); m = (cv2.dilate if grow > 0 else cv2.erode)(m, k)
        return m
    m = world('7'); out = {}
    sp = ss(.30, .42, gr+.25*fbm(WW, WH, 160, 3)); out['tiza'] = (m*sp)[..., None], np.broadcast_to(col('e9dcef'), (WH, WW, 3))
    p = 38; a = ((x+(np.floor(y/(p*.62)) % 2)*p/2) % p)-p/2; b = (y % (p*.62))-p*.31
    hole = 1-ss(9.5, 12, np.hypot(a, b*1.05)); inn = world('7', -13)
    out['malla'] = (m*(1-hole*inn)*(.75+.3*gr))[..., None], np.broadcast_to(col('a9adb6'), (WH, WW, 3))
    inn2 = world('7', -22); rim = m-world('7', -5)
    wv = np.maximum(lines(x/13, np.full_like(x, .5)), lines(y/13, np.full_like(x, .5)))*ss(.25, .5, gr)
    bar = 1-ss(3, 6, np.abs(y-(OY+358)*Q+22))
    out['tejido'] = (np.clip(rim+inn2*wv*(1-bar), 0, 1)*.9)[..., None], np.broadcast_to(col('c9ccd2'), (WH, WW, 3))
    rough = tear(world('7', 5), 5); out['crema'] = (rough*(.82+.18*ss(.2, .4, gr)))[..., None], paper(WW, WH, col('eee9d2'), .06)
    return {k: (a.astype(f32), b.astype(f32)) for k, (a, b) in out.items()}

# ---------- línea de tiempo ----------
LAND = [.13, .52, .86, .965, 1.0]
_c = {}
def scene(i):
    if i not in _c:
        for k in [k for k in _c if k < i-1]: del _c[k]
        _c[i] = macro(i)
    return _c[i]
def vblur(img, n):
    return cv2.blur(img, (1, n)) if n > 1 else img
def over(old, new, p, v):
    """el plano nuevo cae desde arriba con desenfoque y transparencia"""
    if p >= 1: return new
    e = int(p*H); al = .9 if p < .9 else .96; o = old.copy()
    n = vblur(new, int(v*260)|1); s = n[H-e:] if p < .6 else cv2.addWeighted(n[H-e:], .7, n[:e], .3, 0)
    edge = np.clip((e-np.arange(e))/40, 0, 1).astype(f32)[:, None, None]*al
    o[:e] = o[:e]*(1-edge)+s*edge; return o
def cam_at(f):
    if f < 90: s = 1.70; r = 560+(f-79)*2.2; return aff(s, r-465*s, 540-530*s)
    if f < 104: s = 1.70; r = 690+(f-90)*2.0; r = r-(0 if f < 94 else 0); return aff(s, r-1152*s, 540-530*s)
    if f < 135: s = 1.17-.0006*(f-104); return aff(s, 960-958*s, 520-528*s)
    if f < 140: s = 1.13; return aff(s, 960-958*s, 540-528*s)
    s = 1.0-.055*(1-np.exp(-(f-140)/45)); return aff(s, 960-958*s, 540-528*s)
VIG = None
def post(c, f, amt=.34):
    global VIG
    if VIG is None:
        x, y = grid(W, H); VIG = ((x/W*2-1)**2*.6+(y/H*2-1)**2*.55)
    c = c*(1-amt*VIG)[..., None]
    g = cv2.GaussianBlur(cv2.resize(c, (480, 270), interpolation=cv2.INTER_AREA), (0, 0), 9); c = c+.10*cv2.resize(g, (W, H))
    r = np.random.default_rng(f).normal(0, .022, (H, W)).astype(f32); return np.clip(c+r[..., None], 0, 1)
def flip7(t):
    if t <= 153: return 0.
    k = [(153, 0), (155, 5), (157, 17), (158, 34), (159, 66), (160, 108), (161, 138), (162, 153), (164, 170), (167, 178), (170, 180)]
    return float(np.interp(t, *zip(*k)))
def push(t): # el empujón a las vecinas mientras gira
    return float(np.interp(t, [153, 157, 159.5, 162, 165, 170], [0, .25, 1, .15, -.12, 0]))
def title(f):
    B, K, F, Wt = WORLD; M = cam_at(f); C = wcam(M); m4 = np.vstack([M, [0, 0, 1]])
    if f < 135:
        bg = warp(K, C); lt = 1.0
        x, y = grid(W, H); hx = 1250 if f < 90 else 1050; spot = np.exp(-((x-hx)/900)**2-((y-540)/560)**2)
        bg = bg*(.25+1.7*spot)[..., None]
        if f < 79: n = 'R'
        elif f < 84: n = 'RA'
        elif f < 94: n = 'RAU'
        elif f < 99: n = 'RAU7'
        else: n = 'RAU7S'
        if f >= 115: n = 'RAUS'
        m = raster(n, M)
        rough = warp(ROUGH, C); m = m*rough
        c = mix(bg, warp(B, C)*(1.08 if f in (79, 84, 94, 99) else 1), m)
        if 107 <= f < 118: # trazo de luz
            t = (f-107)/8; s7 = raster('7', M); L = np.zeros((H, W), np.uint8)
            P = np.array(bez((1175, 250), (1350, 170), (1580, 190), (1440, 380), n=50)+bez((1440, 380), (1330, 620), (1230, 800), (1370, 850), n=50)+bez((1370, 850), (1180, 640), (1150, 560), (1290, 530), n=30))
            P = P@M[:, :2].T+M[:, 2]; a, b = int(max(0, t-.75)*130), int(min(1, t*1.25)*130)
            if b-a > 2: cv2.polylines(L, [np.int32(P[a:b])], False, 255, 9, cv2.LINE_AA)
            L = L.astype(f32)/255; gl = np.clip(cv2.GaussianBlur(L, (0, 0), 5)*1.3+cv2.GaussianBlur(L, (0, 0), 28)*1.6, 0, 1)
            c = c+gl[..., None]*col('8ff6ff')*(.95 if f < 115 else .4)
        if f >= 115:
            k = 'tiza' if f < 120 else 'malla' if f < 125 else 'tejido' if f < 130 else 'crema'
            j = (f % 5 == 0)*3; C2 = C.copy(); C2[0, 2] += j; C2[1, 2] -= j
            a, t = SEV[k]; c = mix(c, warp(t, C2), warp(a, C2))
        return c
    base = warp(F, C); base = base*1.25
    sub = 7 if 153 <= f <= 170 else 1; acc = np.zeros((H, W, 3), f32)
    white = warp(Wt, C) if sub == 1 else None
    for s in range(sub):
        t = f+(s/sub-.5)*1.1 if sub > 1 else f
        p = push(t); ang = -np.radians(flip7(t)); c = base
        loc = {'R': aff(1, 6*p, 0), 'A': aff(1, 34*p, 0), 'U': aff(1, 16*p, 0), '7': aff(1, 14*p, 0, ang, 1322, 527.5), 'S': aff(1, 34*p, 0)}
        for k in 'RAUS7':
            G = M@np.vstack([loc[k], [0, 0, 1]]); g = raster(k, G); g2 = np.clip(g*1, 0, 1)
            c = c*(1-.30*cv2.GaussianBlur(g, (0, 0), 9)*(1-g))[..., None]
            tx = white if white is not None and k != '7' else warp(Wt, wcam(G))
            if k == '7':
                # pie sombreado del billete
                foot = warp(FOOT, wcam(G)); tx = tx*(1-.24*foot)[..., None]
            c = mix(c, tx, g2*.975)
        acc += c
    c = acc/sub
    if f in (135, 136): c = c*1.0+(.30 if f == 135 else .10)
    return c
def frame(f):
    if f < 74:
        k = 0 if f < 4 else (f-4)//5+1; j = f-4-(k-1)*5
        if k == 0: c = vblur(scene(0), [161, 71, 21, 1][f])*[.45, .7, .9, 1][f]
        else: v = [.35, .4, .25, .08, 0][j]; c = over(scene(k-1), scene(k) , LAND[j], v)
        return post(c, f, .22)
    if f < 79: # la R entra inclinada
        j = f-74; t = title(78); sh = [.75, .5, .28, .10, .0][j]; p = [.2, .55, .82, .96, 1][j]
        t = cv2.warpAffine(t, np.float32([[1, -sh, sh*H*.35-(1-p)*160], [0, 1, 0]]), (W, H), borderMode=cv2.BORDER_REPLICATE)
        c = over(scene(14) if j == 0 else np.zeros((H, W, 3), f32), t, p, [.4, .3, .15, .05, 0][j]); return post(c, f, .4)
    c = post(title(f), f, .4 if f < 135 else .42)
    return c*float(np.interp(f, [215, 224], [1, 0]))

# ---------- sonido original ----------
def audio(path):
    sr = 48000; n = int(N/FPS*sr); L = np.zeros((n, 2)); r = np.random.default_rng(3); at = lambda f: int(f/FPS*sr)
    def add(s, f, g=1., pan=0.):
        i = max(0, at(f)); s = s[:n-i]; L[i:i+len(s), 0] += s*g*(1-max(0, pan)); L[i:i+len(s), 1] += s*g*(1+min(0, pan))
    def band(x, lo, hi):
        X = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1/sr); return np.fft.irfft(X*np.exp(-(lo/np.maximum(q, 1))**4)*np.exp(-(q/hi)**4), len(x))
    T = lambda d: np.arange(int(d*sr))/sr
    def flick(): t = T(.16); return band(r.normal(size=len(t)), 900, 7000)*np.minimum(t/.045, 1)**2*np.exp(-np.maximum(t-.045, 0)*38)
    def tick(): t = T(.05); return band(r.normal(size=len(t)), 2500, 11000)*np.exp(-t*140)
    def snap(): t = T(.22); return band(r.normal(size=len(t)), 700, 8000)*np.exp(-t*26)+.5*np.sin(2*np.pi*190*t)*np.exp(-t*40)
    def b808(fr, d): t = T(d); ph = 2*np.pi*np.cumsum(fr*(1+2.6*np.exp(-t*38)))/sr; return np.tanh(2.1*np.sin(ph))*np.exp(-t*2.4/d)*np.minimum(1, (d-t)/.03)
    def whoosh(d, pk): t = T(d); e = np.where(t < pk, (t/pk)**2.5, np.exp(-(t-pk)*9)); return band(r.normal(size=len(t)), 250, 3500)*e
    for i, f in enumerate([0]+list(range(4, 75, 5))):
        add(flick(), f-1, .55, .35*(-1)**i); add(tick(), f+3, .30+.012*i)
        if i % 4 == 2: add(snap(), f+3, .32)
    t = T(2.45); dr = sum(np.sin(2*np.pi*q*t+i) for i, q in enumerate([55, 82.4, 110.3, 164.8]))/4; add(dr*(t/2.45)**2*.5, 0, .5)
    t = T(1.0); add(band(r.normal(size=len(t)), 1500, 9000)*t**3, 44, .35)
    for f, q, d in [(74, 43.65, .8), (90, 43.65, .3), (99, 51.9, .28), (104, 43.65, .75), (120, 43.65, .28), (125, 58.3, .28), (130, 51.9, .3), (135, 43.65, 1.0), (165, 38.9, 1.75)]: add(b808(q, d), f, .62)
    for f in (79, 84, 94, 99): add(snap(), f, .42); add(tick(), f, .5)
    for f in (109.5, 115, 120, 125, 130): add(tick(), f, .7, .25); add(flick(), f-1, .5, .25)
    for f in np.arange(104, 153, 2.5): add(tick(), f, .16, -.3)
    add(snap(), 135, .8); add(snap(), 104, .5); add(whoosh(.6, .30), 150, 1.0); add(snap(), 165, .8)
    t = T(1.9); pad = sum(np.sin(2*np.pi*q*t)*np.exp(-t*1.6) for q in (155.6, 233.1, 311.1, 466.2))/4; add(pad, 165, .30)
    e = np.zeros_like(L) # eco corto
    for d, g in ((.031, .16), (.053, .12), (.087, .09), (.131, .06)): k = int(d*sr); e[k:] += L[:-k, ::-1]*g
    L = np.tanh((L+e)*1.15); L[at(212):] *= np.linspace(1, 0, n-at(212))[:, None]; L *= .89/np.abs(L).max()
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((L*32767).astype('<i2').tobytes())

def prep():
    global WORLD, SEV, ROUGH, FOOT
    WORLD = build_world(); SEV = seven_tex(); x, y = grid(WW, WH); X, Y = x/Q-OX, y/Q-OY
    n = fbm(WW, WH, 70, 5)
    ROUGH = ss(-.05, .05, .32+np.minimum(np.hypot((X-130)/1.6, Y-205)/110-.45, .3)-n*.45+.02)
    ROUGH = np.minimum(ROUGH, ss(-.03, .03, .35-n*.6+np.maximum((815-Y)/60, np.abs(X-770)/110-.5)))
    FOOT = ((Y < 358) & (X > 1335)).astype(f32)*.6
def raw(f): return (frame(f)*255+.5).astype('uint8').tobytes()
if __name__ == '__main__':
    fs = None
    if sys.argv[1] == '--frames': fs = [int(v) for v in sys.argv[2].split(',')]
    if fs is None or max(fs) >= 74: prep()
    if fs:
        ims = [cv2.resize(frame(f), (960, 540), interpolation=cv2.INTER_AREA) for f in fs]
        while len(ims) % 2: ims.append(ims[0]*0)
        im = np.vstack([np.hstack(ims[i:i+2]) for i in range(0, len(ims), 2)]); cv2.imwrite(sys.argv[3], (im[..., ::-1]*255).astype('uint8')); sys.exit()
    out = sys.argv[1]; wav = out+'.wav'; audio(wav)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', '-maxrate', '30M', '-bufsize', '30M', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    cv2.setNumThreads(1)
    with mp.get_context('fork').Pool(os.cpu_count()) as pool:
        for b in pool.imap(raw, range(N), chunksize=5): p.stdin.write(b)
    p.stdin.close(); assert p.wait() == 0; os.remove(wav)
