cd /tmp/claude-0/s/395870897372/scratchpad/passt; export SUB=6
for i in 0 1 2 3; do python3 film.py aus 1 "[f for f in range(1215) if f%4==$i]" & done; wait
ls aus | wc -l
B="-pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709:out_range=tv -movflags +faststart -c:v libx264 -preset medium"
ffmpeg -v error -y -framerate 60 -i aus/%04d.jpg $B -crf 15 ../fertig/12-Passt-das.mp4
ffmpeg -v error -y -framerate 60 -i aus/%04d.jpg $B -crf 21 -maxrate 12M -bufsize 24M ../fertig/12-Passt-das-App.mp4
ls -la ../fertig/12*
