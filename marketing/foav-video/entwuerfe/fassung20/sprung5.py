import subprocess,numpy as np
r=subprocess.run(['ffmpeg','-v','error','-i','stumm.mp4','-vf','scale=108:192','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
B=np.frombuffer(r,np.uint8).reshape(-1,192,108).astype(float);d=abs(np.diff(B,axis=0)).mean((1,2));print(len(B))
for i in range(2,len(d)-2):
    u=np.median([d[i-2],d[i-1],d[i+1],d[i+2]])
    if d[i]>2*u+.8: print('Sprung',i+1,round(d[i],1),round(u,1))
    if d[i]<.02: print('steht',i+1)
