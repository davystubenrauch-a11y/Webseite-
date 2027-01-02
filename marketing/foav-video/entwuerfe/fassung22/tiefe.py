# python3 tiefe.py <bilder...>: Tiefenkarte (nah=1) als 16 Bit in R,G -> t/<name>.png
import sys,torch,numpy as np
from PIL import Image
from transformers import AutoImageProcessor,AutoModelForDepthEstimation as M
import os;os.makedirs('t',exist_ok=True);torch.set_num_threads(2)
n='depth-anything/Depth-Anything-V2-Small-hf';p=AutoImageProcessor.from_pretrained(n,local_files_only=True);m=M.from_pretrained(n,local_files_only=True).eval()
for f in sys.argv[1:]:
    im=Image.open(f).convert('RGB');i=p(images=im,return_tensors='pt',size={'height':1036,'width':582},keep_aspect_ratio=True,ensure_multiple_of=14)
    with torch.no_grad(): d=m(**i).predicted_depth[None]
    d=torch.nn.functional.interpolate(d,(960,540),mode='bicubic')[0,0].numpy();a,b=np.percentile(d,[.3,99.7]);d=np.clip((d-a)/(b-a),0,1)
    v=(d*65535).astype(np.uint16);Image.fromarray(np.dstack([v>>8,v&255,v*0]).astype('uint8')).save('t/'+os.path.basename(f)[:-4]+'.png');Image.fromarray((d*255).astype('uint8')).resize((270,480)).save('t/v_'+os.path.basename(f));print(f)
