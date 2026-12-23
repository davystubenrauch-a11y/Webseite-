import dreh from './posen/handy-dreh.json';
import lieg from './posen/handy-lieg.json';
import auf from './posen/laptop-auf.json';
import fahrt from './posen/laptop-fahrt.json';
import platte from './posen/platte-weiss.json';

/** Bahnen der Studio-Aufnahmen (studio/posen.py). Die Bilder liegen in public/studio/pose/ und nicht im Repository. */
export type Bahn = {readonly w: number; readonly h: number; readonly ecken: readonly (readonly (readonly number[])[])[]; readonly boden: readonly (readonly (readonly number[])[])[]};
export type Reihe = 'handy-dreh' | 'handy-lieg' | 'laptop-auf' | 'laptop-fahrt' | 'platte';
export const POSEN: Record<Reihe, Bahn> = {'handy-dreh': dreh, 'handy-lieg': lieg, 'laptop-auf': auf, 'laptop-fahrt': fahrt, platte};
/** Bilder, die für die Stelle p gebraucht werden. */
export const poseBilder = (reihe: Reihe, p: number): string[] => {
  const n = POSEN[reihe].ecken.length; const i = Math.min(n - 2, Math.floor(Math.min(1, Math.max(0, p)) * (n - 1)));
  return (reihe === 'platte' ? ['platte-weiss', 'platte-schwarz'] : [reihe]).flatMap((r) => [i, i + 1].map((j) => `studio/pose/${r}/${String(j).padStart(2, '0')}.webp`));
};

/** 3 × 3, zeilenweise. */
export type M3 = readonly number[];
export const mal = (a: M3, b: M3): M3 => [0, 1, 2].flatMap((r) => [0, 1, 2].map((s) => a[r * 3] * b[s] + a[r * 3 + 1] * b[3 + s] + a[r * 3 + 2] * b[6 + s]));
export const umkehr = (m: M3): M3 => {
  const [a, b, c, d, e, f, g, h, i] = m; const [A, B, C] = [e * i - f * h, f * g - d * i, d * h - e * g]; const D = a * A + b * B + c * C;
  return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((v) => v / D);
};
/** Einheitsquadrat (oben links, oben rechts, unten rechts, unten links) → Viereck. */
export const homografie = (q: readonly (readonly number[])[]): M3 => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q; const [dx, dy] = [x0 - x1 + x2 - x3, y0 - y1 + y2 - y3]; const [a, b, c, d] = [x1 - x2, x3 - x2, y1 - y2, y3 - y2]; const D = a * d - b * c; const g = (dx * d - b * dy) / D; const h = (a * dy - dx * c) / D;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1];
};
