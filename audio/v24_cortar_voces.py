#!/usr/bin/env python3
"""Vídeo 24 «La Gran Tómbola de Navidad»: corta la grabación completa de María (ElevenLabs, audio/voces/original_maria24.mp3)
   en 7 archivos, uno por frase, en mitad de las pausas reales (detección de energía):
   1 «¿Te has enterado? Esta Navidad…» 2 «El Ayuntamiento de Tudela…» (escena 1) · 3 «Será del once de diciembre…» (2) ·
   4 «Por cada veinte euros…» (3) · 5 «Y entre los premios…» (4) · 6 «Así que ya no solo apoyas…» (5) · 7 «Esta Navidad, compra en Tudela…» (6)
   Sin cambiar la velocidad (la voz NO se acelera). Salida: audio/voces/maria24_1…7.mp3 (48 kHz, mono).
   Prefijo «maria24_» para no pisar maria_1.mp3… de vídeos anteriores. Después: python3 audio/v24_colocar_voces.py"""
import os, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = lambda *p: os.path.join(ROOT, 'audio', 'voces', *p)
SRC, STEM = V('original_maria24.mp3'), 'maria24'
CUTS = [4.07, 10.38, 15.88, 23.66, 28.32, 33.71]   # 33,71: pausa real entre «sales ganando.» y «Esta Navidad» (la de 31,8 s es la de «comercio local:»)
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
