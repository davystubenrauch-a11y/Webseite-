"""Farbkorrektur der Wohnungsfotos für das Rendering-Reel: eingerichtet hell und satt, leer kühl. Nur Licht und Farbe, nichts am Raum.
Aufruf: python3 scripts/farblicht.py  (danach Schirm-Inserat neu rendern, siehe CLAUDE.md)"""
import cv2, numpy as np
def grade(src, dst, warm):
    im = cv2.imread(src).astype(np.float32) / 255
    h, w = im.shape[:2]
    if warm:
        im = im ** 0.74
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); xx /= w; yy /= h
        lampe = np.exp(-(((xx - .16) / .15) ** 2 + ((yy - .49) / .07) ** 2))
        im = im * np.array([1.0, 1.0, 1.005])
        L = 0.2 * lampe[..., None] * np.array([.3, .62, 1.0])
        im = 1 - (1 - np.clip(im, 0, 1)) * (1 - L); sat = 1.5
    else:
        im = im ** 0.9 * np.array([1.05, 1.0, .95]); sat = 0.85
    im = np.clip(im, 0, 1); gr = (im @ np.array([.114, .587, .299]))[..., None]
    mx = im.max(-1, keepdims=True); farbig = np.clip((mx - im.min(-1, keepdims=True)) / (mx + 1e-4) * 2.4, 0, 1)
    k = 1 + (sat - 1) * farbig if warm else sat   # Wände bleiben weiß, Holz, Leder und Pflanze werden satt
    if warm: k = k * (0.45 + 0.55 * farbig)
    im = np.clip(gr + (im - gr) * k, 0, 1)
    im = im * 0.6 + 0.4 * (im * im * (3 - 2 * im))
    cv2.imwrite(dst, np.clip(im * 255, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
P = 'public/photos/'
grade(P + 'wohnung-nachher.png', P + 'wohnung-nachher-licht.jpg', True)
grade(P + 'wohnung-vorher.png', P + 'wohnung-vorher-licht.jpg', False)
r = cv2.imread(P + 'wohnung-nachher-licht.jpg'); k = cv2.imread(P + 'ring/wohnung.jpg').shape
cv2.imwrite(P + 'ring/wohnung.jpg', cv2.resize(r, (k[1], k[0]), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])
