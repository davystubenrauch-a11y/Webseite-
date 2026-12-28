"""Druck auf die gerechneten Platten (studio/posen.py platte-weiss|platte-schwarz): python3 scripts/platte_druck.py <Ordner weiss> <Ordner schwarz>
Dazu drei weitere erfundene Logos (studio/druck/l-*.png, jede zweite Stellung, 640 px) und das Handy (dritter Ordner) mit den Bildschirmen s-aus / s-an.
Ergebnis: public/photos/platte-dreh/{w,s}NN.webp, freigestellt, 900 px. Druck „Morgenduft“ (erfundene Marke) aus photos/nfc-morgenduft.png."""
import cv2, json, os, sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open('public/photos/nfc-morgenduft.png').convert('RGBA')).astype(np.float32); g = a[..., :3].mean(2); hg = cv2.GaussianBlur(cv2.dilate(g, np.ones((61, 61))), (0, 0), 25)
t = np.clip((hg - g - 26) / 60, 0, 1); y, x = np.mgrid[0:1100, 0:1100]; t[np.hypot(x - 550, y - 550) > 440] = 0; t = cv2.resize(t, (1600, 1600), interpolation=cv2.INTER_CUBIC)
os.makedirs('public/photos/platte-dreh', exist_ok=True); LOGO = {'': t}
for n in ('kruste', 'steinwerk', 'altbau'):
    l = 1 - np.asarray(Image.open(f'studio/druck/l-{n}.png').convert('L').resize((1600, 1600))).astype(np.float32) / 255; u = t.copy(); u[:880] = 0; LOGO['-' + n] = np.maximum(l, u)
def druck(b, d, farbe, k):
    licht = b[..., :3].mean(2, keepdims=True) / 255; tinte = np.array(farbe, np.float32) * (np.clip(licht / .8, .35, 1.15) if k == 'w' else 1); glanz = np.clip(licht - .16, 0, 1) * 150 if k == 's' else 0
    b[..., :3] = b[..., :3] * (1 - d * .94) + (tinte + glanz) * d * .94
for o, k in ((sys.argv[1], 'w'), (sys.argv[2], 's')):
    e = json.load(open(f'{o}/ecken.json')); f = 1200 / e['w']
    for i, q in enumerate(e['ecken']):
        p = f'{o}/{i:02d}.webp'
        if not os.path.exists(p): continue
        roh = np.asarray(Image.open(p).convert('RGBA')).astype(np.float32); z = np.array(q, np.float32) * f; da = cv2.contourArea(z) > 9000 and i not in (0, 30)
        for n, l in LOGO.items():
            if n and i % 2 == 0: continue
            b = roh.copy(); g = 640 if n else 900
            if da:
                M = cv2.getPerspectiveTransform(np.array([[0, 0], [1600, 0], [1600, 1600], [0, 1600]], np.float32), z); d = np.clip(cv2.warpPerspective(cv2.GaussianBlur(l, (0, 0), 1.2), M, (1200, 1200), flags=cv2.INTER_AREA), 0, 1)[..., None]
                druck(b, d, ((58, 34, 18) if k == 'w' else (236, 222, 200)) if not n else ((24, 24, 26) if k == 'w' else (244, 243, 240)), k)
            Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).resize((g, g), Image.LANCZOS).save(f'public/photos/platte-dreh/{k}{i:02d}{n}.webp', quality=88)
if len(sys.argv) > 3:
    o = sys.argv[3]; e = json.load(open(f'{o}/ecken.json')); i = 18; h = np.asarray(Image.open(f'{o}/{i:02d}.webp').convert('RGBA')).astype(np.float32); z = np.array(e['ecken'][i], np.float32)
    form = np.zeros((2170, 1000), np.float32); cv2.rectangle(form, (0, 150), (1000, 2020), 1, -1); cv2.rectangle(form, (150, 0), (850, 2170), 1, -1); [cv2.circle(form, c, 150, 1, -1) for c in ((150, 150), (850, 150), (150, 2020), (850, 2020))]
    M = cv2.getPerspectiveTransform(np.array([[0, 0], [1000, 0], [1000, 2170], [0, 2170]], np.float32), z); m = cv2.warpPerspective(form, M, (1080, 1920), flags=cv2.INTER_AREA)[..., None]
    for n in ('schwarz', 'aus', 'an'):
        b = h.copy()
        if n != 'schwarz':
            s = np.asarray(Image.open(f'studio/druck/s-{n}.png').convert('RGB').resize((1000, 2170))).astype(np.float32).copy(); cv2.circle(s, (500, 92), 26, (8, 8, 10), -1, cv2.LINE_AA)
            b[..., :3] = np.maximum(b[..., :3] * (1 - m), 0) + (cv2.warpPerspective(s, M, (1080, 1920), flags=cv2.INTER_AREA) + b[..., :3] * .35) * m
        Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).save(f'public/photos/platte-dreh/handy-{n}.webp', quality=90)
