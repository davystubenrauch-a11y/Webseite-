"""Unser Bildschirm in das Higgsfield-Foto „Hand mit Handy“ (20.12., bf023835): python3 scripts/hand_schirm.py <foto.png>  →  public/photos/platte-dreh/hand-{aus,an}.jpg"""
import cv2, sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); H, W = a.shape[:2]; k = 1 / .40334
z = np.array([[849.5 - 668, 287], [1107.5 - 668, 290.5], [1107 - 668, 847.5], [857 - 668, 848.5]], np.float32) * k
form = np.zeros((2170, 1000), np.float32); r = 128; cv2.rectangle(form, (0, r), (1000, 2170 - r), 1, -1); cv2.rectangle(form, (r, 0), (1000 - r, 2170), 1, -1); [cv2.circle(form, c, r, 1, -1) for c in ((r, r), (1000 - r, r), (r, 2170 - r), (1000 - r, 2170 - r))]
M = cv2.getPerspectiveTransform(np.array([[0, 0], [1000, 0], [1000, 2170], [0, 2170]], np.float32), z); m = cv2.warpPerspective(form, M, (W, H), flags=cv2.INTER_AREA)
haut = cv2.GaussianBlur(cv2.dilate((a[..., 0] - a[..., 2] > 26).astype(np.float32), np.ones((9, 9))), (0, 0), 1.6); m = (m * (1 - haut))[..., None]; glanz = cv2.GaussianBlur(a, (0, 0), 3)
for n in ('aus', 'an'):
    s = np.asarray(Image.open(f'studio/druck/s-{n}.png').convert('RGB').resize((1000, 2170))).astype(np.float32).copy(); cv2.rectangle(s, (430, 62), (570, 62), (6, 6, 8), 44, cv2.LINE_AA)
    s = cv2.warpPerspective(s, M, (W, H), flags=cv2.INTER_AREA); b = a * (1 - m) + (s * .97 + glanz * .20) * m; Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).save(f'public/photos/platte-dreh/hand-{n}.jpg', quality=93)
print((z / [W, H]).round(4).tolist(), W, H)
