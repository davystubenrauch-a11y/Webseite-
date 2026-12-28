import * as THREE from 'three';
import raum from '../../../public/photos/zimmer/raum.json';

/** Foto → Raum: fünf entzerrte Flächen eines Handyfotos als echte Wände, dazu der Clip als Projektion vom Standpunkt des Fotografen. */
export const R = raum;
const VW = 1080, VH = 1920;
export const CLIP = {f: 1297, vx: 520, vy: 908, dx: 0.0495, dy: 0.0046, l: 63, r: 1007};
const ZF = R.Z1;

const FORM = /* glsl */ `
uniform float uTiefe; uniform float uHeb;
vec3 form(vec3 p){ float z=-p.z; float zk=mix(${ZF.toFixed(5)},z,uTiefe); vec3 q=p*(zk/z); q.y+=uHeb; return q; }`;
const VERT = /* glsl */ `${FORM}
varying vec2 vUv; varying vec3 vP; void main(){ vUv=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(form(position),1.); }`;
const GEM = /* glsl */ `
uniform sampler2D tClip,tClean,tMa,tMb; uniform float uTiefe,uVoll,uLicht,uAlpha,uSchnitt,uAlt; uniform vec4 uAn;
vec2 cuv(vec3 p){ return vec2((${CLIP.vx.toFixed(1)}+${CLIP.f.toFixed(1)}*(p.x+${CLIP.dx})/-p.z)/${VW}.,(${CLIP.vy.toFixed(1)}-${CLIP.f.toFixed(1)}*(p.y+${CLIP.dy})/-p.z)/${VH}.); }
vec4 ids(vec2 c){ vec2 u=vec2(c.x,1.-c.y); return vec4(texture2D(tMa,u).rgb,texture2D(tMb,u).r); }
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
bool weg(vec2 c){ float o=uSchnitt*.35; return c.x<${(CLIP.l / VW).toFixed(5)}-o||c.x>${(CLIP.r / VW).toFixed(5)}+o; }`;
const FRAG = /* glsl */ `varying vec2 vUv; varying vec3 vP; uniform sampler2D tFoto; uniform float uGrund; ${GEM}
void main(){ vec2 c=cuv(vP); if(weg(c)) discard;
 vec3 foto=lin(texture2D(tFoto,vUv).rgb);
 vec2 u=vec2(c.x,1.-c.y); vec4 m=ids(c)*uAn; float ob=max(max(m.r,m.g),max(m.b,m.a));
 vec3 clip=lin(texture2D(tClip,u).rgb); vec3 rein=lin(texture2D(tClean,u).rgb)*mix(1.,1.22,uLicht*uAlt);
 vec3 neu=mix(clip,rein,max(smoothstep(.02,.4,ob),(1.-uAlt)*uAn.x));
 float gut=smoothstep(${(CLIP.l / VW).toFixed(5)},${((CLIP.l + 26) / VW).toFixed(5)},c.x)*(1.-smoothstep(${((CLIP.r - 40) / VW).toFixed(5)},${(CLIP.r / VW).toFixed(5)},c.x))*step(0.,c.y)*step(c.y,1.);
 vec3 rand=foto*mix(vec3(1.),vec3(1.3,1.2,1.08),uLicht);
 vec3 col=mix(foto,mix(rand,neu,gut),uVoll);
 gl_FragColor=vec4(col,uAlpha); }`;
const FRAG_VOR = /* glsl */ `varying vec3 vP; uniform sampler2D tFoto; uniform float uVor; ${GEM}
void main(){ if(uVor<.01||-vP.z<mix(${ZF.toFixed(4)},1.7,uVor)) discard; vec2 c=cuv(vP); vec2 u=vec2(c.x,1.-c.y);
 vec2 q=vec2((${R.vx.toFixed(1)}+${R.f.toFixed(1)}*vP.x/-vP.z)/${VW}.,1.-(${R.vy.toFixed(1)}-${R.f.toFixed(1)}*vP.y/-vP.z)/${VH}.);
 gl_FragColor=vec4(mix(lin(texture2D(tFoto,vec2(clamp(q.x,.085,.92),clamp(q.y,0.,1.))).rgb),lin(texture2D(tClip,vec2(clamp(u.x,.064,.93),clamp(u.y,0.,1.))).rgb),uVoll),uAlpha); }`;
const FRAG_DING = /* glsl */ `varying vec3 vP; uniform vec4 uWer; uniform vec2 uGrenze; ${GEM}
void main(){ vec2 c=cuv(vP); c.x=clamp(c.x,uGrenze.x,uGrenze.y); float a=dot(ids(c),uWer)*dot(uAn,uWer); if(a<.5) discard;
 gl_FragColor=vec4(lin(texture2D(tClip,vec2(c.x,1.-c.y)).rgb),uAlpha); }`;
const SCHALE = /* glsl */ `varying vec3 vN; varying vec3 vP; uniform float uAlpha,uHell; void main(){ vec3 l=normalize(vec3(.5,.8,.45)); float d=.42+.5*max(dot(normalize(vN),l),0.)+.12*vN.z; gl_FragColor=vec4(vec3(.74,.73,.71)*d*uHell,uAlpha); }`;
const SCHALE_V = /* glsl */ `${FORM} varying vec3 vN; varying vec3 vP; void main(){ vN=normal; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(form(position),1.); }`;

export type Bilder = Record<'wand' | 'boden' | 'decke' | 'links' | 'rechts' | 'ma' | 'mb' | 'foto', THREE.Texture>;

/** Viereck aus vier Ecken (oben links, oben rechts, unten links, unten rechts), fein geteilt, damit die Tiefe sauber mitläuft. */
const feld = (o: number[][], n = 40) => {
  const p: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n;
    for (let k = 0; k < 3; k++) p.push((o[0][k] * (1 - u) + o[1][k] * u) * (1 - v) + (o[2][k] * (1 - u) + o[3][k] * u) * v); uv.push(u, 1 - v);
    if (i < n && j < n) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
};
const kasten = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0, 12, 12, 24); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };

export class Zimmer {
  gruppe = new THREE.Group();
  u: Record<string, THREE.IUniform>;
  private hebDecke = {value: 0}; private null_ = {value: 0};
  private schalen: THREE.Mesh[] = [];
  private dinge: THREE.Mesh[] = [];
  private uHell = {value: 1};
  constructor(b: Bilder) {
    this.u = {uTiefe: {value: 0}, uVoll: {value: 0}, uLicht: {value: 0}, uAlpha: {value: 1}, uSchnitt: {value: 0}, uVor: {value: 0}, uAlt: {value: 1}, uAn: {value: new THREE.Vector4()}, tClip: {value: null}, tClean: {value: null}, tMa: {value: b.ma}, tMb: {value: b.mb}};
    const {X0, X1, Y0, Y1, Z1, D} = R; const h = -D, v = -Z1;
    const flaechen: [THREE.Texture, number[][], boolean][] = [
      [b.wand, [[X0, Y1, h], [X1, Y1, h], [X0, Y0, h], [X1, Y0, h]], false],
      [b.boden, [[X0, Y0, h], [X1, Y0, h], [X0, Y0, v], [X1, Y0, v]], false],
      [b.decke, [[X0, Y1, h], [X1, Y1, h], [X0, Y1, v], [X1, Y1, v]], true],
      [b.links, [[X0, Y1, h], [X0, Y1, v], [X0, Y0, h], [X0, Y0, v]], false],
      [b.rechts, [[X1, Y1, h], [X1, Y1, v], [X1, Y0, h], [X1, Y0, v]], false],
    ];
    flaechen.forEach(([t, o, decke], i) => {
      const m = new THREE.Mesh(feld(o), new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, uniforms: {...this.u, tFoto: {value: t}, uGrund: {value: 0}, uHeb: decke ? this.hebDecke : this.null_}, side: i === 2 || i === 3 ? THREE.BackSide : THREE.FrontSide, transparent: true}));
      m.frustumCulled = false; this.gruppe.add(m);
    });
    for (const y of [Y0, Y1]) { const m = new THREE.Mesh(feld([[X0, y, v], [X1, y, v], [X0, y, -1.7], [X1, y, -1.7]]), new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG_VOR, uniforms: {...this.u, tFoto: {value: b.foto}, uHeb: this.null_}, side: THREE.DoubleSide, transparent: true})); m.frustumCulled = false; this.gruppe.add(m); }
    const d = 0.09;
    const wände: [THREE.BufferGeometry, boolean][] = [
      [kasten(X0 - d, X1 + d, Y0 - d, Y1, h - d, h - 0.004), false], [kasten(X0 - d, X1 + d, Y0 - d, Y0 - 0.004, h, v), false],
      [kasten(X0 - d, X1 + d, Y1 + 0.004, Y1 + d, h - d, v), true], [kasten(X0 - d, X0 - 0.004, Y0 - d, Y1, h, v), false], [kasten(X1 + 0.004, X1 + d, Y0 - d, Y1, h, v), false]];
    wände.forEach(([g, decke]) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({vertexShader: SCHALE_V, fragmentShader: SCHALE, uniforms: {uTiefe: this.u.uTiefe, uAlpha: this.u.uAlpha, uHell: this.uHell, uHeb: decke ? this.hebDecke : this.null_}, transparent: true})); m.frustumCulled = false; this.schalen.push(m); this.gruppe.add(m); });
    // Möbel: grobe Körper an der gemessenen Stelle, bemalt vom Standpunkt des Fotografen aus
    const u0 = Y0 + 0.002; const V = (a: number, b_: number, c: number, e: number) => new THREE.Vector4(a, b_, c, e);
    const platte = (x0: number, x1: number, y1: number, z: number) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - u0, 12, 12); g.translate((x0 + x1) / 2, (y1 + u0) / 2, z); return g; };
    const dinge: [THREE.BufferGeometry, THREE.Vector4, number[]][] = [
      [kasten(X0 + 0.01, -0.94, u0, u0 + 0.79, -7.35, -4.3), V(1, 0, 0, 0), [66, 1080]],
      [platte(-0.75, 0.65, u0 + 0.62, -5.24), V(0, 1, 0, 0), [0, 1080]],
      [platte(0.3, 1.5, u0 + 1.0, -6.26), V(0, 0, 1, 0), [0, 1080]],
      [kasten(1.4, X1 - 0.01, u0, u0 + 0.68, -6.35, -4.57), V(0, 0, 0, 1), [0, 1003]],
    ];
    dinge.forEach(([g, wer, gr]) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG_DING, uniforms: {...this.u, uHeb: this.null_, uWer: {value: wer}, uGrenze: {value: new THREE.Vector2(gr[0] / VW, gr[1] / VW)}}, side: THREE.DoubleSide, transparent: true})); m.frustumCulled = false; this.dinge.push(m); this.gruppe.add(m); });
  }
  /** tiefe 0 = Foto, 1 = Raum · schnitt 0 = auf das Foto beschnitten · heb = Decke in Metern angehoben */
  stelle(o: {tiefe: number; schnitt: number; heb: number; voll: number; licht: number; an: number[]; clip: THREE.Texture; clean: THREE.Texture; hell: number; vor?: number; alt?: number}) {
    this.u.uTiefe.value = o.tiefe; this.u.uSchnitt.value = o.schnitt; this.hebDecke.value = o.heb; this.u.uVoll.value = o.voll; this.u.uLicht.value = o.licht; if (o.tiefe > 0.03) this.u.uAn.value.set(...(o.an as [number, number, number, number])); else this.u.uAn.value.set(0, 0, 0, 0);
    this.u.uVor.value = o.vor ?? 0; this.u.uAlt.value = o.alt ?? 0; this.u.tClip.value = o.clip; this.u.tClean.value = o.clean; this.uHell.value = o.hell;
    this.schalen.forEach((s) => { s.visible = o.tiefe > 0.02 && o.schnitt > 0.35; }); this.dinge.forEach((s) => { s.visible = o.voll > 0 && o.tiefe > 0.03; });
  }
}
/** Größe des Fotos in der vorderen Ebene (Meter), gleich für beide Karten. */
export const FOTO = {x0: ((CLIP.l - CLIP.vx) / CLIP.f) * ZF - CLIP.dx, x1: ((CLIP.r - CLIP.vx) / CLIP.f) * ZF - CLIP.dx, y0: R.Y0, y1: R.Y1, z: -ZF};
