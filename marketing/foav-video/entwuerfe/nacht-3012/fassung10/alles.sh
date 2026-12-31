python3 dreh.py nachts hotel cup suche rend foav > roh/log.txt 2>&1
cd ../nfc10; (node r30.js neu30 10 276:362:2 & node r30.js neu30 10 362:446:2 & node r30.js neu30 10 500:596:2 & node r30.js neu30 10 596:690:2 & wait); (node r30.js neu30 10 876:926:2 & node r30.js neu30 10 926:976:2 & wait)
cp neu30/0974.png ../n6/mat/nfcletzt.png; cd ../n10; python3 dreh.py nfcend >> roh/log.txt 2>&1
python3 - <<'P'
import os,subprocess
a='../nfc4/film30/%04d.png';b='../nfc10/neu30/%04d.png';o=open('roh/nfc.txt','w');n=0
for f in range(0,976,2):
    if 164<=f<232 and (f//2)%2: continue
    p=(b if os.path.exists(b%f) else a)%f; assert os.path.exists(p),p
    o.write(f"file '{os.path.abspath(p)}'\nduration 0.0333333\n"); n+=1
o.close()
subprocess.run("ffmpeg -v error -y -f concat -safe 0 -i roh/nfc.txt -i roh/nfcend.mp4 -filter_complex '[0:v]fps=60,trim=end_frame=%d,setpts=N/60/TB,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,noise=c0s=2:c0f=t,setsar=1[a];[1:v]setsar=1,format=yuv420p[b];[a][b]concat=n=2:v=1[v]' -map '[v]' -r 60 -c:v libx264 -preset slow -crf 15 -maxrate 16M -bufsize 32M -movflags +faststart roh/nfc.mp4"%(n*2),shell=True,check=True); print('nfc',n*2)
P
