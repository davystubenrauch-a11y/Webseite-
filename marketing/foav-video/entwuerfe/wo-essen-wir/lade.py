import json,subprocess,concurrent.futures as cf,sys
L=json.load(open('l.json'))
def g(i):
    s=L[i][0]
    for q in ('1080p','720p'):
        c=subprocess.run(['curl','-s','-m','45','-o',f'v/{i}.mp4','-w','%{http_code}',f'https://cdn.coverr.co/videos/{s}/{q}.mp4'],capture_output=True,text=True).stdout
        if c=='200': break
    p=subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height,r_frame_rate:format=duration','-of','csv=p=0',f'v/{i}.mp4'],capture_output=True,text=True).stdout.replace('\n',' ')
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'v/{i}.mp4','-vf','fps=1,scale=320:180:force_original_aspect_ratio=decrease,pad=320:180,tile=8x1','-frames:v','1',f'v/{i}.jpg'])
    return i,c,p,s
with cf.ThreadPoolExecutor(8) as e:
    for r in e.map(g,[int(x) for x in sys.argv[1:]]): print(*r)
