import cv2,json,numpy as np
o={}
for n in range(270,499):
    im=cv2.imread(f'bild/{n:04d}.jpg'); g=im.min(2); m=(g[:950]>205).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9)))
    k,_,s,c=cv2.connectedComponentsWithStats(m); l=[]
    for i in range(1,k):
        x,y,w,h,a=s[i]
        if a>800 and .75<w/h<1.33 and a/(w*h)>.68: l.append([round(float(x+w/2),1),round(float(y+h/2),1),round(float((w+h)/4),1)])
    o[n]=sorted(l)
json.dump(o,open('kugeln.json','w'))
for n in(280,300,320,350,400,450,498):print(n,o[n])
