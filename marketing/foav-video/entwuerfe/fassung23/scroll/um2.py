import re
s=open('buehne.js').read()
s=s.replace("const BW=2048,BH=1328","const BW=2880,BH=1870").replace("g.texStorage2D(g.TEXTURE_2D,11,g.RGBA8,BW,BH)","g.texStorage2D(g.TEXTURE_2D,12,g.RGBA8,BW,BH)").replace(",8.5).rgb",",9.).rgb")
a=s.index("const VC=prog(");b=s.index("const VB=prog(")
s=s[:a]+'''const VC=prog(VV,`out vec4 o;uniform sampler2D A,B,LA,LB;uniform float x,typ;uniform vec2 c;void main(){vec2 u=gl_FragCoord.xy/vec2(${BW}.,${BH}.);const float b=71./935.;if(u.y<b){vec2 w=vec2(u.x,u.y/b);o=x<.5?texture(LA,w):texture(LB,w);return;}float v=(u.y-b)/(1.-b);if(x<=0.){o=texture(A,vec2(u.x,v));return;}if(typ<.5){float s=v+x;o=s<1.?texture(A,vec2(u.x,s)):texture(B,vec2(u.x,s-1.));}else{vec2 d=(vec2(u.x,v)-c)*vec2(1.,.6);float r=x*x*.62;o=mix(texture(B,vec2(u.x,v)),texture(A,vec2(u.x,v)),smoothstep(r-.006,r+.006,length(d)));}}`);
'''+s[b:]
a=s.index("const klam=f");b=s.index("const spur=")
s=s[:a]+'''const klam=f=>{if(K5.voll(f)||!KL.length||f>K5.ZU[1])return null;let i=0;while(i<KL.length-1&&KL[i+1]<=f)i++;const a=KL[i],b=KL[Math.min(i+1,KL.length-1)];for(let t=a+1;t<b;t++)if(K5.voll(t))return f<t?[a,a,0]:[b,b,0];return[a,b,b>a?cl((f-a)/(b-a)):0]};
const SEI=ZT.SEITEN,WI=[[296,330,0],[560,578,1],[904,940,0],[1160,1194,0]];
const schirm=f=>{let i=0;while(i<WI.length&&f>=WI[i][1])i++;const u=i<WI.length?io(P(f,WI[i][0],WI[i][1])):0;return[i,u>0?i+1:i,u,i<WI.length?WI[i][2]:0]};
const SB={};const seite=(i,f)=>SEI[i]+'/'+String(cl(Math.round(f),ZT.von(SEI[i]),ZT.bis(SEI[i]))).padStart(4,'0');
window.vor5=async f=>{const br=new Set(),sb=new Set();for(const t of[f-.4,f,f+.4]){const k=klam(t);if(k){br.add(k[0]);br.add(k[1])}const[a,b]=schirm(t);sb.add(seite(a,f));sb.add(seite(b,f))}
 for(const k in KE)if(!br.has(+k)&&Math.abs(k-f)>40){KE[k].t.forEach(t=>g.deleteTexture(t));delete KE[k]}for(const k of br)if(!KE[k]){const n=KEYDIR+'/'+String(k).padStart(4,'0');KE[k]={t:await Promise.all([ladTex(n+'v.png'),ladTex(n+'u.jpg'),ladTief(n+'d.png'),ladTex(n+'h.jpg'),ladTex(n+'w.jpg'),ladTief(n+'b.png')]),c:K5.pose(k)}}
 for(const k in SB)if(!sb.has(k)){g.deleteTexture(SB[k]);delete SB[k]}for(const k of sb)if(!SB[k])SB[k]=await ladTex('seite/'+k+'.jpg',0,1)};
const mische=f=>{const[a,b,u,ty]=schirm(f),F=Math.round(FR);g.bindFramebuffer(g.FRAMEBUFFER,SCH.b);g.viewport(0,0,BW,BH);g.disable(g.BLEND);g.useProgram(VC.p);bind(0,SB[seite(a,F)]);bind(1,SB[seite(b,F)]);bind(2,TX['l'+a].t);bind(3,TX['l'+b].t);['A','B','LA','LB'].forEach((n,i)=>g.uniform1i(VC.u[n],i));g.uniform1f(VC.u.x,u);g.uniform1f(VC.u.typ,ty);g.uniform2f(VC.u.c,.508,.5);g.drawArrays(g.TRIANGLES,0,3);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,SCH.t);g.generateMipmap(g.TEXTURE_2D);g.viewport(0,0,W,H)};
'''+s[b:]
a=s.index("const FA=[[");b=s.index("let CAM,ABL;")
s=s[:a]+'''const FA=[[300,ROOM],[330,'#0e0f12'],[560,'#0e0f12'],[578,'#1f5a55'],[912,'#1f5a55'],[940,'#a9b87c'],[1160,'#a9b87c'],[1194,'#a86b70'],[1228,'#a86b70'],[1236,'#a5683a'],[1256,'#a5683a'],[1264,'#5f6a3c'],[1280,'#5f6a3c'],[1292,'#26407e'],[1308,'#26407e'],[1320,'#8c2f41'],[1346,'#8c2f41'],[1380,'#0c0c0e']].map(([f,c])=>[f,lin3(c)]);
const farbe5=f=>{let i=0;while(i<FA.length-1&&f>=FA[i+1][0])i++;const a=FA[i],b=FA[i+1];if(!b||f<=a[0]||b[0]>1350){const c=spur(FA,f);return[c,c,0]}return[a[1],b[1],P(f,a[0]+2,b[0]+2)**1.5*1.5]};
const LI5=[[0,LICHT],[300,LICHT],[330,.10],[376,.34],[560,.34],[620,.8],[904,.8],[940,1],[1350,1],[1380,.05]],SP5=[[0,2.6],[300,2.6],[330,5],[376,3],[560,3],[620,2],[904,2],[940,1.5],[1350,1.5]];
'''+s[b:]
s=s.replace("if(f>116&&f<1126){","{")
a=s.index("// ---- Dinge im Raum");b=s.index("const ding=(t,M");c=s.index("const BL=[[");d=s.index("// ---- Schrift ----")
s=s[:b]+s[b:c]+'''const dinge=f=>dinge9(f);
'''+open('neu.js').read()
s=s.replace("(f>1128?1-P(f,1150,1164):1)","(1-P(f,K5.ZU[0]+20,K5.ZU[1]))")
open('buehne9.js','w').write(s)
