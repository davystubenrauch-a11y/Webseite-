# Wie viel bewegt sich je Bild? findet Doppelbilder und Haltephasen
import subprocess,sys,numpy as np
f=sys.argv[1];w,h=270,480
p=subprocess.run(['ffmpeg','-v','error','-threads','2','-i',f,'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(p,np.uint8).reshape(-1,h,w).astype(np.int16)
d=np.abs(np.diff(a,axis=0)); m=d.mean((1,2)); 
print(f.split('/')[-1],len(a),'fast gleich (<.05):',int((m<.05).sum()),'langsam (<.4):',int((m<.4).sum()))
# Takt: abwechselnd Bewegung / Stillstand = Ruckeln
r=[i for i in range(1,len(m)-1) if m[i]<.45*min(m[i-1],m[i+1]) and min(m[i-1],m[i+1])>.5]
print(' Aussetzer bei',[round(i/60,2) for i in r][:60],len(r))
L=[];s=None
for i,x in enumerate(np.append(m,9)):
    if x<.4 and s is None:s=i
    if x>=.4 and s is not None:
        if i-s>20:L.append((round(s/60,1),round(i/60,1)))
        s=None
print(' steht fast:',L)
