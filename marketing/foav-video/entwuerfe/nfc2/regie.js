const W=1080,H=1920,ENDE=744;
const nachf=(t,a=.6,b=.2)=>t<=0?0:Math.sin(t*a)*Math.exp(-t*b);
const NG={a:128,b:81,c:85};
async function start(){await document.fonts.load('100px G');for(const[k,s]of[['leer','leer.jpg'],['tisch','tisch.jpg'],['cafe','cafe.jpg'],['cafeb','cafeb.jpg'],['hand','hand.png']])await lade(k,s);for(let i=0;i<=30;i++){await lade('w'+i,'w'+String(i).padStart(2,'0')+'.webp')}
 // Platte aus dem Originalfoto ausschneiden
 const p=new OffscreenCanvas(1400,1400),x=p.getContext('2d');x.beginPath();x.ellipse(700,700,668,676,0,0,7);x.clip();x.drawImage(IMG.tisch,-(882-700),-(900-700));IMG.pl=p;
 for(const k of['leer','tisch']){const o=new OffscreenCanvas(450,800),q=o.getContext('2d');q.filter='blur(5px)';q.drawImage(IMG[k],-4,-4,458,808);IMG[k+'b']=o}}
// Gaestebild zur Filmzeit
const GA=[['a',0,56,20],['b',44,100,6],['c',88,146,4]];
const gn=(k,n)=>k+String(cl(Math.round(n),1,NG[k])).padStart(3,'0');
async function vor(f){const w=[];for(const[k,a,b,o]of GA)if(f>=a-3&&f<=b)for(const d of[0])w.push(gn(k,f-a+o));if(f>=ENDE-66)w.push(gn('a',f-ENDE+20+0<1?1:f-ENDE+20));for(const k of Object.keys(KL))if(!w.includes(k))delete KL[k];await Promise.all(w.map(k=>KL[k]?0:lade(k,'k/'+k[0]+'/'+k.slice(1)+'.jpg',KL)))}
const T={weg:132,pop:160,han:204,tauch:252,dreh:286,fall:322,land:344,hin:386,tipp:412,hoch:426,senden:512,karte:528,bleibt:600,zu:676};
// Sprechblase: weiss, glaenzend, Schwanz unten links
function blase(t,x,y,s,{k=1,rot=0,al=1,wob=0,schw=1,glas=0}={}){if(al<=0||k<=.01)return;FAM='G';const w=breit(t,s)+s*1.05,h=s*1.75,r=h/2;c.save();c.globalAlpha*=al;c.translate(x,y);c.rotate(rot);c.scale(k*(1+wob),k*(1-wob));
 const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#f6f7f9');g.addColorStop(1,'#dfe4ea');
 const schwanz=()=>{c.beginPath();c.moveTo(-w/2+r*.62,h/2-s*.30);c.quadraticCurveTo(-w/2+r*.55,h/2+s*.30,-w/2+r*.10,h/2+s*.44);c.quadraticCurveTo(-w/2+r*1.05,h/2+s*.40,-w/2+r*1.40,h/2-s*.20);c.closePath()};
 c.save();c.shadowColor='rgba(10,12,18,.38)';c.shadowBlur=s*.6;c.shadowOffsetY=s*.24;if(schw){schwanz();c.fillStyle='#dfe4ea';c.fill()}c.beginPath();c.roundRect(-w/2,-h/2,w,h,r*.86);c.fillStyle=g;c.fill();c.restore();if(schw){schwanz();c.fillStyle='#dfe4ea';c.save();c.beginPath();c.rect(-w/2,h/2-1,w,s);c.clip();schwanz();c.fill();c.restore()}
 c.save();c.globalAlpha*=.9;c.beginPath();c.roundRect(-w/2+r*.42,-h/2+s*.10,w-r*.84,h*.26,h*.13);const g2=c.createLinearGradient(0,-h/2,0,-h/2+h*.36);g2.addColorStop(0,'rgba(255,255,255,1)');g2.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g2;c.fill();c.restore();
 wort(t,0,s*.35,s,{col:'#111318',sch:0});c.restore()}
// Blase zerplatzt
function platz(x,y,w,h,t,al=1){if(t<=0||t>34)return;const p=aus(t/34);c.save();c.globalAlpha=al*(1-t/34);c.lineWidth=16*(1-p)+1;c.strokeStyle='#fff';c.beginPath();c.roundRect(x-w/2-p*70,y-h/2-p*70,w+p*140,h+p*140,h/2+p*70);c.stroke();for(let i=0;i<46;i++){const u=rnd(i+y)*2-1,a=(i%2?1:-1),bx=x+u*w/2,by=y+a*h/2*Math.sqrt(1-Math.pow(Math.abs(u),6)),vx=u*160+(rnd(i+9)-.5)*190,vy=a*170*rnd(i+4)-60,r=mix(3,15,Math.pow(rnd(i+77),2))*(1-t/34);c.fillStyle='#fff';kreis(bx+vx*p,by+vy*p+t*t*.32,r);c.fill()}c.restore()}
const BL=[['War super!',6,-1],['So lecker!',50,1],['Bis bald!',94,-1]];
const PL={x:540,y:672,d:1000},TS=.746,TX=-118;
function tischbild(k,al=1){c.save();c.globalAlpha*=al;c.drawImage(IMG[k],TX,0,1800*TS,3200*TS);c.restore()}
function licht(){// Fensterlicht faellt schraeg ueber den Tisch, Ecken dunkler
 const g=c.createRadialGradient(560,640,500,560,820,1500);g.addColorStop(0,'rgba(60,28,8,0)');g.addColorStop(1,'rgba(50,24,8,.62)');c.fillStyle=g;c.fillRect(-400,-300,1900,2900)}
// Handy in echter Hand. Bildkoordinaten 1536x2752, Schirm 452..1089 x 713..2103
const HS={x:452,y:713,w:640,h:1392};
function handy(x,y,k,rot,ui,{an=1}={}){// x,y = Mitte des Schirms
 c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.translate(-(HS.x+HS.w/2),-(HS.y+HS.h/2));
 c.save();c.shadowColor='rgba(20,10,4,.55)';c.shadowBlur=90*k;c.shadowOffsetX=50*k;c.shadowOffsetY=70*k;c.drawImage(IMG.hand,0,0);c.restore();
 c.save();c.beginPath();c.roundRect(HS.x-3,HS.y-3,HS.w+5,HS.h+6,84);c.clip();c.fillStyle='#07080a';c.fillRect(HS.x-10,HS.y-10,HS.w+20,HS.h+20);c.translate(HS.x,HS.y);c.scale(HS.w/788,HS.h/1714);ui();
 c.restore();c.drawImage(IMG.hand,0,0);c.restore()}
// Seite 788x1714: Bewertungen 0, dunkel
const N0={x:394,y:1010,s:560};
function ui0(f,z=1){c.fillStyle='#0e1013';c.fillRect(-20,-20,840,1800);c.save();c.beginPath();c.rect(0,0,788,430);c.clip();c.drawImage(IMG.cafe,0,900,1296,720,-20,-20,830,461);const g=c.createLinearGradient(0,150,0,432);g.addColorStop(0,'rgba(14,16,19,0)');g.addColorStop(1,'#0e1013');c.fillStyle=g;c.fillRect(0,0,788,433);c.restore();
 FAM='G';wort('Morgenduft',394,520,104,{sch:0});wort('Bewertungen',394,650,62,{col:'#8d95a1',sch:0});const p=fed(f,T.han+20,26);if(z)wort('0',N0.x,N0.y+N0.s*.355,N0.s,{sch:0,sy:mix(.3,1,cl(p,0,1.1)),al:P(f,T.han+20,T.han+26)});
 for(let i=0;i<5;i++){c.strokeStyle='#4a515c';c.lineWidth=6;stern(394+(i-2)*108,1400,40);c.stroke()}}
function ui1(f){const g=c.createLinearGradient(0,0,0,1714);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#e6eaef');c.fillStyle=g;c.fillRect(-20,-20,840,1800);FAM='G';
 const e=fed(f,T.hoch+4,24);wort('Wie war’s?',394,560,142,{col:'#111318',sch:0,dy:(1-e)*90,al:P(f,T.hoch+4,T.hoch+10)});
 for(let i=0;i<5;i++){const a=T.hoch+24+i*6,x=394+(i-2)*138,p=fed(f,a,20),s=1+Math.sin(P(f,a,a+16)*Math.PI)*.35;c.fillStyle='#cdd3db';stern(x,740,58);c.fill();if(f>a){c.save();c.translate(x,740);c.scale(s,s);c.fillStyle='#111318';stern(0,0,58*cl(p,0,1.15));c.fill();c.restore()}}
 // Textfeld: tippt "War super!"
 c.fillStyle='#fff';c.strokeStyle='#cfd5dd';c.lineWidth=4;c.beginPath();c.roundRect(70,870,648,190,44);c.fill();c.stroke();const t='War super!',n=Math.floor(P(f,T.hoch+56,T.senden-14)*t.length+.001),tt=t.slice(0,n);wort(tt,112,996,92,{mitte:0,col:'#111318',sch:0});if(Math.floor(f/14)%2==0||f>T.hoch+54){c.fillStyle='#111318';c.fillRect(120+(tt?breit(tt,92):0),916,6,96)}
 const dr=Math.sin(P(f,T.senden-8,T.senden+8)*Math.PI)*.08,q=io(P(f,T.senden,T.senden+16));c.save();c.translate(394,1220);c.scale(1-dr,1-dr);c.fillStyle='#111318';const w=mix(648,170,q);c.beginPath();c.roundRect(-w/2,-85,w,170,85);c.fill();wort('Senden',0,28,80,{al:1-cl(q*2.5),sch:0});const h=P(f,T.senden+8,T.senden+22);if(h>0){c.strokeStyle='#fff';c.lineWidth=17;c.lineCap=c.lineJoin='round';c.setLineDash([130*aus(h),400]);c.beginPath();c.moveTo(-38,2);c.lineTo(-10,30);c.lineTo(40,-26);c.stroke()}c.restore()}
// Bewertungskarten fallen auf den Tisch
const KA=[['War super!',292,1268,-.075,T.karte],['Bis bald!',300,1556,-.04,T.karte+22],['So lecker!',800,1412,.06,T.karte+44]];
function karte(t,x,y,rot,k,h){const w=600,hh=236;c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.save();c.shadowColor=`rgba(40,18,4,${mix(.55,.28,cl(h))})`;c.shadowBlur=mix(22,120,h);c.shadowOffsetX=mix(8,90,h);c.shadowOffsetY=mix(12,130,h);c.fillStyle='#fff';c.beginPath();c.roundRect(-w/2,-hh/2,w,hh,38);c.fill();c.restore();const g=c.createLinearGradient(-w/2,-hh/2,w/2,hh/2);g.addColorStop(0,'#fff');g.addColorStop(1,'#eceae6');c.fillStyle=g;c.beginPath();c.roundRect(-w/2,-hh/2,w,hh,38);c.fill();FAM='G';c.fillStyle='#111318';for(let i=0;i<5;i++){stern(-w/2+70+i*60,-50,25);c.fill()}wort(t,-w/2+42,72,94,{mitte:0,col:'#111318',sch:0});c.restore()}
function dreh(p,x,y,d){// Platte dreht sich, 31 Bilder, weich gemischt
 const q=cl(p,0,30),i=Math.round(q);c.drawImage(IMG['w'+i],x-d*.5*900/770,y-d*.5*900/770,d*900/770,d*900/770)}
function szene(f){c.filter='none';c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);FAM='G';
 // ======= 1 Drei Gaeste, Kamera reisst von einem zum naechsten =======
 const w1=io(P(f,38,54)),w2=io(P(f,82,98)),w3=io(P(f,T.weg-6,T.weg+12)),pos=w1+w2+w3;
 if(f<T.weg+14){[['a',0,0],['b',44,1],['c',88,2]].forEach(([k,a,i])=>{const d=i-pos;if(Math.abs(d)>=1.05)return;const im=KL[gn(k,Math.round(f)-a+GA[i][3])]||KL[Object.keys(KL).find(q=>q[0]==k)];if(!im)return;c.save();c.translate(d*W*1.04,0);const t=(f-a)/50;kam(1.05+t*.06+(i==0?Math.exp(-Math.max(0,f)*.12)*.0:0)+nachf(f-BL[i][1]-4,.7,.2)*.02,540,960+(i==1?60:0),(d)*.05);voll(im);c.restore()})}
 // ======= 2 Leeres Cafe =======
 if(f>=T.weg-6&&f<T.dreh+10){const d=3-pos,un=P(f,T.han-6,T.han+18);c.save();c.translate(d*W*1.04,0);const z=1.06+weich(P(f,T.weg,T.dreh))*.16;kam(z,540,1010,d*.05);voll(IMG.cafe);if(un>0){c.globalAlpha=un;voll(IMG.cafeb)}c.restore();c.fillStyle=`rgba(12,16,26,${mix(.0,.42,P(f,T.pop-4,T.han+10))})`;c.fillRect(0,0,W,H)}
 // Sprechblasen: gross am Mund, dann nach oben in den Stapel, dann platzen
 BL.forEach(([t,a,sd],i)=>{const e=fed(f,a,24),st=io(P(f,a+32,a+50)),pp=T.pop+i*10,fl=P(f,T.weg+6,T.pop+30);if(f<a||f>pp+36)return;const s0=160,x0=540,y0=1330,x1=[372,690,420][i],y1=[430,660,890][i],x=mix(x0,x1,st)+Math.sin(f*.05+i*2)*16*fl,y=mix(y0,y1,st)-Math.sin(st*Math.PI)*120+Math.cos(f*.06+i)*18*fl-fl*20,k=mix(1,.70,st)*cl(e,0,1.2)*(1+P(f,pp-9,pp)*.10),w=(breit(t,s0)+s0*1.05)*k;
  if(f<pp)blase(t,x+(1-cl(e))*sd*220,y+(1-cl(e))*-160,s0,{k,rot:(1-cl(e))*sd*-.3+sd*mix(.03,.05,st),wob:nachf(f-a-10,.7,.16)*.08+nachf(f-a-50,.7,.2)*.06+(f>pp-10?Math.sin(f*2)*.02:0)});else platz(x,y,w,s0*1.75*k,f-pp)});
 rolle([['Und weg.',T.pop+26]],f,1010,900,T.han+2,{s:290,sch:.6});
 // ======= 3 Handy: Bewertungen 0, Sturz in die Null =======
 if(f>=T.han&&f<T.dreh+20){const e=fed(f,T.han,34),tz=P(f,T.tauch,T.dreh),te=ein(tz)*.6+weich(tz)*.4,k0=1.02,zz=Math.exp(mix(0,Math.log(3.35),te)),nx=(N0.x-394)*HS.w/788*k0,ny=(N0.y-857)*HS.h/1714*k0;const X=540,Y=1130+(1-e)*1500;
  if(te<1){c.save();const NY=Y+ny;kam(zz,mix(540,X+nx,cl(te*1.6)),mix(960,NY,cl(te*1.6)),-.05*Math.sin(te*Math.PI),540,mix(960,900,te));handy(X,Y,k0,mix(.05,-.02,cl(e))*(1-te)+Math.sin(f*.04)*.008*(1-te),()=>ui0(f));c.restore();c.fillStyle=`rgba(14,16,19,${P(te,.6,.95)})`;c.fillRect(0,0,W,H)}
  const g=P(te,.6,.8);if(g>0&&f<T.dreh+18){const s=N0.s*(HS.w/788)*k0*3.35*mix(zz/3.35,1,P(te,.9,1)),rp=ein(P(f,T.dreh-2,T.dreh+16)),kx=Math.cos(rp*Math.PI/2);if(te>=1){c.fillStyle='#0e1013';c.fillRect(0,0,W,H)}FAM='G';if(kx>.02){c.save();c.globalAlpha=te<1?g:1;c.translate(540,900);c.scale(kx,1);wort('0',0,s*.355,s,{sch:0});c.restore()}}}
 // ======= 4 Null dreht sich zur Platte und faellt auf den Tisch =======
 if(f>=T.dreh+14&&f<ENDE)tisch4(f);
 const g=c.createRadialGradient(540,960,760,540,960,1280);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.28)');c.fillStyle=g;c.fillRect(0,0,W,H)}
function tisch4(f){const ir=ein(P(f,T.dreh+22,T.fall+6)),fa=ein(P(f,T.fall,T.land)),l=f-T.land,bb=nachf(l,1.0,.16);
 const hz=weich(P(f,T.hin,T.tipp)),ho=io(P(f,T.hoch,T.hoch+26)),ru=io(P(f,T.karte-10,T.karte+16)),zl=io(P(f,T.zu,T.zu+40));
 const z=mix(1.03,1.06,P(f,T.land,T.hin))-ho*.0+ho*.12-ru*.30+weich(P(f,T.karte+16,T.zu))*.04+bb*.014,cy=mix(mix(985,1010,hz),mix(840,1230,ru),ho);
 c.save();if(ir<1){c.fillStyle='#0e1013';c.fillRect(0,0,W,H);kreis(540,900,ir*1300);c.clip()}
 c.save();kam(z,540,cy-bb*12,bb*.006+ru*.0+.015*weich(P(f,T.karte,T.zu)));
 if(l<0){tischbild('leer');c.save();c.globalAlpha=1-P(f,T.fall-6,T.land-2);tischbild('leerb');c.restore()}else{tischbild(l<0?'leer':'tisch')}
 // Schatten der fallenden Platte
 if(l<0){const a=P(f,T.dreh+26,T.land),h=1-fa;c.save();c.globalAlpha=.20+.36*a*fa;c.filter=`blur(${6+h*70}px)`;c.fillStyle='#2a1204';c.beginPath();c.ellipse(PL.x+62+h*150,PL.y+56+h*190,505*(1+h*.05),510*(1+h*.05),0,0,7);c.fill();c.restore()}
 licht();
 if(ho>0&&ru<1){c.save();c.globalAlpha=ho*(1-ru)*.9;tischbild('tischb');c.fillStyle='rgba(30,14,4,.30)';c.fillRect(-300,-300,1800,2900);c.restore()}
 // Aufprall: Staubring
 if(l>0&&l<26){const p=aus(l/26);c.save();c.globalAlpha=(1-p)*.55;c.lineWidth=70*(1-p)+3;c.strokeStyle='#fff3e2';c.filter='blur(14px)';kreis(PL.x,PL.y,500+p*330);c.stroke();c.restore();for(let i=0;i<40;i++){const a=rnd(i)*6.283,r=505+p*mix(60,420,rnd(i+7));c.fillStyle=`rgba(255,238,215,${(1-p)*.8})`;kreis(PL.x+Math.cos(a)*r,PL.y+Math.sin(a)*r,mix(2,8,rnd(i+3))*(1-p));c.fill()}}
 // Glanz laeuft ueber die Platte
 const gl=f<T.bleibt?P(f,T.land+6,T.land+38):P(f,T.bleibt+14,T.bleibt+54);if(gl>0&&gl<1){c.save();c.beginPath();c.ellipse(PL.x,PL.y,498,504,0,0,7);c.clip();const gx=mix(-200,1300,gl),q=c.createLinearGradient(gx-150,0,gx+150,120);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.85)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,100,1080,1200);c.restore()}
 // Tipp: Wellen aus dem NFC-Zeichen
 const tp=f-T.tipp;if(tp>0&&tp<46){for(let i=0;i<4;i++){const p=P(tp,i*5,i*5+28);if(p<=0||p>=1)continue;c.save();c.globalAlpha=(1-p)*.95;c.lineWidth=mix(26,3,p);c.strokeStyle=i%2?'#6b3a18':'#fff';kreis(545,745,aus(p)*900);c.stroke();c.restore()}c.save();c.globalAlpha=Math.sin(P(tp,0,18)*Math.PI)*.35;c.fillStyle='#fff';c.beginPath();c.ellipse(PL.x,PL.y,498,504,0,0,7);c.fill();c.restore()}
 // Karten
 if(f>T.karte-12)KA.forEach(([t,x,y,r,a],i)=>{if(zl>0&&i==0)return;const p=P(f,a,a+18),q=ein(p)*.6+p*.4,h=1-q;if(p<=0)return;const n=f-a-18,sx=i==0?540:i==2?1500:-420,sy=i==0?860:1700;karte(t,mix(sx,x,q),mix(sy,y,q)-Math.sin(q*Math.PI)*120,r+h*(i==2?-1.1:.9),1+h*.75+nachf(n,.9,.2)*.03,h)});
 c.restore();c.restore();
 // Fallende Platte ueber allem, Kamera sieht sie erst nah
 if(l<0){const p=P(f,T.dreh+14,T.fall+2),q=1-Math.pow(1-p,2.2),k=mix(1.02,1.0,p),h=1-fa,d=PL.d*(1+h*.045)*z*k,yy=mix(900,(PL.y-cy)*z+960,fa)-Math.sin(P(f,T.fall-14,T.fall+8)*Math.PI)*60;const nr=mix(0,15.5,q);const ue=P(f,T.fall-3,T.fall+2);if(ue<1)dreh(nr,540,yy,d);if(ue>0){c.save();c.globalAlpha=ue;c.translate(540,yy);c.rotate((1-fa)*-.05);const dd=d/1340*1400*1.0;c.drawImage(IMG.pl,-dd/2,-dd/2,dd,dd);c.restore()}}
 // Worte
 FAM='G';if(f<T.hoch+20)rolle([['Ein Tipp.',T.land+8]],f,1560,900,T.hin+4,{s:270,sch:.5});
 // Hand mit Handy
 if(f>=T.hin-2&&f<T.karte+30){const e=weich(P(f,T.hin,T.tipp)),st=nachf(f-T.tipp,.8,.2)*14,X=mix(mix(760,600,e),540,ho),Y=mix(mix(2600,1700,e),1010,ho)+st+ein(P(f,T.karte-4,T.karte+26))*1700,sb=[0,1,2,3,4].reduce((q,i)=>q+nachf(f-T.hoch-26-i*6,.8,.22),0),zf=weich(P(f,T.hoch+14,T.senden+6)),k=mix(.98,1.06,ho)+zf*.20+sb*.012-nachf(f-T.senden,.7,.2)*.03,rot=mix(mix(.20,-.06,e),.035-zf*.075,ho)+Math.sin(f*.04)*.006;handy(X,Y+zf*70*ho,k,rot,()=>{const an=P(f,T.tipp+1,T.tipp+12);if(an<=0)return;const n=9,b=788/n;c.beginPath();for(let r=0;r<21;r++)for(let q=0;q<n;q++){const d=Math.hypot(q-4,r)/22+rnd(r*31+q)*.2,p=cl((an*1.35-d)/.14);if(p>0)c.rect(q*b+b*(1-p)/2,r*b+b*(1-p)/2,b*p+1,b*p+1)}if(an<1){c.save();c.clip()}ui1(f);if(an<1)c.restore()})}
 // Zaehler
 if(f>T.karte+10&&f<T.bleibt+14){const o=P(f,T.karte+12,T.karte+20)*(1-P(f,T.bleibt-6,T.bleibt+6));}
 if(f>=T.bleibt-4)rolle([['Bleibt.',T.bleibt]],f,1590,860,T.zu+4,{s:285,sch:.6});
 // Zurueck: erste Karte fliegt auf uns zu, dreht sich um, dahinter lacht der Gast
 if(zl>0){const[t,x,y,r]=KA[0],sx=(x-540)*z+540,sy=(y-cy)*z+960,ka=Math.cos(zl*Math.PI),hin=ka<0,w=mix(600*z,1100,ein(zl)*.5+zl*.5),h=mix(236*z,1960,ein(zl)*.5+zl*.5),X=mix(sx,540,zl),Y=mix(sy,960,zl);c.save();c.translate(X,Y);c.rotate(r*(1-zl)+Math.sin(zl*Math.PI)*.10);c.scale(Math.max(.02,Math.abs(ka)),1);
  if(!hin){karte(t,0,0,0,w/600,1)}else{const im=KL[Object.keys(KL).find(q=>q[0]=='a')];c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=90;c.beginPath();c.roundRect(-w/2,-h/2,w,h,40*(1-zl)+2);c.fill();c.restore();c.beginPath();c.roundRect(-w/2,-h/2,w,h,60*(1-zl)+.01);c.clip();if(im){const s=Math.max(w/1080,h/1920)*mix(1.0,1.05*1080/1100,zl);c.drawImage(im,-540*s,-960*s,1080*s,1920*s)}}c.restore();
  if(f>=T.zu+40){const im=KL[Object.keys(KL).find(q=>q[0]=='a')];c.save();kam(1.05+(f-ENDE)/50*.06,540,960);if(im)voll(im);c.restore()}}
}
const zeitlos=1;
async function bild(f,n=8,sh=.9){await vor(f);X.globalAlpha=1;for(let i=0;i<n;i++){c.reset();c.imageSmoothingQuality='high';szene(f+(n>1?(i/n-.5)*sh:0));X.globalAlpha=1/(i+1);X.drawImage(off,0,0)}X.globalAlpha=1}
