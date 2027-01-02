import cv2,numpy as np
V='/tmp/claude-0/s/395870897372/scratchpad/foto9/v/raum/%04d.jpg'
g=lambda n:cv2.imread(f'm_{n}.png',0).astype(np.float32)/255
def s(m,mi=150):
    m=np.clip((m-.5)*2.2+.5,0,1);b=(m>.3).astype(np.uint8);k,l,st,_=cv2.connectedComponentsWithStats(b)
    for i in range(1,k):
        if st[i,4]<mi:m[l==i]=0
    return cv2.GaussianBlur(m,(0,0),.6)
L=s(g('lampe'));P=s(g('pflanze'));P=P*(1-(cv2.dilate(L,np.ones((9,9)))>.05));P[:,:150]=0;P[1190:,:190]=0;P[1000:1190,:205]=0
T=np.maximum(np.maximum(s(g('tisch')),s(g('vase'),60)),s(g('buch'),60))
St=np.maximum(s(g('stuhl')),s(g('hocker')))
A=dict(sofa=(118,s(g('sofa'))),tisch=(175,T),lampe=(175,L),pflanze=(175,P),stuhl=(175,St),schrank=(175,s(g('schrank'))),bild=(175,s(g('bild'))),vl=(150,s(g('vl'),400)),vr=(150,s(g('vr'),400)),teppich=(76,s(g('teppich'),900)))
C=[]
for n,(i,m) in A.items():
    im=cv2.imread(V%i).astype(np.float32);cv2.imwrite(f'o_{n}.png',np.dstack([im,m*255]).astype(np.uint8));o=im*m[...,None]+(1-m[...,None])*np.array([200,60,200]);C.append(o[620:1600,20:1020])
cv2.imwrite('mk.jpg',np.vstack([np.hstack(C[i:i+5]) for i in(0,5)])[::2,::2])
