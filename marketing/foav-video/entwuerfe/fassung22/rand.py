# Vordergrund etwas aufweiten, damit Kanten zum Gegenstand gehoeren: python3 rand.py name...  (t/roh bleibt erhalten)
import sys,os,shutil,numpy as np
from PIL import Image
from scipy.ndimage import grey_dilation,gaussian_filter,median_filter
os.makedirs('t/roh',exist_ok=True)
for n in sys.argv[1:]:
    r=f't/roh/{n}.png'
    if not os.path.exists(r): shutil.copy(f't/{n}.png',r)
    i=np.array(Image.open(r).convert('RGB')).astype(float);d=(i[...,0]*256+i[...,1])/65535
    d=median_filter(d,5);d=grey_dilation(d,footprint=np.hypot(*np.mgrid[-4:5,-4:5])<=4.2);d=gaussian_filter(d,1.1);v=(d*65535).astype('uint16')
    Image.fromarray(np.dstack([v>>8,v&255,v*0]).astype('uint8')).save(f't/{n}.png')
