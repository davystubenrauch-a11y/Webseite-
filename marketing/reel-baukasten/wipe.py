# Clean "light wipe" between two real stills: before -> after, aligned, slow push done later by reel2.
import sys, subprocess, numpy as np, cv2
a_p, b_p, out = sys.argv[1], sys.argv[2], sys.argv[3]
W, H, FPS = 1080*2, 1920*2, 30
A = cv2.resize(cv2.imread(a_p), (W, H), interpolation=cv2.INTER_AREA)
B = cv2.resize(cv2.imread(b_p), (W, H), interpolation=cv2.INTER_AREA)
# align B onto A (ECC homography on small grayscale, only if it converges)
s = 0.25
ga = cv2.cvtColor(cv2.resize(A, None, fx=s, fy=s), cv2.COLOR_BGR2GRAY).astype(np.float32)
gb = cv2.cvtColor(cv2.resize(B, None, fx=s, fy=s), cv2.COLOR_BGR2GRAY).astype(np.float32)
M = np.eye(3, dtype=np.float32)
try:
    cc, M = cv2.findTransformECC(ga, gb, M, cv2.MOTION_HOMOGRAPHY, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), None, 5)
    S = np.diag([1/s, 1/s, 1]).astype(np.float32); Mf = np.linalg.inv(S) @ M @ S
    Mf = np.diag([1/s,1/s,1]).astype(np.float32) @ M @ np.diag([s,s,1]).astype(np.float32)
    if cc < 0.7 or abs(M[0,0]-1) > 0.03 or abs(M[1,1]-1) > 0.03: raise cv2.error('implausible alignment')
    B = cv2.warpPerspective(B, Mf, (W, H), flags=cv2.INTER_LINEAR + cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REFLECT)
    print('ecc', round(float(cc), 3), np.round(M, 3).tolist())
except cv2.error as e:
    print('ecc failed, unaligned', e)
cv2.imwrite(out.replace('.mp4', '-after.png'), B)
dur, w0, w1 = 3.6, 0.45, 2.75          # hold, wipe, hold
n = int(dur * FPS)
x = np.arange(W, dtype=np.float32)[None, :, None]
feather = W * 0.035
Af, Bf = A.astype(np.float32), B.astype(np.float32)
p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
for i in range(n):
    t = i / FPS
    u = min(max((t - w0) / (w1 - w0), 0), 1)
    e = u * u * (3 - 2 * u)                       # smoothstep
    edge = -feather * 2 + e * (W + feather * 4)   # moves left -> right, fully off both sides
    m = np.clip((edge - x) / feather + 0.5, 0, 1)  # 1 = after
    f = Af * (1 - m) + Bf * m
    if 0 < u < 1:                                  # thin warm light line at the edge
        d = np.abs(x - edge)
        glow = np.exp(-(d / (W * 0.006)) ** 2) * 0.55 + np.exp(-(d / (W * 0.05)) ** 2) * 0.12
        f = f + glow * np.array([235, 245, 255], np.float32)
    p.stdin.write(np.clip(f, 0, 255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
