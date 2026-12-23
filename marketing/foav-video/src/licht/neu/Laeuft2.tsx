import React from 'react';
import {EASE, LNEU} from '../../tokens/foav-motion-tokens';
import {Buehne, LichtFilm, type Bilder} from '../Buehne';
import type {Ctx} from '../motor';
import {deck, farbmix, feder, fenster, fuelle, hops, kasten, kurve, lauf, misch, passend, raus, rein, schnitt, steigt, walze, wort} from '../werkzeug';
import {APRIKOSE, BLAU, D, HELLBLAU, M, TEAL, W, bahnBilder, druckpunkt, griff, klip, marke, pendel, reihen, schatten, status, type Bahn} from './welt';

/** Werbefilm-Film: Das Foto wird weggewischt. Dann drückt jemand Play, das Foto lebt, platzt aus dem Handy, wird Schnitt, Filmstreifen, Kampagne. */
const T = LNEU.laeuft;
const FOTO = 'photos/handyfoto.png';
const MEHR = ['photos/cafe-nachher.png', 'photos/neubau/hoch-abend.jpg', 'photos/clip-milch.jpg'] as const;
const lebt = (f: number) => klip('lebt', (f - T.los) * 0.4, 155);
const fahrt = (f: number) => pendel('fahrt', (f - T.gross[0]) * 0.42, 151);
const makro = (f: number) => pendel('makro', (f - T.schnitte[0]) * 0.42, 155);
const milch = (f: number) => pendel('milch', (f - T.schnitte[0]) * 0.46, 184);
const WORTE = [['Kross.', makro], ['Heiß.', milch], ['Buttrig.', makro], ['Cremig.', milch], ['Hunger?', makro]] as const;

/** Beitrag im Strom: ein Foto, darunter Zeichen. Farbe der Fläche sagt, welcher Beitrag. */
const beitrag = (c: Ctx, b: ImageBitmap, y: number, name: string, z = 1) => {
  fuelle(c, b, 500, y + 1085, 1000, 2170, {z}); const g = c.createLinearGradient(0, y + 1300, 0, y + 2170); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); c.fillStyle = g; c.fillRect(0, y + 1300, 1000, 870);
  c.fillStyle = W; c.beginPath(); c.arc(116, y + 1880, 50, 0, 7); c.fill(); wort(c, name, 196, y + 1880, 54, W, {aus: 'left'}); c.fillStyle = deck(W, 0.6); kasten(c, 330, y + 1984, 560, 18, 9); c.fill(); kasten(c, 240, y + 2030, 380, 18, 9); c.fill();
  // Herz, Blase, Pfeil: eigene Zeichen
  c.fillStyle = W; c.strokeStyle = W; c.lineWidth = 11; c.lineJoin = 'round'; const [x, h] = [908, y + 1340]; c.beginPath(); c.moveTo(x, h + 38); c.bezierCurveTo(x - 80, h - 16, x - 42, h - 66, x, h - 26); c.bezierCurveTo(x + 42, h - 66, x + 80, h - 16, x, h + 38); c.stroke(); c.beginPath(); c.roundRect(x - 46, h + 122, 92, 74, 34); c.stroke(); c.beginPath(); c.moveTo(x - 42, h + 330); c.lineTo(x + 44, h + 294); c.lineTo(x + 6, h + 376); c.lineTo(x - 4, h + 340); c.closePath(); c.stroke();
};
const strom = (c: Ctx, f: number, bild: Bilder) => {
  c.fillStyle = '#000'; c.fillRect(0, 0, 1000, 2170); const s = T.wisch.reduce((a, at) => a + feder(f - at, 15, 0.86), 0); const alle = [FOTO, ...MEHR]; const namen = ['Café Morgenrot', 'Kaffee Ida', 'Hanghaus', 'Rösterei Elf'];
  alle.forEach((p, i) => { const y = (i - s) * 2170; if (y > -2200 && y < 2200) beitrag(c, bild(p), y, namen[i], 1.02 + 0.03 * Math.sin(f / 50 + i)); }); status(c, W); griff(c, W);
};
const spieler = (c: Ctx, f: number, bild: Bilder) => {
  const an = f >= T.los; if (an) fuelle(c, bild(lebt(f)), 500, 1085, 1000, 2170, {z: 1.04}); else fuelle(c, bild(lebt(T.los)), 500, 1085, 1000, 2170, {z: 1.04});
  if (!an) { c.fillStyle = deck(D, 0.18); c.fillRect(0, 0, 1000, 2170); }
  const p = feder(f - T.frage - 22, 14, 0.6) * (1 - lauf(f, T.play, T.play + 18, EASE.in)); if (p > 0.01) { c.save(); c.translate(500, 1085); c.scale(p * (1 - 0.14 * fenster(f, T.play - 8, T.play, 8, 6)), p * (1 - 0.14 * fenster(f, T.play - 8, T.play, 8, 6))); c.fillStyle = W; c.beginPath(); c.arc(0, 0, 176, 0, 7); c.fill(); c.fillStyle = D; c.strokeStyle = D; c.lineWidth = 22; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-46, -70); c.lineTo(74, 0); c.lineTo(-46, 70); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  const q = lauf(f, T.los, T.gross[1], (t) => t); c.fillStyle = deck(W, 0.35); kasten(c, 500, 2060, 860, 12, 6); c.fill(); c.fillStyle = W; kasten(c, 70 + 430 * q, 2060, 860 * q, 12, 6); c.fill(); druckpunkt(c, 500, 1085, f, T.play, W, 150); status(c, W); griff(c, W);
};
const handy = (f: number): Bahn => {
  const g = lauf(f, T.gross[0], T.gross[1]); const w = 2800 / 1560; const end = f > T.zurueck - 2;
  const zittern = end ? 0 : T.wisch.reduce((a, at) => a + 26 * fenster(f, at - 4, at + 4, 6, 16), 0);
  return {reihe: 'handy-dreh', p: end ? 0.4 : kurve(f, [[0, 0.4], [60, 0.42], [T.wisch[2], 0.36], [T.weg + 12, 0.36], [T.frage - 2, 0.98], [T.frage, 0], [T.frage + 44, 0.62], [T.play, 0.56], [T.gross[0], 0.5], [T.gross[1], 0.5]]), x: M, y: (end ? misch(2900, 1190, lauf(f, T.zurueck, T.frames - 16, EASE.out)) : kurve(f, [[0, 1190], [T.weg, 1190], [T.frage - 6, 1010], [T.frage + 44, 1160], [T.gross[0], 1150], [T.gross[1], 960]])) - zittern, h: end ? 1560 : 1560 * w ** g, dreh: end ? -0.05 : -0.05 + 0.05 * lauf(f, 0, T.weg) + 0.05 * Math.sin((f - T.frage) / 24) * lauf(f, T.frage, T.play) * (1 - lauf(f, T.play, T.gross[0])), da: f < T.gross[1] + 1 || end};
};
/** Drei Handys nebeneinander, jedes spielt einen Clip. */
const drei = (f: number): readonly Bahn[] => [1, 2, 0].map((i) => { const p = feder(f - T.handys - [6, 0, 12][i], 10, 0.8); const weg = lauf(f, T.marke - 8 + i * 2, T.marke + 12 + i * 2, EASE.in); return {reihe: 'handy-dreh' as const, p: misch([0, 0.5, 1][i], [0.3, 0.5, 0.7][i], p) + 0.05 * Math.sin((f - T.handys) / 26 + i), x: M + [-330, 0, 330][i], y: misch(2900, [1250, 1300, 1250][i], p) + 1900 * weg, h: [1080, 1300, 1080][i], dreh: [-0.06, 0, 0.06][i], da: f > T.handys - 2 && f < T.marke + 18}; }).sort((a, b) => a.h - b.h);

const zeichne: LichtFilm['zeichne'] = (m, f, bild) => {
  m.stil({gluehen: 0.4, vignette: 0.05, korn: 1.6}); m.grund(D);
  const spur = f >= T.spur - 2 && f < T.stapel + 2;
  if (spur) m.kamera({kippX: 0.34 - 0.12 * lauf(f, T.spur, T.stapel), kippY: misch(-0.4, 0.26, lauf(f, T.spur, T.stapel)), s: misch(1.5, 1, lauf(f, T.spur, T.spur + 40, EASE.out))});
  // 1 Strom, dann wirbelt das Handy weg, 2 Play
  if (f < T.gross[1] + 1 || f > T.zurueck - 26) {
    const h = handy(f); const gross = lauf(f, T.gross[0], T.gross[1]);
    m.malen((c) => { c.fillStyle = f > T.zurueck - 26 ? 'rgba(0,0,0,0)' : APRIKOSE; c.fillRect(-60, -60, 1200, 2100);
      if (f > T.zurueck - 26) { const q = lauf(f, T.zurueck - 26, T.zurueck - 2); c.fillStyle = APRIKOSE; c.fillRect(-60, 1980 - 2040 * q, 1200, 2100); return; }
      if (f > T.weg - 10 && f < T.frage + 20) reihen(c, 'WEITER', D, {y: 960, size: 380, n: 7, lauf: (f - T.weg) * 16, an: (i) => rein(f, T.weg - 8 + Math.abs(i - 3) * 3, 16), dicht: (i) => (i % 2 ? 0.18 : 0.95)});
      const q = lauf(f, T.frage - 4, T.frage + 18); c.fillStyle = BLAU; c.fillRect(-60, 1980 - 2040 * q, 1200, 2100); if (f > T.play) { c.fillStyle = TEAL; c.beginPath(); c.arc(M, h.y, 1700 * lauf(f, T.play, T.play + 26, EASE.out), 0, 7); c.fill(); } });
    if (h.da) { schatten(m, h, {a: 0.36 * (1 - gross), dx: 30, dy: 120, weich: 70}); m.geraet({...h, bild, spiegel: 0.3 * (1 - gross), hell: 1, schirm: (c) => (f < T.frage - 1 || f > T.zurueck - 4 ? strom(c, f > T.zurueck - 4 ? 0 : f, bild) : spieler(c, f, bild))}); }
  }
  // 3 Voller Schnitt: harte Wechsel, jedes Wort anders gerahmt
  if (f >= T.gross[1] && f < T.spur + 4) m.malen((c) => {
    fuelle(c, bild(f < T.schnitte[0] ? lebt(f) : fahrt(f)), M, 960, 1080, 1920, {z: 1.08});
    WORTE.forEach(([, k], i) => { const at = T.schnitte[i]; if (f < at) return; const b = bild(k(f)); const p = lauf(f, at, at + 12, EASE.out); const z = 1.3 - 0.2 * p + (f - at) * 0.0012; const farbe = [APRIKOSE, HELLBLAU, TEAL, BLAU, D][i];
      if (i === 0) fuelle(c, b, M, 960, 1080, 1920, {z});
      if (i === 1) { c.fillStyle = farbe; c.fillRect(-60, -60, 1200, 2100); c.save(); c.beginPath(); c.arc(M, 1110, 470 * feder(f - at + 5, 17, 0.6), 0, 7); c.clip(); fuelle(c, b, M, 1110, 960, 960, {z: z * 1.05, oy: 0.6}); c.restore(); }
      if (i === 2) for (let s = 0; s < 4; s++) { const q = lauf(f, at + s * 2, at + 13 + s * 2); c.save(); c.beginPath(); c.rect(s * 270, s % 2 ? 1920 * (1 - q) : 0, 271, 1920 * q); c.clip(); fuelle(c, b, M + (s % 2 ? 90 : -90) * (1 - q), 960, 1080, 1920, {z: z * 1.08}); c.restore(); }
      if (i === 3) { c.fillStyle = farbe; c.fillRect(-60, -60, 1200, 2100); for (let s = 0; s < 3; s++) { const q = feder(f - at + 5 - s * 2, 17, 0.7); c.save(); kasten(c, M + (s % 2 ? 1 : -1) * (1 - q) * 1100, 800 + s * 400, 900, 372, 60); c.clip(); fuelle(c, b, M + (s % 2 ? 1 : -1) * (1 - q) * 1100, 1200, 900, 1172, {z: 1.12}); c.restore(); } }
      if (i === 4) fuelle(c, b, M, 960, 1080, 1920, {z: z * 1.25});
    });
    const g = c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); const i = T.schnitte.filter((at) => f >= at).length - 1; if (i !== 1 && i !== 3) { c.fillStyle = g; c.fillRect(-60, -60, 1200, 860); }
  });
  if (f >= T.schnitte[0] && f < T.spur + 2) m.malen((c) => WORTE.forEach(([t], i) => { const at = T.schnitte[i]; const bis = T.schnitte[i + 1] ?? T.spur; if (f < at || f >= bis) return; const p = feder(f - at, 17, 0.6); c.save(); c.translate(M, i === 1 || i === 3 ? 400 : 480); c.scale(0.7 + 0.3 * p, 0.7 + 0.3 * p); wort(c, t, 0, 0, passend([t], 310, 860, 800), i === 1 ? D : W, {w: 800, spur: -0.06}); c.restore(); }));
  if (f >= T.gross[1] - 14 && f < T.schnitte[0] + 1) m.malen((c) => steigt(c, f, ['Es lebt.'], {at: T.gross[1] - 10, out: T.schnitte[0] - 12, size: 230, y: 480, farbe: W}, 1.2));
  // 4 Filmstreifen in der Tiefe: alles aus dem einen Foto
  if (spur) { m.grund('#EDEBE6'); m.malen((c) => { for (let r = -2; r < 3; r++) { const v = (r % 2 ? -1 : 1) * (f - T.spur) * 7 + r * 210; const y = 960 + r * 470; const p = lauf(f, T.spur + Math.abs(r) * 3, T.spur + 22 + Math.abs(r) * 3, EASE.out); c.fillStyle = '#15171C'; c.fillRect(-1400, y - 215, 3900 * p, 430); c.fillStyle = '#EDEBE6'; for (let k = -30; k < 60; k++) { const x = k * 70 + (((v * 1) % 70) + 70) % 70; if (x > -1400 && x < -1400 + 3900 * p) { kasten(c, x, y - 190, 34, 24, 7); c.fill(); kasten(c, x, y + 190, 34, 24, 7); c.fill(); } } for (let k = -6; k < 12; k++) { const x = k * 300 + (((v % 300) + 300) % 300); if (x < -1400 || x + 288 > -1400 + 3900 * p) continue; const nr = (((k - Math.floor(v / 300)) % 24) + 24) % 24; const clip = (['fahrt', 'makro', 'milch'] as const)[((r % 3) + 3) % 3]; c.save(); kasten(c, x + 144, y, 288, 330, 14); c.clip(); fuelle(c, bild(klip(clip, nr * 6 + (r + 2) * 2, 150)), x + 144, y, 288, 330, {z: 1.1}); c.restore(); } } }); }
  // 5 Karten schichten sich
  if (f >= T.stapel && f < T.handys + 26) {
    const farben = ['#EDEBE6', HELLBLAU, TEAL, APRIKOSE]; m.malen((c) => { farben.forEach((k, i) => { const at = i ? T.karte[i - 1] : T.stapel - 30; const q = lauf(f, at, at + 18); c.fillStyle = k; if (q > 0) c.fillRect(-60, 1980 - 2040 * q, 1200, 2100); }); });
    m.malen((c) => { ([['Reel', fahrt], ['Story', milch], ['Anzeige', makro]] as const).forEach(([t, k], i) => { const p = feder(f - T.karte[i] - 2, 12, 0.72); if (p <= 0) return; const spaeter = T.karte.slice(i + 1).reduce((a, at) => a + feder(f - at, 12, 0.8), 0); const weg = lauf(f, T.handys - 6 + (2 - i) * 3, T.handys + 16 + (2 - i) * 3, EASE.in); const s = 1 - 0.1 * spaeter; c.save(); c.translate(M, misch(2700, 1130 - 118 * spaeter, p) - 2200 * weg); c.rotate((1 - p) * 0.3 + [-0.05, 0.04, -0.02][i]); c.scale(s, s); c.shadowColor = 'rgba(10,14,30,.35)'; c.shadowBlur = 70; c.shadowOffsetY = 34; c.fillStyle = D; kasten(c, 0, 0, 720, 1120, 64); c.fill(); c.shadowColor = 'transparent'; c.clip(); fuelle(c, bild(k(f)), 0, 0, 720, 1120, {z: 1.08}); const g = c.createLinearGradient(0, 160, 0, 560); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(-360, 160, 720, 400); wort(c, t, -306, 470, 92, W, {aus: 'left'}); c.restore(); });
      walze(c, f, [[T.karte[0] - 6, 'Ein Reel.'], [T.karte[1] + 4, 'Eine Story.'], [T.karte[2] + 4, 'Eine Anzeige.']], {out: T.handys - 6, size: 190, y: 330, farbe: D, max: 860}); });
  }
  // 6 Drei echte Handys
  if (f >= T.handys && f < T.zurueck) {
    m.malen((c) => { const q = lauf(f, T.handys, T.handys + 20); c.fillStyle = '#101B33'; c.beginPath(); c.arc(M, 1960, 2300 * q, 0, 7); c.fill(); });
    drei(f).forEach((h) => { if (!h.da) return; const i = h.x < M ? 0 : h.x > M ? 2 : 1; schatten(m, h, {a: 0.55, dx: 0, dy: 110, weich: 70, farbe: '#02050E'}); m.geraet({...h, bild, spiegel: 0.3, schirm: (c) => { fuelle(c, bild([milch, fahrt, makro][i](f)), 500, 1085, 1000, 2170, {z: 1.05}); status(c, W); griff(c, W); }}); });
    m.malen((c) => { schnitt(c, f, ['Dein Laden.', 'Als Film.'], {at: T.satz[0], out: T.satz[1], size: 180, y: 330, farbe: W, max: 850}); marke(c, f, T.marke + 8, T.zurueck - 22, W); });
  }
  m.malen((c) => { if (f < T.weg) walze(c, f + 60, [[0, 'Schönes Foto.'], [T.wisch[1] + 58, 'Noch eins.'], [T.wisch[2] - 14 + 60, 'Weg.']], {out: T.weg - 6 + 60, size: 170, y: 270, farbe: D, max: 860}); if (f > T.zurueck) hops(c, f, ['Schönes Foto.'], {at: T.zurueck + 10, size: 170, y: 270, farbe: D, max: 860}, 4); if (f > T.frage && f < T.gross[0] + 6) hops(c, f, ['Drück mal.'], {at: T.frage + 12, out: T.play + 6, size: 190, y: 270, farbe: W, max: 860}, 6); });
};
/** Satz über dem Filmstreifen, gerade. */
const oben: LichtFilm['zeichne'] = (m, f) => { if (f > T.kopf[0] - 2 && f < T.stapel + 6) m.malen((c) => { const a = lauf(f, T.kopf[0], T.kopf[0] + 16) * (1 - raus(f, T.kopf[1], 10)); c.fillStyle = deck('#EDEBE6', 0.9 * a); kasten(c, M, 960, 940 * a, 470, 90); c.fill(); steigt(c, f, ['Alles aus', 'einem Foto.'], {at: T.kopf[0] + 6, out: T.kopf[1] - 12, size: 170, y: 875, farbe: farbmix(D, D, 1)}); }); };
const streifen = Array.from({length: 24}, (_, n) => (['fahrt', 'makro', 'milch'] as const).flatMap((k, i) => [-2, -1, 0, 1, 2].filter((r) => ((r % 3) + 3) % 3 === i).map((r) => klip(k, n * 6 + (r + 2) * 2, 150)))).flat();
export const laeuft2: LichtFilm = {zeichne, oben, bilder: (f) => [...(f < T.frage + 4 || f > T.zurueck - 6 ? [FOTO, ...MEHR] : []), ...(f < T.schnitte[0] + 4 && f > T.frage - 4 ? [lebt(Math.max(f, T.los)), lebt(T.los)] : []), ...(f >= T.gross[1] - 6 ? [fahrt(f), makro(f), milch(f)] : []), ...(f > T.spur - 6 && f < T.stapel + 6 ? streifen : []), ...bahnBilder(handy(f)), ...drei(f).flatMap(bahnBilder)]};
export const Laeuft2: React.FC = () => <Buehne film={laeuft2} />;
