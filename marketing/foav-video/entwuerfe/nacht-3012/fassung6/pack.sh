# pack.sh quelle ziel "von:bis ..." : in Haltephasen jedes 2. Bild weglassen, abspielfreundlich packen (Spitze begrenzt, jede Sekunde ein Vollbild)
W="1"; for r in $3; do a=${r%:*}; b=${r#*:}; W="$W*not(between(n\,$a\,$b)*mod(n\,2))"; done
ffmpeg -v error -y $1 -vf "select='$W',setpts=N/60/TB" -r 60 -c:v libx264 -preset medium -crf 16 -maxrate 14M -bufsize 14M -g 60 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart ../fertig/$2.mp4
