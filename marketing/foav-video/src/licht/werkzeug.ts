import {CANVAS, EASE, TYPE} from '../tokens/foav-motion-tokens';
import type {Ctx, Motor} from './motor';

/** Werkzeuge der Licht-Filme: Federn, Bahnen und bewegte Schrift auf Canvas. */
export type Kurve = (t: number) => number;
export const klemme = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const misch = (a: number, b: number, p: number) => a + (b - a) * p;
export const lauf = (f: number, von: number, bis: number, kurve: Kurve = EASE.inOut) => kurve(klemme((f - von) / Math.max(1e-6, bis - von)));
export const rein = (f: number, at: number, d = 24) => lauf(f, at, at + d, EASE.out);
export const raus = (f: number, at: number, d = 14) => lauf(f, at, at + d, EASE.in);
/** Fenster: 0 → 1 → 0. */
export const fenster = (f: number, at: number, bis: number, d = 18, e = 12) => rein(f, at, d) * (1 - raus(f, bis, e));
/** Gedämpfte Feder von 0 auf 1. w = Tempo, z = Dämpfung. */
export const feder = (t: number, w = 15, z = 0.7) => {
  if (t <= 0) return 0;
  const s = t / CANVAS.fps;
  if (z >= 1) return 1 - Math.exp(-w * s) * (1 + w * s);
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(d * s) + ((z * w) / d) * Math.sin(d * s));
};
export type Stufen = readonly (readonly [number, number])[];
export const zug = (f: number, st: Stufen, w?: number, z?: number) => st.reduce((a, [at, v], i) => (i ? a + (v - st[i - 1][1]) * feder(f - at, w, z) : v), 0);
/** Weiche Bahn durch Punkte [Frame, Wert], ohne Halt an den Stützen. */
export const kurve = (f: number, st: Stufen) => {
  const n = st.length;
  if (f <= st[0][0]) return st[0][1];
  if (f >= st[n - 1][0]) return st[n - 1][1];
  let i = 0;
  while (f > st[i + 1][0]) i++;
  const s = (k: number) => (st[k + 1][1] - st[k][1]) / (st[k + 1][0] - st[k][0]);
  const m = (k: number) => { if (k === 0 || k === n - 1) return 0; const [a, b] = [s(k - 1), s(k)]; return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = st[i + 1][0] - st[i][0]; const t = (f - st[i][0]) / h; const [t2, t3] = [t * t, t * t * t];
  return (2 * t3 - 3 * t2 + 1) * st[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * st[i + 1][1] + (t3 - t2) * h * m(i + 1);
};
const zahl = (c: string) => (c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number));
export const farbmix = (a: string, b: string, p: number) => { const [x, y] = [zahl(a), zahl(b)]; const q = klemme(p); return `rgb(${x.map((v, i) => Math.round(misch(v ** 2.2, y[i] ** 2.2, q) ** (1 / 2.2))).join(',')})`; };
export const deck = (c: string, a: number) => `rgba(${zahl(c).join(',')},${klemme(a)})`;

// ── Schrift ──
const maß = new Map<string, number>();
let mc: Ctx | null = null;
export const satz = (c: Ctx, size: number, w = 600, spur = -0.045, fam: string = TYPE.family) => { c.font = `${w} ${size}px ${fam}`; c.letterSpacing = `${spur * size}px`; c.textBaseline = 'alphabetic'; };
export const breite = (t: string, size: number, w = 600, spur = -0.045, fam: string = TYPE.family) => {
  const k = `${t}|${w}|${spur}|${fam}`;
  let v = maß.get(k);
  if (v === undefined) { mc ??= new OffscreenCanvas(4, 4).getContext('2d') as Ctx; satz(mc, 200, w, spur, fam); v = mc.measureText(t).width / 200; maß.set(k, v); }
  return v * size;
};
export const passend = (zeilen: readonly string[], size: number, max = 800, w = 600) => Math.min(size, ...zeilen.map((z) => (size * max) / breite(z, size, w)));
type T = {readonly at: number; readonly out?: number; readonly size: number; readonly x?: number; readonly y: number; readonly farbe: string; readonly w?: number; readonly max?: number};
/** Zeichnet mit Mitte der Schrifthöhe auf y. */
export const wort = (c: Ctx, t: string, x: number, y: number, size: number, farbe: string | CanvasGradient, o: {w?: number; spur?: number; fam?: string; aus?: CanvasTextAlign} = {}) => { satz(c, size, o.w ?? 600, o.spur ?? -0.045, o.fam); c.textAlign = o.aus ?? 'center'; c.fillStyle = farbe; c.fillText(t, x + ((o.aus ?? 'center') === 'center' ? ((o.spur ?? -0.045) * size) / 2 : 0), y + size * 0.355); };
const mitUnschaerfe = (c: Ctx, u: number, a: number, m: () => void) => { if (a <= 0.003) return; c.save(); c.globalAlpha *= a; if (u > 0.4) c.filter = `blur(${u.toFixed(2)}px)`; m(); c.restore(); };
/** Wörter federn einzeln herein, die Zeile rückt nach. */
export const hops = (c: Ctx, f: number, zeilen: readonly string[], {at, out = 1e6, size: s0, x = 540, y, farbe, w = 600, max = 800}: T, schritt = 6) => {
  if (f < at || f > out + 30) return;
  const size = passend(zeilen, s0, max, w); const lue = size * 0.22; let n = 0;
  zeilen.forEach((z, r) => {
    const ws = z.split(' '); const start = n; n += ws.length;
    const b = ws.map((k) => breite(k, size, w)); const da = ws.map((_, i) => feder(f - at - (start + i) * schritt, 24, 0.92));
    let lx = x - b.reduce((a, v, i) => a + (v + (i ? lue : 0)) * da[i], 0) / 2;
    ws.forEach((k, i) => {
      const t = f - at - (start + i) * schritt; const p = feder(t, 17, 0.55); const q = raus(f, out + (start + i) * 1.5, 16);
      const links = lx + (i ? lue * da[i] : 0); lx = links + b[i] * da[i];
      if (t > 0 && q < 1) mitUnschaerfe(c, (1 - klemme(t / 12)) ** 2 * 16 + q * 18, klemme(t / 8) * (1 - q), () => { c.translate(links + b[i] / 2, y + r * size * 1.04 + (1 - p) * size * 0.7 - q * size * 0.45); c.scale(1 - 0.12 * q, 1 - 0.12 * q); wort(c, k, 0, 0, size, farbe, {w}); });
    });
  });
};
/** Buchstaben werden nacheinander scharf und setzen sich. */
export const schaerfe = (c: Ctx, f: number, zeilen: readonly string[], {at, out = 1e6, size: s0, x = 540, y, farbe, w = 600, max = 800}: T, schritt = 1.6) => {
  if (f < at || f > out + 40) return;
  const size = passend(zeilen, s0, max, w); let n = 0;
  zeilen.forEach((z, r) => {
    const x0 = x - breite(z, size, w) / 2;
    [...z].forEach((k, i) => {
      const t = f - at - n * schritt; const q = raus(f, out + n * 0.7, 16); n++;
      if (k === ' ' || t <= 0 || q >= 1) return;
      const p = lauf(t, 0, 26, EASE.out); const px = x0 + breite(z.slice(0, i + 1), size, w) - breite(k, size, w) / 2;
      mitUnschaerfe(c, (1 - p) * 26 + q * 22, klemme(t / 14) * (1 - q), () => { c.translate(px, y + r * size * 1.04 + (1 - p) * size * 0.18 - q * size * 0.12); c.scale(1 + 0.28 * (1 - p), 1 + 0.28 * (1 - p)); wort(c, k, 0, 0, size, farbe, {w}); });
    });
  });
};
/** Ein Wort rollt weiter zum nächsten. */
export const walze = (c: Ctx, f: number, worte: readonly (readonly [number, string])[], {out = 1e6, size: s0, x = 540, y, farbe, w = 600, max = 800}: Omit<T, 'at'>) => {
  const size = passend(worte.map(([, k]) => k), s0, max, w);
  worte.forEach(([at, k], i) => {
    const ende = worte[i + 1]?.[0] ?? out; if (f < at || f > ende + 34) return;
    const p = feder(f - at, 19, 0.62); const q = feder(f - ende, 19, 0.95); const l = 1 - p - q; const a = klemme(1.15 - Math.abs(l) * 1.25);
    mitUnschaerfe(c, Math.abs(l) * 20, a, () => { c.translate(x, y + l * size * 1.05); c.scale(1, 1 - 0.35 * klemme(Math.abs(l))); wort(c, k, 0, 0, size, farbe, {w}); });
  });
};
export const kasten = (c: Ctx, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x - w / 2, y - h / 2, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); };
/** Bild füllt ein Rechteck; ort = Bildpunkt (0…1), der in der Mitte liegen möchte, z = Vergrößerung. */
export const fuelle = (c: Ctx, b: ImageBitmap, x: number, y: number, w: number, h: number, o: {ox?: number; oy?: number; z?: number} = {}) => {
  const s = Math.max(w / b.width, h / b.height) * (o.z ?? 1); const [sw, sh] = [w / s, h / s];
  c.drawImage(b, klemme((o.ox ?? 0.5) * b.width - sw / 2, 0, b.width - sw), klemme((o.oy ?? 0.5) * b.height - sh / 2, 0, b.height - sh), sw, sh, x - w / 2, y - h / 2, w, h);
};
export const schein = (c: Ctx, x: number, y: number, r: number, farbe: string, a: number) => { const g = c.createRadialGradient(x, y, 0, x, y, r); for (const [p, v] of [[0, 1], [0.25, 0.72], [0.5, 0.33], [0.75, 0.09], [1, 0]]) g.addColorStop(p, deck(farbe, a * v)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
export const haken = (c: Ctx, x: number, y: number, s: number, farbe: string, p: number, dick = 0.11) => {
  if (p <= 0) return; const P = [[-0.32, 0.02], [-0.09, 0.25], [0.34, -0.22]].map(([a, b]) => [x + a * s, y + b * s]); const [l1, l2] = [Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), Math.hypot(P[2][0] - P[1][0], P[2][1] - P[1][1])];
  c.save(); c.strokeStyle = farbe; c.lineWidth = s * dick; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([(l1 + l2) * klemme(p), 1e4]); c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.lineTo(P[2][0], P[2][1]); c.stroke(); c.restore();
};
/** Licht schreibt: Ein glühender Streifen fährt durch die Zeile und lässt sie stehen, beim Abgang löscht er sie. */
export const glueh = (m: Motor, f: number, zeilen: readonly string[], {at, out = 1e6, size: s0, x = 540, y, farbe, w = 600, max = 800}: T, glut: string, dauer = 34) => {
  if (f < at - 2 || f > out + dauer + zeilen.length * 7) return;
  const size = passend(zeilen, s0, max, w);
  zeilen.forEach((z, r) => {
    const b = breite(z, size, w); const [a, e] = [x - b / 2 - 190, x + b / 2 + 190]; const an = misch(a, e, lauf(f, at + r * 7, at + r * 7 + dauer)); const ab = misch(a, e, lauf(f, out + r * 5, out + r * 5 + dauer - 6)); const yy = y + r * size * 1.04;
    const p = (v: number) => klemme((v - a) / (e - a)); const zeichne = (stopps: readonly (readonly [number, string])[]) => (c: Ctx) => { const g = c.createLinearGradient(a, 0, e, 0); stopps.forEach(([v, k]) => g.addColorStop(p(v), k)); wort(c, z, x, yy, size, g, {w}); };
    if (an > a && ab < e) m.malen(zeichne([[ab - 60, deck(farbe, 0)], [ab + 70, deck(farbe, 1)], [an - 90, deck(farbe, 1)], [an + 20, deck(farbe, 0)]]));
    for (const k of [an, ab]) if (k > a + 1 && k < e - 1) m.leuchten(zeichne([[k - 170, deck(glut, 0)], [k - 20, deck(glut, 1)], [k + 14, deck(glut, 0)]]), 2.6);
  });
};
/** Schnitt: Die Zeile kommt in drei Streifen von links und rechts und rastet ein, beim Abgang fährt sie auseinander. */
export const schnitt = (c: Ctx, f: number, zeilen: readonly string[], {at, out = 1e6, size: s0, x = 540, y, farbe, w = 600, max = 800}: T, dauer = 26) => {
  if (f < at || f > out + 34) return;
  const size = passend(zeilen, s0, max, w);
  zeilen.forEach((z, r) => {
    const b = breite(z, size, w); const yy = y + r * size * 1.04; const [oben, hoch] = [yy - size * 0.52, size * 1.08];
    for (let i = 0; i < 3; i++) {
      const p = lauf(f, at + i * 3 + r * 4, at + i * 3 + r * 4 + dauer, EASE.out); const q = lauf(f, out + i * 2 + r * 2, out + i * 2 + r * 2 + 20, EASE.in); if (p <= 0 || q >= 1) continue;
      const s = (i + r) % 2 ? 1 : -1; const lage = [0, 0.4, 0.62, 1];
      c.save(); c.beginPath(); c.rect(x - b / 2 - size * 0.06, oben + hoch * lage[i] - 0.4, b + size * 0.12, hoch * (lage[i + 1] - lage[i]) + 0.8); c.clip();
      wort(c, z, x + s * (b + size * 0.2) * (1 - p - q), yy, size, farbe, {w}); c.restore();
    }
  });
};
/** Kante: Buchstaben steigen hinter einer unsichtbaren Kante auf und ziehen nach oben ab. */
export const steigt = (c: Ctx, f: number, zeilen: readonly string[], {at, out = 1e6, size: s0, x = 540, y, farbe, w = 600, max = 800}: T, schritt = 1.7) => {
  if (f < at || f > out + 46) return;
  const size = passend(zeilen, s0, max, w); let n = 0;
  zeilen.forEach((z, r) => {
    const b = breite(z, size, w); const x0 = x - b / 2; const yy = y + r * size * 1.04;
    c.save(); c.beginPath(); c.rect(x0 - size * 0.1, yy - size * 0.55, b + size * 0.2, size * 1.14); c.clip();
    [...z].forEach((k, i) => {
      const p = feder(f - at - n * schritt, 15, 0.86); const q = lauf(f, out + n * 0.8, out + n * 0.8 + 18, EASE.in); n++;
      if (k === ' ' || p <= 0 || q >= 1) return;
      const px = x0 + breite(z.slice(0, i + 1), size, w) - breite(k, size, w) / 2;
      c.save(); c.translate(px, yy + (1 - p - q) * size * 1.14); c.rotate((1 - p) * 0.16); wort(c, k, 0, 0, size, farbe, {w}); c.restore();
    });
    c.restore();
  });
};
