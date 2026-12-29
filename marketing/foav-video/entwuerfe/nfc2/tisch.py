import cv2,numpy as np,onnxruntime as ort
S=ort.InferenceSession('lama/lama.onnx',providers=['CPUExecutionProvider']);N=[i.name for i in S.get_inputs()]
def lama(im,m):
    h,w=im.shape[:2];a=cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA)[...,::-1].transpose(2,0,1)[None].astype('float32')/255;b=(cv2.resize(m,(512,512))>10).astype('float32')[None,None]
    o=S.run(None,{N[0]:a,N[1]:b})[0][0].transpose(1,2,0)[...,::-1];o=o if o.max()>2 else o*255
    return cv2.resize(np.clip(o,0,255).astype('uint8').copy(),(w,h),interpolation=cv2.INTER_CUBIC)
P='/home/user/Webseite-/marketing/foav-video/public/photos/'
im=cv2.imread(P+'nfc-1-gross.jpg');h,w=im.shape[:2]

def tief(a,m,sig=70):# Grundfarbe aus dem Bekannten in das Unbekannte ziehen
    k=16;sm=cv2.resize(a,(a.shape[1]//k,a.shape[0]//k),interpolation=cv2.INTER_AREA).astype('float32');mk=cv2.resize(m,(sm.shape[1],sm.shape[0]),interpolation=cv2.INTER_AREA)>2
    w=(~mk).astype('float32')[...,None];x=sm*w
    # Pyramide fuellen
    res=np.zeros_like(sm);ww=np.zeros_like(w)
    for s_ in(1.5,3,6,12,24,48):
        b=cv2.GaussianBlur(x,(0,0),s_);g=cv2.GaussianBlur(w,(0,0),s_);g=g[...,None] if g.ndim==2 else g
        t=b/np.maximum(g,1e-4);al=np.clip(g*3,0,1)*(1-ww);res+=t*al;ww+=al
    res/=np.maximum(ww,1e-4);res=np.where(mk[...,None],res,sm);res=cv2.GaussianBlur(res,(0,0),1.2)
    return cv2.resize(res,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC)
def farbe(o,ziel,sig=26,det=1.15): o=o.astype('float32');g=(o-cv2.GaussianBlur(o,(0,0),sig)).mean(2,keepdims=True);return np.clip(ziel*(1+det*g/np.maximum(ziel.mean(2,keepdims=True),30)),0,255).astype('uint8')
m=np.zeros((h,w),'uint8');cv2.ellipse(m,(868,905),(735,745),0,0,360,255,-1);cv2.ellipse(m,(1010,1010),(690,690),0,0,360,255,-1)
o=lama(im,m)
# Farbziel nur aus Holz (Blumen, Tasse, Serviette ausschliessen)
nh=m.copy();nh[:330,:260]=255;cv2.ellipse(nh,(1800,150),(560,520),0,0,360,255,-1);cv2.fillPoly(nh,[np.array([[0,1400],[420,1800],[0,1800]])],255);nh[:560,:560]=255
Z=tief(im,nh);f=cv2.GaussianBlur(cv2.dilate(m,np.ones((15,15))),(0,0),14)[...,None]/255.
leer=(farbe(o,Z)*f+im*(1-f)).astype('uint8')
big=leer;zf=Z[1500:1800,300:1700].reshape(-1,3).mean(0)
for k in range(6):
    H=big.shape[0];win=np.concatenate([big[H-1500:],np.zeros((300,w,3),'uint8')]);mm=np.zeros((1800,w),'uint8');mm[1490:]=255
    r=lama(win,mm);n2=np.zeros((1800,w),'uint8');n2[1490:]=255
    z=np.full(r.shape,zf,'float32');
    e=300+900/1.414 ;yy,xx=np.mgrid[0:1800,0:w]
    zz=tief(win,n2);r2=farbe(r,zz*.5+z*.5 if k else zz)
    ff=np.clip((yy-1440)/60.,0,1)[...,None];big=np.concatenate([big[:H-1500],(r2*ff+win*(1-ff)).astype('uint8')])
big=big[:3200]
cv2.imwrite('lama/leer.png',big);cv2.imwrite('lama/v.jpg',cv2.resize(big,(675,1200)))
