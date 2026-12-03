#!/usr/bin/env python3
"""Música original sintetizada del vídeo 23 «Se acabó comprar a ciegas» (animada y con pulso, nada lenta): 128 BPM,
   bombo a negras, charles en corcheas y semicorcheas, palmas en 2 y 4, bajo en corcheas que empuja, arpegio «pluck» en
   semicorcheas y acordes brillantes (Do – Sol – La m – Fa); redoble de palmas cada 8 compases.
   Entrada de 1 compás solo con arpegio y charles; después todo. Determinista (semilla fija).
   Uso: python3 audio/v23_music.py [segundos]   -> audio/musica23.mp3 (estéreo, 48 kHz)"""
import os, sys, subprocess, wave
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, BPM = 48000, 128
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 72.0
beat = 60 / BPM; N = int(DUR * SR)
L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(23)
def add(sig, t0, gl=1.0, gr=1.0):
    a = int(t0 * SR)
    if a >= N: return
    n = min(len(sig), N - a); L[a:a + n] += sig[:n] * gl; R[a:a + n] += sig[:n] * gr
tt = lambda d: np.arange(int(d * SR)) / SR
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
def kick():
    t = tt(0.35); f = 45 + 110 * np.exp(-t * 28); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.9
def hat(op=False):
    d = 0.18 if op else 0.05; t = tt(d); x = rng.standard_normal(len(t)); x = x - np.convolve(x, np.ones(3) / 3, 'same')
    return x * np.exp(-t * (18 if op else 70)) * 0.16
def clap():
    t = tt(0.25); x = rng.standard_normal(len(t)); x = x - np.convolve(x, np.ones(4) / 4, 'same')
    env = sum(np.exp(-np.maximum(t - o, 0) * 60) * (t >= o) for o in (0, 0.012, 0.024)) * 0.5 + np.exp(-t * 14) * 0.6
    return x * env * 0.28
def pluck(m, d=0.22, g=0.18):
    t = tt(d); f = midi(m); s = np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(2 * np.pi * 2 * f * t) * 0.3 + np.sin(2 * np.pi * f * t)
    s = np.convolve(s, np.ones(6) / 6, 'same'); return s * np.exp(-t * 14) * g
def bass(m, d, g=0.32):
    t = tt(d); f = midi(m); s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * np.sign(np.sin(2 * np.pi * f * t))
    return s * np.minimum(1, t / 0.01) * np.exp(-t * 3) * g
def pad(ms, d, g=0.05):
    t = tt(d); s = sum(np.sin(2 * np.pi * midi(m) * t * (1 + dt)) for m in ms for dt in (-0.003, 0.003))
    return s * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.4).clip(0) * g
CH = [(48, [55, 60, 64]), (55, [55, 59, 62]), (57, [57, 60, 64]), (53, [53, 57, 60])]   # Do, Sol, La m, Fa
bar = 4 * beat; nbars = int(DUR / bar) + 1
for b in range(nbars):
    t0 = b * bar; root, tri = CH[b % 4]; full = b >= 1
    add(pad([m + 12 for m in tri], bar + 0.3), t0, 0.9, 1.0)
    arp = [tri[0] + 12, tri[1] + 12, tri[2] + 12, tri[1] + 24, tri[2] + 12, tri[1] + 12, tri[0] + 24, tri[2] + 12]
    for k in range(16):
        add(pluck(arp[k % 8], g=0.16 if k % 4 == 0 else 0.11), t0 + k * beat / 4, 0.7 if k % 2 else 1.0, 1.0 if k % 2 else 0.7)
    for k in range(4):
        add(hat(), t0 + k * beat + beat / 2, 0.8, 1.0)
        if full:
            add(kick(), t0 + k * beat)
            if k % 2: add(clap(), t0 + k * beat, 1.0, 0.95)
            add(hat(), t0 + k * beat + beat / 4, 1.0, 0.7)
    if full:
        for k8 in range(8):   # bajo en corcheas con salto de octava a contratiempo
            add(bass(root - 12 + (12 if k8 % 2 else 0), 0.45 * beat, g=0.3 if k8 % 2 == 0 else 0.22), t0 + k8 * beat / 2)
    if b % 8 == 7:
        add(hat(True), t0 + 3.5 * beat)
        for k in range(4): add(clap(), t0 + 3 * beat + k * beat / 4, 0.9, 1.0)
mix = np.stack([L, R], 1); mix /= np.abs(mix).max() / 0.9
fo = int(2 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
wav = os.path.join(ROOT, 'tmp', 'musica23.wav'); os.makedirs(os.path.dirname(wav), exist_ok=True)
with wave.open(wav, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
out = os.path.join(ROOT, 'audio', 'musica23.mp3')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '192k', out], check=True)
print('->', os.path.relpath(out, ROOT), f'{DUR:.1f} s, {BPM} BPM')
