import argparse
import json

import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation


def resolver(puntos3d, observaciones, focal, centro, escala_uv=1.0,
             altura=None, peso_altura=12.0, escala_error=10.0,
             rejilla_x=(1.6, 2.4, 3.2),
             rejilla_z=(-4.5, -3.2, -2, -1, 0, 1.2, 2.6),
             altura_inicial=1.75, perdida="soft_l1", max_evaluaciones=60):
    nombres = list(observaciones)
    p3 = np.array([puntos3d[n] for n in nombres], float)
    uv = np.array([observaciones[n] for n in nombres], float) * escala_uv
    cx, cy = centro

    def residuo(x):
        y = (p3 - x[:3]) @ Rotation.from_rotvec(x[3:]).as_matrix()
        z = np.maximum(-y[:, 2], .05)
        p = np.c_[y[:, 0] / z, -y[:, 1] / z] * focal + [cx, cy]
        r = (p - uv).ravel() / escala_error
        if altura is not None:
            r = np.r_[r, (x[1] - altura) * peso_altura]
        return r

    candidatos = []
    for px in rejilla_x:
        for pz in rejilla_z:
            v0 = np.array([px, altura_inicial, pz])
            fz = v0 - p3.mean(0)
            fz /= np.linalg.norm(fz)
            rx = np.cross([0, 1, 0], fz)
            rx /= np.linalg.norm(rx)
            rotvec = Rotation.from_matrix(
                np.c_[rx, np.cross(fz, rx), fz]).as_rotvec()
            candidatos.append(least_squares(
                residuo, np.r_[v0, rotvec], loss=perdida,
                max_nfev=max_evaluaciones))
    mejor = min(candidatos, key=lambda q: q.cost)
    x = mejor.x
    error_px = float(np.abs(residuo(x)[:len(uv) * 2] * escala_error).mean())
    return x[:3].copy(), Rotation.from_rotvec(x[3:]).as_matrix(), error_px


def resolver_serie(puntos3d, observaciones, focal, centro, **opciones):
    poses = {}
    for tiempo in sorted(observaciones, key=float):
        posicion, orientacion, error = resolver(
            puntos3d, observaciones[tiempo], focal, centro, **opciones)
        poses[float(tiempo)] = (posicion, orientacion)
        print("pnp", tiempo, np.round(posicion, 2), "px", round(error, 1))
    return poses


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--puntos3d", required=True)
    a.add_argument("--observaciones", required=True)
    a.add_argument("--focal", type=float, required=True)
    a.add_argument("--centro", required=True, metavar="CX,CY")
    a.add_argument("--escala-uv", type=float, default=1.0)
    a.add_argument("--altura", type=float)
    a.add_argument("--peso-altura", type=float, default=12.0)
    a.add_argument("--salida", default="pnp.json")
    o = a.parse_args()
    puntos3d = json.load(open(o.puntos3d))
    observaciones = json.load(open(o.observaciones))
    centro = tuple(float(v) for v in o.centro.split(","))
    poses = resolver_serie(puntos3d, observaciones, o.focal, centro,
                           escala_uv=o.escala_uv, altura=o.altura,
                           peso_altura=o.peso_altura)
    salida = {str(t): {"posicion": np.round(c, 5).tolist(),
                       "orientacion": np.round(q, 5).tolist()}
              for t, (c, q) in poses.items()}
    json.dump(salida, open(o.salida, "w"))
    print("guardado", o.salida, len(salida))


if __name__ == "__main__":
    main()
