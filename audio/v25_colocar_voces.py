#!/usr/bin/env python3
"""Vídeo 25 «¿Dónde fue eso?»: coloca las voces (audio/voces/<quien>25_<n>.mp3, de v25_cortar_voces.py) al inicio de cada
   escena y escribe config25.voz.json (Instagram y TikTok: misma imagen y audio) y config25.story.json.
   config25.json y video25_sin_audio.mp4 no se tocan.
   - Duración real con ffprobe; tramos con voz por energía (para el karaoke, la boca y los momentos de la animación).
   - SILENCIOS RECORTADOS (regla fija desde el vídeo 23): cada escena con voz dura lo que su voz + 0,3 s (la voz entra a
     0,08 s del corte); los momentos de la animación se colocan sobre las palabras y acaban antes del corte.
     El hook (escena 0, sin voz) no cambia; la tarjeta final (9) lleva 0,9 s de cola para el fundido de la música.
   - Escena 8: el enlace sale con «En la descripción…», el botón con «…el enlace al canal» y, al decir «comenta canal»,
     todo desaparece y queda solo «Comenta / CANAL» en grande (regla fija del CLAUDE.md).
   - Story (1080x1920; nada importante por encima de y=250 ni por debajo de y=1240; subtítulos en y=1250..1550):
     hook, el relato de Marta, «lo anunciaron en Escaparate de Tudela», la vecina y el cierre, imagen al 82 % (storyFit).
   Uso: python3 audio/v25_colocar_voces.py"""
import os, json, copy, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = json.load(open(os.path.join(ROOT, 'config25.json'))); FPS = base['fps']
cfg = copy.deepcopy(base)
cfg.update({'output': 'tmp/video25_mudo.mp4', 'scenesDir': 'tmp/scenes25_voz', 'stillsDir': 'tmp/stills25_voz', 'timeline': 'timeline25_voz.txt',
            'musicMp3': 'audio/musica25.mp3', 'mixWav': 'mezcla25.wav', 'audioOut': 'tmp/video25_con_audio.mp4', 'ass': 'subtitles25.ass',
            'subtitledOut': 'video25_instagram.mp4', 'tiktokOut': 'video25_tiktok.mp4', 'burnCrf': 23, 'burnPreset': 'slow', 'burnTune': 'animation'})
TEXT = {
    'marta25_1': '¡Ayer fue una pasada! Pinté mi propio adorno de Navidad. ¡Mira qué bonito! ¡No cabía ni un alfiler!',
    'marta25_2': 'En una tienda del centro. Un taller de adornos navideños.',
    'marta25_3': 'Lo anunciaron en Escaparate de Tudela. Me llegó al móvil y fui. ¡Estaba a tope!',
    'amiga25_1': '¡Qué bonito te ha quedado!',
    'vecina25_1': 'Perdonad, ¿de qué habláis? ¿Dónde ha sido eso?',
    'vecina25_2': '¡Yo no me enteré de nada! ¿Cómo lo sabíais?',
    'vecina25_3': '¡Pues no me pierdo el siguiente!',
    'narradora25_1': 'Eventos, ofertas y novedades de los comercios de Tudela, directos a tu móvil.',
    'narradora25_2': 'En la descripción tienes el enlace al canal.',
    'narradora25_3': 'O comenta canal y te lo enviamos.',
    'narradora25_4': 'Escaparate de Tudela. Que no se te pase nada.',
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
def voice(name, start):
    p = os.path.join(ROOT, 'audio', 'voces', f'{name}.mp3'); d = dur(p)
    return {'file': os.path.relpath(p, ROOT), 'who': name.split('25')[0], 'start': round(start, 2), 'duration': round(d, 3), 'text': TEXT[name],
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
def seg_t(v, prefix):
    """inicio real de la frase que sigue a 'prefix': el tramo con voz que empieza más cerca de word_t"""
    w = word_t(v, prefix); return min((a for a, b in v['segments']), key=lambda a: abs(a - w))
span = lambda v: [[r2(v['segments'][0][0]), r2(v['segments'][-1][1])]]
S = {s['id']: s for s in cfg['scenes']}
TAIL, LEAD = 0.3, 0.08
def setv(i, vs, tail=TAIL):
    sc = S[i]; sc['voices'] = vs; sc['duration'] = snap(max(end(v) for v in vs) + tail)
r2 = lambda x: round(x, 2)
# 1) Marta cuenta (enseña el adorno desde el principio; burbuja con «Pinté…»; la amiga reacciona con «¡Mira qué bonito!»,
#    señala el adorno y dice «¡Qué bonito te ha quedado!»)
m = voice('marta25_1', LEAD); a = voice('amiga25_1', end(m) + 0.12); setv(1, [m, a])
S[1]['cues'].update({'show': 0.1, 'bubble': r2(seg_t(m, '¡Ayer fue una pasada! ') - 0.15), 'react': r2(seg_t(m, '¡Ayer fue una pasada! Pinté mi propio adorno de Navidad. ') - 0.1),
                     'talk': span(m), 'talkA': span(a)})
S[1]['cues']['point'] = r2(min(a['start'] - 0.3, S[1]['cues']['react'] + 1.6))
S[1]['still'] = r2(a['start'] + 0.6)
# 2) la vecina entra hablando («Perdonad»), «?» con «¿Dónde ha sido eso?», zoom hacia ella
v = voice('vecina25_1', LEAD); setv(2, [v])
tq = word_t(v, 'Perdonad, ¿de qué habláis? ')
S[2]['cues'].update({'enter': [0.0, 1.0], 'q': r2(min(tq - 0.1, 1.2)), 'zoom': [1.1, r2(S[2]['duration'] - 0.6)], 'talkV': span(v)})
S[2]['still'] = r2(S[2]['duration'] - 0.4)
# 3) «En una tienda del centro» (señala y se enciende el rótulo) · «Un taller de adornos navideños» (burbuja del pincel)
v = voice('marta25_2', LEAD); setv(3, [v])
S[3]['cues'].update({'point': 0.1, 'sign': r2(word_t(v, 'En una ') - 0.05), 'bubble': r2(seg_t(v, 'En una tienda del centro. ') - 0.1), 'talk': span(v)})
S[3]['still'] = r2(S[3]['duration'] - 0.4)
# 4) «¡Yo no me enteré de nada!» (manos a la cabeza, caen los carteles) · «¿Cómo lo sabíais?» (Marta saca el móvil)
v = voice('vecina25_2', LEAD); setv(4, [v])
tc = seg_t(v, '¡Yo no me enteré de nada! ')
S[4]['cues'].update({'head': 0.05, 'signs': 0.25, 'every': 0.18, 'fall': r2(tc - 0.55), 'phone': r2(tc + 0.15), 'talkV': span(v), 'talkM': []})
S[4]['still'] = r2(S[4]['duration'] - 0.3)
# 5) «Lo anunciaron en Escaparate de Tudela» (tarjeta) · «Me llegó al móvil» (notificación) · «¡Estaba a tope!» (sello y guiño)
v = voice('marta25_3', LEAD); setv(5, [v])
ts = seg_t(v, 'Lo anunciaron en Escaparate de Tudela. Me llegó al móvil y fui. ')
S[5]['cues'].update({'phone': 0, 'card': 0.25, 'notif': r2(seg_t(v, 'Lo anunciaron en Escaparate de Tudela. ') - 0.1), 'stamp': r2(ts - 0.05),
                     'wink': r2(min(ts + 0.6, S[5]['duration'] - 0.6)), 'talk': span(v)})
S[5]['still'] = r2(S[5]['duration'] - 0.25)
# 6) «¡Pues no me pierdo el siguiente!»: móvil, pulgar, estrellas y texto, todo muy seguido
v = voice('vecina25_3', LEAD); setv(6, [v])
S[6]['cues'].update({'phone': 0.0, 'thumb': 0.3, 'stars': 0.35, 'l1': 0.08, 'l2': r2(word_t(v, '¡Pues no me pierdo ') - 0.1), 'talk': span(v)})
S[6]['still'] = r2(S[6]['duration'] - 0.2)
# 7) cada tarjeta entra cuando la narradora la nombra (eventos, ofertas, novedades) y luego el resto; texto con «directos a tu móvil»
v = voice('narradora25_1', LEAD); setv(7, [v])
te, to, tn = word_t(v, ''), word_t(v, 'Eventos, '), word_t(v, 'Eventos, ofertas y ')
td = word_t(v, 'Eventos, ofertas y novedades de los comercios de Tudela, ')
S[7]['cues'].update({'logo': 0.05, 'phone': 0.0, 'cardT': [r2(te), r2(to), r2(tn), r2(tn + 0.5), r2(tn + 0.8)], 'l1': r2(word_t(v, 'Eventos, ofertas y novedades de ') - 0.1), 'l2': r2(td - 0.1)})
S[7]['still'] = r2(S[7]['duration'] - 0.3)
# 8) CTA: enlace en la descripción primero, botón con «…el enlace al canal», «Comenta / CANAL» en grande con «comenta canal»
v2 = voice('narradora25_2', LEAD); v3 = voice('narradora25_3', end(v2) + 0.12); setv(8, [v2, v3])
S[8]['cues'].update({'board': 0.0, 'flash': 0.0, 'link': r2(word_t(v2, 'En la ') - 0.1), 'btn': r2(word_t(v2, 'En la descripción tienes el ') - 0.1), 'big': r2(word_t(v3, 'O ') - 0.08)})
S[8]['still'] = r2(v3['start'] - 0.2)
# 9) cierre: «Escaparate de Tudela.» (logo y nombre) · «Que no se te pase nada.» (lema) y la web
v = voice('narradora25_4', LEAD); setv(9, [v], tail=0.9)
tl = seg_t(v, 'Escaparate de Tudela. ')   # «Que no se te pase nada.» (reparto por letras sobre los tramos con voz)
S[9]['cues'].update({'logo': 0.0, 't1': 0.15, 't2': r2(tl - 0.1), 'url': r2(tl + 0.5)})
S[9]['still'] = r2(S[9]['duration'] - 0.3)
cfg['_render'] = list(range(10))
cfg['_ayuda_voz'] = 'Generado por audio/v25_colocar_voces.py a partir de config25.json (no editar a mano).'
json.dump(cfg, open(os.path.join(ROOT, 'config25.voz.json'), 'w'), ensure_ascii=False, indent=2)
# ---------- Story: hook, relato de Marta, «lo anunciaron», la vecina y el cierre ----------
st = copy.deepcopy(cfg)
st.update({'story': True, 'storyFit': [0.82, 505], 'title': 'Story · ¿Dónde fue eso?', 'output': 'tmp/story25_mudo.mp4', 'scenesDir': 'tmp/story25_scenes',
           'stillsDir': 'tmp/story25_stills', 'timeline': 'tmp/story25_timeline.txt', 'mixWav': 'mezcla25_story.wav',
           'audioOut': 'tmp/story25_con_audio.mp4', 'ass': 'subtitles25_story.ass', 'subtitledOut': 'video25_story.mp4'})
keep = [0, 1, 5, 6, 9]
st['scenes'] = [copy.deepcopy(S[i]) for i in keep]
st['_render'] = keep
json.dump(st, open(os.path.join(ROOT, 'config25.story.json'), 'w'), ensure_ascii=False, indent=2)
for name, c in (('instagram / tiktok', cfg), ('story', st)):
    fr = 0
    print(f'--- {name}')
    for sc in c['scenes']:
        t0 = fr / FPS
        for v in sc.get('voices', []): print(f"escena {sc['id']}  {os.path.basename(v['file']):18s} {v['duration']:5.2f} s  {t0 + v['start']:6.2f} → {t0 + end(v):6.2f}  (escena {sc['duration']} s)")
        if not sc.get('voices'): print(f"escena {sc['id']}  sin voz  (escena {sc['duration']} s)")
        fr += round(sc['duration'] * FPS)
    print(f"TOTAL {fr / FPS:.2f} s")
for i in range(1, 10): print(i, S[i]['cues'])
