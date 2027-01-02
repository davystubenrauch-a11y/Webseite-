// Film "Wetten, du kriegst Hunger?" (Werbevideos), 26 s
const K=.36;const bl=(n,u,v,f,o={})=>()=>{const z=zbei(n,u,v,K),p=pkt(u,v,z);return{x:p[0]*(1-f*.0),y:p[1],z:z*(1-f),...o}};
let S;const bau=()=>{const B=(...a)=>bl(...a)();
S=[
 {a:0,b:350,K,spur:[[-20,B('burger',.44,.6,.5,{gier:-7,roll:-5})],[62,B('burger',.46,.62,.66,{gier:4,roll:1})],[150,{x:.02,y:.03,z:.05,gier:2}],[205,{x:-.05,y:.02,z:.1,gier:3}],[300,{x:.08,y:.05,z:.34,gier:-4,roll:2}],[350,B('speck',.66,.575,.72,{gier:0,roll:3})]],tor:{r:[.52,.51,.80,.64],bild:'speck',von:308,blend:30,weich:55,rund:1},
  mal(t,k){welle('burger','speck',t,K,k,{von:188,bis:246,ri:[-1,0,0],n:.16,glut:[1,.62,.25]})}},
 {a:350,b:660,K,ein:70,spur:[[310,{x:0,y:.1,z:.2,roll:6}],[350,{x:0,y:.1,z:.24,roll:5}],[430,B('steak',.45,.72,.62,{gier:-5,roll:-3})],[500,{x:.0,y:.06,z:.2,gier:1.5,zoom:1.06}],[590,{x:.02,y:.1,z:.3,gier:-1.5,roll:-3,zoom:1.06}],[660,B('wagyu',.59,.695,.7,{roll:-5})]],tor:{r:[.44,.62,.74,.77],bild:'wagyu',von:618,blend:30,weich:55,rund:1},
  mal(t,k){welle('steak','wagyu',t,K,k,{von:506,bis:566,ri:[0,-1,0],n:.16,glut:[1,.7,.35]})}},
 {a:660,b:925,K,ein:70,spur:[[620,{x:0,y:.03,z:.16}],[660,{x:0,y:.03,z:.18,gier:-1}],[750,B('ramen',.47,.62,.6,{gier:6,nick:-2,roll:3})],[835,{x:.0,y:.06,z:.3,gier:-1.5,zoom:1.05}],[925,B('ramen',.505,.615,.74,{roll:4})]],tor:{r:[.33,.53,.68,.70],bild:'ramen',von:883,blend:30,weich:55,rund:1},
  mal(t,k){gitter('ramen',k,K);const z=zbei('ramen',.5,.6,K)*.97;dampf(.48,.62,z,.62,.72,k,t,.55)}},
 {a:925,b:1170,K,ein:70,spur:[[890,{x:.03,y:-.05,z:.16}],[925,{x:.03,y:-.05,z:.2,gier:1}],[1010,B('cocktail',.68,.37,.6,{gier:-7,roll:-3})],[1085,{x:.0,y:-.06,z:.34,gier:1.5,roll:1,zoom:1.05}],[1170,B('cocktail',.74,.36,.76,{roll:-4})]],tor:{r:[.58,.30,.90,.42],bild:'cocktail',von:1128,blend:30,weich:55,rund:1},
  mal(t,k){gitter('cocktail',k,K)}},
 {a:1170,b:9000,K,ein:70,spur:[[1130,{x:0,y:.02,z:.02}],[1170,{x:0,y:.03,z:.05,gier:-3}],[1255,B('pasta',.52,.6,.62,{gier:5,roll:3})],[1322,{x:0,y:0,z:0}]],mal(t,k){gitter('pasta',k,K);const z=zbei('pasta',.5,.62,K)*.97;dampf(.52,.62,z,.55,.62,k,t,.4*(1-P(t,1285,1315)))}}]};
const ENDE7=1600;
const KA=[['burger',-640,-560,-260,9],['steak',640,-620,-420,-10],['cocktail',-650,600,-340,8],['ramen',660,560,-200,-9],['speck',0,-1180,-700,0],['wagyu',30,1190,-620,0],['penne',-1320,20,-900,14],['ramen2',1340,-30,-820,-14]];
window.start=async()=>{await grund();grund2();malt('dunkel',16,1024,(x,w,h)=>{x.fillStyle=verlauf(x,h,[[0,'#17110d'],[.5,'#0e0a08'],[1,'#070505']]);x.fillRect(0,0,w,h)});await raumlad('burger','speck','steak','wagyu','ramen','cocktail','pasta');for(const n of['penne','ramen2'])await lad(n,'b/'+n+'.jpg');bau()};
const wort=(w,t,a,r,g=210,y=1600)=>block(t,[[w,g]],a,r,y,{sd:.6});
// Tempo: Mitte 1,25-fach
const TAU=x=>x<200?x:x<1093?200+(x-200)*1.25:1316.25+(x-1093);
window.szene=x=>{const t=TAU(x),R=1316;if(t<R)folge(S,t);else{
  ziehen(ZP[1],()=>folge(S,t));q('dunkel',m(540,960),1100,1940);
  const u=fe(t,R,.055,.05),w=weich(P(t,1440,1500)),s=mix(1,.5,u)*mix(1,.9,w),dz=-1500*w;KAM=new DOMMatrix();
  const WB=mix(0,16,cl(u*3)),hell=(1-.34*P(t,1348,1366))*(1-.72*w);
  const karte=(draw,x,y,z,ry,i)=>{const e=i<0?1:fe(t,R+6+i*3,.07,.075),v=1-e;if(i>=0&&t<R+6+i*3)return;const M=m(540+x*(1+v*.9),960+y*(1+v*.9),z+dz*1+v*500,{ry:ry+v*40+w*ry*.6,rx:v*-30,rz:Math.sin(t*.012+i*2)*.5});const ww=i<0?1080*s:540,hh=i<0?1920*s:960;schatten(M,ww,hh,90,.5*cl(u*2)*(1-w*.6),40);q(0,M,ww+WB*2,hh+WB*2,{col:[.95,.94,.92],hell});draw(M.translate(0,0,1),ww,hh,hell)};
  KA.map((k,i)=>[k,i]).sort((a,b)=>a[0][3]-b[0][3]).forEach(([k,i])=>karte((M,a,b,h)=>q(k[0],M,a,b,{uv:[0,0,1,1],hell:h,bl:w*3}),k[1],k[2],k[3],k[4],i));
  karte((M,a,b,h)=>{TX.live={t:ZP[1].t,w:W,h:H};q('live',M,a,b,{uv:[0,1,1,0],hell:h,bl:w*3})},0,0,0,Math.sin((t-R)*.02)*2*u,-1)}
 su(Math.max(P(t,0,6)*(1-P(t,150,175)),P(t,262,275)*(1-P(t,300,320)),P(t,392,405)*(1-P(t,470,490)),P(t,705,720)*(1-P(t,800,820)),P(t,965,980)*(1-P(t,1060,1080)),P(t,1195,1210)*(1-P(t,1300,1316)))*.85,1000);
 block(t,[['Wetten, du',118],['kriegst Hunger?',136]],-6,128,1440,{sd:.55});
 wort('Knusprig.',t,232,290);wort('Saftig.',t,395,478,250);wort('Dampfend.',t,708,806,186);wort('Eiskalt.',t,968,1066,230);wort('Und? Hunger?',t,1196,1296,148,1560);
 block(t,[['Das waren',150],['nur Fotos.',190]],1350,1436,900,{sd:.75});
 if(t>1462){zeile('foav',t,1468,m(540,1000,0),300,{fo:'San'});zeile('Werbevideos aus München.',t,1484,m(540,1120,0),62,{fo:'San',col:[.78,.76,.73],st:.5})}};
