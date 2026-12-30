# hg.py mp4.. : wie viel bewegt sich am Rand (Hintergrund) und insgesamt, 15 Bilder/s
import sys,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
def m(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-vf','fps=15,scale=108:192','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.uint8).reshape(-1,192,108).astype(float);d=np.abs(np.diff(a,axis=0))
    k=np.ones((192,108),bool);k[34:158,16:92]=False
    e=d[:,k].mean(1);g=d.mean((1,2));return f"{p.split('/')[-1][:34]:36} Rand mittel {e.mean():5.2f}  Rand steht {np.mean(e<.5)*100:3.0f}%  ganz {g.mean():5.2f}  steht {np.mean(g<.5)*100:3.0f}%"
with ThreadPoolExecutor(4) as x:
    for z in x.map(m,sys.argv[1:]):print(z)
