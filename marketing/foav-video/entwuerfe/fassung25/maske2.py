import torch,cv2,numpy as np
from transformers import SamModel,SamProcessor
V='/tmp/claude-0/s/395870897372/scratchpad/foto9/v/raum/%04d.jpg'
m=SamModel.from_pretrained('facebook/sam-vit-base').eval();p=SamProcessor.from_pretrained('facebook/sam-vit-base')
O={'tisch':(134,(372,1215,680,1360),[(530,1235),(440,1235),(620,1235),(455,1300),(600,1300)],[(530,1195),(530,1310),(380,1320),(690,1320),(530,1345)]),
'hocker':(175,(612,1255,812,1462),[(700,1295),(760,1300),(640,1290),(617,1360),(704,1420)],[(660,1400),(760,1420),(600,1440),(650,1345),(820,1420)]),
}
emb={}
import os
for n,(i,b,a,c) in O.items():
    if os.path.exists(f'm_{n}.png'):continue
    im=cv2.cvtColor(cv2.imread(V%i),cv2.COLOR_BGR2RGB)
    # Ausschnitt um das Ding, damit die Maske fein wird
    x0=max(0,b[0]-90);y0=max(0,b[1]-90);x1=min(1080,b[2]+90);y1=min(1920,b[3]+90);cr=im[y0:y1,x0:x1];cr=cv2.resize(cr,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
    f=lambda q:[(q[0]-x0)*2,(q[1]-y0)*2]
    inp=p(cr,input_boxes=[[[*f(b[:2]),*f(b[2:])]]],input_points=[[[f(q) for q in a+c]]],input_labels=[[[1]*len(a)+[0]*len(c)]],return_tensors='pt')
    with torch.no_grad():o=m(**inp)
    k=int(o.iou_scores[0,0].argmax());lg=torch.nn.functional.interpolate(o.pred_masks[0,0][None,k:k+1],(1024,1024),mode='bilinear')[0,0].numpy()
    h,w=inp['reshaped_input_sizes'][0].tolist();lg=cv2.resize(lg[:h,:w],(x1-x0,y1-y0),interpolation=cv2.INTER_LINEAR)
    M=np.zeros((1920,1080),np.float32);M[y0:y1,x0:x1]=1/(1+np.exp(-lg*1.6));cv2.imwrite(f'm_{n}.png',(M*255).astype(np.uint8));print(n,round(float(o.iou_scores[0,0,k]),3),int((M>.5).sum()),flush=True)
