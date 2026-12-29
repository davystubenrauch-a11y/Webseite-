const W=1080,H=1920,ENDE=330;
// ---------- Licht-Ringe (WebGL) ----------
const gc=new OffscreenCanvas(W,H),g=gc.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});
const FS=`precision highp float;uniform vec2 C;uniform float M,Z,R,TW,ST,HR,HT,SW,IN,WE;uniform vec3 A,B,D;
float h1(float n){return fract(sin(n*91.345+7.1)*43758.5453);}
const float PI=3.14159265;
vec3 rohr(float q,float a,vec3 c,vec3 d){ // q -1..1 quer zum Rohr
 float n=clamp(q,-1.,1.),hh=sqrt(max(0.,1.-n*n));vec2 dir=vec2(cos(a),sin(a))*n;
 float l=dot(vec3(dir,hh),normalize(vec3(-.45,.75,.62)));
 vec3 k=mix(d,c,smoothstep(-.35,.75,l));
 k+=vec3(1.)*pow(max(0.,l),26.)*.95;                       // Glanzlicht
 k+=c*.55*pow(1.-hh,3.)*smoothstep(-.2,-.9,dot(dir,vec2(-.45,.75))); // Kantenlicht
 return k;}
void main(){vec2 p=(gl_FragCoord.xy-vec2(C.x,1920.-C.y))/540.;float r=length(p)+1e-5,a=atan(p.y,p.x);
 if(M>.5){ // einzelner grosser Ring
  float w=HT*.5,q=(r-HR)/w,aa=2.2/540./w;float al=1.-smoothstep(1.-aa,1.,abs(q));
  float s=mod(PI*.5-a,2.*PI)/(2.*PI);float len=SW;float ed=0.;
  if(len<.999){float ue=max(s-len,0.)*2.*PI*HR;ue=min(ue,(1.-s)*2.*PI*HR);float dd=length(vec2(ue,r-HR))/w;al=1.-smoothstep(1.-aa,1.,dd);}
  vec3 k=rohr(q,a,A,D);float gl=exp(-max(0.,abs(r-HR)-w)*7.)*IN*.75*smoothstep(.0,.1,len);
  gl_FragColor=vec4(k*al+A*gl*(1.-al),max(al,gl*.0));return;}
 float lu=log2(r)*1.55,u=lu-Z;vec3 col=D*.20+B*.10*exp(-r*1.4);
 for(int i=-1;i<=1;i++){float n=floor(u)+float(i),v=u-n-.5;float z1=h1(n),z2=h1(n+37.),z3=h1(n+91.);
  float w=mix(.17,.40,z3),halb=mix(1.15,3.0,z2);if(z2>.72)halb=4.;
  float aw=a+R*(z1>.5?1.:-1.)*(.5+z1)+z1*17.+TW*u;aw=mod(aw+PI,2.*PI)-PI;
  float ue=max(abs(aw)-halb,0.)/.4472;if(ue>0.){float re=(PI-halb)/.4472;ue=min(ue,re);}
  float d=length(vec2(ue,v))-w,aa=1.6/540./r/.4472*1.2;
  float al=1.-smoothstep(-aa,aa,d);vec3 c=z3>.62?A:(z1>.80?mix(A,vec3(1.),.82):B),dk=mix(D,c,.22);
  vec3 k=rohr(clamp(v/w,-1.,1.)*(ue>0.?.6:1.),a,c,dk);float tief=smoothstep(.015,.42,r);k*=mix(.25,1.,tief);
  col=mix(col,k,al)+c*exp(-max(d,0.)*5.5)*.20*(1.-al)*mix(.4,1.,tief)*IN;}
 // Lichtstreifen im Flug
 float zz=a/(2.*PI)*90.,id=floor(zz),y=fract(lu*.42-Z*.9*(.6+h1(id))-h1(id+5.)*9.);float sl=smoothstep(.5,.05,abs(fract(zz)-.5))*step(.62,h1(id+11.))*smoothstep(0.,.05,y)*smoothstep(.05+.35*ST,.05,y);
 col+=mix(A,vec3(1.),.75)*sl*ST*smoothstep(.10,.8,r);
 col+=mix(A,vec3(1.),.6)*exp(-r*r*30.)*IN*.55; // heller Kern
 col=mix(col,vec3(1.),WE);col*=1.-.32*smoothstep(.9,2.0,r);
 col=col/(1.+max(vec3(0.),col-.85)*.75);gl_FragColor=vec4(col,1.);}`;
const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o};
const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);g.useProgram(pr);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'q');g.vertexAttribPointer(g.getAttribLocation(pr,'q'),2,g.FLOAT,false,0,0);g.viewport(0,0,W,H);
const U={};for(const k of['C','M','Z','R','TW','ST','HR','HT','SW','IN','WE','A','B','D'])U[k]=g.getUniformLocation(pr,k);
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255),mf=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const ROT={A:rgb('#ff2b4e'),B:rgb('#b3062f'),D:rgb('#2c0210')},BLAU={A:rgb('#2f6bff'),B:rgb('#0b35c9'),D:rgb('#020a33')},WEISS={A:rgb('#f4f5f7'),B:rgb('#c9ccd3'),D:rgb('#8d929d')};
function gl(o,F){g.uniform2f(U.C,o.x,o.y);for(const k of['M','Z','R','TW','ST','HR','HT','SW','IN','WE'])g.uniform1f(U[k],o[k]||0);for(const k of['A','B','D'])g.uniform3fv(U[k],F[k]);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,3);c.drawImage(gc,0,0)}
const MX=540,MY=1000;
function welt(f,F,{x=MX,y=MY,we=0}={}){gl({x,y,M:0,Z:flugZ(f),R:f*.021+flugZ(f)*.35,TW:.12,ST:tempo(f),IN:1,WE:we},F)}
function ring(x,y,r,d,F,{sw=1,gl:gg=1}={}){if(r<2)return;gl({x,y,M:1,HR:r/540,HT:d/540,SW:sw,IN:gg},F)}
// ---------- Zeitplan ----------
const T={blink:4,rein:11,foto:64,klick:106,auf:122,tor:176,platte:212,hin:222,tipp:246,zu:266,logo:300};
// Flug: ruhiges Treiben plus drei Schuebe
const flugZ=f=>f*.012+5.2*weich(P(f,T.rein,T.foto+8))+.9*aus(P(f,T.klick,T.klick+40))+5.0*weich(P(f,T.tor-6,T.platte+6))+1.5*aus(P(f,T.tipp,T.tipp+40))-3.6*weich(P(f,T.zu-4,T.logo));
const tempo=f=>cl(Math.abs(flugZ(f+1)-flugZ(f-1))/2*7-.05,0,1.3);
async function start(){await document.fonts.load('100px G');await lade('hand','hand.png');for(let i=0;i<=30;i++)await lade('w'+i,'w'+String(i).padStart(2,'0')+'.webp')}
const fk=f=>'f'+String(cl(Math.round(f<T.klick?1:1+(f-T.klick)*2.6),1,300)).padStart(3,'0');
async function vor(f){const w=[];if(f>T.rein&&f<T.platte){const a=+fk(f-1).slice(1),z=+fk(f+1).slice(1);for(let i=a;i<=z;i++)w.push('f'+String(i).padStart(3,'0'))}for(const k of Object.keys(KL))if(!w.includes(k))delete KL[k];await Promise.all(w.map(k=>KL[k]||lade(k,'k/fa/'+k.slice(1)+'.jpg',KL)))}
// ---------- Logo ----------
const LW=930,LS=LW/2887,LX=540-LW/2,LY=960-390*LS,IX=LX+350*LS,IY=960;
const SCH=[[838, "M88.5 0V554.125Q88.5 648.125 141.125 693.5625Q193.75 739 296.625 739H365.75V625.25H288.125Q259.25 625.25 243.625 609.4375Q228 593.625 228 565.125V0ZM22 426V535.5H374.5V426Z"], [1182, "M339.875 -19.25Q268 -19.25 212.5 3.5Q157 26.25 118.625 65.4375Q80.25 104.625 60.5 154.875Q40.75 205.125 40.75 260.5V282.25Q40.75 338.875 61.3125 389.9375Q81.875 441 120.75 480.1875Q159.625 519.375 215.125 541.9375Q270.625 564.5 339.875 564.5Q409.75 564.5 464.9375 541.9375Q520.125 519.375 559.0 480.1875Q597.875 441 618.4375 389.9375Q639 338.875 639 282.25V260.5Q639 205.125 619.25 154.875Q599.5 104.625 561.125 65.4375Q522.75 26.25 467.25 3.5Q411.75 -19.25 339.875 -19.25ZM339.875 108Q388.625 108 421.75 129.1875Q454.875 150.375 472.0625 187.5625Q489.25 224.75 489.25 271.375Q489.25 319.625 471.5625 356.8125Q453.875 394 420.4375 415.625Q387 437.25 339.875 437.25Q293.125 437.25 259.5 415.625Q225.875 394 208.1875 356.8125Q190.5 319.625 190.5 271.375Q190.5 224.75 207.6875 187.5625Q224.875 150.375 258.3125 129.1875Q291.75 108 339.875 108Z"], [1797, "M405.625 0V161.25H380.875V338.75Q380.875 383.125 359.25 405.1875Q337.625 427.25 292 427.25Q268.5 427.25 233.0 426.25Q197.5 425.25 160.625 423.625Q123.75 422 94.25 420V546.5Q117.5 548.5 147.3125 550.3125Q177.125 552.125 209.0625 552.9375Q241 553.75 268.75 553.75Q352.625 553.75 409.3125 530.8125Q466 507.875 495.0625 460.125Q524.125 412.375 524.125 336.125V0ZM230.625 -14Q171.875 -14 127.4375 6.8125Q83 27.625 58.25 66.9375Q33.5 106.25 33.5 161.25Q33.5 221.375 63.6875 259.6875Q93.875 298 148.5 316.5625Q203.125 335.125 275.875 335.125H397.125V249.375H274.375Q229.5 249.375 205.375 227.3125Q181.25 205.25 181.25 169.375Q181.25 134.125 205.375 112.4375Q229.5 90.75 274.375 90.75Q302.125 90.75 325.3125 100.75Q348.5 110.75 363.6875 134.9375Q378.875 159.125 380.875 201.75L416.875 162.5Q411.875 105.5 389.375 66.375Q366.875 27.25 327.375 6.625Q287.875 -14 230.625 -14Z"], [2311, "M183.5 0 16.5 545.25H170.25L328.875 0ZM228.75 0V123.5H382.875V0ZM286 0 422.25 545.25H566.25L422 0Z"]].map(([x,d])=>[x,new Path2D(d)]);

function schriftzug(f,al,wo){// Buchstaben schieben sich hinter dem Zeichen hervor
 SCH.forEach(([x,p],i)=>{const e=wo(i);if(e<=.002)return;c.save();c.beginPath();c.rect(IX+350*LS+14,0,W,H);c.clip();c.globalAlpha=al;c.translate(LX+x*LS-(1-e)*(260+i*120),LY+739*LS);c.scale(LS,-LS);c.fillStyle='#0A0B0E';c.fill(p);c.restore()})}
const kachel=(x,y,h,q=170/350)=>{c.beginPath();c.roundRect(x-h,y-h,h*2,h*2,h*q)};
// Schein auf hellem Grund, damit der Anfang nicht flach ist
function hell(){const q=c.createRadialGradient(540,820,100,540,960,1250);q.addColorStop(0,'#ffffff');q.addColorStop(1,'#e6e8ec');c.fillStyle=q;c.fillRect(0,0,W,H)}
function anfang(f){// Logo -> Punkt springt auf -> Sturz durch den Ring
 const b=f-T.blink,z=Math.exp(ein(P(f,T.rein,T.foto-20))*.35*Math.log(34)+weich(P(f,T.rein+2,T.foto-20))*.65*Math.log(34)),ant=Math.sin(P(f,T.rein-8,T.rein+6)*Math.PI)*.05;
 const cx=mix(IX,MX,weich(P(f,T.rein,T.rein+24))),cy=mix(IY,MY,weich(P(f,T.rein,T.rein+24)));
 hell();c.save();const zz=z*(1-ant);kam(zz,IX,IY,0,cx,cy);
 schriftzug(f,1-P(f,T.rein+8,T.rein+22),i=>1-ein(P(f,T.rein-4+(3-i)*2,T.rein+12+(3-i)*2)));
 c.shadowColor='rgba(10,14,30,.35)';c.shadowBlur=50*zz;c.shadowOffsetY=22*zz;c.fillStyle='#0A0B0E';kachel(IX,IY,350*LS);c.fill();c.restore();
 const auf=fed(f,T.blink+2,20),ri=125*LS*zz,loch=ri*cl(auf*1.0,0,1.08);
 // im Ring: die rote Welt
 if(auf>.01){c.save();kreis(cx,cy,Math.max(.1,loch+zz));c.clip();welt(f,ROT,{x:cx,y:cy});c.restore()}
 const nr=162.5*LS*zz,farb=P(f,T.blink+2,T.rein+16);const F={A:mf(WEISS.A,ROT.A,farb),B:WEISS.B,D:mf(WEISS.D,ROT.D,farb)};
 if(nr<1500){if(farb<=0){c.lineWidth=75*LS*zz;c.strokeStyle='#F4F5F7';kreis(cx,cy,nr);c.stroke()}else{ring(cx,cy,nr,75*LS*zz,F,{gl:farb*.7});if(farb<.5){c.save();c.globalAlpha=1-farb*2;c.lineWidth=75*LS*zz-1;c.strokeStyle='#F4F5F7';kreis(cx,cy,nr);c.stroke();c.restore()}}}
 // Punkt: duckt sich, springt auf die Kamera zu
 const du=Math.sin(P(f,2,T.blink+2)*Math.PI),pk=(1-.45*du)*(1+ein(P(f,T.blink+1,T.blink+13))*2.2),pa=1-P(f,T.blink+5,T.blink+13);if(pa>0){c.save();c.globalAlpha=pa;c.fillStyle='#F4F5F7';kreis(cx,cy,62*LS*zz*pk);c.fill();c.restore()}
}
function foto(f){// Foto im Ring, Klick, Film
 const e=fed(f,T.foto-14,34),puls=nachf(f-T.klick,.55,.12),gr=ein(P(f,T.auf,T.auf+28)),r=410*Math.exp((1-cl(e,0,1.2))*-4.2)*(1+puls*.09)*Math.exp(gr*Math.log(3.6)),tot=1-P(f,T.klick,T.klick+10);
 if(r<3)return;c.save();kreis(MX,MY,r);c.clip();
 const k=mix(1.52,1.95,weich(P(f,T.klick,T.tor+34)))+(1-cl(e))*1.2+puls*.03;const im=KL[fk(f)];if(im){c.translate(MX,MY);c.rotate((1-cl(e))*-.5);c.scale(k,k);c.translate(-372,-985);if(tot>0)c.filter=`grayscale(${tot*.85}) brightness(${1-tot*.16}) contrast(${1-tot*.1})`;c.drawImage(im,0,0,W,H);c.filter='none'}
 c.restore();
 if(gr<1){const q=c.createRadialGradient(MX,MY,r*.72,MX,MY,r);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(20,0,6,.55)');c.save();c.globalAlpha=1-gr;c.fillStyle=q;kreis(MX,MY,r);c.fill();c.restore();
  ring(MX,MY,r*1.09,r*.20,ROT,{sw:cl(io(P(f,T.foto-14,T.foto+14))*1.02),gl:.8+puls*1.2})}
 // Play-Dreieck
 const pe=fed(f,T.foto+4,24),dr=Math.sin(P(f,T.klick-9,T.klick+3)*Math.PI)*.2,we=ein(P(f,T.klick,T.klick+15));if(pe>0&&we<1){c.save();c.globalAlpha=1-we;c.translate(MX+12,MY);c.rotate((1-pe)*-1.4);const s=pe*(1-dr)*(1+we*4.5);c.scale(s,s);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=60;c.shadowOffsetY=18;c.fillStyle='#fff';c.strokeStyle='#fff';c.lineJoin='round';c.lineWidth=44;c.beginPath();c.moveTo(-66,-92);c.lineTo(96,0);c.lineTo(-66,92);c.closePath();c.stroke();c.shadowColor='transparent';c.fill();c.stroke();c.restore()}
 const gg=c.createLinearGradient(0,0,0,760);gg.addColorStop(0,'rgba(0,0,0,.55)');gg.addColorStop(1,'rgba(0,0,0,0)');c.save();c.globalAlpha=gr;c.fillStyle=gg;c.fillRect(0,0,W,760);c.restore();
 rolle([['Foto.',T.foto+2],['Film.',T.klick+2]],f,446,900,T.tor+2,{s:300,sch:.35})}
function nachf(t,a=.6,b=.2){return t<=0?0:Math.sin(t*a)*Math.exp(-t*b)}
const HS={x:452,y:713,w:640,h:1392};
function handy(f){const e=1-Math.pow(1-P(f,T.hin,T.tipp),2.6),w=ein(P(f,T.zu-6,T.zu+16)),st=nachf(f-T.tipp,.8,.2)*16,k=.80,x=mix(980,640,e)+w*160,y=mix(2700,1745,e)+st+w*1500,rot=mix(.34,-.07,e)+w*.3;if(f<T.hin||w>=1)return;
 c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.translate(-(HS.x+HS.w/2),-(HS.y+HS.h/2));c.save();c.shadowColor='rgba(0,2,20,.75)';c.shadowBlur=90;c.shadowOffsetX=30;c.shadowOffsetY=50;c.drawImage(IMG.hand,0,0);c.restore();
 c.save();c.beginPath();c.roundRect(HS.x-3,HS.y-3,HS.w+5,HS.h+6,84);c.clip();const an=P(f,T.tipp,T.tipp+8),q=c.createLinearGradient(0,HS.y,0,HS.y+HS.h);q.addColorStop(0,'#0d1016');q.addColorStop(1,'#050608');c.fillStyle=q;c.fillRect(HS.x-10,HS.y-10,HS.w+20,HS.h+20);
 if(an>0){for(let i=0;i<5;i++){const s=fed(f,T.tipp+2+i*3,16);c.save();c.translate(HS.x+HS.w/2+(i-2)*112,HS.y+330);c.scale(s,s);c.shadowColor='rgba(120,160,255,.95)';c.shadowBlur=36;c.fillStyle='#fff';stern(0,0,50);c.fill();c.restore()}}
 c.restore();c.drawImage(IMG.hand,0,0);c.restore()}
function platte(f){// Platte schiesst aus dem Tunnel, dreht sich ein; am Ende wird sie zum Punkt im Logo
 const e=fed(f,T.platte-24,36),z=weich(P(f,T.zu,T.logo)),pu=nachf(f-T.tipp,.55,.12);
 const cx=mix(MX,IX,z),cy=mix(MY,IY,z),ex=(a,b)=>Math.exp(mix(Math.log(a),Math.log(b),z));
 const r0=385*Math.exp((1-cl(e,0,1.2))*-4.6)*(1+pu*.05),R=ex(385,62*LS)*(r0/385),RR=ex(468,162.5*LS)*(r0/385)*(1+pu*.03),RD=ex(76,75*LS)*(r0/385);
 return{e,z,pu,cx,cy,R,RR,RD}}
function blau(f){const p=platte(f),kh=Math.exp(mix(Math.log(1500),Math.log(350*LS),p.z));
 if(p.z>0){hell();schriftzug(f,1,i=>fed(f,T.logo-16+i*3,26));c.save();c.shadowColor='rgba(10,14,30,.35)';c.shadowBlur=mix(0,50,p.z);c.shadowOffsetY=mix(0,22,p.z);c.fillStyle='#0A0B0E';kachel(p.cx,p.cy,kh);c.fill();c.restore();c.save();kachel(p.cx,p.cy,kh);c.clip()}
 const dun=weich(P(f,T.zu+6,T.logo-4));if(dun<1){c.save();if(p.z>0)c.globalAlpha=1-dun;welt(f,BLAU,{x:p.cx,y:p.cy});c.restore()}if(p.z>0)c.restore();
 {const q=c.createRadialGradient(p.cx,p.cy,p.R*.9,p.cx,p.cy,p.RR);q.addColorStop(0,'#01061f');q.addColorStop(1,'#06185e');c.save();c.globalAlpha=(1-dun)*.96;c.fillStyle=q;kreis(p.cx,p.cy,p.RR);c.fill();c.restore()}
 // Wellen vom Tipp
 for(let i=0;i<3;i++){const q=P(f,T.tipp+i*6,T.tipp+i*6+34);if(q<=0||q>=1||p.z>.3)continue;c.save();c.globalAlpha=(1-q)*.95;c.lineWidth=mix(34,2,q);c.strokeStyle=i%2?'#9dbcff':'#fff';kreis(p.cx,p.cy,p.R+aus(q)*900);c.stroke();c.restore()}
 const we=weich(P(f,T.zu+4,T.logo-6)),F={A:mf(BLAU.A,WEISS.A,we),B:BLAU.B,D:mf(BLAU.D,WEISS.D,we)};
 const gla=1-weich(P(f,T.logo-14,T.logo+4));if(gla>0)ring(p.cx,p.cy,p.RR,p.RD,F,{sw:cl(io(P(f,T.platte-20,T.platte+10))*1.02),gl:(.9+p.pu*1.4)*(1-we)});
 if(gla<1){c.save();c.globalAlpha=1-gla;c.lineWidth=p.RD;c.strokeStyle='#F4F5F7';kreis(p.cx,p.cy,p.RR);c.stroke();c.restore()}
 if(p.R>2){const i=Math.round(cl(mix(0,15.5,cl(p.e)),0,30)),d=p.R*2*900/770;c.save();c.shadowColor='rgba(0,2,24,.7)';c.shadowBlur=70*(1-p.z);c.shadowOffsetY=34*(1-p.z);if(we<1)c.drawImage(IMG['w'+i],p.cx-d/2,p.cy-d/2,d,d);c.restore();if(we>0){c.save();c.globalAlpha=we;c.fillStyle='#F4F5F7';kreis(p.cx,p.cy,p.R);c.fill();c.restore()}}
 handy(f);rolle([['Ein Tipp.',T.platte]],f,430,900,T.zu-4,{s:270,sch:.35})}
function szene(f){f=((f%ENDE)+ENDE)%ENDE;c.filter='none';c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,W,H);FAM='G';
 if(f<T.foto-20)anfang(f);else if(f<T.tor)welt(f,ROT);
 if(f>=T.foto-14&&f<T.tor+30)foto(f);
 if(f>=T.tor-2){const t=P(f,T.tor-2,T.tor+22);if(t<1){const r=6*Math.exp(ein(t)*.5*Math.log(230)+t*.5*Math.log(230));c.save();kreis(MX,MY,r);c.clip();blau(f);c.restore();ring(MX,MY,r*1.08,r*.2,BLAU,{gl:1})}else blau(f)}}
let KO=null;function korn(f){if(!KO){KO=[];for(let k=0;k<4;k++){const o=new OffscreenCanvas(540,960),q=o.getContext('2d'),d=q.createImageData(540,960);let s=k*999+7;for(let i=0;i<d.data.length;i+=4){s=(s*16807)%2147483647;const v=s%256;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}q.putImageData(d,0,0);KO.push(o)}}X.save();X.globalCompositeOperation='overlay';X.globalAlpha=.045;X.drawImage(KO[f%4],0,0,W,H);X.restore()}
async function bild(f,n=8,sh=.9){await vor(f);X.globalAlpha=1;for(let i=0;i<n;i++){c.reset();c.imageSmoothingQuality='high';szene(f+(n>1?(i/n-.5)*sh:0));X.globalAlpha=1/(i+1);X.drawImage(off,0,0)}X.globalAlpha=1;korn(f)}
