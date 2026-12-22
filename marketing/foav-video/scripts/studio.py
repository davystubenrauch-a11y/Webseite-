"""Zweiter Teil von studio.mjs: schnelle Stellen wählen, Bewegungsunschärfe mischen, Endschliff.
Aufruf nur über studio.mjs (waehlen | mischen <Id>)."""
import glob, json, os, re, subprocess, sys
from multiprocessing import Pool
import cv2, numpy as np
cv2.setNumThreads(1)
was, vid = sys.argv[1:3]; B = f'out/studio/{vid}'
nr = lambda p: int(re.findall(r'(\d+)\.jpe?g$', p)[0])
bilder = {nr(p): p for p in glob.glob(f'{B}/bild/*.jp*g')}; N = len(bilder)
# Harte Schnitte: Das Bild davor darf nicht in den Schnitt hinein verschwimmen.
SCHNITTE = {'FoavWebsite': [320, 360, 400, 480, 560], 'FoavGross': [550, 640, 724], 'MotionWebsite': [1176]}.get(vid, [])
klein = lambda i: cv2.resize(cv2.imread(bilder[i], 0), (270, 480), interpolation=cv2.INTER_AREA).astype(np.int16)

def tempo(i):
    return 0. if i + 1 >= N or i + 1 in SCHNITTE else float((np.abs(klein(i + 1) - klein(i)) > 9).mean())
# sRGB ↔ linear
x = np.arange(256) / 255; LIN = np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4).astype(np.float32)
srgb = lambda y: np.where(y <= .0031308, y * 12.92, 1.055 * np.maximum(y, 1e-9) ** (1 / 2.4) - .055)
yy, xx = np.mgrid[0:1920, 0:1080].astype(np.float32); VIG = (1 - .1 * np.clip((((xx - 540) / 760) ** 2 + ((yy - 960) / 1240) ** 2 - .55), 0, 1))[..., None]

def zug(quellen, teile=5):
    """Mittelwert über die Belichtungszeit. Zwischen zwei Zwischenbildern wird die Bewegung verfolgt und weiter unterteilt, sonst sieht man Stufen."""
    rgb = [cv2.imread(q) for q in quellen]; y = LIN[rgb[0]].copy(); n = 1
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    for a, b in zip(rgb, rgb[1:]):
        g = [cv2.resize(cv2.cvtColor(v, cv2.COLOR_BGR2GRAY), (540, 960), interpolation=cv2.INTER_AREA) for v in (a, b)]
        f = cv2.resize(dis.calc(g[0], g[1], None), (1080, 1920)) * 2
        for k in range(1, teile):
            t = k / teile
            va = cv2.remap(a, xx - t * f[..., 0], yy - t * f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            vb = cv2.remap(b, xx + (1 - t) * f[..., 0], yy + (1 - t) * f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            y += LIN[va] * (1 - t) + LIN[vb] * t; n += 1
        y += LIN[b]; n += 1
    return y / n

def mische(i):
    y = zug([bilder[i]] + ZW.get(i, []))
    # Lichthof: helle Stellen strahlen wie in einer echten Linse leicht über
    k = cv2.resize(y, (270, 480), interpolation=cv2.INTER_AREA); hell = k * np.clip((k.max(2, keepdims=True) - .55) / .45, 0, 1)
    hof = .7 * cv2.GaussianBlur(hell, (0, 0), 5) + .3 * cv2.GaussianBlur(hell, (0, 0), 22)
    y = (y + .06 * cv2.resize(hof, (1080, 1920), interpolation=cv2.INTER_CUBIC) * (1 - np.clip(y, 0, 1))) * VIG
    korn = np.random.default_rng(i).normal(0, 1, (1920, 1080, 1)).astype(np.float32)
    return np.clip(srgb(y) * 255 + korn * 1.5 + .5, 0, 255).astype(np.uint8).tobytes()

if was == 'waehlen':
    with Pool(4) as p: t = np.array(p.map(tempo, range(N), 16))
    an = np.convolve(t > .05, np.ones(3), 'same') > 0
    for s in SCHNITTE:
        if s <= N: an[s - 1] = False
    an[-1] = False; r = []
    for i in np.flatnonzero(an):
        if r and i - r[-1][1] <= 1: r[-1][1] = int(i)
        else: r.append([int(i), int(i)])
    json.dump(r, open(f'{B}/bereiche.json', 'w')); print('schnelle Bilder', int(an.sum()), 'von', N, 'in', len(r), 'Stellen')
else:
    ZW = {}
    for d in glob.glob(f'{B}/z-*'):
        a = int(d.rsplit('-', 1)[1]); fs = sorted(glob.glob(d + '/*.jp*g'), key=nr); n0 = nr(fs[0])
        for f in fs: ZW.setdefault(a + (nr(f) - n0) // 3, []).append(f)
    assert all(len(v) == 3 for v in ZW.values()), 'Zwischenbilder fehlen'
    os.makedirs('out/final', exist_ok=True); ziel = f'out/final/{vid}.mp4'
    q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1080x1920', '-r', '60', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', ziel], stdin=subprocess.PIPE)
    with Pool(3) as p:
        for b in p.imap(mische, range(N), 4): q.stdin.write(b)
    q.stdin.close(); assert q.wait() == 0; print('fertig', ziel, N, 'Bilder,', len(ZW), 'mit Bewegungsunschärfe')
