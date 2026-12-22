import {EASE, REEL} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import type {Zeichner} from './geraete';
import {kasten, text} from './schirme';

/**
 * Beispielseite des erfundenen Cafés „Morgenduft“, je Frame gezeichnet:
 * 1. Draußen: Regen vor dem Fenster, darüber die Marke. 2. Scrollen fliegt durch die Scheibe hinein.
 * 3. Drinnen steht an jedem Tisch, ob er frei ist. 4. Nach dem Tipp sitzt man auf dem gewählten Platz. 5. Zurück nach draußen.
 */
export const SEITE = {w: 1512, h: 982, faktor: 2} as const;
const {w: W, h: H} = SEITE;
const T = REEL.web.seite;
const C = REEL.stil;
type Ctx = CanvasRenderingContext2D;
/** Anzahl der Einzelbilder je Clip (30 Bilder pro Sekunde), Reihenfolge der Bilderliste. */
export const CLIPS = {strasse: 66, raum: 64, platz: 60} as const;
/** Clip-Bild zum Frame; am Ende läuft der Clip rückwärts weiter, damit er nie stehen bleibt. */
export const clipBild = <B,>(liste: readonly B[], frame: number, ab: number): B => {
  const n = liste.length - 1;
  const i = Math.max(0, Math.floor((frame - ab) / 2)) % (2 * n);
  return liste[i <= n ? i : 2 * n - i];
};
/** Tische im Raum-Clip als Anteil des Bildes; wandern mit der Kamerafahrt mit. */
export const tische = (frame: number) => {
  const q = Math.min(CLIPS.raum - 1, Math.max(0, (frame - T.raumAb) / 2)) * 0.8 - 5.6;
  return {fenster: [0.84 - q * 0.0015, 0.556 + q * 0.00015], bank: [0.72 - q * 0.0019, 0.582 + q * 0.00026], theke: [0.36 - q * 0.0025, 0.5]} as const;
};
/** Schild über einem Tisch: Punkt am Tisch, Linie, Pille. */
export const tischSchild = (c: Ctx, p: number, x: number, y: number, hub: number, name: string, frei: boolean, g: number, gewaehlt = 0, dx = 0) => {
  if (p <= 0) {
    return;
  }
  c.save();
  c.globalAlpha = Math.min(1, p * 1.6) * (frei ? 1 : 0.85);
  const oben = y - hub * p;
  c.strokeStyle = C.butter;
  c.lineWidth = 0.1 * g;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, oben);
  c.stroke();
  c.fillStyle = frei ? REEL.farbe.glut.lichter[1].farbe : C.butter;
  c.beginPath();
  c.arc(x, y, 0.32 * g, 0, Math.PI * 2);
  c.fill();
  c.font = `600 ${g}px Geist`;
  const status = frei ? 'frei' : 'belegt';
  const bn = c.measureText(name).width;
  const b = bn + c.measureText(status).width + g * 2.5;
  const h = g * 2.3;
  c.translate(x + dx, oben - h / 2);
  c.scale(0.8 + 0.2 * p - 0.05 * gewaehlt, 0.8 + 0.2 * p - 0.05 * gewaehlt);
  kasten(c, -b / 2, -h / 2, b, h, h / 2, gewaehlt > 0 ? REEL.farbe.glut.lichter[1].farbe : frei ? C.butter : 'rgba(42,21,11,0.82)');
  const hell = gewaehlt > 0 || !frei;
  text(c, name, -b / 2 + g, g * 0.35, g, 600, hell ? C.butter : C.kaffee);
  text(c, status, b / 2 - g, g * 0.35, g, 500, hell ? C.butter : '#C9480C', 'right');
  c.restore();
};

const schrift = (c: Ctx, size: number) => {
  c.font = `400 ${size}px 'Instrument Serif'`;
};
/** Zeile, die hinter einer Kante hervorfährt; Buchstaben nacheinander. */
const zeile = (c: Ctx, t: string, x: number, y: number, size: number, farbe: string, p: (i: number) => number, spreizung = 0) => {
  schrift(c, size);
  c.textAlign = 'left';
  c.fillStyle = farbe;
  const mitte = x + c.measureText(t).width / 2;
  c.save();
  c.beginPath();
  c.rect(-W, y - size * 0.86, 3 * W, size * 1.14);
  c.clip();
  [...t].forEach((b, i) => {
    const bx = x + c.measureText(t.slice(0, i)).width;
    c.fillText(b, bx + (bx - mitte) * spreizung, y + (1 - p(i)) * size * 1.15);
  });
  c.restore();
};
const verlauf = (c: Ctx, stufen: readonly (readonly [number, number])[], rgb = '16,9,8') => {
  const g = c.createLinearGradient(0, 0, 0, H);
  stufen.forEach(([o, a]) => g.addColorStop(o, `rgba(${rgb},${a})`));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
};
/** Hochformat-Clip füllt die Breite; `top` = oberer Bildrand als Anteil der Bildhöhe, Vergrößerung um einen Bildpunkt. */
const BH = (W * 1912) / 1080;
const film = (c: Ctx, img: CanvasImageSource, top: number, s = 1, fx = 0.5, fy = 0.5) => {
  const px = fx * W;
  const py = (fy - top) * BH;
  c.drawImage(img, px - fx * W * s, py - fy * BH * s, W * s, BH * s);
};

const draussen = (c: Ctx, frame: number, tief: number, img: CanvasImageSource, an: number, heim: boolean) => {
  const da = ramp(frame, an - 10, an + 60, 0, 1, EASE.out);
  film(c, img, 0.27 + tief * 0.12, (1.12 - 0.12 * da) * Math.exp(tief * 1.35), 0.55, 0.52);
  const ruhe = 1 - Math.min(1, tief * 2.4);
  c.globalAlpha = ruhe;
  verlauf(c, [[0, 0.34], [0.45, 0], [0.7, 0], [1, 0.5]]);
  c.globalAlpha = 1;
  if (ruhe <= 0) {
    return;
  }
  schrift(c, 100);
  const size = (100 * 1420) / c.measureText('Morgenduft').width;
  c.globalAlpha = ruhe;
  zeile(c, 'Morgenduft', 40, 410, size, C.butter, (i) => ramp(frame, an + i * 2, an + 26 + i * 2, 0, 1, EASE.out), tief * 0.9);
  c.globalAlpha = ruhe * ramp(frame, an + 14, an + 34, 0, 1, EASE.out);
  let mx = 56;
  ['Karte', 'Frühstück', 'Räume', 'Kontakt'].forEach((p) => {
    text(c, p, mx, 72, 20, 550, C.butter);
    mx += c.measureText(p).width + 40;
  });
  kasten(c, W - 56 - 212, 38, 212, 54, 27, C.butter);
  text(c, 'Platz aussuchen', W - 56 - 106, 71.5, 18.5, 600, C.kaffee, 'center');
  schrift(c, 78);
  c.textAlign = 'left';
  c.fillStyle = C.butter;
  c.fillText(heim ? 'Bis heute Abend.' : 'Draußen Regen.', 56, heim ? 910 : 834);
  if (!heim) {
    c.fillText('Drinnen dein Platz.', 56, 910);
  }
  c.globalAlpha = 1;
};

let zwischen: HTMLCanvasElement | null = null;
/** Zeichnet eine Szene in eine weich begrenzte, wachsende Öffnung (kein Überblenden: Der neue Raum öffnet sich von einem Punkt aus). */
const oeffnung = (c: Ctx, p: number, x: number, y: number, szene: (c: Ctx) => void) => {
  if (p <= 0) {
    return;
  }
  if (p >= 1) {
    szene(c);
    return;
  }
  zwischen ??= document.createElement('canvas');
  zwischen.width = W;
  zwischen.height = H;
  const z = zwischen.getContext('2d')!;
  szene(z);
  const r = 1750 * p;
  const g = z.createRadialGradient(x, y, r * 0.62, x, y, r);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  z.globalCompositeOperation = 'destination-in';
  z.fillStyle = g;
  z.fillRect(0, 0, W, H);
  c.drawImage(zwischen, 0, 0, W, H);
};

const RAUM_TOP = 0.3;
const drinnen = (frame: number, img: CanvasImageSource) => (c: Ctx) => {
  const s = 1.3 - 0.27 * ramp(frame, T.tief[0] + 14, T.tief[1] + 26, 0, 1, EASE.out);
  film(c, img, RAUM_TOP, s, 0.6, 0.5);
  verlauf(c, [[0, 0.78], [0.42, 0.2], [0.7, 0], [1, 0.4]]);
  const ort = ([x, y]: readonly [number, number]) => [(0.6 + (x - 0.6) * s) * W, (0.5 - RAUM_TOP + (y - 0.5) * s) * BH] as const;
  const t = tische(frame);
  const an = T.tief[1] - 6;
  const w = ramp(frame, T.platz[0] - 14, T.platz[0] - 6, 0, 1, EASE.out);
  const p = (i: number) => ramp(frame, an + i * 5, an + 20 + i * 5, 0, 1, EASE.out);
  tischSchild(c, p(0), ...ort(t.theke), 90, 'Theke', false, 34);
  tischSchild(c, p(1), ...ort(t.bank), 50, 'Samtbank', true, 38, 0, -190);
  tischSchild(c, p(2), ...ort(t.fenster), 160, 'Am Fenster', true, 38, w);
  zeile(c, 'Wo willst du sitzen?', 52, 212, 190, C.butter, (n) => ramp(frame, an - 6 + n, an + 14 + n, 0, 1, EASE.out));
};
const amPlatz = (frame: number, img: CanvasImageSource) => (c: Ctx) => {
  film(c, img, 0.44, 1.12 - 0.1 * ramp(frame, T.platz[0], T.platz[1] + 40, 0, 1, EASE.out), 0.5, 0.6);
  verlauf(c, [[0, 0.55], [0.5, 0.05], [1, 0.3]]);
  zeile(c, 'Dein Platz.', 52, 290, 300, C.butter, (n) => ramp(frame, T.platz[0] + 6 + n, T.platz[0] + 28 + n, 0, 1, EASE.out));
};

export const morgenduft: Zeichner = (c, frame, bilder) => {
  const strasse = bilder.slice(0, CLIPS.strasse);
  const raum = bilder.slice(CLIPS.strasse, CLIPS.strasse + CLIPS.raum);
  const platz = bilder.slice(CLIPS.strasse + CLIPS.raum);
  const heim = frame >= T.heim[0];
  const tief = heim ? 0 : ramp(frame, T.tief[0], T.tief[1], 0, 1, EASE.inOut);
  if (heim) {
    amPlatz(frame, clipBild(platz, frame, T.platz[0]))(c);
    oeffnung(c, ramp(frame, T.heim[0], T.heim[1], 0, 1, EASE.out), W / 2, H * 0.4, (z) => draussen(z, frame, 0, clipBild(strasse, frame, T.an - 10), T.heim[0] + 6, true));
    return;
  }
  draussen(c, frame, tief, clipBild(strasse, frame, T.an - 10), T.an, false);
  oeffnung(c, ramp(tief, 0.35, 1, 0, 1, EASE.out), W * 0.55, H * 0.5, drinnen(frame, clipBild(raum, frame, T.raumAb)));
  oeffnung(c, ramp(frame, T.platz[0], T.platz[1], 0, 1, EASE.out), W * 0.8, H * 0.6, amPlatz(frame, clipBild(platz, frame, T.platz[0])));
};
