# EXR -> JPG in voller Groesse; Zwischenbilder per Bewegungsschaetzung. aussen: 7 Stuetzen -> 130 Bilder, bild: 30 fps -> 60 fps
import sys,os,glob,cv2,numpy as np,subprocess
sys.path.insert(0,'.'); import ton
def gross(a): return a if a.shape[1]==1080 else cv2.resize(a,(1080,1920),interpolation=cv2.INTER_LANCZOS4)
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def fluss(a,b):
    k=.5; g=[cv2.cvtColor(cv2.resize(x,None,fx=k,fy=k),cv2.COLOR_BGR2GRAY) for x in(a,b)]; r=lambda f:cv2.resize(f,(1080,1920))/k; return r(dis.calc(*g,None)),r(dis.calc(*g[::-1],None))
Y,X=np.mgrid[0:1920,0:1080].astype('f')
def zw(a,b,F,t):
    f,g=F; w=lambda im,fl,s:cv2.remap(im,X+fl[...,0]*s,Y+fl[...,1]*s,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype('f')
    return np.clip(w(a,g,t)*(1-t)+w(b,f,1-t)*t,0,255).astype('uint8')
def mach(q,ziel,n0,skal,von,bis,fps=30,start=0):
    P=sorted(glob.glob(q+'/*.exr')); N=[int(os.path.basename(p)[:4]) for p in P]; os.makedirs(ziel,exist_ok=True); L=lambda i:gross(ton.bild(P[i],N[i]))
    alt=-1; A=B=F=None
    for z in range(von,bis):
        t=n0+z*skal; i=max(0,min(len(N)-1,sum(n<=t+1e-6 for n in N)-1)); u=0 if i==len(N)-1 or t<N[0] else (t-N[i])/(N[i+1]-N[i]); p=f'{ziel}/{z:04d}.jpg'
        if i!=alt: A=L(i); B=None; alt=i
        if u>0 and B is None: B=L(i+1); F=fluss(A,B)
        cv2.imwrite(p,A if u==0 else zw(A,B,F,u),[cv2.IMWRITE_JPEG_QUALITY,96])
if __name__=='__main__': a=sys.argv; mach(a[1],a[2],float(a[3]),float(a[4]),int(a[5]),int(a[6]))
