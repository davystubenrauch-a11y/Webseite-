"""Zerlegt ein gerade aufgenommenes Raumfoto in fünf entzerrte Flächen (Rückwand, Boden, Decke, zwei Seitenwände).
Aufruf: python3 scripts/raumfoto.py <foto> <zielordner>. Maße stehen in M und werden als raum.json mitgeschrieben,
damit die 3D-Szene (src/videos/zimmer) dieselbe Kamera benutzt."""
import json, sys, os
import numpy as np
from PIL import Image

# in Bildpunkten eines 1080 x 1920 großen Bildes
M = dict(f=1341.0, vx=542.0, vy=917.0, l=241.0, r=844.0, o=612.0, u=1166.0, breite=3.6, tiefe=4.306, links=86, rechts=998)
PM = 420  # Bildpunkte je Meter
q = M['breite'] / (M['r'] - M['l']); D = M['f'] * q
X0, X1 = (M['l'] - M['vx']) * q, (M['r'] - M['vx']) * q
Y0, Y1 = (M['vy'] - M['u']) * q, (M['vy'] - M['o']) * q   # Boden, Decke (Auge = 0)
Z1 = D - M['tiefe']                                          # vordere Kante

def lies(p):
    b = Image.open(p).convert('RGB'); k = b.width / 1080
    return (np.asarray(b, np.float32) / 255) ** 2.2, k

def probe(a, k, x, y):
    x = np.clip(x * k - .5, 0, a.shape[1] - 1.01); y = np.clip(y * k - .5, 0, a.shape[0] - 1.01)
    i, j = x.astype(int), y.astype(int); u, v = (x - i)[..., None], (y - j)[..., None]
    return (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v

def bild(X, Y, Z): return M['vx'] + M['f'] * X / Z, M['vy'] - M['f'] * Y / Z

def spiegel(Z, grenze):  # was näher als die Grenze liegt, zeigt das Foto nicht: an der Grenze gespiegelt weiterführen
    return np.where(Z < grenze, 2 * grenze - Z, Z)

def raster(a0, a1, b0, b1):
    n, m = int(abs(a1 - a0) * PM), int(abs(b1 - b0) * PM)
    return np.meshgrid(np.linspace(a0, a1, n), np.linspace(b0, b1, m))

def zerlegen(pfad, ziel):
    a, k = lies(pfad); os.makedirs(ziel, exist_ok=True); aus = {}
    X, Y = raster(X0, X1, Y1, Y0); aus['wand'] = probe(a, k, *bild(X, Y, np.full_like(X, D)))
    for name, h in (('boden', Y0), ('decke', Y1)):
        X, Z = raster(X0, X1, D, Z1); x, y = bild(X, np.full_like(X, h), Z)
        zl = np.maximum(M['f'] * -X / (M['vx'] - M['links']), M['f'] * X / (M['rechts'] - M['vx']))  # ab hier verdeckt der Türrahmen
        Zs = spiegel(Z, np.maximum(zl, 0) + .02); s = probe(a, k, *bild(X, np.full_like(X, h), Zs))
        aus[name] = s
    for name, xw, rand in (('links', X0, M['links']), ('rechts', X1, M['rechts'])):
        g = M['f'] * xw / (rand - M['vx']) + .01
        Z, Y = raster(D, Z1, Y1, Y0); aus[name] = probe(a, k, *bild(np.full_like(Z, xw), Y, spiegel(Z, g)))
    for n, b in aus.items(): Image.fromarray((np.clip(b, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)).save(f'{ziel}/{n}.jpg', quality=93)
    json.dump(dict(**M, D=D, X0=X0, X1=X1, Y0=Y0, Y1=Y1, Z1=Z1), open(f'{ziel}/raum.json', 'w'), indent=1)

zerlegen(sys.argv[1], sys.argv[2])
