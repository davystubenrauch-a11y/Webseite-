"""Weiße Platte frontal weiß statt grau: hebt jede Stellung so, dass die Fläche zwischen 226 und 246 liegt. Einmal nach platte_druck.py laufen lassen."""
import glob, numpy as np
from PIL import Image
for p in sorted(glob.glob('public/photos/platte-dreh/w[0-9]*.webp')):
    a = np.asarray(Image.open(p).convert('RGBA')).astype(np.float32); m = a[..., 3] > 250
    if m.sum() < 500: continue
    med = np.median(a[m][:, :3].mean(1)); ziel = 226 + 20 * np.clip((med - 150) / 100, 0, 1); g = max(1, ziel / med); x = a[..., :3] * g; x = np.where(x > 236, 236 + 19 * (1 - np.exp(-(x - 236) / 19)), x)
    Image.fromarray(np.dstack([x, a[..., 3]]).clip(0, 255).astype(np.uint8), 'RGBA').save(p, quality=90, method=4)
    if p[-8:] in ('/w15.webp', '/w08.webp', '/w22.webp'): print(p, round(med), round(ziel))
