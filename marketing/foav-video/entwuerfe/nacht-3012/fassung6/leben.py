# Foto -> 240 Bilder: langsame Fahrt, Wasser bewegt sich
import cv2,numpy as np,sys,os
B='./'
# name: quelle, ausgabe (b,h), mitte x,y (0..1), startzoom,endzoom, schwenk (dx,dy), wasserpolygon, horizont y, helligkeit
C={
'p5':('h2',1080,1920,.52,.5,1.0,1.13,(.02,0),[(0,.80),(.34,.745),(.55,.735),(.70,1),(0,1)],.70,1.08),
'p1':('h7',1080,1920,.46,.5,1.0,1.12,(-.02,0),[(.35,.62),(.67,.60),(.80,.92),(.24,.92)],.56,1.0),
'p3':('h4',1500,1160,.45,.5,1.0,1.12,(.04,0),[(0,.62),(.17,.545),(.60,.535),(.74,1),(0,1)],.50,1.0),
'p2':('h20',1080,1920,.52,.5,1.0,1.13,(.02,-.01),None,0,1.25),
'p4':('h42',1080,1920,.5,.56,1.0,1.12,(0,.02),None,0,1.0),
'p7':('h31',1500,1160,.45,.5,1.0,1.12,(-.03,0),[(0,.55),(.62,.40),(.70,.44),(.18,1),(0,1)],.36,1.0),
'p8':('h23',1080,1920,.55,.52,1.0,1.13,(.02,0),None,0,1.08),
'na':('h1',1080,1920,.36,.5,1.0,1.10,(.02,0),[(0,.70),(1,.68),(1,1),(0,1)],.64,.74)}
def lauf(n):
    q,b,h,cx,cy,z0,z1,(px,py),W,hz,hell=C[n];im=cv2.imread(B+f'neu6/hq/{q}.jpg');H_,W_=im.shape[:2]
    im=im.astype(np.float32)
    if hell!=1:
        if hell>1: im=255*np.power(im/255,1/hell)
        else:  # Nacht: Tiefen blau und dunkel, Lichter bleiben
            l=im.max(2,keepdims=True)/255; k=np.clip((l-.55)/.4,0,1); im=im*(k+(1-k)*np.array([.62,.46,.38],np.float32))
    im=np.clip(im,0,255).astype(np.uint8)
    s=min(W_/b,H_/h)/1.0; M=None
    if W:
        M=np.zeros((H_,W_),np.uint8);cv2.fillPoly(M,[np.array([(x*W_,y*H_) for x,y in W],np.int32)],255);(cv2.rectangle(M,(int(.425*W_),int(.72*H_)),(int(.585*W_),H_),0,-1) if n=='p1' else 0);M=cv2.GaussianBlur(M,(0,0),14).astype(np.float32)/255
    d=B+f'n6/mat/{n}';os.makedirs(d,exist_ok=True)
    yy,xx=np.mgrid[0:h,0:b].astype(np.float32)
    for i in range(240):
        t=i/239;z=z0+(z1-z0)*t;sk=s/z;mx=cx*W_+px*W_*(t-.5);my=cy*H_+py*H_*(t-.5)
        mx=min(max(mx,b*sk/2),W_-b*sk/2);my=min(max(my,h*sk/2),H_-h*sk/2)
        X=(xx-b/2)*sk+mx;Y=(yy-h/2)*sk+my
        if M is not None:
            m=cv2.remap(M,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);v=np.clip((Y/H_-hz)/(1-hz),.02,1);T=i/60*2*np.pi
            ph=26/(v+.12);a=W_*.0042*v*m
            w1=np.sin(ph+X/W_*22+T*.55);w2=np.sin(ph*1.7-X/W_*41-T*.8+1.3);w3=np.sin(ph*2.9+X/W_*67+T*1.15+4)
            X=X+a*(w1+.6*w2+.35*w3);Y=Y+a*.55*(w2+.5*w3)
        o=cv2.remap(im,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_AREA if sk>1.6 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        if M is not None: o=np.clip(o*(1+.10*(w1*w2*m))[...,None],0,255).astype(np.uint8)
        cv2.imwrite(f'{d}/{i+1:03d}.jpg',o,[1,94])
    print(n)
cv2.setNumThreads(1)
for n in sys.argv[1:]: lauf(n)
