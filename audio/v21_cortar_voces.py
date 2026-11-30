#!/usr/bin/env python3
"""Vídeo 21 «Publicar con la voz»: corta la grabación completa de María (ElevenLabs, audio/voces/original_maria21.mp3)
   en 13 archivos, uno por voz, en mitad de las pausas (detección de energía + recuento de sílabas del guion: ≈6,2 sílabas/s):
   1 «Estás en plena faena…» 2 «Pararte a escribirla…» (escena 1) · 3 «Por eso… publicar con tu voz.» (2) ·
   4 «Tocas el botón y hablas…» 5 «Por ejemplo: hoy tartas de queso…» (3) · 6 «Y la inteligencia artificial…» (4) ·
   7 «Ves la vista previa… Nunca se publica sola.» (5) · 8 «Y si quieres, pones un icono…» (6) ·
   9 «Ahora lo haces todo con tu voz…» 10 «Y para que lo pruebes… qué mejorar.» (7) ·
   11 «Si tienes un comercio…» 12 «O comenta alta…» (8) · 13 «Escaparate de Tudela. Publica con tu voz.» (9)
   Velocidad: +8 % (TEMPO) con rubberband, que conserva el tono y los formantes (no suena robótica).
   Salida: audio/voces/maria21_1…13.mp3 (48 kHz, mono). Prefijo «maria21_» para no pisar maria_1…7 del vídeo 17.
   Después: python3 audio/v21_colocar_voces.py"""
import os, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = lambda *p: os.path.join(ROOT, 'audio', 'voces', *p)
SRC, STEM, TEMPO = V('original_maria21.mp3'), 'maria21', 1.08
CUTS = [4.33, 7.42, 12.78, 15.70, 23.68, 33.96, 40.02, 45.43, 50.93, 60.21, 63.88, 65.95]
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
    af = f'rubberband=tempo={TEMPO}:pitch=1:formant=preserved:pitchq=quality:transients=smooth,afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', SRC, '-af', af, '-ar', '48000', '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '2', out], check=True)
    print(f'{os.path.basename(out):16s} {dur(out):5.2f} s  (original {a:.2f}–{b:.2f} s, {b - a:.2f} s)')
