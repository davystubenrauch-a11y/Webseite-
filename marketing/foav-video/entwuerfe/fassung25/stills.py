from bau import *
K=dict(s1=(542,1225,1.5),s2=(470,1235,1.55),s3=(580,1170,1.36));A=[]
for n,f in(('s1','0022'),('s2','0064'),('s3','0050')):
    b=kam(LEER,K[n]);b=text('Passt',330,245,bg=b);b=text('das?',330,530,bg=b);b=boden(b,*{'s1':(540,1400,300,90,.16),'s2':(560,1440,310,95,.2),'s3':(590,1440,270,80,.25)}[n]);A.append(ende(drauf(b,f'{n}/{f}.png')))
# Sofa allein im leeren Raum: Schatten aus dem echten Bild uebernehmen
o=cv2.imread('o_sofa.png',-1).astype(np.float32);m=o[...,3:]/255
sh=np.clip(cv2.GaussianBlur(SOFA,(0,0),2.5)/np.maximum(cv2.GaussianBlur(TEP,(0,0),2.5),1),.25,1);y,x=np.mgrid[0:H,0:W];wz=np.clip(1-np.maximum(np.maximum(300-x,x-785)/55.,np.maximum(1120-y,y-1262)/60.),0,1)[...,None];sh=1-(1-sh)*wz
allein=LEER*sh*(1-m)+SOFA*m
sh=sh**2.1;allein=LEER*sh*(1-m)+SOFA*m
k=(541,1100,1.72);b=kam(allein,k);ma=kam(m[...,0]*255,k)[...,None]/255;t=text('Das',300,250,bg=b);t=text('passt.',300,505,bg=t);A.append(ende(t*(1-ma)+b*ma))
k=(541,1010,1.06);b=kam(VOLL,k);t=text('So kann man sich',98,290,bg=b);t=text('Wohnen vorstellen.',98,395,bg=t);A.append(ende(t))
# Sofa umfaerben, Abend
m=cv2.imread('o_sofa.png',-1)[...,3].astype(np.float32)/255
w=np.zeros((H,W),np.uint8);cv2.ellipse(w,(533,1238),(145,26),0,0,360,255,-1);cv2.rectangle(w,(443,1209),(523,1245),255,-1);cv2.ellipse(w,(589,1206),(23,31),0,0,360,255,-1);cv2.rectangle(w,(392,1240),(675,1300),255,-1);w=cv2.GaussianBlur(w,(0,0),.8).astype(np.float32)/255
q=cv2.GaussianBlur(VOLL,(0,0),1.2);yy=np.mgrid[0:H,0:W][0];lum=q.mean(-1);q=np.where(yy<1236,1,np.clip((q[...,0]/q[...,2]-.53)/.05,0,1)*np.clip((1250-yy)/2.,0,1))
m=(cv2.GaussianBlur(m,(0,0),.7)*(1-w)*q)[...,None]
g=VOLL@np.array([.11,.59,.30],np.float32);r=(g/205.)[...,None];gruen=np.array([66,92,64],np.float32)*(r**1.35)*1.18;c=VOLL*(1-m)+np.clip(gruen,0,255)*m
k=(541,1180,1.7);b=kam(c,k);t=text('In Grün?',250,330,bg=b);A.append(ende(t))
for i,a in enumerate(A):cv2.imwrite(f'bild{i+1}.png',a)
cv2.imwrite('st.jpg',np.hstack([cv2.resize(a,(432,768),interpolation=cv2.INTER_AREA) for a in A]))
