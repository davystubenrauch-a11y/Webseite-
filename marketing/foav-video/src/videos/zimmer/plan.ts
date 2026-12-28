import {EASE, LVOR} from '../../tokens/foav-motion-tokens';

/** Ablauf des Films „Zimmer“ (Renderings): Zeiten, Texte und Kamerafahrt. Einheit im Raum: Meter, Auge des Fotografen = Nullpunkt. */
export const T = LVOR.zimmer;
export const kl = (v: number) => Math.min(1, Math.max(0, v));
export const lauf = (f: number, a: number, b: number, e: (t: number) => number = EASE.inOut) => e(kl((f - a) / (b - a)));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** gedämpfte Feder ab Bild a: 0 → 1 mit kleinem Überschwingen */
export const feder = (f: number, a: number, takt = 13, dampf = 0.62) => {
  if (f <= a) return 0; const t = (f - a) / 60; const w = takt; const wd = w * Math.sqrt(1 - dampf * dampf);
  return 1 - Math.exp(-dampf * w * t) * (Math.cos(wd * t) + ((dampf * w) / wd) * Math.sin(wd * t));
};

/** [Text, x, Grundlinie y, Größe, an, aus, Ebene (h = hinter dem Raum, v = davor)] Mitte des Bildes = 540. */
export const TEXTE: readonly (readonly [string, number, number, number, number, number, 'h' | 'v'])[] = [
  ['Welche', 540, 318, 150, -60, T.wahl - 6, 'v'], ['nimmst du?', 540, 458, 150, -52, T.wahl - 2, 'v'],
  ['Die. Klar.', 540, 400, 170, T.wahl + 14, T.dreh - 6, 'v'],
  ['Ist dieselbe.', 540, 400, 158, T.halt - 8, T.foto - 16, 'v'],
  ['Ein Foto', 540, 400, 180, T.foto - 4, T.tief + 40, 'v'], ['wird ein Raum.', 540, 400, 140, T.tief + 56, T.rein + 4, 'v'],
  ['Und jetzt?', 540, 430, 170, T.raus + 34, T.flach - 14, 'v'],
  ['Aus einem Handyfoto.', 540, 1560, 74, T.raus + 74, T.flach - 18, 'v'], ['foav.de', 540, 1640, 46, T.raus + 92, T.flach - 14, 'v'],
  ['Welche', 540, 318, 150, T.frames - 62, T.frames + 90, 'v'], ['nimmst du?', 540, 458, 150, T.frames - 54, T.frames + 90, 'v'],
];

/** Kamera: [Bild, Auge x, y, z, Ziel x, y, z, Brennweite in Bildpunkten, Rollen in Grad] */
type K = readonly [number, number, number, number, number, number, number, number, number];
const M = -5.85; // Mitte des Raums in der Tiefe
export const KAMERA: readonly K[] = [
  [0, 0, 0.3, 4.6, 0, 0.3, -3.7, 2300, 0],
  [T.foto, 0, 0.3, 4.4, 0, 0.3, -3.7, 2300, 0],
  [T.tief + 6, 0.5, 0.5, 4.6, 0, 0.28, -3.9, 2300, 0],
  [T.tief + 92, 6.6, 4.0, 4.4, 0, 0.15, M, 2050, 0],
  [T.rein - 34, 3.6, 5.6, 5.0, 0, 0.05, M, 2050, 0],
  [T.rein + 20, 0.9, 2.0, 3.8, 0, 0.0, M, 1800, 0],
  [T.drin, -0.05, 0, 0, -0.05, -0.3, -8, 1570, 0],
  [T.voll, -0.05, 0, 0, -0.04, -0.36, -8, 1660, 0],
  [T.raus, -0.05, 0, 0, -0.04, -0.36, -8, 1670, 0],
  [T.raus + 62, 0.9, 1.7, 4.8, 0, 0.0, M, 1950, 0],
  [T.raus + 128, 2.6, 2.9, 6.2, 0, 0.2, M, 2150, 0],
  [T.flach - 4, 1.9, 2.6, 6.6, 0, 0.25, M, 2200, 0],
  [T.flach + 60, 0, 0.3, 4.8, 0, 0.3, -3.7, 2300, 0],
  [T.frames, 0, 0.3, 4.6, 0, 0.3, -3.7, 2300, 0],
];
const HART: readonly number[] = [T.drin, T.voll, T.raus]; // hier steht die Kamera kurz still (genau am Standpunkt des Fotografen)
/** Hermite durch alle Punkte: keine Knicke, an den harten Punkten Tempo null. */
export const kamera = (f: number) => {
  let i = 0; while (i < KAMERA.length - 2 && f >= KAMERA[i + 1][0]) i++;
  const p = KAMERA[i], q = KAMERA[i + 1], a = KAMERA[Math.max(0, i - 1)], b = KAMERA[Math.min(KAMERA.length - 1, i + 2)];
  const h = q[0] - p[0]; const t = kl((f - p[0]) / h); const t2 = t * t, t3 = t2 * t;
  const steig = (l: K, m: K, r: K, k: number) => {
    if (HART.includes(m[0]) || l === m || r === m) return 0;
    const s1 = (m[k] - l[k]) / (m[0] - l[0]), s2 = (r[k] - m[k]) / (r[0] - m[0]);
    return s1 * s2 <= 0 ? 0 : (2 * s1 * s2) / (s1 + s2); // monoton, schwingt nie über
  };
  return Array.from({length: 8}, (_, n) => { const k = n + 1; const m0 = steig(a, p, q, k) * h, m1 = steig(p, q, b, k) * h;
    return (2 * t3 - 3 * t2 + 1) * p[k] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * q[k] + (t3 - t2) * m1; });
};

/** Karten im Zustand „Foto“: Mitte x/y, Tiefe, Drehung (Grad) und Größe. l = leer, e = eingerichtet. */
export const karten = (f: number) => {
  const w = (f / T.frames) * Math.PI * 2; // Schweben, passt am Loop genau aneinander
  const zurueck = lauf(f, T.flach + 14, T.frames - 6, EASE.out);
  const vorn = feder(f, T.wahl, 11, 0.7) * (1 - zurueck);
  // Zögern: mal drängt sich die eine vor, mal die andere
  const stups = (a: number) => feder(f, a, 15, 0.5) - feder(f, a + 24, 13, 0.7);
  const sl = stups(14), se = stups(46);
  const drehen = f < T.dreh ? 0 : lauf(f, T.dreh, T.halt + 14, EASE.out);
  const e = {x: mix(0.62, 0, vorn), y: mix(-1.3 + 0.1 * se, -0.2, vorn), z: mix(0.15 + 0.55 * se - 0.35 * sl, 0, vorn), ry: mix(-13 + 11 * se, 0, vorn) + 2.4 * Math.sin(w * 3) * (1 - vorn), rx: mix(-3, 0, vorn) + 1.6 * Math.cos(w * 2) * (1 - vorn), rz: mix(2.5, 0, vorn), g: mix(0.72, 1, vorn)};
  const l = {x: -0.62, y: 0.36 - 0.1 * sl, z: mix(-0.35 + 0.7 * sl - 0.35 * se, -4.5, vorn), ry: 13 - 11 * sl + 2.4 * Math.sin(w * 3 + 1), rx: 3 + 1.6 * Math.cos(w * 2 + 1), rz: -2.5, g: 0.72};
  return {e, l, vorn, drehen};
};
