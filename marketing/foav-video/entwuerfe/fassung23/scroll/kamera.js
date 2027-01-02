// Kameraweg des ganzen Films; Masse wie studio/geraete.py
(function(G){const r=Math.PI/180,T=2.212,Hh=.107,LH=2.16,SW=3.05,SH=SW*1964/3024,FOV=33,ENDE=1500;
const WOFF=107,ZU=[1350,1386];
const io=t=>t<.5?4*t**3:1-(-2*t+2)**3/2,cl=x=>Math.max(0,Math.min(1,x));
const deckel=f=>{const u=cl((f-ZU[0])/(ZU[1]-ZU[0]));return WOFF*(1-u*u*(1.6-.6*u))};
const schirmpunkt=(x,y,f=0,z=.0046)=>{const a=(180-deckel(f))*r,hy=T/2-.012,hz=Hh+.028,yl=1.08+.012+1.08-.038-SH/2+y;return[x,hy+yl*Math.cos(a)-z*Math.sin(a),hz+yl*Math.sin(a)+z*Math.cos(a)]};
// Seite 1440x864 unter einer 71 hohen Leiste (Schirm 1440x935): Ausschnitt um (X,Y), zoom 1 = volle Seitenhoehe
const nah=(X=720,Y=432,zo=1)=>{const t=schirmpunkt((X-720)/1440*SW,SH/2-(71+Y)/935*SH);return[0,17,SH*864/935/zo/2/Math.tan(FOV/2*r),...t]};
const WEG=[[-60,...nah(720,420,1.02)],[0,...nah(720,428,1.03)],[84,...nah(720,452,1.14)],[152,-15,11,9.9,0,.4,1.42],[290,9,15,9.35,0,.4,1.36],[336,13,10,9.5,0,.4,1.42],[430,-10,8,9.0,0,.4,1.42],[484,...nah(720,410,1.05)],[560,...nah(720,410,1.12)],[612,...nah(720,440,1.05)],[676,13,18,9.9,0,.4,1.36],[800,-12,13,9.3,0,.4,1.4],[856,...nah(720,440,1.05)],[990,...nah(720,450,1.08)],[1050,-10,22,9.9,0,.4,1.34],[1160,8,14,9.5,0,.4,1.4],[1230,12,12,9.4,0,.4,1.4],[1340,-8,15,9.7,0,.4,1.36],[1400,-8,15,9.6,0,.4,1.36],[1600,-8,15,9.6,0,.4,1.36]];
const par=f=>{let i=0;while(i<WEG.length-2&&f>=WEG[i+1][0])i++;const a=WEG[i],b=WEG[i+1],h=b[0]-a[0],u=cl((f-a[0])/h),p=WEG[i-1]||a,n=WEG[i+2]||b;const o=[];
 for(let k=1;k<7;k++){const v=w=>k==3?Math.log(w[k]):w[k],d=(v(b)-v(a))/h,d0=p==a?0:(v(a)-v(p))/(a[0]-p[0]),d1=n==b?0:(v(n)-v(b))/(n[0]-b[0]);
  const s=(x,y)=>x*y<=0?0:2*x*y/(x+y);const m0=s(d0,d)*h,m1=s(d,d1)*h,u2=u*u,u3=u2*u;let w=(2*u3-3*u2+1)*v(a)+(u3-2*u2+u)*m0+(-2*u3+3*u2)*v(b)+(u3-u2)*m1;o.push(k==3?Math.exp(w):w)}return o};
const pose=f=>{let[az,el,d,x,y,z]=par(f),A=az*r,E=el*r;const P=[x+Math.sin(A)*Math.cos(E)*d,y-Math.cos(A)*Math.cos(E)*d,z+Math.sin(E)*d];const n=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)},kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const Q=cl((d-3.1)/4),s0=schirmpunkt(0,0,0),s1=[-1,1].map(a=>schirmpunkt(a*SW/2,0,0)),mw=a=>{const e=a.map((v,i)=>v-P[i]),c=Math.cos(A),s=Math.sin(A);return(e[0]*c+e[1]*s)/((-e[0]*s+e[1]*c)*Math.cos(E)-e[2]*Math.sin(E))};const mx=((mw(s1[0])+mw(s1[1]))/2*.84+.16*mw([0,-1.1,.13]))*Q*((s0[0]-P[0])*-Math.sin(A)+(s0[1]-P[1])*Math.cos(A));x+=Math.cos(A)*mx;y+=Math.sin(A)*mx;P[0]+=Math.cos(A)*mx;P[1]+=Math.sin(A)*mx;
 const F=n([x-P[0],y-P[1],z-P[2]]),R=n(kr(F,[0,0,1])),U=kr(R,F);return{P,R,U,F,d,z:[x,y,z]}};
const tf=Math.tan(FOV/2*r);
const proj=(c,X)=>{const d=X.map((v,i)=>v-c.P[i]),k=a=>a[0]*d[0]+a[1]*d[1]+a[2]*d[2],w=k(c.F);return[540+k(c.R)/w/tf*960,960-k(c.U)/w/tf*960,w]};
const ecken=f=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>proj(pose(f),schirmpunkt(a*SW/2,b*SH/2,f)));
// fuellt die Seite das Bild?
const voll=f=>{const e=ecken(f),y=proj(pose(f),schirmpunkt(0,SH*(.5-71/935),f))[1];return y<1.5&&e[0][0]<0&&e[1][0]>1080&&e[3][1]>1918.5};
const TP=[[-1.56,-1.1,.13],[1.56,-1.1,.13],[1.56,1.1,.1],[-1.56,1.1,.1],schirmpunkt(-1.5,1),schirmpunkt(1.5,1),[0,-1.1,.13],[0,3,0]];
const schluessel=()=>{const L=[];let alt=null;for(let f=0;f<=ZU[0];f++){if(voll(f)){alt=null;continue}if(!alt){L.push(f);alt=pose(f);continue}const c=pose(f);const w=Math.max(...TP.map(p=>{const a=proj(alt,p),b=proj(c,p);const in_=q=>q[0]>-500&&q[0]<1580&&q[1]>-500&&q[1]<2420;return in_(a)||in_(b)?Math.hypot(a[0]-b[0],a[1]-b[1]):0}));const nx=voll(f+1);if(w>58||nx||f==ZU[0]){L.push(f);alt=c}}for(let f=ZU[0]+1;f<=ZU[1];f++)L.push(f);return L};
const K={SW,SH,FOV,tf,ENDE,pose,proj,ecken,voll,schluessel,deckel,schirmpunkt,ZU};if(typeof module!='undefined')module.exports=K;else G.KA=K})(globalThis);
