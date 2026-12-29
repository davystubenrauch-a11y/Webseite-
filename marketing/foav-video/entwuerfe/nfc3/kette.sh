until grep -q "BILD 1000" vollB.log 2>/dev/null; do sleep 20; pgrep -f "stadt.py|voll.sh" >/dev/null || { echo ABBRUCH; tail -5 vollA.log vollB.log; exit 1; }; done; sleep 5
mkdir -p film30; for i in 0 1 2 3; do node r30.js film30 14 $((i*238)):$(( i==3?950:(i+1)*238 )):2 > f$i.log 2>&1 & done; wait
ls film30 | wc -l; cat f?.log
ffmpeg -v error -y -framerate 30 -pattern_type glob -i 'film30/*.png' -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart nfc-30.mp4
python3 ../pruef.py nfc-30.mp4; echo NFC3-OK
