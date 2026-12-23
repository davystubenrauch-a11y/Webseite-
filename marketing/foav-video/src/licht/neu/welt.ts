import type {Bilder} from '../Buehne';
import type {Ctx, Geraet, Motor} from '../motor';
import {poseBilder, type Reihe} from '../posen';
import {breite, deck, feder, fuelle, haken, kasten, klemme, lauf, misch, wort} from '../werkzeug';

/** Gemeinsames der sechs umgebauten Filme: Bildschirme, Seiten erfundener Betriebe, Schriftreihen, Schatten. */
export const M = 540;
export const W = '#FFFFFF';
export const D = '#0B0D12';
export const NACHT = '#0A0F1E';
export const [TEAL, BLAU, HELLBLAU, APRIKOSE] = ['#1FA79B', '#3F74D9', '#86A9E6', '#F29A66'];
const SERIF = 'Instrument Serif';
export const platz = (n: number) => `screens/morgenduft/platz-${String(1 + (((Math.floor(n) % 60) + 60) % 60)).padStart(2, '0')}.jpg`;
export const strasse = (n: number) => `screens/morgenduft/strasse-${String(1 + (((Math.floor(n) % 66) + 66) % 66)).padStart(2, '0')}.jpg`;
export const klip = (name: string, n: number, max: number) => `studio/klip/${name}/${String(klemme(Math.round(n), 0, max)).padStart(4, '0')}.jpg`;

/** Clip läuft vor und wieder zurück, nie mit Sprung und nie eingefroren. */
export const pendel = (name: string, n: number, max: number) => { const v = ((n % (2 * max)) + 2 * max) % (2 * max); return klip(name, v > max ? 2 * max - v : v, max); };

/** Statusleiste auf dem Handy (Breite 1000). */
export const status = (c: Ctx, farbe: string, zeit = '14:32') => {
  c.save(); c.scale(1000 / 393, 1000 / 393); wort(c, zeit, 55, 31, 17, farbe, {spur: -0.01}); c.fillStyle = farbe;
  [0, 1, 2, 3].forEach((i) => { c.beginPath(); c.roundRect(290 + i * 5, 34 - i * 2.6 - 3, 3.2, 3 + i * 2.6, 0.9); c.fill(); });
  c.globalAlpha *= 0.45; c.strokeStyle = farbe; c.lineWidth = 1.1; c.beginPath(); c.roundRect(319, 24, 25, 12.5, 3.8); c.stroke(); c.globalAlpha /= 0.45; c.beginPath(); c.roundRect(321, 26, 21, 8.5, 2.2); c.fill(); c.restore();
};
export const griff = (c: Ctx, farbe: string) => { c.fillStyle = farbe; kasten(c, 500, 2134, 356, 13, 7); c.fill(); };
const zeilen = (c: Ctx, z: readonly string[], x: number, y: number, size: number, farbe: string, fam?: string, abstand = 0.94) => z.forEach((t, i) => wort(c, t, x, y + i * size * abstand, size, farbe, fam ? {aus: 'left', w: 400, spur: -0.035, fam} : {aus: 'left', w: 700, spur: -0.055}));
const knopf = (c: Ctx, t: string, x: number, y: number, w: number, grund: string, farbe: string, s = 1, h = 150) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = grund; kasten(c, 0, 0, w, h, h / 2); c.fill(); wort(c, t, 0, 0, h * 0.36, farbe); c.restore(); };
const foto = (c: Ctx, b: ImageBitmap, x: number, y: number, w: number, h: number, r: number, o: {ox?: number; oy?: number; z?: number} = {}) => { c.save(); kasten(c, x + w / 2, y + h / 2, w, h, r); c.clip(); fuelle(c, b, x + w / 2, y + h / 2, w, h, o); c.restore(); };
const verlauf = (c: Ctx, h: number, st: readonly (readonly [number, number])[], farbe = D) => { const g = c.createLinearGradient(0, 0, 0, h); st.forEach(([p, a]) => g.addColorStop(p, deck(farbe, a))); c.fillStyle = g; c.fillRect(0, 0, 1000, h); };

/** Morgenduft: Regen hinter dem Fenster, läuft wie ein Film. an = Aufbau der Überschrift 0…1, tipp = Knopf gedrückt. */
export const morgenduft = (c: Ctx, f: number, bild: Bilder, o: {an?: number; tipp?: number; zeit?: string; knopf?: string; satz?: readonly string[]} = {}) => {
  c.fillStyle = D; c.fillRect(0, 0, 1000, 2170); fuelle(c, bild(strasse(f / 3)), 500, 1085, 1000, 2170, {z: 1.04 + 0.02 * Math.sin(f / 90)});
  verlauf(c, 2170, [[0, 0.6], [0.45, 0.1], [1, 0.72]]); status(c, W, o.zeit);
  wort(c, 'Morgenduft', 72, 236, 82, W, {aus: 'left', w: 400, spur: -0.02, fam: SERIF}); wort(c, 'Karte', 928, 240, 42, W, {aus: 'right', w: 500, spur: -0.01});
  const an = o.an ?? 1; (o.satz ?? ['Draußen Regen.', 'Drinnen Kuchen.']).forEach((z, i) => { const p = klemme(an * 1.6 - i * 0.4); c.save(); c.globalAlpha = p; wort(c, z, 72, 470 + i * 150 + (1 - p) * 90, 162, W, {aus: 'left', w: 400, spur: -0.035, fam: SERIF}); c.restore(); });
  knopf(c, o.knopf ?? 'Platz wählen', 500, 1910, 856, '#F4E9D8', '#2A1B12', 1 - 0.05 * (o.tipp ?? 0), 176); griff(c, W);
};
export const BETRIEBE = ['Kruste', 'Hanghaus', 'Wasserwerk', 'Morgenduft', 'Rösterei', 'Altbau'] as const;
export const BETRIEB_BILDER = ['photos/clip-makro.jpg', 'photos/neubau/hoch-abend.jpg', 'photos/ring/bad.jpg', 'photos/clip-milch.jpg', 'photos/wohnung-nachher-licht.jpg'] as const;
/** Startseiten erfundener Betriebe fürs Handy (1000 × 2170), jede eigen gestaltet. */
export const seite = (c: Ctx, i: number, f: number, bild: Bilder) => {
  const b = (n: number) => bild(BETRIEB_BILDER[n]); const z = 1.1 + 0.05 * Math.sin(f / 70 + i); c.save(); c.beginPath(); c.rect(0, 0, 1000, 2170); c.clip();
  const kopf = (n: string, farbe: string) => { wort(c, n, 72, 236, 62, farbe, {aus: 'left', w: 700}); c.strokeStyle = farbe; c.lineWidth = 8; c.lineCap = 'round'; for (const y of [226, 250]) { c.beginPath(); c.moveTo(856, y); c.lineTo(928, y); c.stroke(); } };
  switch (i % 6) {
    case 0: c.fillStyle = APRIKOSE; c.fillRect(0, 0, 1000, 2170); foto(c, b(0), 0, 1010, 1000, 1160, 0, {z}); kopf('Kruste', D); zeilen(c, ['Noch', 'warm.'], 58, 480, 330, D); knopf(c, 'Vorbestellen', 330, 1950, 520, D, W); break;
    case 1: fuelle(c, b(1), 500, 1085, 1000, 2170, {z}); verlauf(c, 2170, [[0, 0.5], [0.5, 0], [1, 0.4]]); kopf('Hanghaus', W); zeilen(c, ['Wohnen', 'am Hang.'], 62, 450, 218, W); knopf(c, 'Projekt anfragen', 500, 1950, 856, W, D, 1, 170); break;
    case 2: c.fillStyle = TEAL; c.fillRect(0, 0, 1000, 2170); foto(c, b(2), 72, 900, 856, 1120, 420, {z}); kopf('Wasserwerk', W); zeilen(c, ['Dein Bad.', 'Neu.'], 62, 430, 214, W); knopf(c, 'Termin', 728, 1950, 400, D, W); break;
    case 3: morgenduft(c, f, bild); break;
    case 4: c.fillStyle = HELLBLAU; c.fillRect(0, 0, 1000, 2170); foto(c, b(3), 130, 940, 1100, 1100, 550, {z, oy: 0.62}); kopf('Rösterei Nord', D); zeilen(c, ['Erst', 'Kaffee.'], 58, 450, 280, D); knopf(c, 'Bohnen', 290, 1950, 440, D, W); break;
    default: c.fillStyle = '#F4F2ED'; c.fillRect(0, 0, 1000, 2170); foto(c, b(4), 72, 330, 856, 1080, 40, {z}); kopf('Altbau 12', D); zeilen(c, ['Hell. Hoch.', 'Daheim.'], 66, 1530, 196, D, SERIF); knopf(c, 'Besichtigen', 330, 1960, 520, BLAU, W); break;
  }
  if (i % 6 !== 3) { const farbe = [D, W, W, W, D, D][i % 6]; status(c, farbe); griff(c, farbe); } c.restore();
};
/** Seite als Karte auf der Bühne. */
export const seitenkarte = (c: Ctx, i: number, f: number, bild: Bilder, x: number, y: number, w: number, o: {dreh?: number; a?: number; r?: number; h?: number} = {}) => { const s = w / 1000; const h = o.h ?? 2170 * s; c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); if (o.dreh) c.rotate(o.dreh); kasten(c, 0, 0, w, h, o.r ?? w * 0.11); c.clip(); c.scale(s, s); c.translate(-500, -1085); seite(c, i, f, bild); c.restore(); };
export const seitenBilder = (f: number) => [...BETRIEB_BILDER, strasse(f / 3)];

/** Buchung als Mitteilung. */
export const mitteilung = (c: Ctx, x: number, y: number, w: number, titel: string, text: string, farbe: string, p = 1, dunkel = false) => {
  if (p <= 0.01) return; const s = w / 860; c.save(); c.translate(x, y); c.scale(s * (0.86 + 0.14 * p), s * (0.86 + 0.14 * p)); c.globalAlpha *= klemme(p * 1.6); c.shadowColor = 'rgba(8,14,34,.30)'; c.shadowBlur = 60 * s; c.shadowOffsetY = 26 * s; c.fillStyle = dunkel ? '#1B2030' : W; kasten(c, 0, 0, 860, 168, 50); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = farbe; kasten(c, -346, 0, 104, 104, 32); c.fill(); haken(c, -346, 0, 74, W, klemme(p * 1.4 - 0.3), 0.13); wort(c, titel, -262, -26, 50, dunkel ? W : D, {aus: 'left'}); wort(c, text, -262, 34, 37, deck(dunkel ? W : D, 0.58), {aus: 'left', w: 450, spur: -0.02}); c.restore();
};

/** Riesige Wortreihen, die gegeneinander laufen (Vorlagen „FLOW“, „FAST“). */
export const reihen = (c: Ctx, t: string, farbe: string, o: {y: number; size: number; n: number; lauf: number; an?: (i: number) => number; w?: number; hoehe?: number; dicht?: (i: number) => number}) => {
  const satz = `${t} `; const b = breite(satz, o.size, o.w ?? 700, -0.05) + o.size * 0.06;
  for (let i = 0; i < o.n; i++) { const p = o.an ? o.an(i) : 1; if (p <= 0) continue; const y = o.y + (i - (o.n - 1) / 2) * o.size * (o.hoehe ?? 0.86); const v = (((i % 2 ? -1 : 1) * o.lauf + i * b * 0.37) % b + b) % b; c.save(); c.globalAlpha *= klemme(p) * (o.dicht ? o.dicht(i) : 1); c.beginPath(); c.rect(-400, y - o.size * 0.5, 1900, o.size); c.clip(); for (let x = v - b * 2; x < 1500; x += b) wort(c, t, x, y + (1 - p) * o.size, o.size, farbe, {aus: 'left', w: o.w ?? 700, spur: -0.05}); c.restore(); }
};

/** Weicher Schatten unter einem Gerät: Umriss des Bildschirms, versetzt und verwischt. */
export const schatten = (m: Motor, q: Pick<Geraet, 'reihe' | 'p' | 'x' | 'y' | 'h' | 'dreh'>, o: {dx?: number; dy?: number; weich?: number; a?: number; farbe?: string} = {}) => {
  const e = m.ecken(q); m.malen((c) => { c.filter = `blur(${o.weich ?? 60}px)`; c.globalAlpha = o.a ?? 0.35; c.fillStyle = o.farbe ?? '#060A18'; c.translate(o.dx ?? 30, o.dy ?? 90); c.beginPath(); e.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); });
};
/** Zeiger als weicher Fingerdruck. */
export const druckpunkt = (c: Ctx, x: number, y: number, f: number, at: number, farbe = W, r = 74) => { const p = lauf(f, at - 14, at); const q = lauf(f, at, at + 26); if (p <= 0 || q >= 1) return; c.save(); c.fillStyle = deck(farbe, 0.42 * p * (1 - q)); c.strokeStyle = deck(farbe, 0.95 * p * (1 - q)); c.lineWidth = r * 0.06; c.beginPath(); c.arc(x, y, r * (1.5 - 0.5 * p + 0.9 * q), 0, 7); c.fill(); c.stroke(); c.restore(); };

/** Bahn eines Geräts mit den Bildern, die es dafür braucht. */
export type Bahn = {readonly reihe: Reihe; readonly p: number; readonly x: number; readonly y: number; readonly h: number; readonly dreh?: number; readonly da: boolean};
export const bahnBilder = (b: Bahn) => (b.da ? poseBilder(b.reihe, b.p) : []);
/** Schluss: FOAV klein, Buchstaben federn auf. */
export const marke = (c: Ctx, f: number, at: number, ab: number, farbe: string, y = 960, size = 190) => {
  const ks = ['F', 'O', 'A', 'V']; const b = ks.map((k) => breite(k, size, 600, 0)); const e = size * 0.05; let x = M - (b.reduce((a, v) => a + v, 0) + e * 3) / 2;
  ks.forEach((k, i) => { const p = feder(f - at - i * 4, 15, 0.72); const q = lauf(f, ab + i * 2, ab + i * 2 + 14); const mx = x + b[i] / 2; x += b[i] + e; if (p <= 0 || q >= 1) return; c.save(); c.globalAlpha = klemme(p * 1.5) * (1 - q); c.translate(misch(M, mx, p), y + (1 - p) * 90 - q * 70); c.scale(0.6 + 0.4 * p, 0.6 + 0.4 * p); wort(c, k, 0, 0, size, farbe, {spur: 0}); c.restore(); });
};
