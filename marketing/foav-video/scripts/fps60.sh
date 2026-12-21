#!/bin/bash
# npm run fps60 -- public/plates/<name>.mp4 [weitere …]
# Rechnet ein Video auf 60 Bilder pro Sekunde um und legt die Fassung daneben ab (<name>-60.mp4).
# Die Zwischenbilder werden aus der Bewegung berechnet (ffmpeg minterpolate), nicht verdoppelt:
# So läuft eine Kamerafahrt mit 24 oder 25 Bildern pro Sekunde im 60er-Film ohne Ruckeln.
# Vorhandene Dateien werden nie überschrieben. Länge bleibt gleich (auf ein Bild genau).
set -euo pipefail
for src in "$@"; do
  out="${src%.mp4}-60.mp4"
  if [ -e "$out" ]; then echo "vorhanden, übersprungen: $out"; continue; fi
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
  frames=$(python3 -c "print(round(float('$dur') * 60))")
  # tpad: Das letzte Bild wird am Ende gehalten, weil minterpolate sonst die letzten Bilder verliert.
  ffmpeg -hide_banner -loglevel error -n -i "$src" \
    -vf "tpad=stop_mode=clone:stop=6,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=fdiff:scd_threshold=8,format=yuv420p" \
    -frames:v "$frames" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an "$out.tmp.mp4"
  mv -n "$out.tmp.mp4" "$out"
  echo "fertig: $out ($frames Bilder)"
done
