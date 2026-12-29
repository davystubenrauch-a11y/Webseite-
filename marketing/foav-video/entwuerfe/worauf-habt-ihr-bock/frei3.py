import cv2,numpy as np
# Name, Datei, Pizza-Ellipse im 800er-Bild (cx,cy,rx,ry), Fensterausschnitt Breite/Ellipse
S=[('A','1658171757201-41b9aa2b3651',(271,403,168,165),1.0),('B','1564936281291-294551497d81',(392,290,232,212),1.06),('C','1759311943662-5ff7fc6ee5c4',(241,395,241,257),1.05)]
for n,f,(cx,cy,rx,ry),g_ in S:
    A=cv2.imread(f+'.jpg'); k=max(A.shape[:2])/800; s=1000/(2.6*rx*k); a=cv2.resize(A,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); q=k*s; c=(int(cx*q),int(cy*q)); r=(rx*q,ry*q)
    g=np.zeros(a.shape[:2],'uint8'); cv2.ellipse(g,c,(int(r[0]*1.05),int(r[1]*1.05)),0,0,360,3,-1); cv2.ellipse(g,c,(int(r[0]*.88),int(r[1]*.88)),0,0,360,1,-1)
    cv2.grabCut(a,g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK); m=((g==1)|(g==3)).astype('uint8')*255; m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((13,13))),cv2.MORPH_CLOSE,np.ones((9,9)))
    C,_=cv2.findContours(m,0,cv2.CHAIN_APPROX_NONE); C=max(C,key=cv2.contourArea); m[:]=0; cv2.drawContours(m,[C],-1,255,-1); m=cv2.GaussianBlur(m,(0,0),2.4); x,y,w,h=cv2.boundingRect((m>128).astype('uint8')); print(n,A.shape,x/q,y/q,w/q,h/q)
    M=np.clip((cv2.resize(m,A.shape[1::-1],interpolation=cv2.INTER_CUBIC).astype('float32')/255-.55)/.12,0,1)
    G=A.astype('float32')/255; G=np.clip(G**.9*np.array([1.0,1.01,1.03]),0,1)*255
    d=1360/max(w,h)*s; T=np.float32([[d,0,700-(x+w/2)/s*d],[0,d,700-(y+h/2)/s*d]]); wa=lambda I:cv2.warpAffine(I,T,(1400,1400),flags=cv2.INTER_AREA)
    P=wa(G);al=wa(M); cv2.imwrite(n+'.png',np.dstack([P,al*255]).clip(0,255).astype('uint8')); cv2.imwrite(n+'_voll.jpg',G.astype('uint8'),[1,95])
