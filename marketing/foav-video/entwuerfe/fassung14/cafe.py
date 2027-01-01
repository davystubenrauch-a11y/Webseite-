# Cafe als Modell, baut sich im Takt auf. Wird von schwarm2.py geladen (braucht dessen Helfer).
CY=-30; TEILE=[]
def warm(n,h,r=.5,**k): return mat(n,h,r,**k)
ST=warm('stein','b9b6ae',.75); HO=warm('holz','9a6a42',.45,coat=.2); HD=warm('holzd','5c3b25',.45,coat=.2); CR=warm('creme','efe6d6',.6); GN=warm('gruen','1f3d31',.45,coat=.3); MS=warm('messing','c79a55',.25,m=1); RA=warm('rahmen','14161c',.35,coat=.4); PO=warm('porz','fbf7f0',.18,coat=1); KA=warm('kaffee','6b3a1e',.25,coat=.6); MI=warm('milch','f1d9b8',.4); BLA=warm('blatt','2f6b45',.6); ER=warm('erde','2a1c14',.9); GE=warm('geb','c98a45',.5,coat=.3); CH=warm('chrom','d8dce2',.12,m=1)
LA=D.materials.new('lampe'); LA.use_nodes=True; LB=LA.node_tree.nodes['Principled BSDF']; LB.inputs['Base Color'].default_value=(1,.8,.5,1); LB.inputs['Emission Color'].default_value=(1,.62,.28,1)
GLA=D.materials.new('scheibe'); GLA.use_nodes=True; n_=GLA.node_tree.nodes; n_.clear(); a_=n_.new('ShaderNodeOutputMaterial'); m_=n_.new('ShaderNodeMixShader'); m_.inputs[0].default_value=.10; t_=n_.new('ShaderNodeBsdfTransparent'); g2=n_.new('ShaderNodeBsdfGlossy'); g2.inputs[1].default_value=.03
for a,b in((t_.outputs[0],m_.inputs[1]),(g2.outputs[0],m_.inputs[2]),(m_.outputs[0],a_.inputs[0])): GLA.node_tree.links.new(a,b)
def T(art,t,me,m,loc,rot=(0,0,0),sc=(1,1,1),par=None):
    o=ob('teil',me,m,par,loc if par else (loc[0],loc[1]+CY,loc[2]),rot,sc)
    if not par: TEILE.append([o,t,art,o.location.copy(),Vector(rot),Vector(sc)])
    return o
def grp(art,t,loc,rot=(0,0,0)): e=D.objects.new('g',None); C.objects.link(e); e.location=(loc[0],loc[1]+CY,loc[2]); e.rotation_euler=rot; TEILE.append([e,t,art,e.location.copy(),Vector(rot),Vector((1,1,1))]); return e
W2,D2,HH_=9.,6.,7.4   # halbe Breite, halbe Tiefe, Hoehe
# Sockel und Dielen
T('fall',2,wuerfel(22,17,.5,.22,6),ST,(0,-.8,.25)); 
for i in range(9): T('roll',8+i*1.6,wuerfel(2*W2/9-.06,2*D2,.16,.05,2),HO if i%3 else HD,(-W2+(i+.5)*2*W2/9,0,.58))
# Rueckwand und Seiten
T('hoch',20,wuerfel(2*W2+.4,.35,HH_,.1,3),CR,(0,D2,HH_/2+.5)); T('hoch',20,wuerfel(2*W2,.12,2.6,.04,2),GN,(0,D2-.24,1.9))
for s in(-1,1): T('hoch',26+s*2,wuerfel(.35,2*D2,2.0,.1,3),GN,(s*W2,0,1.5)); T('hoch',30+s*2,wuerfel(.28,.28,HH_,.06,2),RA,(s*W2,-D2,HH_/2+.5)); T('hoch',33,wuerfel(.08,2*D2-.3,HH_-2.3,.02,1),GLA,(s*W2,0,2.5+(HH_-2.3)/2)); T('hoch',31,wuerfel(.2,.2,HH_,.04,2),RA,(s*W2,0,HH_/2+.5))
# Front: Rahmen, Scheiben, offene Tuer
for x in(-5.5,-2.1,2.1,5.5): T('hoch',36+abs(x),wuerfel(.2,.22,HH_-1.4,.05,2),RA,(x,-D2,(HH_-1.4)/2+.5))
for x,w_ in((-7.25,3.3),(-3.8,3.2),(3.8,3.2),(7.25,3.3)): T('hoch',42,wuerfel(w_,.06,HH_-2.6,.02,1),GLA,(x,-D2,1.7+(HH_-2.6)/2)); T('hoch',39,wuerfel(w_,.25,1.15,.06,2),GN,(x,-D2,1.1))
tg=grp('pop',50,(-2.0,-D2,.55),(0,0,-1.75)); [T('',0,wuerfel(*a),m,l,par=tg) for a,m,l in(((.18,.14,5.2,.04,2),RA,(.1,0,2.6)),((.18,.14,5.2,.04,2),RA,(3.6,0,2.6)),((3.6,.14,.2,.04,2),RA,(1.85,0,5.1)),((3.6,.14,.9,.04,2),GN,(1.85,0,.5)),((3.3,.05,4,.01,1),GLA,(1.85,0,3)),((.1,.4,.9,.04,2),MS,(3.35,-.15,2.6)))]
# Blende mit Schrift
T('fall',54,wuerfel(2*W2+1,.6,1.9,.16,4),GN,(0,-D2-.05,HH_+.35)); T('fall',54,wuerfel(2*W2+1.2,.75,.16,.05,2),MS,(0,-D2-.05,HH_+1.34))
from PIL import ImageFont as IF_
FP=SP+'/schwarm/serif.ttf'; fo=D.fonts.load(FP); pf=IF_.truetype(FP,1000); WO='Morgenduft'; GR=2.05; x=-pf.getlength(WO)/1000*GR/2
for i,ch in enumerate(WO):
    cu=D.curves.new('b','FONT'); cu.body=ch; cu.font=fo; cu.size=GR*1.0; cu.extrude=.10; cu.bevel_depth=.015; cu.materials.append(LA if 0 else PO); o=D.objects.new('b',cu); C.objects.link(o); o.location=(x,-D2-.42+CY,HH_-.20); o.rotation_euler=(math.pi/2,0,0); TEILE.append([o,62+i*2.2,'pop',o.location.copy(),Vector(o.rotation_euler),Vector((1,1,1))]); x+=(pf.getlength(WO[:i+1])-pf.getlength(WO[:i]))/1000*GR
# Markise
for i in range(12):
    w_=(2*W2+1)/12; g=grp('klapp',76+i*1.3,(-W2-.5+(i+.5)*w_,-D2-.35,HH_-.55),(.50,0,0)); m=PO if i%2 else GN; T('',0,wuerfel(w_-.02,3.0,.10,.03,2),m,(0,-1.5,0),par=g); z=zyl(w_/2-.01,w_/2-.01,.10,24); T('',0,z,m,(0,-3.02,-.16),(math.pi/2-.50,0,0),par=g)
# Theke mit Maschine
g=grp('fall',58,(3.9,3.3,.66)); [T('',0,me,m,l,r,par=g) for me,m,l,r in((wuerfel(8.2,1.9,2.5,.12,3),GN,(0,0,1.25),(0,0,0)),(wuerfel(8.6,2.2,.2,.07,3),HO,(0,0,2.6),(0,0,0)),(wuerfel(2.6,1.2,1.5,.22,5),CH,(-2,.1,3.5),(0,0,0)),(wuerfel(2.3,.3,.35,.1,3),RA,(-2,-.6,3.2),(0,0,0)),(wuerfel(2.6,1.3,1.3,.1,3),GLA,(1.7,0,3.35),(0,0,0)))]
for i in range(6): T('',0,kugel(.30),GE,(.75+(i%3)*.9,-.25+(i//3)*.6,2.95),par=g,sc=(1.15,.8,.7))
for i in range(4): T('',0,zyl(.16,.2,.3,20,.03),PO,(-2.9+i*.55,.1,4.4),par=g)
for j in(0,1):
    b=grp('fall',64+j*4,(3.9,D2-.6,4.2+j*1.3)); T('',0,wuerfel(7,.7,.14,.04,2),HO,(0,0,0),par=b)
    for i in range(9): T('',0,(zyl(.22,.17,.42,20,.04) if (i+j)%3 else zyl(.2,.2,.7,20,.05)),(PO,GN,MS)[(i*2+j)%3],(-3+i*.75,0,.3 if (i+j)%3 else .42),par=b)
# Tische und Stuehle
def stuhl(p,x,y,w):
    e=D.objects.new('s',None); C.objects.link(e); e.parent=p; e.location=(x,y,0); e.rotation_euler=(0,0,w); ob('si',zyl(.55,.55,.12,28,.04),HO,e,(0,0,1.15)); ob('le',wuerfel(1.0,.12,.5,.05,3),HO,e,(0,.5,2.15),(-.12,0,0))
    for a in(-1,1):
        for b in(-1,1): ob('b',zyl(.05,.05,1.15 if b<0 else 2.1,10),HD,e,(a*.38,b*.36+(.06 if b>0 else 0),.57 if b<0 else 1.05),(0,0,0))
def tisch(t,x,y,innen=True):
    g=grp('fall',t,(x,y,.66 if innen else .5)); ob('pl',zyl(1.05,1.05,.12,40,.04),HO if innen else PO,g,(0,0,1.75)); ob('be',zyl(.09,.09,1.7,14),RA,g,(0,0,.9)); ob('fu',zyl(.6,.5,.1,28,.03),RA,g,(0,0,.06)); ob('ta',zyl(.24,.15,.3,24,.04),PO,g,(.25,-.2,1.97)); ob('un',zyl(.38,.3,.05,24),PO,g,(.25,-.2,1.83)); ob('ka',zyl(.2,.2,.02,20),KA,g,(.25,-.2,2.12)); stuhl(g,-1.5,.1,1.57); stuhl(g,1.5,.1,-1.57)
tisch(66,-5.6,-3.0); tisch(70,-5.6,2.6); tisch(74,4.9,-3.2); tisch(80,-7.6,-8.4+.4,False); tisch(84,7.6,-8.0,False)
# Pflanzen
for i,(x,y) in enumerate(((-10.1,-5.2),(10.1,-5.2),(-2.9,-7.4),(2.9,-7.4))):
    g=grp('fall',86+i*3,(x,y,.5)); ob('to',zyl(.55,.72,1.1,28,.06),CR if i<2 else GN,g,(0,0,.55)); ob('er',zyl(.66,.66,.06,24),ER,g,(0,0,1.08)); rr_=random.Random(i); h=3.4 if i<2 else 1.9; ob('st',zyl(.08,.06,h,10),HD,g,(0,0,h/2+.9))
    for k in range(26 if i<2 else 16): a=rr_.uniform(0,6.28); q=rr_.uniform(0,1)**.5; R_=.95 if i<2 else .62; ob('bl',kugel(rr_.uniform(.26,.44)),BLA,g,(R_*q*math.cos(a),R_*q*math.sin(a),h+.7+rr_.uniform(-.55,.75)),sc=(1,1,.85))
# Lampen
for i,(x,y) in enumerate(((-5.6,-2.6),(-5.6,2.4),(1.2,1.5),(4.9,-2.8),(6.3,2.6))):
    g=grp('fall',92+i*2.4,(x,y,5.2)); ob('k',zyl(.02,.02,2.6,8),RA,g,(0,0,1.9)); ob('s',zyl(.75,.18,.55,32,.02),RA,g,(0,0,.45)); ob('bi',kugel(.27),LA,g,(0,0,.14))
for i in range(15): x=-9.3+i*18.6/14; T('pop',100+i*.8,kugel(.13),LA,(x,-D2-3.25,HH_-2.05-.0+.5*((i/7-1)**2)-.35))
# Riesentasse auf dem Dach
g=grp('fall',112,(0,-D2+1.2,HH_+1.35)); TASSE=g
bm=bmesh.new(); pr=[(0,0),(.9,0),(1.0,.12),(1.05,.3),(1.9,1.1),(2.35,2.2),(2.42,2.9),(2.34,2.95),(2.25,2.85),(2.18,2.3),(0,2.3)]; N=56; V_=[[bm.verts.new((r_*math.cos(a/N*6.28319),r_*math.sin(a/N*6.28319),z_)) for a in range(N)] for r_,z_ in pr if r_>0]
for a,b in zip(V_,V_[1:]):
    for i in range(N): bm.faces.new((a[i],a[(i+1)%N],b[(i+1)%N],b[i]))
me=D.meshes.new('tasse'); bm.to_mesh(me); ob('tasse',me,PO,g,sub=1); ob('ut',zyl(3.0,2.2,.25,56,.08),PO,g,(0,0,0)); ob('kaf',zyl(2.2,2.2,.08,48),KA,g,(0,0,2.45)); ob('her',kugel(1),MI,g,(0,0,2.45),sc=(1.3,1.3,.09)); ob('hen',torus(.75,.2),PO,g,(2.55,0,1.7))
for o_ in list(D.objects):
    if o_.type=='MESH' and (o_ in [t[0] for t in TEILE] or o_.parent and o_.parent!=ph and not o_.name.startswith(('Rahmen','Front'))) and not o_.name.startswith(('tasse','kug')) and o_.users_collection and o_.data.name.startswith(('w','z')): o_.data.set_sharp_from_angle(angle=.30)
IL=[]
for x,y in((-5,0),(4.5,0)): l=D.lights.new('in','AREA'); l.size=5; l.color=(1,.66,.36); o=D.objects.new('in',l); C.objects.link(o); o.location=(x,y+CY,6.9); o.visible_camera=False; o.visible_glossy=False; IL.append(l)
l=D.lights.new('vor','AREA'); l.size=7; l.color=(1,.74,.48); vo2=D.objects.new('vor',l); C.objects.link(vo2); vo2.location=(0,CY-13,9); vo2.rotation_euler=(Vector((0,CY-5,2))-vo2.location).to_track_quat('-Z','Y').to_euler(); vo2.visible_camera=False; vo2.visible_glossy=False; IL.append(l)
rz_=random.Random(11)
for q in TEILE:
    p=q[3]; m=Vector((0,CY,4.5)); d=(p-m); d=Vector((d.x*.75+rz_.uniform(-2.5,2.5),d.y*1.1+rz_.uniform(-3,3),abs(d.z)*.9+rz_.uniform(3,13)))
    if q[2]=='roll' or q[1]==2: d=Vector((d.x*.5,d.y*.5,-1.2-rz_.uniform(0,2.6))) if q[2]=='roll' else Vector((0,0,-4.5))
    q+= [d,Vector([rz_.uniform(-.9,.9) for _ in range(3)])*(0 if q[1]==2 else .35 if q[2]=='hoch' else 1),rz_.uniform(0,6.28)]; q[1]=10+q[1]*.66
def cafe(f,licht):
    for o,t,a,p,r_,s,d,w_,ph_ in TEILE:
        u=f-t
        if f>130:
            if o.get('ok'): continue
            o['ok']=1
        k=max(0,min(1,u/13)); e=k*k*k*(1-.0*k); zu_=1-e; sw=zu_*(1+.0)
        ho_=-.9*math.sin(max(0,min(1,(u+9)/9))*math.pi)*0
        o.location=p+d*sw*(1+.10*st(u,-12,0))+Vector((0,0,.45*math.sin(f*.07+ph_)))*zu_
        o.rotation_euler=(r_.x+w_.x*sw+.10*math.sin(f*.05+ph_)*zu_,r_.y+w_.y*sw,r_.z+w_.z*sw+.12*math.sin(f*.04+ph_)*zu_)
        q=math.exp(-(u-13)/6)*math.sin((u-13)*.6)*.13 if u>13 else 0
        o.scale=(s.x*(1+q*.5),s.y*(1+q*.5),s.z*(1-q))
    LB.inputs['Emission Strength'].default_value=.05+9*licht
    for l in IL: l.energy=(1500 if l.name.startswith('in') else 1250)*licht
