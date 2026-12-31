# EXR -> PNG: frei gewaehlte Tonwertkurve, Plan bleibt rein weiss
import sys,os,glob,numpy as np
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2
import OpenEXR
def lies(p):
    c=OpenEXR.File(p).channels(); return (c['RGB'].pixels if 'RGB' in c else np.stack([c[k].pixels for k in 'RGB'],2))[:,:,::-1].astype('f')
def film(x): # weiche Schulter
    a,b,c,d,e=2.51,.03,2.43,.59,.14; x=x*.72; return np.clip((x*(a*x+b))/(x*(c*x+d)+e),0,1)
def st(t,a,b): t=max(0,min(1,(t-a)/(b-a))); return t*t*(3-2*t)
def bild(p,f,fps=30):
    i=np.maximum(lies(p),0); n=st(f/fps,1.8,3.8)
    a=np.clip(i,0,1)**(1/2.2)
    if n>0:
        h,w=i.shape[:2]; g=np.minimum(np.maximum(i-1.1,0),6); k=sum(cv2.GaussianBlur(g,(0,0),w*s) for s in(.008,.03,.09))*.10; q=film((i+k)*1.18)**(1/2.2); q=q+(q-q.mean(2,keepdims=True))*.06; a=a*(1-n)+np.clip(q,0,1)*n
    return (np.clip(a+np.random.default_rng(f).normal(0,.004,a.shape[:2])[:,:,None]*(n),0,1)*255+.5).astype('uint8')
if __name__=='__main__':
    for p in sorted(glob.glob(sys.argv[1]+'/*.exr')):
        z=p[:-3]+'png'
        if not os.path.exists(z): cv2.imwrite(z,bild(p,int(os.path.basename(p)[:4])))
