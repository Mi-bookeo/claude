#!/usr/bin/env python3
"""Vídeo 22 «8 de cada 10»: coloca las voces de la narradora (audio/voces/narradora22_<n>.mp3, de v22_cortar_voces.py)
   al inicio de cada escena y escribe config22.voz.json (Instagram y TikTok: misma imagen y audio) y config22.story.json.
   config22.json y video22_sin_audio.mp4 no se tocan.
   - Duración real con ffprobe; tramos con voz por energía (para el karaoke y los momentos de la animación).
   - Si una voz no cabe en su escena, la escena se alarga y se renderizan solo esa escena y la siguiente.
   - Además se renderizan la escena 4 (persona de espaldas en lugar de la silueta) y las escenas cuyos momentos se
     recolocan con la voz (2: la barra de «menores de 30» al decirlo; 3: el donut con «siete de cada diez»;
     8: el enlace con «en la descripción» y el botón con «comenta alta»).
   - Story (1080x1920; nada importante por encima de y=250 ni por debajo de y=1240; subtítulos en y=1250..1550):
     hook, dato de Navarra, «Pruébalo gratis» y cierre, con la imagen reducida al 82 % (storyFit).
   Uso: python3 audio/v22_colocar_voces.py"""
import os, json, copy, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = json.load(open(os.path.join(ROOT, 'config22.json'))); FPS = base['fps']
cfg = copy.deepcopy(base)
cfg.update({'output': 'tmp/video22_mudo.mp4', 'scenesDir': 'tmp/scenes22_voz', 'stillsDir': 'tmp/stills22_voz', 'timeline': 'timeline22_voz.txt',
            'musicMp3': 'audio/musica22.mp3', 'mixWav': 'mezcla22.wav', 'audioOut': 'tmp/video22_con_audio.mp4', 'ass': 'subtitles22.ass',
            'subtitledOut': 'video22_instagram.mp4', 'tiktokOut': 'video22_tiktok.mp4', 'burnCrf': 23, 'burnPreset': 'slow', 'burnTune': 'animation'})
TEXT = {
    1: 'En Navarra, más de ocho de cada diez personas prefieren comprar en el comercio de su localidad antes que por internet, a igualdad de precio.',
    2: 'Entre los de cuarenta y seis a sesenta y cinco años, son el noventa y cuatro por ciento. Y entre los menores de treinta, el sesenta y uno.',
    3: 'Pero hay un detalle: en España, siete de cada diez investigan en internet antes de comprar.',
    4: 'Quieren comprar en tu tienda… pero antes miran el móvil.',
    5: 'Si tu oferta solo está en el escaparate, no la ven.',
    6: 'Con Escaparate de Tudela, tus ofertas, novedades y eventos llegan directos al móvil de tus clientes.',
    7: 'Y puedes probarlo gratis hasta el treinta y uno de enero.',
    8: 'Si tienes un comercio, en la descripción tienes el enlace al formulario.',
    9: 'O comenta alta y te lo enviamos.',
    10: 'Escaparate de Tudela. Tus ofertas, donde ellos miran.',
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
    p = os.path.join(ROOT, 'audio', 'voces', f'narradora22_{n}.mp3'); d = dur(p)
    return {'file': os.path.relpath(p, ROOT), 'who': 'narradora', 'start': round(start, 2), 'duration': round(d, 3), 'text': TEXT[n],
            'segments': [[round(start + a, 2), round(start + b, 2)] for a, b in segments(p)]}
end = lambda v: v['start'] + v['duration']
def word_t(v, prefix):
    """momento (aprox.) en que empieza lo que sigue a 'prefix' (el tiempo con voz se reparte por letras)"""
    segs = v['segments']; tot = sum(b - a for a, b in segs); x = tot * len(prefix) / len(v['text'])
    for a, b in segs:
        if x <= b - a: return round(a + x, 2)
        x -= b - a
    return segs[-1][1]
S = {s['id']: s for s in cfg['scenes']}
changed = []
def setv(i, vs, tail=0.4):
    sc = S[i]; sc['voices'] = vs; need = max(end(v) for v in vs) + tail
    if need > sc['duration'] + 1e-6: sc['duration'] = snap(need); changed.append(i)

# 0) hook sin voz
v1 = voice(1, 0.15); setv(1, [v1])
v2 = voice(2, 0.15); setv(2, [v2])
S[2]['cues']['bar2'] = round(word_t(v2, 'Entre los de cuarenta y seis a sesenta y cinco años, son el noventa y cuatro por ciento. ') - 0.1, 2)
S[2]['still'] = round(S[2]['duration'] - 1.0, 2)
v3 = voice(3, 0.15); setv(3, [v3])
S[3]['cues']['donut'] = round(word_t(v3, 'Pero hay un detalle: en España, ') - 0.05, 2)
S[3]['cues']['icons'] = round(S[3]['cues']['donut'] - 0.2, 2)
S[3]['cues']['eu'] = round(S[3]['cues']['donut'] + 2.0, 2)
v4 = voice(4, 0.15); setv(4, [v4])
S[4]['cues']['t2'] = round(word_t(v4, 'Quieren comprar en tu tienda… ') - 0.1, 2); S[4]['cues']['lupa'] = round(S[4]['cues']['t2'] + 0.25, 2)
S[4]['name'] = S[4]['name'].replace('silueta genérica de espaldas', 'persona de espaldas (melena castaña, chaqueta verde, bolso cruzado; sin cara)')
setv(5, [voice(5, 0.15)])
setv(6, [voice(6, 0.15)])
setv(7, [voice(7, 0.15)])
v8 = voice(8, 0.1); v9 = voice(9, end(v8) + 0.25); setv(8, [v8, v9], tail=0.8)
S[8]['cues'].update({'board': 0.1, 'flash': 0.1, 'link': round(word_t(v8, 'Si tienes un comercio, ') - 0.1, 2), 'btn': round(word_t(v9, 'O ') - 0.05, 2)})
S[8]['still'] = round(S[8]['cues']['btn'] + 1.0, 2)
S[8]['name'] = 'CTA: fondo rojo; «¿TIENES UN COMERCIO?», «Enlace al formulario en la descripción» y, al decir «comenta alta», el botón blanco «COMENTA: ALTA»; entrada con rebote y destello'
setv(9, [voice(10, 0.1)], tail=0.6)
render = sorted(set(changed + [i + 1 for i in changed if i + 1 in S] + [2, 3, 4, 8]))
cfg['_render'] = render
cfg['_ayuda_voz'] = 'Generado por audio/v22_colocar_voces.py a partir de config22.json (no editar a mano). _render = escenas que cambian respecto a scenes22/.'
json.dump(cfg, open(os.path.join(ROOT, 'config22.voz.json'), 'w'), ensure_ascii=False, indent=2)
# ---------- Story: hook, dato de Navarra, «Pruébalo gratis» y cierre ----------
st = copy.deepcopy(cfg)
st.update({'story': True, 'storyFit': [0.82, 505], 'title': 'Story · 8 de cada 10', 'output': 'tmp/story22_mudo.mp4', 'scenesDir': 'tmp/story22_scenes',
           'stillsDir': 'tmp/story22_stills', 'timeline': 'tmp/story22_timeline.txt', 'mixWav': 'mezcla22_story.wav',
           'audioOut': 'tmp/story22_con_audio.mp4', 'ass': 'subtitles22_story.ass', 'subtitledOut': 'video22_story.mp4'})
keep = [0, 1, 7, 9]
st['scenes'] = [copy.deepcopy(S[i]) for i in keep]
s7 = [x for x in st['scenes'] if x['id'] == 7][0]; s7['duration'] = snap(end(s7['voices'][0]) + 0.6); s7['still'] = 1.6
st['_render'] = keep
json.dump(st, open(os.path.join(ROOT, 'config22.story.json'), 'w'), ensure_ascii=False, indent=2)
for name, c in (('instagram / tiktok', cfg), ('story', st)):
    fr = 0
    print(f'--- {name}')
    for sc in c['scenes']:
        t0 = fr / FPS
        for v in sc.get('voices', []): print(f"escena {sc['id']}  {os.path.basename(v['file']):18s} {v['duration']:5.2f} s  {t0 + v['start']:6.2f} → {t0 + end(v):6.2f}  (escena {sc['duration']} s)")
        fr += round(sc['duration'] * FPS)
    print(f"TOTAL {fr / FPS:.2f} s · renderizar: {c['_render']}")
