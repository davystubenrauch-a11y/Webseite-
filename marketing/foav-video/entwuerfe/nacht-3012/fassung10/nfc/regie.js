const W=1080,H=1920,ENDE=1046;
// Zeitraffer: Film-Bild -> Regie-Zeit. Die ruhige Strecke vor der Fahrt laeuft doppelt so schnell.
const ZR=f=>f<150?f:f<190?150+(f-150)*2:f+40;
const rr_=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)))};
const nachf=(t,a=.6,b=.2)=>t<=0?0:Math.sin(t*a)*Math.exp(-t*b);
const NG={a:128,b:81,c:85},OFF={a:0,b:30,c:10};
async function start(){await document.fonts.load('100px G');for(const[k,s]of[['leer','leer.jpg'],['tisch','tisch.jpg'],['hand','hand.png']])await lade(k,s);for(let i=0;i<=30;i++)await lade('w'+i,'w'+String(i).padStart(2,'0')+'.webp');
 KAM=await(await fetch('kam.json')).json();
 const p=new OffscreenCanvas(1400,1400),x=p.getContext('2d');x.beginPath();x.ellipse(700,700,668,676,0,0,7);x.clip();x.drawImage(IMG.tisch,-(882-700),-(900-700));IMG.pl=p;
 for(const k of['leer','tisch']){const o=new OffscreenCanvas(450,800),q=o.getContext('2d');q.filter='blur(5px)';q.drawImage(IMG[k],-4,-4,458,808);IMG[k+'b']=o}}
let KAM;
const S1=798,S2=918,S3=1016;  // Aufstieg vom Dach, Karte, Sturz ins Fenster
const V=30;                 // Filmbild = Stadtbild + 30 (Teil A), Teil B: Stadtbild = Filmbild + 50
const AN=80,KZ=430,BA=706;  // ab AN Stadt, ab KZ Pin-Sturz, ab BA zweite Stadt
const gn=(k,ff)=>{const N=NG[k];let i=((Math.round(20+OFF[k]+ff*.5+2*N))%(2*N-2)+2*N-2)%(2*N-2);i=i<N?i:2*N-2-i;return k+String(cl(i,1,N)).padStart(3,'0')};
const stadtNr=f=>{const s=window.SCHR||2;let b;if(f<600)b=cl(f-V,48,420);else if(f<S1)b=cl(f+14,720,810);else if(f<S2)b=cl(1112+f-S1,1112,1230);else if(f<S3)b=cl(312+f-S2,312,412);else b=cl(1300+f-S3,1300,1370);return Math.round(b/s)*s};
const sn=n=>'s'+String(n).padStart(4,'0');
const hN=f=>String(cl(Math.round((f-545)*1.5),1,300)).padStart(3,'0');
async function vor(f){f=ZR(f);let w=[];if(f<AN+3)for(const k of['c','b','a'])w.push(gn(k,f-V));if(f>=AN-2&&f<=KZ+34||f>=600)for(let q=-2;q<=2;q+=.5)w.push(sn(stadtNr(Math.max(f+q,AN-2))));if(f>=600)w.push(sn(720));if(f>560&&f<T.los+30)for(let q=-1.2;q<=1.2;q+=.3)w.push('h'+hN(f+q));
 w=[...new Set(w)];for(const k of Object.keys(KL))if(!w.includes(k))delete KL[k];await Promise.all(w.map(async k=>{if(KL[k])return;await lade(k,k[0]=='h'?'../foto2/k/fa/'+k.slice(1)+'.jpg':k[0]=='s'?(window.ORD||'voll')+'/'+k.slice(1)+'.png':'k/'+k[0]+'/'+k.slice(1)+'.jpg',KL);
  if(k[0]=='s'){const o=new OffscreenCanvas(270,480),q=o.getContext('2d');q.filter='brightness(.62) contrast(3.4) blur(7px)';q.drawImage(KL[k],0,0,270,480);KL[k].glanz=o}}))}
function stadt(f,al=.34){const im=KL[sn(stadtNr(f))];if(!im)return;voll(im);c.save();c.globalCompositeOperation='screen';c.globalAlpha=al;c.drawImage(im.glanz,0,0,W,H);c.restore()}
const T={dreh:452,fall:486,land:506,hin:548,tipp:574,hoch:588,st:602,los:672};
const PL={x:540,y:672,d:1000},TS=.746,TX=-118;
function tischbild(k,al=1){c.save();c.globalAlpha*=al;c.drawImage(IMG[k],TX,0,1800*TS,3200*TS);c.restore()}
function licht(){// Fensterlicht faellt schraeg ueber den Tisch, Ecken dunkler
 const g=c.createRadialGradient(560,640,500,560,820,1500);g.addColorStop(0,'rgba(60,28,8,0)');g.addColorStop(1,'rgba(50,24,8,.62)');c.fillStyle=g;c.fillRect(-400,-300,1900,2900)}
// Handy in echter Hand. Bildkoordinaten 1536x2752, Schirm 452..1089 x 713..2103
const HS={x:452,y:713,w:640,h:1392};
function handy(x,y,k,rot,ui,{an=1}={}){// x,y = Mitte des Schirms
 c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.translate(-(HS.x+HS.w/2),-(HS.y+HS.h/2));
 c.save();c.shadowColor='rgba(20,10,4,.55)';c.shadowBlur=90*k;c.shadowOffsetX=50*k;c.shadowOffsetY=70*k;c.drawImage(IMG.hand,0,0);c.restore();
 c.save();c.beginPath();c.roundRect(HS.x-3,HS.y-3,HS.w+5,HS.h+6,84);c.clip();c.fillStyle='#07080a';c.fillRect(HS.x-10,HS.y-10,HS.w+20,HS.h+20);c.translate(HS.x,HS.y);c.scale(HS.w/788,HS.h/1714);ui();status(788,1714,'#fff','12:24');glas(788,1714,rot);
 c.restore();c.drawImage(IMG.hand,0,0);insel(HS.x+HS.w/2,HS.y+60,184,54);c.restore()}
function glas(w,h,k=0){c.save();let g=c.createLinearGradient(w*(.15+k*2),0,w*(.95+k*2),h*.55);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(.33,'rgba(255,255,255,.05)');g.addColorStop(.335,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=5;c.shadowColor='#000';c.shadowBlur=14;c.beginPath();c.roundRect(0,0,w,h,w*.125);c.stroke();c.restore()}
function insel(x,y,w,h){c.save();c.fillStyle='#000';rr_(x-w/2,y-h/2,w,h,h/2);c.fill();const g=c.createRadialGradient(x+w*.33-2,y-3,1,x+w*.33,y,h*.26);g.addColorStop(0,'#39456e');g.addColorStop(.5,'#121629');g.addColorStop(1,'#05060a');c.fillStyle=g;kreis(x+w*.33,y,h*.26);c.fill();c.restore()}
function status(w,h,col='#fff',uhr='9:41'){c.save();const k=w/690,y=62*k;c.fillStyle=c.strokeStyle=col;font(37*k,-.02);c.fillText(uhr,88*k,y+13*k);let x=w-196*k;for(let i=0;i<4;i++){const q=(9+i*5.4)*k;rr_(x+i*9.6*k,y+12*k-q,6.6*k,q,2*k);c.fill()}x+=66*k;c.lineWidth=5*k;c.lineCap='butt';for(let i=0;i<2;i++){c.beginPath();c.arc(x,y+11*k,(12+i*9)*k,-Math.PI*.75,-Math.PI*.25);c.stroke()}c.beginPath();c.moveTo(x,y+12.5*k);c.arc(x,y+12*k,7*k,-Math.PI*.75,-Math.PI*.25);c.closePath();c.fill();x+=32*k;c.lineWidth=2.6*k;c.globalAlpha=.45;rr_(x,y-12*k,48*k,24*k,7.5*k);c.stroke();rr_(x+50.5*k,y-4*k,4*k,8*k,2*k);c.fill();c.globalAlpha=1;rr_(x+4*k,y-8*k,33*k,16*k,4*k);c.fill();if(h){c.globalAlpha=.9;rr_(w/2-120*k,h-22*k,240*k,8*k,4*k);c.fill()}c.restore()}
function dreh(p,x,y,d){// Platte dreht sich, 31 Bilder, weich gemischt
 const q=cl(p,0,30),i=Math.round(q);c.drawImage(IMG['w'+i],x-d*.5*900/770,y-d*.5*900/770,d*900/770,d*900/770)}
// Handyseite 788x1714: nur Frage und fuenf Sterne, gross
const SY=960,SX=i=>394+(i-2)*138,TI=T.st+30;
function ui1(f){c.fillStyle='#0a0b0e';c.fillRect(-20,-20,840,1800);FAM='G';
 const im=KL['h'+hN(f)],auf=weich(P(f,T.hoch-10,T.hoch+22));if(im){c.save();c.beginPath();c.rect(-20,-20,840,700);c.clip();const z=mix(1.35,1.12,auf);c.translate(394,340);c.scale(z,z);c.filter='none';c.drawImage(im,-430,-660,860,1529);c.filter='none';c.restore();const g=c.createLinearGradient(0,330,0,690);g.addColorStop(0,'rgba(10,11,14,0)');g.addColorStop(1,'#0a0b0e');c.fillStyle=g;c.fillRect(-20,330,840,370)}
 const e=fed(f,T.hoch+2,24),weg=1-P(f,T.los-4,T.los+8);wort('Wie war’s?',394,800,142,{sch:0,dy:(1-e)*90,al:P(f,T.hoch+2,T.hoch+8)*weg});
 for(let i=0;i<5;i++){const a=T.st+i*4,p=fed(f,a,18);c.strokeStyle='#59616d';c.lineWidth=6;stern(SX(i),SY,58);c.stroke();if(f>a&&f<T.los){c.save();c.translate(SX(i),SY);const s=1+Math.sin(P(f,a,a+16)*Math.PI)*.5;c.scale(s,s);c.shadowColor='rgba(255,240,220,.9)';c.shadowBlur=50;c.fillStyle='#fff';stern(0,0,60*cl(p,0,1.15));c.fill();c.restore()}}
 // Der Gast schreibt genau das, was er am Anfang gesagt hat
 const k=fed(f,TI-8,20),druck=Math.sin(P(f,T.los-14,T.los-2)*Math.PI);if(f>TI-8){c.save();c.translate(394,1190);c.scale(1-druck*.05,1-druck*.05);c.globalAlpha=P(f,TI-8,TI-2)*weg;c.fillStyle='#fff';c.beginPath();c.roundRect(-330,-105+(1-k)*160,660,210,64);c.fill();c.save();c.translate(0,(1-k)*160);const t='Lecker!'.slice(0,Math.floor(P(f,TI,TI+20)*7+.001)),b=breit('Lecker!',150);wort(t,-b/2,52,150,{mitte:0,col:'#0b0d11',sch:0});const x=-b/2+breit(t,150)+12;c.fillStyle='#1b4fff';if(f<TI+24||Math.floor(f/14)%2)c.fillRect(x,-66,9,132);c.restore();c.restore()}
}
// Karten-Pin: Spitze in (x,y), r Kopfradius
function pin(x,y,r,k,{leer=0,al=1}={}){if(k<=.01)return;c.save();c.globalAlpha*=al;c.save();c.globalAlpha*=.28;c.fillStyle='#000';c.filter='blur(9px)';c.beginPath();c.ellipse(x+r*.25,y+r*.02,r*.7*k,r*.22*k,0,0,7);c.fill();c.restore();c.translate(x,y);c.scale(k,k);const hy=-r*1.55;
 c.beginPath();c.arc(0,hy,r,Math.PI*.80,Math.PI*.20);c.quadraticCurveTo(r*.42,hy+r*1.02,0,0);c.quadraticCurveTo(-r*.42,hy+r*1.02,-r*.81,hy+r*.59);c.closePath();const g=c.createLinearGradient(0,hy-r,0,0);if(leer){g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d7dbe1')}else{g.addColorStop(0,'#1b4fff');g.addColorStop(1,'#0a2fc0')}c.fillStyle=g;c.fill();if(leer){c.lineWidth=r*.07;c.strokeStyle='#aab1bb';c.stroke()}
 if(leer){wort('0',0,hy+r*.42,r*1.2,{col:'#6d7582',sch:0});if(leer!==2){c.save();c.shadowColor='rgba(8,14,40,.28)';c.shadowBlur=30;c.shadowOffsetY=8;c.fillStyle='#0b0d11';c.beginPath();c.roundRect(-r*1.95,r*.32,r*3.9,r*.86,r*.43);c.fill();c.restore();wort('0 Bewertungen',0,r*.92,r*.5,{col:'#fff',sch:0})}}else{c.fillStyle='#fff';stern(0,hy,r*.62);c.fill()}c.restore()}
// Sprechblase auf der Karte. klar=0: verhallt grau, klar=1: gross und hell
function blase(t,x,y,s,k,al,col,bg,sterne){if(k<=.01||al<=0)return;c.save();c.globalAlpha*=al;c.translate(x,y);c.scale(k,k);font(s);const b=Math.max(c.measureText(t).width,sterne?s*3.2:0)+s*.9,h=s*(sterne?2.35:1.5);c.shadowColor='rgba(8,14,40,.30)';c.shadowBlur=s*.5;c.shadowOffsetY=s*.18;c.fillStyle=bg;c.beginPath();c.roundRect(-b/2,-h-s*.35,b,h,s*.48);c.moveTo(-s*.3,-s*.4);c.lineTo(0,0);c.lineTo(s*.3,-s*.4);c.closePath();c.fill();c.shadowColor='transparent';wort(t,0,-h+s*.68,s,{col,sch:0});if(sterne)for(let i=0;i<5;i++){const q=cl((sterne-i*.14)/.3);if(q>0){c.fillStyle='#1b4fff';stern((i-2)*s*.64,-s*.86,s*.30*(1+Math.sin(q*Math.PI)*.5)*q);c.fill()}}c.restore()}
// Karte: Pins, Gaeste (blaue Punkte) laufen auf den Strassen zu den anderen
const PI=[[1,324,78],[3,330,74],[5,336,70],[4,345,62],[6,350,72]];
const WEG=[[7,8,4],[10,7,3],[11,7,1],[9,7,1],[8,7,3],[11,7,1],[10,7,1],[8,7,1],[9,7,3],[7,8,5]];
function karteEbene(f){const b=cl(Math.round(f-V),230,420),K=KAM[b],pt=(x,y)=>[0,1].map(q=>K[7][q]+x*(K[11][q]-K[7][q])/26-y*(K[9][q]-K[7][q])/40),pk=i=>i==3?pt(21.5,-10):K[i];
 WEG.forEach(([u,v,z],i)=>{const a=350+(i*17)%62,p=P(f,a,a+62);if(p<=0||p>=1)return;const A=pk(u),B=pk(v),Z=pk(z),q=weich(p);let x,y;if(q<.66){const t=q/.66;x=mix(A[0],B[0],t);y=mix(A[1],B[1],t)}else{const t=(q-.66)/.34;x=mix(B[0],Z[0],t);y=mix(B[1],Z[1],t)}
  const k=Math.min(1,p*8,(1-p)*8);c.save();c.globalAlpha=.25*k;c.fillStyle='#1b4fff';kreis(x,y,38);c.fill();c.globalAlpha=k;c.fillStyle='#fff';kreis(x,y,21);c.fill();c.fillStyle='#1b4fff';kreis(x,y,14);c.fill();c.restore()});
 PI.forEach(([i,a,r],n)=>{const p=pk(i),e=fed(f,a,24);let puls=0;WEG.forEach(([u,v,z],j)=>{if(z==i)puls+=nachf(f-(350+(j*17)%62)-60,.5,.14)*.22});pin(p[0],p[1],r,cl(e,0,1.3)*(1+puls))});
 [['Lecker!',350,-265,-60],['So schön.',376,225,130],['Nochmal!',402,-275,120]].forEach(([t,a,dx,dy])=>{const u=P(f,a,a+36);if(u>0&&u<1)blase(t,K[0][0]+dx*(.55+aus(u)*.45),K[0][1]+dy-u*40,78,fed(f,a,16)*(1-u*.25),1-weich(P(u,.45,1)),'#6d7582','#ffffff')})}
// Finale: dieselbe Karte, jetzt leuchtet unser Pin und alle laufen zu uns
const ZU=[[6,8,7],[5,3,7],[2,10,7],[4,11,7],[1,11,7],[6,8,7],[10,10,7],[11,11,7],[8,8,7],[5,9,7],[9,9,7],[3,3,7]];
function finale(f){const b=f<S2?cl(1112+f-S1,1200,1232):f<S3?312+f-S2:cl(1300+f-S3,1300,1345),i0=Math.floor(b),K0=KAM[i0],K1=KAM[i0+1]||K0,K=K0.map((q,i)=>[mix(q[0],K1[i][0],b-i0),mix(q[1],K1[i][1],b-i0)]),pt=(x,y)=>[0,1].map(q=>K[7][q]+x*(K[11][q]-K[7][q])/26-y*(K[9][q]-K[7][q])/40),pk=i=>i==3?pt(21.5,-10):K[i],Q=S2,weg=1-ein(P(f,S3-4,S3+12)),B=K[0];
 const um=P(f,Q+16,Q+30);
 // blaue Welle laeuft ueber die Karte
 for(let i=0;i<3;i++){const q=P(f,Q+26+i*7,Q+70+i*7);if(q>0&&q<1){c.save();c.globalAlpha=(1-q)*.55*weg;c.lineWidth=mix(60,4,q);c.strokeStyle='#1b4fff';kreis(B[0],B[1],aus(q)*1500);c.stroke();c.restore()}}
 for(let i=0;i<34;i++){const[u,v]=ZU[i%12],a=Q+26+(i*13)%58+(i>22?6:0),p=P(f,a,a+44);if(p<=0||p>=1||weg<=0)continue;const vers=(rnd(i)-.5)*70,A=pk(u),M=pk(v),Z=K[7],q=ein(p)*.45+p*.55,L=[A,M,Z,B],w=[0,.3,.68,1];let j=0;while(j<2&&q>w[j+1])j++;const t=(q-w[j])/(w[j+1]-w[j]),x=mix(L[j][0],L[j+1][0],t)+vers*(1-q),y=mix(L[j][1],L[j+1][1],t)+vers*(1-q),k=Math.min(1,p*8,(1-p)*8)*weg;c.save();c.globalAlpha=.28*k;c.fillStyle='#1b4fff';kreis(x,y,42);c.fill();c.globalAlpha=k;c.fillStyle='#fff';kreis(x,y,24);c.fill();c.fillStyle='#1b4fff';kreis(x,y,16);c.fill();c.restore()}
 PI.forEach(([i,,r],n)=>{const p=pk(i);c.save();c.filter=`grayscale(${um}) brightness(${1+um*.75})`;pin(p[0],p[1],r,fed(f,Q-12+n*3,24)*weg*(1-um*.25));c.restore()});
 let pu=0;for(let i=0;i<34;i++){const a=Q+26+(i*13)%58+(i>22?6:0)+44;pu+=nachf(f-a,.5,.16)*.05}
 const k=cl(fed(f,Q-14,26),0,1.3),dr=Math.cos(um*Math.PI),gr=mix(1,1.38,fed(f,Q+22,26))*(1+pu);
 if(um>.5){c.save();const g=c.createRadialGradient(B[0],B[1]-190,40,B[0],B[1]-190,430);g.addColorStop(0,'rgba(27,79,255,.55)');g.addColorStop(1,'rgba(27,79,255,0)');c.globalAlpha=weg;c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
 c.save();c.translate(B[0],B[1]);c.scale(Math.max(.04,Math.abs(dr)),1);pin(0,-ein(P(f,S3-4,S3+14))*1500,96,k*gr,{leer:um<.5?1:0});c.restore();
 [['Lecker!',Q+36,-372,60,96,1],['So schön.',Q+58,178,245,78,1],['Nochmal!',Q+72,-330,395,76,1]].forEach(([t,a,dx,dy,s])=>blase(t,B[0]+dx,B[1]+dy-ein(P(f,S3-4,S3+12))*1500,s,fed(f,a,20),1,'#0b0d11','#fff',P(f,a+6,a+34)*1.01))}
function sucheLeiste(e,al,u){const w=930;c.save();c.globalAlpha=al;c.translate(540,330-(1-e)*420);c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=60;c.shadowOffsetY=24;c.fillStyle='#fff';c.beginPath();c.roundRect(-w/2,-74,w,148,74);c.fill();c.shadowColor='transparent';c.strokeStyle='#111318';c.lineWidth=11;c.lineCap='round';kreis(-w/2+84,-6,24);c.stroke();c.beginPath();c.moveTo(-w/2+102,12);c.lineTo(-w/2+122,32);c.stroke();const t='Café in der Nähe';wort(t.slice(0,Math.floor(u*t.length+.001)),-w/2+160,24,78,{mitte:0,col:'#111318',sch:0});c.restore()}
function blatt(f,a,raus,Z){const e=fed(f,a,32),r=ein(P(f,raus,raus+18)),y0=1300+(1-e)*720+r*760;c.save();c.shadowColor='rgba(10,14,22,.30)';c.shadowBlur=70;c.shadowOffsetY=-12;c.fillStyle='#fff';c.beginPath();c.roundRect(-4,y0,W+8,900,76);c.fill();c.shadowColor='transparent';c.fillStyle='#d3d8df';c.beginPath();c.roundRect(480,y0+30,120,12,6);c.fill();c.restore();
 Z.forEach(([t,b,y,s])=>{const q=fed(f,b,26);wort(t,540,y0+y,s||200,{col:'#0b0d11',sch:0,dy:(1-q)*150,al:P(f,b,b+5),bl:(1-P(f,b,b+8))*14,sy:mix(.55,1,cl(q,0,1.1))})})}

const OP=[642,772];
const FRW=[['Lecker!',2],['So schön.',30],['Nochmal!',56]];
function auftakt(f){// drei Fenster nebeneinander, Kamera reisst weiter
 const w1=io(P(f,20,36)),w2=io(P(f,46,62)),pos=w1+w2,fw=1.035;['c','b','a'].forEach((k,i)=>{const d=i-pos;if(Math.abs(d)>=1.2)return;const im=KL[gn(k,f-V)];if(!im)return;c.save();c.translate(d*W*1.2,0);const z=fw+(i<2?0:0)+Math.sin(cl(Math.abs(pos%1))*Math.PI)*.0;kam(z,540,960);voll(im);c.restore();
  const x=d*W*1.2+W*1.018;c.fillStyle='#120c0a';c.fillRect(x,0,W*.165,H);const g=c.createLinearGradient(x,0,x+W*.165,0);g.addColorStop(0,'rgba(255,190,130,.30)');g.addColorStop(.2,'rgba(60,34,22,.6)');g.addColorStop(1,'rgba(0,0,0,.2)');c.fillStyle=g;c.fillRect(x,0,W*.165,H)});
 const G=c.createLinearGradient(0,1050,0,1920);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=G;c.globalAlpha=1-P(f,70,AN);c.fillRect(0,0,W,H);c.globalAlpha=1;
 FRW.forEach(([t,a],i)=>{const n=i<2?FRW[i+1][1]-12:AN-8,e=f<0?1:i==0?1:fed(f,a+4,20),d=i-pos;if(Math.abs(d)>1)return;wort(t,540+d*W*1.35,1565,Math.min(300,passt(t,900)),{sy:mix(.6,1,cl(e,0,1.1)),dy:(1-e)*120+ein(P(f,AN-10,AN))*500*(i==2),al:i==2?1-P(f,AN-8,AN):1,sch:.5})})}
function szene(f){f=ZR(cl(f,0,ENDE-.01));c.filter='none';c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);FAM='G';
 if(f<AN)auftakt(f);
 else if(f<T.dreh+34){// Stadt, Karte, Sturz auf unseren Pin
  const s=P(f,KZ,T.dreh),te=ein(s)*.55+weich(s)*.45,zz=Math.exp(te*Math.log(8.2)),K=KAM[cl(Math.round(f-V),230,420)],r=96;
  if(f<T.dreh){c.save();const px=K[0][0],py=K[0][1]-r*1.55;kam(zz,mix(540,px,cl(te*1.5)),mix(960,py,cl(te*1.5)),0,540,mix(960,900,te));stadt(f,f<330?.34:0);
   if(f>316){karteEbene(f);const e=fed(f,318,28);pin(K[0][0],K[0][1],r,cl(e,0,1.3)*(1+nachf(f-392,.5,.1)*.10),{leer:1});}c.restore();
   if(te<.6&&f>316){// Suchleiste oben
    const e=fed(f,312,28),w=930;c.save();c.globalAlpha=1-P(f,KZ+2,KZ+12);c.translate(540,330-(1-e)*420);c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=60;c.shadowOffsetY=24;c.fillStyle='#fff';c.beginPath();c.roundRect(-w/2,-74,w,148,74);c.fill();c.shadowColor='transparent';c.strokeStyle='#111318';c.lineWidth=11;c.lineCap='round';kreis(-w/2+84,-6,24);c.stroke();c.beginPath();c.moveTo(-w/2+102,12);c.lineTo(-w/2+122,32);c.stroke();const t='Café in der Nähe';wort(t.slice(0,Math.floor(P(f,322,346)*t.length+.001)),-w/2+160,24,78,{mitte:0,col:'#111318',sch:0});c.restore()}}
  // Aussage unten
  if(f>346&&f<KZ+16){const e=fed(f,346,32),r=ein(P(f,KZ-4,KZ+14)),y0=1300+(1-e)*720+r*760;c.save();c.shadowColor='rgba(10,14,22,.30)';c.shadowBlur=70;c.shadowOffsetY=-12;c.fillStyle='#fff';c.beginPath();c.roundRect(-4,y0,W+8,900,76);c.fill();c.shadowColor='transparent';c.fillStyle='#d3d8df';c.beginPath();c.roundRect(480,y0+30,120,12,6);c.fill();c.restore();
   [['Nur weiß',356,232],['es keiner.',364,424]].forEach(([t,a,y])=>{const q=fed(f,a,26);wort(t,540,y0+y,200,{col:'#0b0d11',sch:0,dy:(1-q)*150,al:P(f,a,a+5),bl:(1-P(f,a,a+8))*14,sy:mix(.55,1,cl(q,0,1.1))})})}
  if(f>=T.dreh)tisch4(f)}
 else if(f<BA)tisch4(f);
 else{const L=f<S2?1-P(f,S1+52,S1+84):f<S3?0:P(f,S3+22,S3+44);stadt(f,.42*L);
  if(f>S2-14&&f<S3+20){finale(f);sucheLeiste(fed(f,S2-20,28),1-P(f,S3-6,S3+6),1);if(f<S3+20)blatt(f,S2+30,S3-10,[['Jetzt sieht',S2+36,232,190],['es jeder.',S2+44,424,200]])}}
 if(f>=T.los-2&&f<BA+22)flug(f);
 if(f>AN&&f<318||f>=BA){const v=f<318?P(f,AN,AN+30)*(1-P(f,280,316)):(f<S2?1-P(f,S1+50,S1+84):0);const g=c.createRadialGradient(540,960,760,540,960,1280);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${.28*v})`);c.fillStyle=g;c.fillRect(0,0,W,H)}}
let SO=null;
function schirm(x,y,k,rot,ux,uy){const a=(ux-394)*HS.w/788*k,b=(uy-857)*HS.h/1714*k;return[x+a*Math.cos(rot)-b*Math.sin(rot),y+a*Math.sin(rot)+b*Math.cos(rot)]}
function pose(f){const e=weich(P(f,T.hin,T.tipp)),ho=io(P(f,T.hoch-8,T.hoch+18)),st_=nachf(f-T.tipp,.8,.2)*14,sb=[0,1,2,3,4].reduce((q,i)=>q+nachf(f-T.st-i*5,.8,.22),0),zf=weich(P(f,T.hoch+6,T.los)),weg=ein(P(f,T.los+2,T.los+30));
 return{X:mix(mix(760,600,e),540,ho),Y:mix(mix(2600,1700,e),1010,ho)+st_+zf*60*ho+weg*1900,k:mix(.98,1.06,ho)+zf*.20+sb*.014,rot:mix(mix(.20,-.06,e),.03-zf*.05,ho)+Math.sin(f*.04)*.006+weg*.25,ho}}
// Sterne verlassen den Schirm, werden gross, fliegen in den Himmel
function flug(f){const p0=pose(Math.min(f,T.los));for(let i=0;i<5;i++){const a=T.los-2+i*3,u=P(f,a,a+46);if(u<=0&&f<T.los-2)continue;const[x0,y0]=schirm(p0.X,p0.Y,p0.k,p0.rot,SX(i),SY),r0=62*HS.w/788*p0.k,q=ein(u)*.7+u*.3,po=Math.sin(P(f,T.los-2,a+14)*Math.PI*.5);const x=mix(x0,540+(i-2)*300,Math.pow(q,1.3)),y=y0+po*70*(1-q)-q*2300,r=r0*(1+po*.55+q*2.6);if(y<-r*1.3||f<a&&f>=T.los-2&&false)continue;c.save();c.translate(x,y);c.rotate(q*(i-2)*.9);const sx=Math.cos(q*Math.PI*2.0);c.scale(Math.abs(sx)*.85+.15,1);c.shadowColor='rgba(255,236,212,.95)';c.shadowBlur=60+r*.5;c.fillStyle='#fff';stern(0,0,r);c.fill();c.shadowColor='transparent';const g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#fff');g.addColorStop(1,'#ffeeda');c.fillStyle=g;c.fill();c.restore()}}
function tisch4(f){const fa=ein(P(f,T.fall,T.land)),l=f-T.land,bb=nachf(l,1.0,.16),ps=pose(f),ho=ps.ho,hz=weich(P(f,T.hin,T.tipp)),nacht=weich(P(f,T.los-2,T.los+24));
 const z=mix(1.10,1.05,P(f,T.dreh,T.land))+ho*.12+bb*.014+nacht*.25,cy=mix(mix(985,1010,hz),840,ho);
 const bl=P(f,T.dreh,T.dreh+16);c.save();kam(z,540,cy-bb*12,bb*.006);
 if(l<0){tischbild('leer');c.save();c.globalAlpha=1-P(f,T.fall-6,T.land-2);tischbild('leerb');c.restore()}else tischbild('tisch');
 if(l<0){const a=P(f,T.dreh+6,T.land),h=1-fa;c.save();c.globalAlpha=.20+.36*a*fa;c.filter=`blur(${6+h*70}px)`;c.fillStyle='#2a1204';c.beginPath();c.ellipse(PL.x+62+h*150,PL.y+56+h*190,505*(1+h*.05),510*(1+h*.05),0,0,7);c.fill();c.restore()}
 licht();
 if(ho>0){c.save();c.globalAlpha=ho*.9;tischbild('tischb');c.fillStyle='rgba(20,10,6,.50)';c.fillRect(-300,-300,1800,2900);c.restore()}
 if(l>0&&l<26){const p=aus(l/26);c.save();c.globalAlpha=(1-p)*.55;c.lineWidth=70*(1-p)+3;c.strokeStyle='#fff3e2';c.filter='blur(14px)';kreis(PL.x,PL.y,500+p*330);c.stroke();c.restore();for(let i=0;i<40;i++){const a=rnd(i)*6.283,r=505+p*mix(60,420,rnd(i+7));c.fillStyle=`rgba(255,238,215,${(1-p)*.8})`;kreis(PL.x+Math.cos(a)*r,PL.y+Math.sin(a)*r,mix(2,8,rnd(i+3))*(1-p));c.fill()}}
 const gl=P(f,T.land+6,T.land+38);if(gl>0&&gl<1){c.save();c.beginPath();c.ellipse(PL.x,PL.y,498,504,0,0,7);c.clip();const gx=mix(-200,1300,gl),q=c.createLinearGradient(gx-150,0,gx+150,120);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.85)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,100,1080,1200);c.restore()}
 const tp=f-T.tipp;if(tp>0&&tp<70){const dk=P(tp,0,6)*(1-P(tp,40,70));c.fillStyle=`rgba(3,8,32,${dk*.62})`;c.fillRect(-300,-300,1800,2900);}
 c.restore();
 if(tp>0&&tp<64)for(let i=4;i>=0;i--){const p=P(tp,i*6,i*6+38);if(p<=0||p>=1)continue;const e=1-Math.pow(1-p,2.4);c.save();c.globalAlpha=1-weich(P(p,.55,1));ring(PL.x,(PL.y-cy)*z+960,60+e*1150,mix(26,120,e)*(1-p*.35),i%2?RW:RB,{gl:i%2?.55:1});c.restore()}
 if(bl<1){c.save();c.globalAlpha=1-bl;c.fillStyle='#eef0f3';c.fillRect(0,0,W,H);c.restore()}
 // Pin-Kopf dreht sich zur Platte und faellt
 if(l<0){const p=P(f,T.dreh,T.fall+2),q=1-Math.pow(1-p,2.2),h=1-fa,k=mix(1.38,1,1-Math.pow(1-P(f,T.dreh,T.fall-6),3)),d=PL.d*(1+h*.045)*z*k,yy=mix(900,(PL.y-cy)*z+960,fa)-Math.sin(P(f,T.fall-14,T.fall+8)*Math.PI)*60,ue=P(f,T.fall-3,T.fall+2);
  if(p<.16){const kx=Math.cos(p/.16*Math.PI/2);c.save();c.translate(540,yy);c.scale(Math.max(.03,kx),1);c.fillStyle='#f3f4f6';kreis(0,0,d/2);c.fill();wort('0',0,d*.21,d*.60,{col:'#8b929d',sch:0});c.restore()}else{const nr=mix(8,15.5,(q-.3)/.7<0?0:cl((q-.3)/.7));if(ue<1){const kx=Math.sin(P(p,.16,.34)*Math.PI/2);c.save();c.translate(540,yy);c.scale(Math.max(.03,kx),1);dreh(15.5,0,0,d);c.globalCompositeOperation='multiply';c.globalAlpha=P(p,.2,.9);c.fillStyle='#f0ebe8';kreis(0,0,d/2-2);c.fill();c.restore()}}
  if(ue>0){c.save();c.globalAlpha=ue;c.translate(540,yy);c.rotate((1-fa)*-.05);const dd=d/1340*1400;c.drawImage(IMG.pl,-dd/2,-dd/2,dd,dd);c.restore()}}
 if(f<T.hoch+10)rolle([['Ein Tipp.',T.land+4]],f,1560,900,T.hin+2,{s:270,sch:.5});
 if(nacht>0){const im=KL[sn(720)];c.save();c.globalAlpha=nacht;if(im)voll(im);c.restore()}
 if(f>=T.hin-2&&f<T.los+34){handy(ps.X,ps.Y,ps.k,ps.rot,()=>{const an=P(f,T.tipp+1,T.tipp+12);if(an<1){const g=c.createLinearGradient(0,0,500,1714);g.addColorStop(0,'#3a2c25');g.addColorStop(.5,'#1d1a1f');g.addColorStop(1,'#0d1020');c.fillStyle=g;c.fillRect(-20,-20,840,1800);wort('12:24',394,440,200,{sch:0});wort('Samstag',394,236,46,{sch:0,al:.8})}if(an<=0)return;const n=9,b=788/n;c.beginPath();for(let r=0;r<21;r++)for(let q=0;q<n;q++){const d=Math.hypot(q-4,r)/22+rnd(r*31+q)*.2,p=cl((an*1.35-d)/.14);if(p>0)c.rect(q*b+b*(1-p)/2,r*b+b*(1-p)/2,b*p+1,b*p+1)}if(an<1){c.save();c.clip()}ui1(f);if(an<1)c.restore()})}}
async function bild(f,n=8,sh=.9){await vor(f);X.globalAlpha=1;for(let i=0;i<n;i++){c.reset();c.imageSmoothingQuality='high';szene(f+(n>1?(i/n-.5)*sh:0));X.globalAlpha=1/(i+1);X.drawImage(off,0,0)}X.globalAlpha=1}
// ---------- Licht-Ringe (WebGL, aus dem Ring-Film) ----------
const gc=new OffscreenCanvas(W,H),g=gc.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});
const FS=`precision highp float;uniform vec2 C;uniform float M,Z,R,TW,ST,HR,HT,SW,IN,WE;uniform vec3 A,B,D;
float h1(float n){return fract(sin(n*91.345+7.1)*43758.5453);}
const float PI=3.14159265;
vec3 rohr(float q,float a,vec3 c,vec3 d){ // q -1..1 quer zum Rohr
 float n=clamp(q,-1.,1.),hh=sqrt(max(0.,1.-n*n));vec2 dir=vec2(cos(a),sin(a))*n;
 float l=dot(vec3(dir,hh),normalize(vec3(-.45,.75,.62)));
 vec3 k=mix(d,c,smoothstep(-.35,.75,l));
 k+=vec3(1.)*pow(max(0.,l),26.)*.95;                       // Glanzlicht
 k+=c*.55*pow(1.-hh,3.)*smoothstep(-.2,-.9,dot(dir,vec2(-.45,.75))); // Kantenlicht
 return k;}
void main(){vec2 p=(gl_FragCoord.xy-vec2(C.x,1920.-C.y))/540.;float r=length(p)+1e-5,a=atan(p.y,p.x);
 if(M>.5){ // einzelner grosser Ring
  float w=HT*.5,q=(r-HR)/w,aa=2.2/540./w;float al=1.-smoothstep(1.-aa,1.,abs(q));
  float s=mod(PI*.5-a,2.*PI)/(2.*PI);float len=SW;float ed=0.;
  if(len<.999){float ue=max(s-len,0.)*2.*PI*HR;ue=min(ue,(1.-s)*2.*PI*HR);float dd=length(vec2(ue,r-HR))/w;al=1.-smoothstep(1.-aa,1.,dd);}
  vec3 k=rohr(q,a,A,D);float gl=exp(-max(0.,abs(r-HR)-w)*7.)*IN*.75*smoothstep(.0,.1,len);
  vec3 o=min(k*al+A*min(gl,1.)*(1.-al),vec3(1.));gl_FragColor=vec4(o,max(al,max(o.r,max(o.g,o.b))));return;}
 float lu=log2(r)*1.55,u=lu-Z;vec3 col=D*.20+B*.10*exp(-r*1.4);
 for(int i=-1;i<=1;i++){float n=floor(u)+float(i),v=u-n-.5;float z1=h1(n),z2=h1(n+37.),z3=h1(n+91.);
  float w=mix(.17,.40,z3),halb=mix(1.15,3.0,z2);if(z2>.72)halb=4.;
  float aw=a+R*(z1>.5?1.:-1.)*(.5+z1)+z1*17.+TW*u;aw=mod(aw+PI,2.*PI)-PI;
  float ue=max(abs(aw)-halb,0.)/.4472;if(ue>0.){float re=(PI-halb)/.4472;ue=min(ue,re);}
  float d=length(vec2(ue,v))-w,aa=1.6/540./r/.4472*1.2;
  float al=1.-smoothstep(-aa,aa,d);vec3 c=z3>.62?A:(z1>.80?mix(A,vec3(1.),.82):B),dk=mix(D,c,.22);
  vec3 k=rohr(clamp(v/w,-1.,1.)*(ue>0.?.6:1.),a,c,dk);float tief=smoothstep(.015,.42,r);k*=mix(.25,1.,tief);
  col=mix(col,k,al)+c*exp(-max(d,0.)*5.5)*.20*(1.-al)*mix(.4,1.,tief)*IN;}
 // Lichtstreifen im Flug
 float zz=a/(2.*PI)*90.,id=floor(zz),y=fract(lu*.42-Z*.9*(.6+h1(id))-h1(id+5.)*9.);float sl=smoothstep(.5,.05,abs(fract(zz)-.5))*step(.62,h1(id+11.))*smoothstep(0.,.05,y)*smoothstep(.05+.35*ST,.05,y);
 col+=mix(A,vec3(1.),.75)*sl*ST*smoothstep(.10,.8,r);
 col+=mix(A,vec3(1.),.6)*exp(-r*r*30.)*IN*.55; // heller Kern
 col=mix(col,vec3(1.),WE);col*=1.-.32*smoothstep(.9,2.0,r);
 col=col/(1.+max(vec3(0.),col-.85)*.75);gl_FragColor=vec4(col,1.);}`;
const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);g.useProgram(pr);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'q');g.vertexAttribPointer(g.getAttribLocation(pr,'q'),2,g.FLOAT,false,0,0);g.viewport(0,0,W,H);
const U={};for(const k of['C','M','Z','R','TW','ST','HR','HT','SW','IN','WE','A','B','D'])U[k]=g.getUniformLocation(pr,k);
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255),mf=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const RB={A:rgb('#2f6bff'),B:rgb('#0b35c9'),D:rgb('#020a33')},RW={A:rgb('#ffffff'),B:rgb('#c9d6ff'),D:rgb('#6f8fe8')},ROT={A:rgb('#ff2b4e'),B:rgb('#b3062f'),D:rgb('#2c0210')},BLAU={A:rgb('#2f6bff'),B:rgb('#0b35c9'),D:rgb('#020a33')},WEISS={A:rgb('#f4f5f7'),B:rgb('#c9ccd3'),D:rgb('#8d929d')};
function gl(o,F){g.uniform2f(U.C,o.x,o.y);for(const k of['M','Z','R','TW','ST','HR','HT','SW','IN','WE'])g.uniform1f(U[k],o[k]||0);for(const k of['A','B','D'])g.uniform3fv(U[k],F[k]);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,3);c.drawImage(gc,0,0)}
function ring(x,y,r,d,F,{sw=1,gl:gg=1}={}){if(r<2)return;gl({x,y,M:1,HR:r/540,HT:d/540,SW:sw,IN:gg},F)}
