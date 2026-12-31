import bpy,math,random,sys,os,json,time,numpy as np
from mathutils import Vector,Matrix
A=dict(a.split('=',1) for a in sys.argv if '=' in a)
random.seed(4); D=bpy.data; C=bpy.context
bpy.ops.wm.read_factory_settings(use_empty=True); S=C.scene
HOCH=2.75; FPS=30
hx=lambda s:tuple((int(s[i:i+2],16)/255)**2.2 for i in(0,2,4))
mix=lambda a,b,t:a+(b-a)*t
def st(t,a,b): t=max(0,min(1,(t-a)/(b-a))); return t*t*t*(t*(6*t-15)+10)
# ---------- Zustand: plan (flach) -> modell (weiss) -> echt (Farbwelle) ----------
def gruppe():
    g=D.node_groups.new('Lage','ShaderNodeTree')
    for s in('Welle','Plan','Linie'): g.interface.new_socket(s,in_out='OUTPUT',socket_type='NodeSocketFloat')
    n=g.nodes; o=n.new('NodeGroupOutput'); L=g.links.new
    r,p,li=[n.new('ShaderNodeValue') for _ in range(3)]; r.name,p.name,li.name='radius','plan','linie'
    geo=n.new('ShaderNodeNewGeometry'); d=n.new('ShaderNodeVectorMath'); d.operation='DISTANCE'; d.inputs[1].default_value=(8.3,3.4,0)
    ns=n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=.55
    a=n.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=3.2
    m=n.new('ShaderNodeMapRange'); m.interpolation_type='SMOOTHSTEP'; m.inputs[1].default_value=-.7; m.inputs[2].default_value=.7
    s=n.new('ShaderNodeMath'); s.operation='SUBTRACT'
    L(geo.outputs['Position'],d.inputs[0]);L(geo.outputs['Position'],ns.inputs['Vector']);L(ns.outputs[0],a.inputs[0]);L(d.outputs['Value'],a.inputs[2])
    L(r.outputs[0],s.inputs[0]);L(a.outputs[0],s.inputs[1]);L(s.outputs[0],m.inputs[0]);L(m.outputs[0],o.inputs[0]);L(p.outputs[0],o.inputs[1]);L(li.outputs[0],o.inputs[2]); return g
G=gruppe()
def lage(nt,echt,clay=(.8,.8,.8),flach=(1,1,1),alpha=None):
    n=nt.nodes;L=nt.links.new; g=n.new('ShaderNodeGroup'); g.node_tree=G
    c=n.new('ShaderNodeBsdfDiffuse'); c.inputs[0].default_value=(*clay,1); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*flach,1); co=c.outputs[0]
    if alpha:
        tr=n.new('ShaderNodeBsdfTransparent'); ma=n.new('ShaderNodeMixShader'); L(alpha,ma.inputs[0]); L(tr.outputs[0],ma.inputs[1]); L(co,ma.inputs[2]); co=ma.outputs[0]
    m1=n.new('ShaderNodeMixShader');m2=n.new('ShaderNodeMixShader')
    L(g.outputs['Welle'],m1.inputs[0]);L(co,m1.inputs[1]);L(echt,m1.inputs[2]);L(g.outputs['Plan'],m2.inputs[0]);L(m1.outputs[0],m2.inputs[1]);L(e.outputs[0],m2.inputs[2])
    o=[x for x in n if x.type=='OUTPUT_MATERIAL'][0]; L(m2.outputs[0],o.inputs[0])
def neu(name): m=D.materials.new(name); m.use_nodes=True; m.node_tree.nodes.clear(); m.node_tree.nodes.new('ShaderNodeOutputMaterial'); return m,m.node_tree.nodes,m.node_tree.links.new
def mat(name,col=(.8,.8,.8),rough=.6,metal=0,clay=(.8,.8,.8),flach=(1,1,1),emi=0,tex=None,sc=1,tint=None,bump=.5,coat=0,sheen=0,sub=0,koord='Position',dreh=0):
    m,n,L=neu(name); b=n.new('ShaderNodeBsdfPrincipled'); I=b.inputs
    I['Base Color'].default_value=(*col,1);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Coat Weight'].default_value=coat;I['Sheen Weight'].default_value=sheen;I['Subsurface Weight'].default_value=sub
    if emi: I['Emission Color'].default_value=(*col,1); I['Emission Strength'].default_value=emi
    if tex:
        g=n.new('ShaderNodeNewGeometry') if koord=='Position' else n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sc,)*3; mp.inputs['Rotation'].default_value=(0,0,dreh); L(g.outputs[koord],mp.inputs[0])
        def im(s,farbe):
            i=n.new('ShaderNodeTexImage'); i.image=D.images.load(os.path.abspath(f'tex/{tex}_{s}.jpg'),check_existing=True); i.projection='BOX'; i.projection_blend=.2; L(mp.outputs[0],i.inputs[0])
            if not farbe: i.image.colorspace_settings.name='Non-Color'
            return i
        i=im('Diffuse',1); q=i.outputs[0]
        if tint:
            x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(*tint,1); L(q,x.inputs[6]); q=x.outputs[2]
        L(q,b.inputs['Base Color']); r=im('Rough',0); L(r.outputs[0],b.inputs['Roughness'])
        if rough<.5:
            mm=n.new('ShaderNodeMath'); mm.operation='MULTIPLY'; mm.inputs[1].default_value=rough*2; L(r.outputs[0],mm.inputs[0]); L(mm.outputs[0],b.inputs['Roughness'])
        bw=n.new('ShaderNodeRGBToBW'); L(i.outputs[0],bw.inputs[0]); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.01; L(bw.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    lage(m.node_tree,b.outputs[0],clay,flach); return m
schwarz=(.0045,)*3
M=dict(
 putz=mat('putz',hx('ebe5da'),.85), schnitt=mat('schnitt',hx('ebe5da'),.85,clay=(.02,.02,.022),flach=schwarz),
 parkett=mat('parkett',tex='herringbone_parquet',sc=.42,rough=.36,tint=(1.25,1.12,.98),bump=.25), fliese=mat('fliese',tex='marble_01',sc=.5,rough=.2,bump=0),
 terrasse=mat('terrasse',tex='brown_planks_03',sc=.45,rough=.5,tint=(1.2,1.05,.9)), huegel=mat('huegel',tex='leafy_grass',sc=.12,tint=(.08,.125,.055)), rasen=mat('rasen',tex='leafy_grass',sc=.35,tint=(.36,.56,.26)),
 stoff=mat('stoff',tex='curly_teddy_natural',sc=1.7,koord='Object',tint=(1.12,1.06,.98),bump=1,sheen=.4), teppich=mat('teppich',tex='curly_teddy_natural',sc=1.9,tint=(.98,.93,.86),bump=1.6),
 rahmen=mat('rahmen',hx('17181a'),.4,.6,clay=(.75,.75,.75)), holz=mat('holz',tex='stained_pine',sc=.8,rough=.42,tint=(.85,.72,.6),koord='Object'), dunkel=mat('dunkel',hx('1d1c1b'),.45,clay=(.7,.7,.7)),
 marmor=mat('marmor',tex='marble_01',sc=.9,rough=.14,bump=0,koord='Object'), leinen=mat('leinen',hx('efe7da'),.9,sheen=.3), kissen=mat('kissen',hx('b4532a'),.85,sheen=.4,tex='poly_wool_herringbone',sc=2,koord='Object',tint=hx('d8683a')),
 kissen2=mat('kissen2',tex='poly_wool_herringbone',sc=2,koord='Object',tint=hx('8a8f7a')), bett=mat('bett',hx('f1ece4'),.9,sheen=.2), decke=mat('decke',tex='poly_wool_herringbone',sc=1.2,koord='Object',tint=hx('a5623f')),
 pool=mat('pool',hx('4fb9c4'),.4,emi=.10), stein=mat('stein',tex='marble_01',sc=.6,rough=.5,tint=(.93,.89,.82),bump=0), birne=mat('birne',(1,.66,.36),emi=1.9,clay=(.9,.9,.9)), led=mat('led',(1,.70,.40),emi=9), chrom=mat('chrom',hx('b9b6b0'),.15,1), topf=mat('topf',hx('e6e0d5'),.6), bild=mat('bild',hx('d9cbb4'),.9), bild2=mat('bild2',hx('9a3f22'),.9), bild3=mat('bild3',hx('27302b'),.9))
def glas():
    m,n,L=neu('glas'); t=n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(.97,.985,.98,1); g=n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.01; f=n.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.35; x=n.new('ShaderNodeMixShader'); L(f.outputs[0],x.inputs[0]);L(t.outputs[0],x.inputs[1]);L(g.outputs[0],x.inputs[2])
    lage(m.node_tree,x.outputs[0],(.8,.8,.8)); [setattr(l,'x',0) for l in []]
    # auch im Modell durchsichtig
    d=[q for q in n if q.type=='BSDF_DIFFUSE'][0]; mt=n.new('ShaderNodeMixShader'); mt.inputs[0].default_value=.15; t2=n.new('ShaderNodeBsdfTransparent'); ziel=d.outputs[0].links[0].to_socket; L(t2.outputs[0],mt.inputs[1]); L(d.outputs[0],mt.inputs[2]); L(mt.outputs[0],ziel); return m
M['glas']=glas()
def wasser():
    m,n,L=neu('wasser'); g=n.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.02; t=n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(.45,.86,.88,1); f=n.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.33
    ns=n.new('ShaderNodeTexNoise'); ns.name='welle'; ns.noise_dimensions='4D'; ns.inputs['Scale'].default_value=2.6; ns.inputs['Detail'].default_value=3; co=n.new('ShaderNodeNewGeometry'); L(co.outputs['Position'],ns.inputs['Vector']); bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.05; L(ns.outputs[0],bp.inputs['Height']); L(bp.outputs[0],g.inputs['Normal']); L(bp.outputs[0],f.inputs['Normal'])
    x=n.new('ShaderNodeMixShader'); fm=n.new('ShaderNodeMath'); fm.operation='MULTIPLY'; fm.inputs[1].default_value=.45; L(f.outputs[0],fm.inputs[0]); L(fm.outputs[0],x.inputs[0]);L(t.outputs[0],x.inputs[1]);L(g.outputs[0],x.inputs[2]); lage(m.node_tree,x.outputs[0],(.72,.72,.72)); return m,ns
M['wasser'],WN=wasser()
def deckenmat(): # nur von unten sichtbar
    m,n,L=neu('zimmerdecke'); d=n.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(*hx('ebe5da'),1); t=n.new('ShaderNodeBsdfTransparent'); g=n.new('ShaderNodeNewGeometry'); x=n.new('ShaderNodeMixShader'); L(g.outputs['Backfacing'],x.inputs[0]); L(d.outputs[0],x.inputs[1]); L(t.outputs[0],x.inputs[2]); L(x.outputs[0],n['Material Output'].inputs[0]); return m
def linienmat():
    m,n,L=neu('linien'); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*schwarz,1); t=n.new('ShaderNodeBsdfTransparent'); g=n.new('ShaderNodeGroup'); g.node_tree=G; x=n.new('ShaderNodeMixShader'); L(g.outputs['Linie'],x.inputs[0]); L(t.outputs[0],x.inputs[1]); L(e.outputs[0],x.inputs[2]); L(x.outputs[0],n['Material Output'].inputs[0]); return m
M['linien']=linienmat()
# ---------- Netze ----------
class B:
    def __init__(s): s.v=[];s.f=[];s.m=[]
    def box(s,x0,y0,z0,x1,y1,z1,m=0,oben=None):
        i=len(s.v); s.v+=[(x,y,z) for z in(z0,z1) for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1))]
        s.f+=[(i,i+3,i+2,i+1),(i+4,i+5,i+6,i+7)]+[(i+k,i+(k+1)%4,i+4+(k+1)%4,i+4+k) for k in range(4)]; s.m+=[m,m if oben is None else oben]+[m]*4
    def ob(s,name,mats,loc=(0,0,0),rot=0,bevel=0):
        me=D.meshes.new(name); me.from_pydata(s.v,[],s.f); [me.materials.append(M[x] if isinstance(x,str) else x) for x in mats]; me.polygons.foreach_set('material_index',s.m); me.update(); return ob(me,loc,rot,bevel)
def ob(me,loc=(0,0,0),rot=0,bevel=0):
    o=D.objects.new(me.name,me); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(0,0,rot)
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=3; b.limit_method='ANGLE'
    return o
def polster(w,d,h,r=.09,puff=.05,N=18):
    v=[];f=[];ix={}
    def pt(p):
        k=tuple(np.round(p,5))
        if k in ix: return ix[k]
        q=np.array(p); h2=np.array([w,d,h])/2; inn=h2-r; g=q*h2; c=np.clip(g,-inn,inn); e=g-c; l=np.linalg.norm(e); 
        if l>0: 
            e=e/l; g=c+e*r
        bu=puff*(1-q[0]**4)*(1-q[1]**4)*(abs(q[2])>.99)*np.sign(q[2]); g=g+np.array([0,0,bu*(1 if q[2]>0 else .2)]); g[2]+=h/2; ix[k]=len(v); v.append(tuple(g)); return ix[k]
    g=np.sin(np.linspace(-1,1,N+1)*math.pi/2)
    for ax in range(3):
        for s in(-1,1):
            for i in range(N):
                for j in range(N):
                    c=[]
                    for a,b in((i,j),(i+1,j),(i+1,j+1),(i,j+1)):
                        p=[0,0,0]; p[ax]=s; p[(ax+1)%3]=g[a]; p[(ax+2)%3]=g[b]; c.append(pt(p))
                    f.append(tuple(c if s>0 else c[::-1]))
    me=D.meshes.new('polster'); me.from_pydata(v,[],f); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(f)); return me
def pol(w,d,h,loc,mt,rot=0,kipp=0,**k):
    me=polster(w,d,h,**k); me.materials.append(M[mt]); o=ob(me,loc,rot); o.rotation_euler=(kipp,0,rot); return o
def zyl(r,h,loc,mt,n=48,r2=None):
    v=[];f=[]; r2=r if r2 is None else r2
    for z,q in((0,r),(h,r2)): v+=[(q*math.cos(a),q*math.sin(a),z) for a in np.linspace(0,2*math.pi,n,endpoint=False)]
    f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))]
    me=D.meshes.new('z'); me.from_pydata(v,[],f); me.materials.append(M[mt]); me.update(); return ob(me,loc,0,min(.004,h/4))
def kugel(r,loc,mt):
    import bmesh; b=bmesh.new(); bmesh.ops.create_uvsphere(b,u_segments=40,v_segments=24,radius=r); me=D.meshes.new('kugel'); b.to_mesh(me); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(M[mt]); return ob(me,loc)
# ---------- Haus: L-Form ----------
WAND=[];LIN=[];MOB=[];WACHS=[]   # Plan-Daten fuer den 2D-Teil
X1,Y1,YF,XS=11.,12.,6.,5.4  # Breite, Hoehe, Fusstiefe, Stammbreite
def wand(x0,y0,x1,y1,off=()):
    waag=(x1-x0)>(y1-y0); a0,a1=(x0,x1) if waag else (y0,y1); c=a0; W=[]
    def q(a,b,z0,z1):
        if b-a<.01: return
        W.append((a,b,z0,z1))
    for a,b,z0,z1 in sorted(off):
        q(c,a,0,HOCH); 
        if z0>0: q(a,b,0,z0)
        if z1<HOCH-.02: q(a,b,z1,HOCH)
        c=b
        if z0>0 or z1<HOCH-.3 and False: pass
    q(c,a1,0,HOCH)
    for a,b,z0,z1 in W:
        r=(a,y0,b,y1) if waag else (x0,a,x1,b); bb=B(); voll=z0==0 and z1==HOCH; m=((r[0]+r[2])/2,(r[1]+r[3])/2)
        bb.box(r[0]-m[0],r[1]-m[1],z0,r[2]-m[0],r[3]-m[1],z1,0,1 if z1==HOCH or z0==0 else 0); o=bb.ob('wand',['putz','schnitt'],(m[0],m[1],0)); o['spaet']=0 if voll else 1; WACHS.append(o)
        if voll: WAND.append([round(v,3) for v in r])
def fenster(x0,y0,x1,y1,z0,z1,teile=2,auf=False):
    waag=(x1-x0)>(y1-y0); L_=(x1-x0) if waag else (y1-y0); t=.05; b=B(); g=B()
    b.box(0,-.04,z0,L_,.04,z0+t); b.box(0,-.04,z1-t,L_,.04,z1)
    for i in range(teile+1): x=i*(L_-t)/teile; b.box(x,-.04,z0,x+t,.04,z1)
    for i in range(teile):
        if auf and i==1: continue
        g.box(i*L_/teile+t,-.006,z0+t,(i+1)*L_/teile,.006,z1-t)
    loc=(x0,(y0+y1)/2,0) if waag else ((x0+x1)/2,y0,0); r=0 if waag else math.pi/2
    for o in(b.ob('rahmen',['rahmen'],loc,r),g.ob('scheibe',['glas'],loc,r)): o['spaet']=1; WACHS.append(o)
    m=(y0+y1)/2 if waag else (x0+x1)/2
    for d in(-.05,.05): LIN.append([[x0,m+d],[x1,m+d]] if waag else [[m+d,y0],[m+d,y1]])
a=.3; i_=.14
wand(0,0,X1,a,[(1.0,3.4,1.05,2.3)]); fenster(1.0,0,3.4,a,1.05,2.3,3)
wand(0,a,a,Y1-a,[(2.2,4.4,1.05,2.3),(9.2,11.0,.5,2.3)]); fenster(0,2.2,a,4.4,1.05,2.3,2); fenster(0,9.2,a,11.0,.5,2.3,2)
wand(0,Y1-a,XS,Y1,[(1.7,3.7,.9,2.3)]); fenster(1.7,Y1-a,3.7,Y1,.9,2.3,2)
wand(XS-a,YF,XS,Y1-a,[(6.5,7.8,0,2.5),(9.0,11.2,0,2.5)]); fenster(XS-a,6.5,XS,7.8,0.02,2.5,1); fenster(XS-a,9.0,XS,11.2,0.02,2.5,2)
wand(X1-a,a,X1,YF-a,[]) 
wand(XS-a,YF-a,X1,YF,[(5.9,10.5,0,2.5)]); fenster(5.9,YF-a,10.5,YF,.02,2.5,3,auf=True)
wand(a,8.2,XS-a,8.2+i_,[(3.6,4.5,0,2.2)]); wand(3.0,YF-a,3.0+i_,8.2,[(6.6,7.5,0,2.2)]); wand(a,YF-a,XS-a,YF-a+i_,[(3.6,4.7,0,2.3)])
def bogen(x,y,r,a0,a1): LIN.append([[x,y],[x+r*math.cos(math.radians(a0)),y+r*math.sin(math.radians(a0))]]); LIN.append([[x+r*math.cos(math.radians(q)),y+r*math.sin(math.radians(q))] for q in np.linspace(a0,a1,16)])
bogen(3.6,8.34,.9,90,0); bogen(3.0,6.6,.9,180,90)
# Boeden
def flaeche(n,mt,x0,y0,x1,y1,z): b=B(); b.box(x0,y0,z-.03,x1,y1,z); return b.ob(n,[mt])
flaeche('parkett','parkett',0,0,X1,YF,.0); flaeche('parkett2','parkett',0,YF,XS,Y1,.0); flaeche('bad','fliese',a,5.84,3.0,8.2,.004)
PX0,PY0,PX1,PY1=6.7,8.2,10.4,12.6
R=70
for r in((-R,-R,R,0),(-R,0,0,Y1),(-R,Y1,XS,PY1+.35),(X1+1.2,0,R,PY1+.35),(-R,PY1+.35,R,R)): flaeche('rasen','rasen',*r,-.02)
flaeche('seite','terrasse',X1,0,X1+1.2,YF,-.02)
for r in((XS,YF,X1+1.2,PY0-.3),(XS,PY0-.3,PX0-.3,PY1+.35),(PX1+.3,PY0-.3,X1+1.2,PY1+.35)): flaeche('terrasse','terrasse',*r,-.02)
b=B()
for r in((PX0-.3,PY0-.3,PX1+.3,PY0),(PX0-.3,PY1,PX1+.3,PY1+.35),(PX0-.3,PY0,PX0,PY1),(PX1,PY0,PX1+.3,PY1)): b.box(*r[:2],-.1,*r[2:],-.0)
b.ob('rand',['stein'],bevel=.01)
b=B(); b.box(PX0,PY0,-1.5,PX1,PY1,-1.4); b.box(PX0-.1,PY0-.1,-1.5,PX0,PY1+.1,-.05); b.box(PX1,PY0-.1,-1.5,PX1+.1,PY1+.1,-.05); b.box(PX0,PY0-.1,-1.5,PX1,PY0,-.05); b.box(PX0,PY1,-1.5,PX1,PY1+.1,-.05); b.ob('becken',['pool'])
flaeche('wasser','wasser',PX0,PY0,PX1,PY1,-.09)
def rechteck(x0,y0,x1,y1,r=.0,rot=0,c=None):
    if r: P=[[cx+r*math.cos(q),cy+r*math.sin(q)] for cx,cy,s in((x1-r,y1-r,0),(x0+r,y1-r,1),(x0+r,y0+r,2),(x1-r,y0+r,3)) for q in np.linspace(s*math.pi/2,(s+1)*math.pi/2,7)]
    else: P=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
    P.append(P[0])
    if rot: cx,cy=(x0+x1)/2,(y0+y1)/2; co,si=math.cos(rot),math.sin(rot); P=[[cx+(p[0]-cx)*co-(p[1]-cy)*si,cy+(p[0]-cx)*si+(p[1]-cy)*co] for p in P]
    LIN.append(P)
def kreis(x,y,r): LIN.append([[x+r*math.cos(q),y+r*math.sin(q)] for q in np.linspace(0,2*math.pi,33)])
rechteck(PX0,PY0,PX1,PY1); rechteck(PX0-.3,PY0-.3,PX1+.3,PY1+.35)
for j in range(4): y=9.1+j*.9; LIN.append([[x,y+.07*math.sin((x-PX0)*7)] for x in np.linspace(PX0+.5,PX1-.5,40)])
def moebel(os_,ax,ay): # waechst gemeinsam aus dem Boden
    e=D.objects.new('moebel',None); S.collection.objects.link(e); e.location=(ax,ay,0.001)
    for o in os_: l=o.location.copy(); o.parent=e; o.location=l-Vector((ax,ay,0))
    MOB.append(e); return e
# ---------- Poly Haven ----------
def ph(k,ersatz={}):
    with D.libraries.load(f'ph/{k}/{k}.blend') as (q,z): z.objects=[n for n in q.objects]
    os_=[o for o in z.objects if o and o.type=='MESH']; return k,z.objects,os_,ersatz
def fertig(p,loc,rot=0,s=1,nur=None):
    k,alle,os_,ers=p; c=D.collections.get('ph_'+k)
    if not c:
        c=D.collections.new('ph_'+k)
        for o in alle:
            if o and (o.type!='MESH' or nur is None or nur in o.name): c.objects.link(o)
        for o in os_:
            for sl in o.material_slots:
                m=sl.material
                for teil,neu_ in ers.items():
                    if m and teil in m.name: sl.material=M[neu_]
                m=sl.material
                if not m or m.get('ok') or not m.node_tree or m.name in M: continue
                m['ok']=1; nt=m.node_tree; ou=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL' and n.is_active_output]
                if not ou or not ou[0].inputs[0].links: continue
                q=ou[0].inputs[0].links[0].from_socket; al=None
                for n in nt.nodes:
                    if n.type=='BSDF_PRINCIPLED' and n.inputs['Alpha'].links: al=n.inputs['Alpha'].links[0].from_socket
                    if n.type=='MIX_SHADER' and any(l.from_node.type=='BSDF_TRANSPARENT' for i in n.inputs for l in i.links) and n.inputs[0].links: al=n.inputs[0].links[0].from_socket
                lage(nt,q,alpha=al)
    o=D.objects.new(k,None); o.instance_type='COLLECTION'; o.instance_collection=c; S.collection.objects.link(o); o.location=loc; o.rotation_euler=(0,0,rot); o.scale=(s,)*3; return o
stuhl=ph('modern_arm_chair_01'); sessel=ph('mid_century_lounge_chair'); ctisch=ph('coffee_table_round_01'); pfl=ph('pachira_aquatica_01'); pfl1=ph('potted_plant_01',{'01_pot':'topf'}); pfl4=ph('potted_plant_04'); v1=ph('ceramic_vase_01'); v3=ph('ceramic_vase_03'); v4=ph('ceramic_vase_04'); buch=ph('decorative_book_set_01'); regal=ph('wooden_display_shelves_01')
print('pfl',[o.name for o in pfl[2]])
# Wohnzimmer
b=B(); b.box(6.9,1.9,.0,10.0,5.2,.022); tep=b.ob('teppich',['teppich'],bevel=.008); moebel([tep],8.35,3.35); rechteck(6.9,1.9,10.0,5.2)
def sofa(cx,cy,rot,n=3):
    w=n*.86+.44; q=[pol(w,.98,.26,(0,0,.08),'stoff',r=.08,puff=0)]
    for i in range(n): x=(i-(n-1)/2)*.86; q+=[pol(.855,.80,.23,(x,-.10,.30),'stoff',r=.085,puff=.045),pol(.84,.26,.46,(x,.30,.46),'stoff',kipp=-.16,r=.11,puff=.03)]
    for s in(-1,1): q.append(pol(.24,.98,.52,(s*(w/2-.12),0,.09),'stoff',r=.10,puff=.01))
    q.append(pol(w,.22,.62,(0,.42,.09),'stoff',r=.09,puff=.01))
    for i,(x,mt) in enumerate(((-w/2+.50,'kissen'),(w/2-.52,'kissen2'),(-w/2+.86,'leinen'))): q.append(pol(.46,.16,.44,(x,.02-.05*(i==2),.52),mt,rot=(.25,-.3,-.1)[i],kipp=-.38,r=.07,puff=0))
    R_=Matrix.Rotation(rot,4,'Z')
    for o in q: o.matrix_world=Matrix.Translation((cx,cy,0))@R_@o.matrix_basis
    for o in q: o.location,o.rotation_euler=o.matrix_world.to_translation(),o.matrix_world.to_euler()
    moebel(q,cx,cy); rechteck(cx-w/2,cy-.49,cx+w/2,cy+.49,.12,rot); return w
sofa(7.0,3.45,math.pi/2)
LIN.append([[7.22,2.1],[7.22,4.8]])
moebel([fertig(ctisch,(8.5,3.5,.02),.4,.78),fertig(v1,(8.33,3.66,.40),.4,.85),fertig(v4,(8.72,3.6,.40),1,.5)],8.5,3.5); kreis(8.5,3.5,.51)
moebel([fertig(sessel,(9.62,4.25,.02),math.radians(-48))],9.62,4.25); rechteck(9.12,3.75,10.12,4.75,.2,math.radians(-48))
moebel([fertig(pfl1,(10.25,5.2,0),1,1.25)],10.25,5.2); kreis(10.25,5.2,.3)
moebel([fertig(regal,(10.48,2.1,0),-math.pi/2,1.15),fertig(pfl4,(10.45,2.2,1.80),0,1),fertig(v3,(10.45,1.8,1.80),0,.9)],10.5,2.1); rechteck(10.27,1.48,10.7,2.72)
# Kissenhocker und Buecherstapel
b=B(); b.box(-.17,-.12,0,.17,.12,.03,0); b.box(-.15,-.115,.03,.15,.11,.055,1); b.box(-.13,-.1,.055,.14,.1,.075,2); moebel([b.ob('buecher',['bild','bild3','bild2'],(8.53,3.27,.40),.5,.003)],8.53,3.27)
# Vorhang links und rechts am Glas
def vorhang(x0,x1,y):
    n=160; v=[];f=[]
    for i in range(n+1):
        u=i/n; x=x0+(x1-x0)*u; yy=y+.055*math.sin(u*math.pi*2*9)+.015*math.sin(u*37)
        v+=[(x,yy,.01),(x+.01*math.sin(u*50),yy*.98+y*.02,2.68)]
    f=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]; me=D.meshes.new('vorhang'); me.from_pydata(v,[],f); me.materials.append(M['leinen']); me.polygons.foreach_set('use_smooth',[True]*len(f)); me.update(); return ob(me)
moebel([vorhang(5.5,6.35,5.5)],5.9,5.5); moebel([vorhang(10.1,10.68,5.5)],10.4,5.5)
# Pendelleuchten
for x,y,z,r in((8.5,3.55,1.98,.15),(8.18,3.8,2.22,.10),(8.85,3.75,2.34,.08)):
    k=kugel(r,(x,y,z),'birne'); s=zyl(.006,HOCH-z,(x,y,z),'dunkel',12); c=zyl(.05,.05,(x,y,z+r-.02),'dunkel',24); o=moebel([k,s,c],x,y); o['lampe']=1
# Esstisch
tq=[]; b=B(); b.box(-1.1,-.48,.71,1.1,.48,.75); tq.append(b.ob('platte',['holz'],(4.6,2.5,0),math.pi/2,.012))
for sx in(-1,1):
    for sy in(-1,1): tq.append(zyl(.025,.71,(4.6+sx*.38,2.5+sy*.95,0),'dunkel',20))
tq.append(fertig(v4,(4.6,2.7,.75),0,.8)); moebel(tq,4.6,2.5); rechteck(4.12,1.4,5.08,3.6,.05)
for x,r in((3.85,math.pi/2),(5.4,-math.pi/2)):
    for y in(1.95,3.0): moebel([fertig(stuhl,(x,y,0),r+(.1 if y<2.5 else -.08),.82)],x,y); rechteck(x-.3,y-.3,x+.3,y+.3,.1)
# Kueche
b=B(); b.box(.3,.3,0,.92,5.6,.88); b.box(.92,.3,0,3.3,.92,.88); k1=b.ob('kueche',['dunkel'],bevel=.004); b=B(); b.box(.3,.3,.88,.95,5.6,.91); b.box(.95,.3,.88,3.3,.95,.91); k2=b.ob('platte',['marmor'],bevel=.004); moebel([k1,k2],1.5,1.5); LIN.append([[.95,5.6],[.95,.95],[3.3,.95],[3.3,.3]]); rechteck(.42,2.9,.82,3.5,.06)
for y in(1.4,1.75): kreis(.55,y,.1); kreis(.78,y,.1)
b=B(); b.box(-.45,-1.1,0,.45,1.1,.88); k1=b.ob('insel',['holz'],(2.35,3.1,0),0,.006); b=B(); b.box(-.52,-1.2,.88,.52,1.2,.92); moebel([k1,b.ob('ip',['marmor'],(2.35,3.1,0),0,.006),fertig(v1,(2.4,3.8,.92),0,.8)],2.35,3.1); rechteck(1.83,1.9,2.87,4.3)
# Schlafzimmer
q=[pol(1.86,2.1,.28,(2.6,10.5,.05),'holz',r=.03,puff=0),pol(1.8,2.02,.24,(2.6,10.5,.30),'bett',r=.09,puff=.02),pol(1.92,1.35,.10,(2.6,10.12,.50),'bett',r=.05,puff=.05),pol(1.95,.55,.05,(2.6,9.72,.62),'decke',r=.024,puff=.02),pol(1.95,.12,1.05,(2.6,11.58,.05),'stoff',r=.05,puff=0)]
for s in(-1,1): q.append(pol(.72,.45,.17,(2.6+s*.44,11.15,.55),'bett',kipp=.2,r=.08,puff=.05))
moebel(q,2.6,10.5); rechteck(1.67,9.45,3.53,11.6,.05); rechteck(1.8,10.95,2.5,11.4,.08); rechteck(2.7,10.95,3.4,11.4,.08); LIN.append([[1.67,10.8],[3.53,10.8]])
for x in(1.3,3.9): moebel([zyl(.22,.45,(x,11.3,0),'holz'),kugel(.11,(x,11.3,.58),'birne')],x,11.3); kreis(x,11.3,.22)
b=B(); b.box(.32,8.4,0,.92,9.1,2.3); b.box(.32,8.4,0,2.9,8.95,2.3); moebel([b.ob('schrank',['holz'],bevel=.004)],1,8.7); rechteck(.32,8.4,2.9,8.95)
# Bad
moebel([pol(.78,1.7,.55,(.75,7.2,0),'topf',r=.12,puff=-.0)],.75,7.2); rechteck(.36,6.35,1.14,8.05,.2); rechteck(.46,6.5,1.04,7.9,.2)
b=B(); b.box(1.5,7.72,.3,2.8,8.18,.75); moebel([b.ob('wt',['holz'],bevel=.004),zyl(.2,.12,(1.85,7.92,.75),'topf'),zyl(.2,.12,(2.45,7.92,.75),'topf')],2.1,7.9); rechteck(1.5,7.72,2.8,8.18); kreis(1.85,7.95,.17); kreis(2.45,7.95,.17)
# Terrasse
for y in(9.2,10.9):
    q=[pol(.72,1.9,.12,(5.98,y,.22),'leinen',r=.05,puff=.01)]; b=B(); b.box(-.37,-.95,.14,.37,.95,.2); q.append(b.ob('liege',['holz'],(5.98,y,0),0,.01)); moebel(q,5.98,y); rechteck(5.6,y-.95,6.34,y+.95,.06)
moebel([fertig(pfl1,(11.4,6.9,0),0,1.3)],11.4,6.9); kreis(11.4,6.9,.35)
# Garten: Buesche, Gras, Baeume
GAR=[]
try:
    gras=ph('grass_medium_01'); print('gras',[o.name for o in gras[2]][:12])
    hal=[o for o in gras[2]]; cg=D.collections.new('gras')
    for o in hal[:6]: 
        o.location=(0,0,0); cg.objects.link(o)
    fertig(gras,(0,-200,0))
    for i in range(520):
        x=random.uniform(-4,20); y=random.uniform(13.1,24) if i<380 else random.uniform(13.0,14.2)
        o=D.objects.new('g',random.choice(hal[:6]).data); S.collection.objects.link(o); o.location=(x,y,-.03); o.rotation_euler=(0,0,random.uniform(0,6.3)); s=random.uniform(.5,1.0); o.scale=(s,s,s*.6); GAR.append(o)
except Exception as e: print('GRAS',e)
strauch=ph('shrub_02'); baum=ph('island_tree_02'); print('strauch',[(o.name,[round(v,1) for v in o.dimensions]) for o in strauch[2]],'baum',[(o.name,[round(v,1) for v in o.dimensions]) for o in baum[2]])
for (p,lst) in((strauch,[(5.2,14.6,1.2,.8),(8.3,15.4,4,.9),(12.6,14.2,2,1.0),(1.0,14.8,0,.9),(15.5,9,3,1.1)]),(baum,[(3.2,19,0,1.5),(11.6,18.6,2.2,1.6),(18,16,4,1.5),(-4,15,1,1.5),(7.4,25,3.3,1.7),(-5,4,5,1.4),(16.5,3,2.7,1.3)])):
    k,alle,os_,_=p; 
    for x,y,r,s in lst:
        o=fertig(p,(x,y,-.03),r,s); GAR.append(o)
import mathutils.noise as mn
v=[];f=[];nx,ny=90,24
for j in range(ny):
    for i in range(nx):
        x=-60+140*i/(nx-1); y=24+66*j/(ny-1); v.append((x,y,-.04+(j/(ny-1))**1.4*(5.5+5*mn.noise(Vector((x*.045,y*.03,3))))))
f=[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]; me=D.meshes.new('huegel'); me.from_pydata(v,[],f); me.materials.append(M['huegel']); me.polygons.foreach_set('use_smooth',[True]*len(f)); me.update(); HU=ob(me); HU.location.z=-.02; GAR.append(HU)
for i in range(46):
    x=-2+i*.52; o=fertig(strauch,(x,17.2+random.uniform(-.4,.4),-.1),random.uniform(0,6.3),random.uniform(1.0,1.5)); GAR.append(o)
# Zimmerdecke
b=B(); b.box(a,a,HOCH-.005,X1-a,YF-a,HOCH); 
me=D.meshes.new('zd'); me.from_pydata([(a,a,HOCH-.01),(X1-a,a,HOCH-.01),(X1-a,YF-a,HOCH-.01),(a,YF-a,HOCH-.01)],[],[(0,3,2,1)]); ZM=deckenmat(); me.materials.append(ZM); zd=ob(me); zd.visible_shadow=False; zd.visible_diffuse=False; zd.visible_glossy=False; zd.visible_transmission=False
# Bilder an der Wand
b=B(); b.box(10.66,3.3,1.05,10.70,4.3,2.15,0); b.box(10.65,3.36,1.11,10.665,4.24,2.09,1); b.box(10.645,3.55,1.25,10.66,4.05,1.72,2); moebel([b.ob('bild',['dunkel','bild','bild2'])],10.68,3.8)
# Planlinien als Geometrie
b=B()
for P in LIN:
    for p,q in zip(P,P[1:]):
        p,q=Vector(p),Vector(q); d=(q-p); l=d.length
        if l<1e-4: continue
        d/=l; n=Vector((-d.y,d.x))*.016; i=len(b.v); b.v+=[(*(p+n),.028),(*(p-n),.028),(*(q-n),.028),(*(q+n),.028)]; b.f.append((i,i+1,i+2,i+3)); b.m.append(0)
lo=b.ob('linien',['linien']); lo.visible_shadow=False; lo.visible_diffuse=False; lo.visible_glossy=False
if 'aussen' in A:
    for o in GAR:
        if o.name.startswith(('shrub','g')) or (o.location.y>12 and o.location.y<24): o.location.z-=60
    b=B(); b.box(-.35,-.35,HOCH,X1+.7,YF+1.0,HOCH+.28); b.box(-.35,YF+1.0,HOCH,XS+.45,Y1+.35,HOCH+.28); b.ob('dach',['putz'],bevel=.01)
    M['weg']=mat('weg',hx('d8d2c6'),.6)
# ---------- Licht ----------
su=D.lights.new('sonne','SUN'); su.angle=.02; so=D.objects.new('sonne',su); S.collection.objects.link(so); so.rotation_mode='QUATERNION'
w_=D.worlds.new('w'); S.world=w_; w_.use_nodes=True; wt=w_.node_tree; L=wt.links.new; wn=wt.nodes; wn.clear()
wo=wn.new('ShaderNodeOutputWorld'); b1=wn.new('ShaderNodeBackground'); b2=wn.new('ShaderNodeBackground'); wx=wn.new('ShaderNodeMixShader'); env=wn.new('ShaderNodeTexEnvironment'); env.image=D.images.load(os.path.abspath('tex/'+A.get('hdri','belfast_sunset_puresky')+'.exr')); mp=wn.new('ShaderNodeMapping'); tc=wn.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value=(0,0,math.radians(float(A.get('hrot',122))))
L(tc.outputs['Generated'],mp.inputs[0]);L(mp.outputs[0],env.inputs[0]); gm=wn.new('ShaderNodeMix'); gm.data_type='RGBA'; gm.blend_type='MULTIPLY'; gm.inputs[0].default_value=1; gm.inputs[7].default_value=(1.08,.93,.86,1); L(env.outputs[0],gm.inputs[6]); L(gm.outputs[2],b2.inputs[0]); lp=wn.new('ShaderNodeLightPath'); mr=wn.new('ShaderNodeMapRange'); mr.inputs[3].default_value=float(A.get('himmel',.26)); mr.inputs[4].default_value=float(A.get('sicht',.34)); mx_=wn.new('ShaderNodeMath'); mx_.operation='MAXIMUM'; L(lp.outputs['Is Camera Ray'],mx_.inputs[0]); L(lp.outputs['Is Glossy Ray'],mx_.inputs[1]); L(mx_.outputs[0],mr.inputs[0]); L(mr.outputs[0],b2.inputs[1]); L(b1.outputs[0],wx.inputs[1]);L(b2.outputs[0],wx.inputs[2]);L(wx.outputs[0],wo.inputs[0]); b1.inputs[0].default_value=(.95,.97,1,1)
LAMPEN=[]
def lampe(loc,e,col=(1,.74,.50),r=.12,typ='POINT',rot=None,size=1):
    l=D.lights.new('l',typ); l.color=col
    if typ=='POINT': l.shadow_soft_size=r
    else: l.size=size
    o=D.objects.new('l',l); S.collection.objects.link(o); o.location=loc
    if rot: o.rotation_euler=rot
    o.visible_camera=False; o.visible_glossy=False; LAMPEN.append((l,e))
lampe((8.5,3.55,1.98),30,r=.15); lampe((8.18,3.8,2.22),12); lampe((8.85,3.75,2.34),9); lampe((4.6,2.5,2.0),45); lampe((2.3,3.1,2.1),45); lampe((2.6,10.5,2.1),40); lampe((1.8,7,2.1),30); lampe((4,7,2.1),20)
for y in(8.6,10.4,12.2): lampe((PX0+.1 if y!=10.4 else PX1-.1,y,-.75),95,(.55,.93,1),.1)
# ---------- Kamera ----------
cam=D.cameras.new('k'); co=D.objects.new('k',cam); S.collection.objects.link(co); S.camera=co; cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.clip_start=.05; cam.clip_end=400
def kurve(t,K):
    if t<=K[0][0]: return np.array(K[0][1],float)
    if t>=K[-1][0]: return np.array(K[-1][1],float)
    P=[np.array(k[1],float) for k in K]; X=[k[0] for k in K]; i=max(j for j in range(len(X)) if X[j]<=t)
    def m(j): return np.zeros_like(P[0]) if j==0 else (P[j]-P[j-1])/(X[j]-X[j-1])*.6 if j==len(X)-1 else (P[j+1]-P[j-1])/(X[j+1]-X[j-1])
    h=X[i+1]-X[i]; u=(t-X[i])/h; return (2*u**3-3*u*u+1)*P[i]+(u**3-2*u*u+u)*h*m(i)+(3*u*u-2*u**3)*P[i+1]+(u**3-u*u)*h*m(i+1)
# Ort, Blick, Drehung, Brennweite
KA=[(0,(5.75,6.3,32,5.75,6.31,0,0,50)),(1.1,(5.8,5.3,26,5.9,6.2,0,-10,48)),(2.3,(6.9,-1.6,15.5,7.4,5.2,0,-7,42)),(3.3,(8.15,-1.9,8.6,8.25,4.6,.3,-2,33)),(4.1,(8.42,.25,4.3,8.40,5.2,.75,0,27)),(5.0,(8.45,.66,1.66,8.42,6.4,1.18,0,24)),(8.4,(8.42,1.12,1.38,8.44,7.2,1.22,0,24.5))]
def zustand(t):
    v=kurve(t,KA); p=Vector(v[:3]); z=Vector(v[3:6]); r=(z-p).normalized(); oben=Vector((math.sin(math.radians(v[6])),math.cos(math.radians(v[6])),0)); k=max(0,min(1,(abs(r.z)-.5)/.4)); up=(Vector((0,0,1))*(1-k)+oben*k).normalized() if k<1 else oben
    x=r.cross(up).normalized(); y=x.cross(r); m=Matrix((x,y,-r)).transposed().to_4x4(); m.translation=p; return m,v[7]
if 'aussen' in A:
    def zustand(t):
        t=t-6.8; p=Vector((10.6-.35*t,17.6-.55*t,1.55+.05*t)); z=Vector((6.6-.1*t,6,1.75)); r=(z-p).normalized(); x=r.cross(Vector((0,0,1))).normalized(); y=x.cross(r); m=Matrix((x,y,-r)).transposed().to_4x4(); m.translation=p; return m,24
feder=lambda u:1-math.exp(-6.5*u)*math.cos(7.2*u)*(1-u) if 0<u<1 else (0 if u<=0 else 1)
def setze(f):
    t=f/FPS; m,ln=zustand(t); K=lambda o,p:o.keyframe_insert(p,frame=f)
    co.location=m.translation; K(co,'location'); co.rotation_mode='QUATERNION'; q=m.to_quaternion(); 
    if q.dot(setze.q)<0: q.negate()
    setze.q=q; co.rotation_quaternion=q; K(co,'rotation_quaternion'); cam.lens=ln; K(cam,'lens')
    g=G.nodes; g['plan'].outputs[0].default_value=1-st(t,.15,.75); K(g['plan'].outputs[0],'default_value'); g['linie'].outputs[0].default_value=1-st(t,1.2,2.2); K(g['linie'].outputs[0],'default_value')
    w=max(0,min(1,(t-1.75)/1.9)); g['radius'].outputs[0].default_value=mix(-1,24,w**1.5)+230*st(t,2.9,4.1); K(g['radius'].outputs[0],'default_value')
    n=st(t,1.9,3.7); su.energy=mix(2.5,float(A.get('sonne',11)),n); K(su,'energy'); su.color=(1,mix(.98,.62,n),mix(.95,.35,n)); K(su,'color')
    v=Vector((mix(.55,-.62,n),mix(.45,-1,n),mix(-.9,-.34,n))).normalized(); q=v.to_track_quat('-Z','Y'); 
    if q.dot(setze.s)<0: q.negate()
    setze.s=q; so.rotation_quaternion=q; K(so,'rotation_quaternion')
    b1.inputs[1].default_value=.8;  wx.inputs[0].default_value=n; K(wx.inputs[0],'default_value')
    if 'aussen' not in A: zd.location.y=-(YF+1.5)*(1-st(t,134/30,148/30)); K(zd,'location'); zd.hide_render=t<134/30; K(zd,'hide_render')
    for l,e in LAMPEN: l.energy=e*st(t,2.6,3.9); K(l,'energy')
    for o in WACHS:
        d=math.hypot(o.location.x-8.3,o.location.y-3.4); a_=.3+d*.055+.22*o['spaet']; o.scale=(1,1,max(.001,feder((t-a_)/.8))); K(o,'scale'); o.hide_render=o['spaet']==1 and t<a_; K(o,'hide_render')
    for o in MOB:
        d=math.hypot(o.location.x-8.3,o.location.y-3.4); a_=1.0+d*.07+(.25 if o.get('lampe') else 0); s=max(.001,feder((t-a_)/.75)); o.scale=(1,1,s); K(o,'scale')
        for c_ in o.children: c_.hide_render=t<a_; K(c_,'hide_render')
    for i,o in enumerate(GAR):
        d=math.hypot(o.location.x-8.3,o.location.y-3.4); a_=1.3+d*.035; s0=o.get('g'); 
        if s0 is None: s0=tuple(o.scale); o['g']=s0
        s=max(.001,feder((t-a_)/.8)); o.scale=tuple(q*s for q in s0); K(o,'scale')
    WN.inputs['W'].default_value=t*.35; K(WN.inputs['W'],'default_value')
setze.q=zustand(0)[0].to_quaternion(); setze.s=Vector((0,0,-1)).to_track_quat('-Z','Y')
json.dump(dict(wand=WAND,lin=[[[round(float(c),3) for c in p] for p in P] for P in LIN],massstab=1920*50/36/32,mitte=[5.75,6.3]),open('plan.json','w'))
c=S.cycles; S.render.engine='CYCLES'; c.device='CPU'; c.samples=int(A.get('spp',24)); c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=7; c.diffuse_bounces=3; c.glossy_bounces=3; c.transparent_max_bounces=10; c.transmission_bounces=3; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
r=S.render; r.use_persistent_data=True; r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=int(A.get('proz',100)); r.use_motion_blur=A.get('mb','1')=='1'; r.motion_blur_shutter=.5; r.fps=FPS
S.view_settings.view_transform='Raw'; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_mode='RGB'; r.image_settings.color_depth='16'; r.image_settings.exr_codec='DWAA'; r.threads_mode='FIXED'; r.threads=int(A.get('thr',4))
F=list(eval(A['f'])); os.makedirs(A['out'],exist_ok=True)
for f in sorted({g for x in F for g in((x-1,x-.5,x,x+.5,x+1) if 'halb' in A else (x-1,x,x+1))}): setze(f)
for f in F:
    p=f"{A['out']}/{(round(f*2) if 'halb' in A else f):04d}.exr"
    if os.path.exists(p): continue
    t=time.time(); S.frame_set(int(f),subframe=f-int(f)); r.filepath=os.path.abspath(p); bpy.ops.render.render(write_still=True); print('BILD',f,round(time.time()-t,1),flush=True)
