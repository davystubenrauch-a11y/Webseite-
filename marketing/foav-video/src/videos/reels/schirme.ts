import {COLOR, EASE, FONT, REEL} from '../../tokens/foav-motion-tokens';
import {ramp} from '../raum/rampe';

/**
 * Bildschirminhalte des 3D-Handys, gezeichnet in logischen iPhone-Punkten (393 × 852) auf eine Textur
 * in echter Geräteauflösung (× 3). Alles hängt nur vom Frame ab.
 */
export const SCHIRM = {w: 393, h: 852, faktor: 3} as const;
const {w: W, h: H} = SCHIRM;
const T = REEL.nfc.t;
const S = T.steps;
const BLAU = REEL.klar.akzent;
const LINIE = '#D5DAE2';
const KARTE = '#ECEEF2';
const F = FONT.family;
type Ctx = CanvasRenderingContext2D;

export const kasten = (c: Ctx, x: number, y: number, w: number, h: number, r: number, farbe: string | CanvasGradient) => {
  c.fillStyle = farbe;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
export const text = (c: Ctx, t: string, x: number, y: number, size: number, weight: number, farbe: string, align: CanvasTextAlign = 'left') => {
  c.font = `${weight} ${size}px ${F}`;
  c.textAlign = align;
  c.fillStyle = farbe;
  c.fillText(t, x, y);
};

/** Statusleiste wie am iPhone: Uhrzeit links, Empfang, WLAN und Akku rechts. */
export const status = (c: Ctx, farbe: string) => {
  text(c, '14:32', 52, 37, 17, 600, farbe, 'center');
  c.fillStyle = farbe;
  [0, 1, 2, 3].forEach((i) => {
    c.beginPath();
    c.roundRect(287 + i * 5, 34 - i * 2.6 - 3, 3.2, 3 + i * 2.6, 0.9);
    c.fill();
  });
  c.strokeStyle = farbe;
  c.lineWidth = 2;
  c.lineCap = 'round';
  [9.5, 6, 2.6].forEach((r) => {
    c.beginPath();
    c.arc(321, 35, r, -Math.PI * 0.77, -Math.PI * 0.23);
    c.stroke();
  });
  c.globalAlpha = 0.4;
  c.lineWidth = 1.1;
  c.beginPath();
  c.roundRect(338, 24, 25, 12.5, 3.8);
  c.stroke();
  c.globalAlpha = 1;
  kasten(c, 340, 26, 21, 8.5, 2.2, farbe);
  kasten(c, 364.3, 28, 1.6, 4.5, 0.8, farbe);
};
/** Strich am unteren Rand. */
export const griff = (c: Ctx, farbe: string) => kasten(c, W / 2 - 70, H - 13, 140, 5, 2.5, farbe);

const STERN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
  const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
  const r = i % 2 ? 0.46 : 1;
  return [Math.cos(a) * r, Math.sin(a) * r] as const;
});
const stern = (c: Ctx, x: number, y: number, r: number) => {
  c.beginPath();
  STERN.forEach(([sx, sy], k) => (k ? c.lineTo(x + sx * r, y + sy * r) : c.moveTo(x + sx * r, y + sy * r)));
  c.closePath();
};

/** Mitte der Bewertungssterne (logische Punkte). */
export const STERNE = {y: 322, x: (i: number) => W / 2 + (i - 2) * 59, r: 23};

/** Sperrbildschirm → nach dem Antippen der Platte schiebt sich die Bewertung herein, die Sterne füllen sich. */
export const bewertung = (c: Ctx, frame: number) => {
  const an = ramp(frame, T.tap, T.tap + 18, 0, 1, EASE.out);
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, REEL.klar.sperrbild[0]);
  g.addColorStop(0.55, REEL.klar.sperrbild[1]);
  g.addColorStop(1, REEL.klar.sperrbild[2]);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  text(c, 'Dienstag, 22. Dezember', W / 2, 150, 20, 500, 'rgba(244,245,247,0.82)', 'center');
  text(c, '14:32', W / 2, 250, 98, 600, COLOR.textOnDark, 'center');
  status(c, COLOR.textOnDark);
  griff(c, COLOR.textOnDark);
  if (an <= 0) {
    return;
  }
  c.save();
  c.translate(0, H * (1 - an));
  c.fillStyle = COLOR.studioWhite;
  c.fillRect(0, 0, W, H);
  // Adresszeile des Browsers
  kasten(c, 16, 62, W - 32, 40, 12, COLOR.surfaceGray);
  text(c, 'google.com', W / 2, 88, 15, 500, COLOR.obsidian, 'center');
  text(c, 'Café Morgenduft', W / 2, 190, 15, 500, COLOR.mutedGray, 'center');
  text(c, 'Wie war es bei uns?', W / 2, 240, 29, 600, COLOR.obsidian, 'center');
  for (let i = 0; i < 5; i++) {
    const p = ramp(frame, T.stars + i * T.starStep, T.stars + i * T.starStep + 14, 0, 1, EASE.out);
    stern(c, STERNE.x(i), STERNE.y, STERNE.r);
    c.lineJoin = 'round';
    c.lineWidth = 2.4;
    c.strokeStyle = '#C9CDD6';
    c.stroke();
    if (p > 0) {
      stern(c, STERNE.x(i), STERNE.y, STERNE.r * (0.4 + 0.6 * p));
      c.globalAlpha = Math.min(1, p * 2);
      c.fillStyle = REEL.nfc.drei.stern;
      c.fill();
      c.globalAlpha = 1;
    }
  }
  text(c, 'Ein Tipp genügt.', W / 2, 388, 15, 400, COLOR.mutedGray, 'center');
  kasten(c, 24, 428, W - 48, 136, 18, COLOR.surfaceGray);
  text(c, 'Möchten Sie uns noch etwas sagen?', 42, 462, 15, 400, COLOR.mutedGray);
  kasten(c, 24, 588, W - 48, 56, 28, COLOR.obsidian);
  text(c, 'Absenden', W / 2, 622, 17, 600, COLOR.textOnDark, 'center');
  status(c, COLOR.obsidian);
  griff(c, COLOR.obsidian);
  c.restore();
};

const REIHEN = ['qwertzuiopü', 'asdfghjklöä', 'yxcvbnm'] as const;
const WORT = 'café morgenduft';
const tastatur = (c: Ctx, p: number, taste: string) => {
  if (p <= 0) {
    return;
  }
  const top = H - 300 * p;
  c.fillStyle = '#D5D8DE';
  c.fillRect(0, top, W, 300);
  REIHEN.forEach((reihe, r) => {
    const bw = 31.5;
    const x0 = (W - reihe.length * (bw + 4.5) + 4.5) / 2;
    Array.from(reihe).forEach((k, i) => {
      const x = x0 + i * (bw + 4.5);
      const y = top + 10 + r * 54;
      kasten(c, x, y + 1.2, bw, 43, 5.5, 'rgba(10,11,14,0.28)');
      kasten(c, x, y, bw, 43, 5.5, k === taste ? '#B4BAC6' : '#FFFFFF');
      text(c, k, x + bw / 2, y + 29, 22, 400, COLOR.obsidian, 'center');
    });
  });
  kasten(c, 96, top + 172, 200, 43, 5.5, '#FFFFFF');
  text(c, 'Leerzeichen', 196, top + 199, 15, 400, COLOR.obsidian, 'center');
  kasten(c, 300, top + 172, 88, 43, 5.5, BLAU);
  text(c, 'Suchen', 344, top + 199, 15, 500, '#FFFFFF', 'center');
  kasten(c, 5, top + 172, 87, 43, 5.5, '#ABB1BD');
  text(c, '123', 48, top + 199, 15, 400, COLOR.obsidian, 'center');
};
export const grau = (c: Ctx, x: number, y: number, w: number, h: number) => kasten(c, x, y, w, h, h / 2, LINIE);
export const finger = (c: Ctx, frame: number, at: number, x: number, y: number) => {
  const p = ramp(frame, at - 9, at, 0, 1, EASE.out);
  const q = ramp(frame, at + 2, at + 14, 0, 1, EASE.out);
  if (p > 0 && q < 1) {
    c.globalAlpha = p * (1 - q) * 0.22;
    c.fillStyle = COLOR.obsidian;
    c.beginPath();
    c.arc(x, y, 27 * (1.35 - 0.35 * p + 0.3 * q), 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  }
};

const PROFIL = 2300;
export const bild = (c: Ctx, img: CanvasImageSource | null, x: number, y: number, w: number, h: number, r: number) => {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  if (img) {
    const iw = (img as HTMLImageElement).width;
    const ih = (img as HTMLImageElement).height;
    const k = Math.max(w / iw, h / ih);
    c.drawImage(img, x + (w - iw * k) / 2, y + (h - ih * k) / 2, iw * k, ih * k);
  } else {
    c.fillStyle = LINIE;
    c.fillRect(x, y, w, h);
  }
  c.restore();
};

/** Der lange Weg: Google öffnen → Laden suchen → Profil finden → runterscrollen → Bewertung schreiben. */
export const suche = (c: Ctx, frame: number, foto: CanvasImageSource | null) => {
  const auf = ramp(frame, S[0] + 26, S[0] + 46, 0, 1, EASE.inOut);
  const tippt = Math.max(0, Math.min(WORT.length, Math.floor((frame - S[1] + 2) / 1.9)));
  const liste = frame >= S[2] - 6;
  const profil = ramp(frame, S[2] + 24, S[2] + 42, 0, 1, EASE.inOut);
  const blatt = ramp(frame, S[4] - 4, S[4] + 20, 0, 1, EASE.out);
  const y = PROFIL * ramp(frame, S[3] - 2, S[3] + 34, 0, 1, EASE.inOut);
  c.fillStyle = COLOR.studioWhite;
  c.fillRect(0, 0, W, H);
  if (auf < 0.62) {
    c.globalAlpha = 1 - auf * 1.6;
    text(c, 'Google', W / 2, 300 - 60 * auf, 46, 600, COLOR.obsidian, 'center');
    c.globalAlpha = 1;
  }
  const by = 340 - 262 * auf;
  c.shadowColor = 'rgba(10,11,14,0.1)';
  c.shadowBlur = 24;
  c.shadowOffsetY = 8;
  kasten(c, 20, by, W - 40, 54, 27, COLOR.studioWhite);
  c.shadowColor = 'transparent';
  c.lineWidth = 1.5;
  c.strokeStyle = auf > 0.5 ? BLAU : LINIE;
  c.beginPath();
  c.roundRect(20, by, W - 40, 54, 27);
  c.stroke();
  c.strokeStyle = COLOR.mutedGray;
  c.lineWidth = 1.9;
  c.beginPath();
  c.arc(48, by + 26, 6, 0, Math.PI * 2);
  c.moveTo(52.6, by + 30.6);
  c.lineTo(57, by + 35);
  c.stroke();
  const eingabe = WORT.slice(0, tippt);
  text(c, tippt ? eingabe : 'Suchen', 70, by + 33, 18, 400, tippt ? COLOR.obsidian : COLOR.mutedGray);
  if (auf > 0.5 && !liste && Math.floor(frame / 16) % 2 === 0) {
    kasten(c, 72 + c.measureText(eingabe).width, by + 15, 2, 24, 1, BLAU);
  }
  if (liste) {
    for (let i = 0; i < 6; i++) {
      const p = ramp(frame, S[2] - 6 + i * 3, S[2] + 14 + i * 3, 0, 1, EASE.out);
      const ty = 164 + i * 104 + (1 - p) * 40;
      c.globalAlpha = p;
      kasten(c, 20, ty, W - 40, 88, 18, i === 1 ? '#E3EBFF' : KARTE);
      if (i === 1) {
        bild(c, foto, 34, ty + 14, 60, 60, 13);
        text(c, 'Café Morgenduft', 108, ty + 40, 18, 600, COLOR.obsidian);
        text(c, 'Café · geöffnet', 108, ty + 62, 14, 400, COLOR.mutedGray);
      } else {
        kasten(c, 34, ty + 14, 60, 60, 13, LINIE);
        grau(c, 108, ty + 26, 150 + ((i * 37) % 70), 13);
        grau(c, 108, ty + 52, 110 + ((i * 53) % 80), 9);
      }
      c.globalAlpha = 1;
    }
  }
  const taste = tippt > 0 && tippt < WORT.length && frame < S[2] - 10 ? WORT[tippt - 1].replace('é', 'e') : '';
  tastatur(c, ramp(frame, S[0] + 30, S[0] + 48, 0, 1, EASE.out) * (1 - ramp(frame, S[2] - 10, S[2] + 4, 0, 1, EASE.in)), taste);
  finger(c, frame, S[0] + 24, 150, 367);
  finger(c, frame, S[2] + 24, 190, 312);

  if (profil > 0) {
    c.save();
    c.translate((1 - profil) * W, 0);
    c.fillStyle = COLOR.studioWhite;
    c.fillRect(0, 0, W, H);
    c.save();
    c.translate(0, -y);
    bild(c, foto, 0, 0, W, 310, 0);
    text(c, 'Café Morgenduft', 20, 356, 27, 600, COLOR.obsidian);
    ['Route', 'Anrufen', 'Teilen'].forEach((t, i) => {
      kasten(c, 20 + i * 104, 378, 94, 40, 20, '#EAF0FF');
      text(c, t, 67 + i * 104, 403, 14, 550, BLAU, 'center');
    });
    let ky = 440;
    for (let i = 0; i < 14; i++) {
      const h = i % 3 === 1 ? 190 : 118;
      kasten(c, 20, ky, W - 40, h, 20, KARTE);
      grau(c, 38, ky + 18, 120 + ((i * 41) % 90), 14);
      if (i % 3 === 1) {
        kasten(c, 38, ky + 46, W - 76, 126, 14, LINIE);
      } else {
        [0.92, 0.78, 0.54].forEach((b, k) => grau(c, 38, ky + 48 + k * 20, (W - 76) * b, 9));
      }
      ky += h + 18;
    }
    c.restore();
    c.restore();
  }
  if (blatt > 0) {
    c.fillStyle = `rgba(10,11,14,${0.35 * blatt})`;
    c.fillRect(0, 0, W, H);
    const top = 150 + 720 * (1 - blatt);
    kasten(c, 0, top, W, 760, 30, COLOR.studioWhite);
    kasten(c, W / 2 - 20, top + 10, 40, 5, 2.5, LINIE);
    text(c, 'Bewertung schreiben', W / 2, top + 62, 25, 600, COLOR.obsidian, 'center');
    for (let i = 0; i < 5; i++) {
      stern(c, W / 2 + (i - 2) * 54, top + 118, 20);
      c.lineJoin = 'round';
      c.lineWidth = 2.2;
      c.strokeStyle = '#B9BEC9';
      c.stroke();
    }
    kasten(c, 22, top + 168, W - 44, 150, 20, COLOR.surfaceGray);
    text(c, 'Text eingeben', 44, top + 202, 16, 400, COLOR.mutedGray);
    if (Math.floor(frame / 14) % 2 === 0) {
      kasten(c, 38, top + 186, 2, 21, 1, BLAU);
    }
    tastatur(c, ramp(frame, S[4] + 6, S[4] + 24, 0, 1, EASE.out), '');
  }
  status(c, profil > 0.5 && y < 250 && blatt < 0.5 ? '#FFFFFF' : COLOR.obsidian);
  griff(c, COLOR.obsidian);
};
