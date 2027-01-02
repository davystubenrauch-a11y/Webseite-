# python3 sprung7.py <film>: fehlende Bilder, Spruenge (Differenz zum Nachbarn weit ueber Umgebung)
import sys,cv2,numpy as np,glob
from concurrent.futures import ThreadPoolExecutor as E
F=sorted(glob.glob(f'aus/{sys.argv[1]}/*.jpg'));n=[int(f[-8:-4]) for f in F];print(len(F),'fehlt',sorted(set(range(n[-1]+1))-set(n))[:10])
L=list(E(3).map(lambda f:cv2.imread(f,cv2.IMREAD_REDUCED_COLOR_8).astype('f4'),F));d=np.array([0]+[np.abs(a-b).mean() for a,b in zip(L,L[1:])])
for i in range(3,len(d)-3):
    u=np.median(np.r_[d[i-3:i],d[i+1:i+4]])
    if d[i]>2.2 and d[i]>2.6*u+.8:print('sprung',n[i],round(float(d[i]),1),round(float(u),1))
m=max((L[i].mean()-L[i-1].mean(),n[i]) for i in range(1,len(L)));print('hellster Sprung',m)
