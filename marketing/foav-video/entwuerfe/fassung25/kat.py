import bpy,sys,math,os
from mathutils import Vector
n=sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
bpy.ops.import_scene.gltf(filepath=f'm/{n}/{n}.gltf')
o=[x for x in S.objects if x.type=='MESH'];P=[x.matrix_world@Vector(c) for x in o for c in x.bound_box]
a=Vector([min(p[i] for p in P) for i in range(3)]);b=Vector([max(p[i] for p in P) for i in range(3)]);c=(a+b)/2;r=(b-a).length
print(n,(b-a)[:])
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,a.z));m=bpy.data.materials.new('b');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.5,.48,.44,1);bpy.context.object.data.materials.append(m)
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);W.node_tree.nodes['Background'].inputs[1].default_value=.5
l=bpy.data.lights.new('k','AREA');l.energy=300;l.size=2;L=bpy.data.objects.new('k',l);S.collection.objects.link(L);L.location=(-2.5,-2.5,3.5);L.rotation_euler=(c-L.location).to_track_quat('-Z','Y').to_euler()
k=bpy.data.cameras.new('c');k.lens=60;K=bpy.data.objects.new('c',k);S.collection.objects.link(K);K.location=c+Vector((.5,-1,.35)).normalized()*r*2.1;K.rotation_euler=(c-K.location).to_track_quat('-Z','Y').to_euler();S.camera=K
S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.use_denoising=True;S.render.resolution_x=520;S.render.resolution_y=400;S.view_settings.view_transform='AgX';S.render.filepath=f'{os.getcwd()}/kat/{n}.png';bpy.ops.render.render(write_still=True)
