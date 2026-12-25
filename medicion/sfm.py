import argparse
import os
import subprocess
import sys


def extraer_cuadros(video, dir_imagenes, fps, desde, hasta):
    os.makedirs(dir_imagenes, exist_ok=True)
    cmd = ["ffmpeg", "-v", "error", "-y"]
    if desde is not None:
        cmd += ["-ss", str(desde)]
    if hasta is not None:
        cmd += ["-to", str(hasta)]
    cmd += ["-i", video, "-vf", f"fps={fps}", "-q:v", "2",
            os.path.join(dir_imagenes, "%04d.jpg")]
    subprocess.run(cmd, check=True)


def crear_mascaras(dir_imagenes, dir_mascaras, ancho, alto, rectangulos):
    from PIL import Image, ImageDraw
    os.makedirs(dir_mascaras, exist_ok=True)
    for nombre in sorted(os.listdir(dir_imagenes)):
        mascara = Image.new("L", (ancho, alto), 255)
        dibujo = ImageDraw.Draw(mascara)
        for x0, y0, x1, y1 in rectangulos:
            dibujo.rectangle((x0, y0, x1, y1), fill=0)
        mascara.save(os.path.join(dir_mascaras, nombre + ".png"))


def reconstruir(dir_imagenes, dir_trabajo, dir_mascaras=None, max_rasgos=3500,
                umbral_pico=None, hilos=None, solape=12, params_camara=None,
                fijar_intrinsecos=False, min_inliers=None, min_angulo=None,
                min_modelo=None):
    import pycolmap
    os.makedirs(dir_trabajo, exist_ok=True)
    db = os.path.join(dir_trabajo, "db.db")
    if os.path.exists(db):
        os.remove(db)
    eo = pycolmap.FeatureExtractionOptions()
    eo.sift.max_num_features = max_rasgos
    if umbral_pico is not None:
        eo.sift.peak_threshold = umbral_pico
    if hilos is not None:
        eo.num_threads = hilos
    ro = pycolmap.ImageReaderOptions()
    ro.camera_model = "SIMPLE_RADIAL"
    if dir_mascaras:
        ro.mask_path = dir_mascaras
    if params_camara:
        ro.camera_params = params_camara
    pycolmap.extract_features(db, dir_imagenes,
                              camera_mode=pycolmap.CameraMode.SINGLE,
                              reader_options=ro, extraction_options=eo)
    print("extraccion lista", flush=True)
    po = pycolmap.SequentialPairingOptions()
    po.overlap = solape
    po.quadratic_overlap = True
    po.loop_detection = False
    pycolmap.match_sequential(db, pairing_options=po)
    print("emparejamiento listo", flush=True)
    dir_modelos = os.path.join(dir_trabajo, "sp")
    os.makedirs(dir_modelos, exist_ok=True)
    opciones = None
    if fijar_intrinsecos or min_inliers is not None or min_angulo is not None \
            or min_modelo is not None:
        opciones = pycolmap.IncrementalPipelineOptions()
        if fijar_intrinsecos:
            opciones.ba_refine_focal_length = False
            opciones.ba_refine_extra_params = False
        if min_inliers is not None:
            opciones.mapper.abs_pose_min_num_inliers = min_inliers
        if min_angulo is not None:
            opciones.mapper.init_min_tri_angle = min_angulo
        if min_modelo is not None:
            opciones.min_model_size = min_modelo
    if opciones is None:
        modelos = pycolmap.incremental_mapping(db, dir_imagenes, dir_modelos)
    else:
        modelos = pycolmap.incremental_mapping(db, dir_imagenes, dir_modelos,
                                               options=opciones)
    resumen = []
    for clave, modelo in sorted(modelos.items()):
        ids = sorted(i.name for i in modelo.images.values() if i.has_pose)
        if ids:
            print("modelo", clave, ids[0], ids[-1], len(ids))
            resumen.append((clave, ids[0], ids[-1], len(ids)))
    return resumen


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--video")
    a.add_argument("--imagenes")
    a.add_argument("--trabajo", required=True)
    a.add_argument("--fps", type=float, default=6)
    a.add_argument("--desde", type=float)
    a.add_argument("--hasta", type=float)
    a.add_argument("--ancho", type=int, default=720)
    a.add_argument("--alto", type=int, default=1280)
    a.add_argument("--mascara", action="append", default=[],
                   metavar="X0,Y0,X1,Y1")
    a.add_argument("--max-rasgos", type=int, default=3500)
    a.add_argument("--umbral-pico", type=float)
    a.add_argument("--hilos", type=int)
    a.add_argument("--solape", type=int, default=12)
    a.add_argument("--params-camara", metavar="F,CX,CY,K")
    a.add_argument("--fijar-intrinsecos", action="store_true")
    a.add_argument("--min-inliers", type=int)
    a.add_argument("--min-angulo", type=float)
    a.add_argument("--min-modelo", type=int)
    o = a.parse_args()
    if bool(o.video) == bool(o.imagenes):
        a.error("indica exactamente uno de --video o --imagenes")
    dir_imagenes = o.imagenes or os.path.join(o.trabajo, "im")
    if o.video:
        extraer_cuadros(o.video, dir_imagenes, o.fps, o.desde, o.hasta)
    dir_mascaras = None
    if o.mascara:
        rectangulos = [tuple(int(v) for v in m.split(",")) for m in o.mascara]
        dir_mascaras = os.path.join(o.trabajo, "mk")
        crear_mascaras(dir_imagenes, dir_mascaras, o.ancho, o.alto, rectangulos)
    reconstruir(dir_imagenes, o.trabajo, dir_mascaras, o.max_rasgos,
                o.umbral_pico, o.hilos, o.solape, o.params_camara,
                o.fijar_intrinsecos, o.min_inliers, o.min_angulo, o.min_modelo)


if __name__ == "__main__":
    main()
