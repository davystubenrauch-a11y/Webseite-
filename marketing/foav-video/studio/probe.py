"""Probebilder: blend/bin/python studio/probe.py <laptop|handy|nah> <ziel.png> <samples> [teilung]"""
import sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import geraete as G
import studio as S
was, ziel, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
B = os.environ['STUDIO_TMP']
geist = f'{B}/geist.ttf'
s = S.grund()
s.cycles.samples = n
s.cycles.adaptive_threshold = .02
s.render.resolution_percentage = int(sys.argv[4]) if len(sys.argv) > 4 else 100
P = G.SPIEL
if was in ('laptop', 'nah'):
    S.hohlkehle((.86, .86, .87, 1))
    l, d = G.laptop(geist, 1.35)
    G.zeige('LaptopSchirm', f'{B}/Laptop-f0650.png')
    l.rotation_euler.z = math.radians(-22)
    d.rotation_euler.x = math.radians(72)
    S.softbox((-1., 3.2, 6.5), (0, .2, 0), 8, 4.5, 11)
    S.softbox((-6.5, -2.5, 3.2), (0, 0, .5), 2.2, 5, 9)
    S.softbox((6.5, 1.5, 2.6), (0, 0, .5), 1.2, 5, 14)
    S.softbox((0, 9, 14), (0, 13, 4), 16, 6, 9)
    S.farblicht((-5, 5, 5), (-4.2, 13, 4.2), P[0], 3800)
    S.farblicht((5, 5, 5), (4.6, 13, 3.6), P[3], 4200)
    S.farblicht((1, 4, 7), (0, 12, .5), P[1], 3000)
    if was == 'laptop':
        S.kamera((.1, -11.6, 4.1), (.12, 0, 1.55), 32, .9, (.2, -.6, .9))
    else:
        S.kamera((-2.5, -3.4, 1.75), (-.2, .1, .42), 30, .55, (-.55, -.1, .13))
else:
    S.hohlkehle((.075, .075, .08, 1), .5)
    h = G.handy(1.2)
    G.zeige('HandySchirm', f'{B}/Handy-f0{"000" if was == "handynah" else "160"}.png')
    h.location = (0, 0, 2.)
    h.rotation_euler = (math.radians(-7), math.radians(-3), math.radians(-27))
    S.softbox((-2.4, .7, 2.4), (0, 0, 2), .8, 4.5, 15, G.lin('#D9F5F0'))
    S.softbox((2.5, .5, 2.2), (0, 0, 2), .8, 4.5, 13, G.lin('#E4ECFF'))
    S.softbox((.4, 1.4, 5.), (0, 0, 2.4), 3, 1.6, 9)
    # Streifenlicht, das sich als weiche Kante schräg im Glas spiegelt
    S.softbox((4.6, -3.4, 4.4), (0, 0, 2.2), 2.2, 6, 3.2, verlauf=.95)
    S.softbox((-4., -4.5, 1.5), (0, 0, 2), 1.4, 4, 1.2)
    S.farblicht((-3, 5, 3), (-3.2, 13, 2.6), P[0], 6500, oeffnung=52)
    S.farblicht((3, 5, 3), (3.4, 13, 1.8), P[1], 8500, oeffnung=52)
    S.farblicht((0, 6, 3), (0, 13, 3), '#C8CCD4', 1500, oeffnung=60)
    if was == 'handynah':
        h.rotation_euler = (math.radians(-38), math.radians(10), math.radians(-38))
        S.kamera((.35, -2.6, 2.5), (.02, 0, 2.3), 24, .5, (.05, -.05, 2.45))
    else:
        S.kamera((0, -6, 2.05), (0, 0, 2.27), 26, .5, (0, -.05, 2.1))
s.render.filepath = ziel
t = time.time()
bpy.ops.render.render(write_still=True)
print('ZEIT', round(time.time() - t, 1))
