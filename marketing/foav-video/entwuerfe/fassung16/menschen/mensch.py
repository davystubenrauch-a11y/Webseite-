# Kleine stilisierte Menschen (4,1 hoch wie die Moebel im Cafe), blicken nach -Y, Fuesse auf z=0. Materialplaetze: 0 Haut 1 Haar 2 Oberteil 3 Hose 4 Schuhe 5 Dunkel 6 Weiss 7 Zubehoer
import bmesh
V3=Vector
def kaps(bm,a,b,r1,r2,n=14):
    a,b=V3(a),V3(b); d=b-a; L=d.length or 1e-4; z=d/L; x=z.orthogonal().normalized(); y=z.cross(x); R=[]
    for k in range(6): t=k/5*math.pi/2; R.append((a-z*r1*math.cos(t),max(r1*math.sin(t),1e-3)))
    for k in range(6): t=k/5*math.pi/2; R.append((b+z*r2*math.sin(t),max(r2*math.cos(t),1e-3)))
    V=[[bm.verts.new(c+(x*math.cos(j/n*6.28319)+y*math.sin(j/n*6.28319))*r) for j in range(n)] for c,r in R]
    for p,q in zip(V,V[1:]):
        for j in range(n): bm.faces.new((p[j],p[(j+1)%n],q[(j+1)%n],q[j]))
    bm.faces.new(V[0][::-1]); bm.faces.new(V[-1])
def ell(bm,c,s,f=None,u=28,v=20,rot=None):
    t=bmesh.new(); bmesh.ops.create_uvsphere(t,u_segments=u,v_segments=v,radius=1)
    for q in t.verts:
        d=q.co.copy(); k=f(d) if f else 1.; w=V3((d.x*s[0]*k,d.y*s[1]*k,d.z*s[2]*k)); q.co=(rot@w if rot else w)+V3(c)
    m=D.meshes.new('t'); t.to_mesh(m); t.free(); bm.from_mesh(m); D.meshes.remove(m)
def stoff(bm,vox=.045,gl=6):
    """verschmilzt Teile zu einem weichen Stueck"""
    m=D.meshes.new('s'); bm.to_mesh(m); o=D.objects.new('s',m); C.objects.link(o); q=o.modifiers.new('r','REMESH'); q.mode='VOXEL'; q.voxel_size=vox; q=o.modifiers.new('g','SMOOTH'); q.factor=.5; q.iterations=gl
    bpy.context.view_layer.update(); e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); r=e.to_mesh(); out=([tuple(v.co) for v in r.vertices],[tuple(p.vertices) for p in r.polygons]); e.to_mesh_clear(); D.objects.remove(o); D.meshes.remove(m); return out
def roh(bm): bm.verts.index_update(); return ([tuple(v.co) for v in bm.verts],[tuple(v.index for v in f.verts) for f in bm.faces])
def mensch(name,art,p=None,arm=None,kopf=(0,0),lean=None,auge=1.,bein=None,mund=1):
    """art: dict(haar,rock,lang,zub,breit); p = Laufphase oder None (steht); arm = [(hoch,seit,ellbogen)x2]"""
    X=[]; B=art.get('breit',1.); add=lambda m,g:X.append((m,g)); N=bmesh.new
    lauf=p is not None; le=(.20 if lauf else 0) if lean is None else lean
    LG=[]
    for i,sx in enumerate((-1,1)):
        if lauf: q=p+i*math.pi; th=.22+.88*math.sin(q); kn=.28+1.35*max(0,math.cos(q))**1.2
        else: th,kn=(bein[i] if bein else (.03,.06))
        h=V3((sx*.19*B,0,0)); k=h+V3((sx*.01,-math.sin(th)*.90,-math.cos(th)*.90)); w=th-kn; f=k+V3((0,-math.sin(w)*.86,-math.cos(w)*.86)); LG.append((h,k,f,w))
    zp=.17-min(l[2].z+min(0,.30*math.sin(l[3]))*.6 for l in LG)+(.10*abs(math.cos(p+.3)) if lauf else 0); P0=V3((0,0,zp))
    R=Euler((le,0,(.16*math.sin(p) if lauf else 0))).to_matrix(); T_=lambda v:P0+R@V3(v)
    # Hose oder Rock
    b=N()
    for h,k,f,w in LG:
        if art.get('rock'): pass
        else: kaps(b,P0+h,P0+k,.245*B,.175); kaps(b,P0+k,P0+f+V3((0,0,.10)),.175,.15)
    kaps(b,T_((-.14*B,0,.02)),T_((.14*B,0,.02)),.27*B,.27*B)
    if art.get('rock'):
        sw=.16*math.sin(p) if lauf else 0
        for j in range(12): a=j/12*6.283; kaps(b,T_((.16*math.cos(a),.12*math.sin(a),.05)),P0+V3((.42*math.cos(a),.36*math.sin(a)+sw*.5*math.sin(a)+(.10 if lauf else 0),-.95)),.17,.10)
    add(3,stoff(b))
    if art.get('rock'):
        b=N(); [ (kaps(b,P0+h,P0+k,.17,.125),kaps(b,P0+k,P0+f,.125,.085)) for h,k,f,w in LG ]; add(0,stoff(b,.04,4))
    # Schuhe
    b=N(); so=N()
    for h,k,f,w in LG:
        ro=Euler((-(w)*.9 if lauf else 0,0,0)).to_matrix(); c=P0+f+ro@V3((0,-.13,-.06)); ell(b,c,(.15,.29,.14),rot=ro); ell(so,c+ro@V3((0,-.01,-.085)),(.16,.31,.07),rot=ro)
    add(4,roh(b)); add(6,roh(so))
    # Oberkoerper mit Aermeln
    b=N(); SH=.40*B
    for s in(-1,1): kaps(b,T_((s*.13*B,0,.10)),T_((s*.17*B,.0,.72)),.27*B,.27*B); kaps(b,T_((s*.17*B,0,.78)),T_((s*(SH-.06),0,.95)),.25*B,.16)
    kaps(b,T_((0,0,.95)),T_((0,-.01,1.14)),.20,.16); kaps(b,T_((0,-.035,.10)),T_((0,-.035,.80)),.255,.245)
    HA=[]; ha=N()
    for i,s in enumerate((-1,1)):
        if arm and arm[i] is not None: up,se,el=arm[i]
        elif lauf: q=p+i*math.pi; up,se,el=-.95*math.sin(q)+.05,.16,1.55+.25*math.sin(q)
        else: up,se,el=.05,.17,.22
        S0=V3((s*SH,0,.92)); d=Euler((0,-s*se*(1 if math.cos(up)>0 else -1),0)).to_matrix()@V3((0,-math.sin(up),-math.cos(up))); E0=S0+d*.60; d2=Euler((0,-s*se*(.35 if el>.6 else 1)*(1 if math.cos(up)>0 else -1),0)).to_matrix()@V3((-s*.18*(el>.6),-math.sin(up+el),-math.cos(up+el))); d2.normalize(); W0=E0+d2*.52
        if art.get('kurz'): kaps(b,T_(S0),T_(S0+d*.42),.165,.16); kaps(ha,T_(S0+d*.3),T_(E0),.10,.095); kaps(ha,T_(E0),T_(W0),.095,.075)
        else: kaps(b,T_(S0),T_(E0),.165,.135); kaps(b,T_(E0),T_(W0),.135,.115)
        HA.append(W0+d2*.10)
    for i,h in enumerate(HA): ell(ha,T_(h),(.125,.125,.14)); ell(ha,T_(h+V3(((1 if i==0 else -1)*.07,-.09,.03))),(.05,.055,.08))
    add(2,stoff(b)); 
    # Kopf
    ky,kz=kopf; RK=R@Euler((kz-le*.8,0,ky)).to_matrix(); K0=T_((0,-.03,1.28)); H=lambda v:K0+RK@V3(v); kc=.36
    hs=(.47,.46,.52); kf=lambda d:1+.05*max(0,-d.z)*(1 if d.y<0 else 0)-.07*max(0,-d.z-.3)
    kaps(ha,T_((0,0,1.0)),H((0,0,.12)),.155,.15); ell(ha,H((0,0,kc)),hs,kf,rot=RK)
    for s in(-1,1): ell(ha,H((s*.47,.03,kc-.03)),(.07,.10,.13),rot=RK)
    ell(ha,H((0,-.475,kc-.06)),(.062,.07,.062),rot=RK); add(0,roh(ha))
    b=N(); w_=N()
    for s in(-1,1):
        ell(b,H((s*.165,-.435,kc+.055)),(.056,.035,.083*auge),rot=RK); ell(w_,H((s*.165+.02,-.468,kc+.09)),(.017,.012,.02),rot=RK)
    for j in range(8):
        if mund: a=(-.62+j/7*1.24); q0=(.15*math.sin(a),-.45+.05*abs(math.sin(a)),kc-.14-.10*math.cos(a)*mund+(.0 if mund>0 else -.06)); a=-.62+(j+1)/7*1.24; q1=(.15*math.sin(a),-.45+.05*abs(math.sin(a)),kc-.14-.10*math.cos(a)*mund+(.0 if mund>0 else -.06)); (kaps(b,H(q0),H(q1),.014,.014,8) if j<7 else 0)
    if not mund: ell(b,H((0,-.445,kc-.21)),(.05,.03,.06),rot=RK)
    add(5,roh(b)); add(6,roh(w_))
    # Haare: Kappe um den Kopf, im Gesicht nach innen gezogen
    b=N(); hz=art.get('haar','kurz'); linie=art.get('linie',.36)
    def kappe(d):
        off=st(-d.y,.18,.42)*st(linie+.10*math.sin(d.x*5+1)-d.z,-.05,.06); unt=st(-.35-d.z,0,.12) if hz not in('lang','bob') else st(-.55-d.z,0,.1); return 1.10+.05*st(d.z,.2,.9)-.30*max(off,unt)
    if hz!='muetze': ell(b,H((0,.01,kc+.01)),hs,kappe,56,40,rot=RK)
    for s in(-1,1): kaps(b,H((s*.19,-.46,kc+.20)),H((s*.10,-.475,kc+.205)) if mund!=0 else H((s*.10,-.475,kc+.235)),.019,.017,8)
    wi=(.22*math.sin(p*2)+.30) if lauf else 0
    if hz=='lang':
        for x in(-.30,-.1,.1,.30): kaps(b,H((x,.28,kc-.05)),H((x*1.15,.38+wi,-.42+wi*.4)),.20,.12)
    if hz=='bob':
        for s in(-1,1): kaps(b,H((s*.42,.08,kc)),H((s*.44,.06,kc-.34)),.13,.11); kaps(b,H((s*.2,.36,kc)),H((s*.2,.40,kc-.36)),.17,.13)
    if hz=='zopf': kaps(b,H((0,.46,kc+.24)),H((0,.66+wi*.6,kc+.02)),.13,.15); kaps(b,H((0,.66+wi*.6,kc+.02)),H((0,.68+wi*1.2,kc-.42+wi*.9)),.15,.06)
    if hz=='dutt': ell(b,H((0,.18,kc+.66)),(.21,.21,.20))
    if hz=='locken':
        rr=random.Random(3)
        for j in range(70):
            a=rr.uniform(0,6.283); z=rr.uniform(-.35,1); q=(1-z*z)**.5; d=V3((q*math.cos(a),q*math.sin(a),z))
            if d.y<-.25 and d.z<.5: continue
            ell(b,H((d.x*.52,d.y*.50,kc+.03+d.z*.58)),(.15,)*3,u=10,v=8)
    if hz=='muetze':
        m_=N(); ell(m_,H((0,.01,kc+.03)),hs,lambda d:1.13-.3*st(.26-d.z,0,.05),48,32,rot=RK); 
        for j in range(28): a=j/28*6.283; a2=(j+1)/28*6.283; kaps(m_,H((.475*math.cos(a),.01+.465*math.sin(a),kc+.20)),H((.475*math.cos(a2),.01+.465*math.sin(a2),kc+.20)),.07,.07,8)
        add(7,roh(m_)); ell(b,H((0,.05,kc)),hs,lambda d:1.06-.3*max(st(-d.y,-.05,.15),st(-.35-d.z,0,.12)),40,28,rot=RK)
    if art.get('bart'):
        ell(b,H((0,0,kc)),hs,lambda d:1.07-.3*max(st(d.z,-.30,-.18),st(d.y,.1,.3),st(.30-abs(d.x),0,.06)*st(d.z,-.62,-.5)*st(-d.y,0,.2)),48,36,rot=RK)
        for s in(-1,1): kaps(b,H((s*.02,-.50,kc-.13)),H((s*.17,-.45,kc-.17)),.05,.02,8)
    add(1,roh(b))
    z_=art.get('zub')
    if z_=='rucksack':
        b=N(); ell(b,T_((0,.42,.55)),(.34,.20,.46),lambda d:1/max(abs(d.x)**3+abs(d.y)**3+abs(d.z)**3,1e-6)**(1/3),rot=R); ell(b,T_((0,.58,.36)),(.24,.12,.2),rot=R)
        for s in(-1,1): kaps(b,T_((s*.26,.25,1.02)),T_((s*.25,-.30,.84)),.05,.05,8); kaps(b,T_((s*.25,-.30,.84)),T_((s*.33,-.17,.28)),.05,.05,8)
        add(7,roh(b))
    if z_=='tasche':
        b=N(); ell(b,T_((.50*B,.12,.02)),(.10,.30,.30),lambda d:1/max(abs(d.x)**4+abs(d.y)**4+abs(d.z)**4,1e-6)**(1/4),rot=R); kaps(b,T_((.47*B,.0,.3)),T_((.26,-.05,1.14)),.03,.03,8); kaps(b,T_((.47*B,.22,.3)),T_((.26,.10,1.13)),.03,.03,8); add(7,roh(b))
    if z_=='becher':
        h=HA[0]; b=N(); c=T_(h+V3((0,-.10,.02))); [b.faces.new(q) for q in ()]; ell(b,c,(.12,.12,.19),lambda d:1/max((d.x**2+d.y**2)**4+d.z**8,1e-6)**(1/8)); add(6,roh(b)); b=N(); ell(b,c+V3((0,0,.19)),(.13,.13,.035)); add(5,roh(b))
    if z_=='schuerze':
        b=N()
        for z0,z1,br,tz in((.02,.78,.30,.0),(-.72,.10,.42,.02)):
            nx,nz=14,10; G_=[[b.verts.new(T_((-br+2*br*i/nx,-(.325+.02*(z0<0))*max(.05,1-((-br+2*br*i/nx)/.52)**2)**.5-.01-tz-(.05*(1-j/nz) if z0<0 else 0),z0+(z1-z0)*j/nz))) for i in range(nx+1)] for j in range(nz+1)]
            for j in range(nz):
                for i in range(nx): b.faces.new((G_[j][i],G_[j][i+1],G_[j+1][i+1],G_[j+1][i]))
        for s in(-1,1): kaps(b,T_((s*.27,-.27,.78)),T_((s*.13,-.10,1.13)),.028,.028,8); kaps(b,T_((s*.40,-.16,.06)),T_((s*.44,.06,.10)),.03,.03,8)
        add(7,roh(b))
    V=[];F=[];M=[]
    for m,(v,f) in X: n=len(V); V+=v; F+=[tuple(n+i for i in q) for q in f]; M+=[m]*len(f)
    me=D.meshes.new(name); me.from_pydata(V,[],F); [me.materials.append(MP[i]) for i in range(8)]; me.polygons.foreach_set('material_index',M); me.polygons.foreach_set('use_smooth',[True]*len(F)); me.update(); return me
def fm(h,r=.6,c=0): 
    k=(h,r,c)
    if k not in FMC: FMC[k]=mat('k_'+h,h,r,0,c); FMC[k].node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.25 if r>.5 else 0
    return FMC[k]
FMC={}
HAUT=['f2c6a3','e8b48c','d79a70','b57750','8a5638','5f3a26','f6d2b6']; HAAR=['1d1512','33211a','5a3a24','8a5a34','c99a5b','2a2a2e','a34a28','8f8d8c']
OBER=['f4efe6','d9412f','e88a7a','2e5fd0','7fb0e6','1f3d6b','2f7a5a','a9cbb0','f2b8c0','c8ccd4','23252c','8e2f3c','ffffff','4a7fc0']
HOSE=['24304a','3b5476','1d1e24','cbbfa8','5a5f6a','6f4a36','2b3a33','e7e0d2']; SCHU=['ffffff','1d1e24','d9412f','c9a37a','e9e4da']; ZUBE=['c9a37a','1f3d6b','8e2f3c','2f7a5a','23252c','efe6d6']
MP=[fm(HAUT[0],.5),fm(HAAR[1],.55),fm(OBER[0],.75),fm(HOSE[0],.8),fm('ffffff',.5),mat('dunkel','0c0a0a',.2,0,.6),mat('weissm','f6f4ef',.4),fm(ZUBE[0],.7)]
def kleide(o,rr):
    w=rr.choice; f=[fm(w(HAUT),.5),fm(w(HAAR),.55),fm(w(OBER),.75),fm(w(HOSE),.8),fm(w(SCHU),.5),MP[5],MP[6],fm(w(ZUBE),.7)]
    for i,m in enumerate(f): o.material_slots[i].link='OBJECT'; o.material_slots[i].material=m
ARTEN=[dict(haar='kurz',zub='rucksack'),dict(haar='lang',zub='tasche',breit=.9),dict(haar='zopf',rock=1,breit=.88),dict(haar='locken',kurz=1),dict(haar='muetze',bart=1,zub='becher',breit=1.05),dict(haar='bob',rock=1,zub='tasche',breit=.9),dict(haar='dutt',kurz=1,breit=.9,zub='becher'),dict(haar='kurz',linie=.52,bart=1,breit=1.08)]
WIRT=dict(haar='kurz',linie=.45,bart=1,zub='schuerze',breit=1.1)
