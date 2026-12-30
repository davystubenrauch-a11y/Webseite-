const W=1080,H=1920,ENDE=1040;
const BLAU='#1b4fff',TIEF='#0b0d11';
// Suchen: [Wort, tippen ab, oeffnen, schliessen, Seite]
const S_=[['Café',74,104,200,'cafe'],['Bäckerei',214,240,312,'back'],['Badplaner',324,346,404,'bad'],['Architekt',414,434,484,'haus'],['Wohnung',492,510,546,'altbau'],['jemand anders',850,888,966,'back']];
const K0=538,K1=650,DU=644,TY=680,LA=712,NO=740,Z1=836,ZU=980,WEG=912;
const LX=60,LY=870,LW=960,LH=180;
const BI={mix:['cafeneu.jpg','satz-hero.jpg','bad-nachher.jpg','h-tag.jpg','wohn.jpg','satz-cappuccino.jpg','h-nacht.jpg','satz-kuchen.jpg'],cafe:['cafeneu.jpg','satz-cappuccino.jpg','r-cafe.jpg','milch.jpg','fa/001.jpg','mi/200.jpg','ca/290.jpg'],back:['satz-hero.jpg','satz-kuchen.jpg','mz/120.jpg','fa/200.jpg','mz/250.jpg'],bad:['bad-nachher.jpg','r-bad.jpg','bad-vorher.jpg'],haus:['h-tag.jpg','h-abend.jpg','h-nacht.jpg','haus-nachher.jpg','villa.jpg'],woh:['wohn.jpg','wo/363.jpg','r-wohnung.jpg','wo/200.jpg']};
const CAT=[[-99,'mix'],[66,'cafe'],[206,'back'],[314,'bad'],[404,'haus'],[484,'woh'],[540,'mix'],[676,'leer'],[846,'back'],[972,'mix']];
let LEER=null;function leer(){if(LEER)return LEER;const o=new OffscreenCanvas(330,440),q=o.getContext('2d');q.fillStyle='#fff';q.beginPath();q.roundRect(0,0,330,440,30);q.fill();q.fillStyle='#e3e5ec';q.beginPath();q.roundRect(26,26,278,250,16);q.roundRect(26,306,220,26,13);q.roundRect(26,350,270,18,9);q.roundRect(26,382,180,18,9);q.fill();return LEER=o}
const RAW=f=>f*1.5+[60,200,308,398,478].reduce((s,a)=>s+260*io(P(f,a,a+34)),0)+420*io(P(f,K0-6,K0+50))+420*io(P(f,TY-10,TY+50))+320*io(P(f,840,884))+420*io(P(f,ZU-14,ZU+40));
function weltw(f){let i=0;while(i<CAT.length-1&&f>=CAT[i+1][0]+0)i++;const v=RAW(f)/RAW(ENDE)*474*12,kach=(n,q,j)=>n=='leer'?leer():daum('mat/'+BI[n][((q+9)*7+j*5)%BI[n].length]);
 kwand({v,rot:-.2+.05*Math.sin(f/ENDE*Math.PI*4),z:1.12+(nah(f)-1)*.9,tile:(q,j)=>{const d=Math.abs(q)*3+rnd(q*9+j+40)*9,u=i?cl((f-CAT[i][0]-d)/16):1;dreh2(kach(CAT[Math.max(0,i-1)][1],q,j),kach(CAT[i][1],q,j),u)}});
 const d=weg(f,[[0,.80],[50,.80],[74,.14],[K0-4,.14],[K0+24,.52],[DU,.66],[DU+16,.72],[TY,.62],[TY+20,.42],[Z1,.3],[Z1+30,.14],[ZU,.14],[ZU+34,.80],[ENDE,.80]],weich);c.fillStyle=`rgba(240,241,246,${d})`;c.fillRect(0,0,W,H)}
function grund(f){grund0(f);weltw(f)}
function grund0(f){const g=c.createRadialGradient(540,760,80,540,960,1300);g.addColorStop(0,'#fbfbfd');g.addColorStop(1,'#dddfe7');c.fillStyle=g;c.fillRect(0,0,W,H)}
function lupe(x,y,s,al=1){c.save();c.globalAlpha*=al;c.strokeStyle='#8a90a0';c.lineWidth=11*s;c.lineCap='round';kreis(x,y-4*s,25*s);c.stroke();c.beginPath();c.moveTo(x+19*s,y+15*s);c.lineTo(x+40*s,y+36*s);c.stroke();c.restore()}
// Schlitz: erst Breite, dann Hoehe
function schlitz(q){const a=weich(cl(q/.45)),b=io(cl((q-.18)/.82));return{x:mix(LX,0,a),y:mix(LY,0,b),w:mix(LW,W,a),h:mix(LH,H,b),r:mix(90,0,cl(b*1.3)),b}}
function schrift(f){// was steht gerade in der Leiste
 for(const[w,a,o,z]of[...S_,['Dein Name',TY,NO,Z1]]){const st=w=='Dein Name'?3:Math.max(1.6,(o-a-8)/w.length);if(f>=a-6&&f<z+8)return[w.slice(0,Math.max(0,Math.floor((f-a)/st)+1)).slice(0,f<a?0:99),f-a]}return['',f]}
function leiste(f,dy=0,al=1){c.save();c.globalAlpha=al;c.translate(0,dy);
 c.save();c.shadowColor='rgba(30,38,70,.26)';c.shadowBlur=80;c.shadowOffsetY=34;c.fillStyle='#fff';rr(LX,LY,LW,LH,90);c.fill();c.restore();
 const lad=P(f,LA,LA+4)*(1-P(f,NO-2,NO+4));if(lad<1)lupe(LX+96,LY+LH/2,1.1,1-lad);if(lad>0){c.save();c.globalAlpha*=lad;c.strokeStyle=BLAU;c.lineWidth=12;c.lineCap='round';c.beginPath();const w=f*.32;c.arc(LX+98,LY+LH/2,29,w,w+4.2-1.6*Math.sin(f*.12));c.stroke();c.restore()}
 const[t]=schrift(f);const g=Math.min(122,passt(t||'a',700));font(g);const br=c.measureText(t).width;if(t)wort(t,LX+178,LY+LH/2+g*.35,g,{mitte:0,col:TIEF,sch:0});
 const an=f>58&&(t||Math.floor(f/16)%2==0);if(an&&f<ZU+6){c.fillStyle=BLAU;rr(LX+178+br+(t?10:0),LY+36,11,LH-72,6);c.fill()}
 c.restore()}
function seite(n,x,y,w,h,z=1,fy=.5){fuell(B('mat/'+n+'.jpg'),x,y,w,h,{z,fy})}
const nah=f=>f<150?weg(f,[[56,1],[86,1.42],[106,1.42],[116,1]],weich):f<300?weg(f,[[202,1],[228,1.2],[242,1.2],[250,1]],weich):f<800?weg(f,[[676,1],[710,1.24],[734,1.24],[746,1]],weich):weg(f,[[838,1],[866,1.2],[890,1.2],[900,1]],weich);
function szene(f){grund(f);const n_=nah(f);c.save();if(n_>1){const fx=f<150?300:f<300?420:500;c.translate(540,960);c.scale(n_,n_);c.translate(-mix(540,fx,cl((n_-1)*4)),-960)}szene2(f);c.restore()}
function szene2(f){
 // Anfang: Such dich.
 const vA=f<ZU?0:1,wegA=ein(P(f,30,48));
 const dichX=540,s1=430,s2=430;font(s2);const bd=c.measureText('dich').width;
 const PX=540+bd/2+30,PY=1130-34; // Satzpunkt
 const woerter=(e1,e2,r)=>{wort('Such',540,700,s1,{col:TIEF,sch:0,dy:(1-e1)*330-r*900,al:cl(e1*3),sx:gz(f),sy:gz(f),bl:r*20+(1-cl(e1*1.4))*18});wort('dich',540-35,1130,s2,{col:TIEF,sch:0,dy:(1-e2)*330-r*900,al:cl(e2*3),sx:gz(f),sy:gz(f),bl:r*20+(1-cl(e2*1.4))*18})};
 const oben=f<K0||f>=K1-24;
 // Leiste
 const rein=fed(f,34,34);
 if(oben&&f>32&&f<ZU+18){const r=ein(P(f,ZU+2,ZU+18)),k1=f<K1?1:0;let dy=(1-rein)*1000+r*1100;if(f>=K1-24)dy=(1-fed(f,K1-24,34))*1000+r*1100;const st=nachf(f-60,.55,.16)*26+nachf(f-46,.6,.3)*0;leiste(f,dy+st)}
 // Punkt springt und wird zum Schreibstrich
 if(f<62||f>=ZU){let x=PX,y=PY,R=44,sx=1,sy=1;
  if(f<62){const boden=LY-R+(1-rein)*1000;if(f>=30){const t1=P(f,30,45),t2=P(f,45,60);if(f<45){y=mix(PY,LY-34,t1*t1);x=mix(PX,430,t1);sy=1+t1*.35;sx=1-t1*.2}else{x=mix(430,LX+184,t2);y=LY-34-Math.sin(t2*Math.PI)*250+t2*t2*110;const q=Math.exp(-(f-45)*.5);sx=1+q*.5;sy=1-q*.45}R=mix(44,20,P(f,52,61))}}
  else{const u=P(f,ZU+4,ZU+34),k=aus(u);x=mix(LX+184,PX,k);y=mix(LY+80,PY,k)-Math.sin(u*Math.PI)*300;R=mix(16,44,k);if(f<ZU+4)R=0}
  c.save();c.translate(x,y);c.scale(sx,sy);c.fillStyle=BLAU;kreis(0,0,R);c.fill();c.restore()}
 if(f<50)woerter(1,1,wegA);if(f>ZU+14)woerter(fed(f,ZU+16,28),fed(f,ZU+24,28),0);
 // Treffer: Leiste reisst auf, die Seite steht da
 S_.forEach(([w,a,o,z,n],i)=>{const letzte=i==4,auf=P(f,o,o+22),zu=letzte?0:P(f,z-16,z+2);if(auf<=0||zu>=1||letzte&&f>=K0)return;const s=schlitz(zu>0?1-zu:auf),un=(1-weich(P(f,o+4,o+24)))*34+weich(P(f,z-16,z-2))*(letzte?0:26)+(i==5?weich(P(f,WEG-8,WEG+8))*14:0);
  c.save();rr(s.x,s.y,s.w,s.h,s.r);c.clip();if(un>.6)c.filter=`blur(${un}px)`;const zo=mix(1.30,1.0,aus(P(f,o,o+46)))+P(f,o,z)*.03;c.save();c.translate(540,960);c.scale(zo,zo);seite(n,-540,-960,W,H);c.restore();c.filter='none';c.restore();
  if(auf>.4&&!zu){const e=fed(f,o+14,24),r=0;zeigerSpiel(f,n,o)}});
 if(f>=K0&&f<K1+16)rad(f);
 if(f>=WEG&&f<966){const r=ein(P(f,946,960));[['Und',WEG,870],['weg.',WEG+9,1180]].forEach(([t,a,y])=>{const e=fed(f,a,24);wort(t,540,y+(1-e)*320-r*300,Math.min(420,passt(t,900)),{al:P(f,a,a+5)*(1-r),bl:(1-P(f,a,a+8))*18+r*18,sch:.55})})}
 // Und du?
 if(f>=K1-6&&f<LA+4)huepf('Und du?',f,DU+8,540,640,270,{col:TIEF,sch:0,st:8,raus:TY+2});
 // Nichts gefunden: leere Seite
 if(f>=NO&&f<Z1+6){const auf=P(f,NO,NO+22),zu=P(f,Z1-14,Z1+4),s=schlitz(zu>0?1-zu:auf);c.save();rr(s.x,s.y,s.w,s.h,s.r);c.clip();const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#14161c');g.addColorStop(1,'#07080b');c.fillStyle=g;c.fillRect(0,0,W,H);
  // leere Trefferliste, Platzhalter laufen ins Dunkle
  for(let i=0;i<7;i++){const y=250+i*230,al=.12*(1-i/7)*P(f,NO+10+i*3,NO+24+i*3),lx=((f-NO)*16-i*60)%1500-200;c.save();c.globalAlpha=al*5*.2+al;for(const[bw,dy,h]of[[620-(i%3)*90,0,46],[840,74,26],[700+(i%2)*90,118,26]]){const q=c.createLinearGradient(lx-240,0,lx+240,0);q.addColorStop(0,'#7e879b');q.addColorStop(.5,'#dfe5f2');q.addColorStop(1,'#7e879b');c.fillStyle=q;rr(110,y+dy,bw,h,13);c.fill()}c.restore()}
  c.restore();const r=ein(P(f,Z1-16,Z1-2));if(r<1){const e1=fed(f,NO+12,26),e2=fed(f,NO+20,26);wort('Nichts',540,900,300,{dy:(1-e1)*200-r*300,al:P(f,NO+12,NO+18)*(1-r),bl:(1-P(f,NO+12,NO+22))*18+r*16,sch:.6});wort('gefunden.',540,1110,Math.min(300,passt('gefunden.',940)),{dy:(1-e2)*200-r*300,al:P(f,NO+20,NO+26)*(1-r),bl:(1-P(f,NO+20,NO+30))*18+r*16,sch:.6})}}
}
function zeigerSpiel(){}
// Karussell aus fuenf Seiten, echte Tiefe
const N5=['altbau','cafe','back','bad','haus'];
function rad(f){const e=io(P(f,K0,K0+30)),raus=ein(P(f,K1-22,K1+12)),dr=weg(f,[[K0+8,0],[K0+42,1],[K0+66,2],[K0+84,3],[K1-6,4.1]],t=>io(t))*6.283/5,g=c.createLinearGradient(0,0,0,H);
 const L=N5.map((n,i)=>{const a=i*6.283/5-dr;return[Math.cos(a),n,a,i]}).sort((a,b)=>a[0]-b[0]);
 L.forEach(([z,n,a,i])=>{const tief=(z+1)/2,k=mix(.40,.72,tief*tief),x=540+Math.sin(a)*560*mix(0,1,e)-raus*1700,y=1090+(1-tief)*-90,w0=W*k,h0=H*k;let ww=w0,hh=h0,xx=x,yy=y,r=70*k/.72;if(i==0){ww=mix(W,w0,e);hh=mix(H,h0,e);xx=mix(540,x,e);yy=mix(960,y,e);r*=e}else if(e<.25)return;
  // Drehung der Karte: Streifen mit Perspektive
  const cosA=Math.cos(a),n_=26,vis=i==0?1:P(f,K0+8+i*2,K0+20+i*2);if(vis<=0)return;c.save();c.globalAlpha=vis;const im=B('mat/'+n+'.jpg');if(!im){c.restore();return}
  const sin=Math.sin(a)*e;if(Math.abs(sin)<.04){karte(xx-ww/2,yy-hh/2,ww,hh,r,()=>fuell(im,xx-ww/2,yy-hh/2,ww,hh),{sch:.4,bl:90})}
  else{const br=ww*Math.max(.18,Math.abs(cosA)*.75+.25);c.save();c.shadowColor='rgba(20,28,60,.35)';c.shadowBlur=70;c.shadowOffsetY=36;c.fillStyle='#223';rr(xx-br/2,yy-hh*.47,br,hh*.94,r);c.fill();c.restore();for(let q=0;q<n_;q++){const u=q/n_,t=(u-.5)*2*(sin>0?1:-1),hq=hh*(1-.13*Math.abs(sin)*(t*.5+.5)-0);c.save();c.beginPath();c.rect(xx-br/2+br*u,0,br/n_+1.2,H);c.clip();rr(xx-br/2,yy-hq/2,br,hq,r);c.clip();c.drawImage(im,im.width*u,0,im.width/n_+1,im.height,xx-br/2+br*u,yy-hq/2,br/n_+1.2,hq);c.restore()}}
  c.fillStyle=`rgba(14,18,38,${(1-tief)*.5})`;if(tief<.98){rr(xx-ww/2,yy-hh/2,ww,hh,r)}c.restore()});
 const s=cl(raus*1.5);const t='Gefunden.';wort(t,540,335,Math.min(250,passt(t,960)),{col:TIEF,sch:0,dy:(1-fed(f,K0+22,28))*-260-raus*400,al:P(f,K0+22,K0+28)*(1-raus)})}

const gz=f=>1;
