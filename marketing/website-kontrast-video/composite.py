"""Setzt die Villa-Scogliera-Seite perspektivisch in die Geräte-Plates ein (MacBook, iPhone in der Hand).

Aufruf: python3 composite.py            → public/clips/mac_villa.mp4, public/clips/hand_villa.mp4 (60 Bilder/s)
        python3 composite.py test <dir> → je ein Prüfbild
Quelle der Bildschirme: ganzseitige Bildschirmfotos der FOAV-Beispielseite (public/media/ref-villa-desk.webp, ref-villa-mob.webp),
die im Display gescrollt werden. Die Plates sind Higgsfield-Startbilder mit schwarzem Bildschirm; die Spiegelung im Glas
bleibt erhalten (Screen-Überblendung). Ecken der Displays: src/quads.json (aus den Plates vermessen)."""
import json, os, subprocess, sys
import cv2, numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(os.path.join(here, '../..'))
Q = json.load(open(os.path.join(here, 'src/quads.json')))
os.makedirs(os.path.join(here, 'public/clips'), exist_ok=True)
ease = lambda t: t * t * (3 - 2 * t)
seg = lambda f, a, b: float(np.clip((f - a) / (b - a), 0, 1))

def level(img, target):
    """Hintergrund der Plate exakt auf die Flächenfarbe des Videos bringen."""
    im = img.astype(np.float32)
    d = np.abs(im - 250).max(axis=2); m = np.clip((d - 3) / 9, 0, 1)[..., None]
    t = np.array(target, np.float32)
    return im * m * (t / 250.0) + t * (1 - m)

def rrect(tw, th, radius):
    mask = np.zeros((th * 2, tw * 2), np.uint8); r = int(radius * tw * 2)
    cv2.rectangle(mask, (r, 0), (tw * 2 - r, th * 2), 255, -1); cv2.rectangle(mask, (0, r), (tw * 2, th * 2 - r), 255, -1)
    for cx, cy in ((r, r), (tw * 2 - r, r), (r, th * 2 - r), (tw * 2 - r, th * 2 - r)): cv2.circle(mask, (cx, cy), r, 255, -1, cv2.LINE_AA)
    return cv2.resize(mask, (tw, th), interpolation=cv2.INTER_AREA)

def run(name, plate, quad, page, win, scroll, n, crop, out_w, radius, refl, keep=None, bar=0, bright=0.96, test=None):
    """page: ganzseitiges Bildschirmfoto (RGB), win: (Breite, Höhe) des Fensters in Seitenpixeln, scroll(f) → y in Seitenpixeln."""
    H0, W0 = plate.shape[:2]; q = np.array(quad, np.float32)
    tw = int(max(np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[2] - q[3])) * 1.15); th = int(tw * win[1] / win[0])
    M = cv2.getPerspectiveTransform(np.array([[0, 0], [tw, 0], [tw, th], [0, th]], np.float32), q)
    a = cv2.warpPerspective(rrect(tw, th, radius), M, (W0, H0), flags=cv2.INTER_LINEAR).astype(np.float32)[..., None] / 255
    if keep is not None: a = a * (1 - keep[..., None])                      # Finger und Notch bleiben vorn
    x0, y0, x1, y1 = crop; ow = out_w // 2 * 2; oh = int((y1 - y0) * ow / (x1 - x0)) // 2 * 2
    glass = plate / 255.0
    def frame(f):
        y = scroll(f); yi = int(np.floor(y)); fy = y - yi
        w0 = page[yi:yi + win[1] - bar + 1, :win[0]].astype(np.float32)
        w1 = w0[:-1] * (1 - fy) + w0[1:] * fy                                 # Scrollen in Bruchteilen eines Pixels, kein Ruckeln
        if bar:                                                               # Statusleiste über der Seite (Farbe des Seitenanfangs, wie in Safari)
            top = np.broadcast_to(w1[:24].mean(axis=(0, 1)), (bar, win[0], 3)); w1 = np.concatenate([top, w1], axis=0)
        fr = cv2.resize(w1, (tw, th), interpolation=cv2.INTER_AREA)
        w = cv2.warpPerspective(fr, M, (W0, H0), flags=cv2.INTER_LINEAR) / 255 * bright
        scr = 1 - (1 - w) * (1 - glass * refl)                                # Website + Spiegelung des Glases
        comp = plate * (1 - a) + scr * 255 * a
        return np.clip(cv2.resize(comp[y0:y1, x0:x1], (ow, oh), interpolation=cv2.INTER_AREA), 0, 255).astype(np.uint8)
    if test:
        for f in (0, n - 1): Image.fromarray(frame(f)).save(os.path.join(test, f'{name}_{f:03d}.jpg'), quality=92)
        return
    out = os.path.join(here, 'public/clips', name + '.mp4')
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{ow}x{oh}', '-r', '60', '-i', '-',
                           '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-g', '12', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for f in range(n): ff.stdin.write(frame(f).tobytes())
    ff.stdin.close(); ff.wait(); print(name, ow, oh, n)

test = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == 'test' else None
load = lambda p: np.asarray(Image.open(p).convert('RGB'))

# ---- MacBook (Startbild B), Fläche Studio-White. Szene 4,2–8,5 s = 258 Bilder: Hero steht, dann ruhiges Scrollen ----
mac = level(load(os.path.join(here, 'public/macbook.jpg')), (250, 250, 250))
desk = load(os.path.join(repo, 'public/media/ref-villa-desk.webp'))                 # 1600 × 4782
run('mac_villa', mac, Q['mac']['screen'], desk, (1600, 1000), lambda f: 300 * ease(seg(f, 96, 250)), 258,
    (330, 340, 1950, 1740), 1360, 0.012, 0.75, test=test)

# ---- iPhone in der Hand (Startbild F), ganzes Bild. Szene 8,5–11,5 s = 180 Bilder: zwei Wischer nach unten ----
hand = load(os.path.join(here, 'public/hand.jpg')).astype(np.float32)             # 1536 × 2752
r, g, b = hand[..., 0], hand[..., 1], hand[..., 2]
skin = ((r - b > 26) & (hand.mean(axis=2) > 60)).astype(np.uint8) * 255
skin = cv2.GaussianBlur(cv2.dilate(skin, np.ones((5, 5), np.uint8)), (0, 0), 1.6).astype(np.float32) / 255
notch = np.zeros(hand.shape[:2], np.uint8); nx0, ny0, nx1, ny1, nr = Q['hand']['notch']
cv2.rectangle(notch, (nx0, ny0 - 40), (nx1, ny1 - nr), 255, -1); cv2.rectangle(notch, (nx0 + nr, ny0), (nx1 - nr, ny1), 255, -1)
for cx in (nx0 + nr, nx1 - nr): cv2.circle(notch, (cx, ny1 - nr), nr, 255, -1, cv2.LINE_AA)
notch = cv2.GaussianBlur(notch, (0, 0), 1.2).astype(np.float32) / 255
mob = load(os.path.join(repo, 'public/media/ref-villa-mob.webp'))                  # 780 × 10493
def swipe(f):                                                                     # Wischer 1: 0 → 1180, Wischer 2: → 2760 (Daumen-Tempo, läuft aus)
    out = lambda t: 1 - (1 - t) ** 3
    return 1180 * out(seg(f, 26, 84)) + 1580 * out(seg(f, 98, 168))
run('hand_villa', hand, Q['hand']['screen'], mob, (780, 1700), swipe, 180,
    (0, 0, 1536, 2752), 1080, 0.10, 0.28, keep=np.maximum(skin, notch), bar=86, test=test)
