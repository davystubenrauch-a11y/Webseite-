"""Eigener Ton für die Reels: alles hier berechnet, nichts aus dem Netz, keine fremden Aufnahmen.
python3 scripts/ton.py <Video> [<Endung> …]   legt out/ton/<Video>.wav an und den Ton in out/final/<Video><Endung>.mp4.
Zeiten sind Frames bei 60 fps, 90 BPM (ein Schlag = 40 Frames). Werte passend zu src/tokens/foav-motion-tokens.ts."""
import json, os, re, subprocess, sys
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
        s.n = int(frames / FPS * SR); s.trocken = np.zeros((s.n, 2)); s.hall = np.zeros((s.n, 2)); s.musik = np.zeros((s.n, 2)); s.duck = np.ones(s.n); s.karte = lambda f: f  # Zeiten alter Fassungen auf den neuen Schnitt legen
    def _add(s, bus, y, frame, g, pan=0):
        i = int(s.karte(frame) / FPS * SR); y = np.stack([y * min(1, 1 - pan), y * min(1, 1 + pan)], 1) if y.ndim == 1 else y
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
    def beat(s, von, bis, akkorde, g=1, hats=True, melodie=True, voll=True, achtel=20):
        """Groove ab `von`: jeder Akkord gilt vier Schläge."""
        k = 0
        while von + k * achtel < bis - 6:
            f = von + k * achtel; a = akkorde[(k // 8) % len(akkorde)]; auf = k % 2 == 0
            if auf and (voll or k % 4 == 0):
                s.mus(kick(), f, .62 * g, raum=.02); i = int(s.karte(f) / FPS * SR); d = 1 - .55 * np.exp(-t_(.32) * 11); e = min(len(d), s.n - i); s.duck[i:i + e] = np.minimum(s.duck[i:i + e], d[:e])
            if k % 4 == 2 and voll: s.mus(klatsch(), f, .26 * g, raum=.4)
            if hats: s.mus(hut(k % 4 == 3), f + (0 if auf else 1.2), (.12 if auf else .2) * g, pan=.25, raum=.05)
            if k % 8 in (0, 3, 6): s.mus(bass(a[0] - 12 if a[0] > 45 else a[0], .55), f, .42 * g, raum=0)
            if melodie: s.mus(zupf(a[1 + (k * 2) % (len(a) - 1)] + 12), f, .13 * g, pan=-.35 if k % 4 < 2 else .35, raum=.6)
            k += 1
        for j in range(int(np.ceil((bis - von) / (8 * achtel)))):
            f = von + j * 8 * achtel; l = min(8 * achtel, bis - f); s.mus(flaeche(akkorde[j % len(akkorde)][1:], l / FPS + .15, 1500, .04, .2), f, .22 * g, raum=.3)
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
    """1160 Frames; die Zeiten der ersten Fassung wandern über `karte`. Vorher: Stil Nachtstudio (840 Frames): trockener Takt mit 90 BPM, die Seite fliegt weg, Fenster klacken im Takt, Stille vor dem Umschnitt."""
    m = Mischung(1160)
    # Neue Szenen: leeres Buch (186–304), Nahaufnahme (480–560), Buchung beim Wirt (836–950)
    m.wisch(206, 40, .5, .7); m.text(202, .12, 6); m.fx(schlag(1.4), 226, .6, raum=.6); m.mus(flaeche([38, 45, 53, 57], 124 / FPS, 600, .2, .3), 192, .34)
    for k in range(3): m.mus(kick(), 200 + 40 * k, .34, raum=.4)
    for f in (262, 282, 302): m.fx(klick() * .5, f, .3, raum=.5)
    m.anstieg(270, 320, .4)
    m.wisch(136, 30, .35, 1.2); m.fx(plopp(72), 146, .3)
    m.fx(schlag(2.2), 480, 1, raum=.5); m.wisch(492, 60, .4, .55); m.text(506, .12, 5); m.anstieg(500, 560, .5); m.mus(flaeche([41, 53, 60, 64], 90 / FPS, 900, .1, .2), 480, .32); m.fx(glocke(72, 2), 524, .2, raum=.9)
    m.wisch(858, 46, .5, .8, pan=.3); m.beat(840, 960, [HELL[0], HELL[1]]); m.text(868, .12, 7)
    m.wisch(898, 30, .4, 1.3, pan=.5); m.fx(schlag(1), 904, .5, raum=.4)
    for i, n in enumerate((76, 81, 88)): m.fx(glocke(n, 1.8), 904 + 7 * i, .3, raum=.8)
    m.karte = lambda f: f + 320 if f >= 636 else f + 200 if f >= 360 else f + 120 if f >= 192 else f
    m.mus(flaeche([40, 47, 52], 200 / FPS, 500, .15, .2), 0, .3); m.fx(schlag(.9), 0, .4, raum=.4)
    for k in range(5): m.mus(kick(), k * 40, .32, raum=.3)
    m.fx(tipp(), 46, .5); m.wisch(64, 34, .35, .8); m.wisch(90, 40, .6, 1.2, pan=.4); m.text(84, .14, 6)
    m.fx(schlag(1.6), 108, .8, raum=.5); m.fx(brummen(.16), 128, .3); m.fx(glocke(79, 1.2), 130, .34, raum=.5); m.fx(glocke(84, 1.4), 138, .3, raum=.5); m.anstieg(150, 186, .35)
    m.beat(200, 344, [DUNKEL[0], DUNKEL[1]], g=.95, melodie=False)
    for i, f in enumerate((200, 240, 280)): m.fx(schlag(.8), f, .8, raum=.25); m.fx(klick(), f, .7, pan=(-.3, .3, 0)[i]); m.wisch(f + 5, 26, .3, 1 + .15 * i)
    for i, f in enumerate((294, 305, 318)): m.fx(plopp((67, 65, 76)[i]), f + 4, .5, pan=(-.5, .5, -.2)[i]); m.fx(klick(), f + 6, .4, pan=(-.5, .5, -.2)[i])
    m.fx(glocke(79, 1.4), 326, .26, raum=.6)
    m.wisch(346, 26, .7, 1); m.fx(schlag(2), 360, .95, raum=.5); m.mus(flaeche([52, 59, 64, 67], 300 / FPS, 1600, .3, .5), 360, .26)
    m.wisch(368, 50, .3, .7); m.fx(plopp(60), 416, .3); m.fx(glocke(76, 2), 418, .2, raum=.8); m.text(378, .12, 6)
    m.beat(440, 636, HELL, hats=False)
    m.wisch(468, 48, .55, .55); m.fx(schlag(1.2), 482, .5, raum=.5); m.fx(plopp(64), 486, .25); m.fx(plopp(67), 491, .25); m.fx(plopp(72), 496, .25); m.wisch(568, 40, .22, .7); m.wisch(658, 40, .2, .8)
    for f in (440, 500, 580): m.wisch(f + 6, 26, .28, 1.3); m.fx(schlag(.6), f, .4, raum=.2)
    m.wisch(504, 36, .34, .9, pan=.5); m.fx(klick(), 540, .9, raum=.3); m.wisch(556, 26, .22, 1)
    m.fx(glocke(79, 1.6), 564, .28, raum=.8); m.fx(glocke(86, 1.8), 574, .22, raum=.8)
    m.fx(plopp(72), 570, .35, pan=-.5); m.fx(plopp(76), 580, .35, pan=.5)
    m.wisch(648, 40, .42, .7); m.fx(schlag(1.4), 660, .6, raum=.5); m.beat(660, 760, [HELL[2], HELL[3]]); m.text(652, .12, 6); m.fx(glocke(84, 2.2), 680, .16, raum=.9)
    m.wisch(776, 60, .5, .8, pan=-.3); m.text(792, .12, 6); m.fx(plopp(55), 806, .3)
    return m.fertig(still=[(472, 480)])

def wohnung():
    """Stil Tageslicht (840 Frames): warm; die Lamellen klacken wie eine Anzeigetafel, der Ring rauscht, das Foto fliegt heim."""
    m = Mischung(1160)
    # Neue Szenen: Frage (246–320), Neubau (584–826)
    m.mus(flaeche([50, 57, 62, 65], 100 / FPS, 800, .3, .3), 236, .3); m.text(246, .12, 7); m.wisch(262, 40, .25, .6); m.fx(glocke(74, 2), 270, .16, raum=.9)
    for k in range(2): m.mus(kick(), 250 + 40 * k, .3, raum=.4)
    m.wisch(592, 44, .6, .7); m.fx(schlag(1.6), 606, .7, raum=.5); m.text(604, .12, 7); m.mus(flaeche([41, 53, 60, 64], 70 / FPS, 900, .15, .2), 588, .28); m.anstieg(612, 652, .5)
    m.wisch(676, 50, .6, .8, pan=-.3); m.fx(schlag(2), 668, .9, raum=.5); m.text(668, .12, 6); m.beat(668, 816, [HELL[0], HELL[2]], g=.9)
    for i, n in enumerate((72, 76, 79)): m.fx(glocke(n, 1.8), 672 + 8 * i, .22, pan=-.4 + .4 * i, raum=.8)
    m.wisch(736, 60, .4, .6, pan=.2); m.fx(glocke(69, 2.4), 752, .22, raum=.9)
    for i in range(6): m.fx(klick() * .6, 756 + 5 * i, .3, pan=-.5 + .2 * i, raum=.4)
    m.wisch(818, 46, .6, .8)
    for i in range(5): m.wisch(952 + 5 * i, 28, .24, 1.1 + .06 * i, pan=(-.6, 0, .6, -.5, .5)[i]); m.fx(plopp((60, 64, 67, 72, 76)[i]), 972 + 5 * i, .24, pan=(-.6, 0, .6, -.5, .5)[i])
    m.fx(schlag(1.8), 984, .6, raum=.6); m.wisch(1030, 36, .35, .8)
    m.karte = lambda f: f + 320 if f >= 506 else f + 80 if f >= 246 else f
    m.mus(flaeche([55, 62, 67, 71], 200 / FPS, 1300, .2, .4), 0, .28); m.fx(schlag(.8), 0, .3, raum=.5); m.anstieg(2, 30, .3)
    for i in range(9): f = 24 + 6 * i; m.wisch(f + 17, 22, .16, 1.4, pan=-.6 + .15 * i); m.fx(klick(), f + 17, .55, pan=-.6 + .15 * i, raum=.3); m.fx(plopp(52 + i), f + 30, .22, pan=-.6 + .15 * i)
    m.wisch(150, 60, .5, .6); m.fx(schlag(1.8), 134, .7, raum=.6); m.text(172, .12, 6); m.text(188, .12, 6)
    m.beat(200, 336, [HELL[0]], hats=False, g=.75); m.anstieg(232, 252, .35); m.wisch(276, 50, .5, .6)
    for i, n in enumerate((67, 72, 76, 79, 84)): m.fx(glocke(n, 1.6), 258 + 10 * i, .22, pan=-.5 + .25 * i, raum=.8)
    for k in range(12): m.fx(tipp(), 262 + 1.6 * k, .3, pan=-.5 + .09 * k)
    m.fx(plopp(64), 308, .3); m.fx(schlag(1.6), 338, .8, raum=.5); m.wisch(346, 40, .6, .9)
    for i in range(8): m.fx(plopp(60 + (0, 2, 4, 7, 9, 12, 14, 16)[i]), 344 + 2.2 * i, .26, pan=-.7 + .2 * i)
    m.beat(338, 500, [HELL[1], HELL[2]]); m.text(356, .12, 5)
    for f in (366, 410, 454): m.wisch(f + 5, 26, .3, 1.3); m.fx(schlag(.6), f + 4, .4, raum=.2)
    m.wisch(526, 50, .6, .7); m.fx(schlag(1.5), 534, .7, raum=.5); m.beat(540, 716, [HELL[3], HELL[0]], hats=False, g=.85)
    m.fx(plopp(60), 558, .3); m.fx(glocke(81, 1.6), 560, .18, raum=.8); m.text(544, .12, 8)
    m.fx(schlag(1), 632, .4, raum=.5); m.text(632, .12, 8); m.text(652, .1, 6); m.fx(glocke(84, 2.2), 656, .16, raum=.9)
    m.anstieg(722, 806, .55); m.wisch(790, 60, .6, .8); m.fx(schlag(1.2), 806, .6, raum=.5); m.text(800, .12, 6)
    return m.fertig()

def nfc():
    """Fassung 4: ruhig und klar. Weiche Fläche, Wörter als leises Tippen, wenige gezielte Akzente."""
    m = Mischung(960)
    m.mus(flaeche([57, 64, 69, 72], 100 / FPS, 1800, .3, .5), 0, .22)
    for f in (0, 12, 22): m.text(f, .12, 5)
    m.wisch(98, 34, .4, .6); m.fx(schlag(1.2), 106, .45, raum=.6)                      # Punkt wird zum dunklen Raum
    m.mus(flaeche([45, 52, 57, 60], 90 / FPS, 700, .2, .3), 104, .3); m.text(112, .12, 6); m.text(130, .12, 6)
    m.wisch(200, 50, .35, .7); m.beat(214, 412, [DUNKEL[0], DUNKEL[1]], g=.75, melodie=False)
    for i, f in enumerate((214, 254, 294, 330, 368)):
        m.fx(plopp(52 + 2 * i), f, .3); m.text(f - 4, .1, 6); m.wisch(f - 4, 26, .16, .9, pan=.4 if i % 2 else -.4)
    m.fx(klick(), 238, .35)
    for k in range(15): m.fx(tipp(), 252 + k * 1.9, .2, raum=.05)
    m.fx(klick(), 318, .35); m.wisch(346, 34, .22, 1.2); m.wisch(372, 24, .2, .8)
    m.wisch(424, 30, .3, .6); m.text(420, .14, 8); m.text(436, .14, 8)
    m.anstieg(452, 500, .45); m.fx(schlag(2), 506, .8, raum=.6); m.wisch(520, 60, .3, .5)   # Fragezeichenpunkt wird zur Platte
    m.beat(506, 734, HELL, hats=False); m.fx(glocke(76, 2), 532, .2, raum=.8); m.text(532, .12, 5)
    m.text(588, .12, 6); m.text(598, .12, 8); m.wisch(604, 46, .3, .8, pan=.5)
    m.fx(klick(), 630, .8, raum=.3); m.fx(schlag(.8), 630, .4, raum=.4); m.fx(glocke(81, 1.6), 632, .3, raum=.8); m.fx(glocke(88, 1.6), 640, .22, raum=.8)
    m.wisch(668, 36, .2, .9); m.text(662, .12, 6); m.text(677, .12, 8)
    for i, n in enumerate((72, 74, 76, 79, 84)): m.fx(glocke(n, 1.2), 688 + 7 * i, .26, pan=-.4 + .2 * i, raum=.6); m.fx(plopp(n), 688 + 7 * i, .2)
    m.anstieg(716, 756, .4); m.wisch(752, 40, .5, .7); m.fx(schlag(1.4), 758, .6, raum=.5)   # durch den Bildschirm
    m.beat(758, 926, [HELL[2], HELL[3], HELL[0]]); m.text(768, .12, 6); m.text(784, .12, 5)
    for i, f in enumerate((770, 800, 830)): m.wisch(f + 14, 28, .3, 1 + .1 * i); m.fx(schlag(.6), f + 29, .4, raum=.3); m.fx(plopp(60 + 4 * i), f + 29, .3)
    m.wisch(854, 40, .35, .8); m.fx(schlag(1.4), 866, .55, raum=.5); m.text(860, .12, 6); m.text(880, .1, 12); m.fx(glocke(84, 2.2), 868, .18, raum=.9)
    m.wisch(920, 36, .3, .6)
    return m.fertig()

# ───── Kurzvideos (22.12.): je Video ein eigener Klang, passend zum Effekt.
def gross():
    """Großer Motion-Film: 32 s, jede Szene mit eigenem Akzent, Groove trägt durch."""
    m = Mischung(1920); H, D = HELL, DUNKEL
    # Hook: drei Fotos, drei Schläge
    for i, f in enumerate((0, 40, 80)): m.fx(schlag(.9), f, .6, raum=.4); m.wisch(f + 6, 30, .3 if f else .15, 1, pan=(-.4, .4, 0)[i]); m.fx(glocke((72, 76, 79)[i], 1.6), f + 4, .14, raum=.7)
    m.mus(flaeche(H[0][1:], 2, 1500, .05, .4), 0, .3); m.beat(0, 116, [H[0]], g=.75)
    m.wisch(132, 44, .45, .7); m.text(128, .12, 8); m.wisch(174, 30, .35, 1.2)
    for k in range(12): m.fx(tipp(), 150 + k * 5, .2, pan=-.5 + k / 11, raum=.1)                     # Seiten schießen ein
    m.beat(160, 300, [D[0], D[1]], g=.85, melodie=False); m.text(214, .12, 7); m.fx(schlag(1.2), 244, .5, raum=.5)
    m.anstieg(268, 330, .6); m.wisch(322, 44, .5, .6)
    # Rahmen
    for k, f in enumerate((332, 338, 344, 350)): m.fx(klick(), f, .3, pan=-.4 + .27 * k)
    m.fx(schlag(1.4), 330, .6, raum=.6); m.text(340, .12, 9); m.text(366, .14, 4); m.fx(glocke(84, 1.8), 368, .16, raum=.8); m.mus(flaeche(H[2][1:], 1.6, 1400, .05, .3), 330, .26)
    m.anstieg(392, 436, .5); m.wisch(428, 34, .45, .8)
    # Website
    m.fx(schlag(2), 440, .95, raum=.5); m.beat(440, 800, [H[0], H[1], H[2]], g=1); m.wisch(498, 36, .5, .7); m.fx(schlag(1), 510, .5)
    m.wisch(550, 28, .4, 1.1, pan=.3); m.fx(schlag(1), 550, .6, raum=.4); m.text(556, .12, 11)
    m.wisch(644, 30, .4, 1, pan=-.3); m.fx(schlag(.9), 640, .55, raum=.4); m.text(650, .12, 9); m.fx(klick(), 674, .5); m.fx(glocke(81, 1.4), 704, .24); m.fx(glocke(88, 1.4), 712, .2)
    m.wisch(734, 34, .45, 1.1, pan=.3); m.fx(schlag(.9), 724, .5, raum=.4); m.text(734, .12, 7); m.fx(plopp(64), 778, .4); m.fx(glocke(84, 1.6), 782, .24)
    m.anstieg(778, 818, .4); m.wisch(806, 34, .5, .7); m.wisch(834, 30, .4, 1)
    # Räume
    m.fx(schlag(1.6), 822, .7, raum=.6); m.mus(flaeche(D[0], 1.3, 600, .05, .2), 818, .3); m.anstieg(846, 890, .5); m.wisch(884, 44, .55, .6)
    m.fx(schlag(2), 900, .85, raum=.6); m.beat(900, 1100, [H[1], H[3]], g=.95)
    for k in range(7): m.fx(plopp(50 + 2 * k), 906 + 11 * k, .26, pan=-.4 + .13 * k, raum=.3)                # Möbel kommen
    m.text(914, .1, 7)
    for i in range(6):
        m.wisch(994 + i * 3, 22, .16, 1.3, pan=-.6 + .24 * i); m.fx(klick(), 1043 + i * 5, .34, pan=-.6 + .24 * i, raum=.2); m.wisch(1104 + (5 - i) * 2, 20, .14, 1.1, pan=-.6 + .24 * i)
    m.text(998, .1, 9); m.text(1056, .12, 9); m.fx(schlag(1.2), 1070, .55, raum=.5)
    m.beat(1108, 1254, [H[2], H[0]], g=.95)
    for i, f in enumerate((1108, 1146, 1176, 1206)): m.wisch(f + 6, 28, .35, .9, pan=-.2 + .15 * i); m.fx(plopp(56 + 4 * i), f + 14, .35); m.fx(glocke((72, 76, 79, 84)[i], 1.6), f + 14, .16, raum=.7)
    m.wisch(1250, 40, .5, .7)
    # Film
    m.fx(schlag(1.6), 1258, .7, raum=.5); m.beat(1260, 1390, [H[3]], g=.9); m.text(1266, .12, 8)
    for i in range(4): m.fx(tipp(), 1271 + i * 3, .24)
    m.fx(klick(), 1304, .9, raum=.3); m.fx(klick(), 1309, .6, raum=.3); m.wisch(1326, 34, .5, .7); m.fx(schlag(1.6), 1334, .75, raum=.5); m.text(1328, .12, 9)
    for i in range(3): m.wisch(1404 + i * 6, 26, .35, 1.1, pan=(-.5, .5, -.5)[i]); m.fx(schlag(.7), 1406 + i * 6, .35)
    m.beat(1396, 1516, [H[0]], g=1); m.wisch(1456, 50, .45, .6); m.text(1456, .12, 9)
    # Gast
    m.wisch(1538, 56, .6, .45); m.fx(schlag(1.4), 1540, .7, raum=.5); m.text(1536, .12, 9); m.mus(flaeche(H[2][1:], 1.6, 1200, .05, .3), 1540, .28)
    m.wisch(1602, 40, .5, .8); m.fx(schlag(1.8), 1624, .8, raum=.5); m.beat(1620, 1744, [H[1], H[3]], g=.95); m.text(1626, .12, 8)
    m.fx(klick(), 1676, .9, raum=.3); m.fx(schlag(1), 1676, .5, raum=.5)
    for i, n in enumerate((72, 74, 76, 79, 84)): m.fx(glocke(n, 1.2), 1702 + 7 * i, .28, pan=-.4 + .2 * i, raum=.6); m.fx(plopp(n), 1702 + 7 * i, .2)
    # Zusammen
    m.anstieg(1738, 1796, .75); m.wisch(1780, 70, .5, .6); m.fx(schlag(2.4), 1800, 1, raum=.7); m.text(1796, .13, 8); m.text(1812, .12, 8)
    m.beat(1800, 1890, [H[2]], g=.8, hats=False); m.fx(schlag(1.6), 1850, .7, raum=.6); m.fx(glocke(84, 2), 1852, .2, raum=.9)
    m.anstieg(1876, 1918, .45); m.wisch(1906, 40, .45, .7)
    return m.fertig()

def mweb():
    """Motion-Reihe Website: tippen, klicken, bauen, kreisen; Groove ab dem dunklen Raum."""
    m = Mischung(1800); H, D = HELL, DUNKEL
    m.mus(flaeche(H[0][1:], 4, 1300, .05, .5), 0, .32)
    for k in range(15): m.fx(tipp(), 2 + k * 4, .3, pan=-.3 + .04 * k, raum=.15)
    m.fx(glocke(79, 1.4), 40, .12, raum=.7); m.beat(40, 270, [H[0], H[1]], g=.6, melodie=False)
    m.fx(klick(), 98, .9, raum=.3); m.fx(schlag(1.2), 98, .5, raum=.5); m.wisch(122, 40, .45, .8)
    for i in range(8): m.fx(tipp(), 120 + i * 5, .22, pan=-.4 + .1 * i, raum=.2); m.wisch(124 + i * 5, 20, .1, 1.3, pan=-.4 + .1 * i)
    m.wisch(198, 50, .4, .7); m.text(200, .12, 9); m.fx(schlag(1.4), 222, .6, raum=.6); m.anstieg(240, 288, .5); m.wisch(278, 40, .5, .6)
    # Wörter
    m.fx(schlag(2), 290, .95, raum=.5); m.beat(290, 870, [D[0], D[1], H[3], H[0]], g=1); m.text(294, .12, 7); m.fx(schlag(1), 328, .5, raum=.4); m.fx(glocke(76, 1.6), 328, .16, raum=.7)
    m.wisch(376, 90, .55, .5, pan=.3); m.fx(schlag(1.6), 366, .7, raum=.6); m.wisch(436, 50, .45, .8, pan=-.4)
    # Bau
    m.anstieg(448, 498, .4); m.fx(glocke(84, 1.6), 497, .2, raum=.8); m.fx(schlag(1), 498, .5)
    for k in range(20): m.fx(tipp(), 501 + int(k * 2.9), .22, pan=-.2 + .02 * k, raum=.1)
    m.wisch(544, 38, .4, .9, pan=.4); m.fx(klick(), 566, .7); m.fx(plopp(60), 567, .4); m.text(522, .1, 6)
    m.text(604, .1, 6)
    for f, n in ((636, 67), (668, 72)): m.fx(klick(), f, .7); m.fx(glocke(n + 7, 1.6), f, .22, raum=.7); m.wisch(f + 4, 26, .25, 1.2)
    m.fx(klick(), 700, .7); m.fx(plopp(76), 701, .35)
    for k in range(17): m.fx(tipp(), 689 + int(k * 2.4), .2, pan=.2 - .02 * k, raum=.1)
    m.wisch(762, 60, .45, .6, pan=-.3); m.anstieg(790, 868, .55); m.wisch(850, 60, .6, .5)
    # Kreis
    m.fx(schlag(1.8), 872, .85, raum=.6); m.beat(872, 1090, [H[2], H[0]], g=.9)
    for i in range(8): m.wisch(882 + i * 4, 26, .16, 1.1, pan=-.6 + .17 * i)
    m.text(897, .11, 8); m.wisch(990, 120, .22, .6); m.wisch(1082, 40, .55, .7)
    # Geräte
    m.fx(schlag(1.6), 1092, .8, raum=.5); m.beat(1092, 1262, [H[1], H[3]], g=.95); m.text(1098, .12, 6); m.fx(glocke(79, 1.8), 1122, .16, raum=.8)
    m.wisch(1178, 34, .45, .9, pan=-.3); m.fx(schlag(1), 1176, .55); m.text(1180, .12, 5); m.fx(klick(), 1208, .6); m.fx(glocke(84, 1.6), 1236, .22)
    m.wisch(1262, 40, .45, .7)
    # Meldungen
    m.beat(1262, 1440, [D[0], H[0]], g=.8, melodie=False); m.fx(plopp(64), 1262, .3); m.wisch(1280, 32, .3, 1); m.fx(glocke(76, 1.6), 1296, .3, raum=.6); m.fx(glocke(83, 1.6), 1304, .26, raum=.6); m.text(1280, .1, 8)
    for f, n in ((1316, 79), (1346, 81)): m.fx(glocke(n, 1.4), f + 6, .24, raum=.6); m.wisch(f + 4, 24, .22, 1.2)
    m.wisch(1436, 34, .4, .8)
    # Ringe
    for f, n in ((1456, 72), (1500, 76), (1544, 79)): m.fx(schlag(1.4), f, .8, raum=.5); m.fx(glocke(n, 2), f, .2, raum=.8); m.text(f, .12, 5)
    m.beat(1456, 1590, [H[2], H[3]], g=1); m.anstieg(1546, 1598, .5); m.wisch(1592, 44, .55, .6)
    # Schluss
    m.fx(schlag(2), 1602, .8, raum=.7); m.mus(flaeche(H[0][1:], 3, 1400, .05, .5), 1602, .32); m.text(1606, .12, 7)
    for k in range(7): m.fx(tipp(), 1632 + k * 4, .3, raum=.15)
    m.beat(1602, 1690, [H[0]], g=.7); m.fx(schlag(1.8), 1690, .7, raum=.7); m.fx(glocke(84, 2.2), 1692, .22, raum=.9); m.fx(glocke(79, 2.2), 1700, .16, raum=.9)
    m.wisch(1768, 44, .35, .8)
    return m.fertig()

def punkt():
    """120 BPM. Ein Punkt verwandelt sich: jede Verwandlung hat Zug (Wisch), Aufkommen (Plopp/Schlag) und ihren eigenen Klang."""
    m = Mischung(1260); H, D = HELL, DUNKEL; b = lambda a, e, ak, g=.9, **k: m.beat(a, e, ak, g=g, achtel=15, **k)
    hop = lambda f, n, s=7: [m.fx(plopp(62 + 3 * i), f + i * s, .2, pan=-.25 + .25 * i, raum=.15) for i in range(n)]
    b(0, 76, [H[0]], .75, melodie=False)
    m.fx(klick(), 45, .9, raum=.15); m.fx(plopp(50), 50, .5); m.wisch(50, 18, .25, 1.3, pan=-.3)
    m.wisch(98, 44, .55, .5); m.fx(schlag(2.4), 88, .9, raum=.7); m.fx(glocke(79, 2.4), 104, .2, raum=.9)
    m.mus(flaeche(D[0][1:], 3, 800, .15, .5), 88, .35); hop(106, 2)
    m.wisch(172, 20, .35, 1.1); m.fx(plopp(48), 180, .55); m.fx(schlag(.7), 181, .5); hop(172, 3)
    for k in range(17): m.fx(tipp(), 190 + int(k * 3.2), .32, pan=-.2 + .025 * k, raum=.12)
    m.fx(plopp(74), 206, .22); m.fx(klick(), 260, .85, raum=.2)
    m.wisch(274, 30, .45, .7); m.fx(schlag(1.8), 270, .9, raum=.5); b(270, 480, [H[0], H[1]], .95); m.fx(glocke(84, 1.8), 286, .2, raum=.8); m.text(284, .1, 6)
    m.fx(klick(), 350, .8, raum=.2); m.wisch(364, 24, .35, 1); m.fx(plopp(54), 362, .5)
    for k in range(12): m.fx(tipp(), 366 + int(44 * (1 - (1 - (k + 1) / 12) ** .42)), .3 - .008 * k, raum=.1)
    m.fx(klick(), 424, .8, raum=.2); m.wisch(438, 22, .35, 1); m.fx(plopp(58), 438, .45); m.fx(glocke(79, 1.6), 447, .32, raum=.6); m.fx(glocke(86, 1.8), 454, .3, raum=.6)
    b(480, 612, [H[2], H[3]], 1)
    for i, f in enumerate((480, 510, 540, 570, 585)): m.fx(plopp(60 + 2 * i), f + 2, .45, pan=-.2 + .1 * i); m.fx(glocke((76, 79, 81, 84, 86)[i], 1.2), f + 5, .22, pan=-.2 + .1 * i, raum=.5); m.wisch(f + 3, 14, .16, 1.4)
    m.anstieg(588, 636, .4); m.wisch(620, 30, .4, 1); m.fx(plopp(80), 630, .3)
    m.fx(schlag(2.2), 638, .85, raum=.8); m.wisch(654, 50, .4, .5); m.mus(flaeche(H[0][1:], 2.6, 1500, .1, .6), 638, .45); m.fx(glocke(84, 2.6), 652, .22, raum=.9); m.fx(glocke(79, 2.6), 660, .18, raum=.9); hop(656, 2)
    b(660, 840, [H[0], H[1]], .7, melodie=False); hop(735, 4, 9); m.wisch(752, 22, .28, 1.2); m.fx(plopp(46), 784, .65); m.fx(schlag(.6), 784, .55, raum=.3); m.anstieg(804, 840, .4)
    m.fx(plopp(58), 816, .5); m.fx(plopp(65), 834, .4)
    b(840, 1020, [H[0], H[1], H[2], H[3]], 1.15)
    for i, f in enumerate((840, 885, 930, 975)): m.fx(schlag(1.3), f, .8, raum=.4); m.wisch(f + 6, 24, .42, .9, pan=.3 if i % 2 else -.3); m.fx(glocke((72, 76, 79, 83)[i], 1.6), f + 8, .2, raum=.7)
    m.wisch(1028, 26, .45, .8); m.fx(plopp(44), 1034, .6); m.fx(schlag(1.6), 1034, .7, raum=.7); hop(1028, 2)
    b(1050, 1104, [H[3]], .55, melodie=False, hats=False)
    m.wisch(1108, 22, .3, 1.1); m.fx(schlag(2), 1110, .7, raum=.8); m.mus(flaeche(H[0][1:], 2, 1500, .06, .6), 1108, .4)
    for i, f in enumerate((1115, 1119, 1123)): m.fx(glocke((79, 84, 88)[i], 2.2), f, .18, raum=.9)
    m.fx(tipp(), 1140, .3); m.fx(tipp(), 1156, .3); m.fx(plopp(82), 1168, .3)
    m.wisch(1196, 20, .3, 1.2); m.fx(plopp(52), 1206, .5); b(1200, 1260, [H[0]], .7, melodie=False); hop(1204, 3, 6)
    return m.fertig()

def schalter():
    """120 BPM. Klick des Schalters, Nacht wird tief und weit, Buchungen tropfen herein, Morgen geht auf."""
    m = Mischung(1050); H, D = HELL, DUNKEL; b = lambda a, e, ak, g=.9, **k: m.beat(a, e, ak, g=g, achtel=15, **k)
    hop = lambda f, n, s=6: [m.fx(plopp(62 + 3 * i), f + i * s, .18, pan=-.2 + .2 * i, raum=.15) for i in range(n)]
    b(0, 60, [H[0]], .7, melodie=False); m.fx(plopp(70), 22, .3); m.wisch(36, 18, .3, 1.3, pan=-.3); m.fx(klick(), 38, 1, raum=.2); m.fx(plopp(48), 40, .5)
    m.wisch(52, 50, .4, .5); m.fx(schlag(2.4), 60, .85, raum=.8); m.mus(flaeche(D[0][1:], 4, 700, .2, .6), 56, .4)
    m.wisch(86, 24, .35, .9); m.fx(glocke(79, 2.6), 104, .22, raum=.95); m.fx(glocke(86, 2.6), 120, .12, raum=.95)
    m.wisch(170, 20, .35, 1.1); m.fx(plopp(48), 180, .5); m.fx(schlag(.8), 181, .6); hop(174, 3); b(180, 270, [D[0]], .75, melodie=False)
    for k in range(17): m.fx(tipp(), 197 + int(k * 2.9), .32, pan=-.2 + .025 * k, raum=.12)
    m.fx(plopp(74), 204, .22); m.fx(klick(), 260, .85, raum=.2)
    m.wisch(274, 32, .45, .7); m.fx(schlag(1.8), 270, .9, raum=.5); b(270, 480, [H[0], H[1]], .95); m.fx(glocke(84, 1.8), 284, .2, raum=.8); m.text(284, .1, 6); m.fx(plopp(66), 294, .25)
    m.fx(klick(), 348, .85, raum=.2); m.wisch(362, 24, .35, 1); m.fx(plopp(54), 362, .5)
    for k in range(12): m.fx(tipp(), 368 + int(44 * (1 - (1 - (k + 1) / 12) ** .42)), .3 - .008 * k, raum=.1)
    m.fx(klick(), 424, .85, raum=.2); m.wisch(434, 20, .35, 1); m.fx(plopp(58), 432, .45); m.fx(glocke(79, 1.6), 438, .32, raum=.6); m.fx(glocke(86, 1.8), 446, .3, raum=.6)
    b(480, 612, [H[2], H[3]], 1)
    for i, f in enumerate((480, 510, 540, 570, 585)): m.fx(plopp(60 + 2 * i), f + 2, .45, pan=-.2 + .1 * i); m.fx(glocke((76, 79, 81, 84, 86)[i], 1.2), f + 5, .22, pan=-.2 + .1 * i, raum=.5); m.wisch(f + 3, 14, .16, 1.4)
    m.anstieg(590, 638, .4); m.wisch(620, 30, .4, 1); m.fx(giessen(.7), 612, .25)
    m.fx(schlag(2.2), 638, .85, raum=.8); m.wisch(654, 50, .4, .5); m.mus(flaeche(H[0][1:], 2.6, 1500, .1, .6), 638, .45); m.fx(glocke(84, 2.6), 654, .22, raum=.9); m.fx(glocke(79, 2.6), 664, .18, raum=.9)
    b(660, 840, [H[0], H[1]], .8, melodie=False); m.wisch(738, 22, .3, 1.2); hop(726, 4, 8); m.fx(plopp(46), 738, .5); m.fx(plopp(60), 792, .3); m.anstieg(806, 840, .4)
    m.fx(schlag(2), 842, .8, raum=.7); b(840, 960, [H[2], H[0]], 1.05); m.wisch(846, 24, .4, .9); [m.fx(glocke((79, 84, 88)[i], 2.2), 850 + 4 * i, .18, raum=.9) for i in range(3)]; m.fx(tipp(), 911, .35); m.fx(tipp(), 918, .3)
    m.wisch(964, 24, .4, 1); m.fx(plopp(50), 976, .5); m.fx(klick(), 984, .7, raum=.2); b(960, 1050, [H[0]], .75, melodie=False); hop(972, 3, 5)
    return m.fertig()

def linse():
    """120 BPM, warm und weit. Glas klingt: gläserne Töne statt Klicks, Schritte im leeren Raum, tiefer Zug bei jedem Öffnen."""
    m = Mischung(1230); H, D = HELL, DUNKEL; b = lambda a, e, ak, g=.9, **k: m.beat(a, e, ak, g=g, achtel=15, **k)
    glas = lambda f, n=84, v=.2, pan=0: [m.fx(glocke(n, 2.2), f, v, pan=pan, raum=.9), m.fx(glocke(n + 7, 1.6), f + 4, v * .5, pan=-pan, raum=.9)]
    auf = lambda f, v=.85: [m.anstieg(f - 26, f + 4, .35), m.fx(schlag(2.2), f, v, raum=.7), m.wisch(f + 8, 44, .45, .55)]
    m.mus(flaeche(D[0][1:], 4.2, 800, .1, .8), 0, .4)
    for i, f in enumerate((2, 32)): m.fx(plopp(40), f, .3, pan=-.2 + .4 * i, raum=.95)
    m.wisch(40, 50, .28, .7, pan=.4); glas(48, 84, .2, .4); m.wisch(80, 40, .2, .8, pan=-.4); glas(94, 88, .14, -.4); m.wisch(124, 26, .32, 1.1); m.fx(plopp(55), 128, .45); glas(134, 79, .24)
    auf(218); b(218, 510, [H[0], H[1]], .85)
    m.wisch(314, 44, .42, 1, pan=.3); m.fx(klick(), 334, .5, raum=.3); m.wisch(386, 50, .42, 1, pan=-.3); m.fx(klick(), 408, .45, raum=.3); m.wisch(446, 26, .3, 1.2, pan=.4)
    b(510, 690, [H[2], H[3]], 1)
    for i, f in enumerate((510, 570, 630)): m.wisch(f - 6, 22, .36, 1.1, pan=(-.3, 0, .3)[i]); m.fx(plopp((62, 57, 50)[i]), f - 2, .5); glas(f + 2, (84, 86, 88)[i], .24)
    m.wisch(700, 26, .4, .6); m.fx(plopp(45), 700, .5); auf(716, .8); m.mus(flaeche(D[1][1:], 1.9, 900, .1, .5), 712, .4)
    m.fx(plopp(76), 782, .4); auf(806, .95); glas(812, 84, .28); b(804, 1074, [H[0], H[1], H[2]], 1.05); m.fx(plopp(58), 818, .4); m.wisch(880, 40, .4, .6)
    m.fx(plopp(66), 912, .35)
    for i, f in enumerate((960, 1020)): m.fx(klick(), f, .8, raum=.2); m.wisch(f + 18, 44, .42, .6); m.fx(schlag(1.6), f + 6, .6, raum=.6); glas(f + 8, (81, 76)[i], .26)
    m.anstieg(1048, 1078, .35); m.wisch(1080, 26, .45, 1); m.fx(schlag(2.2), 1088, .75, raum=.8); m.mus(flaeche(H[0][1:], 2.4, 1500, .06, .7), 1084, .42)
    for i, f in enumerate((1094, 1099, 1104)): m.fx(glocke((79, 84, 91)[i], 2.4), f, .2, raum=.95)
    m.wisch(1206, 40, .4, .5); return m.fertig()

def suche():
    """120 BPM, schwarz und elektrisch. Tippen, Lupe als Gleiten, Stille an der Lücke, dann geht das Licht an."""
    m = Mischung(1020); H, D = HELL, DUNKEL; b = lambda a, e, ak, g=.9, **k: m.beat(a, e, ak, g=g, achtel=15, **k)
    m.mus(flaeche(D[0][1:], 2.2, 800, .1, .6), 0, .4); m.fx(brummen(.5), 0, .14)
    for i in range(16): m.fx(tipp(), 18 + i * 3.3, .4 + .08 * (i % 3), pan=-.25 + .03 * i)
    m.anstieg(60, 86, .3); m.fx(klick(), 86, .95, raum=.15); m.fx(schlag(2.2), 90, .9, raum=.6); m.wisch(104, 34, .46, .9); m.fx(glocke(84, 1.8), 90, .24, raum=.9)
    b(90, 252, [D[0], D[1]], 1.)
    for i in range(7): m.fx(plopp(52 + 2 * i), 106 + i * 5, .26, pan=-.3 + .1 * i)
    for f, t, x in ((128, 1.3, .3), (160, 1., -.3), (200, 1.2, .3), (240, .9, -.2)): m.wisch(f, 34, .28, t, pan=x)
    m.fx(schlag(1.8), 262, .8, raum=.9); m.mus(flaeche(D[1][1:], 1.6, 420, .06, .8), 262, .42); m.fx(glocke(62, 2.6), 264, .24, raum=1.)
    m.fx(brummen(.5), 350, .22); m.anstieg(338, 392, .46); m.wisch(372, 36, .4, 1.4, pan=.4)
    m.fx(schlag(2.4), 392, 1., raum=.6); m.mus(flaeche(H[0][1:], 1.8, 1500, .04, .7), 390, .46)
    for i in range(4): m.fx(glocke((72, 76, 79, 84)[i], 2), 392 + 4 * i, .24, pan=-.3 + .2 * i, raum=.8)
    b(390, 780, [H[0], H[1], D[1], H[3]], 1.14); m.fx(klick(), 468, .9, raum=.15); m.wisch(490, 34, .48, .8); m.fx(schlag(1.8), 486, .8, raum=.5); m.fx(plopp(62), 516, .36)
    m.wisch(590, 40, .26, 1.1); m.fx(plopp(59), 576, .34); m.fx(klick(), 598, .5); m.fx(plopp(64), 600, .26); m.fx(klick(), 630, .5); m.fx(plopp(67), 632, .26)
    m.fx(klick(), 684, 1., raum=.15); m.fx(glocke(79, 2), 692, .32, raum=.6); m.fx(glocke(86, 2.2), 700, .3, raum=.7); m.fx(schlag(2), 688, .85, raum=.5)
    m.anstieg(750, 782, .36); m.wisch(784, 32, .46, 1.); m.fx(schlag(2.4), 786, .9, raum=.8); b(780, 930, [H[0]], .75, melodie=False); m.mus(flaeche(H[0][1:], 2.6, 1000, .06, .8), 782, .4)
    for i, f in enumerate((794, 799, 804)): m.fx(glocke((72, 79, 84)[i], 2.4), f, .2, raum=.95)
    m.wisch(940, 40, .42, .7); m.fx(plopp(55), 944, .3); return m.fertig()

def fokus():
    """120 BPM, hell und ruhig. Der Fokusring tickt, jedes Scharfstellen ist ein Doppelton wie bei einer Kamera."""
    m = Mischung(1080); H, D = HELL, DUNKEL; b = lambda a, e, ak, g=.9, **k: m.beat(a, e, ak, g=g, achtel=15, **k)
    def dreh(a, e, g=.3):
        n = max(4, (e - a) // 4)
        for i in range(n): x = i / n; m.fx(tipp(), int(a + (e - a) * (1 - (1 - x) ** 1.8)), g * (.6 + .4 * (1 - x)), pan=-.25 + .5 * x)
    def treffer(f, g=.3): m.fx(glocke(88, .5), f, g, raum=.25); m.fx(glocke(88, .7), f + 7, g, raum=.4); m.fx(klick(), f, .35)
    m.mus(flaeche(D[1][1:], 2.4, 620, .1, .7), 0, .42); m.wisch(30, 40, .26, .8); m.fx(brummen(.3), 14, .16); dreh(62, 84); m.fx(schlag(1.6), 70, .6, raum=.7); m.mus(flaeche(D[0][1:], 1.2, 420, .1, .5), 66, .3)
    m.anstieg(96, 126, .34); dreh(116, 134, .36); treffer(134, .34); m.fx(schlag(2.2), 130, .9, raum=.6); m.mus(flaeche(H[0][1:], 1.8, 1400, .06, .6), 126, .42); b(126, 210, [H[0]], .85, melodie=False)
    m.anstieg(180, 212, .3); m.wisch(214, 34, .5, .8)
    b(210, 672, [H[0], H[1], D[1], H[3]], 1.08)
    for i, f in enumerate((210, 324, 438, 552)): m.wisch(f + 6, 32, .42, .9 + .1 * i, pan=(-.3, .3)[i % 2]); dreh(f, f + 18, .34); treffer(f + 18, .26); m.fx(schlag(1.6), f + 10, .65, raum=.4)
    m.fx(plopp(64), 240, .36); m.fx(klick(), 273, .8, raum=.15); m.fx(glocke(84, 1.6), 278, .24, raum=.7)
    m.wisch(490, 56, .3, 1.3, pan=.2); m.fx(glocke(79, 2), 518, .2, raum=.9)
    for f in (596, 614): m.fx(brummen(.14), f, .3, raum=.3); m.fx(glocke(74, 1.6), f, .16, raum=.9)
    m.anstieg(644, 674, .34); m.wisch(680, 34, .5, .8); m.fx(schlag(2.2), 676, .9, raum=.6); b(672, 786, [H[0], H[1]], 1.1)
    for i in range(4): m.fx(plopp((55, 59, 62, 67)[i]), 682 + i * 5, .34, pan=-.3 + .2 * i)
    treffer(700, .24); m.wisch(780, 34, .4, .6); m.mus(flaeche(H[3][1:], 2.4, 1200, .08, .8), 782, .46); b(782, 888, [H[3]], .8, melodie=False)
    for i in range(4): f = 786 + 7 * i; m.fx(plopp((60, 64, 67, 72)[i]), f + 8, .32, raum=.4)
    m.anstieg(862, 894, .34); m.wisch(896, 30, .44, 1.); m.fx(schlag(2.4), 898, .9, raum=.8); b(888, 1002, [H[0]], .75, melodie=False); m.mus(flaeche(H[0][1:], 2, 1200, .06, .8), 890, .4)
    treffer(912, .24); m.fx(glocke(72, 2.4), 904, .22, raum=.95); m.fx(glocke(79, 2.4), 910, .2, raum=.95); dreh(1000, 1024, .3); m.wisch(1032, 44, .42, .5); return m.fertig()

def laeuft():
    """120 BPM, warm und spielerisch. Drei Wische, Rückspulen, ein Druck: ab da läuft Musik. Spulen hört man als Lauf."""
    m = Mischung(1020); H, D = HELL, DUNKEL; b = lambda a, e, ak, g=.9, **k: m.beat(a, e, ak, g=g, achtel=15, **k)
    m.mus(flaeche(H[0][1:], 2.2, 1100, .06, .5), 0, .34); m.fx(klick(), 2, .3)
    for i, f in enumerate((30, 48, 64)): m.wisch(f + 8, 22, .5, .9 + .2 * i, pan=(-.2, .1, .25)[i]); m.fx(plopp(52 - 2 * i), f + 14, .32)
    m.mus(flaeche(D[1][1:], 1.6, 700, .2, .5), 60, .3); m.wisch(120, 36, .5, 1.3); m.fx(schlag(1.4), 132, .5, raum=.4)
    m.fx(plopp(66), 144, .42); m.fx(glocke(79, 1.4), 148, .2, raum=.7); m.anstieg(150, 180, .34)
    m.fx(klick(), 180, 1., raum=.15); m.fx(schlag(2.2), 184, .95, raum=.6); m.wisch(200, 30, .4, .8); m.fx(glocke(84, 2), 186, .24, raum=.9)
    b(180, 468, [H[0], H[1], H[2]], 1.05)
    for i in range(9): m.fx(tipp(), 276 + i * 6, .3 + .03 * i, pan=-.3 + .07 * i); m.fx(tipp(), 340 + i * 5, .46 - .02 * i, pan=.3 - .07 * i)
    m.wisch(306, 50, .34, 1.2, pan=.2); m.wisch(362, 40, .44, 1.6, pan=-.2); m.wisch(424, 44, .34, 1.2, pan=.2); m.fx(schlag(1.6), 276, .6); m.fx(schlag(1.6), 396, .6)
    m.wisch(476, 34, .46, .8); m.fx(plopp(55), 480, .4); m.wisch(502, 26, .34, 1.1, pan=.4)
    b(468, 744, [D[1], H[1], H[3]], 1.12)
    for f, n in ((516, 60), (636, 64)): m.fx(schlag(2), f + 6, .85, raum=.5); m.wisch(f + 8, 30, .44, .7); m.fx(glocke(n + 24, 1.8), f + 8, .22, raum=.8)
    m.fx(knistern(60) if 'knistern' in globals() else klick(), 530, .25); m.fx(giessen(1.3), 646, .5, raum=.2); m.wisch(616, 30, .42, 1.1, pan=.4); m.wisch(736, 30, .42, 1.1, pan=-.3)
    m.fx(schlag(1.6), 750, .7, raum=.4); b(744, 864, [H[0], H[1]], 1.1)
    for i, f in enumerate((754, 760, 766)): m.fx(plopp((55, 59, 62)[i]), f, .4, pan=(-.4, 0, .4)[i])
    m.anstieg(834, 868, .36); m.wisch(866, 34, .46, 1.); m.fx(schlag(2.4), 870, .9, raum=.8); m.mus(flaeche(H[0][1:], 2, 1300, .06, .7), 866, .4); b(864, 954, [H[0]], .7, melodie=False)
    for i, f in enumerate((880, 885, 890)): m.fx(glocke((72, 79, 84)[i], 2.2), f, .2, raum=.9)
    m.fx(klick(), 948, .8, raum=.15); m.wisch(982, 44, .42, .6); return m.fertig()

def platte():
    """120 BPM, dunkel und nah. Lampe aus, Glut zeichnet, tiefe Funkwellen, ein Kontakt, fünf Sterne als Leiter."""
    m = Mischung(1110); H, D = HELL, DUNKEL; b = lambda a, e, ak, g=.9, **k: m.beat(a, e, ak, g=g, achtel=15, **k)
    m.mus(flaeche(H[2][1:], 2.2, 900, .08, .6), 0, .34); m.wisch(44, 34, .2, 1.4); m.fx(klick(), 98, .8, raum=.4); m.fx(schlag(2.2), 112, .8, raum=.9); m.wisch(112, 40, .4, .4)
    m.mus(flaeche(D[0][1:], 4.6, 600, .3, .8), 116, .42); m.anstieg(124, 180, .3); m.wisch(156, 66, .2, 1.5, pan=.3)
    m.fx(schlag(2.4), 180, .9, raum=.8); m.wisch(184, 36, .4, .7); m.fx(plopp(48), 190, .5); m.wisch(214, 34, .2, 1.4); b(180, 330, [D[0], D[1]], .8, melodie=False)
    for i, f in enumerate((270, 300, 330)): m.fx(brummen(.16), f, .3 + .05 * i, raum=.3); m.fx(schlag(1.6), f, .4, raum=.8); m.fx(glocke(67 + 5 * i, 2), f + 2, .14, raum=.95)
    m.wisch(350, 40, .42, .7); m.fx(plopp(50), 366, .4); m.anstieg(362, 390, .3)
    m.fx(brummen(.22), 390, .75, raum=.1); m.fx(glocke(79, 1.6), 392, .36, raum=.6); m.fx(glocke(86, 1.8), 400, .32, raum=.6); m.fx(schlag(1.8), 390, .8, raum=.5); m.wisch(404, 24, .3, 1.1)
    b(390, 552, [H[0], H[1]], .95)
    for i, f in enumerate((444, 456, 468, 480, 492)): m.fx(glocke((76, 79, 81, 84, 88)[i], 1.5), f, .3, pan=-.3 + .15 * i, raum=.5); m.fx(plopp(64 + 2 * i), f, .3, pan=-.3 + .15 * i)
    m.fx(plopp(58), 504, .35); m.fx(klick(), 540, .9, raum=.2); m.wisch(562, 40, .45, .8); m.fx(schlag(2.2), 554, .8, raum=.8); m.mus(flaeche(H[3][1:], 1.6, 1400, .06, .6), 552, .42); m.fx(glocke(84, 2.4), 566, .26, raum=.9); m.fx(glocke(91, 2.4), 574, .18, raum=.9); m.anstieg(606, 636, .35)
    b(630, 912, [H[0], H[1], D[1], H[3]], 1.1)
    for i, f in enumerate((636, 726, 816)): m.wisch(f + 4, 36, .48, .8, pan=(.3, -.3, .3)[i]); m.fx(schlag(1.6), f + 10, .7, raum=.4); m.fx(plopp((55, 57, 45)[i]), f + 16, .45); m.wisch(f + 26, 26, .16, 1.6)
    m.anstieg(884, 916, .35); m.wisch(920, 30, .45, .9); m.fx(schlag(2.4), 924, .85, raum=.8); b(912, 1044, [D[0]], .75, melodie=False); m.mus(flaeche(D[0][1:], 2.4, 900, .1, .7), 916, .4)
    for i, f in enumerate((932, 937, 942)): m.fx(glocke((72, 79, 84)[i], 2.4), f, .2, raum=.95)
    m.wisch(1072, 44, .4, .5); m.fx(klick(), 1086, .4, raum=.4); return m.fertig()

def mfahrt():
    """Kamerafahrt: leise und tief. Tasten im Makro, ein Druck, der Raum geht auf, Wand, Ende."""
    m = Mischung(660); H, D = HELL, DUNKEL
    m.mus(flaeche(D[0][1:], 4, 700, .2, .6), 0, .34)
    for k in range(14): m.fx(tipp(), 2 + int(k * 6.1), .34 if k % 3 else .42, pan=-.35 + .05 * k, raum=.25)
    m.wisch(104, 46, .22, .5); m.fx(klick(), 124, .8, raum=.3); m.fx(schlag(2.4), 128, .95, raum=.8)
    m.wisch(150, 60, .42, .55); m.mus(flaeche(H[0][1:], 6, 1100, .3, 1.2), 140, .4); m.fx(glocke(79, 2.6), 176, .16, raum=.95); m.fx(glocke(86, 2.6), 196, .09, raum=.95)
    m.beat(208, 430, [H[0], H[1]], g=.62, melodie=False)
    for i, f in enumerate((186, 200, 214)): m.fx(plopp(55 + 4 * i), f, .16, pan=-.2 + .2 * i, raum=.5)
    m.wisch(262, 90, .18, .5, pan=.3); m.wisch(372, 60, .2, .6); m.fx(schlag(.8), 408, .4, raum=.5)
    m.anstieg(420, 476, .32); m.fx(schlag(2.2), 480, .8, raum=.8); m.wisch(478, 90, .45, .5)
    m.mus(flaeche(H[3][1:], 3, 1300, .1, .9), 476, .4); m.beat(480, 600, [H[3]], g=.6, melodie=False)
    m.fx(schlag(2.4), 606, .7, raum=.9); m.fx(glocke(79, 2.8), 608, .2, raum=.95); m.fx(glocke(86, 2.8), 618, .1, raum=.95)
    return m.fertig()

def mrend():
    """Motion-Reihe Rendering: wischen, Grundriss, einrichten, Regler, Sonnenbogen, Bildergang."""
    m = Mischung(1680); H, D = HELL, DUNKEL
    m.beat(0, 140, [H[2]], g=.75, melodie=False); m.mus(flaeche(H[2][1:], 3, 1300, .05, .5), 0, .25)
    for i, f in enumerate((46, 82, 114)): m.wisch(f, 28, .5, 1, pan=.35 if i % 2 else -.35); m.fx(plopp(58 + 3 * i), f - 12, .3)
    m.text(40, .1, 8); m.wisch(152, 40, .5, .6)
    # Grundriss
    m.fx(schlag(1.8), 146, .85, raum=.6); m.beat(146, 340, [D[0], D[1]], g=.9)
    for k in range(14): m.fx(tipp(), 152 + k * 3, .22, pan=-.3 + .04 * k, raum=.15)
    for k in range(11): m.fx(glocke(72 + [0, 2, 4, 7, 9][k % 5], .7), 154 + k * 5, .07, raum=.6)
    m.anstieg(196, 232, .35); m.fx(schlag(1.3), 218, .7, raum=.5); m.text(232, .1, 7)
    for k in range(9): m.fx(plopp(55 + 2 * k), 262 + k * 5, .3, pan=-.4 + .1 * k); m.fx(schlag(.4), 266 + k * 5, .14)
    m.anstieg(296, 344, .5); m.wisch(334, 44, .6, .5)
    # Raum
    m.fx(schlag(2), 346, .8, raum=.8); m.beat(346, 560, [H[0], H[1]], g=.9); m.text(352, .12, 6)
    m.wisch(410, 60, .3, .8); m.text(470, .12, 6)
    for i, f in enumerate((420, 446, 474)): m.fx(plopp(66 + 3 * i), f, .35); m.fx(glocke(79 + 2 * i, 1.4), f + 2, .2, raum=.6)
    m.wisch(558, 36, .5, .9)
    # Regler
    m.beat(560, 826, [H[3], H[0]], g=.95); m.fx(schlag(1.2), 562, .6, raum=.4); m.text(580, .1, 6); m.wisch(596, 60, .2, 1.4)
    for f in (632, 698, 740): m.fx(klick(), f, .7)
    m.wisch(656, 50, .35, .9, pan=-.3); m.wisch(714, 34, .35, 1); m.wisch(764, 52, .4, .8, pan=.3); m.fx(glocke(84, 1.8), 786, .24, raum=.8); m.text(636, .1, 6); m.text(740, .1, 6)
    m.wisch(830, 36, .5, .8)
    # Haus
    m.fx(schlag(1.4), 836, .7, raum=.5); m.beat(836, 1056, [H[2], H[0], D[0]], g=.95); m.text(838, .1, 6)
    m.anstieg(862, 892, .3); m.fx(schlag(1.4), 896, .8, raum=.5); m.wisch(894, 40, .35, .7)
    for f, n in ((934, 76), (996, 72)): m.wisch(f + 14, 40, .35, .7); m.fx(glocke(n, 2.2), f + 8, .24, raum=.9); m.text(f, .1, 5)
    m.anstieg(1020, 1062, .4); m.wisch(1066, 44, .55, .6)
    # Gang
    m.fx(schlag(2), 1064, .9, raum=.6); m.beat(1064, 1306, [D[0], D[1], H[3]], g=1)
    for k in range(9): m.wisch(1100 + k * 22, 26, .14 + .012 * k, .8, pan=.6 if k % 2 else -.6)
    m.text(1086, .12, 7); m.text(1180, .12, 7); m.fx(schlag(1.6), 1244, .8, raum=.6); m.wisch(1270, 90, .5, .5); m.wisch(1312, 40, .5, .8)
    # Schluss
    m.fx(schlag(1.8), 1316, .75, raum=.6); m.beat(1316, 1520, [H[0], H[1]], g=.8); m.wisch(1336, 36, .3, .9)
    for k in range(15): m.fx(tipp(), 1332 + int(k * 3.4), .24, pan=-.2 + .03 * k, raum=.15)
    m.fx(klick(), 1414, .7); m.wisch(1432, 40, .45, .9); m.fx(glocke(84, 2), 1444, .24, raum=.8); m.text(1416, .12, 7); m.wisch(1504, 34, .35, 1)
    m.fx(schlag(1.8), 1520, .75, raum=.7); m.fx(glocke(79, 2.2), 1522, .22, raum=.9); m.fx(glocke(84, 2.2), 1530, .16, raum=.9); m.mus(flaeche(H[0][1:], 3, 1300, .05, .5), 1520, .3)
    m.wisch(1614, 44, .35, .8)
    return m.fertig()

def kurz_fenster():
    m = Mischung(560)
    m.mus(flaeche([45, 52, 57, 60], 1.9, 800, .1, .3), 0, .3); m.text(34, .13, 7)
    m.fx(schlag(1.4), 96, .7, raum=.6); m.mus(flaeche([33, 52, 57, 60], 1.5, 700, .1, .2), 96, .26)
    m.fx(schlag(1.2), 178, .6, raum=.5); m.fx(glocke(76, 2), 180, .16, raum=.8)
    m.anstieg(214, 268, .5); m.wisch(262, 60, .5, .7); m.fx(schlag(2), 278, .85, raum=.6)          # durch den Buchstaben
    m.beat(280, 430, [HELL[0], HELL[2]], g=.9); m.text(300, .12, 9); m.text(346, .12, 8)
    m.wisch(456, 60, .45, .8); m.fx(schlag(1.6), 484, .7, raum=.6); m.fx(glocke(84, 2), 486, .18, raum=.9)
    m.mus(flaeche(HELL[2][1:], 1.35, 1500, .1, .5), 480, .26)
    return m.fertig()

def kurz_strich():
    """Je Strich ein Reißen von links nach rechts oder zurück, danach wird die Musik heller."""
    m = Mischung(640)
    for i in range(3):
        v = i * 180
        m.mus(flaeche(DUNKEL[i % 2], 1.2, 650, .06, .2), v, .34); m.fx(schlag(.9), v, .5, raum=.4)
        for k in range(4): m.fx(tipp(), v + 8 + k * 14, .16, raum=.1)
        m.wisch(v + 94, 50, .5, 1.3, pan=.5 if i % 2 == 0 else -.5); m.fx(klick(), v + 122, .5, raum=.3); m.fx(schlag(1), v + 122, .55, raum=.4)
        m.beat(v + 100, v + 180, [HELL[i]], g=.95)
    m.fx(schlag(2), 540, .85, raum=.6); m.text(542, .13, 6); m.text(556, .13, 8); m.fx(glocke(81, 2), 566, .18, raum=.9)
    m.mus(flaeche(HELL[3][1:], 1.6, 1300, .05, .5), 540, .28)
    return m.fertig()

def kurz_ruhetag():
    """Leiser geschlossener Laden, dann springt mit der Website der Groove an."""
    m = Mischung(500)
    m.wisch(5, 40, .5, .6); m.fx(schlag(1.8), 10, .7, raum=.7); m.mus(flaeche([45, 52, 57, 60], 1.85, 520, .1, .2), 0, .28)
    m.anstieg(76, 112, .4); m.beat(112, 250, [HELL[0], HELL[1]], g=.95); m.text(112, .12, 7); m.text(136, .12, 4)
    m.fx(klick(), 122, .3); m.wisch(160, 30, .35, .9, pan=.4); m.fx(klick(), 188, .6); m.fx(glocke(81, 1.4), 214, .26); m.fx(glocke(88, 1.4), 222, .2)
    m.wisch(262, 34, .35, 1); m.beat(250, 362, [HELL[2]], g=.95); m.text(254, .12, 9); m.text(274, .12, 9); m.fx(plopp(64), 296, .4); m.fx(glocke(84, 1.6), 300, .24)
    m.fx(schlag(1.6), 362, .75, raum=.5); m.beat(362, 482, [HELL[3], HELL[0]], g=.8, hats=False); m.text(364, .12, 6); m.text(388, .12, 9)
    return m.fertig()

def kurz_platte():
    """Die Platte rollt: tiefes Rollen mit Klicks an der Kante, am Ende das Tippen aufs Handy."""
    m = Mischung(640)
    m.mus(flaeche([57, 64, 69, 72], 1.5, 1500, .05, .3), 0, .24)
    for i, a in enumerate((78, 186, 294, 346)):
        m.wisch(a + 28, 56, .45, .45, pan=0); m.wisch(a + 29, 34, .25, 1.3, pan=.3 if i % 2 else -.3)
        for k in range(6): m.fx(tipp(), a + 14 + k * 5.5, .14 + .03 * (3 - abs(k - 3)), pan=(-.7 + .28 * k) * (-1 if i % 2 else 1), raum=.05)
    m.beat(108, 340, [DUNKEL[0], DUNKEL[1]], g=.7, melodie=False)
    m.fx(schlag(1.8), 390, .8, raum=.6); m.beat(390, 550, HELL[:2], g=.9); m.text(404, .12, 7); m.text(418, .12, 8)
    m.fx(klick(), 448, .7, raum=.3)
    for i, n in enumerate((72, 74, 76, 79, 84)): m.fx(glocke(n, 1.2), 492 + 7 * i, .24, pan=-.4 + .2 * i, raum=.6)
    m.wisch(572, 50, .5, .6); m.fx(schlag(1.5), 580, .6, raum=.6); m.mus(flaeche(HELL[2][1:], 1.1, 1500, .05, .4), 578, .26)
    return m.fertig()

def kurz_wand():
    """Mechanisch und gleichförmig, bis sich die Karte dreht."""
    m = Mischung(526)
    for k in range(20): m.fx(tipp(), k * 10, .2 if k % 4 else .32, pan=-.3 if k % 2 else .3, raum=.05)
    m.mus(flaeche(DUNKEL[0], 3.5, 600, .05, .3), 0, .3); m.text(26, .12, 6); m.fx(schlag(1.6), 150, .8, raum=.6)
    m.wisch(236, 60, .4, .6); m.anstieg(222, 263, .5); m.wisch(264, 26, .5, 1.4); m.fx(schlag(1.8), 274, .85, raum=.5); m.fx(glocke(76, 2), 280, .2, raum=.8)
    m.beat(274, 440, [HELL[0], HELL[2]], g=.95); m.fx(klick(), 319, .5); m.wisch(342, 30, .3, 1); m.fx(klick(), 380, .5); m.fx(glocke(81, 1.4), 386, .26); m.fx(glocke(88, 1.4), 394, .2)
    m.fx(schlag(1.4), 440, .65, raum=.5); m.text(440, .12, 7); m.text(454, .12, 6); m.mus(flaeche(HELL[3][1:], 1.35, 1500, .05, .5), 440, .28)
    return m.fertig()

# ── Umgebaute Filme vom 23.12. (src/licht/neu): Zeiten kommen aus LNEU in den Tokens ──
def lneu(name):
    z = [l for l in open('src/tokens/foav-motion-tokens.ts') if re.match(rf'  {name}: \{{frames', l)][-1].strip().rstrip(',')
    return json.loads(re.sub(r'(\w+):', r'"\1":', z.split(': ', 1)[1]))
class Neu(Mischung):
    def __init__(s, name): s.T = lneu(name); super().__init__(s.T['frames'])
    def wechsel(s, f, g=.8, m=None, pan=0):  # ganzer Raum wechselt die Farbe
        s.wisch(f + 6, 30, .42 * g, .9, pan=pan); s.fx(schlag(1.6), f + 8, .8 * g, raum=.45)
        if m: s.fx(glocke(m, 1.6), f + 9, .2 * g, raum=.7)
    def drop(s, f, a, g=1.): s.fx(schlag(2.4), f, g, raum=.6); s.mus(flaeche(a[1:], 1.8, 1500, .04, .7), f, .44)
    def druck(s, f): s.fx(klick(), f, .95, raum=.15)
    def gruppe(s, b, achtel=15): return lambda a, e, ak, g=1., **k: s.beat(a, e, ak, g=g, achtel=achtel, **k)
    def schluss(s, f, a): s.fx(schlag(2.2), f, .8, raum=.8); [s.fx(glocke(n, 2.4), f + 4 * i, .2, raum=.95) for i, n in enumerate((72, 79, 84))]; s.mus(flaeche(a[1:], 2.2, 1000, .06, .8), f - 4, .4)

def schalter2():
    """Rollladen rattert zu, Nacht. Das Handy schaltet das Licht an, ab da läuft der Laden."""
    m = Neu('schalter'); T = m.T; H, D = HELL, DUNKEL; b = m.gruppe(0)
    m.mus(flaeche(H[0][1:], 1.2, 1100, .05, .3), 0, .36); m.fx(glocke(76, 1.4), 2, .14, raum=.7)
    for i in range(10): m.fx(klick(), T['zu'][0] + 2 + i * 2.3, .3 + .04 * i, pan=-.3 + .06 * i, raum=.3)
    m.fx(schlag(2.2), T['zu'][1], 1., raum=.8); m.mus(flaeche(D[0][1:], 2.6, 420, .08, .7), T['zu'][1] + 6, .44); m.wisch(T['handy'] + 26, 44, .4, .8); m.fx(brummen(.3), T['handy'] + 60, .26); m.fx(glocke(74, 1.8), T['handy'] + 62, .2, raum=.8)
    m.anstieg(T['reihen'] - 40, T['reihen'], .46); m.drop(T['reihen'], H[0]); m.wisch(T['reihen'] + 6, 30, .5); b(T['reihen'], T['sog'], [H[0], H[1], D[1], H[3]], 1.1)
    m.druck(T['tipp']); m.wechsel(T['wann'], .7, pan=.3)
    for i in range(14): m.fx(tipp(), T['dreh'][0] + 44 * (1 - (1 - i / 14) ** 2), .5, pan=.2, raum=.1)
    m.druck(T['ok']); m.wechsel(T['ok'] + 2, .9, 79); m.fx(glocke(86, 2), T['ok'] + 14, .26, raum=.6)
    for i, f in enumerate(T['post']): m.fx(plopp(60 + 3 * i), f + 3, .42, pan=(-.25, .25)[i % 2]); m.fx(glocke(79 + 2 * i, 1.2), f + 5, .16, raum=.5)
    for f in T['kopf'][1:]: m.wechsel(f - 6, .6)
    m.wisch(T['sog'] + 8, 34, .55, .6); m.fx(schlag(2.4), T['sog'] + 12, .8, raum=.9); m.mus(flaeche(D[1][1:], 1.1, 420, .1, .5), T['sog'] + 10, .36)
    m.anstieg(T['auf'][0], T['auf'][1], .4); m.drop(T['auf'][1] - 2, H[1], .9); m.fx(glocke(79, 2.6), T['morgen'][0], .24, raum=.9); m.fx(glocke(86, 2.6), T['morgen'][0] + 10, .2, raum=.9); b(T['auf'][1] - 2, T['voll'][0], [H[1]], .8)
    for i in range(6): m.fx(plopp(57 + 2 * i), T['auf'][1] + 10 + i * 7, .3, pan=-.3 + .12 * i)
    m.anstieg(T['voll'][0] - 10, T['voll'][1], .5); m.wisch(T['voll'][1] - 4, 50, .55, .9); m.drop(T['voll'][1], H[0]); b(T['voll'][1], T['runter'][0], [H[0], H[1], D[1]], 1.12)
    for i in range(3): m.wisch(T['wand'] + 14 + i * 22, 30, .2, 1.3, pan=(-.4, .4)[i % 2])
    m.fx(glocke(84, 2), T['nie'][0] + 8, .2, raum=.9)
    for i in range(9): m.fx(klick(), T['runter'][0] + i * 2.4, .34 + .04 * i, raum=.3)
    m.fx(schlag(2.4), T['runter'][1], 1., raum=.9); m.schluss(T['marke'] + 6, H[0])
    for i in range(11): m.fx(klick(), T['hoch'][0] + 4 + i * 3.4, .42 - .02 * i, raum=.3)
    m.wisch(T['hoch'][1] - 12, 44, .36, 1.1); m.mus(flaeche(H[0][1:], 1., 1100, .2, .2), T['hoch'][0] + 6, .34); return m.fertig()

def linse2():
    """Leerer Raum mit Hall, Linien ticken, Kamera klickt. Beim Durchflug wird es warm."""
    m = Neu('linse'); T = m.T; H, D = HELL, DUNKEL; b = m.gruppe(0)
    m.mus(flaeche(D[1][1:], 2.8, 520, .06, .6), 0, .42); m.fx(plopp(48), 3, .26, raum=1.)
    for i in range(14): m.fx(tipp(), T['linien'][0] + i * 3.6, .46, pan=-.4 + .06 * i, raum=.6)
    m.anstieg(T['weg'] - 4, T['handy'][1] - 8, .42); m.wisch(T['handy'][1] - 14, 40, .46, .9); m.drop(T['handy'][1] - 8, D[0], .9); b(T['handy'][1] - 8, T['klick'], [D[0]], .95)
    m.fx(ausloeser(), T['klick'], 1., raum=.25); m.wechsel(T['buch'] - 4, .9)
    for i in range(3): m.wisch(T['buch'] + 12 + i * 7, 22, .34, 1.1, pan=(-.4, .4)[i % 2]); m.fx(schlag(1.2), T['buch'] + 16 + i * 7, .5, raum=.3)
    b(T['buch'] + 6, T['durch'][0], [H[0]], 1.); m.anstieg(T['durch'][0] - 14, T['durch'][1] - 6, .5); m.wisch(T['durch'][1] - 12, 56, .55, .8); m.drop(T['durch'][1] - 4, H[1]); m.fx(glocke(79, 2.6), T['satz'][0] + 6, .24, raum=.9); m.fx(glocke(86, 2.6), T['satz'][0] + 12, .2, raum=.9)
    b(T['durch'][1] - 4, T['teile'][0], [H[1], H[0]], .85)
    for f in (T['um'][0], T['um'][1] - 16):
        for i in range(6): m.fx(klatsch(), f + 8 + i * 3, .16, pan=-.4 + .16 * i, raum=.3); m.wisch(f + 10 + i * 3, 14, .16, 1.4)
    for i, f in enumerate(T['teile']): m.wechsel(f, .85, (76, 79, 84)[i], (-.3, .3)[i % 2]); m.fx(glocke((88, 91, 93)[i], 1.2), f + 12, .14, raum=.8)
    b(T['teile'][0], T['wiese'], [H[0], D[1]], 1.12)
    m.wechsel(T['wiese'], .7); m.mus(flaeche(D[1][1:], 2.2, 600, .1, .6), T['wiese'] + 4, .4)
    for i in range(16): m.fx(tipp(), T['plan'][0] + i * 3.6, .5, pan=-.4 + .05 * i, raum=.4)
    m.anstieg(T['plan'][1] - 30, T['bau'][1] - 14, .5); m.wisch(T['bau'][0] + 20, 52, .5, .7); m.drop(T['bau'][1] - 16, H[0]); b(T['bau'][1] - 16, T['marke'], [H[0], H[1], D[1], H[3]], 1.1)
    for i, f in enumerate(T['zeit']): m.wisch(f + 6, 30, .32, 1. - .15 * i, pan=(-.3, .3)[i % 2]); m.fx(glocke((84, 79, 72)[i], 2), f + 6, .22, raum=.8)
    m.wechsel(T['ring'], .8)
    for i in range(4): m.wisch(T['ring'] + 18 + i * 20, 24, .22, 1.2, pan=(-.5, .5)[i % 2])
    m.wisch(T['marke'] + 4, 26, .4, .7); m.schluss(T['marke'] + 10, H[0]); m.wisch(T['zurueck'] + 20, 44, .36, .8); return m.fertig()

def platte2():
    """Stimmengewirr aus Plopps, dann Stille. Die Platte wirbelt herein, ein Tipp, fünf Sterne steigen als Tonleiter."""
    m = Neu('platte'); T = m.T; H, D = HELL, DUNKEL; b = m.gruppe(0)
    m.mus(flaeche(H[3][1:], 1.6, 1000, .06, .3), 0, .34); b(0, T['still'] - 6, [H[3]], .55, melodie=False, voll=False)
    for i, f in enumerate(T['blasen']): m.fx(plopp(55 + (i * 5) % 12), f + 2, .5, pan=(-.35, .35)[i % 2], raum=.3)
    m.wisch(T['still'] - 2, 24, .4, .6); m.fx(schlag(2.2), T['still'] + 4, .8, raum=1.)
    for i in range(5): m.fx(tipp(), T['still'] + 22 + i * 4, .6, raum=.9)
    m.anstieg(T['platte'] - 34, T['platte'], .4)
    for i in range(5): m.wisch(T['platte'] + 6 + i * (6 + 2 * i), 14 + 3 * i, .4 - .05 * i, 1.3 - .12 * i, pan=(-.5, .5)[i % 2])
    m.drop(T['platte'], H[0]); b(T['platte'], T['kontakt'] - 16, [H[0], H[1]], 1.1); m.wisch(T['handy'] + 24, 50, .42, .8)
    k = T['kontakt']; m.fx(brummen(.16), k, .6, raum=.3); m.fx(glocke(79, 2.2), k + 3, .36, raum=.7); m.fx(glocke(86, 2.4), k + 10, .32, raum=.8); m.drop(k, H[1], .9)
    for i in range(4): m.wisch(k + 14 + i * 9, 30, .28, .8 + .12 * i)
    for i, f in enumerate(T['sterne']): m.fx(glocke((72, 74, 76, 79, 84)[i], 1.6), f + 1, .34, pan=-.3 + .15 * i, raum=.5); m.fx(plopp(60 + 2 * i), f, .3)
    b(k + 14, T['senden'], [H[1]], .8, melodie=False); m.druck(T['senden']); m.wechsel(T['danke'], 1., 84); m.drop(T['danke'] + 14, H[0], .8); b(T['danke'] + 14, T['sorten'][0] - 14, [H[0]], .9)
    for i, f in enumerate(T['sorten']): m.wechsel(f - 8, .85, (76, 79, 72)[i], (-.3, .3)[i % 2]); m.wisch(f, 40, .34, 1.2)
    b(T['sorten'][0], T['marke'], [H[0], D[1], H[1], H[3]], 1.12); m.wechsel(T['feld'], .8)
    for i in range(12): m.fx(plopp(50 + (i * 7) % 24), T['feld'] + 2 + i * 3, .2, pan=-.5 + .09 * i); m.fx(klatsch(), T['feld'] + 60 + i * 5, .08, pan=.5 - .09 * i, raum=.4)
    m.schluss(T['marke'] + 8, H[0]); m.wisch(T['marke'] + 66, 40, .3, 1.2); m.wisch(T['zurueck'] + 10, 40, .4, .8); m.mus(flaeche(H[3][1:], 1.3, 1000, .2, .2), T['zurueck'] + 6, .32); return m.fertig()

def laeuft2():
    """Drei Wische, das Handy wirbelt weg. Ein Druck auf Play, ab da Schnitt auf Schlag."""
    m = Neu('laeuft'); T = m.T; H, D = HELL, DUNKEL; b = m.gruppe(0)
    b(0, T['weg'], [D[0]], .6, melodie=False, voll=False); m.fx(ausloeser(), 2, .4)
    for i, f in enumerate(T['wisch']): m.wisch(f + 3, 18, .46, 1.2 + .1 * i, pan=.2)
    m.anstieg(T['weg'], T['frage'] - 4, .4)
    for i in range(3): m.wisch(T['weg'] + 14 + i * 15, 20, .36, 1. + .2 * i, pan=(-.5, .5)[i % 2])
    m.wechsel(T['frage'] - 4, .8); m.mus(flaeche(D[1][1:], 1.5, 500, .08, .4), T['frage'], .4); m.fx(plopp(64), T['frage'] + 24, .4)
    m.druck(T['play']); m.drop(T['los'] - 4, H[0], .95); b(T['los'] - 4, T['schnitte'][0], [H[0]], .95); m.anstieg(T['gross'][0] - 14, T['gross'][1] - 6, .4); m.wisch(T['gross'][1] - 14, 44, .5, .8); m.fx(schlag(2), T['gross'][1] - 8, .7)
    b(T['schnitte'][0], T['spur'], [H[1], D[1]], 1.2)
    for i, f in enumerate(T['schnitte']): m.fx(schlag(1.4), f, .8, raum=.35); m.fx(krume() if i % 2 == 0 else giessen(.7), f + 2, .6, raum=.2); m.wisch(f, 14, .3, 1.4, pan=(-.3, .3)[i % 2])
    m.wechsel(T['spur'], .8)
    for i in range(24): m.fx(tipp(), T['spur'] + 6 + i * 4.2, .3, pan=(-.4, .4)[i % 2], raum=.05)
    b(T['spur'], T['stapel'], [H[0]], .95); 
    for i, f in enumerate(T['karte']): m.wechsel(f, .7, (76, 79, 84)[i]); m.fx(plopp(52 + 4 * i), f + 9, .4)
    b(T['stapel'], T['satz'][1], [H[1], D[1], H[3], H[0]], 1.12); m.wechsel(T['handys'], .9)
    for i in range(3): m.wisch(T['handys'] + 14 + 6 * i, 28, .3, .9 + .2 * i, pan=-.4 + .4 * i)
    m.schluss(T['marke'] + 8, H[0]); m.wisch(T['zurueck'] - 14, 34, .4, .8); m.wisch(T['zurueck'] + 14, 34, .32, 1.1); return m.fertig()

def fokus2():
    """Ein Punkt springt durch die Liste, jeder Sprung ein Ton höher, jeder Raum mit eigenem Akkord."""
    m = Neu('fokus'); T = m.T; H, D = HELL, DUNKEL; b = m.gruppe(0)
    m.mus(flaeche(H[0][1:], 1., 1300, .05, .5), 0, .38); m.fx(ausloeser(), 26, .3); m.mus(flaeche(D[0][1:], 1.6, 380, .2, .4), 34, .42); m.wisch(44, 40, .3, .5)
    m.anstieg(T['kreis'] - 26, T['kreis'] + 24, .36); m.wisch(T['kreis'] + 18, 34, .42, 1.1); m.fx(plopp(60), T['kreis'] + 34, .6, raum=.4)
    for i in range(4): m.fx(tipp(), T['liste'] + 3 + i * 3, .5, pan=-.2 + .1 * i)
    ak = [H[0], H[1], D[1], H[3]]
    for i, f in enumerate(T['punkte']):
        if i: m.wechsel(f - 34, .5); m.fx(plopp(60 + 3 * i), f - 4, .55, raum=.4); [m.fx(tipp(), f - 28 + 3 * k, .4) for k in range(4)]
        m.fx(klick(), f + 4, .6); m.wisch(f + 20, 34, .5, .9); m.drop(f + 22, ak[i], .9); ende = T['punkte'][i + 1] - 34 if i < 3 else T['familie'] - 6; b(f + 22, ende, [ak[i], ak[(i + 1) % 4]], 1.08); m.wisch(f + 36, 40, .3, .7, pan=.3)
    f = T['punkte'][0]; m.wisch(f + 120, 50, .2, 1.4); f = T['punkte'][1]; m.fx(giessen(1.4), f + 50, .5); f = T['punkte'][2]; m.wisch(f + 70, 44, .3, 1.2, pan=-.3); m.wisch(f + 104, 26, .2, 1.4); m.fx(glocke(84, 2), f + 90, .24, raum=.8)
    f = T['punkte'][3]
    for i in range(4): m.wisch(f + 34 + i * 13, 18, .3, 1.2, pan=(-.4, .4)[i % 2])
    for i in range(5): m.fx(glocke((72, 74, 76, 79, 84)[i], 1.4), f + 86 + i * 7, .2, raum=.6)
    m.wechsel(T['familie'] - 4, .9); m.drop(T['familie'] + 8, H[0]); b(T['familie'] + 8, T['marke'], [H[0]], 1.1)
    for i in range(4): m.fx(plopp((55, 59, 62, 67)[i]), T['familie'] + 12 + i * 8, .44, pan=-.3 + .2 * i)
    m.wisch(T['marke'] + 4, 28, .44, .8); m.schluss(T['marke'] + 10, H[0]); m.fx(plopp(60), T['zurueck'] - 2, .4, raum=.5); m.wisch(T['zurueck'] + 18, 40, .36, 1.); return m.fertig()

def suche2():
    """Tippen, Eingabe, alle da. Beim Heranfahren an die Lücke fällt die Musik weg. Mit der Karte kommt sie zurück."""
    m = Neu('suche'); T = m.T; H, D = HELL, DUNKEL; b = m.gruppe(0)
    m.mus(flaeche(D[0][1:], 1.7, 900, .06, .4), 0, .4)
    for i in range(16): m.fx(tipp(), T['tipp'][0] + i * 3., .55 + .1 * (i % 3), pan=-.25 + .03 * i, raum=.15)
    m.anstieg(66, T['los'], .3); m.druck(T['los']); m.wechsel(T['los'] + 2, .9, 79); b(T['los'] + 8, T['luecke'] - 4, [H[0]], 1.1); m.wisch(T['liste'] + 14, 40, .4, .8)
    for i in range(7): m.fx(plopp(55 + 2 * i), T['liste'] + 18 + i * 5, .3, pan=-.2 + .06 * i)
    m.wisch(T['luecke'] + 10, 44, .44, .5); m.fx(schlag(2.4), T['luecke'] + 6, .9, raum=1.); m.mus(flaeche(D[1][1:], 1.7, 380, .08, .5), T['luecke'] + 8, .44); m.fx(plopp(43), T['nur'] + 4, .5, raum=1.)
    m.anstieg(T['neu'] - 50, T['neu'], .46); m.wechsel(T['neu'], .8); m.drop(T['neu'] + 4, H[1], .9); m.fx(schlag(1.6), T['voll'][0] + 4, .8); m.fx(glocke(79, 2.4), T['voll'][0] + 5, .34, raum=.7); m.fx(glocke(86, 2.4), T['voll'][0] + 12, .3, raum=.8)
    b(T['neu'] + 4, T['seite'], [H[1], H[0], D[1]], 1.12); m.druck(T['klick']); m.wisch(T['seite'] + 6, 34, .5, .7); m.fx(schlag(2), T['seite'] + 10, .8, raum=.6); b(T['seite'] + 10, T['wand'] - 8, [H[3]], .75, melodie=False)
    ak = [H[0], H[1], D[1], H[0]]; b(T['wort'][0], T['macbook'], [H[0], H[1]], 1.2)
    for i, f in enumerate(T['wort']): m.wechsel(f - (4 if i else 14), .75, (76, 79, 81, 84)[i], (-.3, .3)[i % 2]); [m.fx(tipp(), f + 12 + 3 * k, .36, raum=.1) for k in range((5, 4, 6, 2)[i])]
    m.fx(glocke(84, 2), T['wort'][3] + 18, .3, raum=.6); m.wechsel(T['macbook'] - 4, .9); m.drop(T['macbook'] + 6, H[0], .9); b(T['macbook'] + 6, T['satz'][1] + 6, [H[0], H[1]], 1.); m.fx(glocke(79, 2.4), T['satz'][0] + 8, .22, raum=.9)
    m.wisch(T['marke'] + 2, 28, .44, .7); m.schluss(T['marke'] + 8, H[0]); m.wisch(T['zurueck'] + 14, 40, .36, 1.1); m.fx(plopp(60), T['zurueck'] + 10, .36, raum=.4); m.mus(flaeche(D[0][1:], .9, 800, .3, .1), T['zurueck'] + 6, .32); return m.fertig()

def entsteht():
    """Vorführung: leicht und neugierig, jede Verwandlung hat ein eigenes Geräusch. Kein Werbe-Beat, erst im Dunkeln wird es groß."""
    m = Neu('entsteht'); T = m.T; H, D = HELL, DUNKEL; b = m.gruppe(0)
    m.mus(flaeche(H[0][1:], 3.2, 900, .08, .6), 0, .34); m.wisch(16, 34, .38, .8); m.fx(plopp(55), 22, .4, raum=.5)
    m.wisch(T['klein'] + 4, 26, .34, 1.2); m.fx(plopp(64), T['klein'] + 12, .5, raum=.4)
    for i in range(9): m.fx(tipp(), T['name'] + 2 + i * 1.8, .42, pan=-.2 + .05 * i, raum=.15)
    m.wisch(T['leiste'] + 5, 24, .3, 1.3); m.fx(plopp(67), T['leiste'] + 10, .46, raum=.4); m.fx(glocke(79, 1.4), T['leiste'] + 14, .12, raum=.7); m.druck(T['klick'])
    b(T['klick'] + 4, T['farbe'][0], [H[0], H[2]], .62); m.wisch(T['seite'] + 10, 32, .42, .8); m.fx(schlag(1.6), T['seite'] + 12, .6, raum=.5)
    for i in range(5): m.fx(plopp(52 + 3 * i), T['seite'] + 6 + i * 3, .24, pan=-.3 + .15 * i, raum=.3)
    m.fx(plopp(60), T['seite'] + 24, .4); m.fx(plopp(64), T['titel'] + 4, .36); m.fx(plopp(67), T['knopf'] + 4, .36); m.wisch(T['schrift'][0] - 28, 20, .22, 1.3)
    for i, f in enumerate(T['schrift']): m.druck(f); m.wisch(f + 5, 18, .22, 1.5); m.fx(glocke(74 + 3 * i, 1.2), f + 4, .12, raum=.6)
    b(T['farbe'][0], T['nah'], [H[1], H[3]], .8)
    for i, f in enumerate(T['farbe']): m.druck(f); m.wechsel(f, .5, (76, 79, 83)[i], (-.25, 0, .25)[i])
    m.wisch(T['nah'] + 12, 44, .4, .7); m.druck(T['tipp']); m.wisch(T['wahl'] + 5, 24, .36, .9); m.fx(schlag(1.4), T['wahl'] + 6, .5, raum=.5); m.mus(flaeche(D[0][1:], 2.2, 600, .08, .6), T['wahl'], .38)
    for i in range(12): m.fx(tipp(), T['dreh'][0] + 50 * (.5 - .5 * np.cos(np.pi * (i + .5) / 12)), .55, pan=.1, raum=.12)
    m.druck(T['ok'] - 2); m.wisch(T['ok'] + 4, 20, .3, 1.3); m.fx(glocke(79, 1.8), T['ok'] + 12, .24, raum=.6); m.fx(glocke(86, 2.2), T['ok'] + 18, .24, raum=.7)
    m.anstieg(T['nacht'] - 22, T['nacht'] + 10, .34); m.drop(T['nacht'] + 12, D[1], 1.); m.wisch(T['handy'] + 18, 46, .4, .7); b(T['nacht'] + 12, T['sog'], [D[1], H[0], H[1], H[2]], 1.05)
    m.wisch(T['flug'][0] + 14, 30, .32, 1.1); m.fx(brummen(.25), T['flug'][1], .3); m.fx(glocke(83, 1.8), T['flug'][1] + 2, .2, raum=.7)
    m.wisch(T['roll'][0] + 20, 40, .24, 1.2); m.wisch(T['laptop'] + 20, 50, .42, .7, pan=-.3); m.fx(klick(), T['laptop'] + 12, .5, pan=-.2, raum=.4); m.fx(schlag(2), T['laptop'] + 58, .7, raum=.7); m.fx(glocke(84, 2.2), T['laptop'] + 60, .18, raum=.8)
    m.wisch(T['sog'] + 18, 36, .5, .8); m.schluss(T['marke'] + 6, H[0]); m.wisch(T['zurueck'] + 24, 50, .36, 1.); m.mus(flaeche(H[0][1:], 1.4, 900, .3, .1), T['zurueck'] + 10, .3); return m.fertig()

def sonne():
    """Lichtkugel: trocken und gleichförmig bei der Wand, voller Klang beim Licht, nachts still, dann Lampe für Lampe eine Glocke."""
    m = Neu('sonne'); T = m.T; H, D = HELL, DUNKEL; b = m.gruppe(0)
    for i in range(6): m.fx(tipp(), 6 + i * 16, .34, pan=-.4 + .16 * i, raum=.1)
    m.mus(flaeche(H[3][1:], 1.9, 500, .05, .5), 0, .26); m.wisch(T['fall'] + 12, 34, .44, .7); m.fx(schlag(2.2), T['land'], .95, raum=.6); m.fx(plopp(48), T['land'] + 1, .5, raum=.4)
    m.wechsel(T['land'] + 4, .7, 79, 0.); m.mus(flaeche(H[0][1:], 2.6, 1400, .15, .5), T['land'], .46)
    for i in range(5): m.fx(glocke((67, 71, 74, 79, 83)[i], 1.6), T['deine'] + 20 + i * 3, .13, pan=-.4 + .2 * i, raum=.7); m.fx(tipp(), T['nicht'] + 10 + i * 3, .4, pan=-.3 + .15 * i, raum=.15)
    b(T['land'] + 32, T['auf'] - 20, [H[0], H[2]], .8)
    m.anstieg(T['auf'] - 34, T['auf'] + 14, .36); m.wisch(T['auf'] - 8, 40, .42, .9); m.drop(T['auf'] + 18, H[1], 1.05); m.wisch(T['haus'] + 14, 46, .5, .6); m.fx(schlag(1.6), T['haus'] + 24, .5, raum=.5)
    for i in range(3): m.fx(plopp(55 + 4 * i), T['wort'] + 8 + i * 4, .34, pan=-.3 + .3 * i, raum=.4)
    b(T['auf'] + 18, T['abend'], [H[1], H[2], H[0], H[3]], .95); m.druck(T['griff'])
    m.wisch(T['griff'] + 45, 90, .26, .8, pan=-.2); m.wisch(384, 30, .3, 1.1); m.mus(flaeche(D[1][1:], 3.4, 700, .3, 1.2), T['abend'] - 20, .5); m.wisch(T['abend'] + 50, 96, .36, .5, pan=.3); m.wisch(476, 30, .3, .9)
    m.mus(flaeche(D[0][1:], 2.4, 380, .4, .4), T['dunkel'] - 20, .4)
    for i, f in enumerate(T['licht']): m.fx(klick(), f, .55, pan=(-.3, .4, -.1, .3, -.5, 0)[i], raum=.3); m.fx(glocke((67, 71, 74, 78, 79, 86)[i], 2.4), f + 6, .22, pan=(-.3, .4, -.1, .3, -.5, 0)[i], raum=.8)
    m.drop(T['licht'][5] + 6, H[0], 1.1); b(T['licht'][5] + 6, T['raus'], [H[0], H[1], H[2], H[3]], 1.05); m.wisch(T['nah'] + 36, 60, .4, .6); m.wisch(T['weit'] + 18, 36, .4, .9)
    m.wisch(T['raus'] + 16, 34, .46, .8); m.fx(schlag(1.4), T['raus'] + 22, .5, raum=.5); b(T['raus'] + 24, T['sog'], [H[2], H[0], H[1], H[3]], 1.05)
    for i in range(4): m.fx(plopp(50 + 5 * i), T['teile'] + 4 + i * 5, .42, pan=.4 - .27 * i, raum=.4); m.wisch(T['teile'] + 10 + i * 5, 22, .2, 1.2, pan=.4 - .27 * i)
    for i in range(4): m.fx(klick(), T['zu'] + 14 + i * 3, .4, pan=.4 - .27 * i, raum=.3)
    m.wisch(T['zu'] + 10, 30, .4, .9); m.fx(schlag(1.8), T['zu'] + 26, .7, raum=.6); m.wisch(T['mac'] + 20, 50, .42, .7, pan=-.3); m.fx(klick(), T['mac'] + 10, .5, pan=-.2, raum=.4); m.fx(schlag(2), T['mac'] + 56, .7, raum=.7)
    m.wisch(T['sog'] + 18, 36, .5, .8); m.schluss(T['marke'] + 4, H[0]); m.wisch(T['zurueck'] + 16, 40, .4, 1.); m.mus(flaeche(H[3][1:], 1.1, 500, .3, .1), T['zurueck'] + 10, .26); return m.fertig()

def linien():
    """Rendering: muffiger Laden, dann nur Glasklang bei den Linien, voller Akkord wenn der Raum entsteht."""
    m = Neu('linien'); T = m.T; H, D = HELL, DUNKEL; b = m.gruppe(0)
    m.mus(flaeche(D[0][1:], 2.0, 420, .05, .6), 0, .3)
    for i in range(3): m.fx(klick(), 12 + i * 26, .2, pan=-.3 + .3 * i, raum=.4)
    m.wisch(T['linien'] + 26, 60, .5, .6); m.fx(schlag(2.2), T['linien'] + 6, .8, raum=.7); m.mus(flaeche(H[3][1:], 2.6, 900, .3, .8), T['linien'] + 10, .4)
    for i in range(9): m.fx(glocke((67, 71, 74, 78, 79, 83, 86, 90, 91)[i], 1.6), T['linien'] + 14 + i * 12, .15, pan=-.5 + .12 * i, raum=.8)
    m.anstieg(T['voll'] - 40, T['voll'] + 4, .36); m.drop(T['voll'] + 8, H[0], 1.1); m.wisch(T['voll'] + 30, 70, .5, .8)
    b(T['voll'] + 8, T['raus'], [H[0], H[2], H[1], H[3]], .95)
    for i in range(3): m.fx(plopp(55 + 4 * i), T['nach'] + 12 + i * 6, .3, pan=-.3 + .3 * i, raum=.4); m.fx(plopp(59 + 3 * i), T['gebaut'] + 18 + i * 6, .3, pan=.3 - .3 * i, raum=.4)
    m.wisch(T['raus'] + 16, 34, .46, .8); m.fx(schlag(1.4), T['raus'] + 24, .55, raum=.5); b(T['raus'] + 24, T['sog'], [H[2], H[0], H[1], H[3]], 1.05)
    for i in range(3): m.fx(plopp(50 + 5 * i), T['raus'] + 30 + i * 7, .42, pan=-.4 + .4 * i, raum=.4)
    m.wisch(T['zu'] + 22, 44, .46, .9)
    for i, k in enumerate(('r1', 'r2', 'r3')): m.wisch(T[k] - 14, 40, .4, .8, pan=(-.4, .4, -.4)[i]); m.fx(schlag(1.4), T[k] + 4, .6, raum=.5); m.wisch(T[k] + 30, 40, .3, 1.3); m.fx(glocke((79, 83, 86)[i], 2.2), T[k] + 46, .22, raum=.8)
    m.wisch(T['r3'] + 74, 36, .3, 1.1); m.fx(glocke(91, 2.2), T['r3'] + 90, .2, raum=.8)
    m.wisch(T['sog'] + 12, 36, .5, .8); m.schluss(T['marke'] + 4, H[0]); m.wisch(T['zurueck'] + 18, 40, .4, 1.); m.mus(flaeche(D[0][1:], 1.2, 420, .3, .1), T['zurueck'] + 14, .3); return m.fertig()

def tippen():
    """NFC: ruhiger Puls, ein satter Tipp mit Welle, fünf steigende Glocken für fünf Sterne."""
    m = Neu('tippen'); T = m.T; H = HELL; b = m.gruppe(0)
    m.mus(flaeche(H[3][1:], 2.4, 700, .05, .5), 0, .34); b(0, T['kontakt'] - 16, [H[3], H[1]], .6)
    m.wisch(T['handy'] + 40, 66, .4, .7, pan=.4); m.anstieg(T['kontakt'] - 34, T['kontakt'], .3); m.druck(T['kontakt']); m.drop(T['kontakt'], H[0], 1.15); m.wisch(T['kontakt'] + 16, 50, .5, .9); m.fx(glocke(79, 2.4), T['kontakt'] + 6, .3, raum=.8); m.fx(glocke(86, 2.4), T['kontakt'] + 14, .26, raum=.8)
    b(T['kontakt'], T['los'], [H[0], H[2]], .9)
    for i, f in enumerate(T['sterne']): m.fx(tipp(), f, .6, pan=-.4 + .2 * i, raum=.15); m.fx(glocke((67, 71, 74, 79, 83)[i], 2.), f + 3, .3, pan=-.4 + .2 * i, raum=.7)
    m.wisch(T['los'] + 10, 34, .46, 1.); m.wisch(T['gross'] + 4, 30, .4, .8); m.fx(schlag(2), T['gross'] + 10, .8, raum=.6); b(T['los'], T['platten'], [H[1], H[3], H[2]], 1.)
    m.wisch(T['platten'], 32, .46, .9); m.drop(T['platten'] + 12, H[0], 1.); b(T['platten'] + 12, T['sog'], [H[0], H[1], H[2], H[3]], 1.05)
    for i, f in enumerate(T['sorten']): m.wisch(f, 40, .34, 1.1, pan=(-.3, .3, -.3)[i]); m.fx(plopp((50, 55, 45)[i]), f + 16, .5, raum=.4); m.fx(klick(), f + 20, .4, raum=.3)
    for i in range(11): m.fx(plopp(50 + (i * 5) % 17), T['feld'] + 10 + i * 4, .3, pan=-.5 + .1 * i, raum=.4)
    for k in (60, 156): m.wisch(T['feld'] + k + 30, 60, .3, 1.2)
    m.wisch(T['feld'] + 124, 60, .36, .7)
    m.wisch(T['sog'] + 14, 36, .5, .8); m.schluss(T['marke'] + 4, H[0]); m.wisch(T['zurueck'] + 16, 40, .4, 1.); m.mus(flaeche(H[3][1:], 1.2, 600, .3, .1), T['zurueck'] + 12, .3); return m.fertig()

def spiel():
    """Werbevideo: fast still, ein Druck, dann Beat; echte Geräusche für Milch und Kruste."""
    m = Neu('spiel'); T = m.T; H = HELL; b = m.gruppe(0)
    m.mus(flaeche(H[3][1:], 1.7, 480, .05, .3), 0, .26)
    for i in range(4): m.fx(plopp(45), 8 + i * 20, .2, raum=.3)
    m.druck(T['druck']); m.drop(T['druck'] + 6, H[0], 1.15); m.wisch(T['druck'] + 26, 44, .46, .9); b(T['druck'] + 6, T['band'], [H[0], H[2], H[1], H[3]], 1.)
    for i in range(3): m.fx(plopp(55 + 4 * i), T['satz2'] + 10 + i * 6, .3, pan=-.3 + .3 * i, raum=.4)
    m.wisch(T['milch'] + 22, 44, .46, .9); m.fx(schlag(1.4), T['milch'] + 10, .6, raum=.5); m.fx(giessen(1.6), T['milch'] + 20, .5, raum=.2)
    m.wisch(T['makro'] + 22, 44, .46, .9); m.fx(schlag(1.4), T['makro'] + 10, .6, raum=.5)
    for i in range(5): m.fx(krume(), T['makro'] + 34 + i * 13, .4, pan=-.3 + .15 * i, raum=.1)
    m.anstieg(T['band'] - 34, T['band'] + 6, .34); m.drop(T['band'] + 10, H[1], 1.1); b(T['band'] + 10, T['sog'], [H[1], H[3], H[0], H[2]], 1.1)
    for i in range(6): m.wisch(T['band'] + 30 + i * 46, 40, .24, .8 + .08 * i, pan=.5 if i % 2 else -.5)
    m.wisch(T['handy'] + 6, 40, .46, .7); m.fx(schlag(1.8), T['handy'] + 22, .7, raum=.6); m.fx(klick(), T['handy'] + 26, .5, raum=.3)
    for i in range(3): m.fx(glocke((79, 83, 86)[i], 2.), T['satz4'] + 14 + i * 7, .2, pan=-.3 + .3 * i, raum=.8)
    m.wisch(T['sog'] + 14, 36, .5, .8); m.schluss(T['marke'] + 4, H[0]); m.wisch(T['zurueck'] + 18, 40, .4, 1.); m.mus(flaeche(H[3][1:], 1.2, 480, .3, .1), T['zurueck'] + 14, .26); return m.fertig()

def weich(m, s=.5, g=1.):
    """Runder, kurzer Ton ohne Schärfe (wie ein Holzplättchen)."""
    t = t_(s); f = hz(m); return g * (np.sin(2 * np.pi * f * t) + .22 * np.sin(4 * np.pi * f * t) * np.exp(-t * 14)) * np.exp(-t * 9) * np.minimum(1, t * 260)
def tupfer():
    t = t_(.045); return tief(rng.standard_normal(len(t)) * np.exp(-t * 190), 2600) + .5 * np.sin(2 * np.pi * 620 * t) * np.exp(-t * 120)
def hauch(s=.5):
    n = int(s * SR); p = np.arange(n) / n; return tief(rng.standard_normal(n), 1100) * np.sin(np.pi * p) ** 2
def klar():
    """Klarer Stil: ruhiges, warmes Bett, leiser Puls und wenige runde Töne. Keine Zischer, keine Schläge, keine Glocken."""
    m = Neu('klar'); T = m.T; n = T['frames']; A = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]
    for j in range(n // 120 + 1):  # weiches Bett, alle 2 Sekunden ein Akkord
        m.mus(flaeche(A[j % 4][1:], 2.5, 620, .7, .8), j * 120 - 12, .5, raum=.5); m.mus(weich(A[j % 4][0], 1.6), j * 120, .5, raum=.3)
    for k in range((n - T['dreh']) // 30):  # leiser Puls ab der neuen Seite
        f = T['dreh'] + 30 + k * 30; a = A[(f // 120) % 4]; m.mus(weich(a[1 + (k * 2) % 3] + 12, .6), f, .14, pan=-.25 if k % 2 else .25, raum=.7); m.mus(tupfer(), f + 15, .05)
    m.fx(weich(69, .3), T['punkt'], .2, raum=.5); m.fx(hauch(.4), T['leiste'] - 4, .1)
    for i in range(13): m.fx(tupfer(), T['tippt'] + i * 4, .12, pan=-.2 + .03 * i, raum=.1)
    m.fx(hauch(.7), T['auf'], .14); m.fx(weich(57, .4), T['auf'] + 50, .22, raum=.4)
    for i, f in enumerate(T['fehler']): m.fx(tupfer(), f, .3, raum=.2); m.fx(weich(62 - i * 2, .35), f + 1, .22, pan=(-.3, .3, 0)[i], raum=.4)
    m.fx(hauch(.5), T['dreh'] - 4, .22); m.fx(weich(45, 1.2), T['dreh'] + 18, .36, raum=.6); m.fx(weich(69, .9), T['neu'] + 12, .2, raum=.7)
    m.fx(hauch(.6), T['raus'] - 2, .18); m.fx(weich(52, .6), T['raus'] + 22, .26, raum=.5)
    for i, f in enumerate(T['liste']): m.fx(weich((64, 67, 72)[i], .5), f, .22, raum=.6); m.fx(hauch(.3), f - 6, .08)
    for i in range(3): m.fx(tupfer(), T['karten'] + i * 8, .2, pan=(-.4, .4, 0)[i])
    m.fx(hauch(.6), T['handy'] - 6, .2); m.fx(weich(50, .6), T['handy'] + 22, .26, raum=.5); m.fx(hauch(.8), T['roll3'], .07)
    m.fx(tupfer(), T['tipp'] + 4, .3, raum=.2); m.fx(weich(72, .5), T['meldung'], .26, raum=.6); m.fx(weich(79, .8), T['meldung'] + 9, .24, raum=.6)
    m.fx(hauch(.6), T['beide'] - 4, .2); m.fx(weich(48, .6), T['beide'] + 20, .26, raum=.5)
    for i in range(7): m.fx(weich(60 + (0, 2, 4, 5, 7, 9, 12)[i], .3), T['zahl'] + i * 7, .15, raum=.5)
    m.fx(hauch(.5), T['zu'], .14)
    for i in range(4): m.fx(weich((57, 60, 64, 69)[i], .9), T['marke'] + i * 5, .22, raum=.7)
    return m.fertig()

def taste():
    t = t_(.05); return tief(rng.standard_normal(len(t)) * np.exp(-t * 160), 3400) * .8 + .35 * np.sin(2 * np.pi * (520 + rng.uniform(-40, 40)) * t) * np.exp(-t * 110)
def eins():
    """Ein Objekt: nur Tasten, Klicks und weiche Hauche bei jeder Verwandlung. Darunter ein kaum hörbarer warmer Grund."""
    m = Neu('eins'); T = m.T; n = T['frames']
    for j in range(n // 240 + 1): m.mus(flaeche([45, 52, 57], 4.6, 420, 1.2, 1.), j * 240 - 20, .2, raum=.6)
    for i in range(19): m.fx(taste(), T['tipp1'] + round(i * T['tipp1Ende'] / 19), .2, pan=-.25 + .026 * i, raum=.08)
    m.fx(hauch(.3), T['satz2'] - 2, .12); m.fx(weich(64, .3), T['satz2'] + 8, .1, raum=.4)
    m.fx(taste(), T['klick'], .42, raum=.1); m.fx(weich(52, .3), T['klick'] + 1, .2, raum=.3)
    m.fx(hauch(.6), T['fenster'] + 2, .26); m.fx(weich(45, .9), T['banner'] + 10, .22, raum=.5)
    m.fx(hauch(.45), T['nah'] - 2, .14); m.fx(hauch(.4), T['markiert'], .07)
    m.fx(taste(), T['loescht'], .4, raum=.1)
    for i in range(16): m.fx(taste(), T['tipp2'] + i * 3, .2, pan=-.2 + .025 * i, raum=.08)
    m.fx(hauch(.9), T['foto'] - 2, .2); m.fx(weich(57, 1.2), T['foto'] + 4, .26, raum=.6); m.fx(weich(64, 1.2), T['foto'] + 10, .2, raum=.6); m.fx(weich(69, 1.4), T['foto'] + 18, .16, raum=.7)
    return m.fertig()

def satz():
    """Satz: Taps, Pops, weiche Hauche und wenige tiefe Akzente über den Frame-Konstanten; darunter eigene, leise Musik (rund 11 dB unter den Effekten).
    Takt: 33 Frames pro Schlag bis zum Wechsel auf Hell, danach 17 Schläge bis zum Logo. Dunkel, Hell und Logo liegen auf betonten Schlägen."""
    m = Neu('satz'); T = m.T; n = T['frames']; A = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]
    b1 = T['dunkel'] / 6; b2 = (T['hell2'] - T['hell']) / 17; tap = lambda mm=45: weich(mm, .22) + .5 * np.pad(tupfer(), (0, int(.22 * SR) - int(.045 * SR)))[:int(.22 * SR)]
    pop = lambda mm, f, g=.3, pan=0: (m.fx(plopp(mm), f, g, pan, raum=.3), m.fx(tupfer(), f, g * .5, pan))
    runter = lambda s_: farbe(int(s_ * SR), lambda q: 2600 * np.exp(-q * 2.6) + 140, lambda q: .8) * np.sin(np.pi * np.arange(int(s_ * SR)) / int(s_ * SR)) ** 1.5
    # ── Musik ──
    for k in range(6):  # hell, ruhig: Fläche und ein runder Grundton pro Schlag
        f = k * b1; a = A[0] if k < 3 else A[1]; m.mus(weich(a[0], .9), f, .5, raum=.3); m.mus(zupf(a[1 + k % 3] + 12), f + b1 / 2, .1, pan=.3 if k % 2 else -.3, raum=.6)
    m.mus(flaeche(A[0][1:], 3 * b1 / FPS + .3, 900, .5, .4), -6, .34, raum=.4); m.mus(flaeche(A[1][1:], 3 * b1 / FPS + .3, 900, .3, .3), 3 * b1 - 6, .34, raum=.4)
    for k in range(6):  # dunkel: tiefer Puls, alles gedämpft
        f = T['dunkel'] + k * b1; m.mus(kick(), f, .3, raum=.1); m.mus(weich(33, 1.), f, .5, raum=.2)
        if k % 2: m.mus(weich(57 + (0, 3, 0)[k // 2], .7), f + b1 / 2, .12, raum=.7)
    m.mus(flaeche([45, 52, 57], 6 * b1 / FPS + .2, 420, .3, .25), T['dunkel'], .5, raum=.5)
    m.beat(T['hell'], T['hell'] + 12 * b2 - 2, A, g=.8, achtel=b2 / 2)  # voll ab „Das ändern wir.“
    m.beat(T['hell'] + 12 * b2, T['hell2'] - 4, [[45, 57, 60, 64], [41, 57, 60, 65]], g=.55, hats=False, voll=False, achtel=b2 / 2)  # Nacht: nur Bass und Zupfer
    m.beat(T['hell2'], n - 70, [A[2], A[3], A[0]], g=.8, achtel=b2 / 2); m.mus(flaeche(A[2][1:], 2.6, 1300, .05, 1.6), n - 110, .3, raum=.6)
    i, j = int(T['dunkel'] / FPS * SR), int(T['hell'] / FPS * SR); m.musik[i:j] = tief(m.musik[i:j], 520)
    i, j = int(T['dunkel2'] / FPS * SR), int(T['hell2'] / FPS * SR); m.musik[i:j] = tief(m.musik[i:j], 1400)
    # ── Effekte ──
    for f in (0, 2, 17, 21): m.fx(tap(45 if f < 10 else 48), f, .34, raum=.2)
    pop(72, T['foto'], .32, -.3); pop(76, T['pille'] + 2, .3, .2); m.fx(hauch(.35), T['zu'], .12)
    m.fx(hauch(.55), T['karte'] - 4, .26); m.fx(weich(50, .5), T['karte'] + 8, .2, raum=.4)
    for k in range(3): m.fx(tap(52), T['karte'] + 20 + k * 4, .16, raum=.2)
    m.fx(tupfer(), T['minute'] + 4, .4, raum=.15); m.fx(weich(88, .09), T['minute'] + 4, .16, raum=.3)
    m.fx(schlag(1.8), T['dunkel'], .62, raum=.5); m.fx(hauch(.5), T['dunkel'] - 8, .2)
    for k in range(16): m.fx(taste(), T['tippt'] + k * 2.3, .16, pan=-.2 + .025 * k, raum=.08)
    m.wisch(T['nah'] + 8, 28, .3, .8); m.fx(hauch(.7), T['schwenk'] - 6, .1)
    for k, f in enumerate(T['treffer']): pop(69 + 2 * k, f + 2, .22, (-.25, .25)[k])
    m.fx(weich(38, 1.4), T['fehlst'], .5, raum=.5); m.fx(bass(33, 1.1), T['fehlst'], .3, raum=.2); m.fx(tap(40), T['fehlst'] + 5, .2); m.fx(weich(45, .6), T['puls'] + 4, .16, raum=.6)
    m.fx(glocke(81, 1.5), T['hell'], .15, raum=.8); m.fx(weich(69, .5), T['hell'], .26, raum=.6); m.fx(weich(76, .6), T['hell'] + 3, .2, raum=.6)
    for k, f in enumerate((T['hell'] - 3, T['hell'] + 1, T['hell'] + 5)): m.fx(tap(50), max(f, T['hell']) + k, .22, raum=.2)
    pop(74, T['punkt'] + 2, .3); m.fx(hauch(.4), T['pille2'] - 4, .16); pop(71, T['pille2'] + 6, .22)
    m.fx(hauch(1.0), T['fenster'] - 8, .34); m.wisch(T['fenster'] + 10, 40, .2, .55); m.fx(weich(45, .9), T['fenster'] + 12, .22, raum=.6); m.fx(weich(57, .5), T['fenster'] + 26, .12, raum=.6)
    m.fx(hauch(.85), T['scroll'], .085); [m.fx(tupfer(), T['scroll'] + 6 + k * 7, .05) for k in range(5)]
    m.fx(hauch(.45), T['nah2'] - 4, .12); m.fx(klick(), T['klick'], .34, raum=.12); m.fx(taste(), T['klick'], .3, raum=.1)
    m.fx(hauch(.5), T['rad'], .2)
    w, z = np.sqrt(130.), 17 / (2 * np.sqrt(130.)); wd = w * np.sqrt(1 - z * z); tt = np.arange(0, 1.2, 1 / 600); x = 1 - np.exp(-z * w * tt) * (np.cos(wd * tt) + z * w / wd * np.sin(wd * tt))
    for k in range(1, 6): f = T['rastet'] + tt[np.argmax(x >= k / 5 - .02)] * FPS; m.fx(tupfer(), f, .26 if k < 5 else .4, raum=.1); m.fx(weich(84 if k < 5 else 79, .07), f, .1 if k < 5 else .18, raum=.2)
    m.fx(weich(76, .5), T['haken'] + 2, .26, raum=.7); m.fx(weich(83, .8), T['haken'] + 7, .24, raum=.7)
    m.fx(hauch(.45), T['blase'] - 3, .2); pop(67, T['blase'] + 6, .28, .3); pop(72, T['blase2'] + 2, .28, -.3)
    m.fx(schlag(1.4), T['dunkel2'], .4, raum=.5); m.fx(hauch(.5), T['dunkel2'] - 6, .18)
    for k, f in enumerate((T['dunkel2'] + 8, T['stapel'][0] + 6, T['stapel'][1] + 6)): m.fx(weich(72 + 2 * k, .45), f, .26, raum=.7); m.fx(weich(79 + 2 * k, .7), f + 5, .22, raum=.7); m.fx(tupfer(), f, .2) if k else None
    for k in range(4): m.fx(tap(45), T['schlaf'] + k * 4, .16, raum=.25)
    m.fx(runter(.55), T['faellt'], .32, raum=.3); m.fx(hauch(.5), T['faellt'], .14)
    for k in range(4): m.fx(kick(), T['hell2'] + k * 5, .5, pan=-.3 + .2 * k, raum=.2); m.fx(weich((45, 52, 57, 64)[k], .5), T['hell2'] + k * 5, .3, raum=.5)
    m.fx(schlag(2.0), T['hell2'], .5, raum=.7)
    for k in range(4): m.fx(tap(52), T['claim'] + k * 4, .16, raum=.25)
    pop(79, T['pille3'] + 4, .32); m.fx(weich(72, .9), T['pille3'] + 10, .16, raum=.8)
    fxp, mup = np.abs(m.trocken).max(), np.abs(m.musik).max(); m.musik *= fxp * 10 ** (-11 / 20) / mup; print('Musik %.1f dB unter den Effekten (Spitzen)' % (20 * np.log10(fxp / np.abs(m.musik).max())))
    mix = m.fertig(); k = int(.6 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5; return mix

def kreis():
    """Kreis: ein Kreis wandert durch vier Wörter. Schlag pro Wortteil, Pop für den Kreis, leerer dunkler Teil gedämpft, beim Füllen ein Anstieg und voller Einsatz der Musik, Logo auf betontem Schlag."""
    m = Neu('kreis'); T = m.T; n = T['frames']; A = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]
    tap = lambda mm=45: weich(mm, .22) + .5 * np.pad(tupfer(), (0, int(.22 * SR) - int(.045 * SR)))[:int(.22 * SR)]
    pop = lambda mm, f, g=.3, pan=0: (m.fx(plopp(mm), f, g, pan, raum=.3), m.fx(tupfer(), f, g * .5, pan))
    b1 = T['dunkel'] / 4; b2 = (T['zurueck'] - T['farbe']) / 8
    for k in range(4): m.mus(weich(A[0][0], .9), k * b1, .5, raum=.3); m.mus(zupf(A[0][1 + k % 3] + 12), k * b1 + b1 / 2, .1, pan=.3 if k % 2 else -.3, raum=.6)
    m.mus(flaeche(A[0][1:], T['dunkel'] / FPS + .3, 900, .4, .4), -6, .34, raum=.4)
    k = 0
    while T['dunkel'] + k * b1 < T['farbe'] - 10: f = T['dunkel'] + k * b1; m.mus(kick(), f, .3, raum=.1); m.mus(weich(33, 1.), f, .5, raum=.2); k += 1
    m.mus(flaeche([45, 52, 57], (T['farbe'] - T['dunkel']) / FPS + .2, 420, .3, .25), T['dunkel'], .5, raum=.5)
    m.beat(T['farbe'], T['zurueck'] - 2, A, g=.85, achtel=b2 / 2); m.beat(T['zurueck'], n - 70, [A[2], A[3], A[0]], g=.8, achtel=b2 / 2); m.mus(flaeche(A[2][1:], 2.6, 1300, .05, 1.6), n - 110, .3, raum=.6)
    i, j = int(T['dunkel'] / FPS * SR), int(T['farbe'] / FPS * SR); m.musik[i:j] = tief(m.musik[i:j], 520)
    pop(72, 0, .34); m.fx(kick(), T['wort1'], .4, -.3, raum=.2); m.fx(tap(45), T['wort1'], .3, -.3); m.fx(kick(), T['wort1'] + 5, .4, .3, raum=.2); m.fx(tap(48), T['wort1'] + 5, .3, .3)
    for k in range(3): m.fx(tap(52), T['unter1'] + k * 5, .16, raum=.25)
    m.fx(schlag(1.8), T['dunkel'], .6, raum=.5); m.fx(hauch(.5), T['dunkel'] - 8, .2); m.fx(kick(), T['wort2'], .4, .3, raum=.2); m.fx(tap(40), T['wort2'], .3, .3)
    for k in range(3): m.fx(tap(43), T['unter2'] + k * 5, .15, raum=.3)
    m.fx(weich(38, 1.2), T['unter2'] + 12, .3, raum=.5)
    m.fx(anstieg((T['farbe'] - T['fuellt']) / FPS), T['fuellt'], .3, raum=.3); pop(76, T['fuellt'] + 2, .3); m.fx(hauch(.9), T['waechst'], .34); m.fx(schlag(2.0), T['farbe'], .5, raum=.6)
    m.fx(glocke(81, 1.5), T['farbe'], .15, raum=.8); m.fx(weich(69, .5), T['wort3'], .26, raum=.6); m.fx(weich(76, .6), T['wort3'] + 6, .22, raum=.6)
    pop(71, T['pille'] + 2, .28)
    for k in range(len('Café in der Nähe')): m.fx(taste(), T['tippt'] + k * 2.5, .16, pan=-.2 + .025 * k, raum=.08)
    pop(74, T['treffer'] + 2, .3); m.fx(weich(76, .5), T['treffer'] + 4, .26, raum=.7); m.fx(weich(83, .8), T['treffer'] + 9, .24, raum=.7)
    m.fx(hauch(.8), T['zurueck'] - 6, .3); m.fx(schlag(2.0), T['logo'], .5, raum=.7); m.fx(kick(), T['logo'], .5, -.3, raum=.2); m.fx(kick(), T['logo'] + 5, .5, .3, raum=.2); m.fx(weich(45, .5), T['logo'], .3, raum=.5); m.fx(weich(57, .5), T['logo'] + 5, .3, raum=.5)
    for k in range(4): m.fx(tap(52), T['claim'] + k * 5, .16, raum=.25)
    pop(79, T['pille2'] + 4, .32); m.fx(weich(72, .9), T['pille2'] + 10, .16, raum=.8)
    fxp, mup = np.abs(m.trocken).max(), np.abs(m.musik).max(); m.musik *= fxp * 10 ** (-11 / 20) / mup
    mix = m.fertig(); k = int(.6 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5; return mix

def zeig():
    """Zeig: FOAV stellt sich vor. Durchgehender Takt, jede Szene beginnt auf einem Schlag; Pop für jede Kachel und Karte, Tasten beim Tippen, Schalter-Klick, Ticks in der laufenden Liste."""
    m = Neu('zeig'); T = m.T; n = T['frames']; A = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]
    tap = lambda mm=45: weich(mm, .22) + .5 * np.pad(tupfer(), (0, int(.22 * SR) - int(.045 * SR)))[:int(.22 * SR)]
    pop = lambda mm, f, g=.3, pan=0: (m.fx(plopp(mm), f, g, pan, raum=.3), m.fx(tupfer(), f, g * .5, pan))
    b = 20.0; st = T['schritt']
    m.mus(flaeche(A[0][1:], T['s2'] / FPS + .3, 900, .4, .4), 0, .34, raum=.4)
    m.beat(T['s2'], T['s6'] - 2, A, g=.8, achtel=b / 2); m.beat(T['s6'], T['s8'], [A[2], A[3]], g=.7, achtel=b / 2)
    m.beat(T['s8'], T['s9'] - 2, A, g=.9, achtel=b / 2); m.beat(T['s9'], T['s12'], [A[1], A[2], A[3], A[0]], g=.8, achtel=b / 2)
    m.beat(T['s12'], n - 110, [A[2], A[3], A[0]], g=.85, achtel=b / 2); m.mus(flaeche(A[0][1:], 2.6, 1300, .05, 1.6), n - 150, .3, raum=.6)
    def szene(f, g=.45): m.fx(hauch(.5), f - 8, .24); m.fx(schlag(1.6), f, g, raum=.5)
    m.fx(kick(), 0, .4, raum=.2); m.fx(weich(45, .8), 0, .3, raum=.5); m.fx(hauch(.6), 44, .24); pop(69, 52, .3)
    for k in range(2): m.fx(tap(52), 58 + k * 5, .18, raum=.25)
    pop(74, 102, .3); szene(T['s2']); pop(64, T['s2'] + 12, .3)
    for k in range(2): m.fx(tap(50), T['s2'] + 8 + k * 5, .18, raum=.25)
    szene(T['s3'], .35)
    for k in range(8): pop(67 + (k * 5) % 12, T['s3'] + 2 + k * 3, .2, pan=(-.5 if k % 2 == 0 else .5))
    for k in range(4): m.fx(tap(52), T['s3'] + 84 + k * 4, .15, raum=.25)
    szene(T['s4'], .5); m.fx(kick(), T['s4'], .5, raum=.2); szene(T['s5'], .35); pop(60, T['s5'], .34)
    for k in range(4): pop(72 + k * 2, T['s5'] + 16 + k * 9, .24, pan=(.4 if k % 2 else -.4))
    szene(T['s6'], .3)
    for k in range(2): m.fx(tap(50), T['s6'] + 2 + k * 5, .18, raum=.25)
    m.fx(schlag(2.0), T['s6'] + 36, .5, raum=.7); m.fx(kick(), T['s6'] + 36, .5, raum=.2); m.fx(glocke(81, 1.5), T['s6'] + 36, .13, raum=.8)
    szene(T['s7'], .4); pop(71, T['s7'] + 8, .28)
    for k in range(len('dein-laden.de')): m.fx(taste(), T['s7'] + 22 + k * 3.7, .16, pan=-.2 + .03 * k, raum=.08)
    m.fx(hauch(.7), T['s7'] + 104, .3); szene(T['s8'], .4)
    for k in range(4): m.fx(tap(48 + k * 2), T['s8'] + 4 + k * 4, .16, raum=.25)
    for i in range(4):
        f = T['s8'] + i * st; m.fx(hauch(.6), f + 2, .28, pan=(-.3 if i % 2 else .3)); pop(64 + i * 3, f + 14, .32); m.fx(klick(), f + (20 if i == 0 else 0), .2); m.fx(weich(69 + i * 2, .5), f + 18, .2, raum=.7)
    szene(T['s9'], .35); pop(62, T['s9'], .3); m.fx(klick(), T['s9'] + 34, .34); m.fx(weich(76, .5), T['s9'] + 36, .26, raum=.7); m.fx(weich(83, .8), T['s9'] + 41, .22, raum=.7)
    for k in range(8): pop(67 + (k * 5) % 12, T['s9'] + 40 + k * 3, .18, pan=(-.5 if k % 2 == 0 else .5))
    szene(T['s11'], .3)
    for k in range(9): m.fx(klick(), T['s11'] + 10 + k * 17, .2); m.fx(tap(57 + k), T['s11'] + 11 + k * 17, .12, raum=.3)
    szene(T['s12'], .45)
    for k in range(4): m.fx(tap(52), T['s12'] + 2 + k * 5, .18, raum=.25)
    szene(T['s14'], .5); m.fx(kick(), T['s14'] + 2, .5, raum=.2); m.fx(kick(), T['s14'] + 22, .4, raum=.2); m.fx(tap(50), T['s14'] + 27, .18)
    szene(T['s16'], .35)
    for k in range(len('foav.de')): m.fx(taste(), T['s16'] + 6 + k * 4.3, .18, raum=.08)
    pop(79, T['s16'] + 46, .32); m.fx(weich(72, .9), T['s16'] + 52, .16, raum=.8)
    fxp, mup = np.abs(m.trocken).max(), np.abs(m.musik).max(); m.musik *= fxp * 10 ** (-11 / 20) / mup
    mix = m.fertig(); k = int(.6 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5; return mix

def raum():
    """Raum: zu jeder Aktion ein eigener Ton, keiner zweimal gleich. Musik: Fläche mit leisem Puls ab dem Klick, im dunklen Abschnitt tiefer."""
    m = Neu('raum'); T = m.T; n = T['frames']; st = T['schritt']; K = T['klick']
    A = [[45, 52, 57, 60], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]]; d = n / FPS / 4
    for k, a in enumerate(A): m.mus(flaeche(a, d + 1.2, 1000, 1.0, 1.4), k * d * FPS, .5, raum=.6)
    m.beat(K, T['fertig'], A, g=.3, achtel=30.0); m.beat(T['reihe'], T['handy'], [A[2], A[3], A[0]], g=.38, achtel=25.0)
    for k in range(3): m.fx(zupf(57 + k * 5, .35), 3 + k * 11, .16, pan=(-.3 + .3 * k), raum=.3)
    m.fx(tief(kick(), 300), T['wort'] + 2, .3, raum=.3); m.fx(weich(45, .8), T['da'] - 4, .16, raum=.5); m.fx(weich(41, .8), T['da'] + 32, .16, raum=.5)
    m.fx(anstieg((T['da'] - T['rein']) / FPS), T['rein'], .2, raum=.3); m.fx(hauch(1.0), T['rein'] + 8, .26); m.fx(tief(schlag(1.6), 500), T['da'] - 2, .34, raum=.5)
    m.fx(klick(), K, .36); m.fx(glocke(84, 1.2), K + 2, .08, raum=.8)
    an = lambda b: K + 4 + b / 1.4
    m.fx(tief(hauch(.9), 1800), an(20), .2, pan=-.2)                       # Teppich rollt aus
    m.fx(tief(schlag(.9), 260), an(108), .26, pan=-.3, raum=.3)            # Sofa
    m.fx(plopp(60), an(136), .24, raum=.3)                                 # Tisch
    m.fx(zupf(62, .4), an(162), .18, pan=.3, raum=.3)                      # Sessel
    m.fx(tief(hauch(1.0), 3500), an(198), .16)                             # Vorhänge
    m.fx(glocke(76, 1.8), an(240), .12, pan=-.3, raum=.9)                  # Licht
    m.fx(tief(kick(), 200), an(294), .24, pan=.4, raum=.25)                # Sideboard und Bild
    m.fx(plopp(72), T['fertig'], .2)
    # dunkle Fläche wächst
    m.fx(tief(hauch(1.1), 900), T['fertig'] + 6, .34); m.fx(tief(schlag(2.2), 350), T['fertig'] + 22, .4, raum=.6)
    for k in range(2): m.fx(weich(57 + k * 7, .5), T['fertig'] + 20 + k * 8, .14, raum=.5)
    for i in range(3): m.fx(zupf(52 + i * 3, .5), T['reihe'] + 8 + i * 6, .14, pan=(-.4 + .4 * i), raum=.4)   # Karten steigen ein
    for i in (2, 3): m.fx(tief(hauch(.45), 5000 - i * 900), T['reihe'] + i * st - 76, .26, pan=(-.4 if i % 2 else .4))
    for k in range(5): m.fx(klick(), T['reihe'] + st - 52 + k * 11, .12 + .02 * k, pan=(-.4 + k * .2))        # Kacheln
    m.fx(weich(72, .6), T['reihe'] + st + 12, .16, raum=.7)
    for k in range(3): m.fx(tief(schlag(.5), 700), T['reihe'] + 2 * st - 50 + k * 18, .2, pan=(-.3 + k * .3), raum=.3)   # Lamellen
    m.fx(weich(76, .6), T['reihe'] + 2 * st + 12, .16, raum=.7)
    m.fx(anstieg(1.1), T['reihe'] + 3 * st - 62, .2, raum=.4)                                               # Café verwandelt sich
    m.fx(hauch(.9), T['handy'] + 2, .28); m.fx(glocke(79, 1.6), T['handy'] + 8, .1, raum=.9); m.fx(tief(schlag(1.8), 450), T['handy'] + 20, .34, raum=.6)   # heller Kreis, Handy
    for k in range(len('foav.de')): m.fx(taste(), T['ende'] + 14 + k * 4.3, .1, raum=.08)
    fxp, mup = np.abs(m.trocken).max(), np.abs(m.musik).max(); m.musik *= fxp * 10 ** (-9 / 20) / mup
    mix = m.fertig(); k = int(.6 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5; return mix

def zimmer():
    """Zimmer: heller Anfang fast ohne Musik, dunkler Teil mit tiefer Fläche, beim Einrichten kommt je Möbelstück ein eigener Ton dazu. Harmonie steigt bis zum Licht."""
    m = Neu('zimmer'); T = m.T; n = T['frames']; an = lambda b: T['drin'] - 4 + (b - 3) / 1.294
    # Musik: hell - dunkel - warm - hell (Anfang = Ende)
    m.mus(flaeche([57, 64, 69], T['halt'] / FPS + .6, 900, .02, .8), 0, .26, raum=.6)
    m.mus(flaeche([33, 45, 52, 57], (T['drin'] - T['halt']) / FPS + .8, 620, .7, .9), T['halt'] - 10, .5, raum=.7)
    A = [[41, 53, 57, 60, 64], [43, 55, 59, 62, 67], [45, 57, 60, 64, 67], [48, 55, 60, 64, 71]]; d = (T['raus'] - T['drin']) / 4
    for k, a in enumerate(A): m.mus(flaeche(a, d / FPS + 1.0, 1000 + 350 * k, .35, .8), T['drin'] + k * d, .42 + .03 * k, raum=.6)
    m.mus(flaeche([41, 53, 57, 60, 64, 69], (T['flach'] - T['raus']) / FPS + .8, 1900, .3, .8), T['raus'], .5, raum=.7)
    m.mus(flaeche([57, 64, 69], (n - T['flach']) / FPS, 900, .5, .02), T['flach'], .26, raum=.6)
    for k in range(int((T['raus'] - T['drin']) / 30)): m.mus(tief(kick(), 160), T['drin'] + k * 30, .26 if k % 2 == 0 else .12, raum=.1)
    for k, no in enumerate((69, 72, 76, 72, 74, 79, 76, 74, 76, 81, 79, 76, 79, 84, 83, 79, 84, 88)): m.mus(zupf(no, .9), T['drin'] + k * 15 + 15, .075, pan=(-.35 if k % 2 else .35), raum=.8)
    # Wahl
    m.fx(weich(57, .5), 15, .24, pan=-.35, raum=.35); m.fx(weich(64, .5), 47, .24, pan=.35, raum=.35)
    m.fx(taste(), T['wahl'], .5, raum=.1); m.fx(hauch(.55), T['wahl'] - 2, .34); m.fx(tief(schlag(.9), 420), T['wahl'] + 12, .3, raum=.4)
    # Umdrehen: drei Luftzüge, werden langsamer; dann das tiefe Ankommen
    for f, g in ((T['dreh'] + 2, .34), (T['dreh'] + 11, .26), (T['dreh'] + 26, .16)): m.fx(tief(hauch(.32), 3200), f, g, pan=(-.3 if g > .3 else .3), raum=.3)
    m.fx(tief(schlag(2.0), 260), T['halt'] - 2, .62, raum=.7)
    # Foto wird Raum: Papier löst sich, Tiefe zieht auf
    m.fx(tief(hauch(1.5), 700), T['tief'] - 4, .55, raum=.5); m.fx(anstieg(1.0), T['tief'], .12, raum=.4)
    for k in range(4): m.fx(weich(45 + (0, 7, 12, 16)[k], .8), T['tief'] + 14 + k * 12, .2, pan=-.4 + .26 * k, raum=.6)
    m.fx(tief(hauch(.9), 1800), T['tief'] + 64, .24, raum=.5)                     # Decke hebt ab
    m.fx(anstieg((T['drin'] - T['rein']) / FPS), T['rein'], .3, raum=.4); m.fx(hauch(.9), T['rein'] + 26, .46); m.fx(tief(schlag(1.8), 340), T['drin'] - 4, .6, raum=.5)
    # Einrichten: jedes Stück klingt nach sich selbst
    m.fx(tief(hauch(1.0), 1500), an(6), .34, pan=-.1)                              # Teppich rollt aus
    m.fx(tief(schlag(.8), 230), an(98), .46, pan=-.35, raum=.25); m.fx(tief(hauch(.3), 900), an(97), .2, pan=-.35)
    m.fx(plopp(55), an(121), .3, raum=.3); m.fx(tief(kick(), 300), an(121), .26, raum=.25)
    m.fx(taste(), an(142), .4, pan=.35, raum=.25); m.fx(weich(62, .4), an(143), .2, pan=.35, raum=.3)
    m.fx(tief(hauch(.8), 4200), an(174), .3, raum=.3)                              # Vorhänge
    m.fx(klick(), an(227), .5, pan=-.35, raum=.15); m.fx(glocke(76, 2.6), an(228), .16, pan=-.3, raum=.95); m.fx(glocke(81, 2.6), an(230), .1, pan=-.3, raum=.95)   # Licht an
    m.fx(tief(hauch(.35), 5200), an(254), .2, pan=-.2, raum=.3)                    # Pflanze
    m.fx(tief(kick(), 220), an(279), .46, pan=.4, raum=.25); m.fx(taste(), an(281), .26, pan=.4, raum=.2)
    # Zurück hinaus, Zusammenfalten, zweite Karte
    m.fx(hauch(1.3), T['raus'] + 2, .46, raum=.4); m.fx(tief(schlag(2.2), 420), T['raus'] + 40, .5, raum=.7); m.fx(glocke(84, 2.2), T['raus'] + 42, .1, raum=.95)
    m.fx(tief(hauch(.8), 900)[::-1], T['flach'] - 4, .46, raum=.3); m.fx(tief(schlag(.7), 500), T['flach'] + 36, .34, raum=.3); m.fx(tief(hauch(.5), 2600), T['flach'] + 22, .26, pan=-.5, raum=.3); m.fx(weich(57, .5), T['flach'] + 58, .2, pan=-.3, raum=.4)
    fxp, mup = np.abs(m.trocken).max(), np.abs(m.musik).max(); m.musik *= fxp * 10 ** (-7 / 20) / mup
    return m.fertig()

# ── Nur Musik, keine Geräusche (Gründer 28.12.: „Die Soundeffekte sind katastrophal, die stören“) ──
def piano(m, s=2.4, v=.6):
    """Weiches E-Piano: Grundton mit kurzem, leisem Anschlag. v = Anschlagstärke, stärker heißt etwas heller."""
    t = t_(s); f = hz(m); hell = v * min(1.2, 420 / f) ; aus = np.exp(-t * (1.1 + f / 700))
    y = np.sin(2 * np.pi * f * t + hell * 1.5 * np.exp(-t * 4.5) * np.sin(2 * np.pi * f * t)) + .16 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + .035 * v * np.sin(2 * np.pi * f * 7 * t) * np.exp(-t * 26)
    y = y * aus * (1 - np.exp(-t * 260)) * np.minimum(1, (s - t) * 12) * v; w = .16 * np.sin(2 * np.pi * 2.6 * t); return np.stack([y * (1 + w), y * (1 - w)], 1)
def trommel():
    """Runde, leise Bassdrum ohne Klick."""
    t = t_(.42); return np.sin(2 * np.pi * np.cumsum(47 + 62 * np.exp(-t * 26)) / SR) * np.exp(-t * 8.5) * (1 - np.exp(-t * 500))
def besen(s=.09):
    """Besen auf Fell: weich, ohne Zischen."""
    t = t_(s); return tief(hoch(rng.standard_normal(len(t)), 2200), 5200) * np.sin(np.pi * np.minimum(1, t / s)) ** 1.5
def tiefbass(m, s):
    t = t_(s); f = hz(m); return (np.sin(2 * np.pi * f * t) + .22 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + .06 * np.sin(6 * np.pi * f * t) * np.exp(-t * 6)) * np.exp(-t * .9) * (1 - np.exp(-t * 90)) * np.minimum(1, (s - t) * 22)

def stopp():
    """Stopp: ein Musikstück, 120 Schläge pro Minute, F-Dur. Die Musik hört bei „Stopp.“ selbst auf; mehr Effekt gibt es nicht."""
    n = 1200; m = Mischung(n + 180); m.T = {'frames': n}
    Dm, B, F, C, G = [50, 60, 64, 65, 69], [46, 57, 62, 65, 69], [41, 57, 60, 64, 67], [48, 58, 62, 64, 67], [43, 58, 62, 65, 69]
    def griff(a, f, v=.5, s=2.4, roll=.9):  # Akkord, leicht gebrochen gespielt
        for i, no in enumerate(a[1:]): m.mus(piano(no, s, v * (.86 + .1 * (i == len(a) - 2))), f + i * roll + rng.uniform(-.25, .25), .30, pan=0, raum=.5)
    def tr(f, g=.5):
        m.mus(trommel(), f, g, raum=.02); i = int(f / FPS * SR); d = 1 - .28 * np.exp(-t_(.35) * 9); e = min(len(d), m.duck.size - i); m.duck[i:i + e] = np.minimum(m.duck[i:i + e], d[:e])
    ba = lambda no, f, l, g=.46: m.mus(tiefbass(no - 12 if no > 47 else no, l / FPS), f, g, raum=.02)
    fl = lambda a, von, bis, g, hell=700, an=.6, ab=.7: m.mus(flaeche(a[1:], (bis - von) / FPS + ab, hell, an, ab), von, g, raum=.5)
    be = lambda f, g: m.mus(besen(), f - 2, g, pan=.2, raum=.15)
    # Feed: kleines, treibendes Motiv, das mitten in der Bewegung abbricht
    for f, a, v in ((0, Dm, .5), (22, Dm, .34), (45, B, .48), (67, B, .36)): griff(a, f, v, .55 if f else .8, .4)
    for f, no in ((0, 50), (22, 50), (45, 46), (67, 46), (82, 48)): ba(no, f, 16)
    for f in (0, 30, 60): tr(f, .42)
    for f in range(15, 90, 15): be(f, .10)
    # Stopp: ein tiefer Akkord, ausklingen lassen
    tr(90, .6); ba(41, 90, 100, .5); griff([41, 53, 60, 64, 67], 90, .5, 3., 0)
    # Warum? offene Frage; Ball: die Melodie spielt, was man sieht
    m.mus(piano(69, 2, .34), 156, .34, raum=.6); m.mus(piano(72, 2, .34), 171, .34, raum=.6); m.mus(piano(74, 2.4, .4), 186, .34, raum=.7)
    for i, no in enumerate((65, 67, 69, 72, 74, 72, 76, 77)): m.mus(piano(no, 1.5, .4 + .02 * i), 225 + i * 10, .36, pan=0, raum=.55)
    m.mus(piano(81, 2.6, .5), 305, .36, raum=.7); fl(B, 210, 330, .17, 520)
    # Kugel und Foto: Wärme, ruhiger Puls
    for f, a in ((330, F), (390, C), (450, Dm)): fl(a, f, f + 60, .2, 800, .25, .5); griff(a, f, .46, 2.2, 1.4); ba(a[0], f, 56)
    for f, no in ((360, 72), (375, 76), (420, 74), (435, 72)): m.mus(piano(no, 1.4, .34), f, .3, raum=.6)
    for f in (330, 390, 420, 450): tr(f, .36)
    # 24 Bilder: gleiche Harmonie, das Muster wird dichter, die Fläche öffnet sich
    for f, a in ((480, B), (540, C)): fl(a, f, f + 60, .22 if f < 500 else .27, 700 if f < 500 else 1200, .1, .3); ba(a[0], f, 40); griff(a, f, .46, 1.4)
    for i, f in enumerate(range(480, 600, 15)): m.mus(piano((B + [74] if f < 540 else C + [76])[1 + (i * 3) % 5], .8, .26 + .025 * i), f, .26, raum=.4); be(f + 7.5, .04 + .008 * i)
    for f in (480, 510, 540, 570): tr(f, .4)
    # Der Film läuft: voller, aber weicher Takt
    for j, a in enumerate((F, C, Dm, B, F)):
        f = 600 + j * 60; fl(a, f, f + 60, .2, 1100, .06, .25); griff(a, f, .52, 1.2, .5); griff(a, f + 37.5, .36, .7, .3); ba(a[0], f, 30); ba(a[0], f + 37.5, 18, .38); tr(f); tr(f + 30, .44)
        for k in range(4): be(f + 7.5 + k * 15, .11 if k % 2 else .07)
        for o, no in zip((15, 30, 52.5), ((72, 76, 79), (74, 76, 79), (77, 76, 72), (74, 77, 81), (79, 76, 72))[j]): m.mus(piano(no, 1.1, .4), f + o, .27, pan=0, raum=.5)
    # Du bist noch da: Schlagzeug weg, nur Klavier und Bass
    fl(B, 900, 960, .22, 800, .2, .6); griff(B, 900, .46, 3, 2); ba(46, 900, 58); m.mus(piano(77, 2, .4), 922, .32, raum=.7); m.mus(piano(74, 2, .38), 945, .32, raum=.7)
    fl(C, 960, 1040, .2, 800, .3, .5); griff(C, 960, .42, 2.6, 2); ba(48, 960, 70); m.mus(piano(76, 2.6, .44), 975, .34, raum=.7)
    # FOAV: Auflösung, verklingt in den Anfang
    fl(F, 1050, 1150, .24, 900, .25, 1.); griff([41, 53, 60, 64, 67], 1052, .5, 3.4, 5); tr(1078, .4); ba(41, 1078, 80); m.mus(piano(72, 2.6, .4), 1095, .3, raum=.7); m.mus(piano(77, 3, .4), 1110, .3, raum=.8)
    y = m.fertig(); k = int(n / FPS * SR); y[:len(y) - k] += y[k:]; return y[:k]  # Ausklang läuft in den Anfang der Schleife

VIDEOS = {
    'Stopp': stopp,
    'Zimmer': zimmer,
    'Raum': raum,
    'Zeig': zeig,
    'Kreis': kreis,
    'Satz': satz,
    'Eins': eins,
    'Klar': klar,
    'Linien': linien,
    'Tippen': tippen,
    'Spiel': spiel,
    'Sonne': sonne,
    'Entsteht': entsteht,
    'Schalter2': schalter2,
    'Linse2': linse2,
    'Platte2': platte2,
    'Laeuft2': laeuft2,
    'Fokus2': fokus2,
    'Suche2': suche2,
    'Suche': suche,
    'Fokus': fokus,
    'Laeuft': laeuft,
    'Platte': platte,
    'Linse': linse,
    'Schalter': schalter,
    'Punkt': punkt,
    'Kamerafahrt': mfahrt,
    'MotionRendering': mrend,
    'MotionWebsite': mweb,
    'FoavGross': gross,
    'Kurz-Fenster': kurz_fenster,
    'Kurz-Strich': kurz_strich,
    'Kurz-Ruhetag': kurz_ruhetag,
    'Kurz-Platte': kurz_platte,
    'Kurz-Wand': kurz_wand,
    'FoavWebsite': website,
    'FoavNfc': nfc,
    'FoavWohnung': wohnung,
    'FoavCafe': lambda: raum(980, dict(moebel=(306, 344, 374, 404, 428), nachher=(440, 475, 510), details=562, duell=682, ende=822, loop=920, flicker=True)),
    'FoavHandyfoto': handyfoto,
}
if __name__ == '__main__':
    v, endungen = sys.argv[1], sys.argv[2:]
    wav = f'out/ton/{v}.wav'; mix = VIDEOS[v](); lauter(mix, wav)
    spitze = lambda f: float(re.search(r'Peak:\s+(-?[\d.]+)', subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[1])[1])
    for e in endungen:
        f = f'out/final/{v}{e}.mp4'; tmp = f + '.neu.mp4'
        # AAC hebt Spitzen etwas an: am fertigen Video messen und bei Bedarf strenger begrenzen.
        for grenze in (None, -2.2, -2.9, -3.6):
            if grenze: lauter(mix, wav, spitze=grenze)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', tmp], check=True)
            s = spitze(tmp)
            if s <= -1: break
        else: raise SystemExit(f'{f}: Spitze {s} dBTP, Grenze -1.0')
        os.replace(tmp, f); print('fertig', f, f'Spitze im Video {s} dBTP')
