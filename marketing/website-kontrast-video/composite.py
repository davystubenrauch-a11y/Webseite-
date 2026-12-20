"""Setzt die echten Bildschirmaufnahmen perspektivisch in die Geräte-Plates ein (MacBook, iPhone).

Aufruf: python3 composite.py <ordner-mit-aufnahmen>   (Unterordner load/, desk/, mob/ aus capture.cjs)
Ergebnis: public/clips/*.mp4 (60 Bilder/s). Die Plates sind Higgsfield-Startbilder mit schwarzem Bildschirm;
die Spiegelung im Glas bleibt erhalten (Screen-Überblendung), die Website sitzt per Homographie im Display.
Ecken der Displays: src/quads.json (aus den Plates vermessen)."""
import json, os, subprocess, sys
import cv2, numpy as np
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__)); cap = sys.argv[1]
Q = json.load(open(os.path.join(here, 'src/quads.json')))
os.makedirs(os.path.join(here, 'public/clips'), exist_ok=True)

def level(img, target):
    """Hintergrund der Plate exakt auf die Flächenfarbe des Videos bringen."""
    im = img.astype(np.float32)
    d = np.abs(im - 250).max(axis=2); m = np.clip((d - 3) / 9, 0, 1)[..., None]
    t = np.array(target, np.float32)
    return im * m * (t / 250.0) + t * (1 - m)

def run(name, plate_file, quad, frames, crop, scale, target, radius, refl, bright=0.95):
    plate = level(np.asarray(Image.open(os.path.join(here, plate_file)).convert('RGB')), target)
    H0, W0 = plate.shape[:2]
    first = cv2.cvtColor(cv2.imread(frames[0]), cv2.COLOR_BGR2RGB); sh, sw = first.shape[:2]
    # Quelle vorher auf etwa Zielgröße verkleinern (saubere Verkleinerung), dann perspektivisch einsetzen
    q = np.array(quad, np.float32); tw = int(max(np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[2] - q[3]))); th = int(tw * sh / sw)
    src = np.array([[0, 0], [tw, 0], [tw, th], [0, th]], np.float32); M = cv2.getPerspectiveTransform(src, q)
    mask = np.zeros((th * 2, tw * 2), np.uint8); r = int(radius * tw * 2)
    cv2.rectangle(mask, (r, 0), (tw * 2 - r, th * 2), 255, -1); cv2.rectangle(mask, (0, r), (tw * 2, th * 2 - r), 255, -1)
    for cx, cy in ((r, r), (tw * 2 - r, r), (r, th * 2 - r), (tw * 2 - r, th * 2 - r)): cv2.circle(mask, (cx, cy), r, 255, -1, cv2.LINE_AA)
    mask = cv2.resize(mask, (tw, th), interpolation=cv2.INTER_AREA)
    a = cv2.warpPerspective(mask, M, (W0, H0), flags=cv2.INTER_LINEAR).astype(np.float32)[..., None] / 255
    x0, y0, x1, y1 = crop; ow, oh = int((x1 - x0) * scale) // 2 * 2, int((y1 - y0) * scale) // 2 * 2
    glass = plate / 255.0
    out = os.path.join(here, 'public/clips', name + '.mp4')
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{ow}x{oh}', '-r', '60', '-i', '-',
                           '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-g', '12', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for f in frames:
        fr = cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2RGB)
        fr = cv2.resize(fr, (tw, th), interpolation=cv2.INTER_AREA)
        w = cv2.warpPerspective(fr, M, (W0, H0), flags=cv2.INTER_LINEAR).astype(np.float32) / 255 * bright
        scr = 1 - (1 - w) * (1 - glass * refl)           # Website + Spiegelung des Glases
        comp = plate * (1 - a) + scr * 255 * a
        c = cv2.resize(comp[y0:y1, x0:x1], (ow, oh), interpolation=cv2.INTER_AREA)
        ff.stdin.write(np.clip(c, 0, 255).astype(np.uint8).tobytes())
    ff.stdin.close(); ff.wait(); print(name, ow, oh, len(frames))

fr = lambda d, a, b: [os.path.join(cap, d, f'{i:04d}.jpg') for i in range(a, b)]
STUDIO, SURFACE = (250, 250, 250), (243, 243, 245)
mac, ph = Q['mac']['screen'], Q['iphone']['screen']
MAC_CROP, PH_CROP = (330, 340, 1950, 1740), (330, 440, 1480, 2180)
run('mac_reveal', 'public/macbook.jpg', mac, fr('desk', 0, 222), MAC_CROP, 0.70, STUDIO, 0.012, 0.75)
run('mac_load', 'public/macbook.jpg', mac, fr('load', 52, 132), MAC_CROP, 0.70, SURFACE, 0.012, 0.75)
run('iphone_scroll', 'public/iphone.jpg', ph, fr('mob', 0, 80), PH_CROP, 0.80, SURFACE, 0.095, 0.3)
# Cut 1: die Aufnahme selbst, ohne Gerät
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '60', '-start_number', '222', '-i', os.path.join(cap, 'desk', '%04d.jpg'), '-frames:v', '80',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-g', '12', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', os.path.join(here, 'public/clips/desk_scroll.mp4')], check=True)
