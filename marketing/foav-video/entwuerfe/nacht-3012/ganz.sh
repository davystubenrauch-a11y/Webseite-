# ganz.sh film name [teilbilder] : rendern 60 fps, 4 Teile, messen, Bogen
cd $1; python3 film.py; E=$(grep -o 'ENDE=[0-9]*' regie.js | head -1 | cut -d= -f2); rm -rf voll; q=$(( (E+3)/4 ))
for i in 0 1 2 3; do b=$((i*q+q)); [ $b -gt $E ] && b=$E; node r.js voll ${3:-14} $((i*q)):$b:1 & done; wait
ls voll | wc -l; ffmpeg -v error -y -framerate 60 -pattern_type glob -i 'voll/*.png' -c:v libx264 -preset medium -crf 14 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart ../../fertig/$2.mp4
python3 ../../pruef.py ../../fertig/$2.mp4; ffmpeg -v error -y -i ../../fertig/$2.mp4 -vf "select='not(mod(n,$(( (E+47)/48 ))))',scale=166:-1,tile=12x4" -vsync 0 -frames:v 1 bogen.jpg; rm -r voll
