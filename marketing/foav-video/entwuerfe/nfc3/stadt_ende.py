import bpy,math,random,sys,numpy as np
from mathutils import Vector,Matrix
A=dict(a.split('=') for a in sys.argv if '=' in a)
random.seed(7); D=bpy.data; C=bpy.context
bpy.ops.wm.read_factory_settings(use_empty=True); S=C.scene
W=11.; SW=4.; E=W/2+SW   # Fahrbahn, Gehweg, Hauskante
# ---------- Materialien: plan (flach) -> modell (weiss) -> echt (Welle) ----------
def gruppe():
    g=D.node_groups.new('Lage','ShaderNodeTree'); g.interface.new_socket('Welle',in_out='OUTPUT',socket_type='NodeSocketFloat'); g.interface.new_socket('Plan',in_out='OUTPUT',socket_type='NodeSocketFloat')
    n=g.nodes; o=n.new('NodeGroupOutput'); r=n.new('ShaderNodeValue'); r.name='radius'; p=n.new('ShaderNodeValue'); p.name='plan'
    geo=n.new('ShaderNodeNewGeometry'); d=n.new('ShaderNodeVectorMath'); d.operation='DISTANCE'; d.inputs[1].default_value=(17,17,0)
    fl=n.new('ShaderNodeVectorMath'); fl.operation='MULTIPLY'; fl.inputs[1].default_value=(1,1,.6)
    ns=n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=.12
    a=n.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=14
    m=n.new('ShaderNodeMapRange'); m.interpolation_type='SMOOTHSTEP'; m.inputs[1].default_value=-5; m.inputs[2].default_value=5
    s=n.new('ShaderNodeMath'); s.operation='SUBTRACT'; L=g.links.new
    L(geo.outputs['Position'],fl.inputs[0]);L(fl.outputs[0],d.inputs[0]);L(geo.outputs['Position'],ns.inputs['Vector']);L(ns.outputs[0],a.inputs[0]);L(d.outputs['Value'],a.inputs[2])
    L(r.outputs[0],s.inputs[0]);L(a.outputs[0],s.inputs[1]);L(s.outputs[0],m.inputs[0]);L(m.outputs[0],o.inputs[0]);L(p.outputs[0],o.inputs[1]); return g
G=gruppe()
def lage(nt,echt,clay=(.8,.8,.8),flach=(1,1,1)):
    n=nt.nodes;L=nt.links.new; g=n.new('ShaderNodeGroup'); g.node_tree=G
    c=n.new('ShaderNodeBsdfDiffuse'); c.inputs[0].default_value=(*clay,1); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*flach,1)
    m1=n.new('ShaderNodeMixShader');m2=n.new('ShaderNodeMixShader')
    L(g.outputs['Welle'],m1.inputs[0]);L(c.outputs[0],m1.inputs[1]);L(echt,m1.inputs[2]);L(g.outputs['Plan'],m2.inputs[0]);L(m1.outputs[0],m2.inputs[1]);L(e.outputs[0],m2.inputs[2])
    o=[x for x in n if x.type=='OUTPUT_MATERIAL'][0]; L(m2.outputs[0],o.inputs[0])
def mat(name,col,rough=.7,metal=0,clay=(.8,.8,.8),flach=(1,1,1),emi=0,bump=0,putz=0,coat=0):
    m=D.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); L=m.node_tree.links.new; n.new('ShaderNodeOutputMaterial')
    b=n.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat
    if emi: b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emi
    if putz or bump:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=putz or 3; t.inputs['Detail'].default_value=6; co=n.new('ShaderNodeNewGeometry'); L(co.outputs['Position'],t.inputs['Vector'])
        mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.45; mx.inputs[6].default_value=(*col,1); L(t.outputs[0],mx.inputs[7]); L(mx.outputs[2],b.inputs['Base Color'])
        if bump: bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.03; L(t.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    lage(m.node_tree,b.outputs[0],clay,flach); return m
hx=lambda s:tuple((int(s[i:i+2],16)/255)**2.2 for i in(0,2,4))
M=dict(
 strasse=mat('strasse',hx('2b2e34'),.38,clay=(.035,.035,.038),flach=(.0045,.0045,.0045),putz=.7,bump=.15),
 linie=mat('linie',hx('d9d9d6'),.6,clay=(.9,.9,.9)), geh=mat('geh',hx('8b8a88'),.75,putz=1.2,bump=.2),
 bord=mat('bord',hx('a5a39f'),.8), hof=mat('hof',hx('4b5348'),.9,putz=.8),
 rahmen=mat('rahmen',hx('e9e7e2'),.5), glas=mat('glas',(.02,.03,.045),.06,clay=(.42,.42,.43)),
 dunkelholz=mat('dunkelholz',hx('2a1c18'),.45), sims=mat('sims',hx('dcd8cf'),.7,putz=2), blech=mat('blech',hx('5a6068'),.35,.8),
 blech2=mat('blech2',hx('3a0f0a'),.5),
 schorn=mat('schorn',hx('7c4437'),.85,putz=4,bump=.3), gummi=mat('gummi',(.012,.012,.012),.7,clay=(.2,.2,.2)),
 rot=mat('rot',hx('c4301c'),.6), weiss=mat('weiss',hx('efece6'),.6), scheinw=mat('scheinw',(1,.95,.85),emi=9), ruck=mat('ruck',(1,.03,.02),emi=5),
 schild=mat('schild',(1,.82,.7),emi=1.25), birne=mat('birne',(1,.66,.36),emi=5), innen=mat('innen',hx('b9764a'),.7,putz=2), boden=mat('boden',hx('6b3f28'),.5), theke=mat('theke',hx('241512'),.4))
for i,(c,e) in enumerate([((1,.70,.44),1.05),((1,.80,.60),.8),((1,.60,.36),.6)]):
    m=M[f'licht{i}']=mat(f'licht{i}',c,clay=(.42,.42,.43),emi=e); nt=m.node_tree; p=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0]
    oi=nt.nodes.new('ShaderNodeObjectInfo'); tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); a=nt.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.45; a.inputs[2].default_value=.35; b_=nt.nodes.new('ShaderNodeMath'); b_.operation='MULTIPLY_ADD'; b_.inputs[1].default_value=.55*e
    nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],a.inputs[0]); nt.links.new(oi.outputs['Random'],b_.inputs[0]); nt.links.new(a.outputs[0],b_.inputs[2]); nt.links.new(b_.outputs[0],p.inputs['Emission Strength'])
PUTZ=[mat(f'putz{i}',hx(c),.85,putz=.35,bump=.12) for i,c in enumerate(['b9a88f','a7aeb4','c2b5a5','8f9aa0','b48f7f','9c9488','c9c3b8','7d8890'])]
DACH=[mat(f'dach{i}',hx(c),.8,putz=2.5,bump=.5) for i,c in enumerate(['6b3a2f','4a4d55','57352d','3c4048'])]
LACK=[mat(f'lack{i}',hx(c),.25,.3,coat=1,clay=k) for i,(c,k) in enumerate([('e8e8e6',(.9,)*3),('15161a',(.1,)*3),('6e747b',(.45,)*3),('2c3a4c',(.3,)*3),('e8e8e6',(.9,)*3)])]
# ---------- Geometrie ----------
def mesh(name,vs,fs,mats,mi=None):
    m=D.meshes.new(name); m.from_pydata(vs,[],fs); [m.materials.append(x) for x in mats]
    if mi: m.polygons.foreach_set('material_index',mi)
    m.update(); return m
class B: # Sammelnetz
    def __init__(s): s.v=[];s.f=[];s.m=[]
    def box(s,x0,y0,z0,x1,y1,z1,m=0):
        i=len(s.v); s.v+=[(x,y,z) for z in(z0,z1) for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1))]
        s.f+=[(i,i+3,i+2,i+1),(i+4,i+5,i+6,i+7)]+[(i+k,i+(k+1)%4,i+4+(k+1)%4,i+4+k) for k in range(4)]; s.m+=[m]*6
    def poly(s,vs,m=0): i=len(s.v); s.v+=vs; s.f.append(tuple(range(i,i+len(vs)))); s.m.append(m)
    def bau(s,n,mats): return mesh(n,s.v,s.f,mats,s.m)
def ob(me,loc=(0,0,0),rot=0,sc=(1,1,1),par=None,bevel=0):
    o=D.objects.new(me.name,me); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(0,0,rot); o.scale=sc
    if par: o.parent=par
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=2; b.limit_method='ANGLE'
    return o
# Fenster (Ursprung Mitte unten, Blick -y)
def fenster(n,g,w=1.25,h=1.75):
    b=B(); b.box(-w/2,.02,0,w/2,.06,h,1); t=.09
    for x in(-w/2,-t/2,w/2-t): b.box(x,-.05,0,x+t,.05,h)
    for z in(0,h*.68,h-t): b.box(-w/2,-.05,z,w/2,.05,z+t)
    b.box(-w/2-.18,-.24,-.14,w/2+.18,.03,0,2); b.box(-w/2-.16,-.1,h,w/2+.16,.03,h+.16,2)
    return b.bau(n,[M['rahmen'],g,M['sims']])
FE=[fenster('f0',M['glas']),fenster('f1',M['licht0']),fenster('f2',M['licht1']),fenster('f3',M['licht2'])]
WACHS=[]
def haus(cx,cy,w,d,fl,rot,p,da,ghoehe=3.3,seiten='vhlr',laden=True):
    e=D.objects.new('haus',None); S.collection.objects.link(e); e.location=(cx,cy,.15); e.rotation_euler=(0,0,rot); H=4.2+(fl-1)*ghoehe
    b=B(); b.box(-w/2,-d/2,0,w/2,d/2,H); 
    b.box(-w/2-.12,-d/2-.12,3.95,w/2+.12,d/2+.12,4.15,2); b.box(-w/2-.35,-d/2-.35,H-.3,w/2+.35,d/2+.35,H,2); b.box(-w/2-.06,-d/2-.06,0,w/2+.06,d/2+.06,.7,3)
    r=min(d*.36,5.2); o=.45; a=[(-w/2-o,-d/2-o,H),(w/2+o,-d/2-o,H),(w/2+o,d/2+o,H),(-w/2-o,d/2+o,H)]; k=min(w*.3,3.2); f1=(-w/2+k,0,H+r); f2=(w/2-k,0,H+r)
    b.poly([a[0],a[1],f2,f1],1); b.poly([a[2],a[3],f1,f2],1); b.poly([a[1],a[2],f2],1); b.poly([a[3],a[0],f1],1)
    for x in random.sample([-.3,-.1,.12,.32],2): b.box(w*x-.35,-.2+random.uniform(-1.5,1.5),H+r*.3,w*x+.35,.7,H+r+1.1,4)
    n=max(2,int((w-3)/3.4))
    for i in range(n): # Gauben
        x=(i-(n-1)/2)*3.4
        for s in(-1,1):
            y=s*d*.33; b.box(x-.85,min(y,y-s*2.2),H+.5,x+.85,max(y,y-s*2.2),H+2.2,0); b.box(x-1.05,min(y+s*.2,y-s*2.2),H+2.2,x+1.05,max(y+s*.2,y-s*2.2),H+2.35,5)
            q=ob(random.choices(FE,[5,2,2,1])[0],(x,y+s*.03,H+.72),0 if s<0 else math.pi,(.85,1,.72),e)
    ob(b.bau('haus',[p,da,M['sims'],M['schorn'],M['schorn'],M['blech']]),par=e)
    for s,L,q,ab in(('v',w,0,d/2),('h',w,math.pi,d/2),('r',d,math.pi/2,w/2),('l',d,-math.pi/2,w/2)):
        n=max(1,int((L-1.2)/2.7)); R=Matrix.Rotation(q,3,'Z')
        for i in range(n):
            x=(i-(n-1)/2)*(L-1.6)/max(n,1)
            for z in range(fl):
                if z==0:
                    if i%2: continue
                    ob(random.choices(FE,[4,1,1,1])[0],R@Vector((x+1.2 if i<n-1 else x,-ab-.02,.55)),q,(2.4 if i<n-1 else 1.2,1.5,1.62),e)
                else: ob(random.choices(FE,[6,2,2,1])[0],R@Vector((x,-ab-.02,4.2+(z-1)*ghoehe+.85)),q,par=e)
    WACHS.append(e); return e
# Boden
b=B(); R=150; b.box(-R,-R,-.3,R,R,0); ob(b.bau('strasse',[M['strasse']]))
b=B()
Kante=E
for sx in(-1,1):
    for sy in(-1,1):
        x0,x1=sorted((sx*W/2,sx*R));y0,y1=sorted((sy*W/2,sy*R)); b.box(x0,y0,-.1,x1,y1,.15,0)
        x0,x1=sorted((sx*(E+13),sx*R));y0,y1=sorted((sy*(E+13),sy*R)); b.box(x0,y0,.1,x1,y1,.18,1)
ob(b.bau('geh',[M['geh'],M['hof']]))
b=B() # Markierung
for i in range(-26,27):
    y=i*5.5
    if abs(y)>13:
        b.box(-.07,y-1.4,.004,.07,y+1.4,.012); b.box(y-1.4,-.07,.004,y+1.4,.07,.012)
for s in(-1,1):
    for i in range(9):
        q=-W/2+.75+i*(W-1.5)/8
        b.box(q-.27,s*(W/2+1.1),.004,q+.27,s*(W/2+4.1),.012); b.box(s*(W/2+1.1) if s>0 else s*(W/2+4.1),q-.27,.004,s*(W/2+4.1) if s>0 else s*(W/2+1.1),q+.27,.012)
    b.box(min(0,-s*W/2),s*(W/2+4.8)-.2,.004,max(0,-s*W/2),s*(W/2+4.8)+.2,.012); b.box(s*(W/2+4.8)-.2,min(0,s*W/2),.004,s*(W/2+4.8)+.2,max(0,s*W/2),.012)
ob(b.bau('linien',[M['linie']]))
# Haeuserzeilen
T=12.
def reihe(achse,sx,sy,start):
    p=start
    while p<118:
        w=random.uniform(13,19); c=p+w/2; fl=random.choice([4,4,5,5,6])
        if achse=='x': haus(sx*c,sy*(E+T/2),w,T,fl,0 if sy>0 else math.pi,random.choice(PUTZ),random.choice(DACH))
        else: haus(sx*(E+T/2),sy*c,w,T,fl,(-math.pi/2 if sx>0 else math.pi/2),random.choice(PUTZ),random.choice(DACH))
        p+=w+.05
for sx in(-1,1):
    for sy in(-1,1):
        eck=not(sx>0 and sy>0)
        if eck: haus(sx*(E+8),sy*(E+T/2),16,T,random.choice([4,5]),0 if sy>0 else math.pi,random.choice(PUTZ),random.choice(DACH))
        reihe('x',sx,sy,E+16.1 if eck else E+17.1); reihe('y',sx,sy,E+T+.1 if eck else E+14.1)
# ---------- Pizzeria an der Ecke ----------
PZ=D.objects.new('pizzeria',None); S.collection.objects.link(PZ); PZ.location=(E,E,.15); w,d=17,14; H=7.6; WACHS.append(PZ)
ziegel=mat('ziegel',hx('8e2a1c'),.8,putz=.5,bump=.2)
b=B()
b.box(0,0,3.7,w,d,H,0); b.box(0,d-.3,0,w,d,3.7,0); b.box(w-.3,0,0,w,d,3.7,0); b.box(.2,.2,.0,w,d,.06,3); b.box(.3,d-.4,.05,w-.3,d-.3,3.6,4); b.box(w-.4,.3,.05,w-.3,d-.3,3.6,4)
for x in(0,3.4,6.8,10.2,13.6,16.6): b.box(x,-.05,0,x+.4,.35,3.7,1)
for y in(3.3,6.6,9.9,13.6): b.box(-.05,y,0,.35,y+.4,3.7,1)
b.box(0,-.03,0,w,.3,.55,1); b.box(-.03,0,0,.3,d,.55,1); b.box(-.15,-.15,3.6,w+.1,d+.1,3.85,2); b.box(-.4,-.4,H-.3,w+.3,d+.3,H,2)
b.box(5,8,.05,14,9.1,1.15,5); b.box(4.8,7.9,1.15,14.2,9.2,1.22,1)
k=4.4; o=.5; a=[(-o,-o,H),(w+o,-o,H),(w+o,d+o,H),(-o,d+o,H)]; f1=(5.5,d/2,H+k); f2=(w-5.5,d/2,H+k)
b.poly([a[0],a[1],f2,f1],6); b.poly([a[2],a[3],f1,f2],6); b.poly([a[1],a[2],f2],6); b.poly([a[3],a[0],f1],6); b.box(12,8,H+1.5,13,9,H+5.6,7)
ob(b.bau('pizz',[ziegel,M['dunkelholz'],M['sims'],M['boden'],M['innen'],M['theke'],DACH[1],M['schorn']]),par=PZ)
for i in range(6): ob(random.choice(FE[1:3]),(1.6+i*2.75,-.02,4.5),0,(1.05,1,1.05),PZ)
for i in range(5): ob(random.choice(FE[1:3]),(-.02,1.5+i*2.75,4.5),-math.pi/2,(1.05,1,1.05),PZ)
# Markisen gestreift
def markise(L,rot,loc):
    b=B(); n=int(L/.42); q=L/n
    for i in range(n):
        x=i*q; p=[(0,3.62),(-.8,3.35),(-1.6,2.95),(-2.1,2.62)]
        for (y0,z0),(y1,z1) in zip(p,p[1:]): b.poly([(x,y1,z1),(x+q,y1,z1),(x+q,y0,z0),(x,y0,z0)],i%2)
        b.poly([(x,-2.1,2.62),(x,-2.12,2.34),(x+q/2,-2.12,2.24),(x+q,-2.12,2.34),(x+q,-2.1,2.62)],i%2)
    o=ob(b.bau('markise',[M['rot'],M['weiss']]),loc,rot,par=PZ); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.03
markise(w,0,(0,-.02,0)); markise(d,-math.pi/2,(-.02,d,0))
def schrift(t,size,loc,rot,m,ex=.05,par=None,font='geist'):
    c=D.curves.new(t,'FONT'); c.body=t; c.size=size; c.extrude=ex; c.align_x='CENTER'; c.font=D.fonts.load('geist-bold.ttf',check_existing=True); c.space_character=.96
    o=D.objects.new(t,c); S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.parent=par; c.materials.append(m); return o
for lo,ro,dx in(((7.6,-.30,H+.12),(math.pi/2,0,0),(0,-.13,0)),((-.30,6.6,H+.12),(math.pi/2,0,-math.pi/2),(-.13,0,0))):
    for m_,ex_,off in((M['blech2'],.12,(0,0,0)),(M['schild'],.004,dx)):
        q=schrift('PIZZERIA',1.9,tuple(a+b for a,b in zip(lo,off)),ro,m_,ex_,PZ); q.data.space_character=1.13
b=B(); rr=random.Random(3)
for x0 in(5.2,8.2,11.2): 
    for z in(1.5,2.1,2.7): b.box(x0,d-.62,z,x0+2.6,d-.4,z+.05,0)
    for z in(1.55,2.15,2.75):
        for i in range(17): q=x0+.1+i*.15; h=rr.uniform(.22,.42); b.box(q,d-.56,z,q+.085,d-.47,z+h,rr.choice([1,2,3,1]))
for x in(2.2,5.6,9.2,12.8):
    for y in(2.2,5.2): b.box(x-.45,y-.45,.72,x+.45,y+.45,.77,2); b.box(x-.05,y-.05,.05,x+.05,y+.05,.72,0); [b.box(x+u-.2,y-.2,.05,x+u+.2,y+.2,.48,0) or b.box(x+u*1.28-.03,y-.2,.48,x+u*1.28+.03,y+.2,.95,0) for u in(-.75,.75)]
b.box(5.3,9.0,1.22,6.4,9.15,1.5,3); b.box(1.2,d-.45,.9,3.6,d-.38,2.9,3)
ob(b.bau('einrichtung',[M['dunkelholz'],M['rot'],M['weiss'],mat('gruen',hx('27452f'),.3)]),par=PZ)
kugel=None
def kug(loc,r,m,par):
    global kugel
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=1) if kugel is None else None
    if kugel is None: kugel=C.object.data; D.objects.remove(C.object); kugel.materials.append(None)
    o=D.objects.new('k',kugel); S.collection.objects.link(o); o.location=loc; o.scale=(r,)*3; o.parent=par; o.material_slots[0].link='OBJECT'; o.material_slots[0].material=m; return o
for x in(2,5,8,11,14):
    for y in(3,6): kug((x,y,2.5),.17,M['birne'],PZ)
for i in range(34): # Lichterkette ueber der Terrasse
    t=i/33; x=-3.6+t*21; kug((x,-3.4,3.35-.35*abs(math.sin(t*math.pi*4))),.055,M['birne'],PZ); 
for i in range(26):
    t=i/25; kug((-3.4,-3.4+t*17,3.35-.35*abs(math.sin(t*math.pi*3))),.055,M['birne'],PZ)
def lampe(loc,e,c,r,par):
    l=D.lights.new('l','POINT'); l.energy=0; l.color=c; l.shadow_soft_size=r; o=D.objects.new('l',l); S.collection.objects.link(o); o.location=loc; o.parent=par; LAMPEN.append((l,e)); return o
LAMPEN=[]
for x in(3,8.5,14): lampe((x,3.6,2.8),260,(1,.66,.38),.4,PZ); lampe((x,-1.3,2.4),70,(1,.7,.45),.3,PZ)
for y in(4,10): lampe((-1.3,y,2.4),70,(1,.7,.45),.3,PZ)
# ---------- Poly Haven ----------
def ph(k):
    with D.libraries.load(f'ph/{k}/{k}.blend') as (a,z): z.objects=a.objects
    c=D.collections.new(k); os_=[o for o in z.objects if o and o.type=='MESH']
    for o in os_: c.objects.link(o)
    for o in os_:
        for s in o.material_slots:
            m=s.material
            if not m or m.get('ok') or not m.node_tree: continue
            m['ok']=1; ou=[n for n in m.node_tree.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output][0]
            if ou.inputs[0].links:
                q=ou.inputs[0].links[0].from_socket
                if 'tree' in k: continue
                lage(m.node_tree,q)
    return c
def setz(c,loc,rot=0,s=1,par=None):
    o=D.objects.new(c.name,None); o.instance_type='COLLECTION'; o.instance_collection=c; S.collection.objects.link(o); o.location=loc; o.rotation_euler=(0,0,rot); o.scale=(s,)*3; o.parent=par; return o
tisch=ph('outdoor_table_chair_set_01'); laterne=ph('street_lamp_01'); kasten=ph('planter_box_01')
for i in range(4): setz(tisch,(1.6+i*4.4,-2.0,0),random.uniform(-.3,.3),1,PZ)
for i in range(3): setz(tisch,(-2.0,2.4+i*4.4,0),1.57+random.uniform(-.3,.3),1,PZ)
def groesse(c):
    P=[o.matrix_world@Vector(q) for o in c.objects for q in o.bound_box]; return [max(p[i] for p in P)-min(p[i] for p in P) for i in range(3)]
print('Groessen',[(c.name,[round(x,2) for x in groesse(c)]) for c in(tisch,laterne,kasten)])
# Baeume: viele kleine Blaetter auf Kugelhaufen
laub=[mat(f'laub{i}',hx(c),.7,clay=(.72,.72,.72)) for i,c in enumerate(['3d5a36','2f4a2f','51703f'])]
def baum(seed):
    r=np.random.default_rng(seed); b=B(); K=[(r.uniform(-1,1),r.uniform(-1,1),r.uniform(3.6,5.6),r.uniform(.9,1.5)) for _ in range(11)]
    for x,y,z,s in K:
        for _ in range(520):
            v=r.normal(size=3); v/=np.linalg.norm(v); c=np.array([x,y,z])*1.0+v*s*r.uniform(.72,1.05); u=np.cross(v,r.normal(size=3)); u/=np.linalg.norm(u); q=np.cross(u,v)+v*r.uniform(-.6,.6); g=r.uniform(.09,.17)
            b.poly([tuple(c-u*g),tuple(c-q*g*.6),tuple(c+u*g),tuple(c+q*g*.6)],int(r.integers(0,3)))
    n=8
    for i in range(n):
        a0,a1=2*math.pi*i/n,2*math.pi*(i+1)/n; b.poly([(.17*math.cos(a0),.17*math.sin(a0),0),(.17*math.cos(a1),.17*math.sin(a1),0),(.09*math.cos(a1),.09*math.sin(a1),4.4),(.09*math.cos(a0),.09*math.sin(a0),4.4)],3)
    return b.bau('baum',laub+[M['dunkelholz']])
BA=[baum(i) for i in range(4)]; BAUM=[]
for s in(-1,1):
    for t in(-1,1):
        for i in range(7):
            p=E+9+i*12.5+random.uniform(-1,1)
            for q in((s*(W/2+1),t*p),(t*p,s*(W/2+1))):
                if q[0]>0 and q[1]>0 and min(p,99)<E+15: continue
                if any((q[0]-a)**2+(q[1]-c_)**2<49 for a,c_ in((-2,-19),(-3.5,-23),(-5,-21),(-5.5,-20),(-6.2,-17),(-6.6,-14.6))): continue
                o=ob(random.choice(BA),(q[0],q[1],.15),random.uniform(0,6),(random.uniform(.95,1.3),)*3); BAUM.append(o)
        for i in range(4):
            p=E+3+i*25; BAUM.append(setz(laterne,(s*(W/2+.6),t*p,.15),0 if s>0 else math.pi))
            if i<3: lampe((s*(W/2-.2),t*p,5.2),160,(1,.72,.45),.25,None)
# ---------- Autos ----------
def auto(l,i):
    b=B(); 
    def loft(prof,yb,m): # prof: Liste (x,z,halbe Breite)
        n=len(prof); L=[(x,-hw,z) for x,z,hw in prof]; Rr=[(x,hw,z) for x,z,hw in prof]; b.poly(L,m); b.poly(Rr[::-1],m)
        for k in range(n): q=(k+1)%n; b.poly([L[q],L[k],Rr[k],Rr[q]],m)
    loft([(-2.2,.32,.84),(-2.26,.62,.88),(-2.15,.95,.84),(-1.35,1.02,.88),(1.0,.98,.88),(2.0,.8,.82),(2.24,.6,.78),(2.2,.32,.78)],0,0)
    loft([(-1.95,.95,.78),(-1.35,1.42,.64),(.1,1.46,.64),(1.05,.96,.78)],0,1)
    loft([(-1.32,1.42,.62),(-1.2,1.49,.6),(.0,1.51,.6),(.12,1.46,.62)],0,0)
    o=ob(b.bau(f'auto{i}',[l,M['glas']]),bevel=.09); o.modifiers['b'].segments=4
    q=o.modifiers.new('n','WEIGHTED_NORMAL'); [setattr(p,'use_smooth',True) for p in o.data.polygons]
    c=B()
    for x in(-1.38,1.38):
        for y in(-.86,.68):
            for k in range(20):
                a0,a1=2*math.pi*k/20,2*math.pi*(k+1)/20; z=lambda a:(x+.34*math.cos(a),.34+.34*math.sin(a)); (xa,za),(xb,zb)=z(a0),z(a1)
                c.poly([(xa,y,za),(xb,y,zb),(xb,y+.2,zb),(xa,y+.2,za)],0); c.poly([(x,y+.0,.34),(xa,y,za),(xb,y,zb)],0); c.poly([(x,y+.2,.34),(xb,y+.2,zb),(xa,y+.2,za)],0)
    for s in(-1,1): c.box(2.14,s*.6-.17,.6,2.27,s*.6+.17,.7,1); c.box(-2.29,s*.62-.2,.72,-2.2,s*.62+.2,.82,2)
    ob(c.bau(f'rad{i}',[M['gummi'],M['scheinw'],M['ruck']]),par=o); return o
AUTO=[]
def fahr(i,achse,spur,start,tempo): AUTO.append((auto(LACK[i%5],len(AUTO)),achse,spur,start,tempo))
for k,(i,a,s,st,v) in enumerate([(0,'y',2.7,-19,9),(1,'y',2.7,-31,9),(4,'y',2.7,-4,9),(2,'y',-2.7,62,-8.5),(0,'y',-2.7,76,-8.5),(3,'y',-2.7,99,-8.5),(1,'x',-2.7,-19,0),(0,'x',2.7,20,0),(2,'x',2.7,27,0),(4,'x',-2.7,-26.5,0)]): fahr(i,a,s,st,v)
# ---------- Schrift im Raum ----------
tm=D.materials.new('text'); tm.use_nodes=True; n=tm.node_tree.nodes; n.clear(); o=n.new('ShaderNodeOutputMaterial'); e=n.new('ShaderNodeEmission'); e.inputs[1].default_value=1.0; tm.node_tree.links.new(e.outputs[0],o.inputs[0])
TX=[schrift('Direkt',5.15,(0,0,0),(0,0,0),tm,.0),schrift('daneben.',5.15,(0,0,0),(0,0,0),tm,.0)]
for x in TX: x.visible_diffuse=x.visible_glossy=x.visible_shadow=False
# ---------- Licht, Kamera ----------
su=D.lights.new('sonne','SUN'); su.angle=.03; so=D.objects.new('sonne',su); S.collection.objects.link(so); so.rotation_euler=(math.radians(48),0,math.radians(-52))
w_=D.worlds.new('w'); S.world=w_; w_.use_nodes=True; bg=w_.node_tree.nodes['Background']
wn=w_.node_tree; gc=wn.nodes.new('ShaderNodeNewGeometry'); sx=wn.nodes.new('ShaderNodeSeparateXYZ'); mr=wn.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=0; mr.inputs[2].default_value=-.62; HM=wn.nodes.new('ShaderNodeMix'); HM.data_type='RGBA'
wn.links.new(gc.outputs['Incoming'],sx.inputs[0]); wn.links.new(sx.outputs[2],mr.inputs[0]); wn.links.new(mr.outputs[0],HM.inputs[0]); wn.links.new(HM.outputs[2],bg.inputs[0])
cam=D.cameras.new('k'); co=D.objects.new('k',cam); S.collection.objects.link(co); S.camera=co; cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.clip_end=800; cam.lens=38
def st(t,a,b): t=max(0,min(1,(t-a)/(b-a))); return t*t*t*(t*(6*t-15)+10)
mix=lambda a,b,t:a+(b-a)*t
def kurve(t,K):
    if t<=K[0][0]: return np.array(K[0][1],float)
    if t>=K[-1][0]: return np.array(K[-1][1],float)
    P=[np.array(k[1],float) for k in K]; X=[k[0] for k in K]
    i=max(j for j in range(len(X)) if X[j]<=t); 
    def m(j): return np.zeros_like(P[0]) if j in(0,len(X)-1) else (P[j+1]-P[j-1])/(X[j+1]-X[j-1])
    h=X[i+1]-X[i]; u=(t-X[i])/h; return (2*u**3-3*u*u+1)*P[i]+(u**3-2*u*u+u)*h*m(i)+(3*u*u-2*u**3)*P[i+1]+(u**3-u*u)*h*m(i+1)
# Kamera: Ort, Blickpunkt, Drehung (Grad, 0 = +y oben)
KA=[(0,(0,-.01,92,0,0,0,30)),(1.0,(0,-.5,84,0,0,0,24)),(2.0,(-1,-14,62,2,2,0,10)),(3.0,(-3.5,-23,28,7,7,3,2)),(3.9,(-5.5,-20,8.5,12,12,7.4,0)),(5.6,(-6.6,-14.6,3.2,12.8,13,8.7,0))]
def zustand(f):
    t=f/60; v=kurve(t,KA); p=Vector(v[:3]); z=Vector(v[3:6]); r=(z-p).normalized(); p=p+Vector((r.x,r.y,0))*(max(0,min(1,(t-5.2)/3.2))**2*2.2)
    oben=Vector((math.sin(math.radians(v[6])),math.cos(math.radians(v[6])),0)); k=max(0,min(1,(abs(r.z)-.55)/.4)); up=(Vector((0,0,1))*(1-k)+oben*k).normalized() if k<1 else oben
    x=r.cross(up).normalized(); y=x.cross(r); M4=Matrix((x,y,-r)).transposed().to_4x4(); M4.translation=p; return t,M4
def setze(f,key=True):
    t,m=zustand(f); co.matrix_world=m; K=lambda o,p:o.keyframe_insert(p,frame=f)
    K(co,'location'); co.rotation_mode='QUATERNION'; co.rotation_quaternion=m.to_quaternion(); K(co,'rotation_quaternion')
    g=G.nodes; g['plan'].outputs[0].default_value=1-st(t,.25,.95); K(g['plan'].outputs[0],'default_value'); w=max(0,min(1,(t-1.6)/1.75)); g['radius'].outputs[0].default_value=mix(-3,58,w*w*(3-2*w)*.5+w*.5)+170*st(t,2.9,3.9); K(g['radius'].outputs[0],'default_value')
    n=st(t,1.9,3.45); su.energy=mix(3.1,.12,n); K(su,'energy'); su.color=(1,mix(.98,.7,n),mix(.95,.55,n)); K(su,'color')
    HM.inputs[6].default_value=(mix(.95,.50,n),mix(.97,.36,n),mix(1,.42,n),1); HM.inputs[7].default_value=(mix(.95,.035,n),mix(.97,.09,n),mix(1,.27,n),1); bg.inputs[1].default_value=mix(.75,.62,n); K(HM.inputs[6],'default_value'); K(HM.inputs[7],'default_value'); K(bg.inputs[1],'default_value')
    for l,e in LAMPEN: l.energy=e*n; K(l,'energy')
    for o in WACHS:
        q=math.hypot(o.location.x-8,o.location.y-8); a=.45+q*.010; u=max(0,min(1,(t-a)/.85)); s=1-math.exp(-6.5*u)*math.cos(7.5*u)*(1-u) if u>0 else 0; o.scale=(1,1,max(.002,s)); K(o,'scale')
    for o in BAUM:
        q=math.hypot(o.location.x,o.location.y); a=.8+q*.010; u=max(0,min(1,(t-a)/.7)); s=1-math.exp(-6*u)*math.cos(8*u)*(1-u) if u>0 else 0; s0=o.get('g') or o.scale.x; o['g']=s0; o.scale=(max(.001,s0*s),)*3; K(o,'scale')
    for o,ax,sp,sta,v in AUTO:
        h=sta+v*(t+.3); o.location=(sp,h,.0) if ax=='y' else (h,sp,0); o.rotation_euler=(0,0,(math.pi/2 if sp>0 else -math.pi/2) if ax=='y' else (0 if sp<0 else math.pi)); K(o,'location'); K(o,'rotation_euler')
e4=zustand(330)[1]; q4=e4.to_quaternion()
def text():
    r=q4@Vector((0,0,-1)); x=q4@Vector((1,0,0)); 
    flach=Vector((r.x,r.y,0)).normalized(); base=e4.translation+flach*46
    for i,o in enumerate(TX):
        o.rotation_euler=(math.pi/2,0,math.atan2(flach.y,flach.x)-math.pi/2); li=Vector((-flach.y,flach.x,0)); ziel=Vector((base.x+li.x*1.3,base.y+li.y*1.3,24.0-i*4.6))
        for f in range(210,340,1):
            u=max(0,min(1,(f-222-i*9)/42)); s=1-(1-u)**4; o.location=ziel-Vector((0,0,(1-s)*17)); o.keyframe_insert('location',frame=f)
text()
for x in TX:
    x.hide_render=True; x.keyframe_insert('hide_render',frame=0); x.hide_render=False; x.keyframe_insert('hide_render',frame=221)

# ---------- Ende: Text wechselt, in der Pizzeria gehen die Lichter aus ----------
def raumtext():
    r=q4@Vector((0,0,-1)); flach=Vector((r.x,r.y,0)).normalized(); base=e4.translation+flach*46; li=Vector((-flach.y,flach.x,0))
    TN=[schrift('Nur ohne',5.15,(0,0,0),(0,0,0),tm,.0),schrift('Website.',5.15,(0,0,0),(0,0,0),tm,.0)]
    for x in TN: x.visible_diffuse=x.visible_glossy=x.visible_shadow=False
    for i,o in enumerate(TX+TN):
        j=i%2; o.rotation_euler=(math.pi/2,0,math.atan2(flach.y,flach.x)-math.pi/2); ziel=Vector((base.x+li.x*1.3,base.y+li.y*1.3,24.0-j*4.6))
        for f in range(326,440):
            if i<2: u=max(0,min(1,(f-334-(1-j)*5)/26)); d=u**3*14.5
            else: u=max(0,min(1,(f-364-j*8)/40)); d=(1-u)**4*13.5
            o.location=ziel-Vector((0,0,d)); o.keyframe_insert('location',frame=f)
        o.hide_render=False; o.keyframe_insert('hide_render',frame=327 if i<2 else 364)
        o.hide_render=(i<2); o.keyframe_insert('hide_render',frame=(361+5*(1-i%2)) if i<2 else 600)
        if i>1: o.hide_render=True; o.keyframe_insert('hide_render',frame=0)
raumtext()
for o in [z for y in AUTO[3:6] for z in (y[0],*y[0].children_recursive)]:
    o.hide_render=False; o.keyframe_insert('hide_render',frame=300); o.hide_render=True; o.keyframe_insert('hide_render',frame=301)
def stufe(f,a,zuck=False):
    if zuck: return {0:.15,1:.15,2:1,3:.9,4:.1,5:.1,6:.7,7:.45}.get(int((f-a)//2),0 if f>=a else 1)
    return max(0,min(1,1-(f-a)/5))
KOP={}
def aus(o,a,zuck=False):
    for sl in o.material_slots:
        m=sl.material
        if not m or not (m.name.startswith('licht') or m.name in('schild','birne')): continue
        k=(m.name,a)
        if k not in KOP:
            n=m.copy(); KOP[k]=n; nt=n.node_tree; p=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0]; e=p.inputs['Emission Strength']; mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'
            if e.links: nt.links.new(e.links[0].from_socket,mu.inputs[0])
            else: mu.inputs[0].default_value=e.default_value
            nt.links.new(mu.outputs[0],e); bc=p.inputs['Base Color']; c0=tuple(bc.default_value); dk=(.02,.03,.045,1); ro=p.inputs['Roughness']
            for f in range(a-1,a+22):
                q=stufe(f,a,zuck); mu.inputs[1].default_value=q; mu.inputs[1].keyframe_insert('default_value',frame=f); bc.default_value=[x*q+y*(1-q) for x,y in zip(c0,dk)]; bc.keyframe_insert('default_value',frame=f); ro.default_value=.7*q+.12*(1-q); ro.keyframe_insert('default_value',frame=f)
        sl.link='OBJECT'; sl.material=KOP[k]
FO=[o for o in PZ.children if o.type=='MESH' and o.data.name[:2] in('f0','f1','f2','f3')]
random.Random(5).shuffle(FO)
for i,o in enumerate(FO): aus(o,394+i*4)
for o in PZ.children:
    if o.data is kugel: aus(o,440 if o.scale.x>.1 else 430)
    if o.name.startswith('PIZZERIA'): aus(o,448,True)
def lampen_aus(f):
    for i,(l,e) in enumerate(LAMPEN[:8]):
        a=440 if i in(0,2,4) else 432; l.energy=e*stufe(f,a); l.keyframe_insert('energy',frame=f)
S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=int(A.get('spp',24)); c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=3; c.transparent_max_bounces=4; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_light_tree=True
S.render.use_persistent_data=True; S.render.resolution_x=1080; S.render.resolution_y=1920; S.render.resolution_percentage=int(A.get('proz',100)); S.render.use_motion_blur=A.get('mb','1')=='1'; S.render.motion_blur_shutter=.5; S.render.fps=60
S.view_settings.view_transform='Standard'; S.render.image_settings.file_format='PNG'; S.render.threads_mode='FIXED'; S.render.threads=int(A.get('thr',4))
import time
F=eval(A['f']); F=list(F)
for f in sorted({g for x in F for g in(x-1,x,x+1)}): (setze(f),lampen_aus(f))
for f in F:
    import os
    p=f"{A['out']}/{f:04d}.png"
    if os.path.exists(p): continue
    t=time.time(); S.frame_set(f); S.render.filepath=os.path.abspath(p); bpy.ops.render.render(write_still=True); print('BILD',f,round(time.time()-t,1),flush=True)
