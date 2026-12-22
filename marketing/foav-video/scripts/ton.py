"""Eigener Ton für die Reels: alles hier berechnet, nichts aus dem Netz, keine fremden Aufnahmen.
python3 scripts/ton.py <Video> [<Endung> …]   legt out/ton/<Video>.wav an und den Ton in out/final/<Video><Endung>.mp4.
Zeiten sind Frames bei 60 fps, 90 BPM (ein Schlag = 40 Frames). Werte passend zu src/tokens/foav-motion-tokens.ts."""
import os, re, subprocess, sys
import numpy as np
SR = 48000; FPS = 60
rng = np.random.default_rng(7)
t_ = lambda s: np.arange(int(s * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def farbe(n, mitte, breite):
    """Rauschen, dessen Tonhöhe wandert: mitte/breite sind Funktionen von 0…1 (Hz, Oktaven)."""
    N, H = 2048, 512; win = np.hanning(N); x = rng.standard_normal(n + 2 * N); y = np.zeros(n + 2 * N); f = np.fft.rfftfreq(N, 1 / SR) + 1
    for i in range(0, n + N, H):
        p = min(1, i / max(1, n)); g = np.exp(-0.5 * (np.log2(f / mitte(p)) / breite(p)) ** 2)
        y[i:i + N] += np.fft.irfft(np.fft.rfft(x[i:i + N] * win) * g) * win
    y = y[N // 2:N // 2 + n]; return y / (np.abs(y).max() + 1e-9)

def tief(x, fc):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / np.sqrt(1 + (f / fc) ** 6)
    return np.fft.irfft(X * (g[:, None] if x.ndim > 1 else g), len(x), axis=0)
hoch = lambda x, fc: x - tief(x, fc)

# ── Klänge ──
def klick():
    t = t_(.09); return .8 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90) + .5 * np.sin(2 * np.pi * 3700 * t) * np.exp(-t * 160) + .35 * rng.standard_normal(len(t)) * np.exp(-t * 700)
def tipp():
    t = t_(.05); return (.5 * rng.standard_normal(len(t)) * np.exp(-t * 260) + .5 * np.sin(2 * np.pi * rng.uniform(900, 1300) * t) * np.exp(-t * 130))
def wisch(s=.45, hoehe=1.0, spitze=.5):
    n = int(s * SR); p = np.arange(n) / n; env = np.where(p < spitze, (p / spitze) ** 2.2, ((1 - p) / (1 - spitze)) ** 1.8)
    return farbe(n, lambda q: hoehe * (500 + 3800 * np.sin(np.pi * min(1, q / (2 * spitze) if q < spitze else .5 + (q - spitze) / (2 * (1 - spitze)))) ** 1.4), lambda q: .8) * env
def schlag(s=1.6):
    t = t_(s); f = 46 + 95 * np.exp(-t * 16); ph = 2 * np.pi * np.cumsum(f) / SR
    tief_ = np.sin(ph) * np.exp(-t * 3.2); mitte = np.sin(2 * np.pi * 190 * t + 3 * np.exp(-t * 30)) * np.exp(-t * 14)
    knall = farbe(len(t), lambda q: 2400 * np.exp(-q * 4) + 200, lambda q: 1.4) * np.exp(-t * 11)
    return np.tanh(1.5 * (tief_ + .55 * mitte + .7 * knall))
def anstieg(s):
    n = int(s * SR); p = np.arange(n) / n; f = 110 * 2 ** (2.6 * p ** 1.6)
    ton = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR + k) / k for k in (1, 1.005, 2, 3)) / 3
    zitter = .65 + .35 * np.sin(2 * np.pi * np.cumsum(4 + 18 * p ** 2) / SR)
    return (farbe(n, lambda q: 400 * 2 ** (4.2 * q), lambda q: .9) * .9 + .45 * ton * zitter) * p ** 2.4
def glocke(m, s=1.8):
    t = t_(s); f = hz(m); return (np.sin(2 * np.pi * f * t + 1.6 * np.exp(-t * 7) * np.sin(2 * np.pi * f * 3.01 * t)) + .3 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 3)) * np.exp(-t * 2.8) * np.minimum(1, t * 400)
def plopp(m=76):
    t = t_(.22); f = hz(m) * (1 + .5 * np.exp(-t * 60)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 20)
def ausloeser():
    a = np.zeros(int(.2 * SR)); k = farbe(int(.03 * SR), lambda q: 3200, lambda q: 1.2) * np.exp(-t_(.03) * 120); a[:len(k)] += k; i = int(.075 * SR); a[i:i + len(k)] += .7 * k; return a
def brummen(s):
    t = t_(s); return (np.sign(np.sin(2 * np.pi * 100 * t)) * .4 + rng.standard_normal(len(t)) * .5 * (np.sin(2 * np.pi * 100 * t) > .6)) * np.minimum(1, (s - t) * 60)
def giessen(s):
    n = int(s * SR); t = t_(s); y = farbe(n, lambda q: 900 + 900 * q, lambda q: 1.1) * .5
    for _ in range(int(s * 26)):
        i = rng.integers(0, max(1, n - 4000)); u = t_(.06); f = rng.uniform(500, 900) * (1 + .7 * i / n); b = np.sin(2 * np.pi * np.cumsum(f * (1 + 4 * u)) / SR) * np.exp(-u * 70) * rng.uniform(.1, .5); y[i:i + len(b)] += b
    return y * np.minimum(1, t * 8) * np.minimum(1, (s - t) * 8)
def krume():
    y = np.zeros(int(.35 * SR))
    for _ in range(16):
        i = int(rng.beta(1.2, 3) * .28 * SR); u = t_(.012); y[i:i + len(u)] += rng.standard_normal(len(u)) * np.exp(-u * 500) * rng.uniform(.2, 1)
    return hoch(y, 1500)
def kick():
    t = t_(.38); return np.tanh(1.8 * (np.sin(2 * np.pi * np.cumsum(48 + 130 * np.exp(-t * 38)) / SR) * np.exp(-t * 9) + .25 * rng.standard_normal(len(t)) * np.exp(-t * 400)))
def klatsch():
    t = t_(.25); return farbe(len(t), lambda q: 1900, lambda q: .7) * (np.exp(-t * 22) + .6 * np.exp(-np.abs(t - .012) * 300))
def hut(offen=False):
    t = t_(.22 if offen else .06); return hoch(rng.standard_normal(len(t)), 7000) * np.exp(-t * (18 if offen else 75)) * .5
def bass(m, s):
    t = t_(s); f = hz(m); return np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5) + .2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9))) * np.exp(-t * 1.6) * np.minimum(1, t * 200) * np.minimum(1, (s - t) * 60)
def flaeche(noten, s, hell=1400, an=.5, ab=.5):
    t = t_(s); y = np.zeros((len(t), 2))
    for m in noten:
        for c, d in ((0, -.06), (1, .06), (0, .03), (1, -.03)):
            f = hz(m + d); y[:, c] += sum(np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6)) / k for k in range(1, 7))
    y = tief(y, hell); y /= np.abs(y).max() + 1e-9
    return y * (np.minimum(1, t / an) * np.minimum(1, (s - t) / ab))[:, None]
def zupf(m, s=.5):
    t = t_(s); f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * (5 + 3 * k)) for k in range(1, 6)) * np.minimum(1, t * 600)

class Mischung:
    def __init__(s, frames):
        s.n = int(frames / FPS * SR); s.trocken = np.zeros((s.n, 2)); s.hall = np.zeros((s.n, 2)); s.musik = np.zeros((s.n, 2)); s.duck = np.ones(s.n)
    def _add(s, bus, y, frame, g, pan=0):
        i = int(frame / FPS * SR); y = np.stack([y * min(1, 1 - pan), y * min(1, 1 + pan)], 1) if y.ndim == 1 else y
        if i < 0: y = y[-i:]; i = 0
        k = min(len(y), s.n - i)
        if k > 0: bus[i:i + k] += y[:k] * g
    def fx(s, y, frame, g=.5, pan=0, raum=.25):
        s._add(s.trocken, y, frame, g, pan); s._add(s.hall, y, frame, g * raum, pan)
    def mus(s, y, frame, g=.5, pan=0, raum=.12):
        s._add(s.musik, y, frame, g, pan); s._add(s.hall, y, frame, g * raum, pan)
    def wisch(s, frame, laenge=27, g=.4, hoehe=1, pan=0):  # frame = lautester Moment
        s.fx(wisch(laenge / FPS, hoehe), frame - laenge / 2, g, pan)
    def anstieg(s, von, bis, g=.6): s.fx(anstieg((bis - von) / FPS), von, g, raum=.1)
    def text(s, frame, g=.13, n=7):  # Buchstaben fliegen ein
        s.fx(wisch(.3, 1.9), frame, g)
        for k in range(n): s.fx(tipp(), frame + 3 + k * 2.4, g * .5, pan=-.4 + .8 * k / n, raum=.1)
    def beat(s, von, bis, akkorde, g=1, hats=True, melodie=True, voll=True):
        """Groove ab `von`: jeder Akkord gilt vier Schläge."""
        k = 0
        while von + k * 20 < bis - 6:
            f = von + k * 20; a = akkorde[(k // 8) % len(akkorde)]; auf = k % 2 == 0
            if auf and (voll or k % 4 == 0):
                s.mus(kick(), f, .62 * g, raum=.02); i = int(f / FPS * SR); d = 1 - .55 * np.exp(-t_(.32) * 11); e = min(len(d), s.n - i); s.duck[i:i + e] = np.minimum(s.duck[i:i + e], d[:e])
            if k % 4 == 2 and voll: s.mus(klatsch(), f, .26 * g, raum=.4)
            if hats: s.mus(hut(k % 4 == 3), f + (0 if auf else 1.2), (.12 if auf else .2) * g, pan=.25, raum=.05)
            if k % 8 in (0, 3, 6): s.mus(bass(a[0] - 12 if a[0] > 45 else a[0], .55), f, .42 * g, raum=0)
            if melodie: s.mus(zupf(a[1 + (k * 2) % (len(a) - 1)] + 12), f, .13 * g, pan=-.35 if k % 4 < 2 else .35, raum=.6)
            k += 1
        for j in range(int(np.ceil((bis - von) / 160))):
            f = von + j * 160; l = min(160, bis - f); s.mus(flaeche(akkorde[j % len(akkorde)][1:], l / FPS + .15, 1500, .04, .2), f, .22 * g, raum=.3)
    def fertig(s, still=()):
        ir_t = t_(1.9); ir = rng.standard_normal((len(ir_t), 2)) * np.exp(-ir_t * 3.6)[:, None]; ir = hoch(tief(ir, 6500), 250); ir /= np.sqrt((ir ** 2).sum(0))
        L = s.n + len(ir_t); h = np.fft.irfft(np.fft.rfft(s.hall, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:s.n]
        mix = s.trocken + s.musik * s.duck[:, None] + h * .9 * s.duck[:, None] ** .5
        mix = hoch(mix, 28)
        for a, b in still:  # absolute Stille
            i, j = int(a / FPS * SR), int(b / FPS * SR); r = 240; mix[i:j] = 0; mix[i - r:i] *= np.linspace(1, 0, r)[:, None]
        r = 480; mix[:r] *= np.linspace(0, 1, r)[:, None]; mix[-r:] *= np.linspace(1, 0, r)[:, None]
        return mix

def lauter(mix, pfad, ziel=-14.0, spitze=-1.5):
    """Auf −14 LUFS, Spitzen unter −1,0 dBTP: Verstärkung + vorausschauender Begrenzer, dann nachmessen."""
    os.makedirs(os.path.dirname(pfad), exist_ok=True); g = 1 / (np.abs(mix).max() + 1e-9)
    for _ in range(6):
        x = mix * g; c = 10 ** (spitze / 20); p = np.abs(x).max(1); w = 240
        P = np.lib.stride_tricks.sliding_window_view(np.pad(p, (w, w)), 2 * w + 1).max(1); r = np.minimum(1, c / np.maximum(P, 1e-9)); kern = np.hanning(2 * w + 1); r = np.convolve(np.pad(r, (w, w), mode='edge'), kern / kern.sum(), 'valid')
        y = np.clip(x * r[:, None], -c, c)
        q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', pfad], stdin=subprocess.PIPE); q.communicate(y.astype('<f4').tobytes())
        e = subprocess.run(['ffmpeg', '-hide_banner', '-i', pfad, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[1]
        I = float(re.search(r'I:\s+(-?[\d.]+)', e)[1]); T = float(re.search(r'Peak:\s+(-?[\d.]+)', e)[1])
        if abs(I - ziel) < .15 and T <= -1: break
        g *= 10 ** ((ziel - I) / 20)
        if T > -1: spitze -= T + 1.1
    print(os.path.basename(pfad), f'{I} LUFS, Spitze {T} dBTP')

# Akkorde: erst Basston, dann Fläche (MIDI). Dunkel vor der Verwandlung, hell danach.
DUNKEL = [[33, 57, 60, 64], [29, 53, 57, 60]]
HELL = [[41, 57, 60, 64, 67], [43, 59, 62, 67, 69], [45, 60, 64, 67, 71], [40, 59, 64, 67, 71]]

def raum(frames, t):
    """Wohnung und Café: gleicher Ablauf, andere Zeiten."""
    m = Mischung(frames)
    m.mus(flaeche([45, 52, 57], 252 / FPS, 420, .25, .05), 0, .3); m.mus(flaeche([69, 72, 76], 160 / FPS, 1800, 1.2, .1), 90, .06)
    for k in range(0, 5): m.mus(kick(), k * 40, .3, raum=.3)
    m.text(6); m.text(48); m.fx(schlag(.9), 0, .32, raum=.4)
    m.wisch(98, 26, .26, .8)
    for i, f in enumerate((100, 135, 170)):
        m.fx(klick(), f + 6, .55, pan=(.2, -.4, .4)[i], raum=.5); m.fx(wisch(.4, 2.4, .25), f, .16)
        if i: m.wisch(f - 4, 22, .24, .7)
    if t.get('flicker'):
        for a, l in ((2, 3), (15, 5)): m.fx(brummen(l / FPS + .03), 135 + a, .3, raum=.3); m.fx(tipp(), 135 + a, .5)
        m.fx(brummen(1.1) * .5, 135, .1)
    m.anstieg(150, 250, .62); m.text(206, .2)
    # Verwandlung
    m.fx(schlag(2.2), 262, 1.0, raum=.5); m.fx(glocke(76, 2.5), 262, .16, raum=.9)
    m.beat(262, t['details'], HELL)
    for f in t['moebel']: m.fx(plopp(rng.choice([52, 55, 57])), f, .28, raum=.4); m.wisch(f - 4, 24, .2, .8, pan=rng.uniform(-.5, .5))
    for i, f in enumerate(t['nachher']): m.fx(glocke((76, 79, 84)[i], 1.4), f + 5, .2, pan=(.2, -.4, .4)[i], raum=.8); m.fx(klick(), f + 6, .3)
    m.anstieg(t['details'] - 60, t['details'], .3)
    # Nahaufnahmen: auf jeden Schlag ein Schnitt
    for i in range(3):
        f = t['details'] + 40 * i; m.fx(schlag(.8), f, .55, raum=.2); m.wisch(f, 26, .5, 1); m.wisch(f + 17, 20, .34, 1.7); m.text(f + 3, .14); m.fx(glocke((72, 76, 79)[i], 1), f + 18, .16, raum=.7)
    m.beat(t['details'], t['duell'], [HELL[2]], melodie=False)
    # Duell: Beat fällt weg, Spannung
    m.fx(schlag(1.8), t['duell'], .6, raum=.6); m.wisch(t['duell'] + 12, 40, .5, .6); m.wisch(t['duell'] + 24, 30, .3, .9, pan=-.6)
    m.mus(flaeche([41, 53, 60, 64], 140 / FPS, 800, .3, .05), t['duell'], .26); m.text(t['duell'] + 14, .18, 10)
    for k in range(3): m.mus(kick(), t['duell'] + 40 * k, .34, raum=.3)
    m.fx(glocke(79, 2), t['duell'] + 78, .2, pan=.5, raum=.9); m.wisch(t['duell'] + 80, 30, .24, 1.4, pan=.4)
    m.anstieg(t['ende'] - 70, t['ende'], .5)
    # Schluss
    m.fx(schlag(2), t['ende'], .95, raum=.5); m.beat(t['ende'], t['loop'] + 20, HELL, g=.95); m.text(t['ende'] + 18, .14); m.fx(glocke(84, 2), t['ende'] + 38, .12, raum=.9)
    m.wisch(t['loop'] + 20, 44, .5, .8); m.fx(schlag(.7), t['loop'] + 44, .4, raum=.4)
    return m.fertig(still=[(250, 262)])

def handyfoto():
    m = Mischung(840)
    m.mus(flaeche([45, 52, 57], 62 / FPS, 420, .2, .04), 0, .28); m.fx(schlag(.8), 0, .3, raum=.4); m.text(6, .16, 10)
    for f in (24, 40): m.fx(klick(), f + 8, .4, raum=.2); m.fx(klick(), f + 12, .3, raum=.2)
    m.fx(ausloeser(), 58, 1.0, raum=.2); m.fx(schlag(1.4), 60, .75, raum=.5); m.fx(glocke(76, 2), 60, .16, raum=.9)
    m.beat(70 + 0, 150, [HELL[0]], g=.6, hats=False, voll=False); m.wisch(100, 60, .18, .6); m.wisch(150, 36, .5, .8)
    m.beat(150, 390, HELL); 
    for i, f in enumerate((186, 272, 358)): m.text(f, .18, 6); m.fx(glocke((72, 76, 79)[i], 1.6), f + 4, .18, raum=.8)
    m.fx(farbe(int(1.4 * SR), lambda q: 5000, lambda q: .8) * np.hanning(int(1.4 * SR)), 262, .1)
    m.anstieg(350, 450, .75); m.mus(flaeche([43, 59, 62, 67], 1, 1200, .05, .03), 390, .22)
    m.fx(schlag(2.6), 450, 1.05, raum=.6); m.fx(krume(), 452, .5); m.text(470, .2)
    # Zeitlupe: alles wird tief und langsam
    m.mus(flaeche([29, 41, 48, 57], 150 / FPS, 500, .1, .1), 450, .34); m.wisch(490, 40, .35, .35)
    for f in (490, 530): m.mus(kick(), f, .4, raum=.5)
    m.fx(krume(), 508, .28, pan=.2, raum=.6); m.fx(krume(), 562, .4, pan=.2); m.anstieg(556, 604, .3)
    m.wisch(603, 30, .7, .9); m.fx(schlag(1), 612, .6, raum=.3); m.fx(giessen(108 / FPS), 610, .3, raum=.15)
    m.beat(612, 720, [HELL[2]], g=.85); m.text(620, .18); m.anstieg(690, 720, .3)
    # Zurückspulen
    m.wisch(722, 30, .5, 1); r = wisch(1.1, 1.3, .8)[::-1]; m.fx(r * (.6 + .4 * np.sign(np.sin(2 * np.pi * 22 * t_(len(r) / SR)[:len(r)]))), 724, .3)
    m.text(730, .16); m.mus(flaeche([41, 57, 60, 64], 112 / FPS, 1300, .1, .4), 722, .24); m.fx(glocke(72, 2), 760, .14, raum=.9); m.fx(ausloeser(), 796, .7, raum=.2); m.fx(schlag(.8), 798, .4, raum=.4)
    return m.fertig()

def website():
    m = Mischung(720)
    m.mus(flaeche([45, 52, 57], 210 / FPS, 420, .25, .05), 0, .3); m.fx(schlag(.9), 0, .3, raum=.4); m.text(6, .16); m.text(46, .16)
    for k in range(5): m.mus(kick(), k * 40, .34, raum=.3)
    for i, f in enumerate((80, 120, 160)): m.wisch(f - 2, 22, .4, .9 + .2 * i); m.fx(klick(), f + 6, .5, pan=(-.3, 0, .3)[i], raum=.3); m.fx(brummen(.12), f + 6, .1); m.text(f, .12, 5)
    m.fx(ausloeser(), 200, .4); m.wisch(214, 26, .55, 1.3); m.fx(schlag(1), 226, .5, raum=.6); m.text(222, .2, 10); m.anstieg(226, 308, .7)
    m.fx(schlag(2.2), 320, 1.0, raum=.5); m.fx(glocke(76, 2.5), 320, .16, raum=.9); m.wisch(326, 36, .4, .8)
    m.beat(320, 478, HELL); m.beat(478, 560, [HELL[2], HELL[3]]); m.text(330, .14, 5)
    for k in range(28): m.fx(tipp(), 338 + k * 1.6, .3, pan=-.2 + .4 * (k % 3) / 2, raum=.08)
    m.fx(plopp(64), 374, .3); m.wisch(402, 30, .34, .8); m.text(398, .14, 5)
    m.fx(klick(), 432, 1.0, raum=.3); m.fx(schlag(.8), 432, .45, raum=.3); m.fx(glocke(79, 1.6), 434, .2, raum=.8)
    m.wisch(490, 34, .55, .8); m.text(486, .14, 5)
    m.fx(plopp(69), 500, .3); m.fx(glocke(76, 1.6), 508, .3, raum=.7); m.fx(glocke(83, 2), 516, .3, raum=.8)
    m.anstieg(512, 560, .4); m.fx(schlag(2), 560, .9, raum=.5); m.beat(560, 696, HELL, g=.95); m.text(576, .14); m.text(590, .12); m.fx(glocke(84, 2), 606, .12, raum=.9)
    m.wisch(698, 40, .5, .8)
    return m.fertig(still=[(308, 320)])

def nfc():
    m = Mischung(800)
    m.mus(flaeche([53, 57, 60, 64], 70 / FPS, 1400, .1, .3), 0, .26); m.text(4, .16, 6); m.text(18, .16, 8); m.fx(glocke(76, 1.6), 22, .22, raum=.9); m.mus(kick(), 0, .4, raum=.2)
    for k in range(8): m.fx(glocke(int(rng.choice([72, 76, 79, 84, 88])), .7), 23 + k * 2.6, .1, pan=rng.uniform(-.7, .7), raum=.7)
    # Café zerbricht
    m.fx(schlag(1.6), 52, .8, raum=.6); m.wisch(74, 56, .5, .5)
    for k in range(46): f = 52 + 62 * rng.beta(1.6, 1.8); m.fx(hoch(tipp(), 900), f, rng.uniform(.15, .5), pan=rng.uniform(-.8, .8), raum=.35)
    m.text(66, .14); m.text(80, .14); m.mus(flaeche([45, 52, 57], 60 / FPS, 420, .1, .05), 56, .3)
    # Flug: der Beat zieht an, jeder Schritt schlägt ein
    m.beat(120, 300, [DUNKEL[0], DUNKEL[1]], g=.8, melodie=False)
    for i, f in enumerate((122, 150, 177, 202, 226)):
        m.wisch(f + 2, 26, .6, .8 + .15 * i, pan=.6 if i % 2 else -.6); m.fx(schlag(.7), f + 9, .42, raum=.3); m.fx(klick(), f + 9, .5); m.fx(plopp(48 + 3 * i), f + 9, .35)
        for k in range(8): m.fx(tipp(), f - 6 + k * 1.6, .14, raum=.05)
    for k in range(5): m.wisch(262 + k * (9 - k), 16, .3 + .05 * k, .9 + .2 * k, pan=.8 if k % 2 else -.8)
    m.text(262, .2, 10); m.anstieg(214, 306, .75)
    # Einschlag, Platte kreiselt aus
    m.fx(schlag(2.6), 316, 1.1, raum=.5); m.fx(glocke(64, 2), 317, .24, raum=.6)
    f, d = 322., 13.
    while f < 378: m.fx(klick(), f, .32 * min(1, d / 8), pan=.3 * np.sin(f), raum=.2); m.fx(plopp(55), f, .14); f += d; d = max(2.2, d * .8)
    for k in range(24): m.fx(tipp(), 318 + rng.uniform(0, 44), rng.uniform(.08, .3), pan=rng.uniform(-.8, .8), raum=.4)
    m.beat(316, 424, HELL, melodie=False); m.text(324, .16, 6); m.wisch(394, 44, .55, .9, pan=.5); m.text(384, .12); m.text(392, .12)
    m.fx(klick(), 424, 1, raum=.3); m.fx(schlag(1.1), 424, .65, raum=.4)
    for k, n in enumerate((76, 83)): m.fx(glocke(n, 2), 425 + 7 * k, .34, raum=.8)
    # Sturz in den Bildschirm, fünf Sterne
    m.anstieg(434, 464, .6); m.wisch(462, 34, .7, .7); m.fx(schlag(1), 464, .5, raum=.4); m.beat(424, 540, [HELL[1], HELL[2]]); m.text(466, .14); m.text(476, .14)
    for i, n in enumerate((72, 74, 76, 79, 84)): f = 466 + 9 * i; m.fx(glocke(n, 1.3), f, .32, pan=-.5 + .25 * i, raum=.6); m.fx(plopp(n), f, .24); m.fx(schlag(.4), f, .2)
    # Wirbel, Karussell
    m.wisch(556, 50, .7, .9); m.wisch(566, 40, .4, 1.6, pan=-.6); m.fx(schlag(1.6), 566, .8, raum=.5); m.beat(566, 650, [HELL[3], HELL[0]]); m.text(566, .14); m.text(576, .14)
    for k in range(5): m.wisch(584 + k * 12, 18, .2, 1.1, pan=.7 if k % 2 else -.7)
    m.anstieg(606, 650, .5); m.fx(schlag(2.2), 650, 1, raum=.5); m.wisch(654, 30, .4, .8); m.beat(650, 780, HELL, g=.95); m.text(662, .14); m.text(676, .14); m.fx(glocke(84, 2), 692, .14, raum=.9)
    for k in range(3): m.wisch(700 + k * 26, 24, .14, 1.4, pan=.6 if k % 2 else -.6)
    m.wisch(778, 40, .55, .8)
    return m.fertig(still=[(306, 315.5)])

VIDEOS = {
    'FoavWebsite': website,
    'FoavNfc': nfc,
    'FoavWohnung': lambda: raum(1040, dict(moebel=(288, 352, 384, 412, 444, 486), nachher=(500, 535, 570), details=622, duell=742, ende=882, loop=980)),
    'FoavCafe': lambda: raum(980, dict(moebel=(306, 344, 374, 404, 428), nachher=(440, 475, 510), details=562, duell=682, ende=822, loop=920, flicker=True)),
    'FoavHandyfoto': handyfoto,
}
if __name__ == '__main__':
    v, endungen = sys.argv[1], sys.argv[2:]
    wav = f'out/ton/{v}.wav'; lauter(VIDEOS[v](), wav)
    for e in endungen:
        f = f'out/final/{v}{e}.mp4'; tmp = f + '.neu.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', tmp], check=True); os.replace(tmp, f); print('fertig', f)
