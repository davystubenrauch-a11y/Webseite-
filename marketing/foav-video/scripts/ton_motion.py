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
def einschlag(tk):  # Höhepunkt: tiefer Schlag in der Tonart, kurzer Luftstoß, langer weicher Ausklang
    f0 = 65.41 * 2 ** (tk / 12) / (2 if tk > 6 else 1); n = int(1.6 * SR); t = np.arange(n) / SR; tief = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.4 * np.exp(-t * 28))) / SR) * np.exp(-t * 3.6) * (1 - np.exp(-t / .003))
    r = np.random.default_rng(tk).standard_normal(n); F_ = np.fft.rfft(r); f = np.fft.rfftfreq(n, 1 / SR); luft = np.fft.irfft(F_ * np.exp(-((np.log2(np.maximum(f, 1) / 700)) / 1.3) ** 2), n); luft /= np.abs(luft).max(); luft *= np.exp(-t * 7) * (1 - np.exp(-t / .004))
    k = 4 if tk > 6 else 2; holz = _moden([(f0 * k * 2, .5, 9), (f0 * k * 3, .35, 12), (f0 * k * 4, .25, 16)], 1.2)
    return _plus((0, tief * np.minimum(1, (1.6 - t) * 6), .85), (0, luft, .38), (0, holz, .42))
def regen(L):  # leiser Regen für die Nacht, nahtlos
    n = int(L / FPS * SR); r = np.random.default_rng(3).standard_normal(n); F_ = np.fft.rfft(r); f = np.fft.rfftfreq(n, 1 / SR); y = np.fft.irfft(F_ * np.exp(-((np.log2(np.maximum(f, 1) / 1500)) / 1.6) ** 2), n); return y / np.abs(y).max()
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
# Fassung 10: Zeiten = Bilder (60 fps). k -1 = Stille. Neu: i Einschlag, a Anlauf (endet auf dem Bild)
FILM.update({
 'v-nachts': dict(ton='F-Dur, Nacht', inst=spieluhr, oct=0, regen=(0, 640),
  mus=[(0, 'F', 0), (96, 'd', -1), (200, 'd', 0), (262, 'b', 0), (352, 'F', 1), (412, 'C', 1), (458, 'd', 2), (522, 'b', 2), (580, 'C', 2), (640, 'b', 3), (720, 'C', 3), (774, 'd', 0), (852, 'F', 2), (930, 'b', 2), (1014, 'F', 1)],
  fx=[('k', 48, '22:59'), ('k', 97, 'Licht aus'), ('s', 104, 'dunkel'), ('w', 232, 'Handy kommt'), ('g', 262, 'erste Nachricht'), ('p', 352, 'Nachricht 2', 0), ('p', 412, 'Nachricht 3', 2), ('p', 458, 'Nachricht 4', 4), ('p', 494, 'Nachricht 5', 5), ('p', 522, 'Nachricht 6', 7), ('p', 546, 'Nachricht 7', 9), ('a', 636, 'Kamera taucht ein'), ('l', 676, 'Tisch 1'), ('l', 700, 'Tisch 2'), ('l', 722, 'Tisch 3'), ('l', 742, 'Tisch 4'), ('i', 773, 'Voll.'), ('k', 852, 'Licht an'), ('g', 930, 'Über Nacht'), ('w', 1022, 'Schluss')]),
 'v-hotel': dict(ton='D-Dur / h-Moll', inst=epiano, oct=0,
  mus=[(0, 'H', -1), (150, 'H', 0), (218, 'H', -1), (236, 'D', 3), (330, 'A', 3), (412, 'G', 3), (484, 'A', 3), (556, 'H', 2), (664, 'G', 2), (730, 'D', 2), (800, 'A', 2), (880, 'G', 2), (978, 'D', 1)],
  fx=[('k', 14, 'Zimmer'), ('k', 34, 'Pool'), ('k', 54, 'Spa'), ('k', 74, 'Bar'), ('a', 234, 'Anlauf'), ('i', 236, 'So fühlt es sich an'), ('w', 334, 'Pool'), ('w', 416, 'Spa'), ('w', 488, 'Bar'), ('i', 556, 'Nacht'), ('w', 676, 'Handy kommt'), ('w', 845, 'Seite rollt'), ('w', 986, 'Schluss')]),
 'v-cup': dict(ton='A-Dur / fis-Moll', inst=gitarre, oct=0,
  mus=[(0, 'f', 1), (78, 'Dd', 1), (144, 'f', 0), (176, 'f', -1), (246, 'Aa', 3), (338, 'Dd', 3), (430, 'E', 3), (506, 'f', 3), (580, 'Dd', 3), (652, 'Aa', 2), (736, 'E', 2), (800, 'Dd', 3), (870, 'Aa', 2), (934, 'Aa', 1)],
  fx=[('w', 82, 'Wisch 1'), ('w', 108, 'Wisch 2'), ('w', 130, 'Wisch 3'), ('w', 148, 'Wisch 4'), ('s', 178, 'Schwarz'), ('a', 244, 'Anlauf'), ('i', 246, 'Creme'), ('l', 340, 'Da bleibt'), ('w', 434, 'Hand'), ('w', 510, 'Spritzbeutel'), ('w', 584, 'Torte'), ('p', 696, 'Foto lebt 1', 0), ('p', 716, 'Foto lebt 2', 4), ('p', 736, 'Foto lebt 3', 7), ('w', 814, 'Handy kommt'), ('p', 872, 'Herz', 9), ('w', 942, 'Schluss')]),
 'v-suche': dict(ton='G-Dur / e-Moll', inst=marimba_, oct=12,
  mus=[(0, 'e', 0), (150, 'C', 1), (216, 'e', 0), (284, 'e', -1), (404, 'C', 2), (478, 'D', 2), (560, 'e', 2), (626, 'G', 3), (690, 'D', 3), (772, 'C', 3), (860, 'D', 0), (876, 'G', 2), (958, 'G', 1)],
  fx=[('t', 16, 'Frage tippen', 24, 4.1), ('k', 142, 'Suchen'), ('w', 206, 'rollt'), ('s', 246, 'Keine Website'), ('w', 276, 'weggewischt'), ('i', 414, 'Foto'), ('p', 446, 'Name', 0), ('p', 478, 'Zeile', 2), ('p', 506, 'Knopf', 4), ('p', 534, 'Öffnungszeiten', 7), ('a', 624, 'Kamera taucht ein'), ('i', 626, 'bildfüllend'), ('w', 730, 'rollt'), ('w', 822, 'zurück'), ('k', 872, 'Bestellen'), ('g', 890, 'Bestellt'), ('w', 966, 'Schluss')]),
 'v-rend': dict(ton='Es-Dur / c-Moll', inst=piano, oct=12,
  mus=[(0, 'c', 0), (164, 'c', -1), (226, 'Es', 2), (300, 'As', 2), (356, 'Es', 3), (430, 'c', 2), (500, 'As', 3), (560, 'B', 3), (612, 'c', 3), (668, 'c', 0), (764, 'As', 1), (820, 'B', 2), (866, 'Es', 3), (920, 'As', 2), (974, 'Es', 1)],
  fx=[('k', 61, 'Licht flackert'), ('k', 119, 'flackert'), ('k', 165, 'Licht aus'), ('a', 224, 'Anlauf'), ('i', 226, 'Dann zeig es'), ('g', 356, 'fertig'), ('l', 452, 'Küche'), ('l', 518, 'Balkon'), ('l', 575, 'Bad'), ('i', 625, 'Haus'), ('w', 690, 'Handy kommt'), ('k', 764, 'Auslöser'), ('g', 770, 'Fertig'), ('W', 850, 'in das Handy'), ('i', 868, 'Raum'), ('w', 982, 'Schluss')]),
 'v-foav': dict(ton='d-Moll / F-Dur', inst=piano, oct=12,
  mus=[(0, 'd', 1), (58, 'b', 1), (104, 'g', 1), (150, 'd', 0), (254, 'd', -1), (300, 'F', 3), (418, 'C', 3), (520, 'd', 3), (624, 'b', 3), (700, 'C', 3), (746, 'b', 2), (832, 'F', 3), (900, 'C', 2), (974, 'F', 1)],
  fx=[('l', 58, 'Konditorin'), ('l', 104, 'Schmied'), ('k', 150, 'Straße'), ('s', 166, 'Und wer sieht es'), ('a', 298, 'Anlauf'), ('i', 300, 'Licht'), ('w', 418, 'Film'), ('p', 488, 'Herz', 9), ('w', 520, 'Rendering'), ('g', 568, 'neu'), ('w', 624, 'Bewertungen'), ('p', 654, 'Stern 1', 0), ('p', 662, 'Stern 2', 2), ('p', 670, 'Stern 3', 4), ('p', 678, 'Stern 4', 5), ('p', 686, 'Stern 5', 7), ('W', 762, 'alle Handys'), ('i', 834, 'Jetzt sieht man dich'), ('w', 982, 'Schluss')]),
})
def _nfc(t): return t if t < 164 else 164 + (t - 164) / 2 if t < 232 else t - 34  # Fassung 10: Stadtbild gekürzt, Schlussbild ab 942
FILM['v-nfc'] = dict(FILM['nfc'], mus=[(_nfc(t), a, k) for t, a, k in FILM['nfc']['mus'] if t < 960] + [(930, 'F', 2), (950, 'b', 1)], fx=[(x[0], _nfc(x[1]), *x[2:]) for x in FILM['nfc']['fx'] if x[1] < 960] + [('w', 950, 'Schluss')])
for a_, b_ in dict(nachts='nachts', hotel='feed2', cup='laden2', suche='such3', rend='regler2', foav='zeig2', nfc='nfc').items(): TONIKA['v-' + a_] = TONIKA[b_]
# „Punkt“: ein Gegenstand trägt den Film (Sonne, Mond, Knopf, Uhr, letzter Platz, Zeichen)
FILM['v-punkt'] = dict(ton='F-Dur, Nacht', inst=spieluhr, oct=0,
  mus=[(0, 'F', 1), (76, 'd', 0), (146, 'd', -1), (168, 'b', 0), (252, 'C', 0), (322, 'F', 2), (374, 'b', 2), (448, 'F', 2), (528, 'd', 2), (596, 'b', 3), (656, 'C', 3), (720, 'F', 3), (776, 'C', -1), (812, 'F', 3), (902, 'b', 1), (944, 'F', 1), (1024, 'C', 1), (1060, 'F', 1), (1140, 'C', 1)],
  fx=[('w', 90, 'Punkt fällt'), ('s', 118, 'Nacht'), ('w', 210, 'Fragezeichen'), ('l', 252, 'Punkt sitzt'), ('W', 330, 'Handy dreht sich ein'), ('p', 374, 'wird Knopf', 0), ('k', 447, 'Tisch buchen'), ('g', 454, 'gebucht'), ('w', 484, 'wird Mond'), ('p', 562, 'Anfrage 1', 0), ('p', 580, 'Anfrage 2', 2), ('p', 598, 'Anfrage 3', 4), ('p', 614, 'Anfrage 4', 5), ('p', 630, 'Anfrage 5', 7), ('p', 646, 'Anfrage 6', 9), ('W', 708, 'zum Kalender'), ('p', 756, 'Platz', 0), ('p', 777, 'Platz', 4), ('a', 811, 'Anlauf'), ('i', 812, 'Voll'), ('w', 918, 'geht auf'), ('l', 940, 'Guten Morgen'), ('w', 1006, 'zum Zeichen'), ('g', 1050, 'foav'), ('w', 1148, 'zurück')])
_pk = lambda t: t if t < 20 else t - 20 if t < 132 else max(112, t - 34)  # wie MAP in punkt.js
FILM['v-punkt'].update(mus=[(_pk(t), a, k) for t, a, k in FILM['v-punkt']['mus']], fx=[(x[0], _pk(x[1]), *x[2:]) for x in FILM['v-punkt']['fx']])
TONIKA['v-punkt'] = TONIKA['v-nachts']
# „Leer.“: L wird Grundriss, Grundriss wird Haus (Bild: entwuerfe/fassung11/leer.js + haus.py)
FILM['v-haus'] = dict(ton='F-Dur, weit', inst=spieluhr, oct=0,
  mus=[(0, 'F', 1), (52, 'd', 1), (92, 'b', 0), (122, 'F', -1), (178, 'd', 0), (232, 'b', 1), (278, 'C', 1), (330, 'F', 2), (390, 'd', 2), (435, 'b', 3), (500, 'C', 3), (560, 'F', 3), (650, 'd', 1), (740, 'b', 1), (828, 'C', 1), (932, 'F', 1), (1006, 'b', 1), (1096, 'C', 1), (1130, 'F', 1), (1200, 'C', 1)],
  fx=[('a', 119, 'Haus wird eingesogen'), ('l', 121, 'Punkt sitzt'), ('w', 168, 'Buchstaben gehen'), ('W', 200, 'L wird gross'), ('p', 232, 'Raum 1', 0), ('p', 239, 'Raum 2', 4), ('p', 245, 'Raum 3', 7), ('t', 258, 'Stift zeichnet', 14, 3), ('W', 352, 'Waende wachsen'), ('l', 376, 'Waende stehen'), ('p', 396, 'Sofa', 0), ('p', 408, 'Tisch', 2), ('p', 425, 'Stuehle', 4), ('p', 432, 'Kueche', 7), ('s', 470, 'Farbe fliesst'), ('W', 556, 'Kamera taucht ein'), ('w', 611, 'Decke kommt'), ('l', 621, 'Decke sitzt'), ('w', 832, 'Bild wird Karte'), ('w', 892, 'Karte rueckt'), ('p', 936, 'Nachricht', 0), ('p', 995, 'Antwort', 4), ('p', 1009, 'Antwort 2', 7), ('a', 1098, 'Chat wird eingesogen'), ('g', 1109, 'foav'), ('W', 1226, 'zurueck ins Haus')])
FILM['v-finde'] = dict(ton='F-Dur, hell', inst=spieluhr, oct=0,
  mus=[(0, 'F', 1), (54, 'd', 1), (112, 'b', 1), (170, 'F', 2), (230, 'C', 2), (278, 'd', 0), (330, 'b', 0), (402, 'C', 1), (450, 'C', 2), (500, 'F', 3), (560, 'b', 3), (618, 'F', 2), (690, 'd', 1), (730, 'b', 2), (806, 'F', 3), (880, 'C', 3), (978, 'd', 3), (1062, 'b', 3), (1152, 'C', 1), (1200, 'C', 2), (1264, 'b', 0), (1290, 'F', 3), (1370, 'F', 1)],
  fx=[('W', 6, 'Du waechst'), ('w', 60, 'Farbflaeche'), ('l', 124, 'Pille sitzt'), ('a', 164, 'Pille wird Punkt'), ('p', 170, 'Kacheln 1', 0), ('p', 176, 'Kacheln 2', 4), ('p', 183, 'Kacheln 3', 7), ('l', 214, 'Handy ganz'), ('W', 284, 'Fotos fliegen auf'), ('a', 390, 'Fotos eingesogen'), ('w', 408, 'Farbe geht auf'), ('t', 427, 'tippen', 16, 3.7), ('k', 495, 'Lupe'), ('W', 520, 'Start'), ('w', 556, 'Kurve'), ('W', 588, 'kommt nach vorn'), ('l', 612, 'steht'), ('W', 712, 'ins Auge'), ('w', 806, 'Handy kommt'), ('w', 882, 'zur Karte'), ('p', 898, 'Foto 1', 0), ('p', 907, 'Foto 2', 4), ('p', 912, 'Foto 3', 7), ('w', 979, 'zu den Zeiten'), ('k', 1007, 'Schalter an'), ('w', 1063, 'zur Reservierung'), ('k', 1092, 'Tipp'), ('p', 1106, 'Meldung 1', 0), ('p', 1116, 'Meldung 2', 4), ('p', 1126, 'Meldung 3', 7), ('W', 1164, 'es wird hell'), ('a', 1282, 'Seiten eingesogen'), ('w', 1296, 'Figur springt heraus'), ('g', 1313, 'foav')])
FILM['v-einer'] = dict(ton='F-Dur, hell', inst=spieluhr, oct=0,
  mus=[(0, 'F', 1), (54, 'd', 1), (112, 'b', 1), (170, 'F', 2), (230, 'C', 2), (278, 'd', 0), (330, 'b', 0), (402, 'C', 1), (450, 'C', 2), (500, 'F', 3), (560, 'b', 3), (618, 'F', 2), (690, 'd', -1), (791, 'F', 3), (850, 'C', 3), (910, 'd', 3), (970, 'b', 3), (1030, 'C', 3), (1093, 'F', 2), (1153, 'b', 1), (1222, 'F', 1)],
  fx=[('W', 6, 'Du waechst'), ('w', 60, 'Farbflaeche'), ('l', 124, 'Pille sitzt'), ('a', 164, 'Pille wird Punkt'), ('p', 170, 'Kacheln 1', 0), ('p', 176, 'Kacheln 2', 4), ('p', 183, 'Kacheln 3', 7), ('l', 214, 'Handy ganz'), ('W', 284, 'Fotos fliegen auf'), ('a', 390, 'Fotos eingesogen'), ('w', 408, 'Farbe geht auf'), ('t', 427, 'tippen', 16, 3.7), ('k', 495, 'Lupe'), ('W', 520, 'Start'), ('w', 556, 'Kurve'), ('W', 588, 'kommt nach vorn'), ('l', 612, 'steht'), ('W', 712, 'ins Auge'), ('a', 789, 'Handy faellt'), ('i', 791, 'Einschlag'), ('W', 848, 'erste Figur'), ('w', 868, 'zweite Figur'), ('W', 893, 'Schwarm'), ('w', 990, 'Schwarm kreist'), ('a', 1090, 'Sog in den Bildschirm'), ('W', 1106, 'alle fliegen heraus'), ('g', 1152, 'foav steht'), ('l', 1231, 'Nachzuegler sitzt'), ('p', 1245, 'Blinzeln', 0)])
FILM['v-laden'] = dict(ton='F-Dur, hell', inst=spieluhr, oct=0,
  mus=[(0, 'F', 2), (36, 'C', 3), (66, 'd', 3), (97, 'b', 3), (130, 'F', 2), (180, 'C', 1), (250, 'd', 0), (345, 'b', 0), (430, 'd', -1), (510, 'F', 3), (570, 'C', 3), (630, 'd', 3), (690, 'b', 3), (750, 'C', 3), (812, 'F', 2), (872, 'b', 1), (941, 'F', 1)],
  fx=[('l', 24, 'Boden sitzt'), ('l', 36, 'Waende'), ('p', 48, 'Rahmen', 0), ('l', 64, 'Theke'), ('p', 72, 'Tische', 4), ('p', 77, 'Pflanzen', 7), ('l', 102, 'Tasse aufs Dach'), ('k', 107, 'Licht an'), ('w', 160, 'zur Tuer'), ('W', 262, 'hinausgesogen'), ('t', 303, 'tippen', 16, 3.1), ('k', 359, 'Lupe'), ('a', 508, 'Handy faellt'), ('i', 510, 'Einschlag'), ('l', 536, 'Inventar faellt zurueck'), ('W', 562, 'erste Figur'), ('w', 588, 'zweite Figur'), ('W', 640, 'Schwarm'), ('w', 720, 'Schwarm kreist'), ('a', 806, 'Sog ins Cafe'), ('W', 820, 'alle fliegen heraus'), ('g', 876, 'foav steht'), ('l', 950, 'Nachzuegler sitzt'), ('p', 962, 'Blinzeln', 0)])
FILM['v-neben'] = dict(ton='F-Dur, hell', inst=spieluhr, oct=0,
  mus=[(0, 'F', 3), (60, 'C', 3), (120, 'd', 2), (190, 'b', 2), (262, 'F', 3), (320, 'C', 2), (366, 'd', 0), (420, 'd', -1), (480, 'F', 3), (540, 'd', 0), (590, 'F', 3), (650, 'C', 3), (710, 'b', 3), (764, 'F', 2), (824, 'b', 1), (893, 'F', 1)],
  fx=[('W', 0, 'Schwarm zieht vorbei'), ('w', 146, 'Flug zur Tasse'), ('w', 194, 'hinueber zum Nachbarn'), ('a', 264, 'Handy steigt auf'), ('l', 272, 'Handy steht'), ('w', 352, 'Schwenk zu dir'), ('k', 424, 'Licht geht aus'), ('a', 478, 'Handy faellt'), ('i', 480, 'Einschlag'), ('l', 506, 'Inventar faellt zurueck'), ('p', 490, 'alle drehen sich um', 4), ('W', 560, 'Schwarm kommt zu dir'), ('w', 618, 'an der Kamera vorbei'), ('a', 758, 'Sog ins Cafe'), ('W', 768, 'alle fliegen heraus'), ('g', 828, 'foav steht'), ('l', 902, 'Nachzuegler sitzt'), ('p', 914, 'Blinzeln', 0)])
FILM['v-web'] = dict(ton='F-Dur, treibend', inst=spieluhr, oct=0,
  mus=[(0, 'F', 2), (60, 'C', 3), (112, 'd', 3), (204, 'b', 1), (262, 'b', 3), (332, 'F', 3), (440, 'd', 3), (556, 'C', 3), (656, 'b', 2), (752, 'F', 3), (812, 'd', 2), (884, 'd', 3), (930, 'b', 0), (994, 'C', 1), (1046, 'F', 1), (1098, 'b', 1), (1122, 'F', 1)],
  fx=[('l', 10, 'bauen'), ('l', 34, 'Websites'), ('W', 104, 'Flug durch die Schrift'), ('l', 118, 'Seite baut sich zusammen'), ('k', 166, 'Klick Strauss'), ('w', 200, 'Bluete fliegt durchs Bild'), ('w', 262, 'Bild wird Website'), ('k', 294, 'Klick Zimmer finden'), ('p', 300, 'Karten springen heraus', 2), ('w', 330, 'Seite dreht sich um'), ('k', 364, 'Klick Sofa'), ('p', 369, 'Karte Sofa', 2), ('k', 393, 'Klick Sessel'), ('w', 402, 'Karte dreht'),
   ('k', 440, 'Licht an'), ('k', 448, 'Licht flackert'), ('w', 460, 'Schrift fliegt ein'), ('k', 500, 'Klick 15:30'), ('k', 518, 'Klick buchen'), ('p', 521, 'Termin steht', 2), ('W', 550, 'Licht aus, alles fliegt weg'), ('k', 590, 'Klick weiter'), ('w', 598, 'Karussell dreht'), ('k', 622, 'Klick weiter'), ('p', 629, 'Macaron springt heraus', 4), ('w', 662, 'Flug ueber die Karte'), ('w', 734, 'Seite richtet sich auf'), ('w', 768, 'Lamellen klappen um'), ('k', 794, 'Regler fassen'), ('a', 800, 'Tag wird Nacht'),
   ('W', 904, 'Wand geht auf'), ('s', 931, 'Und fuer dich?'), ('W', 1016, 'Flug ins leere Fenster'), ('t', 1049, 'Dein Name tippen', 10, 3.6, -1), ('w', 1110, 'Seite wird gross'), ('l', 1126, 'Logo')])
TONIKA['v-web'] = TONIKA['v-neben'] = TONIKA['v-finde'] = TONIKA['v-laden'] = TONIKA['v-einer'] = TONIKA['v-nachts']
# Film "Das ist eine Website." (Fassung 4): dunkler Anfang, Licht fuer Licht, ab der Enthuellung treibend
FILM['v-welt'] = dict(ton='F-Dur, treibend', inst=spieluhr, oct=0,
  mus=[(0, 'd', 0), (46, 'd', 1), (120, 'F', 3), (184, 'C', 3), (242, 'd', 3), (300, 'b', 3), (346, 'C', 3), (396, 'F', 1), (452, 'F', 3), (526, 'C', 2), (556, 'd', 3), (632, 'b', 3), (690, 'F', 3), (760, 'C', 3), (812, 'd', 1), (852, 'b', 3), (924, 'C', 3), (966, 'F', 2), (1000, 'b', 2), (1060, 'd', 3), (1106, 'C', 3), (1168, 'b', 0), (1246, 'F', 1)],
  fx=[('l', 10, 'Buchstabe A geht an'), ('l', 22, 'Buchstabe N'), ('l', 34, 'Buchstabe T'), ('i', 46, 'Buchstabe E, alles leuchtet'), ('W', 116, 'Welt wird Website'), ('k', 184, 'Klick 15:30'), ('W', 238, 'Stuhl wirbelt, wird Sessel'), ('k', 300, 'Klick Rot'), ('w', 308, 'Rot laeuft durch den Raum'), ('k', 346, 'Klick Blau'), ('w', 354, 'Blau laeuft durch den Raum'),
   ('W', 408, 'Kamera steigt zum Gipfel'), ('w', 466, 'Berg wird Website'), ('k', 526, 'Klick Sauna'), ('w', 549, 'Karte dreht sich'), ('p', 566, 'Bluete geht auf', 0), ('k', 632, 'Klick Strauss'), ('p', 637, 'Blueten springen heraus', 2), ('p', 643, 'noch eine', 4), ('W', 687, 'Bluete wird Macaron'), ('k', 790, 'Klick Schachtel'), ('W', 818, 'Schokolade laeuft herunter'), ('a', 850, 'Glut geht an'), ('w', 885, 'Restaurant wird Website'),
   ('k', 924, 'Klick Tisch'), ('W', 962, 'Seite dreht wie ein Wuerfel'), ('k', 1000, 'Regler fassen'), ('a', 1056, 'Tag wird Nacht'), ('W', 1108, 'Alle Seiten kreisen'), ('l', 1168, 'leeres Fenster steht'), ('s', 1176, 'Und deine?'), ('w', 1247, 'Fenster wird gross'), ('l', 1262, 'Logo')])
TONIKA['v-welt'] = TONIKA['v-web']
# Film "Das ist eine Website." (Fassung 5): echtes MacBook im Studio. Leises Bett, Toene nur bei Kamera, Klicks und Deckel
FILM['v-mac'] = dict(ton='F-Dur, ruhig treibend', inst=spieluhr, oct=0,
  mus=[(0, 'd', 0), (60, 'b', 0), (116, 'F', 2), (176, 'C', 2), (246, 'd', 2), (318, 'b', 2), (384, 'C', 1), (456, 'F', 2), (528, 'C', 2), (556, 'd', 3), (622, 'b', 3), (680, 'F', 2), (722, 'C', 2), (764, 'd', 1), (836, 'b', 1), (870, 'C', 2), (922, 'd', 1), (1004, 'b', 0), (1052, 'C', 0), (1128, 'd', -1), (1174, 'F', 1), (1260, 'F', 0)],
  fx=[('l', 22, 'Leuchtschrift geht an'), ('w', 42, 'Flug um den Stuhl'), ('W', 134, 'Kamera faehrt aus dem Bildschirm'), ('k', 206, 'Klick 15:30'), ('k', 226, 'Klick buchen'), ('W', 256, 'Stuhl dreht, neue Seite'), ('k', 318, 'Klick Rot'), ('w', 326, 'Rot laeuft durch den Raum'), ('W', 386, 'Kamera taucht ein'), ('l', 412, 'Oben'), ('w', 480, 'Kamera kommt heraus'), ('k', 528, 'Klick Zimmer finden'), ('w', 566, 'Blumenladen'), ('k', 622, 'Klick Strauss'), ('p', 626, 'Blueten springen heraus', 2), ('p', 633, 'noch eine', 4),
   ('w', 664, 'Patisserie'), ('p', 686, 'Macaron', 0), ('p', 694, 'Macaron', 4), ('k', 722, 'Klick Schachtel'), ('w', 775, 'Restaurant, Licht wird warm'), ('k', 836, 'Klick Tisch'), ('w', 881, 'Architekt'), ('k', 922, 'Regler fassen'), ('a', 1002, 'Tag wird Nacht'), ('w', 1040, 'leere Seite'), ('t', 1054, 'Und deine?', 10, 3.4, -1), ('w', 1142, 'Deckel faellt'), ('i', 1153, 'Deckel zu'), ('l', 1188, 'Logo')])
TONIKA['v-mac'] = TONIKA['v-web']
TONIKA['v-haus'] = TONIKA['v-nachts']
GEF = {'zeig2': 0, 'feed2': -3, 'such3': 2, 'laden2': -8, 'regler2': -2, 'nachts': 0, 'nfc': -7, 'v-foav': 0, 'v-hotel': -3, 'v-suche': 2, 'v-cup': -8, 'v-rend': -2, 'v-nachts': 0, 'v-punkt': 0, 'v-haus': 0, 'v-finde': 0, 'v-einer': 0, 'v-neben': 0, 'v-web': 0, 'v-welt': 0, 'v-mac': 0, 'v-laden': 0, 'v-nfc': -7}
AK = {'d': [50, 57, 62, 65], 'F': [53, 57, 60, 65], 'C': [48, 55, 60, 64], 'b': [46, 53, 58, 62], 'g': [43, 50, 58, 62], 'Eb': [51, 55, 58, 63], 'D': [50, 57, 62, 66], 'A': [45, 52, 57, 61], 'G': [43, 50, 59, 62], 'H': [47, 54, 59, 62], 'e': [52, 55, 59, 64],
 'f': [42, 49, 57, 61], 'Dd': [50, 54, 57, 62], 'Aa': [45, 52, 57, 61], 'E': [40, 52, 56, 59], 'c': [48, 55, 60, 63], 'As': [44, 51, 60, 63], 'B': [46, 53, 58, 62], 'Es': [51, 55, 58, 63], 'f_': [41, 53, 56, 60]}
LAUT = {'w': .23, 'W': .22, 'l': .26, 'p': .22, 'k': .32, 't': .25, 'a': .18, 'g': .32, 's': .26, 'i': .42}

def ausgleich(m, y, a, g):  # jeder Ton liegt 6 bis 11 dB über der Musik an dieser Stelle (250 Hz bis 8 kHz); in der Stille zählt der Durchschnitt des Films, sonst verschwinden dort die Klicks
    f = np.fft.rfftfreq(2048, 1 / SR); b = (f > 250) & (f < 8000); w = np.hanning(2048)
    en = lambda x: (lambda x: 10 * np.log10((np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, 2048)[::512] * w, axis=1)) ** 2)[:, b].sum(1) + 1e-9))(np.pad(x, (0, max(0, 2048 - len(x)))))
    i = int(a / FPS * SR); mu = m.musik.mean(1); d = en(y * g).max() - max(np.median(en(mu[max(0, i - SR // 2):i + SR // 2])), np.median(en(mu)) - 20); return 10 ** ((np.clip(d, 6, 11) - d) / 20)

def bau(name, js, bild, ziel):
    F = FILM[name]; E, nt = regie(js); d = bewegung(bild); E = len(d); m = Stueck(E); I = F['inst']
    M = sorted((nt(t), a, k) for t, a, k in F['mus']); M[0] = (0, *M[0][1:]); M.append((E, M[-1][1], 0))
    for (x, a, k), (y, _, _) in zip(M, M[1:]):  # Bett: Akkord sitzt auf dem Szenenwechsel, Achtel teilen die Szene glatt
        if k < 0: continue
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
        elif art == 't': y = tippen_([(nt(t + q * r[1]) - nt(t)) for q in range(r[0])]); y = hoch(y, r[2]) if len(r) > 2 else y; a = b
        elif art == 'g': y = hoch(gefunden(), GEF[name]); a = b
        elif art == 's': y = hoch(puls(), (TONIKA[name] - 7 + 6) % 12 - 6); a = b
        elif art == 'i': y = einschlag(TONIKA[name]); a = b
        elif art == 'a': y = anlauf(.9); a = b - len(y) / SR * FPS
        a = max(0, a); mono = y if y.ndim == 1 else y.mean(1); sf.write(f'{o}/{i}.wav', mono / np.abs(mono).max() * .5, SR); g *= ausgleich(m, mono, a, g); m.fx(y, a, g, raum=.12); L.append({'name': f'{art}: {was}', 'bild': int(round(a)), 'datei': f'{o}/{i}.wav'})
    if 'regen' in F: r0, r1 = F['regen']; y = regen(r1 - r0); q = len(y); h = np.minimum(1, np.minimum(np.arange(q) / SR * 2, np.arange(q)[::-1] / SR)); m.fx(y * h, r0, .045, raum=0)
    n = os.path.splitext(os.path.basename(ziel))[0]; json.dump({'musik': f'{o}/musik.wav', 'bpm': 120, 'tonart': F['ton'], 'effekte': L}, open(f'out/ton/{n}.json', 'w'), ensure_ascii=False, indent=1)
    y = runde(m.fertig()); wav = f'out/ton/{n}.wav'
    for grenze in (-1.5, -2.2, -2.9, -3.6):
        lauter(y, wav, spitze=grenze); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', bild, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', ziel], check=True)
        if spitze(ziel) <= -1: break
    print(name, len(L), 'Töne', E, 'Bilder')
if __name__ == '__main__': bau(*sys.argv[1:5])
