"""Ton für die Motion-Filme (Fassung 9): leises Bett je Film in eigener Tonart, dazu ein Ton je wichtiger Bewegung.
python3 scripts/ton_motion.py <Film> <regie.js> <Bild.mp4> <Ziel.mp4>
Zeiten stehen in Bildern der alten Zählung (T in regie.js) und werden über ZT umgerechnet. Danach rastet jeder Ton auf der gemessenen Bewegung ein:
Wisch auf den schnellsten Moment, Landung auf das Ankommen."""
import json, os, re, subprocess, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__))
from ton import SR, FPS, lauter
from ton_nacht import Stueck, piano, spieluhr, marimba, gitarre, epiano, klick, pop, landung, wisch, tippen_, anlauf, gefunden, _plus, _moden, spitze

def regie(p):
    if p == '-': return 0, float  # Zeiten schon in Bildern bei 60 fps
    s = open(p).read(); E = int(re.search(r'ENDE=(\d+)', s)[1]); z = re.search(r'const ZT=(\[.*?\]);', s); z = np.array(json.loads(z[1])) if z else np.arange(E + 1.)
    v = round(z[96]) if 'const VOR=' in s else 0; return E, lambda f: float((np.interp(f, np.arange(len(z)), z) - v) % E if f < 96 or v == 0 else np.interp(f, np.arange(len(z)), z) - v)
def bewegung(mp4):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-r', '60', '-vf', 'scale=108:192', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    a = np.frombuffer(b, 'uint8').reshape(-1, 192, 108).astype('f'); d = np.abs(np.diff(a, axis=0, prepend=a[-1:])).mean((1, 2)); return np.convolve(np.pad(d, 1, mode='wrap'), [.25, .5, .25], 'valid')
def hoch(y, halb):  # Tonhöhe um Halbtöne versetzen
    n = int(len(y) / 2 ** (halb / 12)); return np.interp(np.linspace(0, len(y) - 1, n), np.arange(len(y)), y)
TONIKA = {'zeig2': 5, 'feed2': 2, 'such3': 7, 'laden2': 9, 'regler2': 3, 'nachts': 5, 'nfc': 10}  # Halbtöne über C
def setzen(tk):  # Ankommen: tiefer Grundton in der Tonart, dazu Oktaven als Holz, damit es am Handy hörbar bleibt
    f0 = 65.41 * 2 ** (tk / 12) / (2 if tk > 6 else 1); t = np.arange(int(.45 * SR)) / SR; tief = np.sin(2 * np.pi * np.cumsum(f0 * (1 + .9 * np.exp(-t * 40))) / SR) * np.exp(-t * 10) * (1 - np.exp(-t / .002)) * np.minimum(1, (.45 - t) * 20)
    k = 4 if tk > 6 else 2; return _plus((0, tief, .8), (0, _moden([(f0 * k * 2, .55, 30), (f0 * k * 3, .35, 42), (f0 * k * 4, .22, 60)], .22), .5))
def marimba_(no, s=1., v=.4): return marimba(no, s) * v
def puls(): return _plus((0, _moden([(196, .6, 16), (293.7, .3, 22), (98, .5, 12)], .5), 1.))  # weicher, dunkler Punkt für Stille

# w Wisch, W langer Wisch, l Landung, p Pop (Halbtöne), k Klick, t Tippen (Anzahl, Schritt), a Anlauf, g Gefunden, s dunkler Punkt
FILM = {
 'zeig2': dict(ton='d-Moll / F-Dur', inst=piano, oct=12,
  mus=[(0, 'd', 1), (42, 'd', 1), (84, 'b', 1), (122, 'g', 0), (176, 'F', 1), (206, 'C', 1), (248, 'b', 0), (278, 'F', 2), (314, 'F', 2), (384, 'C', 2), (454, 'd', 2), (518, 'b', 2), (566, 'F', 2), (650, 'C', 3), (708, 'd', 3), (778, 'b', 3), (814, 'C', 3), (862, 'F', 2), (906, 'F', 1)],
  fx=[('l', 44, 'gut'), ('w', 86, 'aber'), ('l', 126, 'unsichtbar'), ('s', 166, 'verschwindet'), ('w', 210, 'machen: Welle'), ('k', 278, 'Punkt macht Licht'), ('g', 280, 'Licht'), ('w', 372, 'Flug 1'), ('w', 442, 'Flug 2'), ('w', 506, 'Flug 3'), ('l', 520, 'Musiker'), ('w', 588, 'Flug 4'), ('l', 652, 'Bild'), ('p', 710, 'Töpfer', 0), ('p', 746, 'Mutige', 2), ('p', 780, 'Maler', 5), ('t', 814, 'd-i-c-h', 4, 16), ('l', 864, 'dich.'), ('g', 926, 'Marke')]),
 'feed2': dict(ton='D-Dur / h-Moll', inst=epiano, oct=0,
  mus=[(0, 'H', 0), (62, 'H', 1), (112, 'G', 1), (172, 'D', 2), (252, 'A', 2), (330, 'G', 2), (412, 'A', 2), (496, 'H', 0), (592, 'G', 1), (660, 'A', 1), (722, 'D', 2), (772, 'G', 2), (826, 'H', 2), (884, 'A', 2), (950, 'G', 1), (1016, 'D', 2), (1070, 'A', 2), (1124, 'H', 2), (1178, 'G', 2), (1236, 'A', 0), (1266, 'D', 3), (1366, 'G', 2), (1424, 'H', 1), (1476, 'G', 2), (1530, 'A', 2), (1590, 'D', 3), (1668, 'G', 2), (1740, 'A', 2), (1814, 'D', 1)],
  fx=[('w', 62, 'Farbe geht auf'), ('p', 170, 'Pille', 0), ('W', 182, 'Farbe füllt das Bild'), ('l', 200, 'Handy'), ('w', 336, 'Kacheln fliegen'), ('w', 500, 'Ring schließt sich'), ('l', 526, 'Wo?'), ('p', 594, 'Kugel', 4), ('W', 726, 'Zoom in die Kugel'), ('l', 776, 'für alles'), ('t', 828, 'Dateiname', 13, 3.4), ('k', 886, 'Hochladen'), ('w', 892, 'Bilder fliegen'), ('w', 1016, 'Reel'), ('w', 1072, 'Story'), ('w', 1126, 'Website'), ('w', 1180, 'Lobby'), ('k', 1264, 'Schalter an'), ('W', 1274, 'Läuft überall'), ('w', 1366, 'Am Tag'), ('w', 1426, 'Nacht'), ('w', 1592, 'Gitter'), ('w', 1670, 'Dein Film'), ('w', 1742, 'Handy'), ('g', 1826, 'Marke')]),
 'such3': dict(ton='G-Dur / e-Moll', inst=marimba_, oct=12,
  mus=[(100, 'e', 0), (178, 'e', 1), (240, 'C', 1), (288, 'D', 1), (330, 'e', 1), (424, 'C', 2), (458, 'D', 2), (490, 'G', 2), (532, 'C', 1), (596, 'G', 3), (648, 'D', 3), (692, 'e', 3), (736, 'C', 3), (786, 'e', 0), (846, 'C', 0), (892, 'G', 2), (950, 'D', 1), (1016, 'G', 0)],
  fx=[('p', 121, 'Ball', 4), ('l', 178, 'Schreibstrich'), ('t', 204, 'Jemand sucht dich', 17, 2.4), ('w', 244, 'Bild geht auf'), ('p', 296, 'Knopf', 0), ('k', 310, 'Suchen'), ('w', 366, 'nah'), ('w', 426, 'zurück'), ('p', 460, 'Möbel', 2), ('p', 492, 'Sträuße', 4), ('t', 540, 'Suche', 8, 3), ('w', 600, 'Website 1'), ('w', 652, 'Website 2'), ('w', 696, 'Website 3'), ('w', 740, 'Website 4'), ('w', 786, 'Dein Betrieb'), ('s', 812, 'Noch keine Website'), ('s', 850, 'Und jetzt?'), ('g', 896, 'Marke')]),
 'laden2': dict(ton='A-Dur / fis-Moll', inst=gitarre, oct=0,
  mus=[(0, 'f', 0), (84, 'f', 1), (140, 'Dd', 2), (204, 'Aa', 2), (312, 'f', 1), (384, 'Dd', 1), (456, 'E', 1), (556, 'Aa', 2), (640, 'Dd', 3), (690, 'Aa', 2), (742, 'f', 2), (820, 'E', 2), (896, 'Dd', 2), (930, 'Aa', 3), (972, 'E', 3), (1030, 'f', 3), (1088, 'Dd', 3), (1180, 'Aa', 2), (1240, 'E', 1), (1300, 'f', 0)],
  fx=[('W', 30, 'Computer klappt auf'), ('w', 146, 'Handy kommt'), ('w', 214, 'Galerie'), ('w', 300, 'Handy geht'), ('p', 460, 'Marke', 0), ('w', 562, 'Handy kommt'), ('k', 640, 'Film an'), ('g', 646, 'Creme wächst'), ('w', 706, 'Handy kippt'), ('w', 776, 'Fotos steigen auf'), ('p', 858, 'Fertig', 4), ('w', 900, 'Streifen fliegt weg'), ('W', 926, 'Handy dreht sich ein'), ('p', 976, 'Foto 2', 0), ('p', 1034, 'Foto 3', 2), ('p', 1092, 'Foto 4', 4), ('w', 1166, 'Handy geht'), ('g', 1192, 'Marke'), ('s', 1330, 'Licht aus')]),
 'regler2': dict(ton='Es-Dur / c-Moll', inst=piano, oct=12,
  mus=[(0, 'c', 1), (80, 'As', 1), (164, 'c', 0), (232, 'As', 0), (288, 'f_', 1), (356, 'c', 1), (424, 'As', 1), (510, 'B', 1), (570, 'c', 2), (634, 'As', 2), (700, 'B', 2), (766, 'Es', 2), (856, 'As', 1), (940, 'c', 2), (984, 'As', 2), (1036, 'B', 1), (1130, 'Es', 3), (1172, 'Es', 3), (1250, 'B', 3), (1330, 'As', 2), (1384, 'B', 2), (1440, 'c', 3), (1500, 'As', 3), (1556, 'f_', 2), (1650, 'Es', 2), (1720, 'B', 2), (1806, 'c', 1), (1846, 'As', 1), (1890, 'B', 2), (1960, 'Es', 3), (2030, 'As', 1)],
  fx=[('p', 28, 'Möbel', 0), ('p', 52, 'Möbel', 4), ('k', 112, 'Foto'), ('w', 152, 'Seite weiter'), ('w', 304, 'Würfeln 1'), ('w', 352, 'Würfeln 2'), ('w', 400, 'Würfeln 3'), ('w', 518, 'Räume kommen'), ('W', 640, 'Ring'), ('l', 776, 'Ein Foto genügt'), ('p', 860, 'Marke', 0), ('w', 944, 'Raum'), ('w', 1000, 'Bildschirm'), ('t', 1036, 'Hell, Sofa, Teppich', 19, 3.6), ('k', 1130, 'Los'), ('W', 1174, 'Verwandlung'), ('g', 1236, 'Nachher'), ('w', 1334, 'Egal'), ('p', 1450, 'Küche', 0), ('p', 1472, 'Balkon', 2), ('p', 1494, 'Zimmer', 4), ('p', 1516, 'Büro', 5), ('p', 1538, 'Haus', 7), ('W', 1610, 'Abtasten'), ('w', 1662, 'Handy'), ('p', 1736, 'Schilder', 2), ('p', 1752, 'Schilder', 5), ('l', 1812, 'Sehen'), ('l', 1850, 'Entscheiden'), ('t', 1896, 'Bauen', 6, 5), ('w', 1962, 'Haus'), ('g', 1982, 'Marke')]),
 'nachts': dict(ton='F-Dur, Nacht', inst=spieluhr, oct=0,
  mus=[(0, 'F', 1), (62, 'C', 1), (104, 'b', 1), (156, 'd', 0), (214, 'F', 0), (262, 'b', 0), (318, 'd', 0), (356, 'b', 1), (410, 'C', 0), (474, 'd', 1), (546, 'F', 1), (592, 'C', 1), (640, 'b', 1), (684, 'F', 3), (758, 'C', 2), (806, 'd', 2), (858, 'b', 2), (938, 'F', 2), (1006, 'C', 2), (1070, 'd', 2), (1146, 'F', 3), (1222, 'b', 2), (1290, 'C', 2), (1350, 'd', 2), (1410, 'b', 2), (1480, 'C', 1), (1546, 'F', 2), (1612, 'd', 2), (1662, 'b', 3), (1706, 'C', 2), (1750, 'F', 0), (1800, 'F', 0)],
  fx=[('w', 14, 'Website'), ('p', 64, 'Marke', 0), ('w', 108, 'nachts arbeiten'), ('w', 160, 'Wecker'), ('k', 212, 'Start'), ('k', 262, '7:59'), ('w', 322, 'Notiz'), ('t', 368, 'Deine Gäste suchen', 9, 4), ('w', 462, 'zurück'), ('t', 486, 'Café morgen offen', 13, 3.4), ('w', 552, 'Speisekarte'), ('w', 600, 'Tisch buchen'), ('l', 686, 'dich finden'), ('p', 760, 'Nachricht', 0), ('p', 862, 'Antwort', 5), ('w', 944, 'Karte'), ('w', 1008, 'Karte geht auf'), ('p', 1052, 'Tisch', 2), ('w', 1132, 'Karte fällt'), ('l', 1150, 'Gebucht'), ('p', 1224, 'Punkt', 0), ('k', 1336, 'Bestellen'), ('p', 1412, 'Punkt', 0), ('k', 1494, 'Bestellen'), ('w', 1550, 'und morgens'), ('p', 1622, 'Croissant', 0), ('p', 1630, 'Croissant', 4), ('w', 1666, 'Plan'), ('s', 1758, 'Licht aus'), ('g', 1806, 'Marke')]),
 'nfc': dict(ton='B-Dur / g-Moll', inst=gitarre, oct=0,
  mus=[(0, 'b', 2), (56, 'Eb', 2), (102, 'g', 1), (176, 'b', 1), (234, 'F', 1), (280, 'g', 1), (332, 'Eb', 1), (402, 'g', 0), (466, 'b', 1), (544, 'Eb', 2), (600, 'F', 2), (658, 'g', 1), (716, 'b', 3), (776, 'F', 3), (852, 'Eb', 2), (900, 'b', 3), (960, 'F', 2), (1032, 'b', 1)],
  fx=[('w', 28, 'So schön'), ('w', 56, 'Nochmal'), ('W', 102, 'durchs Fenster'), ('W', 234, 'Flug zur Karte'), ('t', 270, 'Café in der Nähe', 8, 4), ('p', 302, 'Stecknadel', 0), ('l', 330, 'Nur weiß es keiner'), ('w', 402, 'in die Null'), ('l', 426, 'Platte'), ('l', 466, 'Ein Tipp'), ('w', 530, 'Handy kommt'), ('g', 538, 'Tipp erkannt'), ('p', 566, 'Stern 1', 0), ('p', 570, 'Stern 2', 2), ('p', 574, 'Stern 3', 4), ('p', 578, 'Stern 4', 5), ('p', 582, 'Stern 5', 7), ('t', 606, 'Lecker!', 7, 5), ('w', 658, 'Sterne fliegen'), ('p', 716, 'Stern sitzt 1', 0), ('p', 726, 'Stern sitzt 2', 2), ('p', 738, 'Stern sitzt 3', 4), ('p', 752, 'Stern sitzt 4', 5), ('p', 764, 'Stern sitzt 5', 7), ('W', 852, 'Flug zur Karte'), ('l', 902, 'Jetzt sieht es jeder'), ('p', 948, 'Bewertung 2', 0), ('p', 966, 'Bewertung 3', 2), ('W', 994, 'zurück'), ('w', 1032, 'durchs Fenster')])}
AK = {'d': [50, 57, 62, 65], 'F': [53, 57, 60, 65], 'C': [48, 55, 60, 64], 'b': [46, 53, 58, 62], 'g': [43, 50, 58, 62], 'Eb': [51, 55, 58, 63], 'D': [50, 57, 62, 66], 'A': [45, 52, 57, 61], 'G': [43, 50, 59, 62], 'H': [47, 54, 59, 62], 'e': [52, 55, 59, 64],
 'f': [42, 49, 57, 61], 'Dd': [50, 54, 57, 62], 'Aa': [45, 52, 57, 61], 'E': [40, 52, 56, 59], 'c': [48, 55, 60, 63], 'As': [44, 51, 60, 63], 'B': [46, 53, 58, 62], 'Es': [51, 55, 58, 63], 'f_': [41, 53, 56, 60]}
LAUT = {'w': .23, 'W': .22, 'l': .26, 'p': .22, 'k': .32, 't': .25, 'a': .18, 'g': .32, 's': .26}

def ausgleich(m, y, a, g):  # jeder Ton liegt 6 bis 11 dB über der Musik an dieser Stelle (250 Hz bis 8 kHz)
    f = np.fft.rfftfreq(2048, 1 / SR); b = (f > 250) & (f < 8000); w = np.hanning(2048)
    en = lambda x: (lambda x: 10 * np.log10((np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, 2048)[::512] * w, axis=1)) ** 2)[:, b].sum(1) + 1e-9))(np.pad(x, (0, max(0, 2048 - len(x)))))
    i = int(a / FPS * SR); mu = m.musik.mean(1); d = en(y * g).max() - np.median(en(mu[max(0, i - SR // 2):i + SR // 2])); return 10 ** ((np.clip(d, 6, 11) - d) / 20)

def bau(name, js, bild, ziel):
    F = FILM[name]; E, nt = regie(js); d = bewegung(bild); E = len(d); m = Stueck(E); I = F['inst']
    M = sorted((nt(t), a, k) for t, a, k in F['mus']); M[0] = (0, *M[0][1:]); M.append((E, M[-1][1], 0))
    for (x, a, k), (y, _, _) in zip(M, M[1:]):  # Bett: Akkord sitzt auf dem Szenenwechsel, Achtel teilen die Szene glatt
        A = AK[a]; L = y - x; n = max(2, round(L / 15)); s = L / n; m.fl(A, x, y, .10 + .025 * k, 500 + 230 * k, .12 if k else .5, .5)
        for i, no in enumerate(A): m.mus(piano(no, 2.2, .36 + .05 * k), x + i * .9, .2 + .02 * k, pan=-.2 + .13 * i, raum=.4)
        m.mus(gitarre(A[0] if A[0] >= 40 else A[0] + 12, min(1.6, L / FPS), .5), x, .26, raum=.08); m.ba(A[0] - 12 if A[0] > 45 else A[0], x, max(10, L - 6), .11)
        if k:
            for i in range(1 if k < 3 else 0, n):
                if k == 1 and i % 2: continue
                m.mus(I(A[(0, 2, 1, 3, 2, 3, 1, 2)[i % 8]] + F['oct'], .9, .42), x + i * s, .15 + .02 * k, pan=.32 * (-1) ** i, raum=.35)
        if k >= 2: [m.tr(x + i * s, .16 + .03 * k) for i in range(0, n, 2)]; [m.be(x + i * s, .035) for i in range(1, n, 2)]
    B = float(os.environ.get('BETT', .26)); m.musik *= B; m.hall *= B; o = f'out/ton/teile/{name}'; os.makedirs(o, exist_ok=True); L = []; k_ = int(E / FPS * SR); letzter = -99
    runde = lambda y: (lambda z: (z.__setitem__(slice(0, len(z) - k_), z[:len(z) - k_] + z[k_:]), z[:k_])[1])(y.copy())
    mu = runde(m.fertig()); sf.write(f'{o}/musik.wav', mu / np.abs(mu).max() * .9, SR)
    for i, (art, t, was, *r) in enumerate(F['fx']):
        b = nt(t); j = np.arange(int(b) - 10, int(b) + 17) % E; g = LAUT[art]
        if art in 'wWl' and d[j].max() > .5:  # einrasten
            q = int(np.argmax(d[j] * (1 - np.abs(np.arange(27) - 11) / 40))); b = int(b) - 10 + q
            if art == 'l':
                sp = d[b % E]
                for z in range(1, 5):
                    if d[(b + z) % E] < sp * (.75 if art == 'l' else .9): b += z - 1; break
        if art in 'wW': s = .32 if art == 'w' else .7; y = wisch(s, *((500, 1700, 620) if art == 'w' else (260, 1250, 380)), pan=(-.45, .45) if i % 2 else (.45, -.45), samen=i + 1); a = b - .62 * s * FPS
        elif art == 'l': y = setzen(TONIKA[name]); a = b
        elif art == 'p': y = hoch(pop(), (TONIKA[name] - 6) + r[0]); a = b
        elif art == 'k': y = klick(); a = b
        elif art == 't': y = tippen_([(nt(t + q * r[1]) - nt(t)) for q in range(r[0])]); a = b
        elif art == 'g': y = hoch(gefunden(), {'zeig2': 0, 'feed2': -3, 'such3': 2, 'laden2': -8, 'regler2': -2, 'nachts': 0, 'nfc': -7}[name]); a = b
        elif art == 's': y = hoch(puls(), (TONIKA[name] - 7 + 6) % 12 - 6); a = b
        a = max(0, a); mono = y if y.ndim == 1 else y.mean(1); sf.write(f'{o}/{i}.wav', mono / np.abs(mono).max() * .5, SR); g *= ausgleich(m, mono, a, g); m.fx(y, a, g, raum=.12); L.append({'name': f'{art}: {was}', 'bild': int(round(a)), 'datei': f'{o}/{i}.wav'})
    n = os.path.splitext(os.path.basename(ziel))[0]; json.dump({'musik': f'{o}/musik.wav', 'bpm': 120, 'tonart': F['ton'], 'effekte': L}, open(f'out/ton/{n}.json', 'w'), ensure_ascii=False, indent=1)
    y = runde(m.fertig()); wav = f'out/ton/{n}.wav'
    for grenze in (-1.5, -2.2, -2.9, -3.6):
        lauter(y, wav, spitze=grenze); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bild, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', ziel], check=True)
        if spitze(ziel) <= -1: break
    print(name, len(L), 'Töne', E, 'Bilder')
if __name__ == '__main__': bau(*sys.argv[1:5])
