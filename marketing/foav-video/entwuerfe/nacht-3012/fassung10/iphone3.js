import * as T from '/home/user/Webseite-/marketing/foav-video/node_modules/three/build/three.module.js';
const W=1080,H=1920,PW=1.46,PH=3.01,PT=.168,RA=.042,EC=.24,SB=690,SHO=1434;
const rund=(w,h,r)=>{const s=new T.Shape(),p=Math.PI;s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.absarc(w/2-r,-h/2+r,r,-p/2,0,false);s.lineTo(w/2,h/2-r);s.absarc(w/2-r,h/2-r,r,0,p/2,false);s.lineTo(-w/2+r,h/2);s.absarc(-w/2+r,h/2-r,r,p/2,p,false);s.lineTo(-w/2,-h/2+r);s.absarc(-w/2+r,-h/2+r,r,p,p*1.5,false);const Q=s.getPoints(32),A=Q.filter((v,i)=>{const o=Q[(i+1)%Q.length];return Math.hypot(v.x-o.x,v.y-o.y)>1e-4});return new T.Shape(A)};
const fl=(w,h,r)=>{const g=new T.ShapeGeometry(rund(w,h,r),32),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return g};
const ko=(w,h,r,t,f)=>{const g=new T.ExtrudeGeometry(rund(w-2*f,h-2*f,r-f),{depth:t-2*f,bevelEnabled:true,bevelSize:f,bevelThickness:f,bevelSegments:5,curveSegments:32});g.translate(0,0,-(t-2*f)/2);return g};
const cvs=document.createElement('canvas');cvs.width=W;cvs.height=H;
const gl=new T.WebGLRenderer({canvas:cvs,alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true});gl.setSize(W,H,false);gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;gl.setClearColor(0,0);
const sz=new T.Scene(),FOV=26,D=960/Math.tan(FOV/2*Math.PI/180),cam=new T.PerspectiveCamera(FOV,W/H,D*.1,D*4);cam.position.z=D;
{const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(30,32,16),new T.MeshBasicMaterial({color:'#5b5e68',side:T.BackSide})));const f=(w,h,p,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(1,1,1).multiplyScalar(k),side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);s.add(m)};f(16,5,[0,14,4],9);f(4,18,[-14,6,6],6);f(3,14,[15,4,-3],7);f(10,3,[4,6,-15],7);f(9,3,[-6,-10,10],2);f(9,12,[-10,-2,-13],3);sz.environment=new T.PMREMGenerator(gl).fromScene(s,.02).texture}
const mach=()=>{const g=new T.Group(),cv=new OffscreenCanvas(SB*1.5,SHO*1.5),tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=16;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
 const ti=new T.MeshPhysicalMaterial({color:'#8d8a86',metalness:1,roughness:.3,clearcoat:.25,clearcoatRoughness:.4}),ru=new T.MeshPhysicalMaterial({color:'#23262e',metalness:.75,roughness:.34,clearcoat:.6,clearcoatRoughness:.28});
 const a=(geo,mat,x=0,y=0,z=0,ry=0,par=g)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;par.add(m);return m},z=PT/2,ta=h=>ko(.05,h,.02,.07,.008);
 a(ko(PW,PH,EC,PT,.016),ti);a(ta(.46),ti,PW/2+.006,.42);a(ta(.3),ti,PW/2-.004,-.5);a(ta(.15),ti,-PW/2-.006,.86);a(ta(.27),ti,-PW/2-.006,.54);a(ta(.27),ti,-PW/2-.006,.2);
 const gf=fl(PW-.026,PH-.026,EC-.013);a(gf,new T.MeshPhysicalMaterial({color:'#030304',roughness:.12,clearcoat:1,clearcoatRoughness:.03}),0,0,z+.0008);
 a(fl(PW-2*RA,PH-2*RA,EC-RA),new T.MeshBasicMaterial({map:tex,toneMapped:false}),0,0,z+.003);
 a(new T.ShapeGeometry(rund(.39,.115,.0574),16),new T.MeshBasicMaterial({color:'#020203'}),0,PH/2-RA-.115,z+.005);
 a(gf,new T.MeshStandardMaterial({color:'#fff',metalness:1,roughness:.03,transparent:true,opacity:.055,blending:T.AdditiveBlending,depthWrite:false}),0,0,z+.007);
 a(gf,ru,0,0,-z-.0008,Math.PI);const k=new T.Group();k.position.set(.3,PH/2-.47,-z-.012);g.add(k);a(ko(.7,.72,.19,.036,.012),ru,0,0,0,0,k);
 for(const[x,y]of[[.16,.17],[.16,-.17],[-.15,0]]){const q=new T.Group();q.position.set(x,y,-.03);q.rotation.x=Math.PI/2;k.add(q);const zy=(r,h,yy,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,h,48),m);o.position.y=yy;q.add(o)};zy(.147,.06,0,ti);zy(.118,.004,-.031,new T.MeshPhysicalMaterial({color:'#05060A',metalness:.6,roughness:.08,clearcoat:1}));zy(.05,.004,-.034,new T.MeshPhysicalMaterial({color:'#141C3A',metalness:1,roughness:.12}))}
 a(new T.CircleGeometry(.05,24),new T.MeshStandardMaterial({color:'#F3EBD2'}),-.17,.21,-.022,Math.PI,k);sz.add(g);return{g,cv,tex}};
const vor=[];
// L=[{x,y,h,rx,ry,rz,cv}] -> transparentes Bild 1080x1920; cv = Zeichenfunktion(ctx,w,h)
window.DREI=L=>{L.forEach((o,i)=>{const p=vor[i]||(vor[i]=mach()),q=p.cv.getContext('2d');q.reset();q.imageSmoothingQuality='high';q.scale(1.5,1.5);o.mal(q,SB,SHO);p.tex.needsUpdate=true;const s=o.h/PH;p.g.visible=true;p.g.scale.setScalar(s);p.g.position.set(o.x-540,960-o.y,o.z||0);p.g.rotation.set(o.rx||0,o.ry||0,o.rz||0,'ZYX')});for(let i=L.length;i<vor.length;i++)vor[i].g.visible=false;gl.render(sz,cam);return cvs};
window.DREIP=(x,y,o)=>{const v=new T.Vector3((x/SB-.5)*(PW-2*RA),(.5-y/SHO)*(PH-2*RA),PT/2).multiplyScalar(o.h/PH).applyEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0,'ZYX')).add(new T.Vector3(o.x-540,960-o.y,o.z||0));v.project(cam);return[(v.x+1)*540,(1-v.y)*960]};
