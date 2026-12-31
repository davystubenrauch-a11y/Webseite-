const W=1080,H=1920,ENDE=1130;
const vorab=[['hw','hotelweb.png']];
// Liste 0, Satz 150, Aufprall 236, Woerter bis 640, Handy 700, Schluss 990
const LI=[['Zimmer',14],['Pool',34],['Spa',54],['Bar',74]];
const SZ=[// bild, max, start, ende, wort, fahrt
 ['p2',240,236,330,'Zimmer',f=>20+f*1.1,{fx:.55}],['p5',240,330,412,'Pool',f=>10+f*1.3,{}],['p7',240,412,484,'Spa',f=>10+f*1.4,{fx:.35}],['hn7.jpg',1,484,556,'Bar',f=>1,{fy:.5}]];
function liste(f){c.fillStyle='#fbfbfa';c.fillRect(0,0,W,H);sz_('Unser Hotel bietet:',110,470,64,'#9a9a9a',0,P(f,0,8));LI.forEach(([t,a],i)=>{if(f<a)return;const e=aus(P(f,a,a+10));c.fillStyle='#2b2b2b';kreis(128,640+i*190,11);c.fill();sz_(t,176,676+i*190,120,'#2b2b2b',0,e)})}
// Szene mit wechselndem Einstieg: Zoom, Schwenk, Drehung
function sz(f,i){const[o,m,a,b,t,n,p]=SZ[i],u=f-a,e=aus(P(f,a,a+26)),r=ein(P(f,b-9,b));const art=i%3;c.save();c.translate(540,960);if(art==0){const s=mix(1.7,1,e)*(1+r*.9);c.scale(s,s)}else if(art==1){c.translate(0,(1-e)*1960-r*600)}else{c.translate((1-e)*1120,0);c.rotate((1-e)*.12+r*-.1);const s=1.04+r*.8;c.scale(s,s)}c.translate(-540,-960);film(o,n(u),m,{z:1.16-u*.0012,...p});schatten(.3,.55);c.restore();blitz(f,a,.55,10);
 // Wort gross in Kursiv, Buchstaben steigen aus der Kante
 FAM='K';const s=Math.min(430,passt(t,940));font(s);let x=540-c.measureText(t).width/2;c.save();c.beginPath();c.rect(0,960-s*.75,W,s*1.45);c.clip();[...t].forEach((z,k)=>{const q=aus(P(f,a+4+k*2,a+30+k*2)),w=c.measureText(z).width;wort(z,x+w/2,960+s*.3+(1-q)*s*1.1-r*s*1.2,s,{col:'#fff',sch:.35,rot:(1-q)*.12});FAM='K';font(s);x+=w});c.restore();FAM='G'}
// Hotel-Website mit Film im Kopf, 690 breit
function web(w,h,f,sy){c.fillStyle='#faf7f1';c.fillRect(0,0,w,h);c.save();c.translate(0,-sy);const k=w/1200,kh=884*k+96;film('p1',30+(f-690)*.8,240,{w,h:kh,x:0,y:0,z:1.2,fy:.62});c.drawImage(IMG.hw,0,96,w,IMG.hw.height*k);c.restore();if(sy>300){c.fillStyle='rgba(250,247,241,.94)';c.fillRect(0,0,w,104)}}
// Der Film laeuft im Handy: Reel, Schnitt alle 44 Bilder
const RE=[['na',30],['p5',40],['p8',30],['p7',60],['p2',50],['na',120]];
function reelh(w,h,f){const i=Math.min(RE.length-1,Math.max(0,Math.floor((f-680)/48))),u=f-680-i*48,[o,n]=RE[i];film(o,n+u*1.3,240,{w,h,z:mix(1.3,1.06,aus(P(u,0,26)))+(i==5?u*.0006:0),fx:o=='p7'?.35:.5});const g=i?1-P(u,0,8):0;if(g>0){c.fillStyle=`rgba(255,250,240,${g*.6})`;c.fillRect(0,0,w,h)}reel(w,h,f,'dein.hotel','Ein Abend bei uns',clip('p8',40,240),858)}
function szene(f){f=((f%ENDE)+ENDE)%ENDE;c.fillStyle=TI;c.fillRect(0,0,W,H);
 if(f<160){const z=1+f*.0004;c.save();c.translate(540,960);c.scale(z,z);c.translate(-540,-960);liste(f);c.restore();schw(P(f,146,160))}
 leise('So liest sich dein Hotel.',f,104,150,1500,96,{col:'#111',sch:0});
 leise('Und so fühlt es sich an.',f,170,218,960,92);
 if(f>=236&&f<556){let i=SZ.findIndex(s=>f<s[3]);if(i>0&&f<SZ[i][2]+14){const[o,m,a,b,,n,p]=SZ[i-1];film(o,n(f-a),m,{z:1.16,...p});schatten(.3,.5)}mitkam(f,[236],()=>sz(f,i),{k:.1,r:20});if(i==0)leck(f,240,80)}
 if(f>=556&&f<700){// Hoehepunkt: Nacht, Kamera steigt, Zeitlupe
  const u=f-556;mitkam(f,[556],()=>film('na',20+u*.9,240,{z:mix(1.5,1.02,aus(P(f,556,700)))}),{k:.22,r:24});schatten(.5,.35);blitz(f,556,1,20);leck(f,590,100,'255,200,150',.5);
  knall('Da will ich hin.',f,590,676,560,168)}
 if(f>=664&&f<994){// der Film steckt in der eigenen Website, Handy im Raum
  const u=weich(P(f,664,700)),sy=io(P(f,790,900))*640;c.save();c.globalAlpha=u;film('p8',20+(f-664)*.7,240,{z:1.15,fil:'blur(14px) brightness(.55)'});c.restore();
  const e=aus(P(f,664,730)),o={x:540+Math.sin(f*.02)*8,y:mix(1900,1230,e),h:mix(2300,1560,e),ry:mix(.7,-.24,weich(P(f,664,900))),rx:-.06,rz:mix(-.16,.05,weich(P(f,664,960))),mal:(w,h)=>reelh(w,h,f)};c.save();c.globalAlpha=P(f,664,674);iph([o],.6);c.restore();
  leise('Dein Haus als Film.',f,722,956,270,118)}
 ende(f,978,ENDE,'Werbevideos');}
