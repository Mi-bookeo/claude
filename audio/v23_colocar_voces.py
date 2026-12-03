#!/usr/bin/env python3
"""Vídeo 23 «Se acabó comprar a ciegas»: coloca las voces de la narradora (audio/voces/narradora23_<n>.mp3, de v23_cortar_voces.py)
   al inicio de cada escena y escribe config23.voz.json (Instagram y TikTok: misma imagen y audio) y config23.story.json.
   config23.json y video23_sin_audio.mp4 no se tocan.
   - Duración real con ffprobe; tramos con voz por energía (para el karaoke y los momentos de la animación).
   - SILENCIOS RECORTADOS (regla fija desde el vídeo 23): cada escena con voz dura lo que su voz + 0,3 s (la voz entra a
     0,08 s del corte), alargando o acortando la escena; sin colas de silencio, el reel va seguido. Los momentos de la
     animación se adelantan para que todo ocurra antes del corte. La escena 0 (hook sin voz) no cambia.
   - Escena 8: el enlace aparece con «en la descripción» y, al decir «comenta alta», todo lo de arriba desaparece y queda
     solo «Comenta / ALTA» en grande hasta el corte a la tarjeta final (regla fija del CLAUDE.md) -> se renderiza la 8.
   - Story (1080x1920; nada importante por encima de y=250 ni por debajo de y=1240; subtítulos en y=1250..1550):
     hook, el 97 %, «Pruébalo gratis» y cierre, con la imagen reducida al 82 % (storyFit).
   Uso: python3 audio/v23_colocar_voces.py"""
import os, json, copy, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = json.load(open(os.path.join(ROOT, 'config23.json'))); FPS = base['fps']
cfg = copy.deepcopy(base)
cfg.update({'output': 'tmp/video23_mudo.mp4', 'scenesDir': 'tmp/scenes23_voz', 'stillsDir': 'tmp/stills23_voz', 'timeline': 'timeline23_voz.txt',
            'musicMp3': 'audio/musica23.mp3', 'mixWav': 'mezcla23.wav', 'audioOut': 'tmp/video23_con_audio.mp4', 'ass': 'subtitles.ass',
            'subtitledOut': 'video23_instagram.mp4', 'tiktokOut': 'video23_tiktok.mp4', 'burnCrf': 23, 'burnPreset': 'slow', 'burnTune': 'animation'})
TEXT = {
    1: 'La gente ya no sale a ver qué encuentra. Sale a tiro hecho.',
    2: 'Para el noventa y siete por ciento de los españoles, las promociones son clave a la hora de decidir qué comprar.',
    3: 'Y el cuarenta y tres por ciento planifica sus compras mirando canales digitales.',
    4: 'En electrónica, por ejemplo, el noventa y uno por ciento busca información antes de comprar.',
    5: 'Si en Tudela nadie ve tu oferta en el móvil, ni siquiera saben que la tienes.',
    6: 'Con Escaparate de Tudela, tu escaparate llega al móvil de tus vecinos. Y cuando salgan de casa, será para comprarte a ti.',
    7: 'Pruébalo gratis hasta el treinta y uno de enero.',
    8: 'Si tienes un comercio, en la descripción tienes el enlace al formulario.',
    9: 'O comenta alta y te lo enviamos.',
    10: 'Escaparate de Tudela. Tu escaparate, en su móvil. Su compra, en tu tienda.',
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
    p = os.path.join(ROOT, 'audio', 'voces', f'narradora23_{n}.mp3'); d = dur(p)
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
TAIL, LEAD = 0.3, 0.08
def setv(i, vs, tail=TAIL):
    """duración = fin de la voz + tail (se recorta el silencio del final, o se alarga si la voz no cabe)"""
    sc = S[i]; sc['voices'] = vs; need = snap(max(end(v) for v in vs) + tail)
    if abs(need - sc['duration']) > 1e-6: sc['duration'] = need; changed.append(i)

# 0) hook sin voz
for i in range(1, 8): setv(i, [voice(i, LEAD)])
# animaciones adelantadas para que acaben antes del corte
S[1]['cues'].update({'walk': [0.3, round(S[1]['duration'] - 0.75, 2)], 'enter': round(S[1]['duration'] - 0.75, 2), 't2': 1.4})
S[3]['cues'].update({'checks': [1.6, 2.2, 2.8, 3.4]})
S[5]['cues'].update({'empty': 0.8, 'card': 1.3, 'check': 1.8, 'walkL': [0.4, round(S[5]['duration'] - 0.2, 2)], 'walkR': [0.4, 2.9], 'enter': 2.9})
S[6]['cues'].update({'lines': 2.3, 'turn': 3.9, 'lit': 4.9})
v8 = voice(8, LEAD); v9 = voice(9, end(v8) + 0.15); setv(8, [v8, v9], tail=0.6)
S[8]['cues'].update({'board': 0.1, 'flash': 0.1, 'btn': 0.6, 'link': round(word_t(v8, 'Si tienes un comercio, ') - 0.1, 2),
                     'big': round(word_t(v9, 'O ') - 0.05, 2)})
S[8]['still'] = round(S[8]['cues']['big'] + 0.8, 2)
S[8]['name'] = ('CTA: fondo rojo; «¿TIENES UN COMERCIO?», botón blanco «COMENTA: ALTA» y «Enlace al formulario en la descripción»; '
                'al decir «comenta alta» todo desaparece y queda solo «Comenta / ALTA» en grande hasta el corte')
setv(9, [voice(10, LEAD)], tail=0.6)
S[9]['still'] = round(S[9]['duration'] - 0.8, 2)
render = sorted(set(changed + [i + 1 for i in changed if i + 1 in S] + [8, 9]))
cfg['_render'] = render
cfg['_ayuda_voz'] = 'Generado por audio/v23_colocar_voces.py a partir de config23.json (no editar a mano). _render = escenas que cambian respecto a scenes23/.'
json.dump(cfg, open(os.path.join(ROOT, 'config23.voz.json'), 'w'), ensure_ascii=False, indent=2)
# ---------- Story: hook, el 97 %, «Pruébalo gratis» y cierre ----------
st = copy.deepcopy(cfg)
st.update({'story': True, 'storyFit': [0.82, 505], 'title': 'Story · Se acabó comprar a ciegas', 'output': 'tmp/story23_mudo.mp4', 'scenesDir': 'tmp/story23_scenes',
           'stillsDir': 'tmp/story23_stills', 'timeline': 'tmp/story23_timeline.txt', 'mixWav': 'mezcla23_story.wav',
           'audioOut': 'tmp/story23_con_audio.mp4', 'ass': 'subtitles_story.ass', 'subtitledOut': 'video23_story.mp4'})
keep = [0, 2, 7, 9]
st['scenes'] = [copy.deepcopy(S[i]) for i in keep]
s7 = [x for x in st['scenes'] if x['id'] == 7][0]; s7['duration'] = snap(end(s7['voices'][0]) + 0.6); s7['still'] = 1.6
st['_render'] = keep
json.dump(st, open(os.path.join(ROOT, 'config23.story.json'), 'w'), ensure_ascii=False, indent=2)
for name, c in (('instagram / tiktok', cfg), ('story', st)):
    fr = 0
    print(f'--- {name}')
    for sc in c['scenes']:
        t0 = fr / FPS
        for v in sc.get('voices', []): print(f"escena {sc['id']}  {os.path.basename(v['file']):18s} {v['duration']:5.2f} s  {t0 + v['start']:6.2f} → {t0 + end(v):6.2f}  (escena {sc['duration']} s)")
        fr += round(sc['duration'] * FPS)
    print(f"TOTAL {fr / FPS:.2f} s · renderizar: {c['_render']}")
