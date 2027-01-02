// Film "Noch." Fassung 2: EIN Kameraflug durch echte Raeume (Tiefe je Clipbild), Schrift steht im Raum
const CL={
raum:{n:193,da:[0,356],K:[[0,193],[6,186],[44,14],[60,8],[168,8],[180,20],[322,190],[356,193]]},
kueche:{n:154,da:[326,664],K:[[326,1],[474,8],[486,22],[584,112],[612,152],[664,154]]},
villa:{n:193,da:[606,1000],K:[[606,1],[752,6],[776,22],[936,172],[1000,193]]},
pool:{n:298,da:[962,1232],K:[[962,1],[1232,290]]}};
const KK={raum:.26,kueche:.30,villa:0.21667,pool:.22};
const nr=(n,f)=>cl(Math.round(stelle(n,f)),1,CL[n].n);
const TK=new Map();const tief=async(k,u)=>{if(TK.has(k)){TK.get(k).z=ZT;return}const o={z:ZT};TK.set(k,o);const i=new Image();i.src=u;await i.decode();const c=new OffscreenCanvas(i.width,i.height),x=c.getContext('2d',{willReadFrequently:true,colorSpace:'srgb'});x.drawImage(i,0,0);const D=x.getImageData(0,0,i.width,i.height).data,f=new Float32Array(i.width*i.height);for(let j=0;j<f.length;j++)f[j]=(D[j*4]*256+D[j*4+1])/65535;const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.R32F,i.width,i.height,0,g.RED,g.FLOAT,f);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);TI[k]=t};
window.vor=async f=>{ZT=f;const L=[];for(const n in CL){const[a,b]=CL[n].da;if(f<a-1||f>b+1)continue;const i=n4(nr(n,f));L.push(vtex(n,`v/${n}/${i}.jpg`.replace(/^/,'')).catch(e=>{throw e}));}
 // jede Szene haelt genau ein Bild: Schluessel mit Nummer
 await Promise.all(L.map(x=>x));};
const bildlad=async f=>{ZT=f;const L=[];for(const n in CL){const[a,b]=CL[n].da;if(f<a-1||f>b+1)continue;const i=n4(nr(n,f)),k=n+i;L.push(vtex(k,`v/${n}/${i}.jpg`).then(()=>{const t=TX[k]?.t;if(t){g.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.MIRRORED_REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.MIRRORED_REPEAT)}}));L.push(tief(k,n=='villa'?'tn/villaebene.png':`tn/${n}/${n=='pool'?'0001':i}.png`))}await Promise.all(L);for(const[k,o]of VC)if(o.z!=f){if(TX[k]){g.deleteTexture(TX[k].t);delete TX[k]}VC.delete(k)}for(const[k,o]of TK)if(o.z!=f){if(TI[k]){g.deleteTexture(TI[k]);delete TI[k]}TK.delete(k)}};
window.vor=bildlad;
// ---- Schrift im Raum: Buchstabe als Flaeche in Raumeinheiten
const ecke=(M,b,h)=>[[-b/2,-h/2],[b/2,-h/2],[-b/2,h/2],[b/2,h/2]].map(([x,y])=>{const p=M.transformPoint(new DOMPoint(x,y,0));return[p.x,p.y,p.z]});
const PT=prog(`uniform vec3 E[4];uniform vec3 C;uniform mat3 R;uniform vec2 J,L;uniform float S;out vec2 uv;void main(){int i=gl_VertexID;uv=vec2(i&1,i>>1);vec3 p=R*(E[i]-C);gl_Position=vec4(p.x*2200./540.*S+(J.x+L.x)*p.z,-p.y*2200./960.*S+(J.y+L.y)*p.z,(p.z-.006)/60.*p.z*2.-p.z,p.z);}`,`in vec2 uv;out vec4 o;uniform sampler2D T;uniform vec4 F;uniform float bl,hl;void main(){float a=texture(T,uv,bl).a*F.a;if(a<.004)discard;vec3 c=F.rgb*mix(1.,.80+.20*(1.-uv.y),hl);o=vec4(c,1.)*a;}`);
const flaeche=(t,M,b,h,k,{col=[1,1,1],a=1,bl=0,test=1,hl=0}={})=>{if(a<=.003)return;test?g.enable(g.DEPTH_TEST):g.disable(g.DEPTH_TEST);g.depthMask(false);g.useProgram(PT.p);const u=PT.u;setkam(u,k);g.uniform3fv(u['E[0]'],new Float32Array(ecke(M,b,h).flat()));g.uniform4f(u.F,...col,a);g.uniform1f(u.bl,bl);g.uniform1f(u.hl,hl);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.depthMask(true);g.disable(g.DEPTH_TEST);g.useProgram(VQ.p)};
const UP=1/2200; // 1 Pixel in Tiefe 1
// Zeile: gr = Schriftgroesse in Pixeln bei Abstand 1; (x,y,z) Raum; art: 'hoch' | 'wurf'
const satz3=(T,t,a,r,{x=0,y=0,z=.9,gr=150,k,art='hoch',ry=0,rx=0,st=1.2,dicke=0})=>{mess.font=FO.San;const S=parseFloat(FO.San.split(' ')[1]),q_=gr/S*UP,B=breite(T,gr,'San')*UP;const M0=new DOMMatrix().translate(x,y,z).rotateAxisAngle(0,1,0,ry).rotateAxisAngle(1,0,0,rx);
 const L=[];[...T].forEach((b,i)=>{const e=t-a-i*st;if(e<=-.5||b==' ')return;const G=glyph(b,'San'),pre=mess.measureText(T.slice(0,i+1)).width-G.w-.035*S*i;const u=1-Math.exp(-e*.17)*Math.cos(e*.15),v=1-u,o=ein(P(t,r+i*.5,r+i*.5+13));if(o>=1)return;
  let M=M0.translate(-B/2+(pre+G.w/2)*q_,-gr*.35*UP,0);M=art=='wurf'?M.translate(v*(i-2)*.10,v*.05,-v*.62).rotateAxisAngle(0,1,0,v*(i%2?70:-70)):M.translate(0,v*gr*UP*1.3,v*.18).rotateAxisAngle(1,0,0,v*-100);
  M=M.translate(0,-o*gr*UP*1.2,o*.25).rotateAxisAngle(1,0,0,o*80);L.push([b,M,G,P(e,-.5,3)*(1-o),Math.abs(v)*2.6+o*3])});
 for(const[b,M,G,A,bl]of L){const s=TX['g.San'+b];if(!s)continue;flaeche(s.t,M.translate(.002,.005,.004),G.cw*q_,G.ch*q_,k,{col:[0,0,0],a:A*.42,bl:4,test:0})}
 for(const[b,M,G,A,bl]of L){const s=TX['g.San'+b];if(!s)continue;flaeche(s.t,M,G.cw*q_,G.ch*q_,k,{a:A,bl:cl(bl,0,3),test:0})}};
let OO;const lochO=(T,gr)=>{const S=parseFloat(FO.San.split(' ')[1]);mess.font=FO.San;const G=glyph('o','San'),pre=mess.measureText('No').width-G.w-.035*S;return[(-breite(T,gr,'San')/2+(pre+G.w/2)*gr/S)*UP,-gr*.27*UP]};
// Wort "Noch.": fliegt rein, Kamera fliegt durch das o (Kamera macht es ueber NO[])
const nochw=(t,a,r,o)=>{if(t<a||t>r+40)return;satz3('Noch.',t,a,1e9,{gr:172,art:'wurf',st:1.6,...o})};
window.start=async()=>{await basis();mess.font=FO.San;for(const b of 'Hierwohntkc.Nsdanu')glyph(b,'San')};
// ---- Kamerafahrten je Raum; dunkel = Abdunklung fuer die Schrift
const NZ=.50,NG=172;const no=lz=>{const[x,y]=lochO('Noch.',NG);return{x:x*1,y}};
const wackel=(t,A)=>A.reduce((s,[a,w])=>s+stoss(t,a,w),0);
// Kamera kreist um einen Punkt im Raum und schaut ihn an
const ORB=(x,y,z,roll=0,[tx,ty,tz]=[0,.16,3.0])=>({x,y,z,roll,gier:Math.atan2(tx-x,tz-z)*57.3,nick:-Math.atan2(ty-y,tz-z)*57.3*0+0});
const NS=1;const SP={
raum:()=>{const o=no();return[[0,{...ORB(.15,.04,1.0,5)}],[22,{...ORB(-.10,.08,.72,-3)}],[46,{x:0,y:0,z:-.05,roll:0}],[112,{x:0,y:-.01,z:.05,gier:0}],[150,{x:o.x*.5,y:o.y*.5,z:.09}],[164,{x:o.x,y:o.y,z:.37,roll:-2}],[172,{x:o.x,y:o.y,z:.60,roll:-4}],[206,{...ORB(-.20,.17,.98,-7)}],[246,{...ORB(.13,.20,.80,5)}],[286,{...ORB(.17,-.04,.92,6)}],[318,{...ORB(-.10,.03,.82,-3)}],[334,{x:.05,y:.04,z:.95,gier:14,roll:-6}],[352,{x:.3,y:.04,z:1.1,gier:66,roll:-10}]]},
kueche:()=>{const o=no();return[[330,{x:-.12,y:0,z:.25,gier:-62,roll:-8}],[356,{x:.0,y:0,z:.02,gier:0,roll:1}],[428,{x:0,y:-.01,z:.07,gier:0}],[460,{x:o.x*.5,y:o.y*.5,z:.10}],[474,{x:o.x,y:o.y,z:.37,roll:2}],[482,{x:o.x,y:o.y,z:.60,roll:5}],[512,{...ORB(.14,.12,.86,5,[.08,.10,3.0])}],[546,{...ORB(-.02,-.08,.72,-4,[.08,.10,3.0])}],[584,{...ORB(.12,.05,.90,4,[.08,.10,3.0])}],[604,{...ORB(.06,.02,.74,0,[.08,.10,3.0])}],[632,{x:.06,y:-.10,z:.80,gier:0,nick:NS*36,roll:-4}]]},
villa:()=>{const o=no();return[[606,{x:0,y:-.05,z:-.02,nick:NS*34,roll:5}],[640,{x:0,y:-.03,z:-.10,nick:0}],[732,{x:.02,y:-.02,z:.03}],[764,{x:o.x*.5,y:o.y*.5-.02,z:.08}],[778,{x:o.x,y:o.y-.02,z:.36,roll:-2}],[786,{x:o.x,y:o.y-.02,z:.58,roll:-4}],[832,{...ORB(-.62,.10,1.35,-6,[0,-.25,4.6])}],[884,{...ORB(.60,-.22,1.95,6,[0,-.25,4.6])}],[934,{...ORB(.25,-.40,2.25,2,[0,-.25,4.6])}],[977,{x:.040,y:-.082,z:3.29}],[990,{x:.040,y:-.06,z:3.62}]]},
pool:()=>[[962,{x:0,y:0,z:-.75}],[977,{x:0,y:0,z:0}],[1000,{x:0,y:-.01,z:.34,roll:1}],[1090,{x:.045,y:.03,z:.44,gier:-1.5,roll:-1}],[1180,{x:-.01,y:.0,z:.56,gier:.5,roll:1}],[1222,{x:-.10,y:-.40,z:2.3,roll:-6}]]};
const SPK={};const KAMR=(n,t)=>{const S=SPK[n]??=SP[n]();const k=kspur(S,t);k.y+=wackel(t,{raum:[[118,.008],[178,.006],[236,.006],[272,.005],[300,.006]],kueche:[[436,.008],[500,.006],[540,.006],[584,.005]],villa:[[740,.008],[812,.02],[852,.02],[905,.02]],pool:[]}[n]);return k};
const DK={raum:t=>.50*P(t,34,52)*(1-weich(P(t,150,172))),kueche:t=>.45*P(t,352,366)*(1-weich(P(t,462,482))),villa:t=>.40*P(t,636,654)*(1-weich(P(t,764,786))),pool:t=>.34*P(t,1000,1030)*(1-P(t,1180,1200))};
const welt=(n,t,a=1)=>{const k=KAMR(n,t),key=n+n4(nr(n,ZT));tiefeweg();const h=1-.5*DK[n](t);gitter(key,k,KK[n],{rand:(t>326&&t<356)||(t>600&&t<642)?3.4:n=='raum'||n=='kueche'?1.5:2.2,I:[h,h*.99,h*.975],a});g.activeTexture(g.TEXTURE0);
 const so=DK[n](t);if(so>0)q('so',m(540,620),1090,1240,{a:so*.8});
 if(n=='raum'){const z=.72;satz3('Hier wohnt',t,36,112,{k,x:0,y:-.177,z,gr:140,ry:0});satz3('keiner.',t,44,114,{k,x:0,y:-.085,z,gr:208});nochw(t,116,150,{k,z:NZ,y:0})}
 if(n=='kueche'){const z=.72;satz3('Hier kocht',t,362,430,{k,x:0,y:-.177,z,gr:140});satz3('keiner.',t,369,432,{k,x:0,y:-.085,z,gr:208});nochw(t,434,462,{k,z:NZ,y:0})}
 if(n=='villa'){const z=.72;satz3('Hier steht',t,644,732,{k,x:0,y:-.177,z,gr:140});satz3('nichts.',t,651,734,{k,x:0,y:-.09,z,gr:214});nochw(t,738,766,{k,z:NZ,y:-.02})}
 if(n=='pool'){satz3('Erst sehen.',t,1026,1180,{k,x:.02,y:-.205,z:1.28,gr:134});satz3('Dann bauen.',t,1086,1180,{k,x:.02,y:-.118,z:1.28,gr:127})}
 return k};
const voll=(f,a)=>{ziehen(ZP[0],f);TX.y={t:ZP[0].t,w:1080,h:1920};q('y',m(540,960),1082,1922,{uv:[0,1,1,0],a})};
// Durchflug Kuechenfenster -> Garten
const FEN=[.035,.20,.175,.48];
window.szene=t=>{KAM=new DOMMatrix();
 if(t<334){welt('raum',t);return}
 if(t<350){const e=P(t,334,350);welt('raum',t);voll(()=>welt('kueche',t),weich(P(e,.25,.75)));return}
 if(t<614){welt('kueche',t);return}
 if(t<626){const e=P(t,614,626);welt('kueche',t);voll(()=>welt('villa',t),weich(e));return}
 if(t<968){welt('villa',t);return}
 if(t<983){welt('villa',t);voll(()=>welt('pool',t),weich(P(t,971,983)));return}
 if(t<1200){welt('pool',t);return}
 if(t<1226){welt('pool',t);ziehen(ZP[0],()=>{papier();logoende(t,1208,'Renderings aus München.')});KAM=new DOMMatrix();const e=aus(P(t,1200,1226));loch(540,700,e*2000,e*2000);return}
 papier();logoende(t,1208,'Renderings aus München.')};
const welt2=(n,t)=>welt(n,t);const zfest=2.6;
