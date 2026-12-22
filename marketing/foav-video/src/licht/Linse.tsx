import React from 'react';
import {EASE, LLINSE as T} from '../tokens/foav-motion-tokens';
import {Buehne, LichtFilm} from './Buehne';
import type {Ctx, Form} from './motor';
import {breite, deck, feder, fenster, fuelle, klemme, kurve, lauf, misch, passend, raus, rein, wort, zug} from './werkzeug';

/** Rendering-Film: Eine Glaslinse gleitet über das echte Bild und zeigt darin das fertige. Auch die Schrift hat zwei Welten. */
const M = 540;
const D = '#17130F';
const W = '#FFFFFF';
const P = {leer: 'photos/wohnung-vorher.png', voll: 'photos/wohnung-nachher-licht.jpg', wiese: 'photos/neubau/hoch-grund.jpg', tag: 'photos/neubau/hoch-tag.jpg', abend: 'photos/neubau/hoch-abend.jpg', nacht: 'photos/neubau/hoch-nacht.jpg'} as const;
type Welt = keyof typeof P;
const [BB, BH] = [1080 * 1.12, 1920 * 1.12];
/** Bildpunkt (0…1) → Bühne */
const ort = (u: number, v: number): readonly [number, number] => [M + (u - 0.5) * BB, 960 + (v - 0.5) * BH];
/** Lupen-Stationen: Bildpunkt, Lage des Worts */
const LUPE = [['Licht.', 0.24, 0.5, 1], ['Stoff.', 0.2, 0.635, 1], ['Holz.', 0.86, 0.63, -1]] as const;

export const zeichneLinse: LichtFilm['zeichne'] = (m, f, bild) => {
  const male = (c: Ctx, w: Welt, dunkel = 0) => { fuelle(c, bild(P[w]), M, 960, BB, BH); if (dunkel > 0) { c.fillStyle = deck(D, dunkel); c.fillRect(-300, -300, 1700, 2600); } };
  const titel = (c: Ctx, z: readonly string[], farbe: string, y = 400, s0 = 190, max = 800) => { const s = passend(z, s0, max); z.forEach((k, i) => wort(c, k, M, y + i * s * 1.02, s, farbe)); };

  // Kamera: Schub, dann von Lupe zu Lupe, dann ans Haus
  const nah = fenster(f, T.lupe[0] - 26, T.fall, 40, 26);
  const st = f < T.lupe[1] - 8 ? 0 : f < T.lupe[2] - 8 ? 1 : 2;
  const [zx, zy] = [0, 1, 2].reduce(([ax, ay], i) => { const g = i ? feder(f - T.lupe[i] + 10, 11, 0.95) : 1; const [px, py] = ort(LUPE[i][1], LUPE[i][2]); return [misch(ax, px, g), misch(ay, py, g)]; }, [M, 960]);
  const ruhig = 1 - lauf(f, T.los - 20, T.frames - 4); // Schwünge laufen vor der Schleife aus
  const cam = {
    x: misch(M, misch(M, zx, 0.32), nah) + 6 * ruhig * Math.sin(f / 50), y: misch(960, misch(960, zy, 0.36), nah) + 5 * misch(1, Math.cos(f / 43), ruhig),
    s: 1.0 + 0.075 * lauf(f, 0, T.auf1, EASE.inOut) * (1 - lauf(f, T.auf1, T.auf1 + 60)) + 0.14 * nah + 0.09 * lauf(f, T.wiese - 20, T.auf2 + 20) * (1 - lauf(f, T.auf2, T.auf2 + 60)) + 0.1 * lauf(f, T.leiste, T.zu) * (1 - lauf(f, T.zu, T.zu + 30)),
    kippX: 0.03 * ruhig * Math.sin(f / 46), kippY: 0.035 * ruhig * Math.sin(f / 37) + 0.05 * Math.sin((f - T.regler[0]) / 20) * fenster(f, T.regler[0], T.regler[3], 20, 20),
  };
  // Nie über den Bildrand hinaus fahren
  const [ax, ay] = [Math.max(0, BB / 2 - 540 / cam.s - 26), Math.max(0, BH / 2 - 960 / cam.s - 34)];
  m.kamera({...cam, x: klemme(cam.x, M - ax, M + ax), y: klemme(cam.y, 960 - ay, 960 + ay)});
  const abends = lauf(f, T.abend, T.nacht + 20);
  m.stil({licht: -1.95 + 0.4 * ruhig * Math.sin(f / 60), himmel: '#F3F1EE', boden: '#6B625A', gluehen: 0.4 + 0.5 * abends, vignette: 0.16});

  const x = kurve(f, [[T.linse, 1330], [58, 760], [94, 300], [T.text, M]]) + (f < T.text ? 0 : 0);
  const y = kurve(f, [[T.linse, 1560], [58, 1190], [94, 1250], [T.text, 505]]);
  const weiss = f >= T.zu;

  // ── Grund ──
  const g1 = f >= T.auf1; const reg = f >= T.regler[0] && f < T.regler[3] + 6;
  const rx = kurve(f, [[T.regler[0], 1220], [T.regler[1], 112], [T.regler[1] + 24, 100], [T.regler[2], 850], [T.regler[2] + 16, 862], [T.regler[3] + 4, 1240]]);
  const oben = (c: Ctx, hell: boolean) => { // Satz an der Decke, auf jeder Seite in eigener Farbe
    const farbe = hell ? D : W;
    const zeig = (z: readonly string[], von: number, bis: number, rechts: boolean) => { c.save(); c.beginPath(); if (rechts) c.rect(von, 0, 3000, 900); else c.rect(-1000, 0, bis + 1000, 900); c.clip(); titel(c, z, farbe, 372, 170); c.restore(); };
    if (f < T.regler[2] - 40) zeig(['Nichts', 'umgebaut.'], rx, 0, true); else { zeig(['Nur', 'eingerichtet.'], 0, rx, false); if (rx < 1000 && f < T.regler[2] + 6) zeig(['Nichts', 'umgebaut.'], rx, 0, true); }
  };
  if (weiss) m.raum(['#FBFAF8', '#F4F1ED', '#E8E3DC'], [{x: 200, y: 420, r: 900, farbe: '#FFFFFF', a: 0.8}, {x: 880, y: 1500, r: 800, farbe: '#EFD9C6', a: 0.55}]);
  else m.malen((c) => {
    if (f < T.auf1 + 34) { male(c, 'leer', 0.1); titel(c, ['Vier', 'Wände.'], W, 392, 215); }
    else if (f < T.wiese + 8) {
      male(c, 'voll');
      if (reg) { c.save(); c.beginPath(); c.rect(rx, -400, 3000, 3000); c.clip(); male(c, 'leer', 0.1); oben(c, false); c.restore(); c.save(); c.beginPath(); c.rect(-1000, -400, rx + 1000, 3000); c.clip(); oben(c, true); c.restore(); }
      else if (f >= T.regler[3] + 6 && f < T.lupe[0] + 20) { const q = raus(f, T.lupe[0] - 24, 20); c.globalAlpha = 1 - q; c.translate(0, -260 * q); titel(c, ['Nur', 'eingerichtet.'], D, 372, 170); }
      if (nah > 0) { c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = deck(D, 0.34 * nah); c.fillRect(0, 0, 1080, 1920); }
    } else if (f < T.auf2 + 30) { male(c, 'wiese'); const g = c.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, deck('#0F2A4A', 0.42)); g.addColorStop(1, deck('#0F2A4A', 0)); c.fillStyle = g; c.fillRect(-300, -300, 1700, 1400); titel(c, ['Hier steht', 'nichts.'], W, 392, 200); }
    else { male(c, f < T.abend + 40 ? 'tag' : f < T.nacht + 40 ? 'abend' : 'nacht'); }
  });

  // ── Linse 1: Vier Wände / Ein Zuhause ──
  if (f < T.auf1 + 34) {
    const p = zug(f, [[0, 460], [T.text - 6, 950], [T.auf1, 3300]], 13, 0.8); const h = zug(f, [[0, 460], [T.text - 6, 560], [T.auf1, 3300]], 13, 0.8);
    m.glas({formen: [{x, y: f > T.auf1 ? misch(y, 960, feder(f - T.auf1, 12, 1)) : y, w: p, h, r: f < T.text ? 400 : misch(400, 130, lauf(f, T.text - 6, T.text + 20))}], durch: (c) => { male(c, 'voll'); titel(c, ['Ein', 'Zuhause.'], D, 392, 215); }, rand: 74, dicke: 150, saum: 0.6, lupe: 0.05 * (1 - lauf(f, T.text - 20, T.text)), deckt: 0.01, hoch: 60, schatten: 0.42});
  }
  if (g1 && f < T.regler[0] + 30 && f >= T.auf1 + 34) m.malen((c) => { const q = raus(f, T.regler[0] - 26, 22); c.globalAlpha = 1 - q; c.translate(0, -200 * q); titel(c, ['Ein', 'Zuhause.'], D, 392, 215); });

  // ── Regler vorher/nachher ──
  if (reg) {
    const v = Math.abs(rx - kurve(f - 1, [[T.regler[0], 1220], [T.regler[1], 112], [T.regler[1] + 24, 100], [T.regler[2], 850], [T.regler[2] + 16, 862], [T.regler[3] + 4, 1240]]));
    m.glas({formen: [{x: rx, y: 960, w: 30, h: 2300}, {x: rx, y: 1090, w: 168 + v * 2.2, h: 168 - v * 0.7, r: 90}], fluss: 90, rand: 60, dicke: 120, saum: 0.6, deckt: 0.05, hoch: 40, schatten: 0.45});
    m.malen((c) => { c.strokeStyle = W; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(rx + s * 24, 1068); c.lineTo(rx + s * 46, 1090); c.lineTo(rx + s * 24, 1112); c.stroke(); } });
  }

  // ── Lupe: Licht, Stoff, Holz ──
  if (f > T.lupe[0] - 14 && f < T.wiese + 30) {
    const p = feder(f - T.lupe[0] + 12, 15, 0.62); const fall = lauf(f, T.fall - 12, T.wiese - 4, EASE.inOut); const auf = feder(f - T.wiese + 6, 12, 0.95);
    const [lx, ly] = [misch(zx + (st === 2 ? -30 : 60) * (1 - fall), M, fall), misch(zy, 1230, fall)];
    const ziel = (c: Ctx) => { const v = lauf(f, T.fall - 12, T.fall + 6); if (v < 1) { c.save(); c.translate(lx, ly); c.scale(1.85, 1.85); c.translate(-lx, -ly); male(c, 'voll'); c.restore(); } if (v > 0) { c.globalAlpha = v; male(c, 'wiese'); } };
    const d = 540 * p * (1 - 0.62 * fall) + 3300 * auf;
    const [k, , , r] = LUPE[st]; const an = feder(f - T.lupe[st] - (st ? 2 : 0), 15, 0.72); const ab = st < 2 ? raus(f, T.lupe[st + 1] - 16, 12) : raus(f, T.fall - 14, 12); const q = an * (1 - ab);
    if (q > 0.01) m.malen((c) => { // Das Wort fährt hinter dem Glas hervor
      const s = 240; const b = breite(k, s); c.globalAlpha = klemme(q * 1.6); wort(c, k, klemme(lx + r * 150, 130 + b / 2 + 60 * r * 0, 930 - b / 2), misch(ly, ly - 390, q), s, W); });
    m.glas({formen: [{x: lx, y: ly, w: d, h: d}], durch: ziel, rand: 64, dicke: 130, saum: 0.7, deckt: 0.01, hoch: 64, schatten: 0.55});
  }

  // ── Haus im Glas ──
  if (f >= T.haus - 24 && f < T.auf2 + 30) {
    const p = feder(f - T.haus + 24, 14, 0.6); const gr = feder(f - T.haus, 11, 0.72); const auf = feder(f - T.auf2, 12, 0.95);
    const formen: Form[] = [{x: M, y: misch(1335, 830, gr) + (960 - 830) * auf, w: 150 * p + 800 * gr + 2500 * auf, h: 150 * p + 1180 * gr + 2200 * auf, r: misch(80, 150, gr)}];
    m.glas({formen, durch: (c) => { male(c, 'tag'); const g = c.createLinearGradient(0, 200, 0, 900); g.addColorStop(0, deck('#123A66', 0.35)); g.addColorStop(1, deck('#123A66', 0)); c.fillStyle = g; c.fillRect(-300, -300, 1700, 1200); c.globalAlpha = 1 - lauf(f, T.auf2 + 4, T.auf2 + 22); }, rand: 80, dicke: 160, saum: 0.6, deckt: 0.01, hoch: 70, schatten: 0.5});
    const q = feder(f - T.haus - 12, 14, 0.68) * (1 - raus(f, T.auf2 + 4, 16));
    if (q > 0.02) { m.glas({formen: [{x: M, y: 492, w: 800 * q, h: 440 * klemme(q * 1.1, 0, 1.06), r: 110}], matt: 34, rand: 56, dicke: 120, saum: 0.4, deckt: 0.42, farbe: W, hoch: 50, schatten: 0.4}); m.malen((c) => titel(c, ['Hier steht', 'dein Haus.'], D, 396, 200, 660), {alpha: klemme(q * 2 - 1)}); }
  }

  // ── Tageszeit: neue Zeit wächst aus dem Daumen des Reglers ──
  const sx = 157; const ly = 1120; const LX = M; const wahl = zug(f, [[0, -1], [T.abend, 0], [T.nacht, 1]], 14, 0.7);
  ([[T.abend, 'abend', 0], [T.nacht, 'nacht', 1]] as const).forEach(([at, w, i]) => { const t = f - at - 4; if (t < 0 || f >= at + 40) return; const d = 110 + 3900 * lauf(t, 0, 37, EASE.inOut); m.glas({formen: [{x: LX + i * sx, y: ly, w: d, h: d}], durch: (c) => male(c, w), rand: 90, dicke: 170, saum: 0.6, deckt: 0, hoch: 30, schatten: 0.3}); });
  const an = feder(f - T.leiste, 14, 0.66) * (1 - raus(f, T.zu - 14, 14));
  if (f > T.leiste && an > 0.02) {
    m.glas({formen: [{x: LX, y: ly, w: 490 * an, h: 124 * an}], matt: 14, rand: 40, dicke: 90, saum: 0.4, deckt: 0.12, hoch: 40, schatten: 0.45});
    const zieh = 34 * (fenster(f, T.abend - 6, T.abend + 20, 8, 16) + fenster(f, T.nacht - 6, T.nacht + 20, 8, 16));
    m.glas({formen: [{x: LX + wahl * sx, y: ly, w: (158 + zieh) * an, h: (102 + zieh * 0.7) * an}], rand: 44, dicke: 90, saum: 0.6, farbe: W, deckt: 0.9 - 0.85 * klemme(zieh / 30), hoch: 18, schatten: 0.4});
    m.malen((c) => ['Tag', 'Abend', 'Nacht'].forEach((k, i) => wort(c, k, LX + (i - 1) * sx, ly, 43 * an, Math.abs(wahl - (i - 1)) < 0.5 && zieh < 12 ? D : W, {w: 600, spur: -0.03})), {alpha: klemme(an * 1.4 - 0.4)});
  }

  // ── Schluss: Die Linse wird zum O und zieht wieder in den leeren Raum ──
  if (weiss) {
    const s = 226; const [bf, ba, bv] = ['F', 'A', 'V'].map((k) => breite(k, s, 600, 0)); const o = s * 0.83; const eng = s * 0.06; const oX = M - (bf + o + ba + bv + eng * 2) / 2 + bf + eng + o / 2;
    const zu = feder(f - T.zu, 12, 0.86); const los = lauf(f, T.los, T.frames - 4, EASE.inOut);
    const p = feder(f - T.marke, 13, 0.72) * (1 - lauf(f, T.los - 4, T.los + 16, EASE.in));
    m.malen((c) => { ([['F', oX - o / 2 - eng - bf / 2], ['A', oX + o / 2 + eng + ba / 2], ['V', oX + o / 2 + eng + ba + bv / 2]] as const).forEach(([k, wo]) => { c.save(); c.globalAlpha = klemme(p * 1.6 - 0.4); wort(c, k, misch(oX, wo, p), 880, s, D, {spur: 0}); c.restore(); });
      const q = rein(f, T.marke + 26, 26) * (1 - lauf(f, T.los - 8, T.los + 8)); c.globalAlpha = q; wort(c, 'Räume, bevor es sie gibt.', M, 1050 + 30 * (1 - q), 50, '#6B625A', {w: 500, spur: -0.03}); });
    const nx = misch(misch(M, oX, zu), M, los); const ny = misch(misch(960, 880, zu), 960, los); const d = misch(misch(2700, o, zu), 2900, los);
    const klein = klemme(zu) * (1 - los);
    m.glas({formen: [{x: nx, y: ny, w: d, h: d}], durch: (c) => { // Der Raum schrumpft mit ins Glas
      const z = klemme(d / 1010, 0.17, 1); c.translate(nx, ny); c.scale(z, z); c.translate(-M, -misch(960, 900, klein)); if (f < T.los - 26) male(c, 'nacht'); else { male(c, 'nacht'); c.globalAlpha = lauf(f, T.los - 26, T.los - 4); male(c, 'leer', 0.1); titel(c, ['Vier', 'Wände.'], W, 392, 215); } }, rand: misch(80, 34, klein), dicke: misch(150, 50, klein) * (1 - los), saum: 0.5 * (1 - los), glanz: 1 - los, deckt: 0.01 * (1 - los), hoch: 40, schatten: 0.4 * (1 - los)});
  }
};
export const linseFilm: LichtFilm = {zeichne: zeichneLinse, bilder: (f) => {
  const a: Welt[] = []; if (f < T.regler[3] + 10 || f > T.los - 30) a.push('leer'); if (f < T.wiese + 12) a.push('voll'); if (f > T.fall - 12 && f < T.auf2 + 34) a.push('wiese'); if (f > T.haus - 30 && f < T.abend + 44) a.push('tag'); if (f > T.abend && f < T.nacht + 44) a.push('abend'); if (f > T.nacht) a.push('nacht');
  return a.map((k) => P[k]);
}};
export const Linse: React.FC = () => <Buehne film={linseFilm} />;
