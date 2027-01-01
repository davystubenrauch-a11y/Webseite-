cd /tmp/claude-0/s/395870897372/scratchpad/schwarm
python3 schwarm3.py out=d3 thr=2 proz=50 spp=9 f="[*range(0,776,4)]" > d4a.log 2>&1 & python3 schwarm3.py out=d3 thr=2 proz=50 spp=9 f="[*range(2,776,4)]" > d4b.log 2>&1 & wait
ls d3 | wc -l; grep -h rror d4?.log | head -3
cd ../n11; rm -rf roh/neben roh/neben.mp4; N=1 python3 dreh.py neben 2>&1 | grep -E "FILM|FEHL"; python3 ../pruef.py roh/neben.mp4 | grep ruhig
cd /home/user/Webseite-/marketing/foav-video; S=/tmp/claude-0/s/395870897372/scratchpad
python3 scripts/ton_motion.py v-neben - $S/n11/roh/neben.mp4 $S/fertig/neben-v.mp4 | tail -2; python3 scripts/ton-pruefung.py film $S/fertig/neben-v.mp4 | cut -c1-190
