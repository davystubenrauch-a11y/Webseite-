"""Video 01 „Website-Kontrast“: kompletter Ton, mit numpy selbst synthetisiert (keine fremden Samples, keine Stimme).
0–1,8 s Spannung + Zoom-Whoosh, bei 1,8 s Tape-Stop und Bass-Drop · 1,8–5,5 s helles Pad, Puls · 5,5–9,5 s Beat, Hit auf jeden
Schnitt (5,5 / 6,83 / 8,17) · 9,5 s Schluss-Hit, Klick bei 11,17 s, kein langes Ausfaden. Ergebnis: public/audio.mp3"""
import os, subprocess, wave
import numpy as np

SR = 48000; DUR = 12.5; N = int(DUR * SR)
here = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(7)
mix = np.zeros((N, 2))
def tt(d): return np.arange(int(d * SR)) / SR
def add(at, y, g=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    n = min(len(y), N - i)
    mix[i:i + n, 0] += y[:n] * g * (1 - pan); mix[i:i + n, 1] += y[:n] * g * (1 + pan)
def noise(d, lo, hi):
    n = rng.standard_normal(int(d * SR)); f = np.fft.rfft(n); fr = np.fft.rfftfreq(len(n), 1 / SR)
    f[(fr < lo) | (fr > hi)] = 0; y = np.fft.irfft(f, len(n)); return y / (np.abs(y).max() + 1e-9)
def hz(m): return 440 * 2 ** ((m - 69) / 12)

# ---- Hook: dunkler Ton + schneller Whoosh nach unten (Zoom-Out) ----
t = tt(1.8)
drone = (np.sin(2 * np.pi * 55 * t) * 0.5 + np.sin(2 * np.pi * 110.4 * t) * 0.28 + np.sin(2 * np.pi * 165.3 * t) * 0.14 + np.sin(2 * np.pi * 220.9 * t) * 0.1)
drone *= np.minimum(1, t / 0.05) * (0.55 + 0.45 * t / 1.8)
# Tape-Stop: die letzten 0,3 s fallen in der Tonhöhe ab
ts = tt(0.3); ph = 2 * np.pi * np.cumsum(110 * (1 - ts / 0.3) ** 1.6) / SR
stop = (np.sin(ph) * 0.5 + np.sin(2 * ph) * 0.3 + np.sin(4 * ph) * 0.15) * (1 - ts / 0.3) ** 0.5
drone[-len(ts):] = drone[-len(ts):] * (1 - ts / 0.3) + stop * 0.9
add(0, drone, 0.42)
tw = tt(0.95); sweep = np.sin(2 * np.pi * np.cumsum(2600 * np.exp(-tw * 4.2) + 180) / SR)
wh = noise(0.95, 300, 9000) * np.exp(-tw * 3.0) * np.minimum(1, tw / 0.03)
add(0.03, wh * 0.5 + sweep * np.exp(-tw * 4) * 0.25, 0.75)
add(0.0, noise(1.8, 3000, 9000) * (tt(1.8) / 1.8) ** 3 * 0.12)          # leises Anschwellen bis zum Schnitt
# ---- 1,8 s: Bass-Drop ----
td = tt(1.1); sub = np.sin(2 * np.pi * np.cumsum(95 * np.exp(-td * 7) + 42) / SR) * np.exp(-td * 3.2)
body = np.sin(2 * np.pi * np.cumsum(260 * np.exp(-td * 16) + 84) / SR) * np.exp(-td * 9)       # hörbar auf Handy-Lautsprechern
add(1.8, sub * 0.9 + body * 0.55 + noise(1.1, 1500, 8000) * np.exp(-td * 40) * 0.35, 0.95)

# ---- Pad (hell, ruhig): D-Dur add9, ab 1,8 s ----
def pad(notes, d, a=0.5, r=0.6):
    t = tt(d); y = np.zeros(len(t))
    for m in notes:
        for det in (-0.06, 0.06):
            f = hz(m + det); y += np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3 * f * t)
    return y / len(notes) / 2.6 * np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
add(1.85, pad([50, 57, 62, 66, 69, 76], 3.75, 0.35, 0.25), 0.5)
add(5.5, pad([47, 54, 62, 66, 69, 73], 2.67, 0.02, 0.2), 0.42)
add(8.167, pad([45, 52, 61, 64, 69, 76], 1.38, 0.02, 0.12), 0.42)
# ---- Schlagwerk ----
def kick(g=1.0):
    t = tt(0.36); return (np.sin(2 * np.pi * np.cumsum(150 * np.exp(-t * 26) + 48) / SR) * np.exp(-t * 9) + noise(0.36, 1800, 6000) * np.exp(-t * 90) * 0.3) * g
def hat(g=1.0):
    t = tt(0.06); return noise(0.06, 6500, 13000) * np.exp(-t * 70) * g
def snap(g=1.0):
    t = tt(0.22); return (noise(0.22, 1400, 7000) * np.exp(-t * 26) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.5) * g
def pop():
    t = tt(0.12); return np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 20) + 520) / SR) * np.exp(-t * 34)
def click():
    t = tt(0.09); return (np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 90) + noise(0.09, 2500, 9000) * np.exp(-t * 160) * 0.7)
BEAT = 2 / 3
# Reveal: weicher Puls ab 2,17 s (Raster endet genau auf dem Schnitt bei 5,5 s)
b = 5.5 - 5 * BEAT
while b < 5.49:
    add(b, kick(0.55), 0.6); add(b + BEAT / 2, hat(0.5), 0.22, 0.15); b += BEAT
# Proof-Cuts: voller Beat, Snap auf den Schnitt, Hats in Achteln
for i in range(6):
    at = 5.5 + i * BEAT
    add(at, kick(1.0), 0.8)
    if i % 2 == 0: add(at, snap(), 0.55); add(at + 0.05, pop(), 0.3, 0.1)
    for h in (0, 0.5): add(at + h * BEAT, hat(), 0.26 if h == 0 else 0.34, -0.12 if h else 0.12)
# MacBook schwenkt ins Bild (luftiger Whoosh)
tw = tt(0.8); add(1.86, noise(0.8, 1800, 8500) * np.sin(np.pi * tw / 0.8) ** 2 * np.exp(-tw * 1.5), 0.34, -0.2)
add(2.66, pop(), 0.16)                                                   # Subtext
# ---- 9,5 s: Schluss-Hit, dann Ruhe, Klick, hartes Ende ----
te = tt(1.6); end = np.sin(2 * np.pi * np.cumsum(120 * np.exp(-te * 9) + 46) / SR) * np.exp(-te * 2.2) + np.sin(2 * np.pi * 92 * te) * np.exp(-te * 3) * 0.4
add(9.5, end * 0.9 + noise(1.6, 1200, 7000) * np.exp(-te * 30) * 0.4, 0.9)
add(9.5, pad([50, 57, 62, 69], 2.7, 0.02, 1.2), 0.22)
add(10.0, pop(), 0.2)                                                    # Button erscheint
add(9.5 + 100 / 60, click(), 0.8)                                        # Klick auf den Button
# hartes, sauberes Ende
fade = int(0.05 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix /= np.abs(mix).max()
mix = np.tanh(mix * 2.2) / np.tanh(2.2) * 0.89          # weiche Begrenzung: dichter, ohne zu verzerren
with wave.open(os.path.join(here, 'audio_tmp.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(here, 'audio_tmp.wav'), '-b:a', '256k', os.path.join(here, 'public/audio.mp3')], check=True)
os.remove(os.path.join(here, 'audio_tmp.wav')); print('audio ok')
