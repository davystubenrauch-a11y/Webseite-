# python3 dreh.py <ordner> <von> <bis> <arbeiter>: Film in Stuecken zu 40 Bildern rechnen
import subprocess,os,sys,glob
from concurrent.futures import ThreadPoolExecutor
O,A,E,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);os.makedirs(O,exist_ok=True);B=40
def j(a):
    b=min(E,a+B);z=f'{O}/{a:04d}.mp4'
    if os.path.exists(z):return
    d=f'{O}/t{a:04d}';subprocess.run(['node','f.js',d,'12',f'{a}:{b}:1'],check=True,stdout=subprocess.DEVNULL);assert len(glob.glob(d+'/*.jpg'))==b-a
    subprocess.run(f'ffmpeg -v error -y -framerate 60 -start_number {a} -i {d}/%04d.jpg -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:v libx264 -preset fast -crf 11 {z}.t.mp4 && mv {z}.t.mp4 {z}',shell=True,check=True)
    for x in glob.glob(d+'/*.jpg'):os.remove(x)
    os.rmdir(d);print(a,flush=True)
with ThreadPoolExecutor(N) as p:list(p.map(j,range(A,E,B)))
print('FERTIG')
