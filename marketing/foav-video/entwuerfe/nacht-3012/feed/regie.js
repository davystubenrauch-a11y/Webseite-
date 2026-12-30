const W=1080,H=1920,ENDE=1090;
const ROT='#e3173e',D=1740,BH=1350,N=10,KO_=130; // Kartenabstand, Bildhoehe, Anzahl, Kopfzeile
const vorab=[['p0','milch.jpg'],['p1','h-tag.jpg'],['p2','bad-nachher.jpg'],['p3','cafeneu.jpg'],['p5','satz-hero.jpg'],['p6','wohn.jpg'],['p7','satz-kuchen.jpg'],['p8','r-cafe.jpg'],['p9','h-nacht.jpg']];
const NAME=['bohne.und.milch','haus.am.hang','steinwerk','cafe.morgenduft','kruste','frueh.stueck','altbau.nr3','kuchen.liebe','eck.cafe','pool.und.garten'];
const TXT=['Guten Morgen.','Abendsonne.','Frisch verlegt.','Heute offen.','Gerade aus dem Ofen.','Zu zweit.','Endlich angekommen.','Noch warm.','Fensterplatz frei.','Feierabend.'];
const FARB=['#8a5a3c','#48617a','#7b7f76','#3d3630','#c23b1e','#7c6a4a','#8b857a','#a4662c','#5a4a40','#2f6b72'];
const T={w:[4,40,76,112],zerr:172,stop:196,gross:240,macro:268,klein:366,wand:384,still:440,du:512,vor:586,film:652,tauch:1024};
function icon(a,x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=5;c.lineJoin=c.lineCap='round';c.beginPath();
 if(a=='herz'){c.moveTo(0,20);c.bezierCurveTo(-40,-6,-24,-32,0,-14);c.bezierCurveTo(24,-32,40,-6,0,20);c.stroke()}
 else if(a=='blase'){c.arc(0,-2,23,.75,.75+5.6);c.lineTo(22,24);c.closePath();c.stroke()}
 else if(a=='pfeil'){c.moveTo(-24,-20);c.lineTo(25,-20);c.lineTo(2,24);c.lineTo(-5,-1);c.closePath();c.moveTo(-5,-1);c.lineTo(25,-20);c.stroke()}
 else if(a=='merk'){c.moveTo(-17,-24);c.lineTo(17,-24);c.lineTo(17,24);c.lineTo(0,9);c.lineTo(-17,24);c.closePath();c.stroke()}
 else if(a=='haus'){c.moveTo(-23,-2);c.lineTo(0,-24);c.lineTo(23,-2);c.lineTo(23,24);c.lineTo(-23,24);c.closePath();c.fill()}
 else if(a=='lupe'){c.arc(-4,-4,18,0,7);c.moveTo(10,10);c.lineTo(24,24);c.stroke()}
 else if(a=='plus'){c.roundRect(-23,-23,46,46,13);c.moveTo(0,-11);c.lineTo(0,11);c.moveTo(-11,0);c.lineTo(11,0);c.stroke()}
 else if(a=='play'){c.roundRect(-23,-23,46,46,13);c.stroke();c.beginPath();c.moveTo(-7,-11);c.lineTo(12,0);c.lineTo(-7,11);c.closePath();c.fill()}
 else if(a=='ich'){c.arc(0,0,23,0,7);c.fill()}c.restore()}
// eine Karte in Feed-Groesse, Ursprung oben links
function post(i,bild,herz=0){c.fillStyle='#fff';c.fillRect(0,0,W,D);
 c.fillStyle=FARB[i];kreis(76,KO_/2,38);c.fill();c.save();c.shadowColor='transparent';wort(NAME[i][0].toUpperCase(),76,KO_/2+15,42,{col:'#fff',sch:0});wort(NAME[i],134,KO_/2+13,38,{mitte:0,col:'#0c0d10',sch:0});c.restore();
 c.fillStyle='#0c0d10';for(const x of[985,1001,1017]){kreis(x,KO_/2,4.5);c.fill()}
 c.save();c.beginPath();c.rect(0,KO_,W,BH);c.clip();bild(0,KO_,W,BH);c.restore();
 const y=KO_+BH+68;icon('herz',62,y,1.15,'#0c0d10');icon('blase',156,y,1.1,'#0c0d10');icon('pfeil',250,y,1.1,'#0c0d10');icon('merk',1018,y,1.1,'#0c0d10');wort(TXT[i],36,y+100,40,{mitte:0,col:'#0c0d10',sch:0})}
const foto=i=>(x,y,w,h)=>fuell(IMG['p'+i],x,y,w,h,{fy:.55});
const TEX=[];function textur(){if(TEX.length)return;const alt=c;for(let i=0;i<N;i++){const p=[];for(const grau of[0,1]){const o=new OffscreenCanvas(486,Math.round(D*.45)-14),q=o.getContext('2d');q.imageSmoothingQuality='high';q.beginPath();q.roundRect(0,0,o.width,o.height,26);q.clip();if(grau)q.filter='grayscale(1) brightness(.86)';const v=new OffscreenCanvas(W,D),u=v.getContext('2d');u.imageSmoothingQuality='high';c=u;post(i,i==4?((x,y,w,h)=>fuell(KL['mat/fa/001.jpg'],x,y,w,h)):foto(i));q.drawImage(v,0,0,486,D*.45);p.push(o)}TEX.push(p)}c=alt}
// Clip: Croissant-Fahrt, laeuft hin und zurueck
const pp=(n,m)=>{n=((n%(2*m))+2*m)%(2*m);return 1+(n<m?n:2*m-n-1)};
const film=f=>clip('fa',pp(f*.9,300),303);
let c0=null;
function scroll(f){let s=0;T.w.forEach(a=>{const u=P(f,a,a+34);s+=u<=0?0:1-Math.pow(1-u,3.4)});
 const z=P(f,T.zerr,T.zerr+10),l=f-T.zerr-10;s+=(z<1?aus(z)*.15:.15*Math.exp(-l*.13)*Math.cos(l*.24));
 if(f>=T.tauch)s+=(N-4)*(1-Math.pow(1-P(f,T.tauch,ENDE+16),2.2))/(1-Math.pow(1-(ENDE-T.tauch)/(ENDE+16-T.tauch),2.2));return s}
function schatten(f){const g=c.createRadialGradient(540,980,60,540,980,1250);g.addColorStop(0,'#ff3d5f');g.addColorStop(.45,ROT);g.addColorStop(1,'#6d0a22');c.fillStyle=g;c.fillRect(0,0,W,H)}
// Wand aus Feeds: Spalten auf einer grossen Walze
function wand(f,pull){textur();schatten(f);const k=pull/4000,F=1500,Z=pull*3150,s=scroll(f),grau=weich(P(f,T.still-2,T.still+12))*(1-P(f,T.film,T.film+22)),steht=T.still;
 const lauf=(f<steht?f:steht+7*(1-Math.exp(-(f-steht)/7)))+(f>T.film?(f-T.film)*.9*P(f,T.film,T.film+30)+[732,804,876,948].reduce((z,a)=>z+46*io(P(f,a-6,a+34)),0):0)+(f>T.tauch?Math.pow(f-T.tauch,1.5)*.4:0),wk=weich(P(f,T.wand+30,T.du))*(1-weich(P(f,T.du+10,T.vor-4))),wz=weich(P(f,T.film,T.film+60))*(1-P(f,T.tauch-10,T.tauch+30));
 c.save();c.translate(540,960);c.rotate(-.11*pull+wk*.2+wz*.10*Math.sin((f-T.film)*.017));c.scale(1+wk*.34+wz*.42,1+wk*.34+wz*.42);c.translate(0,55*(1-pull));
 const zieh=[];for(let q=-3;q<=3;q++)zieh.push(q);zieh.sort((a,b)=>Math.abs(b)-Math.abs(a));
 for(const q of zieh){const off=q==0?s:s+q*3.3+(lauf-T.klein)*(q%2?.021:-.017)*(1+.15*Math.abs(q)),x0=q*1170;if(q&&pull<.02)continue;
  for(let j=Math.floor(off)-4;j<=Math.floor(off)+5;j++){const d=(j-off)*D,i=((j%N)+N)%N,held=q==0&&j==4;const th=d*k;if(k>0&&Math.abs(th)>1.5)continue;
   if(held&&f>=T.vor-2&&f<762)continue;
   const tex=held?null:TEX[i],m=30,o0=-D/2+0,oh=D-31;let tx=tex&&tex[0];if(held){tx=heldTex(f)}
   for(let v=0;v<m;v++){const a=d+o0+oh*v/m,b=d+o0+oh*(v+1)/m,ya=k?Math.sin(a*k)/k:a,yb=k?Math.sin(b*k)/k:b,za=k?(1-Math.cos(a*k))/k:0,zb=k?(1-Math.cos(b*k))/k:0,sa=F/(F+Z+za),sb=F/(F+Z+zb),sm=(sa+sb)/2,Y0=ya*sa,Y1=yb*sb;if(Y1<=Y0||Y1<-1250||Y0>1250)continue;
    const bw=W*sm,xx=x0*sm-bw/2,dun=Math.min(.72,(za+zb)/2/3600);if(Math.abs(x0*sm)>760+bw/2)break;
    const sy=tx.height*v/m,sh=tx.height/m;c.drawImage(tx,0,sy,tx.width,sh,xx,Y0,bw,Y1-Y0+.7);
    if(tex&&grau>0){c.globalAlpha=grau;c.drawImage(tex[1],0,sy,tx.width,sh,xx,Y0,bw,Y1-Y0+.7);c.globalAlpha=1}
    if(dun>.01){c.fillStyle=`rgba(70,4,20,${dun})`;c.fillRect(xx,Y0,bw,Y1-Y0+.7)}}}}
 c.restore()}
let HT=null,HK=-1;function heldTex(f){const o=HT||(HT=new OffscreenCanvas(648,Math.round(D*.6)-18));const alt=c;const q=o.getContext('2d');q.reset();q.imageSmoothingQuality='high';q.beginPath();q.roundRect(0,0,o.width,o.height,34);q.clip();q.scale(.6,.6);c=q;post(4,(x,y,w,h)=>fuell(film(f),x,y,w,h));c=alt;return o}
function feed(f){const s=scroll(f);c.fillStyle='#fff';c.fillRect(0,0,W,H);const y0=960-(KO_+BH/2)-10;for(let j=Math.floor(s)-1;j<=Math.floor(s)+2;j++){const i=((j%N)+N)%N,y=y0+(j-s)*D;if(y>H||y<-D)continue;c.save();c.translate(0,y);post(i,i==4?((a,b,w,h)=>fuell(film(f),a,b,w,h)):foto(i));c.restore()}
 leisteU(1)}
function leisteU(a){c.save();c.globalAlpha=a;c.translate(0,(1-a)*190);c.fillStyle='rgba(255,255,255,.97)';c.fillRect(0,H-168,W,168);c.fillStyle='rgba(0,0,0,.1)';c.fillRect(0,H-168,W,2);['haus','lupe','plus','play','ich'].forEach((n,i)=>icon(n,108+i*216,H-98,1.25,n=='ich'?FARB[3]:'#0c0d10'));c.fillStyle='#0c0d10';rr(350,H-26,380,10,5);c.fill();c.restore()}
function finger(x,y,al,dr){if(al<=0)return;c.save();c.globalAlpha=al;c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=30;c.fillStyle='rgba(255,255,255,.62)';kreis(x,y,62*(1-dr*.12));c.fill();c.shadowColor='transparent';c.lineWidth=5;c.strokeStyle='rgba(20,20,24,.45)';c.stroke();c.restore()}
let PULL=0;const ziehen=f=>f<T.wand-14?0:io(P(f,T.wand-14,T.wand+44))*(1-io(P(f,T.tauch,T.tauch+38)));
function szene(f){
 const pull=ziehen(f);PULL=pull;const alt_=f<T.wand-14?0:io(P(f,T.wand-14,T.wand+44))*(1-io(P(f,T.tauch,T.tauch+38)));
 if(pull>.001)wand(f,pull);else feed(f);
 if(pull>.001&&pull<.25)leisteU(1-pull*4);
 // Weiter, weiter, weiter
 if(f<T.gross||f>ENDE-30){
  T.w.slice(0,3).forEach((a,i)=>{const u=f-a-4,e=fed(f,a+4,20),r=P(f,a+31,a+47);if(u<0||r>=1)return;const y=1030-ein(r)*1300;wort('Weiter.',540,y+(1-e)*420,300,{al:cl(u/4),bl:(1-cl(u/8))*16,sch:.5})});
  T.w.forEach(a=>{const u=P(f,a-7,a+12),l=P(f,a+8,a+18);if(u>0&&l<1)finger(800-u*30,1480-aus(P(f,a-1,a+12))*760,P(f,a-7,a-2)*(1-l),P(f,a-3,a)*(1-l))});
  const z=P(f,T.zerr-9,T.zerr-2),l=P(f,T.zerr+16,T.zerr+26);if(z>0&&l<1)finger(800,1440-aus(P(f,T.zerr,T.zerr+10))*330,z*(1-l),z*(1-l));
  if(f>=T.stop&&f<T.gross+14){const e=fed(f,T.stop,24),r=ein(P(f,T.gross-2,T.gross+12));wort('Stopp.',540,1060,Math.min(380,passt('Stopp.',980)),{al:P(f,T.stop,T.stop+4)*(1-r),bl:r*18,sx:mix(1.7,1,cl(e,0,1.08))*(1+r*.5),sy:mix(1.7,1,cl(e,0,1.08))*(1+r*.5),sch:.5})}
 }
 // Bild sprengt die Karte
 if(f>=T.gross&&f<T.klein+24){const a=io(P(f,T.gross,T.gross+24))*(1-io(P(f,T.klein,T.klein+24))),sm=1500/(1500+PULL*3150),wb=mix(W*sm,W,a),x=(W-wb)/2,h=mix(BH*sm,H,a),ym=mix((-65+55*(1-PULL)/sm)*sm+0,0,a),y=960+ym-h/2;
  let fy=f<T.klein?1:1;const ma=f>=T.macro&&f<T.klein-12;c.save();c.translate(540,960);c.rotate(-.11*PULL*(1-a));c.translate(-540,-960);c.beginPath();c.rect(x,y,wb,h);c.clip();
  if(!ma){const z=f<T.macro?1+ein(P(f,T.macro-20,T.macro))*2.4:1+aus(1-P(f,T.klein-12,T.klein+16))*1.6-0,b=f<T.macro?ein(P(f,T.macro-16,T.macro))*16:(1-P(f,T.klein-12,T.klein))*16;if(b>.6)c.filter=`blur(${b}px)`;fuell(film(f),x-30*a,y-30*a,wb+60*a,h+60*a,{z,fx:.42,fy:.44})}
  else{const z=mix(1.75,1.04,aus(P(f,T.macro,T.macro+30)))+ein(P(f,T.klein-26,T.klein-12))*.7,b=(1-P(f,T.macro,T.macro+12))*18+P(f,T.klein-24,T.klein-12)*18;if(b>.6)c.filter=`blur(${b}px)`;fuell(clip('mz',20+(f-T.macro)*1.5,312),x-30*a,y-30*a,wb+60*a,h+60*a,{z})}
  c.filter='none';c.restore();
  if(f<T.klein){[['Es',T.macro+8,620],['bewegt',T.macro+18,900],['sich.',T.macro+28,1180]].forEach(([t,b,y])=>{const e=fed(f,b,24),r=ein(P(f,T.klein-26,T.klein-10));if(f>=b)wort(t,540,y+(1-e)*260-r*200,Math.min(300,passt(t,960)),{al:P(f,b,b+5)*(1-r),bl:(1-P(f,b,b+9))*16+r*16,sch:.6})})}}
 // Weitere Fotos werden Filme
 const RE=[[732,'mi','Dein Kaffee.'],[804,'haus','Dein Haus.'],[876,'wo','Dein Zimmer.'],[948,'ga','Deine Gäste.']];
 const karteR=(k,o,al,x,y,d,g)=>{const st=k<26,n=st?0:k-26,gr=io(P(k,26,42)),ww=mix(700,800,gr),hh=mix(933,1066,gr),rd=1-gr;c.save();c.translate(x,y);c.rotate(d*(1-gr*.8)+g);c.save();c.shadowColor='rgba(40,0,12,.6)';c.shadowBlur=110;c.shadowOffsetY=50;c.fillStyle='#fff';rr(-ww/2-34*rd,-hh/2-34*rd,ww+68*rd,hh+158*rd,14+gr*40);c.fill();c.restore();c.save();rr(-ww/2,-hh/2,ww,hh,4+gr*50);c.clip();const z=1.02+.0008*n;if(o=='haus'){const t=weich(cl(n/34))*2;fuell(B('mat/h-tag.jpg'),-ww/2,-hh/2,ww,hh,{z,fy:.4});for(const[q,v]of[['abend',cl(t)],['nacht',cl(t-1)]])if(v>0){c.globalAlpha=v;fuell(B('mat/h-'+q+'.jpg'),-ww/2,-hh/2,ww,hh,{z,fy:.4})}c.globalAlpha=1}else fuell(clip(o,o=='wo'?1+n*7.5:o=='mi'?20+n*1.4:8+n,o=='wo'?363:o=='mi'?370:128),-ww/2,-hh/2,ww,hh,{z});c.restore();const bl=P(k,20,23)*(1-P(k,24,36));if(bl>0){c.globalAlpha=bl*.85;c.fillStyle='#fff';rr(-ww/2,-hh/2,ww,hh,14+gr*40);c.fill()}c.restore()};
 RE.forEach(([a,o,t],i)=>{const b=i<3?RE[i+1][0]:T.tauch,k=f-a;if(k<0||f>b+(i<3?16:46))return;const e=fed(f,a,26),r=i<3?ein(P(f,b-4,b+12)):ein(P(f,T.tauch-4,T.tauch+22)),s=i%2?-1:1;karteR(k,o,1,540+s*(1-e)*1250-(i<3?s*r*1300:0),1080+(i<3?0:r*1600),s*.05,s*(1-e)*.25-s*r*.25+Math.sin(k*.05)*.018)});
 // Aussagen vor der Wand
 const satz=(L,raus)=>L.forEach(([t,b,y,s])=>{const e=fed(f,b,24),r=ein(P(f,raus,raus+14));if(f>=b&&r<1)wort(t,540,y+(1-e)*240-r*240,Math.min(s,passt(t,960)),{al:P(f,b,b+5)*(1-r),bl:(1-P(f,b,b+9))*16+r*16,sch:.75})});
 satz([['Alle',T.still-14,470,300],['stehen still.',T.still-4,690,300]],T.du-10);
 // Karte kommt nach vorn, wird Foto, wird Film
 if(f>=T.vor-2&&f<746){const u=io(P(f,T.vor-2,T.vor+28)),raus=0,weg_=ein(P(f,726,744)),sk=1500/(1500+3150),w0=W*sk,h0=(D-31)*sk,w=mix(w0,820,u),h=mix(h0,1093,u),y=mix(960,1080,u)+raus*1600,fl=T.vor+34,steht=f>=fl&&f<T.film,ff=steht?fl:f<fl?f:f-(T.film-fl);
  const rand=weich(P(f,T.vor+8,T.vor+26))*(1-weich(P(f,T.film,T.film+16))),gr=io(P(f,T.film,T.film+22)),ww=mix(w,960,gr),hh=mix(h,1280,gr),dreh=mix(-.11,-.035,u)*(1-gr)+raus*.3;
  c.save();c.translate(540-weg_*1300,y);c.rotate(dreh-weg_*.25);
  c.save();c.shadowColor='rgba(40,0,12,.6)';c.shadowBlur=110;c.shadowOffsetY=50;c.fillStyle='#fff';rr(-ww/2-34*rand,-hh/2-34*rand,ww+68*rand,hh+68*rand+90*rand,mix(30,14,rand)+gr*40);c.fill();c.restore();
  c.save();rr(-ww/2,-hh/2,ww,hh,mix(30,4,rand)+gr*40);c.clip();fuell(film(ff),-ww/2,-hh/2,ww,hh,{z:1+gr*.04+.0006*Math.max(0,f-T.film)});c.restore();
  const bl=P(f,fl-1,fl+1)*(1-P(f,fl+1,fl+14));if(bl>0){c.globalAlpha=bl;c.fillStyle='#fff';rr(-ww/2,-hh/2,ww,hh,8);c.fill();c.globalAlpha=1}
  // Abspielknopf wird gedrueckt
  const kn=fed(f,T.film-22,22),kw=ein(P(f,T.film,T.film+14));if(f>T.film-22&&kw<1){const dr=P(f,T.film-7,T.film-1);c.save();c.scale(cl(kn,0,1.1)*(1-dr*.16)*(1+kw*1.2),cl(kn,0,1.1)*(1-dr*.16)*(1+kw*1.2));c.globalAlpha=1-kw;c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=50;c.fillStyle='#fff';kreis(0,0,120);c.fill();c.shadowColor='transparent';c.fillStyle=ROT;c.beginPath();c.moveTo(-34,-52);c.lineTo(58,0);c.lineTo(-34,52);c.closePath();c.lineJoin='round';c.lineWidth=14;c.strokeStyle=ROT;c.fill();c.stroke();c.restore()}
  c.restore()}
 satz([['Du nicht.',T.du,560,330]],T.vor-12);
 satz([['Ein Foto',T.vor+22,340,250]],T.film-8);
 satz([['wird Film.',T.film+4,345,250]],722);
 RE.forEach(([a,o,t],i)=>satz([[t,a+4,345,250]],(i<3?RE[i+1][0]:T.tauch)-8));
}
