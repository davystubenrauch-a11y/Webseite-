import bpy,sys,math,os
from mathutils import Vector,Euler
A=dict(a.split('=',1) for a in sys.argv if '=' in a)
hx=lambda s:tuple((int(s[i:i+2],16)/255)**2.2 for i in(0,2,4))+(1,)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;D=bpy.data
def lade(n):
    v=set(S.objects);bpy.ops.import_scene.gltf(filepath=f'm/{n}/{n}.gltf');neu=[x for x in S.objects if x not in v]
    e=D.objects.new('E',None);S.collection.objects.link(e)
    for x in neu:
        if x.parent is None:x.parent=e
    return e,neu
def einf(n,c,r=.7):
    m=D.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs[0].default_value=hx(c);b.inputs['Roughness'].default_value=r;return m
def ton(obs,c,st=1,rauh=None):
    for o in obs:
        if o.type!='MESH':continue
        for sl in o.material_slots:
            nt=sl.material.node_tree;b=nt.nodes.get('Principled BSDF') or [x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0]
            if b.inputs[0].links:
                q=b.inputs[0].links[0].from_socket;bw=nt.nodes.new('ShaderNodeRGBToBW');nt.links.new(q,bw.inputs[0])
                r=nt.nodes.new('ShaderNodeMix');r.data_type='RGBA';mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.0;mr.inputs[2].default_value=.035;mr.inputs[3].default_value=.35;mr.inputs[4].default_value=1.25;mr.clamp=True
                g=nt.nodes.new('ShaderNodeMix');g.data_type='RGBA';g.blend_type='MULTIPLY';g.inputs[0].default_value=1;nt.links.new(bw.outputs[0],mr.inputs[0]);nt.links.new(mr.outputs[0],g.inputs[6]);g.inputs[7].default_value=hx(c)
                # Holz (rot > blau) bleibt
                s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(q,s.inputs[0]);d=nt.nodes.new('ShaderNodeMath');d.operation='SUBTRACT';nt.links.new(s.outputs[0],d.inputs[0]);nt.links.new(s.outputs[2],d.inputs[1]);h=nt.nodes.new('ShaderNodeMapRange');h.inputs[1].default_value=.012;h.inputs[2].default_value=.03;nt.links.new(d.outputs[0],h.inputs[0])
                nt.links.new(h.outputs[0],r.inputs[0]);nt.links.new(g.outputs[2],r.inputs[6]);nt.links.new(q,r.inputs[7]);nt.links.new(r.outputs[2],b.inputs[0])
e,ob=lade(A['m']);
if 'ton' in A: ton(ob,A['ton'])
e.rotation_euler=[math.radians(float(v)) for v in A.get('r','0,0,0').split(',')];e.location=[float(v) for v in A.get('p','0,0,0').split(',')]
# Hohlkehle
me=D.meshes.new('k');V=[];F=[];pr=[(-8,0)]+[(2.2+1.2*math.sin(a),1.2-1.2*math.cos(a)) for a in [i*math.pi/2/16 for i in range(17)]]+[(3.4,12)]
for y,z in pr:V+=[(-14,y,z),(14,y,z)]
F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)];me.from_pydata(V,[],F);[setattr(p,'use_smooth',True) for p in me.polygons];bg=D.objects.new('bg',me);S.collection.objects.link(bg);me.materials.append(einf('bg',A['bg'],.85))
fo=D.fonts.load(A['font'])
def txt(t,z,gr,y=1.6):
    c=D.curves.new('t','FONT');c.body=t;c.font=fo;c.size=gr;c.align_x='CENTER';c.extrude=.05;c.bevel_depth=.006;c.space_character=.95;o=D.objects.new('t',c);S.collection.objects.link(o);o.location=(0,y,z);o.rotation_euler=(math.pi/2,0,0);c.materials.append(einf('t',A.get('tf','ffffff'),.6));return o
for i,t in enumerate(A.get('t','').split('|')):
    if t: txt(t,float(A.get('tz','2.35'))-i*float(A.get('tg','1.1'))*.86,float(A.get('tg','1.1')),float(A.get('ty','1.6')))
def li(loc,zi,en,gr,f=(1,1,1)):
    l=D.lights.new('l','AREA');l.energy=en;l.size=gr;l.color=f;o=D.objects.new('l',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(zi)-o.location).to_track_quat('-Z','Y').to_euler()
li((-3.2,-2.6,4.6),(0,.3,.6),620,1.1,(1,.95,.88));li((4,-1.5,2.2),(0,0,.6),120,2.5,(.85,.92,1));li((0,1.0,5),(0,1.9,2),160,2)
W=D.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=.28
k=D.cameras.new('c');k.lens=float(A.get('l','45'));k.sensor_fit='HORIZONTAL';k.sensor_width=24;K=D.objects.new('c',k);S.collection.objects.link(K);K.location=[float(v) for v in A.get('k','0,-6.6,1.5').split(',')];Z=Vector([float(v) for v in A.get('kz','0,0,1.35').split(',')]);K.rotation_euler=(Z-K.location).to_track_quat('-Z','Y').to_euler();S.camera=K
k.dof.use_dof=True;k.dof.focus_distance=(K.location-e.location).length;k.dof.aperture_fstop=2.8
S.render.engine='CYCLES';S.cycles.samples=int(A.get('s','40'));S.cycles.use_denoising=True;S.render.resolution_x=1080;S.render.resolution_y=1920;S.render.resolution_percentage=int(A.get('q','50'));S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.render.filepath=os.path.abspath(A['o']);bpy.ops.render.render(write_still=True)
