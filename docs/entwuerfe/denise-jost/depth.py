import numpy as np,cv2,glob,json,base64,mediapipe as mp
from mediapipe.tasks import python as T
from mediapipe.tasks.python import vision as V
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
seg=V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=T.BaseOptions(model_asset_path='md/seg.tflite'),output_confidence_masks=True))
fl=V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=T.BaseOptions(model_asset_path='md/face.task'),min_face_detection_confidence=.2))
def masks(im):
    r=seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(im,cv2.COLOR_BGR2RGB)))
    return [cv2.resize(m.numpy_view().squeeze(),im.shape[1::-1]) for m in r.confidence_masks]
im=cv2.imread('pf/01.jpg');h,w=im.shape[:2];M=masks(im);person=1-M[0]
L=fl.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(im,cv2.COLOR_BGR2RGB)))
P=np.array([[p.x*w,p.y*h,-p.z*w] for p in L.face_landmarks[0]]);print('lm',len(P),P[:,2].min(),P[:,2].max())
# grid
gw,gh=173,201;sx,sy=(w-1)/(gw-1),(h-1)/(gh-1)
from scipy.interpolate import LinearNDInterpolator
from scipy.spatial import ConvexHull
xs,ys=np.meshgrid(np.arange(gw)*sx,np.arange(gh)*sy)
fz=LinearNDInterpolator(P[:468,:2],P[:468,2])(xs,ys)
lum=im.max(2).astype(np.float32)/255
al=np.clip((cv2.GaussianBlur(lum,(0,0),1.2)-.05)/.13,0,1);core=np.clip((cv2.erode(person,np.ones((25,25)))-.4)/.4,0,1);core=cv2.GaussianBlur(core,(0,0),5)
alpha=np.maximum(core,al*np.clip(cv2.GaussianBlur(cv2.dilate(person,np.ones((61,61))),(0,0),12),0,1))
ex=np.clip(np.minimum(np.arange(w),w-1-np.arange(w))/40,0,1);alpha*=(ex*ex*(3-2*ex))[None]
pg=cv2.resize(person,(gw,gh))>.5
W=w*.0+430.
fix=np.full((gh,gw),np.nan)
hull=~np.isnan(fz);inner=cv2.erode(hull.astype(np.uint8),np.ones((3,3)))>0
fix[inner]=fz[inner]
fix[~pg]=-300                      # silhouette / behind
# chest comes forward a little below the chin
chin=int(P[152,1]/sy)
dist=cv2.distanceTransform(pg.astype(np.uint8),cv2.DIST_L2,5)
for y in range(chin+22,gh):
    for x in range(gw):
        if pg[y,x] and dist[y,x]>14: fix[y,x]=-300+min(1,(dist[y,x])/45)**.5*230
# hair: rounded volume from the distance to the silhouette
hair=cv2.resize(M[1],(gw,gh))>.5
for y in range(gh):
    for x in range(gw):
        if hair[y,x] and np.isnan(fix[y,x]) and dist[y,x]>3 and dist[y,x]<16: fix[y,x]=-300+170*min(1,dist[y,x]/20)**.5
N=gw*gh;idx=np.arange(N).reshape(gh,gw);r,c,v=[],[],[];b=np.zeros(N)
for y in range(gh):
    for x in range(gw):
        i=idx[y,x]
        if not np.isnan(fix[y,x]): r.append(i);c.append(i);v.append(1);b[i]=fix[y,x];continue
        nb=[idx[a,q] for a,q in((y-1,x),(y+1,x),(y,x-1),(y,x+1)) if 0<=a<gh and 0<=q<gw]
        r+= [i]*(len(nb)+1);c+=[i]+nb;v+=[len(nb)]+[-1]*len(nb)
z=spsolve(coo_matrix((v,(r,c)),(N,N)).tocsr(),b).reshape(gh,gw).astype(np.float32)
s=cv2.GaussianBlur(z,(0,0),3.2);f=cv2.GaussianBlur(z,(0,0),1.1);k=cv2.GaussianBlur(cv2.erode(inner.astype(np.float32),np.ones((9,9))),(0,0),3);z=f*k+s*(1-k)
print('z',z.min(),z.max())
q=np.clip((z+350)*80,0,65535).astype('<u2');open('hero.z','w').write(base64.b64encode(q.tobytes()).decode())
rgba=np.dstack([im,(alpha*255).astype(np.uint8)]);cv2.imwrite('hero.webp',rgba,[cv2.IMWRITE_WEBP_QUALITY,93])
json.dump(dict(face=[float(P[1,0]/w),float(P[1,1]/h)],eyes=float(P[168,1]/h)),open('hero.json','w'))
v=cv2.applyColorMap(((z-z.min())/(z.max()-z.min())*255).astype(np.uint8),cv2.COLORMAP_MAGMA);v=cv2.resize(v,(w,h));g=np.uint8(im*alpha[...,None]+np.array([60,160,60])*(1-alpha[...,None]));cv2.imwrite('dbg.png',np.hstack([v,g]))
# gallery: photo + soft depth in one go
for n,crop in {'13':0,'18':0,'25':0,'09':0,'15':0,'03':0,'08':0,'12':0,'16':0,'24':0,'04':0,'26':0,'02':0}.items():
    a=cv2.imread(f'pf/{n}.jpg');m=1-masks(a)[0];hh,ww=a.shape[:2]
    d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5);d=np.sqrt(np.clip(d/(ww*.16),0,1))*.55+.45*(m>.5);d=cv2.GaussianBlur(d.astype(np.float32),(0,0),ww*.025)
    cv2.imwrite(f'g{n}_d.webp',cv2.resize((d*255).astype(np.uint8),(128,round(128*hh/ww))),[cv2.IMWRITE_WEBP_QUALITY,80]);cv2.imwrite(f'g{n}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,86])
