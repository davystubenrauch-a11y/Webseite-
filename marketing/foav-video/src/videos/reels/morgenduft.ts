import {EASE, REEL} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import type {Zeichner} from './geraete';
import {kasten, text} from './schirme';

/**
 * Beispielseite des erfundenen Cafés „Morgenduft“ am Laptop, je Frame gezeichnet:
 * 1. Riesige Marke, davor schwebt ein Croissant. 2. Scrollen fliegt in das Croissant hinein (Makro-Film).
 * 3. Der Raum schiebt sich herauf, mit Reservierung. 4. Zurück zum Anfang.
 */
export const SEITE = {w: 1512, h: 982, faktor: 2} as const;
const {w: W, h: H} = SEITE;
const T = REEL.web.seite;
const C = REEL.stil;
const BR = 1440;
type Ctx = CanvasRenderingContext2D;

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

const start = (c: Ctx, frame: number, tief: number, croissant: CanvasImageSource, an: number) => {
  const g = c.createRadialGradient(W / 2, 560, 60, W / 2, 560, 1050);
  g.addColorStop(0, '#FFF4E2');
  g.addColorStop(0.42, C.butter);
  g.addColorStop(1, C.ofen);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  schrift(c, 100);
  const size = (100 * BR) / c.measureText('Morgenduft').width;
  zeile(c, 'Morgenduft', (W - BR) / 2 - 4, 418, size, C.kaffee, (i) => ramp(frame, an + i * 2, an + 26 + i * 2, 0, 1, EASE.out), tief * 0.9);

  const rand = 1 - Math.min(1, tief * 3);
  if (rand > 0) {
    c.globalAlpha = rand * ramp(frame, an + 14, an + 34, 0, 1, EASE.out);
    let mx = 56;
    ['Karte', 'Frühstück', 'Unser Ofen', 'Kontakt'].forEach((p) => {
      text(c, p, mx, 72, 19, 550, C.kaffee);
      mx += c.measureText(p).width + 40;
    });
    kasten(c, W - 56 - 212, 38, 212, 54, 27, C.kaffee);
    text(c, 'Tisch reservieren', W - 56 - 106, 71.5, 18, 600, C.butter, 'center');
    schrift(c, 52);
    c.textAlign = 'left';
    c.fillStyle = C.kaffee;
    c.fillText('Frisch aus dem Ofen.', 56, 850);
    c.fillText('Jeden Morgen.', 56, 902);
    text(c, 'Croissants, Kaffee und ein', W - 56, 872, 21, 500, C.kaffee, 'right');
    text(c, 'Platz am Fenster.', W - 56, 900, 21, 500, C.kaffee, 'right');
    c.globalAlpha = 1;
  }

  // Croissant: fällt sanft ein, schwebt, wächst beim Scrollen über den Bildschirm hinaus.
  const da = ramp(frame, an + 2, an + 40, 0, 1, EASE.out);
  const img = croissant as HTMLImageElement;
  const k = (600 / img.width) * (0.72 + 0.28 * da) * Math.exp(tief * 1.9);
  c.save();
  c.translate(W / 2 + 66 - tief * 90, 668 - tief * 110 + (1 - da) * -760 + Math.sin(frame / 26) * 9);
  c.rotate((1 - da) * -0.9 + Math.sin(frame / 38) * 0.035 + 0.2 + tief * 0.5);
  c.shadowColor = 'rgba(84,40,12,0.42)';
  c.shadowBlur = 110;
  c.shadowOffsetY = 110 * (1 - tief * 0.6);
  c.drawImage(img, (-img.width * k) / 2, (-img.height * k) / 2, img.width * k, img.height * k);
  c.restore();
};

const makroSzene = (c: Ctx, frame: number, tief: number, makro: readonly CanvasImageSource[]) => {
  const p = ramp(tief, 0.5, 1, 0, 1, EASE.out);
  if (p <= 0) {
    return;
  }
  const i = Math.max(0, Math.min(makro.length - 1, Math.floor((frame - T.tief[0]) / 2)));
  const s = 1.32 - 0.24 * p - Math.max(0, frame - T.tief[1]) * 0.0008;
  c.save();
  c.beginPath();
  c.arc(W / 2, H / 2, 940 * p, 0, Math.PI * 2);
  c.clip();
  c.drawImage(makro[i], (W - W * s) / 2, (H - H * s) / 2, W * s, H * s);
  const g = c.createLinearGradient(0, H, 0, 180);
  g.addColorStop(0, 'rgba(42,21,11,0.86)');
  g.addColorStop(1, 'rgba(42,21,11,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const an = T.tief[1] - 20;
  zeile(c, 'Schicht', 56, 712, 250, C.butter, (n) => ramp(frame, an + n, an + 20 + n, 0, 1, EASE.out));
  zeile(c, 'für Schicht.', 56, 918, 250, C.butter, (n) => ramp(frame, an + 4 + n, an + 24 + n, 0, 1, EASE.out));
  c.restore();
};

const raumSzene = (c: Ctx, frame: number, hoch: number, raum: CanvasImageSource) => {
  if (hoch <= 0) {
    return;
  }
  const top = H * (1 - hoch);
  c.save();
  c.beginPath();
  c.roundRect(0, top, W, H + 60, 56 * (1 - hoch));
  c.clip();
  const s = 1.16 - 0.1 * hoch + Math.sin(frame / 60) * 0.008;
  c.drawImage(raum, (W - W * s) / 2, top - 30 - 160 * (1 - hoch), W * s, ((W * 1000) / 1536) * s);
  const g = c.createLinearGradient(0, top, 0, top + H);
  g.addColorStop(0, 'rgba(42,21,11,0.62)');
  g.addColorStop(0.5, 'rgba(42,21,11,0.12)');
  g.addColorStop(1, 'rgba(42,21,11,0.5)');
  c.fillStyle = g;
  c.fillRect(0, top, W, H);
  schrift(c, 200);
  c.textAlign = 'center';
  c.fillStyle = C.butter;
  c.fillText('Dein Platz ist frei.', W / 2, top + 270);
  kasten(c, 256, top + 800, 1000, 112, 56, C.butter);
  ['Heute', '19:00', '2 Personen'].forEach((t, i) => text(c, t, 330 + i * 190, top + 866, 27, 550, C.kaffee));
  kasten(c, 952, top + 812, 292, 88, 44, C.kaffee);
  text(c, 'Tisch reservieren', 1098, top + 865, 25, 600, C.butter, 'center');
  c.restore();
};

export const morgenduft: Zeichner = (c, frame, [croissant, raum, ...makro]) => {
  const heim = frame >= T.heim[0];
  const tief = heim ? 0 : ramp(frame, T.tief[0], T.tief[1], 0, 1, EASE.inOut);
  start(c, frame, tief, croissant, heim ? T.heim[0] + 8 : T.an);
  makroSzene(c, frame, tief, makro);
  raumSzene(c, frame, heim ? 1 - ramp(frame, T.heim[0], T.heim[1], 0, 1, EASE.inOut) : ramp(frame, T.raum[0], T.raum[1], 0, 1, EASE.inOut), raum);
};
