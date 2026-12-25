---
name: videos-ia
description: Crear videos verticales 1080x1920 dibujados por código desde un guion en JSON, con personajes, fondos, subtítulos, voz y audio. Úsala cuando pidan hacer, renderizar o ajustar un video con este repo, o usar sus módulos de SVG, 3D, seguimiento, intro, medición, voz o efectos.
---

# VIDEOS-IA

Todo se dibuja por código. No hay escenas guardadas ni personajes de un video anterior: cada video entra por un guion en JSON y por parámetros, y sale un mp4.

Antes de tocar nada, lee el `README.md` del repo. Ahí están los requisitos y los comandos. Esta skill es el orden de trabajo.

## Lo básico

Requisitos: Node 18 o más, ffmpeg y ffprobe en el PATH, Python 3.10 o más.

```bash
npm install
npx playwright install chromium
pip install numpy scipy Pillow
```

La voz y los módulos opcionales se instalan solo si se van a usar. No instales todo por si acaso.

## Crear un video

Cada video vive en su propia carpeta, fuera del repo, con `episodio.json` (el guion) y `tiempos.json` (cuándo suena cada palabra).

```json
{
  "protagonista": "perfil1",
  "escenas": [
    {
      "texto": "Hola, esto se dibuja solo",
      "fondo": "azul",
      "pers": [{ "quien": "perfil1", "pose": "saludo", "habla": true }],
      "objs": [{ "t": "etiqueta", "txt": "Hola", "en": "Hola" }]
    }
  ]
}
```

Cosas que hay que saber del guion:

- En `texto`, una palabra entre asteriscos sale resaltada en el subtítulo.
- `quien` elige un perfil de `motor/personajes.js`. Si el aspecto no encaja, pasa `aspecto` directo en la escena: piel, pelo, color de pelo, barba, traje.
- En `objs`, `en` dice en qué palabra entra el objeto. También acepta segundos desde que empieza la escena.
- Los fondos salen de `motor/fondos.js`, los objetos de `motor/escenas.js` y la ropa de `plantillas/vestuario.json`. Revisa esos archivos antes de inventar un nombre: si el fondo, la pose o el objeto no existe, el render no lo va a adivinar.

Sin voz todavía, genera tiempos de prueba y renderiza para ver cómo queda:

```bash
python3 motor/tiempos.py mi-video
node motor/render.js mi-video --tiempos tiempos_prueba.json --salida video.mp4
```

Con voz de referencia:

```bash
python3 voz/clonar.py mi-video --ref mi-voz.wav --tmp /tmp/voz
python3 voz/clonar.py mi-video --ref mi-voz.wav --tmp /tmp/voz --unir
```

Eso necesita torch, chatterbox-tts y faster-whisper instalados.

Mezcla de voz, efectos y música, y render final con audio:

```bash
node motor/render.js mi-video --solo-sonidos
python3 audio/sonido.py mi-video --voz mi-video/voz.wav --salida audio.wav
node motor/render.js mi-video --audio audio.wav --salida video.mp4
```

Opciones útiles del render: `--fps`, `--procesos`, `--desde` y `--hasta` para renderizar solo un tramo, `--fotos escenas` para sacar una imagen por escena y revisar sin esperar el video entero, `--tmp` para la carpeta temporal.

Para revisar un video ya hecho:

```bash
python3 herramientas/analizar.py video.mp4 --salida revision
```

Deja duración, cortes y una hoja de contactos en esa carpeta.

## Los demás módulos

Úsalos solo si el pedido los necesita. Cada uno entra por parámetros, ninguno trae contenido de un video anterior.

- `svg/` dibuja personas en SVG con poses, IK de brazos y piernas, manos, caras y visemas. `svg/index.html` acepta los valores por la URL, por ejemplo `?piel=%23b0713f&ropa=%233a7bd5&gafas=1&camina=1`.
- `tresd/` es la base Three.js 0.188.0: materiales, pase de tinta, figuras, robot, estudio y texturas por parámetros. En el navegador necesita el importmap que trae el README. `tresd/geometria.py` y `tresd/materiales.py` generan mallas SDF y escenas de Blender desde configuración.
- `seguimiento/` convierte detecciones de un video fuente en datos de movimiento y los redibuja como pegatina o títere.

```bash
python3 seguimiento/datos.py --config config.json --salida datos.json
node seguimiento/revisa.js --dir . --desde 1 --hasta 300 --ancho 1080 --alto 1920
```

- `intro/` genera una intro procedural. Texto, colores, efectos, duración y semilla van por parámetros.

```bash
python3 intro/intro.py --texto TEXTO --subtexto EJEMPLO --duracion 7.5 --fps 30 --ancho 1920 --alto 1080 --salida intro.mp4
```

- `medicion/` reconstruye cámara y trayectoria 3D desde video: SfM con COLMAP, alineación, PnP y exportación. Necesita pycolmap y scikit-image.
- `voz/tts.py` genera voces con perfiles y guion en JSON. La clave va en la variable `ELEVENLABS_API_KEY`, nunca escrita en el repo ni en el guion.
- `audio/efectos.py` trae efectos y música por estilos. `python3 audio/efectos.py --lista` muestra lo que hay.

## Reglas de trabajo

- El video nuevo se crea con guion y parámetros nuevos. No copies escenas, nombres ni datos de un video anterior, y no dejes esos nombres en el código.
- Las carpetas de cada video van fuera del repo. Al repo solo entra código genérico.
- Si falta una fuente, el render usa la del sistema. Si pones archivos en `motor/fuentes/` con el nombre `figtree-latin-<peso>-normal.woff2`, los usa. Un logo en `marca/logo.png` sale en la esquina.
- Antes de decir que quedó listo, comprueba que el mp4 existe y míralo: duración con ffprobe y una imagen por escena con `--fotos escenas`. Si algo no se pudo probar, dilo tal cual.
- La ruta completa de COLMAP y las llamadas de red del TTS dependen de herramientas y clave que puede que no estén. No prometas ese resultado sin haberlo corrido.
