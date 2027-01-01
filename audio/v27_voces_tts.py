#!/usr/bin/env python3
"""Vídeo 27 «¿Tu oferta se borra con la lluvia?»: genera las voces con un modelo de voz ABIERTO que corre en local
   (Kokoro-82M en ONNX, licencia Apache 2.0; paquete `kokoro-onnx`), sin servicios externos de pago.
   Dos voces distintas para que se note que son personas diferentes:
     - ROSA (dueña de la tienda): voz femenina española «ef_dora».
     - NARRADOR: voz masculina española «em_alex».
   Si el usuario prefiere voces de ElevenLabs, basta con dejar en audio/voces/ los MP3 con el mismo nombre
   (v27_<clave>.mp3) y volver a ejecutar audio/v27_colocar_voces.py: todo lo demás se recoloca solo.
   Modelo (no se sube al repo, ~350 MB): pip install kokoro-onnx soundfile y descargar
     https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
     https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
   en la carpeta que indique la variable KOKORO_DIR.
   Uso: KOKORO_DIR=/ruta python3 audio/v27_voces_tts.py"""
import os, json, subprocess, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KD = os.environ.get('KOKORO_DIR', '.')
VOZ = {'rosa': ('ef_dora', 1.0), 'narrador': ('em_alex', 1.05)}
# clave -> (quién, texto leído por la voz). El texto de los subtítulos está en audio/v27_colocar_voces.py.
LINES = json.load(open(os.path.join(ROOT, 'audio', 'v27_guion.json')))
k = Kokoro(os.path.join(KD, 'kokoro-v1.0.onnx'), os.path.join(KD, 'voices-v1.0.bin'))
out = os.path.join(ROOT, 'audio', 'voces'); os.makedirs(out, exist_ok=True)
for key, L in LINES.items():
    voice, speed = VOZ[L['who']]
    a, sr = k.create(L['tts'], voice=voice, speed=speed, lang='es')
    # recorta silencios del principio y del final (deja 40 ms)
    e = np.abs(a) > 0.01; i0 = max(0, int(np.argmax(e)) - int(0.04 * sr)); i1 = min(len(a), len(a) - int(np.argmax(e[::-1])) + int(0.06 * sr))
    a = a[i0:i1]
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tf: sf.write(tf.name, a, sr)
    dst = os.path.join(out, f'v27_{key}.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tf.name, '-ar', '48000', '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '2', dst], check=True)
    os.unlink(tf.name)
    print(f'{key:4s} {L["who"]:9s} {len(a) / sr:5.2f} s  {L["tts"]}')
