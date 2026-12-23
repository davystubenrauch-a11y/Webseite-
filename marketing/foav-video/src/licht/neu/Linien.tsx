import React from 'react';
import {EASE, LVOR} from '../../tokens/foav-motion-tokens';
import {Buehne, LichtFilm, type Bilder} from '../Buehne';
import type {Ctx} from '../motor';
import {deck, feder, fuelle, klemme, kurve, lauf, misch} from '../werkzeug';
import {LICHT_NACHT, TIEF, kreisfrei, lichtMarke, lichtzeilen, tafel, zeile} from './vor';
import {M, W} from './welt';

/** Vorführung „Rendering“: Der alte Laden zerfällt in leuchtende Linien, daraus wächst der neue Raum. Danach stehen Foto, Linien und Rendering im Raum, es folgen drei weitere Räume. */
const T = LVOR.linien; const H = 'photos/haus/';
const B = {alt: `${H}cafe-vorher.jpg`, linien: `${H}linien.webp`, neu: `${H}cafe-nachher.jpg`} as const;
const RAEUME = [[`${H}wohnung-vorher-licht.jpg`, `${H}wohnung-nachher-licht.jpg`, 0.5], [`${H}haus-vorher.jpg`, `${H}haus-nachher.jpg`, 0.42], [`${H}bad-vorher.jpg`, `${H}bad-nachher.jpg`, 0.5]] as const;
const SCHIEFER = `${H}bad-schiefer.jpg`; const NAMEN = ['Die Wohnung.', 'Das Haus.', 'Das Bad.'] as const;
const FX = 556; const FY = 800; // Fluchtpunkt des Raums
const voll = (c: Ctx, b: ImageBitmap, z = 1) => { c.save(); c.translate(FX, FY); c.scale(z, z); c.translate(-FX, -FY); c.drawImage(b, 0, 0, 1080, 1920); c.restore(); };
/** Nur innerhalb der Welle (Radius r um den Fluchtpunkt), weiche Kante. */
const blatt = new Map<string, OffscreenCanvas>();
const welle = (name: string, r: number, kante: number, male: (c: Ctx) => void, ring = false) => { let b = blatt.get(name); if (!b) { b = new OffscreenCanvas(1080, 1920); blatt.set(name, b); } const c = b.getContext('2d') as Ctx; c.reset(); male(c); c.globalCompositeOperation = 'destination-in'; const g = c.createRadialGradient(FX, FY, Math.max(0, r - kante), FX, FY, Math.max(1, r)); g.addColorStop(0, `rgba(0,0,0,${ring ? 0 : 1})`); if (ring) g.addColorStop(0.75, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); return b; };
const ring = (c: Ctx, r: number, dick: number, farbe: string, a: number, x = FX, y = FY) => { if (r < 2 || a <= 0) return; const g = c.createRadialGradient(x, y, Math.max(0, r - dick), x, y, r + dick * 0.5); g.addColorStop(0, deck(farbe, 0)); g.addColorStop(0.68, deck(farbe, a)); g.addColorStop(1, deck(farbe, 0)); c.fillStyle = g; c.fillRect(-60, -60, 1200, 2040); };
const RAND = 40;
const karte = (c: Ctx, w: number, h: number) => { c.beginPath(); c.roundRect(0, 0, w, h, RAND); c.clip(); };

const zeichne: LichtFilm['zeichne'] = (m, f, bild) => {
  m.stil({gluehen: 0.55, vignette: 0.1, korn: 1.3}); m.grund(TIEF); const end = f > T.zurueck - 1; const zeit = f / 60;
  const z = 1 + 0.05 * lauf(f, 0, T.linien, (v) => v) + 0.12 * lauf(f, T.linien, T.voll + 20, EASE.inOut) - 0.17 * lauf(f, T.voll + 20, T.raus, EASE.inOut);
  const r1 = 1500 * lauf(f, T.linien, T.linien + 62, EASE.inOut); const r2 = 1500 * lauf(f, T.voll, T.voll + 74, EASE.inOut);
  const schleier = (c: Ctx, a: number, h = 760) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(8,8,12,${0.78 * a})`); g.addColorStop(0.55, `rgba(8,8,12,${0.5 * a})`); g.addColorStop(1, 'rgba(8,8,12,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, h); };
  if (f < T.raus + 2) {
    if (r1 < 1500) m.malen((c) => { voll(c, bild(B.alt), z); schleier(c, 1); });
    if (r1 > 0) { m.malen((c) => { const g = c.createRadialGradient(FX, FY, Math.max(0, r1 - 260), FX, FY, r1 + 1); g.addColorStop(0, TIEF); g.addColorStop(1, deck(TIEF, 0)); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }); }
    if (r1 > 0 && r2 < 1500) { const atem = 0.9 + 0.1 * Math.sin(f / 9); const l = welle('linien', r1, 200, (c) => voll(c, bild(B.linien), z));
      m.lichtschrift((c) => { c.globalAlpha = atem; c.drawImage(l, 0, 0); }, {zeit: zeit * 2.2, farben: LICHT_NACHT, skala: 480, tiefe: 5, rand: 0});
      const v = welle('front', (r1 < 1490 ? r1 : ((f - T.linien - 62) * 26) % 1700), 300, (c) => voll(c, bild(B.linien), z), true); m.leuchten((c) => { c.drawImage(v, 0, 0); if (r1 < 1490) ring(c, r1, 130, '#5F8FFF', 0.32); }, 2.1); }
    if (r2 > 0) { const n = welle('neu', r2, 240, (c) => voll(c, bild(B.neu), z)); m.malen((c) => { c.drawImage(n, 0, 0); schleier(c, lauf(f, T.voll + 26, T.voll + 60) * (1 - 0)); }); if (r2 < 1490) m.leuchten((c) => ring(c, r2, 170, '#FFC79A', 0.5), 1.7); }
  }
  // ── Drei Tafeln im Raum: Foto, Linien, Rendering ──
  if (f >= T.raus && f < T.gang + 40) { const klein = lauf(f, T.raus, T.raus + 34, EASE.inOut); const auf = feder(f - T.raus - 24, 7.5, 0.85) * (1 - lauf(f, T.zu, T.zu + 30, EASE.inOut)); const dy = (0.86 - 0.3 * lauf(f, T.raus + 20, T.zu, EASE.inOut)) * auf; const dx = 0.12 * auf; const s = misch(1, 0.52, klein) * (1 + 1.2 * lauf(f, T.zu + 16, T.gang + 34, EASE.in)); const weg = lauf(f, T.gang + 6, T.gang + 34); const oy = misch(960, 1190, klein);
    m.scheine([{x: 300, y: 900, r: 820, farbe: '#2F62FF', a: 0.36 * klein * (1 - weg)}, {x: 860, y: 1500, r: 720, farbe: '#FF7A45', a: 0.2 * klein * (1 - weg)}]);
    ([[B.alt, -640], [B.linien, 0], [B.neu, 640]] as const).forEach(([p, zz], i) => m.flaeche({name: `drei${i}`, w: 1080, h: 1920, stand: `${i === 1 ? Math.round(f) : klein.toFixed(3)}`, alpha: (i === 2 ? 1 : klemme(auf * 3)) * (1 - weg), ecken: tafel(1080, 1920, zz * auf, dy, dx, {s, oy, ox: 540 - 70 * auf}), malt: (c) => { c.beginPath(); c.roundRect(0, 0, 1080, 1920, 64 * klein); c.clip(); if (i === 1) { c.fillStyle = 'rgba(10,18,48,.55)'; c.fillRect(0, 0, 1080, 1920); const g = c.createLinearGradient(0, 0, 1080, 1920); const v = (f / 90) % 1; [0, 0.33, 0.66, 1].forEach((q, n) => g.addColorStop(q, ['#9CC2FF', '#FFFFFF', '#FF9C6B', '#6E9BFF'][(n + Math.floor(v * 4)) % 4])); void g; c.drawImage(bild(p), 0, 0, 1080, 1920); c.drawImage(bild(p), 0, 0, 1080, 1920); c.strokeStyle = 'rgba(150,185,255,.75)'; c.lineWidth = 6; c.beginPath(); c.roundRect(3, 3, 1074, 1914, 62); c.stroke(); } else { c.drawImage(bild(p), 0, 0, 1080, 1920); if (i === 2) { c.globalAlpha = 1 - klein; schleier(c, 1); } } }}));
  }
  // ── Drei weitere Räume: Tafel kommt aus der Tiefe, Lichtwelle verwandelt sie, Kamera fährt durch ──
  if (f > T.gang - 4 && f < T.sog + 30) { const an = lauf(f, T.gang, T.gang + 40) * (1 - lauf(f, T.sog, T.sog + 24)); m.scheine([{x: 540 + 300 * Math.sin(f / 50), y: 960, r: 1000, farbe: '#2F62FF', a: 0.24 * an}, {x: 540 - 380 * Math.sin(f / 50), y: 1500, r: 560, farbe: '#FF7A45', a: 0.12 * an}]);
    [2, 1, 0].forEach((i) => { const at = [T.r1, T.r2, T.r3][i]; const zz = kurve(f, [[at - 60, -7600], [at + 6, -260], [at + 74, 40], [at + 116, i === 2 ? 120 : 2380]]); const a = lauf(f, at - 56, at - 24) * (i === 2 ? 1 : 1 - lauf(f, at + 96, at + 112)); if (a <= 0) return; const [vor, nach, oy] = RAEUME[i]; const dreh = (i % 2 ? -1 : 1) * misch(0.62, 0.05, lauf(f, at - 50, at + 20, EASE.out)); const e = i === 2 ? lauf(f, T.sog, T.sog + 26, EASE.in) : 0; const wl = lauf(f, at + 10, at + 48, EASE.inOut); const w2 = i === 2 ? lauf(f, at + 56, at + 92, EASE.inOut) : 0;
      m.flaeche({name: `raum${i}`, w: 1000, h: 1560, stand: `${wl.toFixed(3)}${i === 2 ? w2.toFixed(3) : ''}`, alpha: a, ecken: tafel(1000, 1560, zz, 0, 0, {eigen: dreh + e * 0.8, x: (i % 2 ? 1 : -1) * 40 * (1 - e), s: 0.86 * (1 - 0.97 * e), oy: misch(1130, 960, e)}), malt: (c) => { karte(c, 1000, 1560); fuelle(c, bild(vor), 500, 780, 1000, 1560, {oy, z: 1.02}); ([[wl, nach], [w2, SCHIEFER]] as const).forEach(([wl, nach]) => { if (wl > 0) { const y = 1560 * (1 - wl) - 60; c.save(); c.beginPath(); c.rect(0, y, 1000, 1700); c.clip(); fuelle(c, bild(nach), 500, 780, 1000, 1560, {oy, z: 1.02}); c.restore(); if (wl < 1) { const g = c.createLinearGradient(0, y - 90, 0, y + 90); g.addColorStop(0, 'rgba(120,165,255,0)'); g.addColorStop(0.46, 'rgba(140,180,255,.75)'); g.addColorStop(0.5, '#FFFFFF'); g.addColorStop(0.54, 'rgba(255,170,120,.8)'); g.addColorStop(1, 'rgba(255,140,90,0)'); c.fillStyle = g; c.fillRect(0, y - 90, 1000, 180); } } }); }}); }); }
  // ── Schrift ──
  if (!end) { m.malen((c) => { zeile(c, f + 60, ['Dein Laden.', 'Heute.'], {at: 0, out: T.linien + 56, y: 270, size: 150, farbe: W, w: 700}); zeile(c, f, ['Dein Laden.'], {at: T.nach, out: T.gebaut - 14, y: 250, size: 150, farbe: W, w: 700}); zeile(c, f, ['Ein Rendering'], {at: T.satz3, out: T.zu + 2, y: 270, size: 132, farbe: W, w: 700}); zeile(c, f, ['aus einem Foto.'], {at: T.satz3 + 16, out: T.zu + 6, y: 410, size: 132, farbe: W, w: 700}); });
    lichtzeilen(m, f, ['Nach dem Umbau.'], {at: T.nach + 12, out: T.gebaut - 12, y: 410, size: 150}); m.malen((c) => zeile(c, f, ['Und noch ist'], {at: T.gebaut + 6, out: T.raus - 14, y: 250, size: 150, farbe: W, w: 700})); lichtzeilen(m, f, ['nichts gebaut.'], {at: T.gebaut + 20, out: T.raus - 12, y: 410, size: 150}); }
  [T.r1, T.r2, T.r3].forEach((at, i) => m.malen((c) => zeile(c, f, [NAMEN[i]], {at: at - 14, out: i < 2 ? at + 76 : T.sog - 4, y: 300, size: 150, farbe: W, w: 700})));
  // ── FOAV, dann öffnet sich wieder der alte Laden ──
  if (end) { const o = 1500 * lauf(f, T.zurueck, T.zurueck + 40, EASE.inOut); m.malen((c) => { voll(c, bild(B.alt), 1); schleier(c, 1); zeile(c, f, ['Dein Laden.', 'Heute.'], {at: T.zurueck + 18, y: 270, size: 150, farbe: W, w: 700}); }); m.malen((c) => { c.fillStyle = TIEF; kreisfrei(c, M, 960, o); }); if (o < 1490) m.leuchten((c) => ring(c, o, 120, '#6C97FF', 0.45, M, 960), 1.6); }
  lichtMarke(m, f, T.marke, T.zurueck - 14);
};
export const linien: LichtFilm = {zeichne, bilder: (f) => [...(f < T.gang + 44 ? [B.alt, B.linien, B.neu] : []), ...(f > T.zurueck - 4 ? [B.alt] : []), ...(f > T.gang - 6 && f < T.sog + 32 ? [...RAEUME.flatMap(([a, b]) => [a, b]), SCHIEFER] : [])]};
export const Linien: React.FC = () => <Buehne film={linien} />;
void ({} as Bilder);
