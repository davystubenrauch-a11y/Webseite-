cd /tmp/claude-0/s/395870897372/scratchpad/foto9
f(){ mkdir -p v/$2; [ -f v/$2/ok ] || { ffmpeg -v error -y $4 -i q/$1.mp4 -vf "scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920$3" -q:v 2 v/$2/%04d.jpg && touch v/$2/ok; echo $2 $(ls v/$2 | wc -l); }; }
I=",minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
f 0079bbbb raum ""; f 6f659c58 fahrt "$I"; f ffc1ab1a kueche ""; f b0a058fa haus ""; f 107325ef villa ""; f 8a5cb409 pool "$I"
f 3cb14412 tisch "$I" & f 054cd129 makro "$I"; wait
f 4618cdf8 milch "$I" "-t 3.5" & f c7328c41 theke "$I" "-t 3.5"; wait; f 4c628b29 front "$I" "-t 3.5"; du -sh v
