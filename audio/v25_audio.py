#!/usr/bin/env python3
"""Pista de sonido del vídeo 25 «¿Dónde fue eso?» (Instagram/TikTok: misma pista; story aparte) y vídeo con audio
   (la imagen NO se vuelve a codificar: -c:v copy; los subtítulos karaoke se queman después con audio/v25_subtitulos.py --burn).
   Copia de audio/v24_audio.py con los efectos de este vídeo (y dos nuevos sintetizados: murmullo de gente y «uf»).
   0) Voces de Marta, la amiga, la vecina y la narradora según config25.voz.json ('voices', de v25_colocar_voces.py),
      todas a -20 dBFS RMS, sin acelerar.
   1) Efectos: audio/sfx/<nombre>.wav|.mp3 si existe; si no, se sintetizan con código (pop, whoosh, impacto, chispas, sello,
      raspado, ding, tada, brillo, claxon, cascabeles, ding_b…).
   2) Música: audio/musica25.mp3 (original, navideña, cascabeles, 140 BPM, de v25_music.py), ≈15–16 dB por debajo de las voces
      y 3 dB más baja mientras se habla; fundido de entrada 0,5 s y de salida 1,5 s.
   Uso: python3 audio/v25_audio.py   (story: CONFIG=config25.story.json)
   Salida: audio/<mixWav> y el vídeo con audio (cfg.audioOut), volumen normalizado a -15 LUFS."""
import json, os, subprocess, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, 'audio', *p)
SR = 48000
cfg = json.load(open(os.path.join(ROOT, os.environ.get('CONFIG', 'config25.voz.json'))))
FPS = cfg['fps']
SC, fr = {}, 0
for s in cfg['scenes']:
    n = round(s['duration'] * FPS); SC[s['id']] = dict(s, start=fr / FPS, end=(fr + n) / FPS); fr += n
TOTAL = fr / FPS
N = int(round(TOTAL * SR))
rng = np.random.default_rng(25)
st = lambda i: SC[i]['start']
def at(i, k, d=0):
    v = SC[i]['cues'].get(k, d); return st(i) + (v[0] if isinstance(v, list) else v)

def load(path, ch=1, ss=0):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ss), '-i', path, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, '<f4').astype(np.float64)
    return x.reshape(-1, ch) if ch > 1 else x
def db(x): return 20 * np.log10(max(x, 1e-9))
def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def sm(x, n): return np.convolve(x, np.ones(n) / n, 'same') if n > 1 else x
def hp(x, n=6): return x - sm(x, n)
def sweep(f, t): return np.sin(2 * np.pi * np.cumsum(f) / SR)
def bell(fqs, d, dec): t = t_(d); return sum(g * np.sin(2 * np.pi * fq * t) * np.exp(-t * dc) for fq, g, dc in zip(fqs, [1, .6, .4, .25], dec))

SYN, SYN_FILE = {}, set()
def syn(name):
    if name in SYN: return SYN[name]
    for ext in ('.wav', '.mp3'):
        p = A('sfx', name + ext)
        if os.path.exists(p): SYN[name] = load(p); SYN_FILE.add(name); return SYN[name]
    if name == 'pop':
        t = t_(0.12); s = sweep(300 + 900 * np.exp(-t * 40), t) * np.exp(-t * 35)
    elif name == 'pop_s':
        t = t_(0.09); s = 0.6 * sweep(500 + 900 * np.exp(-t * 50), t) * np.exp(-t * 45)
    elif name in ('whoosh', 'whoosh_s'):
        d = 0.5 if name == 'whoosh' else 0.7; t = t_(d); x = noise(d + 0.1); s = np.zeros(len(t)); step = int(0.02 * SR)
        for k in range(0, len(t), step):
            u = np.sin(np.pi * k / len(t)); m = max(2, int(30 - 26 * u)); s[k:k + step] = sm(x[k:k + step + m], m)[: len(s[k:k + step])]
        s *= np.sin(np.pi * t / d) ** 2 * 3
    elif name == 'rip':  # tela que se rasga: granos de ruido cada vez más seguidos y un tirón final
        d = 0.5; t = t_(d); s = np.zeros(len(t)); o = 0.0; k = 0; x = hp(noise(d), 2)
        while o < 0.42:
            tt = np.maximum(t - o, 0); s += (t >= o) * x * np.exp(-tt * 180) * rng.uniform(0.5, 1); k += 1; o += max(0.008, 0.045 * 0.88 ** k)
        s = s * np.minimum(1, t / 0.02) + sm(noise(d), 3) * np.exp(-((t - 0.4) / 0.05) ** 2) * 1.2
    elif name == 'boing':  # muelle cómico: tono que oscila y baja
        t = t_(0.7); f = 180 + 120 * np.exp(-t * 3) * (1 + 0.5 * np.sin(2 * np.pi * 14 * t)); s = (sweep(f, t) + 0.3 * sweep(2 * f, t)) * np.exp(-t * 4.5)
    elif name == 'tic':  # tic de cálculo (tecla de calculadora)
        t = t_(0.05); s = (np.sin(2 * np.pi * 2600 * t) + hp(noise(0.05), 3) * 0.5) * np.exp(-t * 140)
    elif name == 'cruje':  # balanza que cruje: madera/metal que roza, tono que vibra
        t = t_(0.9); f = 140 + 40 * np.sin(2 * np.pi * 3 * t); s = np.zeros(len(t))
        for k in range(int(0.9 / 0.018)):
            o = k * 0.018 + rng.uniform(0, 0.006); tt = np.maximum(t - o, 0); s += (t >= o) * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 260) * rng.uniform(0.4, 1)
        s = s * np.sin(np.pi * t / 0.9) + hp(noise(0.9), 4) * 0.05
    elif name == 'plin':  # «plin» de duda: pulsación aguda que sube un poco y se queda en el aire
        t = t_(0.8); s = (np.sin(2 * np.pi * 1568 * t) + 0.4 * np.sin(2 * np.pi * 2349 * t)) * np.exp(-t * 6) * (1 + 0.3 * np.sin(2 * np.pi * 7 * t))
    elif name == 'ding':  # check brillante
        s = bell((2093, 3136, 4186, 5274), 1.4, (3, 4, 6, 8))
    elif name == 'ding_c':  # ding corto
        s = bell((1760, 2637, 3520), 0.5, (9, 12, 16))
    elif name == 'ding_b':  # ding suave del cierre
        s = bell((1047, 1568, 2093, 3136), 2.2, (1.8, 2.6, 3.5, 5))
    elif name == 'splash':  # ancla que entra al agua: chapoteo + burbujas
        t = t_(1.4); s = sm(noise(1.4), 6) * np.exp(-t * 6) * 2.2 + sm(noise(1.4), 30) * np.exp(-t * 3) * 3
        for k in range(10):
            o = 0.15 + k * 0.08 + rng.uniform(0, 0.04); tt = np.maximum(t - o, 0); fq = rng.uniform(500, 1100)
            s += (t >= o) * sweep(fq * (1 + 2 * tt), tt) * np.exp(-tt * 40) * 0.35
    elif name == 'golpe':  # golpe sordo del ancla en el fondo
        t = t_(0.6); s = sweep(50 + 90 * np.exp(-t * 25), t) * np.exp(-t * 7) * 1.4 + sm(noise(0.6), 20) * np.exp(-t * 20)
    elif name == 'cadena':  # cadena metálica: eslabones que tintinean
        t = t_(1.0); s = np.zeros(len(t))
        for k in range(16):
            o = k * 0.055 + rng.uniform(0, 0.02); tt = np.maximum(t - o, 0)
            for fq in rng.uniform(2500, 5200, 2): s += (t >= o) * np.sin(2 * np.pi * fq * tt) * np.exp(-tt * 55) * 0.5
            s += (t >= o) * hp(noise(1.0), 2) * np.exp(-tt * 200) * 0.4
    elif name == 'crujido':  # cartel que se agrieta: chasquidos secos que se aceleran
        t = t_(1.1); s = np.zeros(len(t)); o = 0.0; k = 0
        while o < 1.0:
            tt = np.maximum(t - o, 0); s += (t >= o) * (hp(noise(1.1), 2) * 1.2 + np.sin(2 * np.pi * rng.uniform(300, 900) * tt) * 0.4) * np.exp(-tt * 120) * rng.uniform(0.5, 1)
            k += 1; o += max(0.025, 0.14 * 0.85 ** k)
        s += sm(noise(1.1), 4) * np.exp(-((t - 0.95) / 0.08) ** 2) * 1.5
    elif name == 'sello':  # sello de goma: golpe grave + papel
        t = t_(0.6); s = sweep(55 + 140 * np.exp(-t * 35), t) * np.exp(-t * 10) * 1.4
        s += sm(noise(0.6), 6) * np.exp(-t * 55) * 1.6 + hp(noise(0.6), 3) * np.exp(-t * 90) * 0.5
    elif name == 'tecla':  # pulsación en la pantalla
        t = t_(0.04); s = (hp(noise(0.04), 3) * 0.6 + np.sin(2 * np.pi * 1100 * t)) * np.exp(-t * 160)
    elif name == 'notif':  # notificación de móvil: dos notas
        t = t_(0.6); s = sum((t >= o) * np.sin(2 * np.pi * fq * np.maximum(t - o, 0)) * np.exp(-np.maximum(t - o, 0) * 9) for fq, o in ((1319, 0), (1976, 0.11)))
    elif name == 'chispas':
        t = t_(1.0); s = np.zeros(len(t))
        for k in range(6):
            o = k * 0.09 + rng.uniform(0, 0.03); tt = np.maximum(t - o, 0); s += (t >= o) * np.sin(2 * np.pi * rng.uniform(2600, 4800) * tt) * np.exp(-tt * 9)
        s *= 0.35
    elif name == 'amasado':  # masa blanda que se aprieta: golpecitos sordos y húmedos en bucle
        t = t_(2.6); s = np.zeros(len(t))
        for k in range(int(2.6 * 2.5)):
            o = k * 0.4 + rng.uniform(0, 0.03); tt = np.maximum(t - o, 0)
            s += (t >= o) * (sm(noise(2.6), 40) * 3 * np.exp(-tt * 14) + np.sin(2 * np.pi * (90 + 40 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 18) * 0.5)
    elif name == 'bzz':  # zumbido de error
        t = t_(0.45); s = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sin(2 * np.pi * 165 * t) * 0.4
        s = sm(s, 6) * (1 - np.exp(-t * 80)) * np.exp(-np.maximum(t - 0.35, 0) * 40)
    elif name == 'clic':  # clic del botón del micro
        t = t_(0.06); s = (hp(noise(0.06), 2) * 0.8 + np.sin(2 * np.pi * 1800 * t)) * np.exp(-t * 120)
    elif name == 'onda':  # zumbido suave y brillante de «escuchando» (onda de voz)
        t = t_(2.0); s = sum(np.sin(2 * np.pi * fq * t + ph) for fq, ph in ((523, 0), (784, 1), (1047, 2))) * (0.6 + 0.4 * np.sin(2 * np.pi * 5 * t)) * 0.3
        s *= np.minimum(1, t / 0.2) * np.minimum(1, (2.0 - t) / 0.3)
    elif name == 'toque':  # toque en la pantalla
        t = t_(0.07); s = (hp(noise(0.07), 3) * 0.5 + np.sin(2 * np.pi * 900 * t) * 0.8 + np.sin(2 * np.pi * 220 * t) * 0.6) * np.exp(-t * 90)
    elif name == 'campanilla':  # campanilla suave
        t = t_(1.6); s = np.zeros(len(t))
        for k, fq in enumerate((2637, 3136, 3951, 3136)):
            o = k * 0.07; tt = np.maximum(t - o, 0); s += (t >= o) * (np.sin(2 * np.pi * fq * tt) + 0.3 * np.sin(2 * np.pi * 2.76 * fq * tt)) * np.exp(-tt * 4)
        s *= 0.5
    elif name == 'whoosh_c':  # whoosh circular (relleno del donut): ruido filtrado que sube y gira
        d = 1.2; t = t_(d); x = noise(d + 0.1); s = np.zeros(len(t)); step = int(0.02 * SR)
        for k in range(0, len(t), step):
            u = k / len(t); m = max(2, int(26 - 22 * u)); s[k:k + step] = sm(x[k:k + step + m], m)[: len(s[k:k + step])]
        s *= np.sin(np.pi * t / d) ** 1.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 3 * t)) * 3
        s += 0.25 * sweep(300 + 500 * t / d, t) * np.sin(np.pi * t / d) ** 2
    elif name == 'paso':  # paso suave (suela sobre acera)
        t = t_(0.18); s = sm(noise(0.18), 18) * np.exp(-t * 30) * 3 + np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 35) * 0.5
    elif name == 'brillo':  # destello brillante: glissando agudo con chispas
        t = t_(1.2); s = sweep(1800 + 2600 * (t / 1.2) ** 0.5, t) * np.exp(-t * 3) * 0.35
        for k in range(8):
            o = k * 0.07 + rng.uniform(0, 0.03); tt = np.maximum(t - o, 0); s += (t >= o) * np.sin(2 * np.pi * rng.uniform(3000, 6000) * tt) * np.exp(-tt * 12) * 0.3
    elif name == 'impacto':  # impacto suave del cartel al caer (golpe grave amortiguado + papel)
        t = t_(0.5); s = sweep(60 + 90 * np.exp(-t * 30), t) * np.exp(-t * 12) * 1.2 + sm(noise(0.5), 10) * np.exp(-t * 40) * 1.2
    elif name == 'raspado':  # moneda que rasca la capa plateada: rascadas de ruido áspero de ida y vuelta
        d = 1.8; t = t_(d); x = hp(noise(d), 3); s = np.zeros(len(t))
        for k in range(int(d / 0.14)):
            o = k * 0.14 + rng.uniform(0, 0.02); u = np.maximum(t - o, 0)
            s += (t >= o) * x * np.sin(np.pi * np.clip(u / 0.12, 0, 1)) * rng.uniform(0.6, 1)
        s *= np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.1).clip(0) * 0.8
    elif name == 'tada':  # «tadá»: dos acordes de metales (Sol → Do) con brillo
        t = t_(1.6); s = np.zeros(len(t))
        for o, ch, dd in ((0, (392, 494, 587), 0.14), (0.16, (523, 659, 784, 1047), 1.4)):
            u = np.maximum(t - o, 0); on = (t >= o) * np.minimum(1, u / 0.02) * np.exp(-np.maximum(u - dd, 0) * 4)
            for fq in ch: s += on * (np.sin(2 * np.pi * fq * u) + 0.5 * np.sin(2 * np.pi * 2 * fq * u) + 0.3 * np.sin(2 * np.pi * 3 * fq * u)) * 0.25
    elif name == 'claxon':  # claxon suave de moto: dos toques cortos, tono nasal
        t = t_(0.5); s = np.zeros(len(t))
        for o in (0, 0.2):
            u = np.maximum(t - o, 0); on = (t >= o) * (u < 0.14) * np.minimum(1, u / 0.01)
            s += on * sm(np.sign(np.sin(2 * np.pi * 420 * u)) * 0.6 + np.sign(np.sin(2 * np.pi * 530 * u)) * 0.4, 8)
    elif name == 'cascabeles':  # ding de cascabeles: sacudida de cascabeles + campana
        t = t_(1.4); s = np.zeros(len(t))
        for k in range(14):
            o = k * 0.035 + rng.uniform(0, 0.01); u = np.maximum(t - o, 0)
            for fq in rng.uniform(4500, 9000, 5): s += (t >= o) * np.sin(2 * np.pi * fq * u) * np.exp(-u * 30) * 0.12 * (1 - k / 16)
        s += bell((1568, 2349, 3136), 1.4, (3, 5, 7)) * 0.5
    elif name == 'murmullo':  # murmullo alegre de gente: varias «voces» de ruido con formantes y sílabas a 4–6 Hz, alguna risita
        d = 2.6; t = t_(d); s = np.zeros(len(t))
        for k in range(7):
            x = hp(sm(noise(d), int(rng.uniform(3, 7))), int(rng.uniform(10, 24)))
            syl = np.clip(np.sin(2 * np.pi * rng.uniform(3.5, 6) * t + rng.uniform(0, 6)), 0, 1) ** 1.5
            phr = np.clip(np.sin(2 * np.pi * rng.uniform(0.3, 0.7) * t + rng.uniform(0, 6)) + 0.4, 0, 1)
            s += x * syl * phr * rng.uniform(0.5, 1)
        for o in (0.7, 1.7):   # risitas: «ja-ja» agudos y cortos
            for j in range(3):
                u = np.maximum(t - o - j * 0.11, 0); s += (t >= o + j * 0.11) * np.sin(2 * np.pi * (520 + 40 * j) * u) * np.exp(-u * 30) * 0.25
        s *= np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.5).clip(0)
    elif name == 'uf':  # «uf» suave: soplido grave que baja
        t = t_(0.7); x = sm(noise(0.7), 10); s = (x - sm(x, 60)) * np.exp(-((t - 0.18) / 0.2) ** 2) * 2.5
        s += np.sin(2 * np.pi * (200 - 60 * t) * t) * np.exp(-((t - 0.15) / 0.12) ** 2) * 0.15
    elif name == 'cae':  # cartel de cartón que cae al suelo: golpe seco y rebote
        t = t_(0.4); s = sm(noise(0.4), 5) * np.exp(-t * 40) * 1.5 + sweep(120 + 120 * np.exp(-t * 40), t) * np.exp(-t * 25) * 0.6
        u = np.maximum(t - 0.11, 0); s += (t >= 0.11) * sm(noise(0.4), 5) * np.exp(-u * 60) * 0.6
    else: raise KeyError(name)
    SYN[name] = s.astype(np.float64); return SYN[name]

EV = []
def ev(name, t, g_db=0.0): EV.append((name, t, g_db))
ease = lambda u: 1 - (1 - min(max(u, 0), 1)) ** 3
def counter_tics(t0, t1, v, step):
    """un «tic» cada vez que el contador (0 → v con ease-out entre t0 y t1) pasa por un múltiplo de step"""
    us = np.linspace(0, 1, 2000); vals = v * (1 - (1 - us) ** 3); nxt = step
    for u, x in zip(us, vals):
        if x >= nxt and nxt < v: ev('tic', t0 + u * (t1 - t0), -16); nxt += step
# ---------------- voces ----------------
voice = np.zeros(N); missing = []
for i, sc in SC.items():
    for vo in sc.get('voices', []):
        f = os.path.join(ROOT, vo['file'])
        if not os.path.exists(f): missing.append(vo['file']); continue
        v = load(f)
        fr_ = v[: len(v) // 480 * 480].reshape(-1, 480); r = np.sqrt((fr_ ** 2).mean(1)); ac = r[r > r.max() * 0.1]
        v *= 10 ** (-20 / 20) / max(np.sqrt((ac ** 2).mean()), 1e-6)
        t0 = st(i) + vo['start']; a_ = int(t0 * SR); voice[a_:a_ + len(v)] += v[: max(0, N - a_)]
        print(f"escena {i}: {os.path.basename(f):20s} {len(v) / SR:5.2f} s  {t0:6.2f} → {t0 + len(v) / SR:6.2f}")
if missing: print('AVISO: faltan voces:', ', '.join(missing))

def s0(i):  # whoosh y pop del texto del gancho
    ev('whoosh', at(i, 'box') - 0.12, -8); ev('pop', at(i, 'box') + 0.05, -5); ev('pop_s', at(i, 'l2'), -12)
def s1(i):  # murmullo alegre de gente, cascabeles, pop de la burbuja y brillo de purpurina
    ev('cascabeles', st(i) + 0.05, -10); ev('pop', at(i, 'bubble'), -5); ev('murmullo', at(i, 'bubble') + 0.1, -13)
    ev('brillo', at(i, 'bubble') + 0.5, -12); ev('chispas', at(i, 'bubble') + 1.4, -15)
    ev('brillo', at(i, 'react'), -11); ev('pop_s', at(i, 'point'), -14)
def s2(i):  # pasos rápidos de la vecina y «ding» del signo de interrogación
    c = SC[i]['cues']; a, b = c['enter']
    k = 0
    while a + k * 0.16 < b: ev('paso', st(i) + a + k * 0.16, -10 - 2 * (k % 2)); k += 1
    ev('ding_c', at(i, 'q'), -8); ev('whoosh_s', at(i, 'zoom'), -16)
def s3(i):  # pop de la burbuja y whoosh del zoom (y brillo del rótulo)
    ev('whoosh', st(i), -9); ev('brillo', at(i, 'sign'), -13); ev('pop', at(i, 'bubble'), -5)
def s4(i):  # carteles que aparecen y caen al suelo, «uf» suave
    c = SC[i]['cues']; ev('uf', at(i, 'head') + 0.02, -14)
    for k in range(3):
        ev('pop_s', st(i) + c['signs'] + k * c['every'], -13)
        y0, y1 = 280 + k * 85, 1330 - (k % 2) * 18
        ev('cae', st(i) + c['fall'] + k * 0.12 + ((2 * (y1 - y0) / 2600) ** 0.5), -7)
    ev('whoosh_s', at(i, 'fall'), -16); ev('pop_s', at(i, 'phone'), -14)
def s5(i):  # pop de la tarjeta, notificación de móvil y «boing» del sello
    ev('pop', at(i, 'phone') + 0.02, -10); ev('pop', at(i, 'card'), -7); ev('notif', at(i, 'notif'), -4)
    ev('boing', at(i, 'stamp'), -6); ev('sello', at(i, 'stamp') + 0.2, -10); ev('brillo', at(i, 'wink') + 0.1, -12)
def s6(i):  # ding de móvil y destello de estrellas
    ev('ding_c', at(i, 'phone') + 0.1, -7); ev('pop', at(i, 'thumb'), -10); ev('brillo', at(i, 'stars'), -9); ev('chispas', at(i, 'stars') + 0.2, -13)
def s7(i):  # pop de cada tarjeta
    c = SC[i]['cues']; ev('whoosh', st(i), -12); ev('pop_s', at(i, 'l1'), -14)
    for k, t0 in enumerate(c['cardT']): ev('pop', st(i) + t0, -6 - (k % 2) * 2)
def s8(i):  # pop del botón y ding corto (y golpe del «Comenta / CANAL» en grande)
    ev('pop', at(i, 'board'), -8); ev('pop_s', at(i, 'link'), -13); ev('pop', at(i, 'btn'), -5); ev('ding_c', at(i, 'btn') + 0.15, -7)
    ev('whoosh', at(i, 'big') - 0.1, -10); ev('pop', at(i, 'big') + 0.12, -6)
def s9(i):  # ding suave de cierre
    ev('ding_b', at(i, 'logo'), -6); ev('pop_s', at(i, 't2'), -15); ev('pop_s', at(i, 'url'), -15)
FX = {0: s0, 1: s1, 2: s2, 3: s3, 4: s4, 5: s5, 6: s6, 7: s7, 8: s8, 9: s9}
for i in SC: FX[i](i)
fx = np.zeros(N)
for name, t, g in EV:
    s = syn(name); s = s / max(np.abs(s).max(), 1e-9) * 10 ** ((g - 7) / 20)
    a = int(t * SR)
    if a < 0: s = s[-a:]; a = 0   # efecto que empieza antes del vídeo: se recorta
    fx[a:a + len(s)] += s[: max(0, N - a)]
synth = sorted(n for n in SYN if n not in SYN_FILE)
print('efectos desde audio/sfx/:', ', '.join(sorted(SYN_FILE)) or 'ninguno')
if synth: print('efectos sintetizados con código:', ', '.join(synth))

# ---------------- música ----------------
MUS = os.path.join(ROOT, cfg.get('musicMp3', 'audio/musica25.mp3'))
m0 = load(MUS, 2, cfg.get('musicOffset', 0)); xf = int(2.0 * SR); mus = m0.copy()
while len(mus) < N:  # se repite con fundido cruzado de 2 s
    r = np.linspace(0, 1, xf)[:, None]
    mus = np.vstack([mus[:-xf], mus[-xf:] * (1 - r) + m0[:xf] * r, m0[xf:]])
mus = mus[:N]
mus *= 10 ** (-35.5 / 20) / max(np.sqrt((mus ** 2).mean()), 1e-9)          # voces a -20 dBFS -> música ≈15,5 dB por debajo
env = np.convolve(np.abs(voice), np.ones(int(0.3 * SR)) / int(0.3 * SR), 'same')
mus *= (10 ** (-3 * np.clip(env / 0.02, 0, 1) / 20))[:, None]            # y 3 dB más baja mientras se habla (≈18,5 dB por debajo)
fi, fo = int(0.5 * SR), int(1.5 * SR)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]; mus[-fo:] *= np.linspace(1, 0, fo)[:, None]
vr = voice[np.abs(voice) > 0];
print(f'música: {os.path.relpath(MUS, ROOT)}  RMS {db(np.sqrt((mus ** 2).mean())):.1f} dBFS' + (f' (voces {db(np.sqrt((vr ** 2).mean())):.1f} dBFS)' if len(vr) else ''))
mix = (voice + fx)[:, None] * np.array([1.0, 1.0]) + mus
pk = np.abs(mix).max()
if pk > 0.95: mix *= 0.95 / pk
MEZ = A(cfg.get('mixWav', 'mezcla25.wav'))
with wave.open(MEZ, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
vid = os.path.join(ROOT, cfg['output']); out = os.path.join(ROOT, cfg['audioOut']); tmp = out.replace('.mp4', '.partial.mp4')
os.makedirs(os.path.dirname(out) or ROOT, exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', vid, '-i', MEZ, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
                '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp], check=True)
os.replace(tmp, out)
print('->', os.path.relpath(out, ROOT), f'({TOTAL:.2f} s, {os.path.getsize(out) / 1e6:.1f} MB)')
