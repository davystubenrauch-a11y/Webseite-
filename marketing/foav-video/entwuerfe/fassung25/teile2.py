import cv2,numpy as np
from bau import *
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
g=lambda n:cv2.imread(f'm_{n}.png',0).astype(np.float32)/255
def cl(m,mi=300):
    b=(m>.5).astype(np.uint8);k,l,st,_=cv2.connectedComponentsWithStats(b)
    for i in range(1,k):
        if st[i,4]<mi:b[l==i]=0
    return np.clip((m-.5)*2.4+.5,0,1)*cv2.dilate(b,np.ones((5,5)))
S3=np.maximum.reduce([cl(g(n)) for n in('sof1','sof2','sof3')]);S3=np.maximum(S3,cv2.morphologyEx(S3,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(31,31)))*(yy>1112)*(yy<1215)*(xx>440)*(xx<640));S3=np.maximum(S3,cv2.morphologyEx(S3,cv2.MORPH_CLOSE,np.ones((9,9))))
S3=np.maximum(S3,(yy>1162)*(yy<1216)*(xx>556)*(xx<622)*1.);S3=np.maximum(S3,(yy>1111)*(yy<1135)*(xx>560)*(xx<598)*1.)
T=np.maximum.reduce([cl(g('tisch9'))*(yy>1214),cl(g('vase2')),cl(g('buch2'))]);T[1214:1262]=np.maximum(T[1214:1262],cv2.morphologyEx(T,cv2.MORPH_CLOSE,np.ones((15,15)))[1214:1262])
def sp(n,im,m):cv2.imwrite(f'o_{n}.png',np.dstack([np.clip(im,0,255),np.clip(m,0,1)*255]).astype(np.uint8))
sp('tisch',VOLL,cv2.GaussianBlur(T,(0,0),.5))
cv2.imwrite('sofamaske.png',(np.clip(cv2.GaussianBlur(S3,(0,0),.6)*(1-np.clip(cv2.GaussianBlur(cv2.dilate(T,np.ones((3,3))),(0,0),.5),0,1)),0,1)*255).astype(np.uint8))
# Kommode: Flaeche unter Bild und Schale mit Holz fuellen
bi=cl(g('bild'));sc=cl(g('schale'));v=np.clip(VOLL,0,255).astype(np.uint8)
P=np.array([(822,1091),(930,1091),(1013,1134),(1013,1235),(944,1271),(836,1203),(822,1196)]);po=np.zeros((H,W),np.uint8);cv2.fillPoly(po,[P],255,cv2.LINE_AA)
lo=cv2.dilate((np.maximum(bi,sc)>.1).astype(np.uint8),np.ones((9,9)));lo[1139:]=0;lo[(cv2.erode(po,np.ones((3,3)))<128)]=1   # ausserhalb = unbekannt
lo[1080:1094]=1;lo[cv2.imread('o_stuhl.png',-1)[...,3]>10]=1
roi=(slice(1070,1290),slice(810,1030));im=v.copy()
# oben liegt Holzmaserung schraeg: aus sauberem Streifen (x 830-905, y 1096-1102) Farbe je Spalte fortsetzen
im[roi]=cv2.inpaint(v[roi],lo[roi],5,cv2.INPAINT_TELEA);sp('schrank',im.astype(np.float32),cv2.GaussianBlur(po,(0,0),.7).astype(np.float32)/255)
sp('bild',VOLL,cv2.GaussianBlur(np.maximum(bi,sc),(0,0),.5))
a=cv2.imread('o_pflanze.png',-1).astype(np.float32);st=np.zeros((H,W),np.uint8);cv2.line(st,(262,1055),(262,1142),255,6,cv2.LINE_AA);sp('pflanze',VOLL,np.maximum(a[...,3],st)/255)
for n,f in(('vl',xx<227),('vr',xx>842)):
    a=cv2.imread(f'o_{n}.png',-1);a[f]=0;cv2.imwrite(f'o_{n}.png',a)
