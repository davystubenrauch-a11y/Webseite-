// Film "Dieses Haus gibt es nicht." (Renderings), 24 s
const KV=.10,KR=.24,U=[0,0,-1],O=[0,0,1];
// ri = [Tiefe, unten, mitte]; negativ geht andersherum
const S=[
 {a:0,b:430,K:KV,spur:[[0,{x:.10,y:.0,z:0,gier:-2.5,roll:-1}],[115,{x:.0,y:.0,z:.35}],[230,{x:-.1,y:-.02,z:.2,gier:1.5}],[330,{x:0,z:.5}],[430,{x:0,z:.7}]],tor:{r:[.334,.212,.586,.386],bild:'villa-n',von:345,blend:40,weich:5},
  mal(t,k){if(t<185)welle('villa-n','wiese',t,KV,k,{von:112,bis:176,ri:[0,1,0],n:.16});else if(t<300)welle('wiese','villa-t',t,KV,k,{von:218,bis:296,ri:[-.35,-1,0],n:.16});else welle('villa-t','villa-n',t,KV,k,{von:300,bis:352,ri:[1,0,0],n:.1,glut:[1,.7,.35]})}},
 {a:430,b:735,K:KR,spur:[[385,{z:0}],[430,{z:0,x:0}],[520,{z:.22,x:-.13,gier:3}],[640,{z:.42,x:.13,gier:-3}],[735,{z:.5}]],tor:{r:[.357,.385,.455,.53],bild:'whg1',von:668,blend:30,weich:4},
  mal(t,k){welle('whg0','whg1',t,KR,k,{von:505,bis:572,ri:[-1,0,0],n:.12})}},
 {a:735,b:1010,K:KR,spur:[[690,{z:0}],[735,{z:0}],[820,{z:.18,x:.11,gier:-3}],[920,{z:.32,x:-.08,gier:2.5}],[1010,{z:.4}]],tor:{r:[.285,.275,.625,.50],bild:'bad2',von:945,blend:30,weich:4},
  mal(t,k){if(t<852)welle('bad0','bad1',t,KR,k,{von:786,bis:846,ri:[0,0,1],n:.14});else welle('bad1','bad2',t,KR,k,{von:866,bis:908,ri:[1,0,0],n:.1})}},
 {a:1010,b:1250,K:.32,spur:[[960,{z:0}],[1010,{z:0}],[1100,{z:.18,x:-.12,gier:3}],[1180,{z:.3,x:.07,gier:-2}],[1250,{z:.4}]],tor:{r:[.53,.375,.655,.53],bild:'caf1',von:1186,blend:30,weich:4},
  mal(t,k){welle('caf0','caf1',t,KR,k,{von:1066,bis:1128,ri:[-1,0,0],n:.12})}},
 {a:1250,b:2000,K:KV,spur:[[1200,{z:.3}],[1250,{z:.3}],[1360,{x:.08,z:.12,gier:-1.5}],[1480,{x:-.02,z:.02}]],mal(t,k){if(t<1385)welle('wiese','villa-a',t,KV,k,{von:1262,bis:1322,ri:[-.35,-1,0],n:.16});else if(t<1432){gitter('villa-a',k,KV);tiefeweg();gitter('hell',k,KV,{tn:'villa-a',welle:mix(-.2,1.35,weich(P(t,1384,1426))),ri:[.35,.8,0],n:.14,breit:.03,glut:[.1,.1,.1]})}}}];
const ENDE7=1500;
window.start=async()=>{await grund();grund2();malt('hell',4,4,x=>{x.fillStyle='#f8f8f7';x.fillRect(0,0,4,4)});await raumlad('wiese','villa-t','villa-a','villa-n','whg0','whg1','bad0','bad1','bad2','caf0','caf1')};
const wort=(w,t,a,r,g=230,y=1610)=>block(t,[[w,g]],a,r,y,{sd:.5});
window.szene=t=>{const wei=P(t,1426,1428);folge(S,t);
 su(Math.max(P(t,0,8)*(1-P(t,250,275)),P(t,455,475)*(1-P(t,620,645)),P(t,755,770)*(1-P(t,905,925)),P(t,1030,1045)*(1-P(t,1150,1170)),P(t,1300,1315)*(1-P(t,1384,1400)))*.8,1050);
 block(t,[['Dieses Haus',104],['gibt es nicht.',168]],-6,104,1420,{sd:.4});
 wort('Noch nicht.',t,182,240,196,1560);
 wort('Leer.',t,462,512);wort('Fertig.',t,540,618);wort('Alt.',t,760,795);wort('Neu.',t,815,898);wort('Heute.',t,1034,1075);wort('Bald.',t,1096,1150);
 block(t,[['Erst sehen.',150],['Dann bauen.',150]],1318,1385,1480,{sd:.4});
 if(wei>0){q(0,m(540,960),1100,1940,{col:[.972,.972,.968],a:wei})}if(t>1408)ende(t,1408,'Renderings aus München.')};
