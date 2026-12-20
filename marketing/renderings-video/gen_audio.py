"""Renderings-Reel: eigene Sounds (CAD-Stift, weicher Klick) + Musikbett (ruhiges Ambient, 95 BPM)
+ Sound-Plan src/sfx.json. Alles mit numpy synthetisiert, keine fremden Samples.
Whoosh/Riser/Impact/Tap/Click/Slide/Snap/Resolve kommen aus marketing/webseiten-video/public/sfx."""
import json, os, subprocess, wave
import numpy as np

SR = 48000
here = os.path.dirname(os.path.abspath(__file__))
TM = json.load(open(os.path.join(here, 'src/timing.json')))
AO, DUR, C = TM['AO'], TM['DUR'], TM['cue']
rng = np.random.default_rng(11)


def save(name, y, stereo=False):
    y = np.asarray(y, np.float64)
    if not stereo:
        y = np.stack([y, y], 1)
    y = np.clip(y, -1, 1)
    with wave.open(os.path.join(here, name), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype('<i2').tobytes())


def tt(d):
    return np.arange(int(d * SR)) / SR


def bandnoise(d, lo, hi):
    n = rng.standard_normal(int(d * SR))
    f = np.fft.rfft(n); fr = np.fft.rfftfreq(len(n), 1 / SR)
    f[(fr < lo) | (fr > hi)] = 0
    y = np.fft.irfft(f, len(n)); return y / (np.abs(y).max() + 1e-9)


# CAD-Stift: kurzer, rauer Strich (2–7 kHz), leicht unregelmäßig
t = tt(0.32)
env = np.minimum(1, t / 0.02) * np.minimum(1, (0.32 - t) / 0.06) * (0.75 + 0.25 * np.sin(2 * np.pi * 23 * t))
save('public/sfx/pen.wav', bandnoise(0.32, 2200, 7500) * env * 0.42)
# weicher Material-Klick (Holz/Glas, warm)
t = tt(0.25)
soft = (np.sin(2 * np.pi * 1320 * t) * 0.45 + np.sin(2 * np.pi * 2640 * t) * 0.15) * np.exp(-t * 28) + bandnoise(0.25, 2000, 8000) * np.exp(-t * 120) * 0.35
save('public/sfx/soft.wav', soft * 0.8)

# ---- Musikbett: warmes Ambient, 95 BPM ----
N = int(DUR * SR); T = np.arange(N) / SR; beat = 60 / 95
mix = np.zeros((N, 2))
def add(at, y, g=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i + len(y) <= 0: return
    if i < 0: y = y[-i:]; i = 0
    n = min(len(y), N - i)
    mix[i:i + n, 0] += y[:n] * g * (1 - pan) ; mix[i:i + n, 1] += y[:n] * g * (1 + pan)
def f(m): return 440 * 2 ** ((m - 69) / 12)
def pad(c, d, bright=1.0):
    t = tt(d); y = np.zeros(len(t))
    for m in c:
        for det in (-0.07, 0.07):
            fr = f(m + det)
            y += np.sin(2 * np.pi * fr * t) + 0.18 * bright * np.sin(2 * np.pi * 2 * fr * t) + 0.06 * bright * np.sin(2 * np.pi * 3 * fr * t)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.4)
    return y / (len(c) * 2) * env
chords = [[49, 56, 60, 65], [46, 53, 56, 61], [42, 49, 54, 58], [44, 51, 56, 60]]  # Db maj7 · Bbm7 · Gb maj7 · Ab
bar = 4 * beat
v = lambda k: C[k] + AO
for i, bt in enumerate(np.arange(0.0, DUR, bar)):
    c = chords[i % 4]
    add(bt, pad(c, bar + 1.5, 0.6 if bt < v('wipe') else 1.0), 0.55)
    add(bt, np.sin(2 * np.pi * f(c[0] - 12) * tt(bar + 1.0)) * np.minimum(1, tt(bar + 1.0) / 0.8) * np.minimum(1, (bar + 1.0 - tt(bar + 1.0)) / 1.0), 0.22)
# leiser Puls (Herzschlag) ab der Grundriss-Szene, Pause im Hook und auf der Endkarte
kt = tt(0.5); kick = np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-kt * 30)) / SR) * np.exp(-kt * 9)
for bt in np.arange(v('wipe'), v('end') - 0.2, beat):
    add(bt, kick, 0.22)
# feine Glöckchen-Arpeggien (sparsam)
for j, bt in enumerate(np.arange(v('grund'), v('end'), beat * 2)):
    c = chords[int(bt // bar) % 4]; m = c[[1, 3, 2, 3][j % 4]] + 24
    tb = tt(1.2); add(bt, np.sin(2 * np.pi * f(m) * tb) * np.exp(-tb * 4), 0.035, pan=0.4 * np.sin(j))
# warmer Akkord-Schwall genau zum Messing-Scan (baut sich auf, Höhepunkt beim Reveal)
d = v('scan1') - v('scan0') + 2.5; ts = tt(d)
sw = pad([49, 56, 60, 65, 68, 72], d, 1.2) * 0 + 0
y = np.zeros(len(ts))
for m in [49, 56, 60, 65, 68, 72]:
    y += np.sin(2 * np.pi * f(m) * ts) + 0.2 * np.sin(2 * np.pi * 2 * f(m) * ts)
rise = (ts / (v('scan1') - v('scan0'))).clip(0, 1) ** 1.8
fall = np.exp(-np.maximum(0, ts - (v('scan1') - v('scan0'))) * 1.3)
add(v('scan0'), y / 6 * rise * fall, 0.75)
# Endkarte: ruhiger Schlussakkord
te = tt(DUR - v('end')); ye = pad([49, 56, 60, 65, 72], DUR - v('end'), 1.0)
add(v('end'), ye, 0.7)
# Hook dumpfer (Tiefpass ~1 kHz) bis zum Lichtwisch
fl = int(v('wipe') * SR)
for ch in range(2):
    part = mix[:fl, ch]; F = np.fft.rfft(part); fr = np.fft.rfftfreq(len(part), 1 / SR)
    F *= 1 / np.sqrt(1 + (fr / 1000) ** 4); mix[:fl, ch] = np.fft.irfft(F, len(part)) * 0.8
mix *= (np.minimum(1, T / 0.8) * np.minimum(1, np.maximum(0, (DUR - T) / 1.6)))[:, None]
mix /= np.abs(mix).max() * 1.12
save('music_tmp.wav', mix, stereo=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(here, 'music_tmp.wav'), '-b:a', '192k', os.path.join(here, 'public/music_renderings.mp3')], check=True)
os.remove(os.path.join(here, 'music_tmp.wav'))

# ---- Sound-Plan (Videozeit) ----
W = lambda x: round(x + AO - 0.12, 3)
r = lambda x: round(x, 3)
plan = [
    ['whoosh_low', 0.05, 0.8], ['whoosh_low', W(0.0), 0.6], ['whoosh_low', W(C['blind'] - 0.85), 0.45], ['impact', r(v('blind')), 0.5],
    ['whoosh_low', W(4.4), 0.5], ['snap', r(v('passt') - 0.15), 0.5], ['whoosh_low', W(C['passt'] - 0.15), 0.7],
    ['riser15', r(v('wipe') - 1.5), 0.85], ['whoosh_low', W(C['wipe']), 0.9],
] + [['pen', r(v('grund') - 0.85 + i * 0.22), 0.55] for i in range(4)] + [
    ['whoosh_low', W(8.1), 0.7],
] + [['pen', r(v('grund') + 0.75 + i * 0.27), 0.5 + 0.1 * (i % 2)] for i in range(7)] + [
    ['whoosh_low', W(C['raum']), 0.5],
    ['riser15', r(v('snap') - 1.5), 0.8], ['whoosh_low', W(C['snap'] - 0.15), 0.8], ['snap', r(v('snap')), 0.9],
    ['impact', r(v('scan1')), 0.9], ['resolve', r(v('scan1') + 0.02), 0.35],
    ['whoosh_low', W(C['macro']), 0.7], ['whoosh_low', W(16.2), 0.5], ['whoosh_low', W(16.9), 0.45], ['whoosh_low', W(17.35), 0.55],
    ['soft', r(v('matClick')), 1.0], ['tap', r(v('matClick')), 0.5], ['tap', r(v('sl0')), 0.6], ['slide', r(v('sl0') + 0.05), 0.55], ['soft', r(v('sl1')), 0.6],
    ['whoosh_low', W(C['fehler']), 0.5], ['whoosh_low', W(21.3), 0.8], ['slide', r(v('vorlage') + 0.2), 0.45], ['whoosh_low', W(22.6), 0.45], ['whoosh_low', W(23.9), 0.45],
    ['riser15', r(v('ob') - 1.5), 0.8], ['whoosh_low', W(24.45), 0.9], ['whoosh_low', W(C['wohn'] - 0.1), 0.8], ['whoosh_low', W(C['haus'] - 0.1), 0.8],
    ['whoosh_low', W(C['sicher']), 0.6],
    ['riser15', r(v('end') - 1.5), 0.9], ['whoosh_low', W(28.75), 0.9], ['impact', r(v('end')), 1.0], ['resolve', r(v('end') + 0.03), 0.45],
    ['tap', r(v('click')), 1.0], ['soft', r(v('click') + 0.01), 0.7],
]
json.dump(plan, open(os.path.join(here, 'src/sfx.json'), 'w'))
print('ok', len(plan), 'sounds')
