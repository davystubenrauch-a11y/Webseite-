import {COLOR, EASE, REEL} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import type {Zeichner} from './geraete';
import {SCHIRM, bild, finger, grau, griff, kasten, status, text} from './schirme';

/** Bildschirminhalte der Geräte-Reels (logische Punkte 393 × 852). Alles hängt nur vom Frame ab. */
const {w: W, h: H} = SCHIRM;
const BLAU = REEL.klar.akzent;
type Ctx = CanvasRenderingContext2D;

/** Rahmen, der sich um eine Stelle legt (Wort im Bild nennt den Mangel). */
const rahmen = (c: Ctx, frame: number, at: number, bis: number, x: number, y: number, w: number, h: number) => {
  const p = ramp(frame, at - 6, at + 12, 0, 1, EASE.out) * (1 - ramp(frame, bis - 10, bis, 0, 1, EASE.in));
  if (p <= 0) {
    return;
  }
  const m = (1 - p) * 14;
  c.globalAlpha = p;
  c.fillStyle = 'rgba(47,107,255,0.1)';
  c.strokeStyle = BLAU;
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(x - m, y - m, w + 2 * m, h + 2 * m, 12);
  c.fill();
  c.stroke();
  c.globalAlpha = 1;
};

const WT = REEL.web.t;
/** Alte Seite: winzige Schrift, volle Seite, Cookie-Banner. Drei Rahmen zeigen, woran es liegt. */
export const alteSeite: Zeichner = (c, frame, [seite]) => {
  c.drawImage(seite, 0, 0, W, H);
  const [a, b, d] = WT.spots;
  rahmen(c, frame, a, b, 8, 56, W - 16, 38);
  rahmen(c, frame, b, d, 8, 98, W - 16, 216);
  rahmen(c, frame, d, WT.down, 12, 520, W - 24, 176);
  status(c, COLOR.obsidian);
};

/** Neue Seite: ein Tipp auf den Knopf, die Bestätigung schiebt sich von unten herein. */
export const neueSeite: Zeichner = (c, frame, [seite]) => {
  c.drawImage(seite, 0, 0, W, H);
  const druck = ramp(frame, WT.tap - 4, WT.tap, 0, 1, EASE.in) * (1 - ramp(frame, WT.tap + 2, WT.tap + 12, 0, 1, EASE.out));
  if (druck > 0) {
    kasten(c, 25, 611, 187, 55, 27, `rgba(255,255,255,${0.28 * druck})`);
  }
  finger(c, frame, WT.tap, 118, 640);
  const p = ramp(frame, WT.tap + 8, WT.tap + 34, 0, 1, EASE.out);
  if (p > 0) {
    c.fillStyle = `rgba(10,11,14,${0.34 * p})`;
    c.fillRect(0, 0, W, H);
    const top = H - 372 * p;
    kasten(c, 0, top, W, 420, 34, COLOR.studioWhite);
    kasten(c, W / 2 - 20, top + 12, 40, 5, 2.5, '#D5DAE2');
    const k = ramp(frame, WT.tap + 22, WT.tap + 46, 0, 1, EASE.out);
    c.fillStyle = COLOR.obsidian;
    c.beginPath();
    c.arc(W / 2, top + 92, 36 * (0.6 + 0.4 * k), 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = COLOR.studioWhite;
    c.lineWidth = 4.5;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(W / 2 - 15, top + 93);
    c.lineTo(W / 2 - 15 + 10 * Math.min(1, k * 2), top + 93 + 10 * Math.min(1, k * 2));
    if (k > 0.5) {
      c.lineTo(W / 2 - 5 + 21 * (k * 2 - 1), top + 103 - 22 * (k * 2 - 1));
    }
    c.stroke();
    text(c, 'Reserviert.', W / 2, top + 182, 33, 600, COLOR.obsidian, 'center');
    text(c, 'Heute, 19:00 · 2 Personen', W / 2, top + 218, 17, 400, COLOR.mutedGray, 'center');
    kasten(c, 24, top + 254, W - 48, 56, 28, COLOR.surfaceGray);
    text(c, 'Zum Kalender hinzufügen', W / 2, top + 288, 16, 550, COLOR.obsidian, 'center');
    griff(c, COLOR.obsidian);
  }
  status(c, '#FFFFFF');
};

const RT = REEL.render.t;
/** Inserat am Handy mit der leeren Wohnung. Ohne Preis, ohne Adresse. */
export const inserat: Zeichner = (c, frame, [leer]) => {
  c.fillStyle = COLOR.studioWhite;
  c.fillRect(0, 0, W, H);
  bild(c, leer, 0, 0, W, 540, 0);
  const [a, b, d] = RT.spots;
  rahmen(c, frame, a, b, 14, 70, W - 28, 456);
  rahmen(c, frame, b, d, 40, 330, W - 80, 190);
  rahmen(c, frame, d, RT.down, 96, 84, 200, 178);
  text(c, 'Altbau · 3 Zimmer', 24, 584, 15, 500, COLOR.mutedGray);
  text(c, 'Helle Wohnung', 24, 624, 31, 600, COLOR.obsidian);
  text(c, 'mit Parkett.', 24, 660, 31, 600, COLOR.obsidian);
  grau(c, 24, 690, 300, 10);
  grau(c, 24, 712, 240, 10);
  kasten(c, 24, 752, W - 48, 56, 28, COLOR.obsidian);
  text(c, 'Besichtigung anfragen', W / 2, 786, 16, 600, COLOR.textOnDark, 'center');
  status(c, '#FFFFFF');
  griff(c, COLOR.obsidian);
};

/** Gleiche Wohnung im Vollbild: Eine Lichtlinie zieht durch das Bild, dahinter ist der Raum eingerichtet. */
export const wandel: Zeichner = (c, frame, [leer, voll]) => {
  bild(c, leer, 0, 0, W, H, 0);
  const p = ramp(frame, RT.wipe, RT.wipe + RT.wipeLen, 0, 1, EASE.inOut);
  if (p > 0) {
    const x = -30 + (W + 60) * p;
    c.save();
    c.beginPath();
    c.rect(0, 0, x, H);
    c.clip();
    bild(c, voll, 0, 0, W, H, 0);
    c.restore();
    if (p < 1) {
      const g = c.createLinearGradient(x - 70, 0, x + 26, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.72, 'rgba(255,255,255,0.55)');
      g.addColorStop(0.8, 'rgba(255,255,255,1)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(x - 70, 0, 96, H);
    }
  }
  status(c, '#FFFFFF');
  griff(c, '#FFFFFF');
};
