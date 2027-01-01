#!/usr/bin/env python3
"""Pista de sonido del vídeo 27 «¿Tu oferta se borra con la lluvia?» (Instagram: CONFIG=config27.voz.json; TikTok:
   CONFIG=config27.tiktok.json) y vídeo con audio (la imagen NO se vuelve a codificar: -c:v copy; los subtítulos karaoke
   se queman después con audio/v27_subtitulos.py --burn).
   0) Voces (v27_<clave>.mp3: Rosa y el narrador, colocadas por v27_colocar_voces.py), a -20 dBFS RMS, sin acelerar.
   1) Efectos: audio/sfx/<nombre>.wav|.mp3 si existe; si no, se sintetizan con código (rotulador en la cartulina, celo,
      truenos lejanos, lluvia de ambiente, alas de los tickets, micro, notificaciones, paraguas que se sacuden,
      campanilla de la tienda, pops, destellos…).
   2) Música: audio/musica.mp3 (original, instrumental), ≈16 dB por debajo de las voces y 3 dB más baja mientras se habla;
      6 dB más baja mientras llueve fuera (escenas 2 y 3) para que se oiga la tormenta; fundido de entrada 0,5 s y de salida 1,5 s.
   Salida: audio/<mixWav> y el vídeo con audio (cfg.audioOut), volumen normalizado a -15 LUFS."""
import json, os, subprocess, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = lambda *p: os.path.join(ROOT, 'audio', *p)
SR = 48000
cfg = json.load(open(os.path.join(ROOT, os.environ.get('CONFIG', 'config27.voz.json'))))
FPS = cfg['fps']
SC, fr = {}, 0
for s in cfg['scenes']:
    n = round(s['duration'] * FPS); SC[s['id']] = dict(s, start=fr / FPS, end=(fr + n) / FPS); fr += n
TOTAL = fr / FPS
N = int(round(TOTAL * SR))
rng = np.random.default_rng(27)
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
    elif name == 'rotulador':  # rotulador gordo sobre cartulina: roce áspero con chirrido que va y viene
        d = 0.45; t = t_(d); f = 1500 + 500 * np.sin(2 * np.pi * 5 * t)
        s = (hp(noise(d), 3) * 0.7 + 0.35 * sweep(f, t) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t))) * np.sin(np.pi * t / d) ** 0.6
    elif name == 'celo':  # cinta adhesiva: tirón rápido y golpe de la mano en el cristal
        t = t_(0.45); s = hp(noise(0.45), 2) * np.exp(-((t - 0.12) / 0.08) ** 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 90 * t)) + sm(noise(0.45), 8) * np.exp(-np.maximum(t - 0.3, 0) * 40) * (t > 0.3) * 2.5
    elif name == 'trueno':  # trueno lejano: estallido apagado y retumbo largo grave
        d = 3.2; t = t_(d); x = sm(noise(d), 90); x2 = sm(noise(d), 25)
        s = x * (np.exp(-t * 0.9) * (1 + 0.6 * np.sin(2 * np.pi * 1.3 * t) ** 2)) * 6 + x2 * np.exp(-t * 6) * 3
        s *= np.minimum(1, t / 0.15)
    elif name == 'alas':  # aleteo de los tickets: ruido con batidas rápidas
        d = 0.6; t = t_(d); s = sm(noise(d), 6) * (0.5 + 0.5 * np.sin(2 * np.pi * 16 * t)) ** 2 * np.sin(np.pi * t / d) * 2
    elif name == 'sacude':  # paraguas que se sacude: tela que chasquea y gotas
        d = 0.8; t = t_(d); s = np.zeros(len(t))
        for k in range(5):
            o = 0.05 + k * 0.14; tt = np.maximum(t - o, 0); s += (t >= o) * sm(noise(d), 5) * np.exp(-tt * 30) * (1.0 - 0.1 * k)
        for k in range(14):
            o = rng.uniform(0.1, 0.75); tt = np.maximum(t - o, 0); s += (t >= o) * np.sin(2 * np.pi * rng.uniform(1800, 3200) * tt) * np.exp(-tt * 90) * 0.25
    else: raise KeyError(name)
    SYN[name] = s.astype(np.float64); return SYN[name]

EV = []
def ev(name, t, g_db=0.0): EV.append((name, t, g_db))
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
def s0(i):  # hook: pop de la caja y de cada línea; gota que cae
    ev('whoosh_s', st(i), -16); ev('pop', at(i, 'box', 0.05) + 0.05, -6); ev('pop_s', at(i, 'l2', 0.55), -9); ev('ding_c', at(i, 'drip', 1.2) + 0.5, -16)
def s1(i):  # rotulador mientras escribe, ding al acabar; corte al exterior, celo al pegarlo, pasos y pulgar
    c = SC[i]['cues']; a, b = c['write']
    t = st(i) + a
    while t < st(i) + b - 0.1: ev('rotulador', t, -13 - 2 * rng.random()); t += 0.33
    ev('ding_c', st(i) + b, -12); ev('whoosh_s', st(i) + c['cut'] - 0.05, -14); ev('celo', at(i, 'stick') - 0.1, -8)
    for j in range(3): ev('paso', at(i, 'back') + j * 0.18, -15)
    ev('brillo', at(i, 'thumb'), -10); ev('chispas', at(i, 'thumb') + 0.05, -14)
def s2(i):  # truenos, y el «¡Mi cartel!» de Rosa con un golpe cómico
    c = SC[i]['cues']
    for k, t0 in enumerate(c['thunder']): ev('trueno', st(i) + t0, -4 - 4 * k)
    ev('whoosh', at(i, 'rosa'), -12); ev('boing', at(i, 'shout') - 0.02, -14); ev('pop', at(i, 'shout') + 0.1, -12)
def s3(i):  # pasos mojados de los que pasan, aleteo de cada ticket y pop del texto
    c = SC[i]['cues']
    for t0 in c['tickets']: ev('alas', st(i) + t0, -12); ev('whoosh_s', st(i) + t0 + 0.05, -17)
    ev('pop', at(i, 'txt'), -6)
    for j in range(14): ev('paso', st(i) + 0.3 + j * 0.34, -18 - 2 * (j % 2))
def s4(i):  # clic y latido del micro; corte a la app: tarjeta, check; notificaciones en los móviles
    c = SC[i]['cues']
    ev('pop_s', at(i, 'l1'), -12); ev('clic', at(i, 'mic'), -6); ev('onda', at(i, 'mic') + 0.05, -16)
    for k in range(3): ev('latido', at(i, 'mic') + 0.15 + k * 0.7, -12)
    ev('whoosh', at(i, 'cut') - 0.05, -12); ev('pop', at(i, 'card') + 0.1, -6); ev('ding', at(i, 'check'), -8); ev('pop', at(i, 'l2'), -10)
    for k in range(3): ev('whoosh_s', at(i, 'lines') + 0.12 * k, -17)
    for t0 in c['turn']: ev('notif', st(i) + t0, -9)
def s5(i):  # campanilla de la puerta, paraguas que se sacuden, pops del texto
    c = SC[i]['cues']
    ev('pop', at(i, 'txt'), -6); ev('pop', at(i, 'txt2'), -7); ev('tienda', st(i) + c['in'][0] + 0.1, -8)
    for t0 in c['in']: ev('sacude', st(i) + t0 + 0.95, -11)
def s6(i):  # pop del cartel y destello brillante
    ev('whoosh', st(i), -12); ev('pop', at(i, 'sign') + 0.05, -5); ev('pop', st(i) + C_(i, 'l')[1], -7)
    ev('brillo', at(i, 'flash'), -5); ev('chispas', at(i, 'flash') + 0.1, -11)
def s7(i):  # pop de la pregunta y del enlace; (Instagram) golpe y destello al llegar «Comenta ALTA»
    c = SC[i]['cues']
    ev('whoosh', st(i), -12); ev('pop', at(i, 'q') + 0.05, -6); ev('pop', at(i, 'link'), -8)
    if 'comenta' in c: ev('whoosh', at(i, 'comenta') - 0.08, -10); ev('pop', at(i, 'comenta'), -5); ev('brillo', at(i, 'comenta') + 0.15, -6); ev('chispas', at(i, 'comenta') + 0.2, -11)
def s8(i):  # ding suave de cierre
    ev('ding_b', at(i, 'logo'), -6); ev('pop_s', at(i, 't1'), -16); ev('pop_s', at(i, 'url'), -16)
FX = {0: s0, 1: s1, 2: s2, 3: s3, 4: s4, 5: s5, 6: s6, 7: s7, 8: s8}
for i in SC: FX[i](i)
fx = np.zeros(N)
for name, t, g in EV:
    s = syn(name); s = s / max(np.abs(s).max(), 1e-9) * 10 ** ((g - 7) / 20)
    a = int(t * SR)
    if a < 0: s = s[-a:]; a = 0
    fx[a:a + len(s)] += s[: max(0, N - a)]
# lluvia de ambiente: fuerte en las escenas 2 y 3, suave en la app (4, 2.ª parte) y amortiguada dentro de la tienda (5)
tt = np.arange(N) / SR
def rainbed():
    x = hp(rng.standard_normal(N), 3) * 0.5 + sm(rng.standard_normal(N), 12) * 1.2
    drops = np.zeros(N); idx = rng.integers(0, N, int(TOTAL * 60)); drops[idx] = rng.uniform(0.3, 1, len(idx))
    drops = np.convolve(drops, np.exp(-np.arange(int(0.004 * SR)) / (0.0008 * SR)) * np.sin(np.arange(int(0.004 * SR)) * 2 * np.pi * 2500 / SR), 'same')
    return x + drops * 0.8
lvl = np.zeros(N)
def seg(a, b, g, ramp=0.25):
    global lvl
    lvl = np.maximum(lvl, g * np.clip(np.minimum((tt - a) / ramp, (b - tt) / 0.08), 0, 1))
r2_ = SC[2]['cues']['rain']
seg(st(2) + r2_[0], SC[3]['end'], 1.0, r2_[1] - r2_[0])
seg(st(4), st(4) + SC[4]['cues']['cut'], 0.25); seg(st(4) + SC[4]['cues']['cut'], SC[4]['end'], 0.35); seg(st(5), SC[5]['end'], 0.3)
rb = rainbed(); rb *= 10 ** (-27 / 20) / max(np.sqrt((rb ** 2).mean()), 1e-9)
fx += rb * lvl
synth = sorted(n for n in SYN if n not in SYN_FILE)
print('efectos desde audio/sfx/:', ', '.join(sorted(SYN_FILE)) or 'ninguno')
if synth: print('efectos sintetizados con código:', ', '.join(synth) + ', lluvia de ambiente')

# ---------------- música ----------------
MUS = os.path.join(ROOT, cfg.get('musicMp3', 'audio/musica.mp3'))
m0 = load(MUS, 2); xf = int(2.0 * SR); mus = m0.copy()
while len(mus) < N:
    r = np.linspace(0, 1, xf)[:, None]
    mus = np.vstack([mus[:-xf], mus[-xf:] * (1 - r) + m0[:xf] * r, m0[xf:]])
mus = mus[:N]
mus *= 10 ** (-36 / 20) / max(np.sqrt((mus ** 2).mean()), 1e-9)            # voces a -20 dBFS -> música 16 dB por debajo
env = np.convolve(np.abs(voice), np.ones(int(0.3 * SR)) / int(0.3 * SR), 'same')
mus *= (10 ** (-3 * np.clip(env / 0.02, 0, 1) / 20))[:, None]            # 3 dB más baja mientras se habla
storm = np.clip(np.minimum((tt - st(2)) / 0.3, (SC[3]['end'] - tt) / 0.4), 0, 1)
mus *= (10 ** (-6 * storm / 20))[:, None]                                  # 6 dB más baja con la tormenta
fi, fo = int(0.5 * SR), int(cfg.get('fadeOut', 1.5) * SR)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]; mus[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix = (voice + fx)[:, None] * np.array([1.0, 1.0]) + mus
pk = np.abs(mix).max()
if pk > 0.95: mix *= 0.95 / pk
MEZ = A(cfg.get('mixWav', 'mezcla27.wav'))
with wave.open(MEZ, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
vid = os.path.join(ROOT, cfg['output']); out = os.path.join(ROOT, cfg['audioOut']); tmp = out.replace('.mp4', '.partial.mp4')
os.makedirs(os.path.dirname(out) or ROOT, exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', vid, '-i', MEZ, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy',
                '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', tmp], check=True)
os.replace(tmp, out)
print('->', os.path.relpath(out, ROOT), f'({TOTAL:.2f} s, {os.path.getsize(out) / 1e6:.1f} MB)')
