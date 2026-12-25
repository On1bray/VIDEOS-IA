import argparse
import json

import numpy as np


def similitud(origen, destino):
    origen = np.asarray(origen, float)
    destino = np.asarray(destino, float)
    mo, md = origen.mean(0), destino.mean(0)
    a, b = origen - mo, destino - md
    u, s, vt = np.linalg.svd(b.T @ a)
    d = np.diag([1, 1, np.sign(np.linalg.det(u @ vt))])
    r = u @ d @ vt
    escala = (s * np.diag(d)).sum() / (a ** 2).sum()
    return escala, r, md - escala * r @ mo


def aplicar(sim, puntos):
    escala, r, t = sim
    return escala * np.asarray(puntos, float) @ r.T + t


def cargar_reconstruccion(ruta):
    import pycolmap
    return pycolmap.Reconstruction(ruta)


def intrinsecos(reconstruccion):
    camara = list(reconstruccion.cameras.values())[0]
    f, cx, cy, k = camara.params
    return float(f), float(cx), float(cy), float(k)


def indice_imagenes(reconstruccion, digitos=4):
    return {int(i.name[:digitos]): i for i in reconstruccion.images.values()
            if i.has_pose}


def rayo(imagen, uv, f, cx, cy, k):
    m = imagen.cam_from_world().matrix()
    x = np.array([(uv[0] - cx) / f, (uv[1] - cy) / f])
    u = x.copy()
    for _ in range(5):
        u = x / (1 + k * (u @ u))
    r, t = m[:, :3], m[:, 3]
    direccion = r.T @ np.array([*u, 1])
    return -r.T @ t, direccion / np.linalg.norm(direccion), r, t


def triangular(reconstruccion, puntos, fps_muestreo, digitos=4):
    f, cx, cy, k = intrinsecos(reconstruccion)
    imagenes = indice_imagenes(reconstruccion, digitos)
    triangulados = {}
    for nombre, datos in puntos.items():
        a = np.zeros((3, 3))
        b = np.zeros(3)
        usados = []
        for tiempo, uv in datos["obs"].items():
            if uv is None:
                continue
            imagen = imagenes.get(round(float(tiempo) * fps_muestreo) + 1)
            if imagen is None:
                print("sin imagen", nombre, tiempo)
                continue
            centro, direccion, r, t = rayo(imagen, uv, f, cx, cy, k)
            m = np.eye(3) - np.outer(direccion, direccion)
            a += m
            b += m @ centro
            usados.append((float(tiempo), uv, r, t))
        if len(usados) < 2:
            continue
        x = np.linalg.solve(a, b)
        triangulados[nombre] = x
        for tiempo, uv, r, t in usados:
            y = r @ x + t
            y = y[:2] / y[2]
            y = y * (1 + k * (y @ y)) * f + [cx, cy]
            print(nombre, tiempo, np.round(y - np.asarray(uv, float), 1))
    return triangulados


def ajustar_similitud(triangulados, puntos):
    nombres = list(triangulados)
    origen = np.array([triangulados[n] for n in nombres])
    destino = np.array([puntos[n]["xyz"] for n in nombres], float)
    sim = similitud(origen, destino)
    for n, x in zip(nombres, aplicar(sim, origen)):
        print(n, np.round(x, 2), puntos[n]["xyz"])
    print("escala", sim[0])
    return sim


def refinar_suelo(reconstruccion, sim, triangulados, puntos, radio_max=5.0,
                  radio_min=1.3, banda=0.12, tolerancia=0.05, min_track=3,
                  iteraciones=6, limite_x=1.15, limite_z=2.7):
    escala, r0, t = sim
    nube = [p for p in reconstruccion.points3D.values()
            if p.track.length() > min_track]
    crudos = np.array([p.xyz for p in nube])
    x = aplicar(sim, crudos)
    rr = np.hypot(x[:, 0], x[:, 2])
    mascara = (rr < radio_max) & (rr > radio_min) & \
        (np.abs(x[:, 1] + .08 * x[:, 0] + .1 * x[:, 2]) < banda)
    coef = None
    for _ in range(iteraciones):
        a = np.c_[x[mascara, 0], x[mascara, 2], np.ones(mascara.sum())]
        coef = np.linalg.lstsq(a, x[mascara, 1], rcond=None)[0]
        error = x[:, 1] - (np.c_[x[:, 0], x[:, 2], np.ones(len(x))] @ coef)
        mascara = (rr < radio_max) & \
            ((np.abs(x[:, 0]) > limite_x) | (np.abs(x[:, 2]) > limite_z)) & \
            (np.abs(error) < tolerancia)
    print("plano", coef, int(mascara.sum()))
    normal = np.array([-coef[0], 1, -coef[1]])
    normal /= np.linalg.norm(normal)
    v = np.cross(normal, [0, 1, 0])
    cruz = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    giro = np.eye(3) + cruz + cruz @ cruz / (1 + normal[1])
    r1 = giro @ r0
    nombres = list(triangulados)
    destino = np.array([puntos[n]["xyz"] for n in nombres], float)
    altura = (escala * r1 @ crudos[mascara].T).T[:, 1].mean()
    a = np.array([escala * r1 @ triangulados[n] for n in nombres])
    a = a - [0, altura, 0]
    p = a[:, [0, 2]] - a[:, [0, 2]].mean(0)
    q = destino[:, [0, 2]] - destino[:, [0, 2]].mean(0)
    theta = np.arctan2((p[:, 0] * q[:, 1] - p[:, 1] * q[:, 0]).sum(),
                       (p * q).sum())
    c2, s2 = np.cos(theta), np.sin(theta)
    yaw = np.array([[c2, 0, -s2], [0, 1, 0], [s2, 0, c2]])
    p2 = p @ np.array([[c2, s2], [-s2, c2]])
    factor = (p2 * q).sum() / (p2 ** 2).sum()
    print("giro", np.degrees(theta), "escala extra", factor)
    escala_total = escala * factor
    r_total = yaw @ r1
    w = (escala_total * r_total @
         np.array([triangulados[n] for n in nombres]).T).T
    t_total = np.zeros(3)
    t_total[[0, 2]] = (destino - w)[:, [0, 2]].mean(0)
    t_total[1] = -altura * factor
    sim_total = (escala_total, r_total, t_total)
    for n, destino_n in zip(nombres, destino):
        print(n, np.round(aplicar(sim_total, triangulados[n]), 2), destino_n)
    return sim_total


def guardar_sim(sim, ruta):
    escala, r, t = sim
    np.savez(ruta, s=escala, R=r, t=t)


def cargar_sim(ruta):
    z = np.load(ruta)
    return float(z["s"]), z["R"], z["t"]


def unir_modelo(poses, reconstruccion, t0, fps, digitos=4, tolerancia=0.012):
    from scipy.spatial.transform import Rotation
    imagenes = indice_imagenes(reconstruccion, digitos)
    origen, destino, giros, tiempos = [], [], [], []
    for numero, imagen in imagenes.items():
        tiempo = t0 + (numero - 1) / fps
        for conocido in poses:
            if abs(conocido - tiempo) < tolerancia:
                m = imagen.cam_from_world().matrix()
                centro = -m[:, :3].T @ m[:, 3]
                orientacion = m[:, :3].T @ np.diag([1, -1, -1])
                origen.append(centro)
                destino.append(poses[conocido][0])
                giros.append(poses[conocido][1] @ orientacion.T)
                tiempos.append(tiempo)
    origen, destino = np.array(origen), np.array(destino)
    escala_sim = similitud(origen, destino)[0]
    r_medio = Rotation.from_matrix(giros).mean().as_matrix()
    rotado = (r_medio @ (origen - origen.mean(0)).T).T
    escala = (rotado * (destino - destino.mean(0))).sum() / (rotado * rotado).sum()
    t = destino.mean(0) - escala * r_medio @ origen.mean(0)
    error = np.linalg.norm((escala * r_medio @ origen.T).T + t - destino, axis=1)
    desvio = np.degrees(Rotation.from_matrix(
        np.array(giros) @ r_medio.T).magnitude())
    print("comunes", len(origen), "escala", round(escala, 3),
          round(escala_sim, 3), "error max", round(float(error.max()), 3),
          "giro dif max", round(float(desvio.max()), 1),
          "t", min(tiempos), max(tiempos))
    nuevas = {}
    for numero, imagen in imagenes.items():
        tiempo = round(t0 + (numero - 1) / fps, 4)
        if not any(abs(q - tiempo) < tolerancia for q in poses):
            m = imagen.cam_from_world().matrix()
            centro = escala * r_medio @ (-m[:, :3].T @ m[:, 3]) + t
            orientacion = r_medio @ m[:, :3].T @ np.diag([1, -1, -1])
            nuevas[tiempo] = (centro, orientacion)
    poses.update(nuevas)
    return nuevas


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--reconstruccion", required=True)
    a.add_argument("--puntos", required=True)
    a.add_argument("--fps-muestreo", type=float, default=6)
    a.add_argument("--digitos", type=int, default=4)
    a.add_argument("--salida", default="sim.npz")
    a.add_argument("--suelo", action="store_true")
    a.add_argument("--radio-max", type=float, default=5.0)
    a.add_argument("--radio-min", type=float, default=1.3)
    a.add_argument("--banda", type=float, default=0.12)
    a.add_argument("--tolerancia", type=float, default=0.05)
    o = a.parse_args()
    reconstruccion = cargar_reconstruccion(o.reconstruccion)
    puntos = json.load(open(o.puntos))
    triangulados = triangular(reconstruccion, puntos, o.fps_muestreo, o.digitos)
    sim = ajustar_similitud(triangulados, puntos)
    if o.suelo:
        sim = refinar_suelo(reconstruccion, sim, triangulados, puntos,
                            o.radio_max, o.radio_min, o.banda, o.tolerancia)
    guardar_sim(sim, o.salida)
    print("guardado", o.salida)


if __name__ == "__main__":
    main()
