import argparse
import json
import os
import sys

import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from scipy.spatial.transform import Rotation

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alinear import cargar_reconstruccion, cargar_sim, indice_imagenes, unir_modelo

ESPEJO = np.diag([1, -1, -1])


def pose_mundo(matriz, sim):
    escala, r, t = sim
    centro = escala * r @ (-matriz[:, :3].T @ matriz[:, 3]) + t
    orientacion = r @ matriz[:, :3].T @ ESPEJO
    return centro, orientacion


def poses_de(reconstruccion, sim, fps_muestreo, digitos=4, excluir=()):
    poses = {}
    for numero, imagen in indice_imagenes(reconstruccion, digitos).items():
        if any(desde <= numero <= hasta for desde, hasta in excluir):
            continue
        poses[(numero - 1) / fps_muestreo] = pose_mundo(
            imagen.cam_from_world().matrix(), sim)
    return poses


def trayectoria(poses, cuadros, fps_salida, suavizado=1.6):
    tiempos = sorted(poses)
    centros = np.array([poses[t][0] for t in tiempos])
    cuaterniones = Rotation.from_matrix(
        [poses[t][1] for t in tiempos]).as_quat()
    for i in range(1, len(cuaterniones)):
        if cuaterniones[i] @ cuaterniones[i - 1] < 0:
            cuaterniones[i] *= -1
    rejilla = np.clip(np.arange(cuadros) / fps_salida, tiempos[0], tiempos[-1])
    c = PchipInterpolator(tiempos, centros)(rejilla)
    q = PchipInterpolator(tiempos, cuaterniones)(rejilla)
    if suavizado:
        c = gaussian_filter1d(c, suavizado, axis=0, mode="nearest")
        q = gaussian_filter1d(q, suavizado, axis=0, mode="nearest")
    q /= np.linalg.norm(q, axis=1)[:, None]
    return np.c_[c, q]


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--reconstruccion", required=True)
    a.add_argument("--sim", required=True)
    a.add_argument("--fps-muestreo", type=float, default=6)
    a.add_argument("--digitos", type=int, default=4)
    a.add_argument("--excluir", action="append", default=[],
                   metavar="DESDE-HASTA")
    a.add_argument("--extra", action="append", default=[],
                   metavar="RUTA:T0:FPS")
    a.add_argument("--pnp")
    a.add_argument("--pnp-desde", type=float)
    a.add_argument("--cuadros", type=int)
    a.add_argument("--duracion", type=float)
    a.add_argument("--fps-salida", type=float, default=30)
    a.add_argument("--suavizado", type=float, default=1.6)
    a.add_argument("--fov", type=float)
    a.add_argument("--focal", type=float)
    a.add_argument("--ancho", type=float)
    a.add_argument("--salida", default="camara.json")
    o = a.parse_args()
    excluir = [tuple(int(v) for v in e.split("-")) for e in o.excluir]
    sim = cargar_sim(o.sim)
    reconstruccion = cargar_reconstruccion(o.reconstruccion)
    poses = poses_de(reconstruccion, sim, o.fps_muestreo, o.digitos, excluir)
    for extra in o.extra:
        ruta, t0, fps = extra.rsplit(":", 2)
        try:
            nuevas = unir_modelo(poses, cargar_reconstruccion(ruta),
                                 float(t0), float(fps), o.digitos)
            print(extra, len(nuevas), "poses nuevas")
        except Exception as e:
            print(extra, repr(e)[:200])
    if o.pnp:
        datos = json.load(open(o.pnp))
        if o.pnp_desde is not None:
            poses = {t: p for t, p in poses.items() if t <= o.pnp_desde}
        for tiempo, pose in datos.items():
            poses[float(tiempo)] = (np.array(pose["posicion"], float),
                                    np.array(pose["orientacion"], float))
    cuadros = o.cuadros or int(round((o.duracion or max(poses)) * o.fps_salida))
    fov = o.fov
    if fov is None:
        if not (o.focal and o.ancho):
            a.error("indica --fov o --focal con --ancho")
        fov = float(np.degrees(2 * np.arctan(o.ancho / 2 / o.focal)))
    c = trayectoria(poses, cuadros, o.fps_salida, o.suavizado)
    json.dump({"fov": fov, "c": np.round(c, 5).tolist()}, open(o.salida, "w"))
    print("ok", len(poses), "poses,", cuadros, "cuadros ->", o.salida)


if __name__ == "__main__":
    main()
