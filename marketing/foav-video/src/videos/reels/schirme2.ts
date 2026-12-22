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
/** Schrift der erfundenen Marke „Morgenduft“. */
const serif = (c: Ctx, t: string, x: number, y: number, size: number, farbe: string, align: CanvasTextAlign = 'left') => {
  c.font = `400 ${size}px 'Instrument Serif'`;
  c.textAlign = align;
  c.fillStyle = farbe;
  c.fillText(t, x, y);
};
export const webSchirm: Zeichner = (c, frame, [alt, neu, ...rest]) => {
  if (frame < WT.schnitt || frame >= WT.wechsel) {
    const wegwischen = frame >= WT.wisch && frame < WT.spots[0];
    if (wegwischen) {
      // Der Gast wischt die Seite weg: Sie wird zur Karte, dahinter liegt der Startbildschirm. Ab `weg` fliegt sie als 3D-Karte.
      const p = ramp(frame, WT.wisch, WT.weg, 0, 1, EASE.inOut);
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#2B5BFF');
      g.addColorStop(0.5, '#6A2BFF');
      g.addColorStop(1, '#FF5FA8');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      text(c, 'Dienstag, 22. Dezember', W / 2, 150, 20, 500, 'rgba(244,241,234,0.8)', 'center');
      text(c, '14:32', W / 2, 250, 98, 600, '#F4F1EA', 'center');
      griff(c, '#F4F1EA');
      // „Woanders“: Die Zusage eines anderen Lokals kommt als Mitteilung.
      const n = ramp(frame, WT.meldung, WT.meldung + 26, 0, 1, EASE.out);
      if (n > 0) {
        const nh = 84;
        c.save();
        c.globalAlpha = Math.min(1, n * 2);
        c.translate(W / 2, 330 + nh / 2 + (1 - n) * 70);
        c.scale(0.86 + 0.14 * n, 0.86 + 0.14 * n);
        kasten(c, -W / 2 + 14, -nh / 2, W - 28, nh, 24, 'rgba(244,241,234,0.95)');
        kasten(c, -W / 2 + 28, -21, 42, 42, 11, COLOR.obsidian);
        c.strokeStyle = COLOR.studioWhite;
        c.lineWidth = 3.4;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(-W / 2 + 40, 0);
        c.lineTo(-W / 2 + 46.5, 7);
        c.lineTo(-W / 2 + 58, -7);
        c.stroke();
        text(c, 'Dein Tisch ist reserviert', -W / 2 + 84, -5, 17.5, 600, COLOR.obsidian);
        text(c, 'Café nebenan · Heute, 19:00', -W / 2 + 84, 18, 15, 400, COLOR.mutedGray);
        text(c, 'jetzt', W / 2 - 28, -5, 13, 400, COLOR.mutedGray, 'right');
        c.restore();
      }
      if (frame < WT.weg) {
        const k = 1 - 0.14 * p;
        c.save();
        c.translate(W / 2, H / 2);
        c.scale(k, k);
        c.beginPath();
        c.roundRect(-W / 2, -H / 2, W, H, 44 * p);
        c.clip();
        c.drawImage(alt, -W / 2, -H / 2, W, H);
        c.restore();
        c.globalAlpha = ramp(frame, WT.wisch - 8, WT.wisch, 0, 1, EASE.out) * (1 - p * 0.6);
        c.fillStyle = 'rgba(120,120,126,0.55)';
        c.beginPath();
        c.arc(W / 2, H - 40 - 330 * p, 27, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 1;
      }
      return;
    }
    c.drawImage(alt, 0, 0, W, H);
    const [a, b, d] = WT.spots;
    rahmen(c, frame, a + 4, b, 8, 56, W - 16, 38);
    rahmen(c, frame, b + 4, d, 8, 98, W - 16, 216);
    status(c, COLOR.obsidian);
    return;
  }
  // Neue Seite: Die Milch läuft wirklich in die Tasse, darüber Marke, Satz und ein Knopf.
  const milch = [neu, ...rest];
  const mi = Math.max(0, Math.min(milch.length - 1, Math.floor((frame - WT.worte[1]) / 2)));
  c.fillStyle = REEL.stil.kaffee;
  c.fillRect(0, 0, W, H);
  c.drawImage(milch[mi], -52, -196, 500, 889);
  const unten = c.createLinearGradient(0, 430, 0, 640);
  unten.addColorStop(0, 'rgba(42,21,11,0)');
  unten.addColorStop(0.62, 'rgba(42,21,11,0.86)');
  unten.addColorStop(1, 'rgba(42,21,11,1)');
  c.fillStyle = unten;
  c.fillRect(0, 430, W, H - 430);
  const oben = c.createLinearGradient(0, 0, 0, 150);
  oben.addColorStop(0, 'rgba(42,21,11,0.7)');
  oben.addColorStop(1, 'rgba(42,21,11,0)');
  c.fillStyle = oben;
  c.fillRect(0, 0, W, 150);
  serif(c, 'Morgenduft', W / 2, 100, 38, REEL.stil.butter, 'center');
  serif(c, 'Guten Morgen.', W / 2, 596, 66, REEL.stil.butter, 'center');
  kasten(c, 28, 624, W - 56, 62, 31, REEL.stil.butter);
  text(c, 'Tisch reservieren', W / 2, 662, 19, 600, REEL.stil.kaffee, 'center');
  text(c, 'Heute geöffnet bis 22:00', W / 2, 722, 15.5, 450, 'rgba(251,235,211,0.72)', 'center');
  griff(c, REEL.stil.butter);
  const druck = ramp(frame, WT.tap - 4, WT.tap, 0, 1, EASE.in) * (1 - ramp(frame, WT.tap + 2, WT.tap + 12, 0, 1, EASE.out));
  if (druck > 0) {
    kasten(c, 28, 624, W - 56, 62, 31, `rgba(42,21,11,${0.24 * druck})`);
  }
  finger(c, frame, WT.tap, 250, 656);
  const p = ramp(frame, WT.tap + 8, WT.tap + 34, 0, 1, EASE.out);
  if (p > 0) {
    c.fillStyle = `rgba(10,11,14,${0.34 * p})`;
    c.fillRect(0, 0, W, H);
    const top = H - 372 * p;
    kasten(c, 0, top, W, 420, 34, REEL.stil.butter);
    kasten(c, W / 2 - 20, top + 12, 40, 5, 2.5, 'rgba(42,21,11,0.2)');
    const k = ramp(frame, WT.tap + 22, WT.tap + 46, 0, 1, EASE.out);
    c.fillStyle = REEL.stil.kaffee;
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
    serif(c, 'Reserviert.', W / 2, top + 188, 56, REEL.stil.kaffee, 'center');
    text(c, 'Heute, 19:00 · 2 Personen', W / 2, top + 222, 17, 450, 'rgba(42,21,11,0.68)', 'center');
    kasten(c, 24, top + 254, W - 48, 56, 28, 'rgba(42,21,11,0.09)');
    text(c, 'Zum Kalender hinzufügen', W / 2, top + 288, 16, 550, COLOR.obsidian, 'center');
    griff(c, COLOR.obsidian);
  }
  status(c, '#FFFFFF');
};

const RT = REEL.render.t;
const linie = (c: Ctx, x: number) => {
  const a = x - 70;
  const g = c.createLinearGradient(a, 0, a + 96, 0);
  ([[0, 0], [0.72, 0.55], [0.8, 1], [1, 0]] as const).forEach(([o, k]) => g.addColorStop(o, `rgba(255,255,255,${k})`));
  c.fillStyle = g;
  c.fillRect(a, 0, 96, H);
};
/** Ende der Lamellen-Drehung: Ab hier zeigt der Bildschirm den leeren Raum. */
export const LAMELLEN_ENDE = RT.lamellen + (REEL.render.lamellen - 1) * RT.lamelleStufe + RT.lamelleDauer + 2;
/** Rendering-Reel: eingerichtet → (Lamellen davor) → leer → Lichtlinie richtet wieder ein. Ohne Statusleiste, weil das Bild am Anfang das Video füllt. */
export const wohnungSchirm: Zeichner = (c, frame, [leer, voll]) => {
  if (frame < RT.lamellen || frame >= RT.heim) {
    bild(c, voll, 0, 0, W, H, 0);
    return;
  }
  if (frame < LAMELLEN_ENDE) {
    c.fillStyle = REEL.stil.luecke;
    c.fillRect(0, 0, W, H);
    return;
  }
  bild(c, leer, 0, 0, W, H, 0);
  const p = ramp(frame, RT.wipe2, RT.wipe2 + RT.wipeLen, 0, 1, EASE.inOut);
  if (p <= 0) {
    return;
  }
  const x = -30 + (W + 60) * p;
  c.save();
  c.beginPath();
  c.rect(0, 0, x, H);
  c.clip();
  bild(c, voll, 0, 0, W, H, 0);
  c.restore();
  if (p < 1) {
    linie(c, x);
  }
};
