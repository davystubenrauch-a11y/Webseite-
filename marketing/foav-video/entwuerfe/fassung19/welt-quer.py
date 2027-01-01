import bpy,sys,math
from mathutils import Vector
A=dict(a.split('=') for a in sys.argv[1:]);was=A['was'];W,H=int(A.get('w',1200)),int(A.get('h',1560));P=int(A.get('p',50));N=int(A.get('n',48))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.samples=N;c.use_denoising=True;c.max_bounces=8;c.sample_clamp_indirect=6
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.resolution_percentage=P;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Punchy'
lin=lambda h:tuple((lambda v:v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(1,3,5))+(1,)
def mat(n,col,ro=.5,me=0,em=0,co=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(col);b.inputs['Roughness'].default_value=ro;b.inputs['Metallic'].default_value=me;b.inputs['Coat Weight'].default_value=co
    if em:b.inputs['Emission Color'].default_value=lin(col);b.inputs['Emission Strength'].default_value=em
    return m
def flaeche(loc,ziel,sx,sy,kraft,col='#ffffff',sp=None):
    l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=kraft;l.color=lin(col)[:3]
    if sp:l.spread=math.radians(sp)
    o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(ziel)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def text(t,font,gr,ex,loc,m,bev=.012,sp=1,zeilen=.8):
    cu=bpy.data.curves.new('t','FONT');cu.body=t;cu.font=bpy.data.fonts.load(font);cu.size=gr;cu.extrude=ex;cu.bevel_depth=bev;cu.bevel_resolution=4;cu.align_x='CENTER';cu.space_character=sp;cu.space_line=zeilen;cu.resolution_u=24
    o=bpy.data.objects.new('t',cu);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(math.pi/2,0,0);o.data.materials.append(m);return o
def modell(n,loc,rz,s=1):
    v=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'm/{n}/{n}.gltf');neu=[o for o in bpy.data.objects if o not in v];e=bpy.data.objects.new('e',None);sc.collection.objects.link(e)
    bpy.context.view_layer.update();pk=[o.matrix_world@Vector(k) for o in neu if o.type=='MESH' for k in o.bound_box];mn=[min(p[i] for p in pk) for i in range(3)];mx=[max(p[i] for p in pk) for i in range(3)];print(n,[round(b-a,2) for a,b in zip(mn,mx)])
    for o in neu:
        if o.parent is None:o.parent=e;o.location-=Vector(((mn[0]+mx[0])/2,(mn[1]+mx[1])/2,mn[2]))
    e.location=loc;e.rotation_euler=(0,0,math.radians(rz));e.scale=(s,)*3;return e
def kamera(loc,ziel,lens,blende=None,fok=None):
    k=bpy.data.cameras.new('k');k.lens=lens;k.sensor_fit='VERTICAL';k.sensor_height=36;o=bpy.data.objects.new('k',k);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(ziel)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.camera=o
    if blende:k.dof.use_dof=True;k.dof.aperture_fstop=blende;k.dof.focus_distance=(Vector(fok or ziel)-Vector(loc)).length
    return o
def ebene(s,loc,rot,m):
    bpy.ops.mesh.primitive_plane_add(size=s,location=loc,rotation=rot);o=bpy.context.object;o.data.materials.append(m);return o
def hohlkehle(m,y=2.2,r=1.2,b=30):
    vs=[];n=24;pr=[(-20,0)]+[(y-r+math.sin(i/n*math.pi/2)*r,r-math.cos(i/n*math.pi/2)*r) for i in range(n+1)]+[(y,20)]
    for a,z in pr:vs+=[(-b,a,z),(b,a,z)]
    me=bpy.data.meshes.new('h');me.from_pydata(vs,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)]);o=bpy.data.objects.new('h',me);sc.collection.objects.link(o);me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
wo=bpy.data.worlds.new('w');sc.world=wo;wo.use_nodes=True;bg=wo.node_tree.nodes['Background']
if was=='barber':
    bg.inputs[0].default_value=lin('#1a0a0c');bg.inputs[1].default_value=.12
    bo=mat('bo','#0c0809',.16,0,0,.6);ebene(40,(0,0,0),(0,0,0),bo);ebene(40,(0,2.6,0),(math.pi/2,0,0),mat('wa','#22050a',.7))
    # Schriftzug steht als roter Leuchtkasten hinter dem Stuhl
    t=text('KANTE','big.ttf',2.16,.12,(0,1.9,.62),mat('kg','#ff1408',.35,0,1.9),.012,.98);t.scale=(float(A.get('tx',1)),float(A.get('tz',1.72)),1)
    sc.view_settings.view_transform='Standard';sc.view_settings.look='None'
    modell('BarberShopChair_01',(float(A.get('dx',-.02)),-.35,0),float(A.get('rz',-28)),1.34)
    flaeche((-2.6,-2.2,3.4),(0,0,.8),1.2,2.4,190,'#ffe3cf');flaeche((2.9,.3,2.2),(0,0,.8),.5,2.6,170,'#ffb9a8');flaeche((0,-4,.9),(0,0,.7),3,.6,26,'#ffffff')
    kamera((0,-6.6,1.12),(0,0,float(A.get('kz',1.5))),float(A.get('li',58)),2.8,(0,-.3,1))
if was=='stuhl':
    f=A.get('farbe','#1f5b45');bg.inputs[0].default_value=lin(f);bg.inputs[1].default_value=.35
    hohlkehle(mat('st',f,.75));t=text('sitz','bri.ttf',2.95,.36,(0,1.15,1.42),mat('le',f,.38,0,0,.5),.035,.9);t.scale=(float(A.get('tx',1)),float(A.get('tz',1.08)),1);t.location.z+=float(A.get('th',0))
    modell(A.get('mo','mid_century_lounge_chair'),(0,-.75,0),float(A.get('rz',28)),float(A.get('s',1.5)))
    l=bpy.data.lights.new('s','SUN');l.energy=9;l.angle=.008;l.color=lin('#fff0dc')[:3];o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.rotation_euler=(math.radians(48),math.radians(-8),math.radians(-42))
    flaeche((3,-4,3),(0,0,1),3,3,float(A.get('fu',70)),'#ffffff')
    d=Vector((0,0,-1));d.rotate(o.rotation_euler);mi=Vector((0,0,1.6))-d*7;q=(-d).to_track_quat('Z','Y')  # Fensterkreuz wirft Sonnenfelder
    for a,b,u,v in [(-3.1,0,2.4,9),(3.1,0,2.4,9),(0,3.3,9,2.2),(0,-3.6,9,2.2),(0,0,.16,7),(0,.9,7,.12),(0,-.9,7,.12)]:
        bpy.ops.mesh.primitive_plane_add(size=1,location=mi+q@Vector((a,b,0)),rotation=q.to_euler());z=bpy.context.object;z.scale=(u,v,1);z.visible_camera=False;z.visible_glossy=False;z.visible_diffuse=False
    kamera((0,-7.6,1.35),(0,0,float(A.get('kz',1.5))),float(A.get('li',58)),4,(0,-.8,.8))
sc.render.filepath=A['out'];sc.render.image_settings.file_format='PNG';sc.render.threads_mode='FIXED';sc.render.threads=int(A.get('t',2));bpy.ops.render.render(write_still=True)
