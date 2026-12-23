import React from 'react';
import {EASE, LLAEUFT as T} from '../tokens/foav-motion-tokens';
import {Buehne, LichtFilm} from './Buehne';
import type {Ctx} from './motor';
import {breite, deck, feder, fenster, fuelle, kasten, klemme, kurve, lauf, misch, raus, rein, schnitt, wort, zug} from './werkzeug';

/** Werbevideo-Film: Ein schönes Foto wird weggewischt. Ein Druck auf Play, und es läuft. */
const M = 540;
const W = '#FFFFFF';
const TINTE = '#1B1512';
const FELD = ['photos/cafe-nachher.png', 'photos/clip-milch.jpg', 'photos/wohnung-nachher.png'] as const;
const nr = (v: number, n: number) => String(klemme(Math.round(v), 0, n)).padStart(4, '0');
/** Stand des Films in Sekunden-Anteilen: läuft an, wird vor- und zurückgespult. */
const stand = (f: number) => kurve(f, [[T.druck + 4, 0], [T.spul[0], 0.3], [T.spul[1], 0.92], [T.spul[2], 0.36], [T.karte - 8, 0.86], [T.marke, 1]]);
const fahrt = (f: number) => `studio/klip/fahrt/${nr(stand(f) * 151, 151)}.jpg`;
const makro = (f: number) => `studio/klip/makro/${nr((f - T.karte + 10) * 0.42, 155)}.jpg`;
const milch = (f: number) => `studio/klip/milch/${nr((f - T.gross[1] + 40) * 0.62, 184)}.jpg`;
type R = readonly [number, number, number, number, number];
const zw = (a: R, b: R, p: number): R => [0, 1, 2, 3, 4].map((i) => misch(a[i], b[i], p)) as unknown as R;
const VOLL: R = [M, 960, 1190, 2116, 0];

export const zeichneLaeuft: LichtFilm['zeichne'] = (m, f, bild) => {
  const ruhig = 1 - lauf(f, T.los - 20, T.frames - 4);
  m.kamera({x: M + 6 * ruhig * Math.sin(f / 51), y: 960 + 6 * ruhig * Math.sin(f / 43), s: 1.03, kippX: 0.03 * ruhig * Math.sin(f / 46) + 0.1 * fenster(f, T.foto, T.marke, 40, 30), kippY: 0.04 * ruhig * Math.sin(f / 37) + 0.16 * Math.sin((f - T.wisch[0]) / 30) * fenster(f, T.wisch[0], T.zurueck + 10, 20, 20) - 0.18 * fenster(f, T.karte - 6, T.gross[0] - 14, 24, 20) + 0.18 * fenster(f, T.klein[0] - 4, T.gross[1] - 14, 20, 20)});
  m.stil({licht: -2.2 + 0.4 * Math.sin(f / 57), himmel: '#FFF8EE', boden: '#CDB8A2', gluehen: 0.35, vignette: 0.1, korn: 1.7});
  const z = Math.sin(f / 60);
  m.raum(['#F1EAE0', '#E9DFD2', '#DCCDBB'], [{x: 220 + 60 * z, y: 420, r: 760, farbe: '#FFFFFF', a: 0.8}, {x: 930, y: 1500 - 60 * z, r: 800, farbe: '#E3A779', a: 0.5}, {x: 120, y: 1760, r: 620, farbe: '#C9855A', a: 0.3}]);

  const karte = (r: R, p: string, dunkel = 0, o: {schatten?: number; oben?: number} = {}) => { const [x, y, w, h, rr] = r; if (y + h / 2 < -80 || y - h / 2 > 2000 || x + w / 2 < -100 || x - w / 2 > 1180 || w < 8) return; const rand = rr > 1; m.glas({formen: [{x, y, w, h, r: Math.max(1, rr)}], rand: rand ? 14 : 1, dicke: rand ? 16 : 0, saum: 0.2, glanz: rand ? 0.8 : 0, deckt: 0, hoch: 60, schatten: rand ? o.schatten ?? 0.42 : 0, durch: (c: Ctx) => { fuelle(c, bild(p), x, y, w + 8, h + 8); if (dunkel > 0) { c.fillStyle = deck('#140C07', dunkel); c.fillRect(x - w, y - h, w * 2, h * 2); } if (o.oben) { const g = c.createLinearGradient(0, y - h / 2, 0, y + h * 0.05); g.addColorStop(0, deck('#140C07', o.oben)); g.addColorStop(1, deck('#140C07', 0)); c.fillStyle = g; c.fillRect(x - w, y - h, w * 2, h * 2); } }}); };

  // ── 1 · Der Feed: Foto wird weggewischt und kommt zurück ──
  const K: R = [M, 930, 800, 1370, 72];
  if (f < T.karte) {
    const auf = lauf(f, 16, 44, EASE.inOut) * (1 - feder(f - T.druck - 6, 9, 1)); const s = zug(f, [[0, 0], [T.wisch[0], 1], [T.wisch[1], 2], [T.wisch[2], 3], [T.zurueck, 0]], 9.5, 0.94);
    const r = zw(VOLL, K, auf); const weg = r[3] + 56; const dk = 0.34 * fenster(f, T.wisch[0], T.zurueck + 6, 14, 20);
    for (let i = 0; i < 4; i++) if (i === 0 || (f > 20 && f < T.druck)) karte([r[0], r[1] + (i - s) * weg, r[2], r[3], r[4]], i ? FELD[i - 1] : fahrt(f), dk, {oben: i ? 0 : 0.62 * (1 - raus(f, 30, 20)) + 0.55 * rein(f, T.druck + 6, 24)});
  }
  m.malen((c) => {
    schnitt(c, f + 60, ['Schönes', 'Foto.'], {at: 0, out: T.wisch[0] + 58, size: 200, y: 380, farbe: W});
    schnitt(c, f, ['Weggewischt.'], {at: T.wisch[1] - 4, out: T.zurueck - 2, size: 150, y: 900, farbe: W, max: 690});
    schnitt(c, f, ['Läuft.'], {at: T.druck + 10, out: T.spul[0] - 10, size: 270, y: 440, farbe: W});
    schnitt(c, f, ['Näher.'], {at: T.spul[0] + 14, out: T.spul[1] - 20, size: 230, y: 440, farbe: W});
    schnitt(c, f, ['Noch mal.'], {at: T.spul[1] + 10, out: T.spul[2] + 30, size: 210, y: 440, farbe: W});
  });

  // ── 2 · Der Knopf wird zur Leiste ──
  if (f > T.knopf - 2 && f < T.karte + 5) {
    const p = feder(f - T.knopf, 13, 0.55); const dr = fenster(f, T.druck - 5, T.druck, 5, 9); const l = feder(f - T.leiste, 11, 0.78); const weg = raus(f, T.karte - 16, 22);
    const spul = fenster(f, T.spul[0], T.spul[2] + 60, 20, 30);
    const [w, h] = [misch(290 * p * (1 - 0.13 * dr), 700, l), misch(290 * p * (1 - 0.13 * dr), 112, l) * (1 - weg)]; const y = misch(930, 1150, l); 
    m.scheine([{x: M, y, r: 460, farbe: '#FFF1DE', a: 0.12 * dr}]);
    m.glas({formen: [{x: M, y, w, h}], rand: misch(70, 44, l), dicke: 130, matt: misch(3, 9, l), saum: 0.5, farbe: W, deckt: 0.08, hoch: 34, schatten: 0.4, glanz: 1.1, kante: W, kantenlicht: 1.1 * dr});
    const pl = 1 - lauf(f, T.leiste - 8, T.leiste + 8); const g = klemme(p) * (1 - 0.13 * dr);
    if (pl > 0) m.malen((c) => { c.translate(M + 10, y); c.scale(g, g); c.lineJoin = 'round'; c.lineWidth = 22; c.fillStyle = c.strokeStyle = W; c.beginPath(); c.moveTo(-34, -48); c.lineTo(50, 0); c.lineTo(-34, 48); c.closePath(); c.stroke(); c.fill(); }, {alpha: pl});
    const zu = lauf(f, T.leiste + 14, T.leiste + 34) * (1 - weg); const [a, e] = [M - 205, M + 290]; const x = misch(a, e, stand(f));
    if (zu > 0) {
      m.malen((c) => { c.fillStyle = W; for (const d of [-14, 14]) { kasten(c, M - 280 + d, y, 13, 44, 6); c.fill(); } kasten(c, (a + e) / 2, y, e - a, 12, 6); c.fillStyle = deck(W, 0.34); c.fill(); kasten(c, (a + x) / 2, y, Math.max(12, x - a), 12, 6); c.fillStyle = W; c.fill(); }, {alpha: zu});
      const v = (stand(f + 1) - stand(f - 1)) * 495; const d = (54 + 26 * spul) * zu; m.glas({formen: [{x, y, w: d * (1 + Math.min(0.5, Math.abs(v) / 26)), h: d}], rand: 26, dicke: 60, saum: 0.5, farbe: W, deckt: misch(0.95, 0.12, spul), hoch: 14, schatten: 0.45, glanz: 1.2});
      const t = stand(f) * 5; if (spul > 0) m.malen((c) => { kasten(c, x, y - 112, 128, 62, 31); c.fillStyle = deck('#140C07', 0.55); c.fill(); wort(c, `0:0${Math.floor(t)},${Math.floor((t % 1) * 10)}`, x, y - 112, 34, W, {spur: -0.01}); }, {alpha: spul * zu});
    }
    const at = T.druck; const tp = rein(f, at - 13, 12); const tq = rein(f, at, 22); if (f > at - 13 && tq < 1) m.malen((c) => { const d = 118 * (1.4 - 0.5 * tp + 0.9 * tq); c.lineWidth = 5; c.strokeStyle = deck(W, 0.95 * tp * (1 - tq)); c.fillStyle = deck(W, 0.35 * tp * (1 - tq)); kasten(c, M + 30, 960, d, d, 200); c.fill(); c.stroke(); });
  }

  // ── 3 · Schnittplatz: drei Szenen in einer Reihe ──
  const oS = 226; const [bf, ba, bv] = ['F', 'A', 'V'].map((k) => breite(k, oS, 600, 0)); const o = oS * 0.8; const eng = oS * 0.07; const oX = M - (bf + o + ba + bv + eng * 2) / 2 + bf + eng + o / 2; const OY = 900;
  if (f >= T.karte) {
    const zu = feder(f - T.karte, 10, 1); const s = zug(f, [[0, 0], [T.gross[0] - 26, 1], [T.gross[1] - 28, 2], [T.foto, 1]], 9.5, 0.9); const g1 = feder(f - T.gross[0], 10, 1) - feder(f - T.klein[0], 10, 1); const g2 = feder(f - T.gross[1], 10, 1) - feder(f - T.klein[1], 10, 1);
    const fo = feder(f - T.foto, 9, 0.85); const mk = lauf(f, T.marke - 16, T.marke + 20, EASE.inOut);
    const bilder = [fahrt(f), makro(f), milch(f)]; const wachs = [1 - zu, g1, g2]; const reihe = [0, 1, 2].sort((a, b) => wachs[a] - wachs[b]);
    if (mk < 1) reihe.forEach((i) => {
      const j = i - s; const kx = M + j * misch(690, 312, fo); const ky = misch(960, 1090 - 20 * Math.sin(f / 26 + i * 2), fo) + 40 * Math.abs(j) * fo; const k: R = [kx, ky, misch(620, 284, fo), misch(1100, 530, fo), misch(60, 44, fo)];
      const r = zw(zw(k, VOLL, klemme(wachs[i], 0, 1.02)), [oX, OY, 6, 6, 3], mk); karte(r, bilder[i], 0, {oben: [0.5, 0.35, 0.66][i] * wachs[i]});
    });
    m.malen((c) => {
      schnitt(c, f, ['Kross.'], {at: T.gross[0] + 4, out: T.klein[0] - 14, size: 270, y: 440, farbe: W});
      schnitt(c, f, ['Frisch.'], {at: T.gross[1] + 4, out: T.klein[1] - 14, size: 270, y: 440, farbe: W});
      schnitt(c, f, ['Alles aus', 'einem Foto.'], {at: T.foto + 12, out: T.marke - 24, size: 170, y: 430, farbe: TINTE});
    });
  }

  // ── 4 · FOAV mit Play-Knopf als O, die Schleife öffnet sich darin ──
  if (f > T.marke - 6) {
    const p = feder(f - T.marke - 8, 13, 0.75) * (1 - lauf(f, T.los - 4, T.los + 16, EASE.in)); const k = feder(f - T.marke + 4, 13, 0.6); const los = lauf(f, T.los, T.frames - 6, EASE.inOut); const dr = fenster(f, T.los - 14, T.los - 6, 8, 8);
    m.malen((c) => { ([['F', oX - o / 2 - eng - bf / 2], ['A', oX + o / 2 + eng + ba / 2], ['V', oX + o / 2 + eng + ba + bv / 2]] as const).forEach(([b, wo]) => { c.save(); c.globalAlpha = klemme(p * 1.6 - 0.4); wort(c, b, misch(oX, wo, p), OY, oS, TINTE, {spur: 0}); c.restore(); }); });
    const d = misch(o * k * (1 - 0.1 * dr), 2900, los); const [x, y] = [misch(oX, M, los), misch(OY, 960, los)];
    m.glas({formen: [{x, y, w: Math.max(8, d), h: Math.max(8, d)}], rand: misch(34, 90, los), dicke: 70 * (1 - los), saum: 0.5, farbe: '#D9622B', deckt: 0.94 * (1 - lauf(f, T.los - 2, T.los + 16)), hoch: 26, schatten: 0.5 * (1 - los), glanz: 1.1 * (1 - los), durch: (c) => { c.save(); const q = klemme(d / 1100, 0.2, 1); c.translate(x, y); c.scale(q, q); c.translate(-M, -960); fuelle(c, bild('studio/klip/fahrt/0000.jpg'), M, 960, 1198, 2124); const g = c.createLinearGradient(0, -98, 0, 1066); g.addColorStop(0, deck('#140C07', 0.62)); g.addColorStop(1, deck('#140C07', 0)); c.fillStyle = g; c.fillRect(-300, -300, 1700, 2600); if (los > 0.02) { c.globalAlpha = klemme((los - 0.05) * 6); wort(c, 'Schönes', M, 380, 200, W); wort(c, 'Foto.', M, 588, 200, W); } c.restore(); }});
    const g = (1 - lauf(f, T.los - 4, T.los + 14)) * klemme(k); if (g > 0) m.malen((c) => { c.translate(oX + 6, OY); c.scale(0.62 * g, 0.62 * g); c.lineJoin = 'round'; c.lineWidth = 20; c.fillStyle = c.strokeStyle = W; c.beginPath(); c.moveTo(-30, -44); c.lineTo(46, 0); c.lineTo(-30, 44); c.closePath(); c.stroke(); c.fill(); });
  }
};
export const laeuftFilm: LichtFilm = {zeichne: zeichneLaeuft, bilder: (f) => { const a: string[] = [fahrt(f)]; if (f < T.druck + 4) a.push(...FELD); if (f > T.karte - 4) a.push(makro(f), milch(f)); if (f > T.marke - 10) a.push('studio/klip/fahrt/0000.jpg'); return a; }};
export const Laeuft: React.FC = () => <Buehne film={laeuftFilm} />;
