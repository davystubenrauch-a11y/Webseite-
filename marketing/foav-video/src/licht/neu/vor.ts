import {EASE} from '../../tokens/foav-motion-tokens';
import type {Ctx, Lichtfarben, Motor} from '../motor';
import {breite, deck, feder, kasten, klemme, lauf, misch, passend, schein, wort} from '../werkzeug';

/** Gemeinsames der Vorführ-Filme: helle Fläche, weiche Schatten, Zeiger, ein Ding mit Zuständen. */
export const HELL = '#F4F4F7';
export const TIEF = '#07080C';
export const TINTE = '#111217';
export type Zustand = {readonly at: number; readonly x?: number; readonly y: number; readonly w: number; readonly h: number; readonly r: number; readonly farbe: readonly [number, number, number, number]};
export type Lage = {x: number; y: number; w: number; h: number; r: number; dreh: number; farbe: string};

/** Ein Ding geht federnd durch seine Zustände: erst zieht die Breite, dann die Höhe, es kippt leicht und schwingt aus. */
export const lage = (f: number, st: readonly Zustand[], tempo = 13, daempf = 0.7): Lage => {
  const s0 = st[0]; const l = {x: s0.x ?? 540, y: s0.y, w: s0.w, h: s0.h, r: s0.r, dreh: 0}; const k = [...s0.farbe];
  for (let i = 1; i < st.length; i++) {
    const [a, b] = [st[i - 1], st[i]]; const t = f - b.at; if (t <= 0) break;
    const p = feder(t, tempo, daempf); const q = feder(t - 2, tempo * 0.94, daempf); const weich = klemme(feder(t, tempo, 1));
    l.x += ((b.x ?? 540) - (a.x ?? 540)) * p; l.y += (b.y - a.y) * p; l.w += (b.w - a.w) * p; l.h += (b.h - a.h) * q; l.r += (b.r - a.r) * weich;
    l.dreh += (i % 2 ? 1 : -1) * 0.075 * Math.exp(-t / 9) * Math.sin(t / 5.2); b.farbe.forEach((v, n) => { k[n] += (v - a.farbe[n]) * weich; });
  }
  return {...l, w: Math.max(1, l.w), h: Math.max(1, l.h), r: Math.max(0, l.r), farbe: `rgba(${k.slice(0, 3).map(Math.round).join(',')},${klemme(k[3])})`};
};
/** Körper mit zwei Schatten (dicht am Rand und weit unten) und feiner Lichtkante. */
export const koerper = (c: Ctx, l: Lage, o: {schatten?: number; kante?: string} = {}) => {
  const s = o.schatten ?? 1; const g = klemme(Math.min(l.w, l.h) / 500, 0.25, 1);
  c.save(); c.fillStyle = l.farbe;
  for (const [b, y, a] of [[130, 60, 0.13], [36, 14, 0.08], [5, 2, 0.07]] as const) { c.shadowColor = `rgba(20,24,48,${a * s})`; c.shadowBlur = b * g; c.shadowOffsetY = y * g; kasten(c, 0, 0, l.w, l.h, l.r); c.fill(); }
  c.shadowColor = 'transparent'; if (o.kante) { c.strokeStyle = o.kante; c.lineWidth = 2; kasten(c, 0, 0, l.w - 2, l.h - 2, l.r - 1); c.stroke(); } c.restore();
};
/** Inhalt eines Zustands: wird beim Kommen scharf und beim Gehen unscharf, nie nur durchsichtig. */
export const inhalt = (c: Ctx, f: number, at: number, bis: number, male: () => void, dauer = 12) => {
  const p = lauf(f, at, at + dauer, EASE.out); const q = lauf(f, bis, bis + 8); if (p <= 0 || q >= 1) return;
  c.save(); c.globalAlpha *= p * (1 - q); const u = (1 - p) * 16 + q * 14; if (u > 0.4) c.filter = `blur(${u.toFixed(1)}px)`; c.scale(1 - 0.06 * (1 - p) + 0.04 * q, 1 - 0.06 * (1 - p) + 0.04 * q); male(); c.restore();
};
/** Mauszeiger. druck 0…1. */
export const zeiger = (c: Ctx, x: number, y: number, a: number, druck = 0, s = 1) => {
  if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); const k = 3.1 * s * (1 - 0.16 * druck); c.scale(k, k);
  c.beginPath(); for (const [i, [px, py]] of ([[0, 0], [0, 25], [6.2, 19.4], [10.2, 28.4], [14.4, 26.5], [10.5, 17.8], [18.4, 17.4]] as const).entries()) (i ? c.lineTo(px, py) : c.moveTo(px, py)); c.closePath();
  c.lineJoin = 'round'; c.shadowColor = 'rgba(10,12,30,.35)'; c.shadowBlur = 16; c.shadowOffsetY = 8; c.strokeStyle = '#fff'; c.lineWidth = 4.4; c.stroke(); c.shadowColor = 'transparent'; c.fillStyle = '#0B0C10'; c.fill(); c.restore();
};
/** Lebendiger Farbhof hinter einem Ding: mehrere weiche Flecken, die umeinander ziehen. */
export const hof = (m: Motor, f: number, x: number, y: number, r: number, farben: readonly string[], a: number) => {
  if (a <= 0.01) return; m.malen((c) => farben.forEach((k, i) => { const w = f / 46 + (i * 6.283) / farben.length; schein(c, x + Math.cos(w) * r * 0.42, y + Math.sin(w * 1.13) * r * 0.46, r * (0.95 + 0.12 * Math.sin(f / 31 + i * 2)), k, a); }));
};
/** Ruhige Zeile: Wörter setzen sich nacheinander aus der Unschärfe, die ganze Zeile bleibt mittig. */
export const zeile = (c: Ctx, f: number, zeilen: readonly string[], o: {at: number; out?: number; y: number; size: number; farbe: string; w?: number; max?: number; schritt?: number}) => {
  const size = passend(zeilen, o.size, o.max ?? 860, o.w ?? 600); let n = 0; const out = o.out ?? 1e6;
  zeilen.forEach((z, r) => { const ws = z.split(' '); const lue = size * 0.24; const b = ws.map((k) => breite(k, size, o.w ?? 600)); let x = 540 - (b.reduce((a, v) => a + v, 0) + lue * (ws.length - 1)) / 2;
    ws.forEach((k, i) => { const t = f - o.at - n * (o.schritt ?? 5); const q = lauf(f, out + n * 1.5, out + n * 1.5 + 13, EASE.in); n++; const mx = x + b[i] / 2; x += b[i] + lue; if (t <= 0 || q >= 1) return; const p = feder(t, 14, 0.78); const s = lauf(t, 0, 16, EASE.out);
      c.save(); c.globalAlpha *= s * (1 - q); const u = (1 - s) * 18 + q * 16; if (u > 0.4) c.filter = `blur(${u.toFixed(1)}px)`; c.translate(mx, o.y + r * size * 1.1 + (1 - p) * size * 0.55 - q * size * 0.35); wort(c, k, 0, 0, size, o.farbe, {w: o.w}); c.restore(); }); });
};
export const druck = (f: number, at: number) => lauf(f, at - 7, at) * (1 - feder(f - at, 20, 0.6));
export const tint = (hex: string, a = 1): [number, number, number, number] => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16), a];
export {deck, misch};

// ── Raum, Licht und Schluss (ab „Sonne“) ──
export const LICHT: Lichtfarben = {tief: '#1B46D8', mitte: '#4F8DFF', warm: '#FF7A45', weiss: '#EAF3FF'};
/** Heller für dunklen Grund. */
export const LICHT_NACHT: Lichtfarben = {tief: '#3E6DF5', mitte: '#86B2FF', warm: '#FF8A55', weiss: '#F2F7FF'};
/** Sehr hell: für Lichtschrift auf Fotos und dunklem Grund. */
export const LICHT_HELL: Lichtfarben = {tief: '#79A3FF', mitte: '#B4CEFF', warm: '#FFB48C', weiss: '#FFFFFF'};
export type P3 = readonly [number, number, number];
/** Punkt im Raum → Bühne. Drehung um y, dann x, Kamera im Abstand 2600. */
export const raumPunkt = ([x, y, z]: P3, dy: number, dx: number, ox = 540, oy = 960, s = 1): [number, number] => { const a = x * Math.cos(dy) + z * Math.sin(dy); const b = -x * Math.sin(dy) + z * Math.cos(dy); const c = y * Math.cos(dx) - b * Math.sin(dx); const d = y * Math.sin(dx) + b * Math.cos(dx); const k = (2600 / Math.max(120, 2600 - d)) * s; return [ox + a * k, oy + c * k]; };
export const tafel = (w: number, h: number, z: number, dy: number, dx: number, o: {x?: number; y?: number; ox?: number; oy?: number; s?: number; eigen?: number} = {}) => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => { const e = o.eigen ?? 0; const u = (i * w) / 2; return raumPunkt([(o.x ?? 0) + u * Math.cos(e), (o.y ?? 0) + (j * h) / 2, z - u * Math.sin(e)], dy, dx, o.ox, o.oy, o.s); });
/** Zeilen aus lebendigem Licht, Buchstaben steigen nacheinander auf. */
export const lichtzeilen = (m: Motor, f: number, zeilen: readonly string[], o: {at: number; out?: number; y: number; size: number; farben?: Lichtfarben; max?: number; hoehe?: number}) => { const out = o.out ?? 1e6; if (f < o.at || f > out + 24) return; const size = passend(zeilen, o.size, o.max ?? 900, 800); const q = lauf(f, out, out + 18, EASE.in);
  m.lichtschrift((c) => { let n = 0; zeilen.forEach((z, r) => { const x0 = 540 - breite(z, size, 800, -0.045) / 2; [...z].forEach((k, i) => { const t = f - o.at - n++ * 1.6; const p = feder(t, 12.5, 0.7); if (t <= 0) return; c.save(); c.globalAlpha = klemme(p * 1.5) * (1 - q); wort(c, k, x0 + breite(z.slice(0, i), size, 800, -0.045), o.y + r * size * (o.hoehe ?? 0.98) + (1 - p) * size - q * 160, size, '#FFF', {aus: 'left', w: 800, spur: -0.045}); c.restore(); }); }); }, {zeit: f / 40, farben: o.farben ?? LICHT_HELL, skala: size * 1.25, tiefe: size / 17}); };
/** FOAV aus Licht. `zeichen` malt einen Buchstaben als Figur (Mitte 0/0, Höhe 1); an: Buchstabe der Figur, p: Auftritt 0…1. */
export const lichtMarke = (m: Motor, f: number, at: number, ab: number, figur?: {readonly i: number; readonly malt: (c: Ctx, p: number) => void; readonly b: number}, size = 210) => { if (f < at || f > ab + 24) return; const q = lauf(f, ab, ab + 20, EASE.in); const ks = [...'FOAV']; const b = ks.map((k, i) => (figur?.i === i ? figur.b * size : breite(k, size, 800, -0.02))); const l = size * 0.09; const x0 = 540 - (b.reduce((a, v) => a + v, 0) + l * 3) / 2;
  m.lichtschrift((c) => { let x = x0; ks.forEach((k, i) => { const p = feder(f - at - i * 4, 11.5, 0.72); const mx = x + b[i] / 2; x += b[i] + l; if (p <= 0) return; c.save(); c.globalAlpha = klemme(p * 1.5) * (1 - q); c.translate(misch(540, mx, p), 960 + (1 - p) * 60); if (figur?.i === i) { c.scale(size, size); c.fillStyle = '#FFF'; figur.malt(c, klemme(p)); } else wort(c, k, 0, 0, size, '#FFF', {w: 800, spur: -0.02}); c.restore(); }); }, {zeit: f / 42, farben: LICHT_NACHT, skala: 260, tiefe: 11}); };
export const kreisfrei = (c: Ctx, x: number, y: number, r: number) => { c.beginPath(); c.rect(-60, -60, 1200, 2040); if (r > 0) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2, true); } c.fill('evenodd'); };
