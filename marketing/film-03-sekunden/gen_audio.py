"""Film 01 „0,3 Sekunden“: kompletter Ton, mit numpy selbst synthetisiert (keine fremden Samples, keine Stimme).
0,23 s ein mechanischer Uhren-Tick, 0,53 s harter Stopp · 2,2 s tiefer Sub-Bass (mit Obertönen, damit er auf Handy-Lautsprechern hörbar bleibt) ·
4,2 s Wisch, danach warmer Puls alle 0,8 s (4,2 / 5,0 / 5,8 / 6,6 / 7,4 / 8,2 s; Match-Cuts auf 5,8 und 7,4 s) ·
9,0 s Schlag auf den Schnitt, ruhiger Akkord · 11,2 s alles bricht ab, ein tiefer Ton klingt aus. Ergebnis: public/audio.mp3"""
import os, subprocess, wave
import numpy as np

SR = 48000; DUR = 13.0; N = int(DUR * SR)
here = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(3)
mix = np.zeros((N, 2))
def tt(d): return np.arange(int(d * SR)) / SR
def add(at, y, g=1.0, pan=0.0):
    i = int(round(at * SR))
    if i >= N or i < 0: return
    n = min(len(y), N - i)
    mix[i:i + n, 0] += y[:n] * g * (1 - pan); mix[i:i + n, 1] += y[:n] * g * (1 + pan)
def noise(d, lo, hi):
    n = rng.standard_normal(int(d * SR)); f = np.fft.rfft(n); fr = np.fft.rfftfreq(len(n), 1 / SR)
    f[(fr < lo) | (fr > hi)] = 0; y = np.fft.irfft(f, len(n)); return y / (np.abs(y).max() + 1e-9)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def sweep(d, f0, f1, k): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * k)) / SR)

def tick():                                                                 # Uhrwerk: heller Anschlag + kurzer Körper
    t = tt(0.09)
    return (np.sin(2 * np.pi * 5200 * t) * np.exp(-t * 260) * 0.8 + np.sin(2 * np.pi * 2350 * t) * np.exp(-t * 150) * 0.6
            + np.sin(2 * np.pi * 880 * t) * np.exp(-t * 90) * 0.25 + noise(0.09, 3500, 11000) * np.exp(-t * 420) * 0.7)
def stop():                                                                 # harter Stopp: Drücker rastet ein, trocken, mit Gewicht
    t = tt(0.5)
    return (np.sin(2 * np.pi * 3100 * t) * np.exp(-t * 190) * 0.7 + noise(0.5, 1800, 9000) * np.exp(-t * 240) * 0.9
            + np.sin(2 * np.pi * 1250 * t) * np.exp(-t * 120) * 0.5 + sweep(0.5, 190, 62, 30) * np.exp(-t * 16) * 1.0
            + sweep(0.5, 380, 124, 30) * np.exp(-t * 26) * 0.4)
def soft_tick(g=1.0):
    t = tt(0.05); return (np.sin(2 * np.pi * 2900 * t) * np.exp(-t * 170) + noise(0.05, 4000, 10000) * np.exp(-t * 300) * 0.5) * g
def whoosh(d, lo, hi, peak=0.6):
    t = tt(d); env = np.where(t < d * peak, (t / (d * peak)) ** 2.2, ((d - t) / (d * (1 - peak))) ** 1.6)
    return noise(d, lo, hi) * env
def bell(m, d=1.6, g=1.0):                                                  # weicher, warmer Zupfton
    t = tt(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 7) + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 12)) * np.exp(-t * 3.2) * np.minimum(1, t / 0.012) * g
def subn(m, d, g=1.0, dec=3.0):
    t = tt(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.55 * np.sin(2 * np.pi * 2 * f * t) + 0.3 * np.sin(2 * np.pi * 3 * f * t) + 0.14 * np.sin(2 * np.pi * 4 * f * t)) * np.exp(-t * dec) * np.minimum(1, t / 0.02) * g
def pad(notes, d, att=0.5, rel=0.3):
    t = tt(d); y = np.zeros(len(t))
    for i, m in enumerate(notes):
        f = hz(m); ph = rng.uniform(0, 6.28)
        y += np.sin(2 * np.pi * f * t + ph) + 0.5 * np.sin(2 * np.pi * f * 1.004 * t) + 0.22 * np.sin(2 * np.pi * 2 * f * t + ph) + 0.08 * np.sin(2 * np.pi * 3 * f * t)
    env = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel)
    return y / len(notes) * env

# ---- 0–2,2 s Hook: fast still, ein Tick, harter Stopp ----
t = tt(2.2); add(0, noise(2.2, 80, 900) * 0.012 * np.minimum(1, t / 0.05))                         # kaum hörbarer Raum, keine digitale Stille
add(14 / 60, tick(), 0.6)
add(32 / 60, stop(), 0.5)
ts = tt(1.5); add(32 / 60, (np.sin(2 * np.pi * 55 * ts) + 0.5 * np.sin(2 * np.pi * 110 * ts) + 0.25 * np.sin(2 * np.pi * 165 * ts)) * np.exp(-ts * 2.6) * np.minimum(1, ts / 0.01), 0.22)   # der Raum nach dem Stopp
add(46 / 60 - 0.05, whoosh(0.5, 300, 2600, 0.35), 0.10)                                             # die Zeile schiebt sich hoch

# ---- 2,2–4,2 s: Sub-Bass setzt ein und schwillt an ----
t = tt(2.1); sw = np.minimum(1, t / 0.7) ** 1.5 * (0.75 + 0.25 * t / 2.1)
bass = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 110 * t) + 0.42 * np.sin(2 * np.pi * 165 * t) + 0.2 * np.sin(2 * np.pi * 220.4 * t) + 0.1 * np.sin(2 * np.pi * 330 * t)) * sw
bass *= np.minimum(1, (2.1 - t) / 0.12)
add(2.2, bass, 0.30)
add(2.2, noise(2.1, 150, 1200) * sw * np.minimum(1, (2.1 - t) / 0.12), 0.03)
for at in (2.3, 2.633, 2.967): add(at, soft_tick(), 0.16)

# ---- 4,2 s: diagonaler Wisch, dann der warme Puls ----
add(4.2 - 0.16, whoosh(0.62, 1400, 11000, 0.4), 0.26)
add(4.2, subn(33, 1.2, dec=4), 0.22)
A = [45, 52, 57, 61, 64, 71]                                                # A-Dur add9
t = tt(4.8); pulse = 0.42 + 0.58 * np.exp(-((t % 0.8) / 0.8) * 3.2) * np.minimum(1, (t % 0.8) / 0.03)
add(4.2, pad(A, 4.8, att=0.25, rel=0.03) * pulse, 0.50)
MEL = [76, 73, 71, 76, 69, 71]
for i in range(6):
    at = 4.2 + i * 0.8
    add(at, bell(MEL[i]), 0.25, pan=(-0.25, 0.25)[i % 2]); add(at, subn(33, 0.7, dec=6), 0.27)
    add(at + 0.4, bell(MEL[i] - 12, 0.9), 0.09, pan=(0.3, -0.3)[i % 2])
for at in (5.8, 7.4): add(at - 0.3, whoosh(0.52, 1800, 12000, 0.6), 0.26)                           # Match-Cuts
add(4.2 + 36 / 60, soft_tick(), 0.10)

# ---- 9,0 s: Schlag auf den Schnitt, ruhiger Akkord (D-Dur maj7) ----
tk = tt(0.4); add(9.0, sweep(0.4, 160, 46, 26) * np.exp(-tk * 9) + sweep(0.4, 440, 150, 40) * np.exp(-tk * 28) * 0.4 + noise(0.4, 1800, 7000) * np.exp(-tk * 110) * 0.3, 0.42)
add(9.0, pad([38, 50, 57, 61, 66, 69], 2.2, att=0.04, rel=0.02), 0.44)
add(9.0, bell(78, 2.0), 0.22); add(9.0 + 44 / 60, bell(73, 1.6), 0.19, pan=0.2); add(9.0 + 53 / 60, soft_tick(), 0.08)

# ---- 11,2 s: harter Schnitt. Ein tiefer Ton, der ausklingt ----
tk = tt(1.8); add(11.2, (sweep(1.8, 120, 55, 8) + 0.5 * sweep(1.8, 240, 110, 8) + 0.22 * sweep(1.8, 360, 165, 8)) * np.exp(-tk * 2.3) * np.minimum(1, tk / 0.006), 0.46)
add(11.2, noise(0.3, 1500, 6000) * np.exp(-tt(0.3) * 60), 0.2)
add(11.2 + 34 / 60, bell(57, 1.3), 0.12); add(11.2 + 34 / 60, bell(64, 1.3), 0.07)

fade = np.minimum(1, (DUR - np.arange(N) / SR) / 0.35)[:, None]             # Ende läuft in Stille aus (sauberer Loop)
mix /= np.abs(mix).max()
mix = np.tanh(mix * 1.5) / np.tanh(1.5) * fade                        # weiche Begrenzung: Spitzen (Stopp, Schlag) runter, der Rest rückt nach
mix *= 0.867
wav = os.path.join(here, 'out', 'audio.wav'); os.makedirs(os.path.dirname(wav), exist_ok=True)
with wave.open(wav, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '256k', os.path.join(here, 'public', 'audio.mp3')], check=True)
print('audio ok', DUR)
