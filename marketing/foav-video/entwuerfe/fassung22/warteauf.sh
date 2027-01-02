# warteauf.sh <film> <bilder>
cd /tmp/claude-0/s/395870897372/scratchpad/n7; until [ $(ls aus/$1 2>/dev/null | wc -l) -ge $2 ] || ! pgrep -f "bash warte.sh" >/dev/null; do sleep 15; done; sleep 5; date; cat warte.log; python3 sprung7.py $1; montage $(for f in $(seq 0 31 $(($2-1))); do printf "aus/$1/%04d.jpg " $f; done) -resize 190x -tile 15x -geometry +3+3 bogen-$1.jpg
