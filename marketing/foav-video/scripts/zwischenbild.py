"""Aus den Blender-Bildern (jedes zweite) die fehlenden ungeraden rechnen: Bewegung zwischen zwei Bildern verfolgen und in der Mitte zusammensetzen.
Aufruf: python3 scripts/zwischenbild.py 484-546 568-660 …  → public/studio/web60/"""
import os, sys
from multiprocessing import Pool
import cv2, numpy as np
cv2.setNumThreads(1); Q, Z = 'public/studio/web', 'public/studio/web60'; os.makedirs(Z, exist_ok=True)
def lies(j):
    # Ein Teil der Aufnahme ist kleiner gerechnet: alles auf eine Größe bringen.
    v = cv2.imread(f'{Q}/{j:04d}.jpg'); return v if v.shape[1] == 864 else cv2.resize(v, (864, 1536), interpolation=cv2.INTER_CUBIC)
def bild(i):
    if i % 2 == 0: cv2.imwrite(f'{Z}/{i:04d}.jpg', lies(i), [1, 95]); return
    a, b = (lies(j) for j in (i - 1, i + 1)); h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    g = [cv2.cvtColor(v, cv2.COLOR_BGR2GRAY) for v in (a, b)]; d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    v, r = d.calc(g[0], g[1], None), d.calc(g[1], g[0], None)
    m = cv2.remap(a, x - .5 * v[..., 0], y - .5 * v[..., 1], cv2.INTER_LINEAR, borderMode=1).astype(np.float32) + cv2.remap(b, x - .5 * r[..., 0], y - .5 * r[..., 1], cv2.INTER_LINEAR, borderMode=1)
    cv2.imwrite(f'{Z}/{i:04d}.jpg', np.clip(m / 2 + .5, 0, 255).astype(np.uint8), [1, 95])
if __name__ == '__main__':
    with Pool(2) as p: p.map(bild, [i for s in sys.argv[1:] for i in range(*[int(v) + k for k, v in enumerate(s.split('-'))])], 4)
