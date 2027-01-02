// Film "Das ist ein Foto." (Werbevideos)
const K0=.2,K=.26,NA=[.27,.31,.46];const bli=(n,u,v,f,o={},K_=K)=>{const z=zbei(n,u,v,K_),p=pkt(u,v,z);return{x:p[0],y:p[1],z:z*(1-f),...o}};
let S;const WA=(v,s,t)=>[v,s,t/60];
const licht=(n,t,K,k,von,bis,ri,glut=[1,.66,.3])=>{if(t>=bis){gitter(n,k,K);return}gitter(n,k,K,{I:NA});if(t>von){tiefeweg();gitter(n,k,K,{welle:mix(ri.reduce((x,y)=>x+Math.min(0,y),0)-.16,ri.reduce((x,y)=>x+Math.max(0,y),0)+.16,weich(P(t,von,bis))),ri,n:.1,breit:.022,glut})}};
const W0=96;
const bau=()=>{S=[
 {a:0,b:405,K:K0,spur:[[0,{x:0,y:0,z:0}],[W0,{x:0,y:0,z:0}],[190,{x:-.05,y:.06,z:.25,gier:3,roll:-1.5}],[300,{x:.03,y:.12,z:.55,gier:-2,roll:1}],[405,{x:-.02,y:.14,z:.9}]],tor:{r:[.147,.602,.64,.728],von:318,blend:34,weich:5},
  mal(t,k){gitter('pool',k,this.K,{wa:WA(.725,.05*P(t,W0,W0+40),t-W0)})}},
 {a:405,b:640,K:K0,ein:80,spur:[[360,{x:.02,z:.1}],[405,{x:.02,z:.1}],[510,{x:-.1,y:.05,z:.32,gier:3,roll:-1}],[640,{x:-.05,y:.06,z:.6}]],tor:{r:[.28,.522,.412,.645],von:566,blend:34,weich:5},
  mal(t,k){gitter('garten',k,K0,{wa:WA(.655,.05,t)})}},
 {a:640,b:905,K,ein:80,spur:[[600,{z:.02}],[640,{z:.04}],[730,{x:.03,y:.02,z:.1,gier:3.4,nick:-9.5,zoom:1.62,roll:1.5}],[820,{x:-.03,y:.0,z:.2,gier:1.5,nick:-1,zoom:1.12,roll:-1}],[905,{x:.02,y:.03,z:.6}]],tor:{r:[.585,.612,.682,.73],von:832,blend:34,weich:5},
  mal(t,k){licht('halle',t,K,k,668,730,[.9,0,0]);const z=zbei('halle',.77,.905,K)*.99;dampf(.77,.905,z,.13,.17,k,t,.5*P(t,700,730))}},
 {a:905,b:1130,K,ein:80,spur:[[865,{z:.03}],[905,{z:.05,x:.02}],[1000,{x:.09,y:.03,z:.34,gier:-5,roll:1.5}],[1130,{x:-.05,y:-.03,z:.6}]],tor:{r:[.022,.145,.29,.425],von:1056,blend:34,weich:5},
  mal(t,k){licht('stube',t,K,k,930,990,[-.9,0,0])}},
 {a:1130,b:9000,K,ein:80,spur:[[1090,{z:.04}],[1130,{z:.06,x:.02}],[1230,bli('bar',.42,.72,.52,{gier:6,roll:-2})],[1330,{x:.03,y:.03,z:.16,gier:-3}],[1460,{x:0,y:0,z:0}]],mal(t,k){licht('bar',t,K,k,1146,1196,[1,0,0],[1,.45,.15])}}];
 S[0].tor.bild='pool';S[1].tor.bild='garten';S[2].tor.bild='halle';S[3].tor.bild='stube';S.forEach(s=>s.tor&&torz(s))};
window.start=async()=>{await grund();grund2();malt('wand',540,960,(x,w,h)=>{const v=x.createRadialGradient(w*.3,h*.2,40,w*.5,h*.5,h*.75);v.addColorStop(0,'#f4f3f0');v.addColorStop(1,'#cfccc6');x.fillStyle=v;x.fillRect(0,0,w,h)});malt('nacht',16,1024,(x,w,h)=>{x.fillStyle=verlauf(x,h,[[0,'#150d0a'],[1,'#070505']]);x.fillRect(0,0,w,h)});await raumlad('pool','garten','halle','stube','bar');await maske('pool');await maske('garten');bau()};
const TAU=x=>x<300?x:300+(x-300)*1.12;
window.szene=x=>{const t=TAU(x);S[0].K=mix(1,K0,weich(P(t,W0,W0+46)));
 const ab=aus(P(t,1350,1420)),s0=t<300?mix(.735,1.07,io3(P(t,W0-6,W0+44))):1.07,bild=t<W0+46;
 if(t>212&&t<1350)folge(S,t);else{ziehen(ZP[1],()=>folge(S,t));TX.live={t:ZP[1].t,w:W,h:H};
  if(bild){q('wand',m(540,960),1100,1940);const u=io3(P(t,W0-6,W0+44)),M=m(540,960,0,{ry:Math.sin(t*.02-.9)*7*(1-u),rx:2.5*(1-u),rz:mix(-2.2,0,u)}),w=1080*s0,h=1920*s0,b=26;schatten(M,w+b*2,h+b*2,110,.42*(1-u),46);q(0,M,w+b*2,h+b*2,{col:[.99,.99,.985]});q('live',M.translate(0,0,1),w,h,{uv:[0,1,1,0]})}
  else{const s2=1+.07*(1-io3(P(t,W0+40,212)));q('live',m(540,960),1080*s2,1920*s2,{uv:[0,1,1,0],hell:1-.8*P(t,1352,1392),bl:3.2*P(t,1352,1392)})}}
 so(Math.max(P(t,W0+30,W0+50)*(1-P(t,220,250)),P(t,432,450)*(1-P(t,540,560)))*.35,1100);
 su(Math.max(P(t,735,755)*(1-P(t,806,830)),P(t,950,970)*(1-P(t,1040,1060)),P(t,1200,1215)*(1-P(t,1340,1360)))*.85,1000);
 const A=s=>m(0,0);if(t<W0+20){block(t,[['Das ist',120],['ein Foto.',176]],-8,W0-16,620,{sd:.22})}
 block(t,[['Das nicht',150],['mehr.',210]],W0+30,232,560,{sd:.25});
 const wort=(w,a,r,y=1600,g=230)=>block(t,[[w,g]],a,r,y,{sd:.5});
 wort('Hotel.',438,546,560);wort('Café.',722,814);wort('Lokal.',945,1046);wort('Bar.',1196,1250,1600,280);
 block(t,[['Und jetzt',140],['dein Laden.',172]],1262,1344,1500,{sd:.5});
 if(t>1375){zeile('foav',t,1380,m(540,1000,0),300,{fo:'San'});zeile('Werbevideos aus München.',t,1396,m(540,1120,0),62,{fo:'San',col:[.8,.77,.73],st:.5})}};
