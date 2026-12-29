# misst je Vorbild: Töne (Einsätze über dem Bett), Länge, Tonhöhe/Helligkeit, Bewegung im Bild an der Stelle
import sys,subprocess,numpy as np,librosa,matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
v,n=sys.argv[1:]; O='out/vorbild-ton/'; __import__('os').makedirs(O,exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',v,'-ac','1','-ar','22050',O+n+'.wav']); y,sr=librosa.load(O+n+'.wav',sr=None)
b=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-vf','fps=30,scale=160:160,format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,160,160).astype('f4'); d=np.r_[0,np.abs(np.diff(b,axis=0)).mean((1,2))]
D=np.abs(librosa.stft(y,n_fft=1024,hop_length=256)); h,p=librosa.decompose.hpss(D,margin=2.)
fr=librosa.fft_frequencies(sr=sr,n_fft=1024); o=librosa.onset.onset_strength(S=librosa.amplitude_to_db(D),sr=sr); on=librosa.onset.onset_detect(onset_envelope=o,sr=sr,hop_length=256,delta=.12,units='time')
print(f'{n}: {len(y)/sr:.1f}s, Einsaetze {len(on)} = {len(on)/len(y)*sr:.1f}/s, Helligkeit Mittel {np.average(fr,weights=D.mean(1)):.0f} Hz, Anteil >2k {20*np.log10(np.sqrt((D[fr>2000]**2).sum()/(D**2).sum())):.1f} dB')
g=np.percentile(d,85); t=np.arange(len(d))/30; peaks=[i for i in range(1,len(d)-1) if d[i]>g and d[i]==d[max(0,i-5):i+6].max()]
hit=[min(abs(on-i/30)) for i in peaks]; print('  Bewegungsspitzen',len(peaks),'davon mit Ton <0.1s',sum(x<.1 for x in hit))
f,a=plt.subplots(2,1,figsize=(18,7),sharex=True,height_ratios=[3,1]); librosa.display.specshow(librosa.amplitude_to_db(D,ref=np.max),sr=sr,hop_length=256,x_axis='time',y_axis='log',ax=a[0]); a[1].plot(t,d); a[0].set_title(n); a[1].set_xticks(range(0,int(t[-1])+1)); plt.tight_layout(); plt.savefig(O+n+'.png',dpi=70)
