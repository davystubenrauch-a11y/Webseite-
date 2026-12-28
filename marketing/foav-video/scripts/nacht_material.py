"""Bilder für die Nacht-Filme: python3 scripts/nacht_material.py <Handfoto.png>
Café im Regen mit und ohne Licht (public/screens/morgenduft/{an,aus}-NN.jpg) und Hand mit hellem Bildschirm (platte-dreh/hand-weiss.jpg)."""
import cv2, sys, numpy as np
D = 'public/screens/morgenduft/'
for i in range(1, 67):
    a = cv2.imread(f'{D}strasse-{i:02d}.jpg').astype(np.float32) / 255; b, g, r = a[..., 0], a[..., 1], a[..., 2]
    if i <= 30: cv2.imwrite(f'{D}an-{i:02d}.jpg', cv2.convertScaleAbs(a * np.array([.92, .78, .82]) * 255), [1, 90])
    if i >= 22:
        # Licht aus: Warmes verliert fast alles, der blaue Himmel bleibt schwach stehen
        warm = np.clip((r - b) * 3.2 + .12, 0, 1); warm = cv2.GaussianBlur(warm, (0, 0), 14); l = a @ np.array([.3, .5, .2], np.float32); l = l * (1 - .86 * warm) * .62
        cv2.imwrite(f'{D}aus-{i:02d}.jpg', cv2.convertScaleAbs(np.stack([l * 1.25 + .035, l * .82 + .012, l * .62 + .008], -1) * 255), [1, 90])
a = cv2.imread(sys.argv[1])[..., :3].astype(np.float32); H, W = a.shape[:2]; k = 1 / .40334; z = np.array([[181.5, 287], [439.5, 290.5], [439, 847.5], [189, 848.5]], np.float32) * k
form = np.zeros((2170, 1000), np.float32); r = 128; cv2.rectangle(form, (0, r), (1000, 2170 - r), 1, -1); cv2.rectangle(form, (r, 0), (1000 - r, 2170), 1, -1); [cv2.circle(form, c, r, 1, -1) for c in ((r, r), (1000 - r, r), (r, 2170 - r), (1000 - r, 2170 - r))]
M = cv2.getPerspectiveTransform(np.array([[0, 0], [1000, 0], [1000, 2170], [0, 2170]], np.float32), z); m = cv2.warpPerspective(form, M, (W, H), flags=cv2.INTER_AREA)
haut = cv2.GaussianBlur(cv2.dilate((a[..., 2] - a[..., 0] > 26).astype(np.float32), np.ones((9, 9))), (0, 0), 1.6); m = (m * (1 - haut))[..., None]
s = np.full((2170, 1000, 3), 250, np.float32); cv2.rectangle(s, (430, 62), (570, 62), (8, 6, 6), 44, cv2.LINE_AA); s = cv2.warpPerspective(s, M, (W, H), flags=cv2.INTER_AREA)
cv2.imwrite('public/photos/platte-dreh/hand-weiss.jpg', cv2.convertScaleAbs(a * (1 - m) + s * m), [1, 93])
