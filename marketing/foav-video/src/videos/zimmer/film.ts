import * as THREE from 'three';
import {EASE} from '../../tokens/foav-motion-tokens';
import {FOTO, R, Zimmer, type Bilder} from './szene';
import {Satz} from './schrift';
import {T, TEXTE, feder, kamera, karten, kl, lauf, mix} from './plan';

const B = 1080, H = 1920;
/** Bild des Clips zur Filmzeit: der Raum richtet sich während der Kamera-Ruhe ein, danach steht das letzte Bild. */
export const clipBild = (f: number) => Math.round(mix(3, 355, kl((f - T.drin + 4) / (T.voll - T.drin - 6))));
const ENDE = 355, REIN = 96;
/** ab diesem Clip-Bild steht das Möbel und bekommt echte Tiefe: Sofa, Tisch, Sessel, Sideboard */
export const pfad = (n: number) => `studio/zimmer/${String(n).padStart(3, '0')}.jpg`;
export const bilderFuer = (f: number) => [...new Set([pfad(ENDE), pfad(REIN), ...(f > T.drin - 8 && f < T.voll + 2 ? [pfad(clipBild(f))] : [])])];
const FL = 'photos/zimmer/';
export const FEST = [FL + 'wand.jpg', FL + 'boden.jpg', FL + 'decke.jpg', FL + 'links.jpg', FL + 'rechts.jpg', FL + 'maske-a.png', FL + 'maske-b.png', 'photos/wohnung-vorher.png', FL + 'leer.jpg'];

const QUAD_V = 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}';
const rund = (b: number, h: number, r: number) => { const s = new THREE.Shape(); const x = -b / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + b - r, y); s.quadraticCurveTo(x + b, y, x + b, y + r); s.lineTo(x + b, y + h - r); s.quadraticCurveTo(x + b, y + h, x + b - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return new THREE.ShapeGeometry(s, 8); };

/** Eine Karte: vorn ein Raum, hinten (nur bei der großen) derselbe Raum leer. Dreht sich um die Mitte des Fotos. */
class Karte {
  welt = new THREE.Group(); dreh = new THREE.Group(); vorn: Zimmer; hinten?: Zimmer; rahmen: THREE.Mesh[] = []; schatten: THREE.Mesh;
  constructor(b: Bilder, doppelt: boolean) {
    const mx = (FOTO.x0 + FOTO.x1) / 2, my = (FOTO.y0 + FOTO.y1) / 2; const bb = FOTO.x1 - FOTO.x0, hh = FOTO.y1 - FOTO.y0;
    this.vorn = new Zimmer(b); this.vorn.gruppe.position.set(-mx, -my, -FOTO.z + 0.006); this.dreh.add(this.vorn.gruppe);
    if (doppelt) { this.hinten = new Zimmer(b); const g = new THREE.Group(); g.rotation.y = Math.PI; this.hinten.gruppe.position.set(-mx, -my, -FOTO.z + 0.006); g.add(this.hinten.gruppe); this.dreh.add(g); }
    const papier = new THREE.Mesh(rund(bb + 0.16, hh + 0.16, 0.07), new THREE.MeshBasicMaterial({color: 0xf6f5f3, side: THREE.DoubleSide, transparent: true})); this.rahmen.push(papier); this.dreh.add(papier);
    this.schatten = new THREE.Mesh(new THREE.PlaneGeometry(bb * 1.9, hh * 1.75), new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {a: {value: 0.3}}, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 u; uniform float a; void main(){ vec2 p=abs(u-.5)*2.; vec2 d=smoothstep(vec2(.98,.98),vec2(.3,.34),p); gl_FragColor=vec4(.02,.02,.03,a*d.x*d.y); }'}));
    this.schatten.renderOrder = -5; this.welt.add(this.schatten); this.welt.add(this.dreh);
  }
}

export class Film {
  private r: THREE.WebGLRenderer; private szene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(60, B / H, 0.05, 80);
  private hud = new THREE.Scene(); private hudCam = new THREE.OrthographicCamera(-B / 2, B / 2, H / 2, -H / 2, -10, 10);
  private ziel: THREE.WebGLRenderTarget; private summe: THREE.WebGLRenderTarget;
  private gross: Karte; private klein: Karte; private saetze: Satz[]; private boden: THREE.Mesh; private grund: THREE.ShaderMaterial; private grundS = new THREE.Scene();
  private quad = new THREE.Scene(); private quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private addiere: THREE.ShaderMaterial; private zeige: THREE.ShaderMaterial; private qm: THREE.Mesh;
  constructor(canvas: HTMLCanvasElement, readonly tex: (p: string) => THREE.Texture) {
    this.r = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true}); this.r.setSize(B, H, false); this.r.autoClear = false; this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.toneMapping = THREE.NoToneMapping;
    const o = {type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter}; this.ziel = new THREE.WebGLRenderTarget(B, H, {...o, depthBuffer: true}); this.summe = new THREE.WebGLRenderTarget(B, H, {...o, type: THREE.FloatType, depthBuffer: false});
    const t = (n: string) => tex(FL + n); const b: Bilder = {wand: t('wand.jpg'), boden: t('boden.jpg'), decke: t('decke.jpg'), links: t('links.jpg'), rechts: t('rechts.jpg'), ma: t('maske-a.png'), mb: t('maske-b.png'), foto: tex('photos/wohnung-vorher.png')};
    this.gross = new Karte(b, true); this.klein = new Karte(b, false); this.szene.add(this.klein.welt, this.gross.welt);
    // Standfläche: Licht um den Raum, Schatten darunter
    this.boden = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {a: {value: 0}, licht: {value: 0}}, vertexShader: 'varying vec3 p; void main(){p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 p; uniform float a,licht; void main(){ vec2 q=vec2(max(abs(p.x)-1.9,0.),max(abs(p.y)-2.2,0.)); float d=length(q); float s=exp(-d*2.1); float w=max(-p.y-2.15,0.); float vorn=step(2.15,-p.y)*exp(-w*.62)*smoothstep(2.2+w*.55,.6,abs(p.x));vec3 c=mix(vec3(0.),mix(vec3(.42,.44,.48),vec3(.80,.55,.30),licht)*vorn*.55,.9); float al=s*.62; gl_FragColor=vec4(c*(1.-al),max(al,vorn*.4)*a); }'}));
    this.boden.rotation.x = -Math.PI / 2; this.boden.position.set(0, R.Y0 - 0.1, -(R.Z1 + R.D) / 2); this.boden.renderOrder = -6; this.szene.add(this.boden);
    this.saetze = TEXTE.map(([s, x, y, g, an, aus]) => new Satz(s, x, y, g, an, aus)); this.saetze.forEach((s) => this.hud.add(s.gruppe));
    this.grund = new THREE.ShaderMaterial({depthTest: false, depthWrite: false, uniforms: {hell: {value: 1}, warm: {value: 0}, kreis: {value: 0}}, vertexShader: QUAD_V, fragmentShader: `varying vec2 u; uniform float hell,warm,kreis; void main(){ vec2 p=(u-vec2(.5,.52))*vec2(1.,1.777); float d=length(p);
      vec3 h=mix(vec3(.955),vec3(.80,.805,.82),smoothstep(.1,1.15,d)); vec3 k=mix(vec3(.034,.037,.046),vec3(.0035,.004,.006),smoothstep(.0,.95,d)); k+=warm*vec3(.045,.024,.009)*exp(-d*d*3.); gl_FragColor=vec4(mix(k,h,hell),1.); }`});
    this.grundS.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.grund));
    this.addiere = new THREE.ShaderMaterial({depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: {t: {value: this.ziel.texture}, w: {value: 1}}, vertexShader: QUAD_V, fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform float w; void main(){ gl_FragColor=vec4(texture2D(t,u).rgb*w,1.); }'});
    this.zeige = new THREE.ShaderMaterial({depthTest: false, depthWrite: false, uniforms: {t: {value: this.summe.texture}, zeit: {value: 0}, vig: {value: 0}}, vertexShader: QUAD_V, fragmentShader: `varying vec2 u; uniform sampler2D t; uniform float zeit,vig;
      float z(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+zeit*3.17)*43758.5453); }
      void main(){ vec3 c=texture2D(t,u).rgb; vec3 g=vec3(0.); for(int i=0;i<12;i++){ float a=float(i)*2.399; float r=.006+.0035*float(i); vec3 s=texture2D(t,u+vec2(cos(a),sin(a)*.5625)*r).rgb; g+=max(s-.82,0.); } c+=g/12.*.35;
        float d=length((u-.5)*vec2(1.,1.15)); c*=1.-vig*smoothstep(.35,.85,d); c=pow(clamp(c,0.,1.),vec3(1./2.2)); c+=(z(gl_FragCoord.xy)-.5)*.018; gl_FragColor=vec4(c,1.); }`});
    this.qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.addiere); this.quad.add(this.qm);
  }
  private stelle(f: number) {
    const kk = karten(f); const [ex, ey, ez, tx, ty, tz, fl, roll] = kamera(f);
    const tief = f < T.flach ? lauf(f, T.tief, T.tief + 78, EASE.inOut) : 1 - lauf(f, T.flach, T.flach + 40, EASE.inOut);
    const heb = 0; const innen = f > T.drin - 40 && f < T.raus + 40;
    // Decke fährt ab, sobald der Raum steht, und kommt kurz vor dem Hineinfliegen zurück
    const auf = lauf(f, T.tief + 62, T.tief + 104, EASE.inOut) * (1 - lauf(f, T.rein + 14, T.drin - 8, EASE.inOut)) + lauf(f, T.raus + 12, T.raus + 60, EASE.inOut) * (1 - lauf(f, T.flach - 22, T.flach + 12, EASE.inOut));
    void heb;
    const eingerichtet = f >= T.drin - 4; const cl = this.tex(pfad(f >= T.drin - 4 && f < T.voll ? clipBild(f) : ENDE)); const n = f < T.voll ? clipBild(f) : ENDE; const clean = this.tex(f < T.voll ? pfad(REIN) : FL + 'leer.jpg');
    const alle = [1, 1, 1, 1]; const nach = f >= T.voll ? alle : [0, 0, 0, 0]; void n;
    const licht = f >= T.voll ? 1 : lauf(n, 180, 240);
    const schnitt = f < T.flach ? lauf(f, T.tief, T.tief + 50) : 1 - lauf(f, T.flach + 4, T.flach + 38);
    const decke = 5.5 * auf;
    const g = this.gross;
    if (f < T.foto + 10) { // vorn eingerichtet, hinten leer
      g.vorn.stelle({tiefe: 0, schnitt: 0, heb: 0, voll: 1, licht: 1, an: alle, clip: this.tex(pfad(ENDE)), clean, hell: 1}); g.hinten!.stelle({tiefe: 0, schnitt: 0, heb: 0, voll: 0, licht: 0, an: alle, clip: this.tex(pfad(ENDE)), clean, hell: 1}); g.hinten!.gruppe.visible = true;
      g.dreh.rotation.set(0, kk.drehen * Math.PI * 3, 0);
    } else {
      g.hinten!.gruppe.visible = false; g.dreh.rotation.set(0, 0, 0);
      g.vorn.stelle({tiefe: tief, schnitt, heb: decke, voll: eingerichtet ? lauf(f, T.drin - 4, T.drin + 14, EASE.drift) : 0, licht, an: nach, clip: cl, clean, hell: mix(0.72, 0.9, f > T.voll ? 1 : 0), alt: f < T.voll ? 1 : 0, vor: f > T.voll ? 1 - lauf(f, T.raus + 2, T.raus + 26) : lauf(f, T.drin - 24, T.drin - 6)});
    }
    const d3 = kl(tief * 1.4); const mx = (FOTO.x0 + FOTO.x1) / 2, my = (FOTO.y0 + FOTO.y1) / 2;
    const e = kk.e; const zu = f < T.flach ? lauf(f, T.tief - 10, T.tief + 40) : 1 - lauf(f, T.flach + 6, T.flach + 46); // Karte wandert auf den Platz des Raums
    g.welt.position.set(mix(e.x, mx, zu), mix(e.y + my, my, zu), mix(FOTO.z + e.z, FOTO.z, zu)); g.welt.rotation.set((e.rx * (1 - zu) * Math.PI) / 180, (e.ry * (1 - zu) * Math.PI) / 180, (e.rz * (1 - zu) * Math.PI) / 180); g.welt.scale.setScalar(mix(e.g, 1, zu));
    g.rahmen.forEach((m) => { m.visible = f < T.tief || f > T.flach + 41; const eng = f < T.flach ? lauf(f, T.tief - 16, T.tief) : 1 - lauf(f, T.flach + 40, T.flach + 62, EASE.out); m.scale.set(1 - eng * 0.057, 1 - eng * 0.047, 1); }); g.schatten.position.set(0.05, -0.22, -0.5); g.schatten.scale.x = f < T.foto ? Math.max(0.3, Math.abs(Math.cos(g.dreh.rotation.y))) : 1; (g.schatten.material as THREE.ShaderMaterial).uniforms.a.value = 0.42 * (1 - d3);
    const l = kk.l; const k = this.klein; k.welt.visible = f < T.wahl + 60 || f > T.flach + 10; const da = f < T.flach ? 1 : lauf(f, T.flach + 16, T.frames - 22, EASE.out);
    k.welt.position.set(mix(l.x - 4.2, l.x, da), l.y + my, FOTO.z + l.z); k.welt.rotation.set((l.rx * Math.PI) / 180, ((l.ry + (1 - da) * 40) * Math.PI) / 180, (l.rz * Math.PI) / 180); k.welt.scale.setScalar(l.g); k.schatten.position.set(0.05, -0.22, -0.4); (k.schatten.material as THREE.ShaderMaterial).uniforms.a.value = 0.42 * (1 - (f < T.flach ? kk.vorn : 0));
    k.vorn.stelle({tiefe: 0, schnitt: 0, heb: 0, voll: 0, licht: 0, an: alle, clip: cl, clean, hell: 1});
    const blass = f < T.flach ? lauf(f, T.wahl + 6, T.wahl + 46) : 0; if (blass > 0.98) k.welt.visible = false; (k.vorn.u.uAlpha.value as number) = 1 - blass; (k.rahmen[0].material as THREE.MeshBasicMaterial).opacity = 1 - blass;
    (this.boden.material as THREE.ShaderMaterial).uniforms.a.value = innen ? 0 : d3; (this.boden.material as THREE.ShaderMaterial).uniforms.licht.value = f > T.voll ? 1 : 0;
    // Licht des Films: hell (Wahl) → dunkel (Foto wird Raum) → hell (Loop)
    const hell = f < T.flach - 30 ? 1 - lauf(f, T.halt - 14, T.halt + 34, EASE.inOut) : lauf(f, T.flach - 4, T.flach + 44, EASE.inOut);
    this.grund.uniforms.hell.value = hell; this.grund.uniforms.warm.value = f > T.voll ? 1 : 0; this.zeige.uniforms.vig.value = 0.34 * (1 - hell);
    const tinte = new THREE.Color().setRGB(mix(0.9, 0.0035, hell), mix(0.91, 0.004, hell), mix(0.93, 0.006, hell)); this.saetze.forEach((s) => s.stelle(f, tinte));
    this.cam.position.set(ex, ey, ez); this.cam.up.set(Math.sin((roll * Math.PI) / 180), Math.cos((roll * Math.PI) / 180), 0); this.cam.lookAt(tx, ty, tz); this.cam.fov = (2 * Math.atan(H / 2 / fl) * 180) / Math.PI; void feder;
  }
  zeichne(f: number, teile: number) {
    const r = this.r; r.setRenderTarget(this.summe); r.setClearColor(0, 0); r.clear();
    for (let i = 0; i < teile; i++) {
      const t = f + (teile > 1 ? ((i + 0.5) / teile - 0.5) * 0.55 : 0); this.stelle(Math.max(0, Math.min(T.frames, t)));
      const a = (i * 0.7549 + 0.5) % 1, b = (i * 0.5698 + 0.5) % 1; this.cam.setViewOffset(B, H, a - 0.5, b - 0.5, B, H); this.cam.updateProjectionMatrix();
      r.setRenderTarget(this.ziel); r.clear(); r.render(this.grundS, this.quadCam); r.clearDepth(); r.render(this.szene, this.cam); r.clearDepth(); r.render(this.hud, this.hudCam);
      this.addiere.uniforms.w.value = 1 / teile; this.qm.material = this.addiere; r.setRenderTarget(this.summe); r.render(this.quad, this.quadCam);
    }
    this.zeige.uniforms.zeit.value = f % 60; this.qm.material = this.zeige; r.setRenderTarget(null); r.render(this.quad, this.quadCam);
  }
}
