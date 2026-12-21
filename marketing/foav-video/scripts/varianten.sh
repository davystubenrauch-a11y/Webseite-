#!/usr/bin/env bash
# Rendert alle Hook-Varianten eines Videos: Der Teil ab Frame <schnitt> ist bei allen gleich und wird nur einmal gerechnet.
# scripts/varianten.sh <Id> <schnitt> <letzter Frame> <Endung> [<Endung> …]   Endung "" = Hauptvariante
set -e
cd "$(dirname "$0")/.."
id=$1; cut=$2; last=$3; shift 3
aufraeumen() { rm -rf /tmp/remotion-* /tmp/react-motion-*; }
node scripts/final.mjs "$id" --range=$cut-$last --name="teil-$id" >/dev/null 2>&1; aufraeumen
for v in "$@"; do
  node scripts/final.mjs "$id$v" --range=0-$((cut - 1)) --name="hook-$id$v" >/dev/null 2>&1; aufraeumen
  printf "file 'hook-%s.mp4'\nfile 'teil-%s.mp4'\n" "$id$v" "$id" > out/final/liste.txt
  # Bild ohne neuen Verlust aneinander, Ton (noch stumm) als eine durchgehende Spur.
  ffmpeg -v error -y -f concat -safe 0 -i out/final/liste.txt -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart "out/final/$id$v.mp4"
  echo "$id$v $(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets,width,height,avg_frame_rate -of csv=p=0 "out/final/$id$v.mp4") $(du -h "out/final/$id$v.mp4" | cut -f1)"
done
rm -f out/final/liste.txt out/final/hook-"$id"*.mp4 out/final/teil-"$id".mp4
