# fertig.sh <schritt 1|2> <ziel>
set -e; cd /tmp/claude-0/s/395870897372/scratchpad/netz; S=$1
python3 laterne.py; python3 spul.py $S; rm -rf g$S; mkdir g$S; i=0; ln_(){ ln -s ../$1 g$S/$(printf %04d $i).png; i=$((i+1)); }
for f in $(seq 0 $S 439); do ln_ film/f2/$(printf %04d $f).png; done
for f in $(seq 0 $S 488); do ln_ blender/voll/$(printf %04d $f).png; done
for f in $(seq 0 $S 59); do ln_ spul/$(printf %04d $f).png; done
for f in $(seq 0 $S 339); do ln_ film/ende/$(printf %04d $f).png; done
ffmpeg -v error -y -framerate $((60/S)) -i g$S/%04d.png -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset slow -crf 14 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart $2; ls -la $2; echo $i
