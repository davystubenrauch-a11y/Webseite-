M=../n6/mat/$1; [ -f orig2/$1.mp4 ] || curl -s -m 280 -o orig2/$1.mp4 https://cdn.coverr.co/videos/coverr-$2/1080p.mp4
I="fps=60"; [ $5 = m ] && I="minterpolate=fps=60:mi_mode=mci:me_mode=bidir:vsbmc=1"
mkdir -p $M; ffmpeg -v error -y -threads 2 -ss $4 -i orig2/$1.mp4 -vf "crop=trunc(ih*9/16/2)*2:ih:(iw-ow)*$3:0,scale=1080:1920:flags=lanczos,$I" -frames:v 240 -q:v 2 $M/%03d.jpg; echo $1 $(ffprobe -v error -select_streams v -show_entries stream=width,height -of csv=p=0 orig2/$1.mp4) $(ls $M | wc -l)
