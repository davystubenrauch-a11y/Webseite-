# STUDIO_TMP=stu python3 mac5.py <start> <schritt> <ziel> <proz> <strahlen> : Studiolicht (A) und Bildschirmlicht (S) getrennt, dazu Tiefe
import sys,os,math,json,time
sys.path.insert(0,'/home/user/Webseite-/marketing/foav-video/studio')
import bpy,geraete as G,studio as S,numpy as np,cv2,OpenEXR
from mathutils import Matrix,Vector
a,b,ziel,pr,n=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],int(sys.argv[4]),int(sys.argv[5]);nur=[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 else None
K=json.load(open('keys.json'));os.makedirs(ziel,exist_ok=True)
s=S.grund();c=s.cycles;c.adaptive_threshold=.025;s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('T','4'));s.view_settings.view_transform='Standard'
z=np.zeros((8,96,3),np.float32);x=np.linspace(0,1,96);z[...,2]=np.clip(1-2*x,0,1);z[...,1]=1-abs(2*x-1);z[...,0]=np.clip(2*x-1,0,1)
cv2.imwrite('zonen.png',(np.where(z<=.0031308,z*12.92,1.055*z**(1/2.4)-.055)*255).round().astype(np.uint8));cv2.imwrite('schwarz.png',z[:2,:2]*0)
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
def tiefe(M,w,hh):
    bpy.context.view_layer.update();X=D0@d.matrix_world.inverted();X3=X.to_3x3();o=M.translation;o2=X@o;t=TF;R,U,F=[M.to_3x3().col[i] for i in range(3)];Z=np.zeros((hh,w),np.float32);I=np.zeros((hh,w),np.uint8)
    for y in range(hh):
        a=U*((1-2*(y+.5)/hh)*t)-F
        for x in range(w):
            q=a+R*(((2*(x+.5)/w)-1)*t*w/hh);r=q.length;b=1e9;e=0
            z=BU.ray_cast(o,q)[3]
            if z:b=z
            z=BD.ray_cast(o2,X3@q)[3]
            if z and z<b:b=z
            if b>1e8:
                z=BH.ray_cast(o,q)[3];e=1;b=z or 60*r
            Z[y,x]=b/r;I[y,x]=e
    return Z,I
def rechne(p,samp,proz):
    c.samples=samp;s.render.resolution_percentage=proz;s.render.filepath=p;bpy.ops.render.render(write_still=True)
    E=OpenEXR.File(p,separate_channels=True).channels();g=lambda e:next(E[q].pixels for q in E if q.endswith(e))
    if 0 and os.environ.get('CH'):print('KANAL',{q:E[q].pixels.shape for q in E})
    o=np.dstack([g('Combined.B'),g('Combined.G'),g('Combined.R')]).astype(np.float32)
    os.remove(p);return o
for e in (K[a::b] if nur is None else [q for q in K if q["f"] in nur]):
    f=e['f'];t=f'{ziel}/{f:04d}';pz=pr if not(f<162 or 366<f<494 or f>1128) else int(pr*.55)
    if os.path.exists(t+'t.png'):continue
    t0=time.time();R,U,F=map(Vector,(e['R'],e['U'],e['F']));M=Matrix((R,U,-F)).transposed().to_4x4();M.translation=Vector(e['P']);k.matrix_world=M
    d.rotation_euler.x=math.pi-math.radians(e['w'])
    for o in LI:o.hide_render=False
    G.zeige('LaptopSchirm',os.path.abspath('schwarz.png'));A=rechne(f'{ziel}/tmp{a}.exr',n,pz);T1=time.time();Z,I=tiefe(M,540,960);T2=time.time()
    for o in LI:o.hide_render=True
    G.zeige('LaptopSchirm',os.path.abspath('zonen.png'));L=rechne(f'{ziel}/tmp{a}.exr',max(8,n),max(20,int(pr*.45)) if f<1129 else 60)
    cv2.imwrite(t+'a.jpg',srgb(A),[cv2.IMWRITE_JPEG_QUALITY,96]);cv2.imwrite(t+'s.jpg',srgb(L*4),[cv2.IMWRITE_JPEG_QUALITY,95])
    q=(np.clip(Z,0,60)/60*65535).astype(np.uint16);cv2.imwrite(t+'t.png',np.dstack([I*255,(q&255).astype(np.uint8),(q>>8).astype(np.uint8)]),[cv2.IMWRITE_PNG_COMPRESSION,4]);print('ZEIT',f,round(time.time()-t0,1),'davon A',round(T1-t0,1),'Tiefe',round(T2-t0,1),flush=True)
