# UGC "Max" v2: ruhiger, mit Stimme, ohne KI-Schild im Bild (Kennzeichnung über Plattform-Häkchen)
import subprocess, json
T=25.2
# VO-Abschnitte (Quelle a-b) -> Zeitpunkt
VO=[(0.0,2.41,0.3),(2.78,4.83,3.5),(5.10,6.89,5.6),(7.16,8.92,7.5),(9.27,11.49,9.6),
    (11.87,12.88,12.7),(13.14,14.93,13.75),(15.22,16.93,15.6),(17.29,19.81,17.95),(20.08,23.87,20.6)]
SUB=[('hook',0,3.2,'top'),('s2a',3.5,5.55),('s2b',5.6,7.4),('s2c',7.5,9.3),('s3',9.6,12.0),('s4',12.7,13.7),('s5',13.75,15.55),('s6',15.6,17.8)]
SFX=[('err.wav',3.55,0.9),('../story/tap.wav',5.4,1.2),('../story/tap.wav',15.6,1.2),('../story/ding.wav',15.85,0.8),('../sfx/whoosh.wav',12.45,0.45)]
inp=['-ss','0','-t','3.2','-i','clip1.mp4','-i','screen/alt-1x.mp4','-ss','1.3','-t','3.3','-i','clip2.mp4','-i','screen/neu-1x.mp4','-loop','1','-t','7.4','-i','f/outro.png']
fc=['[0:v]fps=30,scale=1080:1920,setsar=1,trim=duration=3.2,setpts=PTS-STARTPTS[a]',
    '[1:v]fps=30,scale=1080:1920,setsar=1,split[b1][b2]','[b1]trim=0:0.6,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1.3[b1h]','[b2]trim=0.6:3.9,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=0.9[b2h]','[b1h][b2h]concat=n=2:v=1:a=0,trim=duration=6.1,setpts=PTS-STARTPTS[b]',
    '[2:v]fps=30,scale=1080:1920,setsar=1,trim=duration=3.3,setpts=PTS-STARTPTS[c]',
    '[3:v]fps=30,scale=1080:1920,setsar=1,tpad=start_mode=clone:start_duration=0.75:stop_mode=clone:stop_duration=0.25,trim=duration=5.2,setpts=PTS-STARTPTS[d]',
    '[4:v]fps=30,scale=1080:1920,setsar=1,format=yuv420p[e]',
    '[a][b][c][d][e]concat=n=5:v=1:a=0,format=yuv420p[v0]']
last='v0'; n=5
for i,s in enumerate(SUB):
    inp+=['-loop','1','-t',str(T),'-i',f'f/{s[0]}.png']
    fc.append(f"[{last}][{n}:v]overlay=enable='between(t,{s[1]},{s[2]})'[v{i+1}]"); last=f'v{i+1}'; n+=1
fc.append(f'[{last}]null[vout]')
subprocess.run(['ffmpeg','-y','-v','error',*inp,'-filter_complex',';'.join(fc),'-map','[vout]','-r','30','-t',str(T),'-c:v','libx264','-crf','18','-preset','slow','-pix_fmt','yuv420p','-an','vid2.mp4'],check=True)
# Ton
ai=['-i','vo2.wav','-ss','0','-t','3.2','-i','clip1.mp4','-ss','1.3','-t','3.3','-i','clip2.mp4','-ss','2','-i','../music.mp3']
af=[]; mix=[]
k=0
for a,b,at in VO:
    af.append(f'[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,adelay={int(at*1000)}|{int(at*1000)}[vo{k}]'); mix.append(f'[vo{k}]'); k+=1
af.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,apad=whole_dur={T}[voice]")
af.append('[voice]asplit=2[vmix][vsc]')
af.append('[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.35,afade=t=out:st=3.0:d=0.2[amb1]')
af.append('[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.18,aloop=loop=2:size=153600,atrim=0:6.1,afade=t=out:st=5.8:d=0.3,adelay=3200|3200[amb2]')
af.append('[2:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.35,afade=t=in:d=0.1,afade=t=out:st=3.1:d=0.2,adelay=9300|9300[amb3]')
af.append(f'[3:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.3,volume=0.5,afade=t=out:st={T-12.6-1.2}:d=1.2,adelay=12600|12600,apad=whole_dur={T}[mus]')
af.append('[mus][vsc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[mduck]')
idx=4; sx=[]
for f,at,v in SFX:
    ai+=['-i',f]; af.append(f'[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,volume={v},adelay={int(at*1000)}|{int(at*1000)}[x{idx}]'); sx.append(f'[x{idx}]'); idx+=1
af.append(f"[vmix][amb1][amb2][amb3][mduck]{''.join(sx)}amix=inputs={5+len(sx)}:normalize=0:duration=longest,apad=whole_dur={T},atrim=0:{T}[aout]")
subprocess.run(['ffmpeg','-y','-v','error',*ai,'-filter_complex',';'.join(af),'-map','[aout]','-ar','48000','raw2.wav'],check=True)
j=subprocess.run(['ffmpeg','-i','raw2.wav','-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,text=True).stderr
d=json.loads(j[j.rindex('{'):j.rindex('}')+1]); g=-14-float(d['input_i'])
subprocess.run(['ffmpeg','-y','-v','error','-i','raw2.wav','-af',f'volume={g}dB,alimiter=limit=0.8:attack=2:release=60:level=false','-ar','48000','norm2.wav'],check=True)
subprocess.run(['ffmpeg','-y','-v','error','-i','vid2.mp4','-i','norm2.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','foav-ugc-max-v3.mp4'],check=True)
