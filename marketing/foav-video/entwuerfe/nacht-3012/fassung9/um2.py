def um(n,L,q=None):
    s=open(f'alt6/{n}').read()
    for a,b in L:
        if a not in s: print(n,'FEHLT',a[:80]); continue
        s=s.replace(a,b)
    open(q,'w').write(s)
# 3D-Handy: doppelter Endpunkt im Umriss riss die Kante unten links auf
um('iphone3.js',[(",p*1.5,false);return s};",",p*1.5,false);const Q=s.getPoints(32),A=Q.filter((v,i)=>{const o=Q[(i+1)%Q.length];return Math.hypot(v.x-o.x,v.y-o.y)>1e-4});return new T.Shape(A)};")],'iphone3.js')
# ---- Friseur ----
um('laden2.js',[
 ("'Fertig':'Schneidet'","'Fertig':'Wird geschnitten'"),
 ("{sch:0})}c.restore();leiste(w)}","{sch:0})}c.restore();{const q=cl(v/420),F=[0,1,2].map(k=>Math.round(mix([42,98,255][k]*(1-v/900),[10,12,18][k],q))).join(),l=c.createLinearGradient(0,0,0,172);l.addColorStop(0,`rgba(${F},1)`);l.addColorStop(.76,`rgba(${F},1)`);l.addColorStop(1,`rgba(${F},0)`);c.fillStyle=l;c.fillRect(0,0,w,172)}leiste(w)}"),
 ('ENDE=1334','ENDE=1364'),('ab:1132,ic2:1150,heim:1270','ab:1162,ic2:1180,heim:1300'),
 ("['a5','w4/040.jpg']","['a5','salon-s7.jpg']"),("['a9','w7/060.jpg']","['a9','salon-s1.jpg']"),
 # Handys stehen vor dem Laptop statt flach im Schirm
 ("const u=P(f,T.kipp,T.streif)*1,frei=f>T.kipp+6;","const frei=1;"),
 ("  if(f>=T.hy&&f<T.hoch+24){","  }\n else{\n  if(f>=T.hy&&f<T.hoch+24){"),
 ("y:mix(1960,1200,e)+z*250-r*2300,h:mix(840,1500,z)","y:mix(2300,1050,e)+z*40-r*2300,h:mix(960,1060,z)"),
 ("galerie(f,w,h)}],.5)}\n","galerie(f,w,h)}],.55)}\n"),
 ("karten(f);handy([{x:mix(1320,540,e),y:mix(930,960,e)+z*190+r*900,h:mix(600,1010,z)","karten(f);handy([{x:mix(1500,540,e),y:mix(960,1040,e)+z*26+r*1500,h:mix(860,1040,z)"),
 ("lauf(f,w,h)}],.3)}\n  logo(f,T.ic2,T.heim,0);zusatz('macht aus Fotos Filme.',f,T.ic2+40,T.heim-2,1180,'#0c0d10',84)}\n else{ // das Handy kippt aus dem Laptop heraus\n","lauf(f,w,h)}],.5)}\n  // das Handy kippt nach vorn\n"),
 ("  logo(f,T.ico,T.weiss-14,1);","  logo(f,T.ico,T.weiss-14,1);logo(f,T.ic2,T.heim,0);zusatz('macht aus Fotos Filme.',f,T.ic2+40,T.heim-2,1180,'#0c0d10',84);"),
 ("y:mix(1700,962,e)+k*330+r*720,h:mix(640,690,P(f,T.weiss,T.kipp))*(1+k*.62)","y:mix(2300,1040,e)+k*250+r*900,h:mix(940,1000,P(f,T.weiss,T.kipp))*(1+k*.14)"),
 ("spieler(f,w,h)}],.3)}","spieler(f,w,h)}],.5)}"),
 ("zeiger(mix(820,548,io(q)),mix(1260,945,io(q)),1.25-.2*d)","zeiger(mix(900,628,io(q)),mix(1640,1412,io(q)),1.25-.2*d)"),
 # Abspieler: Umschalter Foto | Film
 ("clip('f2',50+t*.7,240)","clip('f6x',30+t*.75,240)"),("clip('f2',50,240)","clip('f6x',30,240)"),
 (" const k=1-ein(P(f,T.tip,T.tip+12)),"," umschalter(w,h,io(P(f,T.tip,T.tip+16)));if(an){const u=cl(t/330);c.fillStyle='rgba(255,255,255,.35)';rr(50,h-64,w-100,10,5);c.fill();c.fillStyle='#fff';rr(50,h-64,Math.max(10,(w-100)*u),10,5);c.fill()}return;const k=1-ein(P(f,T.tip,T.tip+12)),"),
 ("function spieler(f,w,h){","""function umschalter(w,h,u){const b=520,H_=128,x=w/2-b/2,y=h-262;c.save();c.fillStyle='rgba(14,16,24,.62)';rr(x,y,b,H_,64);c.fill();c.lineWidth=2;c.strokeStyle='rgba(255,255,255,.22)';c.stroke();c.fillStyle='#fff';rr(x+10+u*(b/2-6),y+10,b/2-14,H_-20,54);c.fill();const m=(a,q)=>`rgb(${[0,1,2].map(i=>Math.round(mix(255,[12,13,16][i],a?q:1-q)))})`;wort('Foto',x+b/4+2,y+84,60,{sch:0,col:m(0,u)});wort('Film',x+b*.75-2,y+84,60,{sch:0,col:m(1,u)});c.restore()}
// Oberflaeche wie in der App: Name, Zeichen rechts, ein Balken je Foto
function reel(f,w,h,i,u){c.fillStyle='rgba(0,0,0,0)';let g=c.createLinearGradient(0,h*.68,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');c.fillStyle=g;c.fillRect(0,h*.68,w,h*.32);
 for(let k=0;k<4;k++){const q=(w-100-36)/4,x=50+k*(q+12);c.fillStyle='rgba(255,255,255,.38)';rr(x,h-58,q,9,5);c.fill();const v=k<i?1:k==i?u:0;if(v>0){c.fillStyle='#fff';rr(x,h-58,Math.max(9,q*v),9,5);c.fill()}}
 c.fillStyle='#fff';kreis(88,h-158,38);c.fill();c.fillStyle='#1650ff';kreis(88,h-158,31);c.fill();wort('S',88,h-144,42,{sch:0});wort('dein.salon',146,h-141,54,{mitte:0,sch:.3});
 for(let k=0;k<3;k++){c.save();c.translate(w-78,h-470+k*116);c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=22;c.strokeStyle='#fff';c.lineWidth=7;c.lineJoin=c.lineCap='round';c.beginPath();if(k==0){const p=1+.35*(fed(f,T.nah+40,18)-fed(f,T.nah+50,18));c.scale(1.25*p,1.25*p);c.moveTo(0,24);c.bezierCurveTo(-46,-8,-24,-40,0,-14);c.bezierCurveTo(24,-40,46,-8,0,24);if(f>T.nah+42){c.fillStyle=c.strokeStyle='#ff2f55';c.fill()}}else if(k==1){c.scale(1.2,1.2);c.arc(0,-4,24,.8,Math.PI*2.25);c.lineTo(22,24);c.closePath()}else{c.scale(1.2,1.2);c.moveTo(-26,-22);c.lineTo(28,-26);c.lineTo(4,28);c.lineTo(-4,2);c.closePath()}c.stroke();c.restore()}}
function spieler(f,w,h){"""),
 ("[['f3',240,1],['f5',240,1],['f6',240,1],['f2',240,1]]","[['f6x',240,1],['f3x',240,1],['f4x',240,1],['f2x',240,1]]"),
 ("let g=c.createLinearGradient(0,0,0,h*.5);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h*.5);leiste(w);wort('Dein Film',w/2,236,72,{sch:.4});wort(dauer(f),w/2,384,158,{sch:.4})}","leiste(w);reel(f,w,h,Math.min(3,i),P(t-i*d,0,d))}"),
 ("[['w2',240,1,'Foto 1'],['w3',240,1,'Foto 2'],['w5',240,1,'Foto 3'],['w1',240,1,'Foto 4'],['w6',240,1,'Foto 5']]","[['w6x',240,1,'Foto 1'],['w3x',240,1,'Foto 2'],['w4x',240,1,'Foto 3'],['w2x',240,1,'Foto 4']]"),
 ("H_=170+5*(hb+16)+118","H_=170+4*(hb+16)+118"),
 ("[['Foto 1','w2',240,152,800,1026],['Foto 2','w4',240,930,770,1044],['Foto 3','w1',240,160,1100,1062],['Foto 4','w5',240,922,1080,1080]]","[['Foto 1','w6x',240,146,800,946],['Foto 2','w3x',240,934,770,984],['Foto 3','w4x',240,146,1130,1036],['Foto 4','w2x',240,934,1100,1092]]"),
 ("w:236*cl(e,.1,1.1),h:250*cl(e,.1,1.1)","w:248*cl(e,.1,1.1),h:264*cl(e,.1,1.1)"),
 ("wort(t,0,v.h/2-22,33,{col:'#0c0d10',sch:0})","wort(t,0,v.h/2-20,42,{col:'#0c0d10',sch:0});const ak=cl(3-Math.abs((f-T.dreh)/58-i-.5)*6)*(i==Math.min(3,Math.floor((f-T.dreh)/58))?1:0);if(ak>0){c.strokeStyle=`rgba(22,80,255,${ak})`;c.lineWidth=10;rr(-v.w/2+5,-v.h/2+5,v.w-10,v.h-10,26);c.stroke()}"),
 ("i=Math.floor(t/d),z=(j,dx)","i=Math.min(3,Math.floor(t/d)),z=(j,dx)"),
 # 30.12. Friseur -> Konditorei
 ("const vorab=[['lap','laptop18.jpg'],","const vorab=[['lap','laptop18.jpg'],['a1','g1.jpg'],['a3','g2.jpg'],['a2','g3.jpg'],['a5','g4.jpg'],['a6','g5.jpg'],['a4','g6.jpg'],['a7','g7.jpg'],['b1','g8.jpg'],['a8','g9.jpg'],['a9','g10.jpg'],['b2','g11.jpg'],['b3','g12.jpg']];const alt_=["),
 ("['f6x',240,1],['f3x',240,1],['f4x',240,1],['f2x',240,1]","['k1x',240,1.5],['k2x',240,1.5],['k3x',240,1.5],['k4x',240,1.5]"),
 ("clip('f6x',30+t*.75,240)","clip('k1x',2+t*1.15,240)"),("clip('f6x',30,240)","clip('k1x',2,240)"),
 ("clip(o,20+pendel(1+Math.max(0,t-j*d)*v,n-24),n)","clip(o,pendel(2+Math.max(0,t-j*d)*v,n-4),n)"),
 ("['w6x',240,1,'Foto 1'],['w3x',240,1,'Foto 2'],['w4x',240,1,'Foto 3'],['w2x',240,1,'Foto 4']","['k1wx',240,1,'Foto 1'],['k2wx',240,1,'Foto 2'],['k3wx',240,1,'Foto 3'],['k4wx',240,1,'Foto 4']"),
 ("['Foto 1','w6x'","['Foto 1','k1x'"),("['Foto 2','w3x'","['Foto 2','k2x'"),("['Foto 3','w4x'","['Foto 3','k3x'"),("['Foto 4','w2x'","['Foto 4','k4x'"),
 ("clip(o,pendel(1+(f-a)*.9,n-2),n)","clip(o,[150,190,150,200][i],n)"),("clip(o,pendel(1+(f-a)*q+i*9,n-2),n)","clip(o,pendel([4,190,40,60][i]+Math.max(0,f-T.flug+60)*q,n-2),n)"),
 ("'Dein Salon'","'Deine Konditorei'"),("wort('S',88","wort('K',88"),("'dein.salon'","'deine.torten'"),
],'laden2/regie.js')
# ---- Rendering ----
um('regler2.js',[
 ("r=ein(P(f,T.logo-12,T.logo+6)),L=[...'Ein Foto']","r=ein(P(f,T.logo-24,T.logo-7)),L=[...'Ein Foto']"),
 ("satz(['Egal, was'],f,a,CY+0,168,T.neu-14,","satz(['Egal, was'],f,a,CY+0,168,T.neu-22,"),
 ("satz(['du planst.'],f,a+38,CY+0,168,T.neu-14,","satz(['du planst.'],f,a+38,CY+0,168,T.neu-22,"),
 ("const s=mix(.8,1,cl(p,0,1.12));","const s=mix(.8,1,cl(p,0,1.12))*Math.max(.001,fed(f,T.neu-4,26));"),
 ("c.globalAlpha=P(f,a-4,a+8);bad(PX,PY,PW_,PH_);","c.globalAlpha=P(f,a-4,a+8);{const Z=mix(1,ZO,ein(P(f,T.tel-30,T.tel-4)));c.translate(540,CY);c.scale(Z,Z);c.translate(-540,-CY)}bad(PX,PY,PW_,PH_);"),
 ("function s8(f){","const ZO=2.24;function s8(f){"),
 ("'Warm, mit viel Holz'","'Hell, Sofa, Teppich'"),("marke(f,T.logo,CY,170,f>T.foto?'#fff':INK,0,{raus:T.mon-2})","marke(f,T.logo,CY,170,INK,0,{raus:T.mon-2});if(f>T.foto-10){c.save();kreis(540,CY,Math.max(1,p*1100));c.clip();marke(f,T.logo,CY,170,'#fff',0,{raus:T.mon-2});c.restore()}"),("h=mix(PH_+90,900,z)","h=mix(PH_+90,660,z)"),
 ("c.save();c.globalAlpha=P(f,T.quer-4,T.quer+12);verlauf(f);c.restore();","{const u=aus(P(f,T.quer-4,T.quer+22));c.save();kreis(570,CY,Math.max(1,u*1250));c.clip();verlauf(f);c.restore();if(u<1){c.save();c.strokeStyle=`rgba(255,255,255,${.9*(1-u)})`;c.lineWidth=26*(1-u);kreis(570,CY,Math.max(1,u*1250));c.stroke();c.restore()}}"),
 ("const t='Bauen',n=Math.floor(cl((f-T.bau)/6,0,5)),s=290","const t='Bauen.',n=Math.floor(cl((f-T.bau)/5.2,0,6)),s=262"),
 ("wort('9:41',a/2,300,190,{sch:.25});wort('Leere Wohnung',a/2,370,46,{sch:.3});c.fillStyle='rgba(255,255,255,.8)';rr(a/2-90,b-26,180,9,5);c.fill()",
  "c.strokeStyle='rgba(255,255,255,.42)';c.lineWidth=3;c.beginPath();for(const q of[1,2]){c.moveTo(a*q/3,150);c.lineTo(a*q/3,b);c.moveTo(0,150+(b-150)*q/3.4);c.lineTo(a,150+(b-150)*q/3.4)}c.stroke();const S_=mix(1.35,1,fed(o,70,22)),zz=112*S_,fx=a/2,fy=540;c.save();c.globalAlpha=P(o,70,78);c.strokeStyle='#fff';c.lineWidth=7;c.strokeRect(fx-zz,fy-zz,zz*2,zz*2);c.restore();const bl=P(o,104,108)*(1-P(o,110,128));if(bl>0){c.fillStyle=`rgba(255,255,255,${bl*.92})`;c.fillRect(0,0,a,b)}"),
 ("P(t,95,150)","P(t,14,34)"),("t=Math.max(1,(f-T.quer-22)*3.1)","t=Math.max(1,(f-T.quer-50)*3.7)"),
 ("c.fillStyle='rgba(0,20,12,.18)';c.fillRect(540-w/2,y-h/2,w,h);","c.fillStyle='rgba(0,20,12,.06)';c.fillRect(540-w/2,y-h/2,w,h);"),
 ("c.fillStyle='#b9bdbb';rr(540-95,y+h/2-20,190,230,16);c.fill();rr(540-210,y+h/2+180,420,34,17);c.fill();c.fillStyle='#0a0c0b';rr(540-w/2,y-h/2,w,h,44);c.fill();",
  "{const mg=c.createLinearGradient(445,0,635,0);[[0,'#8e9391'],[.12,'#e9ecea'],[.5,'#c3c8c5'],[.88,'#eef1ef'],[1,'#8a8f8d']].forEach(([a,b])=>mg.addColorStop(a,b));c.fillStyle=mg;rr(445,y+h/2-20,190,214,6);c.fill();const fg=c.createLinearGradient(0,y+h/2+180,0,y+h/2+214);fg.addColorStop(0,'#f1f4f2');fg.addColorStop(.5,'#c9cecb');fg.addColorStop(1,'#7f8582');c.fillStyle=fg;rr(320,y+h/2+184,440,22,8);c.fill();c.fillStyle='#c9cecb';rr(540-w/2-4,y-h/2-4,w+8,h+8,48);c.fill()}c.fillStyle='#0a0c0b';rr(540-w/2,y-h/2,w,h,44);c.fill();"),
 ("c.fillStyle='rgba(0,16,10,.16)';c.fillRect(PX,PY,PW_,PH_);c.restore();marke","c.fillStyle='rgba(0,16,10,.16)';c.fillRect(PX,PY,PW_,PH_);{const g=c.createLinearGradient(0,CY-420,0,CY+520);g.addColorStop(0,'rgba(0,14,9,0)');g.addColorStop(.35,'rgba(0,14,9,.44)');g.addColorStop(.75,'rgba(0,14,9,.5)');g.addColorStop(1,'rgba(0,14,9,0)');c.globalAlpha=P(f,T.himmel+14,T.himmel+40);c.fillStyle=g;c.fillRect(PX,CY-420,PW_,940);c.globalAlpha=1}c.restore();marke"),
],'regler2/regie.js')
# ---- Website ----
um('such3.js',[
 ("mix(Math.PI*2,0,e)","mix(Math.PI*1.5,0,e)"),
 ("wort('Und du?',540-m*430,1020,250","wort('Und jetzt?',540-m*430,1010,205"),("'Sucht…'","'Suche…'"),
 ("clip('s1',","clip('s1x',"),
 ("['Los'].forEach(t=>wort(t,0,28,82,","['Suchen'].forEach(t=>wort(t,0,28,82,"),
 ("c.filter=`blur(${mix(60,9,v)}px)`;fuell(im,-60,-60","const bw=mix(60,0,v);if(bw>.5)c.filter=`blur(${bw}px)`;fuell(im,-60,-60"),("b=mix(9,70,z)","b=mix(.1,70,z)"),
 ("[['blume','Wildwuchs'],['torte','Drei Etagen'],['holz','Spanwerk'],['ton','Tonspur'],[null,'Dein Betrieb']]","[['blume','Sträuße'],['torte','Torten','w-torte.jpg',.5,.42,1.15],['holz','Möbel','w-holz.jpg',.5,.7,1.5],['ton','Keramik','w-ton.jpg',.5,.6,1.1],[null,'Dein Betrieb']]"),
 ("LA.forEach(([t,al])=>{if(al>0){font(50);const b=c.measureText(t).width+75;ordner(540-b/2,352,t,al,1.2)}})","LA.forEach(([t,al])=>{if(al<=0)return;const o=KA.find(k=>k[1]==t),im=o[2]&&B('mat/'+o[2]),s=84;font(s);const b=c.measureText(t).width,ic=im?76:0,g=b+(im?ic+18:0);c.save();c.globalAlpha*=al;if(im)karte(540-g/2,238,ic,ic,20,()=>fuell(im,540-g/2,238,ic,ic,{fx:o[3],fy:o[4],z:o[5]}),{sch:.18,bl:20});wort(t,540-g/2+(im?ic+18:0),305,s,{mitte:0,sch:0,col:TI});c.restore()})"),
],'such3/regie.js')

# ---- Hotel ----
um('feed2.js',[
 ("zeile(['Du','machst'],f,[T.blob","zeile(['Du','hast'],f,[T.blob"),("zeile(['es','schön.'],f,[T.was+2,T.was+11],540,1006,160","zeile(['was','Schönes:'],f,[T.was+2,T.was+11],540,1000,126"),
 ("zeile(['reicht.'],f,[T.film+4],540,1020,230","zeile(['für','alles.'],f,[T.film+4,T.film+11],540,1020,205"),
 ("'Startseite','Newsletter','Buchung','Fernseher','Beitrag','Einladung'","'Schaufenster','Newsletter','Messe','Fernseher','Anzeige','Rezeption'"),
 ("['Story',T.l2,'p4',240],['Website',T.l3,'p3',240],['Lobby',T.l4,'p7',240]","['Story',T.l2,'p5',240],['Website',T.l3,'p5',240],['Lobby',T.l4,'p5',240]"),
 ("clip(o,pendel(20+(f-a)*1.4,n-2),n)","clip(o,pendel(20+(f-T.liste),n-2),n)"),("fy:i==3?.82:.5","fy:i>1?.74:.5"),("'Guten Morgen'","'Guten Abend'"),
 ("w=mix(1080,360,k),h=mix(1920,220,k);c.save();c.globalAlpha=P(f,T.tagn-10,T.tagn+2)","gr=io(P(f,T.tagn-10,T.tagn+16)),w=mix(mix(240,1080,gr),360,k),h=mix(mix(120,1920,gr),220,k);c.save();c.globalAlpha=P(f,T.tagn-10,T.tagn-6)"),
 ("so(P(f,T.tagn+50,T.rolle+44),0)",""),
 ("zeile(['Und','du','machst']","zeile(['Und','du','kannst']"),("'Licht an','Lachen'","'Licht machen','Pause machen'"),("e=P(f,T.rolle+4,T.rolle+16)","e=P(f,T.rolle+13,T.rolle+22)"),
 ("mix(p[0],800,r)","mix(p[0],540,r)"),("mix(p[1],945,r)","mix(p[1],690,r)"),
 ("zeile(['Dein'],f,[T.aus-2],330,1010,210","zeile(['Dein','Film'],f,[T.aus+10,T.aus+17],540,1080,205"),("c.translate(712,935)","c.translate(540,690)"),("karte(-120*s,-120*s,240*s,240*s,46,()=>fuell(IMG[k],-120*s,-120*s,240*s,240*s)","karte(-190*s,-190*s,380*s,380*s,64,()=>fuell(IMG[k],-190*s,-190*s,380*s,380*s)"),("540,1250,170,{col:INK});c.restore()","540,1275,170,{col:INK});c.restore()"),
 ("fuell(IMG.tag,0,0,W,H);","fuell(clip('p1',pendel(20+(f-T.tagn)*.9,238),240),0,0,W,H);"),
 ("fuell(IMG.nac,0,0,W,H);","fuell(clip('na',pendel(20+(f-T.tagn)*.9,238),240),0,0,W,H);"),
 ("${.12+n*.12}","${.26-n*.06}"),
 ("so(P(f,T.tagn-30,T.tagn+72),1);",""),
 # 30.12. echte Hotel-Website statt Bild mit Leiste
 ("const vorab=[","const vorab=[['web','hotelweb.png'],"),("const y=mix(2500,1290,e)-","const y=mix(2500,i==2?1335:1290,e)-"),
 ("w=i==2?860:i==3?900:600,h=i==2?640:i==3?700:860","w=i==2?960:i==3?900:600,h=i==2?880:i==3?700:860"),
 ("fuell(clip(o,pendel(20+(f-T.liste),n-2),n),540-w/2,y-h/2+kopf,w,h-kopf,{fy:i>1?.74:.5,z:1.04+.05*P(f,a,b)});","if(i==2){const k=w/1200,v=weg(f,[[a+22,0],[a+34,800],[a+38,840],[a+51,1690]],io)*k,Y=y-h/2+kopf-v;c.save();c.beginPath();c.rect(540-w/2,y-h/2+kopf,w,h-kopf);c.clip();fuell(clip(o,pendel(20+(f-T.liste)*3,n-2),n),540-w/2,Y,w,860*k,{fy:.74,z:1.04});c.drawImage(IMG.web,540-w/2,Y,w,IMG.web.height*k);c.restore()}else fuell(clip(o,pendel(20+(f-T.liste),n-2),n),540-w/2,y-h/2+kopf,w,h-kopf,{fy:i>1?.74:.5,z:1.04+.05*P(f,a,b)});"),
 ("wort('Dein Hotel',540,y+90,140,{sch:.5})}\n   if(i==3)","}\n   if(i==3)"),
],'feed2/regie.js')
um('zeig2.js',[ ("fenster('Tanz'","fenster('Tänzer'"),("fenster('Funken'","fenster('Schweißer'"),("fenster('Wellen'","fenster('Surfer'"),("gw('Musik',f,L.gae+1,1330,330","gw('Musiker',f,L.gae+1,1340,passt('Musiker',940)"),
 ("wort('Tempo',0,120,350","wort('Laute',0,120,390"),("'Ruhe'","'Leise'"),("fenster('Details'","fenster('Goldschmiede'"),("z=>fuell(clip('t5',120+(f-L.det)*1.5,240),0,0,W,H,{z:z*1.1}),1)","z=>{fuell(clip('t5',120+(f-L.det)*1.5,240),0,0,W,H,{z:z*1.1});c.globalCompositeOperation='source-atop';c.globalAlpha=.62*(1-P(f,L.han-30,L.han-14));c.fillStyle='#fff';c.fillRect(0,0,W,H);c.globalAlpha=1},1)"),("'Handwerk'","'Handwerker'"),("gw('Mut',f,L.ofe+1,1330,440","gw('Mutige',f,L.ofe+1,1340,passt('Mutige',930)"),("gw('Können',f,L.kun+1,1360,passt('Können',930)","gw('Maler',f,L.kun+1,1360,330"),
 ("YM+260,INK,70)","YM+260,INK,76)"),("clip('t8',","clip('t8hx',"),("clip('t4',","clip('t4x',"),("clip('t5',","clip('t5x',"),
 ("clip('t6i',125+(f-L.han)*1.4,240)","clip('t9x',10+(f-L.han)*2,240)"),("gw('Handwerker',f,L.han+1,1360,passt('Handwerker',960)","gw('Töpfer',f,L.han+1,1360,passt('Töpfer',860)"),
],'zeig2/regie.js')
# ---- Zeit: Haltephasen straffen, Wichtiges laenger ----
import re,math
def zeit(n,base,R):
    p=f'{n}/regie.js';s=open(p).read();E0=int(re.search(r'ENDE=(\d+)',s).group(1))
    w=lambda x:(lambda t:t*t*(3-2*t))(max(0,min(1,x)))
    v=lambda f:base*math.prod(1+(k-1)*w((f-a)/14+.5)*(1-w((f-b)/14+.5)) for a,b,k in R)
    t=[0]
    for f in range(E0): t.append(t[-1]+1/v(f+.5))
    N=round(t[-1]);t=[x*N/t[-1] for x in t]
    s=s.replace(f'ENDE={E0}',f'ENDE={N},E0={E0}',1);a,b=s.split('\n',1);b=b.replace('ENDE','E0').replace('function szene(f){','function szene0(f){')
    b+='\nconst ZT='+str([round(x,3) for x in t]).replace(' ','')+';\nfunction szene(g){const x=((g%ENDE)+ENDE)%ENDE;let a=0,b=E0;while(b-a>1){const m=a+b>>1;ZT[m]<=x?a=m:b=m}szene0(a+(x-ZT[a])/(ZT[b]-ZT[a]))}\n'
    open(p,'w').write(a+'\n'+b);print(n,E0,'->',N)
zeit('regler2',1.08,[(70,146,1.45),(214,282,1.3),(540,626,1.35),(318,418,1.7),(676,752,1.7),(872,944,1.5),(1500,1548,1.3),(1596,1690,1.35),(1752,1800,1.5)])
zeit('such3',1.0,[(8,112,2.8),(116,200,2.1),(604,640,.75),(656,688,.75),(700,732,.75),(744,782,.75),(800,842,.85)])
zeit('laden2',1.0,[(4,92,1.7),(118,150,1.4),(420,600,1.2)])
zeit('feed2',1.0,[(12,48,1.8),(534,588,1.8),(792,820,1.6),(1142,1175,.22),(1556,1584,1.6),(1868,1930,1.8)])
um('nachts.js',[("'Café heute offen'","'Café morgen offen'"),("mix(540,760,u)","mix(540,592,u)"),("'Fr.','19 Uhr'","'Sa.','9 Uhr'"),("'Klar, Fr. 19 Uhr'","'Klar, Sa. 9 Uhr'"),("'Freitag,','19 Uhr'","'Samstag,','9 Uhr'"),("s*.68,{mitte","s*.8,{mitte"),("'🕯️','🍽️','🥂'","'☕','🥐','🍓'"),("v.w/2-60,-v.h/2+590,86,{col:TI,mitte:2,","0,-v.h/2+590,86,{col:TI,")],'nachts/regie.js')

# ---- Fassung 9: staerkere Einstiege, Aufloesung erst spaeter ----
def nach(p,R):
    s=open(p).read()
    for a,b in R:
        if s.count(a)<1: print('FEHLT',p,a[:60])
        s=s.replace(a,b)
    open(p,'w').write(s)
nach('such3/regie.js',[("const x=((g%ENDE)+ENDE)%ENDE;","const x=(((g+VOR)%ENDE)+ENDE)%ENDE;"),("function szene(g){","const VOR=ZT.findIndex((_,i)=>i>=96)&&Math.round(ZT[96]);\nfunction szene(g){")])
nach('zeig2/regie.js',[("gw('wir',f,L.wir-7,YM,380,INK)}\n else if(f<L.nur)","gw('du bist',f,L.wir-7,YM,290,INK)}\n else if(f<L.nur)"),
 ("wort('wir',540,YM+100,mix(380,250,e)","wort('du bist',540,YM+100,mix(290,220,e)"),("gw('bauen',f,L.bau+5,YM+110,340,HEL)","gw('gut.',f,L.bau+5,YM+120,430,HEL)"),
 ("gw('nicht',f,L.nur,YM,310,INK)","gw('aber',f,L.nur,YM,310,INK)"),("gw('nur',f,L.nur+9,YM+165,310,INK)","gw('noch',f,L.nur+9,YM+165,310,INK)"),
 ("r=ein(P(f,L.wir2-9,L.wir2)),s=passt('Websites',970);wort('nicht nur'","r=io(P(f,L.wir2-22,L.wir2-1)),s=passt('unsichtbar.',970);wort('aber noch'"),("mix(300,150,e),{col:HEL,sch:0});c.save();c.translate(540,YM+60);c.scale(1+r*.4,1+r*.4)","mix(200,150,e),{col:HEL,sch:0,al:1-r*.6});c.save();c.translate(540,YM+60);c.scale(1-r*.06,1-r*.06)"),
 ("[...'Websites']","[...'unsichtbar.']"),("bl:r*20}","bl:r*34}"),("L.web+2+i*2.2","L.web+2+i*1.4"),("L.web+7+i*2.2","L.web+7+i*1.4"),("st=io(P(f,L.web+30,L.web+44));if(st>0)","st=0;if(st>0)")])
nach('feed2/regie.js',[("lichtwort('DU',f,T.du-9,T.blob-10,1130,730)","lichtwort('KEINER',f,T.du-21,T.blob-10,1050,passt('KEINER',1000))"),
 ("zeile(['Du','hast'],f,[T.blob,T.blob+9]","zeile(['bucht,','was'],f,[T.blob,T.blob+9]"),("zeile(['was','Schönes:'],f,[T.was+2,T.was+11],540,1000,126","zeile(['er','nicht','sieht.'],f,[T.was+2,T.was+8,T.was+15],540,1000,118")])
nach('laden2/regie.js',[("function frage(f){c.save();c.translate(540,372);const s=84,z=['Aus deinen Fotos','wird ein Film.'];","""function frage(f){const S=[[-99,['Achte auf','den Cupcake.']],[T.kipp+4,['Aus deinen Fotos','wird ein Film.']],[T.ic2+30,['Und dein','Foto?']],[E0-34,['Achte auf','den Cupcake.']]];let i=S.length-1;while(f<S[i][0])i--;const nx=S[i+1]?S[i+1][0]:1e9,auf_=i?fed(f,S[i][0],26):1,zu=ein(P(f,nx-9,nx)),sy=Math.max(.001,auf_*(1-zu));if(sy<.02)return;
 c.save();c.translate(540,372);c.scale(mix(.94,1,Math.min(1,sy)),sy);const s=84,z=S[i][1];"""),
 ("c.beginPath();c.rect(-b[1]/2+4,-30,b[1]-8,40)","const bm=Math.min(b[0],b[1]);c.beginPath();c.rect(-bm/2+4,-30,bm-8,40)")])
zeit('nachts',1.0,[(62,104,1.6),(262,316,1.3),(370,446,1.25),(1160,1214,1.3)])
zeit('zeig2',1.0,[(140,156,.45)])
nach('nachts/regie.js',[("[T.wenn-.01,[11,12,14]],[T.wenn,[248,248,248]]","[T.wenn-9,[11,12,14]],[T.wenn+3,[248,248,248]]")])
