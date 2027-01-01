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
exec(open(SP+'/leute/mensch.py').read())
ARTN=ARTEN if A.get('klein')!='1' else ARTEN[:3]
JUB=[[(2.75,.28,.2),(2.75,.28,.2)],[(2.5,.5,.3),(2.5,.5,.3)],[(.1,.2,.3),(2.8,.2,.2)],[(2.9,.15,.1),(.05,.2,.2)]]
RUN=[[mensch('run',a,p=q/10*6.2832) for q in range(10)] for a in ARTN]; JUBEL=[[mensch('jub',a,arm=x) for x in JUB] for a in ARTN]; STEH=[mensch('steh',a) for a in ARTN]; STAUN=[mensch('staun',a,mund=0,auge=1.22,kopf=(0,-.06)) for a in ARTN]
W_TRAUER=mensch('w',WIRT,mund=-1,kopf=(0,.20)); W_BLICK=mensch('w',WIRT,mund=-1,kopf=(0,-.04)); W_ZU=mensch('w',WIRT,mund=-1,auge=.12,kopf=(0,.02)); W_JUB=[mensch('w',WIRT,arm=x) for x in JUB[:2]]
for o in [x for x in K.children_recursive]+[K]: D.objects.remove(o)
def neu(me): o=D.objects.new('f',me); C.objects.link(o); return o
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
    # ---- Nachbar: dasselbe Cafe in Weinrot, eigenes Schild, eigenes Handy
    cafe(131,1); NX=-26.; NB=D.objects.new('nb',None); C.objects.link(NB); NB.location=(NX,0,0)
    WR=warm('weinrot','64202f',.45,coat=.3); LA2=LA.copy(); LB2=LA2.node_tree.nodes['Principled BSDF']; SM2=sm.copy(); n2=SM2.node_tree.nodes; n2['Schirm'].image=D.images.load(SP+'/n11/mat/seite2.jpg'); MP2=[x for x in n2 if x.type=='MAPPING'][0]; BS2=n2['Principled BSDF']; KAR={GN:WR,LA:LA2,sm:SM2}
    def dup(o,par):
        c=o.copy(); C.objects.link(c); c.parent=par; c.animation_data_clear()
        for k,sl in enumerate(o.material_slots): c.material_slots[k].link='OBJECT'; c.material_slots[k].material=KAR.get(sl.material,sl.material)
        for q in o.children: dup(q,c)
        return c
    for t in TEILE:
        if t[0].type!='FONT': dup(t[0],NB)
    PH2=dup(ph,None); IL2=[]
    for o in [x for x in D.objects if x.type=='LIGHT' and x.data in IL]: c=o.copy(); c.data=o.data.copy(); C.objects.link(c); c.location.x+=NX; c.visible_camera=False; c.visible_glossy=False; IL2.append(c.data)
    x=NX-pf.getlength('Nebenan')/1000*GR/2
    for i,ch in enumerate('Nebenan'):
        cu=D.curves.new('b','FONT'); cu.body=ch; cu.font=fo; cu.size=GR; cu.extrude=.10; cu.bevel_depth=.015; cu.materials.append(PO); o=D.objects.new('b',cu); C.objects.link(o); o.location=(x,-D2-.42+CY,HH_-.20); o.rotation_euler=(math.pi/2,0,0); x+=(pf.getlength('Nebenan'[:i+1])-pf.getlength('Nebenan'[:i]))/1000*GR
    # Strasse vor beiden Laeden
    sw=mat('strich','dfe4ee',.5)
    for i in range(-9,8): o=D.objects.new('sr',wuerfel(4.2,.55,.04,.01,1)); o.data.materials.append(sw); C.objects.link(o); o.location=(i*8-10,CY-21,.03)
    # ---- Menschen: Reihen vor den Laeden. Jede Reihe fuellt sich von links, alle kommen von rechts und rennen an dir vorbei
    HELD=neu(W_TRAUER); [(setattr(HELD.material_slots[i],'link','OBJECT'),setattr(HELD.material_slots[i],'material',fm(h,.6))) for i,h in enumerate(('e8b48c','2a1b15','f4f1ea','24262e','1d1e24'))]; HELD.material_slots[7].link='OBJECT'; HELD.material_slots[7].material=fm('c8402c',.7)
    SPOT=D.lights.new('spot','SPOT'); SPOT.spot_size=.42; SPOT.spot_blend=.6; SPOT.color=(1,.80,.58); SPOT.shadow_soft_size=.6; so_=D.objects.new('spot',SPOT); C.objects.link(so_); so_.location=(8,-62,20); so_.rotation_euler=(Vector((4.6,CY-12.4,1.6))-so_.location).to_track_quat('-Z','Y').to_euler()
    FI=[]; rr_=random.Random(11); NR=17; V1=.42; V2=.50
    for j in range(NR):
        y=-46.5-j*2.35; xs=-39+rr_.uniform(-1.5,1.5); a=-rr_.uniform(140,200); k=0; x=xs; R0=[]
        while a<428-j*1.0 and x<-5:
            g=rr_.randrange(len(ARTN)); o=neu(RUN[g][0]); kleide(o,rr_); s_=rr_.uniform(.94,1.12); R0.append(dict(o=o,g=g,ph=rr_.uniform(0,6.283),x=x,y=y+rr_.uniform(-.35,.35),a=a,s=s_,r=rr_.random(),j=j)); x+=rr_.uniform(1.75,2.15); a+=rr_.uniform(19,27) if a>0 else rr_.uniform(14,20)
        x2=15.5-rr_.uniform(0,2)
        for q,p in enumerate(reversed(R0)):
            if -2.5<x2<2.5: x2=-2.6
            p['x2']=x2; p['t3']=550+q*4.2+rr_.uniform(0,5)+j*.8; x2-=rr_.uniform(1.75,2.15)
        FI+=R0
    print('LEUTE',len(FI),flush=True)
AUF=480
def rest(t,T=26): return t if t>T else (T/2+t*t/(2*T))-T/2 if t>0 else 0   # bremst am Ende sanft ab
def ort(p,f):
    """-> Ort, Tempo (Einheiten je Bild, + = nach rechts), Hoehe"""
    t=p['a']-f
    if f<p['t3']:
        d=V1*(rest(t)-rest(0)) if t>0 else 0; v=-V1*min(1,t/26) if t>0 else 0; x=p['x']+d
    else:
        D_=p['x2']-p['x']; u=f-p['t3']; n=D_/V2+18; w=min(u,n)
        d=V2*(w*w/36 if w<18 else w-9); 
        r_=D_-d; d=D_-3*math.exp(-(3-r_)/3) if r_<3 else d; x=p['x']+min(D_,d); v=V2*min(1,u/18)*(1 if r_>3 else max(0,math.exp(-(3-r_)/3))) if D_-d>.06 else 0
    b=AUF+2+abs(p['x'])*.10+p['r']*3; h=0
    if b<f<b+17: k=(f-b)/17; h=(1.5+1.3*p['r'])*4*k*(1-k)
    if v==0 and (f<AUF or f>p['t3']) and p['r']>.35: h+=(.55+.5*p['r'])*abs(math.sin(f*.14+p['ph']))
    return Vector((x,p['y'],h)),v
def kam(f):
    # Punkte: Bild, Ort, Ziel, Brennweite
    P=[(0,(-2,-104,15),(-11.5,-40,12.5),20),(96,(-12,-118,19),(-13.5,-40,15),20),(130,(-4,-108,20),(-6,-34,15),22),(166,(5,-66,15),(.3,-34,12),22),(196,(3,-64,14.5),(-.5,-34,12),22),(232,(-23,-64,15),(-26,-34,12),22),(258,(-25,-67,14),(-26,-33,13),22),(312,(-27,-124,15),(-26,-14,22),22),(346,(-24,-126,16),(-25,-14,22),22),(386,(7,-78,5),(3,-40,9.8),22),(474,(6,-66,4.4),(3.2,-40,8.6),22),(492,(4,-90,4.6),(0,-20,14),22),(522,(-7,-107,7),(-10,-20,20),20),(558,(-9,-109,7.2),(-10.5,-20,20),20),(622,(-22,-118,14),(-5,-18,19.5),21),(694,(-9,-112,24),(0,-18,18),23),(742,(-1,-88,11),(0,-30,9),25),(774,(0,-36.6,3.6),(0,-28,3.4),22)]
    i=max(0,min(len(P)-2,sum(p[0]<=f for p in P)-1)); a,b=P[i],P[i+1]; p0,p3=P[max(0,i-1)],P[min(len(P)-1,i+2)]; h=b[0]-a[0]; u=max(0,min(1,(f-a[0])/h))
    def H(x0,x1,x2,x3):
        m1=(x2-x0)/(b[0]-p0[0]) if i>0 else 0; m2=(x3-x1)/(p3[0]-a[0]) if i<len(P)-2 else (x2-x1)/h*1.6
        return (2*u**3-3*u*u+1)*x1+(u**3-2*u*u+u)*h*m1+(-2*u**3+3*u*u)*x2+(u**3-u*u)*h*m2
    o=[H(*(q[1][k] for q in(p0,a,b,p3))) for k in range(3)]; z=[H(*(q[2][k] for q in(p0,a,b,p3))) for k in range(3)]; l=H(p0[3],a[3],b[3],p3[3])
    if AUF<=f<AUF+34: s=math.exp(-(f-AUF)/9); o[2]+=s*.9*math.sin((f-AUF)*1.25+.6); o[0]+=s*.55*math.sin((f-AUF)*1.6)
    return Vector(o),Vector(z),l
if A.get('welt')!='weiss': cam=D.cameras.new('c'); cam.sensor_fit='VERTICAL'; cam.sensor_height=36; cam.clip_end=2000; co=D.objects.new('c',cam); C.objects.link(co); S.camera=co
def Z(g): return g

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
def setze(f):
    o,z,l=kam(f); co.rotation_mode='XYZ'; co.location=o; co.rotation_euler=(z-o).to_track_quat('-Z','Y').to_euler(); cam.lens=l*1.9
    hz=0 if f>=AUF else 150*(1-((f-AUF+20)/20)**2) if f>AUF-20 else 200; ph.scale=(PS if f>AUF-21 else .0001,)*3
    if f>=AUF: hz=1.6*abs(math.sin((f-AUF)*.21))*math.exp(-(f-AUF)/8)
    ph.rotation_mode=PH2.rotation_mode='XYZ'; ph.location=(0,0,PZ+hz); ph.rotation_euler=(0,0,0); ri.hide_render=True
    ho=fed(f-262,44); PH2.location=(NX,0,-26+(PZ+26)*ho); PH2.scale=(PS if f>258 else .0001,)*3; PH2.rotation_euler=(0,0,0)
    pa=st(f,AUF+1,AUF+4)*(.35 if 6<=f-AUF<9 else .8 if 11<=f-AUF<13 else 1); ein=1-st(f,352,388); tor=st(f,732,770); an=max(pa,.10+1.15*ein)
    BS.inputs['Emission Strength'].default_value=1.02*pa; scroll(.33*st(f,560,604)+.33*st(f,626,668)+.34*st(f,690,726))
    BS2.inputs['Emission Strength'].default_value=1.0*st(f,268,282)*(.35+.65*ein)*(1-.75*pa); MP2.inputs['Location'].default_value=(0,1-FEN-(.27+.20*st(f,296,350))*(1-FEN),0)
    sprung(f); li=.62*(1-.45*st(f,352,390)*(1-pa))*(1 if f<424 or f>AUF+2 or 427<=f<430 else .05)*(1+.9*st(f,560,700))
    LB.inputs['Emission Strength'].default_value=.05+9*li; LB2.inputs['Emission Strength'].default_value=.05+9*(1-.35*pa)
    for L_,v in((IL,li+tor*5),(IL2,1.15*(1-.45*pa))):
        for l in L_: l.energy=(1500 if l.name.startswith('in') else 1250)*v
    if f>AUF+60: TASSE.location.z=HH_+1.35+1.3*abs(math.sin(f*.16))*st(f,610,640)
    SPOT.energy=26000*st(f,426,436)*(1-pa); vo.data.color=(1,.93,.86); vo.data.energy=74000*(.03+.97*an); HOR.inputs[1].default_value=.10+.85*an; BL.data.energy=90000*(.22+.78*an); RL.data.energy=70000*(.12+.88*an)
    # Wirt: schaut nach drueben, laesst den Kopf haengen, schaut uns an, springt beim Einschlag
    hu=max(0,2.4*math.sin(min(1,(f-AUF)/26)*math.pi)) if f>=AUF else 0
    if f>590: hu=1.1*abs(math.sin(f*.14))
    HELD.rotation_mode='XYZ'; HELD.data=W_BLICK if f<398 else (W_ZU if 424<=f<431 else W_TRAUER) if f<458 else W_BLICK if f<AUF else W_JUB[0] if f<AUF+30 or f>590 else W_BLICK
    HELD.location=(4.6,CY-12.4,.02+hu); HELD.scale=(1.12,)*3; HELD.rotation_euler=(0,0,-1.25+1.1*st(f,392,410)+math.pi*st(f,AUF+2,AUF+14)-math.pi*st(f,575,590))
    for p in FI:
        q,v=ort(p,f); ob=p['o']
        if q.x>95 or (q-o).length<6: ob.hide_render=True; ob.location=(0,0,-500); continue
        ob.hide_render=False; g=p['g']; an=min(1,abs(v)/.3)
        w0=math.pi+(p['r']-.5)*.5+math.atan2(-(NX-q.x),(-38-q.y))*-.35 if f<p['t3'] else math.pi+(p['r']-.5)*.5   # steht: Blick zum Laden
        if v<0: w0=mix(w0,math.pi*1.5 if 0 else -math.pi/2+2*math.pi,an)   # rennt nach links
        if v>0: w0=mix(w0,math.pi/2,an)
        zu=math.atan2(o.x-q.x,-(o.y-q.y))   # zum Zuschauer
        k=st(f,AUF+14+p['r']*12,AUF+26+p['r']*14)*(1-st(f,p['t3']-2,p['t3']+12))
        w=mix(w0,zu if w0<math.pi else zu+2*math.pi,k)
        ob.rotation_mode='XYZ'; ob.location=q; ob.scale=(p['s'],)*3; ob.rotation_euler=(0,0,w)
        weg=abs(q.x)*1.0
        if an>.25: ob.data=RUN[g][int((weg*(1 if v>0 else -1)/6.6*10+p['ph']*1.6))%10]
        elif AUF+2<f<p['t3']: ob.data=JUBEL[g][1] if q.z>.3 and f<AUF+30 and p['r']>.5 else STAUN[g]
        elif f>=p['t3'] or p['r']>.35: ob.data=JUBEL[g][int(p['ph']*7)%4]
        else: ob.data=STEH[g]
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
BEW=[co]+([ph,PH2,HELD] if A.get('welt')!='weiss' else [])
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
