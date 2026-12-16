#!/usr/bin/env python3
"""Vídeo 26 «Toc, toc… ¿tienes un comercio?»: corta la grabación completa de la narradora (ElevenLabs, audio/voces/original_narradora26.mp3)
   en 7 archivos, uno por frase, en mitad de las pausas reales (detección de energía):
   1 «Oye… ¿tienes un comercio…?» (escena 0) · 2 «Seguro que tienes ofertas…» (1) · 3 «Con Escaparate de Tudela…» (2) ·
   4 «Y puedes probarlo…» (3) · 5 «Si quieres empezar ya…» y 6 «O si prefieres…» (4) · 7 «Escaparate de Tudela…» (5)
   Sin cambiar la velocidad (la voz NO se acelera). Salida: audio/voces/narradora26_1…7.mp3 (48 kHz, mono).
   Después: python3 audio/v26_colocar_voces.py"""
import os, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = lambda *p: os.path.join(ROOT, 'audio', 'voces', *p)
SRC, STEM = V('original_narradora26.mp3'), 'narradora26'
CUTS = [3.92, 11.76, 20.18, 23.64, 26.38, 30.58]   # centro de las pausas reales entre frases
def dur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True, check=True).stdout)
def trim(src, a, b):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, '<f4'); n = 320
    r = 20 * np.log10(np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-9)
    on = np.where(r > r.max() - 38)[0]
    return a + max(0, on[0] * 0.02 - 0.05), a + min(b - a, (on[-1] + 1) * 0.02 + 0.12)
pts = [0.0] + CUTS + [dur(SRC)]
for i in range(len(pts) - 1):
    out = V(f'{STEM}_{i + 1}.mp3'); a, b = trim(SRC, pts[i], pts[i + 1])
    af = 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', SRC, '-af', af, '-ar', '48000', '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '2', out], check=True)
    print(f'{os.path.basename(out):18s} {dur(out):5.2f} s  (original {a:.2f}–{b:.2f} s)')
