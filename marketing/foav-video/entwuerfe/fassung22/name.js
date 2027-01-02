// Film "Wie liest du das?" (FOAV allgemein): jeder Buchstabe ist ein Fenster in eine Leistung
const uStart=window.start,uSz=window.szene;
const VL=prog(`uniform mat4 M;uniform vec2 G,J;out vec2 uv;void main(){vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1);uv=a;vec4 p=M*vec4((a-.5)*G,0.,1.);float w=2200.-p.z;gl_Position=vec4((p.x-540.)/540.*2200.+J.x*w,-(p.y-960.)/960.*2200.+J.y*w,0.,w);}`,
`in vec2 uv;out vec4 o;uniform sampler2D T,Wt;uniform float a,ti,lo;uniform vec3 C;void main(){float s=texture(T,uv).a,d=clamp((s-.5)/max(fwidth(s),1e-4)+.5,0.,1.);if(d<.003)discard;vec3 c=texture(Wt,gl_FragCoord.xy/vec2(1080.,1920.)).rgb;c=mix(c,C,a);float i=textureLod(T,uv-vec2(.02,.03)*ti,lo).a;c*=1.-.55*ti*(1.-smoothstep(.1,.95,i));o=vec4(c,1.)*d;}`);
const LB=['f','o','a','v'],LG={};let B0=0;const LS=1500;
const mkbuch=async()=>{await document.fonts.load('600 300px San');const x0=new OffscreenCanvas(8,8).getContext('2d');x0.font=`600 ${LS}px San`;let x=0;
 for(const b of LB){const w=x0.measureText(b).width,p=120,c=new OffscreenCanvas(Math.ceil(w)+p*2,Math.ceil(LS*1.15)),k=c.getContext('2d',{willReadFrequently:true});k.font=`600 ${LS}px San`;k.fillStyle='#fff';const gl=LS*.9;k.fillText(b,p,gl);tex('L'+b,c);{const r=new OffscreenCanvas(c.width,c.height),y=r.getContext('2d');y.font=k.font;y.strokeStyle='#fff';y.lineWidth=76;y.lineJoin='round';y.strokeText(b,p,gl);y.fillStyle='#fff';y.fillText(b,p,gl);tex('R'+b,r)}
  // dickste Stelle
  const q=12,W2=Math.floor(c.width/q),H2=Math.floor(c.height/q),d=k.getImageData(0,0,c.width,c.height).data,D=new Float32Array(W2*H2);for(let j=0;j<H2;j++)for(let i=0;i<W2;i++)D[j*W2+i]=d[(j*q*c.width+i*q)*4+3]>128?1e3:0;
  for(let j=1;j<H2;j++)for(let i=1;i<W2-1;i++){const o=j*W2+i;D[o]=Math.min(D[o],D[o-1]+1,D[o-W2]+1,D[o-W2-1]+1.41,D[o-W2+1]+1.41)}let be=0,bo=0;for(let j=H2-2;j>0;j--)for(let i=W2-2;i>0;i--){const o=j*W2+i;D[o]=Math.min(D[o],D[o+1]+1,D[o+W2]+1,D[o+W2+1]+1.41,D[o+W2-1]+1.41);if(D[o]>be+.01){be=D[o];bo=o}}
  LG[b]={w,cw:c.width,ch:c.height,x:x+w/2,y:c.height/2-gl,fx:(bo%W2)*q-c.width/2,fy:Math.floor(bo/W2)*q-c.height/2,r:be*q};x+=w-LS*.035}B0=x+LS*.035};
const ZW=[ZP[0],ZP[1]];for(let i=0;i<2;i++){const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,11,g.RGBA8,W,H);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);const b=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,b);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);ZW.push(tz({t,b,w:W,h:H}))}
const buch=(i,M,{rahmen=0,a=0,col=[.05,.05,.055],ti=1,sch=.35}={})=>{const L=LG[LB[i]];if(sch>.01)q('L'+LB[i],M.translate(18,46,0),L.cw,L.ch,{col:[0,0,0],a:sch,bl:5});if(rahmen)q('R'+LB[i],M,L.cw,L.ch,{col:[.975,.972,.965]});g.useProgram(VL.p);const u=VL.u;g.uniformMatrix4fv(u.M,false,KAM.multiply(M).toFloat32Array());g.uniform2f(u.G,L.cw,L.ch);g.uniform2f(u.J,...JI);g.uniform1f(u.a,a);g.uniform1f(u.ti,ti);g.uniform1f(u.lo,5.5);g.uniform3f(u.C,...col);g.uniform1i(u.T,0);g.uniform1i(u.Wt,1);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,ZW[i].t);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,TX['L'+LB[i]].t);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.useProgram(VQ.p)};
window.start=async()=>{await uStart();await raumlad('whg0','whg1','ramen2','hell','dunkel');await mkbuch();malt('papier',16,512,(x,w,h)=>{x.fillStyle=verlauf(x,h,[[0,'#f5f4f1'],[1,'#dddad4']]);x.fillRect(0,0,w,h)})};
// Abschnitte: [Buchstabe waechst, voll, Ende]
const HK=0.41487256934413036;const AB=[[168,206,402],[402,452,612],[612,662,822],[822,872,1030]],EN=1030;
const WELT=[
 t=>uSz(t<160?610+t*.35:t<460?540+(t-168)*1.02:640+(t-EN)*.35),
 t=>{const a=AB[1][1],f=t-a;const k=t<400||t>700?{x:.05*Math.sin(t*.02),y:0,z:.18,gier:-2*Math.sin(t*.02)}:kspur([[-60,{z:.0}],[0,{z:.05}],[80,{z:.24,x:-.1,gier:3}],[170,{z:.46,x:.1,gier:-3}]],f);t<400||t>700?gitter('whg1',k,.24):welle('whg0','whg1',f,.24,k,{von:22,bis:82,ri:[-1,0,0],n:.12})},
 t=>{const a=AB[2][1],f=t-a,K=.36,z=zbei('ramen2',.5,.62,K);const k=t<600||t>900?{x:.02*Math.sin(t*.03),y:.05,z:.3}:kspur([[-60,{y:.05,z:.1}],[0,{y:.05,z:.16,gier:-2}],[70,{x:(.55-.5)*.49*z,y:(.62-.5)*.873*z,z:z*.5,gier:4,roll:3}],[170,{x:.02,y:.05,z:.3,gier:-2}]],f);gitter('ramen2',k,K);dampf(.5,.62,z*.97,.55,.6,k,t,.5)},
 t=>{const a=AB[3][1],f=t-a,K=HK;const k=t<800?{x:0,y:0,z:.08}:t>EN+70?{x:0,y:0,z:.05}:kspur([[-60,{z:0}],[0,{z:.04}],[90,{x:-.03,y:.03,z:.34,gier:2,roll:-3}],[170,{x:0,y:.0,z:.1}]],f);if(t<800||f>78)gitter('hell',k,K);else{gitter('dunkel',k,K);if(f>22){tiefeweg();gitter('hell',k,K,{welle:mix(-.1,1.6,weich(P(f,22,80))),ri:[0,0,1.2],n:.03,breit:.02,glut:[1,.75,.45]})}}}];
const malw=(i,t)=>ziehen(ZW[i],()=>WELT[i](t));
const voll=(i,t)=>WELT[i](t);
const WF=492/LS; // Wortgroesse
const lagew=i=>{const L=LG[LB[i]];return[(L.x-B0/2)*WF,L.y*WF]};
window.szene=t=>{KAM=new DOMMatrix();
 if(t<AB[0][1]||t>=EN){ // ganzes Wort
  const hin=t<AB[0][1],b=hin?0:3,L=LG[LB[b]],[lx,ly]=lagew(b),fx=lx+L.fx*WF,fy=ly+L.fy*WF,zmax=1500/(L.r*WF);
  const e=hin?ein(P(t,AB[0][0],AB[0][1]))**.8:1-aus(P(t,EN,EN+52));const z=Math.exp(Math.log(zmax)*e)*(hin?1+.0006*t:1+.0002*Math.max(0,t-EN-52)),c=hin?cl(e*6):e>.0?Math.min(1,e*3):0;
  for(let i=0;i<4;i++)if(i==b||z<6)malw(i,t);
  q('papier',m(540,960),1100,1940);const WY=1110;KAM=new DOMMatrix().translate(mix(540,540,c),mix(WY,960,c)).scale(z,z,1).translate(-fx*c,-fy*c);
  const schw=hin?0:weich(P(t,1210,1250));
  for(let i=0;i<4;i++){if(i!=b&&z>40)continue;const[x,y]=lagew(i),u=hin?fe(t,-14+i*4,.11,.09):1,wa=hin?Math.exp(-Math.max(0,t-112-i*4)*.08)*Math.sin(Math.max(0,t-112-i*4)*.28)*(t>112+i*4?1:0):0;buch(i,m(x,y+(1-u)*700-wa*60,0,{rz:(1-u)*(i%2?14:-14)+wa*5,s:WF}),{a:schw,sch:.30*(1-schw),ti:1-schw})}
  KAM=new DOMMatrix();const D=[.05,.05,.055];
  if(hin){block(t,[['Wie liest',150],['du das?',200]],4,100,480,{col:D});block(t,[['Egal.',270]],112,164,590,{col:D})}
  else{block(t,[['Man sagt',150],['„Forf“.',240]],EN+62,1200,450,{col:D});zeile('Aus München.',t,1216,m(540,1290,0),76,{fo:'San',col:[.36,.36,.38]})}
 }else{let i=0;while(i<3&&t>=AB[i+1][1])i++;voll(i,t);const en=i<3?AB[i+1][0]:EN;
  (i==3?so:su)(P(t,AB[i][1]+6,AB[i][1]+20)*(1-P(t,en-34,en-14))*.85,1000);
  const WO=[['Websites.',214],['Renderings.',180],['Werbevideos.',158],['NFC-Platten.',164]][i];
  block(t,[WO],AB[i][1]+10,en-38,i==3?430:1600,{sd:.5});
  if(i<3){}}
 // naechster Buchstabe waechst ueber die alte Welt
 for(let i=1;i<4;i++){const[a,b]=AB[i];if(t>=a-24&&t<b){KAM=new DOMMatrix();const L=LG[LB[i]],s0=1150/LS,u=fe(t,a-22,.15,.13),e=ein(P(t,a+6,b)),z=Math.exp(Math.log(1500/(L.r*s0))*e),c=cl(e*6);malw(i,t);if(t>=a&&e<.999){}
   KAM=new DOMMatrix().translate(540,960).scale(z*s0*(.02+.98*u),z*s0*(.02+.98*u),1).translate(-L.fx*c,-L.fy*c-(1-c)*0);KAM.rotateAxisAngleSelf(0,0,1,(1-u)*-50*(1-c)+Math.sin(t*.06)*2*(1-c));buch(i,m(0,LB[i]=='f'?0:-LS*.12*(1-c)),{rahmen:1,sch:.6*(1-c),ti:1-c*.8})}}
 KAM=new DOMMatrix()};
