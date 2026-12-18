#!/bin/bash
# UGC-Reel "Max vor dem Café": 0-3 Clip1 | 3-6 Screen alt | 6-8 Clip2 | 8-12 Screen neu | 12-14 Outro
set -e
C1S=${C1S:-0}; C2S=${C2S:-0.5}; C2D=${C2D:-2.0}
S=../story; F=f
T2=$(python3 -c "print(6+$C2D)"); T3=$(python3 -c "print($T2+4)"); T4=$(python3 -c "print($T3+2)")
ffmpeg -y -v error \
 -ss $C1S -t 3 -i clip1.mp4 \
 -i screen/screen-alt.mp4 \
 -ss $C2S -t $C2D -i clip2.mp4 \
 -t 4 -i screen/screen-neu.mp4 \
 -loop 1 -t 2 -i $F/outro.png \
 -loop 1 -t $T4 -i $F/hook.png -loop 1 -t $T4 -i $F/neu.png -loop 1 -t $T4 -i $F/lab.png \
 -filter_complex "
 [0:v]scale=1080:1920,setsar=1,fps=30,trim=duration=3,setpts=PTS-STARTPTS[v0];
 [1:v]scale=1080:1920,setsar=1,fps=30,trim=duration=3,setpts=PTS-STARTPTS[v1];
 [2:v]scale=1080:1920,setsar=1,fps=30,trim=duration=$C2D,setpts=PTS-STARTPTS[v2];
 [3:v]scale=1080:1920,setsar=1,fps=30,trim=duration=4,setpts=PTS-STARTPTS[v3];
 [4:v]scale=1080:1920,setsar=1,fps=30,format=yuv420p[v4];
 [v0][v1][v2][v3][v4]concat=n=5:v=1:a=0,format=yuv420p[cat];
 [cat][5:v]overlay=enable='lt(t,3)'[o1];
 [o1][6:v]overlay=enable='between(t,$T2,$T2+2)'[o2];
 [o2][7:v]overlay=enable='lt(t,3)+between(t,6,$T2)'[vout]" \
 -map "[vout]" -r 30 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -an vid.mp4
# Ton
ffmpeg -y -v error -ss $C1S -t 3 -i clip1.mp4 -ss $C2S -t $C2D -i clip2.mp4 -i err.wav -i $S/tap.wav -i $S/typing.wav -i $S/ding.wav -ss 2 -i ../music.mp3 -i ../sfx/whoosh.wav -filter_complex "
 [0:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.5,afade=t=out:st=2.85:d=0.15[a0];
 [0:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.3,apad=whole_dur=3[amb];
 [1:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.6,afade=t=in:d=0.05,afade=t=out:st=$(python3 -c "print($C2D-0.12)"):d=0.12,adelay=6000|6000[a2];
 [amb]adelay=3000|3000[ambd];
 [2:a]volume=0.9,adelay=3270|3270[e];
 [3:a]asplit=2[t1][t2];
 [t1]volume=1.2,adelay=3690|3690[ta];
 [t2]volume=1.2,adelay=$(python3 -c "print(int(($T2+2.25)*1000))")|$(python3 -c "print(int(($T2+2.25)*1000))")[tb];
 [4:a]atrim=0:0.45,volume=0.7,adelay=3000|3000[ty];
 [5:a]volume=0.8,adelay=$(python3 -c "print(int(($T2+2.45)*1000))")|$(python3 -c "print(int(($T2+2.45)*1000))")[d];
 [6:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.25,volume=1.0,afade=t=out:st=$(python3 -c "print($T4-$T2-0.6)"):d=0.6,adelay=$(python3 -c "print(int($T2*1000))")|$(python3 -c "print(int($T2*1000))")[m];
 [7:a]volume=0.5,adelay=$(python3 -c "print(int(($T2-0.15)*1000))")|$(python3 -c "print(int(($T2-0.15)*1000))")[w];
 [a0][a2][ambd][e][ta][tb][ty][d][m][w]amix=inputs=10:normalize=0:duration=longest,apad=whole_dur=$T4,atrim=0:$T4,alimiter=limit=0.9[aout]" -map "[aout]" -ar 48000 raw.wav
J=$(ffmpeg -i raw.wav -af loudnorm=I=-14:TP=-1.5:LRA=20:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
MI=$(echo "$J"|python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_i'])"); MT=$(echo "$J"|python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_tp'])"); ML=$(echo "$J"|python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_lra'])"); MH=$(echo "$J"|python3 -c "import json,sys;d=json.load(sys.stdin);print(d['input_thresh'])")
G=$(python3 -c "print(-14-($MI)+2.8)")
ffmpeg -y -v error -i raw.wav -af "volume=${G}dB,alimiter=limit=0.78:attack=2:release=60:level=false" -ar 48000 norm.wav
ffmpeg -y -v error -i vid.mp4 -i norm.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart foav-ugc-max.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 foav-ugc-max.mp4
