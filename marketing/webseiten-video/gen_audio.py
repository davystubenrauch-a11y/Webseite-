"""Erzeugt die UI-Sounds (public/sfx/*.wav) und das Platzhalter-Musikbett (public/music_webseiten.mp3).
Alles selbst synthetisiert (numpy), keine fremden Samples. Zeiten kommen aus src/timing.json."""
import json, os, subprocess, wave
import numpy as np

SR = 48000
here = os.path.dirname(os.path.abspath(__file__))
TM = json.load(open(os.path.join(here, 'src/timing.json')))
AO, DUR, C = TM['AO'], TM['DUR'], TM['cue']
os.makedirs(os.path.join(here, 'public/sfx'), exist_ok=True)
rng = np.random.default_rng(7)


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


# --- UI-Sounds (hörbar auf Handy-Lautsprechern: Energie zwischen 1 und 8 kHz) ---
t = tt(0.09); click = (bandnoise(0.09, 1800, 7000) * np.exp(-t * 90) + 0.5 * np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 120)) * 0.9
save('public/sfx/click.wav', click)
t = tt(0.3); fr = bandnoise(0.3, 900, 6000) * np.exp(-t * 30) * 0.6 + np.sin(2 * np.pi * 180 * t) * np.exp(-t * 25) * 0.5
fr[:len(click)] += click; save('public/sfx/freeze.wav', fr * 0.8)
t = tt(0.9); env = np.sin(np.pi * np.clip(t / 0.9, 0, 1)) ** 2
wh = bandnoise(0.9, 1500, 9000); sweep = np.cos(2 * np.pi * np.cumsum(600 + 3000 * t / 0.9) / SR)
save('public/sfx/whoosh.wav', (wh * 0.7 + 0.15 * sweep * bandnoise(0.9, 200, 4000)) * env * 0.55)
t = tt(0.8); ping = (np.sin(2 * np.pi * 1760 * t) + 0.4 * np.sin(2 * np.pi * 3520 * t)) * np.exp(-t * 6) * 0.35
save('public/sfx/scan.wav', ping)
t = tt(0.15); pop = np.sin(2 * np.pi * (900 + 900 * np.exp(-t * 40)) * t) * np.exp(-t * 35) * 0.5
save('public/sfx/pop.wav', pop)
t = tt(0.6); warn = (np.sin(2 * np.pi * 1046 * t) * (t < .12) + np.sin(2 * np.pi * 784 * t) * (t >= .12)) * np.exp(-np.maximum(0, t - .12) * 8) * 0.28
save('public/sfx/warn.wav', warn)
t = tt(0.06); tick = bandnoise(0.06, 2500, 8000) * np.exp(-t * 140) * 0.35
save('public/sfx/tick.wav', tick)
t = tt(0.7); sl = bandnoise(0.7, 600, 5000) * np.sin(np.pi * t / 0.7) ** 1.5 * 0.4
save('public/sfx/slide.wav', sl)
t = tt(1.6); rz = bandnoise(1.6, 800, 9000) * (t / 1.6) ** 2.5 * 0.5 + np.sin(2 * np.pi * np.cumsum(200 + 1400 * (t / 1.6) ** 2) / SR) * (t / 1.6) ** 2 * 0.25
save('public/sfx/riser.wav', rz)
t = tt(0.5); snap = bandnoise(0.5, 1200, 10000) * np.exp(-t * 45) * 0.9 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 9) * 0.7
save('public/sfx/snap.wav', snap)
for i, m in enumerate([76, 79, 83]):  # E5 G5 H5, ansteigend
    f = 440 * 2 ** ((m - 69) / 12); t = tt(1.4)
    ch = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t * 3.2) * 0.3
    ch[:len(click)] += click * 0.6
    save(f'public/sfx/chime{i + 1}.wav', ch)
t = tt(3.0); res = (np.sin(2 * np.pi * 55 * t) * 0.8 + np.sin(2 * np.pi * 110 * t) * 0.3 + np.sin(2 * np.pi * 220 * t) * 0.12) * np.exp(-t * 1.1) * np.minimum(1, t / 0.02) * 0.6
res += bandnoise(3.0, 2000, 8000) * np.exp(-t * 4) * 0.08
save('public/sfx/resolve.wav', res)

# --- Musikbett 120 BPM: im Diagnose-Teil gefiltert und leise, ab „Wir drehen das um“ offen ---
N = int(DUR * SR); T = np.arange(N) / SR; beat = 0.5
flip = C['umdrehen'] + AO
mix = np.zeros(N)
def add(at, y, g=1.0):
    i = int(at * SR)
    if i >= N: return
    n = min(len(y), N - i); mix[i:i + n] += y[:n] * g
kick_t = tt(0.4); kick = np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-kick_t * 28)) / SR) * np.exp(-kick_t * 8)
hat = bandnoise(0.05, 6000, 14000) * np.exp(-tt(0.05) * 90)
chords = [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 60]]  # Dm · Bb · C · Am
def tone(m, d, saw=False):
    t = tt(d); f = 440 * 2 ** ((m - 69) / 12)
    if saw:
        return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 9))
    return np.sin(2 * np.pi * f * t)
for k, bt in enumerate(np.arange(0.0, DUR, beat)):
    open_ = bt >= flip
    if bt >= 1.0 and bt < DUR - 2.5:
        add(bt, kick, 0.55 if open_ else 0.32)
        add(bt + beat / 2, hat, 0.16 if open_ else 0.05)
    if k % 8 == 0:  # Pad, 4 Sekunden je Akkord
        c = chords[(k // 8) % 4]; d = 4.6
        pad = sum(tone(m, d, True) for m in c) / 10
        env = np.minimum(1, tt(d) / 0.6) * np.minimum(1, (d - tt(d)) / 0.8)
        add(bt, pad * env, 0.32)
        add(bt, tone(c[0] - 12, d) * env, 0.35)
    if open_ and bt < DUR - 3:  # Arpeggio nur im offenen Teil
        c = chords[(k // 8) % 4]; m = c[[0, 2, 3, 1][k % 4]] + 12
        a = tone(m, 0.4) * np.exp(-tt(0.4) * 9)
        add(bt, a, 0.12); add(bt + beat / 2, tone(m + 7, 0.3) * np.exp(-tt(0.3) * 10), 0.06)
# Filter: vor dem Umschwung dumpf (Tiefpass ~900 Hz), danach offen
fl = int(flip * SR)
spec_part = mix[:fl]
F = np.fft.rfft(spec_part); fr = np.fft.rfftfreq(len(spec_part), 1 / SR)
F *= 1 / np.sqrt(1 + (fr / 900) ** 4)
mix[:fl] = np.fft.irfft(F, len(spec_part)) * 0.75
mix *= np.minimum(1, T / 1.0) * np.minimum(1, np.maximum(0, (DUR - T) / 2.0))
mix /= np.abs(mix).max() * 1.1
st = np.stack([mix, np.roll(mix, int(0.012 * SR))], 1)
save('music_tmp.wav', st, stereo=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(here, 'music_tmp.wav'), '-b:a', '192k', os.path.join(here, 'public/music_webseiten.mp3')], check=True)
os.remove(os.path.join(here, 'music_tmp.wav'))

# --- Sound-Plan (Videozeit) für Remotion ---
v = lambda k: round(C[k] + AO, 3)
plan = [
    ['whoosh', 0.05, 0.8], ['freeze', v('click1'), 1.0], ['whoosh', v('f1') - 0.15, 0.6], ['scan', v('scan'), 0.8], ['pop', v('slogan'), 0.7], ['pop', v('badge1'), 0.8],
    ['whoosh', v('f2') - 0.15, 0.6], ['click', v('w1'), 0.7], ['click', v('w2'), 0.7], ['click', v('w3'), 0.7], ['click', v('infoClick'), 1.0],
] + [['tick', round(v('infoClick') + 0.3 + i * 0.11, 3), 0.8] for i in range(9)] + [
    ['pop', v('cookie'), 0.8], ['warn', v('pin1'), 0.9], ['click', v('pdf'), 0.6], ['warn', v('pin2'), 0.9],
    ['slide', v('handy'), 0.9], ['warn', v('stall') + 0.6, 0.5], ['slide', v('drift'), 0.5],
    ['riser', v('flash') - 1.6, 0.8], ['snap', v('flash'), 1.0],
    ['chime1', v('fix1'), 0.9], ['chime2', v('fix2'), 0.9], ['chime3', v('fix3'), 0.9], ['pop', v('trust'), 0.6],
    ['whoosh', v('refs'), 0.6], ['whoosh', v('studio') - 0.1, 0.45], ['whoosh', v('dienst') - 0.1, 0.45],
    ['resolve', v('final'), 0.9], ['click', v('finalClick'), 1.0],
]
json.dump(plan, open(os.path.join(here, 'src/sfx.json'), 'w'))
print('ok', len(plan), 'sounds')
