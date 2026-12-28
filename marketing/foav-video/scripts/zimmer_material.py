"""Material für den Film „Zimmer“: Einzelbilder des Clips und die Möbelmaske.
Aufruf: python3 scripts/zimmer_material.py  → public/studio/zimmer/ (nicht im Repo) und public/photos/zimmer/maske.png"""
import os, subprocess
from PIL import Image, ImageDraw, ImageFilter
Z = 'public/studio/zimmer'; os.makedirs(Z, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'public/plates/wohnung-verwandlung-60.mp4', '-q:v', '2', f'{Z}/%03d.jpg'], check=True)
k = 3
def maske(formen):
    b = Image.new('L', (1080 * k, 1920 * k), 0); d = ImageDraw.Draw(b)
    for art, p in formen:
        q = [((x) * k, (y + 850) * k) for x, y in p]
        d.polygon(q, fill=255) if art == 'p' else d.ellipse([*q[0], *q[1]], fill=255)
    return b.resize((1080, 1920), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8))
sofa = maske([('p', [(0, 262), (57, 248), (110, 232), (150, 212), (185, 206), (205, 211), (300, 210), (330, 217), (343, 236), (345, 262), (357, 275), (358, 330), (318, 380), (236, 490), (205, 503), (0, 500)])])
tisch = maske([('e', [(402, 295), (618, 357)]), ('p', [(458, 330), (563, 330), (563, 414), (545, 423), (476, 423), (458, 414)])])
sessel = maske([('p', [(716, 192), (794, 204), (785, 262), (781, 290), (798, 345), (787, 348), (765, 306), (731, 302), (708, 365), (696, 363), (711, 297), (690, 291), (641, 282), (629, 341), (619, 339), (633, 279), (617, 268), (639, 262), (639, 241), (633, 234), (646, 231), (697, 242)])])
board = maske([('p', [(802, 231), (870, 227), (1080, 300), (1080, 432), (933, 431), (931, 476), (919, 476), (916, 428), (829, 347), (827, 374), (817, 373), (816, 332), (802, 303)])])
Image.merge('RGBA', (sofa, tisch, sessel, Image.eval(board, lambda v: v))).save('public/photos/zimmer/maske.png')
Image.merge('RGB', (sofa, tisch, sessel)).save('public/photos/zimmer/maske-a.png'); board.save('public/photos/zimmer/maske-b.png'); os.remove('public/photos/zimmer/maske.png')

# Raum ohne die vier Möbel, aber mit dem Licht des fertigen Bildes: nahtlos in das Schlussbild gerechnet (Poisson), damit an den Kanten nichts aufblitzt.
# Danach Sessel und Sideboard enger schneiden: nur was sich wirklich vom leeren Raum abhebt. Braucht opencv-python-headless.
import cv2, numpy as np
ende, rein = (cv2.imread(f'{Z}/{n:03d}.jpg') for n in (355, 96))
leer = ende.copy()
rein = np.clip(rein.astype(np.float32) * np.array([.97, 1.03, 1.08], np.float32), 0, 255).astype(np.uint8)
for m, rand in ((sofa, 9), (tisch, 15), (sessel, 13), (board, 9)):
    a = (np.asarray(m) > 20).astype(np.uint8) * 255
    a = cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * rand + 1,) * 2)); a[:, :3] = a[:, -3:] = 0
    x, y, w, h = cv2.boundingRect(a); leer = cv2.seamlessClone(rein, leer, a, (x + w // 2, y + h // 2), cv2.NORMAL_CLONE)
cv2.imwrite('public/photos/zimmer/leer.jpg', leer, [cv2.IMWRITE_JPEG_QUALITY, 95])
hell = cv2.GaussianBlur(ende, (0, 0), .7).min(2)   # Wand, Vorhang und Teppich sind hell, das Holz ist dunkel
def eng(m, ab):
    a = ((np.asarray(m.filter(ImageFilter.MaxFilter(5))) > 100) & (hell < ab)).astype(np.uint8) * 255
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); n, l, st, _ = cv2.connectedComponentsWithStats(a)
    for i in range(1, n):
        if st[i, 4] < 150: a[l == i] = 0
    return Image.fromarray(cv2.GaussianBlur(a, (0, 0), .7))
sessel, board = eng(sessel, 112), eng(board, 125)
Image.merge('RGB', (sofa, tisch, sessel)).save('public/photos/zimmer/maske-a.png'); board.save('public/photos/zimmer/maske-b.png')
