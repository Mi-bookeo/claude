#!/usr/bin/env python3
"""Subtítulos KARAOKE del vídeo 23 «Se acabó comprar a ciegas» (solo texto, sin nombres): subtitles.ass (libass, PlayRes 1080x1920),
   Poppins Bold 124 (fuente de fonts/; ≈72 px de alto de línea en mayúsculas y ascendentes), contorno negro de 4 px; cada palabra se rellena de blanco a amarillo #FFD400 (\\kf)
   mientras se pronuncia. Máximo 2 líneas de 28 caracteres por bloque.
   Tiempos: no hay herramienta de alineación forzada en el entorno (whisper/aeneas no instalables: modelos sin acceso a la red),
   así que se usa la duración real de cada voz (ffprobe) y sus tramos con voz (energía): el tiempo con voz se reparte entre
   las palabras en proporción a su longitud hablada (las cifras cuentan como se dicen: «97 %» = «noventa y siete por
   ciento»), los cortes entre bloques se llevan a la pausa real más cercana y las pausas dentro de un bloque no rellenan.
   Franjas: Instagram y=1450..1750 · TikTok (--tiktok) y=1350..1650 · story (CONFIG=config23.story.json) y=1250..1550.
   Uso: python3 audio/v23_subtitulos.py [--tiktok] [--burn]"""
import json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(ROOT, os.environ.get('CONFIG', 'config23.voz.json'))))
NB = ' '
BLOCKS = {
    'narradora23_1': ['La gente ya no sale a ver qué encuentra.', 'Sale a tiro hecho.'],
    'narradora23_2': [f'Para el 97{NB}% de los españoles,', 'las promociones son clave', 'a la hora de decidir qué comprar.'],
    'narradora23_3': [f'Y el 43{NB}% planifica sus compras', 'mirando canales digitales.'],
    'narradora23_4': ['En electrónica, por ejemplo,', f'el 91{NB}% busca información', 'antes de comprar.'],
    'narradora23_5': ['Si en Tudela nadie ve tu oferta en el móvil,', 'ni siquiera saben que la tienes.'],
    'narradora23_6': ['Con Escaparate de Tudela,', 'tu escaparate llega al móvil de tus vecinos.', 'Y cuando salgan de casa,', 'será para comprarte a ti.'],
    'narradora23_7': ['Pruébalo gratis', 'hasta el 31 de enero.'],
    'narradora23_8': ['Si tienes un comercio,', 'en la descripción tienes', 'el enlace al formulario.'],
    'narradora23_9': ['O comenta ALTA', 'y te lo enviamos.'],
    'narradora23_10': ['Escaparate de Tudela.', 'Tu escaparate, en su móvil.', 'Su compra, en tu tienda.'],
}
NUM = {f'97{NB}%': 'noventa y siete por ciento', f'43{NB}%': 'cuarenta y tres por ciento', f'91{NB}%': 'noventa y uno por ciento', '31': 'treinta y uno'}
def spoken_word(w):
    m = re.match(r'^(.*?)([,.:;…]*)$', w); core, p = m.group(1), m.group(2)
    return NUM.get(core, core) + p
spoken = lambda s: ' '.join(spoken_word(w) for w in s.split(' '))
MAXC = 28
def wrap(s):
    if len(s) <= MAXC: return [s]
    w = s.split(' '); best = None
    for i in range(1, len(w)):
        a, b = ' '.join(w[:i]), ' '.join(w[i:])
        if len(a) <= MAXC and len(b) <= MAXC:
            sc = abs(len(a) - len(b)) - (12 if a[-1] in ',.:;!?…' else 0)
            if best is None or sc < best[2]: best = (a, b, sc)
    if not best: raise SystemExit(f'No cabe en 2 líneas de {MAXC}: {s}')
    return [best[0], best[1]]
def dur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True, check=True).stdout)

FPS = cfg['fps']; starts, fr = {}, 0
for s in cfg['scenes']: starts[s['id']] = fr / FPS; fr += round(s['duration'] * FPS)
TOTAL = fr / FPS
subs = []
for s in cfg['scenes']:
    for vo in s.get('voices', []):
        name = os.path.splitext(os.path.basename(vo['file']))[0]; bl = BLOCKS[name]
        assert spoken(' '.join(bl)).lower() == vo['text'].lower(), f'los bloques de {name} no reproducen la frase:\n{spoken(" ".join(bl))}\n{vo["text"]}'
        d = dur(os.path.join(ROOT, vo['file']))   # duración real del archivo
        segs = [[a, min(b, vo['start'] + d)] for a, b in vo['segments']] or [[vo['start'], vo['start'] + d]]
        tot = sum(b - a for a, b in segs)
        def tl(x):   # tiempo «con voz» -> tiempo de la escena
            for a, b in segs:
                if x <= b - a + 1e-9: return a + x
                x -= b - a
            return segs[-1][1]
        words = [w for x in bl for w in x.split(' ')]
        wl = [len(spoken_word(w)) + 1 for w in words]; Lw = sum(wl)
        # palabra -> [inicio, fin] en tiempo de escena, repartiendo el tiempo con voz
        acc, wt = 0, []
        for n in wl: wt.append([tl(tot * acc / Lw), tl(tot * (acc + n) / Lw)]); acc += n
        # el inicio/fin de cada palabra que cae en una pausa se ajusta a los bordes del tramo con voz
        k = 0
        for x in bl:
            ws = wt[k:k + len(x.split(' '))]; k += len(ws)
            subs.append({'start': starts[s['id']] + ws[0][0] - 0.08, 'end': starts[s['id']] + ws[-1][1] + 0.25,
                         'words': [[starts[s['id']] + a, starts[s['id']] + b] for a, b in ws], 'text': x})
subs.sort(key=lambda q: q['start'])
for i in range(len(subs) - 1):   # sin solapes
    if subs[i]['end'] > subs[i + 1]['start'] - 0.04: subs[i]['end'] = subs[i + 1]['start'] - 0.04
for q in subs: q['start'] = max(0, q['start']); q['end'] = min(q['end'], TOTAL)
cs = lambda x: int(round(x * 100))
def karaoke(q):
    """\\k = espera (blanco) · \\kf = la palabra se rellena de amarillo mientras se dice"""
    lines = wrap(q['text']); out, i, t = [], 0, cs(q['start'])
    for ln in lines:
        parts = []
        for w in ln.split(' '):
            a, b = cs(q['words'][i][0]), cs(q['words'][i][1]); i += 1
            pre = f'{{\\k{a - t}}}' if a > t else ''
            parts.append(f'{pre}{{\\kf{max(1, b - max(a, t))}}}{w}'); t = max(b, t + 1)
        out.append(' '.join(parts))
    return '\\N'.join(out)
def tass(x):
    c = cs(x); return f'{c // 360000}:{c // 6000 % 60:02d}:{c // 100 % 60:02d}.{c % 100:02d}'
TIKTOK = '--tiktok' in sys.argv; STORY = bool(cfg.get('story'))
MV = 375 if STORY else (275 if TIKTOK else 175)   # base del bloque en y≈1545 (story) / 1645 (TikTok) / 1745 (Instagram)
assname = cfg.get('ass', 'subtitles.ass').replace('.ass', '_tiktok.ass' if TIKTOK else '.ass')
ass = os.path.join(ROOT, assname)
with open(ass, 'w') as fh:
    fh.write('[Script Info]\nTitle: Se acabó comprar a ciegas\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n')
    fh.write('[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n')
    # PrimaryColour = amarillo #FFD400 (ya dicho; ASS en BGR) · SecondaryColour = blanco (aún no dicho) · contorno negro 4 px
    fh.write(f'Style: Sub,Poppins,124,&H0000D4FF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,4,0,2,40,40,{MV},1\n\n')
    fh.write('[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n')
    for q in subs: fh.write(f"Dialogue: 0,{tass(q['start'])},{tass(q['end'])},Sub,,0,0,0,,{karaoke(q)}\n")
for q in subs: print(f"{q['start']:6.2f}-{q['end']:6.2f}  {' / '.join(wrap(q['text']))}")
print('->', assname)
if '--burn' in sys.argv:
    src = os.path.join(ROOT, cfg['audioOut']); out = os.path.join(ROOT, cfg['tiktokOut'] if TIKTOK else cfg['subtitledOut']); tmp = out.replace('.mp4', '.partial.mp4')
    vf = f"subtitles=filename={ass}:fontsdir={os.path.join(ROOT, 'fonts')}:original_size=1080x1920"
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-vf', vf, '-c:v', 'libx264', '-crf', str(cfg.get('burnCrf', 23)), '-preset', cfg.get('burnPreset', 'slow'),
                    *(['-tune', cfg['burnTune']] if cfg.get('burnTune') else []), '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'copy', '-movflags', '+faststart', tmp], check=True)
    os.replace(tmp, out); print('->', os.path.relpath(out, ROOT))
