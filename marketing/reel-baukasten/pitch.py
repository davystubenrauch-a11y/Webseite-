import sys,subprocess,numpy as np
def load(f):
    r=subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(r,np.float32)
for f in sys.argv[1:]:
    x=load(f);sr=16000;N=640;H=160;ps=[];en=[]
    for i in range(0,len(x)-N,H):
        fr=x[i:i+N]*np.hanning(N);e=np.sqrt((fr**2).mean());en.append(e)
    thr=np.percentile(en,60)*0.5
    for k,i in enumerate(range(0,len(x)-N,H)):
        if en[k]<thr: continue
        fr=x[i:i+N]-x[i:i+N].mean();ac=np.correlate(fr,fr,'full')[N-1:]
        lo,hi=int(sr/320),int(sr/70);j=lo+np.argmax(ac[lo:hi])
        if ac[j]>0.45*ac[0]: ps.append(sr/j)
    p=np.array(ps);st=12*np.log2(p/np.median(p))
    print(f"{f}: median {np.median(p):.0f} Hz, spread p10-p90 {np.percentile(st,90)-np.percentile(st,10):.1f} st, sd {st.std():.2f} st, dyn {20*np.log10(np.percentile(en,95)/np.percentile(en,50)):.1f} dB")
