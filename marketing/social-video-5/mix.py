import subprocess
M={"swipe":1.71,"type0":2.01,"tap1":6.44,"det":7.28,"das":7.73,"swipe2":11.98,"lost":14.12,"rw0":16.64,"tap3":18.01,"det2":18.46,"heart":20.41,"tap4":22.34,"q":23.7,"end":25.0}
fx=[('ding.wav',0.25,.7),('../sfx/whoosh.wav',M['swipe']-.1,1.2),('typing.wav',M['type0'],.9),('tap.wav',M['tap1'],1),('../sfx/whoosh.wav',M['det']-.15,1.1),('../sfx/boom.wav',M['das'],.7),
    ('../sfx/whoosh.wav',M['swipe2']-.1,1.4),('../sfx/pop.wav',M['lost'],.8),('rewind.wav',M['rw0'],1.1),('tap.wav',M['tap3'],1),('../sfx/boom.wav',M['det2'],1.1),('../sfx/whoosh.wav',M['det2']-.2,1.2),
    ('tap.wav',M['heart'],1),('../sfx/pop.wav',M['heart']+.05,.8),('tap.wav',M['tap4'],1),('ding.wav',M['tap4']+.35,.9),('../sfx/whoosh.wav',M['q'],1.0),('../sfx/pop.wav',M['end'],.7)]
inp=['-i','vo.mp3','-stream_loop','-1','-i','../music.mp3']; fc=[]
for i,(f,t,g) in enumerate(fx):
    inp+=['-i',f]; fc.append(f'[{i+2}]aresample=48000,aformat=channel_layouts=stereo,volume={g},adelay={int(t*1000)}|{int(t*1000)}[s{i}]')
fc.append('[0]aresample=48000,aformat=channel_layouts=stereo,adelay=250|250,volume=1.6,apad=whole_dur=28.4,asplit[vo1][vo2]')
fc.append("[1]aresample=48000,aformat=channel_layouts=stereo,atrim=0:28.4,volume='if(between(t,12.6,16.6),0.12,if(between(t,16.6,18.4),0.05,0.26))':eval=frame[mu0]")
fc.append('[mu0][vo2]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[mu]')
fc.append('[vo1][mu]'+''.join(f'[s{i}]' for i in range(len(fx)))+f'amix=inputs={len(fx)+2}:normalize=0,alimiter=limit=0.9,atrim=duration=28.4[a]')
subprocess.run(['ffmpeg','-y','-v','error',*inp,'-filter_complex',';'.join(fc),'-map','[a]','-c:a','pcm_s16le','mix-raw.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','mix-raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000','mix.wav'],check=True)
