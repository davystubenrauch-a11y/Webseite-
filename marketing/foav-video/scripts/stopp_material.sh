#!/bin/bash
# Einzelbilder für den Film „Stopp“ (liegen nicht im Repo): bash scripts/stopp_material.sh
cd "$(dirname "$0")/.." && Z=public/studio/stopp && mkdir -p $Z/{fahrt,milch,makro,ring}
P=public/plates
ffmpeg -v error -y -i $P/foto-fahrt-60.mp4 -vf scale=1080:-2 -q:v 2 $Z/fahrt/%03d.jpg &
ffmpeg -v error -y -i $P/foto-milch-60.mp4 -q:v 2 $Z/milch/%03d.jpg &
ffmpeg -v error -y -i $P/foto-makro-60.mp4 -vf scale=1080:-2 -frames:v 160 -q:v 2 $Z/makro/%03d.jpg &
ffmpeg -v error -y -i $P/foto-fahrt-60.mp4 -vf "select='not(mod(n,12))',scale=360:-2" -vsync 0 -frames:v 24 -q:v 2 $Z/ring/%03d.jpg &
wait
