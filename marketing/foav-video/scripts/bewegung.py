import subprocess,sys,json,numpy as np,cv2
f=sys.argv[1]; p=json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','json',f],capture_output=True,text=True).stdout)['streams'][0]
w=p['width'];h=p['height'];k=240/max(w,h);W=int(w*k)//2*2;H=int(h*k)//2*2
r=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'fps=15,scale={W}:{H}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
a=np.frombuffer(r,np.uint8).reshape(-1,H,W); d=cv2.DISOpticalFlow_create(1); v=[];c=[]
for i in range(len(a)-1):
    fl=np.hypot(*np.moveaxis(d.calc(a[i],a[i+1],None),2,0)); v.append(fl.mean()/240*100*15); c.append((np.abs(a[i+1].astype(int)-a[i])>8).mean()*100)
v=np.array(v);c=np.array(c)
print(f.split('/')[-1],f'{len(a)/15:.1f}s  Tempo {v.mean():.1f}  Median {np.median(v):.1f}  bewegte Flaeche {c.mean():.0f}% Median {np.median(c):.0f}%  ruhige Zeit {(c<8).mean()*100:.0f}%')
print('  je halbe s:',' '.join(str(int(c[i:i+8].mean())) for i in range(0,len(c),8)))
