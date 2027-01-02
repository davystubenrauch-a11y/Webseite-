# python3 schicht.py <start> <schritt> <ordner> : trennt Geraet und Hintergrund in zwei Ebenen mit glatter Kante
# STUDIO_TMP=stu python3 mac5.py <start> <schritt> <ziel> <proz> <strahlen> : Studiolicht (A) und Bildschirmlicht (S) getrennt, dazu Tiefe
import sys,os,math,json,time
sys.path.insert(0,'/home/user/Webseite-/marketing/foav-video/studio')
import bpy,geraete as G,studio as S,numpy as np,cv2,OpenEXR
from mathutils import Matrix,Vector
a,b,ziel=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];nur=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else None
K=json.load(open('keys.json'));os.makedirs(ziel,exist_ok=True)
s=S.grund();c=s.cycles;c.adaptive_threshold=.025;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('T','4'));s.view_settings.view_transform='Standard'
z=np.zeros((8,96,3),np.float32);x=np.linspace(0,1,96);z[...,2]=np.clip(1-2*x,0,1);z[...,1]=1-abs(2*x-1);z[...,0]=np.clip(2*x-1,0,1)
cv2.imwrite(f'zz{a}.png',(np.where(z<=.0031308,z*12.92,1.055*z**(1/2.4)-.055)*255).round().astype(np.uint8));cv2.imwrite(f'zs{a}.png',z[:2,:2]*0)
h=S.hohlkehle((.5,.5,.5,1),.5,7.,.12);h.pass_index=1
l,d=G.laptop('stu/geist.ttf',1.)
S.softbox((-.6,3.,6.5),(0,.2,0),8,3.5,9);S.softbox((-6.5,-2,3.2),(0,0,.5),1.6,5,7);S.softbox((6.5,1.5,2.6),(0,0,.5),1.,5,9);S.softbox((0,-6.5,5),(0,-.6,.1),6,2,1.6)
S.farblicht((-3.5,4,6),(-2.4,11,4.6),'#ffffff',3600);S.farblicht((3.5,4,6),(2.6,11,3.4),'#ffffff',2600)
LI=[o for o in bpy.data.objects if o.name.startswith(('Softbox','Farbe'))]
OS=1.11;TF=math.tan(math.radians(16.5))*OS;k=S.kamera((0,-9,4),(0,0,1),math.degrees(2*math.atan(TF)),0);s.render.resolution_x=1200;s.render.resolution_y=2134;v=s.view_layers[0];v.use_pass_z=True;v.use_pass_object_index=True
im=s.render.image_settings
try:im.media_type='MULTI_LAYER_IMAGE'
except Exception:pass
im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16'
srgb=lambda x:(np.where(x<=.0031308,x*12.92,1.055*np.clip(x,1e-6,None)**(1/2.4)-.055).clip(0,1)*255).round().astype(np.uint8)
from mathutils.bvhtree import BVHTree
def baum(L):
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();V=[];F=[]
    for o in L:
        m=o.evaluated_get(dg).to_mesh();n=len(V);V+=[o.matrix_world@v.co for v in m.vertices];F+=[[n+i for i in q.vertices] for q in m.polygons]
    return BVHTree.FromPolygons(V,F)
d.rotation_euler.x=math.pi-math.radians(107);DK=[o for o in d.children];UN=[o for o in l.children if o.type=='MESH'];BH,BU,BD=baum([h]),baum(UN),baum(DK);D0=d.matrix_world.copy()

from scipy.ndimage import distance_transform_edt as edt,binary_dilation as dil,binary_erosion as ero
def naechst(I,gut):
    j=edt(~gut,return_distances=False,return_indices=True);return I[j[0],j[1]]
def fuell(I,gut):  # Hintergrund hinter dem Geraet weich auffuellen
    I=I.astype(np.float32);g=gut.astype(np.float32);L=[(I*g[...,None],g)]
    while min(L[-1][0].shape[:2])>4:
        a_,b_=L[-1];L.append((cv2.resize(a_,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.resize(b_,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)))
    o=L[-1][0]/np.maximum(L[-1][1],1e-4)[...,None]
    for a_,b_ in L[-2::-1]:
        o=cv2.resize(o,(a_.shape[1],a_.shape[0]),interpolation=cv2.INTER_LINEAR);w=np.clip(b_,0,1)[...,None];o=a_+o*(1-w)
    return o
for e in (K[a::b] if nur is None else [q for q in K if q['f'] in nur]):
    f=e['f'];t=f'{ziel}/{f:04d}'
    if os.path.exists(t+'b.png') or not os.path.exists(t+'t.png'):continue
    t0=time.time();R,U,F=map(Vector,(e['R'],e['U'],e['F']));o=Vector(e['P']);d.rotation_euler.x=math.pi-math.radians(e['w']);bpy.context.view_layer.update()
    X=D0@d.matrix_world.inverted();X3=X.to_3x3();o2=X@o;U2,F2,R2=X3@U*TF,X3@F,X3@R*TF;U1,R1=U*TF,R*TF
    A=cv2.imread(t+'a.jpg');S_=cv2.imread(t+'s.jpg');T=cv2.imread(t+'t.png');hg=T[...,0]>127;h_,w_=A.shape[:2]
    def treff(x,y):
        sx=(2*x/w_-1)*w_/h_;sy=1-2*y/h_
        return BU.ray_cast(o,F+R1*sx+U1*sy)[3] is not None or BD.ray_cast(o2,F2+R2*sx+U2*sy)[3] is not None
    gross=cv2.resize((~hg).astype(np.uint8)*255,(w_,h_),interpolation=cv2.INTER_NEAREST);r=max(2,round(w_/540)+1);rand=dil(gross>0,iterations=r)&~ero(gross>0,iterations=r,border_value=1);al=(gross>0).astype(np.float32)
    for y,x in np.argwhere(rand):al[y,x]=sum(treff(x+p,y+q) for p,q in((.125,.375),(.375,.875),(.625,.125),(.875,.625)))/4
    innen=ero(al>.99,iterations=2,border_value=1);aussen=~dil(al>.01,iterations=max(2,w_//400))
    if not innen.any():innen=al>.5
    V=naechst(A,innen)if innen.any() else A;cv2.imwrite(t+'v.png',np.dstack([V,(al*255).round().astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,3])
    k2=lambda m,s2:cv2.resize(m.astype(np.uint8),(s2.shape[1],s2.shape[0]),interpolation=cv2.INTER_NEAREST)>0
    HA=cv2.resize(A,(w_//2,h_//2),interpolation=cv2.INTER_AREA);ga=~dil(cv2.resize(al,(w_//2,h_//2),interpolation=cv2.INTER_AREA)>.004,iterations=2);gs=~dil(cv2.resize(al,(S_.shape[1],S_.shape[0]),interpolation=cv2.INTER_AREA)>.004,iterations=3)
    cv2.imwrite(t+'h.jpg',np.clip(fuell(HA,ga),0,255) if ga.any() else HA,[cv2.IMWRITE_JPEG_QUALITY,96]);cv2.imwrite(t+'w.jpg',np.clip(fuell(S_,gs),0,255) if gs.any() else S_,[cv2.IMWRITE_JPEG_QUALITY,95])
    gi=ero(k2(al>.99,S_),iterations=1,border_value=1);cv2.imwrite(t+'u.jpg',naechst(S_,gi) if gi.any() else S_,[cv2.IMWRITE_JPEG_QUALITY,95])
    vo=ero(~hg,iterations=1,border_value=1);cv2.imwrite(t+'d.png',naechst(T,vo) if vo.any() else T)
    B=np.zeros((240,135),np.float32)
    for y in range(240):
        for x in range(135):
            q=F+R1*((2*(x+.5)/135-1)*135/240)+U1*(1-2*(y+.5)/240);z_=BH.ray_cast(o,q)[3];B[y,x]=(z_ or 60*q.length)/q.length
    q=(np.clip(B,0,60)/60*65535).astype(np.uint16);cv2.imwrite(t+'b.png',np.dstack([q*0,q&255,q>>8]).astype(np.uint8));print('EBENE',f,round(time.time()-t0,1),int(rand.sum()),flush=True)
