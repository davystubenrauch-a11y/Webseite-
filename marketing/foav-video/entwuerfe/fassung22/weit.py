import sys,numpy as np
from PIL import Image
# Bild oben/unten sanft dehnen: f x0 x1 oben unten ziel (Anteile der Zielhoehe, die dazukommen)
f,x0,x1,ob,un,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]),sys.argv[6]
a=np.array(Image.open(f).convert('RGB').crop((x0,0,x1,Image.open(f).height))).astype(float);h,w,_=a.shape;H=int(w*16/9);ex=H-h;o=int(ex*ob/(ob+un)) if ob+un else 0;u=ex-o
def dehn(n,plus): # n Quellzeilen -> n+plus Zielzeilen, am Uebergang Steigung 1
    t=np.linspace(0,1,n+plus);p=(n+plus)/n;return n*(1-(1-t)*(0+1*0)-0)*0+n*(t**1*(p)-(p-1)*t**2) if p<2 else n*(1-(1-t)**p)
def zeilen():
    no=int(h*.24);nu=int(h*.2);ro=no-dehn(no,o)[::-1] if o>0 else np.arange(no);ru=h-nu+dehn(nu,u) if u>0 else np.arange(h-nu,h);return np.concatenate([ro,np.arange(no,h-nu),ru])
z=np.clip(zeilen(),0,h-1);i=np.floor(z).astype(int);j=np.minimum(i+1,h-1);f_=(z-i)[:,None,None];b=a[i]*(1-f_)+a[j]*f_
b+=np.random.default_rng(1).normal(0,.8,b.shape);Image.fromarray(np.clip(b,0,255).astype('uint8')).resize((1440,2560),Image.LANCZOS).save(out,quality=95)
