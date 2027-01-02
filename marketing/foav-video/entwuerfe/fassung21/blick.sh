# bash blick.sh <name> <von> <bis> <schritt> <spalten>  : Kontaktbogen, 3 Arbeiter
cd /tmp/claude-0/s/395870897372/scratchpad/film6; d=pv/$1; mkdir -p $d; find /tmp/claude-0/s/395870897372/scratchpad/film6/$d -name '*.jpg' -delete
for i in 0 1 2; do node r6.js $d 4 $(seq $(($2+i*$4)) $(($4*3)) $3) 2>&1 | grep -v GPU & done; wait; montage $d/*.jpg -tile ${5}x -geometry ${6:-260}x+4+4 pv/$1.jpg
