const W=1080,H=1920,ENDE=1120;
const vorab=[['lap','laptop18.jpg']];
const T={ein:84,hoer:214,schm:336,da:462,raus:546,b:636,c_:700,d:772,e:850,heim:978,nah:1050};
// Film auf dem Schirm: [ab, Ordner, Bilder, Tempo, Zoom]
const FI=[[-128,'l126',192,.8],[T.ein,'l33',98,1],[148,'l27',98,1],[T.hoer,'l122',73,1],[274,'l125',73,1],[T.schm,'l202',72,1],[398,'fa',303,1],[T.da,'l60',80,1],[504,'l5',80,.8],[T.raus-10,'ga',128,1],[T.b,'gb',81,1],[T.c_,'gc',85,1],[T.d,'mi',370,1],[T.e,'mz',312,1.4],[914,'fa',303,1.2],[T.heim+14,'l126',192,.8]];
const LICHT=[[0,[18,44,255]],[T.hoer-4,[18,44,255]],[T.hoer+8,[255,22,48]],[T.schm-4,[255,22,48]],[T.schm+8,[205,208,222]],[T.da-4,[205,208,222]],[T.da+8,[10,176,120]],[T.heim,[10,176,120]],[T.heim+20,[18,44,255]]];
const SX=532,SY=2040,SW=2002,SH_=1328;
const lf=f=>{let i=0;while(i<LICHT.length-1&&f>=LICHT[i+1][0])i++;if(i==LICHT.length-1)return LICHT[i][1];const u=weich(P(f,LICHT[i][0],LICHT[i+1][0]));return LICHT[i][1].map((v,k)=>Math.round(mix(v,LICHT[i+1][1][k],u)))};
// Handkamera: mehrere langsame Schwingungen, laeuft im Kreis
const hand=(f,k)=>{const w=f/ENDE*Math.PI*2;return Math.sin(w*5+k*1.7)*.5+Math.sin(w*11+k*3.1)*.3+Math.sin(w*23+k*5.3)*.14+Math.sin(w*41+k)*.06};
const MAKRO=[1180,3560,1.02],WEIT=[1530,2700,.445];
function kam(f){const a=f<600?io(P(f,-20,70)):1-io(P(f,T.nah-14,ENDE+24)),b=io(P(f,T.raus-16,T.raus+26))*(1-io(P(f,T.heim-8,T.heim+34))),puls=P(f,T.ein,T.raus)*.03;
 const s=Math.exp(mix(Math.log(MAKRO[2]),Math.log(WEIT[2]),a))*(1+puls+b*.35+[T.ein,T.hoer,T.schm,T.da].reduce((z,q)=>z+.13*io(P(f,q-8,q+10))*(1-weich(P(f,q+10,q+84))),0));return{x:mix(MAKRO[0],WEIT[0],a)+hand(f,1)*mix(20,105,a),y:mix(MAKRO[1],WEIT[1],a)+hand(f,2)*mix(20,80,a),s,r:hand(f,3)*.012+(1-b)*weg(f,[[0,0],[T.ein,0],[T.hoer-10,-.045],[T.schm-10,.045],[T.da-10,-.04],[T.raus,.03],[T.heim,.03],[T.heim+50,-.02],[ENDE,0]],weich)+(1-a)*-.07}}
let PRJ=null;function projektion(f){const o=PRJ||(PRJ=new OffscreenCanvas(96,64)),q=o.getContext('2d'),alt=c;q.reset();c=q;filmbild(f,0,0,96,64);c=alt;return o}
function filmbild(f,x,y,w,h){let i=0;while(i<FI.length-1&&f>=FI[i+1][0])i++;const z=j=>{const[a,o,n,v]=FI[j],k=Math.max(0,f-a)*v,m=2*(n-1),q=k%m;return[o,1+(q<n?q:m-q),n]};
 const dr=j=>{const[o,n,m]=z(j);const st=1.10-.08*aus(P(f,FI[j][0],FI[j][0]+60));fuell(clip(o,n,m),x,y,w,h,{z:st,fy:o=='ga'?.3:.45})};
 const u=P(f,FI[i][0],FI[i][0]+12);if(i&&u<1){const e=aus(u),r=i%4,dx=[w,0,-w,0][r],dy=[0,h,0,-h][r];c.save();c.translate(-dx*e,-dy*e);dr(i-1);c.restore();c.save();c.translate(dx*(1-e),dy*(1-e));dr(i);c.restore()}else dr(i)}
function szene(f){
 const L=lf(f),K=kam(f),im=IMG.lap,q=.6;
 const raus=io(P(f,T.raus-4,T.raus+26))*(1-io(P(f,T.heim,T.heim+28)));
 c.fillStyle='#000';c.fillRect(0,0,W,H);
 if(raus<1){c.save();c.translate(540,960);c.rotate(K.r);c.scale(K.s,K.s);c.translate(-K.x,-K.y);
  c.filter='brightness(1.9) contrast(1.05)';c.drawImage(im,0,0,3060,5440);c.filter='none';
  // Raum einfaerben
  c.globalCompositeOperation='multiply';c.fillStyle=`rgb(${L.map(v=>Math.round(v*.72+22))})`;c.fillRect(-900,-900,4900,7300);c.globalCompositeOperation='screen';
  const wand=(a,b,g)=>{c.save();c.beginPath();c.rect(-900,-900,4900,3440+900);c.roundRect(506,2004,2050,1500,64);c.clip('evenodd');c.fillStyle=g;c.fillRect(-900,-900,4900,4300);c.restore()};
  let g=c.createRadialGradient(1530,1950,60,1530,1950,1750);const h=L.map(v=>Math.min(255,Math.round(v*.55+120)));g.addColorStop(0,`rgba(${h},.95)`);g.addColorStop(.32,`rgba(${L},.85)`);g.addColorStop(1,`rgba(${L},.10)`);wand(0,0,g);
  {const pr=projektion(f),sx=Math.sin(f*.017)*260,sy=Math.cos(f*.013)*140;c.save();c.beginPath();c.rect(-900,-900,4900,4340);c.roundRect(506,2004,2050,1500,64);c.clip('evenodd');c.globalCompositeOperation='overlay';c.globalAlpha=.95;c.translate(1530+sx,1300+sy);c.rotate(-.05+.05*Math.sin(f*.011));c.drawImage(pr,-2900,-1950,5800,3900);c.globalCompositeOperation='screen';c.globalAlpha=.30;c.drawImage(pr,-2900,-1950,5800,3900);c.restore();c.globalCompositeOperation='screen'}
  // Schirmlicht auf Tastatur und Tisch
  g=c.createLinearGradient(0,3430,0,4200);g.addColorStop(0,'rgba(190,200,220,.34)');g.addColorStop(.35,'rgba(150,165,200,.14)');g.addColorStop(1,'rgba(120,140,190,0)');c.fillStyle=g;c.beginPath();c.moveTo(506,3430);c.lineTo(2556,3430);c.lineTo(3100,4200);c.lineTo(-40,4200);c.closePath();c.fill();
  c.globalCompositeOperation='source-over';
  c.save();rr(SX,SY,SW,SH_,34);c.clip();c.fillStyle='#000';c.fillRect(SX,SY,SW,SH_);filmbild(f,SX,SY,SW,SH_);worte(f,SX+SW/2,SY+SH_/2+90,250,SW-200);
  g=c.createLinearGradient(SX,SY,SX+SW,SY+SH_);g.addColorStop(0,'rgba(255,255,255,.07)');g.addColorStop(.4,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(SX,SY,SW,SH_);c.restore();
  // Lichthof des Schirms
  c.globalCompositeOperation='screen';c.save();c.filter=`blur(${60*K.s}px)`;c.strokeStyle='rgba(170,185,220,.30)';c.lineWidth=70;rr(SX,SY,SW,SH_,40);c.stroke();c.restore();c.globalCompositeOperation='source-over';c.restore();
  const v=c.createRadialGradient(540,1000,500,540,1000,1250);v.addColorStop(0,'rgba(0,0,8,0)');v.addColorStop(1,'rgba(0,0,8,.55)');c.fillStyle=v;c.fillRect(0,0,W,H)}
 // Das Bild bricht aus dem Schirm aus
 if(raus>0){const px=X_=>540+(X_[0]-K.x)*K.s,py=X_=>960+(X_[1]-K.y)*K.s,m=[SX+SW/2,SY+SH_/2],w=mix(SW*K.s,W+4,raus),h=mix(SH_*K.s,H+4,raus),x=mix(px(m),540,raus),y=mix(py(m),960,raus);c.save();c.translate(x,y);c.rotate(K.r*(1-raus)+Math.sin(raus*Math.PI)*.05);if(raus<1){c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=120;c.shadowOffsetY=50;c.fillStyle='#000';rr(-w/2,-h/2,w,h,14+50*Math.sin(raus*Math.PI));c.fill();c.shadowColor='transparent'}rr(-w/2,-h/2,w,h,raus<1?14+50*Math.sin(raus*Math.PI):0);c.clip();filmbild(f,-w/2,-h/2,w,h);c.restore();gross(f)}
 frage(f)}
const W1=[['Du riechst es.',T.ein+16,T.hoer-6],['Du hörst es.',T.hoer+12,T.schm-6],['Du schmeckst es.',T.schm+12,T.da-6]];
function worte(f,x,y,s,w){W1.forEach(([t,a,b])=>{if(f<a||f>b+12)return;const e=fed(f,a,24),r=ein(P(f,b,b+12));wort(t,x,y+(1-e)*260-r*260,Math.min(s*1.25,passt(t,w)),{al:P(f,a,a+5)*(1-r),bl:(1-P(f,a,a+8))*14+r*14,sch:.6})})}
function gross(f){[['Du',T.raus+20,900,T.d-14],['bist da.',T.raus+30,1190,T.d-14],['Und warst',T.d+10,900,T.heim-18],['nie hier.',T.d+22,1170,T.heim-18]].forEach(([t,a,y,b],i)=>{if(f<a||f>b+14)return;const e=fed(f,a,26),r=ein(P(f,b,b+13));wort(t,540,y+345+(1-e)*300-r*260,Math.min(330,passt(t,960)),{al:P(f,a,a+5)*(1-r),bl:(1-P(f,a,a+9))*18+r*18,sch:.65})})}
// Frage oben wie von Hand ins Video gesetzt
function frage(f){const a=f<T.raus+10?1-ein(P(f,T.raus-14,T.raus+2)):fed(f,T.heim+24,26);if(a<=.01)return;c.save();c.translate(540,390);c.scale(cl(a,0,1.1),cl(a,0,1.1));const s=84,z=['Und wenn das','dein Laden wäre?'];font(s);const b=z.map(t=>c.measureText(t).width+72);c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=30;c.fillStyle='#fff';c.beginPath();c.roundRect(-b[0]/2,-122,b[0],124,30);c.roundRect(-b[1]/2,-6,b[1],124,30);c.fill();c.shadowColor='transparent';c.beginPath();c.rect(-b[0]/2+4,-30,b[0]-8,40);c.fill();z.forEach((t,i)=>wort(t,0,-32+i*114,s,{col:'#0c0d10',sch:0}));c.restore()}
