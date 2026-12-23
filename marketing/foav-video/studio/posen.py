"""Geräte freigestellt in vielen Stellungen: python studio/posen.py <reihe> <ziel> [strahlen] [größe %] [i,j nur diese]
Je Stellung ein WebP mit Alpha, Bildschirm aus (nur echte Spiegelung), dazu `ecken.json` mit den vier Bildschirm-Ecken in Pixeln.
`src/licht/motor.ts` (`geraet`) setzt den Bildschirm perspektivisch ein und rechnet Stellungen dazwischen."""
import sys, os, math, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from PIL import Image
import geraete as G
import studio as S

reihe, ziel = sys.argv[1:3]
strahlen = int(sys.argv[3]) if len(sys.argv) > 3 else 40
gross = int(sys.argv[4]) if len(sys.argv) > 4 else 100
s = S.grund()
s.cycles.samples, s.cycles.adaptive_threshold = strahlen, .02
s.render.film_transparent = True
s.view_settings.view_transform = 'Standard'
s.render.image_settings.color_mode = 'RGBA'
s.render.resolution_percentage = gross
r = math.radians
mix = lambda a, b, t: a + (b - a) * t
geist = f"{os.environ['STUDIO_TMP']}/geist.ttf"

def licht_handy(z=0, seite=1.):
    S.softbox((-2.6, .9, z + .3), (0, 0, z), .9, 4.6, 15 * seite)
    S.softbox((2.7, .7, z + .2), (0, 0, z), .9, 4.6, 13 * seite)
    S.softbox((.3, 1.2, z + 3.2), (0, 0, z), 3.4, 1.8, 10)
    S.softbox((4.6, -3.4, z + 2.6), (0, 0, z), 2.2, 6, 3.4, verlauf=.95)
    S.softbox((-4.2, -4.4, z + .8), (0, 0, z), 1.5, 4, 1.4)
    S.softbox((0, -5, z - 4), (0, 0, z), 6, 2, .8)

if reihe.startswith('handy'):
    h = G.handy(0)
    licht_handy()
    b, hh = G.HW - .049, G.HH - .049
    lokal = [Vector((x * b / 2, y * hh / 2, G.HT / 2 + .005)) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
    traeger = h.children[0]
    S.kamera((0, -6.2, 0), (0, 0, 0), 15.6, 0)
    if reihe == 'handy-dreh':
        n = 37
        def stelle(i):
            t = i / (n - 1); h.rotation_euler = (r(-4), r(mix(3, -3, t)), r(mix(-54, 54, t)))
    else:  # handy-lieg: liegt flach und schräg, steht auf
        n = 25
        s.render.resolution_x = 1920
        def stelle(i):
            t = i / (n - 1); h.rotation_euler = (r(mix(-62, 0, t)), r(mix(24, 0, t)), r(mix(-22, 0, t)))
elif reihe.startswith('laptop'):
    s.render.resolution_x, s.render.resolution_y = 1920, 1440
    l, d = G.laptop(geist, 0)
    S.softbox((-1., 3.4, 6.5), (0, .2, 0), 8, 4.5, 11)
    S.softbox((-6.5, -2.5, 3.2), (0, 0, .5), 2.2, 5, 9)
    S.softbox((6.5, 1.5, 2.6), (0, 0, .5), 1.2, 5, 14)
    S.softbox((-2.5, -6.5, 3.6), (0, -.6, .1), 5, 2.4, 6)
    y0 = G.LH / 2 + .012 + G.LH / 2 - .038 - G.SH / 2
    lokal = [Vector((x * G.SW / 2, y0 + y * G.SH / 2, .0046)) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
    # Der Deckel liegt mit dem Glas nach unten, wenn er zu ist
    traeger = d
    S.kamera((0, -11.2, 3.1), (0, .1, 1.), 17.5, 0)
    if reihe == 'laptop-auf':
        n = 33
        def stelle(i):
            t = i / (n - 1); d.rotation_euler.x = math.pi - r(mix(1.5, 109, t)); l.rotation_euler.z = r(mix(-30, -14, t))
    else:
        n = 25
        d.rotation_euler.x = math.pi - r(109)
        def stelle(i):
            l.rotation_euler.z = r(mix(-36, 28, i / (n - 1)))
else:  # platte-weiss | platte-schwarz: gleiche Bahn, daraus wird der Druck eingerechnet
    weiss = reihe.endswith('weiss')
    s.render.resolution_x = s.render.resolution_y = 1200
    m = G.material('Platte', (.9, .9, .9, 1) if weiss else (0, 0, 0, 1), 0, .3, Coat_Weight=.55, Coat_Roughness=.12, IOR=1.46)
    p = G.zylinder('Platte', .4, .036, m, (0, 0, 0), 'y', 160, .011)
    traeger = G.leer('Dreh', [p])
    licht_handy(0, .3)
    S.softbox((-1.6, -4.2, 2.6), (0, 0, 0), 2.6, 2.6, 13, verlauf=.9)
    S.softbox((1.8, -5, -.6), (0, 0, 0), 2, 3, 3, verlauf=.9)
    lokal = [Vector((x * .4, -.018, y * .4)) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
    S.kamera((0, -6.2, 0), (0, 0, 0), 8.6, 0)
    n = 31
    def stelle(i):
        t = i / (n - 1); traeger.rotation_euler = (r(-10), 0, r(mix(-90, 90, t)))

os.makedirs(ziel, exist_ok=True)
boden = [Vector((x * G.W / 2, y * G.T / 2, G.H + .022)) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1))] if reihe.startswith('laptop') else []
w, hoch = s.render.resolution_x * gross / 100, s.render.resolution_y * gross / 100
ecken, unten = [], []
for i in range(n):
    stelle(i); bpy.context.view_layer.update()
    e = [world_to_camera_view(s, s.camera, traeger.matrix_world @ q) for q in lokal]
    ecken.append([[round(q.x * w, 2), round((1 - q.y) * hoch, 2)] for q in e])
    if boden:
        unten.append([[round(q.x * w, 2), round((1 - q.y) * hoch, 2)] for q in (world_to_camera_view(s, s.camera, l.matrix_world @ v) for v in boden)])
json.dump({'w': w, 'h': hoch, 'ecken': ecken, 'boden': unten}, open(f'{ziel}/ecken.json', 'w'))
wahl = [int(x) for x in sys.argv[5].split(',') if x != 'nur-ecken'] if len(sys.argv) > 5 else range(n)
for i in wahl:
    aus = f'{ziel}/{i:02d}.webp'
    if os.path.exists(aus): continue
    t = time.time(); stelle(i); s.render.filepath = f'{ziel}/roh.png'
    bpy.ops.render.render(write_still=True)
    Image.open(s.render.filepath).save(aus, quality=94, alpha_quality=100, method=4, exact=True)
    print('BILD', reihe, i, round(time.time() - t, 1), flush=True)
