// Filmbild -> Stelle auf der Seite (0..360 wie in der Probeaufnahme); weiche Scroll-Rucke statt gleichmaessigem Lauf
(function(G){const cl=x=>Math.max(0,Math.min(1,x));
const WEGE={burger:[[0,0],[16,2],[70,42],[100,60],[150,92],[196,136],[226,166],[252,188],[292,232],[330,262]],
nyvaro:[[296,0],[330,7],[376,34],[440,62],[470,120],[520,166],[566,176],[580,178]],
vaelis:[[556,44],[600,52],[680,108],[742,120],[800,168],[850,196],[912,212],[940,216]],
matcha:[[904,58],[960,84],[1010,112],[1070,160],[1130,196],[1186,238]],
sneaker:[[1160,0],[1194,14],[1216,16],[1230,164],[1250,168],[1262,182],[1278,188],[1290,208],[1306,213],[1318,226],[1340,231],[1370,232]]};
const wert=(L,f)=>{let i=0;while(i<L.length-2&&f>=L[i+1][0])i++;const a=L[i],b=L[i+1],h=b[0]-a[0],p=L[i-1]||a,n=L[i+2]||b,u=cl((f-a[0])/h);const d=(b[1]-a[1])/h,d0=p==a?0:(a[1]-p[1])/(a[0]-p[0]),d1=n==b?0:(n[1]-b[1])/(n[0]-b[0]),s=(x,y)=>x*y<=0?0:2*x*y/(x+y),u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[1]+(u3-2*u2+u)*s(d0,d)*h+(-2*u3+3*u2)*b[1]+(u3-u2)*s(d,d1)*h};
const Z={WEGE,SEITEN:Object.keys(WEGE),von:s=>WEGE[s][0][0],bis:s=>WEGE[s][WEGE[s].length-1][0],stelle:(s,f)=>wert(WEGE[s],f)};
if(typeof module!='undefined')module.exports=Z;else G.ZT=Z})(globalThis);
