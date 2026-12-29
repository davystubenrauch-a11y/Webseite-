import sys,glob;from PIL import Image
D,sp,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);L=sorted(glob.glob(D+'/*.png'));h=b*16//9;M=Image.new('RGB',(sp*(b+4),((len(L)-1)//sp+1)*(h+4)))
for i,p in enumerate(L):M.paste(Image.open(p).convert('RGB').resize((b,h)),(i%sp*(b+4),i//sp*(h+4)))
M.save(D+'.jpg',quality=88)
