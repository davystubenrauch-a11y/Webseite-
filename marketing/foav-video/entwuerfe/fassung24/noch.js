// Film "Noch.": leere Raeume, alte Kueche, leere Wiese -> werden vor den Augen fertig
const CL={raum:{hart:1,n:193,da:[0,300],K:[[0,1],[80,6],[104,22],[270,190],[300,194]]},
fahrt:{n:298,da:[268,420],K:[[268,1],[420,230]]},
kueche:{hart:1,n:154,da:[392,660],K:[[392,1],[500,8],[520,22],[640,146],[660,154]]},
haus:{hart:1,n:193,da:[612,905],K:[[612,1],[716,10],[738,32],[866,170],[905,194]]},
villa:{hart:1,n:193,da:[866,1040],K:[[866,1],[886,12],[1006,170],[1040,194]]},
pool:{n:298,da:[1010,1215],K:[[1010,1],[1215,290]]}};
let OW;window.start=async()=>{await basis();// Mitte und Halbachsen des Lochs im o
 const c=new OffscreenCanvas(700,700),x=c.getContext('2d',{willReadFrequently:true});x.font='600 600px San';x.fillText('o',100,500);const d=x.getImageData(0,0,700,700).data,w=x.measureText('o').width,al=(a,b)=>d[((b|0)*700+(a|0))*4+3]>128;const cx=100+w/2;let y0=500;let cy=340;let u=cy,o=cy,l=cx,r=cx;while(!al(cx,u))u++;while(!al(cx,o))o--;const my=(u+o)/2;while(!al(l,my))l--;while(!al(r,my))r++;OW={x:((l+r)/2-100-w/2)/600,y:(my-500)/600,a:(r-l)/2/600,b:(u-o)/2/600}};
// Wort "Noch." mit Schlag; z = Flug durch das o
const GR=372;const oMitte=()=>{const S=300,k=GR/S;mess.font=FO.San;const B=breite('Noch.',GR,'San'),G=glyph('o','San');const pre=mess.measureText('No').width-G.w-.035*S;return[-B/2+(pre+G.w/2)*k+OW.x*GR,OW.y*GR]};
const noch=(t,a,z0,z1,y,neu)=>{const e=fe(t,a,.24,.20),[ox,oy]=oMitte();if(t<a)return;const u=P(t,z0,z1),v=u**2.4,s=Math.exp(v*Math.log(26)),c=weich(cl(u*1.25));
 // o wandert in die Bildmitte, waehrend es waechst
 const X=mix(540+ox,540,c),Y=mix(y+oy,960,c);KAM=new DOMMatrix().translate(X,Y,0).scale(s*mix(2.2,1,e),s*mix(2.2,1,e),1).translate(-ox,-oy,0);
 if(u>0){const r=GR*s;ziehen(ZP[0],()=>neu(t));loch(X,Y,OW.a*r*1.03,OW.b*r*1.03)}
 const k=GR/300;mess.font=FO.San;const B=breite('Noch.',GR,'San');[...'Noch.'].forEach((b,i)=>{const G=glyph(b,'San');const pre=mess.measureText('Noch.'.slice(0,i+1)).width-G.w-.035*300*i;const f=m(-B/2+(pre+G.w/2)*k,-GR*.35);q('g.San'+b,f.translate(0,12,0),G.cw*k,G.ch*k,{col:[0,0,0],a:.32*P(t,a,a+4)*(1-P(u,0,.3)),bl:3.6});q('g.San'+b,f,G.cw*k,G.ch*k,{a:P(t,a,a+3),bl:cl((1-e)*3,0,3)})});KAM=new DOMMatrix()};
const satz=(t,a,r,Z1,Z2,y,s2)=>{zeile(Z1,t,a,m(540,y,0),112,{fo:'San',raus:r,sd:.5,st:.6});zeile(Z2,t,a+6,m(540,y+s2*.98,0),s2,{fo:'San',raus:r+2,sd:.5,st:.9})};
const SZA=t=>{const z=1.02+.07*P(t,0,110)-.05*weich(P(t,104,150))+.05*P(t,150,300);clip('raum',t,m(540,960+stoss(t,92,10),0,{s:z}));if(t<128)q('so',m(540,450),1090,900,{a:.55*(1-weich(P(t,98,126)))})};
const SZB=t=>clip('fahrt',t,m(540,960,0,{s:1.0795+.10*ein(P(t,370,420))}));
const SZC=t=>{clip('kueche',t,m(540,960+stoss(t,506,10),0,{s:1.03+.06*P(t,392,505)-.04*weich(P(t,505,560))+.06*P(t,560,650)}));q('so',m(540,400),1090,800,{a:.5*(1-P(t,505,530))})};
const SZD=t=>{clip('haus',t,m(540,960+stoss(t,722,10)-60*weich(P(t,720,880)),0,{s:1.03+.05*P(t,612,720)+.34*weich(P(t,720,905))}));q('so',m(540,420),1090,840,{a:.5*(1-P(t,735,760))})};
const SZE=t=>clip('villa',t,m(540,960-70*weich(P(t,880,1040)),0,{s:1.05+.55*weich(P(t,872,1040))}));
const SZF=t=>{clip('pool',t,m(540,960,0,{s:1.16-.10*weich(P(t,1010,1215))}));q('so',m(540,450),1090,900,{a:.5*P(t,1030,1060)})};
const nachoben=(t,a,b,X,Y)=>{const e=io(P(t,a,b));ziehen(ZP[1],()=>X(t));ziehen(ZP[0],()=>Y(t));TX.x={t:ZP[1].t,w:1080,h:1920};TX.y={t:ZP[0].t,w:1080,h:1920};q('x',m(540,960-e*1920),1080,1922,{uv:[0,1,1,0]});q('y',m(540,960+(1-e)*1920),1080,1922,{uv:[0,1,1,0]})};
window.szene=t=>{KAM=new DOMMatrix();
 if(t<268){SZA(t);if(t<110)satz(t,-14,64,'Hier wohnt','keiner.',360,250);if(t>=76&&t<128){noch2(t,80,112,690)}return}
 if(t<292){ // Kamera faehrt in den fertigen Raum
  const e=weich(P(t,268,276));SZA(t);ziehen(ZP[0],()=>SZB(t));TX.y={t:ZP[0].t,w:1080,h:1920};q('y',m(540,960),1080,1920,{uv:[0,1,1,0],a:e});return}
 if(t<396)return SZB(t);
 if(t<420)return nachoben(t,396,420,SZB,SZC);
 if(t<604){SZC(t);if(t<520)satz(t,414,464,'Hier kocht','keiner.',330,250);if(t>=476&&t<530)noch2(t,480,514,660);return}
 if(t<630){const e=io(P(t,604,630));ziehen(ZP[1],()=>SZC(t));ziehen(ZP[0],()=>SZD(t));TX.x={t:ZP[1].t,w:1080,h:1920};TX.y={t:ZP[0].t,w:1080,h:1920};q('x',m(540-e*1080,960),1082,1920,{uv:[0,1,1,0]});q('y',m(540+(1-e)*1080,960),1082,1920,{uv:[0,1,1,0]});satz(t,622,680,'Hier steht','nichts.',330,270);return}
 if(t<868){SZD(t);if(t<740)satz(t,622,680,'Hier steht','nichts.',330,270);if(t>=692&&t<746)noch2(t,696,730,660);return}
 if(t<892)return nachoben(t,868,892,SZD,SZE);
 if(t<1012)return SZE(t);
 if(t<1034){const e=aus(P(t,1012,1034));ziehen(ZP[0],()=>SZF(t));SZE(t);loch(540,960,e*1300,e*1300);return}
 if(t<1196){SZF(t);satz2(t);return}
 if(t<1222){ziehen(ZP[0],()=>{papier()});SZF(t);satz2(t);const e=aus(P(t,1196,1222));KAM=new DOMMatrix();loch(540,1920,e*2300,e*2300);if(t>1206)logoende(t,1206,'Renderings aus München.');return}
 papier();logoende(t,1206,'Renderings aus München.')};
const satz2=t=>{zeile('Erst sehen.',t,1036,m(540,430,0),190,{fo:'San',raus:1186,sd:.5,st:.8});zeile('Dann bauen.',t,1086,m(540,640,0),180,{fo:'San',raus:1188,sd:.5,st:.8})};
// Noch. erscheint, steht, fliegt weg
const noch2=(t,a,r,y)=>noch(t,a,r+4,r+30,y,x=>{CUR(x)});let CUR=t=>t<268?SZA(t):t<604?SZC(t):SZD(t);
