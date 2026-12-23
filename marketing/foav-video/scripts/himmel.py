"""Stellt das Haus vom Himmel frei (Schrift und Sonne stehen später dahinter) und legt die Himmelsfarben ab.
Aufruf: python scripts/himmel.py  → public/photos/haus/{hoch,quer}-{tag,abend,nacht}.webp (Haus ohne Himmel) und himmel.json"""
import json
import numpy as np
from PIL import Image, ImageFilter
Q, Z = 'public/photos/neubau/', 'public/photos/haus/'
def lade(n): return np.asarray(Image.open(Q + n).convert('RGB')).astype(np.float32) / 255
def himmel(b):
    """Himmel = von oben zusammenhängend und nah an der weichen Himmelsfarbe der Zeile."""
    h, w, _ = b.shape; grenze = int(h * .36); oben = b[:grenze]
    zeile = np.median(oben[:max(8, h // 90)], axis=(0, 1)); m = np.zeros((h, w), bool); ref = np.tile(zeile, (w, 1)).astype(np.float32); offen = np.ones(w, bool)
    k = np.ones(41, np.float32) / 41
    for y in range(grenze):
        d = np.abs(b[y] - ref).max(1); ok = d < .085; m[y] = ok
        ref[ok] = ref[ok] * .8 + b[y][ok] * .2
        g = np.stack([np.convolve(np.pad(np.where(ok, ref[:, c], np.median(ref[ok, c]) if ok.any() else zeile[c]), 20, mode='edge'), k, 'valid') for c in range(3)], 1); ref = ref * .7 + g * .3
    return m
def weich(x, r): return np.asarray(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
from PIL import ImageDraw
def zusammen(m, r=2):
    """Nur Himmel, der mit dem oberen Rand (oder den Seiten oben) verbunden ist; kleine Löcher zwischen Blättern bleiben."""
    im = Image.fromarray(m.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(2 * r + 1)).convert('L'); h, w = m.shape
    rand = [(x, 1) for x in range(2, w - 2, 40)] + [(w - 2, y) for y in range(2, int(h * .26), 12)]
    for s in rand:
        if im.getpixel(s) == 255: ImageDraw.floodfill(im, s, 128)
    return m & (np.asarray(im) == 128)
out = {}
for art, namen in {'hoch': ['hoch-tag', 'hoch-abend', 'hoch-nacht'], 'quer': ['tag', 'abend', 'nacht']}.items():
    bilder = [lade(n + '.jpg') for n in namen]; m = zusammen(himmel(bilder[2]))
    a = np.clip((1 - weich(m.astype(np.float32), 1.1) - .3) / .5, 0, 1); h = m.shape[0]; fertig = {}
    if art == 'quer': a[:int(h * .055), :90] = 0; a[246:560, 306:1578] = 1; a[120:146, 1262:1514] = 0  # Wand ist nie Himmel, Glasgeländer weg
    for n, b in zip(['tag', 'abend', 'nacht'], bilder):
        ref = np.median(b[int(h * .06):int(h * .075)][m[int(h * .06):int(h * .075)]], axis=0)
        kante = (weich((a < .5).astype(np.float32), 7) > .02) & (a > 0)
        # Reste von Himmelsfarbe am Rand (Blätter, Dachkante): dort Helligkeit und Blau zum Dunkleren ziehen
        nah = np.clip(1 - np.abs(b - ref).max(2) / .3, 0, 1) * kante
        e = b * (1 - nah[..., None] * .55)
        fertig[n] = e; out[f'{art}-{n}'] = [[float(v) for v in np.median(b[y:y + 12][m[y:y + 12]], axis=0)] for y in (4, int(h * .08))]
    # Haus im Dunkeln, bevor drinnen das Licht angeht: Tagbild ohne Sonne, blau
    g = fertig['tag'].mean(2, keepdims=True); d = (fertig['tag'] * .45 + g * .55) ** 1.25 * np.array([.17, .25, .43], np.float32); fertig['dunkel'] = d
    for n, b in fertig.items(): Image.fromarray((np.dstack([np.clip(b, 0, 1), a]) * 255).astype(np.uint8), 'RGBA').save(f'{Z}{art}-{n}.webp', quality=93, method=4)
json.dump(out, open(Z + 'himmel.json', 'w')); print(out)
