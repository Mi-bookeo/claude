#!/usr/bin/env python3
"""Vídeo 26 «Toc, toc… ¿tienes un comercio?»: coloca las voces (audio/voces/narradora26_<n>.mp3, de v26_cortar_voces.py;
   en pantalla la voz es la de María, que mueve la boca en las escenas 0, 1 y 4) y escribe config26.voz.json
   (Instagram y TikTok: misma imagen y audio) y config26.story.voz.json. config26.json no se toca.
   - Duración real con ffprobe; tramos con voz por energía (para el karaoke, la boca de María y los momentos de la animación).
   - SILENCIOS RECORTADOS (regla fija desde el vídeo 23): cada escena dura lo que su voz + 0,3 s (la voz entra a 0,08 s
     del corte). Excepciones: escena 0 (la voz entra a 0,8 s, tras el primer «toc», y María saluda al final) y la tarjeta
     final (fundido de la música). Los momentos de la animación se colocan sobre las palabras.
   - Story (10 s): escena 10 con la frase 1 («Oye… ¿tienes un comercio…?»), 11 con la 4 («Y puedes probarlo…») y 12 sin voz.
   Uso: python3 audio/v26_colocar_voces.py"""
import os, json, copy, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = json.load(open(os.path.join(ROOT, 'config26.json'))); FPS = base['fps']
cfg = copy.deepcopy(base)
cfg.update({'output': 'tmp/video26_mudo.mp4', 'scenesDir': 'tmp/scenes26_voz', 'stillsDir': 'tmp/stills26_voz', 'timeline': 'timeline26_voz.txt',
            'musicMp3': 'audio/musica.mp3', 'mixWav': 'mezcla26.wav', 'audioOut': 'tmp/video26_con_audio.mp4', 'ass': 'subtitles26.ass',
            'subtitledOut': 'video26_instagram.mp4', 'tiktokOut': 'video26_tiktok.mp4', 'burnCrf': 23, 'burnPreset': 'slow', 'burnTune': 'animation'})
TEXT = {
    1: 'Oye… ¿tienes un comercio o un servicio en Tudela? Esto es para ti.',
    2: 'Seguro que tienes ofertas, novedades y cosas que contar… y tus clientes no se enteran. Y cada día que pasa, es una venta que se escapa.',
    3: 'Con Escaparate de Tudela publicas tus ofertas, novedades y eventos en un minuto, incluso con la voz. Y llegan directos al móvil de tus clientes.',
    4: 'Y puedes probarlo completamente gratis hasta el treinta y uno de enero.',
    5: 'Si quieres empezar ya, comenta la palabra quiero.',
    6: 'O si prefieres, nos pasamos por tu comercio y te lo explicamos en cinco minutos.',
    7: 'Escaparate de Tudela. Tus ofertas, donde ellos miran.',
}
snap = lambda x: round(round(x * FPS) / FPS, 3)
r2 = lambda x: round(x, 2)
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
    p = os.path.join(ROOT, 'audio', 'voces', f'narradora26_{n}.mp3'); d = dur(p)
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
talk = lambda *vs: [s for v in vs for s in v['segments']]
S = {s['id']: s for s in cfg['scenes']}
TAIL, LEAD = 0.3, 0.08
def setv(i, vs, tail=TAIL):
    sc = S[i]; sc['voices'] = vs; sc['duration'] = snap(max(end(v) for v in vs) + tail)

# 0) la voz entra a 0,8 s, tras el primer «toc»; María saluda con «Esto es para ti» y el corte llega con el saludo
v = voice(1, 0.8); setv(0, [v], 0.55); S[0]['talk'] = talk(v)
S[0]['cues'].update({'knocks': [0.1, 0.45, 0.8], 'tocOut': r2(word_t(v, 'Oye… ¿tienes un comercio o un servicio en Tudela? ') - 0.3),
                     'wave': r2(word_t(v, 'Oye… ¿tienes un comercio o un servicio en Tudela? Esto es ') - 0.1)})
S[0]['still'] = 0.95
# 1) la gente mira el escaparate y se va con «y tus clientes no se enteran»; los tickets se escapan con «cada día…»
v = voice(2, LEAD); setv(1, [v]); S[1]['talk'] = talk(v)
p1 = 'Seguro que tienes ofertas, novedades y cosas que contar… '
ta = word_t(v, p1); tb = word_t(v, p1 + 'y tus clientes no se enteran. '); tc = word_t(v, p1 + 'y tus clientes no se enteran. Y cada día que pasa, es una venta que ')
S[1]['cues'].update({'l1': r2(ta - 0.1), 'l2': r2(tb - 0.1), 'leave': [r2(ta), r2(ta + 0.5), r2(ta + 1.0)],
                     'tickets': [r2(tb - 0.3 + 0.45 * k) for k in range(6)], 'uf': r2(tc - 0.2)})
S[1]['still'] = r2(tc - 0.3)
# 2) tarjetas con «ofertas, novedades y eventos»; micro y «¡INCLUSO CON LA VOZ!» con «incluso con la voz»; móviles con «llegan directos»
v = voice(3, LEAD); setv(2, [v])
p2 = 'Con Escaparate de Tudela publicas tus '
c2 = [word_t(v, p2), word_t(v, p2 + 'ofertas, '), word_t(v, p2 + 'ofertas, novedades y ')]
tm = word_t(v, p2 + 'ofertas, novedades y eventos en un minuto, '); tl = word_t(v, p2 + 'ofertas, novedades y eventos en un minuto, incluso con la voz. ')
S[2]['cues'].update({'l1': 0.2, 'cards': [r2(c2[0] - 0.1), r2(c2[1] - 0.1), r2(c2[2] - 0.1), r2(c2[2] + 0.4)], 'mic': r2(tm - 0.1), 'l2': r2(tm - 0.05),
                     'minis': r2(tl - 0.2), 'notif': r2(tl + 0.3), 'every': 0.45})
S[2]['still'] = r2(S[2]['duration'] - 0.4)
# 3) oferta: «GRATIS» con «gratis» y «HASTA EL 31 DE ENERO» con «hasta…»
v = voice(4, LEAD); setv(3, [v])
tg = word_t(v, 'Y puedes probarlo completamente '); th = word_t(v, 'Y puedes probarlo completamente gratis ')
S[3]['cues'].update({'l': [0.15, r2(tg - 0.1), r2(th - 0.1)], 'flash': r2(tg - 0.05)})
S[3]['still'] = r2(S[3]['duration'] - 0.3)
# 4) CTA: parte 1 con «comenta la palabra quiero» (se teclea con «quiero»); parte 2 con «O si prefieres…»
v5 = voice(5, LEAD); v6 = voice(6, end(v5) + 0.15); setv(4, [v5, v6]); S[4]['talk'] = talk(v6)
tq = word_t(v5, 'Si quieres empezar ya, comenta la palabra ')
split = r2(v6['start'] - 0.05)
S[4]['cues'].update({'split': split, 'bubble': 0.1, 'l1': r2(word_t(v5, 'Si quieres empezar ya, ') - 0.1), 'type': [r2(tq - 0.05), r2(min(tq + 0.6, split - 0.15))],
                     'shop': 0.05, 'clock': r2(word_t(v6, 'O si prefieres, nos pasamos por tu comercio y te lo explicamos en ') - split - 0.1), 'maria': 0.25, 'l2': 0.15})
S[4]['still'] = r2(S[4]['duration'] - 0.4)
# 5) cierre: «Escaparate de Tudela.» y, tras la pausa, «Tus ofertas, donde ellos miran.»; la tarjeta dura algo más (fundido)
v = voice(7, LEAD); setv(5, [v], 0.9)
sg = v['segments']
t2 = next((a for a, b in sg if a > 0.6), word_t(v, 'Escaparate de Tudela. '))
S[5]['cues'].update({'logo': 0.05, 't1': 0.12, 't2': r2(t2 - 0.1), 'url': r2(t2 + 0.6)})
S[5]['still'] = r2(S[5]['duration'] - 0.3)
cfg['_ayuda_voz'] = 'Generado por audio/v26_colocar_voces.py a partir de config26.json (no editar a mano).'
json.dump(cfg, open(os.path.join(ROOT, 'config26.voz.json'), 'w'), ensure_ascii=False, indent=2)

# ---------- Story (10 s) ----------
st = json.load(open(os.path.join(ROOT, 'config26.story.json')))
st.update({'story': True, 'output': 'tmp/story26_mudo.mp4', 'scenesDir': 'tmp/story26_scenes', 'stillsDir': 'tmp/story26_stills', 'timeline': 'timeline26_story_voz.txt',
           'musicMp3': 'audio/musica.mp3', 'musicCut': 10.0, 'fadeOut': 0.5, 'mixWav': 'mezcla26_story.wav', 'audioOut': 'tmp/story26_con_audio.mp4',
           'ass': 'subtitles26_story.ass', 'subtitledOut': 'video26_story.mp4', 'burnCrf': 23, 'burnPreset': 'slow', 'burnTune': 'animation'})
T = {s['id']: s for s in st['scenes']}
v = voice(1, 0.1); T[10]['voices'] = [v]; T[10]['talk'] = talk(v); T[10]['duration'] = snap(end(v) + 0.15)
v = voice(4, 0.08); T[11]['voices'] = [v]; T[11]['duration'] = snap(end(v) + 0.2)
tg = word_t(v, 'Y puedes probarlo completamente ')
T[11]['cues'].update({'l': [0.1, 0.45, r2(tg - 0.1), r2(tg + 0.35)], 'flash': r2(tg - 0.05)})
T[12]['duration'] = snap(10.0 - T[10]['duration'] - T[11]['duration'])
assert T[12]['duration'] >= 1.8, T[12]['duration']
st['_ayuda_voz'] = 'Generado por audio/v26_colocar_voces.py a partir de config26.story.json (no editar a mano).'
json.dump(st, open(os.path.join(ROOT, 'config26.story.voz.json'), 'w'), ensure_ascii=False, indent=2)

for name, c in (('instagram / tiktok', cfg), ('story', st)):
    fr = 0
    print(f'--- {name}')
    for sc in c['scenes']:
        t0 = fr / FPS
        for v in sc.get('voices', []): print(f"escena {sc['id']:2d}  {os.path.basename(v['file']):18s} {v['duration']:5.2f} s  {t0 + v['start']:6.2f} → {t0 + end(v):6.2f}  (escena {sc['duration']} s)")
        if not sc.get('voices'): print(f"escena {sc['id']:2d}  sin voz  (escena {sc['duration']} s)")
        fr += round(sc['duration'] * FPS)
    print(f"TOTAL {fr / FPS:.2f} s")
for i in range(6): print(i, S[i]['cues'])
