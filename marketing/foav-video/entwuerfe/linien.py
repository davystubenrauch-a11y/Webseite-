# Kanten des Hauses als Strecken (1080x1920) fuer den Film „Leer.“: python3 linien.py hoch-tag.jpg strecken.js
import cv2,json,sys,numpy as np
g=cv2.resize(cv2.imread(sys.argv[1],0),(1080,1920),interpolation=cv2.INTER_AREA);g=cv2.GaussianBlur(g,(0,0),1.1)
L=cv2.createLineSegmentDetector(cv2.LSD_REFINE_ADV).detect(g)[0].reshape(-1,4)
n=np.hypot(L[:,2]-L[:,0],L[:,3]-L[:,1]);k=(n>26)&(np.maximum(L[:,1],L[:,3])<1500);L,n=L[k],n[k];o=np.argsort(-n)[:900]
open(sys.argv[2],'w').write('const SEG='+json.dumps([[round(float(v),1) for v in L[i]] for i in o]));print(len(o),n[o].min())
