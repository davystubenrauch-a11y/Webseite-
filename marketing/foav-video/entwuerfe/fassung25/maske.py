import torch,cv2,numpy as np
from transformers import SamModel,SamProcessor
V='/tmp/claude-0/s/395870897372/scratchpad/foto9/v/raum/%04d.jpg'
m=SamModel.from_pretrained('facebook/sam-vit-base').eval();p=SamProcessor.from_pretrained('facebook/sam-vit-base')
O={ # name:(bild,box,punkte+,punkte-)
'sofa':(118,(285,1090,780,1265),[(400,1190),(530,1190),(660,1190),(320,1180),(745,1180),(400,1120)],[(530,1300)]),
'tisch':(175,(380,1150,690,1360),[(530,1215),(480,1300),(620,1300)],[(530,1180)]),
'vase':(175,(560,1060,660,1235),[(600,1200)],[]),
'buch':(175,(430,1185,530,1225),[(480,1205)],[]),
'lampe':(175,(95,985,260,1350),[(170,1100),(170,1030)],[]),
'pflanze':(175,(175,860,365,1245),[(270,930),(255,1180),(300,960)],[(330,1180)]),
'stuhl':(175,(810,1225,1000,1560),[(900,1350),(950,1290),(850,1400)],[]),
'hocker':(175,(610,1255,830,1460),[(710,1300),(640,1380)],[]),
'schrank':(175,(810,1080,1000,1290),[(880,1180)],[(900,1000)]),
'bild':(175,(870,845,1000,1120),[(930,980)],[]),
'vl':(150,(210,660,370,1205),[(270,900),(300,1100)],[(400,900)]),
'vr':(150,(735,660,905,1205),[(800,900),(790,1100)],[(700,900)]),
'teppich':(76,(40,1235,1000,1560),[(520,1400),(200,1450),(850,1450)],[]),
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
