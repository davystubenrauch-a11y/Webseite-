import os,torch,numpy as np
os.environ['HF_HUB_DISABLE_XET']='1'
from PIL import Image
from transformers import AutoImageProcessor,Mask2FormerForUniversalSegmentation as M
n='facebook/mask2former-swin-base-coco-panoptic'; p=AutoImageProcessor.from_pretrained(n); m=M.from_pretrained(n).eval()
for f in ('paar','tisch','handyblick'):
    im=Image.open(f'sb/{f}.png').convert('RGB'); i=p(images=im,return_tensors='pt')
    with torch.no_grad(): o=m(**i)
    r=p.post_process_panoptic_segmentation(o,target_sizes=[im.size[::-1]])[0]; s=r['segmentation'].numpy(); k=np.zeros(s.shape,bool)
    for g in r['segments_info']:
        l=m.config.id2label[g['label_id']]; print(f,l,round(g['score'],2))
        if l in('person','potted plant','cup','chair','dining table','flower','table-merged') : k|=s==g['id']
    Image.fromarray((k*255).astype('uint8')).save(f'sb/{f}-maske.png')
