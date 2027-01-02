# python3 norm.py <clip> <bezugsbild>: gleicht die Tiefe aller Clipbilder aneinander an und beruhigt stehende Flaechen -> tn/<clip>/NNNN.png (16 Bit in R,G)
import sys,os,glob,numpy as np,cv2
c,ref=sys.argv[1],sys.argv[2];os.makedirs(f'tn/{c}',exist_ok=True);R=lambda k:cv2.resize(cv2.imread(f'v/{c}/{k}.jpg'),(540,960),interpolation=cv2.INTER_AREA).astype('f4')
D=lambda k:cv2.resize(np.load(f't/{c}/{k}.npy'),(540,960),interpolation=cv2.INTER_CUBIC)
K=sorted(f[-8:-4] for f in glob.glob(f't/{c}/*.npy'));Ir,Dr=R(ref),D(ref);alt=None;lo=hi=None
def gf(I,P,r,e):
    b=lambda x:cv2.boxFilter(x,-1,(r,r));mI,mP=b(I),b(P);a=(b(I*P)-mI*mP)/(b(I*I)-mI*mI+e);return b(a)*I+b(mP-a*mI)
E_={}
for k in K:
    I,d=R(k),D(k);m=np.abs(I-Ir).mean(2)<9
    if m.mean()<.08:m=np.abs(I-Ir).mean(2)<25
    x,y=d[m][::37],Dr[m][::37]
    for _ in range(4):
        A=np.c_[x,np.ones_like(x)];s=np.linalg.lstsq(A,y,rcond=None)[0];r=np.abs(A@s-y);g=r<=np.percentile(r,80)+1e-6;x,y=x[g],y[g]
    d=(d*s[0]+s[1]).astype('f4')
    if alt is not None:
        w=np.clip(cv2.GaussianBlur(np.abs(I-alt[0]).mean(2),(0,0),2)/7,0,1);w=.12+.88*w**1.5;d=alt[1]*(1-w)+d*w
    alt=(I,d);E_[k]=(s,m.mean());g=cv2.cvtColor(I.astype('u1'),cv2.COLOR_BGR2GRAY).astype('f4')/255
    o=cv2.medianBlur(d,5);o=cv2.dilate(o,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)));o=cv2.medianBlur(o,5);o=cv2.GaussianBlur(o,(0,0),.8)
    if lo is None: lo,hi=np.percentile(Dr,[.3,99.7])
    v=(np.clip((o-lo)/(hi-lo),0,1)*65535).astype('u2');cv2.imwrite(f'tn/{c}/{k}.png',np.dstack([v*0,v&255,v>>8]).astype('u1'),[cv2.IMWRITE_PNG_COMPRESSION,1])
for k in K[::24]:print(k,E_[k])
