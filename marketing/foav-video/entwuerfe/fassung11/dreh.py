# Warteschlange: Stuecke zu 60 Bildern, 4 Arbeiter; jedes Stueck wird sofort zu einem fast verlustfreien Film
import subprocess,sys,os,re,glob,shutil,concurrent.futures as F
N=int(os.environ.get('N','6')); jobs=[]
for a in sys.argv[1:]:
    f,_,r=a.partition(':'); E=int(re.search(r'ENDE=(\d+)',open(f+'.js').read())[1])
    subprocess.run(['python3','film.py',f],check=True); os.makedirs(f'roh/{f}',exist_ok=True)
    for s in range(0,E,60):
        z=f'roh/{f}/{s:04d}.mp4'
        if not os.path.exists(z): jobs.append((f,s,min(E,s+60),z))
def tu(j):
    f,a,b,z=j; d=f'roh/tmp-{f}-{a}'
    r=subprocess.run(['node','r.js',f,d,str(N),f'{a}:{b}:1'],capture_output=True,text=True)
    if len(glob.glob(d+'/*.jpg'))!=b-a: print('FEHLT',j,r.stdout[-300:],r.stderr[-300:],flush=True); return
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','60','-start_number',str(a),'-i',d+'/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','6','-pix_fmt','yuvj444p',z],check=True); shutil.rmtree(d); print(f,a,flush=True)
with F.ThreadPoolExecutor(4) as p: list(p.map(tu,jobs))
for f in sorted({j[0] for j in jobs}):
    t=sorted(glob.glob(f'roh/{f}/0*.mp4')+glob.glob(f'roh/{f}/1*.mp4')); open(f'roh/{f}/l.txt','w').write(''.join(f"file '{os.path.abspath(x)}'\n" for x in t))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'roh/{f}/l.txt','-vf','noise=c0s=2:c0f=t,scale=in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','15','-maxrate','16M','-bufsize','32M','-r','60','-movflags','+faststart',f'roh/{f}.mp4'],check=True); print('FILM',f,flush=True)
