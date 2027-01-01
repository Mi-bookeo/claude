#!/usr/bin/env python3
"""Vídeo 27 «¿Tu oferta se borra con la lluvia?»: coloca las voces (audio/voces/v27_<clave>.mp3, de v27_voces_tts.py o
   grabadas) y escribe config27.voz.json (Instagram) y config27.tiktok.json (TikTok: sin «O, si lo prefieres, comenta ALTA…»,
   escena 7 más corta y sin el «Comenta ALTA» en grande). config27.json no se toca.
   Dos voces: ROSA (habla en pantalla: mueve la boca) y NARRADOR (voz en off). Guion: audio/v27_guion.json.
   SILENCIOS RECORTADOS (regla fija desde el vídeo 23): cada escena dura lo que sus voces + 0,3 s (entran a ~0,08 s del corte);
   solo el hook sin voz (escena 0) y la tarjeta final (fundido de la música) duran algo más. Los momentos de la animación
   se colocan sobre las palabras (tiempo con voz repartido por letras).
   Uso: python3 audio/v27_colocar_voces.py"""
import os, json, copy, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = json.load(open(os.path.join(ROOT, 'config27.json'))); FPS = base['fps']
G = json.load(open(os.path.join(ROOT, 'audio', 'v27_guion.json')))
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
def voice(k, start):
    p = os.path.join(ROOT, 'audio', 'voces', f'v27_{k}.mp3'); d = dur(p)
    return {'file': os.path.relpath(p, ROOT), 'key': k, 'who': G[k]['who'], 'start': round(start, 2), 'duration': round(d, 3), 'text': G[k]['sub'],
            'segments': [[round(start + a, 2), round(start + b, 2)] for a, b in segments(p)]}
end = lambda v: v['start'] + v['duration']
def word_t(v, prefix):
    assert v['text'].startswith(prefix), prefix
    segs = v['segments']; tot = sum(b - a for a, b in segs); x = tot * len(prefix) / len(v['text'])
    for a, b in segs:
        if x <= b - a: return round(a + x, 2)
        x -= b - a
    return segs[-1][1]
talk = lambda *vs: [s for v in vs for s in v['segments']]
TAIL, LEAD, GAP = 0.3, 0.08, 0.12

def build(tiktok):
    cfg = copy.deepcopy(base)
    tag = 'tiktok' if tiktok else 'voz'
    cfg.update({'output': f'tmp/video27_{tag}_mudo.mp4', 'scenesDir': f'tmp/scenes27_{tag}', 'stillsDir': f'tmp/stills27_{tag}', 'timeline': f'timeline27_{tag}.txt',
                'musicMp3': 'audio/musica.mp3', 'mixWav': f'mezcla27_{tag}.wav', 'audioOut': f'tmp/video27_{tag}_con_audio.mp4', 'ass': f'subtitles27_{tag}.ass',
                'subtitledOut': 'video27_tiktok.mp4' if tiktok else 'video27_instagram.mp4', 'burnCrf': 23, 'burnPreset': 'slow', 'burnTune': 'animation'})
    S = {s['id']: s for s in cfg['scenes']}
    def setv(i, vs, tail=TAIL):
        S[i]['voices'] = vs; S[i]['duration'] = snap(max(end(v) for v in vs) + tail)
    # 0) hook sin voz
    S[0]['voices'] = []; S[0]['duration'] = 2.5
    # 1) narrador mientras escribe; corte al exterior; Rosa «¡Listo!…» con el pulgar
    a = voice('1a', LEAD)
    c = {'close': 0.9, 'write': [1.0, 2.6], 'cut': 2.75, 'stick': 3.15, 'back': [3.45, 3.95]}
    b = voice('1b', max(end(a) + GAP, 3.95)); c['thumb'] = r2(b['start'] + 0.05)
    setv(1, [a, b]); S[1]['talk'] = talk(b); S[1]['cues'] = c; S[1]['still'] = r2(c['thumb'] + 0.6)
    # 2) «Pero entonces… empieza a llover»: trueno y lluvia con «empieza»; la tinta se corre; Rosa «¡Ay, no! ¡Mi cartel!»
    a = voice('2a', LEAD); te = word_t(a, 'Pero entonces… ')
    b = voice('2b', max(end(a) + GAP, 3.0))
    setv(2, [a, b]); S[2]['talk'] = talk(b)
    S[2]['cues'] = {'thunder': [r2(te - 0.1), r2(b['start'] - 0.9)], 'rain': [r2(te - 0.1), r2(te + 0.9)], 'smear': [r2(te + 0.5), r2(b['start'] + 0.2)], 'rosa': r2(b['start'] - 0.35), 'shout': r2(b['start'] + 0.0)}
    S[2]['still'] = r2(b['start'] + 0.6)
    # 3) narrador; «NADIE PUEDE LEERLO» con «nadie»; tickets que se escapan
    a = voice('3', LEAD); setv(3, [a]); tn = word_t(a, 'La tinta se corre, la gente pasa con prisa bajo el paraguas… y ')
    S[3]['cues'] = {'txt': r2(tn - 0.1), 'tickets': [r2(tn - 1.6 + 0.55 * k) for k in range(5)]}; S[3]['still'] = r2(tn + 0.6)
    # 4) Rosa dicta la oferta al móvil; corte a la app: tarjeta y check; llega a los móviles con «Y llega directa…»
    a = voice('4a', 0.15); cut = r2(end(a) + 0.1); b = voice('4b', cut + 0.05)
    p = 'Con Escaparate de Tudela publicas tu oferta en un minuto, '
    tv = word_t(b, p); tl = word_t(b, p + 'incluso con la voz. ')
    setv(4, [a, b]); S[4]['talk'] = talk(a)
    S[4]['cues'] = {'logo': 0.05, 'l1': 0.15, 'l2': r2(tv - 0.05), 'mic': 0.3, 'cut': cut, 'card': r2(cut + 0.35), 'check': r2(cut + 0.85),
                    'lines': r2(tl - 0.1), 'turn': [r2(tl + 0.5), r2(tl + 0.8), r2(tl + 1.1)]}
    S[4]['still'] = r2(S[4]['duration'] - 0.3)
    # 5) «Llueva o no llueva…» (narrador) y Rosa «¡Pasad, pasad…!»
    a = voice('5a', LEAD); b = voice('5b', end(a) + GAP); setv(5, [a, b]); S[5]['talk'] = talk(b)
    S[5]['cues'] = {'txt': 0.1, 'txt2': r2(word_t(a, 'Llueva o ') - 0.05), 'in': [0.1, 0.8, 1.5]}; S[5]['still'] = r2(b['start'] + 0.8)
    # 6) la oferta
    a = voice('6', LEAD); setv(6, [a])
    tg = word_t(a, 'Pruébalo '); th = word_t(a, 'Pruébalo gratis ')
    S[6]['cues'] = {'sign': 0.05, 'l': [0.12, r2(tg - 0.1), r2(th - 0.1)], 'flash': r2(tg - 0.05)}; S[6]['still'] = r2(S[6]['duration'] - 0.3)
    # 7) CTA: enlace en la descripción; (Instagram) después «comenta ALTA» y en pantalla SOLO «Comenta / ALTA»
    a = voice('7a', LEAD); tk = word_t(a, '¿Tienes un comercio? ')
    c7 = {'q': 0.05, 'link': r2(tk - 0.1)}
    if tiktok:
        setv(7, [a]); S[7]['tiktok'] = True
    else:
        b = voice('7b', end(a) + 0.15); setv(7, [a, b]); c7['comenta'] = r2(word_t(b, 'O, si lo prefieres, ') - 0.05)
    S[7]['cues'] = c7; S[7]['still'] = r2(S[7]['duration'] - 0.4)
    # 8) cierre (dura algo más: fundido de la música)
    a = voice('8', LEAD); setv(8, [a], 0.9)
    t2 = next((x for x, y in a['segments'] if x > 0.6), word_t(a, 'Escaparate de Tudela. '))
    S[8]['cues'] = {'logo': 0.05, 't1': 0.12, 't2': r2(t2 - 0.1), 'url': r2(t2 + 0.6)}; S[8]['still'] = r2(S[8]['duration'] - 0.3)
    cfg['_ayuda_voz'] = 'Generado por audio/v27_colocar_voces.py a partir de config27.json (no editar a mano).'
    json.dump(cfg, open(os.path.join(ROOT, f'config27.{tag}.json'), 'w'), ensure_ascii=False, indent=2)
    fr = 0; print(f'--- {tag}')
    for sc in cfg['scenes']:
        t0 = fr / FPS
        vs = ', '.join(f"{v['key']}({v['who'][0].upper()}) {t0 + v['start']:.2f}→{t0 + end(v):.2f}" for v in sc['voices']) or 'sin voz'
        print(f"escena {sc['id']}  {t0:6.2f}–{t0 + round(sc['duration'] * FPS) / FPS:6.2f}  ({sc['duration']:.3f} s)  {vs}")
        fr += round(sc['duration'] * FPS)
    print(f'TOTAL {fr / FPS:.2f} s')
build(False); build(True)
