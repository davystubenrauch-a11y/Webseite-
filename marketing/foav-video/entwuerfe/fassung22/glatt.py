# duenne nahe Dinge (Lampenkabel) auf die Tiefe dahinter setzen: python3 glatt.py name v0 v1 radius
import sys,numpy as np
from PIL import Image
from scipy.ndimage import grey_opening,gaussian_filter
n,a,b,r=sys.argv[1],*map(float,sys.argv[2:5]);r=int(r)
i=np.array(Image.open(f't/{n}.png').convert('RGB')).astype(float);d=(i[...,0]*256+i[...,1])/65535
o=gaussian_filter(grey_opening(d,(r,r)),2);y=np.linspace(0,1,d.shape[0])[:,None];w=np.clip((b-y)/.05,0,1)*np.clip((y-a)/.03+1,0,1);d=d*(1-w)+np.minimum(d,o)*w
v=(d*65535).astype('uint16');Image.fromarray(np.dstack([v>>8,v&255,v*0]).astype('uint8')).save(f't/{n}.png')
