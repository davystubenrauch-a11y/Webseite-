"""Zeitlupe aus einem Clip: Zwischenbilder aus dichtem Bewegungsfeld (OpenCV DIS), ohne Block-Kanten.
python3 scripts/zeitlupe.py <quelle> <ziel> <start s> <bilder> <tempo>"""
import subprocess, sys
import cv2, numpy as np
src, dst, start, n, tempo = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5])
c = cv2.VideoCapture(src); fps = c.get(5); w, h = int(c.get(3)), int(c.get(4)); F = []
while True:
    ok, f = c.read()
    if not ok: break
    F.append(f)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', '60', '-i', '-', '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', dst], stdin=subprocess.PIPE)
last = None
for k in range(n):
    pos = (start + k * tempo / 60) * fps; i = min(int(pos), len(F) - 2); t = pos - i
    if i != last:
        a, b = F[i], F[i + 1]; ga, gb = cv2.cvtColor(a, 6), cv2.cvtColor(b, 6)
        ab, ba = dis.calc(ga, gb, None), dis.calc(gb, ga, None); last = i
    wa = cv2.remap(a, gx - t * ab[..., 0], gy - t * ab[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    wb = cv2.remap(b, gx - (1 - t) * ba[..., 0], gy - (1 - t) * ba[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    p.stdin.write(cv2.addWeighted(wa, 1 - t, wb, t, 0).tobytes())
p.stdin.close(); p.wait()
