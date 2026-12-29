# Schlussbild: Foto nach oben um die Wand verlaengern, Tiefe schaetzen, langsame echte Kamerabewegung
import os,sys; os.environ['HF_HUB_DISABLE_XET']='1'; os.environ.setdefault('HF_HUB_OFFLINE','1')
import cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor
W,H=1161,2200; s=.86*1350/3600   # Platte etwas groesser als das Bild
def platte():
    im=cv2.imread('paar.jpg'); im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); h,w=im.shape[:2]; x0=0; im=im[:,x0:x0+W]; 
    if im.shape[1]<W: im=cv2.copyMakeBorder(im,0,0,0,W-im.shape[1],cv2.BORDER_REPLICATE)
    unten=190; oben=H-unten-h; A=np.zeros((H,W,3),'float32'); A[oben:oben+h]=im
    zeile=cv2.GaussianBlur(im[:10].mean(0,keepdims=True).astype('float32'),(0,0),3)
    glatt=cv2.GaussianBlur(im[:24].mean(0,keepdims=True).astype('float32'),(0,0),45); kx=int(np.argmin((zeile-cv2.GaussianBlur(zeile,(0,0),14)).mean(2)[0][150:-150]))+150; fenster_=np.exp(-((np.arange(im.shape[1])-kx)/11.)**4)[None,:,None]; kabel=np.minimum(zeile-cv2.GaussianBlur(zeile,(0,0),14),0)*fenster_; print('Kabel bei',kx)
    weich=cv2.GaussianBlur(im[:60].astype('float32'),(0,0),60).mean(0,keepdims=True)
    for y in range(oben):
        t=(oben-y)/oben; q=min(1,(oben-y)/120); z=zeile*(1-q)+(glatt+kabel)*q; A[y]=z*(1-.42*t)
    b=cv2.GaussianBlur(im[-40:].astype('float32'),(0,0),25).mean(0,keepdims=True)
    for y in range(unten): A[oben+h+y]=b*(1-.6*y/unten)
    # Naht unten weich
    k=cv2.GaussianBlur(A,(0,0),22); m=np.zeros((H,1,1),'float32'); m[oben+h-70:oben+h]=np.linspace(0,1,70)[:,None,None]; m[oben+h:]=1; A=A*(1-m)+k*m
    A+=np.random.default_rng(1).normal(0,1.6,A.shape[:2]+(1,)); return A.clip(0,255).astype('uint8'),im,oben
def tiefe(im,oben):
    import torch; from PIL import Image; from transformers import AutoImageProcessor,AutoModelForDepthEstimation as M
    n='depth-anything/Depth-Anything-V2-Small-hf'; p=AutoImageProcessor.from_pretrained(n); m=M.from_pretrained(n).eval(); i=p(images=Image.fromarray(im[:,:,::-1]),return_tensors='pt')
    with torch.no_grad(): d=m(**i).predicted_depth[0].numpy()
    d=cv2.resize(d,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC); d=((d-d.min())/(d.max()-d.min())).astype('float32'); D=np.zeros((H,W),'float32'); D[oben:oben+len(d)]=d; D[:oben]=cv2.GaussianBlur(d[:6].mean(0,keepdims=True),(0,0),9); D[oben+len(d):]=d[-1]
    return cv2.GaussianBlur(cv2.dilate(D,np.ones((9,9))),(0,0),7)
if len(sys.argv)<2 or not os.path.exists('platte.npy'):
    A,im,o=platte(); np.save('platte.npy',A); np.save('ptiefe.npy',tiefe(im,o)); cv2.imwrite('platte.jpg',A)
A=np.load('platte.npy'); D=np.load('ptiefe.npy'); os.makedirs('pf',exist_ok=True)
Yg,Xg=np.mgrid[0:1920,0:1080].astype('float32')
def bild(k):
    t=k/160; z=1.0+.05*(1-(1-t)**2); cx,cy=W/2,H-1920/2-(H-1920)*.35
    X=(Xg-540)/z; Y=(Yg-960)/z; d=cv2.remap(D,X+cx,Y+cy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    v=(t-.5); X2=X*(1-.05*t*d)+v*34*(d-.35)+cx; Y2=Y*(1-.05*t*d)+cy
    cv2.imwrite(f'pf/{k:03d}.jpg',cv2.remap(A,X2,Y2,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE),[1,96])
if __name__=='__main__':
    with ProcessPoolExecutor(2) as p: list(p.map(bild,range(161)))
