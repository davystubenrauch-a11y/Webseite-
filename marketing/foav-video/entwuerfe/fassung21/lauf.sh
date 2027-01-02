# bash lauf.sh <von> <bis> <teilbilder>: 3 Arbeiter, Haeppchen zu 50, fertige werden uebersprungen
cd /tmp/claude-0/s/395870897372/scratchpad/film6; export WEITER=1 T=$3; seq $1 50 $(($2-1)) | xargs -P 3 -I{} bash -c 'b=$(( {}+50 )); [ $b -gt '$2' ] && b='$2'; node r6.js aus $T {}:$b:1 2>&1 | grep -v GL'
