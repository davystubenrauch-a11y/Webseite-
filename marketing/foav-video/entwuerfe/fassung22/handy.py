# sauberes Handy in die Hand setzen: b/hand-alt.png -> b/hand.png (Schirm durchsichtig)
import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFilter
p='/tmp/claude-0/s/395870897372/scratchpad/n7/b/';A=np.array(Image.open(p+'hand-alt.png').convert('RGBA')).astype('f4');H,W=A.shape[:2]
X0,Y0,X1,Y1=431,702,1106,2126;S=3
def rr(x0,y0,x1,y1,r):
    i=Image.new('L',(W*S,H*S));ImageDraw.Draw(i).rounded_rectangle((x0*S,y0*S,x1*S-1,y1*S-1),r*S,fill=255);return np.array(i.resize((W,H),Image.LANCZOS)).astype('f4')/255
aus=rr(X0,Y0,X1,Y1,102);kante=rr(X0+6,Y0+6,X1-6,Y1-6,96);schirm=rr(X0+17,Y0+17,X1-17,Y1-17,85)
rgb,a=A[...,:3],A[...,3]/255
yy,xx=np.mgrid[0:H,0:W]
# altes Geraet = dunkel/farblos, nur nahe am Rahmen; alles andere aus der Maske ist Hand
dunkel=((rgb.max(2)<88)|(rgb[...,0]<rgb[...,2]+10));nahe=(xx>422)&(xx<1112)&(yy<2121)
haut=((a>.5)&~(dunkel&nahe)).astype('u1');haut[(yy<1150)]=0
haut=cv2.morphologyEx(haut,cv2.MORPH_OPEN,np.ones((5,5),'u1'));n,l,st,_=cv2.connectedComponentsWithStats(haut)
for i in range(1,n):
    if st[i,4]<2500:haut[l==i]=0
n,l,st,_=cv2.connectedComponentsWithStats(1-haut)
for i in range(1,n):
    if st[i,4]<1500:haut[l==i]=1
yy,xx=np.mgrid[0:H,0:W]
f=haut*(xx>1062)*(yy>1280)*(yy<2112);n,l,st,_=cv2.connectedComponentsWithStats(f.astype('u1'));F=np.zeros((H,W),'f4')
for i in range(1,n):
    if st[i,4]>3000:F[l==i]=1
F=cv2.GaussianBlur(F,(0,0),1.2);F=np.clip((F-.35)/.5,0,1)
# Hand ohne altes Geraet: nur Haut, kleine Luecken zu
hand=cv2.GaussianBlur(haut.astype('f4'),(0,0),1.1);hand=np.clip((hand-.3)/.5,0,1)*a
H1=rgb.copy();u=(haut==0)|(a<.9);H1=cv2.inpaint(rgb.astype('u1'),(cv2.dilate(u.astype('u1'),np.ones((3,3)))&(cv2.dilate(haut,np.ones((15,15))))).astype('u1'),4,cv2.INPAINT_TELEA).astype('f4')
sch=cv2.GaussianBlur(aus,(0,0),16);H1*=(1-.50*sch)[...,None]
# Rahmen: Titan mit Lichtkanten
gr=52+46*np.exp(-((xx-(X0+2.2))/1.6)**2)+38*np.exp(-((xx-(X1-3))/1.6)**2)+60*np.exp(-((yy-(Y0+2.5))/1.8)**2)+14*np.sin(yy/H*9)
rahm=np.dstack([gr*1.0,gr*.985,gr*.965]);rahm=rahm*(1-kante[...,None])+np.array([5,5,7.])*kante[...,None]
t=np.zeros((H,W,4),'f4')
def drauf(c,al):
    global t
    al=al[...,None];t[...,:3]=c*al+t[...,:3]*(1-al);t[...,3:]=al+t[...,3:]*(1-al)
drauf(H1,hand)
k=np.zeros((H,W),'f4')
for y0,y1 in((1010,1068),(1110,1212)):k=np.maximum(k,rr(X0-5,y0,X0+8,y1,4))
drauf(np.dstack([gr*.8]*3),k);drauf(rahm,aus)
fs=cv2.GaussianBlur(F,(0,0),9);m=fs*aus*.55*(1-schirm*.0);t[...,:3]*=(1-m)[...,None]
t*=(1-schirm)[...,None]
drauf(rgb,F)
al=t[...,3:];o=np.where(al>0,t[...,:3]/np.maximum(al,1e-4),0);Image.fromarray(np.dstack([o,al*255]).clip(0,255).round().astype('u1')).save(p+'hand.png')
i=Image.open(p+'hand.png');bg=Image.new('RGBA',i.size,(120,104,88,255));bg.alpha_composite(i);bg.crop((250,600,1350,2450)).convert('RGB').save(p+'../pv/h1.png')
