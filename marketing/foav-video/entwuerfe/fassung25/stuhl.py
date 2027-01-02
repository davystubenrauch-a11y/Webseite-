# 3D-Stuehle im echten Raumfoto. Kamera = vermessene Kamera des Fotos. Ausgabe RGBA im Ausschnitt der Einstellung.
import bpy,sys,math,os,time
from mathutils import Vector,Euler
SO='/tmp/claude-0/s/395870897372/scratchpad/sofa';PA='/tmp/claude-0/s/395870897372/scratchpad/passt'
A=dict(a.split('=',1) for a in sys.argv if '=' in a)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;D=bpy.data
f0,vx,vy=1341.,542.,917.;q=3.6/603;DB=f0*q;X0,X1=(241-vx)*q,(844-vx)*q;Y0,Y1=(vy-1166)*q,(vy-612)*q  # Augen = 0
n=A['m'];bpy.ops.import_scene.gltf(filepath=f'{SO}/m/{n}/{n}.gltf');ob=[o for o in S.objects if o.type=='MESH'];g=D.objects.new('g',None);S.collection.objects.link(g)
P=[o.matrix_world@Vector(c) for o in ob for c in o.bound_box];mi=[min(p[i] for p in P) for i in range(3)];ma=[max(p[i] for p in P) for i in range(3)];mid=D.objects.new('mid',None);S.collection.objects.link(mid);mid.parent=g;mid.location=(-(mi[0]+ma[0])/2,-(mi[1]+ma[1])/2,-mi[2])
for o in list(S.objects):
    if o.parent is None and o not in(g,mid):o.parent=mid
HO=ma[2]-mi[2];BR=ma[0]-mi[0]
# Raum als Lichtquelle: entzerrte Fotoflaechen leuchten, unsichtbar fuer die Kamera
def fl(name,V,bild,st):
    me=D.meshes.new(name);me.from_pydata(V,[],[(0,1,2,3)]);uv=me.uv_layers.new();[setattr(uv.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))];o=D.objects.new(name,me);S.collection.objects.link(o);m=D.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();e=nt.nodes.new('ShaderNodeEmission');t=nt.nodes.new('ShaderNodeTexImage');t.image=D.images.load(f'{PA}/flaechen/{bild}.jpg');nt.links.new(t.outputs[0],e.inputs[0]);e.inputs[1].default_value=st;u=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(e.outputs[0],u.inputs[0]);me.materials.append(m);o.visible_camera=False;o.visible_shadow=False;return o
Z=Y0;H=Y1
fl('wand',[(X0,DB,Z),(X1,DB,Z),(X1,DB,H),(X0,DB,H)],'wand',3.2);fl('decke',[(X0,DB,H),(X1,DB,H),(X1,0,H),(X0,0,H)],'decke',1.0);fl('links',[(X0,DB,Z),(X0,0,Z),(X0,0,H),(X0,DB,H)],'links',.9);fl('rechts',[(X1,DB,Z),(X1,0,Z),(X1,0,H),(X1,DB,H)],'rechts',.9)
fb=fl('boden2',[(X0,DB,Z-.01),(X1,DB,Z-.01),(X1,0,Z-.01),(X0,0,Z-.01)],'boden',.5)
TI=float(A['p'].split(',')[1])+.62
bpy.ops.mesh.primitive_plane_add(size=1,location=((X0+X1)/2,TI/2,Z));b=bpy.context.object;b.scale=(X1-X0,TI,1);b.is_shadow_catcher=True;bm=D.materials.new('pk');bm.use_nodes=True;bp=bm.node_tree.nodes['Principled BSDF'];bp.inputs[0].default_value=(.42,.27,.15,1);bp.inputs['Roughness'].default_value=.24;b.data.materials.append(bm)
for x in(-1.0,.72):  # Fenster
    l=D.lights.new('f','AREA');l.shape='RECTANGLE';l.size=1.1;l.size_y=1.9;l.energy=75;l.color=(1,.985,.96);o=D.objects.new('f',l);S.collection.objects.link(o);o.location=(x,DB-.1,.25);o.rotation_euler=(Vector((0,0,-.5))-o.location).to_track_quat('-Z','Y').to_euler();o.visible_camera=False
l=D.lights.new('v','AREA');l.size=2.5;l.energy=34;l.use_shadow=False;l.color=(1,.97,.93);o=D.objects.new('v',l);S.collection.objects.link(o);o.location=(-.8,.3,1.2);o.rotation_euler=(Vector((0,4,-.9))-o.location).to_track_quat('-Z','Y').to_euler();o.visible_camera=False
W=D.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[1].default_value=.15;W.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
# Kamera: Ausschnitt (cx,cy,zoom) des 1080er Fotos, 8 % Rand
cx,cy,zo=[float(v) for v in A['k'].split(',')];RA=1.08
k=D.cameras.new('c');c=D.objects.new('c',k);S.collection.objects.link(c);c.rotation_euler=(math.pi/2,0,0);S.camera=c;k.sensor_fit='HORIZONTAL';k.sensor_width=36
bw=1080/zo*RA;k.lens=f0/bw*36;k.shift_x=(cx-vx)/bw;k.shift_y=-(cy-vy)/bw;k.clip_start=.05
# Bewegung: fallen, aufprallen, auf einem Bein nachwippen, weggestossen werden (t in Bildern ab Einsatz, 60/s)
px,pz=[float(v) for v in A['p'].split(',')];ro=float(A.get('r','0'));gw=float(A.get('gw','1'));weg=int(A.get('weg','999'));ri=float(A.get('ri','-1'));dr=float(A.get('dr','200'))
LA=14
def setz(t):
    x=t-LA;h=2.6*(1-(t/LA)**2) if x<0 else 0
    if x>=0:
        a=0
        for d,hh in((int(17*gw**.5),.17*gw),(int(10*gw**.5),.05*gw),(6,.012*gw)):
            if a<=x<a+d:h=hh*4*((x-a)/d)*(1-(x-a)/d)
            a+=d
    ki=0 if x<0 else math.exp(-x*.085)*math.sin(x*.36)*11*gw
    kv=(-13+13*t/LA) if x<0 else -math.exp(-x*.09)*math.sin(x*.31)*7*gw
    dz=ro+(-dr*(1-t/LA) if x<0 else 9*gw*(1-math.exp(-x*.12)))
    u=max(0,t-weg);ab=u*u*.0105+u*.05 if u else 0
    g.location=(px+ri*ab,pz-.15*ab,Y0+h+max(0,abs(math.sin(math.radians(ki)))*BR*.5)+(.9*math.sin(min(1,u/13)*math.pi/2) if u else 0))
    g.rotation_euler=(math.radians(kv),math.radians(ki+ri*u*9),math.radians(dz+u*12))
    for p in('location','rotation_euler'):g.keyframe_insert(p,frame=t)
r=S.render;y=S.cycles;r.engine='CYCLES';y.samples=int(A.get('spp',32));y.use_denoising=True;y.max_bounces=4;y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.sample_clamp_indirect=3;r.film_transparent=True;r.use_persistent_data=True;r.use_motion_blur=True;r.motion_blur_shutter=.5;r.fps=60
r.resolution_x=round(1080*RA);r.resolution_y=round(1920*RA);r.resolution_percentage=int(A.get('proz',100));r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.image_settings.compression=30;r.threads_mode='FIXED';r.threads=int(A.get('thr',4));S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=float(A.get('ev',.35))
F=list(eval(A['f']));os.makedirs(f"{PA}/{A['out']}",exist_ok=True);r.use_border=True;r.use_crop_to_border=False
for f in sorted({v for e in F for v in(e-1,e,e+1)}):setz(f)
for f in F:
    p=f"{PA}/{A['out']}/{f:04d}.png"
    if os.path.exists(p):continue
    t=time.time();S.frame_set(f)
    from bpy_extras.object_utils import world_to_camera_view as wc
    Q=[]
    for ff in(f-1,f,f+1):
        S.frame_set(ff)
        for o_ in ob:
            for c_ in o_.bound_box:
                w_=o_.matrix_world@Vector(c_);Q.append(wc(S,c,w_));Q.append(wc(S,c,Vector((w_.x,w_.y,Y0))))
    S.frame_set(f);r.border_min_x=max(0,min(v.x for v in Q)-.14);r.border_max_x=min(1,max(v.x for v in Q)+.14);r.border_min_y=max(0,min(v.y for v in Q)-.16);r.border_max_y=min(1,max(v.y for v in Q)+.03);r.filepath=p;bpy.ops.render.render(write_still=True);print('BILD',f,round(time.time()-t,1),flush=True)
