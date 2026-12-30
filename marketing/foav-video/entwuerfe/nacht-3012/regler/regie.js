const W=1080,H=1920,ENDE=1150;
const T={klein:28,z1:84,w1:226,z2:256,w2:372,z3:400,w3:512,z4:540,w4:654,son:706,ring:838,zu:1040};
const RX=120,RY=280,RW=840,RH=1164,BY=1600,BL=190,BR=890; // Buehne, Leiste
// Regler 0..1
const knopf=f=>f<T.w1?weg(f,[[T.z1,0],[T.z1+16,.17],[T.z1+28,.10],[T.z1+88,1]]):f<T.w2?weg(f,[[T.w1,1],[T.w1+26,0],[T.z2,0],[T.z2+34,.72],[T.z2+48,.42],[T.z2+78,1]]):f<T.w3?weg(f,[[T.w2,1],[T.w2+26,0],[T.z3,0],[T.z3+30,.78],[T.z3+46,.34],[T.z3+76,1]]):f<T.w4?weg(f,[[T.w3,1],[T.w3+26,0],[T.z4,0],[T.z4+28,.62],[T.z4+42,.30],[T.z4+78,1]]):weg(f,[[T.w4,1],[T.w4+26,0]]);
const wahl=f=>weich(P(f,T.w1,T.w1+26))+weich(P(f,T.w2,T.w2+26))+weich(P(f,T.w3,T.w3+26))+weich(P(f,T.w4,T.w4+26));
const tagZ=f=>weg(f,[[T.son,0],[T.son+44,1],[T.son+54,1],[T.son+96,2]],weich);
const naeher=f=>1+.16*(1-aus(P(f<400?f:f-ENDE,-44,70)));
function inhalt(i,f,x,y,w,h){const k=knopf(f);const o={z:1};
 if(i==0){const q=f>=T.w1?1:k;fuell(clip('wo',1+q*350,363),x,y,w,h,{z:naeher(f),fy:.55})}
 else if(i==1){const q=f<T.w1+26?0:f>=T.w2?1:k;fuell(clip('ca',1+q*290,303),x,y,w,h,o)}
 else if(i==2){const q=f<T.w2+26?0:f>=T.w3?1:k,z=1.04+.05*P(f,T.w2,T.w3+30);fuell(B('mat/bad-vorher.jpg'),x,y,w,h,{z});c.save();c.beginPath();c.rect(x,y,w*q,h);c.clip();fuell(B('mat/bad-nachher.jpg'),x,y,w,h,{z});c.restore();
  if(q>0&&q<1){c.save();c.shadowColor='rgba(255,255,255,.9)';c.shadowBlur=40;c.fillStyle='#fff';c.fillRect(x+w*q-5,y,10,h);c.restore()}}
 else if(i==3){const q=f<T.w3+26?0:f>=T.w4?1:k,z=1.03+.05*P(f,T.w3,T.w4+30),fx=.34;fuell(B('mat/haus-vorher.jpg'),x,y,w,h,{z,fx});c.save();c.beginPath();c.moveTo(x-10,y);c.lineTo(x+(w+260)*q,y);c.lineTo(x+(w+260)*q-260,y+h);c.lineTo(x-10,y+h);c.closePath();c.clip();fuell(B('mat/haus-nachher.jpg'),x,y,w,h,{z,fx});c.restore();if(q>0&&q<1){c.save();c.strokeStyle='#fff';c.lineWidth=10;c.shadowColor='rgba(255,255,255,.9)';c.shadowBlur=40;c.beginPath();c.moveTo(x+(w+260)*q,y);c.lineTo(x+(w+260)*q-260,y+h);c.stroke();c.restore()}}
 else{const t=tagZ(f),z=1.10-.08*P(f,T.w4,T.ring);fuell(B('mat/h-tag.jpg'),x,y,w,h,{z,fy:.35});if(t>0){c.save();c.globalAlpha=cl(t);fuell(B('mat/h-abend.jpg'),x,y,w,h,{z,fy:.35});c.restore()}if(t>1){c.save();c.globalAlpha=t-1;fuell(B('mat/h-nacht.jpg'),x,y,w,h,{z,fy:.35});c.restore()}}}
const LICHT=['mat/wo/330.jpg','mat/ca/290.jpg','mat/bad-nachher.jpg',[70,120,96],[62,128,190]];
const flach=(a,al,b)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgb(${a})`);g.addColorStop(1,`rgb(${b})`);c.save();c.globalAlpha=al;c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()};
function umgebung(f){const p=wahl(f),i=Math.floor(p),r=p-i,mal=(pf,a)=>{if(Array.isArray(pf)){if(a>0)flach(pf,a,[30,70,96]);return}const w=weichbild(pf);if(w&&a>0){c.save();c.globalAlpha=a;c.drawImage(w,-60,-100,1200,2120);c.restore()}};
 mal(LICHT[Math.min(i,4)],1);if(r>0)mal(LICHT[i+1],r);const t=tagZ(f);if(t>0)flach([206,96,92],cl(t),[70,34,58]);if(t>1)flach([26,48,112],t-1,[8,16,44]);
 const PA=[['wo/001.jpg','wo/350.jpg'],['ca/001.jpg','ca/290.jpg'],['bad-vorher.jpg','bad-nachher.jpg'],['haus-vorher.jpg','haus-nachher.jpg'],['h-tag.jpg','h-nacht.jpg']],kn=f<T.w4+26?knopf(f):1;
 kwand({v:f*1.7+kn*430+p*900+(f>T.w4?ein(P(f,T.son,T.ring))*0+io(P(f,T.son,T.son+96))*700:0),rot:.16+.05*Math.sin(f*.008),z:1.1,al:mix(.92,.55,cl(t))*(1-.72*P(f,T.ring-10,T.ring+30)),tile:(q,j,cx)=>{const[a,b]=PA[((q+9)*3+j*2)%5];dreh2(daum('mat/'+a,330,440,2),daum('mat/'+b,330,440,2),cl((kn*1.6-.3-(cx/1500+.5))*5+.5))}});
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(6,7,10,.26)');g.addColorStop(.5,'rgba(6,7,10,.14)');g.addColorStop(1,'rgba(6,7,10,.40)');c.fillStyle=g;c.fillRect(0,0,W,H)}
function leiste(f,teil){const e=fed(f,T.klein+14,34),r=ein(P(f,T.ring-6,T.ring+14)),dy=(1-e)*420+r*420;if(f<T.klein+12||r>=1)return;const k=knopf(f),t=tagZ(f),frei=weich(P(f,T.son-10,T.son+12));
 if(teil==0){c.save();c.translate(0,dy);
 c.fillStyle='rgba(255,255,255,.13)';rr(BL-70,BY-70,BR-BL+140,140,70);c.fill();c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=2;c.stroke();
 for(let i=0;i<=26;i++){const q=i/26,x=mix(BL,BR,q),n=Math.exp(-Math.pow((q-k)*9,2))*(1-frei);c.fillStyle=q<=k&&!frei?'#fff':'rgba(255,255,255,.38)';const h=22+n*34;c.fillRect(x-2.5,BY-h/2,5,h)}
 c.restore();}
 // Knopf: wird beim Haus zur Sonne, dann zum Mond
 const x0=mix(BL,BR,k),y0=BY+dy,wk=mix(Math.PI*1.02,0,P(f,T.son+4,T.son+96)),sx=540-Math.cos(Math.PI-wk)*-430,sy=760-Math.sin(wk)*430,auf=weich(P(f,T.son-12,T.son+16)),sX=0;
 const bogen=Math.sin(P(f,T.son+6,T.son+98)*Math.PI),x=mix(x0,mix(150,930,weich(P(f,T.son+6,T.son+98))),auf),y=mix(y0,330-bogen*215,auf);
 const greif=Math.max(...[[T.z1,T.z1+88],[T.z2,T.z2+78],[T.z3,T.z3+76],[T.z4,T.z4+78]].map(([a,b])=>P(f,a-8,a)*(1-P(f,b,b+8)))),R=mix(58,96,auf)*(1+greif*.12)*cl(e);
 const warm=cl(1-Math.abs(t-1)),mond=cl(t-1),col=`rgb(255,${Math.round(255-warm*95)},${Math.round(255-warm*175-mond*0)})`;
 if(f<T.ring+8&&(teil==0)==(auf>.02)){c.save();c.globalAlpha=1-P(f,T.ring-4,T.ring+8);c.shadowColor=auf>.3?(mond>.5?'rgba(190,210,255,.95)':`rgba(255,${200-warm*70},${120-warm*60},.95)`):'rgba(255,255,255,.75)';c.shadowBlur=40+auf*110;c.fillStyle=auf>.02?col:'#fff';kreis(x,y,R);c.fill();if(auf>.3){kreis(x,y,R);c.fill()}
  if(mond>0){c.shadowColor='transparent';c.globalAlpha*=mond*.18;c.fillStyle='#5b6b92';for(const[a,b,q]of[[-22,-14,15],[18,12,20],[-10,28,10]]){kreis(x+a,y+b,q);c.fill()}}c.restore()}
 // Mauszeiger zieht den Regler
 const zu=[[T.z1-34,T.z1-6,980,1980],[T.z2,0,0,0]],da=weich(P(f,T.z1-32,T.z1-6)),fort=weich(P(f,T.z4+82,T.z4+106));if(teil&&da>0&&fort<1)zeiger(mix(980,x0+14,da)+fort*200,mix(2050,y0+10,da)+fort*420,1.35,1,greif)}
const NOM=[['Zimmer.',T.z1+18],['Café.',T.w1+10],['Bad.',T.w2+10],['Haus.',T.w3+10]];
function szene(f){
 const s=io(P(f,T.klein,T.klein+34)),rg=P(f,T.ring,T.ring+40),zu=P(f,T.zu,T.zu+50);
 c.fillStyle='#08090c';c.fillRect(0,0,W,H);if(s>0)umgebung(f);
 const x=mix(0,RX,s),y=mix(0,RY,s),w=mix(W,RW,s),h=mix(H,RH,s),r=72*s,p=wahl(f);
 {const m=s*(1-P(f,T.ring-30,T.ring-4)),kn=f<T.w4+26?knopf(f):1;c.translate(540,960);c.rotate(m*((kn-.5)*.045+.012*Math.sin(f*.03)));c.scale(1+m*.03*Math.sin(f*.021),1+m*.03*Math.sin(f*.021));c.translate(-540,-960+m*14*Math.sin(f*.037))}
 if(f<T.ring+14)leiste(f,0);
 if(f<T.ring){// Band aus vier Karten, haengt am Regler
  for(let i=0;i<5;i++){const d=i-p;if(Math.abs(d)>=1.15)continue;const X_=x+d*1120,k=1-Math.min(1,Math.abs(d))*.12;c.save();c.translate(X_+w/2,y+h/2);c.scale(k,k);c.rotate(d*.045);karte(-w/2,-h/2,w,h,r,()=>{inhalt(i,f,-w/2,-h/2,w,h);const g=c.createLinearGradient(0,-h/2,0,-h/2+640);g.addColorStop(0,`rgba(5,6,9,${.72*s*(1-P(f,T.son+2,T.son+24)*(i==4))})`);g.addColorStop(1,'rgba(5,6,9,0)');c.fillStyle=g;c.fillRect(-w/2,-h/2,w,640)},{sch:.5*s,bl:90});c.restore()}
  leiste(f,1);const l=ein(P(f,T.klein-4,T.klein+16));if(l<1)wort('Leer.',540,1090+l*260,400,{al:1-l,bl:l*18,sch:.55});
  if(f>T.z1){const raus=ein(P(f,T.ring-16,T.ring-2));huepf('Dasselbe',f,T.z1+8,540,480,180,{raus:T.w4-4,sch:.5});rollwort(NOM,f,540,670,220,T.w4,{sch:.5,w:770});rollwort([['Bei Tag.',T.w4+20],['Am Abend.',T.son+16],['Bei Nacht.',T.son+74]],f,540,660,220,T.ring-14,{sch:.6,w:770})}
 }else{// Ring aus Vorher und Nachher
  const B8=[[0,1],[1,0],[2,1],[4,1],[1,1],[3,0],[3,1],[0,0]],dreh=(f-T.ring)*.0062+.9*(1-aus(P(f,T.ring,T.ring+70))),o=[];
  for(let i=0;i<8;i++){const a=i/8*6.283-1.57+dreh,q=fed(f,T.ring+(i==3?0:2+i*2),40),R=ein(zu)*900;o.push([Math.sin(a),i,a,q,R])}o.sort((a,b)=>a[0]-b[0]);
  const bilder=(i,n,x,y,w,h)=>{const pf=[[()=>clip('wo',1,363),()=>clip('wo',350,363)],[()=>clip('ca',1,303),()=>clip('ca',290,303)],[()=>B('mat/bad-vorher.jpg'),()=>B('mat/bad-nachher.jpg')],[()=>B('mat/haus-vorher.jpg'),()=>B('mat/haus-nachher.jpg')],[()=>B('mat/h-tag.jpg'),()=>B('mat/h-nacht.jpg')]][i][n]();fuell(pf,x,y,w,h,{fx:i==3?.34:.5,fy:i==4?.35:.5+(zu>0&&i==0&&n==0?.05*io(zu):0),z:i==0&&n==0&&zu>0?1+(naeher(f)-1)*io(zu):1})};
  const malk=([t,i,a,q,R])=>{const[bi,n]=B8[i],tief=(t+1)/2,g=mix(.86,1.1,tief),cw=246*g,ch=350*g;let X_=540+Math.cos(a)*(372+R),Y_=960+Math.sin(a)*(610+R);
   if(i==3){// das Haus kommt aus der Buehne
    const u=io(P(f,T.ring,T.ring+36));const ww=mix(RW,cw,u),hh=mix(RH,ch,u),xx=mix(540,X_,u),yy=mix(RY+RH/2,Y_,u);karte(xx-ww/2,yy-hh/2,ww,hh,mix(72,38,u),()=>bilder(bi,n,xx-ww/2,yy-hh/2,ww,hh),{sch:.5,bl:60});return}
   const s_=cl(q,0,1.15)*(1-0);if(s_<.02)return;if(i==7&&zu>0)return;c.save();c.translate(540+(X_-540)*mix(.3,1,cl(q)),960+(Y_-960)*mix(.3,1,cl(q)));c.scale(s_,s_);c.rotate(Math.cos(a)*.06);karte(-cw/2,-ch/2,cw,ch,38,()=>bilder(bi,n,-cw/2,-ch/2,cw,ch),{sch:.5,bl:50});c.restore()};
  o.forEach(malk);
  const v=ein(P(f,T.zu-8,T.zu+10));[['Alles',22,790,84],['aus',30,985,86],['Fotos.',38,1190,88],['Erst',98,880,142],['sehen.',106,1090,144],['Dann',152,880,196],['bauen.',160,1090,198]].forEach(([t,d,y,z])=>{const v=ein(P(f,T.ring+z,T.ring+z+11));if(f>=T.ring+d&&v<1)wort(t,540,y+(1-fed(f,T.ring+d,26))*160-v*130,d>90?Math.min(235,passt(t,610)):215,{al:P(f,T.ring+d,T.ring+d+5)*(1-v),bl:v*14+(1-P(f,T.ring+d,T.ring+d+8))*14,sch:.6})});
  if(zu>0){// leeres Zimmer waechst zum Vollbild: Anfang
   const u=io(zu),a=7/8*6.283-1.57+dreh,g=mix(.86,1.1,(Math.sin(a)+1)/2),ww=mix(246*g,W,u),hh=mix(350*g,H,u),xx=mix(540+Math.cos(a)*372,540,u),yy=mix(960+Math.sin(a)*610,960,u);karte(xx-ww/2,yy-hh/2,ww,hh,mix(38,0,u),()=>bilder(0,0,xx-ww/2,yy-hh/2,ww,hh),{sch:.5*(1-u)});
   const e=fed(f,T.zu+36,26);wort('Leer.',540,1090+(1-e)*240,400,{al:P(f,T.zu+36,T.zu+42),bl:(1-P(f,T.zu+36,T.zu+46))*18,sch:.55})}}}
