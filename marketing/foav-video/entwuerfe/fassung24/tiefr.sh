cd /tmp/claude-0/s/395870897372/scratchpad/foto9
for t in 0 1 2; do (for c in raum kueche villa; do python3 tief.py $c $t 3; done) > tief$t.log 2>&1 & done; wait
mkdir -p t/pool; python3 - <<'P'
import subprocess
P
sed 's/glob.glob(f.v\/{c}\/\*.jpg.)/["v\/pool\/0001.jpg"]/' tief.py > tiefp.py; python3 tiefp.py pool 0 1
python3 norm.py raum 0193 & python3 norm.py kueche 0154 & python3 norm.py villa 0193 & python3 norm.py pool 0001 & wait; echo fertig
