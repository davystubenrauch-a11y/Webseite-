const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),P=(f,a,b)=>cl((f-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
const aus=t=>1-Math.pow(1-t,4),ein=t=>t*t*t,io=t=>t<.5?8*t**4:1-Math.pow(-2*t+2,4)/2,weich=t=>t*t*(3-2*t);
const fed=(f,a,d=30)=>{const t=(f-a)/d;return t<=0?0:t>=1.6?1:1-Math.exp(-5.4*t)*(Math.cos(7.2*t)+.72*Math.sin(7.2*t))};
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const IMG={},KL={};const lade=(k,s,T=IMG)=>new Promise((r,x)=>{const i=new Image;i.onload=()=>{T[k]=i;r()};i.onerror=()=>x(s);i.src=s});let FAM='G';
function font(s,l=-.045){c.font=s+'px '+FAM;c.letterSpacing=(l*s)+'px'}
const breit=(t,s)=>{font(s);return c.measureText(t).width},passt=(t,w)=>w/breit(t,100)*100;
function wort(t,x,y,s,{dx=0,dy=0,bl=0,al=1,sy=1,col='#fff',mitte=1,rot=0,sch=.35}={}){if(al<=.004||sy<=.01)return;c.save();c.globalAlpha*=cl(al);if(bl>.4)c.filter=`blur(${bl}px)`;font(s);c.translate(x+dx,y+dy);c.rotate(rot);c.scale(1,sy);if(sch){c.shadowColor=`rgba(0,0,0,${sch})`;c.shadowBlur=s*.22;c.shadowOffsetY=s*.03}c.fillStyle=col;c.fillText(t,mitte?-(c.measureText(t).width/2-s*.022):0,0);c.restore()}
const kreis=(x,y,r)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2)};
const voll=(im,x=0,y=0)=>c.drawImage(im,x,y,W,H);
// Stueck eines Bildes in Bildkoordinaten 1080x1920
const stk=(im,x,y,w,h)=>{const s=im.width/W;c.drawImage(im,x*s,y*s,w*s,h*s,x,y,w,h)};
function kam(z,fx,fy,rot=0,ox=540,oy=960){c.translate(ox,oy);c.rotate(rot);c.scale(z,z);c.translate(-fx,-fy)}
const stern=(x,y,r)=>{c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.47:r;i?c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):c.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
// rollendes Wort: Liste [text, start]
function rolle(l,f,y,wmax,ende,o={}){l.forEach(([t,a],i)=>{const n=i<l.length-1?l[i+1][1]:ende,e=fed(f,a,28),r=ein(P(f,n-2,n+9)),s=Math.min(o.s||300,passt(t,wmax));if(f<a||r>=1)return;wort(t,540,y,s,{dy:(1-e)*190-r*210,al:P(f,a,a+6)*(1-r),bl:(1-P(f,a,a+9))*20+r*16,sy:mix(.55,1,cl(e,0,1.1)),...o})})}
// ---------- Gemeinsamer Motor n6 ----------
const nachf=(t,a=.6,b=.2)=>t<=0?0:Math.sin(t*a)*Math.exp(-t*b),z3=(n)=>String(n).padStart(3,'0');
const MISS=new Set,SPUR=new Map;let ZEIT=0;
// Bild eines Clips; fehlt es, wird es geladen und die Szene noch einmal gezeichnet
function B(pfad){SPUR.set(pfad,++ZEIT);const i=KL[pfad];if(!i)MISS.add(pfad);return i||null}
const clip=(o,n,max)=>B('mat/'+o+'/'+z3(cl(Math.round(n),1,max))+'.jpg');
// Bild fuellt ein Rechteck (Ausschnitt um fx,fy), z = Zusatzzoom
function fuell(im,x,y,w,h,{fx=.5,fy=.5,z=1}={}){if(!im)return;const s=Math.max(w/im.width,h/im.height)*z,bw=w/s,bh=h/s;c.drawImage(im,(im.width-bw)*fx,(im.height-bh)*fy,bw,bh,x,y,w,h)}
const rr=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)))};
function karte(x,y,w,h,r,mal,{sch=.35,bl=60}={}){if(w<2||h<2)return;if(sch){c.save();c.shadowColor=`rgba(0,0,0,${sch})`;c.shadowBlur=bl;c.shadowOffsetY=bl*.45;c.fillStyle='#111';rr(x,y,w,h,r);c.fill();c.restore()}c.save();rr(x,y,w,h,r);c.clip();mal();c.restore()}
// Wegpunkte [[bild,wert],...] mit weicher Kurve je Abschnitt
function weg(f,L,k=io){if(f<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(f<L[i][0])return mix(L[i-1][1],L[i][1],k((f-L[i-1][0])/(L[i][0]-L[i-1][0])));return L[L.length-1][1]}
// Ein Platz, Woerter rollen durch (von unten herein, nach oben hinaus)
function rollwort(L,f,x,y,s,ende,o={}){L.forEach(([t,a],i)=>{const n=i<L.length-1?L[i+1][1]:ende;if(f<a||f>n+12)return;const e=fed(f,a,26),r=ein(P(f,n-2,n+10)),g=Math.min(s,passt(t,o.w||940));wort(t,x,y,g,{dy:(1-e)*s*.75-r*s*.8,al:P(f,a,a+6)*(1-r),bl:(1-P(f,a,a+9))*18+r*14,sy:mix(.55,1,cl(e,0,1.1)),...o})})}
// Woerter huepfen einzeln herein, bleiben stehen
function huepf(t,f,a,x,y,s,{st=6,col='#fff',sch=.35,raus=1e9,ab=5}={}){const W_=t.split(' ');font(s);const lz=c.measureText(' ').width,B_=W_.map(w=>c.measureText(w).width);let g=B_.reduce((q,w)=>q+w,0)+lz*(W_.length-1),q=x-g/2;W_.forEach((w,i)=>{const b=a+i*st,e=fed(f,b,24),r=ein(P(f,raus+i*2,raus+i*2+14));if(f>=b&&r<1)wort(w,q,y,s,{mitte:0,col,sch,dy:(1-e)*s*.8-r*s,al:P(f,b,b+ab)*(1-r),bl:(1-P(f,b,b+8))*12+r*12});q+=B_[i]+lz})}
function zeiger(x,y,s,al=1,dr=0){if(al<=0)return;c.save();c.globalAlpha*=al;c.translate(x,y);c.scale(s*(1-dr*.18),s*(1-dr*.18));c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=18;c.shadowOffsetY=8;c.beginPath();c.moveTo(0,0);c.lineTo(0,86);c.lineTo(20,67);c.lineTo(34,99);c.lineTo(51,92);c.lineTo(37,60);c.lineTo(64,59);c.closePath();c.fillStyle='#0b0d11';c.fill();c.shadowColor='transparent';c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#fff';c.stroke();c.restore()}
let KO=null;function korn(f,a=.045){if(!KO){KO=[];for(let k=0;k<4;k++){const o=new OffscreenCanvas(540,960),q=o.getContext('2d'),d=q.createImageData(540,960);let s=k*999+7;for(let i=0;i<d.data.length;i+=4){s=(s*16807)%2147483647;const v=s%256;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}q.putImageData(d,0,0);KO.push(o)}}X.save();X.globalCompositeOperation='overlay';X.globalAlpha=a;X.drawImage(KO[Math.floor(f)%4],0,0,W,H);X.restore()}
// kleine weiche Fassung eines Bildes fuer Umgebungslicht
const WEI=new Map;function weichbild(pf){if(WEI.has(pf))return WEI.get(pf);const im=B(pf);if(!im)return null;const o=new OffscreenCanvas(108,192),q=o.getContext('2d');q.filter='blur(9px) saturate(1.9)';q.drawImage(im,-12,-20,132,232);WEI.set(pf,o);return o}
async function start(){await lade("mat/fa/001.jpg","mat/fa/001.jpg",KL);await document.fonts.load('100px G');await document.fonts.load('100px K').catch(()=>{});if(typeof vorab!='undefined')for(const[k,s]of vorab)await lade(k,'mat/'+s)}
async function bild(f,n=8,sh=.9){for(let i=0;i<n;i++){const t=cl(f+(n>1?(i/n-.5)*sh:0),0,ENDE-.001);for(let v=0;v<4;v++){MISS.clear();c.reset();c.imageSmoothingQuality='high';FAM='G';szene(t);if(!MISS.size)break;await Promise.all([...MISS].map(p=>lade(p,p,KL)))}X.globalAlpha=1/(i+1);X.drawImage(off,0,0)}X.globalAlpha=1;korn(f);
 const K=Object.keys(KL);if(K.length>70)K.sort((a,b)=>SPUR.get(a)-SPUR.get(b)).slice(0,K.length-50).forEach(k=>delete KL[k])}

// ---- Welt im Hintergrund: Wand aus Kacheln, Spalten laufen gegeneinander ----
const DAU=new Map;function daum(pf,w=330,h=440,bl=0,r=30){const k=pf+w+bl;if(DAU.has(k))return DAU.get(k);const im=B(pf);if(!im)return null;const o=new OffscreenCanvas(w,h),q=o.getContext('2d');q.imageSmoothingQuality='high';q.beginPath();q.roundRect(0,0,w,h,r);q.clip();if(bl)q.filter=`blur(${bl}px)`;const s=Math.max((w+bl*4)/im.width,(h+bl*4)/im.height),a=im.width*s,b=im.height*s;q.drawImage(im,(w-a)/2,(h-b)/2,a,b);DAU.set(k,o);return o}
function kwand({v,tile,cw=330,ch=440,gap=34,rot=-.2,z=1,sp=3,re=4,al=1,x=540,y=960,n=6}){c.save();c.globalAlpha*=al;c.translate(x,y);c.rotate(rot);c.scale(z,z);const px=cw+gap,py=ch+gap;for(let q=-sp;q<=sp;q++){const off=(q%2?-v:v)+(q%2?py/2:0),j0=Math.round(-off/py);for(let j=j0-re;j<=j0+re;j++){const cx=q*px,cy=j*py+off;c.save();c.translate(cx,cy);tile(q,((j%n)+n)%n,cx,cy);c.restore()}}c.restore()}
// Kachel dreht sich um: vorher -> nachher, u 0..1
function dreh2(a,b,u,w=330,h=440){const im=u<.5?a:b;if(!im)return;const s=Math.abs(Math.cos(u*Math.PI));c.scale(Math.max(.02,s),1);c.drawImage(im,-w/2,-h/2);if(u>0&&u<1){c.fillStyle=`rgba(255,255,255,${.5*(1-s)})`;rr(-w/2,-h/2,w,h,30);c.fill()}}
// Einzelbild-Fahrt mit weichem Zwischenbild
function fahrt(o,n,max,x,y,w,h,p={}){n=cl(n,1,max);const a=Math.floor(n),r=n-a,g=c.globalAlpha,q=i=>B('mat/md/'+o+z3(Math.min(max,i))+'.jpg');fuell(q(a),x,y,w,h,p);if(r>.02&&a<max){c.globalAlpha=g*r;fuell(q(a+1),x,y,w,h,p);c.globalAlpha=g}}
const pendel=(n,m)=>{const l=2*(m-1);n=((n%l)+l)%l;return 1+(n<m?n:l-n)};
// ---- Morph-Bausteine (Nachbau 1:1) ----
// Form mit Federkette: K=[[bild,{x,y,w,h,r,c:[r,g,b],a}],...], Kipp-Impuls k je Schluessel, Dauer d
function form(f,K,d0=34){let v={rot:0,a:1,...K[0][1]};v.c=[...K[0][1].c];for(let i=1;i<K.length;i++){const[a,z,o={}]=K[i];if(f<=a)break;const d=o.d||d0,e=fed(f,a,d),l=cl((f-a)/(d*.35));for(const q of['x','y','w','h','r','a'])if(q in z)v[q]=mix(v[q],z[q],q=='a'?cl(e):e);if(z.c)v.c=v.c.map((q,j)=>mix(q,z.c[j],l));if(o.k){const t=(f-a)/d;v.rot+=o.k*Math.sin(Math.min(t*3.6,7))*Math.exp(-t*2.2)}}v.w=Math.max(0,v.w);v.h=Math.max(0,v.h);return v}
function malform(v,{sch=.16,bl=60,mal}={}){if(v.a<=.004||v.w<2||v.h<2)return;c.save();c.globalAlpha*=cl(v.a);c.translate(v.x,v.y);c.rotate(v.rot);const L=()=>rr(-v.w/2,-v.h/2,v.w,v.h,v.r);if(sch){c.save();c.shadowColor=`rgba(16,20,44,${sch})`;c.shadowBlur=bl;c.shadowOffsetY=bl*.38;c.fillStyle=`rgb(${v.c})`;L();c.fill();c.restore()}c.fillStyle=`rgb(${v.c})`;L();c.fill();if(mal){L();c.clip();mal(v)}c.restore()}
// Woerter springen einzeln ein, abwechselnd von unten und oben; die Zeile bleibt mittig oder folgt (fx = Bildschirm-x des Zeilenendes)
function zeile(W_,f,st,x,y,s,{col='#0c0d10',raus=1e9,mitte=1,d=30,hub=.62,sch=0,al=1,rst=2}={}){font(s);const lz=c.measureText(' ').width,B_=W_.map(w=>c.measureText(w).width);const E=W_.map((w,i)=>cl(fed(f,st[i],d),0,1.06));let g=0;W_.forEach((w,i)=>g+=(B_[i]+(i?lz:0))*aus(P(f,st[i]-4,st[i]+16)));let q=mitte==1?x-g/2:mitte==2?x-g:x;W_.forEach((w,i)=>{const r=ein(P(f,raus+i*rst,raus+i*rst+12));if(f>=st[i]&&r<1)wort(w,q,y,s,{mitte:0,col,sch,dy:(1-E[i])*s*hub*(i%2?-1:1)-r*s*.5,al:P(f,st[i],st[i]+7)*(1-r)*al,bl:(1-P(f,st[i],st[i]+9))*s*.06+r*10});q+=B_[i]+lz});return g}
function haken(x,y,s,col='#fff',u=1){c.save();c.strokeStyle=col;c.lineWidth=s*.2;c.lineCap=c.lineJoin='round';c.setLineDash([s*2.2]);c.lineDashOffset=s*2.2*(1-u);c.beginPath();c.moveTo(x-s*.45,y+s*.02);c.lineTo(x-s*.12,y+s*.36);c.lineTo(x+s*.48,y-s*.34);c.stroke();c.restore()}
function lupe0(x,y,s,col){c.save();c.strokeStyle=col;c.lineWidth=s*.24;c.lineCap='round';kreis(x-s*.12,y-s*.12,s*.52);c.stroke();c.beginPath();c.moveTo(x+s*.28,y+s*.28);c.lineTo(x+s*.72,y+s*.72);c.stroke();c.restore()}
// ---- Fassung 4: echte Handys, Hand, Verlaufsschrift ----
const SB=690,SHO=1434;
// Zeichnet mit den normalen Bausteinen in eine andere Flaeche
function auf(q,fn){const alt=c;c=q;try{fn()}finally{c=alt}}
function handy(L,sch=.3){const e=L.map(o=>({...o,mal:(q,w,h)=>auf(q,()=>{c.fillStyle='#000';c.fillRect(0,0,w,h);o.mal(w,h);glas(w,h,(o.ry||0)*.35)})}));const b=DREI(e);c.save();if(sch){c.shadowColor=`rgba(10,14,34,${sch})`;c.shadowBlur=90;c.shadowOffsetY=60}c.imageSmoothingQuality='high';c.drawImage(b,0,0,W,H);c.restore()}
// Hand mit Handy (freigestelltes Foto 1536x2752), s = Massstab, Schirm-Ecken gemessen
function hand(x,y,s,rot,mal,{al=1}={}){if(al<=0)return;c.save();c.globalAlpha*=al;c.translate(x,y);c.rotate(rot);c.scale(s,s);c.translate(-771,-1408);c.fillStyle='#050507';c.beginPath();c.roundRect(436,697,670,1424,98);c.fill();c.save();c.beginPath();c.roundRect(459,720,624,1378,78);c.clip();c.translate(459,720);c.fillStyle='#000';c.fillRect(0,0,624,1378);c.save();c.scale(624/690,1378/1524);mal(690,1524);c.restore();glas(624,1378,rot);c.restore();c.drawImage(IMG.hand,0,0,1536,2752);insel(771,772,184,54);c.restore()}
// Glas: dunkler Rand nach innen, ruhige Spiegelung schraeg ueber den Schirm
function glas(w,h,k=0){c.save();let g=c.createLinearGradient(w*(.15+k*2),0,w*(.95+k*2),h*.55);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(.33,'rgba(255,255,255,.05)');g.addColorStop(.335,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=5;c.shadowColor='#000';c.shadowBlur=14;c.beginPath();c.roundRect(0,0,w,h,w*.125);c.stroke();c.restore()}
function insel(x,y,w,h){c.save();c.fillStyle='#000';rr(x-w/2,y-h/2,w,h,h/2);c.fill();const g=c.createRadialGradient(x+w*.33-2,y-3,1,x+w*.33,y,h*.26);g.addColorStop(0,'#39456e');g.addColorStop(.5,'#121629');g.addColorStop(1,'#05060a');c.fillStyle=g;kreis(x+w*.33,y,h*.26);c.fill();c.restore()}
// Statusleiste wie auf einem echten Handy: Uhr, Empfang, WLAN, Akku; unten der Balken
function status(w,h,col='#fff',uhr='9:41'){c.save();const k=w/690,y=62*k;c.fillStyle=c.strokeStyle=col;font(37*k,-.02);c.fillText(uhr,88*k,y+13*k);let x=w-196*k;for(let i=0;i<4;i++){const q=(9+i*5.4)*k;rr(x+i*9.6*k,y+12*k-q,6.6*k,q,2*k);c.fill()}x+=66*k;c.lineWidth=5*k;c.lineCap='butt';for(let i=0;i<2;i++){c.beginPath();c.arc(x,y+11*k,(12+i*9)*k,-Math.PI*.75,-Math.PI*.25);c.stroke()}c.beginPath();c.moveTo(x,y+12.5*k);c.arc(x,y+12*k,7*k,-Math.PI*.75,-Math.PI*.25);c.closePath();c.fill();x+=32*k;c.lineWidth=2.6*k;c.globalAlpha=.45;rr(x,y-12*k,48*k,24*k,7.5*k);c.stroke();rr(x+50.5*k,y-4*k,4*k,8*k,2*k);c.fill();c.globalAlpha=1;rr(x+4*k,y-8*k,33*k,16*k,4*k);c.fill();if(h){c.globalAlpha=.9;rr(w/2-120*k,h-22*k,240*k,8*k,4*k);c.fill()}c.restore()}
// Verlauf aus waagrechtem Lichtband, laeuft durch: farben [[stop,css],...]
function streif(x0,x1,F,v=0){const g=c.createLinearGradient(x0,0,x1,0);for(const[o,q]of F)g.addColorStop(cl(o+v),q);return g}
const EB=[];const ebene=i=>{const o=EB[i]||(EB[i]=new OffscreenCanvas(W,H)),q=o.getContext('2d');q.reset();q.imageSmoothingQuality='high';return[o,q]};
// Klartext-Zeile unter dem foav-Zeichen: sagt in einem Satz, worum es ging
function zusatz(t,f,a,b,y,col,s=64,sch=0){const e=aus(P(f,a,a+26)),r=ein(P(f,b,b+12));if(f<a||r>=1)return;wort(t,540,y,Math.min(s,passt(t,940)),{col,sch,al:e*(1-r),dy:(1-e)*46,bl:(1-e)*8+r*10})}
