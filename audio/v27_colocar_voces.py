#!/usr/bin/env python3
"""Vídeo 27 «¡Feliz Navidad!»: coloca las dos frases de María y escribe config27.voz.json (config27.json no se toca).
   Entrada: audio/voces/maria27_1.mp3 y maria27_2.mp3, o una sola grabación audio/voces/original_maria27.mp3 que se corta
   en la pausa más larga (sin acelerar nada).
     1 «Esperamos que se cumplan todos vuestros deseos.»  -> escena 0 (primer plano; entra cuando María ya sube la bola)
     2 «Desde Escaparate de Tudela os deseamos feliz Navidad.» -> escena 1 (la estrella y «¡FELIZ NAVIDAD!» salen con «feliz»)
   Silencios recortados: la escena 0 dura su voz + 0,3 s; la 1 deja ~1,6 s al final para el fundido de la música.
   Después: node render27.js all con CONFIG=config27.voz.json, python3 audio/v27_audio.py, python3 audio/v27_subtitulos.py --burn"""
import os, json, copy, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = lambda *p: os.path.join(ROOT, 'audio', 'voces', *p)
base = json.load(open(os.path.join(ROOT, 'config27.json'))); FPS = base['fps']
TEXT = {1: base['voces']['maria27_1'], 2: base['voces']['maria27_2']}
def dur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True, check=True).stdout)
def rms(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, '<f4'); n = 320
    return 20 * np.log10(np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-9)
def segments(p, gap=0.12):
    r = rms(p); on = r > r.max() - 34; segs, a, last = [], None, None
    for i, v in enumerate(on):
        t = i * 0.02
        if v:
            if a is None: a = t
            elif t - last > gap: segs.append([a, last + 0.02]); a = t
            last = t
    if a is not None: segs.append([a, last + 0.02])
    return [[round(a_, 2), round(b_, 2)] for a_, b_ in segs if b_ - a_ > 0.04]
# una sola grabación -> dos frases, cortadas en la pausa más larga
if not os.path.exists(V('maria27_1.mp3')) and os.path.exists(V('original_maria27.mp3')):
    src = V('original_maria27.mp3'); sg = segments(src, 0.2)
    k = max(range(len(sg) - 1), key=lambda i: sg[i + 1][0] - sg[i][1]); cut = (sg[k][1] + sg[k + 1][0]) / 2
    for n, (a, b) in ((1, (max(0, sg[0][0] - 0.05), cut)), (2, (sg[k + 1][0] - 0.05, sg[-1][1] + 0.12))):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', src, '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse',
                        '-ar', '48000', '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '2', V(f'maria27_{n}.mp3')], check=True)
        print(f'maria27_{n}.mp3 ← original {a:.2f}–{b:.2f} s')
snap = lambda x: round(round(x * FPS) / FPS, 3)
r2 = lambda x: round(x, 2)
def voice(n, start):
    p = V(f'maria27_{n}.mp3'); d = dur(p)
    return {'file': os.path.relpath(p, ROOT), 'who': 'maria', 'start': round(start, 2), 'duration': round(d, 3), 'text': TEXT[n],
            'segments': [[round(start + a, 2), round(start + b, 2)] for a, b in segments(p)]}
end = lambda v: v['start'] + v['duration']
def word_t(v, prefix):
    assert v['text'].startswith(prefix), prefix
    segs = v['segments']; tot = sum(b - a for a, b in segs); x = tot * len(prefix) / len(v['text'])
    for a, b in segs:
        if x <= b - a: return round(a + x, 2)
        x -= b - a
    return segs[-1][1]
cfg = copy.deepcopy(base)
cfg.update({'output': 'tmp/video27_mudo.mp4', 'scenesDir': 'tmp/scenes27_voz', 'stillsDir': 'tmp/stills27_voz', 'timeline': 'timeline27_voz.txt',
            'musicMp3': 'audio/musica24.mp3', 'mixWav': 'mezcla27.wav', 'audioOut': 'tmp/video27_con_audio.mp4', 'ass': 'subtitles27.ass',
            'subtitledOut': 'video27_feliz_navidad.mp4', 'burnCrf': 23, 'burnPreset': 'slow', 'burnTune': 'animation'})
S = {s['id']: s for s in cfg['scenes']}
# 0) la frase entra cuando María ya sube la bola; la escena dura la voz + 0,3 s (la bola se cuelga antes del final)
v = voice(1, 0.45); S[0]['voices'] = [v]; S[0]['talk'] = v['segments']; S[0]['duration'] = snap(max(end(v) + 0.3, 2.4))
# 1) la cámara se abre mientras empieza la frase; luces hasta «feliz», estrella y texto con «feliz Navidad»
v = voice(2, 0.5); S[1]['voices'] = [v]; S[1]['talk'] = v['segments']
tf = word_t(v, 'Desde Escaparate de Tudela os deseamos ')
S[1]['cues'].update({'pull': [0, 1.2], 'lights': [0.7, r2(tf - 0.15)], 'star': r2(tf - 0.1), 'feliz': r2(tf)})
S[1]['duration'] = snap(max(end(v), tf + 0.6) + 1.6); S[1]['still'] = r2(tf + 1.0)
cfg['_ayuda_voz'] = 'Generado por audio/v27_colocar_voces.py a partir de config27.json (no editar a mano).'
json.dump(cfg, open(os.path.join(ROOT, 'config27.voz.json'), 'w'), ensure_ascii=False, indent=2)
fr = 0
for sc in cfg['scenes']:
    for v in sc['voices']: print(f"escena {sc['id']}  {os.path.basename(v['file'])}  {v['duration']:.2f} s  {fr / FPS + v['start']:.2f} → {fr / FPS + end(v):.2f}  (escena {sc['duration']} s)")
    fr += round(sc['duration'] * FPS)
print(f'TOTAL {fr / FPS:.2f} s', S[1]['cues'])
