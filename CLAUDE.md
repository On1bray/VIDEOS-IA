# VIDEOS-IA: fábrica de videos animados con plantillas que aprenden

Responde al usuario en español. Lee primero `plantillas/sticker-dominicano/plantilla.md` (reglas fijas incluidas) y `plantillas/vestuario.json`.

## Cuando el usuario envíe un video de referencia
1. `python3 herramientas/analizar.py video.mp4 --salida <carpeta temporal>` (cortes, ritmo, hojas de fotogramas); mira las hojas.
2. ¿Encaja en una plantilla existente? Añade lo nuevo (golpes, objetos, fondos, prendas). Si no, crea `plantillas/<nombre>/plantilla.md`.
3. Apunta lo aprendido en `plantillas/APRENDIZAJE.md`. No guardes en el repositorio el video original.
4. Guion, personajes y marca propios. La voz de referencia tiene que ser del usuario o tener permiso de su dueño.

## Crear un episodio
- `episodios/<nombre>/episodio.py` escribe `episodio.json`. `*palabra*` = palabra clave; `en: "palabra"` = aparece al decirla (`palabra#2` = segunda vez).
- Vista previa sin voz: `python3 motor/tiempos_prueba.py episodios/X && node motor/render.js episodios/X --tiempos tiempos_prueba.json --fotos escenas --tmp /tmp/f`
- Voz: `voz/clonar.py` (genera, luego `--unir`). Ver `voz/LEEME.md`.
- `node motor/render.js episodios/X --solo-sonidos 1`, `python3 audio/sonido.py episodios/X --voz episodios/X/voz.wav --salida mezcla.wav`, `node motor/render.js episodios/X --audio mezcla.wav --salida video.mp4`

## Piezas
- `motor/personajes.js`: reparto, trajes, poses, accesorios, cosas en la mano. `motor/fondos.js`: 18 fondos. `motor/escenas.js`: objetos, subtítulos, cámara, pantalla partida.
- Revisa siempre las fotos de todas las escenas antes de renderizar: etiquetas fuera de la cara, objetos dentro del cuadro.
