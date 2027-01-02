// Fassung 6, ab Bild 404: Man ist IN den Websites. Ebenen liegen echt im Raum, die Kamera fliegt hindurch.
const ENDE6=1640,SB0=316; // S (alte Zeit) = T-SB0 am Ende
const kurve=(K,t)=>{const N=K[0].length,o=[];let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],u=cl((t-a[0])/h),p=K[i-1],n=K[i+2];for(let k=1;k<N;k++){const d=(b[k]-a[k])/h,d0=p?(a[k]-p[k])/(a[0]-p[0]):0,d1=n?(n[k]-b[k])/(n[0]-b[0]):0,s=(x,y)=>x*y<=0?0:2*x*y/(x+y);const m0=s(d0,d)*h,m1=s(d,d1)*h,u2=u*u,u3=u2*u;o.push((2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[k]+(u3-u2)*m1)}return o};
const fe=(f,a,k=.1,w=.1)=>{const x=f-a;return x<=0?0:1-Math.exp(-k*x)*Math.cos(w*x)};const io3=t=>t<.5?4*t**3:1-(-2*t+2)**3/2;
let GR=new DOMMatrix(),GS=1;
const lage=([x,y,z,rx,ry,rz,s])=>{GR=new DOMMatrix().translate(x,y,z);GR.rotateAxisAngleSelf(0,0,1,rz);GR.rotateAxisAngleSelf(1,0,0,rx);GR.rotateAxisAngleSelf(0,1,0,ry);GR.scaleSelf(s,s,s);GS=s};
// Tiefe eines Punktes zur Kamera -> Unschaerfe nah an der Linse und Ausblenden beim Vorbeiflug
const wz=M=>{const p=KAM.multiply(M);return p.m43};
const teil=(t,[x,y,w,h],z=0,o={})=>{const M=GR.multiply(m(x+w/2-640+(o.dx||0),y+h/2-341+(o.dy||0),z,{rx:o.rx||0,ry:o.ry||0,rz:o.rz||0,s:o.s||1}));const Z=wz(M),nah=o.nah?0:P(Z,1500,2050);if(Z>2120)return;q(t,M,w,h,{...o,a:(o.a??1)*(1-nah),bl:(o.bl||0)+2.2*P(Z,900,2000)})};
const wurf2=(t,[x,y,w,h],z,a,o={})=>{const M=GR.multiply(m(x+w/2-640+(o.dx||0)+z*.10,y+h/2-341+(o.dy||0)+z*.16,2,{rz:o.rz||0,s:(o.s||1)*1.02}));if(wz(M)<1200)q('sch.'+t,M,w*1.6,h*1.6,{a:a*.5})};
const fenster=(t,a=1,b=.5)=>{const M=GR;q(0,M.translate(0,46,-3),1280+240,830+240,{col:[0,0,0],sch:130,r:20,a:b*a});q(t,M,1280,830,{r:20,a})};
const welt=(t,a=1,px=0,py=0,z=1.12)=>{if(a>.003)q(t,m(540+px,960+py),W*z,H*z,{a})};
const blende=(l)=>l;
// ------- 1 Berge: Oben. -------
const KH=[[404,540,866,0,0,0,0,2.54],[428,540,872,0,0,0,0,2.46],[474,552,940,0,9,-24,3,.70],[512,535,930,0,4,12,-1,.76],[524,560,960,0,3,12,0,.95],[556,540+273,960,0,0,0,0,9]];
const hotel=t=>{const ex=fe(t,436,.07,.05)*(1-.7*P(t,520,545)),f=t;let K=kurve(KH,Math.min(t,524));if(t>512){const u=P(t,512,557),e=u**2.6,s=.76*Math.pow(13.5,e);const c=mix(0,1,io3(P(t,512,540)));const k=kurve(KH,Math.min(t,512));const ox=273-640,oy=267-46*ex-341;K=[mix(k[0],540-ox*s,c),mix(k[1],960-oy*s,c),0,mix(k[3],0,c),mix(k[4],0,c),mix(k[5],0,c),s]}lage(K);
 const raum=P(t,436,470);welt('w-himmel',1,0,0,1);welt('dunkel',raum);
 const h=1-(1-P(f,384,456))**3,sx=Math.sin((f-400)*.02)*10;const rand=P(t,436,452);
 if(t>430)fenster('f-hotel',1,.55*rand);else teil('bg-hotel',[0,0,1280,756]);
 const hyb=mix(230,0,h)-10*P(f,456,580),hs=mix(1.22,1,h)+.0002*Math.max(0,f-456),runter=io3(P(t,508,540))*900;
 teil('hf',EB['hotel-hf'],30*ex,{dx:sx*.5,dy:mix(184,0,h)+runter*.5});
 // Blick durch das O in die naechste Seite
 const du=P(t,509,522);if(du>0){teil('portal',[273-105,267-154,210,308],60*ex-2,{a:du,dy:-46*ex});teil('pizza',[273-98,267-98,196,196],60*ex-2,{a:du,dy:-46*ex,rz:(t-557)*1.15})};
 for(let i=0;i<5;i++){const u=fe(t,408+i*4,.085,.07),e=EB['hotel-w'+i];const weg=i?P(t,520,536):0;teil('eb.hotel-w'+i,e,60*ex,{dy:(1-u)*460-46*ex,rz:(1-u)*(i%2?8:-8),a:P(t,408+i*4,411+i*4)*(1-weg)})}
 teil('berg',[-190,-40,1640,1171.2],190*ex,{dx:sx,dy:hyb+runter+22*ex,s:hs});
 teil('nebel',[-420,300,2120,420],230*ex,{dx:(f-400)*1.1,dy:mix(160,0,h)+runter,a:.8});
 const ui=(n,a,z,dy)=>{const u=fe(t,a,.1,.09);teil('eb.hotel-'+n,EB['hotel-'+n],z*ex,{dy:(1-u)*dy,a:P(t,a,a+6)*(1-P(t,514,526))})};ui('sub',452,300,120);ui('bu',456,340,160);ui('kopf',450,36,-80)};
// ------- 1b Pizza: sie fuellt das O, wird zum o in Ciao, zerspringt und setzt sich zusammen -------
const PZ=118;const pizza=p=>{welt('w-pizza',1,0,0,1);const u=1-(1-P(p,0,40))**3.2,s=Math.exp(mix(Math.log(3.9),Math.log(.70),u));const k=kurve([[0,0,0,0],[34,9,-26,5],[66,3,12,-2],[96,-2,24,-4],[118,0,0,0]],p);const ve=1-Math.pow(1-u,1);
 lage([540-340*s*(1-ve*ve),960-35*s*(1-ve*ve),0,k[0],k[1],k[2],s]);const ui0=P(p,4,16);
 if(p>1)fenster('f-pizza',P(p,1,7),.34);const pop=fe(p,30,.08,.06);teil('eb.pizza-wort',EB['pizza-wort'],70*pop,{a:P(p,3,10)});
 const ui=(n,a,z,dx,dy)=>{const v=fe(p,a,.1,.09);teil('eb.pizza-'+n,EB['pizza-'+n],z*pop,{dx:(1-v)*dx,dy:(1-v)*dy,a:P(p,a,a+6)*(1-P(p,98,108))})};ui('kopf',20,36,0,-90);ui('li',24,190,-180,0);ui('re',28,190,160,0);
 // auseinander mit Schwung, zurueck mit Anziehung
 const b=(p<80?(1-Math.exp(-.13*Math.max(0,p-46))*Math.cos(.10*Math.max(0,p-46))):1-ein(P(p,80,94))*1),z0=170*pop,los=P(p,94,118)**2;const rz=p*1.15+28*b+(p>94?los*60:0),cx=mix(980,640,los),cy=mix(376,341,los),gr=1+los*2.79;
 if(b<.004){const Z=z0+los*900;if(los<.3)wurf2('pizza',[700,96,560,560],z0*(1-los*3),.7*(1-los*3.3),{rz});teil('pizza',[cx-280,cy-280,560,560],Z,{rz,s:gr,nah:1});return}
 wurf2('pizza',[700,96,560,560],z0,.7*(1-Math.min(1,b*1.6)),{rz});
 const L=[...Array(8)].map((_,i)=>{const w=(22.5+45*i+rz)*Math.PI/180,X=Math.cos(w),Y=Math.sin(w);return{i,x:cx+b*(X*150-340+X*120),y:cy+b*(Y*620-35),z:z0+b*(120+((i*3)%8)*85)}}).sort((a,b)=>a.z-b.z);
 for(const l of L)teil('stueck'+l.i,[l.x-280,l.y-280,560,560],l.z,{rz:rz+b*(l.i%2?14:-16),rx:b*(hz(l.i)-.5)*50,ry:b*(hz(l.i+7)-.5)*60,s:1+.55*b})};
// ------- 2 Blumen: Wild -------
const KB=[[550,540,960,-3000,26,50,-20,.66],[576,548,985,0,12,34,-7,.69],[618,545,960,0,2,4,0,.73],[660,536,965,0,10,-22,4,.72],[694,534,955,40,2,-34,5,.74],[718,500,900,200,0,-10,2,.86]];
const BF=[['peo-p',560,225,580,420,0,5],['peo-w',960,60,390,300,0,3],['rose2',352,92,190,260,40,7],['rose2',-330,640,380,360,0,1],['rose2',1080,520,330,560,0,2],['peo-w',-40,-470,560,180,20,4],['rose2',820,-430,420,420,-30,6],['peo-p',840,980,620,240,60,8],['peo-w',330,1040,420,520,10,9],['rose2',-220,930,480,160,-20,11],['peo-p',470,-640,380,-60,80,10]];
const blume=t=>{welt('w-blume',1,0,0,1.0);lage(kurve(KB,t));const an=P(t,556,566);
 // Blueten, die an der Kamera vorbeischiessen
 const L=BF.map(([n,x,y,w,z,r,d],i)=>{const T=TX[n],h=w*T.h/T.w,u=fe(t,556+d*1.6,.075,.07),v=1-u;let Z=z+v*-5200,X=x+w/2,Y=y+h/2;X+=v*(hz(i+3)-.5)*3000;Y+=v*(hz(i+33)-.5)*3600;const wi=Math.sin(t*.035+i*1.9);let s=1,a=P(t,555+d,562+d),rz=r+v*-240*(i%2?1:-1)+(t-556)*.11*(i%2?1:-1),hell=z<100?.7:1;
  if(i==0){const e=P(t,686,719)**2;X=mix(X,640,e);Y=mix(Y,400,e);Z+=e*900;s+=e*1.9;rz+=e*50}else if(t>690){const e=P(t,690,722)**2;Z+=e*900;X+=(X-640)*e*.9;Y+=(Y-341)*e*.9}
  return{n,b:[X-w/2,Y-h/2+wi*9,w,h],z:Z,o:{rz,s,a,hell,bl:(z<100?1.2:z>500?1.1:0)+v*1.5},sch:i<5}});
 const hin=L.filter(l=>l.z<0),vor=L.filter(l=>l.z>=0).sort((a,b)=>a.z-b.z);for(const l of hin)teil(l.n,l.b,l.z,l.o);
 if(an>0)fenster('f-blume',an,.6);const wo=fe(t,564,.1,.08);teil('eb.blume-wort',EB['blume-wort'],90*fe(t,590,.08,.06),{dy:(1-wo)*420,rx:(1-wo)*-70,a:P(t,564,569)});
 for(const l of vor)if(l.sch)wurf2(l.n,l.b,l.z*.6,l.o.a*.9,{rz:l.o.rz});
 const ui=(n,a,z,dx,dy)=>{const u=fe(t,a,.1,.09);teil('eb.blume-'+n,EB['blume-'+n],z*fe(t,596,.08,.06),{dx:(1-u)*dx+(n=='li'?95:0),dy:(1-u)*dy,a:P(t,a,a+6)*(1-P(t,700,712))})};ui('kopf',590,36,0,-90);ui('li',594,240,-180,0);
 for(const l of vor)teil(l.n,l.b,l.z,l.o)};
// ------- 3 Patisserie: Macarons kreisen um das Fenster, dann dreht es sich um -------
const KT=[[716,540,-900,-200,70,-30,24,.62],[744,540,985,0,8,26,-6,.68],[790,540,960,0,10,-16,4,.73],[838,540,960,0,2,-28,2,.72],[874,540,960,-120,0,180,0,.80]];
const KE6=[[838,540,960,0,4,-198,2,.72],[874,540,960,0,0,0,0,.72],[892,540,965,0,7,20,-3,.72],[1000,540,985,0,-3,-22,3,.80],[1060,540,985,0,-2,-13,2,.78]];
const MR=[0,1,2,3,4,5,6,7];
const torte=t=>{const raus=P(t,838,868)**2;let K=kurve(KT,t);const dr=P(t,842,876),ry=mix(0,180,io3(dr));const b=kurve(KT,Math.min(t,838));if(t>838)K=[b[0],b[1],-420*Math.sin(dr*Math.PI),b[3]*(1-dr),b[4]+(180-b[4])*io3(dr),b[5]*(1-dr),.72];
 welt('w-torte',1);{const r=P(t,846,872)**1.6*3200;if(r>0)q(0,m(540,960),r,r,{col:[.055,.012,.008],r:r/2.2,sch:Math.max(1,r*.16)});welt('w-essen',P(t,862,874))}lage(K);const sicht=Math.cos(K[4]*Math.PI/180)>0;
 const M=MR.map(i=>{const e=fe(t,730+i*2.5,.07,.065),th=i/8*6.283+(t-740)*.030+raus*1.5,R=(900+raus*2600)*e,n=i%2?'mo':'mu',w=(i%2?250:330)*(.3+.7*Math.min(1,e));const x=Math.cos(th)*R*.52+Math.sin(th)*R*.22,z=Math.sin(th)*R*.80,y=341-Math.cos(th)*R*1.0+Math.sin(t*.06+i)*18;const T=TX[n],h=w*T.h/T.w;return{n,b:[640+x-w/2,y-h/2,w,h],z,o:{rz:i*57+(t-740)*.9*(i%2?1:-1),a:P(t,730+i*2.5,736+i*2.5)*(1-P(t,856,868)),hell:z<0?mix(1,.86,-z/900):1,bl:z<-300?1.1:z>600?.6:0}}}).sort((a,b)=>a.z-b.z);
 for(const l of M)if(l.z<0)teil(l.n,l.b,l.z,l.o);
 if(sicht){fenster('f-torte',1,.32);const wo=fe(t,732,.085,.085);teil('eb.torte-wort',EB['torte-wort'],110*fe(t,766,.08,.06),{dy:(1-wo)*-500,rz:(1-wo)*12,a:P(t,732,737)});
  const G3=[['mo',232,330,260,200,-24],['mo',842,322,236,240,38],['mu',440,388,430,330,6]];for(const[n,x,y,w,z,r]of G3){const T=TX[n],h=w*T.h/T.w,u=fe(t,740+z*.03,.09,.08),o={dy:(1-u)*700+Math.sin(t*.05+z)*8,rz:r+(1-u)*160+Math.sin(t*.035+z)*5,a:P(t,740+z*.03,744+z*.03)};const Z=z*fe(t,770,.07,.05);wurf2(n,[x,y,w,h],Z,.5*o.a,o);teil(n,[x,y,w,h],Z,o)}
  const ui=(n,a,z,dx,dy)=>{const u=fe(t,a,.1,.09);teil('eb.torte-'+n,EB['torte-'+n],z*fe(t,780,.08,.06),{dx:(1-u)*dx,dy:(1-u)*dy,a:P(t,a,a+6)})};ui('kopf',772,36,0,-90);ui('li',776,200,-180,0);ui('re',780,200,180,0)}
 else glutSeite(t,[K[0],K[1],K[2],K[3],K[4]-180,K[5],K[6]]);
 for(const l of M)if(l.z>=0)teil(l.n,l.b,l.z,l.o)};
// ------- 4 Restaurant: ruhig, dunkel -------
const glutSeite=(t,K)=>{lage(K);fenster('f-essen',1,.9);const pop=fe(t,876,.05,.04);const fl=.90+.07*Math.sin(t*.33)*Math.sin(t*.17);
 teil('eb.essen-wort',EB['essen-wort'],70*pop,{hell:fl*mix(.35,1,P(t,872,900))});
 // Karamellfaden reicht bis weit nach oben
 const e=EB['essen-eis'],s=mix(1.12,1.42,weich(P(t,872,1030))),o={s,hell:mix(.5,1,P(t,868,896)),dy:-70};const Z=260*pop,fh=3050/GS/s*(1-.45*P(t,1018,1050)**2);
 {const E=fh*P(t,866,886),M=GR.multiply(m(e[0]+e[2]/2-640,e[1]+e[3]/2-341-70,Z,{s})).multiply(m(0,-E/2,0));q('eis2',M,e[2],e[3]+E,{uv:[0,-E/e[3],1,1],hell:o.hell})}
 teil(0,[-90,470,700,420],262*pop,{col:[.02,.006,.004],sch:130,a:.62*P(t,890,910)});teil(0,[850,500,560,360],262*pop,{col:[.02,.006,.004],sch:120,a:.72*P(t,896,916)});
 const ui=(n,a,z,dx,dy,f=0)=>{const u=fe(t,a,.08,.07);teil('eb.essen-'+n,EB['essen-'+n],z*pop,{dx:(1-u)*dx+f*pop,dy:(1-u)*dy,a:P(t,a,a+10)})};ui('kopf',890,36,0,-60);ui('li',896,270,-120,0,70);ui('re',904,270,120,0)};
const schwenk=t=>io3(P(t,992,1046))*3300;
// ------- 5 Haus: Nacht wird Tag -------
const KN=[[1000,540,900,0,0,30,-5,.70],[1046,545,905,0,7,20,-3,.70],[1100,540,890,0,8,-2,0,.72],[1164,540,880,0,7,-17,2,.73],[1240,540,880,0,0,0,0,.73]];
const tagU=t=>io3(P(t,1068,1142));
const haus=(t,K)=>{lage(K);const e=tagU(t),nA=1-P(e,.02,.42),aA=1-P(e,.45,.92);fenster('f-haus',1,.55);teil('hi-tag',[0,0,1280,756],0);teil('hi-abend',[0,0,1280,756],0,{a:aA});teil('hi-nacht',[0,0,1280,756],0,{a:nA});
 const pop=fe(t,1034,.06,.05);teil('eb.haus-wort',EB['haus-wort'],90*pop,{dy:-34*pop});
 const b=[0,176,1280,580],uv=[0,0,1,580/960],o={uv,s:1+.03*pop};teil('hq-tag',b,210*pop,o);teil('hq-abend',b,210*pop,{...o,a:aA});teil('hq-nacht',b,210*pop,{...o,a:nA});{const o=fe(t,1040,.055,.05)*(1-io3(P(t,1162,1178))),z=210*pop,win=mix(0,-34,o),hp=380;for(const[n,a]of[['hq-tag',1],['hq-abend',aA],['hq-nacht',nA]]){const M=GR.multiply(m(0,176+580-341+290*.03*pop,z,{rx:win*-1,s:1+.03*pop})).multiply(m(0,hp/2,0));q(n,M,1280,hp,{a:a*P(o,0,.12),uv:[0,580/960,1,1]})}teil('unten',[0,470,1280,286],212*pop,{s:1+.03*pop,a:mix(.9,.62,o)})}
 const Z=300*pop;teil('eb.haus-kopf',EB['haus-kopf'],40*pop);teil('eb.haus-li',EB['haus-li'],Z);teil('eb.haus-unten',EB['haus-unten'],Z);
 const p=mix(1,.34,e),x=44+p*1192;teil(0,[44,676,1192,4],Z,{a:.35,r:2});teil(0,[44,676,Math.max(4,p*1192),4],Z,{r:2});const d=P(t,1060,1068)*(1-P(t,1142,1150)),g2=30*(1+.35*d);teil(0,[x-g2/2,678-g2/2,g2,g2],Z+1,{r:g2/2});
 const mn=Math.round(mix(738,1308,(p-.34)/.66)),u=String(mn/60|0).padStart(2,'0')+':'+String(mn%60).padStart(2,'0');zeile(u,1e4,0,GR.multiply(m(1236-52-640,640-341,Z)),46,{fo:'San'})};
const himmel=(t,dy)=>{const e=tagU(t);welt('w-tag',1,0,dy,1.0);welt('w-abend',1-P(e,.45,.92),0,dy,1);welt('w-nacht',1-P(e,.02,.42),0,dy,1)};
const essenHaus=t=>{const s=schwenk(t);q('w-essen',m(540,960+s),W*1.12,H*1.12);if(s>0){// Himmel schiebt sich von oben herein, weicher Uebergang
  q('w-uebergang',m(540,s-747.5),W*1.12,1290);himmel(t,Math.min(0,s-3300))}
 if(s>=3299)himmel(t,0);if(t<1054){const k=kurve(KE6,t);glutSeite(t,[k[0],k[1]+s,...k.slice(2)])}if(s>600){const k=kurve(KN,t);haus(t,[k[0],k[1]+s-3300,...k.slice(2)])}};
// ------- 6 Alle zusammen: Turm aus Websites -------
const TU=['haus','b','blume','essen','pizza','torte','s','cafe','hotel'];
const turm=t=>{const auf=io3(P(t,1164,1214));himmel(t,0);welt('w-turm',P(t,1166,1196),0,0,1);
 const dreh=kurve([[1164,0],[1214,.55],[1290,3.3],[1346,7.2]],t)[0],weg=P(t,1318,1350)**2.2;const L=TU.map((n,i)=>{const th=i*2.513+dreh,y=[0,-1,1,-2,2,-3,3,-4,4][i]*212;const R=560*auf;return{n,i,x:540+Math.sin(th)*R*1.0*(1+weg*3),y:1180+y*auf+(t-1214)*-.35*P(t,1200,1230),z:(Math.cos(th)-1)*R*1.5*1+(-250*auf)+weg*Math.cos(th)*1500-(i?(1-P(t,1166+i*2,1186+i*2))**2*2600:0),c:Math.cos(th),ry:-Math.sin(th)*34*auf}});
 const k=kurve(KN,t);L.sort((a,b)=>a.z-b.z);for(const l of L){if(l.i&&auf<=0)continue;const s=mix(.73,.58,auf);const e=l.i?P(t,1166+l.i*2,1169+l.i*2):1,K=[l.x,l.y-(l.i?0:300*(1-auf)),l.z,mix(k[3],0,auf),l.ry+mix(k[4],0,auf),mix(k[5],-4,auf),s];if(!l.i&&auf<.42){haus(t,K);continue}lage(K);const hell=mix(.42,1,cl((l.c+1)/2*1.15));if(wz(GR)>1900)continue;const a=e*(1-P(wz(GR),1200,1800));
  q(0,GR.translate(0,46,-3),1520,1070,{col:[0,0,0],sch:130,r:20,a:.55*a});q('s-'+l.n,GR,1280,830,{r:20,hell,bl:l.c<-.2?.9:0,a});
  if(l.n=='blume')for(const[n,x,y,w,z,r]of BF.slice(0,4)){const T=TX[n];teil(n,[x,y,w,w*T.h/T.w],z*.5*auf,{rz:r+t*.1,hell,a,bl:l.c<-.2?.8:0})}
  if(l.n=='torte')for(const[n,x,y,w,z,r]of[['mo',232,330,260,200,-24],['mo',842,322,236,240,38],['mu',440,388,430,330,6],['mu',-60,130,210,260,-30],['mo',1140,120,180,200,50]]){const T=TX[n];teil(n,[x,y,w,w*T.h/T.w],z*.6*auf,{rz:r+t*.15,hell,a})}
  if(l.n=='pizza')teil('pizza',[700,96,560,560],110*auf,{rz:t*.9,hell,a,s:1.06,bl:l.c<-.2?.8:0});if(l.n=='cafe')teil('tasse',[690,120,620,509],130*auf,{rz:-20,hell,a,s:1.08});
  if(l.n=='essen'){const e=EB['essen-eis'];teil('eb.essen-eis',e,120*auf,{hell,a,s:1.08,uv:[0,86/2220,1,1]})}}
 {const a=P(t,1196,1216)*(1-P(t,1312,1334));q('schatt-oben',m(540,420),W,840,{a})}
 // die eine leere Seite
 const u=P(t,1322,1368);if(u>0){const e=u**2.4;lage([540,mix(1000,960,u),mix(-5200,0,1-(1-u)**2.2),0,mix(-40,0,u),0,mix(.8,4.2,e)]);GR.translateSelf(0,-37*e,0);q(0,GR.translate(0,46,-3),1520,1070,{col:[0,0,0],sch:130,r:20,a:.6*P(u,0,.1)});q('s-leer',GR,1280,830,{r:20*(1-e),a:P(u,0,.08)})}};
// ------- 7 Ende: zurueck aus dem MacBook -------
const schluss=t=>{const u=1-(1-P(t,1366,1402))**3.4,k=Math.exp(mix(Math.log(5.743),0,u));KAM=new DOMMatrix().translate(mix(540,538,u),mix(804.6,901,u)).scale(k).translate(-538,-901);q('alt',m(540,960),W,H);if(t<1402.6){q(0,m(541,918),160,190,{col:FL,sch:6,r:4});q(0,m(541.4,919.5),6.9,139,{col:[.04,.043,.055]})}KAM=new DOMMatrix()};
const FL=[.972,.972,.968],sb=t=>Math.max(1052,Math.round(t)-350);
const ZE7=[['Keine wie','die andere.',1204,1312,10]];
const schrift6=f=>{for(const[a,b,t,e,d]of ZE7)if(f>=t-1&&f<e+28){const s=Math.min(204,930/breite(b,1,'San')),o={sd:.5,fo:'San'};zeile(a,f,t,m(540,322,0),84,{...o,raus:e,st:.8});zeile(b,f,t+d,m(540,322+s*.93,0),s,{...o,raus:e+1,st:1})}};
const alt_=T=>{const t=T-PZ,u=t+30*weich(P(t,596,656));return u+24*weich(P(u,884,968))};const szene=T=>{if(T<557){hotel(T);return}if(T<557+PZ){pizza(T-557);return}const t=alt_(T);if(t<720)blume(t);else if(t<876)torte(t);else if(t<1164)essenHaus(t);else if(t<1367)turm(t);else schluss(t);
 if(t<586){for(let i=0;i<8;i++){const e=P(t,557+(i*3%8)*.5,580+(i*3%8)*.5)**1.7,w=(22.5+45*i+PZ*1.15+60+e*25)*Math.PI/180;if(e<1)q('stueck'+i,m(540+Math.cos(w)*e*1500,960+Math.sin(w)*e*2000,e*500,{rz:PZ*1.15+60+e*25+e*(i%2?30:-30)}),2250,2250,{bl:e*2})}}
 // Uebergaenge: an der Linse vorbei
 if(t>=720&&t<738){const e=P(t,720,738);const T=TX['peo-p'];q('peo-p',m(540+e*500,960-e*300,1100+e*900,{rz:70+e*40}),1750,1750*T.h/T.w,{a:1-P(e,.45,1),bl:1+e*2})}schrift6(t)};
let AF=-1;window.vor6=async T0=>{const T=alt_(T0);if(T>=1366){const s=sb(T);if(AF!=s){if(TX.alt)g.deleteTexture(TX.alt.t);await lad('alt','../film5/aus/'+String(s).padStart(4,'0')+'.jpg');AF=s}}};
window.bild6=(T,n=14,vs=.5)=>{g.viewport(0,0,W,H);g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,ZA.b);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);const TE=alt_(T);if(TE>1403)n=1;
 for(let i=0;i<n;i++){const t=T+(n>1?((i*.618034+.31)%1-.5)*vs:0);KAM=new DOMMatrix();g.bindFramebuffer(g.FRAMEBUFFER,ZB.b);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.useProgram(VQ.p);g.uniform2f(VQ.u.J,n>1?((i*.755+.25)%1-.5)*1.6/W:0,n>1?((i*.57+.6)%1-.5)*1.6/H:0);szene(t);
  g.bindFramebuffer(g.FRAMEBUFFER,ZA.b);g.blendFunc(g.ONE,g.ONE);g.useProgram(VA.p);g.uniform1f(VA.u.k,1/n);g.uniform1f(VA.u.s,0);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,ZB.t);g.drawArrays(g.TRIANGLES,0,3)}
 g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(VA.p);g.uniform1f(VA.u.k,1);g.uniform1f(VA.u.s,TE>1403?0:1+T%97);g.bindTexture(g.TEXTURE_2D,ZA.t);g.drawArrays(g.TRIANGLES,0,3)};
const malt=(n,w,h,fn)=>{const c=new OffscreenCanvas(w,h),x=c.getContext('2d');fn(x,w,h);tex(n,c)};
const verlauf=(x,h,L,y0=0)=>{const v=x.createLinearGradient(0,y0,0,y0+h);L.forEach(([p,c])=>v.addColorStop(p,c));return v};
window.start6=async()=>{await document.fonts.load(FO.San);malt('weiss',4,4,x=>{x.fillStyle='#fff';x.fillRect(0,0,4,4)});
 for(const a of[['rose2','rose2.png'],['peo-p','peo-p2.png'],['peo-w','peo-w2.png'],['mu','mu2.png'],['mo','mo2.png'],['hq-tag','hq-tag.png'],['hq-abend','hq-abend.png'],['hq-nacht','hq-nacht.png']])await lad(...a);await lad('pizza','pizza.png');await lad('tasse','tasse.png');{const i=new Image();i.src='eb/essen-eis.png';await i.decode();const c=new OffscreenCanvas(i.width,i.height-90);c.getContext('2d').drawImage(i,0,-90);tex('eis2',c);for(const a of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,a,g.CLAMP_TO_EDGE)}for(let i=0;i<8;i++){const S=1400,c=new OffscreenCanvas(S,S),x=c.getContext('2d');x.beginPath();x.moveTo(700,702);x.arc(700,702,990,(45*i)*Math.PI/180,(45*(i+1)+.12)*Math.PI/180);x.closePath();x.clip();x.drawImage(BI.pizza,0,0,S,S);tex('stueck'+i,c)}for(const k in EB)await lad('eb.'+k,'eb/'+k+'.png');for(const s of['b','s','hotel','blume','torte','essen','haus','pizza','cafe','leer'])await lad('s-'+s,'eb/seite-'+s+'.jpg');for(const n of['rose2','peo-p','peo-w','mu','mo','pizza']){const i=BI[n],w=420,h=Math.round(w*i.height/i.width),c=new OffscreenCanvas(w*1.6,h*1.6),x=c.getContext('2d');x.filter='blur(26px) brightness(0)';x.drawImage(i,w*.3,h*.3,w,h);tex('sch.'+n,c)}for(const n of['hq-tag','hq-abend','hq-nacht']){const i=BI[n],c=new OffscreenCanvas(i.width,i.height),x=c.getContext('2d');x.drawImage(i,0,0);x.clearRect(0,0,i.width*.045,i.height*.06);x.clearRect(i.width*.965,0,i.width*.04,i.height*.10);tex(n,c)}{const i=new Image();i.src='eb/hotel-hf.png';await i.decode();const c=new OffscreenCanvas(1701,1255),x=c.getContext('2d');x.drawImage(i,0,0,1701,1255);x.globalCompositeOperation='destination-in';x.fillStyle=verlauf(x,1255,[[0,'#000'],[.5,'#000'],[.72,'transparent'],[1,'transparent']]);x.fillRect(0,0,1701,1255);const r=x.createLinearGradient(0,0,1701,0);r.addColorStop(0,'transparent');r.addColorStop(.1,'#000');r.addColorStop(.9,'#000');r.addColorStop(1,'transparent');x.fillStyle=r;x.fillRect(0,0,1701,1255);tex('hf',c)}
 const bi=async u=>{const i=new Image();i.src=u;await i.decode();return i};
 const berg=await bi('berg-frei.webp');malt('berg',3280,2342,(x,w,h)=>{x.drawImage(berg,0,0,w,h);x.globalCompositeOperation='source-atop';// Dunst unten wie auf der Seite
  const y=(40+378)/1171.2*h;x.fillStyle=verlauf(x,378/1171.2*h,[[0,'rgba(12,16,38,0)'],[.84,'rgba(12,16,38,.85)'],[1,'rgba(12,16,38,.9)']],y);x.fillRect(0,y,w,h);x.globalCompositeOperation='destination-in';const r=x.createLinearGradient(0,0,w,0);r.addColorStop(0,'transparent');r.addColorStop(.09,'#000');r.addColorStop(.91,'#000');r.addColorStop(1,'transparent');x.fillStyle=r;x.fillRect(0,0,w,h);x.fillStyle=verlauf(x,h,[[0,'#000'],[.86,'#000'],[1,'transparent']]);x.fillRect(0,0,w,h)});
 malt('nebel',512,128,(x,w,h)=>{x.scale(1,h/w);const v=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);v.addColorStop(0,'rgba(240,200,214,.55)');v.addColorStop(.5,'rgba(240,200,214,.22)');v.addColorStop(1,'rgba(240,200,214,0)');x.fillStyle=v;x.fillRect(0,0,w,w)});
 const HI=[[0,'#2d4c86'],[.30,'#7f86b8'],[.56,'#eba9a4'],[.70,'#ffcf9f'],[1,'#ffcf9f']];const HG={'hi-tag':[[0,'#5f9fdb'],[.4,'#a9cdee'],[.6,'#e8f1f8'],[1,'#e8f1f8']],'hi-abend':[[0,'#6a74b8'],[.38,'#e9a58f'],[.52,'#ffc79a'],[1,'#ffc79a']],'hi-nacht':[[0,'#14235c'],[.34,'#4a5aa0'],[.48,'#a98fae'],[1,'#a98fae']],'bg-hotel':HI};
 for(const n in HG)malt(n,16,756,(x,w,h)=>{x.fillStyle=verlauf(x,h,HG[n]);x.fillRect(0,0,w,h)});malt('unten',16,286,(x,w,h)=>{x.fillStyle=verlauf(x,h,[[0,'rgba(6,18,30,0)'],[1,'rgba(6,18,30,.92)']]);x.fillRect(0,0,w,h)});
 for(const n of['hotel','blume','torte','essen','haus','pizza']){const l=await bi('eb/leiste-'+n+'.png'),b=['hotel','haus'].includes(n)?null:await bi('eb/bg-'+n+'.jpg');malt('f-'+n,2048,1328,(x,w,h)=>{const k=h/830;if(b)x.drawImage(b,0,74*k,w,h-74*k);else{x.fillStyle=verlauf(x,h-74*k,HG[n=='hotel'?'bg-hotel':'hi-tag'],74*k);x.fillRect(0,0,w,h)}x.drawImage(l,0,0,w,74*k)})}
 malt('schatt-oben',16,512,(x,w,h)=>{x.fillStyle=verlauf(x,h,[[0,'rgba(9,11,18,.96)'],[.55,'rgba(9,11,18,.86)'],[1,'rgba(9,11,18,0)']]);x.fillRect(0,0,w,h)});
 // Raeume
 const R=(n,L,g1)=>malt(n,540,960,(x,w,h)=>{x.fillStyle=verlauf(x,h,L);x.fillRect(0,0,w,h);if(g1){const[cx,cy,r,c]=g1;const v=x.createRadialGradient(cx*w,cy*h,0,cx*w,cy*h,r*h);v.addColorStop(0,c);v.addColorStop(1,c.replace(/[\d.]+\)$/,'0)'));x.fillStyle=v;x.fillRect(0,0,w,h)}});
 R('w-himmel',[[0,'#2d4c86'],[.30,'#7f86b8'],[.56,'#eba9a4'],[.70,'#ffcf9f'],[1,'#ffcf9f']]);R('dunkel',[[0,'#1d3160'],[.42,'#4b5587'],[.56,'#3a3a5c'],[.72,'#171a36'],[1,'#0a0c1e']]);
 R('w-blume',[[0,'#4a021d'],[.5,'#7d0630'],[1,'#33010f']],[.5,.5,.5,'rgba(196,26,76,.95)']);R('w-pizza',[[0,'#ead6b9'],[.5,'#f4e6d0'],[1,'#dfc39a']],[.5,.46,.5,'rgba(255,248,236,.95)']);R('w-torte',[[0,'#ffb3c4'],[.5,'#ffc9d4'],[1,'#f3809d']],[.5,.42,.5,'rgba(255,232,236,.95)']);
 R('w-essen',[[0,'#040101'],[.5,'#1a0503'],[1,'#000']],[.5,.5,.42,'rgba(110,26,16,.85)']);R('w-nacht',[[0,'#0a1236'],[.55,'#1b2962'],[1,'#3a4784']],[.5,.55,.45,'rgba(70,90,170,.5)']);R('w-abend',[[0,'#4d5aa6'],[.5,'#d99a92'],[1,'#f6bd92']]);R('w-tag',[[0,'#4f93d6'],[.5,'#9cc7ec'],[1,'#dbeaf6']],[.5,.5,.45,'rgba(255,255,255,.35)']);
 R('w-uebergang',[[0,'#3a4784'],[.25,'#1b2556'],[.7,'#07091c'],[1,'#040101']]);R('w-turm',[[0,'#0b0d14'],[.55,'#1d2230'],[1,'#07080c']],[.5,.55,.5,'rgba(92,106,140,.55)']);
 malt('portal',582,888,(x,w,h)=>{x.beginPath();x.ellipse(w/2,h/2,w/2,h/2,0,0,7);x.clip();x.fillStyle='#f6ead6';x.fillRect(0,0,w,h);})};
