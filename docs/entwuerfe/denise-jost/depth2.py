import numpy as np,cv2,base64
exec(open('depth.py').read().split("im=cv2.imread('pf/01.jpg')")[0])
im=cv2.imread('pf/25.jpg');h,w=im.shape[:2];M=masks(im);per=1-M[0]
def lm(img):
    r=fl.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(img,cv2.COLOR_BGR2RGB)));return r.face_landmarks
x0,y0,x1,y1=420,60,860,500;crop=cv2.resize(im[y0:y1,x0:x1],None,fx=2,fy=2);L=lm(crop);print('Gesicht',len(L))
P=np.array([[x0+p.x*(x1-x0),y0+p.y*(y1-y0),-p.z*(x1-x0)] for p in L[0]])
m=(per>.35).astype(np.uint8);d=cv2.distanceTransform(m,cv2.DIST_L2,5)
z=150*np.sqrt(1-(1-np.clip(d/130,0,1))**2);z=cv2.GaussianBlur(z.astype(np.float32),(0,0),16)
from scipy.interpolate import LinearNDInterpolator
Y,X=np.mgrid[y0:y1,x0:x1];fz=LinearNDInterpolator(P[:468,:2],P[:468,2])(X,Y);hull=~np.isnan(fz)
k=np.zeros((h,w),np.float32);k[y0:y1,x0:x1]=cv2.erode(hull.astype(np.float32),np.ones((13,13)));k=cv2.GaussianBlur(k,(0,0),7)
F=np.zeros((h,w),np.float32);F[y0:y1,x0:x1]=np.nan_to_num(fz-np.nanmedian(fz));z=z+k*(F*.9+25);z=cv2.GaussianBlur(z,(0,0),3)
gw,gh=161,241;g=cv2.resize(z,(gw,gh),interpolation=cv2.INTER_AREA);print('z',g.min(),g.max())
open('hero.z','w').write(base64.b64encode(np.clip((g+350)*80,0,65535).astype('<u2').tobytes()).decode())
# clean studio wall, fitted on the real wall around her
far=cv2.dilate((per>.12).astype(np.uint8),np.ones((61,61)))==0;far[1330:]=False
yy,xx=np.nonzero(far);s=np.random.default_rng(1).choice(len(yy),60000,replace=False);yy,xx=yy[s],xx[s]
def basis(x,y):
    a=(x-500)/500;a=np.where(np.abs(a)>.9,np.sign(a)*(.9+.25*np.tanh((np.abs(a)-.9)/.6)),a);b=y/1000.;b=np.where(b<0,.12*np.tanh(b/.12),b)
    return np.stack([np.ones_like(a),a,b,a*a,a*b,b*b,a*a*b,a*b*b,b**3],-1)
c=np.linalg.lstsq(basis(xx.astype(float),yy.astype(float)),im[yy,xx].astype(float),rcond=None)[0]
YY,XX=np.mgrid[-250:1500:4,-1000:2000:4].astype(float);wall=basis(XX,YY)@c;print('wall',wall.min(),wall.max())
wall+=np.random.default_rng(2).normal(0,1.1,wall.shape[:2])[...,None]
cv2.imwrite('wall.webp',np.clip(wall,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,95])
near=cv2.GaussianBlur(cv2.dilate((per>.12).astype(np.float32),np.ones((71,71))),(0,0),16);ex=np.clip(np.minimum(np.arange(w),w-1-np.arange(w))/60,0,1);a=near*ex[None]
cv2.imwrite('hero.webp',np.dstack([im,(a*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,92])
cv2.imwrite('mask.webp',(np.clip((per-.3)/.4,0,1)*255).astype(np.uint8)[::2,::2],[cv2.IMWRITE_WEBP_QUALITY,70])
