# VIDEOS-IA

Motor para armar videos verticales 1080x1920 desde un guion en JSON: personajes, fondos y objetos se dibujan por código en canvas, cuadro a cuadro, y se unen con ffmpeg. La voz y la mezcla de audio van aparte, también por código.

## Requisitos

- Node 18 o más
- ffmpeg y ffprobe en el PATH
- Python 3.10 o más, con numpy y scipy para el audio
- Para la voz: torch, chatterbox-tts y faster-whisper
- Opcional según módulo: Pillow, scikit-image, pycolmap, Blender y cuenta de ElevenLabs

## Instalación

```bash
npm install
npx playwright install chromium
pip install numpy scipy Pillow
```

Los módulos opcionales se instalan solo si se usan:

```bash
pip install scikit-image pycolmap
```

La voz es opcional. Si la vas a usar:

```bash
pip install torch chatterbox-tts faster-whisper
```

## Uso

Cada video vive en su propia carpeta, fuera del repo, con dos archivos:

- `episodio.json`: el guion
- `tiempos.json`: cuándo suena cada palabra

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

En `texto`, una palabra entre asteriscos sale resaltada en el subtítulo. En `pers`, `quien` elige un perfil de `motor/personajes.js` y `aspecto` permite pasar el aspecto directo: piel, pelo, color de pelo, barba, traje. En `objs`, `en` dice en qué palabra entra el objeto; también acepta segundos desde que empieza la escena. Los fondos salen de `motor/fondos.js`, los objetos de `motor/escenas.js` y la ropa de `plantillas/vestuario.json`.

Si todavía no tienes voz, genera tiempos de prueba desde el texto:

```bash
python3 motor/tiempos.py mi-video
node motor/render.js mi-video --tiempos tiempos_prueba.json --salida video.mp4
```

Con voz de referencia, genera la narración y los tiempos reales:

```bash
python3 voz/clonar.py mi-video --ref mi-voz.wav --tmp /tmp/voz
python3 voz/clonar.py mi-video --ref mi-voz.wav --tmp /tmp/voz --unir
```

Mezcla voz, efectos y música:

```bash
node motor/render.js mi-video --solo-sonidos
python3 audio/sonido.py mi-video --voz mi-video/voz.wav --salida audio.wav
node motor/render.js mi-video --audio audio.wav --salida video.mp4
```

Opciones del render: `--fps`, `--procesos`, `--desde`, `--hasta`, `--fotos escenas` para sacar una imagen por escena y `--tmp` para la carpeta temporal.

Para revisar un video ya hecho:

```bash
python3 herramientas/analizar.py video.mp4 --salida revision
```

Deja la duración, los cortes y una hoja de contactos en esa carpeta.

## Módulos

`svg/` dibuja personas en SVG con poses, IK de brazos y piernas, manos, caras y visemas. Todo entra por parámetros: estilo, colores, posición de manos, tiempo y línea de tiempo de habla. `svg/index.html` acepta esos valores por la URL, por ejemplo `?piel=%23b0713f&ropa=%233a7bd5&gafas=1&camina=1`.

`tresd/` trae la base Three.js 0.188.0 con materiales físicos y toon, pase de tinta, figuras, robot, estudio y texturas procedurales por parámetros. En el navegador hace falta un importmap:

```json
{"imports":{"three":"./node_modules/three/build/three.module.js","three/addons/":"./node_modules/three/examples/jsm/"}}
```

`tresd/geometria.py` y `tresd/materiales.py` generan mallas SDF y escenas de Blender desde configuración: formas, materiales, cabeza, torso, piernas, muebles, luces y animación por claves. Sin Blender quedan las partes SDF, de animación y de composición.

`seguimiento/` convierte detecciones de un video fuente en datos de movimiento y los redibuja como figura pegatina o títere. La configuración va en JSON, con modo `pistas` o `anclas`:

```bash
python3 seguimiento/datos.py --config config.json --salida datos.json
node seguimiento/revisa.js --dir . --desde 1 --hasta 300 --ancho 1080 --alto 1920
```

En la página se cargan `seguimiento/lib.js`, `seguimiento/pegatina.js`, `seguimiento/titere.js` y `seguimiento/toma.js`, y se llama `Seguimiento.inicia(...)` con datos, fondos, tomas, colores y efectos. Después, `Seguimiento.cuadro(n)` dibuja el fotograma y `Seguimiento.revisa(n)` devuelve su estado.

`animacion2d/` anima personajes 2D articulados en canvas: easing con curvas Bézier, poses por claves, IK de dos huesos, manos con dedos, cara con visemas, inercia de pelo y ciclo de caminata. Cada video va en su carpeta con `escenas.json` (`{"guiones": ["modelos.js", "escenas.js"], "fps": 30, "duracion": 10}`); los guiones definen `window.VIDEO.cuadro(g, t)` y usan `N2` (núcleo) y `PJ` (personajes):

```bash
node animacion2d/render.js mi-video --fotos 0.5,2,4 --escala .4
node animacion2d/render.js mi-video --audio audio.wav --salida video.mp4
```

`intro/` genera una intro procedural con texto, colores, efectos, duración y semilla por parámetros:

```bash
python3 intro/intro.py --texto TEXTO --subtexto EJEMPLO --duracion 7.5 --fps 30 --ancho 1920 --alto 1080 --salida intro.mp4
python3 intro/intro.py --texto TEXTO --fotogramas 0,30,60,90 --salida-png contacto.png
```

`medicion/` reconstruye cámara y trayectoria 3D desde video: SfM con COLMAP, alineación a puntos conocidos, PnP y exportación de trayectoria.

```bash
python3 medicion/sfm.py --video v.mp4 --trabajo trabajo --fps 6
python3 medicion/alinear.py --reconstruccion trabajo/sp/0 --puntos puntos.json --fps-muestreo 6 --suelo --salida sim.npz
python3 medicion/pnp.py --puntos3d puntos3d.json --observaciones obs.json --focal 1066 --centro 360,640 --salida pnp.json
python3 medicion/camara.py --reconstruccion trabajo/sp/0 --sim sim.npz --cuadros 2069 --focal 1066.3 --ancho 1280 --salida camara.json
```

`voz/tts.py` genera voces con perfiles y guion en JSON. La clave va en la variable `ELEVENLABS_API_KEY`, nunca en el repo:

```bash
python3 voz/tts.py --perfiles perfiles.json --guion guion.json --salida voces --verificar
```

`audio/efectos.py` añade efectos, música por estilos y utilidades de mezcla sobre `audio/sonido.py`:

```bash
python3 audio/efectos.py --lista
python3 audio/efectos.py bocina bocina.wav
python3 audio/efectos.py musica musica.wav --duracion 8 --estilo bachata --bpm 112
```

## Estructura

- `motor/`: personajes, fondos, escenas y render
- `animacion2d/`: esqueleto 2D, easing, manos, visemas y render por cuadros; `luces.js` da volumen, oclusión, piel translúcida, luz de borde, tinta, reflejo, niebla, resplandor y tono
- `svg/`: personas SVG con poses e IK
- `tresd/`: escena 3D, figuras, texturas, geometría y materiales
- `seguimiento/`: datos de movimiento, títere, pegatinas y revisión
- `intro/`: intro procedural
- `medicion/`: SfM, alineación, PnP y trayectoria de cámara
- `audio/`: efectos, música y mezcla
- `voz/`: narración, TTS y tiempos por palabra
- `herramientas/`: revisión de videos
- `plantillas/`: ropa y accesorios por palabra

Si pones archivos de fuente en `motor/fuentes/` con el nombre `figtree-latin-<peso>-normal.woff2`, el render los usa; si no, usa la fuente del sistema. Un logo en `marca/logo.png` sale en la esquina.

## Licencia

MIT. Ver `LICENSE`.
