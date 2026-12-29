const W=1080,H=1920,ENDE=664;
const nachf=(t,a=.6,b=.2)=>t<=0?0:Math.sin(t*a)*Math.exp(-t*b);
const T={riss:26,fall:40,tipp:60,lupe:110,schalt:122,an:138,tauch:186,raum:210,wisch:268,knopf:302,druck:334,panel:338,ok:396,raus:414,web:436,web2:466,weg:508,b1:512,b2:528,b3:544,nacht:554,eins:602,schild:616};
async function start(){await document.fonts.load('100px G');await lade('hand','hand.png')}
const pp=(n,N)=>{const m=2*(N-1),k=((Math.round(n)%m)+m)%m;return k<N?k:m-k};
const z2=(n,i)=>n+'-'+String(i).padStart(2,'0');
const aus_=f=>z2('aus',22+pp(f/ENDE*352,45)),an_=f=>z2('an',1+pp((f-T.an)/2,30)),str_=f=>z2('strasse',cl(1+Math.round((f-T.tauch+20)/2),1,66)),raum_=f=>z2('raum',cl(1+Math.round((f-T.raum+6)/2),1,64)),platz_=f=>z2('platz',cl(1+Math.round((f-T.wisch)/2.4),1,60));
async function vor(f){const w=new Set();for(const d of[-1,0,1]){const g=((f+d)%ENDE+ENDE)%ENDE;if(g<T.tauch+14||g>T.raus-3)w.add(aus_(g));if(g>T.an-4&&g<T.raum+12||g>T.b1-3&&g<T.schild+20)w.add(an_(g));if(g>T.raum-14&&g<T.wisch+20)w.add(raum_(g));if(g>T.wisch-3&&g<T.weg+30)w.add(platz_(g))}for(const k of Object.keys(KL))if(!w.has(k))delete KL[k];await Promise.all([...w].map(k=>KL[k]?0:lade(k,'k/m/'+k+'.jpg',KL)))}
const bk=(k)=>{const im=KL[k];if(im)c.drawImage(im,0,4,1080,1912,0,0,W,H)};
// Licht geht an: Lampen wachsen einzeln aus der Dunkelheit
const lay=new OffscreenCanvas(W,H),lx=lay.getContext('2d');
const LA=[[463,935,760],[736,825,980],[900,1270,1300]];
function lampen(f,ts,al=1){const im=KL[an_(f)];if(!im)return;lx.globalCompositeOperation='source-over';lx.clearRect(0,0,W,H);let nz=0;ts.forEach((t,i)=>{const p=P(f,t,t+34);if(p<=0)return;nz=1;const fl=f-t<9?(Math.floor(f-t)%4<2?1:.25):1,[x,y,r]=LA[i],R=aus(p)*r*1.15,g=lx.createRadialGradient(x,y,0,x,y,R+1);g.addColorStop(0,`rgba(255,255,255,${fl})`);g.addColorStop(.45,`rgba(255,255,255,${.85*fl})`);g.addColorStop(1,'rgba(255,255,255,0)');lx.fillStyle=g;lx.fillRect(0,0,W,H)});if(!nz)return;const v=P(f,Math.max(...ts)+10,Math.max(...ts)+44);if(v>0){lx.fillStyle=`rgba(255,255,255,${v})`;lx.fillRect(0,0,W,H)}lx.globalCompositeOperation='source-in';lx.drawImage(im,0,4,1080,1912,0,0,W,H);c.save();c.globalAlpha*=al;c.drawImage(lay,0,0);c.restore();
 ts.forEach((t,i)=>{const q=f-t;if(q<0||q>30)return;const[x,y]=LA[i],g=c.createRadialGradient(x,y,0,x,y,420);g.addColorStop(0,`rgba(255,214,160,${(1-q/30)*.8})`);g.addColorStop(1,'rgba(255,214,160,0)');c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()})}
// ---- das eine Ding: eine weisse Form, die alles wird
function form(x,y,w,h,r,{rot=0,al=1,gl=0,sx=1,sy=1}={},inh){if(al<=0)return;c.save();c.globalAlpha*=al;c.translate(x,y);c.rotate(rot);c.scale(sx,sy);
 if(gl>0){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,0,0,0,0,w*.95);g.addColorStop(0,`rgba(190,214,255,${.42*gl})`);g.addColorStop(1,'rgba(150,185,255,0)');c.fillStyle=g;c.fillRect(-w*1.2,-w*1.2,w*2.4,w*2.4);c.restore()}
 c.save();c.shadowColor='rgba(2,5,14,.55)';c.shadowBlur=70;c.shadowOffsetY=34;const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#fff');g.addColorStop(.6,'#f4f6f9');g.addColorStop(1,'#dbe1ea');c.fillStyle=g;c.beginPath();c.roundRect(-w/2,-h/2,w,h,Math.min(r,w/2,h/2));c.fill();c.restore();
 c.save();c.beginPath();c.roundRect(-w/2,-h/2,w,h,Math.min(r,w/2,h/2));c.clip();if(inh)inh(w,h);c.restore();c.restore()}
const txt=(t,x,y,s,o={})=>wort(t,x,y+s*.355,s,{col:'#10131a',sch:0,...o});
const lup=(x,y,r,d=11)=>{c.lineWidth=d;c.strokeStyle='#10131a';c.lineCap='round';kreis(x,y,r);c.stroke();c.beginPath();c.moveTo(x+r*.74,y+r*.74);c.lineTo(x+r*1.6,y+r*1.6);c.stroke()};
// Zustand der Form: Schritt fuer Schritt, jeder Wechsel federt
const ST=[[-99,540,930,700,236,118],[T.fall,540,960,960,190,95],[T.lupe,540,960,190,190,95],[T.schalt,540,960,520,250,125],[T.raum-6,540,330,960,140,70],[T.knopf,540,1470,800,200,100],[T.panel,540,1130,900,860,90],[T.ok,540,1130,330,330,165]];
function zu(f){let a=ST[0].slice(1);for(let i=1;i<ST.length;i++){const t=ST[i][0];if(f<=t)break;const p=fed(f,t,28),pw=fed(f,t+2,30);a=[mix(a[0],ST[i][1],p),mix(a[1],ST[i][2],p),mix(a[2],ST[i][3],pw),mix(a[3],ST[i][4],p),mix(a[4],ST[i][5],cl(p))]}return a}
const da=(f,a,b,e=8)=>P(f,a,a+e)*(1-P(f,b-e,b));
function rad(l,n,x,y,s,h){// Drehrad: Zeilen laufen durch
 l.forEach((t,i)=>{const d=i-n;if(Math.abs(d)>1.9)return;const k=Math.cos(d*.62);wort(t,x,y+Math.sin(d*.62)*h*1.45+s*.355*k,s,{col:'#10131a',sch:0,sy:k,al:Math.pow(cl(1-Math.abs(d)*.55),1.6)})})}
function schild(f,rs=0){// Schild an zwei Schnueren
 const sw=Math.sin(f/ENDE*Math.PI*2*6)*.045,ri=ein(P(f,T.riss,T.fall))*1.05,ab=f>=T.fall;return{sw,ri,ab}}
function schnur(x0,y0,x1,y1,al=1,hang=0){c.save();c.globalAlpha*=al;c.strokeStyle='#e9e2d6';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2+hang,(y0+y1)/2+Math.abs(hang),x1,y1);c.stroke();c.restore()}
function inhalt(f){return(w,h)=>{FAM='G';
 let a=1-P(f,T.fall-2,T.fall+8);if(a>0)txt('Geschlossen',0,0,106,{al:a});
 // Suche
 a=da(f,T.fall+8,T.lupe+6);if(a>0){c.save();c.globalAlpha=a;const s='tisch samstag',n=Math.floor(P(f,T.tipp,T.tipp+42)*s.length+.001),t=s.slice(0,n);txt(t,-w/2+66,0,108,{mitte:0});if(f<T.tipp||f<T.lupe&&Math.floor(f/12)%2==0||f<T.tipp+46){c.fillStyle='#2f6bff';c.fillRect(-w/2+74+(t?breit(t,108):0),-56,8,112)}lup(w/2-104,-8,30,12);c.restore()}
 a=da(f,T.lupe+6,T.schalt+6,6);if(a>0){c.save();c.globalAlpha=a;lup(-8,-8,36,14);c.restore()}
 // Schalter
 a=da(f,T.schalt+2,T.raum-2,6);if(a>0){const p=fed(f,T.an-6,18),q=cl(p);c.save();c.globalAlpha=a;c.fillStyle=`rgb(${mix(36,47,q)},${mix(42,107,q)},${mix(58,255,q)})`;c.fillRect(-w/2,-h/2,w,h);const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.4,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h);const x=mix(-w/2+h/2,w/2-h/2,p);c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=26;c.shadowOffsetY=10;c.fillStyle='#fff';const st=1+Math.sin(P(f,T.an-6,T.an+6)*Math.PI)*.25,R=h/2-20;c.beginPath();c.ellipse(x,0,R*st,R/Math.sqrt(st),0,0,7);c.fill();c.restore()}
 // Kopfzeile der Seite
 a=da(f,T.raum+4,T.knopf+4);if(a>0){c.save();c.globalAlpha=a;txt('Morgenduft',-w/2+58,0,74,{mitte:0});c.fillStyle='#10131a';for(const y of[-15,11]){c.beginPath();c.roundRect(w/2-124,y,70,9,5);c.fill()}c.restore()}
 a=da(f,T.knopf+4,T.panel+6,6);if(a>0)txt('Tisch sichern',0,0,102,{al:a});
 // Tag und Zeit
 a=da(f,T.panel+6,T.ok+6);if(a>0){c.save();c.globalAlpha=a;const n1=aus(P(f,T.panel+8,T.panel+36))*5,n2=aus(P(f,T.panel+14,T.panel+50))*7;c.fillStyle='#e4e9f0';c.beginPath();c.roundRect(-w/2+44,-108,w-88,216,56);c.fill();rad(['Mo','Di','Mi','Do','Fr','Sa','So'],n1,-262,0,172,172);rad(['16:00','16:30','17:00','17:30','18:00','18:30','19:00','19:30','20:00'],n2,130,0,172,172);c.restore()}
 a=P(f,T.ok+2,T.ok+10);if(a>0){c.save();c.globalAlpha=a;c.fillStyle='#10131a';c.fillRect(-w/2,-h/2,w,h);c.globalAlpha=1;c.strokeStyle='#fff';c.lineWidth=32;c.lineCap=c.lineJoin='round';c.setLineDash([260*aus(P(f,T.ok+6,T.ok+22)),500]);c.beginPath();c.moveTo(-72,4);c.lineTo(-20,56);c.lineTo(78,-50);c.stroke();c.restore()}
}}
function finger(x,y,f,t){const p=P(f,t-14,t),q=P(f,t,t+16);if(p<=0||q>=1)return;c.save();c.globalAlpha=p*(1-q);c.fillStyle='rgba(16,19,26,.30)';kreis(x+(1-aus(p))*160,y+(1-aus(p))*260,58*(1+(1-p)*.5)-Math.sin(P(f,t-4,t+6)*Math.PI)*12);c.fill();c.lineWidth=6;c.strokeStyle='rgba(255,255,255,.9)';c.stroke();c.restore();if(f>t){c.save();c.globalAlpha=(1-q)*.8;c.lineWidth=14*(1-q);c.strokeStyle='#fff';kreis(x,y,60+q*330);c.stroke();c.restore()}}
function dunkel(o,u){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(6,9,18,${o})`);g.addColorStop(.42,'rgba(6,9,18,0)');g.addColorStop(.62,'rgba(6,9,18,0)');g.addColorStop(1,`rgba(6,9,18,${u})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
// die Seite: Fensterfahrt, Raum, Tisch. Wird in voller Groesse und spaeter klein im Handy gezeigt
function seite(f){
 const w=io(P(f,T.wisch,T.wisch+18));
 if(w<1){c.save();c.translate(-w*W*1.03,0);const t=P(f,T.raum-8,T.wisch+10);kam(1.05+aus(t)*.13+(1-aus(P(f,T.raum-8,T.raum+18)))*-.0,560,1000,w*-.05);bk(raum_(f));c.restore();}
 if(w>0){c.save();c.translate((1-w)*W*1.03,0);const t=P(f,T.wisch,T.weg);kam(1.18-aus(t)*.10+(f>T.druck?Math.sin(P(f,T.druck,T.druck+14)*Math.PI)*.012:0),560,1010,(1-w)*.05);bk(platz_(f));c.restore()}
 dunkel(.5,.35);FAM='G';
 const pa=P(f,T.panel,T.panel+16)*(1-P(f,T.ok+2,T.ok+18));if(pa>0){c.fillStyle=`rgba(6,9,18,${pa*.45})`;c.fillRect(0,0,W,H)}
 if(f<T.wisch+20){c.save();c.translate(-w*W*1.2,0);rolle([['Draußen',T.raum+6]],f,700,900,9999,{s:236,sch:.6});rolle([['Regen.',T.raum+16]],f,930,900,9999,{s:236,sch:.6});c.restore()}
 if(f>T.wisch&&f<T.panel+24){rolle([['Drinnen',T.wisch+10]],f,640,900,T.panel-2,{s:236,sch:.6});rolle([['Kuchen.',T.wisch+18]],f,870,900,T.panel+2,{s:236,sch:.6})}
}
function szene(f){c.filter='none';c.globalAlpha=1;c.fillStyle='#05070d';c.fillRect(0,0,W,H);FAM='G';
 const[x,y,w,h,r]=zu(f);
 // ======= Fenster bei Nacht =======
 if(f<T.raum+6||f>=T.raus-2){
  const te=f>T.raus-9?0:P(f,T.tauch,T.raum+4),e=te*te*te,z=Math.exp(e*1.5),nah=f<T.tauch?1.04+weich(P(f,0,T.tauch))*.07:1.11,nd=f>T.raus?1.12-weich(P(f,T.raus,ENDE))*.08:0,stoss=nachf(f-T.an,.8,.2)*.008+nachf(f-T.fall-10,.8,.2)*.012;
  c.save();kam((nd||nah)*z+stoss,mix(540,690,e),mix(960,1130,e),0);bk(aus_(f));c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.75;bk(aus_(f));c.restore();
  if(f>T.an-2&&f<T.raum+8)lampen(f,[T.an,T.an+6,T.an+12]);
  if(f>T.b1){const le=1-P(f,T.eins+2,T.schild+8);if(le>0)lampen(f,[T.b1+14,T.b2+14,T.b3+14],le)}
  c.restore();dunkel(.42,.35);
  // Worte
  rolle([['Sonntag,',-20]],f,400,900,T.riss+4,{s:205,sch:.7});rolle([['23 Uhr.',-12]],f,600,900,T.riss+8,{s:205,sch:.7});
  rolle([['Online',T.an+2]],f,470,900,T.tauch+2,{s:290,sch:.6});rolle([['offen.',T.an+12]],f,740,900,T.tauch+6,{s:290,sch:.6});
  if(f>T.weg){rolle([['Über Nacht',T.nacht]],f,420,900,T.schild-2,{s:205,sch:.7});rolle([['gebucht.',T.nacht+9]],f,630,900,T.schild+2,{s:205,sch:.7});rolle([['Sonntag,',ENDE-20]],f,400,900,9999,{s:205,sch:.7});rolle([['23 Uhr.',ENDE-12]],f,600,900,9999,{s:205,sch:.7})}
 }
 // ======= Seite in voller Groesse =======
 if(f>=T.raum-8&&f<T.raus){const a=P(f,T.raum-8,T.raum+4);c.save();c.globalAlpha=a;const k=mix(1.5,1,aus(P(f,T.raum-8,T.raum+22)));c.translate(540,960);c.scale(1/ k*0+1,1);c.translate(-540,-960);seite(f);c.restore()}
 // ======= die Form =======
 if(f<T.raus){
  if(f<T.fall+34){const s=schild(f),ax=540,ay=620;c.save();if(f<T.fall){c.translate(ax,ay);c.rotate(s.sw);c.translate(-ax,-ay)}
   const Lx=540-270,Ly=930-104;if(f<T.riss){schnur(ax,ay,540-270,Ly);schnur(ax,ay,540+270,Ly);c.fillStyle='#e9e2d6';kreis(ax,ay,17);c.fill();form(540,930,700,236,118,{},inhalt(f))}
   else if(f<T.fall){c.fillStyle='#e9e2d6';schnur(ax,ay,Lx,Ly);const q=P(f,T.riss,T.riss+14);schnur(ax,ay,mix(810,ax+30,aus(q)),mix(Ly,ay+190,q),1,(1-q)*60);kreis(ax,ay,17);c.fill();c.translate(Lx,Ly);c.rotate(s.ri);c.translate(-Lx,-Ly);form(540,930,700,236,118,{},inhalt(f))}
   else{const p=fed(f,T.fall,24),q=P(f,T.fall,T.fall+16);schnur(ax,ay,mix(Lx,ax-20,q),mix(Ly,ay-900,ein(q)),1-q);const a=1.05,px=Lx+Math.cos(a)*270-Math.sin(a)*104,py=Ly+Math.sin(a)*270+Math.cos(a)*104;form(mix(px,540,p),mix(py,960,p),mix(700,960,cl(p,0,1.1)),mix(236,190,p),118,{rot:a*(1-p),gl:cl(p)},inhalt(f))}c.restore()}
  else{const dr=Math.sin(P(f,T.druck-4,T.druck+8)*Math.PI)*.07;form(x,y,w,h,r,{gl:f<T.an?1:f<T.raum?.5:0,sx:1-dr,sy:1-dr},inhalt(f))}
  finger(700,1000,f,T.an-6);finger(620,1490,f,T.druck);
  // Lichtring beim Haken
  const l=f-T.ok-8;if(l>0&&l<26){c.save();c.globalAlpha=(1-l/26)*.9;c.lineWidth=26*(1-l/26)+2;c.strokeStyle='#fff';kreis(540,1130,170+aus(l/26)*620);c.stroke();c.restore()}
 }
 // ======= Kamera zieht zurueck: das alles war ein Handy =======
 if(f>=T.raus&&f<T.weg+26){const p=io(P(f,T.raus,T.raus+40)),wg=ein(P(f,T.weg-6,T.weg+22)),HX=452,HY=713,HW=640,HH=1392;const kE=.80,kA=1080/HW*1.02,k=Math.exp(mix(Math.log(kA),Math.log(kE),p)),X=540,Y=mix(960,1230,p)+wg*1500+Math.sin(f*.05)*6*p,rot=Math.sin(p*Math.PI)*.05+(-.03+Math.sin(f*.035)*.008)*p;
  c.fillStyle=`rgba(4,6,14,${.40*(1-wg)})`;c.fillRect(0,0,W,H);
  c.save();c.translate(X,Y);c.rotate(rot);c.scale(k,k);c.translate(-(HX+HW/2),-(HY+HH/2));if(p>.02){c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=80;c.shadowOffsetY=50;c.drawImage(IMG.hand,0,0);c.restore()}
  c.save();c.beginPath();c.roundRect(HX-3,HY-3,HW+5,HH+6,84*P(p,0,.25)+.01);c.clip();const s=HH/H*1.0,sx=Math.max(HW/W,s);c.translate(HX+HW/2,HY+HH/2);c.scale(sx,sx);c.translate(-540,-960);seite(f);form(x,y,w,h,r,{},inhalt(f));c.restore();
  if(p>.02)c.drawImage(IMG.hand,0,0);c.restore();
  rolle([['Deine Website',T.web],['schläft nie.',T.web2]],f,440,900,T.weg,{s:200,sch:.7})}
 // ======= Meldungen auf dem dunklen Fenster, jede macht eine Lampe an =======
 if(f>=T.b1){const e=io(P(f,T.eins,T.schild)),m=[['Sa 19:30',T.b1,850],['Sa 18:00',T.b2,1070],['Sa 20:15',T.b3,1290]];const ho=fed(f,T.schild-2,26);
  m.forEach(([t,a,yy],i)=>{if(e>=1&&i)return;const p=fed(f,a,24);if(f<a)return;const Y=mix(yy,930,e),ww=mix(820,700,e),hh=mix(188,236,e);if(e<1)form(540+(1-p)*(i%2?-1100:1100),Y,ww,hh,118,{rot:(1-cl(p))*(i%2?-.3:.3),gl:.5*(1-e)},(w,h)=>{c.save();c.globalAlpha*=1-P(e,0,.4);c.fillStyle='#10131a';kreis(-w/2+98,0,54);c.fill();c.strokeStyle='#fff';c.lineWidth=13;c.lineCap=c.lineJoin='round';c.setLineDash([90*aus(P(f,a+12,a+24)),200]);c.beginPath();c.moveTo(-w/2+75,1);c.lineTo(-w/2+92,19);c.lineTo(-w/2+123,-17);c.stroke();c.setLineDash([]);c.restore();txt(t,-w/2+190,0,112,{mitte:0,al:1-P(e,0,.5)});if(i==2)txt('Geschlossen',0,0,106,{al:P(e,.6,1)})})});
  if(e>=1){const s=schild(f),q=P(f,T.schild,T.schild+10);c.save();c.translate(540,620);c.rotate(s.sw*P(f,T.schild,T.schild+20)+nachf(f-T.schild,.25,.07)*.03*(1-P(f,ENDE-20,ENDE)));c.translate(-540,-620);const Ly=826;schnur(540,mix(-200,620,aus(q)),270,Ly);schnur(540,mix(-200,620,aus(q)),810,Ly);c.fillStyle='#e9e2d6';kreis(540,mix(-200,620,aus(q)),17);c.fill();form(540,930,700,236,118,{},(w,h)=>txt('Geschlossen',0,0,106));c.restore()}}
 const g=c.createRadialGradient(540,960,760,540,960,1280);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=g;c.fillRect(0,0,W,H)}
async function bild(f,n=8,sh=.9){await vor(f);X.globalAlpha=1;for(let i=0;i<n;i++){c.reset();c.imageSmoothingQuality='high';szene(f+(n>1?(i/n-.5)*sh:0));X.globalAlpha=1/(i+1);X.drawImage(off,0,0)}X.globalAlpha=1}
