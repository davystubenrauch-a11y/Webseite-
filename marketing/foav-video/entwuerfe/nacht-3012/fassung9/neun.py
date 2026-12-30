import re,json,subprocess,sys,os,shutil
F='../fertig'
def lies(p):
    s=open(p).read();E=int(re.search(r'ENDE=(\d+)',s)[1]);m=re.search(r'const ZT=(\[.*?\]);',s)
    return E,(json.loads(m[1]) if m else list(range(E+1)))
P={'zeig2':('roh-zeig2b','FOAV-Wir-machen-dich-sichtbar-v6',[('n',0,184),('a',184,None)]),
'feed2':('roh-feed2b','Werbevideo-Ein-Film-laeuft-ueberall-v6',[('n',0,206),('a',206,None)]),
'such3':('roh-such3b','Website-Jemand-sucht-dich-v7',[('n',96,262),('a',262,None),('a',0,96)]),
'laden2':('roh-laden4','Werbevideo-Aus-Fotos-wird-ein-Film-v5',[('n',0,740),('a',740,1176),('n',1176,None)]),
'regler2':('roh-regler2b','Rendering-Ein-Foto-genuegt-v5',[('n',0,650),('a',650,None)]),
'nachts':('roh-nachts','Website-Nachts-arbeiten-v3',[('n',0,1236),('a',1236,None)])}
C='-r 60 -c:v libx264 -preset fast -crf 8 -color_primaries bt709 -color_trc bt709 -colorspace bt709'.split()
for film in sys.argv[1:]:
    roh,ziel,T=P[film];EN,ZN=lies(film+'/regie.js');EA,ZA=lies('sicher/'+film+'/regie.js')
    vor=round(ZN[96]) if film=='such3' else 0
    d=film+'/n9';shutil.rmtree(d,ignore_errors=True);fl=[];nm=[];stand=0;pr=[]
    for k,(art,a,b) in enumerate(T):
        Z,E=(ZN,EN) if art=='n' else (ZA,EA);x=round(Z[a]);y=E if b is None else round(Z[b])
        if art=='n':
            x=(x-vor);y=(y-vor);q=(y-x+3)//4
            pr=[subprocess.Popen(['node','r.js',f'n9_{k}','14',f'{x+i*q}:{min(y,x+i*q+q)}:1'],cwd=film,stdout=subprocess.DEVNULL) for i in range(4) if x+i*q<y]
            if any(p.wait() for p in pr): sys.exit('Renderfehler '+film)
            fl.append((['-framerate','60','-start_number',str(x),'-i',f'{film}/n9_{k}/%04d.png'],'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p'))
        else: fl.append((['-i',f'{F}/{roh}.mp4'],f'trim=start_frame={x}:end_frame={y}'))
        nm.append((art,x,y,'ab',stand));stand+=y-x
    I=[z for f in fl for z in f[0]];G=';'.join(f'[{i}]{f[1]},setpts=PTS-STARTPTS[v{i}]' for i,f in enumerate(fl))+';'+''.join(f'[v{i}]' for i in range(len(fl)))+f'concat=n={len(fl)}'
    r=f'{F}/roh9-{film}.mp4';subprocess.run(['ffmpeg','-v','error','-y',*I,'-filter_complex',G,*C,r],check=True)
    subprocess.run(f'ffmpeg -v error -y -i {r} -vf noise=c0s=2:c0f=t -r 60 -c:v libx264 -preset medium -crf 15 -maxrate 16M -bufsize 16M -g 60 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart {F}/{ziel}.mp4',shell=True,check=True)
    print(film,ziel,nm,stand,flush=True);subprocess.run(['python3','../pruef.py',f'{F}/{ziel}.mp4'])
    for k in range(3): shutil.rmtree(f'{film}/n9_{k}',ignore_errors=True)
