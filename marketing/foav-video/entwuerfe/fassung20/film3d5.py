import bpy,sys,math
from mathutils import Vector
A=dict(a.split('=') for a in sys.argv[1:]);was=A['was'];Q=A.get('quer')=='1';W,H=(1440,814) if Q else (1080,1920);P=int(A.get('p',50));N=int(A.get('n',48))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';c=sc.cycles;c.samples=N;c.use_denoising=True;c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=4;c.transmission_bounces=1;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.sample_clamp_indirect=6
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
def text_(t,font,gr,ex,loc,m,bev=.012,sp=1,zeilen=.8):
    cu=bpy.data.curves.new('t','FONT');cu.body=t;cu.font=bpy.data.fonts.load(font);cu.size=gr;cu.extrude=ex;cu.bevel_depth=bev;cu.bevel_resolution=4;cu.align_x='CENTER';cu.space_character=sp;cu.space_line=zeilen;cu.resolution_u=24
    o=bpy.data.objects.new('t',cu);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(math.pi/2,0,0);o.data.materials.append(m);return o
def modell(n,loc,rz,s=1):
    v=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'm/{n}/{n}.gltf');neu=[o for o in bpy.data.objects if o not in v];e=bpy.data.objects.new('e',None);sc.collection.objects.link(e)
    bpy.context.view_layer.update();pk=[o.matrix_world@Vector(k) for o in neu if o.type=='MESH' for k in o.bound_box];mn=[min(p[i] for p in pk) for i in range(3)];mx=[max(p[i] for p in pk) for i in range(3)];print(n,[round(b-a,2) for a,b in zip(mn,mx)])
    for o in neu:
        if o.parent is None:o.parent=e;o.location-=Vector(((mn[0]+mx[0])/2,(mn[1]+mx[1])/2,mn[2]))
    e.location=loc;e.rotation_euler=(0,0,math.radians(rz));e.scale=(s,)*3;return e
def kamera(loc,ziel,lens,blende=None,fok=None):
    k=bpy.data.cameras.new('k');k.lens=lens;k.sensor_fit='VERTICAL';k.sensor_height=36 if Q else 36*756/(814*1290/1440);o=bpy.data.objects.new('k',k);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(ziel)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.camera=o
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

from fontTools.ttLib import TTFont
cl=lambda x:max(0,min(1,x))
# Drehwinkel des Stuhls: gleiche Drehung laeuft ueber den Wechsel Barber -> Sessel (Bild 236) weiter
def w_barber(f):
    u=cl(f/112);return -28+118*(1-u)**2.6-(360*cl((f-236)/40)**2.2 if f>236 else 0)
def w_stuhl(f):
    return 28+360*math.exp(-(f-258)/13)+(360*math.exp(-(f-318)/10) if f>=318 else 0)
AN={'K':-12,'A':10,'N':22,'T':34,'E':46}
def licht(b,f):
    t=f-AN[b]
    if t<0:return .0
    return {0:.9,1:.9,2:.15,3:.15,4:.7,5:1.25}.get(int(t),1+.35*math.exp(-(t-5)/7))
sc.render.use_motion_blur=True;sc.render.motion_blur_shutter=.5;sc.render.use_persistent_data=True
def key(o,p,f,i=-1):o.keyframe_insert(p,frame=f,index=i)
def lin_alle():
    for ac in bpy.data.actions:
        try:fc=ac.fcurves
        except AttributeError:fc=[c for l in ac.layers for s in l.strips for b in s.channelbags for c in b.fcurves]
        for c in fc:
            for k in c.keyframe_points:k.interpolation='LINEAR'
fr=eval(A['f']);f0,f1=min(fr)-1,max(fr)+2
if was=='barber':
    bg.inputs[0].default_value=lin('#1a0a0c');bg.inputs[1].default_value=.12
    ebene(40,(0,0,0),(0,0,0),mat('bo','#0c0809',.16,0,0,.6));ebene(40,(0,2.6,0),(math.pi/2,0,0),mat('wa','#22050a',.7))
    F=TTFont('big.ttf');cm=F.getBestCmap();hm=F['hmtx'];up=F['head'].unitsPerEm;S=2.16;adv=[hm[cm[ord(b)]][0]/up*S*.985 for b in'KANTE'];_=text_('KANTE','big.ttf',S,.12,(0,50,0),mat('x','#000000'),.012,.98);bpy.context.view_layer.update();k_=(_.dimensions.x)/sum(adv);adv=[a*k_*1.75 for a in adv];x=-sum(adv)/2;bpy.data.objects.remove(_)
    for b,a in zip('KANTE',adv):
        m=mat('k'+b,'#ff1408',.35,0,1.9);t=text_(b,'big.ttf',S,.12,(x+a/2,1.9,.62),m,.012);t.scale=(1.75,1.42,1);x+=a;e=m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'];c_=m.node_tree.nodes['Principled BSDF'].inputs['Base Color'];c_.default_value=lin('#4a0806')
        for f in range(f0,min(f1,110)):e.default_value=1.9*licht(b,f);e.keyframe_insert('default_value',frame=f)
        if f0>=110:e.default_value=1.9
    sc.view_settings.view_transform='Standard';sc.view_settings.look='None'
    o=modell('BarberShopChair_01',(.1,-.35,0),0,1.34)
    for f in range(f0,f1):o.rotation_euler=(0,0,math.radians(w_barber(f)));key(o,'rotation_euler',f)
    flaeche((-2.6,-2.2,3.4),(0,0,.8),1.2,2.4,190,'#ffe3cf');flaeche((2.9,.3,2.2),(0,0,.8),.5,2.6,170,'#ffb9a8');flaeche((0,-4,.9),(0,0,.7),3,.6,26,'#ffffff').visible_glossy=False
    SX,SY=(0,0) if Q else (64/756,14.6/756);k=kamera((0,-6.6,1.12),(0,0,1.17),84,2.8,(0,-.3,1));k.data.shift_x=SX;k.data.shift_y=SY
    for f in range(f0,min(f1,121) if not Q else f0):
        t=cl((f+12)/124);p=1-(1-t)**2.4*(1+1.2*t) if t<1 else 1;q_=1-p
        L=Vector((1.15*q_,-6.6+3.6*q_,1.12-.55*q_));Z=Vector((.10*q_,0,1.17+.12*q_));k.location=L;k.rotation_euler=(Z-L).to_track_quat('-Z','Y').to_euler();k.data.shift_x=SX*p;k.data.shift_y=SY*p;k.data.dof.focus_distance=(Vector((.05,-.6,1.2))-L).length
        key(k,'location',f);key(k,'rotation_euler',f);key(k.data,'shift_y',f);key(k.data,'shift_x',f);key(k.data.dof,'focus_distance',f)
else:
    f=A['farbe'];bg.inputs[0].default_value=lin(f);bg.inputs[1].default_value=.35
    hohlkehle(mat('st',f,.75));t=text_('sitz','bri.ttf',2.95,.36,(0,1.15,1.42),mat('le',f,.38,0,0,.5),.035,.9);t.scale=(1.5,1.1,1);t.location.z-=.35
    o=modell('mid_century_lounge_chair',(0,-.75,0),0,1.5)
    for g in range(f0,f1):o.rotation_euler=(0,0,math.radians(w_stuhl(g)));key(o,'rotation_euler',g)
    l=bpy.data.lights.new('s','SUN');l.energy=9;l.angle=.008;l.color=lin('#fff0dc')[:3];o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.rotation_euler=(math.radians(48),math.radians(-8),math.radians(-42))
    flaeche((3,-4,3),(0,0,1),3,3,190,'#ffffff')
    d=Vector((0,0,-1));d.rotate(o.rotation_euler);mi=Vector((0,0,1.6))-d*7;q=(-d).to_track_quat('Z','Y')
    for a,b,u,v in [(-3.1,0,2.4,9),(3.1,0,2.4,9),(0,3.3,9,2.2),(0,-3.6,9,2.2),(0,0,.16,7),(0,.9,7,.12),(0,-.9,7,.12)]:
        bpy.ops.mesh.primitive_plane_add(size=1,location=mi+q@Vector((a,b,0)),rotation=q.to_euler());z=bpy.context.object;z.scale=(u,v,1);z.visible_camera=False;z.visible_glossy=False;z.visible_diffuse=False
    k=kamera((0,-7.6,1.35),(0,0,1.36),82,4,(0,-.8,.8))
lin_alle()
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
for o in [o for o in bpy.data.objects if o.type=='FONT']:
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));n=bpy.data.objects.new('b',me);n.matrix_world=o.matrix_world.copy();sc.collection.objects.link(n);bpy.data.objects.remove(o)
if A.get('mb','1')=='0':sc.render.use_motion_blur=False
if'r' in A:  # Ausschnitt: x0,y0,x1,y1 von oben links, Anteil am Bild
    a,b,c2,d2=map(float,A['r'].split(','));r=sc.render;r.use_border=True;r.use_crop_to_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=a,c2,1-d2,1-b
sc.render.resolution_percentage=P;im=sc.render.image_settings;im.file_format='JPEG' if A.get('jpg','1')=='1' else 'PNG';im.quality=97
sc.render.threads_mode='FIXED';sc.render.threads=int(A.get('t',2))
import os,time
os.makedirs(A['out'],exist_ok=True)
for f in fr:
    z=f"{A['out']}/{f:04d}.{'jpg' if im.file_format=='JPEG' else 'png'}"
    if os.path.exists(z):continue
    t=time.time();sc.frame_set(f);sc.render.filepath=z;bpy.ops.render.render(write_still=True);print('ZEIT',f,round(time.time()-t,1),flush=True)
