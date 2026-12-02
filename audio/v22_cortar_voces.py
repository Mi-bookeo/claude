#!/usr/bin/env python3
"""Vídeo 22 «8 de cada 10»: corta la grabación completa de la narradora (ElevenLabs, audio/voces/original_narradora22.mp3)
   en 10 archivos, uno por frase, en mitad de las pausas reales (detección de energía; pausas de 0,24–0,42 s):
   1 «En Navarra, más de ocho de cada diez…» (escena 1) · 2 «Entre los de cuarenta y seis…» (2) · 3 «Pero hay un detalle…» (3) ·
   4 «Quieren comprar en tu tienda…» (4) · 5 «Si tu oferta solo está en el escaparate…» (5) · 6 «Con Escaparate de Tudela…» (6) ·
   7 «Y puedes probarlo gratis…» (7) · 8 «Si tienes un comercio…» 9 «O comenta alta…» (8) · 10 «Escaparate de Tudela. Tus ofertas…» (9)
   Sin cambiar la velocidad (la voz NO se acelera). Salida: audio/voces/narradora22_1…10.mp3 (48 kHz, mono).
   Prefijo «narradora22_» para no pisar narradora_1.mp3 de vídeos anteriores. Después: python3 audio/v22_colocar_voces.py"""
import os, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = lambda *p: os.path.join(ROOT, 'audio', 'voces', *p)
SRC, STEM = V('original_narradora22.mp3'), 'narradora22'
CUTS = [7.81, 15.51, 21.36, 24.99, 28.33, 34.42, 37.29, 41.09, 43.19]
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
