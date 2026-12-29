# Laternenkopf am linken Rand durch die leere Strasse aus Bild 380 ersetzen (Bilder 318-378)
import cv2,numpy as np,os
os.makedirs('blender/vorher',exist_ok=True); n=0; Y0,Y1,X1=1625,1770,150
P=cv2.imread('blender/voll/0380.png')[Y0:Y1,0:X1].astype('float32'); P=cv2.GaussianBlur(P,(0,0),1.2)
for f in range(318,379):
    p=f'blender/voll/{f:04d}.png'; o=f'blender/vorher/{f:04d}.png'
    if not os.path.exists(p): continue
    a=cv2.imread(o if os.path.exists(o) else p); q=a[Y0:Y1,0:X1].astype('float32'); m=((P-q).max(2)>10).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3)))
    if m.sum()<8: continue
    if not os.path.exists(o): cv2.imwrite(o,a)
    g=cv2.dilate(m,np.ones((13,13))); ring=(cv2.dilate(g,np.ones((25,25)))-g)>0
    d=(q[ring]-P[ring]).mean(0); al=np.maximum(g.astype('float32'),cv2.GaussianBlur(cv2.dilate(g,np.ones((15,15))).astype('float32'),(0,0),5))[...,None]
    a[Y0:Y1,0:X1]=(q*(1-al)+(P+d)*al).clip(0,255).astype('uint8'); cv2.imwrite(p,a); n+=1
print(n,'Bilder bereinigt')
