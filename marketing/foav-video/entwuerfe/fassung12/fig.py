# Figur "Punkt": foav-Zeichen als Koerper mit einem Auge, Armen, Beinen und Raketenrucksack. python3 fig.py out=.. f="[..]" proz=.. spp=..
import bpy,sys,math,json,os,time
from mathutils import Vector,Matrix,Euler
A=dict(a.split('=',1) for a in sys.argv[1:]); D=bpy.data; S=bpy.context.scene
for o in list(D.objects): D.objects.remove(o)
def hx(h): return [((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4)]
def mat(n,c,r=.35,m=0,coat=0,em=0,sheen=0):
    x=D.materials.new(n); x.use_nodes=True; b=x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*hx(c),1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.06
    if em: b.inputs['Emission Color'].default_value=(*hx(c),1); b.inputs['Emission Strength'].default_value=em
    return x
SW=mat('schwarz','0b0c10',.30,0,.9); WE=mat('weiss','f4f4f6',.42,0,.25); AU=mat('auge','ffffff',.18,0,1); PU=mat('pupille','050507',.08,0,1); SI=mat('silber','c9ced8',.22,1); RO=mat('rot','ff2e4d',.3,0,.8); GL=mat('glanz','ffffff',.1,0,0,3); GU=mat('gurt','2a2d38',.55)
K=D.objects.new('koerper',None); S.collection.objects.link(K)
def ob(n,me,m,p=K,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),sub=0):
    o=D.objects.new(n,me); S.collection.objects.link(o); o.parent=p; o.location=loc; o.rotation_euler=rot; o.scale=sc; me.materials.append(m)
    for q in me.polygons: q.use_smooth=True
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
import bmesh
def wuerfel(a,b,c,r,seg=10):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(a,b,c),verts=bm.verts); bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r,segments=seg,profile=.5,affect='EDGES'); me=D.meshes.new('w'); bm.to_mesh(me); return me
def kugel(r=1): bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=32,radius=r); me=D.meshes.new('k'); bm.to_mesh(me); return me
def zyl(r1,r2,h,seg=48,bev=0):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r1,radius2=r2,depth=h)
    if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-4],offset=bev,segments=5,profile=.5,affect='EDGES')
    me=D.meshes.new('z'); bm.to_mesh(me); return me
def torus(R,r): 
    bm=bmesh.new(); n,m=72,18; V=[[bm.verts.new(((R+r*math.cos(b*2*math.pi/m))*math.cos(a*2*math.pi/n),r*math.sin(b*2*math.pi/m),(R+r*math.cos(b*2*math.pi/m))*math.sin(a*2*math.pi/n))) for b in range(m)] for a in range(n)]
    for a in range(n):
        for b in range(m): bm.faces.new((V[a][b],V[(a+1)%n][b],V[(a+1)%n][(b+1)%m],V[a][(b+1)%m]))
    me=D.meshes.new('t'); bm.to_mesh(me); return me
# Koerper blickt nach -Y
ob('kasten',wuerfel(2.0,1.35,2.0,.52,14),SW)
auge=ob('auge',kugel(),AU,loc=(0,-.56,.06),sc=(.64,.30,.64)); 
blick=D.objects.new('blick',None); S.collection.objects.link(blick); blick.parent=K; blick.location=(0,-.56,.06)
pu=ob('pu',kugel(),PU,blick,(0,-.245,0),sc=(.30,.10,.30)); gl=ob('gl',kugel(),GL,blick,(-.10,-.345,.12),sc=(.075,.03,.075)); gl2=ob('gl2',kugel(),GL,blick,(.10,-.345,-.10),sc=(.035,.02,.035))
lid=ob('lid',kugel(),SW,loc=(0,-.56,.06),sc=(.67,.335,.67))   # Lid faehrt von oben (Boolean durch Verschieben)
def roehre(n,m,r):
    cu=D.curves.new(n,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=8; cu.resolution_u=20; cu.use_fill_caps=True; s=cu.splines.new('BEZIER'); s.bezier_points.add(1); o=D.objects.new(n,cu); S.collection.objects.link(o); o.parent=K; cu.materials.append(m); return o
def glied(o,a,b,k,f):
    for q,(c,d) in zip(o.data.splines[0].bezier_points,((a,1),(b,-1))):
        q.co=c; q.handle_left_type=q.handle_right_type='FREE'; v=(Vector(b)-Vector(a))/3+Vector(k)*d*.0; q.handle_right=Vector(c)+v+Vector(k); q.handle_left=Vector(c)-v+Vector(k)
        for x in('co','handle_left','handle_right'): q.keyframe_insert(x,frame=f)
ARM=[roehre('armL',WE,.115),roehre('armR',WE,.115)]; BEI=[roehre('beinL',WE,.13),roehre('beinR',WE,.13)]
def handschuh(sx):
    h=D.objects.new('hand',None); S.collection.objects.link(h); h.parent=K; ob('ball',kugel(),WE,h,sc=(.27,.24,.27)); ob('daumen',kugel(),WE,h,(-.17*sx,-.12,.12),(0,0,0),(.11,.10,.16)); ob('buende',torus(.17,.055),WE,h,(0,0,-.19),(math.pi/2,0,0)); return h
HAN=[handschuh(-1),handschuh(1)]
def schuh():
    h=D.objects.new('fuss',None); S.collection.objects.link(h); h.parent=K; ob('schuh',kugel(),WE,h,(0,-.13,-.06),sc=(.27,.42,.24)); ob('sohle',kugel(),RO,h,(0,-.13,-.17),sc=(.285,.44,.12)); return h
FUS=[schuh(),schuh()]
# Rucksack hinten (+Y)
R=D.objects.new('rucksack',None); S.collection.objects.link(R); R.parent=K; R.location=(0,.98,.02); DU=[]
for sx in(-1,1):
    ob('tank',zyl(.36,.36,1.25,bev=.05),SI,R,(sx*.42,0,.05)); ob('kappe',kugel(),RO,R,(sx*.42,0,.68),sc=(.36,.36,.42)); ob('ring',torus(.365,.035),GU,R,(sx*.42,0,.30),(math.pi/2,0,0)); ob('ring',torus(.365,.035),GU,R,(sx*.42,0,-.25),(math.pi/2,0,0)); ob('duese',zyl(.33,.17,.36),GU,R,(sx*.42,0,-.72)); e=D.objects.new('d',None); S.collection.objects.link(e); e.parent=R; e.location=(sx*.42,0,-.92); DU.append(e)
    ob('flosse',wuerfel(.08,.5,.55,.035,4),RO,R,(sx*.80,.05,-.42),(0,sx*-.35,0))
ob('platte',wuerfel(.9,.3,.9,.08,5),GU,R,(0,-.12,0))
for sx in(-1,1): ob('gurt',torus(.62,.05),GU,K,(sx*.72,.02,.35),(0,0,math.pi/2),(1.12,1,1.08))
# Licht
w=D.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.83,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
def fl(n,loc,z,e,gr,c=(1,1,1)):
    l=D.lights.new(n,'AREA'); l.energy=e; l.size=gr; l.color=c; o=D.objects.new(n,l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(z)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
fl('key',(-6,-9,8),(0,0,0),1500,5); fl('kante',(7,5,4),(0,0,0),1500,3,(1,.45,.55)); fl('kante2',(-7,4,-2),(0,0,0),1200,3,(.35,.5,1)); fl('vorn',(3,-10,-2),(0,0,0),300,6)
cam=D.cameras.new('c'); cam.lens=50; cam.sensor_fit='VERTICAL'; cam.sensor_height=36; co=D.objects.new('c',cam); S.collection.objects.link(co); co.location=(0,-20,0); co.rotation_euler=(math.pi/2,0,0); S.camera=co
VH=36/50*20  # sichtbare Hoehe bei Tiefe 0 = 14.4
# Bahn: (Bild, x,y in Bildpunkten, Groesse, Blickrichtung rz, Neigung rx, Rolle ry)
B=[(0,1330,1740,.8, 150,-10,-12),(20,960,1270,.85,150,-14,-26),(38,830,760,.85,125,-10,-58),(56,520,590,.85,80,-4,-84),(74,235,790,.95,38,4,-120),(90,215,1150,1.1,20,8,-150),(108,470,1440,1.5,16,4,-60),(126,575,1330,1.85,18,0,16),(150,540,1300,1.92,14,0,12),(189,535,1290,1.95,10,0,10)]
def kur(t):
    i=max(0,min(len(B)-2,sum(b[0]<=t for b in B)-1)); p0,p1,p2,p3=B[max(0,i-1)],B[i],B[i+1],B[min(len(B)-1,i+2)]; h=p2[0]-p1[0]; u=max(0,min(1,(t-p1[0])/h)); r=[]
    for k in range(1,7):
        m1=(p2[k]-p0[k])/(p2[0]-p0[0]) if i>0 else (p2[k]-p1[k])/h; m2=(p3[k]-p1[k])/(p3[0]-p1[0]) if i<len(B)-2 else 0
        r.append((2*u**3-3*u*u+1)*p1[k]+(u**3-2*u*u+u)*h*m1+(-2*u**3+3*u*u)*p2[k]+(u**3-u*u)*h*m2)
    return r
def st(t,a,b): t=max(0,min(1,(t-a)/(b-a))); return t*t*(3-2*t)
def ort(x,y): return Vector(((x-540)/1920*VH,0,(960-y)/1920*VH))
def fed(t,d):
    t=t/d
    return 0 if t<=0 else 1-math.exp(-5*t)*math.cos(7*t)
def lage(f):
    if f<290: return kur(f)
    t=f-300; e=fed(t,34); h=max(0,t)
    return [540,960-250*max(0,min(1.15,fed(t-2,30))),max(.02,1.5*e),(1-min(1,h/30))**2*-400+12*math.sin(h*.03),-4*math.sin(h*.045),5*math.sin(h*.04)+(1-min(1,h/34))*20]
def linse(f):
    u=max(0,min(1,(f-190)/36)); return u*u*(3-2*u)*.35+u*u*.65
def setze(f):
    x,y,s,rz,rx,ry=lage(f); an=st(f,118,132) if f<290 else 0; y+=an*math.sin((f-120)*.075)*16
    K.location=ort(x,y); g=s*.95; K.scale=(g,g,g); r=math.radians
    K.rotation_euler=(Euler((0,r(ry+an*math.sin(f*.06)*3),0)).to_matrix()@Euler((r(rx),0,r(rz))).to_matrix()).to_euler(); 
    for p in('location','scale','rotation_euler'): K.keyframe_insert(p,frame=f)
    w=math.sin(f*.33)*(1-an*.6)
    # rechter Arm (Bildrechts = +X) nach oben gestreckt = Superheld, winkt spaeter
    wi=st(f,146,152)*math.sin((f-146)*.42)*.32 if f<290 else st(f,336,344)*(1-st(f,392,402))*math.sin((f-336)*.36)*.38
    a=(-.98,-.05,.1); b=(-1.52,-.45+.1*w,-.42+.08*w); glied(ARM[0],a,b,(-.16,0,-.16),f); HAN[0].location=b; HAN[0].rotation_euler=(0,.5,0)
    a=(.98,-.05,.25); b=(1.62+wi,-.35,1.12); glied(ARM[1],a,b,(.20,0,-.20),f); HAN[1].location=b; HAN[1].rotation_euler=(0,.35+wi,0)
    for i,sx in enumerate((-1,1)):
        a=(sx*.42,0,-.98); b=(sx*.5,.22+.10*math.sin(f*.3+i*2.4),-1.62+.05*w); glied(BEI[i],a,b,(0,.10,0),f); FUS[i].location=b; FUS[i].rotation_euler=(.55+.2*math.sin(f*.3+i*2.4),0,0)
    for h in HAN+FUS: h.keyframe_insert('location',frame=f); h.keyframe_insert('rotation_euler',frame=f)
    bl=max(st(f,352,355)*(1-st(f,356,360)),st(f,424,427)*(1-st(f,428,432)),st(f,136,139)*(1-st(f,140,144)),st(f,166,169)*(1-st(f,170,174))); lid.location=(0,-.56+.0,.06+.0); lid.scale=(.67,.335*(.55+.45*bl) if bl>.02 else .001,.67*max(.001,bl)); lid.location.z=.06+.64*(1-bl); lid.keyframe_insert('scale',frame=f); lid.keyframe_insert('location',frame=f); lid.hide_render=bl<.02; lid.keyframe_insert('hide_render',frame=f)
    bx=.12*math.sin((f-300)*.05) if f>290 else .16*math.sin(f*.05)*(1-an)+an*(.12*st(f,150,156)-.12*st(f,160,166)); blick.location=(bx,-.56+abs(bx)*.12,.06+.10*an*st(f,150,156)*(1-st(f,160,166))); blick.keyframe_insert('location',frame=f)
    l=linse(f) if f<290 else 0; cam.lens=50*30**l; cam.keyframe_insert('lens',frame=f); bpy.context.view_layer.update(); z=blick.matrix_world@Vector((-.13,-.345,-.10)); q=1-(1-min(1,l*1.9))**3; k=Vector((0,-20,0)); d=(Vector((0,0,0))-k).normalized().lerp((z-k).normalized(),q); co.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); co.keyframe_insert('rotation_euler',frame=f)
from bpy_extras.object_utils import world_to_camera_view as wv
r=S.render; r.resolution_x=1080; r.resolution_y=1920
if 'spur' in A:
    L=[]
    for f in range(190):
        setze(f); S.frame_set(f); bpy.context.view_layer.update(); q=[]; 
        for e in DU: m=wv(S,co,e.matrix_world.translation); q.append([round(m.x*1080,1),round((1-m.y)*1920,1)])
        v=(DU[0].matrix_world.to_3x3()@Vector((0,0,-1))); l=math.hypot(v.x,v.z) or 1; x,y=[sum(p[i] for p in q)/2 for i in(0,1)]; L.append(dict(x=round(x,1),y=round(y,1),dx=round(v.x/l,3),dy=round(-v.z/l,3),s=round(K.scale.x,3),l=round(l/K.scale.x,3),d=q))
    json.dump(L,open(A['spur'],'w'),separators=(',',':')); sys.exit()
c=S.cycles; r.engine='CYCLES'; c.device='CPU'; c.samples=int(A.get('spp',16)); c.use_denoising=True; c.max_bounces=5; c.use_adaptive_sampling=True; c.adaptive_threshold=.04
r.film_transparent=True; r.resolution_percentage=int(A.get('proz',100)); r.use_motion_blur=A.get('mb','1')=='1'; r.motion_blur_shutter=.6; r.fps=60; r.use_persistent_data=True; r.threads_mode='FIXED'; r.threads=int(A.get('thr',4))
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Punchy' if 0 else 'None'; S.view_settings.view_transform='Standard'; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
F=list(eval(A['f'])); os.makedirs(A['out'],exist_ok=True)
for f in sorted({g for x in F for g in(x-1,x,x+1)}): setze(f)
for f in F:
    p=f"{A['out']}/{f:04d}.png"
    if os.path.exists(p) and os.path.getsize(p): continue
    t=time.time(); S.frame_set(f); x,y,g=lage(f)[:3]; h=2.75*g/VH*1920+30 if not 189<f<290 else 9999; r.use_border=True; r.use_crop_to_border=False; r.border_min_x=max(0,(x-h)/1080); r.border_max_x=min(1,(x+h)/1080); r.border_min_y=max(0,1-(y+h)/1920); r.border_max_y=min(1,1-(y-h)/1920); r.filepath=os.path.abspath(p); bpy.ops.render.render(write_still=True); print('BILD',f,round(time.time()-t,1),flush=True)
