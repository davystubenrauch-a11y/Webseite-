// Film "Macht dich das hungrig?" (KI-Werbevideos): Speisekarte -> echte Filme
const CF={feuer:[298],kaese:[298],steak:[298],kuchen:[298],milch:[366]};
const INK=[.09,.07,.06],PAP='#f4f0e8';
const WK=['burger','wein','gabel','cafe','kellner','feuer','kuchen','stueck','milch','steak','gasse','regen','kaese','croissant'];const WN=120;
// ---- Filmbilder laden
const VC=new Map();const vtex=async(k,u,mip)=>{if(VC.has(k)){VC.get(k).z=ZT;return}const o={z:ZT};VC.set(k,o);const i=new Image();i.src=u;try{await i.decode()}catch(e){if(window.STRENG)throw Error('fehlt '+u);return}const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);for(const[a,c]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,c);TX[k]={t,w:i.width,h:i.height};};
let ZT=0;const n4=i=>String(i).padStart(4,'0');
// Zeit im Clip (1/60 s) je Filmbild
const CZ={feuer:t=>kurve([[90,1],[120,8],[140,52],[200,92],[226,136],[285,176]],cl(t,90,285)),kaese:t=>kurve([[240,1],[270,40],[420,182]],cl(t,240,420)),steak:t=>kurve([[380,1],[405,14],[560,150]],cl(t,380,560)),kuchen:t=>kurve([[505,1],[540,60],[690,200]],cl(t,505,690)),milch:t=>kurve([[640,1],[670,40],[860,250]],cl(t,640,860))};
const WO={feuer:[90,285],kaese:[240,420],steak:[380,560],kuchen:[505,690],milch:[640,860]};
const wz=(i,t)=>1+Math.floor(((t*.5+i*37)%(2*WN-2)+2*WN-2)%(2*WN-2));const wi=(i,t)=>{const w=wz(i,t);return w<=WN?w:2*WN-w};
const BURG=t=>cl(Math.round(kurve([[1000,1],[1060,40],[1330,300]],cl(t,1000,1330))),1,300);
window.vor=async f=>{ZT=f;const L=[];for(const n in WO){const[a,b]=WO[n];if(f>=a-1&&f<=b+1)for(const d of[-.3,.3]){const c=CZ[n](f+d),i=cl(Math.floor(c),1,CF[n][0]-1);for(const j of[i,i+1])L.push(vtex('v:'+n+j,`v/${n}/${n4(j)}.jpg`));const m=i%2?i:i-1;for(const j of[m,m+2])L.push(vtex('m:'+n+j,`mt/${n}/${n4(j)}.png`))}}
 if(f>=790&&f<1240||f<2||f>1160)for(let i=0;i<WK.length;i++)for(const d of[-.3,.3]){const j=wi(i,f+d);L.push(vtex('w:'+i+'.'+j,`w/${WK[i]}/${n4(j)}.jpg`))}
 if(f>=990&&f<1340)for(const d of[-.3,.3]){const j=BURG(f+d);L.push(vtex('b:'+j,`v/burger/${n4(j)}.jpg`))}
 if(f>=984&&f<1190)L.push(vtex('t:'+f,`tel/${n4(f)}.png`));
 await Promise.all(L);for(const[k,o]of VC)if(o.z<f-2||o.z>f+2){if(TX[k]){g.deleteTexture(TX[k].t);delete TX[k]}VC.delete(k)}};
// ---- Vordergrund eines Films (Maske) und Wort-Shader
const VV=`uniform mat4 M;uniform vec2 G,J;out vec2 uv,q;void main(){vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1);uv=a;q=(a-.5)*G;vec4 p=M*vec4(q,0.,1.);float w=2200.-p.z;gl_Position=vec4((p.x-540.)/540.*2200.+J.x*w,-(p.y-960.)/960.*2200.+J.y*w,0.,w);}`;
const PF=prog(VV,`in vec2 uv,q;out vec4 o;uniform sampler2D A,B,Ma,Mb;uniform float k,mk,a,hell;uniform vec2 S;uniform vec4 Lu;void main(){vec3 c=mix(texture(A,uv).rgb,texture(B,uv).rgb,k);float al=1.;if(S.y>0.){float d=mix(texture(Ma,uv).r,texture(Mb,uv).r,mk);al=smoothstep(S.x,S.y,d+Lu.z*uv.y);if(Lu.y>0.)al=max(al,smoothstep(Lu.x,Lu.y,dot(c,vec3(.5,.4,.1)))*step(Lu.w,uv.y));}o=vec4(c*hell,1.)*al*a;}`);
const NO=`float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const PW=prog(VV,`in vec2 uv,q;out vec4 o;uniform sampler2D T,V;uniform int art;uniform vec2 G;uniform float p,t,a;uniform vec3 C,C2;${NO}
void main(){vec2 u=uv;float s;vec3 c=C;if(art==2){ // schmelzen
  float x=u.x*G.x/46.,dr=pow(n(vec2(x,3.)),2.2)*1.2+.25*n(vec2(x*.37,9.)),st=p*(.12+dr*1.25),y0=.165; float yy=u.y; if(yy>y0){float l=(yy-y0)/(1.+st*3.2);yy=y0+l;} yy-=p*p*.05*n(vec2(x*.5,1.)); float wob=(n(vec2(u.y*9.-t*.05,x*.3))-.5)*.006*p; s=texture(T,vec2(u.x+wob,yy)).a; float e=texture(T,vec2(u.x+wob-.004,yy-.012)).a; c=mix(C,C2,smoothstep(.2,1.,p)*.9); c+=vec3(1.,.95,.8)*clamp(s-e,0.,1.)*.7*smoothstep(0.,.25,p); }
 else if(art==1){s=texture(T,u).a;float k=n(q/13.)*.5+n(q/5.)*.3+u.y*1.1; float d=k-p*2.0+.05; s*=smoothstep(0.,.05,d);}
 else if(art==3){float al=texture(T,u).a;vec2 f=1./vec2(textureSize(T,0));float in_=1.;for(int i=0;i<8;i++){float w=float(i)*.7854;in_=min(in_,texture(T,u+vec2(cos(w),sin(w))*f*7.).a);}float li=1.-p+.014*sin(u.x*19.+t*.13)+.009*sin(u.x*43.-t*.19);float fu=smoothstep(li-.004,li+.004,u.y);float rand=al*(1.-in_);s=max(rand,al*fu);float ob=smoothstep(.06,.0,u.y-li)*fu;c=mix(C,C2,ob);}
 else if(art==4){s=texture(T,u).a;s=clamp((s-.5)/max(fwidth(s),1e-4)+.5,0.,1.);c=mix(C,texture(V,vec2(gl_FragCoord.x/1080.,gl_FragCoord.y/1920.)).rgb,p);}
 else if(art==5){s=texture(T,u).a;float b=G.y/G.x*.5625;c=texture(V,vec2(.02+u.x*.96,.60+(u.y-.5)*b)).rgb;float l=dot(c,vec3(.3,.59,.11));c*=mix(1.15,.60,smoothstep(.25,.85,l));c=mix(vec3(l)*.8,c,1.15);} else{s=texture(T,u).a;} o=vec4(c,1.)*s*a;}`);
const clip=(n,t,M,{fg=null,lu=[0,0,0,0],a=1,hell=1,b=1080,h=1920}={})=>{const c=CZ[n](t),i=cl(Math.floor(c),1,CF[n][0]-1);g.useProgram(PF.p);const u=PF.u;g.uniformMatrix4fv(u.M,false,KAM.multiply(M).toFloat32Array());g.uniform2f(u.G,b,h);g.uniform2f(u.J,...JI);g.uniform1f(u.k,cl(c-i));g.uniform1f(u.a,a);g.uniform1f(u.hell,hell);g.uniform2f(u.S,...(fg||[0,0]));g.uniform4f(u.Lu,...lu);const m=i%2?i:i-1;g.uniform1f(u.mk,cl((c-m)/2));[['A','v:'+n+i],['B','v:'+n+(i+1)],['Ma','m:'+n+m],['Mb','m:'+n+(m+2)]].forEach(([w,k],j)=>{g.uniform1i(u[w],j);g.activeTexture(g.TEXTURE0+j);g.bindTexture(g.TEXTURE_2D,(TX[k]||TX.weiss).t)});g.activeTexture(g.TEXTURE0);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.useProgram(VQ.p)};
const WT={};const wort=(k,T,s,fo='600',fam='San',ra=.25,un=.25)=>{const x0=new OffscreenCanvas(8,8).getContext('2d');x0.font=`${fo} ${s}px ${fam}`;x0.letterSpacing=(-.035*s)+'px';const w=x0.measureText(T).width,p=s*.12,c=new OffscreenCanvas(Math.ceil(w+2*p),Math.ceil(s*(1+ra+un)*.9)),x=c.getContext('2d');x.font=x0.font;x.letterSpacing=x0.letterSpacing;x.fillStyle='#fff';x.fillText(T,p,s*(.78+ra*.5));tex('W'+k,c);WT[k]={w:c.width,h:c.height,bl:s*(.78+ra*.5)-c.height/2,s}};
// Wort zeichnen; (x,y) = Mitte / Grundlinie
const wz_=(k,M,{art=0,p=0,t=0,a=1,col=[1,1,1],c2=[1,1,1],v=null}={})=>{const L=WT[k];g.useProgram(PW.p);const u=PW.u;g.uniformMatrix4fv(u.M,false,KAM.multiply(M.translate(0,-L.bl,0)).toFloat32Array());g.uniform2f(u.G,L.w,L.h);g.uniform2f(u.J,...JI);g.uniform1i(u.art,art);g.uniform1f(u.p,p);g.uniform1f(u.t,t);g.uniform1f(u.a,a);g.uniform3f(u.C,...col);g.uniform3f(u.C2,...c2);g.uniform1i(u.T,0);g.uniform1i(u.V,1);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,v||TX.weiss.t);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,TX['W'+k].t);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.useProgram(VQ.p)};
const ZEIL=['Rotwein','Ragù','Rinderfilet','Tagliatelle','Apfelkuchen','Cappuccino','Cheeseburger','Parmesan'];let FX=0,FY=0,FR=1,KRUM=[],TROPF=[];
const SHOT=(t,n,o)=>clip(n,t,o.M||m(540,960),o);
window.start=async()=>{await document.fonts.load('600 300px San');await grund();grund2();LAGE=window.LAGE_;await lad('logo','b/logo.svg');
 for(const f of[['Kar','fo/fraunces-latin-wght-normal.woff2','100 900']]){const F=new FontFace(f[0],`url(${f[1]})`,{weight:f[2]});await F.load();document.fonts.add(F)}
 ZEIL.forEach((z,i)=>wort('z'+i,z,i==3?500:240,i==3?'640':'420','Kar',.3,.45));
 wort('parm','Parmesan.',208);wort('butt','Butter.',318,'600','San',.25,2.4);wort('kuch','Kuchen.',268);wort('kaff','Kaffee.',310);
 const dick=(key,T,f,sp,px,lo,hi)=>{const L=WT[key],c=new OffscreenCanvas(L.w,L.h),k=c.getContext('2d',{willReadFrequently:true});k.font=f;k.letterSpacing=sp+'px';k.fillStyle='#fff';k.fillText(T,px,L.bl+L.h/2);const q0=4,w=Math.floor(c.width/q0),h=Math.floor(c.height/q0),d=k.getImageData(0,0,c.width,c.height).data;let be=0,r=[0,0,1];const D=new Float32Array(w*h).map((_,o)=>d[((o/w|0)*q0*c.width+(o%w)*q0)*4+3]>128?1e3:0);for(let j=1;j<h;j++)for(let i=1;i<w-1;i++){const o=j*w+i;D[o]=Math.min(D[o],D[o-1]+1,D[o-w]+1,D[o-w-1]+1.41,D[o-w+1]+1.41)}for(let j=h-2;j>0;j--)for(let i=w-2;i>0;i--){const o=j*w+i;D[o]=Math.min(D[o],D[o+1]+1,D[o+w]+1,D[o+w+1]+1.41,D[o+w-1]+1.41);if(i>w*lo&&i<w*hi&&D[o]>be+.01){be=D[o];r=[i*q0-c.width/2,j*q0-c.height/2,be*q0]}}return r};
 ZEIL.forEach((z,i)=>wort('y'+i,z,400,'800','Kar',.3,.45));
 [FX,FY,FR]=dick('z3','Tagliatelle','640 500px Kar',-17.5,60,.3,.8);[CX,CY,CR]=dick('y6','Cheeseburger','800 400px Kar',-14,48,.2,.8);
 {const L=WT.parm,c=new OffscreenCanvas(L.w,L.h),k=c.getContext('2d',{willReadFrequently:true});k.font='600 208px San';k.letterSpacing=(-.035*208)+'px';k.fillText('Parmesan.',208*.12,208*.905);const d=k.getImageData(0,0,L.w,L.h).data;for(let i=0;i<7000;i++){const x=hz(i)*L.w|0,y=hz(i+9000)*L.h|0;if(d[(y*L.w+x)*4+3]>128)KRUM.push([x-L.w/2,y-L.h/2-L.bl,y/L.h,hz(i*3+1),hz(i*3+2)])}}
 {const G=318,x0=new OffscreenCanvas(8,8).getContext('2d');x0.font='600 300px San';const B=breite('Butter.',G,'San'),c=new OffscreenCanvas(1100,400),k=c.getContext('2d',{willReadFrequently:true});k.font='600 318px San';k.letterSpacing=(-.035*G)+'px';k.fillText('Butter.',550-B/2,300);const d=k.getImageData(0,0,1100,400).data;let i=0,lx=-99;for(let x=550-B/2+10;x<550+B/2-8;x+=7){const w=16+hz(i*5+2)*20;i++;let y=399;while(y>0&&d[(y*1100+(x|0))*4+3]<200)y--;if(y<200||x-lx<w*1.15+hz(i)*30)continue;let ok=1;for(const o of[-w*.45,w*.45]){let z=y-10;if(d[(z*1100+((x+o)|0))*4+3]<200)ok=0}if(!ok)continue;lx=x;TROPF.push([x-550,y-300,w,hz(i*3+7)**1.6,hz(i*7+1)])}}
 malt('pap',1024,1024,(x,w,h)=>{x.fillStyle=PAP;x.fillRect(0,0,w,h);const d=x.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const r=(hz(i*.25)-.5)*7;d.data[i]+=r;d.data[i+1]+=r;d.data[i+2]+=r}x.putImageData(d,0,0)});
 malt('vig',540,960,(x,w,h)=>{const v=x.createRadialGradient(w/2,h*.45,h*.25,w/2,h/2,h*.75);v.addColorStop(0,'rgba(60,45,30,0)');v.addColorStop(1,'rgba(60,45,30,.34)');x.fillStyle=v;x.fillRect(0,0,w,h)})};
const papier=()=>{q('pap',m(540,960),1100,1940,{uv:[0,0,1,1]});q('vig',m(540,960),1100,1940)};
const stoss=(t,a,s=1)=>{const x=t-a;return x<0?0:s*Math.exp(-x*.16)*Math.sin(x*1.1)};
const gross=(s,t,a,y,g_,o={})=>zeile(s,t,a,m(540,y,o.z||0),g_,{fo:'San',col:[1,1,1],...o});
// ---- 1 Speisekarte
const karte=t=>{papier();const zu=weich(P(t,74,104));
 const roll=kurve([[-20,-900],[60,-130],[84,0],[120,0]],cl(t,-20,120))[0];
 KAM=new DOMMatrix().translate(540,mix(1330,960,zu),0).rotateAxisAngle(1,0,0,mix(50,0,zu)).rotateAxisAngle(0,0,1,mix(-7,0,zu));
 for(let i=-6;i<12;i++){const k=((i%8)+8)%8,held=k==3,y=(i-3)*mix(250,330,zu)+roll*(1-zu*.0);if(held)continue;const w=ein(P(t,80+Math.abs(i-3)*2,108+Math.abs(i-3)*2));const rein=1-fe(t,-26+(i+6)*2,.09,.07);
  const pz=KAM.multiply(m(0,y)),py=960+(pz.m42-960)*2200/(2200-pz.m43);const A=(1-w)*P(t,-30,-4)*mix(weich(P(py,820,1060)),1,P(t,92,106));wz_('z'+k,m((i%2?1:-1)*(rein*900+w*1500),y,0,{s:.86}),{col:[.66,.60,.52],a:A});q(0,m(0,y+62,0),900*(1-w),3,{col:[.66,.60,.52],a:.6*A})}
 KAM=new DOMMatrix();
 // Ueberschrift
 if(t<92){q('so',m(540,0),1,1,{a:0});zeile('Macht dich das',t,-12,m(540,440,120),134,{fo:'San',col:INK,raus:70,st:.35});zeile('hungrig?',t,8,m(540,680,160),226,{fo:'San',col:INK,raus:74,st:.8})}};
const tagli=(t,v)=>{const zu=weich(P(t,74,104)),e=ein(P(t,98,128))**.9;const roll=kurve([[-20,-900],[60,-130],[84,0],[120,0]],cl(t,-20,120))[0];const s0=mix(.40,.395,zu),z=Math.exp(Math.log(1900/(FR*s0))*e),c=cl(e*7);
 KAM=new DOMMatrix().translate(540,mix(1330,960,Math.max(c,zu)),0).rotateAxisAngle(1,0,0,mix(50,0,zu)).rotateAxisAngle(0,0,1,mix(-7,0,zu)+stoss(t,84,1.5)).scale(z*s0,z*s0,1).translate(-FX*c,-(FY+0)*c,0);
 const L=WT.z3;wz_('z3',m(0,(roll*(1-zu))/s0*1+L.bl*1-(1-c)*0,0),{art:4,p:weich(P(t,82,96)),col:INK.map((x,i)=>mix([.5,.44,.38][i],x,zu)),v,a:P(t,-30,-4)});KAM=new DOMMatrix()};
// ---- Filmszenen (jede mit eigener Kamera)
const S2=t=>{const z=1.06+.10*P(t,120,270)+.16*Math.exp(-Math.max(0,t-120)*.11),M=m(540+stoss(t,122,14),960+stoss(t,123,20),0,{s:z,rz:stoss(t,122,.9)});clip('feuer',t,M);const pu=.02*Math.sin(t*.3);
  KAM=new DOMMatrix();gross('Und',t,136,470,350,{st:1.6,raus:244});gross('das?',t,150,800,380,{st:1.6,raus:247});
  clip('feuer',t,M,{fg:[.17,.30],lu:[.50,.72,0,0]})};
const S3=t=>{const M=m(540,960,0,{s:1.05+.09*P(t,262,410)});clip('kaese',t,M);const y0=1085,p=P(t,322,388);
  if(t<324){zeile('Parmesan.',t,278,m(540,y0,0),208,{fo:'San',st:2.2})}
  else wz_('parm',m(540,y0),{art:1,p,t});
  if(t>=320){g.useProgram(VQ.p);for(const[x,y,v,r1,r2]of KRUM){const a0=322+66*cl((v*1.1+.25+r1*.5-.1)/2.0)+r2*r2*34,x_=t-a0;if(x_<0)continue;const Y=y0+y+x_*(.4+r1*3.4)+(.10+.12*r2)*x_*x_,X=540+x+(r2-.5)*x_*1.7+Math.sin(x_*.1+r1*9)*7;const bo=1330+90*r1-Math.abs(X-540)*.10;if(Y>bo)continue;const s=2.5+r1*r1*5;q(0,m(X,Y,0,{rz:r1*360+x_*(r2-.5)*24,rx:x_*9*r1}),s*(1.8+r2*2.4),s,{r:1.2,a:P(x_,0,2)*.92*(1-P(Y,bo-60,bo)),col:mix2([.80,.66,.44],[.98,.90,.74],r2)})}}
  clip('kaese',t,M,{fg:[.62,.74]})};
const mix2=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k));
const S4=t=>{const M=m(540+stoss(t,404,8),960-20*P(t,400,540),0,{s:1.04+.14*P(t,392,540)});clip('steak',t,M);const p=P(t,434,528)**1.3;
  const bc=mix2([1,1,1],[1,.92,.70],weich(P(t,430,470))),sink=24*P(t,440,530)**2;
  zeile('Butter.',t,404,m(540,650+sink,0),318,{fo:'San',st:1.8,col:bc});
  if(t>434)for(const[x,y,w,l,d]of TROPF){const u=P(t,434+d*40,470+d*40+l*40);if(u<=0)continue;const L=(40+l*430)*(1-(1-u)**2.2),y0=650+sink+y-w*.5,X=540+x;const e=w*(.5+.28*u);
   q(0,m(X,y0+L/2,0),w*mix(1,.62,u),L+w*.5,{r:w*.3,col:bc});q(0,m(X,y0+L,0),e*1.35,e*1.9,{r:e*.67,col:bc});q(0,m(X-e*.2,y0+L-e*.15,1),e*.22,e*.7,{r:e*.11,col:[1,1,1],a:.75*u})}
  clip('steak',t,M,{fg:[.20,.34]})};
const S5=t=>{const M=m(540,960,0,{s:1.05+.08*P(t,520,680)});clip('kuchen',t,M);const c=aus(P(t,604,622)),KW=-9;
  const wtx=()=>t<604?zeile('Kuchen.',t,548,m(540,745,0),268,{fo:'San',st:1.8}):0;
  if(t<604)wtx();else for(const s of[-1,1]){g.enable(g.SCISSOR_TEST);const u=P(t,606,676),D=s<0?-Math.round(34*c):Math.round(20*c+330*u*u),dx=s<0?-10*c:16*c;const yb=1920-655-D;s<0?g.scissor(0,yb,1080,1920-yb):g.scissor(0,0,1080,Math.max(0,yb));wz_('kuch',m(540+dx,745+D));g.disable(g.SCISSOR_TEST)}
  const k=P(t,598,612);if(k>0&&k<1)q(0,m(mix(-500,1580,k),655),900,7,{r:3,hell:1.4});
  clip('kuchen',t,M,{fg:[.22,.34]})};
const S6=t=>{const M=m(540,960,0,{s:1.04+.07*P(t,660,820)});clip('milch',t,M);const A=fe(t,672,.12,.12);
  wz_('kaff',m(540,925+(1-A)*120,0),{art:3,p:mix(.0,1.05,weich(P(t,690,772))),t,a:P(t,672,680),col:[.20,.11,.06],c2:[.93,.84,.72]});
  clip('milch',t,M,{fg:[.30,.42]})};
// ---- 7 Wand
const TW=330,TH=587;const wand=(t,M0,{ohne=null,dunk=1}={})=>{const L=[];for(let r=-3;r<=3;r++)for(let c=-7;c<=7;c++){const i=(((c*3+r*5)%14)+14)%14,w=c*13.2*Math.PI/180,R=1560;const lauf=(c&1?1:-1)*((t-790)*3.2);const y=((r*(TH+26)+lauf+4291*3)%4291)-2145;const M=new DOMMatrix().translate(Math.sin(w)*R,y,R-Math.cos(w)*R).rotateAxisAngle(0,1,0,-c*13.2);L.push([KAM.multiply(M).m43,M,c==0&&r==0?8:i,c,r])}L.sort((a,b)=>a[0]-b[0]);for(const[z,M,i,c,r]of L){if(z>2000)continue;const k='w:'+i+'.'+wi(i,t);if(!TX[k])continue;q(k,M,TW,TH,{r:22,hell:dunk*(i==13?mix(1,.5,(1-dunk)/.5):1),uv:cover(k,TW,TH)})}};
const wk=t=>{const K=kurve([[796,0,0,1526.5,0,0,0],[838,0,-80,-640,-20,7,-6],[905,60,0,-200,22,-6,5],[985,-80,60,-420,-26,6,-5],[1030,0,0,400,0,0,0]],cl(t,796,1030));KAM=new DOMMatrix().translate(540,960,0).rotateAxisAngle(0,0,1,K[5]).rotateAxisAngle(1,0,0,K[4]).rotateAxisAngle(0,1,0,K[3]).translate(-K[0],-K[1],K[2])};
const S7=t=>{q(0,m(540,960),1100,1940,{col:[.045,.035,.03]});wk(t);wand(t,0,{dunk:mix(1,.5,P(t,838,860)*(1-P(t,975,1000)))});KAM=new DOMMatrix();gross('Das Auge',t,842,900,222,{raus:968,sd:.5,z:60});gross('isst mit.',t,866,1160,262,{raus:974,sd:.5,z:60})};
// ---- 8 Handy
const HS=[448,719,641,1390]; // Schirm in hand.png (x,y,b,h)
const feed=t=>{const s=kurve([[985,0],[1010,3.0],[1036,6.3],[1058,8],[1300,8]],cl(t,985,1300));for(let i=0;i<10;i++){const y=960+(i-s)*1960;if(Math.abs(y-960)>1940)continue;const last=i==8;if(last){const k='b:'+BURG(t);if(TX[k])q(k,m(540,y),1080,1920)}else{const w=[12,3,6,1,10,4,11,13][i],k='w:'+w+'.'+wi(w,t);if(TX[k])q(k,m(540,y),1080,1920,{uv:cover(k,1080,1920)})}}};
let LAGE=null;const SB=690,SH=1464;
const lage=t=>{const a=Math.floor(t),k=t-a,A=LAGE[cl(a,960,1209)],B=LAGE[cl(a+1,960,1209)];return A.map((x,i)=>mix(x,B[i],k))};
const telM=t=>{const[x,y,z,rx,ry,rz]=lage(t),M=new DOMMatrix().translate(x,y,z);M.rotateAxisAngleSelf(0,1,0,ry);M.rotateAxisAngleSelf(1,0,0,rx);M.rotateAxisAngleSelf(0,0,1,rz);return M};
const S8=t=>{papier();const T=ZT<985?0:ZT,M=telM(t),z=ein(P(t,1146,1186));
  zeile('Auch am',t,1012,m(540,300,0),190,{fo:'San',col:INK,raus:1138});zeile('Handy.',t,1024,m(540,528,0),285,{fo:'San',col:INK,raus:1142});
  const L=lage(t),sch=P(t,1010,1040)*(1-P(t,1146,1165));q(0,m(L[0]+70,L[1]+110,L[2]-60,{rz:L[5]}),690*Math.abs(Math.cos(L[4]*Math.PI/180))+260,1490+240,{col:[.16,.11,.06],sch:130,r:60,a:.42*sch});
  const k='t:'+cl(ZT,984,1189);if(TX[k])q(k,m(540,960),1080,1920);
  if(t>1018){ziehen(ZP[2],()=>feed(t));TX.feed={t:ZP[2].t,w:1080,h:1920};const X=M.translate(0,0,44);g.blendFunc(g.ONE,g.ONE);q('feed',X,SB,SH,{r:100*(1-P(t,1172,1186)),uv:uvh(SB,SH),hell:.97});g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}};
const uvh=(b,h)=>{const u=b/h/(1080/1920)/2;return[.5-u,1,.5+u,0]};
// ---- 9 Karte als Film + Ende (Spiegel des Anfangs)
const ZF=[1,5,9,2,6,13,0,12];let CX=0,CY=0,CR=1;
const fuell=(k,M,v,o={})=>{const X=TX[v];if(!X)return;wz_(k,M,{art:5,v:X.t,...o})};
const S9=t=>{papier();const e=1-aus(P(t,1186,1232)),zu=1-weich(P(t,1192,1240)),raus=P(t,1308,1330);const s0=.5,z=Math.exp(Math.log(1900/(CR*s0))*e),c=cl(e*7);
 const roll=kurve([[1186,0],[1240,-20],[1310,-330],[1340,-900]],cl(t,1186,1340))[0];
 KAM=new DOMMatrix().translate(540,mix(1370,960,zu),0).rotateAxisAngle(1,0,0,mix(50,0,zu)).rotateAxisAngle(0,0,1,mix(-7,0,zu));
 if(t<1332)for(let i=-3;i<9;i++){if(i==0)continue;const k=(((i+6)%8)+8)%8,y=i*265+roll;const u=fe(t,1196+Math.abs(i)*3,.085,.07),r=ein(P(t,1306+hz(i+20)*6,1326+hz(i+20)*6));if(u<=0)continue;const pz=KAM.multiply(m(0,y)),py=960+(pz.m42-960)*2200/(2200-pz.m43);if(pz.m43>900)continue;const L=WT['y'+k],s=880/L.w;
  fuell('y'+k,m((i%2?1:-1)*((1-u)*1500-r*1700),y,0,{s:Math.min(s,.62)}),'w:'+ZF[k]+'.'+wi(ZF[k],t),{a:weich(P(py,800,960))})}
 if(t<1332){const L=WT.y6,r=ein(P(t,1308,1328));ziehen(ZP[1],()=>{const k='b:'+BURG(t);if(TX[k])q(k,m(540,960-250*(1-e)+roll*.5),1080,1920)});
  KAM=new DOMMatrix().translate(540,mix(1370,960,Math.max(c,zu)),0).rotateAxisAngle(1,0,0,mix(50,0,zu)).rotateAxisAngle(0,0,1,mix(-7,0,zu)).scale(z*s0,z*s0,1).translate(-CX*c,-CY*c,0);const s=Math.min(1,880/L.w/.5);
  const burg=weich(P(t,1204,1228));const M=m(-r*3400,roll/s0+L.bl*c,0,{s:mix(1,Math.min(1,880/L.w/.5),1-c)});
  if(burg<1)wz_('y6',M,{art:4,p:1,v:ZP[1].t});if(burg>0)fuell('y6',M,'b:'+BURG(t),{a:burg})}
 KAM=new DOMMatrix();
 zeile('Deine Karte.',t,1222,m(540,430,120),158,{fo:'San',col:INK,raus:1306,st:.6});zeile('Als Film.',t,1242,m(540,665,160),222,{fo:'San',col:INK,raus:1308,st:.9});
 if(t>1326){const u=fe(t,1326,.09,.09);q('logo',m(540,900+(1-u)*260,0,{s:.9+.1*u}),760,760*444/1744,{a:P(t,1326,1334)});zeile('Werbefilme für Gastronomie.',t,1346,m(540,1130,0),66,{fo:'San',col:[.36,.31,.27],st:.5})}};
// ---- Ablauf und Uebergaenge
{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,11,g.RGBA8,W,H);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);const b=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,b);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);ZP.push(tz({t,b,w:W,h:H}))}
const in_=(fn,t)=>ziehen(ZP[0],()=>fn(t));
const ganz=(M,o={})=>{TX.ueb={t:ZP[0].t,w:1080,h:1920};q('ueb',M,1080,1920,{uv:[0,1,1,0],...o})};
window.szene=t=>{KAM=new DOMMatrix();
 if(t<128){ziehen(ZP[1],()=>S2(Math.max(t,92)));karte(t);tagli(t,ZP[1].t);if(t>126)S2(t);return}
 if(t<252)return S2(t);
 if(t<276){const e=io(P(t,252,276));in_(S3,t);S2(t);KAM=new DOMMatrix();
   // Kamera faellt: altes Bild hoch weg
   q(0,m(540,960),1100,1940,{col:[0,0,0]});ziehen(ZP[1],()=>S2(t));TX.ueb2={t:ZP[1].t,w:1080,h:1920};q('ueb2',m(540,960-e*1920,0),1080,1922,{uv:[0,1,1,0]});ganz(m(540,960+(1-e)*1920,0));return}
 if(t<388)return S3(t);
 if(t<408){const e=P(t,388,408),a=ein(Math.min(1,e*1.0));in_(S4,t);S3(t);KAM=new DOMMatrix();ziehen(ZP[1],()=>S3(t));TX.ueb2={t:ZP[1].t,w:1080,h:1920};const s=Math.exp(a*2.2);q('ueb2',m(540,960-330*(s-1),0,{s,rz:a*18}),1080,1920,{uv:[0,1,1,0],bl:a*3});kreis(540,1180,ein(P(t,392,408))*1500);return}
 if(t<520)return S4(t);
 if(t<548){in_(S4,t);S5(t);KAM=new DOMMatrix();TX.ueb={t:ZP[0].t,w:1080,h:1920};for(let i=0;i<6;i++){const e=ein(P(t,520+i*1.6,540+i*1.6))**.8;if(e>=1)continue;const b=180;q(0,m(i*b+b/2,960+(i%2?1:-1)*e*1960,0),b+50,1960,{col:[0,0,0],sch:25,a:.5*P(e,0,.05)});q('ueb',m(i*b+b/2,960+(i%2?1:-1)*e*1960,0),b+.5,1920,{uv:[i/6,1,(i+1)/6,0]})}return}
 if(t<654)return S5(t);
 if(t<680){in_(S5,t);S6(t);const e=ein(P(t,656,680))**.75;KAM=new DOMMatrix();TX.ueb={t:ZP[0].t,w:1080,h:1920};for(const s of[0,1]){const h=s?1150:770;q('ueb',m(540+(s?1:-1)*e*700,(s?770+h/2:h/2)+(s?1:-1)*e*1500,0,{rz:(s?1:-1)*e*16}),1080,h,{uv:s?[0,1-770/1920,1,0]:[0,1,1,1-770/1920]})}return}
 if(t<796)return S6(t);
 if(t<980){S7(t);if(t<842){const e=P(t,796,800);ziehen(ZP[0],()=>S6(t));wk(t);TX.ueb={t:ZP[0].t,w:1080,h:1920};const o=1-P(t,818,840);if(o>0)q('ueb',m(0,0,2),TW,TH,{r:mix(.01,22,P(t,797,812)),uv:[0,1,1,0],a:o});KAM=new DOMMatrix()}return}
 if(t<1006){in_(S8,t);S7(t);KAM=new DOMMatrix();const e=aus(P(t,980,1006)),r=e*2500;TX.ueb={t:ZP[0].t,w:1080,h:1920};q('ueb',m(540,1900,0),1,1);g.enable(g.SCISSOR_TEST);g.scissor(0,0,1080,1920);kreis(540,2050,r);g.disable(g.SCISSOR_TEST);return}
 if(t<1186)return S8(t);S9(t)};
const uvm=(b,h,z=1)=>{const u=b/1080/2/z,v=h/1920/2/z;return[.5-u,.5+v,.5+u,.5-v]};
// Kreis, der das naechste Bild zeigt (Bildschirm-fest)
const PK=prog(`void main(){gl_Position=vec4(float(gl_VertexID==1)*4.-1.,float(gl_VertexID==2)*4.-1.,0.,1.);}`,`out vec4 o;uniform sampler2D T;uniform vec3 K;void main(){vec2 p=vec2(gl_FragCoord.x,1920.-gl_FragCoord.y);float d=length(p-K.xy)-K.z;float a=clamp(.5-d,0.,1.);if(a<=0.)discard;o=vec4(texture(T,gl_FragCoord.xy/vec2(1080.,1920.)).rgb,1.)*a;}`);
const kreis=(x,y,r)=>{g.useProgram(PK.p);g.uniform3f(PK.u.K,x,y,r);g.uniform1i(PK.u.T,0);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,ZP[0].t);g.drawArrays(g.TRIANGLES,0,3);g.useProgram(VQ.p)};
