import argparse
import subprocess
import wave

import numpy as np
from scipy.signal import butter, lfilter, sosfilt

SR = 48000
R = np.random.default_rng(8)


def tt(d):
    return np.arange(int(d * SR)) / SR


def nz(d):
    return R.normal(size=int(d * SR))


def banda(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


def pasa_bajos(x, f):
    return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x)


def fundido(x, a=.05, b=.05):
    x = x.copy()
    na, nb = int(a * SR), int(b * SR)
    if na:
        x[:na] *= np.linspace(0, 1, na)
    if nb:
        x[-nb:] *= np.linspace(1, 0, nb)
    return x


def sumar(buffer, s, t, g=1, pan=0):
    i = int(t * SR)
    if i < 0:
        s = s[-i:]
        i = 0
    if i >= len(buffer):
        return
    s = s[:len(buffer) - i]
    if np.ndim(s) == 2:
        buffer[i:i + len(s)] += s * g
    else:
        buffer[i:i + len(s), 0] += s * g * (1 - max(0, pan))
        buffer[i:i + len(s), 1] += s * g * (1 + min(0, pan))


def envolvente(y, ventana=.09):
    n = int(ventana * SR)
    return np.convolve(np.abs(y), np.ones(n) / n, "same")


def atenuacion(voz, fuerza=16, ventana=.1):
    return 1 / (1 + envolvente(voz, ventana) * fuerza)


def reverberar(x, mezcla=.5, duracion=1.6, corte=5000):
    h = R.normal(size=(int(duracion * SR), 2)) * \
        np.exp(-tt(duracion) * 4)[:, None]
    n = len(x) + len(h)
    return np.stack([
        np.fft.irfft(np.fft.rfft(x[:, c], n) *
                     np.fft.rfft(pasa_bajos(h[:, c], corte), n), n)[:len(x)]
        for c in (0, 1)], 1) / 60 * mezcla + x


def cargar(ruta, filtro="anull"):
    datos = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", ruta, "-af", filtro, "-ac", "1",
         "-ar", str(SR), "-f", "s16le", "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(datos, "<i2") / 32768


FILTRO_VOZ = ("highpass=f=85,acompressor=threshold=-20dB:ratio=2.5:"
              "attack=6:release=90,loudnorm=I=-16:TP=-2")


def recortar_energia(y, umbral=.012, cola=.06):
    e = np.convolve(np.abs(y), np.ones(960) / 960, "same")
    activos = np.where(e > umbral)[0]
    if not len(activos):
        return y, 0.0, len(y) / SR
    a = activos[0] / SR
    b = min(len(y) / SR, activos[-1] / SR + cola)
    recorte = y[int(a * SR):int(b * SR)].copy()
    n = min(480, len(recorte))
    recorte[-n:] *= np.linspace(1, 0, n)
    return recorte, a, b


def procesar_voz(ruta, tono=1.0, tempo=1.0, cortes=(), fin=None,
                 filtro_extra="highpass=f=90,acompressor=threshold=-20dB:"
                              "ratio=3:attack=5:release=80,"
                              "loudnorm=I=-16:TP=-2"):
    x = cargar(ruta)
    trozos = []
    p = 0
    for a, b in list(cortes) + [(fin, None)]:
        if a is None:
            trozos.append(x[int(p * SR):])
        else:
            trozos.append(x[int(p * SR):int(a * SR)])
        p = b
    for trozo in trozos:
        n = min(240, len(trozo))
        trozo[:n] *= np.linspace(0, 1, n)
        trozo[-n:] *= np.linspace(1, 0, n)
    y = np.concatenate(trozos)
    temporal = "/tmp/efectos-voz.wav"
    with wave.open(temporal, "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((y * 32767).astype("<i2").tobytes())
    y = cargar(temporal, f"asetrate={int(SR * tono)},aresample={SR},"
                         f"atempo={tempo / tono:.4f},{filtro_extra}")

    def remapear(t):
        for a, b in cortes:
            t = t - (b - a) if t >= b else min(t, a)
        return t / tempo

    return y, remapear


def campana(f=1500, d=.7, k=6):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t)
            + .4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 9)
            + .2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 18)) \
        * np.exp(-t * k)


def tambor(f=90, d=.35, b=.5):
    t = tt(d)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + b * np.exp(-t * 45))) / SR) \
        * np.exp(-t * 7 / d) + banda(nz(d), 800, 5000) * np.exp(-t * 90) * .35


def bocina(d=.3, tono=0):
    t = tt(d)
    pares = ((370, 466), (311, 392), (440, 554))
    s = sum(np.sign(np.sin(2 * np.pi * f * t)) * .5 + np.sin(2 * np.pi * f * t)
            for f in pares[tono % len(pares)])
    return fundido(banda(s, 250, 3200), .008, .03)


def chirrido(d=.6):
    t = tt(d)
    f = 1500 - 420 * t / d + 60 * np.sin(2 * np.pi * 23 * t) \
        + 35 * np.cumsum(nz(d)) / SR ** .5
    p = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(p) + .5 * np.sin(1.503 * p) + .3 * np.sign(np.sin(p * .5))
    return fundido(banda(s, 700, 5000) * (.75 + .25 * np.sin(2 * np.pi * 31 * t))
                   + banda(nz(d), 900, 5000) * .25, .02, .09)


def boing(f=170, d=.6):
    t = tt(d)
    return np.sin(2 * np.pi * np.cumsum(
        f * (1 + .5 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 3))) / SR) \
        * np.exp(-t * 6)


def sirena(d=1.0):
    t = tt(d)
    f = 850 + 350 * np.sin(2 * np.pi * 2.6 * t)
    return fundido(banda(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)),
                         500, 2600), .05, .15)


def grillo(repeticiones=3):
    partes = []
    for k in range(repeticiones):
        t = tt(.045)
        partes.append(np.sin(2 * np.pi * 4300 * t) * np.sin(np.pi * t / .045)
                      * (.6 + .4 * np.sin(2 * np.pi * 90 * t)))
        partes.append(np.zeros(int(.02 * SR)))
    return np.concatenate(partes)


def paso(d=.09):
    return banda(nz(d), 200, 1800) * np.exp(-tt(d) * 50)


def clic(d=.03):
    return banda(nz(d), 1500, 7000) * np.exp(-tt(d) * 190)


def impacto(d=1.3):
    t = tt(d)
    return np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t * 14)) / SR) \
        * np.exp(-t * 3.6)


def subida(d=.8, f0=220, octavas=2):
    t = tt(d)
    return np.sin(2 * np.pi * np.cumsum(f0 * 2 ** (t / d * octavas)) / SR) \
        * (t / d) ** 1.5 * np.minimum(1, (d - t) / .04)


def chillido(a=900, b=1300, d=.16):
    t = tt(d)
    f = np.linspace(a, b, len(t)) + 60 * np.sin(2 * np.pi * 31 * t)
    p = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(p) + .5 * np.sin(2 * p) + .25 * np.sin(3 * p)) \
        * np.sin(np.pi * t / d) ** .7 * (.7 + .3 * np.sin(2 * np.pi * 70 * t))


def cascabel(d=.35):
    t = tt(d)
    return sum(np.sin(2 * np.pi * f * t + f) * np.exp(-t * k)
               for f, k in ((3130, 22), (4270, 28), (5480, 20),
                            (6890, 35), (7710, 30))) / 5


def guira(d=.07, k=45):
    t = tt(d)
    return banda(nz(d), 3500, 11000) * np.minimum(t / .008, 1) * np.exp(-t * k)


def pajaro(d=.11):
    t = tt(d)
    return np.sin(2 * np.pi * np.cumsum(
        3300 + 900 * np.sin(2 * np.pi * 18 * t)) / SR) * np.sin(np.pi * t / d)


def arpegio(notas=(1046, 1318, 1568, 2093), paso_t=.07):
    n = int((paso_t * len(notas) + .6) * SR)
    y = np.zeros(n)
    for k, f in enumerate(notas):
        s = campana(f, .6, 8)
        i = int(k * paso_t * SR)
        y[i:i + len(s)] += s[:n - i]
    return y


def ambiente(d=4.0, lo=100, hi=700):
    x = banda(nz(d), lo, hi)
    n = int(.3 * SR)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return np.stack([x, np.roll(x, 1111) * .6], 1)


def barrido_pan(d=.9, a=250, b=4200):
    t = tt(d)
    y = nz(d)
    o = np.zeros_like(y)
    m = 16
    for i in range(m):
        trozo = slice(i * len(y) // m, (i + 1) * len(y) // m)
        c = a * (b / a) ** np.sin(np.pi * (i + .5) / m)
        o[trozo] = banda(y, c * .7, c * 1.4)[trozo]
    o *= np.sin(np.pi * t / d) ** 2
    L = np.linspace(1, .3, len(o))
    return np.stack([o * L, o * (1.3 - L)], 1)


def motor_curva(d, frecuencias, lo=70, hi=1100):
    t = tt(d)
    f = np.interp(t, np.linspace(0, d, len(frecuencias)), frecuencias)
    f = f * (1 + .03 * np.sin(2 * np.pi * 3.1 * t))
    p = np.cumsum(f) / SR
    s = (2 * (p % 1) - 1) + .6 * (2 * ((p * .5) % 1) - 1) \
        + .35 * np.sign(np.sin(2 * np.pi * p * 2))
    s = banda(s, lo, hi) + banda(nz(d), 200, 1800) \
        * (.12 + .12 * np.sign(np.sin(2 * np.pi * p * .5)))
    return fundido(s, .08, .12)


def moto(d=3.0, f=(92, 70)):
    t = tt(d)
    p = np.cumsum(np.interp(t, [0, d * .5, d],
                            [f[0], f[0] * .95, f[1]])) / SR
    s = banda((2 * (p % 1) - 1) + .6 * np.sign(np.sin(2 * np.pi * p * .5)),
              90, 2200) * np.exp(-((t - d / 2) / (d / 5)) ** 2)
    pan = np.linspace(-1, 1, len(s))
    return np.stack([s * (1 - pan) * .8, s * (1 + pan) * .8], 1)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def cuerda(f, d=.9):
    n = int(SR / f)
    x = np.zeros(int(d * SR))
    x[:n] = R.uniform(-1, 1, n)
    return lfilter([1], np.r_[1, np.zeros(n - 1), -.496, -.496], x) \
        * np.exp(-tt(d) * 1.6)


def acorde(m, d):
    t = tt(d)
    f = hz(m)
    s = sum(np.sign(np.sin(2 * np.pi * f * q * t)) * .5
            + .5 * (2 * ((f * q * t) % 1) - 1) for q in (1, 1.006, .995))
    return fundido(banda(s, 300, 4200), .012, .03) \
        * (.9 + .1 * np.sin(2 * np.pi * 6 * t))


def bajo(m, d):
    t = tt(d)
    f = hz(m)
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t)) \
        * np.exp(-t * 3.5) * np.minimum(1, (d - t) / .02)


RIF = [0, 2, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 2, 0, 1]


def musica_estilo(duracion, bpm, progresion, estilo="merengue", ganancia=1.0):
    e = 60 / bpm / 2
    mus = np.zeros((int((duracion + 1) * SR), 2))
    cuerdas = {}

    def nota(m):
        if m not in cuerdas:
            cuerdas[m] = cuerda(hz(m))
        return cuerdas[m]

    for i in range(int(duracion / e)):
        q = i * e
        raiz, menor = progresion[(i // 8) % len(progresion)]
        acorde_notas = [raiz + 12, raiz + 12 + (3 if menor else 4),
                        raiz + 19, raiz + 24]
        k = i % 8
        if estilo == "merengue":
            sumar(mus, guira(.06, 45 if k % 2 else 26), q, .14 * ganancia, .35)
            sumar(mus, guira(.035, 80), q + e / 2, .07 * ganancia, .35)
            if k % 2 == 0:
                sumar(mus, bajo(raiz - 12 + (7 if k in (2, 6) else 0), .22),
                      q, .40 * ganancia)
            if k in (0, 4):
                sumar(mus, tambor(92, .22), q, .46 * ganancia, -.15)
            if k in (3, 6, 7):
                sumar(mus, tambor(210, .11), q, .28 * ganancia, -.35)
            if k == 7:
                sumar(mus, tambor(260, .09), q + e / 2, .22 * ganancia, -.35)
            if k != 5:
                sumar(mus, acorde(acorde_notas[RIF[i % 16]] + 12, e * .85),
                      q, .075 * ganancia, .15)
        elif estilo == "bachata":
            sumar(mus, nota(acorde_notas[[0, 2, 1, 2, 3, 2, 1, 2][k]]),
                  q, .20 * ganancia, .25)
            sumar(mus, guira(.05, 60), q, .07 * ganancia, -.3)
            if k in (0, 3, 4):
                sumar(mus, bajo(raiz - 12, .4), q, .34 * ganancia)
            if k == 6:
                sumar(mus, tambor(330, .12), q, .22 * ganancia, -.3)
            if k in (2, 5):
                sumar(mus, tambor(230, .12), q, .12 * ganancia, -.3)
        else:
            if k in (0, 3, 6):
                sumar(mus, bajo(raiz - 12, .18), q, .36 * ganancia)
                sumar(mus, tambor(95, .16), q, .26 * ganancia)
            if k in (2, 5, 7):
                s = nota(acorde_notas[(i * 5) % 3])[:int(.16 * SR)]
                sumar(mus, s * np.linspace(1, 0, len(s)), q,
                      .24 * ganancia, .3)
            sumar(mus, guira(.03, 110), q, .07 * ganancia, -.3)
    return mus[:int(duracion * SR)]


EFECTOS = {
    "campana": lambda d, f: campana(f or 1500, d or .7),
    "tambor": lambda d, f: tambor(f or 90, d or .35),
    "bocina": lambda d, f: bocina(d or .3),
    "chirrido": lambda d, f: chirrido(d or .6),
    "boing": lambda d, f: boing(f or 170, d or .6),
    "sirena": lambda d, f: sirena(d or 1.0),
    "grillo": lambda d, f: grillo(),
    "paso": lambda d, f: paso(d or .09),
    "clic": lambda d, f: clic(d or .03),
    "impacto": lambda d, f: impacto(d or 1.3),
    "subida": lambda d, f: subida(d or .8, f or 220),
    "chillido": lambda d, f: chillido(900, 1300, d or .16),
    "cascabel": lambda d, f: cascabel(d or .35),
    "guira": lambda d, f: guira(d or .07),
    "pajaro": lambda d, f: pajaro(d or .11),
    "arpegio": lambda d, f: arpegio(),
    "ambiente": lambda d, f: ambiente(d or 4.0),
    "barrido_pan": lambda d, f: barrido_pan(d or .9),
    "motor_curva": lambda d, f: motor_curva(d or 2.0, [70, 150, 90]),
    "moto": lambda d, f: moto(d or 3.0),
}


def guardar_wav(ruta, y):
    if np.ndim(y) == 1:
        y = np.stack([y, y], 1)
    y = y / max(1e-6, np.abs(y).max()) * .89
    with wave.open(ruta, "wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((y * 32767).astype("<i2").tobytes())


def main():
    a = argparse.ArgumentParser()
    a.add_argument("efecto", nargs="?")
    a.add_argument("salida", nargs="?")
    a.add_argument("--lista", action="store_true")
    a.add_argument("--duracion", type=float)
    a.add_argument("--frecuencia", type=float)
    a.add_argument("--estilo", default="merengue")
    a.add_argument("--bpm", type=float, default=140)
    o = a.parse_args()
    if o.lista or not o.efecto:
        print("\n".join(sorted(EFECTOS) + ["musica"]))
        return
    if not o.salida:
        a.error("indica el archivo de salida")
    if o.efecto == "musica":
        y = musica_estilo(o.duracion or 8, o.bpm,
                          [(48, 0), (55, 0), (57, 1), (53, 0)], o.estilo)
    elif o.efecto in EFECTOS:
        y = EFECTOS[o.efecto](o.duracion, o.frecuencia)
    else:
        a.error(f"efecto desconocido: {o.efecto}")
    guardar_wav(o.salida, y)
    print(o.efecto, "->", o.salida, round(len(y) / SR, 2), "s")


if __name__ == "__main__":
    main()
