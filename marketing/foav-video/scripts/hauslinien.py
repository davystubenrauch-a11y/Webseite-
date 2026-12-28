"""Zeichnung eines Hauses aus dem Rendering: Rot = Strich, Grün = Zeitpunkt (für `zeichnung()` in src/videos/stopp/motor.ts)."""
import cv2,numpy as np
a=cv2.imread('public/photos/neubau/hoch-tag.jpg');g=cv2.cvtColor(cv2.bilateralFilter(a,9,60,9),cv2.COLOR_BGR2GRAY)
e=np.zeros_like(g);n=0
for l in cv2.createLineSegmentDetector().detect(g)[0].reshape(-1,4):
    if np.hypot(l[2]-l[0],l[3]-l[1])>46 and min(l[1],l[3])>220 and (max(l[1],l[3])<1930 or np.hypot(l[2]-l[0],l[3]-l[1])>150): cv2.line(e,(int(l[0]),int(l[1])),(int(l[2]),int(l[3])),255,3,cv2.LINE_AA);n+=1
H,W=g.shape;y,x=np.mgrid[0:H,0:W].astype(np.float32);b=1840 # Bodenlinie zuerst, dann nach oben und unten
t=np.where(y<b,(b-y)/(b-200)*.78,(y-b)/(H-b)*.55)+np.abs(x-W/2)/W*.3;t=np.clip(t/t.max()*250+3,0,255)
cv2.imwrite('public/photos/neubau/hoch-linien.png',cv2.resize(np.dstack([np.zeros_like(g),t.astype(np.uint8),e]),(1080,1920),interpolation=cv2.INTER_AREA));print(n,'Linien')
