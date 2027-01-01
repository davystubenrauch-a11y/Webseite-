import onnxruntime as o,cv2,numpy as np,sys
s=o.InferenceSession('modell/isnet.onnx',providers=['CPUExecutionProvider'])
for n in sys.argv[1:]:
    im=cv2.imread(f'mat/{n}.jpg');h,w=im.shape[:2]
    x=cv2.resize(im,(1024,1024))[:,:,::-1].astype('f4')/255-.5
    a=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0];a=(a-a.min())/(a.max()-a.min())
    a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype('f4')/255;a=cv2.ximgproc.guidedFilter(g,a.astype('f4'),8,1e-4) if hasattr(cv2,'ximgproc') else a
    a=np.clip((a-.08)/.84,0,1);cv2.imwrite(f'mat/{n}-frei.png',np.dstack([im,(a*255).astype('u1')]))
