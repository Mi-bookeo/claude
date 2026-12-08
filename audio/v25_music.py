#!/usr/bin/env python3
"""Música original sintetizada del vídeo 25 «¿Dónde fue eso?»: alegre y navideña, ritmo animado (variante de v24_music.py
   con otra tonalidad, otro tempo y otra melodía). 140 BPM; cascabeles (sleigh bells) en corcheas con acento en las partes, bombo a negras, palmas/caja en 2 y 4,
   bajo saltarín raíz–quinta, acordes de piano a contratiempo («oom-pah»), colchón de cuerdas y una melodía ORIGINAL de
   glockenspiel (en Fa; no es ningún villancico conocido). Acordes Fa – Re m – Si♭ – Do.
   Entrada de 1 compás con cascabeles y glockenspiel; después todo; redoble de cascabeles cada 8 compases.
   Determinista (semilla fija), instrumental y libre de derechos (generada con código).
   Uso: python3 audio/v25_music.py [segundos]   -> audio/musica25.mp3 (estéreo, 48 kHz)"""
import os, sys, subprocess, wave
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, BPM = 48000, 140
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 60.0
beat = 60 / BPM; N = int(DUR * SR)
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(25)
def add(sig, t0, gl=1.0, gr=1.0):
    a = int(t0 * SR)
    if a >= N: return
    n = min(len(sig), N - a); L[a:a + n] += sig[:n] * gl; R[a:a + n] += sig[:n] * gr
tt = lambda d: np.arange(int(d * SR)) / SR
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick():
    t = tt(0.3); f = 48 + 100 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * 0.8
def snare():
    t = tt(0.22); x = rng.standard_normal(len(t)); x = x - np.convolve(x, np.ones(3) / 3, 'same')
    return (x * np.exp(-t * 22) * 0.22 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.2)
BELLS = [rng.uniform(4800, 9500, 7) for _ in range(6)]
def bells(acc=1.0, k=0):
    """cascabeles: varios cascabelitos metálicos agitados (parciales agudos + ruido brillante)"""
    d = 0.22; t = tt(d); s = np.zeros(len(t))
    for j in range(4):
        o = j * 0.012 + rng.uniform(0, 0.006); u = np.maximum(t - o, 0)
        for fq in BELLS[(k + j) % 6]: s += (t >= o) * np.sin(2 * np.pi * fq * u + rng.uniform(0, 6)) * np.exp(-u * 38) * 0.08
    x = rng.standard_normal(len(t)); x = x - np.convolve(x, np.ones(2) / 2, 'same')
    return (s + x * np.exp(-t * 45) * 0.05) * acc
def glock(m, d=0.9, g=0.16):
    t = tt(d); f = midi(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 4) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 9) + 0.15 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 16)) * g
def piano(ms, d=0.22, g=0.06):
    t = tt(d); s = sum(np.sin(2 * np.pi * midi(m) * t) + 0.4 * np.sin(2 * np.pi * 2 * midi(m) * t) + 0.15 * np.sin(2 * np.pi * 3 * midi(m) * t) for m in ms)
    return s * np.minimum(1, t / 0.004) * np.exp(-t * 11) * g
def bass(m, d, g=0.3):
    t = tt(d); f = midi(m); s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.minimum(1, t / 0.008) * np.exp(-t * 5) * g
def strings(ms, d, g=0.035):
    t = tt(d); s = sum(np.sin(2 * np.pi * midi(m) * t * (1 + dt) + 0.002 * np.sin(2 * np.pi * 5 * t)) for m in ms for dt in (-0.004, 0, 0.004))
    return s * np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.3).clip(0) * g
CH = [(41, [57, 60, 65]), (38, [57, 62, 65]), (46, [58, 62, 65]), (48, [55, 60, 64])]   # Fa, Re m, Si♭, Do
# melodía original de 4 compases (corcheas; None = silencio), se repite con variación en la 2.ª vuelta
MEL = [[72, 77, None, 77, 79, 77, 76, None], [74, None, 77, None, 81, 79, 77, None],
       [74, None, 77, 79, 81, None, 82, 81], [79, 77, 76, None, 72, None, None, None]]
MEL2 = [[81, None, 79, 77, 79, None, 81, 77], [74, None, 77, 81, 84, None, 81, None],
        [82, None, 81, 79, 77, None, 74, 77], [79, None, 76, None, 77, None, None, None]]
bar = 4 * beat; nbars = int(DUR / bar) + 1
for b in range(nbars):
    t0 = b * bar; root, tri = CH[b % 4]; full = b >= 1
    for k in range(8):   # cascabeles en corcheas, acento en las partes
        add(bells(1.0 if k % 2 == 0 else 0.6, k + b), t0 + k * beat / 2, 0.8 if k % 2 else 1.0, 1.0 if k % 2 else 0.8)
    mel = (MEL if (b // 4) % 2 == 0 else MEL2)[b % 4]
    for k, m in enumerate(mel):
        if m: add(glock(m, g=0.15 if k % 2 == 0 else 0.12), t0 + k * beat / 2, 1.0, 0.85)
    if full:
        add(strings([m + 12 for m in tri], bar + 0.3), t0, 0.9, 1.0)
        for k in range(4):
            add(kick(), t0 + k * beat)
            if k % 2: add(snare(), t0 + k * beat, 0.95, 1.0)
            add(piano(tri), t0 + k * beat + beat / 2, 0.85, 1.0)                                  # «pah» a contratiempo
            add(bass(root - 12 + (7 if k % 2 else 0), 0.9 * beat), t0 + k * beat)               # «oom» raíz–quinta
    if b % 8 == 7:
        for k in range(8): add(bells(0.9, k), t0 + 3 * beat + k * beat / 8)
mix = np.stack([L, R], 1); mix /= np.abs(mix).max() / 0.9
fo = int(2 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
wav = os.path.join(ROOT, 'tmp', 'musica25.wav'); os.makedirs(os.path.dirname(wav), exist_ok=True)
with wave.open(wav, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
out = os.path.join(ROOT, 'audio', 'musica25.mp3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '192k', out], check=True)
print('->', os.path.relpath(out, ROOT), f'{DUR:.1f} s, {BPM} BPM')
