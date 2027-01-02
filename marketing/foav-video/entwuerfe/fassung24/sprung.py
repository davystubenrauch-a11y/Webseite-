import sys,cv2,numpy as np,glob
from concurrent.futures import ThreadPoolExecutor as E
F=sorted(glob.glob(sys.argv[1]+'/*.jpg'));print(len(F))
S=list(E(4).map(lambda f:cv2.imread(f,cv2.IMREAD_REDUCED_GRAYSCALE_8).astype('f4'),F))
d=np.array([np.abs(a-b).mean() for a,b in zip(S,S[1:])])
for i in range(2,len(d)-2):
    n=np.median(np.r_[d[max(0,i-4):i],d[i+1:i+5]])
    if d[i]>2.2*n+1.2: print('Sprung',i,i+1,round(float(d[i]),2),'sonst',round(float(n),2))
st=[i for i in range(len(d)) if d[i]<.03]; print('stehend',len(st),st[:40])
