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
