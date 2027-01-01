const W=1080,H=1920,ENDE=1296;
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
const S={blume:['Wildwuchs','#c4174a'],hotel:['Gipfelruh','#1d7391'],stuhl:['Sitzwerk','#5f6b3c'],barber:['Kante','#a8321f'],torte:['Zuckerstück','#ee4d84'],essen:['Glut','#7b4a30'],haus:['Studio Nordlicht','#2c62a8'],ton:['Tonspur','#8a5f4a']};
// Ablauf: [Anfang, Seite, Zeile]
const AB=[[118,'blume','Ein Blumenladen.'],[234,'hotel','Ein Hotel.'],[350,'stuhl','Ein Möbelladen.'],[466,'barber','Ein Barber.'],[586,'torte','Eine Patisserie.'],[702,'essen','Ein Restaurant.'],[818,'haus','Ein Architekt.'],[934,null,'']];
const ZAP=['hotel','essen','torte','barber','stuhl','haus','ton','essen','blume'],ZT=[30,98,52,60,20,70,50,40,-13];
const BX=40,BY=575,BB=1000,BL=52,BH=750;
const ws=(s,n)=>B('mat/ws/'+s+'/'+z3(cl(Math.round(n),0,131))+'.jpg'),wk=(s,n)=>B('mat/wk/'+s+'/'+z3(1+cl(Math.round(n/2),0,55))+'.jpg');
// Fenster mit Leiste; mal() malt den Inhalt in (x,y,b,h)
function fenster(x,y,k,name,mal,{sch=.55,tip=null}={}){c.save();c.translate(x,y);c.scale(k,k);if(sch){c.save();c.shadowColor=`rgba(0,0,0,${sch})`;c.shadowBlur=90*k;c.shadowOffsetY=44*k;c.fillStyle='#000';rr(0,0,BB,BL+BH,24);c.fill();c.restore()}
 c.save();rr(0,0,BB,BL+BH,24);c.clip();c.save();c.beginPath();c.rect(0,BL-1,BB,BH+2);c.clip();mal(0,BL,BB,BH);c.restore();c.fillStyle='#17181c';c.fillRect(0,0,BB,BL);for(let i=0;i<3;i++){c.fillStyle=['#5b5e66','#484b52','#383a40'][i];kreis(30+i*26,BL/2,8);c.fill()}
 c.fillStyle='#26282e';rr(300,9,400,BL-18,17);c.fill();font(20,-.01);c.fillStyle='#d5d7dc';c.textAlign='center';c.fillText(name,500,BL/2+7);c.textAlign='left';if(tip!=null){const w=c.measureText(name).width;c.fillStyle=`rgba(255,255,255,${tip})`;c.fillRect(502+w/2,16,2.5,20)}c.restore();
 c.save();rr(.75,.75,BB-1.5,BL+BH-1.5,23);c.strokeStyle='rgba(255,255,255,.17)';c.lineWidth=1.5;c.stroke();c.restore();c.restore()}
const SX=BB/1200;
// Was aus dem Fenster ragt (Koordinaten der Seite, 1280 breit)
const feder=x=>x<=0?0:1-Math.exp(-9*x)*Math.cos(12*x);
const PEO=t=>({x:935,y:345+6*Math.sin(t*2),z:.67*(1+.05*t),r:-.5*(1-aus(P(t,-.1,.8)))+.05*t}),MAC=t=>{const u=feder(t-1.16);return{x:925,y:545+(1-u)*700,z:.60*(.7+.3*u)*(1+.03*t),r:(1-u)*.9+.05*(t-1.2)}};
function raus(s,t,al=1){t=Math.max(0,t);const q=s=='blume'?[PEO(t),'mat/ws-peo.png',al*(1-P(t,.93,1.03))]:s=='torte'&&t>1.16?[MAC(t),'mat/ws-maca.png',al]:0;if(!q||q[2]<=0)return;const im=B(q[1]);if(!im)return;c.save();
 c.beginPath();c.rect(-3000,-3000,7000,8000);rr2(BX+4,BY+BL+3,BB-8,BH-7,20);c.clip('evenodd');c.translate(BX,BY+BL);c.scale(SX,SX);c.globalAlpha*=q[2];const g=q[0];c.translate(g.x,g.y);c.rotate(g.r);c.scale(g.z,g.z);c.drawImage(im,-im.width/2,-im.height/2);c.restore();}
function rr2(x,y,b,h,r){c.roundRect(x,y,b,h,r)}
// Inhalt des Fensters bei Bild f, mit Uebergaengen: neue Seite schiebt die alte weg
const RI=['y','y','x','-y','-x','y','x'],UE=15;
function inhalt(f){let i=0;while(i<AB.length-2&&f>=AB[i+1][0])i++;const[a,s]=AB[i],u=i?aus(P(f,a,a+UE+4)):1;return{i,s,t:(f-a)/60,u}}
function seiten(f,x,y,b,h){if(f<118){const k=Math.min(8,Math.floor(f/13)),u=aus(P(f,k*13,k*13+9)),im=ws(ZAP[k],ZT[k]+f%13),v=k&&ws(ZAP[k-1],ZT[k-1]+13);if(k&&u<1&&v)c.drawImage(v,x,y-u*h,b,h);if(im)c.drawImage(im,x,y+(k?1-u:0)*h,b,h);return}
 let{i,s,t,u}=inhalt(f);const im=ws(s,t*60);if(i&&u<1){const[pa,ps]=AB[i-1],v=ws(ps,(f-pa));const r=RI[i],m=r[0]=='-'?-1:1,X=r.endsWith('x');if(v)c.drawImage(v,x-(X?m*u*b*.5:0),y-(X?0:m*u*h*.5),b,h);c.fillStyle=`rgba(0,0,0,${u*.5})`;c.fillRect(x,y,b,h);if(im)c.drawImage(im,x+(X?m*(1-u)*b:0),y+(X?0:m*(1-u)*h),b,h)}else if(im)c.drawImage(im,x,y,b,h)}
// Ueberschrift: Buchstaben steigen unscharf auf
function steig(t,f,a,st,x,y,s,{raus=1e9,col='#fff',d=17,mitte=1}={}){font(s);const w=c.measureText(t).width;let p=mitte?x-w/2:x;[...t].forEach((b,i)=>{const e=aus(P(f,a+i*st,a+i*st+d)),r=ein(P(f,raus+i*.7,raus+i*.7+12));const q=c.measureText(b).width;if(f>a+i*st&&r<1){c.save();c.globalAlpha*=cl(e*1.3)*(1-r);const bl=(1-e)*16+r*14;if(bl>.5)c.filter=`blur(${bl}px)`;c.fillStyle=col;c.fillText(b,p,y+(1-e)*s*.75-r*s*.9);c.restore()}p+=q})}
const farbe=f=>{const K=[[0,'#1f4df0'],[104,'#1f4df0'],[130,S.blume[1]]];for(let i=1;i<7;i++){K.push([AB[i][0]-4,S[AB[i-1][1]][1]],[AB[i][0]+22,S[AB[i][1]][1]])}K.push([926,S.haus[1]],[968,'#1f4df0']);
 K.sort((a,b)=>a[0]-b[0]);if(f<=0)return hx(K[0][1]);for(let i=1;i<K.length;i++)if(f<K[i][0]){const u=weich(P(f,K[i-1][0],K[i][0])),a=hx(K[i-1][1]),b=hx(K[i][1]);const d=Math.max(...a.map((v,j)=>Math.abs(v-b[j]))),dip=1-.72*Math.sin(u*Math.PI)*Math.min(1,d*1.6),q=weich(P(u,.38,.62));return a.map((v,j)=>mix(v,b[j],q)*dip)}return hx(K[K.length-1][1])};
const HS=146,Y1=362,Y2=496;
const FO={blume:[600,480,1.5,.035,.05],hotel:[930,806,.5,.15,.26,.86],stuhl:[860,600,1.2,.07,.12],barber:[970,660,1.0,.17,.26],torte:[800,560,1.5,.04,.06],essen:[640,560,1.5,.06,.1],haus:[640,620,1.2,.05,.06]};
const WG=[['ton',0],['hotel',20],['torte',30],['barber',40],['stuhl',34],['blume',66],['haus',50],['hotel',84],['essen',104],['blume',30],['ton',20],['barber',80],['torte',60],['haus',90],['stuhl',70]];
function wand(f,mitte){const DX=1090,DY=946;for(let q=-3;q<=3;q++)for(let r=-3;r<=4;r++){const i=((q+3)*5+(r+3)*7)%15;if(!q&&!r)continue;const[s,o]=WG[i],a=P(f,934+Math.hypot(q,r)*2,946+Math.hypot(q,r)*2)*(q==1&&r==1?1:1-P(f,1044,1070));if(a<=0)continue;const leer=q==1&&r==1;c.save();c.globalAlpha*=a;
  if(leer)leeres(f,BX+q*DX,BY+r*DY);else fenster(BX+q*DX,BY+r*DY,1,S[s][0],(x,y,b,h)=>{const im=wk(s,(o+(f-934)*.8)%110);if(im)c.drawImage(im,x,y,b,h)},{sch:.3});c.restore()}}
const TY='Dein Name.';
function leeres(f,x,y){const n=Math.floor(cl((f-1104)/5.2,0,TY.length)),bl=f<1104||f>1166?(Math.floor(f/16)%2?1:.12):1;fenster(x,y,1,n>=TY.length?'Dein Name':TY.slice(0,Math.min(n,9)),(X,Y,b,h)=>{c.fillStyle='#f3f3f1';c.fillRect(X,Y,b,h);const s=178;font(s);const t=TY.slice(0,n),w=c.measureText(t).width,vw=c.measureText(TY).width;c.fillStyle='#0a0b0d';c.fillText(t,X+b/2-vw/2,Y+h/2+s*.34);c.globalAlpha*=bl;c.fillStyle='#1f4df0';c.fillRect(X+b/2-vw/2+w+(n?12:0),Y+h/2-s*.48,9,s*1.02)})}
function szene(f){const C=farbe(f);
 // Kamera
 let z,cx,cy,rot=0;const T=P(f,0,92);const k0=io(P(f,88,136));
 cx=mix(weg(f,[[0,430],[40,720],[54,380],[92,690]],weich),540,k0);cy=mix(weg(f,[[0,620],[46,600],[92,640]],weich),960,k0);z=mix(1.85,1,k0);rot=mix(weg(f,[[0,-.055],[46,.03],[92,-.02]],weich),0,k0);
 if(f>=118&&f<934){const{i,t}=inhalt(f),a=AB[i][0];z*=1+.028*P(f,a,a+100)-(i?.028*(1-aus(P(f,a-2,a+12))):0)*0;const st=Math.exp(-Math.max(0,f-a)/9)*(f>=a?1:0);z*=1+.03*st*(i>0);rot+=(i%2?1:-1)*.006*Math.sin(P(f,a,a+96)*Math.PI);const q=FO[AB[i][1]],e=AB[i+1][0],b=weich(P(t,q[2]-.35,q[2]+.1))*(1-weich(q[5]?P(t,q[5],q[5]+.45):P(f,e-22,e+2)));z*=1+q[3]*b;cx+=(BX+q[0]*SX-540)*q[4]*b;cy+=(BY+BL+q[1]*SX-960)*q[4]*.3*b}
 const wz=f>=928?io(P(f,928,994)):0,tau=f>=928?io(P(f,1040,1100)):0;
 if(f>=928){const zi=1.028;z=Math.exp(mix(mix(Math.log(zi),Math.log(.262),wz),Math.log(1),tau));cx=mix(mix(540,1000,wz),540+1090,tau);cy=mix(mix(960,1160,wz),960+946,tau);rot=mix(-.16*wz,0,tau)}
 const aus_=io(P(f,1180,1218));
 SEIDE(f*.021+3+ (f>928?wz*.6:0),C,mix(1,.8,wz*(1-tau))*(1+.25*(1-k0)),(cx-540)*.00022,-(cy-960)*.0002);
 const bi=()=>{c.translate(540,960);c.rotate(rot);c.scale(z,z);c.translate(-cx,-cy)};
 c.save();bi();
 if(f>=932)wand(f);
 const g=f<118?{s:'blume',t:-1,u:1,i:0}:inhalt(f);
 const ht=()=>{const w=f>=928?1-P(f,924,937):1;if(w<=0)return;c.save();c.globalAlpha*=w;steig('Wir bauen',f,-13,4.1,540,Y1,HS);steig('Websites.',f,40,4.3,540,Y2,HS);c.restore()};
 if(f<962||1){ht();let name=f<118?S[ZAP[Math.min(8,Math.floor(f/13))]][0]:S[g.s][0];if(f<1090){c.save();c.globalAlpha*=1-P(f,1044,1070);fenster(BX,BY,1,name,(x,y,b,h)=>seiten(f,x,y,b,h));c.restore()}
  if(f>=118&&f<1081){const i=g.i;if(i&&g.u<1){const[pa,ps]=AB[i-1];raus(ps,(f-pa)/60,1-P(f,AB[i][0]-4,AB[i][0]+5))}raus(g.s,g.t,1-P(f,926,938));}}
 c.restore();
 // Zeile unter dem Fenster
 if(f<956)AB.slice(0,7).forEach(([a,,t],i)=>{const e=AB[i+1][0];if(f>=a-2&&f<e+16){c.save();c.translate(540,960);c.scale(z,z);c.translate(-540,-960);steig(t,f,i?a+2:a+14,1.3,540,1508,88,{raus:e-7,d:16});c.restore()}});
 if(f>=968&&f<1156){const d=P(f,968,990)*(1-P(f,1060,1090));if(d){c.fillStyle=`rgba(4,8,34,${d*.66})`;c.fillRect(0,0,W,H)}
  const u=io(P(f,1042,1096)),s=mix(262,HS,u),y=mix(945,Y1,u),y2=mix(1190,Y2,u);steig('Und',f,974,4,540,y,s*(1+.0008*(f-974)*(1-u)));steig('deine?',f,986,3.4,540,y2,s*(1+.0008*(f-974)*(1-u)))}
 else if(f>=1156&&f<1218){steig('Und',f,0,1,540,Y1,HS);steig('deine?',f,0,1,540,Y2,HS)}
 if(f>=1174){const u=io(P(f,1174,1214)),x=mix(BX,-20,u),y=mix(BY+BL,-20,u),b=mix(BB,W+40,u),h=mix(BH,H+40,u);c.save();rr(x,y,b,h,mix(24,0,u));c.fillStyle='#f3f3f1';c.fill();c.clip();const s=178,r=ein(P(f,1186,1206));font(s);const vw=c.measureText(TY).width;c.globalAlpha=1-r;if(r)c.filter=`blur(${r*18}px)`;c.fillStyle='#0a0b0d';c.fillText(TY,540-vw/2,mix(BY+BL+BH/2,960,u)+s*.34);c.restore();
  const im=B('mat/logo.svg'),e=fed(f,1206,34);if(im&&e>0){const b=560*(.7+.3*e)*(1+.0004*(f-1206)),h=b*im.height/im.width;c.save();c.globalAlpha=P(f,1206,1214);c.drawImage(im,540-b/2,900-h/2,b,h);c.restore()}steig('Websites aus München.',f,1226,1.1,540,1085,62,{col:'#0a0b0d'})}
}
