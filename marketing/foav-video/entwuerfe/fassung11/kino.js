// ---- Kino-Bausteine Fassung 10 ----
const TI='#0a0b0d',HE='#f4f2ee';
// Clip bildfuellend, mit Handkamera-Atem
function film(o,n,max,{z=1,fx=.5,fy=.5,x=0,y=0,w=W,h=H,rot=0,fil='',al=1}={}){const im=o.includes('.')?B('mat/'+o):clip(o,n,max);if(!im)return;c.save();c.globalAlpha*=al;if(fil)c.filter=fil;c.translate(x+w/2,y+h/2);c.rotate(rot);c.translate(-w/2,-h/2);fuell(im,0,0,w,h,{z:z*(rot?1+Math.abs(rot)*1.9:1),fx,fy});c.restore()}
const schw=(a,col='0,0,0')=>{if(a>0){c.fillStyle=`rgba(${col},${cl(a)})`;c.fillRect(-50,-50,W+100,H+100)}};
function schatten(o=.55,u=.6,m=0){let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(4,5,8,${o})`);g.addColorStop(.42,`rgba(4,5,8,${m})`);g.addColorStop(.62,`rgba(4,5,8,${m})`);g.addColorStop(1,`rgba(4,5,8,${u})`);c.fillStyle=g;c.fillRect(-50,-50,W+100,H+100)}
function vign(a=.5){const g=c.createRadialGradient(540,900,420,540,960,1250);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${a})`);c.fillStyle=g;c.fillRect(-50,-50,W+100,H+100)}
// Aufprall: Zoom-Stoss und Ruettler, klingt ab
const stoss=(f,L,k=.13)=>L.reduce((s,a)=>f>=a?s+k*Math.exp(-(f-a)/7):s,0);
const wackel=(f,L,k=26)=>{let x=0,y=0,r=0;for(const a of L)if(f>=a&&f<a+40){const t=f-a,e=Math.exp(-t/8);x+=Math.sin(t*1.9)*k*e;y+=Math.cos(t*2.3)*k*.8*e;r+=Math.sin(t*1.5)*.006*e}return[x,y,r]};
function mitkam(f,L,fn,{k=.13,r=26,z=1}={}){const[x,y,q]=wackel(f,L,r);c.save();c.translate(540+x,960+y);c.rotate(q);const s=z*(1+stoss(f,L,k)+(L.some(a=>f>=a&&f<a+40)?.02:0));c.scale(s,s);c.translate(-540,-960);fn();c.restore()}
function blitz(f,a,k=.9,d=14,col='255,255,255'){if(f>=a&&f<a+d)schw(k*Math.pow(1-(f-a)/d,2),col)}
// Lichtleck wandert durchs Bild
function leck(f,a,d,col='255,190,140',k=.6){const u=P(f,a,a+d);if(u<=0||u>=1)return;c.save();c.globalCompositeOperation='screen';const x=mix(-500,1580,u),s=Math.sin(u*Math.PI)*k,g=c.createRadialGradient(x,500+u*700,20,x,500+u*700,900);g.addColorStop(0,`rgba(255,244,230,${s})`);g.addColorStop(.35,`rgba(${col},${s*.6})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
// leiser Satz: Buchstaben ruecken zusammen, wird scharf
function leise(t,f,a,b,y,s,{col=HE,x=540,w=900,fam='G',d=34,sch=.5}={}){if(f<a||f>=b+16)return;FAM=fam;const e=aus(P(f,a,a+d)),r=ein(P(f,b,b+16));s=Math.min(s,passt(t,w));c.save();const bl=(1-e)*16+r*14;if(bl>.4)c.filter=`blur(${bl}px)`;c.globalAlpha*=P(f,a,a+d*.6)*(1-r);const sp=mix(.09,-.03,e)+(f-a)*.00001;c.font=s+'px '+FAM;c.letterSpacing=sp*s+'px';if(sch){c.shadowColor=`rgba(0,0,0,${sch})`;c.shadowBlur=s*.3}c.fillStyle=col;const q=c.measureText(t).width-sp*s;c.translate(x,y);const z=1+(f-a)*.00012;c.scale(z,z);c.fillText(t,-q/2,s*.355);c.restore();FAM='G'}
// Knall: Wort schlaegt ein, haelt mit Schub, reisst nach vorn weg
function knall(t,f,a,b,y,s,{col='#fff',x=540,w=960,fam='G',sch=.45,rot=0,l=1}={}){if(f<a||f>=b+10)return;FAM=fam;const e=aus(P(f,a,a+11)),r=ein(P(f,b,b+10));s=Math.min(s,passt(t,w));const z=mix(2.1,1,e)*(1+(f-a)*.0008*l)*(1+r*1.4);c.save();c.translate(x,y);c.rotate(rot);c.scale(z,z);wort(t,0,s*.355,s,{col,sch,al:P(f,a,a+3)*(1-r),bl:(1-e)*14+r*22});c.restore();FAM='G'}
// Reissschwenk: Versatz einer Szene, die bei a kommt und bei b geht
const reiss=(f,a,b,d=11)=>f<a?1:f<a+d*2?(1-aus(P(f,a,a+d*2))):f>b-d?-ein(P(f,b-d,b)):0;
function schieb(o,ri,fn){if(Math.abs(o)>=1)return;c.save();c.translate(ri=='x'?o*(W+40):0,ri=='y'?o*(H+40):ri=='-y'?-o*(H+40):0);fn();c.restore()}
// echtes Handy; mal(w,h) = App, st = Farbe der Statusleiste
const app=(mal,st='#fff',uhr='9:41')=>(w,h)=>{mal(w,h);status(w,h,st,uhr)};
const iph=(L,sch=.45)=>handy(L.map(o=>({...o,mal:app(o.mal,o.st,o.uhr)})),sch);
// Kamera taucht in den Schirm, bis er das Bild fuellt (u 0..1)
const VH=2440,VZ=1.2;
const tauch=(o,u)=>{const e=io(u);return{...o,x:mix(o.x,540,e),y:mix(o.y,960,e),h:o.h*Math.pow(VH/o.h,e),rx:(o.rx||0)*(1-e),ry:(o.ry||0)*(1-e),rz:(o.rz||0)*(1-e)}};
// Fingertipp auf dem Glas
function tipp(x,y,f,a,s=54){const u=P(f,a-10,a),v=P(f,a,a+22);if(u<=0||v>=1)return;c.save();c.globalAlpha*=u*(1-v);c.fillStyle='rgba(255,255,255,.55)';c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=22;kreis(x,y,s*mix(1.5,.82,ein(u))*(1+v*.3));c.fill();c.shadowBlur=0;c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=5;kreis(x,y,s*(1+aus(v)*1.7));c.stroke();c.restore()}
const sz_=(t,x,y,s,col='#fff',mi=0,al=1)=>wort(t,x,y,s,{mitte:mi,col,sch:0,al});
// Reel-Oberflaeche
function reel(w,h,f,name,txt,rund,like=0){let g=c.createLinearGradient(0,h*.62,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');c.fillStyle=g;c.fillRect(0,h*.6,w,h*.4);g=c.createLinearGradient(0,0,0,190);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,190);
 sz_('Reels',44,164,44);c.strokeStyle='#fff';c.lineWidth=4.5;c.lineJoin=c.lineCap='round';rr(w-92,130,50,38,10);c.stroke();kreis(w-67,150,10);c.stroke();
 const x=w-64,p=1+.5*Math.exp(-Math.max(0,f-like)/7)*(like&&f>=like?1:0);c.save();c.translate(x,h-560);c.scale(p,p);c.beginPath();c.moveTo(0,26);c.bezierCurveTo(-46,-4,-30,-36,-12,-30);c.quadraticCurveTo(-3,-28,0,-17);c.quadraticCurveTo(3,-28,12,-30);c.bezierCurveTo(30,-36,46,-4,0,26);if(like&&f>=like){c.fillStyle='#ff2f4f';c.fill()}else c.stroke();c.restore();
 c.beginPath();c.arc(x,h-450,27,Math.PI*.72,Math.PI*2.62);c.lineTo(x-27,h-420);c.closePath();c.stroke();c.beginPath();c.moveTo(x-28,h-352);c.lineTo(x+28,h-366);c.lineTo(x+4,h-312);c.lineTo(x-6,h-338);c.closePath();c.stroke();for(const q of[-16,0,16]){c.fillStyle='#fff';kreis(x+q,h-256,4.5);c.fill()}
 c.save();kreis(74,h-196,34);c.clip();if(rund)fuell(rund,40,h-230,68,68);c.restore();c.lineWidth=3;kreis(74,h-196,35);c.stroke();sz_(name,124,h-183,35);rr(w-300,h-222,140,52,14);c.lineWidth=2.5;c.stroke();sz_('Folgen',w-276,h-186,29);sz_(txt,40,h-112,31,'rgba(255,255,255,.92)');
 c.fillStyle='rgba(255,255,255,.3)';c.fillRect(40,h-66,w-80,4);c.fillStyle='#fff';c.fillRect(40,h-66,(w-80)*((f/420)%1),4)}
// Schluss: Zeichen, Name, eine klare Zeile; die Kamera faellt in den Punkt (schwarz -> Anfang)
function ende(f,a,E,zeile_,{gr=HE,ti=TI}={}){if(f<a)return;c.fillStyle=gr;const in_=aus(P(f,a,a+16));c.save();if(in_<1){c.beginPath();c.arc(540,900,in_*1250,0,7);c.clip()}c.fillRect(0,0,W,H);
 const e=fed(f,a+6,30),u=aus(P(f,a+22,a+48)),r=ein(P(f,E-26,E-1)),s=176;font(250);const tw=c.measureText('foav').width,ges=s+40+tw,x0=540-mix(s,ges,u)/2,px=x0+s/2,py=880;c.translate(mix(px,540,cl(r*3)),mix(py,960,cl(r*3)));const z=(1+(f-a)*.0004)*Math.pow(90,r);c.scale(z,z);c.translate(-px-(1-0)*0,-py);
 c.save();c.translate(px,py);c.rotate((1-e)*-2.6);const k=mix(.2,1,e);c.scale(k,k);c.fillStyle=ti;rr(-s/2,-s/2,s,s,s*.28);c.fill();c.fillStyle=gr;kreis(0,0,s*.295);c.fill();c.fillStyle=ti;kreis(0,0,s*.12);c.fill();c.restore();
 if(u>0&&r<.6){c.save();c.beginPath();c.rect(x0+s+14,600,tw+120,600);c.clip();wort('foav',x0+s+42-(1-u)*tw,py+88,250,{mitte:0,col:ti,sch:0});c.restore();const q=aus(P(f,a+38,a+62));wort(zeile_,540,1130+(1-q)*50,Math.min(84,passt(zeile_,900)),{col:ti,sch:0,al:q,bl:(1-q)*10})}
 c.restore();if(r>.9)schw((r-.9)*10,'10,11,13')}
