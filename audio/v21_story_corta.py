#!/usr/bin/env python3
"""Vídeo 21 · story corta «¿Y si pudieras publicar tus ofertas solo con tu voz… y con un clic? Pruébalo gratis en
   escaparatetudela.es» (vertical 9:16, ~18 s). Solo con audio que ya existe:
   - maria21_4.mp3 «Tocas el botón y hablas, con total normalidad.» (escena 6: 1 clic abre la web y graba, 1 clic publica)
   - maria21_10a.mp3 «Y para que lo pruebes, es gratis durante toda la Navidad y las rebajas, hasta el treinta y uno de
     enero.»: primera frase de maria21_10, recortada aquí de original_maria21.mp3 (51,02–57,96 s; pausa 57,90–58,22 s),
     a +8 % con rubberband como las demás
   - maria21_13.mp3 «Escaparate de Tudela. Publica con tu voz.» (cierre)
   Escribe config21.storycorta.json. Después:
     CONFIG=config21.storycorta.json node render.js scenes && CONFIG=config21.storycorta.json node render.js concat
     CONFIG=config21.storycorta.json python3 audio/v21_audio.py
     CONFIG=config21.storycorta.json python3 audio/v21_subtitulos.py --burn     (subtítulos en y=1250..1550)"""
import os, json, copy, subprocess, importlib.util
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = lambda *p: os.path.join(ROOT, 'audio', 'voces', *p)
out = V('maria21_10a.mp3')
af = 'rubberband=tempo=1.08:pitch=1:formant=preserved:pitchq=quality:transients=smooth,afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '51.02', '-t', '6.94', '-i', V('original_maria21.mp3'), '-af', af, '-ar', '48000', '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '2', out], check=True)
# funciones de v21_colocar_voces.py sin ejecutar su parte principal
src = open(os.path.join(ROOT, 'audio', 'v21_colocar_voces.py')).read()
head = src[: src.index('S = {s')]
ns = {'__file__': os.path.join(ROOT, 'audio', 'v21_colocar_voces.py')}; exec(head, ns)
voice, end, word_t, snap = ns['voice'], ns['end'], ns['word_t'], ns['snap']
ns['TEXT']['10a'] = 'Y para que lo pruebes, es gratis durante toda la Navidad y las rebajas, hasta el treinta y uno de enero.'
base = json.load(open(os.path.join(ROOT, 'config21.json')))
S = {s['id']: s for s in base['scenes']}
cfg = copy.deepcopy(base)
cfg.update({'story': 'corta', 'title': 'Story corta · Publica con tu voz y con un clic', 'output': 'tmp/story21c_mudo.mp4',
            'scenesDir': 'tmp/story21c_scenes', 'stillsDir': 'tmp/story21c_stills', 'timeline': 'tmp/story21c_timeline.txt',
            'musicMp3': 'audio/musica.mp3', 'mixWav': 'mezcla21_storycorta.wav', 'audioOut': 'tmp/story21c_con_audio.mp4',
            'srt': 'subtitles21_storycorta.srt', 'subtitledOut': 'video21_story_corta.mp4', 'burnCrf': 23, 'burnPreset': 'slow', 'burnTune': 'animation',
            's6dy': 70, 'closeDy': -90})
cfg['textos'].update({'st1': '¿Y SI PUDIERAS PUBLICAR', 'st2': 'TUS OFERTAS SOLO', 'st3': 'CON TU VOZ…', 'st4': 'Y CON UN CLIC?',
                      'pg1': 'PRUÉBALO', 'pg2': 'GRATIS', 'pg3': 'HASTA EL 31 DE ENERO'})
sc = []
# 30) hook sin voz
sc.append({'id': 30, 'name': 'HOOK: manos amasando y móvil con «!»; caja roja «¿Y SI PUDIERAS PUBLICAR / TUS OFERTAS SOLO / CON TU VOZ… / Y CON UN CLIC?»',
           'duration': 3.0, 'still': 2.2, 'cues': {'box': 0.1, 'l': [0.25, 0.5, 0.8, 1.15], 'mic': 1.0}})
# 6) un clic abre la web y graba; un clic publica (tiempos más cortos que en el reel)
v4 = voice(4, 0.75)
s6 = copy.deepcopy(S[6]); s6['voices'] = [v4]
s6['cues'] = {'icon': 0.2, 'finger': 0.45, 'open': 0.95, 'rec': 3.2, 'finger2': 3.3, 'pub': 3.95, 'done': 4.2}
s6['duration'] = snap(max(end(v4) + 0.3, 5.1)); s6['still'] = 4.6
s6['name'] = 'UN CLIC: icono rojo «Publicar»; 1 clic abre la web y graba; 1 clic en «PUBLICAR»; «¡Publicada!»'
sc.append(s6)
# 31) pruébalo gratis
v10 = voice('10a', 0.15)
sc.append({'id': 31, 'name': 'PRUÉBALO GRATIS: fondo rojo; «PRUÉBALO GRATIS», «HASTA EL 31 DE ENERO», botón del micro y «escaparatetudela.es»',
           'duration': snap(end(v10) + 0.35), 'still': round(end(v10) - 0.3, 2), 'voices': [v10],
           'cues': {'t1': 0.1, 'mic': 0.6, 'url': 1.3, 'flash': 0.1,
                    't2': round(word_t(v10, 'Y para que lo pruebes, es gratis durante toda la Navidad y las rebajas, ') - 0.05, 2)}})
# 9) cierre
v13 = voice(13, 0.1)
s9 = copy.deepcopy(S[9]); s9['voices'] = [v13]; s9['duration'] = snap(max(3.0, end(v13) + 0.6))
sc.append(s9)
cfg['scenes'] = sc
cfg['_ayuda_voz'] = 'Generado por audio/v21_story_corta.py (no editar a mano).'
json.dump(cfg, open(os.path.join(ROOT, 'config21.storycorta.json'), 'w'), ensure_ascii=False, indent=2)
fr = 0
for s in sc:
    t0 = fr / 30
    for v in s.get('voices', []): print(f"escena {s['id']}  {os.path.basename(v['file']):16s} {v['duration']:5.2f} s  {t0 + v['start']:6.2f} → {t0 + end(v):6.2f}")
    fr += round(s['duration'] * 30)
print(f'TOTAL {fr / 30:.2f} s · escenas ' + ' '.join(f"{s['id']}:{s['duration']}" for s in sc))
