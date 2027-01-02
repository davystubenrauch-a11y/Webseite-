cd /tmp/claude-0/s/395870897372/scratchpad/foto9
for a in "0:330:1" "330:640:1" "640:960:1" "960:1330:1"; do WEITER=1 nice -n -2 node r.js flug aus_flug 12 $a & done; wait; ls aus_flug | wc -l
