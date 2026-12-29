import cv2,numpy as np
a=cv2.imread('s2.png'); hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV)
P=np.array([(740,0),(1870,0),(1840,110),(1640,210),(1340,330),(1200,450),(1070,400),(1040,240),(900,200),(800,170)])
z=np.zeros(a.shape[:2],'uint8'); cv2.fillPoly(z,[P],255)
warm=(((hsv[...,0]<16)|(hsv[...,0]>172))&(hsv[...,1]>70)).astype('uint8')*255
warm=cv2.morphologyEx(cv2.bitwise_and(warm,z),cv2.MORPH_CLOSE,np.ones((41,41)))
n,l,s,_=cv2.connectedComponentsWithStats(warm); warm=(l==1+np.argmax(s[1:,4])).astype('uint8')*255
c,_=cv2.findContours(warm,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(warm,c,-1,255,-1)
k=cv2.GaussianBlur(warm,(0,0),1.6)[...,None]/255.
g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY); g=cv2.createCLAHE(1.6,(6,6)).apply(g)/255.; g=(g**.75*.74+.2)*255
c=a.astype(float); c[...,2]*=1.12
cv2.imwrite('modell.jpg',np.clip(cv2.merge([g*1.0,g,g])*(1-k)+c*k,0,255),[1,96])
