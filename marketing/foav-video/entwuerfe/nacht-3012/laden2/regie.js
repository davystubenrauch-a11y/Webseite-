const W=1080,H=1920,ENDE=1334;
const vorab=[['lap','laptop18.jpg'],['a1','w2/050.jpg'],['a2','w3/120.jpg'],['a3','w5/060.jpg'],['a4','w1/060.jpg'],['a5','w4/040.jpg'],['a6','w6/110.jpg'],['a7','w2/200.jpg'],['a8','w3/220.jpg'],['a9','w7/060.jpg'],['b1','w6/220.jpg'],['b2','w1/210.jpg'],['b3','w5/210.jpg']];
const T={an:62,du:84,hy:140,roll:204,hoch:294,was:312,bew:384,ico:456,weiss:556,tip:640,kipp:690,streif:742,flug:896,dreh:914,nah:1004,ab:1132,ic2:1150,heim:1270};
const SX=532,SY=2040,SW=2002,SH_=1328,KS=SW/1080;
const wackel=(f,k)=>{const w=f/ENDE*Math.PI*2;return Math.sin(w*6+k*1.7)*.5+Math.sin(w*13+k*3.1)*.3+Math.sin(w*27+k*5.3)*.12};
const MAKRO=[1180,3560,1.04],WEIT=[1532,2690,.522];
function kamera(f){const a=f<700?io(P(f,-16,82)):1-io(P(f,T.heim-6,ENDE+13.66)),nah=io(P(f,T.hy-10,T.hy+50))*(1-io(P(f,T.ico,T.ico+50)))*.07+io(P(f,T.weiss,T.weiss+50))*(1-io(P(f,T.kipp,T.kipp+40)))*.06+io(P(f,T.streif+30,T.streif+70))*(1-io(P(f,T.flug-10,T.flug+30)))*.08+io(P(f,T.nah-10,T.nah+60))*(1-io(P(f,T.ab,T.ab+40)))*.015;
 const s=Math.exp(mix(Math.log(MAKRO[2]),Math.log(WEIT[2]),a))*(1+nah);return{x:mix(MAKRO[0],WEIT[0],a)+wackel(f,1)*mix(20,60,a),y:mix(MAKRO[1],WEIT[1],a)+wackel(f,2)*mix(20,46,a),s,r:wackel(f,3)*.009+(1-a)*-.07}}
const hell=f=>weich(P(f,T.weiss-6,T.weiss+10))*(1-weich(P(f,T.heim-4,T.heim+26)));
// Inhalt des Schirms: Buehne 1080 breit, sichtbar y 602..1318
function grund(f){const h=hell(f);c.fillStyle='#05070d';c.fillRect(-20,590,1120,740);let g=c.createRadialGradient(540+Math.sin(f*Math.PI*8/ENDE)*160,1330,40,540,1330,820);g.addColorStop(0,'rgba(26,74,210,.62)');g.addColorStop(1,'rgba(10,20,60,0)');c.fillStyle=g;c.fillRect(-20,590,1120,740);if(h>0){c.save();c.globalAlpha=h;c.fillStyle='#f3f4f7';c.fillRect(-20,590,1120,740);g=c.createRadialGradient(540+Math.sin(f*.013)*300,1300,40,540,1300,900);g.addColorStop(0,'rgba(120,160,255,.42)');g.addColorStop(1,'rgba(120,160,255,0)');c.fillStyle=g;c.fillRect(-20,590,1120,740);c.restore()}}
const FOT=['a1','a3','a2','a5','a6','a4','a7','b1','a8','a9','b2','b3','a1','a3','a2','a5','a6','a4'];
function galerie(f,w,h){c.fillStyle='#0a0c12';c.fillRect(0,0,w,h);const v=weg(f,[[T.hy+10,0],[T.roll,60],[T.hoch-22,1180]],weich);c.save();c.translate(0,-v);const g=c.createLinearGradient(0,0,0,560);g.addColorStop(0,'#2a62ff');g.addColorStop(1,'#0a0c12');c.fillStyle=g;c.fillRect(0,0,w,560);wort('Fotos',46,300,108,{mitte:0,sch:0});wort('Dein Salon',48,366,42,{mitte:0,sch:0,col:'rgba(255,255,255,.72)'});const z=(w-3*14)/2;for(let i=0;i<18;i++){const x=14+(i%2)*(z+14),y=430+Math.floor(i/2)*(z+14);karte(x,y,z,z,26,()=>fuell(IMG[FOT[i]],x,y,z,z,{z:1.04}),{sch:0})}c.restore();leiste(w)}
function leiste(w,col='#fff'){wort('9:41',74,66,38,{mitte:0,sch:0,col});c.fillStyle=col;rr(w-120,38,52,26,8);c.fill()}
const dauer=f=>'0:0'+Math.floor(cl((f-T.dreh)/28,0,8));
function spieler(f,w,h){const an=f>=T.tip,t=Math.max(0,f-T.tip);if(an)fuell(clip('f2',50+t*.7,240),0,0,w,h);else fuell(clip('f2',50,240),0,0,w,h);let g=c.createLinearGradient(0,h*.6,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');c.fillStyle=g;c.fillRect(0,h*.6,w,h*.4);leiste(w);
 const k=1-ein(P(f,T.tip,T.tip+12)),d=fed(f,T.tip-10,14)-fed(f,T.tip+2,14);if(k>0){c.save();c.translate(w/2,h*.47);c.scale(k*(1-.14*d),k*(1-.14*d));c.fillStyle='#fff';kreis(0,0,104);c.fill();c.fillStyle='#1650ff';c.beginPath();c.moveTo(-32,-50);c.lineTo(56,0);c.lineTo(-32,50);c.closePath();c.fill();c.restore()}
 const rg=P(f,T.tip+2,T.tip+34);if(rg>0&&rg<1){c.strokeStyle=`rgba(255,255,255,${1-rg})`;c.lineWidth=14*(1-rg);kreis(w/2,h*.47,104+aus(rg)*420);c.stroke()}
 wort(t<2?'Dein Foto':'Dein Film',50,h-190,100,{mitte:0,sch:.4});c.fillStyle='rgba(255,255,255,.35)';rr(50,h-124,w-100,12,6);c.fill();c.fillStyle='#fff';rr(50,h-124,Math.max(12,(w-100)*cl(t/330)),12,6);c.fill()}
const VOLL=[['f3',240,1],['f5',240,1],['f6',240,1],['f2',240,1]];
function lauf(f,w,h){const t=f-T.dreh,d=58,i=Math.floor(t/d),z=(j,dx)=>{const[o,n,v]=VOLL[((j%4)+4)%4];fuell(clip(o,20+pendel(1+Math.max(0,t-j*d)*v,n-24),n),dx,0,w,h)};const u=P(t-i*d,0,12);if(i>0&&u<1){z(i-1,-w*aus(u));z(i,w*(1-aus(u)))}else z(i,0);let g=c.createLinearGradient(0,0,0,h*.5);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h*.5);leiste(w);wort('Dein Film',w/2,236,72,{sch:.4});wort(dauer(f),w/2,384,158,{sch:.4})}
function logo(f,a,b,dunkel){const o=f-a;if(o<0||f>b+14)return;const e=fed(f,a,30),r=ein(P(f,b,b+14)),u=aus(P(f,a+24,a+52)),s=122,col=dunkel?'#fff':'#0c0d10';font(170);const tw=c.measureText('foav').width,ges=s+34+tw,x0=540-mix(s,ges,u)/2;c.save();c.globalAlpha=(1-r)*P(f,a,a+5);c.translate(540,960);c.scale(1-r*.25,1-r*.25);c.translate(-540,-960);if(r)c.filter=`blur(${r*12}px)`;
 c.save();c.translate(x0+s/2,960);c.rotate((1-e)*-3.2);c.scale(cl(e,.01,1.1),cl(e,.01,1.1));c.fillStyle=col;rr(-s/2,-s/2,s,s,34);c.fill();c.fillStyle=dunkel?'#0a0f22':'#f3f4f7';kreis(0,0,36);c.fill();c.fillStyle=col;kreis(0,0,15);c.fill();c.restore();
 if(u>0){c.save();c.beginPath();c.rect(x0+s+20,820,tw+60,280);c.clip();wort('foav',x0+s+34-(1-u)*tw,1018,170,{mitte:0,col,sch:0});c.restore()}c.restore()}
// Filmstreifen, wie ein Kassenzettel
const STR=[['w2',240,1,'Foto 1'],['w3',240,1,'Foto 2'],['w5',240,1,'Foto 3'],['w1',240,1,'Foto 4'],['w6',240,1,'Foto 5']];
function streifen(f){const a=T.streif;if(f<a||f>T.flug+20)return;const w=430,hb=250,H_=170+5*(hb+16)+118,raus=ein(P(f,T.flug-14,T.flug+10)),e=io(P(f,a,a+58)),s=mix(.42,1,io(P(f,a+36,a+78))),v=weg(f,[[a,1190+H_*.21],[a+50,1190-H_*.21-40],[a+70,1000],[T.flug-14,960-(H_/2-330)*1]],io);c.save();if(f<a+52){c.beginPath();c.rect(0,-900,1080,900+1192);c.clip()}c.translate(540,v-raus*1500);c.scale(s,s);c.rotate(.02*Math.sin(f*.03));const y0=-H_/2+(f<a+70?0:0);
 malform({x:0,y:0,w,h:H_,r:34,rot:0,a:1,c:[255,255,255]},{sch:.24,bl:70});c.fillStyle='#0c0d10';rr(-36,y0+30,72,72,20);c.fill();c.fillStyle='#fff';kreis(0,y0+66,21);c.fill();c.fillStyle='#0c0d10';kreis(0,y0+66,9);c.fill();wort('Dein Film',0,y0+148,38,{col:'#0c0d10',sch:0});
 STR.forEach(([o,n,q,t],i)=>{const y=y0+170+i*(hb+16);karte(-w/2+20,y,w-40,hb,22,()=>{fuell(clip(o,pendel(1+(f-a)*q+i*9,n-2),n),-w/2+20,y,w-40,hb);wort(t,-w/2+42,y+hb-24,42,{mitte:0,sch:.5})},{sch:0})});
 const y=y0+H_-112,g=P(f,T.flug-74,T.flug-50);c.fillStyle='#e6eaf4';rr(-w/2+20,y,w-40,88,24);c.fill();c.save();rr(-w/2+20,y,w-40,88,24);c.clip();c.fillStyle='#14b36b';c.fillRect(-w/2+20,y,(w-40)*io(g),88);c.restore();wort(g>.5?'Fertig':'Schneidet',g>.5?22:0,y+59,42,{col:g>.5?'#fff':'#56607a',sch:0});if(g>.5)haken(-84,y+44,40,'#fff',P(f,T.flug-60,T.flug-46));c.restore()}
// Karten neben dem Handy
const KA=[['Foto 1','w2',240,152,800,1026],['Foto 2','w4',240,930,770,1044],['Foto 3','w1',240,160,1100,1062],['Foto 4','w5',240,922,1080,1080]];
function karten(f){KA.forEach(([t,o,n,x,y,a],i)=>{const e=fed(f,a,28),r=ein(P(f,T.ab-6+i*3,T.ab+14+i*3));if(f<a||r>=1)return;const l=x<540?-1:1;malform({x:mix(540,x,e)+l*r*420,y:y+Math.sin(f*.05+i*2)*9,w:236*cl(e,.1,1.1),h:250*cl(e,.1,1.1),r:30,rot:l*(1-e)*.4+l*.03,a:1-r,c:[255,255,255]},{sch:.22,bl:44,mal:v=>{fuell(clip(o,pendel(1+(f-a)*.9,n-2),n),-v.w/2+10,-v.h/2+10,v.w-20,v.h-74);wort(t,0,v.h/2-22,33,{col:'#0c0d10',sch:0})}})})}
function buehne(f,frei){ // frei = Teile, die ueber den Rand hinaus duerfen
 if(!frei){grund(f);
  zeile(['Du','hast','Fotos.'],f,[T.du,T.du+9,T.du+20],540,985,150,{col:'#fff',raus:T.hy-4});
  zeile(['Was,','wenn','sie'],f,[T.was,T.was+10,T.was+20],540,1000,150,{col:'#fff',raus:T.bew-12});
  if(f>T.bew-2&&f<T.ico+4){c.save();c.translate(Math.sin((f-T.bew)*.12)*22*P(f,T.bew+14,T.bew+30),0);zeile(['sich','bewegen?'],f,[T.bew,T.bew+10],540,1000,138,{col:'#fff',raus:T.ico-12});c.restore()}
  logo(f,T.ico,T.weiss-14,1);
  if(f>=T.hy&&f<T.hoch+24){const e=fed(f,T.hy,44),z=io(P(f,T.roll,T.roll+44)),r=ein(P(f,T.hoch-14,T.hoch+20));handy([{x:540,y:mix(1960,1200,e)+z*250-r*2300,h:mix(840,1500,z),rx:mix(-.75,-.12,e)*(1-z)-r*.7,ry:Math.sin((f-T.hy)*.035)*.13,rz:r*.25,mal:(w,h)=>galerie(f,w,h)}],.5)}
  if(f>=T.dreh&&f<T.ab+26){const e=aus(P(f,T.dreh,T.dreh+78)),z=io(P(f,T.nah,T.nah+48)),r=ein(P(f,T.ab-4,T.ab+22));karten(f);handy([{x:mix(1320,540,e),y:mix(930,960,e)+z*190+r*900,h:mix(600,1010,z),ry:mix(Math.PI*1.35+Math.PI,Math.PI*2,e)+Math.sin(f*.04)*.07*z,rx:-.05,rz:mix(.35,0,e),mal:(w,h)=>lauf(f,w,h)}],.3)}
  logo(f,T.ic2,T.heim,0);zusatz('macht aus Fotos Filme.',f,T.ic2+40,T.heim-2,1180,'#0c0d10',84)}
 else{ // das Handy kippt aus dem Laptop heraus
  if(f>=T.weiss&&f<T.streif+44){const e=fed(f,T.weiss,36),k=io(P(f,T.kipp,T.streif+4)),r=ein(P(f,T.streif+10,T.streif+42));handy([{x:540+Math.sin(f*.03)*6,y:mix(1700,962,e)+k*330+r*720,h:mix(640,690,P(f,T.weiss,T.kipp))*(1+k*.62),rx:-k*1.24,ry:Math.sin((f-T.weiss)*.03)*.16*(1-k),mal:(w,h)=>spieler(f,w,h)}],.3)}
  streifen(f);
  // Fingertipp
  const q=P(f,T.tip-34,T.tip-8);if(q>0&&f<T.tip+22){const d=fed(f,T.tip-8,10)-fed(f,T.tip+3,12);c.save();c.globalAlpha=q*(1-P(f,T.tip+8,T.tip+22));zeiger(mix(820,548,io(q)),mix(1260,945,io(q)),1.25-.2*d);c.restore()}}}
const imSchirm=fn=>{c.save();c.translate(SX+SW/2,SY+SH_/2);c.scale(KS,KS);c.translate(-540,-960);fn();c.restore()};
function szene(f){const K=kamera(f),im=IMG.lap,h=hell(f),an=weich(P(f,T.an-20,T.an+30))*(1-weich(P(f,ENDE-56,ENDE-1))),L=[mix(8,70,h),mix(24,104,h),mix(212,255,h)].map(v=>v*mix(.7,1,an));
 c.fillStyle='#000';c.fillRect(0,0,W,H);c.save();c.translate(540,960);c.rotate(K.r);c.scale(K.s,K.s);c.translate(-K.x,-K.y);c.filter='brightness(1.9) contrast(1.05)';c.drawImage(im,0,0,3060,5440);c.filter='none';
 c.globalCompositeOperation='multiply';c.fillStyle=`rgb(${L.map(v=>Math.round(v*.78+16))})`;c.fillRect(-900,-900,4900,7300);c.globalCompositeOperation='screen';
 const wand=g=>{c.save();c.beginPath();c.rect(-900,-900,4900,4340);c.roundRect(506,2004,2050,1500,64);c.clip('evenodd');c.fillStyle=g;c.fillRect(-900,-900,4900,4300);c.restore()};
 let g=c.createRadialGradient(1530+Math.sin(f*Math.PI*4/ENDE)*260,1900,60,1530,1950,1850);const l=L.map(v=>Math.min(255,Math.round(v*.6+92)));g.addColorStop(0,`rgba(${l},.95)`);g.addColorStop(.3,`rgba(${L.map(Math.round)},.88)`);g.addColorStop(1,`rgba(${L.map(Math.round)},.16)`);wand(g);
 // Licht vom Schirm auf Tastatur und Tisch
 g=c.createLinearGradient(0,3430,0,4900);g.addColorStop(0,`rgba(205,216,245,${.16+.36*h})`);g.addColorStop(.3,`rgba(150,170,230,${.08+.2*h})`);g.addColorStop(1,'rgba(120,140,190,0)');c.fillStyle=g;c.beginPath();c.moveTo(506,3430);c.lineTo(2556,3430);c.lineTo(3500,4900);c.lineTo(-440,4900);c.closePath();c.fill();
 c.globalCompositeOperation='source-over';c.save();rr(SX,SY,SW,SH_,34);c.clip();imSchirm(()=>buehne(f,0));g=c.createLinearGradient(SX,SY,SX+SW,SY+SH_);g.addColorStop(0,'rgba(255,255,255,.06)');g.addColorStop(.4,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(SX,SY,SW,SH_);c.restore();
 c.globalCompositeOperation='screen';c.save();c.filter=`blur(${60*K.s}px)`;c.strokeStyle=`rgba(170,190,240,${.22+.3*h})`;c.lineWidth=70;rr(SX,SY,SW,SH_,40);c.stroke();c.restore();c.globalCompositeOperation='source-over';
 imSchirm(()=>{const u=P(f,T.kipp,T.streif)*1,frei=f>T.kipp+6;if(!frei){c.save();c.beginPath();c.rect(0,602,1080,716);c.clip()}buehne(f,1);if(!frei)c.restore()});c.restore();
 const v=c.createRadialGradient(540,1000,560,540,1000,1250);v.addColorStop(0,'rgba(0,0,8,0)');v.addColorStop(1,'rgba(0,0,8,.5)');c.fillStyle=v;c.fillRect(0,0,W,H);frage(f)}
function frage(f){c.save();c.translate(540,372);const s=84,z=['Aus deinen Fotos','wird ein Film.'];font(s);const b=z.map(t=>c.measureText(t).width+70);c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=30;c.fillStyle='#fff';c.beginPath();c.roundRect(-b[0]/2,-122,b[0],124,28);c.roundRect(-b[1]/2,-6,b[1],124,28);c.fill();c.shadowColor='transparent';c.beginPath();c.rect(-b[1]/2+4,-30,b[1]-8,40);c.fill();z.forEach((t,i)=>wort(t,0,-32+i*114,s,{col:'#0c0d10',sch:0}));c.restore()}
