# python3 telefon.py <von> <bis> <schritt> <spp> <proz> : Handy in 3D -> tel/NNNN.png (Schirm schwarz+Spiegelung, RGBA), tel/lage.json
import bpy,math,sys,json,os
from mathutils import Matrix,Vector
von,bis,sch,spp,pz=map(int,sys.argv[1:6]);HD=sys.argv[6] if len(sys.argv)>6 else ''
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;R=S.render;R.engine='CYCLES';C=S.cycles;C.samples=spp;C.use_denoising=True;C.device='CPU';C.use_adaptive_sampling=True;C.adaptive_threshold=.03;C.max_bounces=7;C.glossy_bounces=5
try:C.denoiser='OPENIMAGEDENOISE'
except:pass
R.resolution_x,R.resolution_y,R.resolution_percentage=1080,1920,pz;R.film_transparent=True;R.threads_mode='FIXED';R.threads=2;R.image_settings.file_format='PNG';R.image_settings.color_mode='RGBA';R.image_settings.color_depth='16';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';R.use_motion_blur=True;R.motion_blur_shutter=.5;R.use_persistent_data=True;R.fps=60
def mat(n,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m,b
titan,tb=mat('titan',Base_Color=(.42,.40,.375,1),Metallic=1,Roughness=.27);titan2,_=mat('titan2',Base_Color=(.30,.285,.27,1),Metallic=1,Roughness=.2)
nt=titan.node_tree;no=nt.nodes.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=60;mp=nt.nodes.new('ShaderNodeMapping');tc=nt.nodes.new('ShaderNodeTexCoord');mp.inputs['Scale'].default_value=(.15,.15,9);nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],no.inputs[0]);mr=nt.nodes.new('ShaderNodeMapRange');mr.inputs[3].default_value=.20;mr.inputs[4].default_value=.36;nt.links.new(no.outputs[0],mr.inputs[0]);nt.links.new(mr.outputs[0],tb.inputs['Roughness'])
glas,_=mat('glas',Base_Color=(.0012,.0012,.0014,1),Roughness=.03,IOR=1.24);rueck,_=mat('rueck',Base_Color=(.20,.19,.178,1),Roughness=.34,Metallic=.25);rueck.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.5
linse,_=mat('linse',Base_Color=(.004,.005,.009,1),Roughness=.02,IOR=1.9);schw,_=mat('schw',Base_Color=(.006,.006,.006,1),Roughness=.4)
B,H,T,RA=7.15,14.9,.80,1.22 # Einheit = 100 px
TEL=bpy.data.objects.new('tel',None);S.collection.objects.link(TEL)
def rund(b,h,r,n=28,ex=2.35):
    P=[]
    for q,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
        for i in range(n+1):
            a=math.pi/2*(i/n+q);c,s=math.cos(a),math.sin(a);x=abs(c)**(2/ex)*math.copysign(1,c) if abs(c)>1e-9 else 0;y=abs(s)**(2/ex)*math.copysign(1,s) if abs(s)>1e-9 else 0
            P.append((sx*(b/2-r)+x*r,sy*(h/2-r)+y*r))
    return P
def koerper(n,prof,m,flach=True):  # prof: [(einzug,z)]
    V,F=[],[];N=0
    for e,z in prof:
        p=rund(prof_b[0]-2*e,prof_b[1]-2*e,max(.02,prof_b[2]-e));N=len(p);V+=[(x,y,z) for x,y in p]
    for k in range(len(prof)-1):
        for i in range(N):j=(i+1)%N;F.append((k*N+i,k*N+j,(k+1)*N+j,(k+1)*N+i))
    F.append(tuple(range(N-1,-1,-1)));F.append(tuple((len(prof)-1)*N+i for i in range(N)))
    me=bpy.data.meshes.new(n);me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new(n,me);S.collection.objects.link(o);o.parent=TEL;me.materials.append(m)
    for f in me.polygons:f.use_smooth=len(f.vertices)==4
    return o
t=T/2
def bogen(r,n,z0,vz):return [(r*(1-math.sin(a)),z0+vz*r*(1-math.cos(a))) for a in [math.pi/2*i/n for i in range(n+1)]]
prof_b=(B,H,RA);P=[(.17*(1-math.sin(a)),-t+.17*(1-math.cos(a))) for a in [math.pi/2*i/8 for i in range(9)]]
P+=[(x,-z) for x,z in P[::-1]];koerper('rahmen',P,titan)
prof_b=(B-.13,H-.13,RA-.065);koerper('front',[(0,t-.03),(0,t+.012),(.012,t+.026),(.035,t+.034)],glas);koerper('hinten',[(.035,-t-.034),(.012,-t-.026),(0,-t-.012),(0,t*-.9)],rueck)
# Tasten, Kameras
def kasten(x,y,z,b,h,d,m,be=.04):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(b,h,d);bpy.ops.object.transform_apply(location=False,scale=True);o.data.materials.append(m);bv=o.modifiers.new('b','BEVEL');bv.width=be;bv.segments=5;o.parent=TEL;return o
for x,y,h in((-B/2-.015,3.6,.55),(-B/2-.015,2.35,1.05),(-B/2-.015,1.05,1.05),(B/2+.015,2.1,1.7)):kasten(x,y,0,.09,h,.28,titan2)
def zyl(x,y,z,r,d,m):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=(x,y,z),vertices=96);o=bpy.context.object;o.data.materials.append(m);bv=o.modifiers.new('b','BEVEL');bv.width=.03;bv.segments=4;o.parent=TEL
    for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
prof_b=(3.55,3.55,.95);O=koerper('insel',[(.06,-t-.22),(.0,-t-.16),(0,-t)],rueck);O.location=(1.55,5.45,0)
for x,y in((.72,6.3),(.72,4.62),(2.4,5.46)):zyl(x,y,-t-.27,.70,.24,titan2);zyl(x,y,-t-.31,.56,.22,schw);zyl(x,y,-t-.335,.44,.2,linse)
# Licht: Studio
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;bg=W.node_tree.nodes['Background']
if HD:
    e=W.node_tree.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(HD);W.node_tree.links.new(e.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.55
else:bg.inputs[0].default_value=(.80,.77,.72,1);bg.inputs[1].default_value=.35
def fl(p,zi,b,h,st,c=(1,1,1),we=.5):
    bpy.ops.mesh.primitive_plane_add(size=1,location=p);o=bpy.context.object;o.scale=(b,h,1);o.rotation_euler=(Vector(zi)-Vector(p)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;o.visible_shadow=False
    m=bpy.data.materials.new('sb');m.use_nodes=True;n=m.node_tree;n.nodes.clear();l=n.links.new;tc=n.nodes.new('ShaderNodeTexCoord');sep=n.nodes.new('ShaderNodeSeparateXYZ');l(tc.outputs['UV'],sep.inputs[0])
    def rampe(s_):
        r=n.nodes.new('ShaderNodeMath');r.operation='SUBTRACT';r.inputs[1].default_value=.5;l(s_,r.inputs[0]);q=n.nodes.new('ShaderNodeMath');q.operation='ABSOLUTE';l(r.outputs[0],q.inputs[0]);k=n.nodes.new('ShaderNodeMapRange');k.interpolation_type='SMOOTHERSTEP';k.inputs[1].default_value=.5;k.inputs[2].default_value=.5-we;l(q.outputs[0],k.inputs[0]);return k.outputs[0]
    mu=n.nodes.new('ShaderNodeMath');mu.operation='MULTIPLY';l(rampe(sep.outputs[0]),mu.inputs[0]);l(rampe(sep.outputs[1]),mu.inputs[1]);m2=n.nodes.new('ShaderNodeMath');m2.operation='MULTIPLY';m2.inputs[1].default_value=st;l(mu.outputs[0],m2.inputs[0])
    e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);l(m2.outputs[0],e.inputs[1]);ou=n.nodes.new('ShaderNodeOutputMaterial');tr=n.nodes.new('ShaderNodeBsdfTransparent');ad=n.nodes.new('ShaderNodeAddShader');l(e.outputs[0],ad.inputs[0]);l(tr.outputs[0],ad.inputs[1]);l(ad.outputs[0],ou.inputs[0]);o.data.materials.append(m)
fl((-19,6,10),(0,0,0),9,30,26,(1,.96,.90));fl((20,2,6),(0,0,0),7,32,22,(.95,.97,1));fl((0,22,9),(0,0,0),26,10,16);fl((0,-22,6),(0,0,0),22,8,5,(1,.9,.78));fl((-11,9,30),(0,0,0),9,26,2.2,(1,.98,.95));fl((0,0,-26),(0,0,0),34,34,5)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;cam.sensor_fit='VERTICAL';cam.sensor_height=36;cam.lens=2200/1920*36;co.location=(0,0,22)
# Lage: gleiche Bahn wie in speise.js (x,y nach unten,z in px; Winkel Grad)
def aus(v):return 1-(1-v)**4
def cl(v,a=0,b=1):return max(a,min(b,v))
def lage(f):
    u=cl((f-984)/62);e=1-(1-u)**3.2;z=cl((f-1146)/40);z2=z**2.4 if z<1 else 1
    wi=(1-z2)
    ry=-(1-e)*330+(-25*math.cos((f-1046)*.0165)*(.35+.65*e))*wi;rx=((1-e)*38+5*math.sin((f-990)*.017)+5)*wi;rz=((1-e)*-34+4*math.cos((f-1000)*.016))*wi
    x=540+(1-e)*420;y=960+(265+(1-e)*1250)*wi;tief=-420*wi*(1-.0)+(1-e)*-300;
    zz=(1-z2)*(-430)+z2*(2200-2200*B_S/1080*.995)+(1-e)*-500
    return x,y,zz,rx,ry,rz
B_S=690
def matrix(f):
    x,y,z,rx,ry,rz=lage(f);r=math.radians
    # y zeigt hier nach oben -> gespiegelte Winkel
    return Matrix.Translation(((x-540)/100,-(y-960)/100,z/100))@Matrix.Rotation(r(ry),4,'Y')@Matrix.Rotation(r(-rx),4,'X')@Matrix.Rotation(r(-rz),4,'Z')
L={}
for f in range(970,1200):
    TEL.matrix_world=matrix(f)
    TEL.rotation_mode='QUATERNION';TEL.keyframe_insert('location',frame=f);TEL.keyframe_insert('rotation_quaternion',frame=f)
q0=None
for f in range(970,1200):pass
json.dump({str(f):[*lage(f)] for f in range(960,1210)},open('tel/lage.json','w'))
ac=TEL.animation_data.action
try:fcs=ac.fcurves
except AttributeError:fcs=ac.layers[0].strips[0].channelbags[0].fcurves
qs=[c for c in fcs if c.data_path=='rotation_quaternion'];n=len(qs[0].keyframe_points);prev=None
for i in range(n):
    v=[c.keyframe_points[i].co[1] for c in qs]
    if prev and sum(a*b for a,b in zip(v,prev))<0:
        v=[-a for a in v]
        for c,a in zip(qs,v):c.keyframe_points[i].co[1]=a
    prev=v
for c in fcs:
    for k in c.keyframe_points:k.interpolation='LINEAR'
for f in range(von,bis,sch):
    o=f'tel/{f:04d}.png'
    if os.path.exists(o) and spp>20:continue
    S.frame_set(f);R.filepath=os.path.abspath(o) if spp>20 else os.path.abspath(f'tel/p_{f:04d}.png');bpy.ops.render.render(write_still=True)
