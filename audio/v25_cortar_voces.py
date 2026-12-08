#!/usr/bin/env python3
"""Vídeo 25 «¿Dónde fue eso?»: corta las grabaciones completas de ElevenLabs (una por personaje) en un archivo por frase,
   en mitad de las pausas reales (detección de energía; las pausas entre frases coinciden con el reparto por palabras).
   Originales (audio/voces/): original_marta25.mp3 (voz Sofia), original_amiga25.mp3 (Elena), original_vecina25.mp3 (Stela),
   original_narradora25.mp3 (Carolina Ruiz).
   Marta:     1 «¡Ayer fue una pasada!…¡Mira qué bonito!» (escena 1; «¡No cabía ni un alfiler!» se quita, no pega ahí) · 2 «En una tienda del centro…» (3) · 3 «Lo anunciaron…¡Estaba a tope!» (5)
   Amiga:     1 «¡Qué bonito te ha quedado!» (1)
   Vecina:    1 «Perdonad, ¿de qué habláis?…» (2) · 2 «¡Yo no me enteré de nada!…» (4) · 3 «¡Pues no me pierdo el siguiente!» (6)
   Narradora: 1 «Eventos, ofertas y novedades…» (7) · 2 «En la descripción…» y 3 «O comenta canal…» (8) · 4 «Escaparate de Tudela…» (9)
   Sin cambiar la velocidad (la voz NO se acelera). Salida: audio/voces/<quien>25_<n>.mp3 (48 kHz, mono); el sufijo 25 evita
   pisar narradora_1.mp3… de vídeos anteriores. Después: python3 audio/v25_colocar_voces.py"""
import os, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = lambda *p: os.path.join(ROOT, 'audio', 'voces', *p)
# tramos del original que se quitan (inicio, fin): «¡No cabía ni un alfiler!» (5,17–6,74 s), cortado en las pausas
DROP = {'marta25': [(5.10, 7.10)]}
CUTS = {'marta25': [7.10, 10.56], 'amiga25': [], 'vecina25': [3.06, 6.60], 'narradora25': [4.53, 7.01, 9.40]}
def dur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True, check=True).stdout)
def trim(src, a, b):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, '<f4'); n = 320
    r = 20 * np.log10(np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-9)
    on = np.where(r > r.max() - 38)[0]
    return a + max(0, on[0] * 0.02 - 0.05), a + min(b - a, (on[-1] + 1) * 0.02 + 0.12)
for stem, cuts in CUTS.items():
    src = V(f'original_{stem}.mp3'); pts = [0.0] + cuts + [dur(src)]
    for i in range(len(pts) - 1):
        p0, p1 = pts[i], pts[i + 1]
        for d0, d1 in DROP.get(stem, []):
            if p0 <= d0 < p1: p1 = d0          # se queda la parte anterior al tramo quitado
            elif p0 < d1 <= p1 and d0 < p0: p0 = d1
        out = V(f'{stem}_{i + 1}.mp3'); a, b = trim(src, p0, p1)
        af = 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', src, '-af', af, '-ar', '48000', '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '2', out], check=True)
        print(f'{os.path.basename(out):20s} {dur(out):5.2f} s  (original {a:.2f}–{b:.2f} s)')
