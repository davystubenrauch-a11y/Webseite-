# teil.sh film name teilbilder a:b ... : nur Stuecke neu, dann packen und messen
cd $1; N=$2; K=$3; shift 3; python3 film.py; for r in $*; do node r.js voll $K $r:1 & done; wait
ffmpeg -v error -y -framerate 60 -pattern_type glob -i 'voll/*.png' -c:v libx264 -preset medium -crf 14 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart ../../fertig/$N.mp4
python3 ../../pruef.py ../../fertig/$N.mp4
