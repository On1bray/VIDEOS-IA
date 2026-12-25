import argparse
import base64
import json
import os
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = "https://api.elevenlabs.io/v1"


def pedir(ruta, cuerpo=None, campos=None, archivo=None):
    cabeceras = {}
    clave = os.environ.get("ELEVENLABS_API_KEY")
    if clave:
        cabeceras["xi-api-key"] = clave
    if campos is not None:
        limite = "----videosia" + str(int(time.time() * 1000))
        partes = []
        for nombre, valor in campos.items():
            partes.append(f"--{limite}\r\nContent-Disposition: form-data; "
                          f"name=\"{nombre}\"\r\n\r\n{valor}\r\n".encode())
        if archivo:
            nombre_campo, ruta_archivo = archivo
            partes.append(
                f"--{limite}\r\nContent-Disposition: form-data; "
                f"name=\"{nombre_campo}\"; "
                f"filename=\"{os.path.basename(ruta_archivo)}\"\r\n"
                f"Content-Type: audio/mpeg\r\n\r\n".encode()
                + open(ruta_archivo, "rb").read() + b"\r\n")
        partes.append(f"--{limite}--\r\n".encode())
        datos = b"".join(partes)
        cabeceras["Content-Type"] = f"multipart/form-data; boundary={limite}"
    else:
        datos = json.dumps(cuerpo).encode()
        cabeceras["Content-Type"] = "application/json"
    peticion = urllib.request.Request(BASE + ruta, data=datos,
                                      headers=cabeceras, method="POST")
    try:
        with urllib.request.urlopen(peticion) as respuesta:
            return json.loads(respuesta.read())
    except urllib.error.HTTPError as e:
        try:
            return json.loads(e.read())
        except Exception:
            return {"error": str(e)}


def sintetizar(perfil, texto, direccion=None, anterior=None, reemplazos=None):
    for busca, cambia in (reemplazos or {}).items():
        texto = texto.replace(busca, cambia)
    modelo = perfil.get("modelo", "eleven_multilingual_v2")
    enviado = f"[{direccion}] {texto}" if direccion else texto
    cuerpo = {"text": enviado, "model_id": modelo}
    ajustes = {}
    if "estabilidad" in perfil:
        ajustes["stability"] = perfil["estabilidad"]
    if modelo != "eleven_v3":
        ajustes.setdefault("similarity_boost", perfil.get("similitud", .8))
        if "estilo" in perfil:
            ajustes["style"] = perfil["estilo"]
        if "velocidad" in perfil:
            ajustes["speed"] = perfil["velocidad"]
    if ajustes:
        cuerpo["voice_settings"] = ajustes
    if "semilla" in perfil:
        cuerpo["seed"] = perfil["semilla"]
    if anterior:
        cuerpo["previous_text"] = anterior
    formato = perfil.get("formato", "mp3_44100_128")
    return pedir(f"/text-to-speech/{perfil['voz']}/with-timestamps"
                 f"?output_format={formato}", cuerpo), bool(direccion)


def guardar(respuesta, ruta_base, con_direccion):
    alineacion = respuesta["alignment"]
    c = alineacion["characters"]
    a = alineacion["character_start_times_seconds"]
    b = alineacion["character_end_times_seconds"]
    if con_direccion:
        k = "".join(c).index("]") + 2
        c, a, b = c[k:], a[k:], b[k:]
    open(ruta_base + ".mp3", "wb").write(base64.b64decode(
        respuesta["audio_base64"]))
    json.dump({"c": c, "a": a, "b": b}, open(ruta_base + ".json", "w"),
              ensure_ascii=False)
    return b[-1] if b else 0.0


def palabras(ruta_json):
    datos = json.load(open(ruta_json))
    salida = []
    actual = None
    for ch, s, e in zip(datos["c"], datos["a"], datos["b"]):
        if ch == " ":
            actual = None
            continue
        if actual is None:
            actual = {"t": "", "a": s, "b": e}
            salida.append(actual)
        actual["t"] += ch
        actual["b"] = e
    return salida


def verificar(ruta_base, idioma="es", modelo="scribe_v1"):
    datos = json.load(open(ruta_base + ".json"))
    r = pedir("/speech-to-text",
              campos={"model_id": modelo, "language_code": idioma},
              archivo=("file", ruta_base + ".mp3"))
    ws = [w for w in r.get("words", []) if w.get("type") == "word"]
    if not ws:
        return f"{ruta_base} sin transcripcion: {json.dumps(r)[:200]}"
    return (f"{ruta_base} {datos['a'][0]:.2f}-{datos['b'][-1]:.2f} "
            f"oido {ws[0]['start']:.2f}-{ws[-1]['end']:.2f} | {r.get('text', '')}")


def procesar(perfiles, lineas, dir_salida, reemplazos=None, hilos=4,
             reintentos=4, forzar=False, encadenar=False, solo=None):
    os.makedirs(dir_salida, exist_ok=True)
    trabajos = []
    for i, linea in enumerate(lineas):
        nombre = linea.get("archivo") or f"{i:02d}-{linea['perfil']}"
        trabajos.append((i, nombre, linea))
    if solo:
        trabajos = [t for t in trabajos if t[1] in solo or str(t[0]) in solo]

    def uno(trabajo):
        i, nombre, linea = trabajo
        ruta_base = os.path.join(dir_salida, nombre)
        if os.path.exists(ruta_base + ".mp3") and not forzar:
            return nombre, None
        anterior = None
        if encadenar and i:
            anterior = lineas[i - 1]["texto"]
        respuesta = {}
        for intento in range(reintentos):
            respuesta, con_direccion = sintetizar(
                perfiles[linea["perfil"]], linea["texto"],
                linea.get("direccion"), anterior, reemplazos)
            if "audio_base64" in respuesta:
                break
            time.sleep(2)
        if "audio_base64" not in respuesta:
            print(nombre, json.dumps(respuesta)[:200])
            return nombre, None
        return nombre, guardar(respuesta, ruta_base, con_direccion)

    with ThreadPoolExecutor(hilos) as pool:
        resultados = list(pool.map(uno, trabajos))
    total = 0.0
    for i, nombre, linea in trabajos:
        ruta_json = os.path.join(dir_salida, nombre + ".json")
        if os.path.exists(ruta_json):
            duracion = json.load(open(ruta_json))["b"][-1]
            total += duracion + linea.get("pausa", 0)
            print(i, nombre, round(duracion, 2))
    print("total", round(total, 1),
          "letras", sum(len(l["texto"]) for l in lineas))
    return resultados


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--perfiles", required=True)
    a.add_argument("--guion", required=True)
    a.add_argument("--salida", default="voces")
    a.add_argument("--reemplazos")
    a.add_argument("--hilos", type=int, default=4)
    a.add_argument("--reintentos", type=int, default=4)
    a.add_argument("--forzar", action="store_true")
    a.add_argument("--encadenar", action="store_true")
    a.add_argument("--solo")
    a.add_argument("--verificar", action="store_true")
    a.add_argument("--idioma", default="es")
    a.add_argument("--palabras")
    o = a.parse_args()
    perfiles = json.load(open(o.perfiles))
    lineas = json.load(open(o.guion))
    reemplazos = json.load(open(o.reemplazos)) if o.reemplazos else None
    solo = set(o.solo.split(",")) if o.solo else None
    procesar(perfiles, lineas, o.salida, reemplazos, o.hilos, o.reintentos,
             o.forzar, o.encadenar, solo)
    if o.palabras:
        destino = os.path.join(o.salida, o.palabras + ".json")
        json.dump(palabras(destino), open(
            os.path.join(o.salida, o.palabras + "-palabras.json"), "w"),
            ensure_ascii=False)
    if o.verificar:
        nombres = sorted(f[:-5] for f in os.listdir(o.salida)
                         if f.endswith(".json") and "-palabras" not in f)
        with ThreadPoolExecutor(o.hilos) as pool:
            for linea in pool.map(
                    lambda n: verificar(os.path.join(o.salida, n), o.idioma),
                    nombres):
                print(linea)


if __name__ == "__main__":
    main()
