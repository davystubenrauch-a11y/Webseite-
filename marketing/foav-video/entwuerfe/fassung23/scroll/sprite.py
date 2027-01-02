import cv2,numpy as np
from scipy.ndimage import binary_fill_holes,label
I=cv2.imread('seite/burger/0062.jpg').astype(np.float32);k=3.6
for n,(x0,y0,x1,y1),fu in [('z1',(190,125,302,236),0),('z2',(508,140,610,234),0),('g1',(538,255,626,346),1),('g2',(590,190,666,268),1)]:
    a=I[int(y0*k):int(y1*k),int(x0*k):int(x1*k)];m=a.max(2);al=np.clip((m-34)/40,0,1)
    h=al>.35;l,c=label(h);g=np.bincount(l.ravel());g[0]=0;h=l==g.argmax()
    if fu:h=binary_fill_holes(h)
    h=cv2.GaussianBlur(cv2.erode(h.astype(np.float32),np.ones((3,3))),(0,0),1.1);p=cv2.dilate((h>.02).astype(np.uint8),np.ones((3,3)))
    cv2.imwrite(n+'.png',np.dstack([a,h*255]).round().astype(np.uint8));print(n,a.shape,h.mean())
