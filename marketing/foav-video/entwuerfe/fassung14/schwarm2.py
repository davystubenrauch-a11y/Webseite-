# Hoehepunkt "Schwarm": Stille -> Handy schlaegt ein -> Hunderte Figuren fliegen hinein. python3 schwarm.py out=.. f="[..]" proz=.. spp=..
import sys,os,math,random,time
SP='/tmp/claude-0/s/395870897372/scratchpad'; os.environ['STUDIO_TMP']=SP+'/schwarm/tmp'
Q=open(SP+'/fig/fig2.py').read().split('# Licht\n')[0]; exec(Q)
sys.path.insert(0,'/home/user/Webseite-/marketing/foav-video/studio'); import geraete as G, numpy as np
random.seed(5); C=S.collection
def st(t,a,b): t=max(0,min(1,(t-a)/(b-a))); return t*t*(3-2*t)
def mix(a,b,u): return a+(b-a)*u
def fed(t,d):
    t=t/d
    return 0 if t<=0 else 1-math.exp(-5*t)*math.cos(7*t)
# ---- Figur in Posen backen
def pose(rarm,larm,bein,bx=0,bz=0,lidzu=0):
    glied(ARM[0],(-.98,-.05,.1),larm,(-.16,0,-.16),0); HAN[0].location=larm; HAN[0].rotation_euler=(0,.5,0)
    glied(ARM[1],(.98,-.05,.25),rarm,(.20,0,-.20),0); HAN[1].location=rarm; HAN[1].rotation_euler=(0,.35,0)
    for i,sx in enumerate((-1,1)):
        b=(sx*.48,bein[i][0],bein[i][1]); glied(BEI[i],(sx*.42,0,-.98),b,(0,.10,0),0); FUS[i].location=b; FUS[i].rotation_euler=(bein[i][2],0,0)
    lid.scale=(.001,)*3; lid.location=(0,0,0); blick.location=(bx,-.56+abs(bx)*.12,.06+bz)
def backen(name):
    S.frame_set(0); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); V=[];Fc=[];M=[];ms=[]
    for o in [x for x in K.children_recursive if x.type in('MESH','CURVE')]:
        e=o.evaluated_get(dg); me=e.to_mesh(); b=len(V); T=e.matrix_world; V+=[tuple(T@v.co) for v in me.vertices]; m=o.data.materials[0]; 
        if m not in ms: ms.append(m)
        k=ms.index(m)
        for p in me.polygons: Fc.append([b+q for q in p.vertices]); M.append(k)
        e.to_mesh_clear()
    n=D.meshes.new(name); n.from_pydata(V,[],Fc); [n.materials.append(m) for m in ms]; n.polygons.foreach_set('material_index',M); n.polygons.foreach_set('use_smooth',[True]*len(Fc)); n.update(); return n
flug=[]
for i in range(6):
    a=i/6*6.283; pose((1.5,-.3,1.45+.08*math.sin(a)),(-1.45,-.3,-.55+.12*math.sin(a+1)),[(.35+.2*math.sin(a),-1.62,.7),(.35-.2*math.sin(a),-1.62,.7)],bx=.12*math.sin(i*2.1),bz=.1); flug.append(backen('flug%d'%i))
wink=[]
for i in range(12):
    a=i/12*6.283; pose((1.62+.36*math.sin(a),-.3,1.12),(-1.5,-.35,-.42),[(0,-1.62,0),(0,-1.62,0)],bz=.10); wink.append(backen('wink%d'%i))
steh=[]
for bx in(-.16,0,.16): pose((1.45,-.25,-.5),(-1.45,-.25,-.5),[(0,-1.62,0),(0,-1.62,0)],bx=bx,bz=.12); steh.append(backen('steh'))
pose((1.45,-.25,-.5),(-1.45,-.25,-.5),[(0,-1.62,0),(0,-1.62,0)],bz=.12); lid.location=(0,-.56,.06); lid.scale=(.69,.36,.69); zu=backen('zu')
hoch=[]
for i in range(4): pose((1.5,-.2,1.2+.12*i),(-1.5,-.2,1.2+.12*i),[(.1,-1.6,.3),(-.1,-1.6,.1)],bz=.14); hoch.append(backen('hoch'))
for o in [x for x in K.children_recursive]+[K]: D.objects.remove(o)
def neu(me): o=D.objects.new('f',me); C.objects.link(o); return o
FUSS=1.86
if A.get('welt','nacht')=='nacht':
    # ---- Welt
    w=D.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.010,.018,.060,1); w.node_tree.nodes['Background'].inputs[1].default_value=1.
    bo=mat('boden','06070d',.22,0,0); nt=bo.node_tree; no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.35; no.inputs['Detail'].default_value=6; mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.10; mr.inputs[4].default_value=.42; tc=nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(tc.outputs['Position'],no.inputs['Vector']); nt.links.new(no.outputs[0],mr.inputs[0]); nt.links.new(mr.outputs[0],nt.nodes['Principled BSDF'].inputs['Roughness'])
    me=D.meshes.new('b'); q=900; me.from_pydata([(-q,-q,0),(q,-q,0),(q,q,0),(-q,q,0)],[],[(0,1,2,3)]); me.materials.append(bo); C.objects.link(D.objects.new('b',me))
    def fl(n,loc,z,e,gr,c): l=D.lights.new(n,'AREA'); l.energy=e; l.size=gr; l.color=c; o=D.objects.new(n,l); C.objects.link(o); o.location=loc; o.rotation_euler=(Vector(z)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=n!='vo'; return o
    BL=fl('bl',(-70,30,40),(0,-20,8),90000,40,(.12,.28,1)); RL=fl('ro',(75,25,30),(0,-20,8),70000,40,(1,.10,.25)); vo=fl('vo',(10,-90,60),(0,-30,5),26000,30,(.75,.85,1))
    # Horizontschein: grosse leuchtende Wand mit Verlauf
    hm=D.materials.new('hor'); hm.use_nodes=True; n=hm.node_tree.nodes; n.clear(); L=hm.node_tree.links.new; o_=n.new('ShaderNodeOutputMaterial'); e_=n.new('ShaderNodeEmission'); g_=n.new('ShaderNodeNewGeometry'); s_=n.new('ShaderNodeSeparateXYZ'); r_=n.new('ShaderNodeMapRange'); r_.inputs[1].default_value=0; r_.inputs[2].default_value=230; r_.inputs[3].default_value=0; r_.inputs[4].default_value=1; cr=n.new('ShaderNodeValToRGB'); E_=cr.color_ramp.elements; E_[0].color=(.05,.12,.95,1); E_[1].color=(.003,.005,.016,1); x=E_.new(.35); x.color=(.012,.03,.22,1)
    L(g_.outputs['Position'],s_.inputs[0]);L(s_.outputs[2],r_.inputs[0]);L(r_.outputs[0],cr.inputs[0]);L(cr.outputs[0],e_.inputs[0]);L(e_.outputs[0],o_.inputs[0]); HOR=e_
    N=64; vs=[];fc=[]
    for i in range(N): a=i/N*6.283; vs+=[(420*math.cos(a),420*math.sin(a),-1),(420*math.cos(a),420*math.sin(a),900)]
    for i in range(N): j=(i+1)%N; fc.append((2*i,2*j,2*j+1,2*i+1))
    me=D.meshes.new('h'); me.from_pydata(vs,[],fc); me.materials.append(hm); C.objects.link(D.objects.new('h',me))
    # ---- Handy, 44 hoch
    ph=G.handy(1.); PS=44/G.HH; ph.scale=(PS,)*3; PZ=22+.02
    sm=D.materials['HandySchirm']; nt=sm.node_tree; s=nt.nodes['Schirm']; s.image=D.images.load(SP+'/n11/mat/seite.jpg'); s.interpolation='Linear'; mp=nt.nodes.new('ShaderNodeMapping'); u=[x for x in nt.nodes if x.type=='UVMAP'][0]; nt.links.new(u.outputs[0],mp.inputs[0]); nt.links.new(mp.outputs[0],s.inputs[0]); FEN=.25; mp.inputs['Scale'].default_value=(1,FEN,1); BS=nt.nodes['Principled BSDF']
    def scroll(v): mp.inputs['Location'].default_value=(0,1-FEN-v*(1-FEN),0)
    exec(open(SP+'/schwarm/cafe.py').read())
    # Lichtring auf dem Boden
    rm=D.materials.new('ring'); rm.use_nodes=True; n=rm.node_tree.nodes; n.clear(); a_=n.new('ShaderNodeOutputMaterial'); RE=n.new('ShaderNodeEmission'); rm.node_tree.links.new(RE.outputs[0],a_.inputs[0]); RE.inputs[0].default_value=(.35,.5,1,1)
    ri=D.objects.new('ring',torus(1,.012)); ri.data.materials.append(rm); C.objects.link(ri); ri.rotation_euler=(math.pi/2,0,0)
    # ---- Figuren
    HELD=neu(steh[1]); NF=int(A.get('n',260)); FI=[]
    for i in range(NF):
        o=neu(flug[i%6]); g=random.random(); FI.append(dict(o=o,s=random.uniform(.8,1.25),t0=484+158*(i/NF)**.62+random.uniform(-6,6),a=random.uniform(0,6.283),r=random.uniform(17,40),h=random.uniform(16,50),w=random.choice((1,1,1,1))*random.uniform(.024,.034),x=random.uniform(-34,34),z=random.uniform(2,40),d=random.uniform(135,195),ph=i,wz=random.uniform(-3,3),zi=random.uniform(6,36),xi=random.uniform(-7,7)))
    # drei fliegen dicht an der Linse vorbei
    for i,(x,z,t0) in enumerate(((6.2,6.5,472),(-6,9.5,483),(3,15,496),(-5.5,6.5,507),(7.5,10,517))): FI[i].update(x=x,z=z,t0=t0,d=140,s=1.15,a=-1.57+(.5 if x>0 else -.5),r=24,h=10+i*6)
    PL2=[(x,CY-6.1,HH_+3.25,0) for x in(-8,-5.9,-3.9,3.9,5.9,8)]+[(x,CY-y_,2.4,0) for x,y_ in((-9.5,11),(-6.8,12.5),(-4.2,11.2),(4.3,13.4),(7,11.6),(9.6,12.6),(-8.3,14.6),(-5.5,15.4),(-3.3,14),(3.4,16),(5.9,15),(8.4,15.2),(-10.5,13.2),(10.8,15))]
    for i,q in enumerate(PL2): FI[5+i]['ziel']=Vector(q[:3]); FI[5+i].update(t0=486+i*3.4,s=.92)
    TR=D.objects.new('spur',D.meshes.new('spur')); C.objects.link(TR); tm=D.materials.new('spur'); tm.use_nodes=True; n=tm.node_tree.nodes; n.clear(); L=tm.node_tree.links.new; o_=n.new('ShaderNodeOutputMaterial'); e_=n.new('ShaderNodeEmission'); at=n.new('ShaderNodeAttribute'); at.attribute_name='hell'; cr=n.new('ShaderNodeValToRGB'); E_=cr.color_ramp.elements; E_[0].color=(.03,.07,.9,1); E_[1].color=(1,1,1,1); x=E_.new(.35); x.color=(.10,.22,1,1); x=E_.new(.62); x.color=(1,.05,.16,1); x=E_.new(.86); x.color=(1,.30,.42,1); mu=n.new('ShaderNodeMath'); mu.operation='MULTIPLY_ADD'; mu.inputs[1].default_value=2.6; mu.inputs[2].default_value=.5; L(at.outputs['Fac'],cr.inputs[0]);L(cr.outputs[0],e_.inputs[0]);L(at.outputs['Fac'],mu.inputs[0]);L(mu.outputs[0],e_.inputs[1]); tr=n.new('ShaderNodeBsdfTransparent'); mx=n.new('ShaderNodeMixShader'); L(at.outputs['Fac'],mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(e_.outputs[0],mx.inputs[2]);L(mx.outputs[0],o_.inputs[0])
if A.get('welt')=='weiss': NF=0
DAU=62; REIN=118  # Bilder Anflug, Kreisen bis Eintritt
def pos(p,f):
    t=f-p['t0']
    if t<0: return None
    u=t/DAU; k=st(u,.35,1.05); a=p['a']+p['w']*t; R=p['r']*(1-.25*st(t,DAU,REIN)); h=Vector((R*math.cos(a),R*math.sin(a)*.9,p['h']+4*math.sin(t*.03+p['ph'])))
    g=Vector((p['x'],-p['d']+t*2.6+u*u*10,p['z']+3*math.sin(t*.07+p['ph'])))
    q=g.lerp(h,k)
    if 'ziel' in p:
        e=st(t,DAU+6,DAU+52); q=q.lerp(p['ziel']+Vector((0,0,9*math.sin(e*math.pi))),e); ta=t-DAU-52
        if ta>0: q=p['ziel']+Vector((0,0,1.5*abs(math.sin(ta*.13+p['ph']))))
        return q
    e=st(t,REIN,REIN+46)
    if e>0:
        z1=Vector((p['xi']*.45,CY-15,4.2+p['zi']*.12)); z2=Vector((p['xi']*.13,CY-4.5,2.7)); q=q.lerp(z1,min(1,e*1.6)).lerp(z2,max(0,(e-.45)/.55))
    return None if e>=1 else q
def spuren(f):
    V=[];Fc=[];H=[]; n=11; m=6
    for p in FI:
        if p['ph']>4 and p['ph']%5>1: continue
        L=[]
        for k in range(n):
            q=pos(p,f-1.2-k*1.35)
            if q is None: break
            L.append(q)
        if len(L)<3: continue
        b=len(V)
        for k,q in enumerate(L):
            d=(L[max(0,k-1)]-L[min(len(L)-1,k+1)]).normalized(); x=d.orthogonal().normalized(); y=d.cross(x); s=1-k/(len(L)-1); r=.25*p['s']*(s**1.3)*(1 if k else .55)
            for j in range(m): w=j/m*6.283; V.append(q-d*1.9*p['s']+x*r*math.cos(w)+y*r*math.sin(w)); H.append(s**1.6)
        for k in range(len(L)-1):
            for j in range(m): Fc.append((b+k*m+j,b+k*m+(j+1)%m,b+(k+1)*m+(j+1)%m,b+(k+1)*m+j))
    me=TR.data; me.clear_geometry(); me.from_pydata(V,[],Fc)
    if V: a=me.attributes.get('hell') or me.attributes.new('hell','FLOAT','POINT'); a.data.foreach_set('value',H)
    if not me.materials: me.materials.append(tm)
    me.update()
AUF=440
def kam(f):
    # Punkte: Bild, Ort, Ziel, Brennweite
    P=[(0,(20,-84,7),(0,-30,8.5),22),(52,(-20,-86,13),(0,-30,8),22),(104,(-9,-86,6.5),(0,-31,6.8),22),(160,(-1.2,-52,4.4),(.6,-29,4.6),22),(200,(.3,-39.6,3.9),(.5,-27,3.7),20),(226,(.2,-38.4,3.8),(.3,-27,3.6),20),(300,(4,-138,15),(0,-30,22),24),(392,(0,-160,17),(0,-30,24.5),24),(436,(5,-82,4.6),(0,-30,7.5),22),(450,(5,-83,3.6),(0,-22,11),22),(505,(7,-90,4.4),(0,-14,17),22),(560,(-14,-92,9),(0,-14,19),22),(615,(-60,-96,19),(4,-17,23),23),(676,(-30,-112,33),(0,-16,22),25),(716,(-3,-86,12),(0,-30,8),25),(748,(0,-36.6,3.6),(0,-28,3.4),22)]
    i=max(0,min(len(P)-2,sum(p[0]<=f for p in P)-1)); a,b=P[i],P[i+1]; p0,p3=P[max(0,i-1)],P[min(len(P)-1,i+2)]; h=b[0]-a[0]; u=max(0,min(1,(f-a[0])/h))
    def H(x0,x1,x2,x3):
        m1=(x2-x0)/(b[0]-p0[0]) if i>0 else 0; m2=(x3-x1)/(p3[0]-a[0]) if i<len(P)-2 else (x2-x1)/h*1.6
        return (2*u**3-3*u*u+1)*x1+(u**3-2*u*u+u)*h*m1+(-2*u**3+3*u*u)*x2+(u**3-u*u)*h*m2
    o=[H(*(q[1][k] for q in(p0,a,b,p3))) for k in range(3)]; z=[H(*(q[2][k] for q in(p0,a,b,p3))) for k in range(3)]; l=H(p0[3],a[3],b[3],p3[3])
    if AUF<=f<AUF+34: s=math.exp(-(f-AUF)/9); o[2]+=s*.9*math.sin((f-AUF)*1.25+.6); o[0]+=s*.55*math.sin((f-AUF)*1.6)
    return Vector(o),Vector(z),l
if A.get('welt')!='weiss': cam=D.cameras.new('c'); cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.clip_end=2000; co=D.objects.new('c',cam); C.objects.link(co); S.camera=co
def Z(g): return g if g<330 else 330+(g-330)*.3 if g<430 else g-70

def sprung(f):
    """Einschlag: alles Lose im Cafe springt hoch und faellt zurueck"""
    for n,q in enumerate(TEILE):
        o,t0,a,p,r_=q[:5]; h=math.sin(n*12.9898)*43758.5453; h-=math.floor(h)
        if a in('roll','klapp') or t0<16: continue
        fest=a=='hoch'; A=.35 if fest else 1.1+1.9*h; L=12 if fest else 17+9*h; u=f-AUF-1
        if u<0 or u>L*1.6+2: dz=w=0
        elif u<L: k=u/L; dz=A*4*k*(1-k); w=math.sin(k*math.pi)
        else: k=min(1,(u-L)/(L*.6)); dz=A*.16*4*k*(1-k); w=0
        if f>=AUF-4 and f<AUF+60:
            o.location.z=p.z+dz
            if not fest: o.rotation_euler=(r_.x+w*(h-.5)*.5,r_.y+w*(((h*7)%1)-.5)*.5,r_.z)
def setze(g):
    f=Z(g); o,z,l=kam(f); co.rotation_mode='XYZ'; co.location=o; co.rotation_euler=(z-o).to_track_quat('-Z','Y').to_euler(); cam.lens=l*1.9
    hz=0 if f>=AUF else 150*(1-((f-AUF+20)/20)**2) if f>AUF-20 else 200; ph.scale=(PS if f>AUF-21 else .0001,)*3; lo=f-376
    if f>=AUF: hz=1.6*abs(math.sin((f-AUF)*.21))*math.exp(-(f-AUF)/8)
    ph.rotation_mode='XYZ'; ph.location=(0,0,PZ+hz); ph.rotation_euler=(0,0,0)
    pa=st(f,AUF+1,AUF+4)*(.35 if 6<=f-AUF<9 else .8 if 11<=f-AUF<13 else 1); an=max(pa,(1.55-.85*st(f,70,104))*(1-st(f,238,318))); tor=st(f,706,744); BS.inputs['Emission Strength'].default_value=1.02*pa; scroll(.33*st(f,516,562)+.33*st(f,590,634)+.34*st(f,652,694)); li=(.45+.55*st(f,98,101)*(.3 if 104<=f<107 else 1))*(1-.62*st(f,300,380))*(1+.35*st(f,560,690)); cafe(f,li+tor*5); TASSE.location.z=HH_+1.35+(1.3*abs(math.sin(f*.16))*st(f,590,620))if f>195 else TASSE.location.z; vo.data.energy=26000*(.10+.90*an); HOR.inputs[1].default_value=.10+.85*an
    BL.data.energy=90000*(.22+.78*an); RL.data.energy=70000*(.12+.88*an); t=f-AUF; R=4+t*3.4; ri.scale=(R,1+max(0,t)*.05,R) if t>0 else (.01,)*3; ri.location=(0,0,.05); RE.inputs[1].default_value=max(0,14*math.exp(-t/11)) if t>0 else 0; ri.hide_render=True
    sprung(f)
    # Heldin: steht, huepft beim Einschlag, winkt, fliegt dann mit
    hu=max(0,2.6*math.sin(min(1,(f-AUF)/28)*math.pi)) if f>=AUF else 0
    if f>520: hu=1.4*abs(math.sin(f*.13))
    HELD.rotation_mode='XYZ'; HELD.hide_render=f<60; im=f<296; g_=st(f,318,352)
    HELD.data=wink[int(f/2.4)%12] if f<296 else steh[int(f/40)%3] if f<AUF else hoch[int(f/5)%4] if (f<AUF+30 or f>520) else steh[1]
    HELD.scale=(.92 if im else 1,)*3
    HELD.location=(.35,CY+.9,.66+FUSS*.92+.35*abs(math.sin(f*.09))) if im else (4.7*g_,CY-3+(-9.6)*g_,.02+FUSS+hu+.5*abs(math.sin(g_*9.4))); HELD.rotation_euler=(0,0,-.16 if im else -.10+math.pi*st(f,408,426)-math.pi*st(f,505,525))
    for p in FI:
        q=pos(p,f); ob=p['o']
        if q is None: ob.hide_render=True; ob.location=(0,0,-500); continue
        ob.hide_render=False; v=(pos(p,f+.6) or q)-(pos(p,f-.6) or q); v=v.normalized() if v.length>1e-4 else Vector((0,1,0)); hin=(o-q).normalized(); y=-(hin-hin.dot(v)*v); y=y.normalized() if y.length>.05 else v.orthogonal().normalized()
        fertig='ziel' in p and f-p['t0']>DAU+40; x=y.cross(v).normalized(); M=Matrix((x,y,v)).transposed(); ro=math.sin(f*.09+p['ph'])*.5; ob.matrix_world=Matrix.Translation(q)@(M@Euler((0,0,ro)).to_matrix()).to_4x4()@Matrix.Scale(p['s']*(1 if 'ziel' in p else 1-.5*st(f-p['t0'],REIN,REIN+30)),4); ob.data=flug[(p['ph']+int(f//4))%6]
        if fertig: ob.matrix_world=Matrix.Translation(q)@Matrix.Rotation(math.atan2(o.x-q.x,-(o.y-q.y)) ,4,'Z')@Matrix.Scale(p['s'],4); ob.data=hoch[(p['ph']+int(f//5))%4]
    spuren(f)
if A.get('welt')=='weiss':
    from PIL import Image,ImageDraw,ImageFont
    w=D.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.93,.95,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75
    bo=mat('boden','ffffff',.6); me=D.meshes.new('b'); q=400; me.from_pydata([(-q,-q,0),(q,-q,0),(q,q,0),(-q,q,0)],[],[(0,1,2,3)]); me.materials.append(bo); C.objects.link(D.objects.new('b',me))
    l=D.lights.new('s','SUN'); l.energy=2.4; l.angle=.12; so=D.objects.new('s',l); C.objects.link(so); so.rotation_euler=(-.42,-.50,0)
    def fl(loc,e,gr,c): l=D.lights.new('a','AREA'); l.energy=e; l.size=gr; l.color=c; o=D.objects.new('a',l); C.objects.link(o); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
    fl((-70,10,14),26000,20,(.25,.4,1)); fl((70,-10,14),22000,20,(1,.25,.4))
    # Plaetze aus der Schrift: Reihen, versetzt
    F_=ImageFont.truetype('geist-bold.ttf',1000); im=Image.new('L',(2600,1300)); ImageDraw.Draw(im).text((60,60),'foav',font=F_,fill=255); b=im.getbbox(); im=im.crop(b); a=np.array(im)>127; BR=68.; ma=BR/a.shape[1]; ho=a.shape[0]*ma; DX,DY=2.2,2.3; PL=[]
    y=1.1; j=0
    while y<ho:
        row=a[min(a.shape[0]-1,int(y/ma))]; x0=0; i=0; W_=len(row)
        while i<W_:   # jede Strichbreite einzeln fuellen, damit die Kanten sauber sind
            if row[i]:
                e=i
                while e<W_ and row[e]: e+=1
                br=(e-i)*ma; k=max(1,round(br/DX))
                if br>1.1: [PL.append(((i*ma+br*(q+.5)/k)-BR/2,ho/2-y)) for q in range(k)]
                i=e
            i+=1
        y+=DY; j+=1
    print('PLAETZE',len(PL)); random.shuffle(PL); letz=max(range(len(PL)),key=lambda i:PL[i][0]+PL[i][1]*.8); PL.append(PL.pop(letz)); FI=[]
    for i,(x,y) in enumerate(PL):
        o=neu(steh[1]); d=math.hypot(x,y); a_=random.uniform(0,6.283); FI.append(dict(o=o,x=x,y=y,t0=2+d*.55+random.uniform(0,10),a=a_,ph=i,s=1.1))
    FI[-1]['t0']=58; HZ=Vector((0,3,0)); OY=6
    def wo(p,f):
        t=f-p['t0']; u=max(0,min(1,t/(46 if p is not FI[-1] else 82))); e=1-(1-u)**3; q=Vector((p['x'],p['y']+OY,2.6))
        if p is FI[-1]: uu=u; g=Vector((-9,-34,74)).lerp(Vector((1.5,-7,80)),1-(1-min(1,uu/.42))**3).lerp(q,st(uu,.50,1)); e=st(uu,0,1)
        else: g=Vector((math.cos(p['a'])*9,math.sin(p['a'])*14+OY,118)).lerp(q,e)
        ue=1.6*math.exp(-max(0,t-46)/7)*math.sin(max(0,t-46)*.33) if t>46 else 0
        return g+Vector((0,0,ue)),u
    cam=D.cameras.new('c'); cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.clip_end=2000; co=D.objects.new('c',cam); C.objects.link(co); S.camera=co
    def setze(f):
        zf=mix(92,104,1-(1-min(1,f/70))**3)+f*.045; co.rotation_mode='XYZ'; co.location=(0,0,zf); co.rotation_euler=(0,0,-.10*math.exp(-f/22)); cam.lens=27
        for p in FI:
            q,u=wo(p,f); o=p['o']; t=f-p['t0']; o.hide_render=t<0; ro=(1-u)**2*3.2*(1 if p['ph']%2 else -1) if p is not FI[-1] else -.5*(1-min(1,u/.4))
            # Welle laeuft von links nach rechts
            wv=f-104-(p['x']+34)*.42; h=max(0,math.sin(max(0,min(1,wv/20))*math.pi)); q=q+Vector((0,h*.5,h*4.5)); o.matrix_world=Matrix.Translation(q)@(Euler((0,0,ro+math.sin(f*.05+p['ph'])*.05)).to_matrix()@Euler((-math.pi/2+math.radians(8),0,0)).to_matrix()).to_4x4()@Matrix.Scale(p['s'],4)
            o.data=flug[(p['ph']+int(f//4))%6] if u<.85 and p is not FI[-1] else wink[int(f/2.2)%12] if u<.95 and p is FI[-1] else hoch[int(f//4)%4] if h>.15 else zu if (150<=f<172 or 196<=f<201) else steh[1 if f<60 else 1+int(round(math.sin(f*.03)))]
r=S.render; r.resolution_x=1080; r.resolution_y=1920; c=S.cycles; r.engine='CYCLES'; c.device='CPU'; c.samples=int(A.get('spp',16)); c.use_denoising=True; c.max_bounces=4; c.transparent_max_bounces=24; c.diffuse_bounces=2; c.glossy_bounces=3; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.sample_clamp_indirect=4
r.resolution_percentage=int(A.get('proz',100)); r.fps=60; r.use_persistent_data=True; r.threads_mode='FIXED'; r.threads=int(A.get('thr',4)); S.view_settings.view_transform='Standard'; S.view_settings.look='None'; r.image_settings.file_format='JPEG'; r.image_settings.quality=95
os.makedirs(A['out'],exist_ok=True); r.use_motion_blur=A.get('mb','1')=='1'; r.motion_blur_shutter=.2
BEW=[p['o'] for p in FI]+[co]+([ph,HELD] if A.get('welt')!='weiss' else [])
def lage2(f):
    if not r.use_motion_blur: return setze(f)
    for o in BEW: o.animation_data_clear()
    W=[]
    for d in(-.3,.3): setze(f+d); bpy.context.view_layer.update(); W.append([o.matrix_world.copy() for o in BEW])
    setze(f); S.frame_set(f)
    for o,a,b in zip(BEW,*W):
        if o.hide_render: continue
        if (a.translation-b.translation).length>30: b=a
        o.rotation_mode='QUATERNION'; qa,qb=a.to_quaternion(),b.to_quaternion(); qb.make_compatible(qa)
        for m,q,g in((a,qa,f-.3),(b,qb,f+.3)):
            o.location=m.translation; o.rotation_quaternion=q; o.scale=m.to_scale(); o.keyframe_insert('location',frame=g); o.keyframe_insert('rotation_quaternion',frame=g)
    S.frame_set(f)
for f in eval(A['f']):
    p=f"{A['out']}/{f:04d}.jpg"
    if os.path.exists(p) and os.path.getsize(p): continue
    t=time.time(); lage2(f); r.filepath=os.path.abspath(p); bpy.ops.render.render(write_still=True); print('BILD',f,round(time.time()-t,1),flush=True)
