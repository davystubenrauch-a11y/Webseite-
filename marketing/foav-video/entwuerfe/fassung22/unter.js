// Film "Finde den Unterschied." (Websites)
const NS=['burger','ramen','hotel','bar','cafe','pasta','reise','holz','garten'],DX=1360,DY=910,CM=5,RM=4;
const idx=(c,r)=>(((c+4*r)%9)+9)%9;const HAT={};
window.start=async()=>{await grund();grund2();for(const n of NS){await lad('g'+n,'s/g-'+n+'-voll.png');await lad('a'+n,'s/'+n+'-a.png');await lad('b'+n,'s/'+n+'-b.png');if('burger ramen hotel bar pasta'.includes(n)){await lad('c'+n,'s/'+n+'-c.png');HAT[n]=1}}
 malt('grau',16,512,(x,w,h)=>{x.fillStyle=verlauf(x,h,[[0,'#3a3f47'],[1,'#22262c']]);x.fillRect(0,0,w,h)});malt('hellg',16,512,(x,w,h)=>{x.fillStyle=verlauf(x,h,[[0,'#f1efeb'],[1,'#d5d1ca']]);x.fillRect(0,0,w,h)})};
// Kamera: [f,x,y,z(Abstand: 0 = Originalgroesse),gier,nick,roll]
const C=(c,r)=>[c*DX,r*DY];const Z0=-560;
const KH=[[-30,-1500,-700,-2300,-14,4,-3],[0,-1380,-560,-2000,-12,4,-3],[120,-900,-160,-1500,-4,0,-1],[168,-2300,120,-700,-62,0,-5],[262,-420,60,-620,-50,0,4],[306,0,0,Z0,0,0,0],[352,0,0,Z0+60,0,0,0],[392,0,10,Z0-120,0,0,0],[462,150,60,-4300,9,-5,2],[520,500,20,-3300,14,-2,2],
 [574,DX,0,Z0,-3,0,1],[634,DX+40,6,Z0+90,4,0,-1],[686,2*DX,0,Z0,-4,1,2],[742,2*DX+30,8,Z0+110,5,0,0],[792,2*DX,DY,Z0,0,-5,-2],[842,2*DX-30,DY,Z0+90,-4,2,0],[894,DX,DY,Z0,5,0,-2],[950,DX-20,DY+4,Z0+110,-5,0,1],[1002,-DX,DY,Z0,6,0,2],[1056,-DX+30,DY,Z0+100,-4,0,0],[1136,0,60,-5200,-10,5,-2],[1260,0,0,-6400,8,-4,1],[1420,0,0,-7000,12,-5,1]];
const kamera=t=>{const[x,y,z,gi,ni,ro]=kurve(KH,cl(t,-30,1419));KAM=new DOMMatrix().translate(540,930,0);KAM.rotateAxisAngleSelf(0,0,1,ro);KAM.rotateAxisAngleSelf(1,0,0,ni);KAM.rotateAxisAngleSelf(0,1,0,gi);KAM.translateSelf(-x,-y,z)};
const FL=(c,r)=>{const d=Math.hypot(c*1.2,r);return d<.1?350:392+d*17+hz(c*7+r*13+50)*8};
const dreh=(t,a)=>{const x=t-a;if(x<-14)return 0;if(x<0)return-9*Math.sin((x+14)/14*Math.PI)**1*(1);return 180*(1-Math.exp(-.10*x)*Math.cos(.105*x))};
window.szene=x=>{const t=x;KAM=new DOMMatrix();const wach=weich(P(t,352,430)),aus_=weich(P(t,1212,1262));q('grau',m(540,960),1100,1940);if(wach>0)q('hellg',m(540,960),1100,1940,{a:wach});
 kamera(t);const L=[];for(let r=-RM;r<=RM;r++)for(let c=-CM;c<=CM;c++){const M=m(c*DX,r*DY,0);const s=KAM.multiply(M).m43;if(s>1700)continue;const e=KAM.multiply(M),k=2200/(2200-e.m43);const X=540+(e.m41-540)*k,Y=960+(e.m42-960)*k;if(Math.abs(X-540)>540+1250*k||Math.abs(Y-960)>960+950*k)continue;L.push([e.m43,c,r,M])}
 L.sort((a,b)=>a[0]-b[0]);const nach=[];
 for(const[zz,c,r,M]of L){const n=NS[idx(c,r)],a=FL(c,r),w=dreh(t,a),vorn=w<90,hub=Math.sin(cl(w/180)*Math.PI)*260,bl=2.4*P(Math.abs(zz),5200,9000);const N=M.translate(0,0,hub).rotateAxisAngle(0,1,0,vorn?w:w-180);const nb=2*P(zz,300,1500);
  const hell=mix(.74,1,vorn?0:1)*(vorn?1:1+.25*Math.exp(-Math.max(0,t-a-6)*.09));
  if(vorn){q(0,N.translate(0,26,-3),1280+150,830+150,{col:[0,0,0],sch:80,r:20,a:.4});q('g'+n,N,1280,830,{r:20,hell,bl:nb});continue}
  q(0,N.translate(0,40,-3),1280+200,830+200,{col:[.05,.04,.03],sch:100,r:20,a:.34});q('a'+n,N,1280,830,{r:20,hell,bl:nb});
  const u=fe(t,a+9,.085,.085),v=1-u,ph=hz(c*3+r*5+9)*6.28,sw=Math.sin(t*.028+ph);
  if(n=='hotel'||n=='bar'){}q('b'+n,N.translate(0,0,26*u+2),1700,1250,{bl:nb,a:P(t,a+8,a+14)});
  if(HAT[n])nach.push([N,n,u,v,sw,nb,a,c,r])
  if(HAT[n]){const z=n=='hotel'?40:150;const E=N.translate(0,0,z*u+4);const rz=n=='pasta'?t*.16+v*-90:n=='hotel'?0:sw*1.6+v*-25,s=n=='hotel'?1.0:.35+.65*u+(n=='hotel'?0:.02*sw);
   const px={burger:[-3,186],ramen:[370,98],bar:[305,91],pasta:[450,14],hotel:[0,0]}[n],O=E.translate(px[0],px[1],0).rotateAxisAngle(0,0,1,rz).scale(s,s,s).translate(-px[0],-px[1],0);const A=P(t,a+6,a+11);
   if(n!='hotel')q('c'+n,N.translate(18*u,34*u,6).translate(px[0],px[1],0).rotateAxisAngle(0,0,1,rz).scale(s*1.01,s*1.01,1).translate(-px[0],-px[1],0),1700,1250,{col:[0,0,0],a:.42*A,bl:4.6});
   q('c'+n,O,1700,1250,{a:A,bl:nb})}}
 KAM=new DOMMatrix();
 su(Math.max(P(t,0,4)*(1-P(t,128,150)),P(t,182,196)*(1-P(t,272,292)),P(t,410,424)*(1-P(t,500,520)),P(t,1100,1120)*(1-P(t,1205,1225)))*.95,1150);
 if(aus_>0)q(0,m(540,960),1100,1940,{col:[.972,.972,.965],a:aus_*.94});
 block(t,[['Finde den',140],['Unterschied.',160]],-8,118,1420,{sd:.5});
 block(t,[['Gibt keinen.',180]],186,268,1500,{sd:.5});
 block(t,[['Jetzt schon.',182]],414,496,1520,{sd:.5});
 block(t,[['Welche ist',140],['deine?',230]],1104,1206,1400,{sd:.5});
 if(t>1236)ende(t,1236,'Websites aus München.')};
