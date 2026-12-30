const W=1080,H=1920,ENDE=1060;
const vorab=[['logo','logo.svg']];
const HE='#f6f5f2',DU='#0b0c0f',BL='#1d4bff';
const T={liest:34,alle:84,schau:112,tauch:150,wl:182,flack:334,pass:398,blitz:442,frage:458,antw:522,nicht:596,ges:650,also:712,zeig:742,was:786,iris:818,zu:930,ende:980};
// Woerter mit Aufnahmen: [Wort, ab, Clip, Bilder, Tempo, Start, Art]
const WL=[['Räume.',182,'wo',363,3.0,190,0],['Häuser.',214,'haus',0,1,0,1],['Kaffee.',246,'mi',370,1.5,20,0],['Gäste.',276,'ga',128,1.3,10,1],['Details.',306,'mz',312,1.6,40,0]];
const TEXT=('Herzlich willkommen auf unserer Internetseite. Wir freuen uns sehr, dass Sie zu uns gefunden haben. Auf den folgenden Seiten möchten wir Ihnen gerne unser Unternehmen, unsere Leistungen und unsere Philosophie näher vorstellen. Seit vielen Jahren stehen wir für Qualität und Zuverlässigkeit. Sollten Sie Fragen haben, zögern Sie bitte nicht, uns zu kontaktieren. Unser freundliches Team steht Ihnen jederzeit gerne zur Verfügung. Bitte beachten Sie auch unsere weiteren Hinweise auf den Unterseiten. ').repeat(9);
let ZL=null;function zeilen(){if(ZL)return ZL;font(50);ZL=[];let z='';for(const w of TEXT.split(' ')){if(c.measureText(z+' '+w).width>980){ZL.push(z);z=w}else z=z?z+' '+w:w}return ZL}
function aufnahme(o,n,x,y,w,h,z=1){if(o=='haus'){const t=weich(cl(n/26))*2;fuell(B('mat/h-tag.jpg'),x,y,w,h,{z,fy:.4});for(const[k,q]of[['abend',cl(t)],['nacht',cl(t-1)]])if(q>0){c.save();c.globalAlpha*=q;fuell(B('mat/h-'+k+'.jpg'),x,y,w,h,{z,fy:.4});c.restore()}}else fuell(B('mat/'+o+'/'+z3(Math.round(n))+'.jpg'),x,y,w,h,{z})}
const LAY=new OffscreenCanvas(W,H);function ebene(mal,maske){const alt=c,q=LAY.getContext('2d');q.reset();q.imageSmoothingQuality='high';c=q;FAM='G';mal();q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-in';const M_=ebene.m||(ebene.m=new OffscreenCanvas(W,H)),p=M_.getContext('2d');p.reset();c=p;maske();q.drawImage(M_,0,0);c=alt;c.drawImage(LAY,0,0)}
function flaeche(col){c.fillStyle=col;c.fillRect(0,0,W,H)}
// Hintergrund klappt um: neue Farbe schiebt sich mit runder Kante herein
// helle Welt: Text stroemt. Dunkle Welt: Bilder stroemen.
const BW=['cafeneu.jpg','h-tag.jpg','bad-nachher.jpg','wohn.jpg','ga/030.jpg','h-nacht.jpg','mi/200.jpg','gb/020.jpg','l33/030.jpg','r-wohnung.jpg'];
function strom(f,neu){if(neu==HE){const zs=zeilen();c.save();c.translate(540,960);c.rotate(-.09+.03*Math.sin(f*.01));c.scale(1.25,1.25);for(let i=-16;i<17;i++){const x=(i%2?1:-1)*(f*4.2)%600;wort(zs[(i+20)%30]+' '+zs[(i+9+20)%30],x-1000,i*74,56,{mitte:0,col:'rgba(12,13,16,.13)',sch:0})}c.restore()}
 else kwand({v:f*5.2,rot:-.2+.04*Math.sin(f*.012),z:1.1,al:f<T.wl+4?.17:.38,tile:(q,j)=>dreh2(daum('mat/'+BW[((q+9)*7+j*3)%10]),null,0)})}
function klapp(f,a,neu,seite){const u=aus(P(f,a-3,a+13));if(u<=0)return;c.save();c.fillStyle=neu;if(seite==0){c.beginPath();c.ellipse(540,H+300,1500*u+1,2500*u+1,0,0,7);c.fill()}else if(seite==1)c.fillRect(0,0,W*u,H);else if(seite==2){c.beginPath();c.ellipse(540,-300,1500*u+1,2500*u+1,0,0,7);c.fill()}else c.fillRect(W*(1-u),0,W*u,H);if(a!=T.liest){c.beginPath();if(seite==0)c.ellipse(540,H+300,1500*u+1,2500*u+1,0,0,7);else if(seite==1)c.rect(0,0,W*u,H);else if(seite==2)c.ellipse(540,-300,1500*u+1,2500*u+1,0,0,7);else c.rect(W*(1-u),0,W*u,H);c.clip();strom(f,neu)}c.restore()}
function gr(t,f,a,b,y,s,col,o={}){if(f<a||f>b+12)return;const e=fed(f,a,22),r=ein(P(f,b,b+11));wort(t,540,y+(1-e)*(o.dy||300)-r*300,Math.min(s,passt(t,o.w||990)),{col,sch:0,al:P(f,a,a+4)*(1-r),bl:(1-P(f,a,a+8))*18+r*18,sx:mix(o.sx||1,1,cl(e,0,1.1)),...o})}
let szene=function(f){
 flaeche(HE);
 if(f<T.alle+14){// Textwand, die niemand liest
  if(f>=T.liest-3)klapp(f,T.liest,DU,0);
  const zs=zeilen(),fall=f-T.liest-10,hell=f>=T.liest+5;c.save();zs.slice(0,40).forEach((z,i)=>{const y0=((i*74-f*3.2-60)%2960+2960)%2960-200,d=Math.max(0,fall-(1-y0/1920)*14-rnd(i)*6),y=y0+d*d*1.5,w=(rnd(i+50)-.5)*d*.02;if(y>2100||y0>2000)return;c.save();c.translate(540,y);c.rotate(w);const al=(1-P(f,T.alle-8,T.alle));wort(z,-490,0,50,{mitte:0,col:hell?'rgba(246,245,242,.34)':'rgba(12,13,16,.26)',sch:0,al});c.restore()});c.restore();
  gr('Keiner',f,-30,T.liest-4,1070,340,DU);gr('liest.',f,T.liest+2,T.alle-8,1070,440,HE)}
 if(f>=T.alle-3&&f<T.wl+2){flaeche(f<T.alle+14?'transparent':HE);klapp(f,T.alle,HE,2);
  gr('Alle',f,T.alle+2,T.schau-6,1090,460,DU);
  if(f>=T.schau-3)klapp(f,T.schau,DU,1);
  if(f>=T.schau){// Buchstaben werden Fenster, Kamera taucht hinein
   const e=fed(f,T.schau+2,24),z=Math.exp(ein(P(f,T.tauch-16,T.wl))*Math.log(34)),s=passt('schauen.',1010),px=700,py=965;
   ebene(()=>{c.filter='brightness(1.45)';aufnahme('wo',mix(150,190,P(f,T.schau,T.wl)),0,0,W,H,1+.08*(1-P(f,T.schau,T.wl)));c.filter='none'},()=>{c.translate(px*0+540,960);c.scale(z,z);c.translate(-mix(540,622,P(f,T.tauch-16,T.tauch)),-mix(960,985,P(f,T.tauch-16,T.tauch)));wort('schauen.',540,1050+(1-e)*330,s,{col:'#fff',sch:0,al:P(f,T.schau+2,T.schau+6)})})}}
 // Woerter als Fenster
 WL.forEach(([t,a,o,n,v,st,art],i)=>{const b=i<4?WL[i+1][1]:T.flack;if(f<a-(i?3:0)||f>=b+13&&i<4||f>=T.flack)return;const k=f-a,num=o=='haus'?k:cl(st+Math.max(0,k)*v,1,n),grund_=i==4?HE:DU;
  const u=i?aus(P(f,a-3,a+12)):1;if(u<=0)return;c.save();c.beginPath();if(i%2)c.rect(0,H*(1-u),W,H*u);else c.rect(0,0,W*u,H);c.clip();
  if(art){aufnahme(o,num,0,0,W,H,1.12-.10*P(f,a,b));const e=fed(f,a+2,20);wort(t,540,1080+(1-e)*300,passt(t,1000),{sch:.5,bl:(1-P(f,a+2,a+9))*16})}
  else{flaeche(i==0?DU:grund_);const s=passt(t,1180),rz=s*.86,e=i?aus(P(f,a,a+18)):1;ebene(()=>{if(i==0)c.filter=`brightness(${mix(1.45,1.3,P(f,a,b))})`;aufnahme(o,num,0,0,W,H,1.10-.08*P(f,a,b));c.filter='none'},()=>{for(let r=-1;r<8;r++){const m=(r-3)*rz,off=(r%2?1:-1)*(260*(1-e)+k*3.4);for(let q=-1;q<=1;q++)wort(t,540+off+q*(1180+60),1010+m,s,{col:'#fff',sch:0})}});
   if(i==0){const d=1-aus(P(f,a,a+12));if(d>0){c.globalAlpha=d;c.filter='brightness(1.45)';aufnahme(o,num,0,0,W,H,1.1);c.filter='none';c.globalAlpha=1}}}
  c.restore()});
 // Schnelle Blicke
 if(f>=T.flack&&f<T.pass+16){const L=[['ca',290],['l33',30],['bad'],['l202',30],['haus',26],['gb',30],['mi',200],['cafeneu']],i=Math.min(7,Math.floor((f-T.flack)/8)),[o,n]=L[i],z=1.22-.15*((f-T.flack)%8)/8,g=1-ein(P(f,T.also-4,T.also+12))*.0;c.save();c.translate(540,960);c.scale(g,g);c.translate(-540,-960);if(n)aufnahme(o,n+(f-T.flack)%8,0,0,W,H,z);else fuell(B('mat/'+(o=='bad'?'bad-nachher':o)+'.jpg'),0,0,W,H,{z});c.restore()}
 if(f>=T.pass-3&&f<T.also+16)probe(f);
 if(f>=T.also-3&&f<T.iris+50){klapp(f,T.also,HE,0);gr('Also',f,T.also+2,T.zeig-6,1090,430,DU);if(f>=T.zeig-3)klapp(f,T.zeig,DU,3);
  if(f>=T.zeig+2)zeigwas(f)}
 if(f>=T.iris)iris(f);
}
// Probe am Zuschauer: kurz zeigen, fragen, aufloesen
function probe(f){klapp(f,T.pass,HE,0);gr('Pass',f,T.pass+2,T.blitz-10,900,420,DU);gr('auf.',f,T.pass+10,T.blitz-8,1290,420,DU);
 if(f>=T.blitz&&f<T.frage+16)aufnahme('fa',210+f-T.blitz,0,0,W,H,1.10-.05*P(f,T.blitz,T.frage));
 if(f>=T.frage-3)klapp(f,T.frage,DU,1);
 gr('Was',f,T.frage+4,T.antw-4,900,430,HE);gr('war das?',f,T.frage+13,T.antw-2,1250,330,HE);
 if(f>=T.antw){const u=io(P(f,T.antw,T.antw+24));c.save();kreis(540,1080,1260*u);c.clip();aufnahme('fa',cl(212+(f-T.antw)*.9,1,300),0,0,W,H,1.16-.10*P(f,T.antw,T.nicht));c.restore();gr('Croissant.',f,T.antw+12,T.nicht-6,1500,300,'#fff',{sch:.6})}
 if(f>=T.nicht-3)klapp(f,T.nicht,HE,3);
 gr('Nicht',f,T.nicht+3,T.ges-6,900,400,DU);gr('gelesen.',f,T.nicht+11,T.ges-4,1230,340,DU);
 if(f>=T.ges-3){const k=f-T.ges,u=aus(P(f,T.ges-3,T.ges+12));c.save();c.beginPath();c.rect(0,H*(1-u),W,H*u);c.clip();flaeche(DU);const s=passt('Gesehen.',1180),rz=s*1.02,e=aus(P(f,T.ges,T.ges+18));ebene(()=>{c.filter='brightness(1.2)';aufnahme('fa',cl(230+k*.6,1,300),0,0,W,H,1.06);c.filter='none'},()=>{for(let r=-1;r<8;r++){const off=(r%2?1:-1)*(260*(1-e)+k*3.4);for(let q=-1;q<=1;q++)wort('Gesehen.',540+off+q*1240,1010+(r-3)*rz,s,{col:'#fff',sch:0})}});c.restore()}}
// zeig was. : der i-Punkt springt ab und wird zur Blende
function punktI(s,y){font(s);const w=c.measureText('zeig').width,v=c.measureText('ze').width,i=c.measureText('i').width;return[540-w/2+v+i/2,y-s*.665,s*.082]}
const YZ=900,SZ=()=>passt('zeig',900);
function zeigwas(f){const s=SZ(),e=fed(f,T.zeig+2,22),r=ein(P(f,T.iris+6,T.iris+18)),dy=(1-e)*300;const al=P(f,T.zeig+2,T.zeig+6)*(1-r);
 wort(f>=T.zeig+20?'zeıg':'zeig',540,YZ+dy,s,{col:HE,sch:0,al,bl:(1-P(f,T.zeig+2,T.zeig+10))*18});
 gr('was',f,T.was,T.iris+6,1330,s,HE)}
function dot(f){const s=SZ(),[x0,y0,r0]=punktI(s,YZ),x1=540,y1=1520;const a=T.zeig+20,t=f-a;
 if(t<0)return null;let x,y,q=0;const u1=P(f,a,a+10),u2=P(f,a+10,a+32),u3=P(f,a+32,a+50);
 if(t<10){y=y0-Math.sin(u1*Math.PI/2)*130;x=x0}else if(t<32){x=mix(x0,930,u2);y=mix(y0-130,1330-r0,u2*u2)}else if(t<50){x=mix(930,960,u3);y=1330-r0-Math.sin(u3*Math.PI)*190;q=Math.exp(-(t-32)*.5)}else{x=960;y=1330-r0;q=Math.exp(-(t-50)*.5)*.6}
 return[x,y,r0,q]}
function iris(f){const auf=io(P(f,T.iris,T.iris+26)),zu=io(P(f,T.zu,T.zu+28)),d=dot(f);
 if(f>=T.zu)flaeche(HE);const lw=760,R=mix(d[2],1250,auf),Rz=mix(1250,33,zu),LX_=254,x=f<T.zu?mix(d[0],540,auf):mix(540,LX_,zu),y=f<T.zu?mix(d[1],960,auf):mix(960,960,zu);
 c.save();kreis(x,y,f<T.zu?R:Rz);c.clip();const z=1.14-.12*P(f,T.iris,T.zu)+zu*.0;if(f<T.zu+22)aufnahme('haus',mix(0,26,P(f,T.iris+30,T.zu-24)),mix(0,-286,zu),0,W+290*zu,H,z);c.restore();
 const ae=T.iris+28;[['Man sieht',ae,840,250],['es sofort.',ae+12,1080,250]].forEach(([t,a,yy,s])=>gr(t,f,a,T.zu-10,yy,s,'#fff',{sch:.6}));
 // Um den Punkt herum entsteht die Wortmarke
 if(f>=T.zu+20){const e=fed(f,T.zu+22,32),im=IMG.logo,h=lw*im.height/im.width,r=ein(P(f,T.ende+34,T.ende+50)),dy=-r*260,k=weich(P(f,T.zu+34,T.zu+50));c.save();c.globalAlpha=1-r;c.beginPath();c.rect(150,800+dy,40+lw*cl(e,0,1.05),320);c.clip();const g=mix(.6,1,cl(e,0,1.1));c.translate(254,960+dy);c.scale(g,g);c.translate(-254,-960);c.drawImage(im,160,960-h/2,lw,h);c.restore();
  c.save();c.globalAlpha=1-r;c.translate(0,dy);c.fillStyle='#0b0c0f';kreis(254,960,33);c.fill();kreis(254,960,mix(33,16.2,k));c.clip();aufnahme('haus',26,164,860,180,200);c.fillStyle=`rgba(255,255,255,${k})`;c.fillRect(150,860,220,200);c.restore()}
 // zurueck zum Anfang
 if(f>=T.ende+44){const zs=zeilen(),g=f-ENDE,al=P(f,T.ende+46,T.ende+64);zs.slice(0,40).forEach((z,i)=>{const y0=((i*74-g*3.2-60)%2960+2960)%2960-200;if(y0<2000)wort(z,50,y0,50,{mitte:0,col:'rgba(12,13,16,.26)',sch:0,al})});gr('Keiner',f,T.ende+50,ENDE+90,1070,340,DU)}}
{const dz=szene;szene=function(f){dz(f);if(f>=T.zeig+20&&f<T.iris){const[x,y,r,q]=dot(f);c.save();c.translate(x,y+r*q*.5);c.scale(1+q*.5,1-q*.45);c.fillStyle=BL;kreis(0,0,r*1.25);c.fill();c.restore()}}}
