const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),P=(f,a,b)=>cl((f-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
const aus=t=>1-Math.pow(1-t,4),ein=t=>t*t*t,io=t=>t<.5?8*t**4:1-Math.pow(-2*t+2,4)/2,weich=t=>t*t*(3-2*t);
const fed=(f,a,d=30)=>{const t=(f-a)/d;return t<=0?0:t>=1.6?1:1-Math.exp(-5.4*t)*(Math.cos(7.2*t)+.72*Math.sin(7.2*t))};
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const IMG={},KL={};const lade=(k,s,T=IMG)=>new Promise((r,x)=>{const i=new Image;i.onload=()=>{T[k]=i;r()};i.onerror=()=>x(s);i.src=s});let FAM='G';
function font(s,l=-.045){c.font=s+'px '+FAM;c.letterSpacing=(l*s)+'px'}
const breit=(t,s)=>{font(s);return c.measureText(t).width},passt=(t,w)=>w/breit(t,100)*100;
function wort(t,x,y,s,{dx=0,dy=0,bl=0,al=1,sy=1,col='#fff',mitte=1,rot=0,sch=.35}={}){if(al<=.004||sy<=.01)return;c.save();c.globalAlpha*=cl(al);if(bl>.4)c.filter=`blur(${bl}px)`;font(s);c.translate(x+dx,y+dy);c.rotate(rot);c.scale(1,sy);if(sch){c.shadowColor=`rgba(0,0,0,${sch})`;c.shadowBlur=s*.22;c.shadowOffsetY=s*.03}c.fillStyle=col;c.fillText(t,mitte?-(c.measureText(t).width/2-s*.022):0,0);c.restore()}
const kreis=(x,y,r)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2)};
const voll=(im,x=0,y=0)=>c.drawImage(im,x,y,W,H);
// Stueck eines Bildes in Bildkoordinaten 1080x1920
const stk=(im,x,y,w,h)=>{const s=im.width/W;c.drawImage(im,x*s,y*s,w*s,h*s,x,y,w,h)};
function kam(z,fx,fy,rot=0,ox=540,oy=960){c.translate(ox,oy);c.rotate(rot);c.scale(z,z);c.translate(-fx,-fy)}
const stern=(x,y,r)=>{c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.47:r;i?c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q):c.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
// rollendes Wort: Liste [text, start]
function rolle(l,f,y,wmax,ende,o={}){l.forEach(([t,a],i)=>{const n=i<l.length-1?l[i+1][1]:ende,e=fed(f,a,28),r=ein(P(f,n-2,n+9)),s=Math.min(o.s||300,passt(t,wmax));if(f<a||r>=1)return;wort(t,540,y,s,{dy:(1-e)*190-r*210,al:P(f,a,a+6)*(1-r),bl:(1-P(f,a,a+9))*20+r*16,sy:mix(.55,1,cl(e,0,1.1)),...o})})}
