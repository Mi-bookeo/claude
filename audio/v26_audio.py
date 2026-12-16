#!/usr/bin/env python3
"""Pista de sonido del vídeo 26 «Toc, toc… ¿tienes un comercio?» (Instagram/TikTok: misma pista; story: CONFIG=config26.story.voz.json)
   y vídeo con audio (la imagen NO se vuelve a codificar: -c:v copy; los subtítulos karaoke se queman con audio/v26_subtitulos.py --burn).
   0) Voces (narradora26_<n>.mp3, colocadas por v26_colocar_voces.py), a -20 dBFS RMS, sin acelerar.
   1) Efectos: audio/sfx/<nombre>.wav|.mp3 si existe; si no, se sintetizan con código (nudillos en cristal con eco, cordel y
      cartón del cartel, pasos, swish, «uf», pops, notificaciones, clic y latido del micro, destello, teclas, ding, campanilla de tienda…).
   2) Música: audio/musica.mp3 (original, instrumental), ≈16 dB por debajo de las voces y 3 dB más baja mientras se habla;
      en la escena 0 empieza muy baja (-14 dB) para que se oigan los golpes y sube al llegar la escena 1; fundido de entrada 0,5 s
      y de salida 1,5 s (story: recortada a 10 s con fundido de salida de 0,5 s).
   Uso: python3 audio/v26_audio.py   (story: CONFIG=config26.story.voz.json)
   Salida: audio/<mixWav> y el vídeo con audio (cfg.audioOut), volumen normalizado a -15 LUFS."""
import json, os, subprocess, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, 'audio', *p)
SR = 48000
cfg = json.load(open(os.path.join(ROOT, os.environ.get('CONFIG', 'config26.voz.json'))))
FPS = cfg['fps']
SC, fr = {}, 0
for s in cfg['scenes']:
    n = round(s['duration'] * FPS); SC[s['id']] = dict(s, start=fr / FPS, end=(fr + n) / FPS); fr += n
TOTAL = fr / FPS
N = int(round(TOTAL * SR))
rng = np.random.default_rng(26)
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
    elif name == 'knock':  # nudillos en el cristal: golpe seco + resonancia aguda del vidrio + eco corto
        t = t_(0.9); s = sweep(180 + 260 * np.exp(-t * 90), t) * np.exp(-t * 55) * 1.3 + hp(noise(0.9), 2) * np.exp(-t * 260) * 0.9
        g = sum(np.sin(2 * np.pi * fq * t) * np.exp(-t * dc) * gn for fq, dc, gn in ((1870, 14, 0.22), (2930, 18, 0.15), (4410, 24, 0.1)))
        s = s + g; d = int(0.11 * SR); s[d:] += 0.28 * s[:-d]; d = int(0.23 * SR); s[d:] += 0.12 * s[:-d]
    elif name == 'cordel':  # balanceo del cartel: cartón que roza el cristal y cordel que cruje
        t = t_(0.9); s = np.zeros(len(t))
        for o in (0.0, 0.42):
            u = np.maximum(t - o, 0); s += (t >= o) * sm(noise(0.9), 8) * np.sin(np.pi * np.clip(u / 0.3, 0, 1)) * 1.6
        for k in range(10):
            o = 0.05 + k * 0.07 + rng.uniform(0, 0.02); u = np.maximum(t - o, 0); s += (t >= o) * np.sin(2 * np.pi * rng.uniform(600, 1100) * u) * np.exp(-u * 160) * 0.35
    elif name == 'uf':  # suspiro «uf»: soplido suave filtrado
        t = t_(0.7); s = sm(noise(0.7), 5) * np.sin(np.pi * t / 0.7) ** 1.5 * (1 - 0.5 * t) * 2 + sweep(220 - 60 * t, t) * np.sin(np.pi * t / 0.7) * 0.12
    elif name == 'latido':  # latido suave del micro (doble golpe grave)
        t = t_(0.5); s = sum((t >= o) * np.sin(2 * np.pi * (70 + 40 * np.exp(-np.maximum(t - o, 0) * 30)) * np.maximum(t - o, 0)) * np.exp(-np.maximum(t - o, 0) * 18) * gn for o, gn in ((0, 1), (0.16, 0.7)))
    elif name == 'tienda':  # campanilla de la puerta de la tienda al abrirse
        t = t_(1.8); s = np.zeros(len(t))
        for k in range(5):
            o = k * 0.09 + rng.uniform(0, 0.02); u = np.maximum(t - o, 0)
            for fq, gn in ((2217, 1), (3322, 0.5), (5280, 0.25)): s += (t >= o) * np.sin(2 * np.pi * fq * u) * np.exp(-u * 4.5) * gn * (1 - k * 0.15)
        s *= 0.4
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


def C_(i, k): return SC[i]['cues'][k]
def knocks(i):  # tres golpes con su «TOC» y el balanceo del cartel
    for k, tk in enumerate(C_(i, 'knocks')):
        ev('knock', st(i) + tk, -3 + (k == 2) * 1); ev('pop_s', st(i) + tk + 0.05, -17)
    ev('cordel', st(i) + C_(i, 'knocks')[0] + 0.1, -12); ev('cordel', st(i) + C_(i, 'knocks')[2] + 0.15, -13)
def s0(i):
    knocks(i); ev('whoosh_s', at(i, 'wave') - 0.1, -18)
def s1(i):  # pasos de la gente que se va, swish de cada ticket y «uf»
    c = SC[i]['cues']
    for k, t0 in enumerate(c['leave']):
        for j in range(8): ev('paso', st(i) + t0 + j * 0.29 + 0.05 * k, -16 - 2 * (j % 2))
    ev('pop', at(i, 'l1'), -10); ev('pop_s', at(i, 'l2'), -11)
    for t0 in c['tickets']: ev('whoosh_s', st(i) + t0, -12)
    ev('uf', at(i, 'uf'), -12)
def s2(i):  # pops de cada tarjeta, clic y latido del micro, notificaciones
    c = SC[i]['cues']
    ev('whoosh', st(i), -14); ev('pop_s', at(i, 'l1'), -12)
    for t0 in c['cards']: ev('pop', st(i) + t0 + 0.1, -7)
    ev('clic', at(i, 'mic'), -6); ev('onda', at(i, 'mic') + 0.05, -16)
    for k in range(4): ev('latido', at(i, 'mic') + 0.15 + k * 0.625, -11)
    ev('pop', at(i, 'l2'), -9)
    for k in range(3): ev('pop_s', at(i, 'minis') + 0.12 * k, -13)
    t, k = at(i, 'notif'), 0
    while t < SC[i]['end'] - 0.15 and k < 6: ev('notif', t, -10 - (k % 2) * 2); t += c['every']; k += 1
def s3(i):  # pop del cartel y destello brillante
    ev('whoosh', st(i), -12); ev('pop', at(i, 'sign') + 0.05, -5); ev('pop', st(i) + C_(i, 'l')[1], -7)
    ev('brillo', at(i, 'flash'), -5); ev('chispas', at(i, 'flash') + 0.1, -11)
def s4(i):  # teclas de «QUIERO», pop de la burbuja, ding; campanilla de la tienda al abrirse
    c = SC[i]['cues']; a, b = c['type']
    ev('pop', at(i, 'bubble'), -5); ev('pop_s', at(i, 'l1'), -11)
    for k in range(6): ev('tecla', st(i) + a + (b - a) * k / 6, -8 - (k % 2) * 2)
    ev('ding', st(i) + b + 0.05, -7)
    sp = st(i) + c['split']
    ev('whoosh', sp - 0.1, -10); ev('pop', sp + 0.05, -6); ev('tienda', sp + 0.4, -7); ev('pop', sp + c['clock'], -9)
    for j in range(4): ev('paso', sp + c['maria'] + j * 0.2, -15)
def s5(i):  # ding suave de cierre
    ev('ding_b', at(i, 'logo'), -6); ev('pop_s', at(i, 't1'), -16); ev('pop_s', at(i, 'url'), -16)
def s10(i): knocks(i); ev('pop', at(i, 'l1'), -10)
def s11(i): ev('whoosh', st(i), -12); ev('pop', at(i, 'sign') + 0.05, -5); ev('brillo', at(i, 'flash'), -5); ev('chispas', at(i, 'flash') + 0.1, -11)
def s12(i):
    c = SC[i]['cues']; a, b = c['type']
    ev('pop', at(i, 'bubble'), -5)
    for k in range(6): ev('tecla', st(i) + a + (b - a) * k / 6, -8 - (k % 2) * 2)
    ev('ding', st(i) + b + 0.05, -7); ev('pop_s', at(i, 'arrow'), -12)
FX = {0: s0, 1: s1, 2: s2, 3: s3, 4: s4, 5: s5, 10: s10, 11: s11, 12: s12}
for i in SC: FX[i](i)
fx = np.zeros(N)
for name, t, g in EV:
    s = syn(name); s = s / max(np.abs(s).max(), 1e-9) * 10 ** ((g - 7) / 20)
    a = int(t * SR)
    if a < 0: s = s[-a:]; a = 0
    fx[a:a + len(s)] += s[: max(0, N - a)]
synth = sorted(n for n in SYN if n not in SYN_FILE)
print('efectos desde audio/sfx/:', ', '.join(sorted(SYN_FILE)) or 'ninguno')
if synth: print('efectos sintetizados con código:', ', '.join(synth))

# ---------------- música ----------------
MUS = os.path.join(ROOT, cfg.get('musicMp3', 'audio/musica.mp3'))
m0 = load(MUS, 2); xf = int(2.0 * SR); mus = m0.copy()
while len(mus) < N:
    r = np.linspace(0, 1, xf)[:, None]
    mus = np.vstack([mus[:-xf], mus[-xf:] * (1 - r) + m0[:xf] * r, m0[xf:]])
mus = mus[:N]
mus *= 10 ** (-36 / 20) / max(np.sqrt((mus ** 2).mean()), 1e-9)            # voces a -20 dBFS -> música 16 dB por debajo
env = np.convolve(np.abs(voice), np.ones(int(0.3 * SR)) / int(0.3 * SR), 'same')
mus *= (10 ** (-3 * np.clip(env / 0.02, 0, 1) / 20))[:, None]            # 3 dB más baja mientras se habla (≈19 dB por debajo)
first = min(SC)                                                            # escena de la puerta: música muy baja para oír los golpes
e0 = SC[first]['end']; tt = np.arange(N) / SR
mus *= (10 ** (np.where(tt < e0 - 0.4, -14, np.interp(tt, [e0 - 0.4, e0], [-14, 0])) / 20))[:, None]
fi, fo = int(0.5 * SR), int(cfg.get('fadeOut', 1.5) * SR)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]; mus[-fo:] *= np.linspace(1, 0, fo)[:, None]
vr = voice[np.abs(voice) > 0]
print(f'música: {os.path.relpath(MUS, ROOT)}  RMS {db(np.sqrt((mus ** 2).mean())):.1f} dBFS' + (f' (voces {db(np.sqrt((vr ** 2).mean())):.1f} dBFS)' if len(vr) else ''))
mix = (voice + fx)[:, None] * np.array([1.0, 1.0]) + mus
pk = np.abs(mix).max()
if pk > 0.95: mix *= 0.95 / pk
MEZ = A(cfg.get('mixWav', 'mezcla26.wav'))
with wave.open(MEZ, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
vid = os.path.join(ROOT, cfg['output']); out = os.path.join(ROOT, cfg['audioOut']); tmp = out.replace('.mp4', '.partial.mp4')
os.makedirs(os.path.dirname(out) or ROOT, exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', vid, '-i', MEZ, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
                '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp], check=True)
os.replace(tmp, out)
print('->', os.path.relpath(out, ROOT), f'({TOTAL:.2f} s, {os.path.getsize(out) / 1e6:.1f} MB)')
