# ---------- Gaeste in den Fenstern ----------
import os
NG={'a':128,'b':81,'c':85}
def gast(k,cx,off):
    m=D.materials.new('gast'+k); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); o=n.new('ShaderNodeOutputMaterial'); e=n.new('ShaderNodeEmission'); im=n.new('ShaderNodeTexImage'); im.interpolation='Cubic'
    im.image=D.images.load(os.path.abspath(f'k/{k}/001.jpg')); m.node_tree.links.new(im.outputs[0],e.inputs[0]); m.node_tree.links.new(e.outputs[0],o.inputs[0])
    w_,h_=GW,GH; me=D.meshes.new('g'+k); me.from_pydata([(-w_/2,0,-h_/2),(w_/2,0,-h_/2),(w_/2,0,h_/2),(-w_/2,0,h_/2)],[],[(0,1,2,3)]); u=me.uv_layers.new(); [setattr(u.data[i],'uv',q) for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)])]; me.materials.append(m)
    ob(me,(cx,.12,GZ),par=PZ); b=B(); t_=.13
    x0,x1=cx-w_/2,cx+w_/2; z0,z1=GZ-h_/2,GZ+h_/2
    for a,b_ in((x0-t_,x0),(x1,x1+t_)): b.box(a,-.06,z0-.1,b_,.3,z1+.12,0)
    b.box(x0-t_,-.06,z1,x1+t_,.3,z1+.12,0); b.box(x0-t_-.1,-.16,z0-.12,x1+t_+.1,.3,z0,1)
    ob(b.bau('gr'+k,[M['dunkelholz'],M['sims']]),par=PZ); GAST.append((im,k,off)); return e
GAST=[]; GH=3.0; GW=GH*9/16; GZ=2.13
GX=8.7
gast('b',5.3,30); gast('a',GX,0); gast('c',12.1,10)
# ---------- Dachsterne ----------
def sternnetz(r,d):
    p=[(math.sin(i*math.pi/5)*(r*.47 if i%2 else r),math.cos(i*math.pi/5)*(r*.47 if i%2 else r)) for i in range(10)]
    vs=[(x,-d/2,z) for x,z in p]+[(x,d/2,z) for x,z in p]; return mesh('stern',vs,[tuple(range(10)),tuple(range(19,9,-1))]+[(i,i+10,(i+1)%10+10,(i+1)%10) for i in range(10)],[None])
SN=sternnetz(1.52,.36); RN=sternnetz(1.74,.22); STERN=[]
RM=mat('sternrahmen',hx('6d7478'),.45,.3)
for i in range(5):
    x=8.5+(i-2)*3.3; z=H+3.35
    r=ob(RN,(x,-.02,z),par=PZ,bevel=.03); r.data=RN.copy(); r.data.materials.clear(); r.data.materials.append(RM)
    b=B(); b.box(x-.05,.1,H-.2,x+.05,.2,z-1,0); ob(b.bau('stab',[RM]),par=PZ)
    m=mat(f'sternlicht{i}',(1,.93,.84),.35,emi=1); o=ob(SN,(x,-.1,z),par=PZ,bevel=.05); o.data=SN.copy(); o.data.materials.clear(); o.data.materials.append(m); l=D.lights.new('sl','POINT'); l.color=(1,.88,.74); l.shadow_soft_size=1.2; lo=D.objects.new('sl',l); S.collection.objects.link(lo); lo.parent=PZ; lo.location=(x,-2.2,z-.3)
    STERN.append((o,m,l,Vector((x,-.1,z))))
# ---------- Text im Raum, Licht, Kamera ----------
tm=D.materials.new('text'); tm.use_nodes=True; n=tm.node_tree.nodes; n.clear(); o=n.new('ShaderNodeOutputMaterial'); e=n.new('ShaderNodeEmission'); e.inputs[1].default_value=1.0; tm.node_tree.links.new(e.outputs[0],o.inputs[0])
su=D.lights.new('sonne','SUN'); su.angle=.03; so=D.objects.new('sonne',su); S.collection.objects.link(so); so.rotation_euler=(math.radians(48),0,math.radians(-52))
w_=D.worlds.new('w'); S.world=w_; w_.use_nodes=True; bg=w_.node_tree.nodes['Background']
wn=w_.node_tree; gc=wn.nodes.new('ShaderNodeNewGeometry'); sx=wn.nodes.new('ShaderNodeSeparateXYZ'); mr=wn.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=0; mr.inputs[2].default_value=-.62; HM=wn.nodes.new('ShaderNodeMix'); HM.data_type='RGBA'
wn.links.new(gc.outputs['Incoming'],sx.inputs[0]); wn.links.new(sx.outputs[2],mr.inputs[0]); wn.links.new(mr.outputs[0],HM.inputs[0]); wn.links.new(HM.outputs[2],bg.inputs[0])
cam=D.cameras.new('k'); co=D.objects.new('k',cam); S.collection.objects.link(co); S.camera=co; cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.clip_end=800; cam.lens=38; co.rotation_mode='QUATERNION'
def st(t,a,b): t=max(0,min(1,(t-a)/(b-a))); return t*t*t*(t*(6*t-15)+10)
mix=lambda a,b,t:a+(b-a)*t
def kurve(t,K):
    if t<=K[0][0]: return np.array(K[0][1],float)
    if t>=K[-1][0]: return np.array(K[-1][1],float)
    P=[np.array(k[1],float) for k in K]; X=[k[0] for k in K]; i=max(j for j in range(len(X)) if X[j]<=t)
    def m(j): return np.zeros_like(P[0]) if j in(0,len(X)-1) or len(K[j])>2 else (P[j+1]-P[j-1])/(X[j+1]-X[j-1])
    h=X[i+1]-X[i]; u=(t-X[i])/h; return (2*u**3-3*u*u+1)*P[i]+(u**3-2*u*u+u)*h*m(i)+(3*u*u-2*u**3)*P[i+1]+(u**3-u*u)*h*m(i+1)
AB=GH/2/(18/38)*.965; FX=E+GX; FY=E+.12; FZ=.15+GZ
FEN=(FX,FY-AB,FZ, FX,FY,FZ,0); CX=E+12.1; FENC=(CX,FY-AB,FZ, CX,FY,FZ,0)
# Zeiten in Filmbildern (60 fps)
KA=[(48,FEN),(66,(FX-.2,FY-AB-1.3,FZ+.05,FX,FY,FZ,0)),(106,(6.5,-10.5,3.4,17.0,12,5.8,0)),(140,(-2.0,-22.0,5.2,17.0,12.5,9.3,0)),(232,(-4.8,-21.4,5.9,16.8,12.5,9.5,0)),(268,(-6.5,-17,30,11,11,6,4)),(312,(9,8.6,104,9,9,0,22),1),(420,(9,8.8,96,9,9,0,17))]
KB=[(720,(-5.5,-23,4.6,11,9,46,0)),(736,(-5.5,-23,4.6,12,9,37,0)),(786,(-3.6,-22.4,4.8,16.8,12.5,9.8,0)),(905,(-1.2,-21.6,4.4,17.2,12.5,9.8,0)),(950,(10.5,-9,3.2,19.6,12,4.6,0)),(985,(CX-.08,FY-AB-.8,FZ+.03,CX,FY,FZ,0)),(1000,FENC)]
def zustand(f):
    v=kurve(f,KA if f<600 else KB); p=Vector(v[:3]); z=Vector(v[3:6]); r=(z-p).normalized()
    oben=Vector((math.sin(math.radians(v[6])),math.cos(math.radians(v[6])),0)); k=max(0,min(1,(-r.z-.55)/.4)) if r.z<0 else 0; up=(Vector((0,0,1))*(1-k)+oben*k).normalized() if k<1 else oben
    x=r.cross(up).normalized(); y=x.cross(r); M4=Matrix((x,y,-r)).transposed().to_4x4(); M4.translation=p; return M4
LAND=[768,780,792,804,816]
def setze(f):
    m=zustand(f); co.location=m.translation; co.rotation_quaternion=m.to_quaternion(); K=lambda o,p,**k:o.keyframe_insert(p,frame=f,**k); K(co,'location'); K(co,'rotation_quaternion')
    # Stadt-Zeit: 6 = Abend, 0 = flache Karte
    t=6-6*max(0,min(1,(f-238)/72)) if f<600 else 6
    g=G.nodes; g['plan'].outputs[0].default_value=1-st(t,.25,1.3); K(g['plan'].outputs[0],'default_value'); w=max(0,min(1,(t-1.6)/1.75)); g['radius'].outputs[0].default_value=mix(-3,58,w*w*(3-2*w)*.5+w*.5)+170*st(t,2.9,3.9); K(g['radius'].outputs[0],'default_value')
    n=st(t,1.9,3.45); su.energy=mix(3.1,.12,n); K(su,'energy'); su.color=(1,mix(.98,.7,n),mix(.95,.55,n)); K(su,'color')
    HM.inputs[6].default_value=(mix(.95,.30,n),mix(.97,.33,n),mix(1,.44,n),1); HM.inputs[7].default_value=(mix(.95,.018,n),mix(.97,.06,n),mix(1,.17,n),1); bg.inputs[1].default_value=mix(.75,.58,n); K(HM.inputs[6],'default_value'); K(HM.inputs[7],'default_value'); K(bg.inputs[1],'default_value')
    hell=sum(max(0,min(1,(f-a)/8)) for a in LAND)/5 if f>600 else 0
    for l,e_ in LAMPEN: l.energy=e_*n*(1+.5*hell); K(l,'energy')
    for o in WACHS:
        q=math.hypot(o.location.x-8,o.location.y-8); a=.45+q*.010; u=max(0,min(1,(t-a)/.85)); s=1-math.exp(-6.5*u)*math.cos(7.5*u)*(1-u) if u>0 else 0; o.scale=(1,1,max(.002,s)); K(o,'scale')
    for o in BAUM:
        q=math.hypot(o.location.x,o.location.y); a=.8+q*.010; u=max(0,min(1,(t-a)/.7)); s=1-math.exp(-6*u)*math.cos(8*u)*(1-u) if u>0 else 0; s0=o.get('g') or o.scale.x; o['g']=s0; o.scale=(max(.001,s0*s),)*3; K(o,'scale')
    tt=(f-60)/60 if f<600 else (f-720)/60
    for o,ax,sp,sta,v in AUTO:
        h=sta+v*(tt+.3); o.location=(sp,h,.0) if ax=='y' else (h,sp,0); o.rotation_euler=(0,0,(math.pi/2 if sp>0 else -math.pi/2) if ax=='y' else (0 if sp<0 else math.pi)); K(o,'location'); K(o,'rotation_euler')
    # Sterne: dunkel, dann fliegen sie von der Kamera aufs Dach
    for i,(o,m_,l,z) in enumerate(STERN):
        L=LAND[i]; em=[x for x in m_.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0].inputs['Emission Strength']
        if f<600: o.location=z; o.scale=(1,1,1); o.rotation_euler=(0,0,0); o.hide_render=True; em.default_value=0; l.energy=0
        else:
            u=max(0,min(1,(f-(L-46))/46)); q=u*u*(1.6-.6*u); a=PZ.matrix_world.inverted()@Vector((-4.6+i*1.1,-17.5+i*.4,15+i*.9)); p=a.lerp(z,q)+Vector((0,0,math.sin(q*math.pi)*7)); o.location=p; o.hide_render=f<L-46
            n_=f-L; s=1+(math.sin(n_*.42)*math.exp(-n_*.13)*.34 if n_>0 else 0); s*=mix(.34,1,q); o.scale=(s,s,s); o.rotation_euler=((1-q)*.5,(1-q)*(-7 if i%2 else 7),(1-q)*1.1)
            bl=math.exp(-n_*.11) if n_>=0 else 0; em.default_value=1.15+bl*4; l.energy=(420+bl*800)*(1 if n_>=0 else .25); l.shadow_soft_size=1
        for p_ in('location','scale','rotation_euler','hide_render'): K(o,p_)
        em.keyframe_insert('default_value',frame=f); K(l,'energy')
    for im,k,off in GAST:
        N=NG[k]; ff=(f if f<600 else f-1000-30); i=int(round(20+off+ff*.5+2*N))%(2*N-2); i=i if i<N else 2*N-2-i
        im['bild']=i
STOER=[z for o in WACHS if abs(o.location.x-(E+8))<.1 and abs(o.location.y+(E+T/2))<.1 for z in o.children_recursive]+[o for o in BAUM if 0<o.location.x<16 and -22<o.location.y<0]
print('STOER',len(STOER))
for o in STOER:
    for f,v in((0,True),(255,True),(256,False),(500,False),(501,True)): o.hide_render=v; o.keyframe_insert('hide_render',frame=f)
def himmeltext(zeilen,f0,ein,aus_,hoch,size,dx=1.3,zl=4.7):
    q4=zustand(f0).to_quaternion(); tr=zustand(f0).translation; r=q4@Vector((0,0,-1)); flach=Vector((r.x,r.y,0)).normalized(); li=Vector((-flach.y,flach.x,0)); base=tr+flach*46
    for i,t in enumerate(zeilen):
        o=schrift(t,size,(0,0,0),(math.pi/2,0,math.atan2(flach.y,flach.x)-math.pi/2),tm,.0); o.visible_diffuse=o.visible_glossy=o.visible_shadow=False; o.hide_render=True; o.keyframe_insert('hide_render',frame=0); o.hide_render=False; o.keyframe_insert('hide_render',frame=ein+i*8); o.hide_render=True; o.keyframe_insert('hide_render',frame=aus_+30)
        ziel=Vector((base.x+li.x*dx,base.y+li.y*dx,hoch-i*zl))
        for f in range(ein,aus_+31):
            u=max(0,min(1,(f-ein-i*8)/38)); v=max(0,min(1,(f-aus_-(1-i)*4)/22)); o.location=ziel-Vector((0,0,(1-u)**4*17+v**3*17)); o.keyframe_insert('location',frame=f)
himmeltext(['Alle','lieben es.'],186,112,226,float(A.get('ta','25.5')),4.7)
himmeltext(['Jetzt sieht','es jeder.'],868,812,918,float(A.get('tb','25.2')),4.35,1.0,4.5)
S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=int(A.get('spp',12)); c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=3; c.transparent_max_bounces=4; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_light_tree=True
S.render.use_persistent_data=True; S.render.resolution_x=1080; S.render.resolution_y=1920; S.render.resolution_percentage=int(A.get('proz',100)); S.render.use_motion_blur=A.get('mb','1')=='1'; S.render.motion_blur_shutter=.5*float(A.get('takt','1')); S.render.fps=60
S.view_settings.view_transform='Standard'; S.render.image_settings.file_format='PNG'; S.render.threads_mode='FIXED'; S.render.threads=int(A.get('thr',4))
if 'kam' in A: # Kamerabahn fuer die 2D-Ebene
    import json; from bpy_extras.object_utils import world_to_camera_view as wv
    O={}
    PT=[(17.5,16,0),(-15,14,0),(-14,-14,0),(15,-15,0),(-16,38,0),(17,44,0),(-15,-36,0),(0,0,0),(0,46,0),(0,-40,0),(-26,0,0),(26,0,0)]
    for f in range(230,421):
        m=zustand(f); co.matrix_world=m; C.view_layer.update(); O[f]=[[round(q[0]*1080,1),round((1-q[1])*1920,1)] for q in(wv(S,co,Vector(p)) for p in PT)]
    json.dump(O,open('kam.json','w')); sys.exit()
import time
F=[f for f in eval(A['f'])]
os.makedirs(A['out'],exist_ok=True)
for f in sorted({g for x in F for g in(x-1,x,x+1)}): setze(f)
for f in F:
    p=f"{A['out']}/{f:04d}.png"
    if os.path.exists(p): continue
    t=time.time(); S.frame_set(f); setze(f)
    for im,k,off in GAST: im.image.filepath=os.path.abspath(f"k/{k}/{max(1,min(NG[k],im['bild'])):03d}.jpg"); im.image.reload()
    S.render.filepath=os.path.abspath(p); bpy.ops.render.render(write_still=True); print('BILD',f,round(time.time()-t,1),flush=True)
