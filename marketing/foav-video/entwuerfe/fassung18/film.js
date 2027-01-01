// Film "Das ist eine Website." (Fassung 4): jede Website ist eine Welt, die Kamera fliegt hinein und hinaus
const S0=.87,CY=1020,PH=1404;
const SCHNELL=[[100,128],[212,252],[392,424],[530,564],[676,700],[802,834],[868,896],[948,976],[1090,1168],[1232,1262]];
const TK=[[0,'#3a0a0a'],[228,'#4a0d0b'],[246,'#14503a'],[300,'#14503a'],[322,'#7d1a2c'],[346,'#7d1a2c'],[368,'#1f3f96'],[440,'#1f3f96'],[470,'#6a5f9e'],[534,'#6a5f9e'],[560,'#9b123c'],[676,'#9b123c'],[700,'#d2366c'],[806,'#d2366c'],[834,'#4a1408'],[950,'#4a1408'],[976,'#4f8fd6'],[1000,'#4f8fd6'],[1056,'#172a66'],[1090,'#172a66'],[1130,'#1f4df0']];
const farbe=f=>{if(f<=0)return hx(TK[0][1]);for(let i=1;i<TK.length;i++)if(f<TK[i][0]){const u=weich(P(f,TK[i-1][0],TK[i][0])),a=hx(TK[i-1][1]),b=hx(TK[i][1]);return a.map((v,j)=>mix(v,b[j],u))}return hx(TK[TK.length-1][1])};
// ---- Bild-im-Bild: eine Welt wird in eine eigene Flaeche gezeichnet ----
let AKT=null;const WE={};const welt=(n,fn)=>{const Z=WE[n]||(WE[n]=ziel(W,H));TX['w.'+n]={t:Z.t,w:W,h:H};const alt=AKT,ak=KAM;AKT=Z;g.bindFramebuffer(g.FRAMEBUFFER,Z.b);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT);KAM=new DOMMatrix();g.uniform2f(VQ.u.J,0,0);fn();AKT=alt;KAM=ak;g.bindFramebuffer(g.FRAMEBUFFER,(alt||ZB).b);g.uniform2f(VQ.u.J,...(alt?[0,0]:J))};
const uvw=(x0,y0,x1,y1)=>[x0/W,1-y0/H,x1/W,1-y1/H];
const voll=(n,o={})=>q(n,m(540,960),W,H,o);
const kreis=(n,x,y,R)=>{if(R>0)q('w.'+n,m(x,y),2*R,2*R,{uv:uvw(x-R,y-R,x+R,y+R),r:R})};
// Kamera in der Welt: dreht um die Bildmitte, Tiefe wirkt
// weicher Schatten eines Freistellers (eigene, gepolsterte Textur)
const schat=(n,M,w,h,col,a)=>q('sh.'+n,M,w*1.5,h*1.5,{col,a});
const schattenTex=n=>{const i=BI[n],k=300/Math.max(i.width,i.height),w=i.width*k,h=i.height*k,c=new OffscreenCanvas(Math.round(w*1.5),Math.round(h*1.5)),x=c.getContext('2d');x.filter='blur(13px)';x.drawImage(i,w*.25,h*.25,w,h);tex('sh.'+n,c)};
const grund=c=>q(0,m(540,960,-20),W*1.5,H*1.5,{col:hx(c)});
const kam=({x=0,y=0,z=0,ry=0,rx=0,s=1})=>{KAM=m(540,960,z,{ry,rx,s}).translate(-540-x,-960-y)};
// Ebene in Tiefe z, die bei ruhiger Kamera trotzdem an (x,y) in Groesse 1 steht
const eb=(x,y,z=0,o={})=>{const k=(D-z)/D;return m(540+(x-540)*k,960+(y-960)*k,z,{...o,s:(o.s||1)*k})};
const wx=x=>x*.9,wy=y=>258+y*.9;
const wort=(n,fo,z,an,{col=[1,1,1],glow=0,gcol}={})=>{const w=WO[n];[...w.t].forEach((b,i)=>{const G=glyph(b,fo),k=w.px*.9/G.s,o=an(i)||{};if((o.a??1)<=0)return;const M=eb(wx(w.x[i])+G.w*k/2+(o.x||0),wy(w.y)+(G.ch/2-G.g)*k+(o.y||0),z+(o.z||0),{rx:o.rx||0,ry:o.ry||0,rz:o.rz||0,s:o.s||1});if(o.sd)q('g.'+fo+b,M.translate(0,26,-30),G.cw*k,G.ch*k,{col:[0,0,0],a:(o.a??1)*o.sd,bl:5});if(glow)q('g.'+fo+b,M.translate(0,0,-4),G.cw*k,G.ch*k,{a:(o.a??1)*glow,bl:5.6,col:gcol||col});q('g.'+fo+b,M,G.cw*k,G.ch*k,{a:o.a??1,bl:o.bl||0,col:o.col||col,hell:o.hell??1})})};
// Bedienteil auf dem Fenster (Seitenmasse 1200x1560)
const teil=(n,M,{x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1,a=1,bl=0,hell=1,sd=0,col}={})=>{const[X,Y,w,h]=TE[n],N=M.multiply(m((X+w/2+x)*.9-540,(Y+h/2+y)*.9-702,z,{rx,ry,rz,s:s*.9}));if(sd)q(0,N.translate(0,sd*.5,-3),w+sd*2-24,h+sd*2-24,{col:[0,0,0],sch:sd,r:30,a:a*.4});q('t.'+n,N,w,h,{a,bl,hell,...(col?{col}:{})});return N};
let LE;const leiste=()=>{if(LE)return LE;const c=new OffscreenCanvas(2160,112),x=c.getContext('2d');x.scale(2,2);['#6a6d76','#53565e','#42454c'].forEach((f,i)=>{x.fillStyle=f;x.beginPath();x.arc(34+i*28,28,8.5,0,7);x.fill()});x.fillStyle='#2a2c33';x.beginPath();x.roundRect(330,10,420,36,18);x.fill();tex('leiste',c,1080,56);return LE='leiste'};
const schattenF=(M,a)=>q(0,M.translate(0,50,-8),1080+260,1460+260,{col:[0,0,0],sch:130,r:20,a});
const rahmen=(M,a=1,sd=.6,hell=1)=>{if(a<=0)return;if(sd)schattenF(M,sd*a);q(0,M.translate(0,-28,-1.5),1083,PH+59,{col:[.36,.37,.4],r:27,a,hell});q(0,M.translate(0,-28,-1),1080,PH+56,{col:[.095,.1,.115],r:26,a,hell});q(leiste(),M.translate(0,-PH/2-28,0),1080,56,{a,hell})};
// Fenster mit Welt; o = 0 bildfuellend, 1 als Fenster
const fenster=(M,n,o=1,{gl=-9,hell=1,a=1}={})=>{rahmen(M,P(o,.15,.7)*a,.6,hell);const h=mix(H,PH,o);q('w.'+n,M,W,h,{uv:uvw(0,960-h/2,W,960+h/2),r:mix(0,24,o),gl,hell,a});if(o>0&&o<1)q('w.'+n,M,1,1,{a:0})};
const lage=(f,o,{ry=0,rx=0,x=0,y=0,z=0,rz=0,s=1}={})=>m(540+x,mix(960,CY,o)+y,z,{ry:ry*o,rx:rx*o,rz:rz*o,s:mix(1,S0,o)*s});
const wieg=(f,a,b,k=9)=>mix(-k,k,weich(P(f,a,b)));
const maus=(f,M,Wg,K=[],{a=1,z=90,s=1.45}={})=>{if(f<Wg[0][0])return;let i=0;while(i<Wg.length-2&&f>=Wg[i+1][0])i++;const[t0,x,y]=Wg[i],[t1,X,Y]=Wg[i+1]||Wg[i],u=weich(P(f,t0,t1)),bo=Math.sin(u*Math.PI)*-.08*Math.hypot(X-x,Y-y),mx=mix(x,X,u)*.9-540,my=(mix(y,Y,u)+bo)*.9-702;let d=0;for(const k of K){d=Math.max(d,1-Math.abs(f-k)/5);const r=P(f,k,k+26);if(r>0&&r<1)q('ring',M.multiply(m(mx,my,z-4)),190*(.3+aus(r)),190*(.3+aus(r)),{a:(1-r)*.95})}d=cl(d);const Z=z-d*50,S=56*s*(1-.14*d);q('maus',M.multiply(m(mx+S*.33+6,my+S*.42+16,Z-20)),S,S,{col:[0,0,0],a:.45*a,bl:3});q('maus',M.multiply(m(mx+S*.33,my+S*.40,Z)),S,S,{a})};
const weg=(f,a,i,l=20)=>{const u=ein(P(f,a,a+l)),w=hz(i*3.3)*6.28;return{x:Math.cos(w)*700*u,y:Math.sin(w)*900*u,z:1700*u,rx:(hz(i)-.5)*160*u,ry:(hz(i+4)-.5)*160*u,rz:(hz(i+7)-.5)*60*u,a:1-P(u,.7,1),bl:u*3}};
const druck=(f,k)=>-60*Math.max(0,1-Math.abs(f-k)/6);
const kopf=(s,f,M,a,i,e=1e9)=>{for(const[n,d,z]of[['logo',0,26],['nav',3,20],['kn',6,40]])teil(s+'.'+n,M,plus(plus(flug(f,a+d,i+d),{z}),f>e?weg(f,e,i+d+9):{}))};
// ================= Blender-Bildfolgen =================
const SEQ={};const nah=(d,f)=>{const L=LI[d];if(!L.length)return null;let b=L[0];for(const x of L)if(Math.abs(x-f)<Math.abs(b-f))b=x;return b};
const hol=async(n,u)=>{const i=new Image();i.src=u;await i.decode();if(TX[n])g.deleteTexture(TX[n].t);tex(n,i)};
window.vor=async f=>{f=Math.round(f);for(const[d,a,b]of[['b-a',0,116],['b-b',117,248],['s-g',232,330],['s-r',300,372],['s-b',346,430]])if(f>=a&&f<=b){const k=nah(d,f);if(k!=null&&SEQ[d]!=k){await hol('q.'+d,`${d}/${String(k).padStart(4,'0')}.jpg`);SEQ[d]=k}}};
const stueck=(d,r)=>{if(!TX['q.'+d])return;const[a,b,c,e]=r,w=(c-a)*W,h=(e-b)*H;q('q.'+d,m((a+c)/2*W,(b+e)/2*H),w,h,{sch:12,r:4})};
const W_barber=f=>{if(f<=116.6&&TX['q.b-a'])voll('q.b-a');else{voll('pl.barber');stueck('b-b',[.2,.33,.9,1.02])}const u=P(f,118,150);q(0,m(540,1860),1900,1240,{col:[.06,.016,.018],a:.97*u,sch:290,r:10})};
const W_stuhl=(c,f)=>{voll('pl.'+c);stueck('s-'+c,[.17,.40,.97,.76])};
// ================= Szenen =================
function barber(f){if(f>=252)return;const o=io(P(f,100,140)),e=f-204;const sc=1+.0;
 welt('a',()=>{W_barber(f);if(f>=232){welt('b',()=>W_stuhl('g',f));kreis('b',560,1130,1500*ein(P(f,232,252))**.8+ (f>232?60*P(f,232,238):0))}});
 const M=lage(f,o,{ry:wieg(f,128,214,8)*(1-io(P(f,214,250))),rx:mix(7,0,P(f,140,200)),s:1+.10*Math.sin(P(f,222,256)*Math.PI)});fenster(M,'a',o,{gl:mix(-1.5,1.6,P(f,130,190))});
 if(f>116&&f<250){kopf('barber',f,M,124,1,212);teil('barber.h',M,plus(plus(flug(f,134,5,{x:-1300,y:0}),{z:50}),f>212?weg(f,212,6):{}));
  for(let i=0;i<4;i++){const k=i==1&&f<184,d=i==1?druck(f,184)*.7:0;teil('barber.b'+i+(k?'w':''),M,{...plus(plus(flug(f,140+i*4,10+i,{x:0,y:700,z:900,rx:-80,ry:0,rz:0}),{z:34+d+(i==1&&f>=184?34*feder(f,184,.14,.28):0)}),f>212?weg(f,212,20+i):{}),sd:24})}
  maus(f,M,[[150,1050,1700],[178,470,1480],[206,478,1486]],[184],{a:1-P(f,206,212)})}}
function stuhl(f){if(f<252||f>=424)return;const o=1-io(P(f,388,414));const auf=io(P(f,394,424));
 const sx=k=>1200-52-35-112*(2-k),sy=1463;
 welt('a',()=>{const F=()=>{W_stuhl(f>=372?'b':f>=324?'r':'g',f);if(f>=300&&f<324){welt('b',()=>W_stuhl('r',f));kreis('b',wx(sx(1)),wy(sy),aus(P(f,300,324))**1.0*2200*P(f,299,324))}if(f>=346&&f<372){welt('b',()=>W_stuhl('b',f));kreis('b',wx(sx(2)),wy(sy),aus(P(f,346,370))*2200*P(f,345,370))}};
  if(auf<=0)F();else{welt('c',F);welt('b',()=>W_hotel(f));q('w.c',m(540,960+auf*H),W,H+1,{uv:[0,1,1,0]});q('w.b',m(540,960-H+auf*H),W,H+1,{uv:[0,1,1,0]});q(0,m(540,960-H/2+auf*H),1500,700*(1-auf*.4),{col:[.05,.09,.24],sch:300,r:10,a:.9*(1-P(auf,.75,1))})}});
 const M=lage(f,o,{ry:wieg(f,252,392,-10),rx:mix(-4,5,weich(P(f,260,380))),s:1+.10*Math.sin(P(f,222,256)*Math.PI)});fenster(M,'a',o,{gl:mix(-1.5,1.6,P(f,256,310))});
 kopf('stuhl',f,M,254,31,384);teil('stuhl.h',M,plus(plus(flug(f,264,36,{x:-1200,y:0}),{z:50}),f>384?weg(f,384,37):{}));
 const C=['#1c7a57','#b3243c','#2a55c8'],an=f<300?0:f<346?1:2;C.forEach((c,k)=>{const F=plus(plus(flug(f,268+k*4,40+k,{x:300,y:600}),{}),f>384?weg(f,384,44+k):{}),kl=k==1?300:k==2?346:-99,N=M.multiply(m((sx(k)+F.x)*.9-540,(sy+F.y)*.9-702,46+F.z+druck(f,kl)*.6));const g_=an==k?8+6*cl(feder(f,kl,.15,.3)):0;q(0,N.translate(0,14,-4),110,110,{col:[0,0,0],sch:30,r:20,a:.4*F.a});q(0,N,64+g_*2,64+g_*2,{r:32+g_,a:F.a});q(0,N.translate(0,0,1),64+(g_?6:-0),64+(g_?6:0),{col:hx(c),r:35,a:F.a})});
 maus(f,M,[[272,700,1750],[294,sx(1),sy],[306,sx(1)+2,sy+4],[338,sx(2),sy],[352,sx(2),sy+4],[366,sx(2)+4,sy+10]],[300,346],{a:1-P(f,376,384)})}
// Gipfel: Himmel, ferner Kamm, Wort, naher Kamm
function W_hotel(f){const t=P(f,394,534),hr=1-(1-P(f,394,470))**3;kam({y:mix(120,0,hr),ry:Math.sin((f-394)*.018)*4.5,rx:mix(-5,1.5,hr),z:mix(-120,60,t),x:0});
 const L=eb(540,760,-1500,{s:1.0});q('himmel',L,1900,2500,{});
 q(0,eb(700,980,-1300),1500,1000,{col:[1,.72,.45],sch:420,r:20,a:.55});
 q('berg',eb(330,1010,-900,{}),-2600,1857,{col:[.72,.62,.86],hell:1.15,a:.62,bl:1.2});
 q(0,eb(540,1260,-850),2400,620,{col:[.98,.70,.62],sch:260,r:20,a:.42});
 wort('hotel','Ita',-420,i=>{const a=f-404-i*5,u=a<=0?0:1-Math.exp(-a*.085)*Math.cos(a*.075);return{y:(1-u)*760,a:P(a,0,3),rz:(1-u)*(i%2?9:-9),bl:cl((1-u)*2,0,2)}},{glow:.5,gcol:[1,.88,.78]});
 q('berg',eb(540,wy(60)+2420*1714/2400/2-70,0),2420,2420*1714/2400,{});
 q(0,eb(540,2380,10),3400,1000,{col:[.045,.06,.15]});
 // Nebel zieht durch das Tal
 for(let i=0;i<4;i++)q(0,eb(540+((i*610+f*(1.5+i*.5))%2100)-1050,1120+i*40,60+i*30),1100,230,{col:[.93,.78,.84],sch:112,r:5,a:.20});
 q(0,eb(540,1760,100),3000,1500,{col:[.045,.06,.15],sch:420,r:20,a:.96})}
function hotel(f){if(f<424||f>=572)return;const o=io(P(f,448,482)),k=io(P(f,532,566));welt('a',()=>W_hotel(f));
 const M=lage(f,o,{ry:wieg(f,478,540,8),rx:4,z:-1500*k,y:-120*k,rz:-8*k});if(k<1)fenster(M,'a',o,{gl:mix(-1.5,1.6,P(f,478,524)),hell:1-.6*k});
 const e=1-P(k,0,.5);kopf('hotel',f,M,470,51,536);teil('hotel.bar',M,{...plus(flug(f,482,55,{x:0,y:700,z:700,rx:-70,ry:0,rz:0}),{z:50,a:e}),sd:40});teil('hotel.cta',M,plus(flug(f,488,56,{x:500,y:400}),{z:76,a:e}));
 for(let i=0;i<3;i++){if(i==2&&f>=532)continue;teil('hotel.k'+i,M,{...plus(flug(f,486+i*5,60+i,{x:0,y:900,z:900,rx:-60,ry:(i-1)*60,rz:(i-1)*20}),{z:60+Math.sin(f*.05+i*2)*16+(i==2?druck(f,526)*.7+40*weich(P(f,512,522)):0),ry:Math.sin(f*.04+i)*5,a:e}),sd:50})}
 maus(f,M,[[496,300,1750],[520,960,1180],[534,966,1186]],[526],{a:1-P(f,532,540),z:150});
 // Sauna-Karte kommt auf die Kamera zu, dreht sich und ist der Blumenladen
 if(f>=532){const[X,Y,w,h]=TE['hotel.k2'],A=lage(532,1,{ry:wieg(532,478,540,8),rx:4}).multiply(m((X+w/2)*.9-540,(Y+h/2)*.9-702,100)).transformPoint(new DOMPoint(0,0,0)),B=lage(f,1,{}),r=k*180,hub=Math.sin(k*Math.PI);const M2=m(mix(A.x,540,k),mix(A.y,CY,k)-hub*120,mix(A.z,0,k)+hub*520,{ry:r,rx:hub*-16,s:mix(1,S0,k)});
  if(r<90){const ww=mix(w*.9,1080,P(k,0,.5)),hh=mix(h*.9,1404,P(k,0,.5));schattenF(M2.scale(ww/1080,hh/1404),.5);if(r>1){const c=cover('sauna',ww,hh,.5,.5);q('sauna',M2,ww,hh,{uv:c,r:24})}q('t.hotel.k2',M2.translate(0,0,1),w*.9,h*.9,{a:1-P(k,.02,.2)})}
  else{welt('b',()=>W_blume(f));fenster(M2.rotateAxisAngle(0,1,0,180),'b',1)}}}
const gr=(f,a,k=.10,w=.10)=>{const t=f-a;return t<=0?0:1-Math.exp(-k*t)*Math.cos(w*t)};
function blu(n,w,x,y,z,rz,f,a,o={}){const e=gr(f,a);if(e<=0)return;const T=TX[n],h=w*T.h/T.w,s=(.25+.75*e)*(1+.0007*(f-a)),R=rz+(1-e)*-110+(f-a)*(o.dr||.10);if(o.sd)schat(n,eb(x+10,y+46,z-40,{rz:R,s}),w,h,[.13,0,.05],.55*cl(e));q(n,eb(x,y+(1-e)*(o.vy||300),z,{rz:R,s,ry:(1-e)*70}),w,h,{a:P(e,0,.12),bl:(o.bl||0)+(1-cl(e))*2,hell:o.hell||1})}
function W_blume(f){kam({ry:Math.sin((f-540)*.022)*6,rx:Math.cos((f-540)*.02)*3,z:mix(-60,90,P(f,548,690))});grund('#430119');q(0,eb(540,930,-700),2100,2300,{col:hx('#c01648'),sch:900,r:10,a:1});
 blu('peo-d',520,930,1180,-500,20,f,549,{hell:.75,bl:1});blu('rose',430,40,1235,-380,0,f,551,{hell:.8,bl:1.2});blu('rose',340,560,600,-420,80,f,555,{hell:.65,bl:1.4});
 blu('peo-w',490,945,610,-160,0,f,559,{});
 wort('blume','Ins',-60,i=>{const a=f-547-i*4,u=gr(f,547+i*4,.12,.1);return{y:(1-u)*900,rx:(1-u)*-70,a:P(a,0,3),bl:cl((1-u)*2,0,2)}},{col:hx('#ffc9cf')});
 blu('rose',240,96,930,90,40,f,567,{sd:1});blu('peo-p',560,10,1660,160,-60,f,569,{bl:2.4,hell:.72});blu('rose',380,1070,1370,140,30,f,571,{bl:1.6,hell:.8});
 q(0,eb(540,1740,60),1800,900,{col:[.20,0,.08],sch:300,r:10,a:.9})}
const PEO=f=>{const e=gr(f,566,.085,.09);return{e}};
function blume(f){if(f<572||f>=692)return;welt('a',()=>{W_blume(f);if(f>=676){welt('b',()=>W_torte(f));kreis('b',560,1080,1500*ein(P(f,676,694))**.7)}});const M=lage(f,1,{ry:wieg(f,566,690,7),rx:mix(5,-3,P(f,572,680))});fenster(M,'a',1,{gl:mix(-1.5,1.6,P(f,574,640))});
 kopf('blume',f,M,572,71,664);if(f<676)held(f);teil('blume.h',M,plus(plus(flug(f,584,75,{x:-1200,y:200}),{z:150}),f>664?weg(f,664,76):{}));teil('blume.cta',M,{...plus(plus(flug(f,590,77,{x:600,y:500}),{z:160+druck(f,632)}),f>664?weg(f,664,78):{}),sd:30});
 // Klick: Blueten schiessen ueber den Rand hinaus
 [['rose',300,-470,-560,210],['peo-w',330,500,-330,260],['peo-d',300,-500,150,300],['rose',230,470,250,340],['peo-p',260,330,-640,180],['rose',210,-250,620,380],['peo-d',240,520,560,300]].forEach(([n,w,x,y,z],i)=>{const t=f-634-i*1.5;if(t<=0)return;const e=gr(f,634+i*1.5,.11,.1),T=TX[n],r=ein(P(f,668,688)),N=M.multiply(m(x*e*(1+r)+(1-e)*330,y*e*(1+r)+(1-e)*640,z*e+r*900,{rz:-200*(1-e)+t*.5+i*50,ry:60*(1-e),s:.1+.9*e}));schat(n,N.translate(20,46,-50),w,w*T.h/T.w,[.12,0,.05],.5*cl(e)*(1-r));q(n,N,w,w*T.h/T.w,{a:1-P(r,.6,1),bl:r*3+(1-cl(e))*2})});
 maus(f,M,[[596,300,1750],[624,985,1462],[640,990,1468]],[632],{a:1-P(f,652,660),z:190})}
// Die grosse Bluete gehoert dem Film: sie ragt aus dem Fenster und wird zum Macaron
function held(f){if(f<560||f>=850)return;const a=f-557;if(a<=0)return;const e=gr(f,557,.085,.09),w=io(P(f,664,708)),n=f<688?'peo-p':'mu',T=TX[n];const M=lage(f,1,f<690?{ry:wieg(f,566,690,7),rx:mix(5,-3,P(f,572,680))}:{ry:wieg(f,690,822,-7),rx:mix(-3,4,P(f,690,800))});
 const ab=ein(P(f,810,842));let x,y,z,rz,wi,ry=0;x=mix(81,-18,w);y=mix(232,300,w);z=mix(150,190,w)+Math.sin(w*Math.PI)*160;rz=(1-e)*-130+a*.07+w*(360-12)+(w>0?0:0);wi=mix(720,660,w);if(f>=700){rz=8+Math.sin((f-708)*.045)*7;ry=Math.sin((f-700)*.05)*16;y+=Math.sin((f-700)*.06)*16}if(ab){y+=ab*1700;rz+=ab*80}
 const kl=f>=790&&f<812?-.06*Math.exp(-(f-790)*.12)*Math.cos((f-790)*.5):0;const s=(.15+.85*e)*(1+.0006*a*(1-w))*(1+.10*Math.sin(w*Math.PI)+kl);const h=wi*T.h/T.w;const N=M.multiply(m(x,y+(1-e)*500,z*e,{rz,ry:ry+(1-e)*70,s}));schat(n,N.multiply(m(14,70,-90)),wi,h,f<688?[.13,0,.05]:[.5,.03,.18],(f<688?.55:.42)*cl(e));q(n,N,wi,h,{a:P(e,0,.12),bl:(1-cl(e))*2+Math.sin(w*Math.PI)*1.5})}
const MAC=[['mo',330,0,0],['mu',300,.2,.25],['mo',270,.4,-.3],['mu',330,.6,.15],['mo',300,.8,-.1]];
function W_torte(f){kam({ry:Math.sin((f-690)*.02)*5,rx:2,z:mix(-40,70,P(f,690,830))});grund('#f58aa6');q(0,eb(540,860,-900),2400,2600,{col:hx('#ffdbe2'),sch:1000,r:10});
 const sp=f*.021+(f>790?ein(P(f,790,836))*3:0)+1.2,L=MAC.map(([n,w,p,h],i)=>{const t=p*6.283+sp,e=gr(f,674+i*3,.10,.09);return{n,w,x:540+Math.cos(t)*470*e,y:700+Math.sin(t)*205+h*330+(1-e)*-900,z:Math.sin(t)*520-60,rz:i*70+f*.9*(i%2?1:-1),ry:Math.sin(f*.04+i)*25,e}}).sort((a,b)=>a.z-b.z);
 const mal=v=>{for(const o of L)if((o.z>-60)==v){const T=TX[o.n],h=o.w*T.h/T.w,M=m(o.x,o.y,o.z,{rz:o.rz,ry:o.ry});if(v)schat(o.n,m(o.x+10,o.y+70,o.z-120,{rz:o.rz,ry:o.ry}),o.w,h,[.55,.05,.22],.32);q(o.n,M,o.w,h,{bl:cl(Math.abs(o.z-60)/230-.4,0,2.3),hell:v?1:1.08,a:P(o.e,0,.1)})}};mal(false);
 wort('torte','Fra',-60,i=>{const u=gr(f,676+i*5,.13,.1);return{y:(1-u)*-1100,rx:(1-u)*70,a:P(f,676+i*5,679+i*5),bl:cl((1-u)*2,0,2)}},{col:hx('#d3174f')});mal(true)}
function torte(f){if(f<692||f>=836)return;welt('a',()=>{W_torte(f);if(f>=806){welt('b',()=>W_essen(f));
  // Schokolade laeuft von oben ueber die Seite und legt das Restaurant frei
  const B=[0,.085,.20,.27,.40,.52,.60,.72,.80,.93,1.02];for(const k of[1,0])for(let i=0;i<10;i++){const d=hz(i*5+3)*8,u=ein(P(f,803+d-(k?1.3:0),826+d*.8-(k?1.3:0)))**.85,l=u*(H+420);if(u<=0)continue;const x0=B[i]*W,x1=B[i+1]*W,x=(x0+x1)/2,w=x1-x0+(k?16:1.5),r=w/2;if(k){q(0,m(x,l/2-180),w,l+360,{col:hx('#3a140a'),r});q(0,m(x,l-r*.9),w*.96,w*1.0,{col:hx('#8a3a1c'),sch:w*.24,r:w*.2,a:.9});q(0,m(x-w*.24,l/2-60),w*.20,l,{col:[1,.86,.74],sch:w*.09,r:4,a:.55})}else if(l>70)q('w.b',m(x,l/2-250),w,l+220,{uv:uvw(x-w/2,-360,x+w/2,l-140),r})}}});
 const o=1-io(P(f,802,832)),M=lage(f,o,{ry:wieg(f,690,822,-7),rx:mix(-3,4,P(f,690,800))});fenster(M,'a',o,{gl:mix(-1.5,1.6,P(f,700,760))});
 kopf('torte',f,M,700,91,804);teil('torte.h',M,plus(plus(flug(f,712,95,{x:1200,y:200}),{z:60}),f>804?weg(f,804,96):{}));teil('torte.cta',M,{...plus(plus(flug(f,720,97,{x:600,y:500}),{z:80+druck(f,790)}),f>804?weg(f,804,98):{}),sd:30})}
function torteMaus(f){if(f<740||f>812)return;const M=lage(f,1,{ry:wieg(f,690,822,-7),rx:mix(-3,4,P(f,690,800))});maus(f,M,[[744,300,1750],[782,985,1466],[806,990,1470]],[790],{a:1-P(f,800,808),z:120})}
function W_essen(f){const u=1-(1-P(f,812,912))**2.6;kam({z:mix(760,0,u)+P(f,900,960)*60,y:mix(330,0,u),x:mix(-60,0,u),ry:mix(-9,0,u)+Math.sin((f-812)*.02)*3.5,rx:mix(7,1,u)});
 const fl=.9+.1*Math.sin(f*.31)*Math.sin(f*.17);q(0,eb(540,980,-500),1900,1900,{col:hx('#8a2110'),sch:760,r:10,a:.95*fl});
 wort('essen','Glo',-260,i=>{const z=P(f,828+i*6,852+i*6),h=cl(z*1.5),gl=Math.sin(z*Math.PI);return{col:[1,mix(.22,.914,z),mix(.08,.81,z)],hell:mix(.10,1,h)+gl*.35,y:(1-aus(z))*40}},{glow:.55*fl*P(f,850,880),gcol:[1,.42,.16]});
 const T=TX.dess,w=1170,h=w*T.h/T.w,x=540,y=wy(-60)+h/2,sch=.438,st=P(f,826,838);// Faden fliesst
 q('dessO',eb(x,y-h/2+h*.80,-6),w+80,h*.52,{uv:[-.034,.54,1.034,1.06],sch:120,r:10});q('dess',eb(x,y-h/2-400,0),w,801,{uv:[0,.004,1,.012]});
 q('dess',eb(x,y-h/2+h*(sch+1)/2,0),w,h*(1-sch),{uv:[0,sch,1,1]});
 {const l=sch*h;q('dess',eb(x,y-h/2+l/2,0),w,l+1,{uv:[0,0,1,sch]});for(let i=0;i<5;i++){const p=((f*.022+i*.2)%1);q(0,eb(499+(i%2?4:-3),y-h/2+l*p,4),9,150,{col:[1,.86,.55],sch:4.4,r:2,a:.55*Math.sin(p*Math.PI)})}}
 for(let i=0;i<12;i++){const p=(f*.0032*(1+hz(i)*.8)+hz(i+30))%1,X=90+hz(i+7)*900+Math.sin(f*.03+i)*26;q(0,eb(X,1600-p*1150,120+hz(i+3)*300),7+hz(i)*6,7+hz(i)*6,{r:6,col:[1,.5,.16],a:.75*Math.sin(p*Math.PI)})}
 q(0,eb(540,1715,80),1900,1000,{col:[0,0,0],sch:280,r:10,a:.97*P(f,866,900)})}
const WR=540*S0;
const wuerfel=(f,seite)=>{const k=io(P(f,946,978)),th=(seite?90:0)-90*k,ry0=seite?wieg(f,978,1084,-8)*P(f,978,990):wieg(f,836,946,8)*(1-P(k,0,.3));return m(540,CY,-WR-Math.sin(k*Math.PI)*620,{rx:mix(4,0,P(f,836,900))*(1-k)}).multiply(m(0,0,0,{ry:th})).multiply(m(0,0,WR,{ry:ry0,s:S0}))};
function essen(f){if(f<836||f>=978)return;welt('a',()=>W_essen(f));const o=io(P(f,868,902)),M=o<1?lage(f,o,{ry:wieg(f,836,946,8),rx:mix(4,0,P(f,836,900))}):wuerfel(f,0),k=io(P(f,946,978));if(k<.97){fenster(M,'a',o,{gl:mix(-1.5,1.6,P(f,886,940)),hell:1-.55*k});
 q(0,M.multiply(m(-330,600,2)),900,520,{col:[.03,.01,.005],sch:190,r:10,a:.78*P(f,888,902)});if(f>880)kopf('essen',f,M,884,111);teil('essen.h',M,plus(flug(f,890,115,{x:-1200,y:200}),{z:60}));teil('essen.cta',M,{...plus(flug(f,896,116,{x:600,y:500}),{z:80+druck(f,924)}),sd:30});maus(f,M,[[896,300,1750],[916,985,1460],[940,990,1466]],[924],{a:1-P(f,938,946),z:130})}}
const TG=f=>weich(P(f,1000,1060));
function W_haus(f){const e=TG(f),hr=1-(1-P(f,956,1030))**3;kam({ry:Math.sin((f-950)*.02)*3.5,rx:mix(-4,1,hr),y:mix(70,0,hr),z:mix(-30,60,P(f,956,1090))});
 const mi=(a,b,c)=>{const A=hx(a),B=hx(b),C=hx(c);return A.map((v,i)=>e<.5?mix(v,B[i],e*2):mix(B[i],C[i],e*2-1))};
 q(0,eb(540,800,-900),2200,2600,{col:mi('#7fb4e6','#8a7fc0','#12245c')});q(0,eb(540,980,-880),2200,1300,{col:mi('#e4f1fb','#ffb48c','#2f5aa6'),sch:600,r:10,a:.9});
 for(let i=0;i<34;i++)q(0,eb(hz(i)*1080,150+hz(i+60)*560,-860),3+hz(i+9)*4,3+hz(i+9)*4,{r:4,a:P(e,.6,1)*(.4+.6*Math.abs(Math.sin(f*.05+i*2)))});
 wort('haus','San',-340,i=>{const u=gr(f,956+i*3,.10,.09);return{y:(1-u)*420,a:P(f,956+i*3,959+i*3),bl:cl((1-u)*2,0,2)}},{glow:.75*P(e,.45,1),gcol:[.75,.86,1]});
 const a=[1,P(e,.15,.5),P(e,.58,.95)];['tag','abend','nacht'].forEach((n,i)=>q('h.'+n,eb(540,wy(215)+990,0),1150,2044,{a:a[i]}));
 q(0,eb(540,1700,40),1900,1000,{col:[.02,.06,.11],sch:330,r:10,a:.9})}
function hausUI(f,M,ring=0){kopf('haus',f,M,976,131);teil('haus.h',M,plus(flug(f,984,135,{x:-1200,y:200}),{z:60}));teil('haus.tage',M,plus(flug(f,990,136,{x:0,y:400}),{z:20}));const e=TG(f),en=P(f,986,998);
 const X=-493+986*(.03+.97*e),Y=1459*.9-702;q(0,M.multiply(m(0,Y,18)),986,6,{r:3,a:.35*en});q(0,M.multiply(m((X-493)/2,Y,19)),Math.max(6,X+493),6,{r:3,a:en});const d=P(f,996,1002)*(1-P(f,1062,1070));q('ring',M.multiply(m(X,Y,20)),120,120,{a:.6*d});q(0,M.multiply(m(X,Y,30)),44+12*d,44+12*d,{r:28,a:en});
 const mi=Math.round(mix(7*60+5,21*60+48,e)),uh=String(mi/60|0).padStart(2,'0')+':'+String(mi%60).padStart(2,'0');let x=(1148)*.9-540;for(const b of[...uh].reverse()){const G=glyph(b,'San'),k=76*.9/G.s;const bw=(b==':'?.30:.60)*76*.9;q('g.San'+b,M.multiply(m(x-bw/2,(1402-18)*.9-702,60)),G.cw*k,G.ch*k,{a:en});x-=bw}
 if(f<1086)maus(f,M,[[978,1100,1750],[994,(X+540)/.9,1459],[9999,(X+540)/.9,1459]],[1000],{z:70,a:1-P(f,1070,1080)})}
function haus(f){if(f<946||f>=1092)return;welt('b',()=>W_haus(f));const M=wuerfel(f,1),k=io(P(f,946,978));if(k<.03)return;fenster(M,'b',1,{gl:mix(-1.5,1.6,P(f,980,1040)),hell:.4+.6*k});if(f>=976)hausUI(f,M)}
// Ringe aus allen Seiten drehen sich, das leere Fenster bleibt vorne stehen
const RI=['haus','blume','stuhl','essen','hotel','torte','barber'],RR=1290,TH=360/8;
const ringlage=f=>{const z=io(P(f,1092,1122)),zu=io(P(f,1232,1262));return m(540,mix(CY,960,z*.4),-RR-(mix(0,1050,z)-Math.max(0,f-1168)*2.2)*(1-zu),{rx:-9*z*(1-zu),rz:-5*z*(1-zu),ry:(f>1168?(f-1168)*-.07*(1-zu):0)})};
function wand(f){if(f<1092||f>=1262)return;const z=io(P(f,1092,1122)),dr=f<1092?0:(1-(1-P(f,1094,1176))**3.2)*(360+TH*7),zu=io(P(f,1232,1262));const C=ringlage(f);
 const L=[];for(const r of[-1,1,0])for(let i=0;i<8;i++){const n=r==0?(i==7?'leer':RI[i]):RI[(i*3+r+8)%7],w=(i*TH-dr*(r?-.7:1)+(r?22:0))%360,c=Math.cos(w*Math.PI/180);L.push({n,w,r,c,i})}L.sort((a,b)=>a.c-b.c);
 for(const{n,w,r,c}of L){if(r&&z<=0)continue;const M=C.multiply(m(0,r*1560,0,{ry:w})).multiply(m(0,0,RR,{s:S0*(r?z:1)})),leer=n=='leer';const ab=P(f,1168,1190);const hell=c<0?.16:mix(.25,1,cl(c*1.15))*(leer?1:1-.55*ab);if(c<-.15&&0)continue;if(c<0){q(0,M.translate(0,-28,0),1080,1460,{col:[.10,.11,.13],r:26,hell:.8});continue}
  if(leer){rahmen(M,1,.5,1);q(0,M,1080,PH,{col:hx('#f4f4f2'),r:24,hell:mix(.6,1,cl(c))});inhalt(f,M)}else q('s.'+n,M.translate(0,-28,0),1080,1460,{r:26,hell})}}
function inhalt(f,M){const a=1-P(f,1230,1240);[[-400,-610,190,34],[110,-610,110,24],[250,-610,110,24],[430,-610,150,60],[-330,560,330,90],[40,560,250,90]].forEach(([x,y,w,h],i)=>q(0,M.multiply(m(x,y,8+(i==4?14:0))),w,h,{col:i==4?[.04,.045,.05]:[.80,.80,.79],r:h/2,a}));
 const k=[.04,.045,.05];zeile('Und',f,1160,M.multiply(m(-175,-20,30)),300,{col:k,raus:1230});zeile('deine?',f,1170,M.multiply(m(0,280,30)),300,{col:k,raus:1232});}
function schluss(f){if(f<1232)return;const u=io(P(f,1232,1262));if(f>=1262||u>.98)q(0,m(540,960),W+4,H+4,{col:hx('#f4f4f2')});else{const M=ringlage(f).multiply(m(0,0,RR+2,{s:S0}));q(0,M,mix(1080,1500,u),mix(PH,2500,u),{col:hx('#f4f4f2'),r:mix(22,0,u),a:P(f,1230,1236)})}
 const e=feder(f,1258,.11,.13),T=TX.logo;if(f>=1258)q('logo',m(540,880,(1-e)*900,{rx:(1-e)*-60,s:1+.0004*(f-1258)}),600,600*T.h/T.w,{a:P(f,1258,1263)});zeile('Websites aus München.',f,1272,m(540,1090),66,{col:[.04,.045,.05],st:.9})}
const ZE=[[112,'Das ist eine Website.',152],[172,'Für den Barber.',220],[252,'Für den Möbelladen.',384],[458,'Für das Hotel.',530],[572,'Für den Blumenladen.',664],[700,'Für die Patisserie.',802],[880,'Für das Restaurant.',942],[980,'Für den Architekten.',1086]];
function zeilen(f){zeile('Das ist',f,10,m(540,325,40),152,{raus:96,sd:.5,st:1.5});zeile('kein Film.',f,24,m(540,468,40),152,{raus:97,sd:.5,st:1.5});for(const[a,t,e]of ZE)if(f>=a-1&&f<e+26)zeile(t,f,a,m(540,300,60),t.length>19?99:104,{raus:e,sd:.45})}
function malen(f){hotel(f);barber(f);stuhl(f);blume(f);torte(f);if(f<572||f>=676)held(f);torteMaus(f);essen(f);haus(f);wand(f);zeilen(f);schluss(f)}
window.bild=(f,n=8,vs=.55)=>{const C=farbe(f);g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,ZS.b);g.viewport(0,0,540,960);g.useProgram(VS.p);g.uniform1f(VS.u.t,f*.021+3);g.uniform1f(VS.u.z,1);g.uniform3fv(VS.u.C,C);g.uniform2f(VS.u.v,f*.0011,f*-.0006);g.uniform2f(VS.u.A,540,960);g.drawArrays(g.TRIANGLES,0,3);
 g.viewport(0,0,W,H);g.bindFramebuffer(g.FRAMEBUFFER,ZA.b);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
 for(let i=0;i<n;i++){const t=f+(n>1?((i+.5)/n-.5)*vs:0);g.bindFramebuffer(g.FRAMEBUFFER,ZB.b);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.useProgram(VQ.p);J=[((i*.618+.25)%1-.5)*2/W,((i*.381+.6)%1-.5)*2/H];KAM=new DOMMatrix();TX.seide={t:ZS.t};g.uniform2f(VQ.u.J,0,0);voll('seide',{uv:[0,1,1,0]});g.uniform2f(VQ.u.J,...J);malen(t);
  g.bindFramebuffer(g.FRAMEBUFFER,ZA.b);g.blendFunc(g.ONE,g.ONE);g.useProgram(VA.p);g.uniform1f(VA.u.k,1/n);g.uniform1f(VA.u.s,0);g.bindTexture(g.TEXTURE_2D,ZB.t);g.drawArrays(g.TRIANGLES,0,3)}
 g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(VA.p);g.uniform1f(VA.u.k,1);g.uniform1f(VA.u.s,1+f%97);g.bindTexture(g.TEXTURE_2D,ZA.t);g.drawArrays(g.TRIANGLES,0,3)};
// Standbild einer Seite fuer den Ring
const still=(n,f,fn)=>{const Z=ziel(W,H);g.viewport(0,0,W,H);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.useProgram(VQ.p);KAM=new DOMMatrix();AKT=Z;J=[0,0];g.uniform2f(VQ.u.J,0,0);g.bindFramebuffer(g.FRAMEBUFFER,Z.b);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);fn(f);g.bindFramebuffer(g.FRAMEBUFFER,Z.b);
 const px=new Uint8Array(1080*1460*4);g.readPixels(0,230,1080,1460,g.RGBA,g.UNSIGNED_BYTE,px);AKT=null;const zl=1080*4,fl=new Uint8ClampedArray(px.length);for(let y=0;y<1460;y++)fl.set(px.subarray((1459-y)*zl,(1460-y)*zl),y*zl);const c=new OffscreenCanvas(1080,1460);c.getContext('2d').putImageData(new ImageData(fl,1080,1460),0,0);tex('s.'+n,c);g.deleteTexture(Z.t);g.deleteFramebuffer(Z.b)};
window.start=async()=>{await Promise.all(Object.values(FO).map(s=>document.fonts.load(s)));{const c=new OffscreenCanvas(4,4),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,4,4);tex('weiss',c)}
 {const c=new OffscreenCanvas(256,256),x=c.getContext('2d');x.strokeStyle='#fff';x.lineWidth=9;x.beginPath();x.arc(128,128,112,0,7);x.stroke();tex('ring',c)}
 {const c=new OffscreenCanvas(256,256),x=c.getContext('2d');x.scale(256/24,256/24);const p=new Path2D('M4 2.2 4 19.3 8.3 15.4 11.1 21.8 14.2 20.4 11.4 14.2 17.2 14.1Z');x.fillStyle='#111';x.fill(p);x.strokeStyle='#fff';x.lineWidth=1.5;x.lineJoin='round';x.stroke(p);tex('maus',c)}
 {const c=new OffscreenCanvas(8,1024),x=c.getContext('2d'),v=x.createLinearGradient(0,0,0,1024);[[0,'#1d3670'],[.34,'#4c66a6'],[.47,'#a391c4'],[.56,'#eba9a4'],[.64,'#ffcf9f'],[1,'#ffcf9f']].forEach(a=>v.addColorStop(...a));x.fillStyle=v;x.fillRect(0,0,8,1024);tex('himmel',c)}
 const L=Object.keys(TE).map(n=>['t.'+n,`teil/${n}.png`]);L.push(['sauna','mat/n-sauna.jpg'],['berg','mat/berg4-frei.png'],['dess','mat/dess2-frei.png'],['dessO','mat/dess2.jpg'],['peo-p','peo-p2.png'],['peo-w','peo-w2.png'],['peo-d','mat/peo-d-f.png'],['rose','rose2.png'],['mu','mu2.png'],['mo','mo2.png'],['h.tag','haus-tag.png'],['h.abend','haus-abend.png'],['h.nacht','haus-nacht.png'],['logo','../bau/mat/logo.svg']);
 L.nach=['mu','mo','peo-p','peo-w','peo-d','rose'];const pl={barber:['pl-barber/0150.jpg','t3/0090.jpg'],g:['pl-g/0290.jpg','t2/0290.jpg'],r:['pl-r/0290.jpg','t2/0290.jpg'],b:['pl-b/0290.jpg','t2/0290.jpg']};for(const k in pl)L.push(['pl.'+k,...pl[k]]);
 for(let i=0;i<L.length;i+=8)await Promise.all(L.slice(i,i+8).map(async a=>{try{await lad(a[0],a[1])}catch(e){if(a[2])await lad(a[0],a[2]);else throw Error('fehlt '+a[1])}}));
 L.nach.forEach(schattenTex);const FM=()=>m(540,988);
 const K=(s,f)=>['logo','nav','kn'].forEach(n=>teil(s+'.'+n,FM()));const B=(s,fn,ui)=>{still(s,0,()=>{welt('a',fn);fenster(FM(),'a',1);K(s);ui()})};
 await vor(190);B('barber',()=>W_barber(190),()=>{for(const n of['h','b0','b1','b2','b3'])teil('barber.'+n,FM())});await vor(290);B('stuhl',()=>W_stuhl('g',290),()=>{teil('stuhl.h',FM())});
 B('hotel',()=>W_hotel(500),()=>{for(const n of['k0','k1','k2','bar','cta'])teil('hotel.'+n,FM())});
 B('blume',()=>{W_blume(640);q('peo-p',eb(621,1192,60),720,800)},()=>{teil('blume.h',FM());teil('blume.cta',FM())});B('torte',()=>{W_torte(770);q('mu',eb(520,1260,80,{rz:8}),640,497)},()=>{teil('torte.h',FM());teil('torte.cta',FM())});
 B('essen',()=>W_essen(920),()=>{teil('essen.h',FM());teil('essen.cta',FM())});still('haus',0,()=>{welt('a',()=>W_haus(1088));fenster(FM(),'a',1);hausUI(1091,FM())});
 return 1};
