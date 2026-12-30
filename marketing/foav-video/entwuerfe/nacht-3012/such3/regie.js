const W=1080,H=1920,ENDE=1040;
const vorab=[['logo','logo.svg']];
const TI='#0b0c10',BL=[27,79,255];
// Zeiten nach der Vorlage (16,5 s), Bildzahl bei 60 Bildern
const T={lauf:18,dick:98,ball:120,fall:166,strich:178,tip:204,band:222,voll:240,zer:264,knopf:288,klein:308,wer:330,nah:362,weit:424,r1:458,r2:490,weg:520,such:532,k:[596,648,692,736],leer:786,dunkel:846,logo:892,iris:1016};
const HG='#e8e7ec';
function pfeil(x,y,s){c.beginPath();c.moveTo(x+s*.3,y-s*.6);c.lineTo(x-s*.3,y);c.lineTo(x+s*.3,y+s*.6);c.stroke()}
function geraet(x,y,s){c.beginPath();c.roundRect(x-s*.7,y-s*.6,s*1.4,s*.86,s*.16);c.moveTo(x-s*.9,y+s*.6);c.lineTo(x+s*.9,y+s*.6);c.stroke()}
function neu(x,y,s,d=0){c.beginPath();c.arc(x,y,s*.62,-.5+d,4.9+d);c.stroke();const a=-.5+d,px=x+Math.cos(a)*s*.62,py=y+Math.sin(a)*s*.62;c.beginPath();c.moveTo(px+s*.05,py-s*.5);c.lineTo(px,py);c.lineTo(px-s*.5,py-s*.04);c.stroke()}
function leiste(f){
 const e0=fed(f,-6,26),e1=fed(f,2,34),e2=fed(f,10,34),weg=1-P(f,T.band-4,T.band+8);if(weg<=0)return;c.save();c.globalAlpha=weg;
 const st=(x,y,w,h,al)=>{if(al<=0)return;c.save();c.globalAlpha*=al;c.shadowColor='rgba(30,30,60,.13)';c.shadowBlur=30;c.shadowOffsetY=12;c.fillStyle='#f6f5f9';rr(x-w/2,y-h/2,w,h,99);c.fill();c.restore()};
 const bx=-372*e1,dx=372*e2,pw=mix(124,592,e1);
 st(0,0,pw,124,1);st(bx,0,124*e0,124*e0,1);st(dx,0,124,124,P(f,10,18));
 c.strokeStyle=c.fillStyle=TI;c.lineWidth=7;c.lineCap=c.lineJoin='round';
 c.globalAlpha=weg*P(f,8,16);pfeil(bx-3,0,34);
 const zu=1-P(f,T.fall+2,T.strich-2);c.globalAlpha=weg*P(f,14,22)*zu;c.lineWidth=5.5;geraet(-230,0,26);c.globalAlpha=weg*P(f,20,28);c.lineWidth=6.5;neu(232,0,34,(1-fed(f,18,40))*-3);
 for(let i=0;i<3;i++){const e=fed(f,18+i*4,24);c.globalAlpha=weg*P(f,18+i*4,24+i*4);kreis(dx-24+i*24,(1-e)*30,6.5);c.fill()}
 c.globalAlpha=weg;'suchen…'.split('').forEach((b,i)=>{font(58);const x=c.measureText('suchen…'.slice(0,i)).width-104,e=fed(f,8+i*2.4,24),r=ein(P(f,T.fall+i,T.fall+10+i));wort(b,x,20,58,{mitte:0,sch:0,col:'#8b8c96',dy:(1-e)*34+r*46,al:P(f,8+i*2.4,14+i*2.4)*(1-r),bl:(1-P(f,8+i*2.4,18+i*2.4))*6+r*6})});
 // Ladelinie: waechst von rechts, Farben laufen durch, zieht sich zusammen
 if(f>=T.lauf&&f<T.ball+2){const l=mix(196,-250,io(P(f,T.lauf,T.lauf+34))),z=ein(P(f,T.dick,T.ball)),h=mix(5,34,z),x0=mix(l,-15,z),x1=mix(mix(200,250,P(f,T.lauf,T.lauf+34)),15,z),g=c.createLinearGradient(-250,0,250,0),u=(f-40)/46;for(let i=0;i<=10;i++){const q=i/10,w=Math.exp(-Math.pow((1-q-u*1.5+.25)/.26,2)),k=Math.sin(q*19+f*.18)*.5+.5;g.addColorStop(q,`rgb(${[mix(11,mix(BL[0],190,k),w),mix(12,mix(BL[1],214,k),w),mix(16,255,w)]})`)}c.fillStyle=g;rr(x0,100-h/2+z*8,Math.max(6,x1-x0),h,h/2);c.fill()}
 c.restore();
 // Ball fliegt hoch, faellt, wird Schreibstrich
 if(f>=T.ball&&f<T.band+10){let y,sx=1,sy=1,x=0;if(f<T.fall){const u=P(f,T.ball,T.fall-6);y=108-300*(1-Math.pow(1-u,3.4));const v=Math.exp(-(f-T.ball)*.13);sy=1+v*1.1;sx=1-v*.35;y+=5*Math.sin((f-T.ball)*.1)*u}else{const u=P(f,T.fall,T.strich);y=mix(-192,0,u*u)}
  const m=fed(f,T.fall+4,24),h=mix(34,74,m),b=mix(34,8,m);x=mix(0,-222,io(P(f,T.fall+3,T.strich+14)));if(f>=T.tip)x=-222+breite(f)+8;if(f<T.tip-2||f>=T.tip){const an=f<T.strich+8||f>=T.tip||Math.floor((f-T.strich)/13)%2==0;if(an&&f<T.band-2){c.save();c.translate(x,y);c.scale(sx,sy);c.fillStyle=TI;rr(-b/2,-h/2,b,h,b/2);c.fill();c.restore()}}}
 if(f>=T.tip&&f<T.band+2){wort(getippt(f),-222,24,70,{mitte:0,col:TI,sch:0,al:1-P(f,T.band-4,T.band+2)})}
}
const SATZ='Jemand sucht dich',getippt=f=>SATZ.slice(0,Math.floor((f-T.tip)/2.4)+1),breite=f=>{font(70);return c.measureText(getippt(f)).width};
// Breite waechst stufenlos, damit die Kamera beim Tippen nicht ruckt
const glatt=(t,n)=>{let g=0,q=0;for(let k=-5;k<=5;k++){const m=cl(n+k*.5,0,t.length),a=Math.floor(m),w=1-Math.abs(k)/6;g+=w*mix(c.measureText(t.slice(0,a)).width,c.measureText(t.slice(0,a+1)).width,m-a);q+=w}return g/q};
// Kamera der Leiste
function kamera(f){const z=weg(f,[[0,1.08],[60,1.14],[T.fall-10,1.22],[T.strich+16,2.0],[T.tip+6,2.02],[T.band+4,1.05]],io),x=weg(f,[[0,0],[T.fall-10,0],[T.strich+16,-150],[T.tip+6,-140],[T.band+4,0]],io);return[z,x]}
function bandbild(f){// Band, dann Vollbild, dann weiche Karte
 if(f<T.band-6||f>=T.knopf+24)return;const e=io(P(f,T.band-6,T.band+12)),n=(f-T.band)*.5+20,im=clip('s1',n,240);if(!im)return;
 const v=io(P(f,T.voll-4,T.voll+18)),z=io(P(f,T.zer+4,T.zer+26)),d=weich(P(f,T.zer+18,T.knopf+18));
 if(z<=0){// Band
  const w=mix(1000,1300,e),h=mix(180,300,e);c.save();c.globalAlpha=e;c.filter=`blur(${mix(26,.1,e)}px)`;rr(540-w/2,960-h/2,w,h,mix(90,0,e));c.clip();c.filter='none';const q=(f-T.band)*7;c.fillStyle='#1b4fff';c.fillRect(-100,700,1300,500);c.filter='blur(46px)';[[60,'#7fb2ff',150],[330,'#0a1b6b',90],[560,'#4f8dff',170],[800,'#0b0f2a',70],[960,'#8fd0ff',130],[1240,'#1230b8',140],[1480,'#6aa5ff',150]].forEach(([x,k,b],i)=>{c.fillStyle=k;c.fillRect(x-q-b/2,700+(i%3)*50,b,420)});c.filter='none';c.restore();
  if(v>0){c.save();c.globalAlpha=v;c.filter=`blur(${mix(60,9,v)}px)`;fuell(im,-60,-60,W+120,H+120,{z:mix(1.35,1.12,v)});c.filter='none';c.fillStyle=`rgba(8,10,22,${.34*v})`;c.fillRect(0,0,W,H);c.restore()}}
 else{const w=mix(W+120,620,z),h=mix(H+120,560,z),b=mix(9,70,z);c.save();c.globalAlpha=1-d;c.filter=`blur(${b}px)`;c.save();rr(540-w/2,960-h/2,w,h,40);c.clip();fuell(im,540-w/2,960-h/2,w,h,{z:1.12});c.fillStyle='rgba(8,10,22,.34)';c.fillRect(0,0,W,H);c.restore();c.restore()}
}
function satz(f){if(f<T.band-4||f>=T.zer+34)return;const s=114,t=getippt(f);font(s);const ganz=c.measureText(SATZ).width,x0=540-mix(glatt(SATZ,(f-T.tip)/2.4+.5),ganz,P(f,T.voll-6,T.voll+8))/2;
 // Buchstaben ziehen auseinander und gehen von hinten nach vorn
 let i=0;const wz=SATZ.split(' ');let q=0;wz.forEach((w,k)=>{const a=q;q+=w.length+1;const zeig=t.slice(a,a+w.length);if(!zeig)return;const r=weich(P(f,T.zer+4+(2-k)*6,T.zer+18+(2-k)*6));font(s);wort(zeig,x0+c.measureText(SATZ.slice(0,a)).width+k*io(P(f,T.zer-8,T.zer+20))*56,1000,s,{mitte:0,sch:.25,al:(1-r)*P(f,T.band-4,T.band+4),bl:r*16})});
 if(f<T.zer-6&&f>=T.band-2){const w=c.measureText(t).width;font(s);c.fillStyle='#fff';if(t.length<SATZ.length||Math.floor(f/9)%2==0){rr(x0+c.measureText(t).width+12,906,9,120,4);c.fill()}}}
function knopf(f){if(f<T.knopf-6||f>=T.wer+8)return;const k=io(P(f,T.klein,T.klein+14)),v=form(f,[[0,{x:540,y:960,w:520,h:300,r:40,c:BL,a:0}],[T.knopf-6,{w:430,h:170,r:30,a:1},{d:26}],[T.klein,{w:260,h:92,r:20},{d:24}]]);v.a=P(f,T.knopf-6,T.knopf+6)*(1-P(f,T.wer-4,T.wer+8));
 malform(v,{sch:.22,mal:()=>{const s=((f-T.knopf)*17)%900-450,g=c.createLinearGradient(s-200,0,s+200,60);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(200,220,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-300,-200,600,400);['Los'].forEach(t=>wort(t,0,28,82,{al:P(f,T.knopf+2,T.knopf+10)*(1-P(f,T.klein-2,T.klein+8)),sch:0}))}})}
// Frage: eine lange Zeile, Kamera folgt, dann dreizeilig mit Wechselwort
const FR=['Wer','macht','hier','gute','Torten','?'],WW=[['Torten','w-torte.jpg',.5,.42,1.15],['Möbel','w-holz.jpg',.5,.7,1.5],['Sträuße','w-blume.jpg',.5,.5,1.1]];
function frage(f){if(f<T.wer-4||f>=T.such+30)return;const voll=FR.slice(0,5).join(' ')+'?',n=f<T.wer+18?3:3+Math.floor((f-T.wer-18)/2.1),t=voll.slice(0,Math.min(n,voll.length)),m=io(P(f,T.weit,T.weit+26)),s=150,zz=weg(f,[[T.nah,.9],[T.nah+12,1.75],[T.weit,1.75],[T.weit+26,1]],io);
 font(s);const wb=f<T.wer+18?c.measureText('Wer').width:glatt(voll,3+(f-T.wer-18)/2.1),ganz=c.measureText(voll).width,kx=mix(wb/2,Math.max(wb-300,wb/2),io(P(f,T.nah,T.nah+14)));
 const Z={Wer:[0,0],macht:[1,0],hier:[0,1],gute:[1,1]},wo=w=>c.measureText(w).width,lz=wo(' ');
 const L1=wo('Wer macht'),L2=wo('hier gute');const ziel={Wer:[-L1/2,-230],macht:[-L1/2+wo('Wer '),-230],hier:[-L2/2,-60],gute:[-L2/2+wo('hier '),-60]};
 let q=0;FR.slice(0,4).forEach((w,i)=>{const a=q;q+=w.length+1;const zg=t.slice(a,a+w.length);if(!zg)return;font(s);const x0=c.measureText(voll.slice(0,a)).width-kx,[zx,zy]=ziel[w],r=ein(P(f,T.weg+i*4,T.weg+14+i*4));const x=mix(x0*zz,zx,m),y=mix(0,zy,m),g=s*mix(zz,1,m),bf=P(f,T.wer-4,T.wer+18);
  wort(zg,540+x,960+y+g*.35-r*60,g,{mitte:0,sch:0,col:`rgb(${[mix(BL[0],11,bf),mix(BL[1],12,bf),mix(BL[2],16,bf)]})`,al:P(f,T.wer-4,T.wer+6)*(1-r),bl:r*14})});
 // Wechselwort
 font(s);const a=voll.indexOf('Torten'),zg=t.slice(a);if(zg&&m<.5){const g=s*zz;wort(zg,540+(c.measureText(voll.slice(0,a)).width-kx)*zz*(1-m),960+m*130+g*.35,g,{mitte:0,sch:0,col:TI,al:1-P(f,T.weit+6,T.weit+13)})}
 if(m>.3)wahl(f,540,960+130,1)}
function wahl(f,x,y,al){const p=io(P(f,T.r1,T.r1+16))+io(P(f,T.r2,T.r2+16)),s=136,hoch=io(P(f,T.such,T.such+24)),ab=P(f,T.k[1]-6,T.k[1]+6);if(ab>=1)return;const z=mix(1,.62,io(P(f,T.k[0]-4,T.k[0]+22)));
 c.save();c.globalAlpha*=al*P(f,T.weit+8,T.weit+18)*(1-ab);c.translate(x-ab*300,y-hoch*290-io(P(f,T.k[0]-4,T.k[0]+22))*530);c.scale(z,z);
 for(let i=-1;i<4;i++){const d=i-p,o=i<0?WW[2]:WW[i%3],n=Math.abs(d);if(n>1.4)continue;const im=B('mat/'+o[1]);font(s);const b=c.measureText(o[0]).width,ic=112,g=ic+26+b,fr=1-P(f,T.weg-6,T.weg+8);const vis=n<.5?1:mix(1,.10,cl((n-.35)/.5))*(1-hoch);c.save();c.globalAlpha*=vis;if(n>.3)c.filter=`blur(${(n-.3)*12}px)`;c.translate(0,d*150);c.scale(1,1-n*.28);karte(-g/2-20,-ic/2,ic,ic,28,()=>fuell(im,-g/2-20,-ic/2,ic,ic,{fx:o[2],fy:o[3],z:o[4]}),{sch:.18,bl:20});wort(o[0],-g/2-20+ic+26,s*.35,s,{mitte:0,sch:0,col:TI});if(n<.5&&fr>0)wort('?',-g/2+ic+10+b,s*.35,s,{mitte:0,sch:0,col:TI,al:fr*(1-n*2)});c.restore()}
 const u=io(P(f,T.weg-14,T.weg+4))*(1-P(f,T.such,T.such+8));if(u>0){c.fillStyle=`rgb(${BL})`;rr(300,-5,mix(0,130,u),10,5);c.fill()}
 c.restore()}
// Sucht-Feld wird zur ersten Karte, Karten schieben sich vor
const KA=[['blume','Wildwuchs'],['torte','Drei Etagen'],['holz','Spanwerk'],['ton','Tonspur'],[null,'Dein Betrieb']];
function ordner(x,y,t,al,s=1){if(al<=0)return;c.save();c.globalAlpha*=al;c.fillStyle='#6b6d7a';c.beginPath();c.roundRect(x,y-34*s,46*s,34*s,7*s);c.roundRect(x,y-40*s,22*s,14*s,5*s);c.fill();wort(t,x+62*s,y-2*s,42*s,{mitte:0,sch:0,col:'#33353f'});c.restore()}
function karten(f){if(f<T.such)return;const zeit=[...T.k,T.leer],L=[],LA=[];
 // Suchfeld (bis das erste Handy daraus wird)
 {const q=form(f,[[0,{x:540,y:1010,w:240,h:170,r:36,c:[222,232,250]}],[T.such,{w:660},{d:24}],[T.k[0],{w:560,h:1140,r:80},{d:30}]]),al=P(f,T.such,T.such+8)*(1-P(f,T.k[0]+7,T.k[0]+13));if(al>0){q.a=al;malform(q,{sch:.24,bl:80,mal:()=>{const al=1-P(f,T.k[0]-4,T.k[0]+6);c.globalAlpha=al*P(f,T.such+4,T.such+12);c.strokeStyle='#33353f';c.lineWidth=9;c.lineCap='round';const d=f*.17;c.beginPath();c.arc(-218,0,32,d,d+4.6);c.stroke();'Sucht…'.split('').forEach((b,j)=>{font(104);const x=c.measureText('Sucht…'.slice(0,j)).width-140;wort(b,x,36,104,{mitte:0,sch:0,col:'#23252e',al:P(f,T.such+8+j*3,T.such+18+j*3),bl:(1-P(f,T.such+8+j*3,T.such+22+j*3))*14})})}})}
  const v=q;if(f<T.k[0]+4){const al=P(f,T.such+6,T.such+14)*(1-P(f,T.k[0]-6,T.k[0]+4)),um=2*(v.w+v.h)-60;c.save();c.globalAlpha=al;c.strokeStyle=`rgb(${BL})`;c.lineWidth=6;c.setLineDash([um*.42,um*.58]);c.lineDashOffset=-(f-T.such)*30;rr(v.x-v.w/2,v.y-v.h/2,v.w,v.h,v.r);c.stroke();c.restore()}}
 KA.forEach(([n,t],i)=>{const a=zeit[i]+(i?0:6);if(f<a)return;const nx=i<4?zeit[i+1]:1e9,nn=i<3?zeit[i+2]:i==3?T.leer+34:1e9,e=fed(f,a,i?40:44),h=i<4?fed(f,nx,36):0,r=i<4?ein(P(f,nn-2,nn+16)):0;if(r>=1)return;const s=i==4?1-.05*io(P(f,T.dunkel-26,T.dunkel)):1;
  L.push({x:mix(i?mix(1500,540,e):540,215,h)-r*620,y:1015+Math.sin((f-a)*.05+i)*8,z:-h*420-i*2,h:1270*s*(i?1:mix(.62,1,e)),ry:(i?mix(-2.5,0,e):mix(Math.PI*2,0,e))+h*.62+Math.sin((f-a)*.045)*.09*(1-h),rx:-.04,rz:(1-cl(e))*(i?.16:-.1),
   mal:(w,H_)=>{if(n){const im=B('mat/site-'+n+'.jpg');if(!im)return;const hh=w*im.height/im.width,y=H_-hh,z=1+.05*P(f,a,a+110);c.drawImage(im,0,0,im.width,6,0,0,w,y+4);c.save();c.beginPath();c.rect(0,y,w,hh);c.clip();c.translate(w/2,H_);c.scale(z,z);c.drawImage(im,-w/2,-hh,w,hh);c.restore()}else{c.save();c.fillStyle='#f4f4f8';c.fillRect(0,0,w,H_);c.translate(w/2,H_/2+60);c.scale(w/660,w/660);leerkarte(f,{w:660,h:1173},a);c.restore()}wort('9:41',74,68,38,{mitte:0,sch:0,col:n=='blume'?'#fff':'#23252e'})}});
  LA.push([t,(i?1:0)*P(f,a+12,a+24)*(1-r)*(1-(i<4?P(f,nx-4,nx+6):0))])});
 if(L.length)handy(L,.26);LA.forEach(([t,al])=>{if(al>0){font(50);const b=c.measureText(t).width+75;ordner(540-b/2,352,t,al,1.2)}})}
function leerkarte(f,q,a){const w=q.w,h=q.h;c.fillStyle='#f4f4f8';c.fillRect(-w/2,-h/2,w,h);const s=((f-a)*15)%1500-600,g=c.createLinearGradient(s-240,0,s+240,140);g.addColorStop(0,'#e2e3ea');g.addColorStop(.5,'#f8f8fc');g.addColorStop(1,'#e2e3ea');c.fillStyle=g;for(const[x,y,b,k,r]of[[50,60,300,70,18],[50,170,w-100,470,30],[50,690,w-100,44,14],[50,756,w-180,44,14],[50,822,w-260,44,14],[50,1000,280,110,55]]){rr(-w/2+x,-h/2+y,b,k,r);c.fill()}
 const e=fed(f,a+22,28);['Noch keine','Website.'].forEach((t,i)=>wort(t,0,-h/2+390+i*112+(1-e)*70,104,{sch:0,col:'#6d7080',al:P(f,a+22+i*5,a+30+i*5),bl:(1-P(f,a+22+i*5,a+34+i*5))*12}))}
function schluss(f){if(f<T.dunkel)return;const d=io(P(f,T.dunkel,T.dunkel+18));const g=c.createLinearGradient(0,-700+d*2700,0,d*2700);g.addColorStop(0,'#08090c');g.addColorStop(1,'rgba(8,9,12,0)');c.fillStyle=g;c.fillRect(0,0,W,H);if(f<T.dunkel+18)return;c.fillStyle='#08090c';c.fillRect(0,0,W,H);
 const m=io(P(f,T.logo-4,T.logo+22)),e=fed(f,T.dunkel+16,30);wort('Und du?',540-m*430,1020,250,{sch:0,al:P(f,T.dunkel+16,T.dunkel+22)*(1-P(f,T.logo-2,T.logo+12)),dy:(1-e)*70+nachf(f-T.dunkel-26,.3,.09)*-16,bl:(1-P(f,T.dunkel+16,T.dunkel+26))*14+m*14});
 if(f>=T.logo+4){const q=fed(f,T.logo+4,34),im=IMG.logo,lw=700,h=lw*im.height/im.width,k=mix(.55,1,q),r=io(P(f,T.iris,ENDE));c.save();c.translate(540,960);c.scale(k*(1+r*.2),k*(1+r*.2));c.globalAlpha=P(f,T.logo+4,T.logo+12)*(1-P(f,T.iris,T.iris+10));c.filter='invert(1)';c.drawImage(im,-lw/2,-h/2,lw,h);c.restore();zusatz('baut deine Website.',f,T.logo+34,T.iris-2,1190,'#fff',96)}
 const i=io(P(f,T.iris,ENDE-2));if(i>0){c.fillStyle=HG;kreis(540,960,i*1160);c.fill();const a=P(f,ENDE-12,ENDE);if(a>0){c.save();c.translate(540,960);c.scale(1.08,1.08);c.shadowColor='rgba(30,30,60,.13)';c.shadowBlur=30;c.shadowOffsetY=12;c.fillStyle='#f6f5f9';kreis(0,0,62*a);c.fill();c.restore()}}}
function szene(f){c.fillStyle=HG;c.fillRect(0,0,W,H);
 if(f<T.band+12){const[z,x]=kamera(f);c.save();c.translate(540,960);c.scale(z,z);c.translate(-x,0);leiste(f);c.restore()}
 bandbild(f);satz(f);knopf(f);frage(f);if(f>=T.such+30)wahl(f,540,1090,1);karten(f);schluss(f)}
