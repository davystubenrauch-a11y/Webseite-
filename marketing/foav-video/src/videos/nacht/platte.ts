import {PI, type Buehne} from './basis';
/** Echte Platte aus dem Studio (studio/posen.py, scripts/platte_druck.py): 31 Stellungen von −90° bis 90°. Zwischen zwei Stellungen wird über die Zwischenbilder gemischt. */
export const platteDatei = (farbe: 'w' | 's', i: number, logo = '') => `photos/platte-dreh/${farbe}${String(i).padStart(2, '0')}${logo && '-' + logo}.webp`;
export const reihe = (farbe: 'w' | 's', logo = '') => Array.from({length: 27}, (_, k) => k + 2).filter((i) => !logo || i % 2).map((i) => platteDatei(farbe, i, logo));
/** winkel in Grad, −84 … 84. */
export const platte = (b: Buehne, farbe: 'w' | 's', winkel: number, x: number, y: number, gr: number, o: {logo?: string; alpha?: number; rz?: number; schatten?: number} = {}) => {
  const m = b.motor, p = (Math.max(-78, Math.min(78, winkel)) + 90) / 6, r = (m.nr * .618034) % 1; let i = Math.floor(p + r); if (o.logo) i = 2 * Math.floor((p - 1) / 2 + r) + 1; i = Math.max(o.logo ? 3 : 2, Math.min(o.logo ? 27 : 28, i));
  const c = Math.max(.08, Math.cos(winkel * PI / 180)); if (o.schatten) m.schatten({x, y: y + gr * .02, w: gr * .8 * c, h: gr * .8, r: gr * .4 * c, alpha: o.alpha ?? 1}, o.schatten, gr * .1, gr * .05);
  m.ausschnitt(platteDatei(farbe, i, o.logo), gr, gr, {x, y, alpha: o.alpha, rz: o.rz});
};
