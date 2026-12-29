/** Kleiner Zeichner für Motion-Filme: alles sind Flächen in Pixeln (1080×1920, y nach unten) mit echter Tiefe.
 *  Jedes Bild wird aus vielen Zwischenbildern gemittelt, daher kommt die Bewegungsunschärfe. */
export const W = 1080, H = 1920; const TIEFE = 2400;
export type Farbe = [number, number, number];
const lin = (v: number) => Math.pow(v / 255, 2.2);
export const hex = (h: string): Farbe => [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16))) as Farbe;
/** Kreis in Bildschirm-Pixeln: innen = nur innerhalb zeichnen, sonst nur außerhalb. */
export type Kreis = {x: number; y: number; r: number; innen?: boolean; weich?: number};
type Lage = {x: number; y: number; z?: number; scher?: number; rx?: number; ry?: number; rz?: number; sx?: number; sy?: number; alpha?: number; kreis?: Kreis};
export type Kasten = Lage & {w: number; h: number; r?: number; farbe?: Farbe; seide?: number; kugel?: number; bild?: string; bildMix?: number; fokus?: [number, number]; zoom?: number; weich?: number; zeit?: number; ton?: number; rand?: number; dunkel?: number; uv?: [number, number, number, number]; unscharf?: number; hohl?: number};
/** Drohne: blickt auf den Punkt x/y/z der Szene, geneigt um rx/ry/rz (Bogenmaß; rx > 0 = flach über die Fläche), nah = Weg nach vorn. */
export type Flug = {x: number; y: number; z: number; rx: number; ry: number; rz: number; nah: number; linse: number};
export type Schrift = 'geist' | 'serif' | 'fett' | 'fein';

const VS = `#version 300 es
in vec2 a; uniform vec2 uG; uniform float uP; uniform mat3 uR; uniform vec3 uO; uniform vec4 uL; out vec2 vL; out float vU;
void main(){ vL=a*(uG+2.*uP); vec3 p=uR*vec3(vL,0.)+uO; float w=(${TIEFE}.-p.z)/${TIEFE}.; float dz=(p.z-uL.w)/${TIEFE}.; p.xy+=uL.xy*dz; vU=uL.z*abs(dz)/max(w,.12); gl_Position=vec4((p.x-540.)/540.,-(p.y-960.)/960.,0.,w); }`;
const FS = `#version 300 es
precision highp float; in vec2 vL; in float vU; out vec4 o; uniform float uLinse,uHohl;
uniform int uModus; uniform vec2 uG; uniform float uRad,uAlpha,uSeide,uKugel,uMix,uWeich,uZeit,uTon,uRand,uDunkel; uniform vec3 uF; uniform vec4 uUV,uK; uniform float uKi; uniform sampler2D uT; uniform float uBias,uTeil;
vec3 l3(vec3 c){return pow(c,vec3(2.2));}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 seide(vec2 p,float t){
 vec2 q=vec2(n2(p*.8+vec2(0.,t*.3)),n2(p*.8+vec2(5.2,1.3-t*.26)));
 vec2 r=vec2(n2(p*.9+1.9*q+vec2(1.7,9.2)+.2*t),n2(p*.9+1.9*q+vec2(8.3,2.8)-.16*t));
 float v=n2(p*.7+2.3*r+q*.6); float falte=pow(1.-abs(sin((v*1.9+r.x*1.1+p.x*.12)*3.14159)),3.);
 vec3 a=mix(vec3(.001,.004,.04),vec3(.003,.04,.55),smoothstep(.12,.6,v)); a=mix(a,vec3(.02,.24,1.),smoothstep(.42,.9,v+falte*.25)); a+=vec3(.35,.62,1.)*falte*smoothstep(.35,.8,r.y)*.6;
 vec3 b=mix(vec3(.62,.72,.95),vec3(.93,.95,1.),smoothstep(.2,.8,v)); return mix(a,b,uTon); }
void main(){
 float al=uAlpha; vec3 c=uF; float B=uBias+log2(1.+vU*.32);
 if(uK.z>=0.){ vec2 s=vec2(gl_FragCoord.x,${H}.-gl_FragCoord.y); float d=length(s-uK.xy)-uK.z; float i=1.-smoothstep(-uK.w,uK.w,d); al*=uKi>.5?i:1.-i; }
 if(uModus>0){ vec2 e=abs(vL)/uG; if(max(e.x,e.y)>.5) discard; }
 if(uModus==1){ float m=texture(uT,vec2(vL.x/uG.x+.5,vL.y/uG.y+.5),B).a; if(uSeide>0.) c=mix(c,seide(vL*.0042+3.,uZeit),uSeide); al*=m; }
 else if(uModus==2){ vec4 t=texture(uT,vec2(vL.x/uG.x+.5,vL.y/uG.y+.5),B); if(t.a<.002) discard; c=l3(t.rgb/t.a); al*=t.a; }
 else if(uModus==3){ vec4 t=texture(uT,uUV.xy+(vL/uG+.5)*uUV.zw,B); al*=t.r*(1.-smoothstep(uTeil-.012,uTeil,t.g))*step(.004,uTeil); if(al<.002) discard; }
 else { vec2 q=abs(vL)-uG*.5+uRad; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uRad; if(uHohl>0.) d=max(d,-(d+uHohl));
  float W=uWeich; if(uLinse>.5) W=max(uWeich,length(vec2(dFdx(d),dFdy(d)))*(.7+vU*.3)); float kante=1.-smoothstep(-W,W,d); if(uWeich>8.) kante*=kante; al*=kante; if(al<.0015) discard;
  vec2 p=vL/(max(uG.x,uG.y)*.5);
  if(uSeide>0.){ float r2=min(dot(p,p),1.); float z=sqrt(1.-r2); vec2 b=mix(p,p*(1.+.55*(1.-z)),uKugel);
    vec3 s=seide(b*1.15+vec2(2.,uZeit*.12),uZeit); vec3 n=vec3(p.x,-p.y,z);
    float hell=max(dot(n,normalize(vec3(-.45,.65,.6))),0.); vec3 k=s*(.32+.95*hell)+vec3(.55,.75,1.)*pow(hell,26.)*.75+vec3(.05,.25,1.)*pow(1.-z,3.)*.8;
    c=mix(c,mix(s,k,uKugel),uSeide); }
  if(uMix>0.){ vec2 t=vec2(vL.x/uG.x+.5,vL.y/uG.y+.5); c=mix(c,l3(texture(uT,uUV.xy+t*uUV.zw,B).rgb)*(1.-uDunkel),uMix); }
  if(uRand>0.) c=mix(c,vec3(1.),uRand*(1.-smoothstep(1.,2.6,abs(d+2.)))*.5); }
 o=vec4(c*al,al); }`;
const FV = `#version 300 es
in vec2 a; out vec2 v; void main(){v=a+.5;gl_Position=vec4(a*2.,0.,1.);}`;
const FK = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform float uW; void main(){o=vec4(texture(uT,v).rgb*uW,1.);}`;
const FE = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform float uS;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){ vec3 c=pow(max(texture(uT,v).rgb,0.),vec3(1./2.2)); vec2 e=v-.5; c*=1.-.10*smoothstep(.35,.9,length(e*vec2(.8,1.))); c+=(h(gl_FragCoord.xy+uS*37.)-.5)*.014; o=vec4(c,1.); }`;

type Glyphe = {tex: WebGLTexture; w: number; h: number; ox: number; oy: number};
const GR = 400;
export class Motor {
  private gl: WebGL2RenderingContext; private p: WebGLProgram; private pk: WebGLProgram; private pe: WebGLProgram; private u: Record<string, WebGLUniformLocation | null> = {};
  private s: {f: WebGLFramebuffer; t: WebGLTexture}; private acc: {f: WebGLFramebuffer; t: WebGLTexture};
  private glyphen = new Map<string, Glyphe>(); private breiten = new Map<string, number>(); private mess: CanvasRenderingContext2D;
  /** Kamera über allem: Zoom um einen Punkt, Verschiebung, Drehung. */
  kam = {x: 540, y: 960, zoom: 1, rz: 0};
  /** Echte Kamera im Raum, liegt über `kam`. undefined = frontal. */
  flug: Flug | undefined;
  /** Alles Folgende schwebt so weit über der Fläche. */
  hoch = 0;
  /** Kreis, der für alles gilt, was keinen eigenen hat (ganze Szene in einem Kreis). */
  maske: Kreis | undefined;
  /** Nummer des Zwischenbildes; damit streut `streu` bei Unschärfe jedes Zwischenbild an eine andere Stelle. */
  nr = 0; private streu(r: number): [number, number] { if (r < .4) return [0, 0]; const a = this.nr * 2.39996, q = Math.sqrt(((this.nr * .618034 + .31) % 1)) * r; return [Math.cos(a) * q, Math.sin(a) * q]; }
  /** Nur innerhalb dieses Rechtecks zeichnen (Bildpunkte im fertigen Bild), null hebt es auf. */
  schere(b: {x: number; y: number; w: number; h: number} | null) { const gl = this.gl; if (!b || this.flug) { gl.disable(gl.SCISSOR_TEST); return; } const k = this.kam, x = 540 + (b.x - k.x) * k.zoom, y = 960 + (b.y - k.y) * k.zoom; gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(x), Math.round(H - y - b.h * k.zoom), Math.max(0, Math.round(b.w * k.zoom)), Math.max(0, Math.round(b.h * k.zoom))); }
  constructor(c: HTMLCanvasElement, private bilder: (p: string) => {t: WebGLTexture; w: number; h: number}) {
    const gl = this.gl = Motor.kontext(c); if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('float'); gl.getExtension('OES_texture_float_linear');
    const mk = (v: string, f: string) => { const p = gl.createProgram()!; for (const [t, q] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const s = gl.createShader(t)!; gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? ''); gl.attachShader(p, s); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p; };
    this.p = mk(VS, FS); this.pk = mk(FV, FK); this.pe = mk(FV, FE);
    for (let i = 0; i < gl.getProgramParameter(this.p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(this.p, i)!.name; this.u[n] = gl.getUniformLocation(this.p, n); }
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const ziel = () => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return {f, t}; };
    this.s = ziel(); this.acc = ziel(); const l = document.createElement('canvas'); l.width = l.height = 2; l.getContext('2d'); this.leer = this.textur(l); this.mess = document.createElement('canvas').getContext('2d')!;
  }
  static kontext(c: HTMLCanvasElement) { return c.getContext('webgl2', {preserveDrawingBuffer: true, antialias: false, alpha: false})!; }
  bild(zeiten: number[], male: (t: number) => void, korn: number) {
    const gl = this.gl; gl.viewport(0, 0, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, this.acc.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND);
    this.nr = 0; for (const t of zeiten) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.s.f); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(this.p); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.kam = {x: 540, y: 960, zoom: 1, rz: 0}; this.maske = undefined; this.flug = undefined; this.hoch = 0; gl.bindTexture(gl.TEXTURE_2D, this.leer); male(t); gl.disable(gl.SCISSOR_TEST); this.nr++;
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.acc.f); gl.useProgram(this.pk); gl.blendFunc(gl.ONE, gl.ONE); gl.bindTexture(gl.TEXTURE_2D, this.s.t); gl.uniform1f(gl.getUniformLocation(this.pk, 'uW'), 1 / zeiten.length); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(this.pe); gl.bindTexture(gl.TEXTURE_2D, this.acc.t); gl.uniform1f(gl.getUniformLocation(this.pe, 'uS'), korn % 97); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.finish();
  }
  private lage(l: Lage, w: number, h: number, pad: number) {
    const gl = this.gl, k = this.kam, [cx, sx] = [Math.cos(l.rx ?? 0), Math.sin(l.rx ?? 0)], [cy, sy] = [Math.cos(l.ry ?? 0), Math.sin(l.ry ?? 0)], a = (l.rz ?? 0) + k.rz, [cz, sz] = [Math.cos(a), Math.sin(a)];
    const X = (l.sx ?? 1) * k.zoom, Y = (l.sy ?? 1) * k.zoom;
    // Rz·Ry·Rx, spaltenweise, mit Streckung
    let R = [cz * cy * X, sz * cy * X, -sy * X, (cz * sy * sx - sz * cx) * Y, (sz * sy * sx + cz * cx) * Y, cy * sx * Y, 0, 0, 0];
    if (l.scher) for (let i = 0; i < 3; i++) R[3 + i] += l.scher * R[i] / X * Y;
    const dx = (l.x - k.x) * k.zoom, dy = (l.y - k.y) * k.zoom, c = Math.cos(k.rz), s = Math.sin(k.rz);
    let O = [540 + dx * c - dy * s, 960 + dx * s + dy * c, ((l.z ?? 0) + this.hoch) * k.zoom]; const q3 = this.flug;
    if (q3) { // Szene um den Blickpunkt drehen: erst rz (Schwenk auf der Fläche), dann ry, dann rx (Neigung)
      const [a1, b1] = [Math.cos(q3.rz), Math.sin(q3.rz)], [a2, b2] = [Math.cos(q3.ry), Math.sin(q3.ry)], [a3, b3] = [Math.cos(q3.rx), Math.sin(q3.rx)];
      const dreh = (x: number, y: number, z: number) => { const x1 = x * a1 - y * b1, y1 = x * b1 + y * a1, x2 = x1 * a2 + z * b2, z2 = -x1 * b2 + z * a2; return [x2, y1 * a3 - z2 * b3, y1 * b3 + z2 * a3]; };
      R = [...dreh(R[0], R[1], R[2]), ...dreh(R[3], R[4], R[5]), 0, 0, 0]; const p = dreh(O[0] - q3.x, O[1] - q3.y, O[2] - q3.z), j = this.nr * 2.39996, r = Math.sqrt((this.nr * .618034 + .31) % 1), jx = ((this.nr * .7548777 + .5) % 1 - .5) * .9, jy = ((this.nr * .5698403 + .5) % 1 - .5) * .9;
      O = [540 + p[0] + jx, 960 + p[1] + jy, p[2] + q3.nah]; gl.uniform4f(this.u.uL, Math.cos(j) * r * q3.linse, Math.sin(j) * r * q3.linse, q3.linse, q3.nah); pad += 70;
    } else gl.uniform4f(this.u.uL, 0, 0, 0, 0);
    gl.uniform1f(this.u.uLinse, q3 ? 1 : 0); gl.uniformMatrix3fv(this.u.uR, false, R); gl.uniform3f(this.u.uO, O[0], O[1], O[2]); gl.uniform2f(this.u.uG, w, h); gl.uniform1f(this.u.uP, pad); gl.uniform1f(this.u.uAlpha, l.alpha ?? 1);
    const q = l.kreis ?? this.maske; gl.uniform4f(this.u.uK, q?.x ?? 0, q?.y ?? 0, q ? q.r : -1, q?.weich ?? 1.2); gl.uniform1f(this.u.uKi, q?.innen ? 1 : 0);
  }
  linie(p: [number, number][], dicke: number, farbe: Farbe, alpha = 1, kreis?: Kreis) { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); this.kasten({x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, w: l + .5, h: dicke, rz: Math.atan2(b[1] - a[1], b[0] - a[0]), farbe, alpha, kreis, weich: .7}); } }
  kasten(b: Kasten) {
    if ((b.alpha ?? 1) < .003 || b.w <= 0 || b.h <= 0) return; const gl = this.gl, u = this.u, weich = b.weich ?? 0.9, [ux, uy] = this.streu(b.unscharf ?? 0);
    this.lage({...b, x: b.x + ux, y: b.y + uy}, b.w, b.h, weich + 2); gl.uniform1i(u.uModus, 0); gl.uniform1f(u.uHohl, b.hohl ?? 0); gl.uniform1f(u.uRad, Math.min(b.r ?? 0, b.w / 2, b.h / 2)); gl.uniform1f(u.uWeich, weich); gl.uniform1f(u.uSeide, b.seide ?? 0); gl.uniform1f(u.uKugel, b.kugel ?? 0); gl.uniform1f(u.uZeit, b.zeit ?? 0); gl.uniform1f(u.uTon, b.ton ?? 0); gl.uniform1f(u.uRand, b.rand ?? 0); gl.uniform1f(u.uDunkel, b.dunkel ?? 0); gl.uniform3fv(u.uF, b.farbe ?? [0, 0, 0]); gl.uniform1f(u.uMix, b.bild ? b.bildMix ?? 1 : 0); gl.uniform1f(u.uBias, b.unscharf ? Math.max(0, Math.log2(b.unscharf * .5 + 1)) : 0);
    if (b.bild) { const t = this.bilder(b.bild); gl.bindTexture(gl.TEXTURE_2D, t.t); const a = b.w / b.h, ta = t.w / t.h; let uw = 1, uh = 1; if (a > ta) uh = ta / a; else uw = a / ta; const z = b.zoom ?? 1; uw /= z; uh /= z; const [fx, fy] = b.fokus ?? [.5, .5]; if (b.uv) gl.uniform4f(u.uUV, ...b.uv); else gl.uniform4f(u.uUV, (1 - uw) * fx, (1 - uh) * fy, uw, uh); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  schatten(b: Kasten, stark = .35, weich = 70, tiefer = 40) { this.kasten({...b, bild: undefined, seide: 0, rand: 0, farbe: [0, .002, .01], alpha: (b.alpha ?? 1) * stark, weich, y: b.y + tiefer}); }
  private stil(s: Schrift, gr: number) { return s !== 'serif' ? `${{geist: 600, fett: 900, fein: 300}[s]} ${gr}px Geist` : `italic 400 ${gr}px "Instrument Serif"`; }
  familie = 'Geist'; private leer: WebGLTexture;
  private glyphe(ch: string, s: Schrift): Glyphe {
    const k = s + ch; const da = this.glyphen.get(k); if (da) return da; const c = document.createElement('canvas'), x = c.getContext('2d')!, font = this.stil(s, GR).replace('Geist', this.familie); x.font = font; const m = x.measureText(ch), p = 30;
    const l = Math.ceil(m.actualBoundingBoxLeft) + p, r = Math.ceil(m.actualBoundingBoxRight) + p, o = Math.ceil(m.actualBoundingBoxAscent) + p, n = Math.ceil(m.actualBoundingBoxDescent) + p; c.width = Math.max(1, l + r); c.height = Math.max(1, o + n); x.font = font; x.fillStyle = '#fff'; x.fillText(ch, l, o);
    const g = {tex: this.textur(c), w: c.width, h: c.height, ox: -l, oy: -o}; this.glyphen.set(k, g); return g;
  }
  textur(q: TexImageSource, mip = true) { const gl = this.gl, t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); } gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; }
  /** Breite eines Textes in Pixeln, mit Unterschneidung und Laufweite. */
  breite(t: string, gr: number, s: Schrift = 'geist', lauf = s === 'serif' ? -.02 : -.045) { const k = s + t; let b = this.breiten.get(k); if (b === undefined) { this.mess.font = this.stil(s, GR).replace('Geist', this.familie); b = this.mess.measureText(t).width + (t.match(/[tf][.,]/g)?.length ?? 0) * GR * .032; /* Luft zwischen t und Punkt */ this.breiten.set(k, b); } return (b / GR + lauf * t.length) * gr; }
  /** Ein Buchstabe, gedreht und gestreckt um seine Mitte auf halber x-Höhe. x = linke Kante, y = Grundlinie. */
  zeichen(ch: string, gr: number, l: Lage & {farbe: Farbe; seide?: number; zeit?: number; schrift?: Schrift; unscharf?: number}) {
    if (ch === ' ' || (l.alpha ?? 1) < .003) return; const g = this.glyphe(ch, l.schrift ?? 'geist'), k = gr / GR, gl = this.gl, u = this.u, w = g.w * k, h = g.h * k, [ux, uy] = this.streu(l.unscharf ?? 0);
    this.lage({...l, x: l.x + g.ox * k + w / 2 + ux, y: l.y + g.oy * k + h / 2 + uy}, w, h, 0); gl.uniform1i(u.uModus, 1); gl.uniform1f(u.uSeide, l.seide ?? 0); gl.uniform1f(u.uZeit, l.zeit ?? 0); gl.uniform1f(u.uTon, 0); gl.uniform1f(u.uKugel, 0); gl.uniform1f(u.uBias, l.unscharf ? Math.max(0, Math.log2(l.unscharf / k * .45 + 1)) : 0); gl.uniform3fv(u.uF, l.farbe); gl.bindTexture(gl.TEXTURE_2D, g.tex); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  stempel(tex: WebGLTexture, w: number, h: number, l: Lage) { this.lage(l, w, h, 0); this.gl.uniform1i(this.u.uModus, 2); this.gl.bindTexture(this.gl.TEXTURE_2D, tex); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); }
  /** Freigestelltes Bild (mit Durchsicht) aus public/. */
  ausschnitt(p: string, w: number, h: number, l: Lage) { this.stempel(this.bilder(p).t, w, h, l); }
  /** Einfarbige Form aus einer Textur (Deckkraft = Form), z. B. Stern oder Häkchen. */
  form(tex: WebGLTexture, w: number, h: number, l: Lage & {farbe: Farbe}) { if ((l.alpha ?? 1) < .003) return; const gl = this.gl, u = this.u; this.lage(l, w, h, 0); gl.uniform1i(u.uModus, 1); gl.uniform1f(u.uSeide, 0); gl.uniform1f(u.uBias, 0); gl.uniform3fv(u.uF, l.farbe); gl.bindTexture(gl.TEXTURE_2D, tex); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  /** Zeichnung, die sich selbst zeichnet: Rot = Strich, Grün = Zeitpunkt. `teil` läuft von 0 bis 1. */
  zeichnung(b: Kasten & {teil: number}) { const gl = this.gl, u = this.u, t = this.bilder(b.bild!); this.lage(b, b.w, b.h, 0); gl.uniform1i(u.uModus, 3); gl.uniform1f(u.uTeil, b.teil); gl.uniform4f(u.uUV, ...(b.uv ?? [0, 0, 1, 1] as [number, number, number, number])); gl.uniform3fv(u.uF, b.farbe ?? [0, 0, 0]); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
}
