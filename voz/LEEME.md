# Voz local sin créditos
Motor: Chatterbox Multilingual (Resemble AI, MIT). Alineado de palabras: faster-whisper. Corre en CPU.

    uv venv -p 3.11 venv && uv pip install -p venv/bin/python chatterbox-tts faster-whisper "setuptools<81"
    venv/bin/python voz/clonar.py episodios/yunior --ref mi_voz.wav --tmp /tmp/voz
    venv/bin/python voz/clonar.py episodios/yunior --tmp /tmp/voz --unir

Los modelos se descargan de huggingface.co la primera vez. Referencia: 10–15 s limpios, sin música, de tu voz o de alguien que te dio permiso. Las grabaciones no se suben al repositorio.
