import React from 'react';
import {EASE, LNEU} from '../../tokens/foav-motion-tokens';
import {Buehne, LichtFilm} from '../Buehne';
import type {Ctx} from '../motor';
import {deck, farbmix, feder, fenster, fuelle, hops, kasten, klemme, kurve, lauf, misch, raus, rein, schaerfe, schnitt, steigt, walze, wort} from '../werkzeug';
import {APRIKOSE, BLAU, D, HELLBLAU, M, TEAL, W, bahnBilder, marke, reihen, schatten, type Bahn} from './welt';

/** Rendering-Film: Ein Foto von vier Wänden. Linien vermessen es, Buchstaben füllen sich mit dem neuen Raum, Streifen klappen um, aus Wiese wird Haus. */
const T = LNEU.linse;
const P = {leer: 'photos/wohnung-vorher-licht.jpg', voll: 'photos/wohnung-nachher-licht.jpg', wiese: 'photos/neubau/hoch-grund.jpg', tag: 'photos/neubau/hoch-tag.jpg', abend: 'photos/neubau/hoch-abend.jpg', nacht: 'photos/neubau/hoch-nacht.jpg', cafe: 'photos/cafe-nachher.png'} as const;
const TEILE = [['Licht.', 0.24, 0.55, 2.7, BLAU], ['Stoff.', 0.2, 0.61, 2.7, TEAL], ['Holz.', 0.83, 0.59, 2.7, APRIKOSE]] as const;
type L = readonly (readonly [number, number])[];
const RAUM: readonly L[] = [[[0.285, 0.335], [0.715, 0.335], [0.715, 0.655], [0.285, 0.655], [0.285, 0.335]], [[0.285, 0.335], [0, 0.03]], [[0.715, 0.335], [1, 0.03]], [[0.285, 0.655], [0, 0.93]], [[0.715, 0.655], [1, 0.93]], [[0.32, 0.375], [0.465, 0.375], [0.465, 0.535], [0.32, 0.535], [0.32, 0.375]], [[0.515, 0.375], [0.675, 0.375], [0.675, 0.535], [0.515, 0.535], [0.515, 0.375]]];
const HAUS: readonly L[] = [[[0.22, 0.42], [0.22, 0.095], [0.7, 0.095], [0.7, 0.12], [0.96, 0.12]], [[0, 0.42], [1, 0.42]], [[0.31, 0.185], [0.6, 0.185], [0.6, 0.385], [0.31, 0.385], [0.31, 0.185]], [[0.13, 0.44], [0.7, 0.44], [0.7, 0.63], [0.13, 0.63], [0.13, 0.44]], [[0.32, 0.44], [0.32, 0.63]], [[0.5, 0.44], [0.5, 0.63]], [[0.17, 0.7], [0.72, 0.7], [1, 0.9]], [[0.17, 0.7], [0, 0.96]], [[0, 0.655], [1, 0.655]]];
/** Linien zeichnen sich nacheinander, an den Ecken sitzen Messpunkte. */
const linien = (c: Ctx, ls: readonly L[], p: number, an: (x: number, y: number) => readonly [number, number], farbe: string, dick = 5) => ls.forEach((l, i) => {
  const q = klemme(p * (1 + ls.length * 0.12) - i * 0.12); if (q <= 0) return; const pts = l.map(([x, y]) => an(x, y)); let ges = 0; for (let k = 1; k < pts.length; k++) ges += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
  c.strokeStyle = farbe; c.lineWidth = dick; c.lineJoin = 'round'; c.lineCap = 'round'; c.setLineDash([ges * EASE.inOut(q), 1e5]); c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.setLineDash([]);
  pts.forEach(([x, y], k) => { const r = 11 * klemme(q * 3 - k * 0.5); if (r > 0) { c.fillStyle = W; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = farbe; c.beginPath(); c.arc(x, y, r * 0.5, 0, 7); c.fill(); } });
});
const handy = (f: number): Bahn => { const a = lauf(f, T.handy[0], T.handy[1]); return {reihe: 'handy-dreh', p: kurve(f, [[T.handy[0], 0.5], [T.handy[1] - 10, 0.5], [T.handy[1] + 26, 0.7], [T.klick - 8, 0.36], [T.buch + 20, 0.2]]), x: M, y: misch(960, 1000, a) + 1900 * lauf(f, T.buch - 4, T.buch + 22, EASE.in), h: 2760 * (1560 / 2760) ** a, dreh: 0.06 * Math.sin((f - T.handy[1]) / 26) * lauf(f, T.handy[1], T.handy[1] + 30), da: f >= T.handy[0] && f < T.buch + 24}; };
/** Kamera-App: Foto formatfüllend, Auslöser unten. */
const kameraApp = (c: Ctx, f: number, b: ImageBitmap) => {
  c.fillStyle = '#000'; c.fillRect(0, 0, 1000, 2170); const auf = lauf(f, T.handy[0], T.handy[1]); fuelle(c, b, 500, 1085, 1000, 2170, {z: misch(1.02, 1.08, auf)});
  c.globalAlpha = auf; const g = c.createLinearGradient(0, 1500, 0, 2170); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,.9)'); c.fillStyle = g; c.fillRect(0, 1500, 1000, 670);
  c.strokeStyle = deck(W, 0.35); c.lineWidth = 2; for (const k of [1 / 3, 2 / 3]) { c.beginPath(); c.moveTo(1000 * k, 200); c.lineTo(1000 * k, 1640); c.moveTo(0, 200 + 1440 * k); c.lineTo(1000, 200 + 1440 * k); c.stroke(); }
  const d = 1 - 0.18 * fenster(f, T.klick - 8, T.klick, 8, 10); c.strokeStyle = W; c.lineWidth = 12; c.beginPath(); c.arc(500, 1880, 110, 0, 7); c.stroke(); c.fillStyle = W; c.beginPath(); c.arc(500, 1880, 88 * d, 0, 7); c.fill();
  const bl = fenster(f, T.klick, T.klick + 5, 5, 8); c.fillStyle = '#000'; c.globalAlpha = 1; if (bl > 0) { c.fillRect(0, 0, 1000, 1085 * bl); c.fillRect(0, 2170 - 1085 * bl, 1000, 1085 * bl); }
};
const RING = [P.voll, P.abend, P.cafe, P.tag, P.nacht, P.leer] as const;

const zeichne: LichtFilm['zeichne'] = (m, f, bild) => {
  const ganz = (c: Ctx, p: string, z = 1, o: {ox?: number; oy?: number} = {}) => fuelle(c, bild(p), M, 960, 1080, 1920, {z, ...o});
  const dunkler = (c: Ctx, a: number, h = 1100) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, deck('#10141C', a)); g.addColorStop(0.5, deck('#10141C', a * 0.55)); g.addColorStop(1, deck('#10141C', 0)); c.fillStyle = g; c.fillRect(-60, -60, 1200, h + 60); };
  m.stil({gluehen: 0.35, vignette: 0.05, korn: 1.5}); m.grund('#F1EFEA');
  const Z0 = 1.02;
  // 1 Leerer Raum, Linien vermessen ihn
  if (f < T.handy[0] + 1 || f > T.zurueck - 4) m.malen((c) => { ganz(c, P.leer, Z0); dunkler(c, 0.62); });
  if (f < T.handy[0] + 30) m.malen((c) => linien(c, RAUM, lauf(f, T.linien[0], T.linien[1], (t) => t), (x, y) => [M + (x - 0.5) * 1080 * 1.02, 960 + (y - 0.5) * 1920 * 1.02], W, 5), {alpha: 1 - raus(f, T.handy[0] - 2, 14)});
  // 2 Handy vor laufenden Wörtern
  const h = handy(f);
  if (h.da) {
    m.malen((c) => { c.fillStyle = HELLBLAU; c.fillRect(-60, -60, 1200, 2100); reihen(c, 'LEER', W, {y: 960, size: 420, n: 7, lauf: (f - T.handy[0]) * 6, an: (i) => rein(f, T.leer - 16 + Math.abs(i - 3) * 3, 20), dicht: (i) => (i % 2 ? 0.35 : 0.95)}); });
    schatten(m, h, {a: 0.34, dx: 30, dy: 120, weich: 70}); m.geraet({...h, bild, spiegel: 0.35 * lauf(f, T.handy[0], T.handy[1]), hell: 1, schirm: (c) => kameraApp(c, f, bild(P.leer))});
  }
  // 3 Buchstaben füllen sich mit dem neuen Raum, dann fährt die Kamera hindurch
  if (f > T.buch - 6 && f < T.durch[1] + 2) {
    const flaeche = lauf(f, T.buch - 6, T.buch + 14); const v = lauf(f, T.durch[0], T.durch[1], EASE.inOut); const s = 26 ** v;
    m.malen((c) => { c.fillStyle = BLAU; c.fillRect(-60, 1980 - 2040 * flaeche, 1200, 2100); });
    m.malen((c) => {
      // Schrift als Maske: erst Buchstaben, dann das Foto nur dort
      const z = ['ZU', 'HAU', 'SE']; const [px, py] = [592, 960]; // Punkt im Balken des H/A, durch den gefahren wird
      z.forEach((t, r) => { const p = feder(f - T.buch - 8 - r * 7, 14, 0.74); if (p <= 0) return; c.save(); c.translate(px, py); c.scale(s, s); c.translate(-px, -py); wort(c, t, M + (r % 2 ? 1 : -1) * (1 - p) * 1300, 960 + (r - 1) * 520, r === 1 ? 500 : 640, W, {w: 800, spur: -0.06}); c.restore(); });
      if (v > 0.93) { c.globalAlpha = lauf(v, 0.93, 1); c.fillStyle = W; c.fillRect(-60, -60, 1200, 2100); c.globalAlpha = 1; }
      c.globalCompositeOperation = 'source-in'; ganz(c, P.voll, misch(1.35, 1.06, lauf(f, T.buch, T.durch[1])));
    });
  }
  // 4 Der eingerichtete Raum, Streifen klappen um
  if (f >= T.durch[1] && f < T.teile[0] + 14) m.malen((c) => {
    const n = 6; const b = 1080 / n; c.fillStyle = '#0A0D14'; c.fillRect(-60, -60, 1200, 2100);
    for (let i = 0; i < n; i++) { const hin = lauf(f, T.um[0] + i * 3, T.um[0] + 22 + i * 3); const her = lauf(f, T.um[1] - 16 + (n - i) * 3, T.um[1] + 6 + (n - i) * 3); const w = (hin - her) * Math.PI; const vorn = Math.cos(w) > 0; const k = Math.abs(Math.cos(w)); const x = (i + 0.5) * b;
      c.save(); c.translate(x, 0); c.scale(k, 1); c.translate(-x, 0); c.beginPath(); c.rect(i * b - 0.6, -10, b + 1.2, 1940); c.clip(); ganz(c, vorn ? P.voll : P.leer, vorn ? 1.06 : 1.06); c.fillStyle = deck('#0A0E18', 0.55 * (1 - k)); c.fillRect(i * b - 1, 0, b + 2, 1920); c.restore(); }
    dunkler(c, 0.6);
  });
  // 5 Einzelteile unter der Glaslupe, jedes in eigener Farbe
  if (f > T.teile[0] - 2 && f < T.wiese + 16) TEILE.forEach(([t, ox, oy, z, k], i) => {
    const at = T.teile[i]; const bis = T.teile[i + 1] ?? T.wiese; if (f < at || f > bis + 18) return; const p = feder(f - at - 2, 13, 0.68); const fl = lauf(f, at, at + 14); const dreh = (f - at) / 60;
    m.malen((c) => { c.fillStyle = k; if (i % 2) c.fillRect(-60, -60, 1200 * fl, 2100); else c.fillRect(-60, 1980 - 2040 * fl, 1200, 2100); });
    if (fl < 0.4) return; m.malen((c) => { c.save(); if (fl < 1) { c.beginPath(); if (i % 2) c.rect(-60, -60, 1200 * fl, 2100); else c.rect(-60, 1980 - 2040 * fl, 1200, 2100); c.clip(); } c.translate(M, 560); wort(c, t, 0, (1 - p) * 300, 330, i === 2 ? D : W, {w: 800, spur: -0.06}); c.restore(); });
    const r = 860 * p; const y = 1160; m.glas({formen: [{x: M, y, w: r, h: r}], rand: 130, dicke: 260, saum: 0.5, deckt: 0, hoch: 80, schatten: 0.5, glanz: 1.1, durch: (c) => { c.fillStyle = k; c.fillRect(0, 0, 1080, 1920); fuelle(c, bild(P.voll), M, y, r * 1.25, r * 1.25, {ox: ox + 0.012 * Math.sin(dreh * 2), oy, z: z * (1.12 - 0.12 * p + 0.05 * dreh)}); }});
  });
  // 6 Wiese, Bauplan, Haus
  const bau = lauf(f, T.bau[0], T.bau[1]);
  if (f > T.wiese - 2 && f < T.ring + 20) {
    const zz = 1.04 + 0.04 * lauf(f, T.wiese, T.ring, (t) => t); const auf = lauf(f, T.wiese, T.wiese + 18);
    m.malen((c) => {
      c.beginPath(); c.rect(-60, 1980 - 2040 * auf, 1200, 2100); c.clip(); ganz(c, P.wiese, zz); c.fillStyle = deck('#0C2A4A', 0.5 * fenster(f, T.plan[0] - 10, T.bau[1], 24, 6)); c.fillRect(-60, -60, 1200, 2100);
      if (bau > 0) { const y = 1920 * (1 - bau); c.save(); c.beginPath(); c.rect(-60, y, 1200, 2000); c.clip(); ganz(c, P.tag, zz); c.restore(); if (bau < 1) { c.fillStyle = W; c.fillRect(-60, y - 3, 1200, 6); } }
      ([P.abend, P.nacht] as const).forEach((p, i) => { const q = lauf(f, T.zeit[i + 1] - 4, T.zeit[i + 1] + 16); if (q <= 0) return; const n = 5; for (let k = 0; k < n; k++) { const e = klemme(q * 1.8 - k * 0.2); c.save(); c.beginPath(); c.rect((k * 1080) / n - 0.5, i ? 1920 * (1 - e) : 0, 1080 / n + 1, 1920 * e); c.clip(); ganz(c, p, zz); c.restore(); } });
      dunkler(c, 0.55 * auf);
    });
    if (f > T.plan[0] && bau < 1) m.malen((c) => { c.beginPath(); c.rect(-60, -60, 1200, 1920 * (1 - bau) + 60); c.clip(); linien(c, HAUS, lauf(f, T.plan[0], T.plan[1], (t) => t), (x, y) => [M + (x - 0.5) * 1080 * zz, 960 + (y - 0.5) * 1920 * zz], '#BFE0FF', 5); });
  }
  // 7 Karussell aus Ansichten
  if (f > T.ring - 2 && f < T.marke + 24) {
    const an = feder(f - T.ring, 11, 0.86); const zu = lauf(f, T.marke - 8, T.marke + 14, EASE.in); m.malen((c) => { c.fillStyle = '#F1EFEA'; const q = lauf(f, T.ring - 2, T.ring + 14); c.fillRect(-60, 960 - 1040 * q, 1200, 2080 * q); });
    const phi = kurve(f, [[T.ring, -2.2], [T.ring + 50, 0.9], [T.marke, 2.6], [T.marke + 24, 5]]); const l = RING.map((p, i) => ({p, a: phi + (i * Math.PI * 2) / RING.length})).sort((a, b) => Math.cos(a.a) - Math.cos(b.a));
    m.malen((c) => l.forEach(({p, a}) => { const z = (Math.cos(a) + 1) / 2; const s = misch(0.46, 1, z) * an * (1 - zu); if (s < 0.02) return; const [b, hh] = [560 * s, 900 * s]; const x = M + Math.sin(a) * 520 * an * (1 - zu); const y = 1130 - 90 * (1 - z); c.save(); c.shadowColor = 'rgba(20,24,40,.35)'; c.shadowBlur = 70 * z; c.shadowOffsetY = 40 * z; c.fillStyle = '#ccc'; kasten(c, x, y, b * misch(0.55, 1, Math.abs(Math.cos(a))), hh, 46 * s); c.fill(); c.shadowColor = 'transparent'; c.clip(); fuelle(c, bild(p), x, y, b, hh, {z: 1.08}); c.fillStyle = deck('#F1EFEA', 0.5 * (1 - z)); c.fillRect(x - b, y - hh, 2 * b, 2 * hh); c.restore(); }));
  }
  if (f > T.zurueck - 4) m.malen((c) => { const r = lauf(f, T.zurueck - 4, T.frames - 12, EASE.inOut); c.save(); c.beginPath(); c.rect(-60, -60, 1200, 2100); c.fillStyle = '#F1EFEA'; const [bw, bh] = [1080 * r, 1920 * r]; c.rect(M + bw / 2, 960 - bh / 2, -bw, bh); c.fill('evenodd'); c.restore(); });
  // Sätze
  m.malen((c) => {
    schaerfe(c, f + 80, ['Vier Wände.'], {at: 0, out: T.weg + 74, size: 190, y: 470, farbe: W, max: 840});
    steigt(c, f, ['Nichts', 'umgebaut.'], {at: T.um[0] + 6, out: T.um[1] - 14, size: 190, y: 420, farbe: W}, 1.2);
    hops(c, f, ['Ein Zuhause.'], {at: T.satz[0], out: T.um[0] - 6, size: 190, y: 470, farbe: W, max: 830}, 6);
    walze(c, f, [[T.wiese + 14, 'Hier ist nichts.'], [T.dein, 'Hier ist dein Haus.']], {out: T.zeit[0] - 6, size: 170, y: 420, farbe: W, max: 840});
    walze(c, f, [[T.zeit[0], 'Mittags.'], [T.zeit[1], 'Abends.'], [T.zeit[2], 'Nachts.']], {out: T.ring - 6, size: 230, y: 440, farbe: W});
    schnitt(c, f, ['Alles aus', 'einem Foto.'], {at: T.ring + 14, out: T.marke - 12, size: 170, y: 380, farbe: D});
    marke(c, f, T.marke + 8, T.zurueck - 6, D);
    if (f > T.zurueck) schaerfe(c, f, ['Vier Wände.'], {at: T.zurueck + 8, size: 190, y: 470, farbe: farbmix(D, W, lauf(f, T.zurueck + 8, T.zurueck + 28)), max: 840}, 0.8);
  });
};
export const linse2: LichtFilm = {zeichne, bilder: (f) => [...(f > T.ring - 6 && f < T.marke + 26 ? RING : f < T.durch[1] + 4 || f > T.zurueck - 8 ? [P.leer, P.voll] : f < T.wiese + 20 ? [P.leer, P.voll] : [P.wiese, P.tag, P.abend, P.nacht]), ...(f >= T.wiese - 4 && f < T.wiese + 20 ? [P.wiese, P.tag] : []), ...(f > T.ring - 8 && f < T.ring + 22 ? [P.wiese, P.tag, P.abend, P.nacht] : []), ...bahnBilder(handy(f))]};
export const Linse2: React.FC = () => <Buehne film={linse2} />;
