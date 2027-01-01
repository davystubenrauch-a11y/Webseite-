const K=require('./kamera.js'),L=K.schluessel();console.log(L.length);let r=[],o=0;for(let f=0;f<1129;f++){if(K.voll(f)!=o){o=K.voll(f);r.push(f)}}console.log('voll',r.join(' '));
require('fs').writeFileSync(__dirname+'/keys.json',JSON.stringify(L.map(f=>({f,...K.pose(f),w:K.deckel(f)}))));
for(const f of[112,140,172,238,264,300,402,500,548,578,786,862,1126])console.log(f,K.ecken(f).map(e=>e.slice(0,2).map(Math.round).join(',')).join(' '));console.log(L.join(' '))
