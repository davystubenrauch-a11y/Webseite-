// Film "Das ist kein Mond." (NFC-Platten)
const KB=.41487,ZB_=1.9015,OY=-.13709/ZB_,D0=.72/ZB_,D1=2.79/ZB_;const KA=/*KA*/.37265,ZA_=/*ZA*/.47503;
const HS={w:640,h:1392};const TAP=372;
const nah=e=>{const d=D0*Math.pow(D1/D0,e),a=(D1-d)/(D1-D0);return{x:0,y:OY*a,z:D1-d}}; // e 0 = ganz nah, 1 = ganzer Tisch
const nahA=e=>{const k=nah(e),q=ZB_/ZA_;return{x:0,y:(k.y-OY)*q,z:(k.z-(D1-D0))*q}};
const stern=(x,w,f)=>{x.translate(w/2,w/2);x.beginPath();for(let i=0;i<10;i++){const r=i%2?w*.19:w*.42,a=-Math.PI/2+i*Math.PI/5;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.lineJoin='round';x.lineWidth=w*.07;x.strokeStyle=x.fillStyle='#fff';if(f){x.fill();x.stroke()}else{x.lineWidth=w*.035;x.stroke()}};
window.start=async()=>{await grund();grund2();await raumlad('mond1','mond2','hell','dunkel','l-burger','l-rosa','l-moritz');await lad('hand','b/hand.png');
 malt('stv',256,256,(x,w)=>stern(x,w,1));malt('stl',256,256,(x,w)=>stern(x,w,0));
 malt('ui',64,256,(x,w,h)=>{x.fillStyle=verlauf(x,h,[[0,'#3a1f12'],[.55,'#24130b'],[1,'#140a06']]);x.fillRect(0,0,w,h)});
 malt('glanz',320,696,(x,w,h)=>{const v=x.createLinearGradient(w*.1,0,w*.95,h*.55);v.addColorStop(0,'rgba(255,255,255,.14)');v.addColorStop(.36,'rgba(255,255,255,.05)');v.addColorStop(.365,'rgba(255,255,255,0)');x.fillStyle=v;x.fillRect(0,0,w,h)});
 malt('glut',512,512,(x,w)=>{const v=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);for(let i=0;i<=20;i++){const r=i/20,a=(Math.pow(1-r,5)*.9+Math.pow(1-r,2)*.1)*(r<1?1:0);v.addColorStop(r,`rgba(255,255,255,${a})`)}x.fillStyle=v;x.fillRect(0,0,w,w)});
 malt('ring',512,512,(x,w)=>{const v=x.createRadialGradient(w/2,w/2,w*.36,w/2,w/2,w*.5);v.addColorStop(0,'rgba(255,255,255,0)');v.addColorStop(.72,'rgba(255,255,255,.9)');v.addColorStop(.8,'rgba(255,255,255,.95)');v.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=v;x.fillRect(0,0,w,w)});
 malt('sterne',1400,1400,(x,w,h)=>{for(let i=0;i<170;i++){const r=.7+hz(i+3)**6*2.6;x.fillStyle=`rgba(${i%5?'255,255,255':'255,236,214'},${.25+.7*hz(i+70)})`;x.beginPath();x.arc(hz(i*3.1+1)*w,hz(i*7.7+2)*h,r,0,7);x.fill()}})};
const add=(fn)=>{g.blendFunc(g.ONE,g.ONE);fn();g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)};
// Mond: t2 = Zeit seit Beginn, L = Licht 0..1
const mond=(k,L)=>{gitter('mond1',k,KA);if(L>.003){tiefeweg();ziehen(ZP[0],()=>gitter('mond2',k,KA));TX.live0={t:ZP[0].t,w:W,h:H};q('live0',m(540,960),1080,1920,{uv:[0,1,1,0],a:L})}};
const himmel=(t,a)=>{if(a<=.01)return;add(()=>{q('sterne',m(540+Math.sin(t*.004)*12,470-t*.10,-300),1500,1500,{a:a*.9,uv:[0,0,1,1]})});q('su',m(540,930),1100,420,{a:0})};
const sonne=(x,y,s,a)=>add(()=>{q('glut',m(x,y),900*s,900*s,{a:a*.75,col:[.92,.96,1]});q('glut',m(x,y),2600*s,70*s,{a:a*.8,col:[.8,.9,1]});q('glut',m(x,y),170*s,170*s,{a:a})});
// Ringe auf dem Tisch: Mitte u,v mit Hoehenverhaeltnis
const PL=[540,1183];
const ringe=(t,a,st=1)=>{for(let i=0;i<3;i++){const u=P(t,a+i*9,a+i*9+52);if(u<=0||u>=1)continue;const r=mix(120,1500,1-(1-u)**2.2);add(()=>q('ring',m(PL[0],PL[1]),r*2,r*2*.77,{a:(1-u)**1.6*.55*st,col:[1,.86,.66]}))}};
const handy=(t,M)=>{q(0,M.translate(60,110,-6),760,1560,{col:[0,0,0],sch:130,r:60,a:.55});
 q('ui',M,HS.w+8,HS.h+8,{r:84});const an=P(t,TAP+2,TAP+14);const Z=(s,a,y,g,o={})=>zeile(s,t,a,M.translate(0,y,2),g,{fo:'San',...o});
 if(an<1)q(0,M.translate(0,0,1),HS.w+8,HS.h+8,{r:84,col:[.02,.02,.025],a:1-an});
 Z('12:24',-30,-622,34,{col:[1,1,1]});
 Z('Café Lindner',TAP+10,-470,54,{col:[1,.86,.74]});Z('Wie war’s?',TAP+18,-250,116);
 for(let i=0;i<5;i++){const x=(i-2)*112,e=fe(t,TAP+26+i*3,.13,.12),f=fe(t,500+i*11,.2,.2),weg=P(t,FLUG+i*5,FLUG+i*5+1);q('stl',M.translate(x,-50,2).scale(e,e,1),104,104,{a:.5*cl(e*2)});if(f>0&&weg<1)q('stv',M.translate(x,-50,3).scale(f*1.08,f*1.08,1),104,104,{a:cl(f*3)})}
 const d=fe(t,568,.13,.12);if(d>0){q(0,M.translate(0,210,2).scale(d,d,1),470,150,{r:75,col:[1,.93,.86],a:cl(d*3)});Z('Danke!',572,234,74,{col:[.16,.08,.04]})}
 q('glanz',M.translate(0,0,3),HS.w+8,HS.h+8,{r:84});q('hand',M.translate(-.5,-38,4),1536,2752);q(0,M.translate(0,-636,5),184,54,{r:27,col:[0,0,0]})};
const FLUG=622;
const TR=[718,758,798,838,878],LO=['hell','l-burger','l-rosa','l-moritz'];
const HK=[[296,560,3150,0,-6,20,.9],[330,548,2400,0,-4,30,.9],[366,540,1880,0,0,38,.84],[374,540,1862,0,0,38,.84],[392,540,1900,0,0,34,.84],[446,540,1010,0,0,0,1],[620,540,985,0,1.2,0,1.03],[640,540,960,0,0,-4,1.03],[700,540,3100,0,7,-10,1.0]];
const hm=t=>{const[x,y,z,rz,rx,k]=kurve(HK,cl(t,296,700));return m(x,y,z,{rz,rx,s:k})};
const SW=1060; // Blick kehrt zum Mond zurueck
window.szene=t=>{KAM=new DOMMatrix();const e=io3(P(t,126,214)),zu=P(t,974,SW-4),z2=zu**2.4;
 if(t<150||t>=SW){const s=t>=SW?t-SW:0,rein=t>=SW;const k=rein?{x:.0,y:0,z:.13-.11*aus(P(s,0,130))}:{...nahA(e),x:.02*Math.sin(t*.015)*(1-P(t,118,130)),z:nahA(e).z+.05*P(t,0,126)*(1-P(t,118,140))};
  mond(k,rein?0:weich(P(t,14,128)),t);if(rein)q(0,m(540,960),1100,1940,{col:[0,0,0],a:1-weich(P(s,0,34))});const a=rein?P(s,20,70):1-P(t,118,132);himmel(rein?s:t,a);const sx=rein?330:mix(300,560,weich(P(t,-20,128))),sy=rein?1052:mix(1062,1030,P(t,-20,128));sonne(sx,sy,rein?.55*aus(P(s,4,50)):mix(.75,1.15,P(t,0,110)),rein?.8*P(s,4,40):(1-P(t,112,130)))}
 const bt=t>=128&&t<SW;if(bt){const k0=t<974?nah(e):nah(1-z2);const w=weich(P(t,392,446))*(1-weich(P(t,640,700)));const sch=Math.sin((t-214)*.012);
  const k={...k0,x:k0.x+.03*sch*P(t,214,260)*(1-zu),gier:-1.6*sch*P(t,214,260)*(1-zu),z:k0.z+(.10*P(t,214,372)+.08*w+.06*P(t,700,974))*(1-zu),roll:t>=900?0:0};
  const mal=()=>{const o={bl:w*3.2,hell:1-.30*w};const ce=[.5,.616,1.78/.77*.77];
   if(t<TAP+2)gitter('dunkel',k,KB);else if(t<TAP+74){gitter('dunkel',k,KB,o);tiefeweg();gitter('hell',k,KB,{...o,welle:mix(-.1,1.35,weich(P(t,TAP+2,TAP+70))),ri:[0,0,1],ce:[.5,.616,2.2],n:.02,breit:.03,glut:[1,.72,.4]})}
   else{let i=0;for(const[j,T]of[[1,TR[0]],[2,TR[2]],[3,TR[4]]])if(t>=T)i=j;gitter(LO[Math.max(0,i-(i&&t<[0,TR[0],TR[2],TR[4]][i]+26?1:0))],k,KB,o);if(i&&t<[0,TR[0],TR[2],TR[4]][i]+26){const T=[0,TR[0],TR[2],TR[4]][i];tiefeweg();gitter(LO[i],k,KB,{...o,tn:'hell',welle:mix(-.06,.75,weich(P(t,T,T+25))),ri:[0,0,1],ce:[.5,.616,2.2],n:.015,breit:.02,glut:[1,.9,.75]})}}};
  const ub=P(t,128,146);if(ub<1){ziehen(ZP[1],mal);TX.live={t:ZP[1].t,w:W,h:H};q('live',m(540,960),1080,1920,{uv:[0,1,1,0],a:weich(ub)})}else mal();
  const ds=P(t,SW-34,SW-3);if(ds>0)q(0,m(540,960),1100,1940,{col:[0,0,0],a:weich(ds)});
  ringe(t,TAP,1);for(const T of TR)ringe(t,T,.45);
  if(t>296&&t<702)handy(t,hm(t));
  // Sterne fliegen vom Schirm und fallen auf die Platte
  for(let i=0;i<5;i++){const a=FLUG+i*5,b=a+52,c=TR[i]-24;if(t<a||t>=TR[i]+1)continue;const N=hm(a).translate((i-2)*112,-50,3),x0=N.m41,y0=N.m42,A=(i-2)*.36,x1=540+(i-2)*188,y1=640+(i-2)**2*16;const u=aus(P(t,a,b)),v=ein(P(t,c,TR[i]))**.7;const fl=Math.sin(t*.05+i)*12*P(t,a+20,b);let x=mix(x0,x1,u),y=mix(y0,y1,u)+fl,zz=Math.sin(u*Math.PI)*620,s=mix(.95,1.75,u),rz=(1-u)*-200+Math.sin(t*.04+i)*7;x=mix(x,PL[0],v);y=mix(y,PL[1],v)-Math.sin(v*Math.PI)*90;s*=mix(1,.28,v);
   add(()=>q('glut',m(x,y,zz),380*s,380*s,{a:.28,col:[1,.85,.6]}));q('stv',m(x+6,y+14,zz-2,{rz,s}),118,118,{col:[0,0,0],a:.35,bl:3});q('stv',m(x,y,zz,{rz,ry:(1-u)*360+v*200,s}),118,118,{col:[1,.985,.95]})}}
 so(Math.max(P(t,206,222)*(1-P(t,392,412))*.55,P(t,696,720)*(1-P(t,956,976))*.8),t>650?600:900);
 block(t,[['Das ist',140],['kein Mond.',186]],-8,116,520);
 block(t,[['Das ist',140],['Tisch 4.',230]],204,300,420,{sd:.5});
 block(t,[['Ein Tipp.',230]],318,396,470,{sd:.4});
 block(t,[['Dein Logo drauf.',138]],700,962,400,{sd:.4});
 if(t>=SW+30){const s=t-SW;zeile('foav',t,SW+38,m(540,640,0),300,{fo:'San'});zeile('NFC-Platten aus München.',t,SW+54,m(540,760,0),62,{fo:'San',col:[.76,.79,.84],st:.5})}};
