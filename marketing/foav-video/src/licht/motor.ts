/**
 * Licht-Motor: zeichnet einen Film in linearem Licht (HDR) mit WebGL2.
 * Ebenen kommen aus Canvas 2D (`malen`, `leuchten`), Körper aus Glas, Porzellan oder Lack aus einem Shader (`glas`):
 * Lichtbrechung am runden Rand, Farbsaum, Mattierung, Spiegelung eines Studios, Lichtkante, Schatten mit Lichtfleck.
 * Danach Glühen, weiche Lichter und Korn. Alles ist eine reine Funktion der Zeit.
 */
import {POSEN, homografie, mal, umkehr, type Reihe} from './posen';

export type Form = {readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly r?: number; readonly dreh?: number};
export type Glas = {
  readonly formen: readonly Form[];
  /** Wie weit Formen ineinanderfließen, px. */ readonly fluss?: number;
  /** Breite der runden Schulter, px. */ readonly rand?: number;
  /** Dicke des Glases: Stärke der Brechung, px. */ readonly dicke?: number;
  /** Farbsaum 0…1. */ readonly saum?: number;
  /** Mattierung: Radius der Unschärfe, px. */ readonly matt?: number;
  /** Lupe: 0 = keine, 0.2 = 20 % größer. */ readonly lupe?: number;
  /** Farbe des Körpers und Deckkraft (0 = klares Glas, 1 = Lack oder Porzellan). */ readonly farbe?: string; readonly deckt?: number;
  readonly glanz?: number;
  /** Schatten: Abstand zum Grund px, Stärke 0…1. */ readonly hoch?: number; readonly schatten?: number;
  /** Mulde statt Körper (Schiene). */ readonly mulde?: number;
  /** Selbstleuchtende Kante: Farbe, Stärke, Winkel des hellsten Punkts, Anteil der Kante 0…1. */ readonly kante?: string; readonly kantenlicht?: number; readonly kantenwinkel?: number; readonly kantenlaenge?: number;
  readonly alpha?: number;
  /** Ring statt Scheibe: halbe Stärke des Rings, px. */ readonly ring?: number;
  /** Zauberlinse: Im Glas ist dieses Bild zu sehen statt des Hintergrunds. */ readonly durch?: (c: Ctx) => void;
  /** Kugel 0…1 mit Tag- und Nachtseite; kugelwinkel = Stand der Sonne (0 = voll, 1.6 = halb, 3 = neu), narben = Krater. */ readonly kugel?: number; readonly kugelwinkel?: number; readonly narben?: number;
  /** Eigenes Leuchten der Fläche. */ readonly strahlt?: number;
};
export type Kamera = {readonly x?: number; readonly y?: number; readonly s?: number; readonly dreh?: number; readonly kippX?: number; readonly kippY?: number; /** false: beim Kippen nicht heranrücken (Film „Schalter“ ist so gerechnet) */ readonly eng?: boolean};
export type Lichtfleck = {readonly x: number; readonly y: number; readonly r: number; readonly farbe: string; readonly a: number};
export type Look = {readonly licht?: number; readonly himmel?: string; readonly boden?: string; readonly gluehen?: number; readonly vignette?: number; readonly korn?: number};
/** Gerät aus dem Studio (studio/posen.py): `p` 0…1 ist die Stelle auf der Bahn der Reihe, `h` die Bildhöhe der Aufnahme in px. */
export type Geraet = {readonly reihe: Reihe; readonly p: number; readonly x: number; readonly y: number; readonly h: number; readonly dreh?: number; readonly bild: (pfad: string) => ImageBitmap;
  /** Malt den Bildschirm (Handy 1000 × 2170, Laptop 1600 × 1039). */ readonly schirm?: (c: Ctx, w: number, h: number) => void;
  /** Platte: Druck 1024 × 1024, je Name einmal gemalt. */ readonly druck?: {readonly name: string; readonly malt: (c: Ctx) => void; readonly koerper: string};
  readonly hell?: number; readonly spiegel?: number; readonly licht?: number; readonly alpha?: number};
/** Farben des lebendigen Lichts, von der Tiefe bis zum Glutkern. */
export type Lichtfarben = {readonly tief: string; readonly mitte: string; readonly warm: string; readonly weiss: string};
export type Ctx = OffscreenCanvasRenderingContext2D;

const MAX = 10;
const KOPF = `#version 300 es
precision highp float; precision highp int;`;
const VERT = `#version 300 es
void main(){ vec2 p = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2)); gl_Position = vec4(p*2.-1.,0.,1.); }`;
const LIN = `vec3 lin(vec3 c){ return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045,c)); }
vec3 srgb(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,1e-6),vec3(1./2.4))-.055, step(.0031308,c)); }`;

const EBENE = `${KOPF}
uniform sampler2D uT; uniform vec2 uG; uniform float uStark, uAlpha; out vec4 o; ${LIN}
void main(){ vec4 c = texture(uT, gl_FragCoord.xy/uG); float a = max(c.a,1e-4); vec3 l = lin(min(c.rgb/a,1.))*c.a; o = vec4(l*uStark,c.a)*uAlpha; }`;

const GLAS = `${KOPF}
uniform sampler2D uT, uD; uniform vec2 uG; out vec4 o; ${LIN}
uniform float uDurch,uKugel,uKugelw,uNarben,uStrahlt,uRing;
uniform int uN; uniform vec4 uF[${MAX}]; uniform vec4 uE[${MAX}];
uniform float uFluss,uRand,uDicke,uSaum,uMatt,uLupe,uDeckt,uGlanz,uHoch,uSchatten,uMulde,uKl,uKw,uKn,uAlpha,uLicht;
uniform vec3 uFarbe,uKante,uHimmel,uBoden; uniform vec2 uMitte;
float kasten(vec2 p, vec4 f, vec4 e){
  p -= f.xy; float c=cos(e.y), s=sin(e.y); p = vec2(c*p.x+s*p.y, -s*p.x+c*p.y);
  float r = min(e.x, min(f.z,f.w)); vec2 q = abs(p)-f.zw+r; vec2 m = max(q,0.);
  float rund = step(min(f.z,f.w)-.5, e.x); float n = mix(2.5,2.,rund);
  float l = m.x<=0.||m.y<=0. ? max(m.x,m.y) : rund>.5 ? length(m) : pow(pow(m.x,n)+pow(m.y,n),1./n);
  return l + min(max(q.x,q.y),0.) - r;
}
float sd(vec2 p){
  float d = kasten(p,uF[0],uE[0]);
  for(int i=1;i<uN;i++){ float b = kasten(p,uF[i],uE[i]); float k = max(uFluss,.001); float h = max(k-abs(d-b),0.)/k; d = min(d,b)-h*h*h*k/6.; }
  return uRing>0. ? abs(d+uRing)-uRing : d;
}
vec2 grad(vec2 p, float e){ vec2 g = vec2(sd(p+vec2(e,0.))-sd(p-vec2(e,0.)), sd(p+vec2(0.,e))-sd(p-vec2(0.,e)))/(2.*e); return g; }
vec3 grund(vec2 p, float lod){ return textureLod(uT, clamp(p/uG,.001,.999), lod).rgb; }
vec3 innenbild(vec2 p, float lod){ return uDurch>.5 ? textureLod(uD, clamp(p/uG,.001,.999), lod).rgb : grund(p,lod); }
float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
// Studio: großes weiches Licht oben, schmale Leiste gegenüber, sanfter Verlauf
vec3 studio(vec3 r){
  vec2 a = vec2(cos(uLicht), sin(uLicht)); float l = dot(r.xy,a), q = dot(r.xy,vec2(-a.y,a.x));
  vec3 c = mix(uBoden,uHimmel,smoothstep(-.9,.9,-r.y));
  c += vec3(4.2)*smoothstep(.36,.56,l)*smoothstep(.98,.80,l)*smoothstep(.86,.62,abs(q));
  c += vec3(1.5)*smoothstep(.52,.66,-l)*smoothstep(.88,.76,-l)*smoothstep(.8,.5,abs(q));
  return c;
}
float zufall(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){
  vec2 p = gl_FragCoord.xy; float d = sd(p);
  vec2 a = vec2(cos(uLicht), sin(uLicht));
  vec4 aus = vec4(0.);
  if(uSchatten>0. && uMulde<.5){
    float w = max(uHoch,1.); vec2 v = -a*vec2(.35,1.)*w*.55;
    float s1 = sd(p-v); float weich = smoothstep(w*1.15,-w*.75,s1); float nah = smoothstep(w*.22+3.,-w*.15-3.,sd(p-v*.18));
    float s = uSchatten*(.68*weich*weich+.55*nah);
    aus = vec4(0.,0.,0.,s*(1.-.0*d));
    // Glas sammelt Licht: heller Fleck auf der Schattenseite
    float fl = (1.-uDeckt)*uSchatten*exp(-pow((s1+w*.35)/(w*.42),2.))*step(0.,d);
    vec2 zur = normalize(p-uMitte+1e-3); fl *= smoothstep(.1,.95,dot(zur,-a));
    aus.rgb += fl*mix(vec3(1.),uFarbe,.55)*.62*grund(p,5.);
  }
  float deck = smoothstep(.75,-.75,d);
  if(deck>0.){
    vec2 g = grad(p,1.); float gl = length(g); vec2 n2 = gl>1e-4 ? g/gl : vec2(0.);
    float t = clamp(-d/uRand,0.,1.); float u = 1.-t;
    // Schulter: stark gekrümmt am Rand, läuft ohne Knick in die flache Fläche aus
    float steil = uMulde>.5 ? -1. : 1.;
    float kipp = min(gl,1.)*u*u*(1.6*u+.9)*steil; vec3 n = normalize(vec3(n2*kipp,1.));
    vec3 innen; vec2 weg = vec2(0.);
    if(uDeckt<.999){
      vec3 br = refract(vec3(0.,0.,-1.),n,1./1.46); weg = uDicke*br.xy/max(-br.z,.15);
      vec2 lp = (uMitte-p)*uLupe/(1.+uLupe);
      float lod = max(0.,log2(max(uMatt,.5)*.62)); vec3 su = vec3(0.), ge = vec3(0.); float ph = zufall(p)*6.2832;
      const int T = 14;
      for(int i=0;i<T;i++){
        float w = (float(i)+.5)/float(T); vec3 sp = clamp(vec3(1.5-abs(4.*w-.75-0.),1.5-abs(4.*w-2.),1.5-abs(4.*w-3.25)),0.,1.);
        float m = fract(w*float(T)*.618034+.11); float rr = sqrt(m)*uMatt; float an = ph+float(i)*2.399963;
        su += sp*innenbild(p+lp+weg*(1.+uSaum*(w-.5)*1.1)+rr*vec2(cos(an),sin(an)),lod); ge += sp;
      }
      innen = su/ge;
    }
    vec3 farbe = uFarbe; vec3 V = vec3(0.,0.,1.);
    float licht = dot(n,normalize(vec3(a*.85,.95)));
    vec3 lack = farbe*(.66+.46*licht) ;
    lack *= mix(1., .93+.09*(-(p.y-uMitte.y)/max(uF[0].w,1.)), .7);
    vec3 klar = uDeckt<.999 ? innen*mix(vec3(1.),farbe,uDeckt*.9) : vec3(0.);
    vec3 c = mix(klar,lack,uDeckt);
    // Spiegelung, streifend stärker
    vec3 r = reflect(-V,n); float fr = .035+.965*pow(1.-n.z,3.2); vec3 st = studio(r);
    vec3 umgebung = grund(p+n2*(uRand*1.6+14.),5.);
    c = mix(c, st*.55+umgebung*.6, clamp(fr*uGlanz,0.,.92));
    // Dunkler Saum direkt innen an der Kante, gibt Dicke
    c *= 1.-.30*(1.-uDeckt)*smoothstep(.0,.5,u)*u*u*u*(1.-abs(dot(n2,a)));
    // Lichtkante: haarfein, an zwei gegenüberliegenden Seiten
    float haar = smoothstep(-3.4,-1.5,d)*smoothstep(.4,-.7,d); float aa = dot(n2,a);
    float ka = pow(max(aa,0.),1.6)*1.25+pow(max(-aa,0.),2.2)*.75+.13;
    c += uGlanz*haar*ka*(uMulde>.5 ? .12 : 1.15)*mix(vec3(1.),umgebung+.25,.35);
    if(uMulde>.5){ float tief = max(uHoch,6.); float sh = smoothstep(-tief*1.7,0.,sd(p+a*vec2(.3,1.)*tief*.9)); c *= 1.-uSchatten*sh; c += .10*uGlanz*haar*smoothstep(.2,1.,-aa); }
    if(uKl>0.){ float w = atan(p.y-uMitte.y,p.x-uMitte.x)-uKw; w = abs(mod(w+3.14159,6.28318)-3.14159)/3.14159; float l = smoothstep(uKn,uKn*.35,w); float b = exp(-pow((d+3.)/2.6,2.))+.22*exp(-pow((d+3.)/16.,2.)); c += uKante*uKl*l*b; }
    if(uKugel>0.){
      vec2 k = (p-uMitte)/uF[0].zw; float q = min(dot(k,k),1.); vec3 kn = vec3(k,sqrt(1.-q)); vec3 so = vec3(sin(uKugelw)*.93,-sin(uKugelw)*.37,cos(uKugelw));
      float tag = smoothstep(-.06,.55,dot(kn,so)); vec2 kp = k/(1.+kn.z)*3.1; float nb = fbm(kp*1.3+4.)*.7+fbm(kp*5.+9.)*.3; vec3 kf = uFarbe*(1.-uNarben*(.75*smoothstep(.42,.68,nb)+.25*(1.-nb)));
      vec3 kc = kf*(tag*(.55+.5*kn.z)+.012); c = mix(c,kc,uKugel);
    }
    c += uFarbe*uStrahlt;
    aus = vec4(mix(aus.rgb,c,deck), mix(aus.a,1.,deck));
  }
  if(uKl>0.&&deck<1.){ float w = atan(p.y-uMitte.y,p.x-uMitte.x)-uKw; w = abs(mod(w+3.14159,6.28318)-3.14159)/3.14159; float l = smoothstep(uKn,uKn*.35,w); aus.rgb += (1.-deck)*uKante*uKl*l*.20*exp(-max(d,0.)/22.); }
  o = aus*uAlpha;
}`;

const KIPP = `${KOPF}
uniform sampler2D uT; uniform vec2 uG,uK; uniform float uAnteil,uEng; out vec4 o;
void main(){ vec2 p = gl_FragCoord.xy-uG*.5; vec2 q = p; if(abs(uK.x)+abs(uK.y)>1e-5){
  float D=2300.; vec3 X = vec3(cos(uK.y),0.,sin(uK.y)), Y = vec3(sin(uK.x)*sin(uK.y),cos(uK.x),-sin(uK.x)*cos(uK.y)), N = cross(X,Y);
  vec3 r = vec3(p,D); float t = N.z*D/dot(N,r); vec3 h = r*t-vec3(0.,0.,D); q = vec2(dot(h,X),dot(h,Y))/uEng; }
  o = vec4(texture(uT,clamp((q+uG*.5)/uG,.0005,.9995)).rgb,1.)*uAnteil; }`;
const RAUM = `${KOPF}
uniform vec2 uG; uniform vec3 uA,uB,uC; uniform float uAdd; uniform int uN; uniform vec4 uL[8]; uniform vec4 uF[8]; out vec4 o;
void main(){ vec2 p = gl_FragCoord.xy; float v = p.y/uG.y; vec3 c = uAdd>.5 ? vec3(0.) : mix(mix(uA,uB,smoothstep(0.,.5,v)),uC,smoothstep(.45,1.,v));
  for(int i=0;i<uN;i++){ vec2 q = (p-uL[i].xy)/uL[i].z; float g = exp(-dot(q,q)*3.2)*uL[i].w; c = uAdd>.5 ? c+uF[i].rgb*g : mix(c,uF[i].rgb,min(g,1.)); }
  o = vec4(c,uAdd>.5?0.:1.); }`;
const SCHEIBE = `${KOPF}
uniform sampler2D uT; uniform vec2 uG; uniform vec3 uP; uniform mat3 uR; uniform vec3 uKante,uKoerper; uniform float uKl,uAlpha,uKey,uSchwenk,uDick; out vec4 o; ${LIN}
float sd(vec3 p){ float r = min(.05,uDick*.8); vec2 d = abs(vec2(length(p.xy),p.z))-vec2(1.-r,uDick-r); return min(max(d.x,d.y),0.)+length(max(d,0.))-r; }
float feld(vec2 q, vec2 m, vec2 g, float w){ vec2 d = abs(q-m)-g; return smoothstep(w,-w,max(d.x,d.y)); }
vec3 studio(vec3 r){ // Softboxen oben und seitlich, farbiges Licht von hinten
  float v = max(r.z,.08); vec2 q = r.xy/v + vec2(uSchwenk,0.); vec3 c = vec3(.012,.013,.016);
  c += vec3(1.,.98,.95)*2.4*feld(q,vec2(-.75,-1.0),vec2(.62,.34),.16)*step(0.,r.z);
  c += vec3(.85,.92,1.)*1.1*feld(q,vec2(1.9,.1),vec2(.22,1.3),.2)*step(0.,r.z);
  float s = 1.-smoothstep(-.1,.75,r.z); c += uKante*uKl*s*(.35+.65*smoothstep(-.2,.9,-r.y+.35*r.x)); return c; }
void main(){ vec2 q = (gl_FragCoord.xy-uP.xy)/uP.z; if(dot(q,q)>1.9) discard;
  vec3 ro = vec3(0.,0.,5.2), rd = normalize(vec3(q,0.)-ro); mat3 T = transpose(uR); vec3 a = T*ro, d = T*rd;
  float t = 4., nah = 9.; vec3 p; bool da = false; for(int i=0;i<56;i++){ p = a+d*t; float h = sd(p); nah = min(nah,h); if(h<.0006){ da = true; break; } t += h; if(t>6.6) break; }
  float deck = da ? 1. : smoothstep(1.4/uP.z,0.,nah); if(deck<=.001) discard; if(!da){ t = 5.2; float b = 9.; for(int i=0;i<24;i++){ vec3 w = a+d*(4.+float(i)*.11); float h = sd(w); if(h<b){ b = h; p = w; } } }
  vec2 e = vec2(.0015,0.); vec3 n = normalize(vec3(sd(p+e.xyy)-sd(p-e.xyy),sd(p+e.yxy)-sd(p-e.yxy),sd(p+e.yyx)-sd(p-e.yyx)));
  vec3 N = uR*n, V = -rd; float vorn = smoothstep(.75,.97,n.z); vec4 bi = texture(uT,p.xy*.5+.5,-.4); vec3 alb = mix(uKoerper,lin(clamp(bi.rgb/max(bi.a,1e-3),0.,1.)),vorn*bi.a);
  vec3 L = normalize(vec3(-.45,-.75,.75)); float df = max(dot(N,L)*.75+.25,0.); float ff = max(dot(N,normalize(vec3(.8,.3,.5))),0.);
  vec3 c = alb*(.05+uKey*(.78*df+.16*ff)); float nv = max(dot(N,V),0.); float F = .045+.955*pow(1.-nv,5.);
  c += studio(reflect(rd,N))*F*(1.+.6*(1.-vorn)); c += alb*uKante*uKl*.16*pow(1.-nv,2.)*smoothstep(-.6,.8,-N.y);
  o = vec4(c,1.)*deck*uAlpha; }`;
const GERAET = `${KOPF}
uniform sampler2D uT,uB,uK,uL,uS; uniform vec2 uG,uBild,uMass; uniform mat3 uMa,uMb,uNa,uNb,uSchirm; uniform vec3 uKoerper; uniform vec4 uInsel,uTeil; uniform float uP,uAlpha,uHell,uSpiegel,uEck,uDruck,uAn,uLicht; out vec4 o; ${LIN}
vec4 hol(sampler2D t, mat3 m){ vec3 q = m*vec3(gl_FragCoord.xy,1.); vec2 u = q.xy/q.z/uBild; if(q.z<=0.||any(lessThan(u,vec2(.001)))||any(greaterThan(u,vec2(.999)))) return vec4(0.); vec4 c = texture(t,u,-.6); float a = max(c.a,1e-4); return vec4(lin(min(c.rgb/a,1.))*c.a,c.a); }
float eckig(vec2 p, vec2 h, float r){ vec2 q = abs(p)-h+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){ bool u = dot(uTeil.xy,gl_FragCoord.xy)+uTeil.z>0.; vec4 c = u ? mix(hol(uT,uNa),hol(uB,uNb),uP) : mix(hol(uT,uMa),hol(uB,uMb),uP);
  vec3 s = uSchirm*vec3(gl_FragCoord.xy,1.); vec2 v = s.xy/s.z;
  if(uDruck>.5){ vec4 k = mix(hol(uK,uMa),hol(uL,uMb),uP); vec2 e = v*2.-1.; float w = max(length(fwidth(e)),1e-4); float r = smoothstep(.955+w,.955-w,length(e))*uAn; vec4 d = texture(uS,clamp(v,0.,1.),-.5); vec3 al = mix(uKoerper,lin(clamp(d.rgb/max(d.a,1e-3),0.,1.)),r*d.a); c.rgb = k.rgb+max(c.rgb-k.rgb,0.)*al/.9; }
  else if(uAn>.5&&!u&&s.z>0.){ vec2 p = (v-.5)*uMass; float w = max(length(fwidth(p))*.7,1e-4); float in1 = smoothstep(w,-w,eckig(p,uMass*.5,uEck)); if(uInsel.z>0.) in1 *= smoothstep(-w,w,eckig(p-uInsel.xy,uInsel.zw,uInsel.w));
    vec3 b = lin(texture(uS,clamp(v,0.,1.),-.4).rgb); c.rgb = mix(c.rgb,c.rgb*uSpiegel+b*uHell,in1); }
  c.rgb *= uLicht; o = c*uAlpha; }`;
const HELL = `${KOPF}
uniform sampler2D uT; uniform vec2 uG; out vec4 o;
void main(){ vec3 c = textureLod(uT,gl_FragCoord.xy/uG,2.).rgb; float m = max(c.r,max(c.g,c.b)); o = vec4(c*smoothstep(1.02,1.9,m),1.); }`;
const WEICH = `${KOPF}
uniform sampler2D uT; uniform vec2 uG,uR; uniform float uL,uS; out vec4 o;
void main(){ vec3 s=vec3(0.); float g=0.; for(int i=-22;i<=22;i++){ float w=exp(-float(i*i)/(2.*uS*uS)); s+=w*textureLod(uT,(gl_FragCoord.xy+uR*float(i))/uG,uL).rgb; g+=w; } o=vec4(s/g,1.); }`;
const ENDE = `${KOPF}
uniform sampler2D uT,uB1,uB2,uB3; uniform vec2 uG; uniform float uGluehen,uVig,uKorn,uZeit; out vec4 o; ${LIN}
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ vec2 f = vec2(gl_FragCoord.x,uG.y-gl_FragCoord.y); vec2 u=f/uG; vec3 c=texture(uT,u).rgb;
  c += uGluehen*(texture(uB1,u).rgb*.55+texture(uB2,u).rgb*.5+texture(uB3,u).rgb*.55);
  vec2 v=(f-uG*.5)/uG.y; c *= 1.-uVig*smoothstep(.18,.62,dot(v,v)*1.7);
  c = mix(c, 1.-.16*exp(-(c-.84)/.16), step(.84,c));
  vec3 s = srgb(c); float k = h(f+uZeit*vec2(13.7,7.3))+h(f*1.7+uZeit*vec2(3.1,17.9)+91.)-1.;
  o = vec4(s+k*uKorn/255.,1.); }`;

/** Lebendiges Licht: verwirbeltes Rauschen → Farbverlauf. Gemeinsam für Kugel und Lichtschrift. */
const FLUT = `
float hz(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float rausch(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return rausch(p)*.56+rausch(p*2.03+7.1)*.29+rausch(p*4.1+3.7)*.15; }
uniform vec3 uTief,uMitte2,uWarm,uWeiss;
vec3 verlauf(float v){ vec3 c = mix(uTief*.55,uTief,smoothstep(.0,.2,v)); c = mix(c,uMitte2,smoothstep(.14,.46,v)); c = mix(c,uWeiss,smoothstep(.42,.72,v)); return mix(c,uWarm*1.15,smoothstep(.7,1.,v)); }
float glatt(vec3 p){ return rausch(p)*.8+rausch(p*1.9+7.1)*.2; }`;
const KUGEL = `${KOPF}
uniform sampler2D uT; uniform vec2 uG; uniform vec4 uP; uniform float uZeit,uAlpha,uHof,uFlach,uHofW; out vec4 o; ${FLUT}
void main(){ vec2 q=(gl_FragCoord.xy-uP.xy)/uP.z; float d=length(q); float aa=1.2/uP.z; float in1=1.-smoothstep(1.-aa,1.+aa,d);
  vec4 r=vec4(0.);
  if(d<1.+aa){ float z=sqrt(max(0.,1.-d*d)); vec3 n=vec3(q,mix(z,.75,uFlach)); float t=uZeit;
    vec3 p=n*mix(.85,.7,uFlach)+vec3(0.,-t*.3,t*.35); float w=glatt(p+vec3(t*.3,1.7,0.)), w2=glatt(p*1.1+vec3(5.2,t*.25,1.3));
    float v=glatt(p*.9+vec3(w*1.9,w2*1.9,t*.2)); v=clamp((v-.24)*1.9,0.,1.); v=clamp(v+.26*smoothstep(-.6,1.,q.y*.7+q.x*.5)-.1,0.,1.); vec3 c=verlauf(v);
    float rand=pow(1.-z,2.6)*(1.-uFlach); float oben=smoothstep(-.2,1.,-q.y*.8-q.x*.35);
    c*=mix(.62+.5*z,1.,uFlach); c=mix(c,uWeiss,rand*.75*(.35+.65*oben)); float gl=exp(-dot(q-vec2(-.34,-.46),q-vec2(-.34,-.46))*16.); c+=uWeiss*gl*.55*(1.-uFlach);
    r=vec4(c,1.)*in1; }
  float hof=exp(-max(d-1.,0.)*2.6)*uHof*(1.-in1); r.rgb+=mix(uMitte2,uWarm,uHofW)*hof; o=r*uAlpha; }`;
const LICHTSCHRIFT = `${KOPF}
uniform sampler2D uT; uniform vec2 uG; uniform float uZeit,uAlpha,uSkala,uRand; out vec4 o; ${FLUT}
void main(){ vec2 f=gl_FragCoord.xy; vec3 m=texture(uT,f/uG).rgb; if(m.r+m.b<.004){ o=vec4(0.); return; }
  float a=m.r; float tief=clamp((m.g-.46)/.5,0.,1.); vec3 p=vec3(f/uSkala,uZeit*.45); float w=glatt(p+vec3(0.,uZeit*.35,0.)); float n=glatt(p+vec3(w*1.7,-uZeit*.5+w,2.));
  float v=clamp((n-.25)*1.7,0.,1.)*.6+.3*tief; v=clamp(v,0.,1.);
  vec3 c=verlauf(v); c=mix(c,uWeiss,.75*uRand*smoothstep(.34,.02,tief)*smoothstep(.42,.62,n)); float hof=m.b*(1.-a)*.17; o=(vec4(c,1.)*a+vec4(mix(uMitte2,uWarm,smoothstep(.4,.6,n))*hof,hof))*uAlpha; }`;
const FLAECHE = `${KOPF}
uniform sampler2D uT; uniform vec2 uG; uniform mat3 uM; uniform float uAlpha,uHell; uniform vec4 uNebel; out vec4 o; ${LIN}
void main(){ vec3 h=uM*vec3(gl_FragCoord.xy,1.); vec2 q=h.xy/h.z; vec4 c=texture(uT,clamp(q,0.,1.),-.35); vec2 fw=max(fwidth(q),1e-5); vec2 k=smoothstep(vec2(0.),fw,q)*smoothstep(vec2(0.),fw,1.-q);
  if(h.z<0.){ o=vec4(0.); return; } float a=max(c.a,1e-4); vec3 l=lin(min(c.rgb/a,1.))*c.a*uHell; float nb=smoothstep(uNebel.x,uNebel.y,gl_FragCoord.y); o=vec4(l,c.a)*k.x*k.y*uAlpha*nb; }`;

type Ziel = {t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number};
const rgb = (c: string): [number, number, number] => {
  const m = c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number);
  return m.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
};

/** So weit reicht das gekippte Bild über den Rand: um diesen Faktor rückt die Kamera heran, damit nie eine Kante zu sehen ist. */
const eng = (a: number, b: number, w: number, h: number) => {
  const D = 2300; const X = [Math.cos(b), 0, Math.sin(b)]; const Y = [Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b)];
  const N = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; let z = 1;
  for (const px of [-w / 2, w / 2]) for (const py of [-h / 2, h / 2]) { const t = (N[2] * D) / (N[0] * px + N[1] * py + N[2] * D); const q = [px * t, py * t, D * t - D]; const d = (v: number[]) => Math.abs(q[0] * v[0] + q[1] * v[1] + q[2] * v[2]); z = Math.max(z, d(X) / (w / 2), d(Y) / (h / 2)); }
  return z;
};

export class Motor {
  readonly gl: WebGL2RenderingContext;
  private readonly p: Record<string, {prog: WebGLProgram; u: Record<string, WebGLUniformLocation | null>}> = {};
  private readonly bild: Ziel; private readonly kopie: Ziel; private readonly summe: Ziel;
  private readonly zweit: Ziel; private readonly hell: Ziel; private readonly b: Ziel[]; private readonly z: Ziel[];
  private readonly blatt: OffscreenCanvas; private readonly ctx: Ctx; private readonly tex: WebGLTexture;
  private kam: Required<Kamera> = {x: 540, y: 960, s: 1, dreh: 0, kippX: 0, kippY: 0, eng: true};
  private look: Look = {};
  constructor(canvas: HTMLCanvasElement, readonly w = 1080, readonly h = 1920) {
    const gl = canvas.getContext('webgl2', {alpha: false, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: false});
    if (!gl) throw new Error('WebGL2 fehlt');
    if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('Float-Puffer fehlen');
    gl.getExtension('OES_texture_float_linear');
    this.gl = gl;
    for (const [n, q] of Object.entries({EBENE, GLAS, RAUM, SCHEIBE, GERAET, KIPP, HELL, WEICH, ENDE, KUGEL, LICHTSCHRIFT, FLAECHE})) this.p[n] = this.programm(n, q);
    gl.bindVertexArray(gl.createVertexArray());
    this.bild = this.ziel(w, h, true); this.kopie = this.ziel(w, h, true); this.summe = this.ziel(w, h, true); this.zweit = this.ziel(w, h, true);
    const [a, c] = [w / 4, h / 4];
    this.hell = this.ziel(a, c, true); this.b = [1, 2, 4].map((k) => this.ziel(a / k, c / k, false)); this.z = [1, 2, 4].map((k) => this.ziel(a / k, c / k, false));
    this.blatt = new OffscreenCanvas(w, h);
    this.ctx = this.blatt.getContext('2d') as Ctx;
    this.tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    this.filter(gl.LINEAR);
  }
  private filter(min: number) {
    const gl = this.gl;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  private programm(name: string, quelle: string) {
    const gl = this.gl; const prog = gl.createProgram()!;
    for (const [art, q] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, quelle]] as const) {
      const s = gl.createShader(art)!; gl.shaderSource(s, q); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`${name}: ${gl.getShaderInfoLog(s)}`);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`${name}: ${gl.getProgramInfoLog(prog)}`);
    const u: Record<string, WebGLUniformLocation | null> = {};
    for (let i = 0; i < gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(prog, i)!.name; u[n.replace('[0]', '')] = gl.getUniformLocation(prog, n); }
    return {prog, u};
  }
  private ziel(w: number, h: number, mip: boolean): Ziel {
    const gl = this.gl; const t = gl.createTexture()!; const f = gl.createFramebuffer()!;
    w = Math.round(w); h = Math.round(h);
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, gl.RGBA16F, w, h);
    this.filter(mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return {t, f, w, h};
  }
  private nimm(n: string, ziel: Ziel | null, t: WebGLTexture) {
    const gl = this.gl; const {prog, u} = this.p[n]; gl.useProgram(prog); gl.bindFramebuffer(gl.FRAMEBUFFER, ziel?.f ?? null);
    const [w, h] = ziel ? [ziel.w, ziel.h] : [this.w, this.h];
    gl.viewport(0, 0, w, h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u.uT, 0); gl.uniform2f(u.uG, w, h);
    return u;
  }
  private los() { this.gl.drawArrays(this.gl.TRIANGLES, 0, 3); }

  // ── für die Filme ──
  /** Blick der Kamera: x/y = Punkt der Bühne in der Bildmitte, s = Vergrößerung. Kippen nur ganz außen (gesamtes Bild). */
  kamera(k: Kamera) { this.kam = {x: 540, y: 960, s: 1, dreh: 0, kippX: 0, kippY: 0, eng: true, ...k}; }
  stil(l: Look) { this.look = l; }
  /** Grundfarbe des Bildes. */
  grund(farbe: string) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.bild.f); const [r, g, b] = rgb(farbe); gl.clearColor(r, g, b, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
  private ort(x: number, y: number): [number, number] {
    const {x: kx, y: ky, s, dreh} = this.kam; const c = Math.cos(dreh) * s; const q = Math.sin(dreh) * s;
    return [this.w / 2 + (x - kx) * c - (y - ky) * q, this.h / 2 + (x - kx) * q + (y - ky) * c];
  }
  private ebene(zeichne: (c: Ctx) => void, stark: number, alpha: number, add: boolean, fest: boolean, wohin: Ziel = this.bild) {
    const gl = this.gl; const c = this.ctx;
    c.reset(); c.imageSmoothingQuality = 'high';
    if (!fest) { const {x, y, s, dreh} = this.kam; c.translate(this.w / 2, this.h / 2); c.rotate(dreh); c.scale(s, s); c.translate(-x, -y); }
    zeichne(c);
    gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.blatt);
    const u = this.nimm('EBENE', wohin, this.tex); gl.uniform1f(u.uStark, stark); gl.uniform1f(u.uAlpha, alpha);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); this.los(); gl.disable(gl.BLEND);
  }
  private lichter(l: readonly Lichtfleck[], add: boolean, farben?: readonly [string, string, string]) {
    const gl = this.gl; const u = this.nimm('RAUM', this.bild, this.tex); const L = new Float32Array(32); const F = new Float32Array(32);
    l.slice(0, 8).forEach((q, i) => { const [x, y] = this.ort(q.x, q.y); L.set([x, y, q.r * this.kam.s, q.a], i * 4); F.set([...rgb(q.farbe), 0], i * 4); });
    gl.uniform1i(u.uN, Math.min(8, l.length)); gl.uniform4fv(u.uL, L); gl.uniform4fv(u.uF, F); gl.uniform1f(u.uAdd, add ? 1 : 0);
    if (farben) (['uA', 'uB', 'uC'] as const).forEach((n, i) => gl.uniform3fv(u[n], rgb(farben[i])));
    if (add) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } this.los(); gl.disable(gl.BLEND);
  }
  private drucke = new Map<string, WebGLTexture>();
  /** Echte 3D-Scheibe (NFC-Platte): dreh = Kippen um x, Drehen um y, Drehen in der Ebene (rad). `druck` malt 1024 × 1024 und wird je `name` gemerkt. */
  scheibe(q: {readonly x: number; readonly y: number; readonly r: number; readonly dreh?: readonly [number, number, number]; readonly name: string; readonly druck: (c: Ctx) => void; readonly koerper?: string; readonly dick?: number; readonly kante?: string; readonly kantenlicht?: number; readonly hell?: number; readonly schwenk?: number; readonly alpha?: number}) {
    const gl = this.gl; const s = this.kam.s; if (q.r * s < 1 || (q.alpha ?? 1) <= 0.002) return;
    let t = this.drucke.get(q.name);
    if (!t) {
      const b = new OffscreenCanvas(1024, 1024); const c = b.getContext('2d')!; q.druck(c as unknown as Ctx);
      t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); this.filter(gl.LINEAR_MIPMAP_LINEAR); this.drucke.set(q.name, t);
    }
    const [x, y] = this.ort(q.x, q.y); const [a, b, d] = q.dreh ?? [0, 0, 0]; const [ca, sa, cb, sb, cd, sd] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(d), Math.sin(d)];
    // Rx · Ry · Rz, spaltenweise
    const R = [cb * cd, ca * sd + sa * sb * cd, sa * sd - ca * sb * cd, -cb * sd, ca * cd - sa * sb * sd, sa * cd + ca * sb * sd, sb, -sa * cb, ca * cb];
    const u = this.nimm('SCHEIBE', this.bild, t); const r = q.r * s;
    gl.uniform3f(u.uP, x, y, r); gl.uniformMatrix3fv(u.uR, false, R); gl.uniform3fv(u.uKante, rgb(q.kante ?? '#FFFFFF')); gl.uniform3fv(u.uKoerper, rgb(q.koerper ?? '#F1F1F0'));
    gl.uniform1f(u.uKl, q.kantenlicht ?? 0); gl.uniform1f(u.uAlpha, q.alpha ?? 1); gl.uniform1f(u.uKey, q.hell ?? 1); gl.uniform1f(u.uSchwenk, q.schwenk ?? 0); gl.uniform1f(u.uDick, q.dick ?? 0.07);
    const k = r * 1.4; const [x0, y0] = [Math.max(0, Math.floor(x - k)), Math.max(0, Math.floor(y - k))]; const [w, h] = [Math.min(this.w, Math.ceil(x + k)) - x0, Math.min(this.h, Math.ceil(y + k)) - y0]; if (w <= 0 || h <= 0) return;
    gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.los(); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  }
  private stellungen = new Map<string, WebGLTexture>();
  private stellung(pfad: string, bild: Geraet['bild']) {
    const gl = this.gl; let t = this.stellungen.get(pfad); if (t) { this.stellungen.delete(pfad); this.stellungen.set(pfad, t); return t; }
    t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild(pfad)); gl.generateMipmap(gl.TEXTURE_2D); this.filter(gl.LINEAR_MIPMAP_LINEAR); this.stellungen.set(pfad, t);
    if (this.stellungen.size > 70) { const [k, alt] = this.stellungen.entries().next().value!; gl.deleteTexture(alt); this.stellungen.delete(k); }
    return t;
  }
  private readonly tafeln = new Map<string, {b: OffscreenCanvas; t: WebGLTexture}>();
  /** Vier Ecken des Bildschirms (oder der Platte) auf der Bühne, für Schatten, Licht und Anschlüsse. */
  ecken(q: Pick<Geraet, 'reihe' | 'p' | 'x' | 'y' | 'h' | 'dreh'>): [number, number][] {
    const P = POSEN[q.reihe]; const k = q.h / P.h; const l = Math.min(1, Math.max(0, q.p)) * (P.ecken.length - 1); const i = Math.min(P.ecken.length - 2, Math.floor(l)); const [c, s] = [Math.cos(q.dreh ?? 0) * k, Math.sin(q.dreh ?? 0) * k];
    return P.ecken[i].map(([x, y], j) => { const [u, v] = [x + (P.ecken[i + 1][j][0] - x) * (l - i) - P.w / 2, y + (P.ecken[i + 1][j][1] - y) * (l - i) - P.h / 2]; return [q.x + u * c - v * s, q.y + u * s + v * c]; });
  }
  /** Echtes Gerät aus dem Studio: zwei gerechnete Stellungen werden auf die Zwischenstellung gezogen und gemischt, der Bildschirm perspektivisch eingesetzt. */
  geraet(q: Geraet) {
    const gl = this.gl; const {s, dreh} = this.kam; if ((q.alpha ?? 1) <= 0.002 || q.h * s < 4) return;
    const P = POSEN[q.reihe]; const n = P.ecken.length; const l = Math.min(1, Math.max(0, q.p)) * (n - 1); const i = Math.min(n - 2, Math.floor(l)); const t = l - i;
    const datei = (r: string, j: number) => this.stellung(`studio/pose/${r}/${String(j).padStart(2, '0')}.webp`, q.bild);
    const zw = (a: readonly (readonly number[])[], b: readonly (readonly number[])[]) => a.map((v, j) => [v[0] + (b[j][0] - v[0]) * t, v[1] + (b[j][1] - v[1]) * t]);
    // Bühne → Aufnahme
    const k = (q.h / P.h) * s; const w = (q.dreh ?? 0) + dreh; const [mx, my] = this.ort(q.x, q.y); const [c, d] = [Math.cos(w) / k, Math.sin(w) / k];
    const auf = [c, d, P.w / 2 - mx * c - my * d, -d, c, P.h / 2 + mx * d - my * c, 0, 0, 1];
    const teil = (E: readonly (readonly (readonly number[])[])[]) => { const m = zw(E[i], E[i + 1]); const inv = umkehr(homografie(m)); return [mal(homografie(E[i]), mal(inv, auf)), mal(homografie(E[i + 1]), mal(inv, auf)), mal(inv, auf), m] as const; };
    // Fast von der Kante gesehen lässt sich die Fläche nicht mehr verziehen (Schlieren): dort nur überblenden
    const offen = (e: readonly (readonly number[])[]) => ((e[1][0] - e[0][0]) * (e[3][1] - e[0][1]) - (e[1][1] - e[0][1]) * (e[3][0] - e[0][0])) / Math.max(1, Math.hypot(e[3][0] - e[0][0], e[3][1] - e[0][1]) ** 2);
    const [oa, ob] = [offen(P.ecken[i]), offen(P.ecken[i + 1])]; const kante = q.reihe === 'platte' && (oa * ob <= 0 || Math.min(Math.abs(oa), Math.abs(ob)) < 0.18);
    const [ma, mb, sch, eck] = ((r) => (kante ? [auf, auf, r[2], r[3]] as const : r))(teil(P.ecken)); const [na, nb, , bo] = P.boden.length ? teil(P.boden) : [ma, mb, sch, eck];
    const spalten = (m: readonly number[]) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
    const platte = q.reihe === 'platte'; const [A, B] = platte ? [datei('platte-weiss', i), datei('platte-weiss', i + 1)] : [datei(q.reihe, i), datei(q.reihe, i + 1)];
    const [K, L] = platte ? [datei('platte-schwarz', i), datei('platte-schwarz', i + 1)] : [A, B];
    const flaeche = (eck[1][0] - eck[0][0]) * (eck[3][1] - eck[0][1]) - (eck[1][1] - eck[0][1]) * (eck[3][0] - eck[0][0]); let S = A;
    if (platte && q.druck) {
      let v = this.drucke.get(`g-${q.druck.name}`);
      if (!v) { const b = new OffscreenCanvas(1024, 1024); const x = b.getContext('2d')!; q.druck.malt(x as unknown as Ctx); v = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, v); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); this.filter(gl.LINEAR_MIPMAP_LINEAR); this.drucke.set(`g-${q.druck.name}`, v); }
      S = v;
    } else if (q.schirm && flaeche > 0) {
      const [tw, th] = q.reihe.startsWith('handy') ? [1000, 2170] : [1600, 1039]; const art = `${tw}`; let v = this.tafeln.get(art);
      if (!v) { v = {b: new OffscreenCanvas(tw, th), t: gl.createTexture()!}; this.tafeln.set(art, v); }
      const x = v.b.getContext('2d')! as unknown as Ctx; x.reset(); x.imageSmoothingQuality = 'high'; q.schirm(x, tw, th);
      gl.bindTexture(gl.TEXTURE_2D, v.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v.b); gl.generateMipmap(gl.TEXTURE_2D); this.filter(gl.LINEAR_MIPMAP_LINEAR); S = v.t;
    }
    const u = this.nimm('GERAET', this.bild, A); ([['uB', B], ['uK', K], ['uL', L], ['uS', S]] as const).forEach(([name, tx], j) => { gl.activeTexture(gl.TEXTURE1 + j); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(u[name], 1 + j); }); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u.uBild, P.w, P.h); for (const [name, m] of [['uMa', ma], ['uMb', mb], ['uNa', na], ['uNb', nb], ['uSchirm', sch]] as const) gl.uniformMatrix3fv(u[name], false, spalten(m));
    // Trennlinie Deckel / Unterteil am Scharnier (hintere Kante des Unterteils)
    if (P.boden.length) { const r = (v: readonly number[]) => { const [vx, vy] = [v[0] - P.w / 2, v[1] - P.h / 2]; return [mx + (vx * Math.cos(w) - vy * Math.sin(w)) * k, my + (vx * Math.sin(w) + vy * Math.cos(w)) * k]; }; const [a, b] = [r(bo[0]), r(bo[1])]; const nx = -(b[1] - a[1]); const ny = b[0] - a[0]; gl.uniform4f(u.uTeil, nx, ny, -(nx * a[0] + ny * a[1]), 0); } else gl.uniform4f(u.uTeil, 0, 0, -1, 0);
    const handy = q.reihe.startsWith('handy'); if (handy) { gl.uniform2f(u.uMass, 1, 2.1727); gl.uniform1f(u.uEck, 0.1644); gl.uniform4f(u.uInsel, 0, -1.0864 + 0.0747, 0.1578, 0.0462); } else { gl.uniform2f(u.uMass, 1, 0.6495); gl.uniform1f(u.uEck, 0.0115); gl.uniform4f(u.uInsel, 0, -0.3247, 0.0305, 0.0212); }
    gl.uniform1f(u.uP, t); gl.uniform1f(u.uAlpha, q.alpha ?? 1); gl.uniform1f(u.uHell, q.hell ?? 1); gl.uniform1f(u.uSpiegel, q.spiegel ?? 0.45); gl.uniform1f(u.uDruck, platte ? 1 : 0); gl.uniform1f(u.uAn, platte ? (q.druck ? 1 : 0) : q.schirm && flaeche > 0 ? 1 : 0); gl.uniform1f(u.uLicht, q.licht ?? 1); gl.uniform3fv(u.uKoerper, rgb(q.druck?.koerper ?? '#F4F4F3'));
    const ra = (Math.hypot(P.w, P.h) / 2) * k * 1.04; const [x0, y0] = [Math.max(0, Math.floor(mx - ra)), Math.max(0, Math.floor(my - ra))]; const [bw, bh] = [Math.min(this.w, Math.ceil(mx + ra)) - x0, Math.min(this.h, Math.ceil(my + ra)) - y0]; if (bw <= 0 || bh <= 0) return;
    gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, bw, bh); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.los(); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  }

  private farbstoff(u: Record<string, WebGLUniformLocation | null>, p: Lichtfarben) { const gl = this.gl; ([['uTief', p.tief], ['uMitte2', p.mitte], ['uWarm', p.warm], ['uWeiss', p.weiss]] as const).forEach(([n, v]) => gl.uniform3fv(u[n], rgb(v))); }
  /** Lebendige Lichtkugel. flach 0 = Kugel, 1 = Farbfläche (wenn sie das Bild füllt). hof = Schein nach außen. */
  kugel(q: {readonly x: number; readonly y: number; readonly r: number; readonly zeit: number; readonly farben: Lichtfarben; readonly alpha?: number; readonly hof?: number; readonly hofWarm?: number; readonly flach?: number}) {
    const gl = this.gl; const r = q.r * this.kam.s; if (r < 0.6 || (q.alpha ?? 1) <= 0.003) return; const [x, y] = this.ort(q.x, q.y); const u = this.nimm('KUGEL', this.bild, this.tex);
    gl.uniform4f(u.uP, x, y, r, 0); gl.uniform1f(u.uZeit, q.zeit); gl.uniform1f(u.uAlpha, q.alpha ?? 1); gl.uniform1f(u.uHof, q.hof ?? 0); gl.uniform1f(u.uHofW, q.hofWarm ?? 0.35); gl.uniform1f(u.uFlach, q.flach ?? 0); this.farbstoff(u, q.farben);
    const k = r * ((q.hof ?? 0) > 0 ? 3.4 : 1.02) + 2; const [x0, y0] = [Math.max(0, Math.floor(x - k)), Math.max(0, Math.floor(y - k))]; const [w, h] = [Math.min(this.w, Math.ceil(x + k)) - x0, Math.min(this.h, Math.ceil(y + k)) - y0]; if (w <= 0 || h <= 0) return;
    gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.los(); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  }
  private readonly dunst = new OffscreenCanvas(270, 480);
  /** Buchstaben voller Licht. `malt` malt die Form in Weiß; daraus entstehen Rand, Tiefe und Schein. */
  lichtschrift(malt: (c: Ctx) => void, q: {readonly zeit: number; readonly farben: Lichtfarben; readonly alpha?: number; readonly skala?: number; readonly rand?: number; readonly tiefe?: number; readonly fest?: boolean}) {
    const gl = this.gl; const c = this.ctx; const d = this.dunst.getContext('2d') as Ctx;
    const stelle = (x: Ctx, k: number) => { x.reset(); x.imageSmoothingQuality = 'high'; x.scale(k, k); if (!q.fest) { const {x: kx, y: ky, s, dreh} = this.kam; x.translate(this.w / 2, this.h / 2); x.rotate(dreh); x.scale(s, s); x.translate(-kx, -ky); } };
    // drei Fassungen in drei Farbkanälen: scharf, weich, sehr weich
    const lage = (radius: number, farbe: string) => { stelle(d, 0.25); malt(d); d.resetTransform(); d.globalCompositeOperation = 'source-in'; d.fillStyle = farbe; d.fillRect(0, 0, 270, 480); c.save(); c.resetTransform(); c.globalCompositeOperation = 'lighter'; c.filter = `blur(${radius}px)`; c.drawImage(this.dunst, 0, 0, this.w, this.h); c.restore(); };
    stelle(c, 1); malt(c); c.save(); c.resetTransform(); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#F00'; c.fillRect(0, 0, this.w, this.h); c.globalCompositeOperation = 'destination-over'; c.fillStyle = '#000'; c.fillRect(0, 0, this.w, this.h); c.restore();
    lage(q.tiefe ?? 15, '#0F0'); lage(46, '#00F');
    gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.blatt);
    const u = this.nimm('LICHTSCHRIFT', this.bild, this.tex); gl.uniform1f(u.uZeit, q.zeit); gl.uniform1f(u.uAlpha, q.alpha ?? 1); gl.uniform1f(u.uSkala, q.skala ?? 420); gl.uniform1f(u.uRand, q.rand ?? 1); this.farbstoff(u, q.farben);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.los(); gl.disable(gl.BLEND);
  }
  private readonly blaetter = new Map<string, {b: OffscreenCanvas; t: WebGLTexture; stand: string}>();
  /** Bemalte Fläche im Raum: vier Ecken auf der Bühne (oben links, oben rechts, unten rechts, unten links). `stand` gleich = nicht neu malen. */
  flaeche(q: {readonly name: string; readonly w: number; readonly h: number; readonly stand: string; readonly ecken: readonly (readonly [number, number])[]; readonly malt: (c: Ctx) => void; readonly alpha?: number; readonly hell?: number; readonly nebel?: readonly [number, number]}) {
    const gl = this.gl; if ((q.alpha ?? 1) <= 0.003) return; let v = this.blaetter.get(q.name);
    if (!v) { v = {b: new OffscreenCanvas(q.w, q.h), t: gl.createTexture()!, stand: ''}; this.blaetter.set(q.name, v); }
    if (v.stand !== q.stand) { v.stand = q.stand; const x = v.b.getContext('2d') as Ctx; x.reset(); x.imageSmoothingQuality = 'high'; q.malt(x); gl.bindTexture(gl.TEXTURE_2D, v.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v.b); gl.generateMipmap(gl.TEXTURE_2D); this.filter(gl.LINEAR_MIPMAP_LINEAR); }
    const e = q.ecken.map(([x, y]) => this.ort(x, y)); const m = umkehr(homografie(e)); const u = this.nimm('FLAECHE', this.bild, v.t);
    const dir = m[6] * (e[0][0] + e[2][0]) / 2 + m[7] * (e[0][1] + e[2][1]) / 2 + m[8]; const k = dir < 0 ? -1 : 1; const n = m.map((z) => z * k); gl.uniformMatrix3fv(u.uM, false, [n[0], n[3], n[6], n[1], n[4], n[7], n[2], n[5], n[8]]);
    gl.uniform1f(u.uAlpha, q.alpha ?? 1); gl.uniform1f(u.uHell, q.hell ?? 1); gl.uniform4f(u.uNebel, ...(q.nebel ?? [-2, -1]), 0, 0);
    const xs = e.map((z) => z[0]); const ys = e.map((z) => z[1]); const [x0, y0] = [Math.max(0, Math.floor(Math.min(...xs))), Math.max(0, Math.floor(Math.min(...ys)))]; const [w, h] = [Math.min(this.w, Math.ceil(Math.max(...xs))) - x0, Math.min(this.h, Math.ceil(Math.max(...ys))) - y0]; if (w <= 0 || h <= 0) return;
    gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, w, h); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.los(); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  }
  /** Raum: Verlauf von oben nach unten mit weichen Farbwolken, stufenlos gerechnet. */
  raum(farben: readonly [string, string, string], wolken: readonly Lichtfleck[] = []) { this.lichter(wolken, false, farben); }
  /** Weiche Lichtscheine, die sich addieren. a > 1 glüht. */
  scheine(l: readonly Lichtfleck[]) { this.lichter(l.filter((q) => q.a > 0.002), true); }
  /** Gemalte Ebene. `fest` = nicht von der Kamera bewegt. */
  malen(zeichne: (c: Ctx) => void, o: {alpha?: number; fest?: boolean; stark?: number} = {}) { this.ebene(zeichne, o.stark ?? 1, o.alpha ?? 1, false, o.fest ?? false); }
  /** Leuchtende Ebene: addiert Licht, stark > 1 glüht. */
  leuchten(zeichne: (c: Ctx) => void, stark = 2, o: {fest?: boolean} = {}) { this.ebene(zeichne, stark, 1, true, o.fest ?? false); }
  glas(g: Glas) {
    if (!g.formen.length || (g.alpha ?? 1) <= 0.002) return;
    const gl = this.gl; const {s, dreh} = this.kam;
    const formen = g.formen.filter((f) => f.w > 0.5 && f.h > 0.5).slice(0, MAX); if (!formen.length) return;
    const F: number[] = []; const E: number[] = []; let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
    for (const f of formen) {
      const [x, y] = this.ort(f.x, f.y); F.push(x, y, (f.w * s) / 2, (f.h * s) / 2); E.push((f.r ?? 1e5) * s, (f.dreh ?? 0) + dreh, 0, 0);
      const d = f.dreh || dreh ? Math.hypot(f.w, f.h) / 2 : 0; const [hx, hy] = d ? [d * s, d * s] : [(f.w * s) / 2, (f.h * s) / 2];
      x0 = Math.min(x0, x - hx); x1 = Math.max(x1, x + hx); y0 = Math.min(y0, y - hy); y1 = Math.max(y1, y + hy);
    }
    const mitte = [(x0 + x1) / 2, (y0 + y1) / 2];
    const hoch = (g.hoch ?? 40) * s; const m = Math.max((g.schatten ?? 0.3) > 0 ? hoch * 2 : 0, g.kantenlicht ? 120 * s : 0, 4) + (g.fluss ?? 0) * s * 0.2;
    x0 = Math.max(0, Math.floor(x0 - m)); y0 = Math.max(0, Math.floor(y0 - m)); x1 = Math.min(this.w, Math.ceil(x1 + m)); y1 = Math.min(this.h, Math.ceil(y1 + m));
    if (x1 <= x0 || y1 <= y0) return;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.bild.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.kopie.f);
    gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindTexture(gl.TEXTURE_2D, this.kopie.t); gl.generateMipmap(gl.TEXTURE_2D);
    if (g.durch) { this.ebene(g.durch, 1, 1, false, false, this.zweit); gl.bindTexture(gl.TEXTURE_2D, this.zweit.t); gl.generateMipmap(gl.TEXTURE_2D); }
    const u = this.nimm('GLAS', this.bild, this.kopie.t);
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.zweit.t); gl.uniform1i(u.uD, 5); gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(u.uN, formen.length); gl.uniform4fv(u.uF, F); gl.uniform4fv(u.uE, E);
    const klein = Math.min(...formen.map((f) => Math.min(f.w, f.h)));
    const w: Record<string, number> = {uFluss: (g.fluss ?? 0) * s, uRand: Math.max(1, Math.min(g.rand ?? 34, (g.ring ?? klein * 0.5)) * s), uDicke: (g.dicke ?? 90) * s, uSaum: g.saum ?? 0.25, uMatt: (g.matt ?? 0) * s, uLupe: g.lupe ?? 0, uDeckt: g.deckt ?? 0.06, uGlanz: g.glanz ?? 1, uHoch: hoch, uSchatten: g.schatten ?? 0.3, uMulde: g.mulde ?? 0, uKl: g.kantenlicht ?? 0, uKw: g.kantenwinkel ?? 0, uKn: g.kantenlaenge ?? 1.5, uAlpha: g.alpha ?? 1, uRing: (g.ring ?? 0) * s, uDurch: g.durch ? 1 : 0, uKugel: g.kugel ?? 0, uKugelw: g.kugelwinkel ?? 0, uNarben: g.narben ?? 0, uStrahlt: g.strahlt ?? 0, uLicht: this.look.licht ?? -1.95};
    for (const [n, v] of Object.entries(w)) if (u[n]) gl.uniform1f(u[n], v);
    gl.uniform3fv(u.uFarbe, rgb(g.farbe ?? '#FFFFFF')); gl.uniform3fv(u.uKante, rgb(g.kante ?? '#FFFFFF')); gl.uniform3fv(u.uHimmel, rgb(this.look.himmel ?? '#DDE3EC')); gl.uniform3fv(u.uBoden, rgb(this.look.boden ?? '#5A6070')); gl.uniform2f(u.uMitte, mitte[0], mitte[1]);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, x1 - x0, y1 - y0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.los(); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  }

  /** Ein Bild: `zeichne` wird je Teilbelichtung mit eigener Zeit aufgerufen. */
  oben?: (m: Motor, f: number) => void;
  aufnahme(zeichne: (m: Motor, f: number) => void, f: number, teile: number, verschluss = 0.6) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.summe.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    for (let i = 0; i < teile; i++) {
      this.kamera({}); this.look = {};
      const t = f + (teile > 1 ? ((i + 0.5) / teile - 0.5) * verschluss : 0); zeichne(this, t);
      if (this.oben) { // erst kippen, dann die gerade Ebene darüber
        const k = this.kam; if (Math.abs(k.kippX) + Math.abs(k.kippY) > 1e-5) { const u = this.nimm('KIPP', this.zweit, this.bild.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.uniform2f(u.uK, k.kippX, k.kippY); gl.uniform1f(u.uAnteil, 1); gl.uniform1f(u.uEng, !k.eng ? 1 : eng(k.kippX, k.kippY, this.w, this.h)); this.los(); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.zweit.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.bild.f); gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
        this.kamera({}); this.oben(this, t);
      }
      const u = this.nimm('KIPP', this.summe, this.bild.t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.uniform2f(u.uK, this.kam.kippX, this.kam.kippY); gl.uniform1f(u.uAnteil, 1 / teile); gl.uniform1f(u.uEng, !this.kam.eng ? 1 : eng(this.kam.kippX, this.kam.kippY, this.w, this.h));
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); this.los(); gl.disable(gl.BLEND);
    }
    gl.bindTexture(gl.TEXTURE_2D, this.summe.t); gl.generateMipmap(gl.TEXTURE_2D);
    this.nimm('HELL', this.hell, this.summe.t); this.los();
    gl.bindTexture(gl.TEXTURE_2D, this.hell.t); gl.generateMipmap(gl.TEXTURE_2D);
    this.b.forEach((b, i) => {
      let u = this.nimm('WEICH', this.z[i], this.hell.t); gl.uniform2f(u.uR, 1, 0); gl.uniform1f(u.uS, [3.3, 5.6, 8.6][i]); gl.uniform1f(u.uL, i); this.los();
      u = this.nimm('WEICH', b, this.z[i].t); gl.uniform2f(u.uR, 0, 1); gl.uniform1f(u.uS, [3.3, 5.6, 8.6][i]); gl.uniform1f(u.uL, 0); this.los();
    });
    const u = this.nimm('ENDE', null, this.summe.t);
    this.b.forEach((b, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.uniform1i(u[`uB${i + 1}`], i + 1); });
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1f(u.uGluehen, this.look.gluehen ?? 1); gl.uniform1f(u.uVig, this.look.vignette ?? 0.12); gl.uniform1f(u.uKorn, this.look.korn ?? 1.6); gl.uniform1f(u.uZeit, Math.floor(f) % 97);
    this.los(); gl.finish();
  }
  /** Kleines Bild zum Messen der Bewegung. */
  probe(zeichne: (m: Motor, f: number) => void, f: number): Float32Array {
    const gl = this.gl; this.kamera({}); this.look = {}; zeichne(this, f);
    gl.bindTexture(gl.TEXTURE_2D, this.bild.t); gl.generateMipmap(gl.TEXTURE_2D);
    const z = this.b[2]; const u = this.nimm('KIPP', z, this.bild.t); gl.uniform2f(u.uK, 0, 0); gl.uniform1f(u.uAnteil, 1); gl.uniform1f(u.uEng, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); this.los();
    const a = new Float32Array(z.w * z.h * 4); gl.readPixels(0, 0, z.w, z.h, gl.RGBA, gl.FLOAT, a); return a;
  }
}
