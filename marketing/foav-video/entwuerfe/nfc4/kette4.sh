while pgrep -f "stadt.py f=" >/dev/null; do sleep 5; done
[ $(ls voll | grep -c '^1[1-3]') = 97 ] || { echo "FEHLT Stadt: $(ls voll | grep -c '^1[1-3]')"; exit 1; }
python3 film.py; rm -rf film30
(node r30.js film30 14 0:262:2 & node r30.js film30 14 262:524:2 & node r30.js film30 14 524:786:2 & node r30.js film30 14 786:1046:2 & wait)
ls film30 | wc -l
ffmpeg -v error -y -framerate 30 -pattern_type glob -i 'film30/*.png' -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart nfc4.mp4
python3 ../pruef.py nfc4.mp4
ffmpeg -v error -y -i nfc4.mp4 -vf "select='not(mod(n,11))',scale=182:-1,tile=11x5" -vsync 0 -frames:v 1 bogen4.jpg
ffmpeg -v error -y -i nfc4.mp4 -vf "select='between(n,376,420)*not(mod(n,3))+between(n,466,522)*not(mod(n,4))',scale=222:-1,tile=9x4" -vsync 0 -frames:v 1 fahrt4.jpg
