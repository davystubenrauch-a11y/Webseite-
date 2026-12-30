import cv2,sys,os,numpy as np
B='./mat/'
for n in sys.argv[1:]:
    F=sorted(os.listdir(B+n))[:90];a=[cv2.resize(cv2.imread(B+n+'/'+x,0),(270,480),interpolation=cv2.INTER_AREA).astype('f') for x in F]
    d=[float(np.abs(y-x).mean()) for x,y in zip(a,a[1:])];m=np.median([x for x in d if x>.15] or [0])
    print(n,len(os.listdir(B+n)),'doppelt %d%%'%(100*np.mean([x<.25*max(m,.2) for x in d])),[round(x,1) for x in d[:14]])
