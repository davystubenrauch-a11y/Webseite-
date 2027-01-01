cd /tmp/claude-0/s/395870897372/scratchpad/schwarm
python3 schwarm2.py out=d2 thr=2 proz=50 spp=9 f="[*range(0,814,4)]" > d2a.log 2>&1 & python3 schwarm2.py out=d2 thr=2 proz=50 spp=9 f="[*range(2,814,4)]" > d2b.log 2>&1 & wait
ls d2 | wc -l; grep -h rror d2?.log | head -3
cd ../n11; rm -rf roh/laden roh/laden.mp4; N=1 python3 dreh.py laden 2>&1 | grep -E "FILM|FEHL"; python3 ../pruef.py roh/laden.mp4 | grep ruhig
cd /home/user/Webseite-/marketing/foav-video; S=/tmp/claude-0/s/395870897372/scratchpad
python3 scripts/ton_motion.py v-laden - $S/n11/roh/laden.mp4 $S/fertig/laden-v.mp4 | tail -2; python3 scripts/ton-pruefung.py film $S/fertig/laden-v.mp4 | cut -c1-190
