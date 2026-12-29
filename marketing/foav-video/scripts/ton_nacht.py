"""Musik für die zehn Nacht-Filme (M-…): je Film eigene Tonart, eigene Instrumente. 120 Schläge je Minute, 1 Schlag = 30 Bilder.
python3 scripts/ton_nacht.py Kurz [Leise …] [--mux]   → out/ton/M-<Name>.wav, dazu Musik allein, jeder Ton einzeln und out/ton/M-<Name>.json für ton-pruefung.py.
Höchstens fünf weiche Töne je Film, ohne Rauschen, in der Tonart der Musik. Die Mitte bleibt frei für eine Stimme."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__))
from ton import SR, FPS, t_, hz, tief, piano, trommel, besen, tiefbass, flaeche, zupf, Mischung, lauter

huelle = lambda t, an=.004: 1 - np.exp(-t / an)
def marimba(no, s=.9, v=.5): t = t_(s); f = hz(no); return v * (np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + .22 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 24)) * huelle(t, .002) * np.minimum(1, (s - t) * 20)
def spieluhr(no, s=2., v=.4): t = t_(s); f = hz(no); return v * (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6) + .18 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7)) * huelle(t, .003) * np.minimum(1, (s - t) * 10)
def funkbass(no, s=.3, v=.6): t = t_(s); f = hz(no); return v * tief(sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7)), 520) * np.exp(-t * 5) * huelle(t, .003) * np.minimum(1, (s - t) * 40)
def stich(noten, s=.22): t = t_(s); y = sum(sum(np.sin(2 * np.pi * hz(n) * k * t) / k for k in range(1, 5)) for n in noten) / len(noten); return tief(y, 1500) * np.exp(-t * 11) * huelle(t, .004) * np.minimum(1, (s - t) * 40)
# weiche Töne zu Bewegungen
def holz(no, s=.28): t = t_(s); f = hz(no); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 26) + .25 * np.sin(2 * np.pi * f * 2.4 * t) * np.exp(-t * 60)) * huelle(t, .0015) * np.minimum(1, (s - t) * 30)
def plopp(no, s=.3): t = t_(s); f = hz(no); return np.sin(2 * np.pi * np.cumsum(f * (1 + .7 * np.exp(-t * 45))) / SR) * np.exp(-t * 17) * huelle(t, .003) * np.minimum(1, (s - t) * 30)
def dumpf(no, s=.6): t = t_(s); f = hz(no); return np.sin(2 * np.pi * np.cumsum(f * (1 + .8 * np.exp(-t * 30))) / SR) * np.exp(-t * 8) * huelle(t, .003) * np.minimum(1, (s - t) * 20)
def marimba(no, s=1.): t = t_(s); f = hz(no); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 6.5) + .12 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 30)) * huelle(t, .004) * np.minimum(1, (s - t) * 10)
def hell(no, s=1.6): return marimba(no - 12) if os.environ.get('GLOCKE') == 'marimba' else spieluhr(no - 12, s, 1.)  # eine Oktave tiefer: hoch klang laut CLAP nach Alarm (29.12.)
ART = {'holz': (holz, .30), 'plopp': (plopp, .28), 'dumpf': (dumpf, .42), 'hell': (hell, .16)}

class Stueck(Mischung):
    def __init__(s, n): super().__init__(n + 240); s.N = n; s.T = {'frames': n}
    def tr(s, f, g=.46):
        s.mus(trommel(), f, g, raum=.02); i = int(f / FPS * SR); d = 1 - .3 * np.exp(-t_(.35) * 9); e = min(len(d), s.duck.size - i); s.duck[i:i + e] = np.minimum(s.duck[i:i + e], d[:e])
    def ba(s, no, f, l, g=.42): s.mus(tiefbass(no, l / FPS), f, g, raum=.02)
    def fl(s, a, v, b, g=.18, h=800, an=.4, ab=.6): s.mus(flaeche(a, (b - v) / FPS + ab, h, an, ab), v, g, raum=.5)
    def be(s, f, g=.08): s.mus(besen(), f - 2, g, pan=.2, raum=.15)
    def griff(s, a, f, v=.45, l=2., roll=.8, g=.28): [s.mus(piano(no, l, v), f + i * roll, g, raum=.45) for i, no in enumerate(a)]
    def lauf(s, k, noten, von, bis, schritt, g, l=.9, pan=.3, raum=.35):
        f, i = von, 0
        while f < bis - 1:
            no = noten[i % len(noten)]
            if no: s.mus(k(no, l), f, g * (1 if i % 4 == 0 else .78), pan=pan * (1 if i % 2 else -1), raum=raum)
            f += schritt; i += 1
    def takt(s, von, bis, schritt=30, g=.44, b=.07):
        for f in range(int(von), int(bis), schritt): s.tr(f, g); (b and s.be(f + 15, b))

def kurz():  # a-Moll nach C-Dur, trockenes Zupfen, tippt wie der Text
    m = Stueck(780); A, F, C, G = [57, 60, 64], [53, 57, 60, 64], [55, 60, 64, 67], [55, 59, 62, 67]
    m.lauf(zupf, [69, 72, 76, 72, 71, 74, 76, 74], 0, 75, 7.5, .13, .35, raum=.15); m.takt(0, 75, b=.05); m.ba(45, 0, 70)
    m.griff([45, 57, 64], 75, .4, 2.6, 0); m.ba(41, 75, 70, .4); m.tr(75, .5); m.griff([69, 76], 105, .3, 1.6)
    m.fl(A, 150, 210, .13, 500); m.ba(45, 150, 56, .44)
    for i, (f, no) in enumerate(((225, 72), (240, 76), (255, 79))): m.mus(piano(no, 1.4, .5), f, .32, raum=.5)
    m.fl(F, 210, 300, .15, 700); m.ba(41, 210, 80); m.lauf(zupf, [81, 79, 76, 72, 69, 67, 64, 60], 270, 300, 3.75, .08, .3)
    for f, a, b in ((300, C, 48), (360, F, 41), (420, A, 45), (480, G, 43)): m.fl(a, f, f + 60, .16, 1000, .08, .3); m.griff(a, f, .46, 1.6, .5); m.ba(b, f, 28); m.ba(b, f + 37.5, 18, .34)
    m.lauf(zupf, [72, None, 76, 79, None, 76, 72, None], 300, 540, 15, .10); m.takt(300, 540)
    for f, a, b in ((540, F, 41), (600, G, 43)): m.fl(a, f, f + 90 if f > 599 else f + 60, .2, 1300, .05, .4); m.griff(a, f, .52, 1.8, .4); m.ba(b, f, 50); m.takt(f, f + 60, g=.5)
    m.griff(C, 660, .46, 3.4, 4); m.ba(48, 660, 90, .4); m.fl(C, 660, 750, .15, 900, .1, 1.); m.lauf(zupf, [84, 79, 76, 72], 690, 750, 15, .08)
    return m, 'a-Moll / C-Dur', [('Text gelöscht', 157, 'dumpf', 45), ('Punkt fällt', 339, 'plopp', 72), ('Knopf', 482, 'holz', 76), ('Marke gewählt', 695, 'holz', 79)]

def naeher():  # D-Dur, tief und ruhig, jede Stufe des Zooms ein Ton höher
    m = Stueck(780); D, G, A, H = [50, 57, 62, 66], [55, 59, 62, 66], [57, 61, 64, 69], [47, 54, 59, 62]
    m.lauf(piano, [74, None, 78, None], 0, 60, 15, .22, 1.6); m.ba(38, 0, 56)
    for i, (f, a, b) in enumerate(((60, D, 38), (105, H, 35), (150, G, 43), (195, A, 45), (255, D, 38))): e = (105, 150, 195, 255, 300)[i]; m.fl(a, f, e, .15 + .015 * i, 500 + 170 * i, .06, .3); m.ba(b, f, e - f - 3, .46); m.tr(f, .52); m.mus(piano((69, 71, 74, 76, 78)[i], 1.8, .5), f, .34, raum=.6); m.tr(f + 30, .34)
    m.fl(G, 300, 390, .13, 700); m.ba(43, 300, 84); m.lauf(piano, [71, 74, 78, 74], 315, 435, 15, .15, 1.2); m.fl(A, 390, 435, .15, 900); m.ba(45, 390, 42)
    for f, a, b in ((435, D, 38), (495, G, 43)): m.fl(a, f, f + (60 if f < 490 else 45), .2, 1300, .05, .3); m.griff(a, f, .48, 1.7, .5); m.ba(b, f, 42)
    m.takt(435, 600, g=.46); m.lauf(marimba, [74, 78, 81, 78, 74, 71, 74, 78], 435, 600, 15, .15)
    m.fl(A, 540, 615, .19, 1200, .06, .3); m.griff(A, 540, .48, 1.7, .5); m.ba(45, 540, 70)
    m.griff([50, 57, 62, 66, 69], 615, .46, 3.4, 4); m.ba(38, 615, 110, .42); m.fl(D, 615, 750, .14, 800, .2, 1.)
    for f, no in ((691, 81), (703, 78), (715, 76), (727, 74)): m.mus(piano(no, 1.4, .4), f, .24, raum=.5)
    return m, 'D-Dur', [('Finger ziehen', 330, 'plopp', 69), ('Seite baut um', 435, 'dumpf', 50), ('Knopf', 498, 'holz', 78), ('Rahmen schmal', 578, 'plopp', 74)]

def offen():  # Es-Dur, Spieluhr in der Nacht, Sonnenaufgang öffnet die Fläche
    m = Stueck(780); E, C, A, B = [51, 58, 63, 67], [48, 55, 63, 67], [56, 60, 63, 68], [58, 62, 65, 70]
    m.fl(E, 0, 75, .18, 1300, .05, .6); m.ba(39, 0, 70); m.lauf(piano, [79, 75, 70, 67, 63], 0, 75, 15, .24, 1.4)
    m.fl(C, 75, 165, .15, 600); m.ba(36, 75, 86); m.lauf(spieluhr, [75, None, 79, 82, None, 79, 75, None], 75, 165, 15, .14, 2.)
    m.fl(A, 165, 225, .10, 420); m.ba(44, 165, 56, .46); m.tr(165, .5)
    m.fl(E, 225, 300, .10, 420, .5); m.lauf(spieluhr, [87, 82, 79, 75, 70], 225, 300, 15, .12, 2.4); m.ba(39, 225, 70, .32)
    m.fl(C, 300, 345, .11, 520); m.ba(36, 300, 42); m.lauf(spieluhr, [75, 79, 82], 300, 345, 15, .12)
    for f, a, b in ((345, E, 39), (405, A, 44), (465, C, 36)): e = f + (60 if f < 460 else 45); m.fl(a, f, e, .18, 1000, .06, .3); m.ba(b, f, 40); m.griff(a, f, .42, 1.6, .6)
    m.takt(345, 510, g=.42, b=.05); m.lauf(marimba, [75, 79, 82, 87, 82, 79], 360, 510, 15, .13)
    m.fl(B, 510, 570, .22, 1500, .8, .4); m.ba(46, 510, 56); m.lauf(piano, [70, 74, 77, 82], 510, 570, 15, .24, 1.6)
    m.fl(E, 570, 645, .24, 1900, .1, .6); m.ba(39, 570, 70); m.griff(E, 570, .52, 2.2, .6); m.takt(570, 630, g=.44); m.lauf(spieluhr, [87, 91, 94, 91], 570, 630, 15, .11)
    m.griff([51, 58, 63, 67, 70], 630, .46, 3.2, 4); m.ba(39, 630, 100, .4); m.fl(E, 630, 750, .15, 1000, .1, 1.); m.lauf(piano, [82, 79, 75, 70], 690, 750, 15, .18, 1.6)
    return m, 'Es-Dur', [('Schild', 172, 'holz', 63), ('Licht aus', 187, 'dumpf', 39), ('Schalter', 345, 'holz', 70), ('Meldung', 409, 'hell', 82), ('Meldung 2', 450, 'hell', 87)]

def welche():  # g-Moll, treibender Funk, der bei „Stopp“ kurz Luft holt
    m = Stueck(780); G, C, E, D, B = [55, 58, 62, 65], [55, 60, 63, 67], [51, 58, 63, 67], [54, 57, 62, 66], [53, 58, 62, 65]
    muster = lambda b, f, e: [m.mus(funkbass(b + d, .3, v), f + o, .42, raum=.03) for o, d, v in ((0, 0, .7), (11.25, 12, .4), (22.5, 0, .5), (30, 7, .55), (41.25, 10, .45), (52.5, 12, .5)) if f + o < e - 2]
    def teil(f, e, a, b, g=.46, st=.2):
        for x in range(f, e, 60): muster(b, x, e)
        m.takt(f, e, g=g, b=.09); [m.mus(stich(a), x + 15, st, pan=.25, raum=.3) for x in range(f, e, 30)]
    teil(0, 60, G, 31, st=.14); teil(60, 120, G, 31); teil(120, 180, C, 36); teil(180, 240, E, 39)
    m.griff([31, 50, 55, 58, 62], 240, .4, 1.8, 0); m.ba(43, 240, 28); m.lauf(piano, [70, 74], 255, 285, 15, .26)
    m.fl(E, 285, 375, .2, 1300, .1, .4); m.griff(E, 300, .5, 2.4, .8); m.ba(39, 285, 84); m.lauf(piano, [79, 82, 79, 75], 315, 375, 15, .2)
    teil(375, 435, G, 31, st=.24); teil(435, 495, B, 34, st=.24); m.lauf(marimba, [74, 79, 82, 86, 82, 79], 390, 600, 15, .13)
    teil(495, 555, C, 36, .5, .26); teil(555, 600, D, 38, .5, .26)
    m.griff([43, 55, 62, 67, 70], 600, .48, 3.4, 3); m.ba(43, 600, 110, .42); m.fl(G, 600, 750, .13, 800, .1, 1.); [m.mus(marimba(no, .8, .5), 658 + i * 5, .16, raum=.4) for i, no in enumerate((74, 79, 82, 86))]; [m.mus(marimba(no, .8, .5), 704 + i * 5, .16, raum=.4) for i, no in enumerate((86, 82, 79, 74))]
    return m, 'g-Moll', [('Seite hebt ab', 255, 'plopp', 67), ('Umdrehen', 270, 'holz', 70), ('Vollbild', 300, 'dumpf', 39), ('Deine nicht', 495, 'dumpf', 43)]

def leise():  # B-Dur: laute Schläge, dann fast nichts
    m = Stueck(780); B, G, E, F = [58, 62, 65, 70], [55, 58, 62, 67], [51, 58, 63, 67], [53, 57, 60, 65]
    for f in range(0, 150, 30): m.tr(f, .62); m.mus(stich([58, 62, 65, 70 + (f // 30) % 3], .26), f, .42, raum=.25); m.mus(funkbass(34, .3, .8), f, .46); m.be(f + 15, .14); m.mus(stich([58, 65, 70]), f + 15, .24, pan=.3); m.mus(funkbass(34, .2, .5), f + 22.5, .4)
    m.lauf(marimba, [82, 86, 89, 86], 60, 150, 7.5, .14, .4, raum=.2)
    m.mus(piano(70, 3., .4), 180, .30, raum=.7); m.mus(piano(77, 3., .34), 210, .26, raum=.8)
    m.fl(G, 240, 345, .11, 480, .8, .5); m.ba(43, 240, 100, .3); m.lauf(piano, [70, None, 74, None, 67, None, 70], 255, 345, 15, .24, 2.)
    m.fl(E, 345, 420, .18, 1100, .1, .5); m.ba(39, 345, 72); m.griff(E, 345, .44, 2., .8); m.takt(360, 420, g=.36, b=.04); m.lauf(marimba, [75, 79, 82, 87], 345, 385, 5, .12, .5)
    m.fl(F, 420, 525, .14, 800, .3, .4); m.ba(41, 420, 100, .36); m.lauf(piano, [72, 77, 72, 69], 435, 525, 15, .20, 1.4); m.takt(420, 510, g=.34, b=.04)
    m.fl(B, 525, 600, .19, 1200, .08, .5); m.ba(46, 525, 72); m.griff(B, 525, .48, 2.2, .7); m.takt(525, 600, g=.4, b=.05); m.lauf(spieluhr, [82, 86, 89], 555, 600, 15, .1)
    m.griff([46, 58, 62, 65, 70], 600, .44, 3.4, 4); m.ba(46, 600, 110, .38); m.fl(B, 600, 750, .13, 800, .2, 1.); [m.mus(piano(no, 1.8, .4), 666 + i * 9, .24, raum=.6) for i, no in enumerate((70, 74, 77, 82))]
    return m, 'B-Dur', [('Psst', 165, 'hell', 82), ('Punkt zieht zusammen', 412, 'plopp', 70), ('Scharf', 525, 'holz', 77)]

def eintipp():  # F-Dur: sechs Schritte steigen, alles kippt, ein Ton genügt
    m = Stueck(780); F, B, C, D = [53, 57, 60, 65], [58, 62, 65, 70], [55, 60, 64, 67], [50, 57, 62, 65]
    m.takt(0, 60, g=.42); m.ba(41, 0, 56); m.lauf(zupf, [65, None, 69, 72], 0, 60, 15, .16, .5); m.griff(F, 0, .4, 1.2, .4)
    for i, no in enumerate((60, 62, 65, 67, 69, 72)): f = 60 + i * 15; m.mus(marimba(no, .9, .6), f + 6, .26, raum=.35); m.mus(funkbass(29 if i < 4 else 24, .28, .6), f, .4)
    m.takt(60, 180, g=.40); m.fl(C, 120, 180, .13, 900); m.lauf(marimba, [84, 79, 76, 72, 67, 64, 60, 55], 195, 240, 5.6, .12, .4)
    m.fl(D, 240, 300, .12, 480, .1, .4); m.ba(38, 240, 56, .4); m.mus(piano(69, 2.2, .4), 240, .3, raum=.6)
    m.fl(F, 300, 420, .19, 1200, .1, .4); m.ba(41, 300, 56); m.ba(34, 360, 56); m.griff(F, 308, .48, 1.8, .6); m.griff(B, 360, .44, 1.6, .6); m.takt(300, 420, g=.44); m.lauf(zupf, [72, 77, 81, 77, 74, 77, 82, 77], 300, 420, 15, .13, .6)
    for f, a, b in ((420, F, 41), (480, C, 36), (540, B, 34)): m.fl(a, f, f + 60, .22, 1500, .05, .3); m.griff(a, f, .5, 1.6, .4); m.ba(b, f, 28); m.ba(b + 12, f + 37.5, 18, .3)
    m.takt(420, 600, g=.48); m.lauf(marimba, [77, 81, 84, 81], 435, 600, 15, .13)
    [m.mus(marimba(no, .9, .6), 552 + i * 4, .17, raum=.45) for i, no in enumerate((77, 79, 81, 84, 89))]
    m.griff([53, 60, 65, 69, 72], 600, .46, 3.4, 4); m.ba(41, 600, 110, .42); m.fl(F, 600, 750, .14, 900, .1, 1.); m.lauf(zupf, [84, 81, 77, 72], 690, 750, 15, .1, .6)
    return m, 'F-Dur', [('Turm fällt', 198, 'dumpf', 41), ('Tipp', 420, 'holz', 77), ('Sterne angetippt', 527, 'holz', 81), ('Sterne springen', 552, 'plopp', 72)]

def schwarzweiss():  # c-Moll gegen C-Dur, nur Klavier
    m = Stueck(720); H, N, A, G = [60, 64, 67, 72], [48, 60, 63, 67], [56, 60, 63, 68], [55, 59, 62, 67]
    m.griff(H, 0, .52, 1.6, .5); m.ba(48, 0, 54); m.lauf(piano, [76, 79, 84, 79], 0, 60, 15, .22, 1.); m.takt(0, 60, g=.42)
    m.griff(N, 60, .52, 1.6, .5); m.ba(36, 60, 54, .48); m.lauf(piano, [75, 72, 67, 63], 60, 120, 15, .22, 1.); m.takt(60, 120, g=.46)
    m.fl(A, 120, 180, .13, 700); m.ba(44, 120, 54); m.fl(G, 180, 255, .15, 1000); m.ba(43, 180, 70); m.takt(120, 255, g=.44); m.lauf(piano, [75, 72, 68, 72, 74, 71, 67, 71], 120, 255, 15, .20, .9)
    m.griff(H, 255, .56, 2.4, .5); m.ba(36, 255, 90, .46); m.fl(H, 255, 360, .17, 1100, .06, .4); m.takt(285, 360, g=.44); m.lauf(piano, [79, 75, 76, 72], 285, 360, 15, .2, 1.1)
    for f, a, b in ((360, A, 44), (420, N, 36), (480, G, 43)): e = min(555, f + 60 if f < 480 else 555); m.griff(a, f, .5, 1.5, .4); m.ba(b, f, 40); m.fl(a, f, e, .16, 1100, .05, .3)
    m.takt(360, 555, g=.48); m.lauf(piano, [80, 84, 87, 84, 79, 84, 87, 84, 79, 83, 86, 83], 360, 555, 15, .17, .9)
    m.griff([48, 60, 64, 67, 72], 555, .5, 3.2, 3); m.ba(36, 555, 110, .44); m.fl(H, 555, 690, .13, 900, .1, 1.); m.lauf(piano, [84, 79, 76, 72], 630, 690, 15, .18, 1.4)
    return m, 'c-Moll / C-Dur', [('Schwarz', 64, 'dumpf', 36), ('Wurf', 150, 'plopp', 67), ('Kante teilt', 255, 'holz', 72), ('Logo', 390, 'holz', 72), ('Linie schwingt', 603, 'plopp', 67)]

def nochnicht():  # G-Dur, weit und langsam, mit dem Haus wächst der Klang
    m = Stueck(750); G, E, C, D = [55, 59, 62, 67], [52, 59, 64, 67], [48, 55, 60, 64], [50, 57, 62, 66]
    m.fl(G, 0, 90, .12, 600, .3, .5); m.ba(43, 0, 84, .32); m.lauf(piano, [74, None, 71, 67, None, 71], 0, 90, 15, .26, 2.)
    m.griff(E, 90, .42, 2.4, 1); m.ba(40, 90, 40, .38); m.fl(E, 90, 135, .12, 600)
    m.fl(E, 135, 240, .15, 900, .5, .3); m.ba(40, 135, 100, .38); m.lauf(marimba, [64, 67, 71, 74, 76, 79, 83, 79], 135, 240, 7.5, .11, .5); m.takt(150, 240, g=.36, b=.04)
    m.griff(C, 240, .52, 2.4, .8); m.fl(C, 240, 300, .22, 1500, .08, .4); m.ba(36, 240, 56, .46); m.fl(G, 300, 360, .2, 1300, .1, .4); m.ba(43, 300, 56)
    m.fl(E, 360, 420, .18, 900, .1, .4); m.ba(40, 360, 56); m.fl(D, 420, 480, .17, 700, .1, .4); m.ba(38, 420, 56); m.takt(240, 480, g=.42, b=.05); m.lauf(piano, [79, 74, 76, 71, 74, 67], 255, 480, 15, .19, 1.6)
    for f, a, b in ((480, C, 36), (540, D, 38)): m.fl(a, f, f + 60, .2, 1300, .06, .3); m.griff(a, f, .48, 1.8, .6); m.ba(b, f, 54)
    m.takt(480, 600, g=.44); m.lauf(marimba, [76, 79, 83, 79], 480, 600, 15, .12)
    m.griff([43, 55, 59, 62, 67], 600, .46, 3.4, 4); m.ba(43, 600, 110, .4); m.fl(G, 600, 720, .15, 900, .1, 1.); m.lauf(piano, [83, 79, 74, 71], 660, 720, 15, .18, 1.6)
    return m, 'G-Dur', [('Noch', 90, 'dumpf', 40), ('Haus steht', 240, 'dumpf', 43), ('Karte dreht', 520, 'plopp', 71), ('Strich', 666, 'plopp', 74)]

def quadrat():  # e-Moll, Marimba, jede Fliese ein Ton
    m = Stueck(750); E, G, C, D = [52, 59, 64, 67], [55, 59, 62, 67], [48, 55, 60, 64], [50, 57, 62, 66]
    m.lauf(marimba, [64, None, 71, None, 76, None, 71, None], 0, 75, 7.5, .2, .8); m.ba(40, 0, 70); m.takt(0, 60, g=.36, b=.04)
    m.lauf(marimba, [64, 67, 71, 76, 79, 83, 79, 76], 75, 120, 3.75, .13, .5); m.fl(E, 75, 120, .15, 900, .1, .3); m.ba(40, 75, 42)
    m.fl(E, 120, 225, .13, 550); m.ba(40, 120, 50, .4); m.ba(43, 180, 42, .4); m.takt(120, 225, g=.40, b=.05); m.lauf(marimba, [64, None, 67, 71, None, 67, 66, None], 120, 225, 15, .17)
    for f, e, a, b in ((225, 285, C, 36), (285, 345, G, 43), (345, 390, E, 40), (390, 450, C, 36)): m.fl(a, f, e, .2, 1300, .06, .3); m.griff(a, f, .46, 1.6, .5); m.ba(b, f, e - f - 6)
    m.takt(225, 450, g=.46); m.lauf(marimba, [72, 76, 79, 84, 79, 76, 74, 79], 225, 345, 7.5, .12, .5); m.lauf(marimba, [71, 76, 79, 83, 79, 76, 72, 76], 345, 450, 7.5, .12, .5)
    m.fl(D, 450, 540, .16, 1000, .1, .4); m.ba(38, 450, 84); m.fl(G, 540, 600, .19, 1300, .1, .3); m.ba(43, 540, 54); m.griff(D, 480, .44, 1.6); m.griff(G, 540, .46, 1.6); m.takt(480, 600, g=.44); m.lauf(marimba, [74, 78, 81, 78], 480, 540, 15, .16); m.lauf(marimba, [79, 83, 86, 83], 540, 600, 15, .16)
    m.griff([40, 52, 59, 64, 67], 600, .44, 3.4, 4); m.ba(40, 600, 100, .4); m.fl(E, 600, 720, .13, 800, .1, 1.); m.lauf(marimba, [64, 67, 71, 76, 79, 83, 88, 83], 650, 690, 5, .11, .6)
    return m, 'e-Moll', [('Fliese dreht', 28, 'holz', 71), ('Wand klappt', 128, 'dumpf', 40), ('Tipp', 225, 'holz', 76), ('Tipp dunkel', 345, 'holz', 71), ('Zur Fliese', 458, 'plopp', 74)]

def bewegdich():  # A-Dur, gerader Puls, hell und warm
    m = Stueck(750); A, F, D, E = [57, 61, 64, 69], [54, 57, 61, 66], [50, 57, 62, 66], [52, 56, 59, 64]
    def teil(f, e, a, b, g=.44, st=.17): m.takt(f, e, g=g, b=.08); [m.mus(stich(a), x + 15, st, pan=.2, raum=.3) for x in range(f, e, 30)]; [m.mus(funkbass(b, .3, .55), x + o, .4) for x in range(f, e, 30) for o in (0, 15, 22.5) if x + o < e]
    m.fl(A, 0, 60, .11, 700, .1, .3); m.ba(45, 0, 56); m.lauf(piano, [76, None, 73, 69], 0, 60, 15, .24, 1.2); m.takt(0, 60, g=.36, b=.04)
    teil(60, 120, A, 33, st=.12); teil(120, 180, F, 30, st=.15); teil(180, 240, D, 38, .5, .22); teil(240, 270, E, 40, .5, .22); m.lauf(marimba, [81, 85, 88, 85], 180, 270, 15, .13)
    m.griff([45, 57, 61, 64], 270, .42, 2.8, 0); m.ba(45, 270, 84, .4); m.lauf(piano, [73, 76, 81], 300, 345, 15, .22, 1.8)
    teil(360, 420, A, 33, .5, .24); teil(420, 480, F, 30, .5, .24); teil(480, 540, D, 38, .5, .24); teil(540, 600, E, 40, .5, .24); m.lauf(marimba, [81, 85, 88, 85, 78, 81, 85, 81], 360, 600, 15, .13)
    m.griff([45, 57, 61, 64, 69], 600, .46, 3.4, 4); m.ba(45, 600, 110, .4); m.fl(A, 600, 720, .14, 900, .1, 1.); [m.mus(marimba(no, .9, .5), 652 + i * 10, .2, raum=.45) for i, no in enumerate((73, 76, 81, 85))]
    return m, 'A-Dur', [('Rahmen', 60, 'holz', 69), ('Alles', 180, 'dumpf', 45), ('Auslöser', 270, 'holz', 76), ('Drei Bilder', 360, 'plopp', 69)]

FILME = {'Kurz': kurz, 'Naeher': naeher, 'Offen': offen, 'Welche': welche, 'Leise': leise, 'EinTipp': eintipp, 'SchwarzWeiss': schwarzweiss, 'NochNicht': nochnicht, 'Quadrat': quadrat, 'BewegDich': bewegdich}
def spitze(f): return float(re.search(r'Peak:\s+(-?[\d.]+)', subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[1])[1])
def baue(name, mux):
    d = f'out/ton/teile/{name}'; os.makedirs(d, exist_ok=True); m, ton, fx = FILME[name](); n = m.N; k = int(n / FPS * SR)
    def runde(y): y = y.copy(); y[:len(y) - k] += y[k:]; return y[:k]  # Ausklang läuft in den Anfang der Schleife
    mu = runde(m.fertig()); sf.write(f'{d}/musik.wav', mu / max(1, np.abs(mu).max()) * .9, SR); L = []
    for i, (was, f, art, no) in enumerate(fx):
        kl, g = ART[art]; y = kl(no); sf.write(f'{d}/{i}.wav', y / np.abs(y).max() * .5, SR); m.fx(y, f, g, raum=.22); L.append({'name': f'{was} ({art})', 'bild': f, 'datei': f'{d}/{i}.wav'})
    json.dump({'musik': f'{d}/musik.wav', 'bpm': 120, 'tonart': ton, 'effekte': L}, open(f'out/ton/M-{name}.json', 'w'), ensure_ascii=False, indent=1)
    y = runde(m.fertig()); wav = f'out/ton/M-{name}.wav'; lauter(y, wav); print(name, ton, len(fx), 'Töne')
    if not mux: return
    film = f'out/final/M-{name}.mp4'; tmp = film + '.neu.mp4'
    for grenze in (None, -2.2, -2.9, -3.6):
        if grenze: lauter(y, wav, spitze=grenze)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', film, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', tmp], check=True)
        if spitze(tmp) <= -1: break
    os.replace(tmp, film)
if __name__ == '__main__': a = [x for x in sys.argv[1:] if x[0] != '-'] or list(FILME); [baue(x, '--mux' in sys.argv) for x in a]
