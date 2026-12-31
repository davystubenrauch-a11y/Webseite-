const W=1080,H=1920,ENDE=1140;
const vorab=[['bl','site-blume.jpg'],['ts','site-ton.jpg'],['pl','platte.webp']];
// 0 Haende, 150 Strasse dunkel, 262 Stille, 300 Licht: Website / Film / Rendering / Platte je 110, 760 alle Handys, 890 Satz, 985 Schluss
const SCH=[[0,'t9x',10],[58,'k3x',60],[104,'t5x',90]];
const dun=(a)=>{c.fillStyle=TI;c.fillRect(0,0,W,H)};
function tonseite(w,h,f,a){const k=w/1080;c.fillStyle='#c9b8a3';c.fillRect(0,0,w,h);const y=-io(P(f,a+40,a+90))*0;c.drawImage(IMG.ts,0,y,w,2246*k);c.save();c.beginPath();const x0=60*k,x1=1020*k,y0=622*k,y1=1840*k,r=(x1-x0)/2;c.moveTo(x0,y1);c.lineTo(x0,y0+r);c.arc(x0+r,y0+r,r,Math.PI,0);c.lineTo(x1,y1);c.closePath();c.clip();film('t9x',60+(f-a)*1.2,240,{x:x0,y:y0,w:x1-x0,h:y1-y0,z:1.1});c.restore()}
const reelk=(w,h,f,a)=>{film('k1x',40+(f-a)*1.5,240,{w,h,z:1.05,fy:.4});reel(w,h,f,'deine.konditorei','Heute frisch aus der Backstube',clip('k2x',120,240),a+60)};
const rau=(w,h,f,a)=>{const n=f>=a+38;film(n?'cafeneu.jpg':'cafealt.jpg',1,1,{w,h,z:1.04+(n?.1*Math.exp(-(f-a-38)/8):0)});const g=P(f,a+38,a+54);if(g>0&&g<1){c.fillStyle=`rgba(255,250,240,${1-g})`;c.fillRect(0,0,w,h)}};
function bew(w,h,f,a){c.fillStyle='#fff';c.fillRect(0,0,w,h);film('l5',20,80,{w,h:560,z:1});sz_('Wie war’s bei uns?',w/2,740,62,'#111',1);for(let i=0;i<5;i++){const b=a+20+i*8,e=fed(f,b,22);c.fillStyle='#e4e5e8';stern(95+i*125,880,54);c.fill();if(f>=b){c.save();c.translate(95+i*125,880);c.scale(cl(e,0,1.3),cl(e,0,1.3));c.fillStyle='#111';stern(0,0,54);c.fill();c.restore()}}const q=aus(P(f,a+66,a+84));c.globalAlpha=q;c.fillStyle='#111';rr(45,1010+(1-q)*50,w-90,130,65);c.fill();sz_('Danke!',w/2,1092+(1-q)*50,50,'#fff',1);c.globalAlpha=1}
const VIER=[[tonseite,'Website',318,428,'#111','t9x'],[reelk,'Film',428,530,'#fff','k2x'],[rau,'Rendering',530,634,'#fff','ca'],[bew,'Bewertungen',634,752,'#111','l5']];
function szene(f){f=((f%ENDE)+ENDE)%ENDE;dun();
 if(f<150){const i=f<58?0:f<104?1:2,[a,o,n]=SCH[i],e=aus(P(f,a,a+20));mitkam(f,i?[a]:[],()=>film(o,n+(f-a)*1.1,240,{z:mix(i?1.3:1.12,1.04,e)+(f-a)*.0006,fil:'brightness(.8) contrast(1.08)'}),{k:.05,r:9});schatten(.25,.6);vign(.45);if(f<16)schw(1-f/16);leise('Du kannst was.',f,16,138,1420,150)}
 if(f>=150&&f<268){const u=P(f,150,268);mitkam(f,[150],()=>film('l126',1+(f-150)*.9,192,{z:1.05+u*.12,fx:.35,fil:'brightness(1.05) saturate(.4)'}),{k:.05,r:8});schatten(.45,.5,.08);leise('Und wer sieht es?',f,164,252,960,124);schw(P(f,254,266))}
 if(f>=300&&f<764){let i=VIER.findIndex(v=>f<v[3]);if(i<0)i=3;const zeig=(j)=>{const[m,t,a,b,st,bg]=VIER[j],u=f-a,L=j%2?1:-1,e=aus(P(f,a-18,a+16)),r=j==3?0:ein(P(f,b-12,b+4));const x=(1-e)*1250*L*(j?1:0)-r*1250*-L;c.save();
   if(j==0&&f<346){c.beginPath();c.arc(540,1000,aus(P(f,300,340))*1400,0,7);c.clip()}else if(j&&e<1){c.beginPath();const q=e*1.02;L>0?c.rect(W*(1-q),0,W,H):c.rect(0,0,W*q,H);c.clip()}
   film(bg,40+u*.8,bg=='ca'?303:bg=='l5'?80:240,{z:1.35-e*.15,fil:'blur(26px) brightness(.5) saturate(1.15)'});c.restore();
   iph([{x:540+x,y:1270+(1-e)*(j?0:900),h:1560*(1+stoss(f,[a],.05)),ry:L*-mix(.75,-.2,weich(P(f,a-18,b)))+r*.6*L,rx:-.05,rz:L*mix(.12,-.03,e),mal:(w,h)=>m(w,h,f,a),st}],.6);
   knall(t,f,a+4,Math.min(b-12,j==3?738:b-12),310,210,{w:920})};
  zeig(i);if(i<3&&f>=VIER[i][3]-18)zeig(i+1);blitz(f,300,.85,18)}
 if(f>=746&&f<985){// alle auf einmal: Kamera faehrt zurueck, Handys fallen in Reihe
  const v=P(f,746,758);c.save();c.globalAlpha=v;film('t9x',60+(f-746)*.6,240,{z:1.5,fil:'blur(40px) brightness(.34)'});c.restore();const zu=aus(P(f,746,800)),zz=ein(P(f,968,985));
  const o=VIER.map((q,j)=>{const e=fed(f,746+j*6,36),X=[-1,1,-1,1][j],Y=[-1,-1,1,1][j];return{x:540+X*mix(900,270,cl(e,0,1.06)),y:900+Y*mix(1300,500,cl(e,0,1.06))+Math.sin(f*.03+j)*12+(X>0?70:-30),h:mix(1500,930,zu)*(1+zz*.8),ry:X*-.24+Math.sin(f*.02+j)*.05,rx:.04*Y,rz:X*.03,mal:(w,h)=>q[0](w,h,[380+(f-746)*.35,470+(f-746)*.5,600,740][j],q[2]),st:q[4]}});c.save();c.globalAlpha=v;iph(o,.6);c.restore();
  if(f>=828){schw(.5*P(f,828,840));knall('Jetzt sieht',f,832,962,800,230,{w:940,sch:.7});knall('man dich.',f,846,962,1040,230,{w:940,sch:.7})}}
 ende(f,974,ENDE,'Websites, Filme, Renderings, NFC');}
