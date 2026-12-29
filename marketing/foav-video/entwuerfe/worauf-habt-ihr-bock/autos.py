import cv2,numpy as np,shutil,os
from concurrent.futures import ProcessPoolExecutor
F='film/f2/%04d.png'
z=cv2.imread('blender/voll/0000.png',0).astype('float32'); e=cv2.imread(F%439,0).astype('float32')
d=np.clip((z-e)/241,0,1); n,l,s,c=cv2.connectedComponentsWithStats((d>.35).astype('uint8')); A=[]
z8=cv2.imread('blender/voll/0008.png',0).astype('float32')
for i in range(1,n):
    if s[i,4]<1500: continue
    x,y=c[i]; m=d*cv2.dilate((l==i).astype('uint8'),np.ones((5,5)))
    if y<960 and x>700: r=(-.866,.5);v=0
    elif x<400: r=(.866,-.5);v=0
    else: r=(-.5,-.866);v=1
    if v:   # Tempo messen: Verschiebung in 8 Bildern
        best=max(range(0,60),key=lambda k:(cv2.warpAffine(m,np.float32([[1,0,r[0]*k],[0,1,r[1]*k]]),(1080,1920))*z8).sum()); v=best/8
    A.append((m,r,v)); print(s[i],round(x),round(y),r,v)
def bild(f):
    q=f'film/f2o/{f:04d}.png'; I=cv2.imread(q).astype('float32'); M=np.zeros((1920,1080),'float32')
    for k in range(24):
        t=440-(f+(k/23-.5)*.9); 
        S=np.zeros_like(M)
        for m,r,v in A:
            o=v*t+(1500 if v else 800)*(max(t,0)/30)**3; S=np.maximum(S,cv2.warpAffine(m,np.float32([[1,0,-r[0]*o],[0,1,-r[1]*o]]),(1080,1920),flags=cv2.INTER_LINEAR))
        M+=S/24
    dunkel=cv2.GaussianBlur((255-cv2.erode(I.mean(2),np.ones((9,9))))/241,(0,0),1).clip(0,1)
    M=(M*np.where(M>0,1,0))[...,None]; cv2.imwrite(F%f,(I*(1-M)+255*M).clip(0,255).astype('uint8'))
if __name__=='__main__':
    if not os.path.isdir('film/f2o'): shutil.copytree('film/f2','film/f2o')
    with ProcessPoolExecutor(3) as p: list(p.map(bild,range(410,440)))
