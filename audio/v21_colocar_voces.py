#!/usr/bin/env python3
"""Vídeo 21 «Publicar con la voz»: coloca las voces de María (audio/voces/maria21_<n>.mp3, ya a +8 % con
   v21_cortar_voces.py) al inicio de cada escena y escribe config21.voz.json (Instagram), config21.tiktok.json (TikTok,
   sin «comenta») y config21.story.json (story). config21.json y video21_sin_audio.mp4 no se tocan.
   - Duración real con ffprobe; tramos con voz por energía (para el karaoke).
   - Si las frases no caben en su escena, la escena se alarga y se renderizan solo esa escena y la siguiente
     (además de la escena 8, que en Instagram lleva «Comenta / ALTA» en grande y en TikTok va sin «comenta»).
   - Escena 7: el corte al cartel «GRATIS» llega con «Y para que lo pruebes…»; el segundo texto con «Más fácil…».
   - Escena 8 (orden de CLAUDE.md): enlace al formulario, después el botón y, al decir «comenta alta», solo
     «Comenta / ALTA» en grande hasta el corte al cierre.
   Uso: python3 audio/v21_colocar_voces.py"""
import os, json, copy, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = json.load(open(os.path.join(ROOT, 'config21.json'))); FPS = base['fps']
cfg = copy.deepcopy(base)
cfg.update({'output': 'tmp/video21_mudo.mp4', 'scenesDir': 'tmp/scenes21_voz', 'stillsDir': 'tmp/stills21_voz', 'timeline': 'timeline21_voz.txt',
            'musicMp3': 'audio/musica.mp3', 'mixWav': 'mezcla21.wav', 'audioOut': 'tmp/video21_con_audio.mp4', 'srt': 'subtitles21.srt',
            'subtitledOut': 'video21_instagram.mp4', 'tiktokOut': 'video21_tiktok.mp4', 'burnCrf': 23, 'burnPreset': 'slow', 'burnTune': 'animation'})
TEXT = {
    1: 'Estás en plena faena, con las manos ocupadas, y se te ocurre una oferta.',
    2: 'Pararte a escribirla es lo último que te apetece.',
    3: 'Por eso, en Escaparate de Tudela hemos añadido una novedad: publicar con tu voz.',
    4: 'Tocas el botón y hablas, con total normalidad.',
    5: 'Por ejemplo: hoy tartas de queso a doce euros en vez de diecisiete, hasta las ocho de la tarde, quedan diez, y usa mi foto de portada.',
    6: 'Y la inteligencia artificial rellena todo sola: el título, la descripción bien redactada, los precios, las unidades, la hora… e incluso pone tu foto de portada.',
    7: 'Ves la vista previa, añades más fotos si quieres y pulsas publicar. Nunca se publica sola.',
    8: 'Y si quieres, pones un icono en la pantalla de inicio de tu móvil: dos toques y ya estás dictando.',
    9: 'Ahora lo haces todo con tu voz y solo pulsas publicar. Más fácil que escribir un WhatsApp.',
    10: 'Y para que lo pruebes, es gratis durante toda la Navidad y las rebajas, hasta el treinta y uno de enero. Porque tu opinión nos importa: pruébalo y cuéntanos qué mejorar.',
    11: 'Si tienes un comercio, en la descripción tienes el enlace al formulario.',
    12: 'O comenta alta y te lo enviamos.',
    13: 'Escaparate de Tudela. Publica con tu voz.',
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
    p = os.path.join(ROOT, 'audio', 'voces', f'maria21_{n}.mp3'); d = dur(p)
    return {'file': os.path.relpath(p, ROOT), 'who': 'maria', 'start': round(start, 2), 'duration': round(d, 3), 'text': TEXT[n],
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
    sc['talk'] = [[s_[0], s_[1]] for v in vs for s_ in v['segments']]   # boca de María (solo en escenas que se renderizan)

# 0) hook sin voz
v1 = voice(1, 0.15); v2 = voice(2, end(v1) + 0.25); setv(1, [v1, v2])
setv(2, [voice(3, 0.15)])
v4 = voice(4, 0.15); v5 = voice(5, end(v4) + 0.25); setv(3, [v4, v5])
setv(4, [voice(6, 0.15)])
setv(5, [voice(7, 0.15)])
setv(6, [voice(8, 0.15)])
# 7) pantalla dividida con la frase 9; corte seco al cartel «GRATIS» con la frase 10
v9 = voice(9, 0.15); v10 = voice(10, end(v9) + 0.3); setv(7, [v9, v10])
cut = round(v10['start'] - 0.1, 2)
S[7]['shots'] = {'split': [0, cut], 'gratis': [cut, S[7]['duration']]}
S[7]['cues'].update({'t1': 0.2, 'check': 0.9, 't2': round(word_t(v9, 'Ahora lo haces todo con tu voz y solo pulsas publicar. ') - 0.1, 2),
                     'top': 0.1, 'board': round(word_t(v10, 'Y para que lo pruebes, ') - cut - 0.05, 2),
                     'sub': round(word_t(v10, 'Y para que lo pruebes, es gratis durante toda la Navidad y las rebajas, hasta el treinta y uno de enero. ') - cut - 0.05, 2)})
S[7]['still'] = round(S[7]['duration'] - 0.6, 2)
# 8) CTA: enlace al formulario, botón y «Comenta / ALTA» en grande
v11 = voice(11, 0.1); v12 = voice(12, end(v11) + 0.25); setv(8, [v11, v12], tail=0.8)
c8 = S[8]['cues']; c8.update({'board': 0.1, 'flash': 0.1, 'link': round(word_t(v11, 'Si tienes un comercio, ') - 0.1, 2),
                              'btn': round(end(v11) - 0.6, 2), 'com': round(word_t(v12, 'O ') - 0.05, 2)})
S[8]['still'] = round(c8['com'] + 0.8, 2)
S[8]['name'] = 'CTA: fondo rojo; «¿TIENES UN COMERCIO?», «Enlace al formulario en la descripción», botón «COMENTA: ALTA»; al decir «comenta alta» queda solo «Comenta / ALTA» en grande'
# 9) cierre
setv(9, [voice(13, 0.1)], tail=0.6)
cfg['textos'].update({'s8f': 'Comenta', 's8g': 'ALTA'})
render = sorted(set(changed + [i + 1 for i in changed if i + 1 in S] + [8] + [1, 2, 3]))   # 1-3: María habla en pantalla (boca)
cfg['_render'] = render
cfg['_ayuda_voz'] = 'Generado por audio/v21_colocar_voces.py a partir de config21.json (no editar a mano). _render = escenas que cambian respecto a scenes21/.'
json.dump(cfg, open(os.path.join(ROOT, 'config21.voz.json'), 'w'), ensure_ascii=False, indent=2)
# ---------- TikTok: sin «O comenta alta y te lo enviamos» (ni voz, ni subtítulo, ni botón, ni palabra en grande) ----------
tk = copy.deepcopy(cfg)
tk.update({'variant': 'tiktok', 'output': 'tmp/video21_tiktok_mudo.mp4', 'scenesDir': 'tmp/scenes21_tiktok', 'stillsDir': 'tmp/stills21_tiktok',
           'timeline': 'tmp/timeline21_tiktok.txt', 'mixWav': 'mezcla21_tiktok.wav', 'audioOut': 'tmp/video21_tiktok_con_audio.mp4',
           'srt': 'subtitles21_tiktok.srt', 'subtitledOut': 'video21_tiktok.mp4', 'tiktokOut': 'video21_tiktok.mp4'})
t8 = [x for x in tk['scenes'] if x['id'] == 8][0]
t8['voices'] = [copy.deepcopy(v11)]; t8['talk'] = []; t8['cues'] = {'board': 0.1, 'flash': 0.1, 'link': c8['link']}
t8['duration'] = snap(end(v11) + 0.6); t8['still'] = round(c8['link'] + 1.2, 2)
t8['name'] = 'CTA (TikTok, sin «comenta»): fondo rojo; «¿TIENES UN COMERCIO?» y «Enlace al formulario en la descripción»'
tk['_render'] = [8]
json.dump(tk, open(os.path.join(ROOT, 'config21.tiktok.json'), 'w'), ensure_ascii=False, indent=2)
# ---------- Story (vertical 9:16): hook, la novedad, «GRATIS HASTA EL 31 DE ENERO» y cierre ----------
st = copy.deepcopy(cfg)
st.update({'story': True, 'title': 'Story · Publicar con la voz', 'output': 'tmp/story21_mudo.mp4', 'scenesDir': 'tmp/story21_scenes',
           'stillsDir': 'tmp/story21_stills', 'timeline': 'tmp/story21_timeline.txt', 'mixWav': 'mezcla21_story.wav',
           'audioOut': 'tmp/story21_con_audio.mp4', 'srt': 'subtitles21_story.srt', 'subtitledOut': 'video21_story.mp4'})
keep = {0: None, 2: None, 7: None, 9: None}
st['scenes'] = [copy.deepcopy(S[i]) for i in keep]
s7 = [x for x in st['scenes'] if x['id'] == 7][0]
v10s = voice(10, 0.15); s7['voices'] = [v10s]; s7['talk'] = [[a, b] for a, b in v10s['segments']]
s7['duration'] = snap(end(v10s) + 0.4); s7['shots'] = {'gratis': [0, s7['duration']]}
s7['cues'].update({'top': 0.1, 'board': round(word_t(v10s, 'Y para que lo pruebes, ') - 0.05, 2),
                   'sub': round(word_t(v10s, 'Y para que lo pruebes, es gratis durante toda la Navidad y las rebajas, hasta el treinta y uno de enero. ') - 0.05, 2)})
s7['still'] = round(s7['duration'] - 0.6, 2); s7['name'] = 'STORY: «PRUEBA TODAS LAS VENTAJAS» y «GRATIS HASTA EL 31 DE ENERO», María sonriendo'
st['_render'] = list(keep)
json.dump(st, open(os.path.join(ROOT, 'config21.story.json'), 'w'), ensure_ascii=False, indent=2)
for name, c in (('instagram', cfg), ('tiktok', tk), ('story', st)):
    fr = 0
    print(f'--- {name}')
    for sc in c['scenes']:
        t0 = fr / FPS
        for v in sc.get('voices', []): print(f"escena {sc['id']}  {os.path.basename(v['file']):16s} {v['duration']:5.2f} s  {t0 + v['start']:6.2f} → {t0 + end(v):6.2f}")
        fr += round(sc['duration'] * FPS)
    print(f"TOTAL {fr / FPS:.2f} s · escenas " + ' '.join(f"{s['id']}:{s['duration']}" for s in c['scenes']) + f" · renderizar: {c['_render']}")
