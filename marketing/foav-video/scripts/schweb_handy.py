"""Das schwebende Handy aus dem Higgsfield-Foto (20.12., 4801973b) freistellen, geraderichten, unseren Bildschirm einsetzen:
python3 scripts/schweb_handy.py <foto.png>  →  public/photos/platte-dreh/schweb-{schwarz,aus}.webp"""
import cv2, sys, numpy as np
from PIL import Image
a = cv2.imread(sys.argv[1]); weich = cv2.GaussianBlur(a, (0, 0), 2).astype(int); ref = np.median(a[200:400, 200:600].reshape(-1, 3), 0)
m = cv2.morphologyEx((np.abs(weich - ref).max(2) > 45).astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7))); h = cv2.convexHull(max(cv2.findContours(m, 0, 2)[0], key=cv2.contourArea)); x, y, w, hh = cv2.boundingRect(h)
x0, y0, W, H = x - 40, y - 40, w + 80, hh + 80; b = a[y0:y0 + H, x0:x0 + W].astype(np.float32)
form = np.zeros((H * 4, W * 4), np.uint8); cv2.fillPoly(form, [((h - [x0, y0]) * 4).astype(np.int32)], 255); form = cv2.erode(form, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (35, 35))); alpha = cv2.resize(form, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
# Anzeige: vier Kanten, je durch zwei gemessene Punkte
K = {'l': ((305, 200), (88, 1161)), 'r': ((820, 300), (600, 1301)), 'o': ((400, 62), (780, 97)), 'u': ((200, 1366), (500, 1441))}
g = {k: np.cross([*p, 1], [*q, 1]) for k, (p, q) in K.items()}; s = lambda p, q: (lambda v: v[:2] / v[2])(np.cross(g[p], g[q]).astype(float)); ecken = np.array([s('l', 'o'), s('r', 'o'), s('r', 'u'), s('l', 'u')], np.float32)
P = cv2.getPerspectiveTransform(np.array([[0, 0], [1000, 0], [1000, 2170], [0, 2170]], np.float32), ecken); r = 165; f = np.zeros((2170, 1000), np.float32); cv2.rectangle(f, (0, r), (1000, 2170 - r), 1, -1); cv2.rectangle(f, (r, 0), (1000 - r, 2170), 1, -1); [cv2.circle(f, c, r, 1, -1) for c in ((r, r), (1000 - r, r), (r, 2170 - r), (1000 - r, 2170 - r))]
G = np.diag([3., 3., 1.]) @ P; gross = lambda q: cv2.resize(cv2.warpPerspective(q, G, (W * 3, H * 3), flags=cv2.INTER_LINEAR), (W, H), interpolation=cv2.INTER_AREA)  # dreifach rechnen, sonst Treppen
an = gross(f)[..., None]; schirm = cv2.cvtColor(np.asarray(Image.open('studio/druck/s-aus.png').convert('RGB').resize((1000, 2170))), cv2.COLOR_RGB2BGR).copy(); cv2.rectangle(schirm, (430, 62), (570, 62), (8, 6, 6), 44, cv2.LINE_AA)
schirm = gross(cv2.GaussianBlur(schirm, (0, 0), .7)).astype(np.float32); rand = cv2.GaussianBlur(cv2.dilate(an[..., 0], np.ones((25, 25))), (0, 0), 2)[..., None]; hell = b * (1 - rand * .86) * (1 - an) + np.clip(schirm * .93 + np.clip(b - 45, 0, 255) * .22, 0, 255) * an
# Geraderichten auf 9:16, Gerät 88 % der Höhe
Z = (1080, 1920); mitte = ecken.mean(0); achse = (ecken[2] + ecken[3]) / 2 - (ecken[0] + ecken[1]) / 2; dreh = np.arctan2(achse[0], achse[1]); k = 1920 * .88 / (np.linalg.norm(achse) + 60); c, q = np.cos(dreh) * k, np.sin(dreh) * k
R = np.array([[c, -q, 0], [q, c, 0]], np.float32); R[:, 2] = np.array([540, 960]) - R[:, :2] @ mitte
for n, bild in (('schwarz', b), ('aus', hell)):
    v = cv2.warpAffine(np.dstack([bild * alpha[..., None], alpha * 255]), R, Z, flags=cv2.INTER_CUBIC); al = np.clip(v[..., 3:], 0, 255); rgb = np.where(al > 0, v[..., :3] * 255 / np.maximum(al, 1), 0)
    Image.fromarray(np.dstack([np.clip(rgb, 0, 255)[..., ::-1], al]).astype(np.uint8), 'RGBA').save(f'public/photos/platte-dreh/schweb-{n}.webp', quality=92, method=5)
print(np.degrees(dreh), k, ecken.round().tolist())
