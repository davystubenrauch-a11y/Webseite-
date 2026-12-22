"""Handy und Laptop für Blender (Cycles): Maße nach echten Geräten, 1 Einheit = 10 cm, z zeigt nach oben, y nach hinten.
Kein Herstellerlogo. Der Bildschirm ist eine Bildfolge (`Tafel-Laptop`, `Tafel-Handy`), die hinter dem Glas leuchtet."""
import math, os
import bpy, bmesh
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HIER = os.path.dirname(os.path.abspath(__file__))
TMP = os.environ.get('STUDIO_TMP', '/tmp/studio')
os.makedirs(TMP, exist_ok=True)
SPIEL = ['#1FA79B', '#3F74D9', '#86A9E6', '#F29A66']


def lin(h):
    h = h.lstrip('#')
    return tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)


# ───────────── Formen ─────────────
def umriss(w, h, r, n=22, e=2.35):
    """Rechteck mit weich einlaufenden Ecken (Superellipse statt Kreisbogen, wie bei echten Geräten)."""
    k = r * 1.16
    p = []
    for q, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for i in range(n + 1):
            a = i / n * math.pi / 2
            c, s = math.cos(a) ** (2 / e), math.sin(a) ** (2 / e)
            u, v = (c, s) if q % 2 == 0 else (s, c)
            p.append((sx * (w / 2 - k + u * k), sy * (h / 2 - k + v * k)))
    return np.array(p)


def einzug(p, d):
    v, z = np.roll(p, 1, 0), np.roll(p, -1, 0)
    t = z - v
    t /= np.linalg.norm(t, axis=1)[:, None]
    return p - d * np.stack([t[:, 1], -t[:, 0]], 1)


def bogen(r, von, bis, md, mz, n=8):
    return [(md - math.cos(von + (bis - von) * i / n) * r, mz + math.sin(von + (bis - von) * i / n) * r) for i in range(n + 1)]


def netz(name, verts, faces, mat=None, winkel=35):
    m = bpy.data.meshes.new(name)
    m.from_pydata([tuple(v) for v in verts], [], faces)
    m.update()
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    if mat:
        m.materials.append(mat)
    glatt(o, winkel)
    return o


def glatt(o, winkel=35):
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    o.data.set_sharp_from_angle(angle=math.radians(winkel))


def koerper(name, p, profil, mat=None, stuetze=.004):
    """Umriss entlang eines Profils [(Einzug, Höhe)…] von unten nach oben, unten und oben geschlossen."""
    ringe = [(profil[0][0] + stuetze, profil[0][1])] + list(profil) + [(profil[-1][0] + stuetze, profil[-1][1])]
    n = len(p)
    v, f = [], []
    for d, z in ringe:
        v += [(x, y, z) for x, y in einzug(p, d)]
    for k in range(len(ringe) - 1):
        for i in range(n):
            j = (i + 1) % n
            f.append((k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i))
    f.append(tuple(reversed(range(n))))
    f.append(tuple(range((len(ringe) - 1) * n, len(ringe) * n)))
    return netz(name, v, f, mat)


def weich(h, r=.005, z0=0., n=6):
    return bogen(r, -math.pi / 2, 0, r, z0 + r, n) + bogen(r, 0, math.pi / 2, r, z0 + h - r, n)


def uv_xy(o, w, h, x0=0., y0=0.):
    m = o.data
    u = m.uv_layers.new(name='UV')
    co = np.empty(len(m.vertices) * 3)
    m.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3)
    li = np.empty(len(m.loops), int)
    m.loops.foreach_get('vertex_index', li)
    u.data.foreach_set('uv', np.stack([(co[li, 0] - x0) / w + .5, (co[li, 1] - y0) / h + .5], 1).ravel())


def abziehen(o, werkzeug):
    b = o.modifiers.new('b', 'BOOLEAN')
    b.operation, b.solver, b.object = 'DIFFERENCE', 'EXACT', werkzeug
    bpy.context.view_layer.update()
    neu = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.remove(b)
    o.data = neu
    bpy.data.objects.remove(werkzeug)
    glatt(o)


# ───────────── Material ─────────────
def material(name, farbe=(.8, .8, .8, 1), metall=0., rau=.4, **k):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = farbe
    b.inputs['Metallic'].default_value = metall
    b.inputs['Roughness'].default_value = rau
    for a, w in k.items():
        b.inputs[a.replace('_', ' ')].default_value = w
    return m


def koernung(m, groesse, bump, rau=0., kante=0.):
    """Feines Korn (gestrahltes Metall): Höhe und Rauheit schwanken, dazu gebrochene Kanten über den Bevel-Knoten."""
    t = m.node_tree
    b = t.nodes['Principled BSDF']
    c = t.nodes.new('ShaderNodeTexCoord')
    n = t.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = groesse
    n.inputs['Detail'].default_value = 3
    t.links.new(c.outputs['Object'], n.inputs['Vector'])
    h = t.nodes.new('ShaderNodeBump')
    h.inputs['Strength'].default_value = bump
    h.inputs['Distance'].default_value = .002
    t.links.new(n.outputs['Fac'], h.inputs['Height'])
    if kante:
        k = t.nodes.new('ShaderNodeBevel')
        k.samples = 6
        k.inputs['Radius'].default_value = kante
        t.links.new(k.outputs['Normal'], h.inputs['Normal'])
    t.links.new(h.outputs['Normal'], b.inputs['Normal'])
    if rau:
        g = t.nodes.new('ShaderNodeTexNoise')
        g.inputs['Scale'].default_value = 2.2
        g.inputs['Detail'].default_value = 5
        t.links.new(c.outputs['Object'], g.inputs['Vector'])
        r = t.nodes.new('ShaderNodeMapRange')
        r0 = b.inputs['Roughness'].default_value
        r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = .3, .7
        r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = r0 - rau, r0 + rau
        t.links.new(g.outputs['Fac'], r.inputs['Value'])
        t.links.new(r.outputs['Result'], b.inputs['Roughness'])
    return m


def bild(pfad, farbe=True):
    i = bpy.data.images.load(pfad, check_existing=True)
    if not farbe:
        i.colorspace_settings.name = 'Non-Color'
    return i


def glas_schirm(name, maske, hell):
    """Schwarzes Glas mit echter Spiegelung (Fresnel), dahinter leuchtet der Bildschirm. Hauchfeine Schlieren in der Rauheit."""
    m = material(name, (.0025, .0025, .003, 1), 0, .035, IOR=1.52)
    t = m.node_tree
    b = t.nodes['Principled BSDF']
    s = t.nodes.new('ShaderNodeTexImage')
    s.name = 'Schirm'
    s.extension = 'CLIP'
    s.interpolation = 'Cubic'
    k = t.nodes.new('ShaderNodeTexImage')
    k.image = bild(maske, False)
    u = t.nodes.new('ShaderNodeUVMap')
    u.uv_map = 'UV'
    x = t.nodes.new('ShaderNodeMix')
    x.data_type = 'RGBA'
    x.blend_type = 'MULTIPLY'
    x.inputs['Factor'].default_value = 1
    for q in (s, k):
        t.links.new(u.outputs['UV'], q.inputs['Vector'])
    t.links.new(s.outputs['Color'], x.inputs[6])
    t.links.new(k.outputs['Color'], x.inputs[7])
    t.links.new(x.outputs[2], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = hell
    c = t.nodes.new('ShaderNodeTexCoord')
    n = t.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 3.1
    n.inputs['Detail'].default_value = 7
    n.inputs['Distortion'].default_value = 1.4
    r = t.nodes.new('ShaderNodeMapRange')
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = .42, .78
    r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = .034, .037
    t.links.new(c.outputs['Object'], n.inputs['Vector'])
    t.links.new(n.outputs['Fac'], r.inputs['Value'])
    t.links.new(r.outputs['Result'], b.inputs['Roughness'])
    return m


def schirm_maske(pfad, w, h, r, aus):
    """Weiß, wo das Display leuchtet: runde Ecken, Aussparungen [(x, y, w, h, r)] in Anteilen der Breite."""
    k = 3
    W, H = int(1400 * k), int(1400 * k * h / w)
    i = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(i)
    d.rounded_rectangle([0, 0, W - 1, H - 1], r / w * W, fill=255)
    for x, y, b, c, e in aus:
        d.rounded_rectangle([x * W, y * W, (x + b) * W, (y + c) * W], e * W, fill=0)
    i.resize((W // k, H // k), Image.LANCZOS).save(pfad)
    return pfad


def leer(name, kinder, eltern=None):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    for o in kinder:
        o.parent = e
    if eltern:
        e.parent = eltern
    return e


def zylinder(name, r, h, mat, ort, achse='z', n=64, fase=.002):
    a = np.linspace(0, 2 * math.pi, n, endpoint=False)
    o = koerper(name, np.stack([np.cos(a), np.sin(a)], 1) * r, weich(h, fase, -h / 2, 4), mat, stuetze=min(.004, r * .2))
    o.location = ort
    if achse == 'x':
        o.rotation_euler = (0, math.pi / 2, 0)
    if achse == 'y':
        o.rotation_euler = (math.pi / 2, 0, 0)
    return o


# ───────────── Handy ─────────────
HW, HH, HT, HR = .715, 1.496, .0825, .122


def handy(hell=1.):
    """Steht aufrecht (Breite x, Höhe z), Bildschirm zeigt nach vorn (−y), Mitte im Ursprung."""
    titan = koernung(material('Titan', (.42, .405, .385, 1), 1, .3), 420, .05, .015)
    fuge = material('Fuge', (.004, .004, .004, 1), 0, .6)
    streif = material('Antenne', (.21, .205, .195, 1), .2, .45)
    matt = koernung(material('Rueckglas', (.40, .385, .365, 1), .55, .42, Coat_Weight=.3, Coat_Roughness=.3), 300, .03)
    linse = material('Linse', (.004, .005, .008, 1), 0, .03, Coat_Weight=1., Coat_Roughness=.01, IOR=1.7)
    p = umriss(HW, HH, HR)
    teile = []
    # Titanrahmen: Seiten kaum merklich gewölbt, Kanten weich
    pr = bogen(.012, -math.pi / 2, -.12, .0125, -HT / 2 + .012, 8) + [(.0002, -HT / 4), (0, 0), (.0002, HT / 4)] + bogen(.012, .12, math.pi / 2, .0125, HT / 2 - .012, 8)
    teile.append(koerper('Rahmen', p, pr, titan))
    for z, m in ((HT / 2, fuge), (-HT / 2 - .0012, fuge)):
        teile.append(koerper('Fuge', einzug(p, .0095), [(0, z), (0, z + .0012)], m))
    # Frontglas mit auslaufender Rundung am Rand
    gp = einzug(p, .0112)
    g = koerper('Front', gp, [(0, 0), (0, .0008)] + bogen(.0042, 0, math.pi / 2, .0042, .0008, 7))
    g.location.z = HT / 2
    rand = .0245
    sw, sh = HW - 2 * rand, HH - 2 * rand
    uv_xy(g, sw, sh)
    iw = .3155
    maske = schirm_maske(f'{TMP}/maske-handy.png', sw, sh, HR - rand + .012, [((1 - iw) / 2, .0285, iw, .0925, .0462)])
    g.data.materials.append(glas_schirm('HandySchirm', maske, hell))
    teile.append(g)
    # Kameralinse in der Aussparung
    oben = HT / 2 + .0052
    yi = sh / 2 - (.0285 + .0462) * sw
    for r, h, m in ((.0125, .0004, material('LinseRing', (.012, .013, .018, 1), 0, .12)), (.0072, .0008, material('LinseGlas', (.012, .018, .06, 1), .4, .06))):
        teile.append(zylinder('Selfie', r, h, m, (iw * sw * .335, yi, oben), fase=.0001))
    # Rückseite
    r = koerper('Ruecken', gp, bogen(.004, -math.pi / 2, 0, .004, -.0042, 6) + [(0, 0)], matt)
    r.location.z = -HT / 2
    teile.append(r)
    feld = koerper('Kamerafeld', umriss(.36, .37, .095), weich(.02, .006, -.02), matt)
    feld.location = (.155, HH / 2 - .215, -HT / 2)
    teile.append(feld)
    for x, y in ((.075, .085), (.075, -.085), (-.08, 0)):
        o = (.155 + x, HH / 2 - .215 + y)
        teile += [zylinder('Ring', .073, .034, titan, (*o, -HT / 2 - .024), fase=.004), zylinder('Glas', .061, .004, linse, (*o, -HT / 2 - .0405), fase=.001)]
    # Tasten mit Schattenfuge
    def taste(s, y, l):
        a = koerper('Taste', umriss(.037, l, .0184, 10, 2), weich(.012, .004, 0, 5), titan)
        b = koerper('TFuge', umriss(.041, l + .004, .0204, 10, 2), [(0, 0), (0, .0011)], fuge)
        for o, d in ((a, -.0065), (b, -.0004)):
            o.rotation_euler = (0, s * math.pi / 2, 0)
            o.location = (s * (HW / 2 + d), y, 0)
        return [a, b]
    for s, y, l in ((1, .215, .225), (-1, .43, .075), (-1, .27, .135), (-1, .1, .135)):
        teile += taste(s, y, l)
    k = koerper('KTaste', umriss(.037, .17, .0184, 10, 2), [(0, 0), (0, .0008)], material('KTaste', (.12, .118, .112, 1), .6, .16, Coat_Weight=.8))
    k.rotation_euler, k.location = (0, math.pi / 2, 0), (HW / 2 - .0003, -.25, 0)
    teile.append(k)
    # Antennenstreifen, Ladebuchse, Lautsprecher
    for sx, sy in ((-1, 1), (1, 1), (-1, -1), (1, -1)):
        a = koerper('Band', umriss(.006, HT - .012, .0002, 2, 2), [(0, 0), (0, .0006)], streif, .0001)
        a.rotation_euler, a.location = (math.pi / 2, 0, sx * math.pi / 2), (sx * (HW / 2 - .0003), sy * .56, 0)
        teile.append(a)
    b = koerper('Buchse', umriss(.09, .032, .0159, 12, 2), [(0, 0), (0, .0008)], fuge)
    b.rotation_euler, b.location = (math.pi / 2, 0, 0), (0, -HH / 2 + .0006, 0)
    teile.append(b)
    for x in (-.24, -.208, -.176, -.144, -.112, .112, .144, .176, .208, .24):
        teile.append(zylinder('Loch', .0085, .001, fuge, (x, -HH / 2 + .0002, 0), 'y', 24, .0001))
    liegend = leer('HandyLiegend', teile)
    liegend.rotation_euler = (math.pi / 2, 0, 0)
    return leer('Handy', [liegend])


# ───────────── Laptop ─────────────
W, T, H, R = 3.126, 2.212, .107, .125
LID, LH = .042, 2.16
EIN, LUECKE = .19, .024
TB, TH, TY = 14.5 * EIN, 6 * EIN, .36
SW = W - .076
SH = SW / (3024 / 1964)


def plaetze():
    e = lambda z: [(b, 1) for b in z]
    reihen = [[('esc', 1.5)] + [(f'F{i}', 1) for i in range(1, 13)] + [('', 1)], e('^1234567890ß´') + [('⌫', 1.5)], [('⇥', 1.75)] + e('QWERTZUIOPÜ+'), [('⇪', 1.75)] + e('ASDFGHJKLÖÄ#'),
              [('⇧', 1.25)] + e('<YXCVBNM,.-') + [('⇧', 2.25)], [('fn', 1), ('⌃|control', 1), ('⌥|option', 1), ('⌘|command', 1.25), ('', 5), ('⌘|command', 1.25), ('⌥|option', 1)]]
    l = []
    for r, reihe in enumerate(reihen):
        x = 0
        for t, b in reihe:
            l.append((t, x * EIN, r * EIN, b * EIN - LUECKE, EIN - LUECKE))
            x += b
    l.append(('↩', 13.75 * EIN, 2 * EIN, .75 * EIN - LUECKE, 2 * EIN - LUECKE))
    hh = (EIN - LUECKE) / 2 - .004
    y2 = 5 * EIN + hh + .008
    return l + [('◂', 11.5 * EIN, y2, EIN - LUECKE, hh), ('▴', 12.5 * EIN, 5 * EIN, EIN - LUECKE, hh), ('▾', 12.5 * EIN, y2, EIN - LUECKE, hh), ('▸', 13.5 * EIN, y2, EIN - LUECKE, hh)]


def beschriftung(pfad, geist):
    k = 1500
    i = Image.new('L', (int(TB * k), int(TH * k)), 0)
    d = ImageDraw.Draw(i)
    dv = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    f = lambda g, z=False: ImageFont.truetype(dv if z else geist, g)
    zwei = {'1': '!', '2': '"', '3': '§', '4': '$', '5': '%', '6': '&', '7': '/', '8': '(', '9': ')', '0': '=', 'ß': '?', '´': '`', '+': '*', '#': "'", ',': ';', '.': ':', '-': '_', '<': '>', '^': '°'}
    for t, x, y, w, h in plaetze():
        mx, my = (x + LUECKE / 2 + w / 2) * k, (y + LUECKE / 2 + h / 2) * k
        l, u = (x + LUECKE / 2) * k + 26, (y + LUECKE / 2 + h) * k - 24
        rr = (x + LUECKE / 2 + w) * k - 26
        if '|' in t:
            z, n = t.split('|')
            links = x > 6 * EIN
            d.text((l if links else rr, (y + LUECKE / 2) * k + 58), z, 235, f(62, True), 'lm' if links else 'rm')
            d.text((l if links else rr, u), n, 235, f(42), 'ls' if links else 'rs')
        elif t in '⌫⇥⇪⇧↩' and t:
            re = t in '⌫↩' or (t == '⇧' and x > 1)
            d.text((rr if re else l, u if t != '↩' else my + 60), t, 235, f(76, True), 'rs' if re else 'ls')
        elif t in ('◂', '▴', '▾', '▸'):
            d.text((mx, my), t, 235, f(50, True), 'mm')
        elif t in ('esc', 'fn'):
            d.text((l, u), t, 235, f(46), 'ls')
        elif len(t) > 1:
            d.text((mx, u + 2), t, 235, f(36), 'ms')
        elif t in zwei:
            d.text((mx, my - 48), zwei[t], 235, f(66), 'mm')
            d.text((mx, my + 50), t, 235, f(70), 'mm')
        elif t:
            d.text((mx, my), t, 235, f(98), 'mm')
    i.filter(ImageFilter.GaussianBlur(.8)).save(pfad)
    return pfad


def laptop(geist, hell=1.):
    """Steht auf z = 0, Vorderkante bei y = −T/2. Rückgabe: (Gerät, Deckel); Deckel.rotation_euler.x stellt den Winkel."""
    alu = koernung(material('Alu', (.70, .705, .72, 1), 1, .34), 520, .10, .01, .0035)
    schwarz = material('Wanne', (.006, .006, .0065, 1), 0, .5)
    dunkel = material('Dunkel', (.01, .01, .011, 1), 0, .55)
    p = umriss(W, T, R)
    unten = koerper('Unterteil', p, bogen(.06, -math.pi / 2, 0, .06, .06, 14) + bogen(.006, 0, math.pi / 2, .006, H - .006, 5), alu, .006)
    # Wanne der Tastatur, Mulde des Trackpads, Griffmulde vorn, Kehle fürs Scharnier
    w = koerper('w', umriss(TB + .02, TH + .02, .034, 8), [(0, H - .02), (0, H + .05)])
    w.location.y = TY
    abziehen(unten, w)
    PY, PB, PH = -.665, 1.33, .8
    w = koerper('w', umriss(PB + .007, PH + .007, .055, 10), [(0, H - .006), (0, H + .05)])
    w.location.y = PY
    abziehen(unten, w)
    w = koerper('w', umriss(.43, .075, .037, 14, 2), [(0, 0), (0, .2)])
    w.location = (0, -T / 2 - .012, H - .028)
    abziehen(unten, w)
    w = zylinder('w', .034, 2.66, None, (0, T / 2 - .012, H + .006), 'x', 48)
    abziehen(unten, w)
    grund = koerper('Wannenboden', umriss(TB + .018, TH + .018, .033, 8), [(0, H - .0205), (0, H - .0185)], schwarz)
    grund.location.y = TY
    pad = koerper('Trackpad', umriss(PB, PH, .052, 10), [(0, H - .0055), (0, H - .0024), (.0006, H - .0012), (.0018, H - .0008)], koernung(material('Pad', (.69, .695, .71, 1), 1, .31), 700, .05, .006))
    pad.location.y = PY
    padfuge = koerper('Padfuge', umriss(PB + .006, PH + .006, .054, 10), [(0, H - .0059), (0, H - .0057)], dunkel)
    padfuge.location.y = PY
    # Tasten: ein Netz, Beschriftung über UV aus der Lage
    verts, faces = [], []
    for t, x, y, b, h in plaetze():
        q = umriss(b, h, .0215, 6, 2.2)
        pr = [(0, 0), (0, .0125), (.0008, .0149), (.0028, .0163), (.006, .0167)]
        mx, my = -TB / 2 + x + LUECKE / 2 + b / 2, TH / 2 - (y + LUECKE / 2 + h / 2)
        o0, n = len(verts), len(q)
        for d, z in pr:
            verts += [(a + mx, c + my, z) for a, c in einzug(q, d)]
        for k in range(len(pr) - 1):
            faces += [(o0 + k * n + i, o0 + k * n + (i + 1) % n, o0 + (k + 1) * n + (i + 1) % n, o0 + (k + 1) * n + i) for i in range(n)]
        faces.append(tuple(range(o0 + (len(pr) - 1) * n, o0 + len(pr) * n)))
    tm = koernung(material('Taste', (.009, .009, .0098, 1), 0, .47, Specular_IOR_Level=.42), 900, .06, .05)
    tasten = netz('Tasten', verts, faces, tm, 50)
    tasten.location = (0, TY, H - .0175)
    uv_xy(tasten, TB, TH)
    nt = tm.node_tree
    im = nt.nodes.new('ShaderNodeTexImage')
    im.image = bild(beschriftung(f'{TMP}/tasten.png', geist), False)
    im.interpolation = 'Cubic'
    x = nt.nodes.new('ShaderNodeMix')
    x.data_type = 'RGBA'
    x.inputs[6].default_value, x.inputs[7].default_value = (.009, .009, .0098, 1), (.72, .73, .76, 1)
    nt.links.new(im.outputs['Color'], x.inputs['Factor'])
    nt.links.new(x.outputs[2], nt.nodes['Principled BSDF'].inputs['Base Color'])
    b = nt.nodes['Principled BSDF']
    nt.links.new(im.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = .05
    sensor = zylinder('Sensor', .066, .001, material('SensorGlas', (.006, .006, .007, 1), 0, .14, Coat_Weight=1.), (-TB / 2 + 14 * EIN, TY + TH / 2 - EIN / 2, H - .0007), fase=.0002)
    # Lautsprecher: echte kleine Bohrungen als dunkle Scheiben
    v, f = [], []
    for s in (-1, 1):
        for iy in range(92):
            for ix in range(8):
                cx = s * (W / 2 - .088) + (ix - 3.5) * .0115 + (.00575 if iy % 2 else 0)
                cy = TY + (iy - 45.5) * .0116
                k = len(v)
                v += [(cx + .0029 * math.cos(a * math.pi / 4), cy + .0029 * math.sin(a * math.pi / 4), H + .00012) for a in range(8)]
                f.append(tuple(range(k, k + 8)))
    loch = netz('Lautsprecher', v, f, dunkel)
    # Anschlüsse links, Gummifüße
    teile = [unten, grund, pad, padfuge, tasten, sensor, loch]
    for sx, y, b, h in ((-1, .82, .17, .027), (-1, .56, .092, .032), (-1, .38, .092, .032), (-1, .2, .04, .039), (1, .74, .16, .05), (1, .45, .092, .032), (1, .18, .24, .024)):
        a = koerper('Anschluss', umriss(b, h, h / 2 - .0005, 8, 2), [(0, 0), (0, .001)], dunkel, .001)
        a.rotation_euler, a.location = (math.pi / 2, 0, sx * math.pi / 2), (sx * (W / 2 - .0004), y, H * .56)
        teile.append(a)
    for sx in (-1, 1):
        for sy in (-1, 1):
            teile.append(zylinder('Fuss', .1, .03, dunkel, (sx * 1.25, sy * .82, -.008), fase=.006))
    teile.append(zylinder('Scharnier', .029, 2.62, material('Scharnier', (.012, .012, .013, 1), .3, .42), (0, T / 2 - .012, H + .006), 'x', 48))
    geraet = leer('Laptop', teile)
    for o in teile:
        o.location.z += .022
    # Deckel: Schale, Gummilippe, Glas über die ganze Fläche
    d = []
    q = umriss(W, LH, R)
    schale = koerper('Deckel', q, bogen(.022, -math.pi / 2, 0, .022, -LID + .022, 10) + [(0, -.004)] + bogen(.0035, 0, math.pi / 2, .0035, -.0035, 4), alu, .006)
    lippe = koerper('Lippe', einzug(q, .008), [(0, -.001), (0, .0022), (.0015, .0036), (.004, .0036)], material('Gummi', (.012, .012, .012, 1), 0, .7))
    glas = koerper('Glas', einzug(q, .0155), [(0, .0005), (0, .003), (.0008, .0042), (.002, .0046)])
    oben = LH / 2 - .038 - SH / 2
    uv_xy(glas, SW, SH, 0, oben)
    glas.data.materials.append(glas_schirm('LaptopSchirm', schirm_maske(f'{TMP}/maske-laptop.png', SW, SH, .035, [(.5 - .0305, -.02, .061, .0412, .0075)]), hell))
    kam = zylinder('Webcam', .0085, .0005, material('Webcam', (.01, .014, .04, 1), .3, .08), (0, LH / 2 - .066, .0048), fase=.0001)
    d = [schale, lippe, glas, kam]
    for o in d:
        o.location.y += LH / 2 + .012
    deckel = leer('Deckel', d, geraet)
    deckel.location = (0, T / 2 - .012, H + .006 + .022)
    return geraet, deckel


def zeige(name, pfad):
    bpy.data.materials[name].node_tree.nodes['Schirm'].image = bild(pfad)


# ───────────── Karten ─────────────
def karte(name, w, h, r, pfad, anteil=1., dick=.02, schatten=None):
    """Glatte Karte aus Kunststoff, Vorderseite nach +z, im Maßstab des Handys. `Sicht` im Material ist die Deckkraft."""
    o = koerper(name, umriss(w, h, r, 14, 2.1), weich(dick, .005, -dick, 5))
    uv_xy(o, w, h)
    m = material(name, (1, 1, 1, 1), 0, .32, Coat_Weight=.5, Coat_Roughness=.12)
    t = m.node_tree
    b = t.nodes['Principled BSDF']
    i = t.nodes.new('ShaderNodeTexImage')
    i.image = bild(pfad)
    i.extension = 'EXTEND'
    i.interpolation = 'Cubic'
    u = t.nodes.new('ShaderNodeUVMap')
    u.uv_map = 'UV'
    k = t.nodes.new('ShaderNodeMapping')
    k.inputs['Scale'].default_value = (1, anteil, 1)
    k.inputs['Location'].default_value = (0, 1 - anteil, 0)
    t.links.new(u.outputs['UV'], k.inputs['Vector'])
    t.links.new(k.outputs['Vector'], i.inputs['Vector'])
    d = t.nodes.new('ShaderNodeMix')
    d.data_type, d.blend_type = 'RGBA', 'MULTIPLY'
    d.inputs['Factor'].default_value = 1
    d.inputs[7].default_value = (.3, .3, .3, 1)
    t.links.new(i.outputs['Color'], d.inputs[6])
    t.links.new(d.outputs[2], b.inputs['Base Color'])
    t.links.new(i.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = .95
    o.data.materials.append(m)
    # Weicher Schlagschatten dicht hinter der Karte: Auf leuchtendem Glas gäbe es sonst keinen
    rand = .16
    W, H = w + 2 * rand, h + 2 * rand
    px = 500
    s = Image.new('L', (int(W * px), int(H * px)), 0)
    ImageDraw.Draw(s).rounded_rectangle([rand * px, rand * px, (rand + w) * px, (rand + h) * px], r * px, fill=255)
    sp = f'{TMP}/schatten-{name}.png'
    s.filter(ImageFilter.GaussianBlur(.055 * px)).save(sp)
    q = netz(name + 'Schatten', [(-W / 2, -H / 2, 0), (W / 2, -H / 2, 0), (W / 2, H / 2, 0), (-W / 2, H / 2, 0)], [(0, 1, 2, 3)])
    uv_xy(q, W, H)
    n = material(name + 'Schatten', (0, 0, 0, 1), 0, 1, Specular_IOR_Level=0.)
    nt = n.node_tree
    a = nt.nodes.new('ShaderNodeTexImage')
    a.image = bild(sp, False)
    x = nt.nodes.new('ShaderNodeMath')
    x.name = 'Sicht'
    x.operation = 'MULTIPLY'
    nt.links.new(a.outputs['Color'], x.inputs[0])
    nt.links.new(x.outputs[0], nt.nodes['Principled BSDF'].inputs['Alpha'])
    q.data.materials.append(n)
    q.location = (0, -.045, -dick - .02)
    q.parent = o
    q.visible_shadow = q.visible_glossy = False
    return o, q


def karte_sicht(o, q, da, frame):
    for i, w in ((o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Alpha'], da), (q.data.materials[0].node_tree.nodes['Sicht'].inputs[1], da * .5)):
        i.default_value = w
        i.keyframe_insert('default_value', frame=frame)
    for e in (o, q):
        e.hide_render = da < .004
        e.keyframe_insert('hide_render', frame=frame)
