const W=1080,H=1920,ENDE=668;
const nachf=(t,a=.6,b=.2)=>t<=0?0:Math.sin(t*a)*Math.exp(-t*b);
const T={w1:22,w2:46,w3:70,griff:96,halt:106,foto:166,sturz:226,makro:240,dial:290,lang:306,zurueck:372,s1:392,s2:404,s3:416,lauf:424,handy:486,daumen:518,los:542,rein:612,ende:638};
async function start(){await document.fonts.load('100px G');for(const k of['a','b','c'])await lade(k,k+'.jpg');await lade('hand','hand.png');for(const[k,s]of[['t1','k/fa/001.jpg'],['t2','k/fa/200.jpg'],['t3','k/mz/140.jpg'],['t4','k/fa/090.jpg'],['t5','k/mz/200.jpg'],['t6','k/fa/280.jpg']])await lade(k,s);
 const o=new OffscreenCanvas(270,480),q=o.getContext('2d');q.filter='blur(9px) brightness(.42) saturate(.8)';q.drawImage(IMG.t3,-15,-25,300,530);IMG.bl=o}
const n3=(k,n,N)=>k+String(cl(Math.round(n),1,N)).padStart(3,'0');
// Tempo der Clips
const faN=f=>1+(f-T.halt)*1.55*(1-.25*P(f,150,220)),mzN=f=>{const a=T.lang,s=f<a?56+(f-T.sturz)*1.35:0;const b=56+(a-T.sturz)*1.35;return f<a?s:b+18*aus(P(f,a,a+26))+(f-a)*.16};
const leN=f=>1+Math.max(0,f-T.handy)*.8,
 lauf=f=>P(f,T.lauf,T.lauf+58);
async function vor(f){const w=new Set();for(const d of[-.6,0,.6]){const g=((f+d)%ENDE+ENDE)%ENDE;if(g>T.w3-3&&g<T.sturz+18)w.add(n3('fa',faN(g),303));if(g>T.sturz-2&&g<T.lauf+4)w.add(n3('mz',mzN(g),312));if(g>T.zurueck&&g<T.handy+30){const q=lauf(g);w.add(q<.36?n3('fa',20+q*300,303):q<.68?n3('fa',150+(q-.36)*400,303):n3('mz',110+(q-.68)*320,312))}if(g>T.handy-4)w.add(n3('fa',1+(g-T.handy)*1.2,303))}for(const k of Object.keys(KL))if(!w.has(k))delete KL[k];await Promise.all([...w].map(k=>KL[k]?0:lade(k,'k/'+k.slice(0,2)+'/'+k.slice(2)+'.jpg',KL)))}
const nah=(k,n,N)=>KL[n3(k,n,N)]||KL[Object.keys(KL).filter(x=>x.startsWith(k)).sort((a,b)=>Math.abs(a.slice(2)-n)-Math.abs(b.slice(2)-n))[0]];
const bk=im=>{if(im)c.drawImage(im,0,0,W,H)};
// Bedienung des Feeds: Herz, Blase, Pfeil, Fortschritt
function feed(f,o={}){const{h=0,p=.2,al=1,dx=0}=o;c.save();c.globalAlpha*=al;const g=c.createLinearGradient(0,1250,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=g;c.fillRect(0,1250,W,670);c.lineJoin=c.lineCap='round';c.lineWidth=9;c.strokeStyle='#fff';c.fillStyle='#fff';
 const x=984-dx;c.save();c.translate(x,1190);const s=1+(h>0?Math.sin(cl(h)*Math.PI)*.45:0);c.scale(s,s);c.beginPath();c.moveTo(0,36);c.bezierCurveTo(-62,-6,-46,-48,-18,-42);c.quadraticCurveTo(-5,-39,0,-24);c.quadraticCurveTo(5,-39,18,-42);c.bezierCurveTo(46,-48,62,-6,0,36);c.closePath();h>.4?c.fill():0;c.stroke();c.restore();
 c.save();c.translate(x,1345);c.beginPath();c.ellipse(0,-4,42,37,0,.75*Math.PI,2.62*Math.PI);c.lineTo(-38,38);c.closePath();c.stroke();c.restore();
 c.save();c.translate(x,1498);c.beginPath();c.moveTo(-40,-6);c.lineTo(42,-38);c.lineTo(10,40);c.lineTo(-4,10);c.closePath();c.moveTo(-4,10);c.lineTo(42,-38);c.stroke();c.restore();
 c.globalAlpha*=.9;c.fillStyle='rgba(255,255,255,.3)';c.fillRect(48,1826,W-96,8);c.fillStyle='#fff';c.fillRect(48,1826,(W-96)*p,8);c.restore()}
function karte(k,y){if(Math.abs(y)>=H+60)return;c.save();c.translate(0,y);c.beginPath();c.roundRect(0,0,W,H,Math.min(56,Math.abs(y)*.5));c.clip();if(typeof k=='string')bk(IMG[k]);else k();c.restore()}
function finger(x,y,al,gr=1){if(al<=0)return;c.save();c.globalAlpha=al;c.fillStyle='rgba(255,255,255,.34)';kreis(x,y,74*gr);c.fill();c.lineWidth=6;c.strokeStyle='#fff';c.stroke();c.restore()}
function regler(f){// Tempo: Ring mit Strichen dreht sich, Zahl rollt herunter
 const a=P(f,T.dial,T.dial+8)*(1-P(f,T.zurueck-10,T.zurueck));if(a<=0)return;const p=fed(f,T.dial,26),d=io(P(f,T.lang,T.lang+24)),X=540,Y=1330,R=232;c.save();c.globalAlpha=a;c.translate(X,Y);c.scale(mix(.4,1,p),mix(.4,1,p));c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=70;c.shadowOffsetY=24;c.fillStyle='rgba(18,14,12,.74)';kreis(0,0,R);c.fill();c.restore();
 for(let i=0;i<60;i++){const w=i/60*Math.PI*2-d*Math.PI*1.35-Math.PI/2,l=i%5?18:36,q=((w+Math.PI/2)%(Math.PI*2)+Math.PI*2)%(Math.PI*2),nr=Math.min(q,Math.PI*2-q);c.strokeStyle=`rgba(255,255,255,${mix(.95,.22,cl(nr/1.7))})`;c.lineWidth=i%5?5:8;c.lineCap='round';c.beginPath();c.moveTo(Math.cos(w)*(R-26),Math.sin(w)*(R-26));c.lineTo(Math.cos(w)*(R-26-l),Math.sin(w)*(R-26-l));c.stroke()}
 c.fillStyle='#fff';c.beginPath();c.moveTo(0,-R+6);c.lineTo(-20,-R-28);c.lineTo(20,-R-28);c.closePath();c.fill();
 c.save();c.beginPath();c.rect(-R,-78,R*2,156);c.clip();['1×','0,5×','0,1×'].forEach((t,i)=>{const e=d*2-i;if(Math.abs(e)<1)wort(t,0,-e*150+40,i?118:140,{sch:0,al:1-Math.abs(e)})});c.restore();c.restore()}
// Schnittplatz: der Film zieht sich zusammen, drei Stuecke rasten ein
const ZL=[['t1','t4','t2'],['t2','t4','t6'],['t3','t5','t3']],ZX=[72,392,712],ZW=296;
function schnitt(f){const q=lauf(f),st=nachf(f-T.s1-8,.9,.2)+nachf(f-T.s2-8,.9,.2)+nachf(f-T.s3-8,.9,.2);
 c.drawImage(IMG.bl,-30,-50,1140,2020);
 // Zeitleiste
 const ein_=aus(P(f,T.zurueck+4,T.zurueck+24)),wg=ein(P(f,T.handy-4,T.handy+16));c.save();c.translate(0,(1-ein_)*700+wg*800+st*9);c.fillStyle='rgba(255,255,255,.10)';c.beginPath();c.roundRect(44,1396,W-88,300,46);c.fill();
 c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<46;i++)c.fillRect(74+i*20.7,1420,4,i%5?14:28);
 ZL.forEach((l,i)=>{const t=[T.s1,T.s2,T.s3][i],p=fed(f,t,22);if(f<t)return;const x=ZX[i]+(1-p)*[-900,0,900][i],y=1476+(i==1?(1-p)*700:0);c.save();c.translate(x+ZW/2,y+94);c.rotate((1-cl(p))*[-.3,.2,.3][i]);c.translate(-ZW/2,-94);c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=30;c.shadowOffsetY=12;c.beginPath();c.roundRect(0,0,ZW,188,26);c.fillStyle='#111';c.fill();c.shadowColor='transparent';c.clip();l.forEach((k,j)=>c.drawImage(IMG[k],0,mix(300,620,j/2),1080,1200,j*ZW/3,0,ZW/3+1,188));const an=q>i/3&&q<(i+1)/3+.01||q>=1;c.lineWidth=an?14:4;c.strokeStyle=an?'#fff':'rgba(255,255,255,.5)';c.beginPath();c.roundRect(0,0,ZW,188,26);c.stroke();c.restore()});
 if(f>T.lauf-10){const x=mix(72,1008,q);c.save();c.globalAlpha=P(f,T.lauf-10,T.lauf-2);c.fillStyle='#fff';c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=16;c.beginPath();c.roundRect(x-6,1408,12,276,6);c.fill();c.beginPath();c.moveTo(x-28,1392);c.lineTo(x+28,1392);c.lineTo(x+28,1420);c.lineTo(x,1448);c.lineTo(x-28,1420);c.closePath();c.fill();c.restore()}
 c.restore()}
const VX=540,VY=985,VH=790;
function vorschau(f){const q=lauf(f);if(f<T.lauf)return nah('mz',mzN(f),312);if(q<.36)return nah('fa',20+q*300,303);if(q<.68)return nah('fa',150+(q-.36)*400,303);return nah('mz',110+(q-.68)*320,312)}
const HX=452,HY=713,HW=640,HH=1392;
function szene(f){c.filter='none';c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);FAM='G';
 // ======= 1 Feed: grau, weiter, weiter, weiter =======
 if(f<T.halt+30){const o=H+40,wi=t=>aus(P(f,t,t+17)),s=wi(T.w1)+wi(T.w2)+wi(T.w3),gr=P(f,T.griff,T.griff+9),lo=f>T.halt?1-fed(f,T.halt,22):weich(gr),zug=lo*330,Y=-s*o;
  [['a',0],['b',1],['c',2]].forEach(([k,i])=>karte(()=>{c.save();kam(1.03+.06*P(f,[-24,T.w1,T.w2][i],[T.w1,T.w2,T.w3][i]+20),540,960);bk(IMG[k]);c.restore();c.fillStyle='rgba(0,0,0,.22)';c.fillRect(0,0,W,H);feed(f,{p:P(f,[-16,T.w1,T.w2][i],[T.w1,T.w2,T.w3][i]+90)})},Y+i*o));
  karte(()=>leben(f),Y+3*o-zug);
  if(zug>1)karte('b',Y+4*o-zug);
  rolle([['Weiter.',-12],['Weiter. ',T.w1+3],['Weiter.  ',T.w2+3],['Weiter.   ',T.w3+3]],f,1010,900,T.halt-2,{s:290,sch:.6});
  // Daumen: wischt jedes Mal mit
  for(const t of[T.w1,T.w2,T.w3]){const p=P(f,t-7,t+12);if(p>0&&p<1)finger(790,mix(1560,820,io(p)),Math.sin(p*Math.PI))}const g=P(f,T.griff-6,T.halt+10);if(g>0&&g<1)finger(790,1560-zug,Math.min(1,g*5)*(1-P(f,T.halt,T.halt+10)))}
 else if(f<T.sturz+12)leben(f);
 // ======= 2 Farbe schiesst hinein, das Foto lebt =======
 if(f<T.sturz){rolle([['Halt.',T.halt+4]],f,620,900,T.foto-8,{s:390,sch:.6});rolle([['Ein Foto.',T.foto]],f,520,900,T.sturz-14,{s:250,sch:.6})}
 // ======= 3 Ganz nah =======
 if(f>=T.sturz&&f<T.zurueck){const a=P(f,T.sturz+2,T.sturz+12);c.save();c.globalAlpha=a;const z=mix(1.7,1.02,aus(P(f,T.sturz,T.sturz+34)))+P(f,T.makro,T.zurueck)*.10;kam(z,540,960,(1-aus(P(f,T.sturz,T.sturz+34)))*.10);bk(nah('mz',mzN(f),312));c.restore();
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(20,8,2,.45)');g.addColorStop(.5,'rgba(20,8,2,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
  rolle([['Ganz nah.',T.makro+2],['Ganz langsam.',T.lang+8]],f,560,920,T.zurueck-8,{s:250,sch:.6});regler(f)}
 // ======= 4 Schnitt: Bild zieht sich zusammen =======
 if(f>=T.zurueck&&f<T.handy+30){const p=io(P(f,T.zurueck,T.zurueck+26)),e=io(P(f,T.handy,T.handy+26));schnitt(f);const k=mix(mix(1.12,VH/H,p),.70*HH/H*1.0,e),im=vorschau(f);c.save();c.translate(540,mix(mix(960,VY,p),1210,e)+nachf(f-T.s2-8,.9,.2)*8);c.scale(k,k);c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=60;c.shadowOffsetY=30;const bw=mix(1080,HW/(HH/H),e);c.beginPath();c.roundRect(-bw/2,-960,bw,H,mix(96*p,110,e));c.fillStyle='#000';if(p>.02)c.fill();c.shadowColor='transparent';c.clip();if(im)c.drawImage(im,-540,-960,W,H);if(e>0){c.globalAlpha=e;const i2=nah('fa',1+(f-T.handy)*1.2,303);if(i2)c.drawImage(i2,-540,-960,W,H)}c.restore();
  rolle([['Ein Film.',T.lauf-4]],f,520,900,T.handy-2,{s:250,sch:.6})}
 // ======= 5 In der Hand: der Daumen will weiter und bleibt =======
 if(f>=T.handy+4){const e=fed(f,T.handy+4,34),v=io(P(f,T.rein,T.ende)),k=Math.exp(mix(Math.log(.70),Math.log(1080/HW*1.03),v)),X=540,Y=mix(1210+(1-e)*1500,960,v),rot=(mix(.10,-.02,cl(e))+Math.sin(f*.04)*.008)*(1-v),l=P(f,T.daumen,T.los),zug=f>T.los?(1-fed(f,T.los,24))*520:weich(l)*520;
  if(f>=T.handy+30)c.drawImage(IMG.bl,-30,-50,1140,2020);
  c.save();c.translate(X,Y);c.rotate(rot);c.scale(k,k);c.translate(-(HX+HW/2),-(HY+HH/2));c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=80;c.shadowOffsetY=50;c.drawImage(IMG.hand,0,0);c.restore();
  c.save();c.beginPath();c.roundRect(HX-3,HY-3,HW+5,HH+6,84);c.clip();c.fillStyle='#000';c.fillRect(HX-9,HY-9,HW+18,HH+18);const s=HH/H;c.translate(HX+HW/2,HY+HH/2);c.scale(s,s);c.translate(-540,-960);
  const im=nah('fa',1+(f-T.handy)*1.2,303);karte(()=>{bk(im);feed(f,{h:P(f,T.los+10,T.los+34),p:P(f,T.handy,ENDE),dx:112})},-zug);if(zug>1)karte(()=>{bk(IMG.a);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(0,0,W,H);feed(f,{p:0,dx:112})},H+40-zug);
  c.restore();c.drawImage(IMG.hand,0,0);
  const fa=P(f,T.daumen-8,T.daumen)*(1-P(f,T.los,T.los+14));if(fa>0){c.translate(HX+HW/2,HY+HH/2);c.scale(s,s);finger(300,500-zug,fa,1.3)}
  c.restore();
  rolle([['Hängen',T.los+4]],f,360,900,T.rein-6,{s:225,sch:.7});rolle([['geblieben.',T.los+14]],f,570,900,T.rein-2,{s:225,sch:.7});
  if(f>=T.ende){const o=H+40,w=aus(P(f,T.ende+4,T.ende+22));c.fillStyle='#000';c.fillRect(0,0,W,H);karte(()=>{const m=nah('fa',1+(f-T.handy)*1.2,303);c.save();kam(HW*1.03*1080/HW/1080*(HH/H)*(W/HW)*1.0>0?1.0*(1080/HW*1.03*HH/H):1,540,960);bk(m);feed(f,{h:1,p:P(f,T.handy,ENDE),dx:112});c.restore()},-w*o);karte(()=>{c.save();kam(1.03+.06*P(f-ENDE,-24,T.w1+20),540,960);bk(IMG.a);c.restore();c.fillStyle='rgba(0,0,0,.22)';c.fillRect(0,0,W,H);feed(f,{p:P(f-ENDE,-16,T.w1+90)})},(1-w)*o);const p=P(f,T.ende-2,T.ende+18);if(p>0&&p<1)finger(790,mix(1560,820,io(p)),Math.sin(p*Math.PI));rolle([['Weiter.',ENDE-12]],f,1010,900,9999,{s:290,sch:.6})}}
 const g=c.createRadialGradient(540,960,760,540,960,1280);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.30)');c.fillStyle=g;c.fillRect(0,0,W,H)}
// das Croissant-Foto: erst grau und still, dann schlaegt die Farbe von der Mitte nach aussen
const gl=new OffscreenCanvas(W,H),gx=gl.getContext('2d');
function leben(f){const n=Math.max(1,faN(f)),im=nah('fa',n,303);if(!im)return;const t=f-T.halt,st=ein(P(f,T.sturz-18,T.sturz+12)),z=1.02+nachf(t,.55,.13)*.05+st*3.2;c.save();kam(z,mix(540,470,st),mix(960,1010,st),st*-.12);
 const r=aus(P(f,T.halt,T.halt+34))*1500;if(r<1490){c.save();c.filter='grayscale(.9) brightness(.80)';bk(im);c.restore();if(r>0){c.save();kreis(400,1040,r);c.clip();bk(im);c.restore();c.save();c.globalCompositeOperation='lighter';c.globalAlpha=1-r/1500;c.lineWidth=60*(1-r/1500)+6;c.strokeStyle='#ffe9cf';c.filter='blur(12px)';kreis(400,1040,r);c.stroke();c.restore()}}else bk(im);c.restore();
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(18,8,2,.42)');g.addColorStop(.42,'rgba(18,8,2,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
 feed(f,{p:P(f,T.halt,T.sturz+40),al:1-P(f,T.foto-10,T.foto+6)})}
async function bild(f,n=8,sh=.9){await vor(f);X.globalAlpha=1;for(let i=0;i<n;i++){c.reset();c.imageSmoothingQuality='high';szene(f+(n>1?(i/n-.5)*sh:0));X.globalAlpha=1/(i+1);X.drawImage(off,0,0)}X.globalAlpha=1}
