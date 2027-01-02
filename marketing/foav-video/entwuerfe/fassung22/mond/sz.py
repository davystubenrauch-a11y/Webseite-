# python3 sz.py <aufgaben json> : rendert Liste [{out,t,licht,w,h,spp,tiefe}]
import bpy,json,sys,math,os
from mathutils import Vector
H=os.path.dirname(os.path.abspath(__file__));A=json.loads(sys.argv[1]);S=10
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data
def mat(n,**k):
    m=D.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m,b
def img(m,p,farbe=True):
    t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=D.images.load(H+'/'+p)
    if not farbe:t.image.colorspace_settings.name='Non-Color'
    return t
def lade(n,ort,dreh=0,s=1,nur=None):
    v=set(D.objects);bpy.ops.import_scene.gltf(filepath=f'{H}/ph/{n}/{n}.gltf');neu=[o for o in D.objects if o not in v]
    if nur:
        for o in list(neu):
            if o.type=='MESH' and not any(k in o.name for k in nur):neu.remove(o);D.objects.remove(o)
    e=D.objects.new('E_'+n,None);sc.collection.objects.link(e)
    for o in neu:
        if o.parent is None:o.parent=e
    e.location=ort;e.rotation_euler=(0,0,math.radians(dreh));e.scale=(S*s,)*3;return neu
# Tisch
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,1.2,-.15));o=bpy.context.object;o.scale=(11,7,.3);bpy.ops.object.transform_apply(scale=True)
bm=o.modifiers.new('b','BEVEL');bm.width=.05;bm.segments=4
m,b=mat('holz',Roughness=.3);N=m.node_tree.nodes;Lk=m.node_tree.links;tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.11,.11,.11);mp.inputs['Rotation'].default_value=(0,0,math.radians(90));Lk.new(tc.outputs['Object'],mp.inputs['Vector'])
T='american_walnut_veneer';c=img(m,f'ph/{T}/Diffuse.jpg');r=img(m,f'ph/{T}/Rough.jpg',False);n=img(m,f'ph/{T}/nor_gl.jpg',False);nm=N.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.5
for x in(c,r,n):Lk.new(mp.outputs['Vector'],x.inputs['Vector'])
hs=N.new('ShaderNodeHueSaturation');hs.inputs['Value'].default_value=.72;hs.inputs['Saturation'].default_value=1.5;Lk.new(c.outputs['Color'],hs.inputs['Color']);Lk.new(hs.outputs['Color'],b.inputs['Base Color'])
mr=N.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.16;mr.inputs['To Max'].default_value=.5;Lk.new(r.outputs['Color'],mr.inputs['Value']);Lk.new(mr.outputs['Result'],b.inputs['Roughness']);Lk.new(n.outputs['Color'],nm.inputs['Color']);Lk.new(nm.outputs['Normal'],b.inputs['Normal']);o.data.materials.append(m);tisch=o
# Platte: Drehkoerper, leicht gewoelbt
R=.42;dk=.045;pf=[(0,dk+.012)]+[(R*.93*i/24,dk+.012*(1-(i/24)**2)) for i in range(1,25)]
for i in range(1,13):
    a=math.pi/2*(1-i/12);pf.append((R*.93+R*.07*math.cos(a),dk-.03+.03*math.sin(a)))
pf+=[(R,.008),(R-.01,0)]
V=[];F=[];K=256;V.append((0,0,pf[0][1]))
for ra,z in pf[1:]:
    for k in range(K):V.append((ra*math.cos(2*math.pi*k/K),ra*math.sin(2*math.pi*k/K),z))
for k in range(K):F.append((0,1+k,1+(k+1)%K))
for j in range(len(pf)-2):
    for k in range(K):a=1+j*K+k;c_=1+j*K+(k+1)%K;F.append((a,a+K,c_+K,c_))
me=D.meshes.new('platte');me.from_pydata(V,[],F);uv=me.uv_layers.new()
for l in me.loops:p=V[l.vertex_index];uv.data[l.index].uv=(.5+p[0]/(2*R),.5+p[1]/(2*R))
for p in me.polygons:p.use_smooth=True
pl=D.objects.new('platte',me);sc.collection.objects.link(pl);m,b=mat('platte',Roughness=.32,Coat_Weight=.6,Coat_Roughness=.05,Subsurface_Weight=.12);b.inputs['Subsurface Scale'].default_value=.05;t=img(m,'druck.png');mx=m.node_tree.nodes.new('ShaderNodeMix');mx.data_type='RGBA';m.node_tree.links.new(t.outputs['Color'],mx.inputs[6]);mx.inputs[7].default_value=(.9,.9,.9,1);m.node_tree.links.new(mx.outputs[2],b.inputs['Base Color'])
ns=m.node_tree.nodes.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=60;bp=m.node_tree.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.02;m.node_tree.links.new(ns.outputs['Fac'],bp.inputs['Height']);m.node_tree.links.new(bp.outputs['Normal'],b.inputs['Normal']);me.materials.append(m);pl.rotation_euler=(0,0,math.radians(-4))
# Beiwerk
KE=lade('brass_candleholders',(-1.15,1.75,0),20);lade('tea_set_01',(1.75,1.62,0),-30);lade('ceramic_vase_03',(.15,4.2,0),0)
bpy.context.view_layer.update()
for o_ in KE:
    if o_.type=='MESH':
        P_=[o_.matrix_world@Vector(c) for c in o_.bound_box];print('KERZE',o_.name,[tuple(round(min(p[i] for p in P_),2) for i in range(3)),tuple(round(max(p[i] for p in P_),2) for i in range(3))])
# Licht
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;wn=w.node_tree.nodes;bg=wn['Background'];et=wn.new('ShaderNodeTexEnvironment');wm=wn.new('ShaderNodeMapping');wc=wn.new('ShaderNodeTexCoord');wm.inputs['Rotation'].default_value=(0,0,math.radians(A[0].get('hdrrot',0)));w.node_tree.links.new(wc.outputs['Generated'],wm.inputs['Vector']);w.node_tree.links.new(wm.outputs['Vector'],et.inputs['Vector']);wh=wn.new('ShaderNodeHueSaturation');wh.inputs['Saturation'].default_value=.78;w.node_tree.links.new(et.outputs['Color'],wh.inputs['Color']);w.node_tree.links.new(wh.outputs['Color'],bg.inputs['Color']);et.image=D.images.load(H+'/ph/warm_restaurant_night.exr')
def flaeche(ort,ziel,gr,e,col):
    l=D.lights.new('f','AREA');l.energy=e;l.size=gr;l.color=col;ob=D.objects.new('f',l);sc.collection.objects.link(ob);ob.location=ort;ob.rotation_euler=(Vector(ziel)-Vector(ort)).to_track_quat('-Z','Y').to_euler();return l
mo=flaeche((-.5,2.6,.5),(0,.3,0),.25,0,(.86,.92,1));rim=flaeche((-1.6,3.0,1.1),(0,.3,0),.7,22,(1,.70,.46));top=flaeche((3.6,3.2,4.4),(0,.3,0),.3,0,(1,.84,.66))
cam=D.cameras.new('c');co=D.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.sensor_fit='VERTICAL';cam.sensor_height=24;cam.lens=24/(2*960/2200);cam.dof.use_dof=True;cam.clip_start=.01
sm=lambda t:t*t*t*(t*(6*t-15)+10)
def kam(t):
    e=sm(max(0,min(1,t)));P1=Vector((0,-1.55,1.95));L1=Vector((0,.30,0));L0=Vector((0,.47,.02));P0=L0+(P1-L1).normalized()*.72
    d0=math.log((P0-L0).length);d1=math.log((P1-L1).length);L=L0.lerp(L1,e);ri=(P0-L0).normalized().slerp((P1-L1).normalized(),e);p=L+ri*math.exp(d0+(d1-d0)*e);co.location=p
    q=(L-p).to_track_quat('-Z','Y');co.rotation_euler=q.to_euler();f0=(P0-Vector((0,.41,.03))).length;f1=(P1-Vector((0,.1,.05))).length;cam.dof.focus_distance=math.exp(math.log(f0)*(1-e)+math.log(f1)*e);cam.dof.aperture_fstop=math.exp(math.log(14)*(1-e)+math.log(5.5)*e)*.1*(10/S)
    return co.matrix_world
sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=6;cy.transmission_bounces=6;cy.sample_clamp_indirect=6;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;sc.render.use_persistent_data=True
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('KERNE','4'))
for a in A:
    if os.path.exists(a['out']) and not a.get('neu'):continue
    kam(a['t']);li=a.get('licht',0);bg.inputs['Strength'].default_value=a.get('bg',.16+(.62-.16)*li);rim.energy=22*(1-li*.4)*a.get('rim',1);mo.energy=a.get('mond',0);mo_z=a.get('mz',.5);[setattr(o_,'location',(a.get('mx',-.5),2.6,mo_z)) for o_ in D.objects if o_.data==mo];top.energy=620*li;sc.view_settings.exposure=a.get('exp',0)
    if a.get('druck'):t.image=D.images.load(H+'/'+a['druck'])
    if a.get('rand'):r_=sc.render;r_.use_border=True;r_.use_crop_to_border=False;r_.border_min_x,r_.border_min_y,r_.border_max_x,r_.border_max_y=a['rand']
    leer=a.get('leer',0);mx.inputs[0].default_value=leer;tisch.hide_render=bool(leer);[setattr(o_,'hide_render',bool(leer)) for o_ in D.objects if o_.type=='MESH' and o_ not in(tisch,pl)]
    sc.render.resolution_x=a['w'];sc.render.resolution_y=a['h'];cy.samples=a['spp'];sc.render.image_settings.file_format='JPEG' if a['out'].endswith('jpg') else 'PNG';sc.render.image_settings.quality=97;sc.render.filepath=a['out']
    if a.get('tiefe'):
        # Tiefe per Strahl
        import numpy as np;bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();W,Hh=540,960;M=co.matrix_world;out=np.zeros((Hh,W));th=960/2200;o3=M.translation
        for y in range(Hh):
            for x in range(W):
                v=Vector(((x+.5)/W*2-1)*th*9/16 if False else 0 for _ in range(3)) if False else Vector((((x+.5)/W*2-1)*th*9/16,(1-(y+.5)/Hh*2)*th,-1));dd=(M.to_3x3()@v);h=sc.ray_cast(dg,o3,dd.normalized());out[y,x]=(M.inverted()@h[1]).z*-1 if h[0] else 1e3
        np.save(a['out'][:-4]+'.npy',out)
    bpy.ops.render.render(write_still=True);print('FERTIG',a['out'],flush=True)
