import {COLOR, EASE, REEL} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import type {Zeichner} from './geraete';
import {SCHIRM, bild, finger, griff, kasten, status, text} from './schirme';

/** Bildschirminhalte der Geräte-Reels (logische Punkte 393 × 852). Alles hängt nur vom Frame ab. */
const {w: W, h: H} = SCHIRM;
type Ctx = CanvasRenderingContext2D;

/** Rahmen, der sich um eine Stelle legt (das Wort im Bild nennt den Mangel). */
const rahmen = (c: Ctx, frame: number, at: number, bis: number, x: number, y: number, w: number, h: number) => {
  if (frame < at || frame >= bis) {
    return;
  }
  const p = ramp(frame, at, at + 12, 0, 1, EASE.out);
  const m = (1 - p) * 16;
  c.globalAlpha = p;
  c.fillStyle = 'rgba(10,11,14,0.06)';
  c.strokeStyle = COLOR.obsidian;
  c.lineWidth = 3.5;
  c.beginPath();
  c.roundRect(x - m, y - m, w + 2 * m, h + 2 * m, 12);
  c.fill();
  c.stroke();
  c.globalAlpha = 1;
};

const WT = REEL.web.t;
/** Website-Reel: erst die alte Seite mit drei Rahmen, nach dem Schnitt die neue Seite mit Tipp und Bestätigung. */
export const webSchirm: Zeichner = (c, frame, [alt, neu]) => {
  if (frame < WT.schnitt) {
    c.drawImage(alt, 0, 0, W, H);
    const [a, b, d] = WT.spots;
    rahmen(c, frame, a, b, 8, 56, W - 16, 38);
    rahmen(c, frame, b, d, 8, 98, W - 16, 216);
    c.strokeStyle = COLOR.studioWhite;
    if (frame >= d && frame < WT.spotsOut) {
      const p = ramp(frame, d, d + 12, 0, 1, EASE.out);
      c.globalAlpha = p;
      c.lineWidth = 3.5;
      c.beginPath();
      c.roundRect(12 - (1 - p) * 16, 520 - (1 - p) * 16, W - 24 + (1 - p) * 32, 176 + (1 - p) * 32, 12);
      c.stroke();
      c.globalAlpha = 1;
    }
    status(c, COLOR.obsidian);
    return;
  }
  c.drawImage(neu, 0, 0, W, H);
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
const linie = (c: Ctx, x: number, nachRechts: boolean) => {
  const a = nachRechts ? x - 70 : x - 26;
  const g = c.createLinearGradient(a, 0, a + 96, 0);
  const stops: readonly (readonly [number, number])[] = nachRechts ? [[0, 0], [0.72, 0.55], [0.8, 1], [1, 0]] : [[0, 0], [0.2, 1], [0.28, 0.55], [1, 0]];
  stops.forEach(([o, k]) => g.addColorStop(o, `rgba(255,255,255,${k})`));
  c.fillStyle = g;
  c.fillRect(a, 0, 96, H);
};
/**
 * Rendering-Reel: Das Foto füllt den Bildschirm. Erst eingerichtet, eine Lichtlinie zieht nach links und zeigt den leeren Raum,
 * später zieht sie nach rechts und richtet ihn wieder ein. Ohne Statusleiste, damit das Bild in Frame 0 das ganze Video füllt.
 */
export const wohnungSchirm: Zeichner = (c, frame, [leer, voll]) => {
  if (frame < RT.wipe2) {
    bild(c, voll, 0, 0, W, H, 0);
    const p = ramp(frame, RT.wipe1, RT.wipe1 + RT.wipeLen, 0, 1, EASE.inOut);
    if (p > 0) {
      const x = W + 30 - (W + 60) * p;
      c.save();
      c.beginPath();
      c.rect(x, 0, W - x + 40, H);
      c.clip();
      bild(c, leer, 0, 0, W, H, 0);
      c.restore();
      if (p < 1) {
        linie(c, x, false);
      }
    }
    return;
  }
  bild(c, leer, 0, 0, W, H, 0);
  const p = ramp(frame, RT.wipe2, RT.wipe2 + RT.wipeLen, 0, 1, EASE.inOut);
  const x = -30 + (W + 60) * p;
  c.save();
  c.beginPath();
  c.rect(0, 0, x, H);
  c.clip();
  bild(c, voll, 0, 0, W, H, 0);
  c.restore();
  if (p < 1) {
    linie(c, x, true);
  }
};
