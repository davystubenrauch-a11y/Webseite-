import cv2,numpy as np
A=cv2.imread('/root/.claude/uploads/ae660d46-696e-5c2b-a20d-bfd641d0940e/3ce803b6-image.jpg'); print(A.shape); q=A.shape[1]/1000; a=cv2.resize(A,None,fx=1/q,fy=1/q,interpolation=cv2.INTER_AREA)
g=np.zeros(a.shape[:2],'uint8'); cv2.ellipse(g,(506,371),(332,316),0,0,360,3,-1); cv2.ellipse(g,(506,371),(300,285),0,0,360,1,-1)
cv2.grabCut(a,g,None,np.zeros((1,65)),np.zeros((1,65)),7,cv2.GC_INIT_WITH_MASK); m=((g==1)|(g==3)).astype('uint8')*255; m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((11,11))),cv2.MORPH_OPEN,np.ones((19,19)))
C,_=cv2.findContours(m,0,cv2.CHAIN_APPROX_NONE); C=max(C,key=cv2.contourArea); 
from scipy.ndimage import grey_closing,gaussian_filter1d
p=C[:,0,:].astype(float); cx,cy=506.,371.; th=np.degrees(np.arctan2(p[:,1]-cy,p[:,0]-cx))%360; rr=np.hypot(p[:,0]-cx,p[:,1]-cy); R=np.zeros(720)
for t_,r_ in zip(th,rr): R[int(t_*2)%720]=max(R[int(t_*2)%720],r_)
ix=np.where(R>0)[0]; R=np.interp(np.arange(720),ix,R[ix],period=720); R=grey_closing(R,size=70,mode='wrap'); R=gaussian_filter1d(R,3.5,mode='wrap')-.8
t2=np.radians(np.arange(720)/2); C=np.stack([cx+R*np.cos(t2),cy+R*np.sin(t2)],1)
m[:]=0; cv2.fillPoly(m,[np.round(C*16).astype(np.int32)],255,cv2.LINE_AA,4); m=cv2.GaussianBlur(m,(0,0),2.6); x,y,w,h=cv2.boundingRect((m>128).astype('uint8')); print(x,y,w,h)
M=np.clip((cv2.resize(m,A.shape[1::-1],interpolation=cv2.INTER_CUBIC).astype('float32')/255-.5)/.16,0,1)
d=1360/max(w,h)/q; T=np.float32([[d,0,700-(x+w/2)*q*d],[0,d,700-(y+h/2)*q*d]]); f=cv2.INTER_CUBIC if d>1 else cv2.INTER_AREA
P=cv2.warpAffine(A,T,(1400,1400),flags=f); al=cv2.warpAffine(M,T,(1400,1400),flags=f).clip(0,1); cv2.imwrite('pizza.png',np.dstack([P,al*255]).astype('uint8'))
cv2.imwrite('teller2.jpg',cv2.resize(A,(2400,round(2400*A.shape[0]/A.shape[1])),interpolation=cv2.INTER_LANCZOS4),[1,95])
cv2.imwrite('mt.jpg',cv2.resize(255*(1-al[...,None])+P*al[...,None],(900,900)))
