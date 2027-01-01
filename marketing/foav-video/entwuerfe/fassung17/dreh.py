import subprocess,os,sys,glob
from concurrent.futures import ThreadPoolExecutor
os.makedirs('roh',exist_ok=True);E=1200;B=40
def j(a):
    z=f'roh/{a:04d}.mp4'
    if os.path.exists(z):return
    d=f'tmp{a:04d}';subprocess.run(['node','r.js',d,'12',f'{a}:{min(E,a+B)}:1'],check=True,stdout=subprocess.DEVNULL)
    assert len(glob.glob(d+'/*.jpg'))==min(E,a+B)-a
    subprocess.run(f'ffmpeg -v error -y -framerate 60 -start_number {a} -i {d}/%04d.jpg -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:v libx264 -preset fast -crf 11 {z}.t.mp4 && mv {z}.t.mp4 {z} && rm -r {d}',shell=True,check=True);print(a,flush=True)
with ThreadPoolExecutor(4) as p:list(p.map(j,range(0,E,B)))
open('roh/l.txt','w').write(''.join(f"file '{a:04d}.mp4'\n" for a in range(0,E,B)));subprocess.run('ffmpeg -v error -y -f concat -i roh/l.txt -c copy roh.mp4',shell=True,check=True);print('FERTIG')
