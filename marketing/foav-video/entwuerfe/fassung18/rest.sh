set -e
W=/tmp/claude-0/s/395870897372/scratchpad/welt; cd $W
for i in $(seq 400); do [ -f b-a/0116.jpg ] && break; sleep 10; done; sleep 8
python3 dreh.py roh 0 120 3
for a in $(seq 0 40 1320); do printf "file '$W/roh/%04d.mp4'\n" $a; done > alle.txt
ffmpeg -v error -y -f concat -safe 0 -i alle.txt -c copy stumm.mp4
ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 stumm.mp4
cd /home/user/Webseite-/marketing/foav-video; python3 scripts/ton_motion.py v-welt - $W/stumm.mp4 $W/v-welt.mp4
