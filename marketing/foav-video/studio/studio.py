"""Fotostudio für die Geräte: Hohlkehle aus Papier, Softboxen mit Verlauf, farbiges Licht auf dem Hintergrund, Kamera mit Blende."""
import math
import bpy
from geraete import lin, material, netz, koernung


def grund():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device = 'CPU'
    c.use_adaptive_sampling = True
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces = 8, 3, 5
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    s.render.resolution_x, s.render.resolution_y = 1080, 1920
    s.render.image_settings.file_format = 'PNG'
    s.render.use_persistent_data = True
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    w = bpy.data.worlds.new('Welt')
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
    return s


def hohlkehle(farbe, rau=.55, tief=9., glanz=.25):
    """Papierbahn: Boden, weicher Bogen, Rückwand."""
    r, b = 4., 40.
    p = [(-30, 0), (tief, 0)] + [(tief + r * math.sin(a), r - r * math.cos(a)) for a in [i / 24 * math.pi / 2 for i in range(1, 25)]] + [(tief + r, 40)]
    v = [(x, y, z) for y, z in p for x in (-b, b)]
    m = material('Papier', farbe, 0, rau, Coat_Weight=glanz, Coat_Roughness=.22)
    return netz('Hohlkehle', v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(p) - 1)], m, 60)


def ziele(o, ziel):
    from mathutils import Vector
    d = Vector(ziel) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def softbox(ort, ziel, w, h, kraft, farbe=(1, 1, 1, 1), verlauf=.75, kamera=False):
    """Leuchtfläche mit hellem Kern und weichem Abfall zum Rand: So sehen Spiegelungen von echten Softboxen aus."""
    o = netz('Softbox', [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)], [(3, 2, 1, 0)])
    m = bpy.data.materials.new('Softbox')
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    aus = t.nodes.new('ShaderNodeOutputMaterial')
    e = t.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = farbe
    c = t.nodes.new('ShaderNodeTexCoord')
    g = t.nodes.new('ShaderNodeVectorMath')
    g.operation = 'MULTIPLY'
    g.inputs[1].default_value = (2 / w, 2 / h, 0)
    l = t.nodes.new('ShaderNodeVectorMath')
    l.operation = 'LENGTH'
    r = t.nodes.new('ShaderNodeMapRange')
    r.interpolation_type = 'SMOOTHSTEP'
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = .15, 1.25
    r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = kraft, kraft * (1 - verlauf)
    t.links.new(c.outputs['Object'], g.inputs[0])
    t.links.new(g.outputs[0], l.inputs[0])
    t.links.new(l.outputs['Value'], r.inputs['Value'])
    f = t.nodes.new('ShaderNodeMath')
    f.name = 'Dimmer'
    f.operation = 'MULTIPLY'
    f.inputs[1].default_value = 1
    t.links.new(r.outputs['Result'], f.inputs[0])
    t.links.new(f.outputs[0], e.inputs['Strength'])
    t.links.new(e.outputs[0], aus.inputs[0])
    o.data.materials.append(m)
    o.location = ort
    ziele(o, ziel)
    o.visible_camera = kamera
    o.visible_shadow = False
    return o


def farblicht(ort, ziel, farbe, watt, groesse=2., oeffnung=70):
    """Scheinwerfer mit Farbfolie auf den Hintergrund. In Spiegelungen unsichtbar, sonst sähe man runde Flecken im Glas."""
    d = bpy.data.lights.new('Farbe', 'SPOT')
    d.energy, d.color, d.shadow_soft_size = watt, lin(farbe)[:3], groesse
    d.spot_size, d.spot_blend = math.radians(oeffnung), 1
    o = bpy.data.objects.new('Farbe', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = ort
    ziele(o, ziel)
    o.visible_glossy = False
    return o


def kamera(ort, ziel, winkel=26, blende=.4, schaerfe=None):
    d = bpy.data.cameras.new('Kamera')
    d.sensor_fit = 'VERTICAL'
    d.angle = math.radians(winkel)
    o = bpy.data.objects.new('Kamera', d)
    bpy.context.scene.collection.objects.link(o)
    o.location = ort
    ziele(o, ziel)
    d.dof.use_dof = blende > 0
    if blende:
        d.dof.aperture_fstop = blende
        d.dof.focus_distance = math.dist(ort, schaerfe or ziel)
        d.dof.aperture_blades = 9
    bpy.context.scene.camera = o
    return o


def dimme(o, wert, frame):
    """Lampe oder Softbox auf einen Anteil dimmen (Keyframe). Bei 0 wird sie ganz ausgeblendet, das spart Rechenzeit."""
    if o.type == 'LIGHT':
        if 'voll' not in o:
            o['voll'] = o.data.energy
        o.data.energy = o['voll'] * wert
        o.data.keyframe_insert('energy', frame=frame)
    else:
        i = o.data.materials[0].node_tree.nodes['Dimmer'].inputs[1]
        i.default_value = wert
        i.keyframe_insert('default_value', frame=frame)
    o.hide_render = wert < .004
    o.keyframe_insert('hide_render', frame=frame)
