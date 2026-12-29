# alles.sh <bilder gesamt> <unterbilder> : vier Prozesse, fertige Bilder bleiben
rm -rf voll; for k in 0 1 2 3; do node r.js voll $2 $k:$1:4 & done; wait; ls voll | wc -l
ffmpeg -v error -y -framerate 60 -i voll/%04d.png -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart stumm.mp4; ls -la stumm.mp4
