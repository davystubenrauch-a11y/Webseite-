# „Passt das?“ 3D-Teil. Takt: 30 Bilder/s, Schlag = 15 Bilder. python3 raum.py f="range(0,112,8)" out=p proz=40 spp=16
import bpy,sys,math,os,json,time,random,numpy as np
from mathutils import Vector,Matrix,Euler
SO=os.path.dirname(os.path.abspath(__file__)); HA=os.path.join(SO,'../haus'); os.chdir(HA)
q_=open('haus.py').read()
exec(q_[:q_.index('# ---------- Haus: L-Form')])
A=dict(a.split('=',1) for a in sys.argv if '=' in a)
for n in G.nodes:
    if n.type=='VECT_MATH': n.inputs[1].default_value=(2.9,4.0,0)
st=lambda t,a,b:(lambda u:u*u*u*(u*(6*u-15)+10))(max(0,min(1,(t-a)/(b-a))))
aus=lambda t,a,b:1-(1-max(0,min(1,(t-a)/(b-a))))**4
ein=lambda t,a,b:max(0,min(1,(t-a)/(b-a)))**3
def feder(t,a,d,z=.55,n=2.2):
    u=(t-a)/d
    return 0 if u<=0 else 1-math.exp(-z*n*2*math.pi*u)*math.cos(n*2*math.pi*math.sqrt(1-z*z)*u) if u<3 else 1
LIN2=lambda s:tuple((int(s[i:i+2],16)/255)**2.2 for i in(0,2,4))
def lade(n,mats=None):
    v=set(S.objects);bpy.ops.import_scene.gltf(filepath=f'{SO}/m/{n}/{n}.gltf');neu_=[x for x in S.objects if x not in v]
    e=D.objects.new(n,None);S.collection.objects.link(e)
    for x in neu_:
        if x.parent is None:x.parent=e
    e['ob']=[x.name for x in neu_];return e,[x for x in neu_ if x.type=='MESH']
TON={}
def faerbe(name,obs,c):  # Leder/Stoff umfaerben, Holz bleibt
    for m in {sl.material for o in obs for sl in o.material_slots}:
        nt=m.node_tree;n=nt.nodes;L=nt.links.new;b=[x for x in n if x.type=='BSDF_PRINCIPLED'][0];q=b.inputs[0].links[0].from_socket
        bw=n.new('ShaderNodeRGBToBW');L(q,bw.inputs[0]);mr=n.new('ShaderNodeMapRange');mr.inputs[2].default_value=.035;mr.inputs[3].default_value=.45;mr.inputs[4].default_value=1.15;L(bw.outputs[0],mr.inputs[0])
        col=n.new('ShaderNodeRGB');col.outputs[0].default_value=(*LIN2(c),1);g=n.new('ShaderNodeMix');g.data_type='RGBA';g.blend_type='MULTIPLY';g.inputs[0].default_value=1;L(mr.outputs[0],g.inputs[6]);L(col.outputs[0],g.inputs[7])
        s=n.new('ShaderNodeSeparateColor');L(q,s.inputs[0]);d=n.new('ShaderNodeMath');d.operation='SUBTRACT';L(s.outputs[0],d.inputs[0]);L(s.outputs[2],d.inputs[1]);h=n.new('ShaderNodeMapRange');h.inputs[1].default_value=.012;h.inputs[2].default_value=.03;L(d.outputs[0],h.inputs[0])
        r=n.new('ShaderNodeMix');r.data_type='RGBA';L(h.outputs[0],r.inputs[0]);L(g.outputs[2],r.inputs[6]);L(q,r.inputs[7]);L(r.outputs[2],b.inputs[0]);TON.setdefault(name,[]).append(col.outputs[0])
def sicht(e,an,f):
    for n in e['ob']:
        o=D.objects[n]
        if o.hide_render==an or not e.get('k'): o.hide_render=not an;o.keyframe_insert('hide_render',frame=f)
    e['k']=1
K=lambda o,p,f:o.keyframe_insert(p,frame=f)
alt,_=lade('sofa_03'); neu2,no=lade('sofa_02'); faerbe('sofa',no,'2c7a55')
teil=A.get('teil','studio' if 'studio' in A else 'raum')
# ================= STUDIO =================
ST_=[]
if teil=='sprite':MO={}
elif teil=='studio':
    me=D.meshes.new('k');V=[];pr=[(-9,0)]+[(2.4+1.2*math.sin(a),1.2-1.2*math.cos(a)) for a in [i*math.pi/2/20 for i in range(21)]]+[(3.6,13)]
    for y,z in pr:V+=[(-16,y,z),(16,y,z)]
    me.from_pydata(V,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pr)-1)]);[setattr(p,'use_smooth',True) for p in me.polygons];bg=ob(me)
    m=D.materials.new('rot');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs[0].default_value=(*LIN2('a81f1c'),1);b.inputs['Roughness'].default_value=.8;me.materials.append(m)
    mt=D.materials.new('ts');mt.use_nodes=True;b=mt.node_tree.nodes['Principled BSDF'];b.inputs[0].default_value=(.86,.83,.79,1);b.inputs['Roughness'].default_value=.55
    fo=D.fonts.load(SO+'/../nfc10/geist-bold.ttf')
    def wort(t,z,gr,y,start):
        R=[];x=0
        for ch in t:
            c=D.curves.new('t','FONT');c.body=ch;c.font=fo;c.size=gr;c.extrude=.07;c.bevel_depth=.008;c.bevel_resolution=3;c.materials.append(mt);o=D.objects.new('t',c);S.collection.objects.link(o);bpy.context.view_layer.update()
            adv=o.dimensions.x;R.append([o,x,o.bound_box[0][0]]);x+=adv+gr*.035
        br=x-gr*.035
        for i,r in enumerate(R):
            o,xx,x0=r;o.rotation_euler=(math.pi/2,0,0);o.location=(xx-br/2-x0,y,z);ST_.append((o,o.location.copy(),start+i*1.1,gr))
    wort('Passt',2.72,1.30,1.15,9);wort('das?',1.66,1.30,1.15,22)
    def li(loc,zi,en,gr,f=(1,1,1)):
        l=D.lights.new('l','AREA');l.energy=en;l.size=gr;l.color=f;o=D.objects.new('l',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(zi)-o.location).to_track_quat('-Z','Y').to_euler()
    li((-3.4,-3.0,4.8),(0,.2,.6),760,1.0,(1,.94,.86));li((4.2,-1.6,2.0),(0,0,.6),150,2.2,(.85,.92,1));li((0,1.6,6),(0,1.6,1.4),190,2)
    w=D.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.25
    KAM=[(0,(-1.5,-3.3,.5, 0,0,1.15, 0,27)),(7,(-1.2,-3.9,.55, 0,0,1.2, 0,27)),(24,(-.55,-4.9,.75, 0,.2,1.5, 0,29)),(56,(-.15,-5.5,.95, 0,.2,1.55, 0,31)),(66,(0,-7.6,1.25, 0,0,1.05, 0,45)),(92,(0,-7.25,1.2, 0,0,1.0, 0,45)),(103,(0,-3.0,8.6, 0,0,.4, 0,50)),(112,(0,-.02,12.5, 0,0,.4, 0,80))]
# ================= RAUM =================
else:
    B0,T0,H0=4.2,5.0,2.75
    M['estrich']=mat('estrich',tex='concrete_floor_02',sc=.4,rough=.6,bump=.3); 
    def misch(name,a,b,wn): # zwei Zustaende ueber eine Welle vom Fenster aus
        m,n,L=neu(name); M[name]=m
        return m
    def boden():
        m,n,L=neu('boden'); g=n.new('ShaderNodeNewGeometry')
        def tx(t,sc,tint):
            mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(sc,)*3;L(g.outputs['Position'],mp.inputs[0]);R=[]
            for s in('Diffuse','Rough'):
                i=n.new('ShaderNodeTexImage');i.image=D.images.load(os.path.abspath(f'tex/{t}_{s}.jpg'),check_existing=True);L(mp.outputs[0],i.inputs[0]);R.append(i.outputs[0])
                if s=='Rough':i.image.colorspace_settings.name='Non-Color'
            x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[7].default_value=(*tint,1);L(R[0],x.inputs[6]);return x.outputs[2],R[1]
        a=tx('herringbone_parquet',.55,(1.25,1.12,.98));b=tx('concrete_floor_02',.45,(1,1,1))
        v=n.new('ShaderNodeValue');v.name='roh';d=n.new('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=(1,5,0);L(g.outputs['Position'],d.inputs[0]);ns=n.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=1.4;L(g.outputs['Position'],ns.inputs['Vector']);ad=n.new('ShaderNodeMath');ad.inputs[1].default_value=0;L(d.outputs['Value'],ad.inputs[0]);L(ns.outputs[0],ad.inputs[1]);lt=n.new('ShaderNodeMapRange');lt.inputs[1].default_value=-.05;lt.inputs[2].default_value=.05;sb=n.new('ShaderNodeMath');sb.operation='SUBTRACT';L(v.outputs[0],sb.inputs[0]);L(ad.outputs[0],sb.inputs[1]);L(sb.outputs[0],lt.inputs[0])
        p=n.new('ShaderNodeBsdfPrincipled')
        for k,z in((0,0),(1,'Roughness')):
            x=n.new('ShaderNodeMix');x.data_type='RGBA';L(lt.outputs[0],x.inputs[0]);L(a[k],x.inputs[6]);L(b[k],x.inputs[7])
            if k: 
                mm=n.new('ShaderNodeMath');mm.operation='MULTIPLY';mm.inputs[1].default_value=.85;L(x.outputs[2],mm.inputs[0]);L(mm.outputs[0],p.inputs[z])
            else: L(x.outputs[2],p.inputs[z])
        lage(m.node_tree,p.outputs[0],(.9,.9,.9));return m,v
    M['boden'],ROH=boden()
    def wandm(name,tex,c):
        m,n,L=neu(name);g=n.new('ShaderNodeNewGeometry');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.5,)*3;L(g.outputs['Position'],mp.inputs[0]);i=n.new('ShaderNodeTexImage');i.image=D.images.load(os.path.abspath(f'tex/{tex}_Diffuse.jpg'),check_existing=True);i.projection='BOX';i.projection_blend=.2;L(mp.outputs[0],i.inputs[0])
        F=[n.new('ShaderNodeRGB') for _ in range(2)];[setattr(x,'name',k) for x,k in zip(F,('farbe','farbe2'))];[x.outputs[0].__setattr__('default_value',(*LIN2(c),1)) for x in F]
        rl=n.new('ShaderNodeValue');rl.name='rolle';se=n.new('ShaderNodeSeparateXYZ');L(g.outputs['Position'],se.inputs[0]);ns=n.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=9;L(g.outputs['Position'],ns.inputs['Vector']);no_=n.new('ShaderNodeMath');no_.operation='MULTIPLY_ADD';no_.inputs[1].default_value=.16;L(ns.outputs[0],no_.inputs[0]);L(se.outputs[0],no_.inputs[2]);sb=n.new('ShaderNodeMath');sb.operation='SUBTRACT';L(rl.outputs[0],sb.inputs[0]);L(no_.outputs[0],sb.inputs[1]);lt=n.new('ShaderNodeMapRange');lt.inputs[1].default_value=-.03;lt.inputs[2].default_value=.03;L(sb.outputs[0],lt.inputs[0])
        fx=n.new('ShaderNodeMix');fx.data_type='RGBA';L(lt.outputs[0],fx.inputs[0]);L(F[0].outputs[0],fx.inputs[6]);L(F[1].outputs[0],fx.inputs[7])
        rw=n.new('ShaderNodeValue');rw.name='roh';x=n.new('ShaderNodeMix');x.data_type='RGBA';L(rw.outputs[0],x.inputs[0]);L(fx.outputs[2],x.inputs[6]);L(i.outputs[0],x.inputs[7]);p=n.new('ShaderNodeBsdfPrincipled');p.inputs['Roughness'].default_value=.88;L(x.outputs[2],p.inputs[0]);bw=n.new('ShaderNodeRGBToBW');L(i.outputs[0],bw.inputs[0]);bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.18;bp.inputs['Distance'].default_value=.01;L(bw.outputs[0],bp.inputs['Height']);L(bp.outputs[0],p.inputs['Normal']);lage(m.node_tree,p.outputs[0],(.9,.9,.9));return m
    M['wa']=wandm('wa','plastered_wall_03','ece6da');WF=M['wa'].node_tree.nodes
    M['deck']=wandm('deck','plastered_wall_03','f4f1ea');M['weiss']=mat('weiss',hx('f1eee8'),.35,coat=.2);M['kappe']=mat('kappe',(.006,.006,.006),.9,clay=(.006,.006,.006));M['messing']=mat('messing',hx('b08a4e'),.28,1);M['glut']=mat('glut',(1,.72,.42),emi=.02)
    W=[];t_=.14
    def wand(x0,y0,x1,y1,off=(),vorn=0):
        waag=(x1-x0)>(y1-y0);a0,a1=(x0,x1) if waag else (y0,y1);c=a0;St=[]
        for a,b,z0,z1 in sorted(off):
            St+=[(c,a,0,H0),(a,b,0,z0),(a,b,z1,H0)];c=b
        St.append((c,a1,0,H0))
        for a,b,z0,z1 in St:
            if b-a<.01 or z1-z0<.01:continue
            r=(a,y0,b,y1) if waag else (x0,a,x1,b);bb=B();bb.box(r[0],r[1],z0,r[2],r[3],z1,0,1 if z1==H0 else 0);o=bb.ob('w',['wa','kappe']);o['vorn']=vorn;o['d']=math.hypot((r[0]+r[2])/2-2.9,(r[1]+r[3])/2-4);W.append(o)
    wand(-t_,T0,B0+t_,T0+t_,[(.3,1.7,0,2.35)]);wand(-t_,0,0,T0,[(1.7,3.3,.85,2.35)]);wand(B0,0,B0+t_,T0,[(2.0,2.9,0,2.1)]);wand(-t_,-t_,B0+t_,0,vorn=1)
    FE=[]
    def fenster(x0,y0,x1,y1,z0,z1,n=2):
        waag=(x1-x0)>(y1-y0);L_=(x1-x0) if waag else (y1-y0);t=.055;b=B();g=B()
        b.box(0,-.035,z0,L_,.035,z0+t);b.box(0,-.035,z1-t,L_,.035,z1)
        for i in range(n+1):x=i*(L_-t)/n;b.box(x,-.035,z0,x+t,.035,z1)
        if z0<.1:b.box(0,-.03,.72,L_,.03,.78)
        for i in range(n):g.box(i*L_/n+t,-.005,z0+t,(i+1)*L_/n,.005,z1-t)
        loc=(x0,(y0+y1)/2,0) if waag else ((x0+x1)/2,y0,0);r=0 if waag else math.pi/2
        for o in(b.ob('rahmen',['weiss'],loc,r,.004),g.ob('scheibe',['glas'],loc,r)):FE.append(o)
    fenster(.3,T0,1.7,T0+t_,.02,2.35);fenster(-t_,1.7,0,3.3,.85,2.35)
    b=B();b.box(B0+.02,2.0,0,B0+.07,2.9,2.1);b.box(B0-.02,1.93,0,B0+.01,2.0,2.17);b.box(B0-.02,2.9,0,B0+.01,2.97,2.17);b.box(B0-.02,1.93,2.1,B0+.01,2.97,2.17);FE.append(b.ob('tuer',['weiss'],bevel=.004))
    b=B();b.box(0,0,0,B0,.016,.09);b.box(1.7,T0-.016,0,B0,T0,.09);b.box(0,T0-.016,0,.3,T0,.09);b.box(0,0,0,.016,T0,.09);b.box(B0-.016,0,0,B0,1.93,.09);b.box(B0-.016,2.97,0,B0,T0,.09);LE=b.ob('leiste',['weiss'],bevel=.003)
    b=B()
    for i in range(15):b.box(.03,1.85+i*.088,.16,.12,1.85+i*.088+.07,.74)
    b.box(.045,1.83,.2,.105,3.18,.25);b.box(.045,1.83,.66,.105,3.18,.71);HK=b.ob('heizung',['weiss'],bevel=.012)
    b=B();b.box(0,0,-.03,B0,T0,0);BO=b.ob('boden',['boden'])
    b=B();b.box(-.14,-.14,H0,B0+.14,T0+.14,H0+.1);DE=b.ob('decke',['deck','kappe'])
    # Balkon + Aussenwelt
    b=B();b.box(-.2,T0+.14,-.12,2.2,T0+1.5,-.02);b.ob('balkon',['estrich']);b=B();b.box(-.2,T0+1.44,.98,2.2,T0+1.48,1.03)
    for i in range(20):b.box(-.2+i*.122,T0+1.45,0,-.185+i*.122,T0+1.47,1)
    GEL=b.ob('gel',['kappe']);AU=[BO.name]
    exec(q_[q_.index('def ph(k'):q_.index('stuhl=ph(')]);
    # ---- Moebel: jedes haengt an einem Griff (Ort, Landebild)
    MO={}
    def griff(name,obs,loc,rot,land):
        e=D.objects.new(name,None);S.collection.objects.link(e);e.location=loc;e.rotation_euler=(0,0,rot);al=[]
        for o in obs:o.parent=e;al+=[o.name]+list(o.get('ob',[]))
        e['ob']=al;MO[name]=(e,Vector(loc),rot,land);return e
    griff('sofa',[neu2],(3.1,4.42,0),0,226)
    se_,so_=lade('mid_century_lounge_chair');griff('sessel',[se_],(.92,3.35,.012),math.radians(122),262)
    ti_,to_=lade('modern_coffee_table_01');ti_.rotation_euler=(0,0,math.pi/2);griff('tisch',[ti_],(2.95,3.2,.012),0,256)
    me=polster(2.9,1.95,.024,r=.011,puff=0);me.materials.append(M['teppich']);griff('teppich',[ob(me)],(2.55,3.35,0),0,250)
    bi_=[];b=B();b.box(-.44,0,0,.44,.035,1.14,0);b.box(-.415,-.004,.025,.415,.0,1.115,1);b.box(-.3,-.006,.16,.12,-.003,.62,2);b.box(-.04,-.008,.5,.27,-.005,.93,3);griff('bild',[b.ob('bild',['holz','bild','bild2','bild3'],bevel=.002)],(3.1,T0-.04,1.22),0,270)
    pf=fertig(ph('pachira_aquatica_01'),(0,0,0),0,.95,nur=None) if 0 else fertig(ph('potted_plant_01',{'01_pot':'topf'}),(0,0,0),.6,1.25);griff('pflanze',[pf],(.42,4.28,0),0,268)
    v1=fertig(ph('ceramic_vase_01'),(0,0,0),0,.62);griff('vase',[v1],(2.68,3.24,.40),0,276)
    b=B();b.box(-.17,-.12,0,.17,.12,.03,0);b.box(-.15,-.115,.03,.15,.11,.055,1);griff('buch',[b.ob('buch',['bild','bild2'],(0,0,0),.3,.003)],(3.2,3.16,.402),0,278)
    kx=[pol(.46,.17,.44,(x,0,0),mt,rot=r,kipp=-.42,r=.075,puff=.02) for x,mt,r in((-.50,'kissen',.28),(.50,'leinen',-.25))];griff('kissen',kx,(3.1,4.42,.43),0,272)
    la=[zyl(.15,.025,(0,0,0),'messing',48),zyl(.011,1.5,(0,0,.02),'messing',20),zyl(.20,.27,(0,0,1.42),'leinen',64,r2=.14)];birne=kugel(.05,(0,0,1.52),'glut');griff('lampe',la+[birne],(1.98,4.62,0),0,266)
    vo=[]
    for x0,x1 in((-.0+.03,.33),(1.66,1.96)):
        n=90;v=[];f=[]
        for i in range(n+1):u=i/n;yy=.05*math.sin(u*math.pi*9);v+=[(x0+(x1-x0)*u,yy,.015),(x0+(x1-x0)*u,yy*.8,2.52)]
        me=D.meshes.new('v');me.from_pydata(v,[],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]);me.materials.append(M['leinen']);me.polygons.foreach_set('use_smooth',[True]*n);me.update();vo.append(ob(me))
    b=B();b.box(-.02,-.01,2.52,2.05,.012,2.545);vo.append(b.ob('stange',['messing']));griff('vorhang',vo,(0,T0-.11,0),0,272)
    hx_=2.55;hy_=3.3;griff('pendel',[kugel(.17,(0,0,1.98),'glut'),zyl(.005,.62,(0,0,2.13),'kappe',12),zyl(.045,.05,(0,0,2.13),'messing',24)],(hx_,hy_,0),0,280)
    pl2=D.lights.new('b2','POINT');pl2.shadow_soft_size=.17;pl2.color=(1,.70,.42);po2=D.objects.new('b2',pl2);S.collection.objects.link(po2);po2.location=(hx_,hy_,1.98);po2.visible_camera=False
    M['fas']=mat('fas',hx('b39c78'),.9);M['fas2']=mat('fas2',hx('9a6350'),.9);M['fen']=mat('fen',(1,.62,.3),.2,emi=.05);FEN=[x for x in M['fen'].node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0].inputs['Emission Strength'];AUS=[]
    for k_,(xa,mt) in enumerate(((-13,'fas2'),(-2.2,'fas'),(8.6,'fas2'))):
        b=B();b.box(xa,17,-8,xa+10.6,27,7.5,0);b.box(xa-.1,16.7,7.5,xa+10.7,27,7.9,1)
        for j in range(5):
            for i in range(5):
                x=xa+.95+i*2;z=-7+j*3.0;b.box(x-.14,16.9,z-.14,x+1.14,17,z+1.94,1);b.box(x,16.86,z,x+1,16.95,z+1.8,2 if (i*7+j*3+k_)%3 else 3);b.box(x+.47,16.83,z,x+.53,16.87,z+1.8,1);b.box(x,16.83,z+1.2,x+1,16.87,z+1.26,1)
        o=b.ob('haus',[mt,'weiss','dunkel','fen']);AUS.append(o)
    for x,y,rr,s_ in((-1.5,11.5,0,1.25),(3.8,12.5,2,1.15)):o=fertig(ph('tree_small_02'),(x,y,-4.2),rr,s_);AUS.append(o)
    # Licht
    sl=D.lights.new('s','SUN');sl.angle=.012;su=D.objects.new('s',sl);S.collection.objects.link(su);su.rotation_euler=Vector((.52,-1,-.62)).to_track_quat('-Z','Y').to_euler()
    w=D.worlds.new('w');S.world=w;w.use_nodes=True;wt=w.node_tree;e_=wt.nodes.new('ShaderNodeTexEnvironment');e_.image=D.images.load(os.path.abspath('tex/rosendal_park_sunset_puresky.exr'));mp=wt.nodes.new('ShaderNodeMapping');tc=wt.nodes.new('ShaderNodeTexCoord');mp.inputs['Rotation'].default_value=(0,0,math.radians(float(A.get('hrot',60))));wt.links.new(tc.outputs['Generated'],mp.inputs[0]);wt.links.new(mp.outputs[0],e_.inputs[0]);hm=wt.nodes.new('ShaderNodeMix');hm.data_type='RGBA';hm.blend_type='MULTIPLY';hm.inputs[0].default_value=1;wt.links.new(e_.outputs[0],hm.inputs[6]);bgn=wt.nodes['Background'];wt.links.new(hm.outputs[2],bgn.inputs[0]);pa=wt.nodes.new('ShaderNodeBackground');pa.inputs[0].default_value=(.93,.92,.9,1);pa.inputs[1].default_value=2.2;pv=wt.nodes.new('ShaderNodeValue');lw=wt.nodes.new('ShaderNodeLightPath');ml=wt.nodes.new('ShaderNodeMath');ml.operation='MULTIPLY';wt.links.new(lw.outputs['Is Camera Ray'],ml.inputs[0]);wt.links.new(pv.outputs[0],ml.inputs[1]);mw=wt.nodes.new('ShaderNodeMixShader');wt.links.new(ml.outputs[0],mw.inputs[0]);wt.links.new(bgn.outputs[0],mw.inputs[1]);wt.links.new(pa.outputs[0],mw.inputs[2]);wt.links.new(mw.outputs[0],wt.nodes['World Output'].inputs[0])
    def fl(loc,zi,sx,sy,portal=False):
        l=D.lights.new('p','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;o=D.objects.new('p',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(zi)-o.location).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;o.visible_glossy=False;return l
    P1=fl((1.0,T0+.25,1.25),(1.0,0,1.0),1.4,2.2);P2=fl((-.3,2.5,1.6),(4,2.5,1.2),1.6,1.5);FU=fl((2.1,-.02,2.1),(2.4,4.5,1.0),3.4,1.2)
    pl=D.lights.new('b','POINT');pl.shadow_soft_size=.07;pl.color=(1,.66,.36);po=D.objects.new('b',pl);S.collection.objects.link(po);po.location=(1.98,4.62,1.5)
    # ---- Schnitt: (Start, Ort, Blick, Brennweite) je Einstellung, Kamera faehrt innerhalb
    FL=[(224,(2.1,2.989,23.0, 2.1,2.99,0, 0,88)),(232,(2.1,2.95,23.0,2.1,2.99,0,0,88)),(262,(1.2,-4.6,10.5, 2.1,2.6,.3, 0,42)),(284,(2.2,-.5,3.1, 2.35,4.2,.95, 0,24)),(300,(2.45,.38,1.5, 2.3,4.6,1.12, 0,22)),(330,(2.38,.55,1.38, 2.28,4.6,1.12, 0,22))]
    EIN=[  # von, bis, Kamera A, Kamera B, Licht, Sofafarbe, Wandfarbe
     (330,352,(1.15,1.5,1.0,3.05,4.5,.62,0,32),(1.45,1.35,1.05,3.05,4.5,.66,0,32),'tag','b3311f','e9d9cd'),
     (352,367,(3.75,3.35,1.02,2.9,4.62,.56,0,50),(3.25,3.2,.98,2.75,4.62,.58,0,50),'tag','b3311f','e9d9cd'),
     (367,390,(3.85,1.25,1.25,2.3,4.6,.85,0,27),(3.55,1.05,1.3,2.3,4.6,.9,0,27),'tag','1f3f73','c9d2d6'),
     (390,412,(2.3,2.35,.95,.95,3.4,.72,0,40),(2.05,2.1,.9,.95,3.4,.70,0,40),'tag','1f3f73','c9d2d6'),
     (412,472,(2.5,.34,1.42,2.35,4.6,1.06,0,23),(2.35,.62,1.34,2.35,4.6,1.02,0,23),'abend','2c7a55','31483f'),
     (472,640,(2.35,.62,1.34,2.35,4.6,1.02,0,23),(2.1,.36,1.45,2.1,4.6,1.18,0,21),'abend','2c7a55','31483f')]
# ================= Bewegung =================
cam=D.cameras.new('k');co=D.objects.new('k',cam);S.collection.objects.link(co);S.camera=co;cam.sensor_fit='VERTICAL';cam.sensor_height=36;cam.clip_start=.03;cam.clip_end=300;co.rotation_mode='QUATERNION'
exec(q_[q_.index('def kurve('):q_.index('# Ort, Blick')])
def stelle(v,f):
    p=Vector(v[:3]);z=Vector(v[3:6]);r=(z-p).normalized();k=max(0,min(1,(abs(r.z)-.5)/.4));up=(Vector((0,0,1))*(1-k)+Vector((0,1,0))*k).normalized();x=r.cross(up).normalized();y=x.cross(r);m=Matrix((x,y,-r)).transposed().to_4x4()@Matrix.Rotation(math.radians(v[6]),4,'Z');co.location=p;q=m.to_quaternion()
    if hasattr(stelle,'q') and q.dot(stelle.q)<0:q.negate()
    stelle.q=q;co.rotation_quaternion=q;cam.lens=v[7]/1.0;K(co,'location',f);K(co,'rotation_quaternion',f);K(cam,'lens',f)
def setz_studio(f):
    t=f;h=1.9*(1-(t/6)**2) if t<6 else .15*max(0,1-((t-10.5)/4.5)**2) if t<15 else .03*max(0,1-((t-17)/2)**2) if t<19 else 0
    sq=0 if t<6 else math.exp(-(t-6)*.33)*math.cos((t-6)*.95)*.16
    alt.location=(0,0,h);alt.scale=(1+sq*.35,1+sq*.35,1-sq);alt.rotation_euler=(0,math.radians(-7*(1-min(1,t/6))+3.2*math.sin((t-6)*.7)*math.exp(-max(0,t-6)*.28)*(t>6)),math.radians(-16+16*st(t,54,67)));[K(alt,p,f) for p in('location','scale','rotation_euler')]
    for o,l,s,gr in ST_:
        u=feder(t,s,11,.5,1.6);w=ein(t,56,63);o.location=l+Vector((0,0,-(1-u)*gr*2.9-w*3.9));o.rotation_euler=(math.pi/2-(1-min(1,u))*.5,0,0);K(o,'location',f);K(o,'rotation_euler',f)
    v=kurve(t,KAM).copy();sh=math.exp(-(t-6)*.22)*(t>=6)*(t<40);v[2]+=.075*sh*math.sin((t-6)*2.3);v[0]+=.05*sh*math.sin((t-6)*1.9+1);v[6]+=1.3*sh*math.sin((t-6)*1.7);stelle(v,f)
LI=dict(tag=(3.6,(1,.84,.64),.75,(1,.98,.95),50,30,24,0,.02),abend=(0,(1,.5,.3),.07,(.42,.52,1.0),12,7,9,95,9))
def setz_raum(f):
    t=f;g=G.nodes
    if t<330:v=kurve(t,FL);li_='tag';sf='2c7a55';wf='e4ddd0';k0=0
    else:
        E=[e for e in EIN if e[0]<=t<e[1]] or [EIN[-1]];a,b,A_,B_,li_,sf,wf=E[0];u=(t-a)/(b-a);u=1-(1-u)**1.7 if b-a<100 else st(u,0,1)*.999;v=np.array(A_,float)*(1-u)+np.array(B_,float)*u;k0=a
    g['plan'].outputs[0].default_value=0;g['linie'].outputs[0].default_value=0;r_=mix(-2,14,st(t,236,276)**1.0);g['radius'].outputs[0].default_value=r_;K(g['radius'].outputs[0],'default_value',f)
    # Landeschlag der Kamera
    sh=sum(math.exp(-(t-a)*.35)*(0<=t-a<16)*s for a,s in((335,.9),(372,.9),(412,.5),(592,1.3)));v=v.copy();v[2]+=.02*sh*math.sin((t-k0)*2.2);v[6]+=.9*sh*math.sin((t-k0)*1.8+.6);stelle(v,f)
    s=LI[li_];n=st(t,411.5,420) if li_=='abend' else 0
    if li_=='abend':s=tuple(tuple(mix(a,b,n) for a,b in zip(x,y)) if isinstance(x,tuple) else mix(x,y,n) for x,y in zip(LI['tag'],LI['abend']))
    auf=st(t,240,286);sl.energy=s[0]*mix(.55,1,auf);sl.color=s[1];bgn.inputs[1].default_value=s[2];hm.inputs[7].default_value=(*s[3],1);P1.energy=s[4]*auf;P2.energy=s[5]*auf;FU.energy=s[6]*auf;lan=(t>=424)*(1 if t>428 else (.9 if int(t)%2 else .15));roh=0
    weg=ein(t,486,512);pl.energy=s[7]*lan*(t<497);e_i=[x for x in M['glut'].node_tree.nodes if x.type=='BSDF_PRINCIPLED'][0].inputs['Emission Strength'];e_i.default_value=.02+s[8]*lan*(t<497)
    # nach dem Leerraeumen kaltes Tageslicht
    z=st(t,500,520)
    if z>0:sl.energy=mix(sl.energy,2.2,z);sl.color=tuple(mix(a,b,z) for a,b in zip(s[1],(1,.93,.86)));bgn.inputs[1].default_value=mix(s[2],1.0,z);hm.inputs[7].default_value=(*[mix(a,1,z) for a in s[3]],1);P1.energy=mix(P1.energy,80,z);P2.energy=mix(P2.energy,24,z);FU.energy=mix(FU.energy,12,z)
    for o,p in((sl,'energy'),(sl,'color'),(bgn.inputs[1],'default_value'),(hm.inputs[7],'default_value'),(P1,'energy'),(P2,'energy'),(FU,'energy'),(pl,'energy'),(e_i,'default_value')):K(o,p,f)
    ROH.outputs[0].default_value=mix(-.2,9,st(t,490,516));K(ROH.outputs[0],'default_value',f);WF['roh'].outputs[0].default_value=st(t,498,512);K(WF['roh'].outputs[0],'default_value',f)
    for c in TON['sofa']:c.default_value=(*LIN2(sf),1);K(c,'default_value',f)
    WF['farbe'].outputs[0].default_value=(*LIN2('e4ddd0' if t<330 else wf),1);WF['rolle'].outputs[0].default_value=-9;WF['farbe2'].outputs[0].default_value=(1,1,1,1)
    fu_=FU.energy
    if t<330:FU.energy=mix(9,24,st(t,300,330))*auf;K(FU,'energy',f)
    for n_ in('farbe','rolle','farbe2'):K(WF[n_].outputs[0],'default_value',f)
    for o in W:
        if o['vorn']:o.scale.z=max(.002,feder(t,229+o['d']*1.5,14)*(1-st(t,244,256)) if t<330 else 1);o.hide_render=256<=t<300
        else:o.scale.z=max(.002,feder(t,229+o['d']*1.5,14))
        K(o,'scale',f);K(o,'hide_render',f)
    for o in FE+[HK,LE,GEL]:o.scale.z=max(.002,feder(t,236,14));K(o,'scale',f)
    pv.outputs[0].default_value=1-st(t,270,292);K(pv.outputs[0],'default_value',f)
    for o in AUS:o.hide_render=t<262;K(o,'hide_render',f);o.scale=o.scale
    pl2.energy=s[7]*1.5*lan*(t<497);K(pl2,'energy',f);FEN.default_value=.05+(2.2*n*(1-st(t,500,520)));K(FEN,'default_value',f)
    DE.location.z=4*(1-aus(t,284,298));DE.hide_render=t<284;K(DE,'location',f);K(DE,'hide_render',f)
    i_=0
    for n_,(e,l,r,land) in MO.items():
        i_+=1;e.hide_render=False;da=1
        if n_=='sofa':
            h=0;d=0;sq=0
            for a in(330,367):
                if a-1<=t<a+22:x=t-a;h=.55*max(0,1-(x/5)**2) if x<5 else .06*max(0,1-((x-8)/3)**2);sq=0 if x<5 else math.exp(-(x-5)*.4)*math.cos((x-5)*1.0)*.11
        elif n_=='sessel' and 388<=t<416:h=0;sq=0;d=math.radians(430)*(1-aus(t,388,410))
        elif n_=='teppich':h=0;d=0;sq=0;da=t>=land-4
        else:
            d=0;x=t-land;h=(2.4+.3*(i_%3))*(1-min(1,max(0,(x+9)/9)))**1 if x<0 else 0;h=(2.4)*(1-max(0,(x+9)/9)**2) if -9<x<0 else h;sq=0 if x<0 else math.exp(-x*.4)*math.cos(x)*.13;da=x>-9
            if n_ in('bild','vorhang'):h=0;sq=0;da=1;
        zu=0
        if n_=='sofa' and t>=583:x=t-592;h=3.0*max(0,1-((x+9)/9)**2) if x<0 else .09*max(0,1-((x-3)/3)**2);sq=0 if x<0 else math.exp(-x*.35)*math.cos(x)*.13;zu=1
        sk=1 if n_ not in('bild','vorhang') else max(.002,feder(t,land-6,12))
        ab=484+i_*1.7;w=0 if zu else ein(t,ab,ab+16);rch=Vector((1.0,T0+6,1.7))-l  # alles saugt es zur Balkontuer hinaus
        hz=Vector((0,0,.5))*math.sin(min(1,w)*math.pi)
        e.location=l+Vector((0,0,h))+rch*w+hz;e.rotation_euler=(w*3.1*(i_%2*2-1),w*2.2,r+d+w*4);sc=1-.55*w;e.scale=((1+sq*.3)*sc*(sk if n_=='bild' else max(.002,aus(t,246,258)) if n_=='teppich' else 1),(1+sq*.3)*sc,(1-sq)*sc*sk);[K(e,p,f) for p in('location','rotation_euler','scale')]
        vis=da and w<1 and not(n_=='kissen' and 352<=t<367)
        for q in e['ob']:
            o=D.objects[q];o.hide_render=not vis;K(o,'hide_render',f)
r=S.render;c=S.cycles;r.engine='CYCLES';c.device='CPU';c.samples=int(A.get('spp',24));c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=6;c.diffuse_bounces=3;c.glossy_bounces=2;c.transparent_max_bounces=8;c.transmission_bounces=2;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=3;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
r.use_persistent_data=True;r.resolution_x=1080;r.resolution_y=1920;r.resolution_percentage=int(A.get('proz',75));r.use_motion_blur=True;r.motion_blur_shutter=.5;r.fps=30;r.threads_mode='FIXED';r.threads=int(A.get('thr',4));S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=float(A.get('ev',0));r.image_settings.file_format='JPEG';r.image_settings.quality=97

if teil=='sprite':
    bpy.ops.object.select_all(action='DESELECT');r.film_transparent=True;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';cam.type='ORTHO';cam.sensor_fit='AUTO';cam.ortho_scale=3.0;co.location=(0,0,6);co.rotation_quaternion=(1,0,0,0);r.resolution_x=r.resolution_y=1500;r.resolution_percentage=100;r.use_motion_blur=False
    w=D.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.7
    l=D.lights.new('l','AREA');l.energy=420;l.size=1.5;o=D.objects.new('l',l);S.collection.objects.link(o);o.location=(-2.4,2.6,4);o.rotation_euler=(Vector((0,0,.4))-o.location).to_track_quat('-Z','Y').to_euler()
    for nm,an,ab_ in(('alt',alt,neu2),('neu',neu2,alt)):
        for n in an['ob']:D.objects[n].hide_render=False
        for n in ab_['ob']:D.objects[n].hide_render=True
        r.filepath=f'{SO}/{nm}.png';bpy.ops.render.render(write_still=True)
    sys.exit()
F=list(eval(A['f']));os.makedirs(f"{SO}/{A['out']}",exist_ok=True);setz=setz_studio if teil=='studio' else setz_raum
if teil=='studio':
    for n in neu2['ob']:D.objects[n].hide_render=True
else:
    for n in alt['ob']:D.objects[n].hide_render=True
for f in sorted({g for x in F for g in(x-1,x,x+1)}):setz(f)
def konst(ad):
    for la_ in ad.layers:
        for s_ in la_.strips:
            for cb in s_.channelbags:
                for fc in cb.fcurves:
                    for kp in fc.keyframe_points:kp.interpolation='LINEAR'
for a_ in D.actions:konst(a_)
# Schnitte: keine Bewegungsunschaerfe ueber den Schnitt hinweg
CUT={330,352,367,390,412}
for f in F:
    p=f"{SO}/{A['out']}/{f:04d}.jpg"
    if os.path.exists(p) and os.path.getsize(p):continue
    t=time.time();S.frame_set(int(f));r.use_motion_blur=not(f in CUT or f+1 in CUT);r.filepath=p;bpy.ops.render.render(write_still=True);print('BILD',f,round(time.time()-t,1),flush=True)
