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
 blech2=mat('blech2',hx('10201b'),.5),
 schorn=mat('schorn',hx('7c4437'),.85,putz=4,bump=.3), gummi=mat('gummi',(.012,.012,.012),.7,clay=(.2,.2,.2)),
 rot=mat('rot',hx('1f5a47'),.6), weiss=mat('weiss',hx('efece6'),.6), scheinw=mat('scheinw',(1,.95,.85),emi=9), ruck=mat('ruck',(1,.03,.02),emi=5),
 schild=mat('schild',(1,.82,.7),emi=1.25), birne=mat('birne',(1,.66,.36),emi=5), innen=mat('innen',hx('b9764a'),.7,putz=2), boden=mat('boden',hx('6b3f28'),.5), theke=mat('theke',hx('241512'),.4))
for i,(c,e) in enumerate([((1,.70,.44),1.05),((1,.80,.60),.8),((1,.60,.36),.6)]):
    m=M[f'licht{i}']=mat(f'licht{i}',c,clay=(.42,.42,.43),emi=e); nt=m.node_tree; p=[x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'][0]
    oi=nt.nodes.new('ShaderNodeObjectInfo'); tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); a=nt.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.45; a.inputs[2].default_value=.35; b_=nt.nodes.new('ShaderNodeMath'); b_.operation='MULTIPLY_ADD'; b_.inputs[1].default_value=.55*e
    nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],a.inputs[0]); nt.links.new(oi.outputs['Random'],b_.inputs[0]); nt.links.new(a.outputs[0],b_.inputs[2]); nt.links.new(b_.outputs[0],p.inputs['Emission Strength'])
PUTZ=[mat(f'putz{i}',hx(c),.85,putz=.35,bump=.12,flach=(.80,.81,.83)) for i,c in enumerate(['b9a88f','a7aeb4','c2b5a5','8f9aa0','b48f7f','9c9488','c9c3b8','7d8890'])]
DACH=[mat(f'dach{i}',hx(c),.8,putz=2.5,bump=.5,flach=(.80,.81,.83)) for i,c in enumerate(['6b3a2f','4a4d55','57352d','3c4048'])]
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
ziegel=mat('ziegel',hx('24493d'),.75,putz=.5,bump=.15)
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
        x=i*q; p=[(0,4.02),(-.45,3.9),(-.85,3.74),(-1.1,3.6)]
        for (y0,z0),(y1,z1) in zip(p,p[1:]): b.poly([(x,y1,z1),(x+q,y1,z1),(x+q,y0,z0),(x,y0,z0)],i%2)
        b.poly([(x,-1.1,3.6),(x,-1.12,3.42),(x+q/2,-1.12,3.35),(x+q,-1.12,3.42),(x+q,-1.1,3.6)],i%2)
    o=ob(b.bau('markise',[M['rot'],M['weiss']]),loc,rot,par=PZ); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.03
markise(w,0,(0,-.02,0)); markise(d,-math.pi/2,(-.02,d,0))
def schrift(t,size,loc,rot,m,ex=.05,par=None,font='geist'):
    c=D.curves.new(t,'FONT'); c.body=t; c.size=size; c.extrude=ex; c.align_x='CENTER'; c.font=D.fonts.load('geist-bold.ttf',check_existing=True); c.space_character=.96
    o=D.objects.new(t,c); S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.parent=par; c.materials.append(m); return o
for lo,ro,dx in(((7.6,-.30,H+.12),(math.pi/2,0,0),(0,-.13,0)),((-.30,6.6,H+.12),(math.pi/2,0,-math.pi/2),(-.13,0,0))):
    for m_,ex_,off in((M['blech2'],.12,(0,0,0)),(M['schild'],.004,dx)):
        q=schrift('MORGENDUFT',1.5,tuple(a+b for a,b in zip(lo,off)),ro,m_,ex_,PZ); q.data.space_character=1.1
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
# Neu: C = vom leuchtenden Dach zur Karte (1112..1232, endet genau wie Bild 312), D = Sturz von der Karte ins Fenster (1300..1370)
KC=[(1100,(-3.0,-22.2,4.7,16.8,12.5,9.8,0)),(1152,(-3.6,-22.6,4.9,16.8,12.5,9.6,0)),(1190,(-6.5,-17,30,11,11,6,4)),(1232,tuple(kurve(312,KA)))]
KD=[(1300,tuple(kurve(412,KA))),(1330,(3,-12,40,12,10,3,6)),(1350,(11.5,-10.5,7.5,18.6,11,4.4,0)),(1364,(CX-.4,FY-AB-1.4,FZ+.12,CX,FY,FZ,0)),(1370,FENC)]
def bahn(f):
    if f<600: return kurve(f,KA)
    if f<1100: return kurve(f,KB)
    if f<1290: q=st(f,1112,1146); return kurve(f-300,KB)*(1-q)+kurve(f,KC)*q
    return kurve(f,KD)
def zustand(f):
    v=bahn(f); p=Vector(v[:3]); z=Vector(v[3:6]); r=(z-p).normalized()
    oben=Vector((math.sin(math.radians(v[6])),math.cos(math.radians(v[6])),0)); k=max(0,min(1,(-r.z-.55)/.4)) if r.z<0 else 0; up=(Vector((0,0,1))*(1-k)+oben*k).normalized() if k<1 else oben
    x=r.cross(up).normalized(); y=x.cross(r); M4=Matrix((x,y,-r)).transposed().to_4x4(); M4.translation=p; return M4
LAND=[768,780,792,804,816]
def setze(f):
    m=zustand(f); co.location=m.translation; co.rotation_quaternion=m.to_quaternion(); K=lambda o,p,**k:o.keyframe_insert(p,frame=f,**k); K(co,'location'); K(co,'rotation_quaternion')
    # Stadt-Zeit: 6 = Abend, 0 = flache Karte
    t=6-6*max(0,min(1,(f-238)/72)) if f<600 else 6
    if 1100<f<1290: t=6-6*max(0,min(1,(f-1166)/62))
    if f>=1290: t=6*max(0,min(1,(f-1301)/42))
    fz=f if f<1100 else f-300 if f<1290 else 1400
    g=G.nodes; g['plan'].outputs[0].default_value=1-st(t,.25,1.3); K(g['plan'].outputs[0],'default_value'); w=max(0,min(1,(t-1.6)/1.75)); g['radius'].outputs[0].default_value=mix(-3,58,w*w*(3-2*w)*.5+w*.5)+170*st(t,2.9,3.9); K(g['radius'].outputs[0],'default_value')
    n=st(t,1.9,3.45); su.energy=mix(3.1,.12,n); K(su,'energy'); su.color=(1,mix(.98,.7,n),mix(.95,.55,n)); K(su,'color')
    HM.inputs[6].default_value=(mix(.95,.30,n),mix(.97,.33,n),mix(1,.44,n),1); HM.inputs[7].default_value=(mix(.95,.018,n),mix(.97,.06,n),mix(1,.17,n),1); bg.inputs[1].default_value=mix(.75,.58,n); K(HM.inputs[6],'default_value'); K(HM.inputs[7],'default_value'); K(bg.inputs[1],'default_value')
    hell=sum(max(0,min(1,(fz-a)/8)) for a in LAND)/5 if f>600 else 0
    for l,e_ in LAMPEN: l.energy=e_*n*(1+.5*hell); K(l,'energy')
    for o in WACHS:
        q=math.hypot(o.location.x-8,o.location.y-8); a=.45+q*.010; u=max(0,min(1,(t-a)/.85)); s=1-math.exp(-6.5*u)*math.cos(7.5*u)*(1-u) if u>0 else 0; o.scale=(1,1,max(.002,s)); K(o,'scale')
    for o in BAUM:
        q=math.hypot(o.location.x,o.location.y); a=.8+q*.010; u=max(0,min(1,(t-a)/.7)); s=1-math.exp(-6*u)*math.cos(8*u)*(1-u) if u>0 else 0; s0=o.get('g') or o.scale.x; o['g']=s0; o.scale=(max(.001,s0*s),)*3; K(o,'scale')
    tt=(f-60)/60 if f<600 else (f-720)/60
    if 1100<f<1290: tt=mix((812-720)/60,(312-60)/60,(f-1112)/120)
    if f>=1290: tt=(412-60+f-1300)/60
    for o,ax,sp,sta,v in AUTO:
        h=sta+v*(tt+.3); o.location=(sp,h,.0) if ax=='y' else (h,sp,0); o.rotation_euler=(0,0,(math.pi/2 if sp>0 else -math.pi/2) if ax=='y' else (0 if sp<0 else math.pi)); K(o,'location'); K(o,'rotation_euler')
    # Sterne: dunkel, dann fliegen sie von der Kamera aufs Dach
    for i,(o,m_,l,z) in enumerate(STERN):
        L=LAND[i]; em=[x for x in m_.node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0].inputs['Emission Strength']
        if f<600: o.location=z; o.scale=(1,1,1); o.rotation_euler=(0,0,0); o.hide_render=True; em.default_value=0; l.energy=0
        else:
            u=max(0,min(1,(fz-(L-46))/46)); q=u*u*(1.6-.6*u); a=PZ.matrix_world.inverted()@Vector((-4.6+i*1.1,-17.5+i*.4,15+i*.9)); p=a.lerp(z,q)+Vector((0,0,math.sin(q*math.pi)*7)); o.location=p; o.hide_render=fz<L-46 or t<2.2
            n_=fz-L; s=1+(math.sin(n_*.42)*math.exp(-n_*.13)*.34 if n_>0 else 0); s*=mix(.34,1,q); o.scale=(s,s,s); o.rotation_euler=((1-q)*.5,(1-q)*(-7 if i%2 else 7),(1-q)*1.1)
            bl=math.exp(-n_*.11) if n_>=0 else 0; em.default_value=1.15+bl*4; l.energy=(420+bl*800)*(1 if n_>=0 else .25)*(0 if t<2.2 else st(t,2.2,3.6)); l.shadow_soft_size=1
        for p_ in('location','scale','rotation_euler','hide_render'): K(o,p_)
        em.keyframe_insert('default_value',frame=f); K(l,'energy')
    for im,k,off in GAST:
        N=NG[k]; ff=(f if f<600 else f-1030 if f<1100 else f-1330 if f<1290 else f-1400); i=int(round(20+off+ff*.5+2*N))%(2*N-2); i=i if i<N else 2*N-2-i
        im['bild']=i
STOER=[z for o in WACHS if abs(o.location.x-(E+8))<.1 and abs(o.location.y+(E+T/2))<.1 for z in o.children_recursive]+[o for o in BAUM if 0<o.location.x<16 and -22<o.location.y<0]
print('STOER',len(STOER))
for o in STOER:
    for f,v in((0,True),(255,True),(256,False),(500,False),(501,True),(1171,True),(1172,False),(1334,False),(1335,True)): o.hide_render=v; o.keyframe_insert('hide_render',frame=f)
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
    for f in [*range(230,421),*range(1200,1233),*range(1300,1346)]:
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
