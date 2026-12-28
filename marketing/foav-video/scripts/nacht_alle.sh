#!/bin/bash
# alle.sh <Name:Bilder> … : rechnet jeden Film in vier Teilen gleichzeitig, fügt zusammen, legt Ton dazu
cd "$(dirname "$0")/.."; S=out/rechnen; mkdir -p $S
for x in "$@"; do n=${x%:*}; N=${x#*:}; q=$((N/4)); t0=$(date +%s); P=()
 for i in 0 1 2 3; do a=$((i*q)); b=$(( i==3 ? N-1 : a+q-1 )); (node scripts/final.mjs M-$n --range=$a-$b --crf=14 --png --kerne=1 --name=$n-$i >$S/r-$n-$i.log 2>&1) & P+=($!); sleep 4; done
 ok=1; for i in 0 1 2 3; do wait ${P[$i]} || { echo "Fehler $n Teil $i"; tail -3 $S/r-$n-$i.log; ok=0; }; done
 [ $ok = 1 ] || continue
 for i in 0 1 2 3; do echo "file '$PWD/out/final/$n-$i.mp4'"; done > $S/$n.txt
 ffmpeg -v error -y -f concat -safe 0 -i $S/$n.txt -c:v copy -an out/final/M-$n.mp4 && python3 scripts/ton_nacht.py $n --mux 2>&1 | grep Töne
 rm -rf /tmp/remotion-webpack-bundle-*; echo "FERTIG $n $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 out/final/M-$n.mp4) Bilder, $(( $(date +%s)-t0 )) s"
done
