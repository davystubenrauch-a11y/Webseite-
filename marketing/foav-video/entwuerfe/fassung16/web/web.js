const W=1080,H=1920,ENDE=1140;
const vorab=[];
// ---- Seidiges Licht: ein Stoff, der fliesst, in einer Farbe ----
const SEIDE=(()=>{const o=new OffscreenCanvas(540,960),g=o.getContext('webgl',{preserveDrawingBuffer:true});const sh=(t,s)=>{const q=g.createShader(t);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(q));return q};const p=g.createProgram();
g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
g.attachShader(p,sh(g.FRAGMENT_SHADER,`precision highp float;uniform float t,z;uniform vec3 C;uniform vec2 v;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float hoehe(vec2 p){vec2 q=vec2(n(p*1.1+vec2(0.,t*.22)),n(p*1.1+vec2(5.2,-t*.18)));vec2 r=p+1.5*q;float a=n(vec2(r.x*1.25+r.y*.55,r.y*.42-t*.12)*2.1);return a*.78+.22*n(r*2.3+t*.1);}
void main(){vec2 u=(gl_FragCoord.xy/vec2(540.,960.)-.5)*vec2(1.,1.78)/z+v;float e=.012;float a=hoehe(u),x=hoehe(u+vec2(e,0.))-a,y=hoehe(u+vec2(0.,e))-a;vec3 N=normalize(vec3(-x/e*1.05,-y/e*1.05,1.));
 float d=max(dot(N,normalize(vec3(-.55,.62,.55))),0.);float s=pow(max(dot(N,normalize(vec3(-.35,.5,.95))),0.),26.);float f=.05+pow(d,2.1)*1.05;
 vec2 w=gl_FragCoord.xy/vec2(540.,960.)-.5;f*=1.12-dot(w,w)*1.5;vec3 c=C*C*f*1.25+mix(C,vec3(1.),.35)*s*.13*f;gl_FragColor=vec4(sqrt(max(c,0.)),1.);}`));
g.linkProgram(p);g.useProgram(p);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0);const L=x=>g.getUniformLocation(p,x);
return(t,C,z,vx,vy)=>{g.viewport(0,0,540,960);g.uniform1f(L('t'),t);g.uniform1f(L('z'),z);g.uniform3fv(L('C'),C);g.uniform2f(L('v'),vx,vy);g.drawArrays(g.TRIANGLES,0,3);c.drawImage(o,0,0,W,H)}})();
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
const S={blume:['Wildwuchs','#d3123f'],hotel:['Gipfelruh','#1f5cf0'],stuhl:['Sitzwerk','#1f8a5e'],barber:['Kante','#8b9099'],torte:['Zuckerstück','#f0447c'],haus:['Studio Nordlicht','#14708a'],suess:['Nachtisch','#8c4a22'],ton:['Tonspur','#8a5f4a']};
// Ablauf: [Anfang, Seite, Zeile]
const AB=[[118,'blume','Ein Blumenladen.'],[222,'hotel','Ein Hotel.'],[316,'stuhl','Ein Möbelladen.'],[410,'barber','Ein Barber.'],[498,'torte','Eine Patisserie.'],[588,'haus','Ein Architekt.'],[684,'suess','Eine Dessertbar.'],[778,null,'']];
const ZAP=['hotel','suess','torte','barber','stuhl','haus','ton','hotel','blume'],ZT=[46,70,60,40,50,80,60,86,0];
const BX=40,BY=515,BB=1000,BL=52,BH=900;
const ws=(s,n)=>B('mat/ws/'+s+'/'+z3(cl(Math.round(n),0,111))+'.jpg'),wk=(s,n)=>B('mat/wk/'+s+'/'+z3(1+cl(Math.round(n/2),0,55))+'.jpg');
// Fenster mit Leiste; mal() malt den Inhalt in (x,y,b,h)
function fenster(x,y,k,name,mal,{sch=.55,tip=null}={}){c.save();c.translate(x,y);c.scale(k,k);if(sch){c.save();c.shadowColor=`rgba(0,0,0,${sch})`;c.shadowBlur=90*k;c.shadowOffsetY=44*k;c.fillStyle='#000';rr(0,0,BB,BL+BH,24);c.fill();c.restore()}
 c.save();rr(0,0,BB,BL+BH,24);c.clip();c.save();c.beginPath();c.rect(0,BL-1,BB,BH+2);c.clip();mal(0,BL,BB,BH);c.restore();c.fillStyle='#17181c';c.fillRect(0,0,BB,BL);for(let i=0;i<3;i++){c.fillStyle=['#5b5e66','#484b52','#383a40'][i];kreis(30+i*26,BL/2,8);c.fill()}
 c.fillStyle='#26282e';rr(300,9,400,BL-18,17);c.fill();font(20,-.01);c.fillStyle='#d5d7dc';c.textAlign='center';c.fillText(name,500,BL/2+7);c.textAlign='left';if(tip!=null){const w=c.measureText(name).width;c.fillStyle=`rgba(255,255,255,${tip})`;c.fillRect(502+w/2,16,2.5,20)}c.restore();
 c.save();rr(.75,.75,BB-1.5,BL+BH-1.5,23);c.strokeStyle='rgba(255,255,255,.17)';c.lineWidth=1.5;c.stroke();c.restore();c.restore()}
const SX=BB/1280;
// Was aus dem Fenster ragt (Koordinaten der Seite, 1280 breit)
function raus(s,t,al=1){if(al<=0)return;c.save();c.translate(BX,BY+BL);c.scale(SX,SX);c.globalAlpha*=al;
 if(s=='blume'){const im=B('mat/ws-peo.png'),u=fed(t,.06,.62),r=ein(P(t,.80,1.12));if(im&&u>0){const z=.86*u*(1+.05*t)*(1+r*.25);c.save();c.translate(640,585-r*2700);c.rotate((1-aus(P(t,.05,.9)))*-1.5+t*.10);c.scale(z,z);c.shadowColor='rgba(20,0,6,.7)';c.shadowBlur=70;c.shadowOffsetY=40;c.drawImage(im,-im.width/2,-im.height/2);c.restore()}}
 if(s=='stuhl'){const u=aus(P(t,.0,.42)),fall=t<.24?0:Math.abs(Math.sin((t-.24)*13))*Math.exp(-(t-.24)*9)*46;const i=t<.5?0:t<.94?1:2,d=Math.min(...[.5,.94].map(a=>t>=a-.10&&t<a+.14?Math.abs(Math.cos(P(t,a-.10,a+.14)*Math.PI)):1)),im=B('mat/ws-stuhl'+i+'.png');B('mat/ws-stuhl1.png');B('mat/ws-stuhl2.png');if(im){const z=.945;c.save();c.translate(650,1190-(1-P(t,0,.24)**2)*1500-fall);c.save();c.scale(1,.11);const g=c.createRadialGradient(0,0,0,0,0,430);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;kreis(0,0,430);c.fill();c.restore();c.scale(z*Math.max(.04,d),z);c.drawImage(im,-im.width/2,-im.height);c.restore()}}
 if(s=='suess'){const im=B('mat/ws-strahl.png');if(im){const k=1120/2400,z=1+.2*t,u=P(t,0,.14);c.save();c.beginPath();c.rect(0,-900,1280,900*u+(u>=1?2:0));c.clip();c.translate(640,454);c.scale(z,z);c.translate(-640,-454);const x=80+720*k,y=-246,b=768*k;c.drawImage(im,0,0,768,620,x,y,b,620*k);c.drawImage(im,0,2,768,300,x,y-760,b,762);c.restore()}}
 c.restore()}
// Inhalt des Fensters bei Bild f, mit Uebergaengen: neue Seite schiebt die alte weg
const RI=['y','y','x','-y','y','-x','y'],UE=15;
function inhalt(f){let i=0;while(i<6&&f>=AB[i+1][0])i++;const[a,s]=AB[i],u=i?aus(P(f,a,a+UE+4)):1;return{i,s,t:(f-a)/60,u}}
function seiten(f,x,y,b,h){if(f<118){const k=Math.min(8,Math.floor(f/13)),u=aus(P(f,k*13,k*13+9)),im=ws(ZAP[k],ZT[k]+f%13),v=k&&ws(ZAP[k-1],ZT[k-1]+13);if(k&&u<1&&v)c.drawImage(v,x,y-u*h,b,h);if(im)c.drawImage(im,x,y+(k?1-u:0)*h,b,h);return}
 let{i,s,t,u}=inhalt(f);const im=ws(s,t*60);if(i&&u<1){const[pa,ps]=AB[i-1],v=ws(ps,(f-pa));const r=RI[i],m=r[0]=='-'?-1:1,X=r.endsWith('x');if(v)c.drawImage(v,x-(X?m*u*b*.5:0),y-(X?0:m*u*h*.5),b,h);c.fillStyle=`rgba(0,0,0,${u*.5})`;c.fillRect(x,y,b,h);if(im)c.drawImage(im,x+(X?m*(1-u)*b:0),y+(X?0:m*(1-u)*h),b,h)}else if(im)c.drawImage(im,x,y,b,h)}
// Ueberschrift: Buchstaben steigen unscharf auf
function steig(t,f,a,st,x,y,s,{raus=1e9,col='#fff',d=17,mitte=1}={}){font(s);const w=c.measureText(t).width;let p=mitte?x-w/2:x;[...t].forEach((b,i)=>{const e=aus(P(f,a+i*st,a+i*st+d)),r=ein(P(f,raus+i*.7,raus+i*.7+12));const q=c.measureText(b).width;if(f>a+i*st&&r<1){c.save();c.globalAlpha*=cl(e*1.3)*(1-r);const bl=(1-e)*16+r*14;if(bl>.5)c.filter=`blur(${bl}px)`;c.fillStyle=col;c.fillText(b,p,y+(1-e)*s*.75-r*s*.9);c.restore()}p+=q})}
const farbe=f=>{const K=[[0,'#1f4df0'],[104,'#1f4df0'],[130,S.blume[1]]];for(let i=1;i<7;i++){K.push([AB[i][0]-4,S[AB[i-1][1]][1]],[AB[i][0]+22,S[AB[i][1]][1]])}K.splice(K.findIndex(k=>k[0]==AB[3][0]-4),0,[316+50,'#1f8a5e'],[316+66,'#c8392a']);K[K.findIndex(k=>k[0]==AB[3][0]-4)][1]='#c8392a';K.push([770,'#8c4a22'],[812,'#1f4df0']);
 K.sort((a,b)=>a[0]-b[0]);if(f<=0)return hx(K[0][1]);for(let i=1;i<K.length;i++)if(f<K[i][0]){const u=weich(P(f,K[i-1][0],K[i][0])),a=hx(K[i-1][1]),b=hx(K[i][1]);const d=Math.max(...a.map((v,j)=>Math.abs(v-b[j]))),dip=1-.72*Math.sin(u*Math.PI)*Math.min(1,d*1.6),q=weich(P(u,.38,.62));return a.map((v,j)=>mix(v,b[j],q)*dip)}return hx(K[K.length-1][1])};
const HS=142,Y1=345,Y2=474;
const WG=[['ton',0],['hotel',20],['torte',30],['barber',40],['stuhl',34],['blume',66],['haus',50],['hotel',84],['suess',50],['blume',30],['ton',20],['barber',80],['torte',60],['haus',90],['stuhl',70]];
function wand(f,mitte){const DX=1090,DY=1046;for(let q=-3;q<=3;q++)for(let r=-3;r<=4;r++){const i=((q+3)*5+(r+3)*7)%15;if(!q&&!r)continue;const[s,o]=WG[i],a=P(f,778+Math.hypot(q,r)*2,790+Math.hypot(q,r)*2)*(q==1&&r==1?1:1-P(f,908,932));if(a<=0)continue;const leer=q==1&&r==1;c.save();c.globalAlpha*=a;
  if(leer)leeres(f,BX+q*DX,BY+r*DY);else fenster(BX+q*DX,BY+r*DY,1,S[s][0],(x,y,b,h)=>{const im=wk(s,(o+(f-778)*.8)%110);if(im)c.drawImage(im,x,y,b,h)},{sch:.3});c.restore()}}
const TY='Dein Name.';
function leeres(f,x,y){const n=Math.floor(cl((f-948)/5.2,0,TY.length)),bl=f<948||f>1010?(Math.floor(f/16)%2?1:.12):1;fenster(x,y,1,n>=TY.length?'Dein Name':TY.slice(0,Math.min(n,9)),(X,Y,b,h)=>{c.fillStyle='#f3f3f1';c.fillRect(X,Y,b,h);const s=178;font(s);const t=TY.slice(0,n),w=c.measureText(t).width,vw=c.measureText(TY).width;c.fillStyle='#0a0b0d';c.fillText(t,X+b/2-vw/2,Y+h/2+s*.34);c.globalAlpha*=bl;c.fillStyle='#1f4df0';c.fillRect(X+b/2-vw/2+w+(n?12:0),Y+h/2-s*.48,9,s*1.02)})}
function szene(f){const C=farbe(f);
 // Kamera
 let z,cx,cy,rot=0;const T=P(f,0,92);const k0=io(P(f,88,136));
 cx=mix(weg(f,[[0,430],[40,720],[54,380],[92,690]],weich),540,k0);cy=mix(weg(f,[[0,620],[46,600],[92,640]],weich),960,k0);z=mix(1.85,1,k0);rot=mix(weg(f,[[0,-.055],[46,.03],[92,-.02]],weich),0,k0);
 if(f>=118&&f<778){const{i,t}=inhalt(f),a=AB[i][0];z*=1+.028*P(f,a,a+100)-(i?.028*(1-aus(P(f,a-2,a+12))):0)*0;const st=Math.exp(-Math.max(0,f-a)/9)*(f>=a?1:0);z*=1+.03*st*(i>0);rot+=(i%2?1:-1)*.006*Math.sin(P(f,a,a+96)*Math.PI);if(a==316&&f>=330){const s=Math.exp(-(f-330)/7);cy-=Math.sin((f-330)*.9)*16*s}}
 const wz=f>=772?io(P(f,772,838)):0,tau=f>=772?io(P(f,884,944)):0;
 if(f>=772){const zi=1.028;z=Math.exp(mix(mix(Math.log(zi),Math.log(.262),wz),Math.log(1),tau));cx=mix(mix(540,1000,wz),540+1090,tau);cy=mix(mix(960,1160,wz),960+1046,tau);rot=mix(-.16*wz,0,tau)}
 const aus_=io(P(f,1024,1062));
 SEIDE(f*.021+3+ (f>772?wz*.6:0),C,mix(1,.8,wz*(1-tau))*(1+.25*(1-k0)),(cx-540)*.00022,-(cy-960)*.0002);
 const bi=()=>{c.translate(540,960);c.rotate(rot);c.scale(z,z);c.translate(-cx,-cy)};
 c.save();bi();
 if(f>=776)wand(f);
 const g=f<118?{s:'blume',t:-1,u:1,i:0}:inhalt(f);
 const ht=()=>{const w=f>=772?1-P(f,768,781):1;if(w<=0)return;c.save();c.globalAlpha*=w;steig('Wir bauen',f,-13,4.1,540,Y1,HS);steig('Websites.',f,40,4.3,540,Y2,HS);c.restore()};
 if(f<806||1){if(g.s!='suess')ht();else if(f<800&&g.u<1)0;let name=f<118?S[ZAP[Math.min(8,Math.floor(f/13))]][0]:S[g.s][0];if(f<934){c.save();c.globalAlpha*=1-P(f,908,932);fenster(BX,BY,1,name,(x,y,b,h)=>seiten(f,x,y,b,h));c.restore()}
  if(f>=118&&f<925){const i=g.i;if(i&&g.u<1){const[pa,ps]=AB[i-1];raus(ps,(f-pa)/60,1-P(f,AB[i][0]-4,AB[i][0]+5))}raus(g.s,g.t,1-P(f,770,782));if(g.s=='suess')ht()}}
 c.restore();
 // Zeile unter dem Fenster
 if(f<800)AB.slice(0,7).forEach(([a,,t],i)=>{const e=AB[i+1][0];if(f>=a-2&&f<e+16){c.save();c.translate(540,960);c.scale(z,z);c.translate(-540,-960);steig(t,f,i?a+2:a+14,1.3,540,1574,88,{raus:e-7,d:16});c.restore()}});
 if(f>=812&&f<1000){const d=P(f,812,834)*(1-P(f,904,934));if(d){c.fillStyle=`rgba(4,8,34,${d*.66})`;c.fillRect(0,0,W,H)}
  const u=io(P(f,886,940)),s=mix(262,HS,u),y=mix(945,Y1,u),y2=mix(1190,Y2,u);steig('Und',f,818,4,540,y,s*(1+.0008*(f-818)*(1-u)));steig('deine?',f,830,3.4,540,y2,s*(1+.0008*(f-818)*(1-u)))}
 else if(f>=1000&&f<1062){steig('Und',f,0,1,540,Y1,HS);steig('deine?',f,0,1,540,Y2,HS)}
 if(f>=1018){const u=io(P(f,1018,1058)),x=mix(BX,-20,u),y=mix(BY+BL,-20,u),b=mix(BB,W+40,u),h=mix(BH,H+40,u);c.save();rr(x,y,b,h,mix(24,0,u));c.fillStyle='#f3f3f1';c.fill();c.clip();const s=178,r=ein(P(f,1030,1050));font(s);const vw=c.measureText(TY).width;c.globalAlpha=1-r;if(r)c.filter=`blur(${r*18}px)`;c.fillStyle='#0a0b0d';c.fillText(TY,540-vw/2,mix(BY+BL+BH/2,960,u)+s*.34);c.restore();
  const im=B('mat/logo.svg'),e=fed(f,1050,34);if(im&&e>0){const b=560*(.7+.3*e)*(1+.0004*(f-1050)),h=b*im.height/im.width;c.save();c.globalAlpha=P(f,1050,1058);c.drawImage(im,540-b/2,900-h/2,b,h);c.restore()}steig('Websites aus München.',f,1070,1.1,540,1085,62,{col:'#0a0b0d'})}
}
