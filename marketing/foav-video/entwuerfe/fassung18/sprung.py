import subprocess,numpy as np,sys,glob
from concurrent.futures import ThreadPoolExecutor
def j(z):
    a=int(z[4:8]);r=subprocess.run(['ffmpeg','-v','error','-i',z,'-vf','scale=108:192','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    return a,np.frombuffer(r,np.uint8).reshape(-1,192,108).astype(float)
t=sorted(ThreadPoolExecutor(2).map(j,sorted(glob.glob('roh/????.mp4'))),key=lambda x:x[0])
B=np.concatenate([x[1] for x in t]);n=t[0][0];d=abs(np.diff(B,axis=0)).mean((1,2))
print(len(B),'Start',n)
for i in range(2,len(d)-2):
    u=np.median([d[i-2],d[i-1],d[i+1],d[i+2]])
    if d[i]>2.5*u+1.2: print('Sprung',n+i+1,round(d[i],1),round(u,1))
    if d[i]<.02: print('steht',n+i+1)
