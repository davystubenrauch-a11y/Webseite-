"""Dreht eine Einstellung: python studio/dreh.py <bahnen.json> <Ordner mit Tafel-*> <Ziel> <von-bis> [groesse %] [strahlen] [f1,f2 nur diese]
Kamera, Geräte, Karten und Licht laufen auf den Bahnen des Remotion-Videos (scripts/bahnen.mjs), gerechnet wird jedes zweite Bild
(30 je Sekunde) mit echter Verschlusszeit. Eine Einstellung = ein Bereich ohne Schnitt, sonst verwischt der Schnitt.
Fertige Bilder werden übersprungen, der Lauf darf also abbrechen."""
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
J = json.load(open(bahn))
D = J['frames']
C = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # three.js (y oben) → Blender (z oben)
v3 = lambda p: (C @ Vector((*p, 1))).to_3d()
# three.js dreht 'XYZ' als Rx·Ry·Rz, das heißt in mathutils 'ZYX'
lage = lambda p: Matrix.Translation(p['pos']) @ Euler(p['rot'], 'ZYX').to_matrix().to_4x4()
mix = lambda a, b, t: a + (b - a) * t
NAH = (480, 559)
nah = NAH[0] <= von <= NAH[1]
da = lambda was: any(D[f][was]['mass'] > .001 for f in range(von, bis + 1))
hat_laptop, hat_handy = da('laptop'), da('handy')
hell_da = any(D[f]['studio'] > 0 for f in range(von, bis + 1))
dunkel_da = any(D[f]['studio'] < 1 for f in range(von, bis + 1))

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
papier = S.hohlkehle((.86, .86, .87, 1)).data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color']
tag, nacht, kuehl, warm = [], [], [], []
if hell_da:
    tag = [S.softbox((-1., 3.2, 6.5), (0, .2, 0), 8, 4.5, 11), S.softbox((-6.5, -2.5, 3.2), (0, 0, .5), 2.2, 5, 9), S.softbox((6.5, 1.5, 2.6), (0, 0, .5), 1.2, 5, 14), S.softbox((0, 9, 14), (0, 13, 4), 16, 6, 9),
           S.farblicht((-5, 5, 5), (-4.2, 13, 4.2), P[0], 3800), S.farblicht((5, 5, 5), (4.6, 13, 3.6), P[3], 4200), S.farblicht((1, 4, 7), (0, 12, .5), P[1], 3000)]
    if nah:
        # Weiche Fläche vorn: hellt Kante und Handballenauflage auf, solange der Deckel das Licht von hinten verdeckt
        tag.append(S.softbox((-2.5, -6.5, 3.6), (0, -.6, .1), 5, 2.4, 5))
if dunkel_da:
    nacht = [S.softbox((-2.4, .7, 1.7), (0, 0, .8), .8, 4, 15, G.lin('#D9F5F0')), S.softbox((2.5, .5, 1.6), (0, 0, .8), .8, 4, 13, G.lin('#E4ECFF')), S.softbox((.4, 1.4, 3.9), (0, 0, 1.2), 3, 1.6, 9),
             S.softbox((4.6, -3.4, 3.2), (0, 0, 1), 2.2, 6, 3.2, verlauf=.95), S.softbox((-4., -4.5, 1.8), (0, 0, .8), 1.4, 3.4, 1.2), S.farblicht((0, 6, 3), (0, 13, 2.6), '#C8CCD4', 2600, oeffnung=66)]
    kuehl = [S.farblicht((-3, 5, 3), (-3.2, 13, 3.4), P[0], 9500, oeffnung=56), S.farblicht((3, 5, 3), (3.4, 13, 1.8), P[1], 12500, oeffnung=56)]
    warm = [S.farblicht((3, 5, 3), (3., 13, 3.4), P[3], 9000, oeffnung=56)]
geist = f"{os.environ['STUDIO_TMP']}/geist.ttf"
if hat_laptop:
    l, d = G.laptop(geist, 1.35)
    l_schirm = bpy.data.materials['LaptopSchirm'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
karten = []
if hat_handy:
    h = G.handy(1.2)
    for i, k in enumerate(J['karten']):
        if any(D[f]['karten'][i] for f in range(von, bis + 1)):
            o, q = G.karte(f'Karte{i}', k['w'], k['h'], 28 / 440 * k['w'], f'{tafeln}/Tafel-Karten/{i:04d}.jpeg', k['anteil'])
            karten.append((o, q, lambda b, i=i: b['karten'][i]))
    if any(D[f]['seite'] for f in range(von, bis + 1)):
        o, q = G.karte('Seite', 1, 852 / 393, .1, os.path.join(G.HIER, '../public/screens/klar/alt.jpg'), dick=.014)
        karten.append((o, q, lambda b: b['seite']))
cam = S.kamera((0, -5, 1), (0, 0, 1), 26, 1.)
alle = [cam] + ([l] if hat_laptop else []) + ([h] if hat_handy else []) + [o for o, _, _ in karten]
for o in alle:
    o.rotation_mode = 'QUATERNION'
alt = {}


def setze(o, m, f, mass=True):
    ort, dreh, gr = m.decompose()
    if o.name in alt:
        dreh.make_compatible(alt[o.name])
    alt[o.name] = dreh.copy()
    o.location, o.rotation_quaternion = ort, dreh
    if mass:
        o.scale = gr
    for w in ('location', 'rotation_quaternion') + (('scale',) if mass else ()):
        o.keyframe_insert(w, frame=f)


for f in range(von, bis + 1):
    b = D[f]
    ort, z = v3(b['kamera']), v3(b['ziel'])
    setze(cam, Matrix.Translation(ort) @ (z - ort).to_track_quat('-Z', 'Y').to_matrix().to_4x4(), f, False)
    st = b['studio']
    blick = (z - ort).normalized()
    tiefe = lambda p: (v3(p) - ort).dot(blick)
    # Schärfe: im dunklen Raum auf dem Handy, im hellen auf dem Laptop, bis das Handy nach vorn kommt
    h_vorn = tiefe(b['handy']['pos']) - .06
    t_l = (z - ort).length - (0 if nah else .3)
    vorn = b['vorn'] if st == 1 else max(b['vorn'], 1 - st)
    cam.data.dof.focus_distance = mix(t_l, h_vorn, vorn if hat_handy else 0)
    cam.data.dof.aperture_fstop = .8 if nah else mix(1.1, .38, b['vorn']) if st > 0 else 2.2 if von >= 400 else .7
    cam.data.dof.keyframe_insert('focus_distance', frame=f)
    cam.data.dof.keyframe_insert('aperture_fstop', frame=f)
    for o in tag:
        S.dimme(o, st, f)
    for o in nacht:
        S.dimme(o, 1 - st, f)
    for o, ab in zip(kuehl, (1.4, 5)):
        # Blau und Orange zugleich ergäben Lila: Das warme Licht löst das kühle ab
        S.dimme(o, (1 - st) * (.32 + b['licht']['kuehl']) * max(0, 1 - ab * b['licht']['warm']), f)
    for o in warm:
        S.dimme(o, (1 - st) * b['licht']['warm'] * 1.2, f)
    papier.default_value = (mix(.075, .86, st), mix(.075, .86, st), mix(.08, .87, st), 1)
    papier.keyframe_insert('default_value', frame=f)
    if hat_laptop:
        L = b['laptop']
        setze(l, C @ lage(L) @ C.transposed(), f, False)
        d.rotation_euler.x = math.pi - L['auf'] * 1.92
        d.keyframe_insert('rotation_euler', frame=f)
        l_schirm.default_value = 1.35 * L['hell']
        l_schirm.keyframe_insert('default_value', frame=f)
        for o in [l] + list(l.children_recursive):
            o.hide_render = L['mass'] < .5
            o.keyframe_insert('hide_render', frame=f)
    if hat_handy:
        H = b['handy']
        m = C @ lage(H) @ Matrix.Scale(max(H['mass'], .001), 4)
        setze(h, m @ C.transposed(), f)
        for o in h.children_recursive:
            o.hide_render = H['mass'] < .001
            o.keyframe_insert('hide_render', frame=f)
        for o, q, hol in karten:
            k = hol(b)
            if k:
                setze(o, m @ Matrix.Scale(.49, 4) @ lage(k) @ Matrix.Scale(max(k['mass'], .001), 4), f)
            G.karte_sicht(o, q, k['da'] * (k['mass'] > .01) if k else 0, f)

os.makedirs(ziel, exist_ok=True)


def schirm(material, name, f):
    n = bpy.data.materials[material].node_tree.nodes['Schirm']
    a = n.image
    p = f'{tafeln}/{name}/{f:04d}.jpeg'
    if os.path.exists(p):
        n.image = bpy.data.images.load(p)
        if a:
            bpy.data.images.remove(a)
    elif not a:
        raise SystemExit(f'Error: Bildschirm fehlt: {p}')


for f in frames:
    aus = f'{ziel}/{f:04d}.jpg'
    if os.path.exists(aus):
        continue
    t = time.time()
    if hat_laptop and D[f]['laptop']['mass'] > .5:
        schirm('LaptopSchirm', 'Tafel-Laptop', f)
    if hat_handy and D[f]['handy']['mass'] > .001:
        schirm('HandySchirm', 'Tafel-Handy', f)
    s.frame_set(f)
    s.render.filepath = aus
    bpy.ops.render.render(write_still=True)
    print('BILD', f, round(time.time() - t, 1), flush=True)
