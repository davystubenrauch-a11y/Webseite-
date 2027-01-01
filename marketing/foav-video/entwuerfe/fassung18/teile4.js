// Zerlegt seiten3.html in Bedienteile (PNG) und misst Lage der grossen Woerter
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const TE={},WO={};
const S={blume:['h','cta'],hotel:['k','bar'],stuhl:['h','sw'],barber:['h'],torte:['h','cta'],essen:['h','cta'],haus:['h','uhr','reg','tage']};
await Promise.all(Object.keys(S).map(async s=>{const p=await b.newPage({viewport:{width:1200,height:1560},deviceScaleFactor:2});await p.goto('file://'+__dirname+'/seiten3.html?s='+s,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
 const r=await p.evaluate(s=>{const R=document.getElementById(s),K=[...R.children],ko=R.querySelector('.kopf'),nach=K.slice(K.indexOf(ko)+1),L=[];const add=(n,e)=>{e.dataset.l=n;L.push(n)};
  [...ko.children].forEach(e=>add(e.className=='nav'?'nav':e.classList.contains('kn')?'kn':'logo',e));
  const N={blume:['h','cta'],torte:['h','cta'],essen:['h','cta'],haus:['h','uhr','reg','tage']}[s];if(N)nach.forEach((e,i)=>add(N[i],e));
  if(s=='stuhl')add('h',nach[0]);
  if(s=='hotel'){[...hk.children].forEach((e,i)=>add('k'+i,e));add('cta',nach[1].lastElementChild);add('bar',nach[1])}
  if(s=='barber'){add('h',nach[0].firstElementChild);[...bz.children].forEach((e,i)=>add('b'+i,e))}
  const w=K.find(e=>e.classList.contains('w')&&K.indexOf(e)<K.indexOf(ko));let W=null;if(w){const t=w.firstChild,x=[];for(let i=0;i<t.length;i++){const g=document.createRange();g.setStart(t,i);g.setEnd(t,i+1);x.push(g.getBoundingClientRect().left)}const q=document.createElement('span');q.style.cssText='display:inline-block;width:0;height:0';w.prepend(q);W={t:t.data,x,y:q.getBoundingClientRect().bottom,font:getComputedStyle(w).font,px:parseFloat(getComputedStyle(w).fontSize)};q.remove()}
  const st=document.createElement('style');st.textContent='body,.s{background:transparent!important}.s *{visibility:hidden!important}.an,.an *{visibility:visible!important}';document.head.append(st);return{L,W}},s);
 if(r.W)WO[s]=r.W;
 const shot=async(n,sel,opt)=>{const c=await p.evaluate(([l,opt])=>{document.querySelectorAll('.an').forEach(e=>e.classList.remove('an'));const e=document.querySelector(`[data-l="${l}"]`);e.classList.add('an');if(opt=='weiss'){e.style.background='#fff';e.style.color='#14090a'}if(l=='bar')e.lastElementChild.style.cssText+=';visibility:hidden!important';if(l=='cta')e.style.visibility='';const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height]},[sel,opt]);const g=8,x=Math.max(0,Math.floor(c[0]-g)),y=Math.max(0,Math.floor(c[1]-g)),w=Math.min(1200-x,Math.ceil(c[2]+2*g)),h=Math.min(1560-y,Math.ceil(c[3]+2*g+(['h','uhr'].includes(sel)?24:0)));await p.screenshot({path:`teil/${s}.${n}.png`,clip:{x,y,width:w,height:h},omitBackground:true});TE[s+'.'+n]=[x,y,w,h]};
 for(const n of r.L)if(n!='reg')await shot(n,n);if(s=='barber')await shot('b1w','b1','weiss');await p.close()}));
fs.writeFileSync('teile4-masse.js','window.TE='+JSON.stringify(TE)+';window.WO='+JSON.stringify(WO));await b.close()})()
