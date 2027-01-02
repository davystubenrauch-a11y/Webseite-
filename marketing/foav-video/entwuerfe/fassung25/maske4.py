import torch,cv2,numpy as np
from transformers import SamModel,SamProcessor
V='/tmp/claude-0/s/395870897372/scratchpad/foto9/v/raum/%04d.jpg'
m=SamModel.from_pretrained('facebook/sam-vit-base').eval();p=SamProcessor.from_pretrained('facebook/sam-vit-base')
O={'sof1':(182,(296,1104,476,1254),[(400,1140),(400,1190),(330,1170),(340,1225)],[(533,1236),(480,1222),(589,1210),(420,1240),(650,1240),(600,1290)]),
'sof2':(182,(464,1104,618,1222),[(540,1140),(500,1190),(550,1195)],[(533,1236),(480,1222),(589,1210),(420,1240),(650,1240),(600,1290)]),
'sof3':(182,(606,1104,786,1254),[(680,1140),(680,1190),(745,1170),(745,1225)],[(533,1236),(480,1222),(589,1210),(420,1240),(650,1240),(600,1290)]),
'tisch9':(182,(386,1160,680,1346),[(533,1246),(420,1240),(650,1240),(480,1290),(600,1290),(480,1222),(589,1210)],[(533,1180),(535,1290),(350,1220),(720,1220)]),
'schale':(182,(936,1094,1002,1142),[(970,1120)],[(930,1130),(970,1080)]),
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
