import numpy as np, wave
SR=44100; T=36.6; N=int(SR*T); t=np.arange(N)/SR
def note(m): return 440*2**((m-69)/12)
def saw(f, tt, H=14):
    y=np.zeros_like(tt)
    for n in range(1,H+1):
        if f*n>9000: break
        y+=np.sin(2*np.pi*f*n*tt)/n*(0.85**(n-1))
    return y
bar=2.4
chords=[[57,64,67,71],[53,60,64,69],[48,55,64,67],[55,62,67,71]]  # Am9 · Fmaj7 · C · G
pad=np.zeros(N); sub=np.zeros(N)
seg=4.8
for k in range(int(T/seg)+1):
    c=chords[k%4]; a=k*seg; b=a+seg+1.2
    i0=int(a*SR); i1=min(N,int(b*SR))
    if i0>=N: break
    tt=t[i0:i1]-a; env=np.minimum(1,tt/1.0)*np.minimum(1,np.maximum(0,(b-a-tt)/1.2))
    y=sum(saw(note(m)*(1+d),tt) for m in c for d in (-0.0035,0.0035))/8
    pad[i0:i1]+=y*env
    sub[i0:i1]+=np.sin(2*np.pi*note(c[0]-12)*tt)*env*0.5
# Intensität über die Zeit
def ramp(a,b): return np.clip((t-a)/(b-a),0,1)
inten=0.25+0.35*ramp(0.8,1.6)+0.25*ramp(8.5,9.2)+0.15*ramp(14.9,15.6)
inten*=1-0.5*ramp(34.6,36.6)
inten*=1-0.35*ramp(3.1,3.6)*(1-ramp(6.8,7.0))
inten[t<0.85]*=0.15
# Puls (Kick) ab 13.4 bis 31, 100 BPM
beat=60/100; kick=np.zeros(N); duck=np.ones(N)
for bt in np.arange(15.0,32.6,beat):
    i0=int(bt*SR); L=int(0.35*SR); tt=np.arange(L)/SR
    if i0+L>N: break
    f=50+90*np.exp(-tt*30); ph=2*np.pi*np.cumsum(f)/SR
    kick[i0:i0+L]+=np.sin(ph)*np.exp(-tt*9)
    duck[i0:i0+L]*=1-0.45*np.exp(-tt*7)
# Glitzer-Arpeggio ab 19.8
arp=np.zeros(N); step=beat/2
for j,bt in enumerate(np.arange(21.4,32.6,step)):
    c=chords[int(bt/seg)%4]; m=c[[0,2,3,1][j%4]]+24
    i0=int(bt*SR); L=int(0.5*SR); tt=np.arange(L)/SR
    if i0+L>N: break
    arp[i0:i0+L]+=(np.sin(2*np.pi*note(m)*tt)+0.3*np.sin(4*np.pi*note(m)*tt))*np.exp(-tt*7)
# Schluss-Akkord ab 32.65
i0=int(32.65*SR); tt=t[i0:]-32.65; env=np.exp(-tt*0.35)*np.minimum(1,tt/0.05)
end=sum(saw(note(m),tt,10) for m in [45,57,64,67,71,76])/6*env
mix=(pad*0.55*duck+sub*0.35*duck)*inten+kick*0.55+arp*0.07*ramp(21.4,22.1)*(1-ramp(32.1,32.6))
mix[i0:]+=end*0.5
# einfacher Hall
for d,g in [(0.113,0.35),(0.171,0.28),(0.239,0.22),(0.331,0.16)]:
    k=int(d*SR); mix[k:]+=mix[:-k]*g*0.5
mix/=np.max(np.abs(mix))*1.12
st=np.stack([mix,np.roll(mix,int(0.011*SR))],1)
w=wave.open('music3.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype('<i2').tobytes()); w.close(); print('ok')
