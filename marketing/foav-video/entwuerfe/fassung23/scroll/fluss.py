# python3 fluss.py <seite> [a-b ...] : fuellt stehende Zwischenbilder (Quelle hat weniger Bilder als der Film) ueber optischen Fluss; a-b = Sprung neu ueberbruecken
import sys,cv2,numpy as np,glob,shutil,os
from concurrent.futures import ThreadPoolExecutor as E
n=sys.argv[1];F=sorted(glob.glob(f'seite/{n}/*.jpg'));N=[int(f[-8:-4]) for f in F]
os.makedirs(f'alt/{n}_roh',exist_ok=True)
cv2.setNumThreads(1)
S=list(E(4).map(lambda f:cv2.imread(f,cv2.IMREAD_REDUCED_GRAYSCALE_4).astype('f4'),F));d=np.array([9]+[np.abs(a-b).mean() for a,b in zip(S,S[1:])])
J=[]
i=0
while i<len(F):
    j=i+1
    while j<len(F) and d[j]<.06:j+=1
    if 1<j-i<=5 and j<len(F) and d[j]>.3:J.append((N[i],N[j]))
    i=j
for a in sys.argv[2:]:
    x,y=map(int,a.split('-'));J=[q for q in J if q[1]<=x or q[0]>=y]+[(x,y)]
def mach(q):
    a,b=q;A,B=(cv2.imread(f'seite/{n}/{k:04d}.jpg') for k in q);h,w=A.shape[:2];g=[cv2.cvtColor(cv2.resize(x,(w//2,h//2),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY) for x in(A,B)]
    D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);ab=D.calc(g[0],g[1],None);ba=D.calc(g[1],g[0],None);u=lambda f:cv2.resize(f,(w,h))*2;ab,ba=u(ab),u(ba)
    X,Y=np.meshgrid(np.arange(w,dtype='f4'),np.arange(h,dtype='f4'));o=[]
    for k in range(a+1,b):
        t=(k-a)/(b-a);P=cv2.remap(A,X-ab[...,0]*t,Y-ab[...,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);Q=cv2.remap(B,X-ba[...,0]*(1-t),Y-ba[...,1]*(1-t),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);o.append((k,cv2.addWeighted(P,1-t,Q,t,0)))
    return o
with E(3) as p:
    for o in p.map(mach,J):
        for k,I in o:
            f=f'seite/{n}/{k:04d}.jpg';r=f'alt/{n}_roh/{k:04d}.jpg'
            if not os.path.exists(r):shutil.move(f,r)
            cv2.imwrite(f,I,[cv2.IMWRITE_JPEG_QUALITY,94])
print(n,len(J),'Luecken',J[:60])
