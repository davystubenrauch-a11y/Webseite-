const W=1080,H=1920,ENDE=1130;
const vorab=[['hand','hand.png']];
// 0 altes Cafe, 170 dunkel, 226 Aufprall Verwandlung, 420 Schlagfolge, 640 Handy im leeren Raum, 800 Tauchgang, 900 Satz, 985 Schluss
const PAAR=[['x-kv.jpg','x-kn.jpg',430,452,500],['x-lv.jpg','x-ln.jpg',500,518,560],['x-b2v.jpg','x-b2n.jpg',560,575,612],['haus-vorher.jpg','haus-nachher.jpg',612,625,668]];
function szene(f){f=((f%ENDE)+ENDE)%ENDE;c.fillStyle=TI;c.fillRect(0,0,W,H);
 if(f<178){const fl=[60,63,118,121,125,150].reduce((s,a,i)=>f>=a&&f<a+2.5?.45:s,0);film('ca',1,303,{z:1.02+f*.0009,rot:Math.sin(f*.03)*.004});schw(.12+fl);schatten(.55,.35);if(f>=164)schw(P(f,164,172));
  leise('Stell dir vor,',f,14,150,380,140);leise('das wird schön.',f,52,150,540,140)}
 leise('Schwer, oder?',f,180,218,960,150);
 if(f>=226&&f<430){const u=P(f,232,356),n=mix(1,303,u<.5?2*u*u*.9+u*.1:1-Math.pow(-2*u+2,2)/2);mitkam(f,[226,356],()=>film('ca',n,303,{z:mix(1.5,1.02,aus(P(f,226,300)))+io(P(f,372,430))*.25}),{k:.12,r:16});vign(.35);blitz(f,226,.8,16);blitz(f,356,.45,16,'255,244,226');leck(f,300,120,'255,214,170',.7);schatten(.5,0);leise('Dann zeig es.',f,248,408,330,150)}
 if(f>=430&&f<668){// alt - Schlag - neu, jedes Mal schneller
  const i=PAAR.findIndex(p=>f<p[4]),[v,n,a,b,z_]=PAAR[i],neu=f>=b,e=aus(P(f,b,b+18));mitkam(f,[b],()=>{film(neu?n:v,1,1,{z:neu?mix(1.22,1.03,e)+(f-b)*.0006:1.08+(f-a)*.004,fil:neu?'':'saturate(.6) brightness(.82)',rot:neu?0:Math.sin(f*.4)*.002})},{k:.09,r:22});blitz(f,b,1,15,'255,248,236');if(neu)leck(f,b,46,'255,220,180',.35);vign(.3);if(!neu&&f<a+4)schw(.4)}
 if(f>=668&&f<980){// das Handy als Fenster: gleicher Raum, im Schirm schon fertig
  const an=aus(P(f,672,742)),t=P(f,820,872),e=io(t),bz=1.08+(f-668)*.0002;const zi=(im,x,y,w,h,z)=>film(im,1,1,{x,y,w,h,z});
  zi('x-wv.jpg',0,0,W,H,bz);schw(.16);
  // Schirm liegt genau vor dem Raum
  const s=mix(.92,2.0,ein(t)),hx=540+Math.sin(f*.035)*26*(1-e),hy=mix(2700,1080,an)+Math.cos(f*.03)*14*(1-e)-e*110,rot=(mix(.16,.0,an)+Math.sin(f*.027)*.012)*(1-e);
  c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=80;c.shadowOffsetY=40;hand(hx,hy,s,rot,(w,h)=>{const k=624/690*s;// Bildschirm -> Leinwand umrechnen
   c.save();c.translate(w/2,h/2);c.scale(1/k,1/(1378/1524*s));c.rotate(-rot);c.translate(-hx,-hy);zi(f<764?'x-wv.jpg':'x-wn.jpg',0,0,W,H,bz);const g=P(f,764,784);if(g>0&&g<1){c.fillStyle=`rgba(255,250,240,${1-g})`;c.fillRect(-900,-900,3000,4000)}c.restore();status(w,h,'#fff');const bt=1+.2*Math.exp(-Math.max(0,f-764)/6)*(f>=764?-1:0);c.save();c.translate(w/2,h-120);c.strokeStyle='#fff';c.lineWidth=7;kreis(0,0,58);c.stroke();c.fillStyle='#fff';kreis(0,0,46*bt);c.fill();c.restore();tipp(w/2,h-120,f,764,44)});c.restore();
  if(f>=858){c.save();c.globalAlpha=P(f,858,874);zi('x-wn.jpg',0,0,W,H,bz+io(P(f,858,980))*.06);c.restore();schatten(.7,.3,.12);leck(f,866,110,'255,224,190',.6)}
  schatten(.45*(1-P(f,850,870)),0);leise('Heute.',f,684,752,250,124);leise('Und bald.',f,772,824,250,150);
  leise('Erst sehen.',f,872,966,360,170);leise('Dann bauen.',f,900,966,560,170);if(f<678)blitz(f,668,.6,10)}
 ende(f,974,ENDE,'Renderings');}
