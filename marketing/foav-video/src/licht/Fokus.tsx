import React from 'react';
import {EASE, LFOKUS as T} from '../tokens/foav-motion-tokens';
import {Buehne, LichtFilm, type Bilder} from './Buehne';
import type {Ctx} from './motor';
import {breite, deck, feder, fenster, fuelle, klemme, lauf, misch, raus, wort, zug} from './werkzeug';

/** FOAV-Film: „Wie sieht man dich? So? Oder so?“ Danach zieht die Schärfe durch vier Angebote, am Ende steht, wofür FOAV steht. */
const M = 540;
const W = '#FFFFFF';
const TINTE = '#10161D';
const TEAL = '#1FA79B';
const P = {cafe: 'photos/cafe-nachher.png', seite: 'screens/klar/neu.jpg', leer: 'photos/neubau/hoch-grund.jpg', haus: 'photos/neubau/hoch-abend.jpg', platte: 'photos/nfc-morgenduft.png'} as const;
const film = (f: number) => `studio/klip/fahrt/${String(klemme(Math.round((f - T.halt[1] + 50) * 0.42), 0, 151)).padStart(4, '0')}.jpg`;
type Malt = (c: Ctx, w: number, h: number) => void;
const flaeche = new Map<string, OffscreenCanvas>();
const tafel = (name: string, w: number, h: number) => { let t = flaeche.get(name); if (!t) { t = new OffscreenCanvas(w, h); flaeche.set(name, t); } if (t.width !== w || t.height !== h) { t.width = w; t.height = h; } const c = t.getContext('2d')! as unknown as Ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none'; c.clearRect(0, 0, w, h); return [t, c] as const; };
/** Zeichnet einen Gegenstand mit Objektiv-Unschärfe b (px). Starke Unschärfe wird klein gerechnet. */
const optik = (c: Ctx, malt: Malt, x: number, y: number, w: number, h: number, b: number, dreh = 0, a = 1) => {
  if (a <= 0.003 || w < 4) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(dreh);
  if (b < 0.7) { c.translate(-w / 2, -h / 2); malt(c, w, h); c.restore(); return; }
  const k = klemme(b / 3.5, 1, 12); const rand = b * 2.6 + w * 0.2; const [tw, th] = [Math.ceil((w + rand * 2) / k), Math.ceil((h + rand * 2) / k)];
  const [t1, c1] = tafel('a', tw, th); c1.save(); c1.imageSmoothingQuality = 'high'; c1.scale(1 / k, 1 / k); c1.translate(rand, rand); malt(c1, w, h); c1.restore();
  const [t2, c2] = tafel('b', tw, th); c2.filter = `blur(${(b / k).toFixed(2)}px)`; c2.drawImage(t1, 0, 0); c2.filter = 'none';
  c.imageSmoothingQuality = 'high'; c.drawImage(t2, -w / 2 - rand, -h / 2 - rand, tw * k, th * k); c.restore();
};
/** Schärfe zieht auf das Wort und wandert nach vorn weiter. */
const zieh = (c: Ctx, f: number, zeilen: readonly string[], q: {at: number; out: number; size: number; y: number; farbe: string}) => {
  const p = lauf(f, q.at, q.at + 26, EASE.out); const r = raus(f, q.out, 20); if (p <= 0 || r >= 1) return;
  const g = Math.min(q.size, ...zeilen.map((z) => (q.size * 790) / breite(z, q.size))); const w = 1000; const h = g * 1.04 * zeilen.length + g * 0.5; const s = misch(0.8, 1, p) + 0.34 * r + 0.0004 * (f - q.at);
  optik(c, (k, ww) => { k.save(); k.scale(ww / w, ww / w); zeilen.forEach((z, i) => wort(k, z, w / 2, g * 0.75 + i * g * 1.04, g, q.farbe)); k.restore(); }, M, q.y + ((zeilen.length - 1) * g * 1.04) / 2, w * s, h * s, (1 - p) * 34 + r * 40, 0, klemme(p * 2.2) * (1 - r));
};
const ecken = (c: Ctx, x: number, y: number, w: number, h: number, farbe: string, dick = 6) => { const l = 54; const r = 26; c.lineWidth = dick; c.strokeStyle = farbe; c.lineCap = 'round'; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const [px, py] = [x + (sx * w) / 2, y + (sy * h) / 2]; c.beginPath(); c.moveTo(px - sx * l, py); c.lineTo(px - sx * r, py); c.quadraticCurveTo(px, py, px, py - sy * r); c.lineTo(px, py - sy * l); c.stroke(); } };
const rund = (c: Ctx, w: number, h: number, r: number) => { c.save(); c.shadowColor = 'rgba(16,32,48,.34)'; c.shadowBlur = w * 0.09; c.shadowOffsetY = w * 0.05; c.beginPath(); c.roundRect(0, 0, w, h, r * w); c.fillStyle = '#fff'; c.fill(); c.restore(); };
const bildkarte = (b: ImageBitmap, oy = 0.5): Malt => (c, w, h) => { rund(c, w, h, 0.09); c.save(); c.beginPath(); c.roundRect(0, 0, w, h, w * 0.09); c.clip(); fuelle(c, b, w / 2, h / 2, w, h, {oy}); c.restore(); };
const CY = 900; const [KW, KH] = [500, 889]; const PR = 325;

export const zeichneFokus: LichtFilm['zeichne'] = (m, f, bild: Bilder) => {
  const ruhig = 1 - lauf(f, T.los - 20, T.frames - 4); const los = lauf(f, T.los, T.frames - 8, EASE.inOut);
  m.kamera({x: M + 7 * ruhig * Math.sin(f / 47), y: 960 + 6 * ruhig * Math.sin(f / 39), s: 1.02 + 0.045 * lauf(f, T.scharf, T.halt[0] - 10) * (1 - lauf(f, T.halt[0] - 10, T.halt[0] + 40)) + 0.04 * fenster(f, T.alle, T.sinn - 20, 110, 30) + 0.05 * fenster(f, T.sinn, T.marke - 10, 100, 40), kippX: 0.035 * ruhig * Math.sin(f / 44), kippY: 0.05 * ruhig * Math.sin(f / 36)});
  m.stil({licht: -2.1 + 0.4 * Math.sin(f / 55), himmel: '#F2F8FF', boden: '#9FB4BF', gluehen: 0.4, vignette: 0.1, korn: 1.7});
  const z = Math.sin(f / 62);
  m.raum(['#EEF2F5', '#E1E8ED', '#CBD7DE'], [{x: 180 + 80 * z, y: 380, r: 760, farbe: '#FFFFFF', a: 0.85}, {x: 960 - 60 * z, y: 640, r: 720, farbe: '#9DC0EE', a: 0.55}, {x: 160, y: 1500 + 70 * z, r: 820, farbe: '#5FC0B4', a: 0.5}, {x: 980, y: 1800, r: 640, farbe: '#5B86D6', a: 0.45}]);

  // ── Tiefe: c ist die Entfernung, auf die scharf gestellt ist ──
  const c0 = zug(f, [[0, -1], [T.halt[0], 0], [T.halt[1], 1], [T.halt[2], 2], [T.halt[3], 3]], 8.5, 0.82); const alle = feder(f - T.alle, 9.5, 0.86); const sinn = lauf(f, T.sinn - 22, T.sinn + 8, EASE.in);
  const ox = [-430, 470, -470, 430]; const oy = [40, -30, 30, -10]; const kx = zug(f, [[0, 0], [T.halt[0], ox[0]], [T.halt[1], ox[1]], [T.halt[2], ox[2]], [T.halt[3], ox[3]]], 8.5, 0.9); const ky = zug(f, [[0, 0], [T.halt[0], oy[0]], [T.halt[1], oy[1]], [T.halt[2], oy[2]], [T.halt[3], oy[3]]], 8.5, 0.9);
  const teil = lauf(f, T.halt[2] + 26, T.halt[2] + 82, EASE.inOut);
  const geteilt = (c: Ctx, w: number, h: number) => { bildkarte(bild(P.leer))(c, w, h); if (teil <= 0) return; c.save(); c.beginPath(); c.roundRect(0, 0, w, h, w * 0.09); c.clip(); c.beginPath(); c.rect(0, 0, w * teil, h); c.clip(); fuelle(c, bild(P.haus), w / 2, h / 2, w, h); c.restore(); };
  const malt: readonly Malt[] = f < T.halt[0] - 90 || f > T.sinn + 18 ? [] : [bildkarte(bild(P.seite), 0), bildkarte(bild(film(f))), geteilt, (c, w, h) => { c.save(); c.shadowColor = 'rgba(16,32,48,.36)'; c.shadowBlur = w * 0.08; c.shadowOffsetY = w * 0.05; c.drawImage(bild(P.platte), 0, 0, w, h); c.restore(); }];
  const lage = (i: number) => { const d = i - c0 + 1; const s = 1 / Math.max(0.2, d); const [gx, gy] = [M + (i % 2 ? 205 : -205), 720 + (i > 1 ? 440 : 0)]; const b = Math.abs(s - 1) * 44 * (1 - alle);
    const frei = klemme((d - 0.3) / 0.22) * klemme((3.4 - d) / 0.8); const ga = 0.72; return {x: misch(M + (ox[i] - kx) * s, gx, alle), y: misch(CY + (oy[i] - ky) * s, gy, alle), s: misch(f > T.alle && i < 3 ? 1.5 : Math.min(s, 3.4), ga, alle), b: (f > T.alle && i < 3 ? 30 * (1 - alle) : b) + 60 * sinn, a: misch(f > T.alle && i < 3 ? 0 : frei, 1, klemme(alle * 1.9 - 0.7)) * (1 - sinn), d}; };
  if (f > T.halt[0] - 40 && sinn < 1) [3, 2, 1, 0].forEach((i) => {
    const q = lage(i); if (q.a <= 0.003) return; const pl = i === 3; const w = pl ? PR * 2 : KW; const hg = pl ? PR * 2 : misch(KH, 560, alle); const s = q.s * (pl ? misch(1, 0.79, alle) : 1);
    const echt = pl ? klemme((2 - q.b) / 1.4) : 0; const zeit = f - T.halt[3];
    if (echt < 1) m.malen((c) => optik(c, malt[i], q.x, q.y, w * s, hg * s, q.b, pl ? 0 : (i % 2 ? 0.03 : -0.03) * (q.d - 1), q.a));
    if (echt > 0) m.scheibe({x: q.x, y: q.y, r: PR * s * 0.985, dreh: [0.1 * Math.sin(zeit / 22) * echt, 0.62 * Math.sin(Math.max(0, zeit - 20) / 24) * echt * (1 - 0.7 * alle), 0], name: 'duft', druck: (c) => { c.fillStyle = '#F6F4F1'; c.fillRect(0, 0, 1024, 1024); c.drawImage(bild(P.platte), -14, -14, 1052, 1052); }, koerper: '#F4F2EE', kante: '#7FB4F0', kantenlicht: 0.5, hell: 1.32, schwenk: 0.7 * Math.sin(f / 34), alpha: echt * (1 - sinn)});
  });
  // Griff am Bildwechsel
  if (teil > 0 && teil < 1) { const q = lage(2); const x = q.x + (teil - 0.5) * KW * q.s; m.malen((c) => { c.fillStyle = W; c.fillRect(x - 2.5, q.y - (KH / 2) * q.s, 5, KH * q.s); }); m.glas({formen: [{x, y: q.y, w: 104, h: 104}], rand: 30, dicke: 100, saum: 0.6, deckt: 0.06, hoch: 22, schatten: 0.4}); }
  // Funkring um die Platte
  [T.halt[3] + 44, T.halt[3] + 62].forEach((at) => { const t = lauf(f, at, at + 60, EASE.out); if (t > 0 && t < 1) { const q = lage(3); const d = misch(PR * 2, 1000, t); m.glas({formen: [{x: q.x, y: q.y, w: d, h: d}], ring: 20, rand: 20, dicke: 90, saum: 0.6, deckt: 0, schatten: 0, glanz: 0.8, alpha: (1 - t) ** 1.2}); } });
  // Knopf auf der Website
  { const kp = feder(f - T.halt[0] - 26, 14, 0.62) * (1 - raus(f, T.halt[1] - 14, 14)); if (kp > 0.02) { const q = lage(0); const dr = 1 - 0.08 * fenster(f, T.halt[0] + 58, T.halt[0] + 63, 5, 8); const ok = lauf(f, T.halt[0] + 64, T.halt[0] + 76); const w = misch(410, 300, ok); m.glas({formen: [{x: q.x - 70, y: q.y + 372, w: w * kp * dr, h: 112 * kp * dr}], rand: 40, dicke: 120, matt: 7, saum: 0.5, farbe: ok > 0.5 ? TEAL : '#0B1218', deckt: 0.9, hoch: 50, schatten: 0.5, glanz: 1.1}); m.malen((c) => { c.globalAlpha = klemme(kp * 2 - 1); wort(c, ok > 0.5 ? 'Reserviert' : 'Tisch reservieren', q.x - 70, q.y + 372, 42, W, {spur: -0.035}); }); } }

  // ── Café: erst verschwommen, dann scharf, dann fliegt die Kamera hindurch ──
  if (f < T.halt[0] + 40) {
    const s = 1 / Math.max(0.12, -c0); const a = 1 - lauf(f, T.halt[0] + 2, T.halt[0] + 20);
    const suche = 30 + 7 * Math.sin(f / 15) + 26 * fenster(f, T.so, T.scharf - 6, 16, 10); const un = Math.max(0.0, suche * (1 - feder(f - T.scharf, 13, 0.62))) + (s - 1) * 30;
    m.malen((c) => { optik(c, (k, w, h) => { fuelle(k, bild(P.cafe), w / 2, h / 2, w, h); k.fillStyle = deck('#0E151B', 0.34); k.fillRect(0, 0, w, h); }, M, 960, 1500 * Math.min(s, 3), 2500 * Math.min(s, 3), Math.abs(un), 0, a); });
  }
  // Sucher-Ecken schnappen auf das, was scharf ist
  const ziele: readonly (readonly [number, number, number, number, number])[] = [[T.scharf, 0, M, 840, 1]];
  ziele.forEach(([at]) => { const p = feder(f - at + 6, 15, 0.6); const a = fenster(f, at - 6, T.halt[0] - 8, 8, 12); if (a > 0) m.malen((c) => ecken(c, M, 1010, misch(900, 620, p), misch(1000, 560, p), deck(W, a))); });
  T.halt.forEach((at, i) => { const e = i < 3 ? T.halt[i + 1] - 6 : T.alle - 6; const a = fenster(f, at + 10, e, 8, 10); if (a <= 0) return; const p = feder(f - at - 10, 15, 0.6); const q = lage(i); const [w, h] = i === 3 ? [PR * 2 + 60, PR * 2 + 60] : [KW + 64, KH + 64]; m.malen((c) => ecken(c, q.x, q.y, w * misch(1.35, 1, p), h * misch(1.35, 1, p), deck(TEAL, a), 7)); });

  // Fokusring aus Glas mit Teilstrichen, dreht bei jedem Halt
  { const auf = feder(f - 16, 9, 0.9) * (1 - lauf(f, T.sinn - 26, T.sinn, EASE.in)); if (auf > 0.01) { const [rx, ry, R] = [M, misch(2560, 2190, auf), 760]; const wi = zug(f, [[0, 0], [T.so, -0.24], [T.scharf, 0.3], [T.halt[0], 0.82], [T.halt[1], 1.34], [T.halt[2], 1.86], [T.halt[3], 2.38], [T.alle, 2.9]], 10, 0.72) + 0.02 * Math.sin(f / 9) * (f < T.scharf ? 1 : 0);
    m.glas({formen: [{x: rx, y: ry, w: R * 2, h: R * 2}], ring: 62, rand: 50, dicke: 110, matt: 9, saum: 0.5, farbe: W, deckt: 0.16, hoch: 30, schatten: 0.3, glanz: 1.1});
    m.malen((c) => { c.lineCap = 'round'; for (let k = 0; k < 120; k++) { const a = -Math.PI / 2 + wi + (k * Math.PI) / 60; const v = Math.cos(a + Math.PI / 2); if (v < 0.55) continue; const gr = k % 5 === 0; c.lineWidth = gr ? 6 : 4; c.strokeStyle = deck(f < T.halt[0] ? W : TINTE, (gr ? 0.95 : 0.45) * klemme((v - 0.55) * 4)); const [i0, i1] = [R - 62 - (gr ? 26 : 15), R - 62 + (gr ? 26 : 15)]; c.beginPath(); c.moveTo(rx + Math.cos(a) * i0, ry + Math.sin(a) * i0); c.lineTo(rx + Math.cos(a) * i1, ry + Math.sin(a) * i1); c.stroke(); } });
    m.glas({formen: [{x: rx, y: ry - R + 62, w: 26, h: 150}], rand: 12, dicke: 30, farbe: TEAL, deckt: 0.9, hoch: 12, schatten: 0.4, glanz: 1.1}); } }

  // ── Worte ──
  m.malen((c) => {
    zieh(c, f + 60, ['Wie sieht', 'man dich?'], {at: 0, out: T.so + 52, size: 200, y: 400, farbe: W});
    zieh(c, f, ['So?'], {at: T.so + 4, out: T.scharf - 8, size: 330, y: 500, farbe: W});
    zieh(c, f, ['Oder so?'], {at: T.scharf + 2, out: T.halt[0] - 14, size: 220, y: 460, farbe: W});
    (['Website.', 'Werbevideo.', 'Rendering.', 'NFC-Platte.'] as const).forEach((k, i) => zieh(c, f, [k], {at: T.halt[i] + 10, out: (i < 3 ? T.halt[i + 1] : T.alle) - 12, size: 150, y: 340, farbe: TINTE}));
    zieh(c, f, ['Im Fokus.'], {at: T.alle + 14, out: T.sinn - 24, size: 190, y: 330, farbe: TINTE});
  });

  // ── Focus On Aesthetic Value → FOAV ──
  if (f > T.sinn - 6) {
    const N = 172; const Z = ['Focus', 'On', 'Aesthetic', 'Value']; const g = 226; const wb = [...'FOAV'].map((k) => breite(k, g, 600, 0)); const o = g * 0.8; const eng = g * 0.07; wb[1] = o; const ganz = wb[0] + o + wb[2] + wb[3] + eng * 2; const start = M - ganz / 2; const mx = [start + wb[0] / 2, start + wb[0] + eng + o / 2, start + wb[0] + eng * 2 + o + wb[2] / 2, start + wb[0] + eng * 2 + o + wb[2] + wb[3] / 2];
    const zu = feder(f - T.marke, 10, 0.85); const weg = lauf(f, T.los - 4, T.los + 16, EASE.in); const lx = 150;
    m.malen((c) => Z.forEach((k, i) => {
      const at = T.sinn + i * 7; const p = lauf(f, at, at + 28, EASE.out); if (p <= 0) return; const y = 520 + i * N * 1.12; const b0 = breite(k[0], N, 600, -0.045); const rest = lauf(f, T.marke - 14 + i * 2, T.marke + 10 + i * 2, EASE.in);
      if (rest < 1) { const w = breite(k.slice(1), N) + 40; optik(c, (q, ww, hh) => { q.save(); q.scale(ww / w, ww / w); wort(q, k.slice(1), 20, (hh / ww) * w * 0.5, N, TINTE, {aus: 'left'}); q.restore(); }, lx + b0 + w / 2 - 20, y, w, N * 1.5, (1 - p) * 30 + rest * 34, 0, klemme(p * 2) * (1 - rest)); }
      const s = misch(N, g, zu); const px = misch(lx + b0 / 2, mx[i], zu); const py = misch(y, 900, zu); const al = klemme(p * 2) * (1 - (i === 1 ? lauf(f, T.marke + 6, T.marke + 22) : 0)) * (1 - (i === 1 ? 0 : weg)); if (al > 0) optik(c, (q, ww, hh) => { q.save(); q.scale(ww / s, ww / s); wort(q, k[0], s / 2, (hh / ww) * s * 0.5, s, i === 1 ? TINTE : TINTE, {spur: 0}); q.restore(); }, px, py, s, s * 1.4, (1 - p) * 30 + weg * 20, 0, al);
    }));
    const lp = feder(f - T.marke - 6, 13, 0.6); if (lp > 0.02) {
      const d = misch(o * lp, 2900, los); const x = misch(mx[1], M, los); const y = misch(900, 960, los); const un = 30 * los + 8 * (1 - los) * (0.5 + 0.5 * Math.sin(f / 9));
      m.glas({formen: [{x, y, w: Math.max(8, d), h: Math.max(8, d)}], rand: misch(38, 90, los), dicke: 90 * (1 - los), saum: 0.6, farbe: '#0E2A33', deckt: 0.9 * (1 - lauf(f, T.los - 2, T.los + 16)), hoch: 26, schatten: 0.5 * (1 - los), glanz: 1.2 * (1 - los), kante: '#58E0D2', kantenlicht: 2.4 * (1 - los), kantenwinkel: f / 15, kantenlaenge: 0.7, durch: (c) => { const q = klemme(d / 1000, 0.16, 1); optik(c, (k, w, h) => { fuelle(k, bild(P.cafe), w / 2, h / 2, w, h); k.fillStyle = deck('#0E151B', 0.34 * los); k.fillRect(0, 0, w, h); }, x, y, 1500 * q, 2500 * q, un * q + 0.8); if (los > 0.05) { c.save(); c.globalAlpha = klemme((los - 0.05) * 6); c.translate(x, y); c.scale(q, q); c.translate(-M, -960); const s2 = Math.min(200, (200 * 790) / breite('man dich?', 200)); wort(c, 'Wie sieht', M, 400, s2, W); wort(c, 'man dich?', M, 400 + s2 * 1.04, s2, W); c.restore(); } }});
    }
    if (lp > 0.02 && los < 0.05) { const k = lp * (1 - lauf(f, T.los - 8, T.los + 6)); for (const [e, a] of [[0.62, 0.5], [0.34, 0.9]] as const) m.glas({formen: [{x: mx[1], y: 900, w: Math.max(8, o * e * k), h: Math.max(8, o * e * k)}], rand: 18, dicke: 40, farbe: e > 0.5 ? '#1A4A55' : '#071318', deckt: 0.9 * a, hoch: 4, schatten: 0.3, glanz: 1.4}); }
  }
};
export const fokusFilm: LichtFilm = {zeichne: zeichneFokus, bilder: (f) => { const a: string[] = []; if (f < T.halt[0] + 44 || f > T.marke - 4) a.push(P.cafe); if (f > T.halt[0] - 96 && f < T.sinn + 20) a.push(P.seite, P.leer, P.haus, P.platte, film(f)); return a; }};
export const Fokus: React.FC = () => <Buehne film={fokusFilm} />;
