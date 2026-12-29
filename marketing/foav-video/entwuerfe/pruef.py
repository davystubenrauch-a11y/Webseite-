import subprocess,sys,numpy as np
f=sys.argv[1]
print(subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=width,height,r_frame_rate,nb_read_packets,pix_fmt','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip())
b=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=108:192','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(b,'uint8').reshape(-1,192,108).astype('f');d=np.abs(np.diff(a,axis=0)).mean((1,2));n=len(a)
print('Schleife',round(float(np.abs(a[-1]-a[0]).mean()),2),'Nachbarn',d[-1].round(2),d[0].round(2))
s=[(i+1,round(float(d[i]),1)) for i in range(1,len(d)-1) if d[i]>9 and d[i]>3*max(d[i-1],d[i+1],.5)];print('Spruenge',s)
q=d<.6;r=[];i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]:j+=1
        if j-i>15:r.append((i,j))
        i=j
    i+=1
print('ruhig',r)
