const W=1080,H=1920,ENDE=1166;
const vorab=[];
// ---- Kugel als Material: Seide (rot) oder Mond (hell), in jeder Groesse scharf ----
const KG=(()=>{const o=new OffscreenCanvas(W,H),g=o.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});const sh=(t,s)=>{const q=g.createShader(t);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(q));return q};const p=g.createProgram();
g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
g.attachShader(p,sh(g.FRAGMENT_SHADER,`precision highp float;uniform vec2 m;uniform float r,k,t,hh,ss;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n(p)*.5+n(p*2.03+7.)*.27+n(p*4.1+3.)*.15+n(p*8.3)*.08;}
void main(){vec2 q=vec2(gl_FragCoord.x*ss,hh-gl_FragCoord.y*ss);vec2 p=(q-m)/r;float d=length(p),e=1.5*ss/r;float a=1.-smoothstep(1.-e,1.+e*.2,d);if(a<=0.){gl_FragColor=vec4(0.);return;}
vec3 N=vec3(p.x,-p.y,sqrt(max(0.,1.-min(d*d,1.))));float s=sin(t),c=cos(t);vec3 R=vec3(c*N.x+s*N.z,N.y,-s*N.x+c*N.z);
vec3 w=R*1.5+vec3(0.,t*.35,0.);float f1=fb(w+2.2*fb(w*.8+t*.25));float st=.5+.5*sin(f1*21.+R.x*2.4+R.y*1.6);st=pow(st,1.6);
vec3 L=normalize(vec3(-.45,.62,.64));float df=max(0.,dot(N,L)),fr=pow(1.-N.z,2.6),sp=pow(max(0.,dot(reflect(-L,N),vec3(0,0,1))),42.);
vec3 rot=mix(vec3(.24,.0,.03),vec3(.86,.03,.09),f1*1.25);rot=mix(rot,vec3(1.,.40,.42),st*.42*smoothstep(.25,.8,f1+.2));rot*=.45+.85*df;rot+=vec3(1.,.55,.58)*sp*.75+vec3(1.,.16,.22)*fr*.55;
float kr=fb(R*2.6+4.);float kk=smoothstep(.42,.62,kr);vec3 mo=mix(vec3(.80,.83,.90),vec3(1.,1.,1.),kk);mo*=.60+.56*pow(df,.6);mo+=vec3(.75,.83,1.)*fr*.18;
vec3 C=mix(rot,mo,k);gl_FragColor=vec4(C*a,a);}`));
g.linkProgram(p);g.useProgram(p);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);const u=q=>g.getUniformLocation(p,q),U={m:u('m'),r:u('r'),k:u('k'),t:u('t'),hh:u('hh'),ss:u('ss')};
return(x,y,r,k,t)=>{const s=r>520?2:1,w=W/s,h=H/s;g.viewport(0,0,w,h);g.disable(g.SCISSOR_TEST);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.SCISSOR_TEST);const x0=Math.max(0,Math.floor((x-r)/s)-2),x1=Math.min(w,Math.ceil((x+r)/s)+2),y0=Math.max(0,Math.floor((H-y-r)/s)-2),y1=Math.min(h,Math.ceil((H-y+r)/s)+2);if(x1<=x0||y1<=y0)return[o,s];g.scissor(x0,y0,x1-x0,y1-y0);g.uniform2f(U.m,x,y);g.uniform1f(U.r,r);g.uniform1f(U.k,k);g.uniform1f(U.t,t);g.uniform1f(U.hh,H);g.uniform1f(U.ss,s);g.drawArrays(g.TRIANGLES,0,3);return[o,s]}})();
// Kugel in Bildschirm-Koordinaten der aktuellen Kamera
function kugel(x,y,r,k,t,{al=1,gl=0}={}){if(r<1||al<=0)return;const M=c.getTransform(),X_=M.a*x+M.c*y+M.e,Y_=M.b*x+M.d*y+M.f,R=r*Math.hypot(M.a,M.b);if(gl){const g=c.createRadialGradient(x,y,r*.9,x,y,r*3.4);const q=k>.5?'190,210,255':'225,20,45';g.addColorStop(0,`rgba(${q},${gl})`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.fillRect(x-r*3.5,y-r*3.5,r*7,r*7)}const[o,s]=KG(X_,Y_,R,k,t);c.save();c.globalAlpha*=al;c.setTransform(1,0,0,1,0,0);c.drawImage(o,0,H-H/s,W/s,H/s,0,0,W,H);c.restore()}
const NA='#07080d',ROT='#c4061f';
const lerpf=(a,b,t)=>`rgb(${a.map((q,i)=>Math.round(mix(q,b[i],t)))})`;
// ---- Szene 1/8: „Du machst zu“ ----
const S1={y1:800,s1:0,y2:1190,s2:560,r:66};
function maße(){S1.s1=passt('Du machst',900);font(S1.s2);S1.wz=c.measureText('z').width;S1.wu=c.measureText('u').width;const g=S1.wz+S1.wu+S1.r*2+4;S1.x0=540-g/2;S1.px=S1.x0+S1.wz+S1.wu+S1.r+14;S1.py=S1.y2-S1.r+4}
function titel1(f,u){ // u: 0 weg .. 1 da ; f Fallzeit
 const D=[['Du',-26,0],['machst',18,4]];font(S1.s1);const lz=c.measureText(' ').width,b0=c.measureText('Du').width,b1=c.measureText('machst').width;let x=540-(b0+lz+b1)/2;
 D.forEach(([w,rt,v],i)=>{const t=Math.max(0,f-88-v*1.5),y=.55*t*t,e=fed(u,i*5,30);if(u<=i*5||y>1500){x+=(i?b1:b0)+lz;return}const bw=i?b1:b0;c.save();c.translate(x+bw/2,S1.y1+y);c.rotate(rt*.0016*t);wort(w,0,(1-e)*260,S1.s1,{col:TI,sch:0,al:P(u,i*5,i*5+7),bl:(1-P(u,i*5,i*5+12))*16});c.restore();x+=bw+lz});
 [['z',S1.x0,S1.wz,8,-14],['u',S1.x0+S1.wz,S1.wu,0,22]].forEach(([w,x,bw,v,rt],i)=>{const t=Math.max(0,f-80-v),y=.6*t*t,e=fed(u,12+i*5,32);if(u<=12+i*5||y>1500)return;c.save();c.translate(x+bw/2,S1.y2-140+y);c.rotate(rt*.002*t);wort(w,0,140+(1-e)*420,S1.s2,{col:TI,sch:0,al:P(u,12+i*5,20+i*5),bl:(1-P(u,12+i*5,28+i*5))*20});c.restore()})}
// Huegel: Nacht steigt wie eine Welle
function huegel(y,col,k=1){c.fillStyle=col;c.beginPath();c.moveTo(-200,H+300);c.lineTo(-200,y+130*k);c.quadraticCurveTo(540,y-130*k,1280,y+130*k);c.lineTo(1280,H+300);c.closePath();c.fill()}
// ---- Szene 2: Fragezeichen, von der Kugel gezogen ----
const FZ=(()=>{const L=[],mx=540,my=990,R=205;for(let i=0;i<=60;i++){const a=Math.PI*(1.06+i/60*1.24);L.push([mx+Math.cos(a)*R,my+Math.sin(a)*R])}const[a,b]=L[60],p1=[a-97,b+71],p2=[540,b+60],p3=[540,1345];for(let i=1;i<=26;i++){const t=i/26,q=1-t;L.push([q**3*a+3*q*q*t*p1[0]+3*q*t*t*p2[0]+t**3*p3[0],q**3*b+3*q*q*t*p1[1]+3*q*t*t*p2[1]+t**3*p3[1]])}return L})();
const fzp=u=>{const n=cl(u)*(FZ.length-1),i=Math.min(FZ.length-2,Math.floor(n)),r=n-i;return[mix(FZ[i][0],FZ[i+1][0],r),mix(FZ[i][1],FZ[i+1][1],r)]};
function fzeichen(u0,u1,b=92){if(u1-u0<.01)return;const N=(FZ.length-1);c.save();c.lineCap=c.lineJoin='round';const zug=()=>{c.beginPath();c.moveTo(...fzp(u0));for(let i=Math.ceil(u0*N);i<=u1*N;i++)c.lineTo(...FZ[i]);c.lineTo(...fzp(u1))};c.shadowColor='rgba(150,180,255,.35)';c.shadowBlur=60;c.strokeStyle='#c9d0e0';c.lineWidth=b;zug();c.stroke();c.shadowBlur=0;c.strokeStyle='#eef1f8';c.lineWidth=b*.8;c.translate(-b*.05,-b*.07);zug();c.stroke();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=b*.26;c.filter='blur(7px)';c.translate(-b*.13,-b*.15);zug();c.stroke();c.restore()}
// ---- Szene 3: Website im Handy ----
const KN={x:345,y:1130,w:530,h:128};
function seite(w,h,f){fuell(B('mat/cafeneu.jpg'),0,0,w,h,{z:1.12+.0006*(f-300)});let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(6,7,12,.62)');g.addColorStop(.35,'rgba(6,7,12,.12)');g.addColorStop(.62,'rgba(6,7,12,.55)');g.addColorStop(1,'rgba(6,7,12,.95)');c.fillStyle=g;c.fillRect(0,0,w,h);
 sz_('Morgenduft',46,186,40);c.fillStyle='#fff';for(const q of[0,15])c.fillRect(w-104,162+q,58,5);
 FAM='K';wort('Heute zu.',w/2,850,132,{sch:.3});wort('Morgen dein Platz.',w/2,970,78,{sch:.3});FAM='G';
 const m=P(f,374,396),e=fed(f,374,30),z=f>=448?1:0,q=fed(f,448,26),br=mix(KN.h,KN.w,e)*(z?mix(1,KN.h*1.5/KN.w,q):1),ho=KN.h*(z?mix(1,1.5,q):1);const dr=Math.exp(-Math.pow((f-446)/4,2))*.06;
 if(f>=372&&f<500){c.save();c.translate(KN.x,KN.y);c.scale(1-dr,1-dr);c.fillStyle='#fff';rr(-br/2,-ho/2,br,ho,ho/2);c.fill();if(!z)wort('Tisch buchen',0,20,56,{col:TI,sch:0,al:m});else haken(0,0,82,TI,P(f,454,470));c.restore()}
 sz_('Speisekarte',w/2-222,1262,34,'rgba(255,255,255,.75)');sz_('Anfahrt',w/2+92,1262,34,'rgba(255,255,255,.75)');if(f>=436&&f<475){const a=P(f,436,447)*(1-P(f,447,462));c.fillStyle=`rgba(20,24,40,${.28*a})`;kreis(KN.x+90,KN.y+16,58);c.fill()}if(f>=436&&f<475)tipp(KN.x+90,KN.y+16,f,447,46)}
const HA=f=>{const e=fed(f,312,54),r=ein(P(f,486,516)),b=nachf(f-448,.42,.11);return{x:540+r*60,y:1230+(1-e)*1500+r*1900+b*16,h:1500,rx:.06+b*.07+r*.9,ry:-.2+(1-e)*-3.6+Math.sin((f-360)/38)*.09+r*.5,rz:.035+(1-e)*.4+r*.35,uhr:'23:47',st:'#fff'}};
// ---- Szene 4: Mond als Uhr, Anfragen kreisen ----
const PI2=Math.PI*2,PIL=[['Tisch für 2',560],['Torte abholen',578],['Tisch für 4',596],['Geburtstag',612],['4 Croissants',628],['Tisch für 3',644]];
const STD=[['23 Uhr',536],['1 Uhr',584],['3 Uhr',606],['4 Uhr',621],['5 Uhr',637],['6 Uhr',666]];
function pille(t,x,y,s,al=1){c.save();c.globalAlpha*=al;c.translate(x,y);c.scale(s,s);font(54);const b=c.measureText(t).width+150;c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=40;c.shadowOffsetY=16;c.fillStyle='#fff';rr(-b/2,-58,b,116,58);c.fill();c.shadowColor='transparent';c.fillStyle=ROT;kreis(-b/2+56,0,17);c.fill();wort(t,-b/2+92,19,54,{mitte:0,col:TI,sch:0});c.restore()}
function kreiser(f,vorn){PIL.forEach(([t,a],i)=>{if(f<a||f>=740)return;const e=aus(P(f,a,a+34)),z=ein(P(f,700,728+i*2)),w=i/6*PI2+(f-560)*.024+ein(P(f,650,730))*3,d=Math.sin(w),R=mix(0,1,e)*(1-z);if((d>=0)!=vorn)return;const x=540+Math.cos(w)*300*R,y=990+d*230*R-Math.cos(w)*150*R;pille(t,x,y,mix(.35,mix(.58,1.0,(d+1)/2),e)*(1-z*.9),P(f,a,a+5))})}
function zeigerU(f,x,y,r){const al=P(f,522,536)*(1-P(f,690,700));if(al<=0)return;const u=weg(f,[[528,0],[676,1]],t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2),st=23+u*7,q=(w,l,b,col)=>{c.save();c.rotate(w);c.strokeStyle=col;c.lineWidth=b;c.lineCap='round';c.beginPath();c.moveTo(0,r*.12);c.lineTo(0,-l);c.stroke();c.restore()};c.save();c.globalAlpha*=al;c.translate(x,y);c.strokeStyle='#0d1018';c.lineCap='round';for(let i=0;i<12;i++){c.save();c.rotate(i/12*PI2);c.lineWidth=i%3?8:18;c.beginPath();c.moveTo(0,-r*.86);c.lineTo(0,-r*(i%3?.8:.74));c.stroke();c.restore()}c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=18;c.shadowOffsetY=10;q(st%12/12*PI2,r*.45,34,'#0d1018');q((st%1)*PI2,r*.7,20,'#0d1018');c.shadowColor='transparent';c.fillStyle='#0d1018';kreis(0,0,30);c.fill();c.fillStyle=ROT;kreis(0,0,12);c.fill();c.restore()}
// ---- Szene 5: Kalender, ein Platz ist noch frei ----
const ZT=['17:00','17:30','18:00','18:30','19:00','19:30','20:00','20:30','21:00','21:30','22:00','22:30'],FREI=7,ZP=i=>[540+(i%3-1)*318,730+Math.floor(i/3)*318],RF=[4,0,8,2,10,6,1,9,3,11,5];
function kalender(f){const e=aus(P(f,716,752));const w=P(f,716,730);sz_('Samstag',72,500-(1-e)*120,170,HE,0,w);for(let i=0;i<12;i++){const[x,y]=ZP(i),o=fed(f,718+(i%3+Math.floor(i/3))*3,30);if(o<=0)continue;c.strokeStyle='rgba(244,242,238,.32)';c.lineWidth=5;kreis(x,y,134*o);c.stroke();sz_(ZT[i],x,y+22,62,'rgba(244,242,238,.5)',1);const j=RF.indexOf(i);if(j<0)continue;const a=738+j*5.2,u=fed(f,a,26);if(f<a)continue;const fl=aus(P(f,a,a+16)),X0=mix(540,x,fl),Y0=mix(990,y,fl)-Math.sin(fl*Math.PI)*120;c.fillStyle='#f4f2ee';kreis(X0,Y0,134*Math.max(.2,u));c.fill();sz_(ZT[i],X0,Y0+22,62,TI,1,P(f,a+8,a+16))}}
// ---- Kugel-Bahn ----
const bo=(a,b,u,h)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)-Math.sin(u*Math.PI)*h];
function bahn(f){const p=[S1.px,S1.py];
 if(f<56)return{x:p[0],y:p[1],r:S1.r,k:0};
 if(f<150){const h=weich(P(f,56,74)),t=Math.max(0,f-74),g=P(f,74,112);return{x:mix(p[0],600,weich(g)),y:p[1]-h*330+(t<=38?.0:0)+Math.pow(g,2)*(1500-p[1]+330)+Math.max(0,f-112)*4,r:mix(S1.r,170,weich(P(f,60,112))),k:0}}
 if(f<186)return{x:mix(-120,FZ[0][0],aus(P(f,150,186))),y:mix(1500,FZ[0][1],aus(P(f,150,186))),r:62,k:1};
 if(f<236){const[x,y]=fzp(io(P(f,186,236)));return{x,y,r:62,k:1,zug:1}}
 if(f<300){const t=P(f,236,252),q=f<252?t*t:1,b=f<252?0:Math.abs(Math.sin((f-252)/13*Math.PI))*46*Math.exp(-(f-252)/16);return{x:540,y:mix(1345,1490,q)-b,r:mix(62,72,t),k:1}}
 if(f<374){const o=HA(f),z=window.DREIP(KN.x,KN.y,o),u=P(f,322,374);if(f<322){const h=aus(P(f,300,322));return{x:540,y:1490-h*820,r:mix(72,110,h),k:1}}const[x,y]=bo([540,670],z,u*u*.4+u*.6,250*(1-u*.3));return{x,y,r:mix(110,66,u),k:1}}
 if(f<476)return null;
 if(f<700){const o=HA(Math.min(f,486)),z=window.DREIP(KN.x,KN.y,o),e=fed(f,476,48);return{x:mix(z[0],540,e),y:mix(z[1],990,e),r:mix(70,330,e)*(1+.03*nachf(f-540,.3,.03)),k:1}}
 const Z=ZP(FREI);if(f<812){const u=io(P(f,700,740)),s=P(f,772,808);const y1=mix(990,270,u),x1=mix(540,880,u),h=weich(P(f,760,782)),q=P(f,782,808);return{x:mix(x1,Z[0],q*q*(3-2*q)),y:y1-h*70+(Z[1]-y1+70)*Math.pow(q,2.4),r:mix(330,mix(112,134,s),u),k:1}}
 if(f<902)return{x:mix(Z[0],540,P(f,812,834)),y:mix(Z[1],960,P(f,812,834)),r:mix(134,1500,Math.pow(P(f,812,836),2.2)),k:1-P(f,810,822)};
 if(f<990){const e=io(P(f,900,940)),q=GM();return{x:mix(540,q.px,e),y:mix(960,q.py,e)-Math.sin(e*Math.PI)*260,r:mix(1500,q.r,Math.pow(e,.55)),k:0}}
 const q=GM(),L=LO();if(f<1130){const e=io(P(f,990,1024)),m=fed(f,1024,26);const s=aus(P(f,1040,1064));return{x:mix(mix(q.px,540,e),L.px,s),y:mix(q.py,880,e)-Math.sin(e*Math.PI)*300,r:mix(mix(q.r,120,e),L.s*.12,m),k:0,ic:m,sch:s*(1-ein(P(f,1112,1130)))}}
 const e=io(P(f,1130,1164));return{x:mix(L.px,S1.px,e),y:mix(880,S1.py,e)-Math.sin(e*Math.PI)*170,r:mix(L.s*.12,S1.r,aus(P(f,1130,1160))),k:0,ic:1-aus(P(f,1130,1146)),sch:0}}
const GM=()=>{const s=passt('Morgen',800);font(s);const w=c.measureText('Morgen').width;return{s,px:540-(w+150)/2+w+72,py:1090-58,r:62,x0:540-(w+150)/2}};
const LO=()=>{const s=176;font(250);const tw=c.measureText('foav').width,g=s+40+tw;return{s,tw,x0:540-g/2,px:540-g/2+s/2}};
const HITS=[252,448,812,836];
// Schnittzeit: stehender Anfang und dunkle Pause gekuerzt
const MAP=f=>f<20?f:f<112?f+20:f+34;let KOK=0;
function szene(roh){if(!KOK){DREI([]);KOK=1}const f=MAP(roh);maße();const k=bahn(f),dreh=roh*.03+(f>520&&f<700?ein(P(f,528,676))*1.4:0);
 // Grund
 const nacht=f<118?weich(P(f,84,124)):f<902?1:1-1;c.fillStyle=f<150?lerpf([244,242,238],[7,8,13],nacht):f<902?NA:HE;c.fillRect(0,0,W,H);
 if(f<150){const g=P(f,80,104)*(1-P(f,112,140));if(g>0){const q=c.createRadialGradient(600,1450,60,600,1450,1300);q.addColorStop(0,`rgba(200,10,40,${.75*g})`);q.addColorStop(1,'rgba(90,0,40,0)');c.fillStyle=q;c.fillRect(0,0,W,H)}}
 if(f>=150&&f<812){const g=c.createRadialGradient(k?k.x:540,k?k.y:1100,0,k?k.x:540,k?k.y:1100,1150);g.addColorStop(0,'rgba(58,72,116,.55)');g.addColorStop(1,'rgba(20,24,44,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
 const[wx,wy,wr]=wackel(f,HITS,20),zs=stoss(f,[252,448],.035)+stoss(f,[812],.1);
 // Kalender: Kamera faellt auf den freien Platz
 let KZ=1,KX=540,KY=960,KR=0;if(f>=686&&f<836){const q=ein(P(f,776,812)),Z=ZP(FREI),b=weg(f,[[686,0],[708,1],[764,0]],weich);KZ=(1+.28*b)*mix(1,1.75,q);KX=mix(540,Z[0],q*.8);KY=mix(960,Z[1],q*.8);KR=b*-.16+q*.08}
 c.save();c.translate(540+wx,960+wy);c.rotate(wr+KR);c.scale(KZ*(1+zs),KZ*(1+zs));c.translate(-KX,-KY);
 if(f<150){titel1(f,99);if(k)kugel(k.x,k.y,k.r,0,dreh,{gl:.25*P(f,74,110)});if(f>78)huegel(mix(2060,-260,Math.pow(P(f,78,148),1.7)),NA)}
 if(f>=145&&f<330){zeile(['Und','deine'],f,[146,152],540,470,190,{col:HE,raus:300,d:28});zeile(['Website'],f,[162],540,680,230,{col:HE,raus:303,d:30});const u=io(P(f,186,236)),w=io(P(f,296,314));fzeichen(w,f<236?u:1)}
 if(f>=312&&f<700){if(f<520){knallz('Hat offen.',f,352,478,360)}if(f<520)iph([{...HA(f),mal:(w,h)=>seite(w,h,f)}],.6)}
 if(f>=536&&f<712)rollwort(STD,f,540,430,250,700,{col:HE,sch:0});
 if(f>=550&&f<742)kreiser(f,false);
 if(f>=704&&f<836)kalender(f);
 if(k&&f>=150&&f<902){kugel(k.x,k.y,k.r,k.k,dreh,{gl:k.k>.5&&k.r<700?.3:0})}
 if(f>=520&&f<702&&k)zeigerU(f,k.x,k.y,k.r);
 if(f>=550&&f<742)kreiser(f,true);
 c.restore();
 if(f>=812&&f<902)knall('Voll.',f,832,896,960,560,{w:850,sch:.25,x:540});
 if(f>=902){const q=GM();{const a=weich(P(f,902,930))*(1-weich(P(f,985,1030)));if(a>0){const g=c.createRadialGradient(k.x,k.y,0,k.x,k.y,1300);g.addColorStop(0,`rgba(226,30,60,${.42*a})`);g.addColorStop(.35,`rgba(240,120,130,${.24*a})`);g.addColorStop(1,'rgba(244,242,238,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}}if(f<1024){zeile(['Guten'],f,[926],q.x0,1090-q.s*.98,q.s,{mitte:0,raus:984,d:28,col:TI});zeile(['Morgen'],f,[932],q.x0,1090,q.s,{mitte:0,raus:988,d:28,col:TI})}
  if(f>=1024&&f<1150){const L=LO(),m=k.ic,s=L.s*m;c.save();c.translate(k.x,k.y);c.rotate((1-m)*-1.6);c.fillStyle=TI;rr(-s/2,-s/2,s,s,s*.28);c.fill();c.fillStyle=HE;kreis(0,0,s*.295);c.fill();c.restore();if(k.sch>0){c.save();c.beginPath();c.rect(k.x+L.s/2+10,600,1100,600);c.clip();wort('foav',L.x0+L.s+42-(1-k.sch)*L.tw,880+88,250,{mitte:0,col:TI,sch:0});c.restore()}zusatz('Websites, die offen bleiben',f,1062,1116,1130,TI,72)}
  if(f>=1140)titel1(0,(f-1146)*1.0);
  kugel(k.x,k.y,k.r,0,dreh,{gl:0});{const a=weich(P(f,1036,1060))*(1-weich(P(f,1122,1140)));if(a>0){c.save();c.globalAlpha=a;c.fillStyle=TI;kreis(k.x,k.y,k.r+.6);c.fill();c.restore()}}
 }}
// Wort steht hinter dem Handy, schlaegt von vorn ein
function knallz(t,f,a,b,y){const e=aus(P(f,a,a+14)),r=ein(P(f,b,b+16));if(f<a||r>=1)return;const s=passt(t,940);c.save();c.translate(540,y);const z=mix(1.7,1,e);c.scale(z,z);wort(t,0,s*.3-r*500,s,{col:HE,sch:0,al:P(f,a,a+4)*(1-r),bl:(1-e)*16+r*14});c.restore()}
