# name start cropx von bis filter
o=$(python3 -c "print($2+($4-1)/60)"); mkdir -p ../n6/mat/$1i; cp -n ../n6/mat/$1/*.jpg ../n6/mat/$1i/
ffmpeg -v error -y -threads 2 -ss $o -i orig2/$1.mp4 -vf "crop=trunc(ih*9/16/2)*2:ih:(iw-ow)*$3:0,minterpolate=fps=60:mi_mode=mci:me_mode=bidir:mc_mode=aobmc:vsbmc=1,scale=1080:1920:flags=lanczos$6" -frames:v $(($5-$4+1)) -start_number $4 -q:v 2 ../n6/mat/$1i/%03d.jpg; echo $1 fertig
