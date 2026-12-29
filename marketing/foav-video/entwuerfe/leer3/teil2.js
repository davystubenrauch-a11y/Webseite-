// ================= Regie: 780 Bilder = 13 s, Ende geht in den Anfang ueber =================
const BO=1500; // Bodenlinie der Buchstaben
let M;function masse(){if(M)return M;FAM='G';const s=passt('Leer',770),dl=s*.30,a={s,x:70,w:770,d:dl,px:70+770+s*.03+dl/2};
 const s2=passt('Noch.',800),n=breit('N',s2),d2=s2*.60,b={s:s2,x:96,n,d:d2,px:96+n+d2/2-s2*.01,ch:96+n+d2-s2*.0};
 const s3=passt('Schon',850),sc=breit('Sch',s3),d3=s3*.60,e={s:s3,x:104,sc,d:d3,px:104+sc+d3/2-s3*.01,n:104+sc+d3-s3*.0};
 const s4=passt('Echt',585),d4=s4*.30;return M={a,b,e,f:{s:s4,x:112,d:d4,px:112+585+s4*.13+d4/2}}}
const VG=new Map;const vign=()=>{const g=c.createRadialGradient(540,960,760,540,960,1280);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.34)');c.fillStyle=g;c.fillRect(0,0,W,H)};
const nachf=(t,a=.6,b=.2)=>t<=0?0:Math.sin(t*a)*Math.exp(-t*b);
// Aufprall der Kugel laesst alles zittern
const SCHLAG=[[0,1],[72,.7],[780,1],[384,.7]];
const beben=f=>SCHLAG.reduce((s,[a,k])=>s+k*nachf(f-a,.9,.2),0);
function dunkel(y0,al){const g=c.createLinearGradient(0,y0,0,H);g.addColorStop(0,'rgba(6,10,16,0)');g.addColorStop(.4,`rgba(6,10,16,${al})`);g.addColorStop(1,`rgba(6,10,16,${al*1.2})`);c.fillStyle=g;c.fillRect(0,y0,W,H-y0)}
// ---- Scherben
let SH;function scherben(){if(SH)return SH;SH=[];const R=[0,.27,.53,.79,1.0],S=[5,9,13,16];let id=0;const pt=(ri,a)=>[Math.cos(a)*R[ri],Math.sin(a)*R[ri]];
 for(let i=0;i<4;i++)for(let j=0;j<S[i];j++){const w=Math.PI*2/S[i],o=i*.37+rnd(i*31)*.4,jit=(k,q)=>o+(k+(rnd(i*97+k%S[i]+q*13)-.5)*.5)*w;const a0=jit(j,0),a1=j==S[i]-1?jit(0,0)+Math.PI*2:jit(j+1,0),am=(a0+a1)/2;let P0;
  P0=i==0?[[0,0],pt(1,a0),pt(1,am),pt(1,a1)]:[pt(i,a0),pt(i+1,a0),pt(i+1,am),pt(i+1,a1),pt(i,a1),pt(i,am)];const cx=P0.reduce((s,p)=>s+p[0],0)/P0.length,cy=P0.reduce((s,p)=>s+p[1],0)/P0.length;id++;
  const sp=mix(.5,1.6,rnd(id*3.1))*(1.15-.25*Math.hypot(cx,cy));SH.push({p:P0,cx,cy,vx:(cx+(rnd(id)-.5)*.35)*sp,vy:(cy+(rnd(id+50)-.5)*.35)*sp-.10,vz:mix(-.35,1,rnd(id+9)),dr:(rnd(id+70)-.5)*7,kx:mix(3,8,rnd(id+21)),ky:mix(3,8,rnd(id+33)),
   tx:mix(120,960,rnd(id+3)),ty:mix(300,1250,rnd(id+5)),de:rnd(id+81)*14})}SH.sort((a,b)=>a.vz-b.vz);return SH}
function platzen(f,x,y,d,vorn=0){const t=f-T.knall,z=Math.min(t,9)*.62+Math.max(0,Math.min(t,16)-9)*.25+Math.max(0,t-16)*.022; // schnell, dann fast eingefroren
 const e=z/6.3,weg=P(f,T.linie-10,T.linie+26);if(!platzen.o)platzen.o=new OffscreenCanvas(1024,1024);const x2=platzen.o.getContext('2d');if(platzen.f!==1){x2.clearRect(0,0,1024,1024);glas('tag',1024,0,0);x2.drawImage(gcv,0,0);platzen.f=1}
 for(const s of scherben()){if((s.vz>.62)!=!!vorn)continue;const q=io(P(f,T.linie-12+s.de,T.linie+8+s.de)),X0=x+(s.cx*.5+s.vx*e*1.05)*d,Y0=y+(s.cy*.5+s.vy*e*1.25)*d+e*e*30,k=(1+Math.max(-.45,s.vz*e*1.15))*(1-q*.96),px=mix(X0,s.tx,q)+Math.sin(q*Math.PI)*120*s.dr/4,py=mix(Y0,s.ty,q);if(k<=.03)continue;
  const wx=Math.cos(e*s.kx*.6),wy=Math.cos(e*s.ky*.5),bl=Math.max(0,s.vz*e-.75)*16;c.save();c.translate(px,py);c.rotate(s.dr*e*.55+q*3);c.scale(k*(Math.abs(wx)<.12?.12:wx),k*(Math.abs(wy)<.12?.12:wy));if(bl>1)c.filter=`blur(${bl}px)`;
  c.beginPath();s.p.forEach((p,i)=>{const a=(p[0]-s.cx)*d/2,b=(p[1]-s.cy)*d/2;i?c.lineTo(a,b):c.moveTo(a,b)});c.closePath();
  c.save();c.translate(d*.012,d*.014);c.fillStyle='rgba(120,170,175,.75)';c.fill();c.restore();
  c.save();c.clip();c.drawImage(platzen.o,-(s.cx+1)*d/2,-(s.cy+1)*d/2,d,d);const gz=Math.pow(Math.abs(Math.sin(e*s.kx*1.1+s.dr)),10)*.75;c.fillStyle=`rgba(255,255,255,${gz})`;c.fillRect(-d,-d,2*d,2*d);c.restore();
  c.lineWidth=2.4/Math.max(k,.3);c.strokeStyle='rgba(255,255,255,.9)';c.stroke();c.restore()}
 if(vorn)return;
 // Splitterstaub
 for(let i=0;i<150;i++){const a=rnd(i+400)*6.283,v=mix(.2,1.9,Math.pow(rnd(i+700),.7)),r=v*e*d*1.0,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*1.1+e*e*70*rnd(i),s=mix(1.5,8,Math.pow(rnd(i+900),3))*(1-weg);if(s<.4)continue;c.save();c.translate(px,py);c.rotate(a*5+e*6*rnd(i+3));c.globalAlpha=.45+.55*Math.pow(Math.abs(Math.sin(e*9*rnd(i+8)+i)),2);c.fillStyle='#f4fbff';c.beginPath();c.moveTo(-s,s*.7);c.lineTo(s*.9,s*.3);c.lineTo(0,-s);c.fill();c.restore()}}
// ---- Knoepfe
const PILL=[['Mittags',212],['Abends',540],['Nachts',856]],PY=1500;
function pillen(f,al,hell){if(al<=0)return;FAM='G';const q=io(P(f,T.k1,T.k1+20)),r=io(P(f,T.k2,T.k2+20)),x=mix(PILL[0][1],PILL[1][1],q)+(PILL[2][1]-PILL[1][1])*r,sp=Math.sin(q*Math.PI)+Math.sin(r*Math.PI),dr=(Math.sin(P(f,T.k1-7,T.k1+6)*Math.PI)+Math.sin(P(f,T.k2-7,T.k2+6)*Math.PI));
 c.save();c.globalAlpha*=al;c.translate(540,PY);c.scale(mix(.8,1,al),mix(.8,1,al));c.translate(-540,-PY);
 c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=50;c.shadowOffsetY=16;c.beginPath();c.roundRect(46,PY-80,988,160,80);c.fillStyle='rgba(14,18,24,.58)';c.fill();c.restore();c.lineWidth=2;c.strokeStyle='rgba(255,255,255,.28)';c.beginPath();c.roundRect(47,PY-79,986,158,79);c.stroke();
 const lab=cc=>PILL.forEach(([t,xx])=>wort(t,xx,PY+22,64,{col:cc,sch:0}));lab('#fff');const w=316+sp*90,h=130*(1-dr*.09);c.beginPath();c.roundRect(x-w/2,PY-h/2,w,h,h/2);c.fillStyle='#fff';c.fill();c.save();c.clip();lab('#101216');c.restore();c.restore()}
function zeiger(x,y,k,al){if(al<=0)return;c.save();c.globalAlpha=al;c.translate(x,y);c.scale(k,k);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=14;c.shadowOffsetY=8;c.beginPath();for(const[i,p]of[[0,0],[0,30],[8,23],[13.5,35],[19,32.5],[13.5,21],[24,20]].entries())i?c.lineTo(...p):c.moveTo(...p);c.closePath();c.fillStyle='#0b0b0d';c.fill();c.shadowColor='transparent';c.lineWidth=2.4;c.lineJoin='round';c.strokeStyle='#fff';c.stroke();c.restore()}
const T={roll:20,noch:48,schon:104,tauch:152,k1:216,k2:278,echt:360,ring:408,sprung:474,knall:496,nn:502,linie:560,bau:606,klein:712};
const KU={x:540,y:1010,d:820}; // Nachtkugel auf der Wiese
// Kugel ueber die ganze Zeit
function ballA(f){const m=masse(),A=m.a,B=m.b,E=m.e;// bis zum Eintauchen
 const q=weich(P(f,T.roll,T.roll+34)),r=io(P(f,T.schon,T.schon+24)),hop=Math.sin(P(f,T.roll,T.roll+34)*Math.PI),h2=Math.sin(P(f,T.schon,T.schon+24)*Math.PI);let x=mix(A.px,B.px,q),d=mix(A.d,B.d,q);x=mix(x,E.px,r);d=mix(d,E.d,r);
 const aus1=-Math.sin(P(f,T.roll-12,T.roll+2)*Math.PI)*-26;x+=aus1;const sq=nachf(f,.55,.13)*.30*(f<40?1:0)+nachf(f-(T.schon+24),.6,.17)*.14;
 return{x,d,y:BO-d/2-h2*150,rot:-q*Math.PI*2*1+r*Math.PI*2-(aus1/60),sx:1+sq,sy:1-sq}}
function wiese(im,al=1){c.save();c.globalAlpha*=al;voll(IMG[im]);c.restore()}
function szene(f){const m=masse();c.filter='none';c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);FAM='G';
 // ========== 1 Leer. Noch. Schon da. ==========
 if(f<T.tauch+34){const b=ballA(f),A=m.a,B=m.b,E=m.e,tu=P(f,T.tauch,T.tauch+30),te=weich(tu)*.75+tu*tu*.25,zug=weich(P(f,T.schon+18,T.tauch))*.07;
  const z=Math.exp(mix(Math.log(1.16-weich(P(f,-20,70))*.06+zug),Math.log(3000/(E.d)),te)),bb=beben(f);c.save();
  kam(z,mix(540-Math.sin(weich(P(f,18,112))*Math.PI)*34,E.px,P(te,0,.6)),mix(1190+10*Math.sin(f*.03),BO-E.d/2,P(te,0,.6))-bb*7,mix(-.02,.018,weich(P(f,-20,104)))-.02*weich(P(f,104,150))+bb*.004+Math.sin(tu*Math.PI)*.07,540,mix(1130,960,te));
  wiese('grund');
  // Leer: Kugel wirft die Buchstaben um
  {let x=A.x;[...'Leer'].forEach((ch,i)=>{const w=breit(ch,A.s),mx=x+w/2,ta=T.roll+34*[0,.70,.52,.36][i]+(i==0?31:0),t=f-ta,hu=Math.max(0,nachf(f-2-(3-i)*3,.42,.13))*46;if(t<=0)steh(ch,x,BO,A.s,{dy:-hu});else if(t<34){const s=t*1.15;steh(ch,x,BO,A.s,{dx:-s*(9+i*2.5)*(i==0?.7:1),dy:-s*(44-i*3)+s*s*.72,rot:-s*(.045+.02*i),h:1})}x+=w})}
  // Noch.
  if(f>T.noch-2&&f<T.schon+22){const dr=weich(P(f,T.noch+22,T.schon))*46,w=(t,x,a,vx,i)=>{const e=fed(f,a,24),p=ein(P(f,T.schon-2+i*3,T.schon+13+i*3));steh(t,x,BO,B.s,{dx:(1-e)*vx,dy:-(1-e)*520-p*560,al:P(f,a,a+4)*(1-P(p,.6,1)),sy:1+Math.max(0,1-e)*.5-nachf(f-a-11,.6,.2)*.16,rot:p*(i?.5:-.5)})};w('N',B.x,T.noch,-60,0);w('ch.',B.ch,T.noch+7,60,1)}
  // Schon da.
  if(f>T.schon+4){const al=1-P(te,.12,.4),w=(t,x,a,s,y=BO)=>{const e=fed(f,a,24);steh(t,x,y,s,{dy:-(1-e)*620,al:P(f,a,a+4)*al,sy:1+Math.max(0,1-e)*.4-nachf(f-a-11,.6,.2)*.16})};w('S',E.x,T.schon+6,E.s);w('c',E.x+breit('S',E.s),T.schon+9,E.s);w('h',E.x+breit('Sc',E.s),T.schon+12,E.s);w('n',E.n,T.schon+16,E.s);const e=fed(f,T.schon+25,24);if(f>T.schon+25)wort('da.',540,BO-E.s*1.02,E.s*1.0,{dy:-(1-e)*360,al:P(f,T.schon+25,T.schon+30)*al,sy:mix(.5,1,e),sch:.45})}
  const ho=f>=T.tauch-60?1:0;kugel('tag',b.x,b.y,b.d,{rot:b.rot,sx:b.sx,sy:b.sy,boden:BO,z:mix(1.12,.98,te)});
  c.restore();
  const an=P(te,.70,.93);if(an>0){c.save();c.globalAlpha=an;kam(mix(.86,1.14,P(te,.70,1)),540,960);voll(IMG.tag);c.restore();c.fillStyle=`rgba(255,255,255,${.40*Math.sin(an*Math.PI)})`;c.fillRect(0,0,W,H)}}
 // ========== 2 Mittags Abends Nachts ==========
 if(f>=T.tauch+30&&f<T.k2+46){const a=ein(P(f,T.k1,T.k1+26)),n=io(P(f,T.k2,T.k2+46)),za=1.14-aus(P(f,T.tauch+30,T.k1+16))*.09+nachf(f-T.k1,.5,.2)*.012;
  if(n<=0){c.save();kam(za,540,960+Math.sin(f*.02)*8,0);voll(IMG.tag);c.restore();dunkel(1000,.30);FAM='G';
   rolle([['Mittags.',T.tauch+36]],f,1290,900,T.k1+2,{s:260})}
  if(a>0&&n<1){const R=a*1750,yk=PY;const inh=()=>{c.save();kam(1.20-aus(P(f,T.k1,T.k2))*.15,540,960,-.012*(1-aus(P(f,T.k1,T.k2))));voll(IMG.abend);c.restore();dunkel(1000,.42);FAM='K';const s=passt('Abends.',940);[...'Abends.'].reduce((x,t,i)=>{const e=fed(f,T.k1+9+i*2,24);wort(t,x,1290,s,{mitte:0,dy:(1-e)*150,al:P(f,T.k1+9+i*2,T.k1+17+i*2)*(1-P(f,T.k2,T.k2+9)),bl:Math.max(0,1-e)*16,rot:Math.max(0,1-e)*.12});return x+breit(t,s)},70);FAM='G'};
   if(n<=0){c.save();kreis(540,yk,R);c.clip();inh();c.restore();if(a<1){c.save();c.lineWidth=16*(1-a);c.strokeStyle='#fff';c.globalAlpha=.9;kreis(540,yk,R);c.stroke();c.lineWidth=5*(1-a);kreis(540,yk,R*.86);c.stroke();c.restore()}}
   else{// Nacht: Welt zieht sich zur Kugel zusammen
    const zk=1.0;nachtWiese(f,n);const Rn=mix(1200,KU.d/2,n);c.save();kreis(KU.x,mix(960,KU.y,n),Rn);c.clip();inh();c.save();c.globalAlpha=P(f,T.k2,T.k2+14);kam(Math.min(1.05,2.06*Rn/1080),540,mix(960,860,n),0,540,mix(960,KU.y,n));voll(IMG.nacht);c.restore();c.restore();
    kugel('nacht',KU.x,mix(960,KU.y,n),Rn*2.01,{nacht:1,al:P(n,.45,.85),sch:P(n,.8,1),z:1.0})}}
  // Knoepfe und Zeiger
  pillen(f,fed(f,T.tauch+34,22)*(1-P(f,T.k2+18,T.k2+30)));
  const z1=io(P(f,T.tauch+34,T.k1-6)),z2=io(P(f,T.k1+26,T.k2-6)),kd=Math.sin(P(f,T.k1-7,T.k1+7)*Math.PI)+Math.sin(P(f,T.k2-7,T.k2+7)*Math.PI);zeiger(mix(mix(1130,590,z1),905,z2),mix(1900,PY+16,z1)-Math.sin(z1*Math.PI)*70+Math.sin(z2*Math.PI)*70,3.6*(1-kd*.14),P(f,T.tauch+34,T.tauch+42)*(1-P(f,T.k2+14,T.k2+28)))}
 // ========== 3 Nachts, Echt., Echt? ==========
 if(f>=T.k2+46&&f<T.linie+60)nacht3(f);
 // ========== 4 Linien, Haus, zurueck in die Kugel ==========
 if(f>=T.linie-2)bau4(f);
 vign()}
function nachtWiese(f,n){c.save();kam(1.10+(f-T.k2)*.0003,540,1100,0,540,1100);wiese('gn');c.restore()}
function nachtsWort(f,x,y,r){FAM='G';const s=passt('Nachts.',830),q=fed(f,T.k2+22,28),al=P(f,T.k2+22,T.k2+32);wort('Nachts.',540,KU.y+70,s,{al,dy:(1-q)*120,sy:mix(.6,1,q),bl:(1-P(f,T.k2+22,T.k2+34))*18,sch:.6})}
function nacht3(f){const F=m3(),q=io(P(f,T.echt-10,T.echt+22)),hop=Math.sin(q*Math.PI),ri=P(f,T.ring,T.ring+40),tag=f>T.ring+44;
 const sp=P(f,T.sprung,T.knall),sh=ein(P(f,T.sprung+3,T.knall))*.35+weich(P(f,T.sprung+3,T.knall))*.65;let d=mix(KU.d,F.d,q),x=mix(KU.x,F.px,q),y=mix(KU.y,BO-F.d/2,q)-hop*160;const X1=540,Y1=900,D1=760;d=mix(d,D1,sh);x=mix(x,X1,sh);y=mix(y,Y1,sh)-Math.sin(sh*Math.PI)*120;const w=Math.sin(P(f,T.sprung-14,T.sprung+3)*Math.PI);
 const kn=f>=T.knall,t=f-T.knall,bb=nachf(f-T.echt-22,.9,.2)*.7+(kn?nachf(t+1,1.1,.13)*3:0),zz=1.10+(f-T.k2)*.0003+Math.sin(P(f,T.ring,T.sprung)*Math.PI/2)*.05+(kn?.10*Math.exp(-t*.12)+t*.0006:sh*.05);
 c.save();kam(zz,540,1100-bb*8,bb*.006+mix(0,.02,P(f,T.echt,T.sprung))-(kn?.02:0),540,1100);
 wiese(tag?'grund':'gn');
 // Lichtringe: aus der Nacht wird Tag
 if(ri>0&&!tag){const R=(ein(ri)*.8+ri*.2)*2100;[[1.0,'ga',.0],[.80,'grund',0]].forEach(([k,im])=>{c.save();c.beginPath();c.ellipse(x,BO-20,R*k,R*k,0,0,7);c.clip();wiese(im);c.restore()});for(const[k,l]of[[1,22],[.80,12],[.62,7],[.46,4]]){c.save();c.globalAlpha=(1-ri)*.95;c.lineWidth=l;c.strokeStyle='#fff';c.shadowColor='#fff';c.shadowBlur=40;c.beginPath();c.ellipse(x,BO-20,R*k,R*k,0,0,7);c.stroke();c.restore()}}
 if(f<T.echt+14){c.save();kugel('nacht',x,y,d,{nacht:1,boden:mix(KU.y+KU.d/2,BO,q),rot:-q*Math.PI*2});c.globalAlpha=1-P(f,T.echt-12,T.echt-2);nachtsWort(f);c.restore();}
 // Echt
 {const wg=kn?ein(P(t,0,16)):0;let xx=F.x;const kipp=weich(P(f,T.ring+6,T.ring+26));[...'Echt'].forEach((ch,i)=>{const a=T.echt+4+i*3,e=fed(f,a,24),b=breit(ch,F.s);if(f>a)steh(ch,xx,BO,F.s,{dy:-(1-e)*560-wg*(500+i*160),dx:wg*(i-1.4)*620,rot:wg*(i-1.5)*1.5,al:P(f,a,a+4)*(1-P(wg,.7,1)),sy:1+Math.max(0,1-e)*.4-nachf(f-a-11,.6,.2)*.16-w*.05,h:0});xx+=b});
  // Fragezeichen waechst aus der Kugel, gefuellt mit dem Haus
  const fr=io(P(f,T.ring+14,T.ring+44));if(fr>0&&wg<1){const qx=F.px,qy=BO-F.d*1.18;c.save();c.globalAlpha=1-P(wg,.6,1);c.translate(qx+wg*700,qy-wg*500);c.rotate(wg*2+Math.sin(f*.09)*.015);c.scale(.98,1.04);c.beginPath();c.moveTo(-124,-352);c.bezierCurveTo(-118,-505,122,-505,120,-345);c.bezierCurveTo(118,-215,2,-215,0,-52);const len=690;c.lineCap='round';c.setLineDash([len*fr,2000]);
   c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=34;c.shadowOffsetY=14;c.lineWidth=104;c.strokeStyle='#fff';c.stroke();c.restore();const pt=c.createPattern(IMG.abend,'repeat');pt.setTransform(new DOMMatrix().translate(-300-(f-T.ring)*1.2,-560).scale(.40));c.lineWidth=82;c.strokeStyle=pt;c.stroke();c.translate(-15,-12);c.lineWidth=14;c.strokeStyle='rgba(255,255,255,.5)';c.filter='blur(5px)';c.stroke();c.restore()}}
 if(f>=T.echt+14&&!kn){const nq=1-P(f,T.ring+4,T.ring+30),sq=nachf(f-T.echt-22,.6,.17)*.22+w*.20-Math.sin(sp*Math.PI)*.10,zi=P(f,T.knall-9,T.knall)*Math.sin(f*2.4)*9;if(nq>0)kugel('nacht',x+zi,y,d,{nacht:1,boden:BO,sx:1+sq,sy:1-sq});if(nq<1)kugel('tag',x+zi,y,d,{al:nq>0?1-nq:1,boden:BO,sx:1+sq,sy:1-sq,sch:nq>0?1-nq:1,rot:sh*Math.PI*2,z:1})}
 if(kn){// Knall
  c.fillStyle=`rgba(255,255,255,${.85*Math.exp(-t*.42)})`;c.fillRect(-300,-300,1700,2600);const rr=t*120;c.save();c.globalAlpha=Math.exp(-t*.16)*.8;c.lineWidth=60*Math.exp(-t*.12);c.strokeStyle='#fff';c.filter='blur(6px)';kreis(X1,Y1,380+rr);c.stroke();c.restore();if(f>=T.linie-14)c.fillStyle=`rgba(8,14,26,${.62*P(f,T.linie-14,T.linie)})`,c.fillRect(-300,-300,1700,2600)}
 c.restore();
 if(kn&&f<T.linie-2)platzen(f,X1,Y1,D1);
 if(kn&&f<T.linie){const s=n=>passt(n,930);const e1=fed(f,T.nn,20),e2=fed(f,T.nn+9,20),w2=ein(P(f,T.linie-14,T.linie-2)),wz=1+t*.0009;c.save();c.translate(540,960);c.scale(wz,wz);c.translate(-540,-960);if(f>T.nn)wort('NOCH',540,1000,s('NOCH'),{sch:.6,al:P(f,T.nn,T.nn+4)*(1-w2),sy:mix(1.8,1,cl(e1,0,1.15)),dy:-(1-e1)*260-w2*200,bl:(1-P(f,T.nn,T.nn+7))*24+w2*20});if(f>T.nn+9)wort('NICHT.',540,1000+s('NICHT.')*.86,s('NICHT.'),{sch:.6,al:P(f,T.nn+9,T.nn+13)*(1-w2),sy:mix(1.8,1,cl(e2,0,1.15)),dy:(1-e2)*260+w2*200,bl:(1-P(f,T.nn+9,T.nn+16))*24+w2*20});c.restore()}
 if(kn&&f<T.linie-2)platzen(f,X1,Y1,D1,1)}
const m3=()=>masse().f;
function bau4(f){const A=masse().a,kl=io(P(f,T.klein,T.klein+40)),fall=P(f,T.klein+40,ENDE),u=mix(50,158,P(f,T.bau,T.klein-26)),j=stoss(u)*(f<T.klein-10?1:0),z=1.13-weich(P(f,T.linie,T.klein))*.09;
 if(kl<=0){c.save();kam(z+j*.007,540,mix(1040,960,weich(P(f,T.linie,T.klein)))-j*7,j*.003+mix(-.02,0,weich(P(f,T.linie,T.klein))));haus(f<T.bau?0:u,IMG.tag);const lp=P(f,T.linie,T.linie+38),la=1-P(f,T.klein-52,T.klein-22),da=la;if(la>0){c.fillStyle=`rgba(8,14,26,${.62*(1-P(f,T.bau+4,T.bau+40))})`;c.fillRect(-300,-300,1700,2600);linien(lp,la)}
  const gl=P(f,T.klein-26,T.klein+4);if(gl>0&&gl<1){const gx=mix(-500,1600,gl),g=c.createLinearGradient(gx-260,0,gx+260,160);g.addColorStop(0,'rgba(255,250,230,0)');g.addColorStop(.5,'rgba(255,250,230,.5)');g.addColorStop(1,'rgba(255,250,230,0)');c.save();c.globalCompositeOperation='screen';c.fillStyle=g;c.fillRect(-100,-100,1300,2200);c.restore()}
  c.restore();
  if(f<T.linie+22){platzen(f,540,900,760);platzen(f,540,900,760,1)}
  FAM='G';rolle([['Erst sehen.',T.linie+12],['Dann bauen.',T.bau+10]],f,1560,940,T.klein-8,{sch:.6})}
 else{// Haus zieht sich in die Kugel zusammen, faellt als Punkt neben "Leer"
  const g=f-ENDE,dq=ein(P(f,T.klein+36,ENDE)),q2=weich(P(f,T.klein+30,ENDE)),D1=700,R=mix(1200,D1/2,kl),y0=mix(960,860,kl);c.save();const zz=mix(1.04,1.16+.0,weich(P(f,T.klein,ENDE)))-weich(P(g,-20,70))*.06*1;kam(zz,540,mix(960,1190+10*Math.sin(g*.03),weich(P(f,T.klein,ENDE))),mix(0,-.02,weich(P(f,T.klein,ENDE-20)))+.038*weich(P(g,-20,104)),540,mix(960,1130,weich(P(f,T.klein,ENDE))));
  wiese('grund');{let x=A.x;[...'Leer'].forEach((ch,i)=>{const a=T.klein+22+i*5,e=fed(f,a,24);if(f>a)steh(ch,x,BO,A.s,{dy:-(1-e)*900,al:P(f,a,a+4),sy:1+Math.max(0,1-e)*.4-nachf(f-a-11,.6,.2)*.16});x+=breit(ch,A.s)})}
  const d=mix(R*2,A.d,q2),x=mix(540,A.px,q2),y=mix(y0,BO-A.d/2,dq)-Math.sin(P(f,T.klein+30,ENDE)*Math.PI)*170;
  if(kl<.82){c.save();kreis(540,y0,R);c.clip();kam(Math.min(1,2.06*R/1080),540,mix(960,850,kl),0,540,y0);voll(IMG.tag);c.restore()}
  kugel('tag',x,y,d,{boden:mix(BO+60,BO,q2),al:kl<1?P(kl,.40,.80):1,sch:P(kl,.7,1),rot:q2*Math.PI*2,z:mix(1,1.12,q2)});c.restore()}}
