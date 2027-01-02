import sys,numpy as np,onnxruntime as ort
from PIL import Image
from scipy.ndimage import gaussian_filter,label
o=ort.SessionOptions();o.intra_op_num_threads=2;s=ort.InferenceSession('/tmp/claude-0/s/395870897372/scratchpad/web/modell/isnet.onnx',o)
for a in sys.argv[1:]:
    f,out=a.split(':');im=Image.open(f).convert('RGB');x=np.array(im.resize((1024,1024),Image.BILINEAR)).astype('float32')/255;x=(x-np.array([.5]*3,'float32'))/1.0;r=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0]
    while r.ndim>2:r=r[0]
    r=(r-r.min())/(r.max()-r.min());m=np.array(Image.fromarray((r*255).astype('uint8')).resize(im.size,Image.BICUBIC)).astype(float)/255;m=np.clip((m-.12)/.76,0,1)
    Image.fromarray(np.dstack([np.array(im),(m*255).astype('uint8')])).save(out);print(out,im.size)
