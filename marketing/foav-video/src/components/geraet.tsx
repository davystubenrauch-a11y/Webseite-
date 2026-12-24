import React from 'react';
import {Img, staticFile} from 'remotion';
import {POSEN, homografie, type Reihe} from '../licht/posen';

/** Gerät aus dem Studio (Blender, freigestellt): Handy oder Laptop als Bildfolge, der Bildschirm-Inhalt liegt per Homografie auf dem Glas. Ursprung: Klar.tsx. */
const kl = (v: number) => Math.min(1, Math.max(0, v)); const mix = (a: number, b: number, t: number) => a + (b - a) * t;
type P2 = readonly [number, number];
const viereck = (reihe: Reihe, p: number, x: number, y: number, breite: number): {q: P2[]; s: number; i: number; t: number; l: number; o: number} => {
  const b = POSEN[reihe]; const n = b.ecken.length; const pp = kl(p) * (n - 1); const i = Math.min(n - 2, Math.floor(pp)); const t = pp - i; const s = breite / b.w; const l = x - (b.w * s) / 2; const o = y - (b.h * s) / 2;
  return {q: b.ecken[i].map((e, k) => [mix(e[0], b.ecken[i + 1][k][0], t) * s, mix(e[1], b.ecken[i + 1][k][1], t) * s] as const), s, i, t, l, o};
};
/** Gerät aus dem Studio (freigestellt gerechnet); nur der Bildschirm wird gezeichnet und liegt per Homografie auf dem Glas. */
export const Geraet: React.FC<{reihe: Reihe; p: number; x: number; y: number; breite: number; W: number; H: number; radius?: number; an?: number; opacity?: number; neig?: number; children: React.ReactNode}> = ({reihe, p, x, y, breite, W, H, radius = 0, an = 1, opacity = 1, neig = 0, children}) => {
  const b = POSEN[reihe]; const v = viereck(reihe, p, x, y, breite); const h = homografie(v.q); const bild = (j: number) => staticFile(`studio/pose/${reihe}/${String(j).padStart(2, '0')}.webp`);
  const m = `matrix3d(${h[0] / W},${h[3] / W},0,${h[6] / W}, ${h[1] / H},${h[4] / H},0,${h[7] / H}, 0,0,1,0, ${h[2]},${h[5]},0,${h[8]})`;
  return (
    <div style={{position: 'absolute', left: v.l, top: v.o, width: b.w * v.s, height: b.h * v.s, opacity, transform: `rotate(${neig}deg)`, filter: 'drop-shadow(0 46px 50px rgba(8,12,30,.34))'}}>
      <Img src={bild(v.i)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
      {v.t > 0.02 && <Img src={bild(v.i + 1)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: v.t}} />}
      {an > 0.01 && <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: m, overflow: 'hidden', borderRadius: radius, mixBlendMode: 'screen', opacity: an, background: '#000'}}>{children}</div>}
    </div>
  );
};
