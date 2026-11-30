#!/usr/bin/env python3
"""Sonido de la story «¿Y después de poner una oferta?» (story.json), sin recodificar la imagen.
  CONFIG=story.json node render.js all && python3 audio/make_story_audio.py
Voces ya grabadas (audio/voces/, cortadas por cortar_voces.py):
  narradora_3 «Y ahora solo falta que entre gente.»                     -> escena 101, con «¿Esperar a que lleguen?»
  mari_1      «¡Publicado!»                                             -> escena 102, al pulsar «Publicar»
  narradora_7 «Escaparate de Tudela lleva tus ofertas y novedades…»      -> escena 103
  narradora_8 «Si tienes un negocio en Tudela, escríbenos y te informamos.» -> escena 104
Efectos sintetizados (básicos) o audio/sfx/<nombre>.wav; música audio/musica.mp3 si existe (~17 dB bajo la voz)."""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_audio as M
import numpy as np
from make_audio import add, S, SR, norm, adsr

ROOT, A = M.ROOT, M.A
cfg = json.load(open(os.path.join(ROOT, 'story.json')))
FPS = cfg['fps']; SC = {s['id']: s for s in cfg['scenes']}
st, en, fr = {}, {}, 0
for s in cfg['scenes']:
    n = round(s['duration'] * FPS); st[s['id']] = fr / FPS; en[s['id']] = (fr + n) / FPS; fr += n
TOTAL = fr / FPS; N = int(round(TOTAL * SR))
T = lambda sc, t: st[sc] + t
press = T(102, SC[102]['swap'] + 2.05 - SC[102]['from'])

fx = np.zeros(N)
d = en[101] - st[101]
add(fx, S('tictac', lambda: M.tictac(d)), st[101], 0.35)
add(fx, S('golpeteo', lambda: M.finger_taps(d)), st[101], 0.3)
add(fx, S('pop_suave', lambda: M.pop(600, 1000, 0.07)), T(101, 0.25), 0.2)
add(fx, S('pop', lambda: M.pop(380, 1000, 0.1)), T(101, SC[101]['swap']), 0.35)
add(fx, S('whoosh', lambda: M.whoosh(0.4)), T(102, 0.0), 0.45)
for k in range(3): add(fx, S('pop_suave', lambda: M.pop(500 + 150 * k, 1000 + 150 * k, 0.07)), T(102, 0.05 + 0.18 * k), 0.3)
add(fx, S('whoosh', lambda: M.whoosh(0.35)), T(102, SC[102]['swap']), 0.25)
add(fx, S('pop', lambda: M.pop(380, 1100, 0.12)), press - 0.02, 0.6)
add(fx, S('ding', lambda: M.ding(1568, 1.2)), press + 0.05, 0.5)
d = en[103] - st[103]
add(fx, S('murmullo_calle', lambda: M.murmur(d)) * adsr(d, 0.05, 0.05), st[103], 0.2)
add(fx, S('vibracion', lambda: M.vibes(0.65)), T(103, 0.55), 0.3)
add(fx, S('notificaciones', M.many_dings), T(103, 0.55), 0.55)
add(fx, S('whoosh', lambda: M.whoosh(0.4)), T(104, 0.55), 0.2)
add(fx, S('pop', lambda: M.pop(380, 1000, 0.1)), T(104, 1.12), 0.5)
cut = SC[104]['cut']
add(fx, S('whoosh', lambda: M.whoosh(0.6)), T(104, cut - 0.45), 0.55)
add(fx, S('pop_suave', lambda: M.pop(380, 1000, 0.1)), T(104, cut + 0.02), 0.2)

VO = [('narradora_3', T(101, SC[101]['swap'] + 0.1)), ('mari_1', press + 0.08), ('narradora_7', T(103, 0.12)), ('narradora_8', T(104, 0.12))]
vo = np.zeros(N)
for stem, t0 in VO:
    p = M.find_voice(stem)
    if not p: sys.exit(f'falta audio/voces/{stem}')
    x = M.read_any(p); nz = np.where(np.abs(x) > 0.01)[0]; x = x[max(0, nz[0] - 240): nz[-1] + 2400]
    add(vo, x, t0); print(f'  {stem:12s} {t0:6.2f} -> {t0 + len(x) / SR:6.2f} s')
v_db = M.rms_db(vo[np.abs(vo) > 0.02])
mix = vo + fx * 10 ** ((v_db - 12 - M.rms_db(fx[np.abs(fx) > 1e-4])) / 20)
mp = os.path.join(A, 'musica.mp3')
if os.path.exists(mp):
    m = M.read_any(mp); m = np.tile(m, int(np.ceil(N / len(m))))[:N]
    lv = {101: -10, 102: 0, 103: 2, 104: 1}; g = np.zeros(N)
    for sc, db in lv.items(): g[int(st[sc] * SR):int(en[sc] * SR)] = 10 ** (db / 20)
    g = np.convolve(g, np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same'); m = m * g
    m[-SR:] *= np.linspace(1, 0, SR)
    mix += m * 10 ** ((v_db - 17 - M.rms_db(m[np.abs(m) > 1e-4])) / 20)
    print('música: audio/musica.mp3')
else: print('música: no hay audio/musica.mp3 -> sin música')
mix *= min(1, 0.89 / np.max(np.abs(mix)))
wav = os.path.join(ROOT, 'story', 'mezcla_story.wav'); M.write_wav(wav, mix)
video = os.path.join(ROOT, cfg['output']); out = video.replace('.mp4', '_con_audio.mp4'); tmp = out.replace('.mp4', '.partial.mp4')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', video, '-i', wav, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11,aresample=48000',
                '-c:a', 'aac', '-b:a', '192k', '-t', f'{TOTAL:.3f}', '-movflags', '+faststart', tmp], check=True)
os.replace(tmp, out); print('->', os.path.relpath(out, ROOT))
