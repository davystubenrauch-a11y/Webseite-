import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/395870897372/scratchpad/';V=S+'foto9/v/raum/%04d.jpg';F=S+'nfc10/geist-bold.ttf'
def mittel(a,b):return np.mean([cv2.imread(V%i).astype(np.float32) for i in range(a,b+1)],0)
LEER=mittel(1,4);VOLL=mittel(180,191);SOFA=mittel(117,118);TEP=mittel(75,77)
W,H=1080,1920
def mat(k):
    cx,cy,z=k;return np.float32([[z,0,W/2-cx*z],[0,z,H/2-cy*z]])
def kam(a,k):
    o=cv2.warpAffine(a,mat(k),(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    if k[2]>1.15 and o.ndim==3:o=o+.55*(o-cv2.GaussianBlur(o,(0,0),1.6*k[2]**.5))
    return np.clip(o,0,255)
def text(z,g,y,x=None,farbe=(24,22,20),sp=-.045,bg=None,deck=.97):
    f=ImageFont.truetype(F,g);im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im);b=sum(f.getlength(c)+g*sp for c in z)-g*sp;X=(W-b)/2 if x is None else x
    for c in z:d.text((X,y),c,255,font=f);X+=f.getlength(c)+g*sp
    m=np.asarray(im).astype(np.float32)[...,None]/255*deck;return bg*(1-m)+np.array(farbe,np.float32)[::-1]*m
def drauf(bg,p):
    a=cv2.imread(p,-1).astype(np.float32);h,w=a.shape[:2];a[...,:3]*=a[...,3:]/255;zw,zh=round(W*1.08),round(H*1.08);a=cv2.resize(a,(zw,zh),interpolation=cv2.INTER_LANCZOS4);a=a[(zh-H)//2:(zh-H)//2+H,(zw-W)//2:(zw-W)//2+W];al=np.clip(a[...,3:]/255,0,1);return bg*(1-al)+np.clip(a[...,:3],0,255)
def ende(o,gr=1.6,vig=.10):
    y,x=np.mgrid[0:H,0:W].astype(np.float32);v=1-vig*(((x/W-.5)*1.5)**2+((y/H-.5)*1.25)**2);o=o*v[...,None];return np.clip(o+np.random.default_rng(3).normal(0,gr,(H,W,1)),0,255).astype(np.uint8)

def boden(b,cx,cy,rx,ry,st):
    y,x=np.mgrid[0:H,0:W].astype(np.float32);d=np.exp(-1.6*(((x-cx)/rx)**2+((y-cy)/ry)**2));return b*(1-st*d)[...,None]
