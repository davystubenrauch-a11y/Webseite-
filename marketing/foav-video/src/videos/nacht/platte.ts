import {PI, type Buehne} from './basis';
/** Echte Platte aus dem Studio (studio/posen.py, scripts/platte_druck.py): 31 Stellungen von −90° bis 90°. Zwischen zwei Stellungen wird über die Zwischenbilder gemischt. */
export const platteDatei = (farbe: 'w' | 's', i: number, logo = '') => `photos/platte-dreh/${farbe}${String(i).padStart(2, '0')}${logo && '-' + logo}.webp`;
export const reihe = (farbe: 'w' | 's', logo = '') => Array.from({length: 27}, (_, k) => k + 2).filter((i) => !logo || i % 2).map((i) => platteDatei(farbe, i, logo));
/** Umriss der Platte beim Winkel g, gemessen an den Studio-Bildern: halbe Breite (Scheibe + Kante), Neigung und Mitte, als Anteil des Bildes. */
const umriss = (g: number) => { const a = g * PI / 180, s = Math.sin(a); return {breit: .857 * Math.cos(a) + .041 * Math.abs(s), scher: .176 * s, mitte: .499 - .0135 * Math.sin(2 * a)}; };
/** winkel in Grad, −90 … 90. Die Bilder liegen nur alle 6° vor: Jedes wird auf den Umriss des genauen Winkels gezogen, sonst stehen in schnellen Drehungen zwei Stellungen übereinander. */
export const platte = (b: Buehne, farbe: 'w' | 's', winkel: number, x: number, y: number, gr: number, o: {logo?: string; alpha?: number; rz?: number; schatten?: number} = {}) => {
  const g = Math.max(-90, Math.min(90, winkel)), m = b.motor, p = (g + 90) / 6, r = (m.nr * .618034) % 1; let i = Math.floor(p + r); if (o.logo) i = 2 * Math.floor((p - 1) / 2 + r) + 1; i = Math.max(o.logo ? 3 : 2, Math.min(o.logo ? 27 : 28, i));
  const c = Math.max(.08, Math.cos(g * PI / 180)); if (o.schatten) m.schatten({x, y: y + gr * .02, w: gr * .8 * c, h: gr * .8, r: gr * .4 * c, alpha: o.alpha ?? 1}, o.schatten, gr * .1, gr * .05);
  // Auf der Kante steht die Platte senkrecht: Nur so geht Vorderseite nahtlos in Rückseite über
  const ist = umriss(-90 + 6 * i), soll = umriss(g), t = Math.max(0, Math.min(1, (Math.abs(g) - 38) / 50)), gerade = 1 - t * t * (3 - 2 * t), k = soll.breit / ist.breit, scher = soll.scher * gerade - ist.scher * k;
  m.ausschnitt(platteDatei(farbe, i, o.logo), gr * k, gr, {x: x + gr * ((soll.mitte - .5) * gerade - (ist.mitte - .5) * k), y, alpha: o.alpha, rz: o.rz, scher});
};
