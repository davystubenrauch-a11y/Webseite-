const W=1080,H=1920,ENDE=1130;
const GR='#12b85a',TX='#0c0d10',GRAU='#aeb3bd';
const vorab=[['c','cafeneu.jpg'],['w','cafe.jpg']];
const T={blase:62,punkte:166,schalter:236,an:270,seite:330,tippA:404,kal:418,tag:458,zeit:488,knopf:560,druck:592,haken:600,uhr:682,um:712,schlaf:796,k2:846,k3:890,k4:934,frueh:972,uhr2:1066,aus:1074,zur:1090};
// Objekt: [ab, x, y, w, h, r, Farbe]
const Z=[[-99,540,1010,930,400,120,'#ffffff'],[T.blase,540,1010,900,380,100,'#ffffff'],[T.punkte,540,1010,430,230,115,'#ffffff'],[T.schalter,540,1030,660,350,175,'#c3c8d1'],[T.seite,540,960,900,1600,104,'#ffffff'],[T.kal,540,1050,940,980,96,'#ffffff'],[T.zeit,540,1050,940,640,96,'#ffffff'],[T.knopf,540,1050,900,240,120,GR],[T.haken,540,1050,380,380,190,GR],[T.uhr,540,1010,930,400,120,'#ffffff'],[T.schlaf,540,830,960,250,70,'#ffffff'],[T.uhr2,540,1010,930,400,120,'#ffffff']];
const rgbv=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function objekt(f){let i=0;while(i<Z.length-1&&f>=Z[i+1][0])i++;const a=Z[i],b=Z[Math.max(0,i-1)],t=f-a[0];
 // Breite und Hoehe federn versetzt: das Objekt fliesst
 const e1=fed(f,a[0],30),e2=fed(f,a[0]+3,34),ek=weich(P(f,a[0],a[0]+14)),v=(n,e)=>b[n]+(a[n]-b[n])*e,ca=rgbv(a[6]),cb=rgbv(b[6]);
 let col=ca.map((q,k)=>Math.round(mix(cb[k],q,ek)));if(i==3){const g=rgbv(GR),k=weich(P(f,T.an,T.an+14));col=col.map((q,j)=>Math.round(mix(q,g[j],k)))}if(i==4){const g=rgbv(GR);col=ca.map((q,k)=>Math.round(mix(g[k],q,ek)))}
 return{i,t,x:v(1,e1),y:v(2,e1),w:Math.max(60,v(3,e1)),h:Math.max(60,v(4,e2)),r:Math.max(20,v(5,cl(e2))),col:`rgb(${col})`}}
// Laden: dunkel, dann geht das Licht an
let NACHT=null;function nacht(){if(NACHT)return NACHT;NACHT=new OffscreenCanvas(W,H);const q=NACHT.getContext('2d');q.filter='blur(3px) saturate(.7)';q.drawImage(IMG.c,-10,-10,W+20,H+20);q.filter='none';q.globalCompositeOperation='multiply';q.fillStyle='rgb(74,98,168)';q.fillRect(0,0,W,H);q.fillStyle='rgb(150,165,215)';q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over';return NACHT}
const licht=f=>{if(f<T.an)return 0;const u=f-T.an;if(f>=T.schlaf&&f<T.frueh){const d=f-T.schlaf;return d<3?.4:d<6?.8:d<9?.2:mix(.2,0,P(d,9,18))}if(f>=T.frueh&&f<T.aus)return weich(P(f,T.frueh,T.frueh+34))*1.0;if(f<T.schlaf)return u<4?.55:u<8?.12:u<11?.75:u<14?.4:mix(.4,1,P(u,14,24));const d=f-T.aus;return d<3?.4:d<6?.8:d<9?.2:mix(.2,0,P(d,9,18))};
// Kameraflug: Strasse im Regen -> durchs Fenster -> Raum -> Tisch -> zurueck auf die Strasse
function lage(z,fx,fy,bl,mal){c.save();if(bl>.6)c.filter=`blur(${bl}px)`;c.translate(540,960);c.scale(z,z);c.translate(-fx,-fy);mal();c.restore()}
function welt(f){const l=licht(f),ST=(g,x)=>fahrt(g,x,NM[g],0,0,W,H);
 const strasse=(z,fx,fy,bl,n)=>lage(z,fx,fy,bl,()=>{c.filter='brightness(1.75) contrast(1.06)';ST('aus',pendel(n,NM.aus));c.filter='none';if(l>0){c.globalAlpha*=l;if(f>=T.frueh)ST('strasse',cl((f-T.frueh)*.62+1,1,NM.strasse));else ST('an',pendel((f-T.an)*.45,NM.an))}});
 const N=k=>[T.schlaf+6,T.k2,T.k3,T.k4].reduce((s,a)=>s+nachf(f-a-6,.5,.12)*k,0);
 if(f<T.seite+16){const u=P(f,T.seite-26,T.seite+16),z=weg(f,[[0,1.16],[T.blase,1.30],[T.punkte,1.42],[T.an-4,1.62],[T.an+30,1.5],[T.seite-26,1.56]],weich)*Math.exp(ein(u)*1.9),fx=mix(540,650,P(f,0,T.an)),fy=mix(960,1130,weich(P(f,0,T.an)));strasse(z,fx+Math.sin(f*.03)*14,fy,ein(u)*16,f*.5)}
 if(f>=T.seite-10&&f<T.knopf+20){const e=aus(P(f,T.seite-10,T.seite+40)),r=io(P(f,T.knopf-12,T.knopf+18)),n=mix(1,NM.raum,P(f,T.seite-10,T.knopf+20)),z=mix(1.75,1.16,e)+.22*io(P(f,T.kal-4,T.kal+36))-.16*io(P(f,T.zeit-4,T.zeit+40));c.save();c.globalAlpha=weich(P(f,T.seite-10,T.seite+12));c.translate(-r*1300,0);lage(z,540+90*Math.sin((f-T.seite)*.018),960,(1-e)*14+Math.sin(r*Math.PI)*18,()=>ST('raum',n));c.restore()}
 if(f>=T.knopf-12&&f<T.schlaf+4){const r=1-io(P(f,T.knopf-12,T.knopf+18)),n=mix(1,NM.platz,P(f,T.knopf-12,T.schlaf)),z=weg(f,[[T.knopf-12,1.5],[T.haken,1.24],[T.uhr,1.12],[T.um+20,1.34],[T.schlaf,1.62]],weich);c.save();c.translate(r*1300,0);lage(z,540,mix(1000,1080,P(f,T.uhr,T.schlaf)),Math.sin(r*Math.PI)*18,()=>ST('platz',n));c.restore()}
 if(f>=T.schlaf+4){const e=io(P(f,T.schlaf+4,T.schlaf+60)),z=mix(2.5,1.42,e)-.12*weich(P(f,T.schlaf+60,T.frueh))+N(.035)-.14*weich(P(f,T.frueh,ENDE)),q=weich(P(f,T.frueh,ENDE));strasse(z,mix(mix(690,600,e),540,q)+Math.sin((f-ENDE)*.03)*14,mix(mix(1180,1060,e),960,q),(1-e)*8,(f-ENDE)*.5)}
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(6,8,16,.46)');g.addColorStop(.42,'rgba(6,8,16,.12)');g.addColorStop(1,'rgba(6,8,16,.40)');c.fillStyle=g;c.fillRect(0,0,W,H)}
const NM={aus:45,an:30,strasse:66,raum:64,platz:60};
// Ziffern rollen
function uhr(f,x,y,s){const z=f<T.uhr||f>=T.uhr2?0:ro(P(f,T.um,T.um+20));font(s);const t='22:4',b=c.measureText(t).width,b7=c.measureText('8').width,x0=x-(b+b7)/2;c.fillStyle=TX;c.globalAlpha*=1;
 const dp=Math.floor(f/30)%2;wort('22',x0,y,s,{mitte:0,col:TX,sch:0});font(s);const b22=c.measureText('22').width,bd=c.measureText(':').width;wort(':',x0+b22,y-s*.06,s,{mitte:0,col:TX,sch:0});wort('4',x0+b22+bd,y,s,{mitte:0,col:TX,sch:0});
 c.save();c.beginPath();c.rect(x0+b-10,y-s*.86,b7+40,s*1.02);c.clip();wort('7',x0+b,y-z*s*1.1,s,{mitte:0,col:z>0.02&&z<1?TX:TX,sch:0});wort('8',x0+b,y+(1-z)*s*1.1,s,{mitte:0,col:GR,sch:0});c.restore()}
const ro=t=>t<=0?0:t>=1?1:io(t);
function tipp(x,y,f,b){const a=P(f,b-20,b-6)*(1-P(f,b+8,b+18)),d=P(f,b-4,b)*(1-P(f,b+3,b+10));if(a<=0)return;c.save();c.globalAlpha=a;c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=26;c.fillStyle='rgba(255,255,255,.75)';kreis(x+(1-aus(P(f,b-20,b-4)))*160,y+(1-aus(P(f,b-20,b-4)))*220,54*(1-d*.22));c.fill();c.shadowColor='transparent';c.lineWidth=5;c.strokeStyle='rgba(12,13,16,.5)';c.stroke();c.restore();
 const w=P(f,b,b+22);if(w>0&&w<1){c.save();c.globalAlpha=1-w;c.strokeStyle='#fff';c.lineWidth=10*(1-w);kreis(x,y,40+aus(w)*150);c.stroke();c.restore()}}
function inhalt(i,f,o){const a0=Z[i][0],n=i<Z.length-1?Z[i+1][0]:1e9,al=P(f,a0+(i?5:-9),a0+(i?14:-8))*(1-P(f,n-3,n+5));if(al<=0)return;const bl=(1-P(f,a0+5,a0+16))*(i?14:0)+P(f,n-3,n+5)*12;
 c.save();c.globalAlpha=al;if(bl>.5)c.filter=`blur(${bl}px)`;const{x,y}=o;
 if(i==0||i==9||i==11)uhr(f,x,y+112,310);
 else if(i==10)meld(x,y,0);
 else if(i==1){const Q=['Hast du morgen','noch Platz?'];let k=Math.floor((f-T.blase-12)/1.9);Q.forEach((t,j)=>{const g=cl(k,0,t.length);k-=t.length;if(g>0)wort(t.slice(0,g),x-385,y-22+j*122,108,{mitte:0,col:TX,sch:0})})}
 else if(i==2){const tod=weich(P(f,T.punkte+34,T.punkte+50));for(let j=0;j<3;j++){const w=Math.max(0,Math.sin((f-T.punkte)*.3-j*.8))*(1-tod);c.fillStyle=`rgba(12,13,16,${mix(.35+w*.65,.18,tod)})`;kreis(x-105+j*105,y-w*30+tod*0,30);c.fill()}}
 else if(i==3){const k=fed(f,T.an-2,26),m=175-20,kx=x-o.w/2+175+(o.w-350)*k,q=1+Math.sin(P(f,T.an-4,T.an+10)*Math.PI)*.18;c.save();c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=36;c.shadowOffsetY=12;c.fillStyle='#fff';rr(kx-m*q,y-m,m*2*q,m*2,m);c.fill();c.restore()}
 else if(i==4){fahrt('platz',1+(f-a0)*.6,NM.platz,x-o.w/2,y-o.h/2,o.w,o.h,{z:1.02+.10*(1-aus(P(f,a0,a0+50)))});const g=c.createLinearGradient(0,y-o.h/2,0,y+o.h/2);g.addColorStop(0,'rgba(8,8,12,.55)');g.addColorStop(.45,'rgba(8,8,12,.10)');g.addColorStop(1,'rgba(8,8,12,.55)');c.fillStyle=g;c.fillRect(x-o.w/2,y-o.h/2,o.w,o.h);const alt=FAM;FAM='K';wort('Morgen',x,y-o.h*.30,250,{sch:.4});wort('duft',x,y-o.h*.18,250,{sch:.4});FAM=alt;wort('Rösterei & Café',x-390,y+o.h*.418,46,{mitte:0,sch:.4});c.fillStyle='#fff';rr(x-450+900*.756-165,y+o.h*.407-52,330,104,52);c.fill();wort('Tisch wählen',x-450+900*.756,y+o.h*.407+16,46,{col:TX,sch:0})}
 else if(i==5){wort('Wann?',x-390,y-330,130,{mitte:0,col:TX,sch:0});const st=['M','D','M','D','F','S','S'],sp=P(f,T.kal+10,T.kal+34);st.forEach((t,j)=>wort(t,x-372+j*124,y-215,46,{col:GRAU,sch:0}));
  const zx=x-372+4*124,zy=y-115+2*138-17,k=fed(f,T.tag,20);if(f>=T.tag){c.fillStyle=GR;kreis(zx,zy,60*cl(k,0,1.15));c.fill()}
  for(let d=0;d<30;d++){const s=d%7,r=Math.floor(d/7),e=P(f,T.kal+8+(s+r)*1.4,T.kal+16+(s+r)*1.4);if(e>0){c.save();c.globalAlpha*=e;wort(String(d+1),x-372+s*124,y-115+r*138+(1-aus(e))*40,56,{col:d==18&&f>=T.tag+2?'#fff':d<12?GRAU:TX,sch:0});c.restore()}}}
 else if(i==6){// Zeitrad mit Tiefe
  c.fillStyle='#eceef2';rr(x-400,y-72,800,144,44);c.fill();const roll=weg(f,[[T.zeit+4,0],[T.zeit+30,4.35],[T.zeit+44,4]],io);for(let h=0;h<9;h++){const d=(h-roll)*.46;if(Math.abs(d)>1.45)continue;const sy=Math.cos(d);c.save();c.globalAlpha*=Math.pow(sy,2.2);wort((15+h)+':00',x,y+Math.sin(d)*300+46*sy,132,{col:Math.abs(h-roll)<.5?TX:GRAU,sch:0,sy});c.restore()}}
 else if(i==7){const d=P(f,T.druck-3,T.druck+1)*(1-P(f,T.druck+2,T.druck+8));wort('Reservieren',x,y+44,128,{col:'#fff',sch:0,sx:1-d*.05,sy:1-d*.05})}
 else if(i==8){const p=weich(P(f,T.haken+8,T.haken+26)),L=[[-82,4],[-24,64],[88,-58]],l1=83,l2=166,g=(l1+l2)*p;c.strokeStyle='#fff';c.lineWidth=36;c.lineCap=c.lineJoin='round';if(p>0){c.beginPath();c.moveTo(x+L[0][0],y+L[0][1]);const a=cl(g/l1);c.lineTo(mix(x+L[0][0],x+L[1][0],a),mix(y+L[0][1],y+L[1][1],a));if(g>l1){const b=cl((g-l1)/l2);c.lineTo(mix(x+L[1][0],x+L[2][0],b),mix(y+L[1][1],y+L[2][1],b))}c.stroke()}}
 c.filter='none';c.restore()}
// Nachrichten, die nachts eingehen
const ME=[['23:20','Tisch für 2'],['01:05','Tisch für 4'],['03:40','Geburtstag, 8 Leute'],['05:55','Tisch für 3']];
function meld(x,y,j){const[z,t]=ME[j];c.fillStyle=GR;rr(x-440,y-80,160,160,44);c.fill();c.strokeStyle='#fff';c.lineWidth=17;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-396,y+4);c.lineTo(x-370,y+30);c.lineTo(x-322,y-28);c.stroke();wort(z,x-240,y-22,60,{mitte:0,col:'#7c828e',sch:0});wort(t,x-240,y+64,Math.min(88,passt(t,650)),{mitte:0,col:TX,sch:0})}
function stapel(f){[[T.k2,1,1110],[T.k3,2,1390],[T.k4,3,1670]].forEach(([a,j,y])=>{if(f<a||f>T.uhr2+22)return;const e=fed(f,a,26),r=io(P(f,T.uhr2-10+j*-3,T.uhr2+14)),w=960,h=250,yy=mix(y+(1-e)*900,1010,r);c.save();c.globalAlpha=1-P(r,.75,1);c.translate(540,yy);c.scale(mix(.86,1,cl(e,0,1.05)),mix(.86,1,cl(e,0,1.05)));c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=90;c.shadowOffsetY=36;c.fillStyle='#fff';rr(-w/2,-h/2,w,h,70);c.fill();c.restore();meld(0,0,j);c.restore()})}
function kopf_(t,f,a,b,s=330,y=560){if(f<a||f>b+14)return;const e=fed(f,a,24),r=ein(P(f,b,b+13));wort(t,540,y+(1-e)*230-r*200,Math.min(s,passt(t,960)),{al:P(f,a,a+5)*(1-r),bl:(1-P(f,a,a+9))*16+r*16,sch:.6})}
function szene(f){
 const zoom=weg(f,[[0,1.06],[T.blase,1],[T.punkte,1.05],[T.schalter,1],[T.an+4,1.10],[T.seite,1],[T.kal,1.04],[T.zeit,.98],[T.knopf,1.06],[T.haken,1],[T.uhr,1.05],[T.um,1],[T.schlaf,1.03],[T.schlaf+30,.94],[T.uhr2-6,.97],[ENDE,1.06]],weich),dr=licht(f)*0;
 const ru=nachf(f-T.an,1.1,.18)*14+nachf(f-T.druck-6,1.1,.2)*12;c.save();c.translate(0,ru);welt(f);c.restore();
 const o=objekt(f);
 c.save();c.translate(540,1000+ru);c.scale(zoom,zoom);c.translate(-540,-1000);
 // Ringe beim Haken
 if(f>=T.haken&&f<T.schlaf){for(let k=0;k<3;k++){const w=P(f,T.haken+4+k*7,T.haken+44+k*7);if(w>0&&w<1){c.save();c.globalAlpha=(1-w)*.8;c.strokeStyle=GR;c.lineWidth=26*(1-w)+2;kreis(540,1050,190+aus(w)*620);c.stroke();c.restore()}}}
 stapel(f);
 const d=o.i==7?P(f,T.druck-3,T.druck+1)*.05:0,w=o.w*(1-d),h=o.h*(1-d);
 c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=110;c.shadowOffsetY=48;c.fillStyle=o.col;rr(o.x-w/2,o.y-h/2,w,h,o.r);c.fill();c.restore();
 // Sprechblasen-Zipfel
 const zi=o.i==1?weich(P(f,T.blase+8,T.blase+20)):o.i==2?1-weich(P(f,T.schalter-8,T.schalter)):0;if(zi>0){c.fillStyle=o.col;c.save();c.translate(o.x-w/2+40,o.y+h/2-62);c.scale(zi,zi);c.beginPath();c.moveTo(0,-30);c.quadraticCurveTo(-6,60,-62,84);c.quadraticCurveTo(30,92,92,50);c.closePath();c.fill();c.restore()}
 c.save();rr(o.x-w/2,o.y-h/2,w,h,o.r);c.clip();if(o.i>0)inhalt(o.i-1,f,o);inhalt(o.i,f,o);c.restore();
 if(o.i==4||o.i==5&&f<T.kal+10)tipp(540-450+900*.756,960-800+1600*.907,f,T.tippA);
 if(o.i==5)tipp(540-372+4*124,1050-115+2*138-17,f,T.tag);
 if(o.i==7||o.i==8)tipp(700,1060,f,T.druck);
 c.restore();
 // Kopfzeilen
 if(f<T.punkte)kopf_('Laden zu.',f,-40,T.blase-8);
 kopf_('Keiner da.',f,T.punkte+30,T.schalter-6);
 kopf_('Website an.',f,T.an+6,T.seite-10);
 kopf_('Fertig.',f,T.haken+12,T.uhr-8);
 kopf_('Eine Minute.',f,T.um+8,T.schlaf-8);
 kopf_('Du schläfst.',f,T.schlaf+8,T.frueh-4,330,470);
 kopf_('Guten Morgen.',f,T.frueh+10,T.uhr2-8,330,470);
 kopf_('Laden zu.',f,T.zur-6,ENDE+90)}
