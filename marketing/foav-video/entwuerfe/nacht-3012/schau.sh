# schau.sh ziel n bilder...
z=$1;n=$2;shift 2;rm -rf t_$z;i=0;L=("$@");k=$(( (${#L[@]}+3)/4 ))
for j in 0 1 2 3;do q=("${L[@]:$((j*k)):$k}");[ ${#q[@]} -gt 0 ]&&node r.js t_$z $n ${q[@]} & done;wait
python3 -c "
from PIL import Image,glob
" 2>/dev/null;python3 -c "
from PIL import Image;import glob
I=[Image.open(p).convert('RGB').resize((250,444)) for p in sorted(glob.glob('t_$z/*.png'))];n=len(I);c=Image.new('RGB',(8*250,-(-n//8)*444))
for i,m in enumerate(I):c.paste(m,(i%8*250,i//8*444))
c.save('$z.jpg',quality=88)"
