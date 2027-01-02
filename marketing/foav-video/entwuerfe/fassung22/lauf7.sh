# bash lauf7.sh <film> <bis> <teilbilder> : rechnet aus/<film>, fertige werden uebersprungen
cd /tmp/claude-0/s/395870897372/scratchpad/n7; export F=$1 E=$2 T=$3 WEITER=1; mkdir -p aus/$F; seq 0 40 $((E-1)) | xargs -P 3 -I@ bash -c 'b=$((@+40)); [ $b -gt $E ] && b=$E; node r7.js $F aus/$F $T @:$b:1 2>&1'
