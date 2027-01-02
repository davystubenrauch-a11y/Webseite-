# Blender-Bilder + genaue Tiefe uebernehmen: python3 ausmond.py name:bild:npy ...
import sys,numpy as np,json
from PIL import Image
for a in sys.argv[1:]:
    n,b,t=a.split(':');Image.open(b).convert('RGB').resize((1440,2560),Image.LANCZOS).save(f'b/{n}.jpg',quality=96);z=np.load(t);zl=z[z<900];z=np.where(z>900,zl.max(),z);r=z/z.min();K=1/r.max();d=(1/r-K)/(1-K);print(n,K)
    v=(d*65535).astype('uint16');Image.fromarray(np.dstack([v>>8,v&255,v*0]).astype('uint8')).save(f't/{n}.png')
