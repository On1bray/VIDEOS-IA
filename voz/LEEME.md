# Voz local sin créditos
Motor: Chatterbox Multilingual (Resemble AI, MIT). Alineado de palabras: faster-whisper. Corre en CPU.

    uv venv -p 3.11 venv && uv pip install -p venv/bin/python chatterbox-tts faster-whisper "setuptools<81"
    venv/bin/python voz/clonar.py episodios/yunior --ref mi_voz.wav --tmp /tmp/voz
    venv/bin/python voz/clonar.py episodios/yunior --tmp /tmp/voz --unir

Los modelos se descargan de huggingface.co la primera vez. Referencia: 10–15 s limpios, sin música, de tu voz o de alguien que te dio permiso. Las grabaciones no se suben al repositorio.

## Sacar la referencia de un video (con permiso del dueño)
    uv pip install -p venv/bin/python demucs
    venv/bin/python -m demucs --two-stems vocals -n htdemucs -o /tmp/dem audio.wav      # quita música y efectos
    # corta ~11 s con energía, sin risas ni otras voces, quita pausas largas y normaliza a -20 LUFS, mono 24 kHz
Al unir, las frases marcadas REVISAR se repiten con `--solo N --semilla 100`.
Voz del narrador de la plantilla sticker-dominicano: la de la referencia; el usuario indicó el 2026-12-22 que su dueño, amigo suyo, le dio permiso.
