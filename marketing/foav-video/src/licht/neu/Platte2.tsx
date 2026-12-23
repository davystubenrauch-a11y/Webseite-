import React from 'react';
import {EASE, LNEU} from '../../tokens/foav-motion-tokens';
import {Buehne, LichtFilm, type Bilder} from '../Buehne';
import type {Ctx, Geraet, Motor} from '../motor';
import {breite, deck, feder, fenster, fuelle, hops, kasten, klemme, kurve, lauf, misch, raus, rein, schnitt, steigt, wort} from '../werkzeug';
import {APRIKOSE, BLAU, D, HELLBLAU, M, TEAL, W, bahnBilder, druckpunkt, griff, reihen, schatten, status, type Bahn} from './welt';

/** NFC-Film: Im Café reden alle, geschrieben wird nichts. Die echte Platte dreht herein, ein Tipp, fünf Sterne, drei Sorten, ein ganzes Feld. */
const T = LNEU.platte;
const P = {cafe: 'photos/cafe-nachher.png', google: 'photos/nfc-google.png', weiss: 'photos/nfc-logo-weiss.png', schwarz: 'photos/nfc-logo-schwarz.png', duft: 'photos/nfc-morgenduft.png'} as const;
const BLASEN = [['War super!', 330, 800, 0], ['Bis morgen!', 700, 960, 1], ['So lecker.', 300, 1130, 1], ['Wir kommen wieder.', 640, 1300, 0], ['Danke euch!', 340, 1470, 1], ['Richtig schön hier.', 660, 1640, 0]] as const;
type Druck = NonNullable<Geraet['druck']>;
const druck = (bild: Bilder, p: string, grund: string, z: number, koerper: string): Druck => ({name: p, koerper, malt: (c) => { c.fillStyle = grund; c.fillRect(0, 0, 1024, 1024); c.imageSmoothingQuality = 'high'; c.drawImage(bild(p), 512 - 512 * z, 512 - 512 * z, 1024 * z, 1024 * z); }});
const leer = (k: string): Druck => ({name: `leer${k}`, koerper: k, malt: (c) => { c.fillStyle = k; c.fillRect(0, 0, 1024, 1024); }});
/** Drehwinkel (rad) → Stelle auf der Bahn und ob die Vorderseite zu sehen ist. */
const seite = (w: number) => { const v = ((w + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); return v < Math.PI ? {p: v / Math.PI, vorn: true} : {p: v / Math.PI - 1, vorn: false}; };
const RAND = 0.945; // Anteil der Aufnahme, den die Platte füllt
const scheibe = (m: Motor, bild: Bilder, d: Druck, x: number, y: number, r: number, w: number, o: {dreh?: number; a?: number; schatten?: number; licht?: number} = {}) => { const s = seite(w); const q = {reihe: 'platte' as const, p: s.p, x, y, h: (2 * r) / RAND, dreh: o.dreh ?? 0};
  if ((o.schatten ?? 0.32) > 0) m.malen((c) => { c.filter = `blur(${r * 0.13}px)`; c.globalAlpha = (o.schatten ?? 0.32) * (o.a ?? 1); c.fillStyle = '#060A18'; c.translate(x + r * 0.08, y + r * 0.24); c.rotate(o.dreh ?? 0); c.beginPath(); c.ellipse(0, 0, Math.max(r * 0.05, r * 0.97 * Math.abs(Math.cos(w))), r * 0.97, 0, 0, 7); c.fill(); });
  m.geraet({...q, bild, druck: s.vorn ? d : leer(d.koerper), alpha: o.a ?? 1, licht: o.licht ?? 1.12}); };
const stern = (c: Ctx, x: number, y: number, r: number, w = 0) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5 + w; const q = i % 2 ? r * 0.5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };

/** Winkel der Hauptplatte: wirbelt herein, bleibt, dreht zwischen den Sorten je eine ganze Runde. */
const winkel = (f: number) => kurve(f, [[T.platte, -Math.PI * 5], [T.platte + 54, -0.25], [T.handy, 0.3], [T.kontakt, 0.06], [T.sorten[0] - 30, 0], [T.sorten[0] - 10, 0]]) + [0, 1, 2].reduce((a, i) => a + Math.PI * 2 * lauf(f, T.sorten[i] - 22, T.sorten[i] + 26), 0) + 0.24 * Math.sin((f - T.sorten[0]) / 21) * lauf(f, T.sorten[0], T.sorten[0] + 30);
const handy = (f: number): Bahn => ({reihe: 'handy-lieg', p: kurve(f, [[T.handy, 0.15], [T.kontakt, 0.72], [T.kontakt + 34, 1], [T.senden, 1], [T.danke + 20, 0.86]]), x: kurve(f, [[T.handy, 760], [T.kontakt, 560], [T.kontakt + 34, M]]), y: kurve(f, [[T.handy, 2500], [T.kontakt, 1400], [T.kontakt + 34, 1270], [T.danke, 1250]]) - 34 * fenster(f, T.kontakt - 10, T.kontakt + 6, 10, 16), h: 1560, da: f > T.handy - 2 && f < T.danke + 22});
const formular = (c: Ctx, f: number, bild: Bilder) => {
  c.fillStyle = '#111318'; c.fillRect(0, 0, 1000, 2170); const auf = lauf(f, T.kontakt + 6, T.kontakt + 24); status(c, W);
  if (auf < 1) { wort(c, '14:32', 500, 470, 230, W, {w: 600}); wort(c, 'Dienstag, 23. Dezember'.replace('Dienstag', 'Mittwoch'), 500, 300, 52, deck(W, 0.8), {w: 500, spur: -0.02}); }
  c.save(); c.beginPath(); c.roundRect(0, 2170 * (1 - auf), 1000, 2300, 120); c.clip(); c.translate(0, 2170 * (1 - auf)); c.fillStyle = W; c.fillRect(0, 0, 1000, 2170); status(c, D);
  c.save(); c.beginPath(); c.arc(500, 420, 130, 0, 7); c.clip(); fuelle(c, bild(P.cafe), 500, 420, 260, 260, {oy: 0.4}); c.restore(); wort(c, 'Café Morgenrot', 500, 625, 62, D); wort(c, 'Wie war’s bei uns?', 500, 740, 92, D, {w: 700});
  T.sterne.forEach((at, i) => { const p = feder(f - at, 20, 0.45); const x = 500 + (i - 2) * 168; stern(c, x, 980, 78); c.fillStyle = '#E3E6EC'; c.fill(); if (p > 0) { stern(c, x, 980, 78 * p, (1 - p) * 1.2); c.fillStyle = '#F5B63D'; c.fill(); } });
  const an = lauf(f, T.sterne[4], T.sterne[4] + 14); const d = 1 - 0.06 * fenster(f, T.senden - 8, T.senden, 8, 8); c.save(); c.translate(500, 1290); c.scale(d, d); c.fillStyle = deck(D, 0.12 + 0.88 * an); kasten(c, 0, 0, 800, 170, 85); c.fill(); wort(c, 'Bewertung senden', 0, 0, 58, W); c.restore(); griff(c, D); druckpunkt(c, 560, 1290, f, T.senden, '#8EA3C8', 80); c.restore();
};
const SORTEN = [['GOOGLE', TEAL, W], ['DEIN LOGO', APRIKOSE, D], ['SCHWARZ', '#E9EAEE', D]] as const;

const zeichne: LichtFilm['zeichne'] = (m, f, bild) => {
  const G = druck(bild, P.google, '#F2F2F3', 1.03, '#F4F4F3'); const DR = [G, druck(bild, P.weiss, '#F6F6F5', 1.05, '#F4F4F3'), druck(bild, P.schwarz, '#1C1B1E', 1.09, '#1B1B1E')];
  m.stil({gluehen: 0.4, vignette: 0.04, korn: 1.5}); m.grund(D);
  const feld = f > T.feld - 4 && f < T.marke + 14;
  if (feld) m.kamera({kippX: -0.5 + 0.18 * lauf(f, T.feld, T.marke), kippY: misch(-0.3, 0.12, lauf(f, T.feld, T.marke)), s: misch(1.35, 1, lauf(f, T.feld, T.feld + 60, EASE.out))});
  // Café
  const cafe = f < T.still + 14 || f > T.zurueck - 2;
  if (cafe) m.malen((c) => { fuelle(c, bild(P.cafe), M, 960, 1080, 1920, {z: 1.04 + 0.03 * lauf(f < 400 ? f : f - T.frames, 0, T.still)}); const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, deck('#17100B', 0.66)); g.addColorStop(0.35, deck('#17100B', 0.36)); g.addColorStop(1, deck('#17100B', 0.2)); c.fillStyle = g; c.fillRect(-60, -60, 1200, 2100); });
  if (f < T.platte + 24) m.malen((c) => {
    const s = lauf(f, T.still, T.still + 12); c.fillStyle = D; c.fillRect(-60, -60, 1200, 2040 * s);
    BLASEN.forEach(([t, x, y, art], i) => { const p = feder(f - T.blasen[i], 17, 0.58); const q = lauf(f, T.still - 10 + i * 2, T.still + 6 + i * 2, EASE.in); if (p <= 0 || q >= 1) return; const b = breite(t, 62) + 96; c.save(); c.translate(x + (art ? b / 2 - 40 : 40 - b / 2) * 0, y + (1 - p) * 90); c.scale(p * (1 - q), p * (1 - q)); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = art ? BLAU : W; c.beginPath(); c.roundRect(-b / 2, -66, b, 132, art ? [66, 66, 18, 66] : [66, 66, 66, 18]); c.fill(); c.shadowColor = 'transparent'; wort(c, t, 0, 0, 62, art ? W : D); c.restore(); });
    // Fünf leere Sterne: niemand schreibt
    for (let i = 0; i < 5; i++) { const p = feder(f - T.still - 22 - i * 4, 16, 0.6) * (1 - raus(f, T.platte - 8, 12)); if (p > 0.01) { stern(c, M + (i - 2) * 160, 1080, 72 * p, (1 - p) * 0.8); c.strokeStyle = deck(W, 0.55); c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); } }
  });
  m.malen((c) => { if (f < 200) { hops(c, f + 60, ['Alle reden.'], {at: 0, out: T.still + 52, size: 200, y: 460, farbe: W, max: 830}); schnitt(c, f, ['Keiner schreibt.'], {at: T.still + 14, out: T.platte - 8, size: 160, y: 840, farbe: W, max: 850}); } if (f > T.zurueck) hops(c, f, ['Alle reden.'], {at: T.zurueck + 22, size: 200, y: 460, farbe: W, max: 830}); });

  // Platte wirbelt herein, Wörter laufen dahinter
  if (f > T.platte - 4 && f < T.sorten[0] - 20) {
    const r = lauf(f, T.platte - 4, T.platte + 18) * 1400; const hy = kurve(f, [[T.handy, 1080], [T.kontakt - 10, 600], [T.kontakt + 34, 520]]);
    m.malen((c) => {
      c.fillStyle = TEAL; c.beginPath(); c.arc(M, 1080, r, 0, 7); c.fill(); reihen(c, 'EIN TIPP', W, {y: 960, size: 330, n: 8, lauf: (f - T.platte) * 6, an: (i) => rein(f, T.tipp + Math.abs(i - 3.5) * 3, 20) * (1 - raus(f, T.handy + 10 + i * 2, 16)), dicht: (i) => (i % 2 ? 0.28 : 0.95)});
      // Farbringe laufen vom Kontakt über das ganze Bild
      if (f > T.kontakt) [BLAU, HELLBLAU, W, HELLBLAU].forEach((k, i) => { const q = lauf(f, T.kontakt + i * 9, T.kontakt + 46 + i * 9, EASE.out); if (q <= 0) return; c.fillStyle = k; c.beginPath(); c.arc(M, 560, 1700 * q, 0, 7); c.fill(); });
    });
    const p = feder(f - T.platte, 9, 0.8); const weg = lauf(f, T.danke - 4, T.danke + 16, EASE.in); scheibe(m, bild, G, M, f < T.handy ? 1080 : hy, misch(60, 390, p) * (1 - 0.16 * lauf(f, T.handy, T.kontakt)) * (1 + 0.05 * fenster(f, T.kontakt, T.kontakt + 6, 6, 18)) * (1 - weg), winkel(f), {dreh: -0.12 + 0.12 * lauf(f, T.platte, T.kontakt)});
    const h = handy(f); if (h.da) { const hh = {...h, y: h.y + 1500 * lauf(f, T.danke, T.danke + 20, EASE.in)}; schatten(m, hh, {a: 0.36, dx: 20, dy: 110, weich: 70}); m.geraet({...hh, bild, spiegel: 0.22, schirm: (c) => formular(c, f, bild)}); }
  }
  // Danke: Der Stern wird zum Raum
  if (f > T.danke - 6 && f < T.sorten[0] + 16) m.malen((c) => { const q = lauf(f, T.danke - 6, T.danke + 22, EASE.in); c.fillStyle = '#F5B63D'; stern(c, M, 1100, 60 + 2900 * q, 0.9 * q); c.fillStyle = APRIKOSE; c.fill(); wort(c, 'Danke.', M, 960 + (1 - feder(f - T.danke - 14, 15, 0.62)) * 500, 285 * klemme(feder(f - T.danke - 14, 15, 0.62), 0.2, 1.2), deck(D, lauf(f, T.danke + 14, T.danke + 20)), {w: 700, spur: -0.055}); });
  // Drei Sorten
  if (f > T.sorten[0] - 10 && f < T.feld + 4) {
    m.malen((c) => SORTEN.forEach(([t, k, s], i) => { const at = T.sorten[i]; if (f < at - 10 || (i < 2 && f > T.sorten[i + 1] + 12)) return; const q = lauf(f, at - 10, at + 10); c.save(); c.beginPath(); if (i % 2) c.rect(1140 - 1200 * q, -60, 1200, 2100); else c.rect(-60, -60, 1200 * q, 2100); c.clip(); c.fillStyle = k; c.fillRect(-60, -60, 1200, 2100); reihen(c, t, s, {y: 960, size: 300, n: 9, lauf: (f - at) * 6 + 900 * q, dicht: (j) => (j % 2 ? 0.2 : 0.92)}); c.restore(); }));
    const i = f < T.sorten[1] ? 0 : f < T.sorten[2] ? 1 : 2; const an = feder(f - T.sorten[0] + 10, 12, 0.72);
    scheibe(m, bild, DR[i], M, 960 + (1 - an) * 1400, 452 * (1 + 0.05 * Math.sin((f - T.sorten[0]) / 24)), winkel(f), {dreh: 0.1 * Math.sin((f - T.sorten[0]) / 30), schatten: 0.4});
  }
  // Ein ganzes Feld dreht sich in einer Welle
  if (feld) { m.grund('#101726'); m.raum(['#16203A', '#101726', '#0A0F1C'], [{x: 200, y: 500, r: 900, farbe: BLAU, a: 0.4}, {x: 950, y: 1500, r: 900, farbe: TEAL, a: 0.35}]);
    for (let z = 0; z < 7; z++) for (let s = 0; s < 4; s++) { const at = T.feld - 8 + 2 * Math.hypot(z - 3, s - 1.5); const p = feder(f - at, 13, 0.7); if (p < 0.02) continue; const w = -Math.PI * 2 * (1 - lauf(f, at, at + 40, EASE.out)) + Math.PI * 2 * lauf(f, T.feld + 46 + (z + s) * 5, T.feld + 92 + (z + s) * 5); const nr = (z * 3 + s) % 3; const x = M + (s - 1.5) * 330 + (z % 2 ? 80 : -80); const y = 960 + (z - 3) * 318 - 60 * lauf(f, T.feld, T.marke, (t) => t); scheibe(m, bild, DR[nr], x, y, 140 * p, w, {schatten: 0.4}); }
  }
};
const oben: LichtFilm['zeichne'] = (m, f, bild) => {
  if (f > T.tisch[0] - 4 && f < T.marke + 4) m.malen((c) => { const a = lauf(f, T.tisch[0] - 4, T.tisch[0] + 14); c.fillStyle = deck('#0A0F1C', 0.62 * a); c.fillRect(0, 0, 1080, 1920); steigt(c, f, ['Für jeden', 'Tisch.'], {at: T.tisch[0], out: T.tisch[1], size: 210, y: 850, farbe: W}, 1.4); });
  // FOAV: Die Platte ist das O
  if (f > T.marke - 4) {
    const q = lauf(f, T.marke - 4, T.marke + 14); const zu = lauf(f, T.zurueck - 2, T.zurueck + 26); if (f < T.zurueck + 28) m.malen((c) => { c.fillStyle = '#EFF0F3'; c.beginPath(); c.rect(0, 1920 * (1 - q), 1080, 1920); if (zu > 0) { c.moveTo(M + 1200 * zu, 960); c.arc(M, 960, 1200 * zu, 0, Math.PI * 2, true); c.closePath(); } c.fill('evenodd'); });
    const g = 210; const [bf, ba, bv] = ['F', 'A', 'V'].map((k) => breite(k, g, 600, 0)); const o = g * 0.8; const e = g * 0.06; const x0 = M - (bf + o + ba + bv + e * 3) / 2; const ox = x0 + bf + e + o / 2; const ab = raus(f, T.zurueck - 12, 14);
    if (ab < 1) { m.malen((c) => ([['F', x0 + bf / 2], ['A', x0 + bf + o + e * 2 + ba / 2], ['V', x0 + bf + o + e * 2.4 + ba + bv / 2]] as const).forEach(([k, x], i) => { const p = feder(f - T.marke - 14 - i * 4, 15, 0.72); if (p <= 0) return; c.save(); c.globalAlpha = klemme(p * 1.4) * (1 - ab); wort(c, k, misch(ox, x, p), 960, g, D, {spur: 0}); c.restore(); }));
      const p = feder(f - T.marke - 6, 12, 0.75); if (p > 0) scheibe(m, bild, druck(bild, P.google, '#F2F2F3', 1.03, '#F4F4F3'), ox, 960, (o / 2) * p * (1 - ab), -Math.PI * 2 * (1 - lauf(f, T.marke, T.marke + 44, EASE.out)) + Math.PI * 2 * lauf(f, T.marke + 56, T.zurueck - 8), {schatten: 0.25}); }
  }
};
export const platte2: LichtFilm = {zeichne, oben, bilder: (f) => [P.cafe, ...(f > T.platte - 6 ? [P.google, P.weiss, P.schwarz] : []), ...bahnBilder(handy(f)), ...(f > T.platte - 6 ? Array.from({length: 31}, (_, i) => ['platte-weiss', 'platte-schwarz'].map((r) => `studio/pose/${r}/${String(i).padStart(2, '0')}.webp`)).flat() : [])]};
export const Platte2: React.FC = () => <Buehne film={platte2} />;
