const W=1080,H=1920,ENDE=1090;
const vorab=[];
// Handy-Feed: Foto kommt, wird weggewischt. 180 still. 246 Aufprall
const POST=[['g1.jpg','Heute frisch: Vanille'],['g5.jpg','Torte mit Herz'],['g8.jpg','Unsere Muffins'],['g6.jpg','Macarons'],['g12.jpg','Kekse zum Verschenken']];
const WER=['Deine Konditorei','Backliebe','Kleine Küche','Süße Stube','Kekswerk'];
const ZUG=[[78,1],[104,2],[126,3],[144,4]];
const pos=f=>ZUG.reduce((s,[a])=>s+aus(P(f,a,a+16)),0);
function feed(w,h,f){c.fillStyle='#fff';c.fillRect(0,0,w,h);const p=pos(f),ph=1040;for(let i=0;i<POST.length;i++){const y=250+(i-p)*ph;if(y>h||y<-ph)continue;const[b,t]=POST[i];c.save();kreis(66,y+50,34);c.clip();film(b,1,1,{x:32,y:y+16,w:68,h:68});c.restore();sz_(WER[i],116,y+62,33,'#111');for(const q of[-13,0,13]){c.fillStyle='#111';kreis(w-52+q,y+50,3.6);c.fill()}film(b,1,1,{x:0,y:y+100,w,h:740});
   c.strokeStyle='#111';c.lineWidth=4.5;c.lineJoin=c.lineCap='round';const yy=y+894;c.beginPath();c.moveTo(58,yy+26);c.bezierCurveTo(12,yy-4,28,yy-36,46,yy-30);c.quadraticCurveTo(55,yy-28,58,yy-17);c.quadraticCurveTo(61,yy-28,70,yy-30);c.bezierCurveTo(88,yy-36,104,yy-4,58,yy+26);c.stroke();c.beginPath();c.arc(142,yy-4,25,Math.PI*.72,Math.PI*2.62);c.lineTo(117,yy+24);c.closePath();c.stroke();sz_(t,34,y+962,32,'#222')}
  c.fillStyle='rgba(255,255,255,.96)';c.fillRect(0,0,w,212);sz_('Beiträge',w/2,178,42,'#111',1);c.fillStyle='rgba(0,0,0,.1)';c.fillRect(0,211,w,1.5)}
const SC=[['k1x',240,246,430,u=>mix(6,206,Math.pow(P(u,0,176),.86)),{}],['k2x',240,430,506,u=>40+u*1.9,{}],['k3x',240,506,580,u=>30+u*2.1,{}],['k4x',240,580,664,u=>20+u*1.8,{}]];
function szene(f){f=((f%ENDE)+ENDE)%ENDE;c.fillStyle=TI;c.fillRect(0,0,W,H);
 if(f<190){// Wischen, weiter, weiter
  c.fillStyle='#ece9e6';c.fillRect(0,0,W,H);film('g6.jpg',1,1,{z:1.5,fil:'blur(40px) brightness(1.06) saturate(.7)'});const o={x:540,y:mix(1230,1180,weich(P(f,0,150))),h:mix(1700,1560,aus(P(f,0,70))),ry:mix(-.22,.12,weich(P(f,0,170))),rx:-.05+ZUG.reduce((s,[a])=>s+(f>a?.05*Math.exp(-(f-a)/9)*Math.sin((f-a)*.5):0),0),rz:.03,mal:(w,h)=>{feed(w,h,f);ZUG.forEach(([a])=>{const u=P(f,a-6,a+12);if(u>0&&u<1){c.globalAlpha=Math.sin(u*Math.PI);c.fillStyle='rgba(30,30,34,.34)';kreis(w*.62,mix(1080,620,aus(u)),50);c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=4;c.stroke();c.globalAlpha=1}})},st:'#111'};iph([o],.4);
  leise('Schönes Foto.',f,14,70,250,140,{col:'#111',sch:0});leise('Weiter gewischt.',f,84,158,250,128,{col:'#111',sch:0});schw(P(f,172,184),'10,11,13')}
 leise('Und jetzt mit Bewegung.',f,190,232,960,92);
 if(f>=246&&f<664){let i=SC.findIndex(s=>f<s[3]);const[o,m,a,b,n,p]=SC[i],u=f-a,e=aus(P(f,a,a+22));if(i&&f<a+14){const q=SC[i-1];film(q[0],q[4](f-q[2]),q[1],{z:1.1})}
  mitkam(f,[246],()=>{c.save();if(i==1)c.translate((1-e)*1120,0);if(i==2)c.translate(0,(1-e)*1960);if(i==3){c.beginPath();c.arc(540,1100,mix(0,1500,e),0,7);c.clip()}const r=ein(P(f,b-9,b));film(o,n(u),m,{z:(i?mix(1.45,1.08,e):mix(1.75,1.0,aus(P(f,a,a+34)))+io(P(f,a+90,b))*.5)*(1+r*.8),fy:i?.5:.35,rot:i?(1-e)*.09*(i%2?1:-1):0});schatten(.12,.5);c.restore()},{k:.2,r:26});
  blitz(f,246,.9,16);leck(f,250,110,'255,170,180',.45);if(i)blitz(f,a,.3,8);
  knall('Da bleibt',f,338,418,1470,200);knall('man hängen.',f,352,418,1660,180,{w:900})}
 if(f>=652&&f<944){// drei Fotos nebeneinander werden nacheinander zum Film, dann ins Handy
  const v=weich(P(f,652,668));c.save();c.globalAlpha=v;c.fillStyle='#14070b';c.fillRect(0,0,W,H);film('k4x',200,240,{z:1.4,fil:'blur(30px) brightness(.42) saturate(1.2)'});
  const K=[['k2x',90,696],['k1x',150,716],['k3x',60,736]];const zu=io(P(f,800,846));
  if(zu<1)K.forEach(([o,n0,s],i)=>{const e=fed(f,660+i*5,30),an=f>=s,pu=an?1+.10*Math.exp(-(f-s)/8):1;c.save();c.translate(540+(i-1)*mix(0,352,cl(e,0,1.1))*(1+zu*1.6),1080+Math.abs(i-1)*30);c.rotate((i-1)*.045*e);const k=pu*(i==1?1+zu*.6:1);c.scale(k,k);c.globalAlpha=v*(i==1?1-zu:1-zu);karte(-165,-300,330,600,34,()=>{film(o,an?n0+(f-s)*1.5:n0,240,{x:-165,y:-300,w:330,h:600,z:an?1.12:1.04,fil:an?'':'saturate(.25) brightness(.8)'})},{sch:.5,bl:60});if(!an){c.strokeStyle='#fff';c.lineWidth=10;rr(-160,-295,320,590,30);c.stroke()}else if(f<s+12){c.fillStyle=`rgba(255,255,255,${.8*(1-(f-s)/12)})`;rr(-165,-300,330,600,34);c.fill()}c.restore()});
  if(f>=800){const e=aus(P(f,800,850)),im=clip('k2x',120,240);c.globalAlpha=P(f,800,814);iph([{x:540,y:mix(1500,1330,e),h:mix(1050,1560,e),ry:mix(.5,-.2,weich(P(f,800,940))),rx:-.05,rz:mix(.1,-.03,e),mal:(w,h)=>{film('k1x',60+(f-800)*1.2,240,{w,h,z:1.05,fy:.4});reel(w,h,f,'deine.konditorei','Heute frisch aus der Backstube',im,872)}}],.6)}
  c.restore();leise('Aus deinen Fotos',f,664,926,250,118);leise('wird ein Film.',f,690,926,390,118)}
 ende(f,934,ENDE,'Werbevideos');}
