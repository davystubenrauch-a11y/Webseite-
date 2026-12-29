# Rueckspulen: Stadt und Kreuzung laufen in 0,9 s rueckwaerts bis zur Suchleiste. Aufruf: spul.py <schritt 1|2>
import cv2,numpy as np,os,sys
from concurrent.futures import ProcessPoolExecutor
ST=int(sys.argv[1]); os.makedirs('spul',exist_ok=True)
Q=[f'film/f2/{f:04d}.png' for f in range(328,440)]+[f'blender/voll/{f-f%ST:04d}.png' for f in range(0,489)]
L=len(Q)-1; N=60
def pos(k): t=max(0,min(1,k/N)); e=t**2.2/(t**2.2+(1-t)**1.7) if 0<t<1 else t; return L*(1-e)
def bild(k):
    ps=[round(pos(k+(i/19-.5)*.9)) for i in range(20)]; z={}
    for p in ps: z[Q[p]]=z.get(Q[p],0)+1
    a=sum(cv2.imread(q).astype('float32')*n for q,n in z.items())/20
    cv2.imwrite(f'spul/{k:04d}.png',a.clip(0,255).astype('uint8'))
if __name__=='__main__':
    with ProcessPoolExecutor(3) as p: list(p.map(bild,range(N)))
