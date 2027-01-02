// Film "Das ist ein Foto." -> "Das war ein Foto.": Abzuege werden zu Filmen
const FILMENDE=1330;const CL={
tisch:{n:298,da:[0,340],K:[[0,1],[92,1],[112,14],[330,250]]},
makro:{n:300,da:[296,640],K:[[296,1],[330,26],[640,290]]},
milch:{n:207,da:[440,760],K:[[440,1],[556,1],[572,8],[760,190]]},
theke:{n:207,da:[560,900],K:[[560,1],[712,1],[728,8],[900,180]]},
front:{n:207,da:[700,1010],K:[[700,1],[852,1],[868,8],[1010,150]]}};
// Raster: Spalte, Reihe, Drehung
const PL={tisch:[0,0,-2.2],makro:[0,1,1.6],milch:[-1,0,2.4],theke:[0,-1,-1.5],front:[1,0,1.8],cappu:[-1,-1,-2.6],wein:[1,-1,2.2],zimt:[-1,1,-1.4],vitrine:[1,1,-2.4]};
const GXX=1230,GYY=2120;const ort=n=>[PL[n][0]*GXX,PL[n][1]*GYY];
// Wann lebt welcher Abzug (Beginn des Lichtwischs); am Ende sind alle wieder Fotos und leben gemeinsam auf
const LEB={tisch:84,makro:-99,milch:552,theke:708,front:848};const RUHE=960,ALLE=1092;
const FR0=Math.round(stelle('front',926));for(const n in PL){const e=ALLE+ (PL[n][0]+1)*9+(PL[n][1]+1)*6;CL[n+'2']={n:n in CL?(CL[n].n):240,ord:n,da:[RUHE-60,FILMENDE-70],K:[[0,n=='tisch'?1:n=='makro'?60:n=='front'?FR0:12],[e,n=='tisch'?1:n=='makro'?60:n=='front'?FR0:12],[e+16,n=='tisch'?14:n=='makro'?68:n=='front'?FR0+8:20],[FILMENDE-60,(n=='tisch'?14:n=='makro'?68:n=='front'?FR0+8:20)+(n=='front'?130:150)]]}}
const KAMERA=[ // f, x, y, log(s), rz, rx, ry
[0,10,-70,Math.log(.80),2.2,0,0],[84,0,-40,Math.log(.85),2.2,0,0],[150,0,0,Math.log(1.12),2.2,0,0],[262,0,0,Math.log(1.15),2.2,0,0],[326,-160,60,Math.log(3.9),-6,0,0]];
const K2=[[304,0,GYY,Math.log(1.14),-1.6,0,0],[440,0,GYY,Math.log(1.25),-1.6,0,0],[500,-380,GYY*.62,Math.log(.60),-10,14,-10],[552,-GXX,-30,Math.log(.84),-2.4,0,0],[590,-GXX,0,Math.log(1.12),-2.4,0,0],[640,-GXX,0,Math.log(1.16),-2.4,0,0],[672,-GXX*.55,-GYY*.5,Math.log(.58),12,-12,10],[706,0,-GYY-30,Math.log(.84),1.5,0,0],[744,0,-GYY,Math.log(1.12),1.5,0,0],[786,0,-GYY,Math.log(1.16),1.5,0,0],[816,GXX*.55,-GYY*.5,Math.log(.58),-12,12,10],[848,GXX,-30,Math.log(.84),-1.8,0,0],[884,GXX,0,Math.log(1.12),-1.8,0,0],[930,GXX,0,Math.log(1.16),-1.8,0,0],[1010,0,0,Math.log(.315),4,0,0],[1090,0,0,Math.log(.300),1.5,0,0],[1230,0,0,Math.log(.325),-1.5,0,0]];
const stellen=(K,t)=>{const[x,y,l,rz,rx,ry]=kurve(K,cl(t,K[0][0],K[K.length-1][0])),s=Math.exp(l),w=.25*Math.sin(t*.021)*(s<2?1:0);KAM=new DOMMatrix().translate(540+stoss(t,LEB.tisch,7),960,0).rotateAxisAngle(1,0,0,rx).rotateAxisAngle(0,1,0,ry).rotateAxisAngle(0,0,1,rz+w).scale(s,s,1).translate(-x,-y,0);return s};
const abzug=(n,t,{spaet=false,nackt=false,schat=0}={})=>{const[x,y]=ort(n),M=m(x,y,0,{rz:nackt?0:PL[n][2]}),B=1080,H_=1920;const key=spaet?n+'2':n;
 const e=spaet?ALLE+(PL[n][0]+1)*9+(PL[n][1]+1)*6:LEB[n],wi=n=='makro'&&!spaet?1:P(t,e,e+30);
 const ma=spaet?weich(P(t,RUHE-30,RUHE+20)):1;
 const hub=spaet?10*Math.sin(Math.PI*P(t,e,e+26)):0;
 q(0,m(x+16+hub,y+34+hub*2,-6,{rz:PL[n][2]}),B+150,H_+190,{col:[.16,.12,.08],sch:62+hub*2,r:20,a:.42});
 if(!q0(key,t))return;clip(key,t,M.translate(0,0,hub*3),{b:B+76,h:H_+150,rand:36,matt:ma,wi:spaet&&t<e?0:wi,schat,r:3,uv:n=='cappu'?[0,0,1,1]:[0,0,1,1]})};
const q0=(k,t)=>{const c=stelle(k,t);return TX[k+Math.floor(c)]};
// Bilder der Zweitfassung kommen aus demselben Ordner
window.vor=async f=>{ZT=f;const L=[];for(const n in CL){const[a,b]=CL[n].da;if(f<a-1||f>b+1)continue;for(const d of[-.3,.3]){const c=stelle(n,f+d),i=Math.floor(c);for(const j of[i,Math.min(i+1,CL[n].n)])L.push(vtex(n+j,`v/${CL[n].ord||n}/${n4(j)}.jpg`))}}await Promise.all(L);for(const[k,o]of VC)if(o.z!=f){if(TX[k]){g.deleteTexture(TX[k].t);delete TX[k]}VC.delete(k)}};
window.start=async()=>{await basis();malt('tischp',512,512,(x,w,h)=>{x.fillStyle='#e7e1d7';x.fillRect(0,0,w,h)});
 // Schatten eines Fensters mit Blaettern auf dem Tisch
 malt('fenster',540,960,(x,w,h)=>{x.fillStyle='rgba(70,52,36,.34)';x.fillRect(0,0,w,h);x.globalCompositeOperation='destination-out';x.filter='blur(16px)';x.translate(w*.5,h*.5);x.rotate(-.42);for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){x.fillRect(i*250-100,j*330-140,205,275)}})};
const grundp=t=>{q('pap',m(540,960),1100,1940);q('fenster',m(540+Math.sin(t*.01)*20+t*.03,960,0,{s:1.35}),1080,1920);q('vig',m(540,960),1100,1940,{a:.8})};
const so_=(a,h=900)=>q('so',m(540,h/2),1090,h,{a});
// "ist" klappt zu "war"
const hook=t=>{const g1=190,y=420,r=226;const B=w=>breite(w,g1,'San');const ges=B('Das ist'),k=weich(P(t,88,112)),ges2=B('Das war');const x0=540-mix(ges,ges2,k)/2;
 const zz=(s,x,yy,a,o={})=>zeile(s,t,a,m(x+B(s)/2,yy,0),g1,{fo:'San',raus:r,sd:.5,st:.7,...o});
 zz('Das',x0,y,-20);const xw=x0+B('Das ');const u=P(t,84,97);
 if(t<97){const M=m(xw+B('ist')/2,y,0).translate(0,-60,0).rotateAxisAngle(1,0,0,-92*ein(u)).translate(0,60,0);zeile('ist',999,-20,M,g1,{fo:'San',sd:.5})}
 if(t>=97){const e=fe(t,96,.15,.16);const M=m(xw+B('war')/2,y,0).translate(0,-60,0).rotateAxisAngle(1,0,0,92*(1-e)).translate(0,60,0);if(t<r)zeile('war',999,-20,M,g1,{fo:'San',sd:.5,col:[1,.86,.62]});else zz('war',xw,y,-20)}
 zeile('ein Foto.',t,-12,m(540,y+205,0),214,{fo:'San',raus:r+3,sd:.5,st:.7})};
const wort2=(t,a,r,z1,z2,y=420)=>{zeile(z1,t,a,m(540,y,0),150,{fo:'San',raus:r,sd:.5,st:.6});zeile(z2,t,a+6,m(540,y+200,0),214,{fo:'San',raus:r+3,sd:.5,st:.8})};
const ALL=Object.keys(PL);
const sz1=t=>{grundp(t);stellen(KAMERA,t);abzug('tisch',t,{schat:.62*(1-P(t,228,250))});KAM=new DOMMatrix()};
const sz2=t=>{grundp(t);stellen(K2,t);const sp=t>=RUHE-34;if(sp)for(const n of ALL)abzug(n,t,{spaet:true});else{for(const n of ALL)if(!(n in LEB)||!q0(n,t))leer(n,t);for(const n of['tisch','makro','milch','theke','front'])if(n!='tisch'&&q0(n,t))abzug(n,t)}KAM=new DOMMatrix()};
// Abzuege, die gerade nicht im Mittelpunkt stehen: ruhige Fotos (Standbild)
const ST={};const leer=(n,t)=>{const[x,y]=ort(n),M=m(x,y,0,{rz:PL[n][2]});q(0,m(x+16,y+34,-6,{rz:PL[n][2]}),1230,2110,{col:[.16,.12,.08],sch:62,r:20,a:.42});if(TX['s_'+n])CLIPSTILL(n,M)};
const CLIPSTILL=(n,M)=>{TX['zz1']=TX['s_'+n];CL.zz=CL.zz||{n:1,da:[-9,-9],K:[[0,1]]};clip('zz',0,M,{b:1156,h:2070,rand:36,matt:1,wi:0,r:3,uv:[0,0,1,1]})};
const st0=window.start;window.start=async()=>{await st0();for(const n of ALL){await lad('s_'+n,`still/${n}.jpg`).catch(()=>{})}};
window.szene=t=>{KAM=new DOMMatrix();
 if(t<306){sz1(t);if(t<250)hook(t);return}
 if(t<321){const e=weich(P(t,306,321));ziehen(ZP[0],()=>sz2(t));sz1(t);TX.y={t:ZP[0].t,w:1080,h:1920};q('y',m(540,960,0,{s:1*1.0}),1080,1920,{uv:[0,1,1,0],a:e});return}
 if(t<1214){sz2(t);if(t<460){so_(.55*P(t,340,356)*(1-P(t,430,450)));wort2(t,344,430,'Riechst','du das?')}
  if(t>=556&&t<670)zwei(t,560,636,'Das auch.');if(t>=712&&t<812)zwei(t,716,782,'Und das.');if(t>=852&&t<950)zwei(t,856,924,'Und das hier.');
  if(t>1010){q(0,m(540,960),1090,1930,{col:[.10,.07,.05],a:.50*P(t,1014,1034)*(1-.35*P(t,ALLE,ALLE+30))});if(t<1096){zeile('Deine',t,1022,m(540,860,60),250,{fo:'San',raus:1084,sd:.4,st:.8});zeile('Fotos.',t,1030,m(540,1120,60),270,{fo:'San',raus:1086,sd:.4,st:.8})}
   if(t>=1090){zeile('Dein',t,1098,m(540,850,60),270,{fo:'San',raus:1196,sd:.4,st:.9});zeile('Film.',t,1106,m(540,1160,60),350,{fo:'San',raus:1198,sd:.4,st:.9,col:[1,.90,.72]})}}
  return}
 if(t<1240){ziehen(ZP[0],()=>{papier();logoende(t,1222,'Werbefilme aus deinen Fotos.')});sz2(t);KAM=new DOMMatrix();const e=aus(P(t,1214,1240));loch(540,1920,e*2300,e*2300);return}
 papier();logoende(t,1222,'Werbefilme aus deinen Fotos.')};
const zwei=(t,a,r,s)=>{so_(.5*P(t,a-4,a+12)*(1-P(t,r,r+20)),800);zeile(s,t,a,m(540,440,0),breite(s,190,'San')>940?172:190,{fo:'San',raus:r,sd:.5,st:.8})};
