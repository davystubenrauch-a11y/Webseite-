import {COLOR, EASE, REEL, SPIEL, withAlpha} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';
import {ALTSEITE} from './altseite';
import type {Zeichner} from './geraete';
import {CLIPS, clipBild, tischSchild, tische} from './morgenduft';
import {SCHIRM, bild, finger, griff, kasten, status, text} from './schirme';

/** Bildschirminhalte der Geräte-Reels (logische Punkte 393 × 852). Alles hängt nur vom Frame ab. */
const {w: W, h: H} = SCHIRM;
type Ctx = CanvasRenderingContext2D;

/** Rahmen, der sich um eine Stelle legt (das Wort im Bild nennt den Mangel). */
const rahmen = (c: Ctx, frame: number, at: number, bis: number, x: number, y: number, w: number, h: number, farbe: string = COLOR.obsidian) => {
  if (frame < at || frame >= bis) {
    return;
  }
  const p = ramp(frame, at, at + 12, 0, 1, EASE.out);
  const m = (1 - p) * 16;
  c.globalAlpha = p;
  c.fillStyle = 'rgba(10,11,14,0.06)';
  c.strokeStyle = farbe;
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
/** Blick des Wirts: sein Reservierungsbuch. Erst leer, am Ende steht die Buchung drin. */
const buch = (c: Ctx, frame: number, voll: boolean) => {
  c.fillStyle = '#F6F4F1';
  c.fillRect(0, 0, W, H);
  text(c, 'Dein Betrieb', 28, 116, 17, 500, COLOR.mutedGray);
  text(c, 'Reservierungen', 28, 156, 37, 650, COLOR.obsidian);
  ['Mo', 'Di', 'Mi', 'Do', 'Fr'].forEach((tag, i) => {
    const x = 28 + i * 69;
    if (i === 1) {
      kasten(c, x, 186, 61, 74, 18, COLOR.obsidian);
    }
    text(c, tag, x + 30.5, 214, 14, 500, i === 1 ? 'rgba(255,255,255,0.7)' : COLOR.mutedGray, 'center');
    text(c, String(21 + i), x + 30.5, 243, 22, 600, i === 1 ? '#FFFFFF' : COLOR.obsidian, 'center');
  });
  const p = voll ? ramp(frame, WT.buchung, WT.buchung + 30, 0, 1, EASE.out) : 0;
  ['17:00', '18:00', '19:00', '20:00', '21:00'].forEach((zeit, i) => {
    const y = 292 + i * 96;
    text(c, zeit, 28, y + 47, 17, 500, COLOR.mutedGray);
    c.save();
    c.setLineDash([7, 7]);
    c.strokeStyle = 'rgba(10,11,14,0.17)';
    c.lineWidth = 1.8;
    c.beginPath();
    c.roundRect(92, y, W - 120, 80, 18);
    c.stroke();
    c.restore();
    text(c, 'frei', 116, y + 47, 17, 500, 'rgba(10,11,14,0.3)');
    if (i === 2 && p > 0) {
      c.save();
      c.globalAlpha = Math.min(1, p * 2);
      c.translate(92 + (W - 120) / 2 + (1 - p) * 210, y + 40);
      c.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p);
      const g = c.createLinearGradient(-136, 0, 136, 0);
      SPIEL.forEach((farbe, k) => g.addColorStop(k / (SPIEL.length - 1), farbe));
      c.shadowColor = withAlpha(SPIEL[1], 0.42);
      c.shadowBlur = 40 * p;
      c.shadowOffsetY = 14;
      c.fillStyle = g;
      c.beginPath();
      c.roundRect(-(W - 120) / 2 - 6, -46, W - 108, 92, 20);
      c.fill();
      c.shadowColor = 'transparent';
      text(c, 'Tisch am Fenster', -(W - 120) / 2 + 18, -6, 20, 650, '#FFFFFF');
      text(c, '2 Personen · neu', -(W - 120) / 2 + 18, 20, 16, 500, 'rgba(255,255,255,0.88)');
      c.restore();
    }
  });
  kasten(c, 28, 774, W - 56, 2, 1, 'rgba(10,11,14,0.07)');
  text(c, p > 0.5 ? '1 neue Reservierung' : 'Keine neuen Reservierungen', W / 2, 808, 17, 550, p > 0.5 ? COLOR.obsidian : COLOR.mutedGray, 'center');
  status(c, COLOR.obsidian);
  griff(c, COLOR.obsidian);
};
const mitte = ([a, b]: readonly [number, number]) => (a + b) / 2;
export const webSchirm: Zeichner = (c, frame, [alt, lang, neu, ...rest]) => {
  if (frame >= mitte(WT.duWende) && frame < WT.spots[0]) {
    buch(c, frame, false);
    return;
  }
  if (frame >= mitte(WT.sofortWende) && frame < WT.wechsel) {
    buch(c, frame, true);
    return;
  }
  if (frame < WT.schnitt || frame >= WT.wechsel) {
    const wegwischen = frame >= WT.wisch && frame < WT.spots[0];
    if (wegwischen) {
      // Der Gast wischt die Seite weg: Sie wird zur Karte, dahinter liegt der Startbildschirm. Ab `weg` fliegt sie als 3D-Karte.
      const p = ramp(frame, WT.wisch, WT.weg, 0, 1, EASE.inOut);
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#2B2B30');
      g.addColorStop(0.55, '#55555C');
      g.addColorStop(1, '#A3A3AA');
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
    if (frame < WT.spots[0] || frame >= WT.schnitt) {
      c.drawImage(alt, 0, 0, W, H);
      status(c, COLOR.obsidian);
      return;
    }
    // Der Gast sucht: Begrüßung, Karte, Reservierung. Die Seite scrollt mit, der Rahmen zeigt, was er dort findet.
    const [a, b, d] = WT.spots;
    const [y0, y1, y2] = WT.spotY;
    const oben = y0 + (y1 - y0) * ramp(frame, b - 8, b + 14, 0, 1, EASE.inOut) + (y2 - y1) * ramp(frame, d - 8, d + 14, 0, 1, EASE.inOut);
    c.drawImage(lang, 0, -oben, W, ALTSEITE.lang);
    rahmen(c, frame, a + 4, b - 6, 34, 232 - oben, W - 68, 160, COLOR.studioWhite);
    rahmen(c, frame, b + 8, d - 6, 91, 1076 - oben, W - 182, 68);
    rahmen(c, frame, d + 8, WT.schnitt, 108, 1415 - oben, W - 216, 68);
    c.fillStyle = 'rgba(255,255,255,0.96)';
    c.fillRect(0, 0, W, 54);
    status(c, COLOR.obsidian);
    return;
  }
  // Neue Seite: Der Gast sieht den Raum und tippt seinen Tisch an.
  const alle = [neu, ...rest];
  const S = REEL.web.seite;
  const bh = 880;
  const bw = (bh * 1080) / 1912;
  const ox = -86;
  const oy = -14;
  c.drawImage(clipBild(alle.slice(0, CLIPS.raum), frame, S.raumAb), ox, oy, bw, bh);
  const oben = c.createLinearGradient(0, 0, 0, 330);
  oben.addColorStop(0, 'rgba(16,9,8,0.9)');
  oben.addColorStop(0.6, 'rgba(16,9,8,0.55)');
  oben.addColorStop(1, 'rgba(16,9,8,0)');
  c.fillStyle = oben;
  c.fillRect(0, 0, W, 330);
  serif(c, 'Wo willst', W / 2, 136, 74, REEL.stil.butter, 'center');
  serif(c, 'du sitzen?', W / 2, 202, 74, REEL.stil.butter, 'center');
  const ort = ([x, y]: readonly [number, number]) => [ox + x * bw, oy + y * bh] as const;
  const t = tische(frame);
  const druck = ramp(frame, WT.tap - 4, WT.tap, 0, 1, EASE.in);
  const auf = (n: number) => ramp(frame, WT.worte[1] + 2 + n * 4, WT.worte[1] + 20 + n * 4, 0, 1, EASE.out);
  const [bx, by] = ort(t.bank);
  tischSchild(c, auf(0), bx, by, -112, 'Samtbank', true, 17.5, 0, -70);
  const [fx, fy] = ort(t.fenster);
  tischSchild(c, auf(1), fx, fy, 96, 'Am Fenster', true, 19, druck, -46);
  kasten(c, 24, 752, W - 48, 58, 29, 'rgba(251,235,211,0.95)');
  text(c, 'Heute · 19:00 · 2 Personen', W / 2, 787, 17.5, 600, REEL.stil.kaffee, 'center');
  griff(c, REEL.stil.butter);
  finger(c, frame, WT.tap, fx - 40, fy - 116);
  // Nach dem Tipp öffnet sich vom Schild aus der Blick vom gewählten Platz.
  const blick = ramp(frame, WT.tap + 4, WT.tap + 34, 0, 1, EASE.out);
  if (blick > 0) {
    c.save();
    c.beginPath();
    c.arc(fx - 40, fy - 116, 760 * blick, 0, Math.PI * 2);
    c.clip();
    const s = 1.12 - 0.12 * blick;
    const ph = 1100 * s;
    const pw = (ph * 1080) / 1912;
    c.drawImage(clipBild(alle.slice(CLIPS.raum), frame, WT.tap), W / 2 - pw * 0.44, H - ph - 188 * ramp(frame, WT.tap + 8, WT.tap + 34, 0, 1, EASE.out), pw, ph);
    c.restore();
  }
  const p = ramp(frame, WT.tap + 8, WT.tap + 34, 0, 1, EASE.out);
  if (p > 0) {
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
    text(c, 'Am Fenster · Heute, 19:00', W / 2, top + 222, 17, 450, 'rgba(42,21,11,0.68)', 'center');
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
    // Zwischen den Lamellen leuchtet das Farbspiel durch.
    const g = c.createLinearGradient(0, 0, W, H);
    SPIEL.forEach((farbe, k) => g.addColorStop(k / (SPIEL.length - 1), farbe));
    c.fillStyle = g;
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
