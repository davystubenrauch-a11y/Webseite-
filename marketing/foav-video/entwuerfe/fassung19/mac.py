# STUDIO_TMP=stu python3 mac.py <schirm.png> <ziel.png> <farbe> [strahlen] [groesse %] : MacBook im Studio, Hochformat
import sys,os,math
sys.path.insert(0,'/home/user/Webseite-/marketing/foav-video/studio')
import bpy,geraete as G,studio as S
sch,ziel,farbe=sys.argv[1:4];n=int(sys.argv[4]) if len(sys.argv)>4 else 24
s=S.grund();s.cycles.samples=n;s.cycles.adaptive_threshold=.02;s.render.resolution_percentage=int(sys.argv[5]) if len(sys.argv)>5 else 50
s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('T','3'))
s.view_settings.view_transform='Standard'
S.hohlkehle(tuple(v*.5+.006 for v in G.lin(farbe)[:3])+(1,),.6,7.,0)
l,d=G.laptop('stu/geist.ttf',1.);G.zeige('LaptopSchirm',os.path.abspath(sch))
l.rotation_euler.z=math.radians(float(os.environ.get('Z','-9')));d.rotation_euler.x=math.pi-math.radians(107)
S.softbox((-.6,3.,6.5),(0,.2,0),8,3.5,9);S.softbox((-6.5,-2,3.2),(0,0,.5),1.6,5,7);S.softbox((6.5,1.5,2.6),(0,0,.5),1.,5,9);S.softbox((0,-6.5,5),(0,-.6,.1),6,2,1.6)
S.farblicht((-3.5,4,6),(-2.4,11,4.6),'#ffffff',3600);S.farblicht((3.5,4,6),(2.6,11,3.4),'#ffffff',2600)
S.kamera((0,-9.6,5.1),(0,.35,float(os.environ.get('KZ','.62'))),float(os.environ.get('W','31')),0)
s.render.filepath=ziel;bpy.ops.render.render(write_still=True)
