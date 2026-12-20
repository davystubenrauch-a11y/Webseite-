"""Video 01 „Der 15.000-€-Reality-Check“: kompletter Ton, mit numpy selbst synthetisiert (keine fremden Samples, keine Stimme).
Raster: 100 BPM (0,6 s je Schlag), Takt 1 beginnt bei 1,8 s. Schnitte: 1,8 / 4,2 / 8,4 / 11,4 / 14,7 s.
0–1,8 s dumpfer Raumklang, ein dumpfer Schlag je Wort, bei 1,6 s scharfer Whoosh, bei 1,8 s Bass-Drop · 1,8–4,2 s Klick je Zeile, Beat setzt trocken ein ·
4,2–8,4 s Puls mit Zupf-Figur · 8,4–11,4 s Swish je Text · 11,4 s Karte, 12,6–12,9 s Stille, 12,9 s Thump („ab 399 €“) ·
14,7 s CTA, bei 16,2 s ein einziger Klavier-/Sub-Akkord, der ausklingt. Ergebnis: public/audio.mp3"""
import os, subprocess, wave
import numpy as np

SR = 48000; DUR = 18.0; N = int(DUR * SR); BEAT = 0.6; T0 = 1.8
here = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(11)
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

def kick(g=1.0):
    t = tt(0.3); return (sweep(0.3, 150, 48, 28) * np.exp(-t * 11) + sweep(0.3, 420, 150, 40) * np.exp(-t * 30) * 0.35 + noise(0.3, 1800, 5000) * np.exp(-t * 120) * 0.2) * g
def hat(g=1.0):
    t = tt(0.05); return noise(0.05, 7000, 13000) * np.exp(-t * 90) * g
def rim(g=1.0):
    t = tt(0.08); return (np.sin(2 * np.pi * 1750 * t) * np.exp(-t * 70) * 0.6 + noise(0.08, 2200, 7000) * np.exp(-t * 110)) * g
def click():
    t = tt(0.07); return np.sin(2 * np.pi * 2500 * t) * np.exp(-t * 110) + noise(0.07, 3000, 9000) * np.exp(-t * 190) * 0.7
def pop():
    t = tt(0.12); return sweep(0.12, 1400, 620, 22) * np.exp(-t * 36)
def thud(g=1.0):                                                           # dumpfer Schlag je Wort
    t = tt(0.22); return (sweep(0.22, 210, 92, 24) * np.exp(-t * 17) + noise(0.22, 500, 1600) * np.exp(-t * 70) * 0.35) * g
def swish(d=0.3, lo=1600, hi=9000):
    t = tt(d); return noise(d, lo, hi) * np.sin(np.pi * t / d) ** 2
def pluck(m, g=1.0):
    t = tt(0.26); f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 20) + 0.16 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 34)) * np.exp(-t * 15) * np.minimum(1, t / 0.004) * g
def sub(m, d=0.5, g=1.0):
    t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) + 0.22 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 8)) * np.exp(-t * 5.5) * np.minimum(1, t / 0.008) * g
def piano(m, d, g=1.0):
    t = tt(d); f = hz(m); y = np.zeros(len(t))
    for n in range(1, 8): y += np.sin(2 * np.pi * f * n * (1 + 0.0004 * n * n) * t) / n ** 1.25 * np.exp(-t * (1.1 + 0.55 * n))
    return y * np.minimum(1, t / 0.004) * g

# ---- Hook (0–1,8 s): Raumklang, ein Schlag je Wort, Whoosh bei 1,6 s ----
t = tt(1.8)
room = noise(1.8, 70, 520) * 0.5 + np.sin(2 * np.pi * 55 * t) * 0.35 + np.sin(2 * np.pi * 110.3 * t) * 0.2 + np.sin(2 * np.pi * 164.6 * t) * 0.1
add(0, room * np.minimum(1, t / 0.04) * (0.7 + 0.3 * t / 1.8), 0.3)
for at, g in ((0, .8), (.15, .6), (.30, .6), (.45, .6), (.60, .65), (.80, 1.15)): add(at, thud(g), 0.62)
tb = tt(0.5); add(0.80, (sweep(0.5, 130, 55, 9) * np.exp(-tb * 6) + noise(0.5, 900, 4000) * np.exp(-tb * 30) * 0.25), 0.6)   # die Zahl landet
tw = tt(0.2); add(1.6, noise(0.2, 2200, 12000) * (tw / 0.2) ** 2.4, 0.62)
# ---- 1,8 s: Bass-Drop, zugleich Schlag 1 ----
td = tt(1.0); drop = sweep(1.0, 140, 42, 7) * np.exp(-td * 3.6) + sweep(1.0, 330, 84, 15) * np.exp(-td * 9) * 0.55 + noise(1.0, 1500, 8000) * np.exp(-td * 45) * 0.3
add(1.8, drop, 0.95)

# ---- Beat: Takte ab 1,8 s. bars: (Grundton der Zupf-Figur, Bass) ----
ARP_A = [57, 64, 60, 64, 57, 64, 62, 64]; ARP_F = [57, 65, 60, 65, 57, 65, 60, 64]
def beat(b0, b1, level=1.0, arp=True, rimshot=True, kickg=0.8):
    """Schläge b0..b1 (gezählt ab 1,8 s, auch halbe)"""
    b = b0
    while b < b1 - 1e-6:
        at = T0 + b * BEAT; whole = abs(b - round(b)) < 1e-6; bar = int(b // 4); inbar = b - bar * 4
        if whole:
            add(at, kick(), kickg * level)
            if rimshot and int(round(inbar)) in (1, 3): add(at, rim(), 0.2 * level, 0.15)
            if int(round(inbar)) in (0, 2): add(at, sub(41 if bar in (2, 5) else 45), 0.34 * level)
        else:
            add(at, hat(), 0.26 * level, -0.12)
        if arp:
            notes = ARP_F if bar in (2, 5) else ARP_A; i = int(round(inbar * 2)) % 8
            add(at, pluck(notes[i]), 0.2 * level, 0.2 if i % 2 else -0.2)
        b += 0.5
beat(1, 4, 0.8, arp=False, rimshot=False)            # 2,4–4,2 s: trocken und minimal (Schlag 0 ist der Drop)
beat(4, 18, 1.0)                                     # 4,2–12,6 s
beat(19, 24, 0.85)                                   # 13,2–16,2 s
# Zeilen-Klicks (Open Loop) und Subtext
for at in (1.8, 1.95, 2.1, 2.25): add(at + 0.02, click(), 0.36)
add(2.7, pop(), 0.2)
# 4,2 s: MacBook gleitet herein
add(4.2, swish(1.1, 500, 5000) * np.exp(-tt(1.1) * 1.2), 0.3, -0.15)
add(5.4, pop(), 0.24)                                # Pill
# 8,4 s: Match-Cut
tw = tt(0.28); add(8.12, noise(0.28, 1500, 10000) * (tw / 0.28) ** 2.2, 0.42); add(8.4, thud(1.0), 0.5)
add(8.98, swish(0.3), 0.34, -0.2); add(10.18, swish(0.3, 2000, 10000), 0.34, 0.2)   # Swish je Text
# 11,4 s: Karte
add(11.4, sweep(0.7, 120, 46, 9) * np.exp(-tt(0.7) * 5), 0.6)
add(12.1, swish(0.26, 2500, 7000), 0.22, -0.1); add(12.24, swish(0.26, 2200, 6000), 0.2, 0.1)   # durchgestrichen
# 12,6–12,9 s Stille, dann Thump
a, b = int(12.56 * SR), int(12.6 * SR); mix[a:b] *= np.linspace(1, 0, b - a)[:, None]; mix[b:int(12.9 * SR)] = 0
tp = tt(0.7); thump = sweep(0.7, 110, 40, 16) * np.exp(-tp * 5.2) + sweep(0.7, 300, 96, 30) * np.exp(-tp * 13) * 0.6 + noise(0.7, 1200, 5000) * np.exp(-tp * 150) * 0.25
add(12.9, thump, 1.0)
add(13.5, pop(), 0.24)                               # „0 € Hosting/Monat“
# 14,7 s: CTA
add(14.7, rim(), 0.4); add(14.7, sub(45, 0.5), 0.3); add(15.3, pop(), 0.24); add(15.9, click(), 0.26)
# 16,2 s: ein einziger Klavier-/Sub-Akkord (a-Moll add9), klingt aus
for m, g in ((45, 1.0), (52, 0.8), (57, 0.8), (60, 0.7), (64, 0.7), (71, 0.5)): add(16.2, piano(m, 1.8, g), 0.2, (m - 58) / 60)
te = tt(1.8); add(16.2, (np.sin(2 * np.pi * 55 * te) + 0.4 * np.sin(2 * np.pi * 110 * te)) * np.exp(-te * 2.0) * np.minimum(1, te / 0.01), 0.42)
fade = int(0.35 * SR); mix[-fade:] *= (np.linspace(1, 0, fade) ** 1.5)[:, None]
mix /= np.abs(mix).max()
mix = np.tanh(mix * 2.2) / np.tanh(2.2) * 0.89          # weiche Begrenzung: dichter, ohne zu verzerren
with wave.open(os.path.join(here, 'audio_tmp.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(here, 'audio_tmp.wav'), '-b:a', '256k', os.path.join(here, 'public/audio.mp3')], check=True)
os.remove(os.path.join(here, 'audio_tmp.wav')); print('audio ok')
