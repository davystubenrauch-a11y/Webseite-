# bash st.sh name proz bilder1 bilder2 -> name.jpg
cd /tmp/claude-0/s/395870897372/scratchpad/schwarm; rm -rf st_$1; for b in "$3" "$4"; do (timeout 170 python3 schwarm4.py out=st_$1 thr=2 mb=${MB:-0} f="[$b]" proz=$2 spp=10 2>&1 | grep -E "rror|line|BILD" | tail -3) & done; wait; montage st_$1/*.jpg -resize 324x -tile 5x -geometry +4+4 $1.jpg
