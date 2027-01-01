# ende.sh <von> <bis>: zwei Arbeiter in Haeppchen von 40 Bildern, fertige Bilder werden uebersprungen
cd /tmp/claude-0/s/395870897372/scratchpad/film5; export WEITER=1
seq $1 40 $(($2-1)) | xargs -P 3 -I{} bash -c 'b=$(( {}+40 )); [ $b -gt '$2' ] && b='$2'; node f5.js aus 0 {}:$b:1 | grep -v GL'
