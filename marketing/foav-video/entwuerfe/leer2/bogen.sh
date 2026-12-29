# bogen.sh <ordner> <ziel> <spalten> <breite>
python3 - "$@" <<'P'
import sys,glob
from PIL import Image,ImageDraw
F=sorted(glob.glob(sys.argv[1]+'/*.png'));n=int(sys.argv[3]);w=int(sys.argv[4]);h=w*16//9
M=Image.new('RGB',(n*(w+4),-(-len(F)//n)*(h+4)),'#888');d=ImageDraw.Draw(M)
for i,f in enumerate(F):
    x,y=(i%n)*(w+4),i//n*(h+4);M.paste(Image.open(f).convert('RGB').resize((w,h)),(x,y));d.text((x+3,y+3),f[-8:-4],fill='red')
M.save(sys.argv[2])
P
