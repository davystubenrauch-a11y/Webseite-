# 25er-Clip mit Doppelbildern -> echte 60 Bilder/s (optischer Fluss, beide Richtungen, Verdeckung)
import cv2,sys,os,numpy as np
cv2.setNumThreads(1)
B='./mat/'
def lauf(n,ziel):
    F=sorted(os.listdir(B+n));kl=[cv2.resize(cv2.imread(B+n+'/'+x,0),(270,480),interpolation=cv2.INTER_AREA).astype('f') for x in F]
    d=np.array([np.abs(y-x).mean() for x,y in zip(kl,kl[1:])]);m=np.median(d[d>.15]);U=[0]+[i+1 for i,x in enumerate(d) if x>.25*m]
    im=[cv2.imread(B+n+'/'+F[i]) for i in U];h,w=im[0].shape[:2];K=len(U);os.makedirs(B+ziel,exist_ok=True)
    s=2;g=[cv2.resize(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY),(w//s,h//s),interpolation=cv2.INTER_AREA) for x in im]
    D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);D.setFinestScale(1);D.setVariationalRefinementIterations(8)
    yy,xx=np.mgrid[0:h,0:w].astype('f');N=len(F);alt=-1
    gross=lambda f:cv2.resize(cv2.GaussianBlur(f,(0,0),2),(w,h))*s
    for o in range(N):
        t=o*(K-1)/(N-1);k=min(int(t),K-2);a=t-k
        if k!=alt:
            f=D.calc(g[k],g[k+1],None);b=D.calc(g[k+1],g[k],None)
            Y,X=np.mgrid[0:h//s,0:w//s].astype('f');bz=cv2.remap(b,X+f[...,0],Y+f[...,1],1,borderMode=1);fz=cv2.remap(f,X+b[...,0],Y+b[...,1],1,borderMode=1)
            e1=gross(np.dstack([np.hypot(*(np.moveaxis(f+bz,2,0)))]*2))[...,0]/s;e2=gross(np.dstack([np.hypot(*(np.moveaxis(b+fz,2,0)))]*2))[...,0]/s
            c1=np.exp(-e1/3);c2=np.exp(-e2/3);f=gross(f);b=gross(b);alt=k
        if a<.02: r=im[k]
        elif a>.98: r=im[k+1]
        else:
            A=cv2.remap(im[k],xx-a*f[...,0],yy-a*f[...,1],cv2.INTER_CUBIC,borderMode=1).astype('f');C=cv2.remap(im[k+1],xx-(1-a)*b[...,0],yy-(1-a)*b[...,1],cv2.INTER_CUBIC,borderMode=1).astype('f')
            wa=(1-a)*(c1+.05);wb=a*(c2+.05);q=(wa/(wa+wb))[...,None];r=np.clip(A*q+C*(1-q),0,255).astype('u1')
        cv2.imwrite(f'{B}{ziel}/{o+1:03d}.jpg',r,[1,95])
    print(n,'->',ziel,'echte Bilder',K,flush=True)
for n in sys.argv[1:]: lauf(n,n+'x')
