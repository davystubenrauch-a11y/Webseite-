# python3 tief.py <clip> <teil> <teile> [schritt]: rohe Tiefe je Clipbild -> t/<clip>/NNNN.npy (halbe Kante)
import sys,os,glob,numpy as np,cv2,torch
from PIL import Image
from transformers import AutoImageProcessor,AutoModelForDepthEstimation as M
torch.set_num_threads(1);n='depth-anything/Depth-Anything-V2-Small-hf';p=AutoImageProcessor.from_pretrained(n,local_files_only=True);m=M.from_pretrained(n,local_files_only=True).eval()
c,T,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);os.makedirs(f't/{c}',exist_ok=True)
for k,f in enumerate(sorted(glob.glob(f'v/{c}/*.jpg'))):
    if k%N!=T: continue
    o=f't/{c}/'+f[-8:-4]+'.npy'
    if os.path.exists(o): continue
    im=Image.open(f).convert('RGB');i=p(images=im,return_tensors='pt',size={'height':756,'width':420},keep_aspect_ratio=True,ensure_multiple_of=14)
    with torch.no_grad(): d=m(**i).predicted_depth[0].numpy()
    np.save(o,d.astype('f4'))
