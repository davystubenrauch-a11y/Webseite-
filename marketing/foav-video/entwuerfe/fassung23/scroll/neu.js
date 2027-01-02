// ---- Schrift ----
const ZE=[['und du hast','Hunger.',116,286,6],['und du hörst den','Motor.',352,470,6],['und du siehst jedes','Zahnrad.',650,800,6],['und du schmeckst den','Matcha.',1020,1150,6],['und du willst sie','alle.',1206,1340,6]];
const ZX=ziel(W,H),ZY=ziel(W,H);
// Schrift hinter den hellen Dingen auf der dunklen Seite: Maske aus der Helligkeit des Bildes
const VM=prog(VV,`out vec4 o;uniform sampler2D T,Q;void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 c=texelFetch(Q,p,0).rgb;float d=max(c.r,max(c.g,c.b));for(int i=0;i<8;i++){vec2 r=vec2(cos(float(i)*.785),sin(float(i)*.785))*2.2;vec3 e=texelFetch(Q,p+ivec2(r),0).rgb;d=max(d,max(e.r,max(e.g,e.b))*.85);}o=texelFetch(T,p,0)*(1.-smoothstep(.2,.36,d));}`);
const hinten=f=>{g.bindFramebuffer(g.READ_FRAMEBUFFER,ZB.b);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,ZY.b);g.blitFramebuffer(0,0,W,H,0,0,W,H,g.COLOR_BUFFER_BIT,g.NEAREST);g.bindFramebuffer(g.FRAMEBUFFER,ZX.b);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
 zeile('Ein',f,-16,m(540,335+f*-.25,0,{s:1+f*.0006}),285,{fo:'San',raus:40,st:.6});zeile('Scroll',f,-12,m(540,600+f*-.25,0,{s:1+f*.0006}),285,{fo:'San',raus:42,st:.6});
 g.bindFramebuffer(g.FRAMEBUFFER,ZB.b);g.useProgram(VM.p);bind(0,ZX.t);bind(1,ZY.t);g.uniform1i(VM.u.T,0);g.uniform1i(VM.u.Q,1);g.drawArrays(g.TRIANGLES,0,3);g.activeTexture(g.TEXTURE0);g.useProgram(VQ.p)};
const schrift=f=>{if(f<72)hinten(f);
 for(const[a,b,t,e,d]of ZE)if(f>=t-1&&f<e+28){const s=Math.min(236,950/breite(b,1,'San')),o={sd:.35,fo:'San'};zeile(a,f,t,m(540,318,40),76,{...o,raus:e,st:.7});zeile(b,f,t+d,m(540,318+s*.95,40),s,{...o,raus:e+1,st:1})}};
const schluss5=f=>{if(f<1384)return;const e=feder(f,1420,.10,.10),T=TX.logo;q('logo',m(540,1010,(1-e)*-500,{s:1+.0003*(f-1420)}),560,560*T.h/T.w,{a:P(f,1420,1430),sil:1,col:[.965,.965,.97],bl:cl((1-e)*3,0,3)});zeile('Jetzt darfst du',f,1386,m(540,560,0),92,{col:[1,1,1],st:.7,fo:'San'});zeile('weiterscrollen.',f,1392,m(540,690,0),132,{col:[1,1,1],st:.7,fo:'San'})};
// Zwiebeln und Gurken fliegen beim Zurueckfahren aus dem Bildschirm
const FL=[['z1',.46,-.95,-.15,-1.16,-1.7,2.62,-1],['g1',.27,.62,.1,.92,-2.3,.62,1],['z2',.46,.75,.35,1.06,-2.2,1.5,1],['g2',.29,-.6,-.1,-.86,-2.7,.5,-1],['z2',.34,-.2,.2,.05,-2.9,.3,1]];
const dinge9=f=>{if(f<88||f>260)return;const L=[];FL.forEach(([t,w,sx,sy,x,y,z,d],i)=>{const a=f-96-i*3;if(a<=0)return;const e=1-Math.exp(-a*.05)*Math.cos(a*.045),o=ein(P(f,196+i*4,246+i*4)),s=K5.schirmpunkt(sx,sy,f,.05),p=[x,y,z].map((v,j)=>mix(s[j],v,e));p[2]+=Math.sin(f*.045+i*2)*.05+o*2.6;p[1]-=o*2.5;L.push({t,s:w*(.55+.45*Math.min(e,1.1)),M:p,rz:d*(60*(1-e)+a*.55)+i*50,a:P(a,0,5)*(1-P(o,.8,1)),bl:cl(o*2,0,2)})});L.sort((a,b)=>CAM.F.reduce((s,v,j)=>s+v*(b.M[j]-a.M[j]),0));for(const o of L){wurf(o.M,o.s,o.a*.8);ding(o.t,o.M,o.s,o)}};
let FR=0;window.bild=(f,n=12,vs=.55)=>{FR=f;g.viewport(0,0,W,H);g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,ZA.b);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
 const wisch=WI.some(([a,b])=>f>a-1&&f<b+1);if(!wisch)mische(f);
 for(let i=0;i<n;i++){const t=f+(n>1?((i*.618034+.31)%1-.5)*vs:0);J=[((i*.755+.25)%1-.5)*1.6/W,((i*.57+.6)%1-.5)*1.6/H];KAM=new DOMMatrix();
  if(wisch)mische(t);buehne(t,i,n);dinge(t);
  g.useProgram(VQ.p);g.uniform2f(VQ.u.J,...J);schrift(t);schluss5(t);
  g.bindFramebuffer(g.FRAMEBUFFER,ZA.b);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.useProgram(VA.p);g.uniform1f(VA.u.k,1/n);g.uniform1f(VA.u.s,0);g.bindTexture(g.TEXTURE_2D,ZB.t);g.drawArrays(g.TRIANGLES,0,3)}
 g.disable(g.BLEND);g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(VA.p);g.uniform1f(VA.u.k,1);g.uniform1f(VA.u.s,1+f%97);g.bindTexture(g.TEXTURE_2D,ZA.t);g.drawArrays(g.TRIANGLES,0,3)};
window.start=async(keys)=>{KL=keys;await document.fonts.load(FO.San);{const c=new OffscreenCanvas(4,4),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,4,4);tex('weiss',c)}{const c=new OffscreenCanvas(256,256),x=c.getContext('2d'),v=x.createRadialGradient(128,128,0,128,128,128);for(let i=0;i<=10;i++)v.addColorStop(i/10,`rgba(0,0,0,${(1-i/10)**2*(1+i/5*.5)})`);x.fillStyle=v;x.fillRect(0,0,256,256);tex('blob',c)}
 for(const a of[['logo','logo.svg'],['z1','z1.png'],['z2','z2.png'],['g1','g1.png'],['g2','g2.png'],...SEI.map((s,i)=>['l'+i,'l'+i+'.png'])])await lad(...a)};
