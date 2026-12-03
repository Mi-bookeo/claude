#!/usr/bin/env python3
"""Vídeo 24 «La Gran Tómbola de Navidad»: coloca las voces de María (audio/voces/maria24_<n>.mp3, de v24_cortar_voces.py)
   al inicio de cada escena y escribe config24.voz.json (Instagram y TikTok: misma imagen y audio) y config24.story.json.
   config24.json y video24_sin_audio.mp4 no se tocan.
   - Duración real con ffprobe; tramos con voz por energía (para el karaoke y los momentos de la animación).
   - SILENCIOS RECORTADOS (regla fija desde el vídeo 23): cada escena con voz dura lo que su voz + 0,3 s (la voz entra a
     0,08 s del corte); los momentos de la animación se colocan sobre las palabras y acaban antes del corte.
     El hook (escena 0, sin voz) y la tarjeta final (7, fundido de la música) no cambian.
   - Story (1080x1920; nada importante por encima de y=250 ni por debajo de y=1240; subtítulos en y=1250..1550):
     hook, María con el cartel, el escaparate de premios, el lema y el cierre, con la imagen reducida al 82 % (storyFit).
   Uso: python3 audio/v24_colocar_voces.py"""
import os, json, copy, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = json.load(open(os.path.join(ROOT, 'config24.json'))); FPS = base['fps']
cfg = copy.deepcopy(base)
cfg.update({'output': 'tmp/video24_mudo.mp4', 'scenesDir': 'tmp/scenes24_voz', 'stillsDir': 'tmp/stills24_voz', 'timeline': 'timeline24_voz.txt',
            'musicMp3': 'audio/musica24.mp3', 'mixWav': 'mezcla24.wav', 'audioOut': 'tmp/video24_con_audio.mp4', 'ass': 'subtitles24.ass',
            'subtitledOut': 'video24_instagram.mp4', 'tiktokOut': 'video24_tiktok.mp4', 'burnCrf': 23, 'burnPreset': 'slow', 'burnTune': 'animation'})
TEXT = {
    1: '¿Te has enterado? Esta Navidad, comprar en Tudela tiene premio.',
    2: 'El Ayuntamiento de Tudela, junto con la asociación de comerciantes, ha organizado la Gran Tómbola de Navidad.',
    3: 'Será del once de diciembre al cinco de enero, en cincuenta y ocho comercios.',
    4: 'Por cada veinte euros de compra, te dan un boleto de rasca y gana. Rascas y sabes al momento si has ganado.',
    5: 'Y entre los premios, una moto, bicicletas, tecnología y alrededor de cien regalos.',
    6: 'Así que ya no solo apoyas al comercio local: ahora tú también sales ganando.',
    7: 'Esta Navidad, compra en Tudela. Tiene premio.',
}
snap = lambda x: round(round(x * FPS) / FPS, 3)
def dur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True, check=True).stdout)
def segments(p, gap=0.12):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, '<f4'); n = 320
    r = 20 * np.log10(np.sqrt((x[: len(x) // n * n].reshape(-1, n) ** 2).mean(1)) + 1e-9); on = r > r.max() - 34
    segs, a, last = [], None, None
    for i, v in enumerate(on):
        t = i * 0.02
        if v:
            if a is None: a = t
            elif t - last > gap: segs.append([a, last + 0.02]); a = t
            last = t
    if a is not None: segs.append([a, last + 0.02])
    return [[round(a_, 2), round(b_, 2)] for a_, b_ in segs if b_ - a_ > 0.04]
def voice(n, start):
    p = os.path.join(ROOT, 'audio', 'voces', f'maria24_{n}.mp3'); d = dur(p)
    return {'file': os.path.relpath(p, ROOT), 'who': 'maria', 'start': round(start, 2), 'duration': round(d, 3), 'text': TEXT[n],
            'segments': [[round(start + a, 2), round(start + b, 2)] for a, b in segments(p)]}
end = lambda v: v['start'] + v['duration']
def word_t(v, prefix):
    """momento (aprox.) en que empieza lo que sigue a 'prefix' (el tiempo con voz se reparte por letras)"""
    assert v['text'].startswith(prefix), prefix
    segs = v['segments']; tot = sum(b - a for a, b in segs); x = tot * len(prefix) / len(v['text'])
    for a, b in segs:
        if x <= b - a: return round(a + x, 2)
        x -= b - a
    return segs[-1][1]
S = {s['id']: s for s in cfg['scenes']}
changed = []
TAIL, LEAD = 0.3, 0.08
def setv(i, vs, tail=TAIL):
    sc = S[i]; sc['voices'] = vs; need = snap(max(end(v) for v in vs) + tail)
    if abs(need - sc['duration']) > 1e-6: sc['duration'] = need; changed.append(i)
r2 = lambda x: round(x, 2)
# 1) María presenta el cartel: el cartel cae mientras dice «comprar en Tudela tiene premio»; la organización con «El Ayuntamiento»
v1 = voice(1, LEAD); v2 = voice(2, end(v1) + 0.12); setv(1, [v1, v2])
S[1]['cues'].update({'up': 0.5, 'drop': r2(word_t(v1, '¿Te has enterado? Esta Navidad, ') - 0.2), 'org': r2(v2['start'] + 0.05)})
S[1]['cues']['land'] = r2(S[1]['cues']['drop'] + 0.75); S[1]['cues']['point'] = r2(S[1]['cues']['land'] + 0.7)
S[1]['still'] = r2(S[1]['cues']['org'] + 1.5)
# 2) fechas y 58 comercios, sobre las palabras
v = voice(3, LEAD); setv(2, [v])
S[2]['cues'].update({'f1': r2(word_t(v, 'Será ') - 0.1), 'f2': r2(word_t(v, 'Será del once de diciembre ') - 0.1), 'seal': r2(word_t(v, 'Será del once de diciembre al cinco de enero, en ') - 0.1)})
S[2]['still'] = r2(S[2]['duration'] - 0.5)
# 3) rasca y gana
v = voice(4, LEAD); setv(3, [v])
tb = word_t(v, 'Por cada veinte euros de compra, te dan un ')
tr = word_t(v, 'Por cada veinte euros de compra, te dan un boleto de rasca y gana. ')
ts = word_t(v, 'Por cada veinte euros de compra, te dan un boleto de rasca y gana. Rascas y sabes al momento ')
S[3]['cues'].update({'count': [0.2, 1.1], 'print': [0.2, 1.1], 'boleto': 1.2, 'ticket': r2(tb - 0.15), 'hasta': r2(tb + 0.6),
                     'scratch': [r2(tr - 0.1), r2(ts - 0.15)], 'premio': r2(ts - 0.1), 'text': [r2(tr), r2(ts)]})
S[3]['still'] = r2(S[3]['duration'] - 0.4)
# 4) escaparate de premios: cada premio con su palabra; los regalos con «cien regalos»
v = voice(5, LEAD); setv(4, [v])
P5 = 'Y entre los premios, '
S[4]['cues'].update({'l1': 0.12, 'moto': r2(word_t(v, P5) - 0.05), 'bikes': [r2(word_t(v, P5 + 'una moto, ') - 0.05), r2(word_t(v, P5 + 'una moto, ') + 0.2)],
                     'tablet': r2(word_t(v, P5 + 'una moto, bicicletas, ') - 0.05), 'l2': r2(word_t(v, P5 + 'una moto, bicicletas, tecnología ') - 0.1),
                     'small': r2(word_t(v, P5 + 'una moto, bicicletas, tecnología y ') - 0.05), 'gifts': r2(word_t(v, P5 + 'una moto, bicicletas, tecnología y ') - 0.2),
                     'every': 0.07})
S[4]['cues']['shine'] = r2(S[4]['duration'] - 1.0)
S[4]['still'] = r2(S[4]['duration'] - 0.3)
# 5) María cierra: se señala con «ahora tú también» … (primero se señala, luego el escaparate)
v = voice(6, LEAD); setv(5, [v])
ta = word_t(v, 'Así que ya no solo apoyas al comercio local: ')
S[5]['cues'].update({'self': [0.2, r2(ta - 0.25)], 'show': r2(ta - 0.05), 'l1': r2(ta - 0.1), 'l2': r2(word_t(v, 'Así que ya no solo apoyas al comercio local: ahora tú también ') - 0.1), 'stars': r2(ta + 0.2)})
S[5]['still'] = r2(S[5]['duration'] - 0.2)
# 6) lema
v = voice(7, LEAD); setv(6, [v])
S[6]['cues'].update({'l1': 0.1, 'l2': r2(word_t(v, 'Esta Navidad, ') - 0.1), 'l3': r2(word_t(v, 'Esta Navidad, compra en Tudela. ') - 0.1)})
S[6]['still'] = r2(S[6]['duration'] - 0.5)
cfg['_render'] = sorted(set(changed))
cfg['_ayuda_voz'] = 'Generado por audio/v24_colocar_voces.py a partir de config24.json (no editar a mano).'
json.dump(cfg, open(os.path.join(ROOT, 'config24.voz.json'), 'w'), ensure_ascii=False, indent=2)
# ---------- Story ----------
st = copy.deepcopy(cfg)
st.update({'story': True, 'storyFit': [0.82, 505], 'title': 'Story · La Gran Tómbola de Navidad', 'output': 'tmp/story24_mudo.mp4', 'scenesDir': 'tmp/story24_scenes',
           'stillsDir': 'tmp/story24_stills', 'timeline': 'tmp/story24_timeline.txt', 'mixWav': 'mezcla24_story.wav',
           'audioOut': 'tmp/story24_con_audio.mp4', 'ass': 'subtitles24_story.ass', 'subtitledOut': 'video24_story.mp4'})
keep = [0, 1, 4, 6, 7]
st['scenes'] = [copy.deepcopy(S[i]) for i in keep]
st['_render'] = keep
json.dump(st, open(os.path.join(ROOT, 'config24.story.json'), 'w'), ensure_ascii=False, indent=2)
for name, c in (('instagram / tiktok', cfg), ('story', st)):
    fr = 0
    print(f'--- {name}')
    for sc in c['scenes']:
        t0 = fr / FPS
        for v in sc.get('voices', []): print(f"escena {sc['id']}  {os.path.basename(v['file']):16s} {v['duration']:5.2f} s  {t0 + v['start']:6.2f} → {t0 + end(v):6.2f}  (escena {sc['duration']} s)")
        if not sc.get('voices'): print(f"escena {sc['id']}  sin voz  (escena {sc['duration']} s)")
        fr += round(sc['duration'] * FPS)
    print(f"TOTAL {fr / FPS:.2f} s")
for i in range(1, 7): print(i, S[i]['cues'])
