import subprocess
T=36.6
sfx=[('riser',0.0,0.5),('boom',0.85,0.9),('whoosh',3.05,0.8),('tap',5.55,0.8),('pop',3.62,0.5),('pop',4.62,0.5),('pop',5.02,0.5),('pop',5.42,0.5),('pop',5.92,0.5),('whoosh',6.95,0.9),('boom',8.6,0.6),('boom',9.85,0.8),
     ('whoosh',12.9,0.9),('whoosh',15.0,1.0),('pop',16.1,0.6),('pop',18.15,0.6),('tap',20.35,1.0),('ding',20.6,0.7),('whoosh',21.4,0.9),('whoosh',23.7,0.7),('whoosh',24.45,0.7),
     ('whoosh',26.9,0.9),('pop',28.54,0.6),('pop',29.42,0.6),('whoosh',30.2,0.8),('ding',30.5,0.5),('ding',30.88,0.5),('ding',31.26,0.5),('riser',31.1,0.6),('boom',32.65,1.0)]
inp=['-i','vo3.wav','-i','music3.wav']; fc=['[0:a]volume=1.6,apad,atrim=0:%s[vo]'%T,'[vo]asplit=2[v1][v2]','[1:a]volume=0.55[mu0]','[mu0][v2]sidechaincompress=threshold=0.04:ratio=5:attack=25:release=350[mu]']
names=[]
for k,(n,at,vol) in enumerate(sfx):
    inp+=['-i',n+'.wav']; fc.append(f'[{k+2}:a]volume={vol},adelay={int(at*1000)}:all=1[s{k}]'); names.append(f'[s{k}]')
fc.append(f"[v1][mu]{''.join(names)}amix=inputs={2+len(names)}:normalize=0,atrim=0:{T},afade=t=out:st={T-1.2}:d=1.2[a]")
subprocess.run(['ffmpeg','-y','-v','error',*inp,'-filter_complex',';'.join(fc),'-map','[a]','-ar','48000','raw.wav'],check=True)
o=subprocess.run(['ffmpeg','-i','raw.wav','-af','loudnorm=I=-14:TP=-1.5:print_format=summary','-f','null','-'],capture_output=True,text=True).stderr
ii=float(o.split('Input Integrated:')[1].split()[0]); g=-14-ii
subprocess.run(['ffmpeg','-y','-v','error','-i','raw.wav','-af',f'volume={g}dB,alimiter=limit=0.84:level=false','mix3.wav'],check=True)
o=subprocess.run(['ffmpeg','-i','mix3.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
print(o[o.rfind('Integrated'):][:400])
