import subprocess
T=35.0
sfx=[('riser',0.0,0.5),('boom',0.85,0.9),('whoosh',3.05,0.8),('whoosh',5.35,0.9),('boom',7.0,0.6),('pop',7.58,0.5),('pop',7.97,0.5),('pop',8.36,0.5),('pop',8.75,0.5),
     ('whoosh',11.3,0.9),('whoosh',13.4,1.0),('pop',14.5,0.6),('pop',16.55,0.6),('tap',18.75,1.0),('ding',19.0,0.7),('whoosh',19.8,0.9),('whoosh',22.1,0.7),('whoosh',22.85,0.7),
     ('whoosh',25.3,0.9),('pop',26.94,0.6),('pop',27.82,0.6),('whoosh',28.6,0.8),('ding',28.9,0.5),('ding',29.28,0.5),('ding',29.66,0.5),('riser',29.5,0.6),('boom',31.05,1.0)]
inp=['-i','vo-a.mp3','-i','music.wav']; fc=['[0:a]adelay=1000:all=1,volume=1.6,apad,atrim=0:%s[vo]'%T,'[vo]asplit=2[v1][v2]','[1:a]volume=0.55[mu0]','[mu0][v2]sidechaincompress=threshold=0.04:ratio=5:attack=25:release=350[mu]']
names=[]
for k,(n,at,vol) in enumerate(sfx):
    inp+=['-i',n+'.wav']; fc.append(f'[{k+2}:a]volume={vol},adelay={int(at*1000)}:all=1[s{k}]'); names.append(f'[s{k}]')
fc.append(f"[v1][mu]{''.join(names)}amix=inputs={2+len(names)}:normalize=0,atrim=0:{T},afade=t=out:st={T-1.2}:d=1.2[a]")
subprocess.run(['ffmpeg','-y','-v','error',*inp,'-filter_complex',';'.join(fc),'-map','[a]','-ar','48000','raw.wav'],check=True)
o=subprocess.run(['ffmpeg','-i','raw.wav','-af','loudnorm=I=-14:TP=-1.5:print_format=summary','-f','null','-'],capture_output=True,text=True).stderr
ii=float(o.split('Input Integrated:')[1].split()[0]); g=-14-ii
subprocess.run(['ffmpeg','-y','-v','error','-i','raw.wav','-af',f'volume={g}dB,alimiter=limit=0.84:level=false','mix.wav'],check=True)
o=subprocess.run(['ffmpeg','-i','mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
print(o[o.rfind('Integrated'):][:400])
