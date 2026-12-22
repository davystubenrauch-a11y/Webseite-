"""Dreht eine Einstellung: python studio/dreh.py <bahnen.json> <Ordner mit Tafel-*> <Ziel> <von-bis> [groesse %] [strahlen] [nur=f1,f2]
Kamera und Laptop laufen auf den Bahnen des Remotion-Videos (scripts/bahnen.mjs), gerechnet wird jedes zweite Bild (30 je Sekunde)
mit echter Verschlusszeit. Eine Einstellung = ein Bereich ohne Schnitt, sonst verwischt der Schnitt."""
import sys, os, math, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Matrix, Euler, Vector
import geraete as G
import studio as S

bahn, tafeln, ziel, bereich = sys.argv[1:5]
gross = int(sys.argv[5]) if len(sys.argv) > 5 else 100
strahlen = int(sys.argv[6]) if len(sys.argv) > 6 else 32
von, bis = map(int, bereich.split('-'))
frames = [int(x) for x in sys.argv[7].split(',')] if len(sys.argv) > 7 else [f for f in range(von, bis + 1) if f % 2 == 0]
D = json.load(open(bahn))
ab = int(os.environ.get('TAFEL_AB', von))
C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))  # three.js (y oben) → Blender (z oben)
v3 = lambda p: C @ Vector(p)
nah = von < 560 and von >= 480

s = S.grund()
s.cycles.samples = strahlen
s.cycles.adaptive_threshold = .03
s.cycles.use_light_tree = True
s.render.resolution_percentage = gross
s.render.image_settings.file_format = 'JPEG'
s.render.image_settings.quality = 97
s.render.fps = 60
s.render.use_motion_blur = True
s.render.motion_blur_shutter = 1.
s.render.motion_blur_position = 'START'

P = G.SPIEL
S.hohlkehle((.86, .86, .87, 1))
l, d = G.laptop(f"{os.environ['STUDIO_TMP']}/geist.ttf", 1.35)
S.softbox((-1., 3.2, 6.5), (0, .2, 0), 8, 4.5, 11)
S.softbox((-6.5, -2.5, 3.2), (0, 0, .5), 2.2, 5, 9)
S.softbox((6.5, 1.5, 2.6), (0, 0, .5), 1.2, 5, 14)
S.softbox((0, 9, 14), (0, 13, 4), 16, 6, 9)
S.farblicht((-5, 5, 5), (-4.2, 13, 4.2), P[0], 3800)
S.farblicht((5, 5, 5), (4.6, 13, 3.6), P[3], 4200)
S.farblicht((1, 4, 7), (0, 12, .5), P[1], 3000)
if nah:
    # Weiche Fläche vorn: hellt Kante und Handballenauflage auf, solange der Deckel das Licht von hinten verdeckt
    S.softbox((-2.5, -6.5, 3.6), (0, -.6, .1), 5, 2.4, 5)
k = S.kamera((0, -5, 1), (0, 0, 1), 26, .8 if nah else 1.1)
k.rotation_mode = l.rotation_mode = 'QUATERNION'
schirm = bpy.data.materials['LaptopSchirm'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']

alt = None
for f in range(von, bis + 1):
    b = D[f]
    k.location = v3(b['kamera'])
    z = v3(b['ziel'])
    q = (z - k.location).to_track_quat('-Z', 'Y')
    if alt:
        q.make_compatible(alt)
    alt = q
    k.rotation_quaternion = q
    # Nah: Schärfe auf der Vorderkante des Deckels, sonst auf dem Gerät
    k.data.dof.focus_distance = (z - k.location).length - (0 if nah else .3)
    L = b['laptop']
    l.location = v3(L['pos'])
    l.rotation_quaternion = (C @ Euler(L['rot'], 'XYZ').to_matrix() @ C.transposed()).to_quaternion()
    d.rotation_euler.x = math.pi - L['auf'] * 1.92
    schirm.default_value = 1.35 * L['hell']
    for o, w in ((k, 'location'), (k, 'rotation_quaternion'), (k.data.dof, 'focus_distance'), (l, 'location'), (l, 'rotation_quaternion'), (d, 'rotation_euler'), (schirm, 'default_value')):
        o.keyframe_insert(w, frame=f)

os.makedirs(ziel, exist_ok=True)
for f in frames:
    aus = f'{ziel}/{f:04d}.jpg'
    if os.path.exists(aus):
        continue
    t = time.time()
    tafel = f'{tafeln}/Tafel-Laptop/element-{(f - ab) // 2:02d}.jpeg'
    n = bpy.data.materials['LaptopSchirm'].node_tree.nodes['Schirm']
    a = n.image
    n.image = bpy.data.images.load(tafel)
    if a:
        bpy.data.images.remove(a)
    s.frame_set(f)
    s.render.filepath = aus
    bpy.ops.render.render(write_still=True)
    print('BILD', f, round(time.time() - t, 1), flush=True)
