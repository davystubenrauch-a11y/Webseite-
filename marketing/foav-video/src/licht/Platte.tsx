import React from 'react';
import {EASE, LPLATTE as T} from '../tokens/foav-motion-tokens';
import {Buehne, LichtFilm, type Bilder} from './Buehne';
import type {Ctx, Form} from './motor';
import {breite, deck, farbmix, feder, fenster, fuelle, glueh, haken, kasten, klemme, lauf, misch, raus, rein, wort, zug} from './werkzeug';

/** NFC-Film: Das Café macht das Licht aus, ein Lichtstrich zeichnet einen Kreis, daraus wird die Platte. Ein Tipp, fünf Sterne, fertig. */
const M = 540;
const W = '#FFFFFF';
const GLUT = '#FF7B4A';
const EIS = '#BFD6FF';
const P = {cafe: 'photos/cafe-nachher.png', google: 'photos/nfc-google.png', weiss: 'photos/nfc-logo-weiss.png', schwarz: 'photos/nfc-logo-schwarz.png', duft: 'photos/nfc-morgenduft.png'} as const;
/** Druck im Kreis: Bild füllt die Scheibe bis an die Rundung. */
const druck = (bild: Bilder, p: string, grund: string, z = 1.03) => (c: Ctx) => { c.fillStyle = grund; c.fillRect(0, 0, 1024, 1024); c.imageSmoothingQuality = 'high'; c.drawImage(bild(p), 512 - 512 * z, 512 - 512 * z, 1024 * z, 1024 * z); };
const stern = (c: Ctx, x: number, y: number, r: number) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const q = i % 2 ? r * 0.5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };

export const zeichnePlatte: LichtFilm['zeichne'] = (m, f, bild) => {
  const cafe = (c: Ctx) => { fuelle(c, bild(P.cafe), M, 960, 1210, 2150); };
  const aus = lauf(f, T.aus[0], T.aus[1], EASE.inOut);
  const warm = 0.5 + 0.5 * Math.sin(f / 60);
  const los = lauf(f, T.los, T.frames - 4, EASE.inOut);
  const ruhig = 1 - los;
  m.kamera({x: M + 6 * ruhig * Math.sin(f / 49), y: 960 + 5 * ruhig * Math.sin(f / 41), s: 1.02 + 0.05 * lauf(f, 0, T.aus[1]) * (1 - lauf(f, T.aus[1], T.ring[1])) + 0.05 * lauf(f, T.kontakt, T.senden) * (1 - lauf(f, T.senden, T.reihe)), kippX: 0.04 * ruhig * Math.sin(f / 48) + 0.1 * fenster(f, T.handy, T.senden, 50, 30), kippY: 0.05 * ruhig * Math.sin(f / 39) - 0.12 * Math.sin((f - T.handy) / 48) * fenster(f, T.handy, T.senden, 40, 24)});
  m.stil({licht: -2.05 + 0.4 * Math.sin(f / 60), himmel: '#C9D2E2', boden: '#1A1412', gluehen: 0.95, vignette: 0.26, korn: 1.9});

  // Raum: Graphit mit warmem Schein von unten
  const an = lauf(f, T.aus[1] - 10, T.dreh + 30);
  m.raum(['#0B0B0E', '#121115', '#08080A'], [{x: 250, y: 1500 + 60 * warm, r: 900, farbe: '#5A2413', a: 0.62 * an}, {x: 930, y: 520 - 40 * warm, r: 760, farbe: '#1C2740', a: 0.75 * an}, {x: 860, y: 1750, r: 620, farbe: '#7A2E1C', a: 0.4 * an}]);
  if (f < T.aus[1] + 4) m.malen((c) => { cafe(c); // Eine Lampe nach der anderen geht aus
    c.fillStyle = deck('#0B0B0E', 0.34); c.fillRect(-300, -300, 1700, 2600);
    if (aus > 0) { const g = c.createLinearGradient(0, misch(-900, 1920, aus), 0, misch(0, 2900, aus)); g.addColorStop(0, deck('#0B0B0E', 1)); g.addColorStop(1, deck('#0B0B0E', 0)); c.fillStyle = g; c.fillRect(-300, -300, 1700, 2600); } }, {alpha: 1 - lauf(f, T.aus[1] - 14, T.aus[1] + 4)});

  // Sätze
  glueh(m, f + 60, ['Alle zufrieden.'], {at: 0, out: T.aus[0] + 52, size: 150, y: 470, farbe: W}, GLUT);
  glueh(m, f, ['Keiner sagt’s.'], {at: T.frage2, out: T.aus[0] + 14, size: 150, y: 640, farbe: W}, GLUT);
  glueh(m, f, ['Ein Tipp', 'genügt.'], {at: T.tipp1, out: T.handy - 8, size: 190, y: 395, farbe: W}, GLUT);
  glueh(m, f, ['Danke.'], {at: T.danke + 16, out: T.reihe - 34, size: 250, y: 560, farbe: W}, GLUT);
  (['Für Google.', 'Mit deinem Logo.', 'Auch in Schwarz.'] as const).forEach((k, i) => glueh(m, f, [k], {at: T.wahl[i] + 14, out: i < 2 ? T.wahl[i + 1] - 8 : T.marke - 22, size: 130, y: 420, farbe: W, max: 790}, i === 2 ? EIS : GLUT, 26));

  // Lichtstrich zeichnet den Kreis
  const PY = 1080; const PR = 330; const rf = fenster(f, T.ring[0], T.dreh + 34, 14, 26);
  if (rf > 0) { const spur = lauf(f, T.ring[0], T.ring[1], EASE.inOut) * Math.PI * 2; m.leuchten((c) => { c.lineCap = 'round'; for (const [b, a] of [[16, 0.22], [7, 0.6], [3, 1]] as const) { c.lineWidth = b; c.strokeStyle = deck(b < 4 ? '#FFD9C4' : GLUT, a * rf); c.beginPath(); c.arc(M, PY, PR, -Math.PI / 2, -Math.PI / 2 + spur); c.stroke(); } }, 2.4); }

  // Funkwellen: Ringe aus Glas brechen alles dahinter
  [...T.wellen, T.kontakt, T.kontakt + 16].forEach((at) => { const my = at >= T.kontakt ? 520 : PY; const t = lauf(f, at, at + 78, EASE.out); if (t <= 0 || t >= 1) return; const d = 2 * misch(PR - 20, 1050, t); m.glas({formen: [{x: M, y: my, w: d, h: d, r: d}], ring: 34, rand: 34, dicke: 120, saum: 0.7, deckt: 0, hoch: 1, schatten: 0, glanz: 0.7, alpha: (1 - t) ** 1.2, farbe: W}); m.scheine([{x: M, y: my, r: 520, farbe: GLUT, a: 0.1 * (1 - t)}]); });

  // ── Die Platte ──
  const google = {name: 'google', druck: druck(bild, P.google, '#F2F2F3'), koerper: '#F3F3F2'};
  if (f > T.dreh - 12 && f < T.reihe - 6) {
    const p = feder(f - T.dreh + 10, 9, 0.72); const h = feder(f - T.handy, 10, 0.9); const wp = 0.03 * fenster(f, T.kontakt, T.kontakt + 24, 4, 20);
    const r = PR * (1 - 0.04 * h) * (1 + wp) * (1 - raus(f, T.danke - 5, 20));
    m.scheibe({x: M, y: misch(PY, 520, h), r, dreh: [misch(1.5, 0.16, p) + 0.12 * Math.sin(f / 33) + 0.3 * h, misch(-3.4, 0, p) + 0.34 * Math.sin((f - T.dreh) / 36) * (1 - h), 0.05 * Math.sin(f / 50)], ...google, kante: GLUT, kantenlicht: 2.6, hell: misch(0.25, 0.92, lauf(f, T.dreh, T.dreh + 50)) * (1 - 0.12 * h), schwenk: misch(-2.4, 0.5, lauf(f, T.dreh, T.handy + 40)), alpha: lauf(f, T.dreh - 12, T.dreh + 4)});
  }

  // ── Handy ──
  if (f > T.handy - 4 && f < T.danke + 50) {
    const p = feder(f - T.handy, 9.5, 0.82); const q = lauf(f, T.danke - 5, T.danke + 17, EASE.in); const tip = fenster(f, T.kontakt - 12, T.kontakt + 14, 12, 22);
    const [hw, hh] = [604, 1240]; const hx = M; const hy = misch(2700, 1236, p) - 40 * tip + 2000 * q; const ds = 1 + 0.015 * tip;
    const rahmen = (dx: number, r: number): Form => ({x: hx, y: hy, w: (hw - dx) * ds, h: (hh - dx) * ds, r});
    m.glas({formen: [{x: hx - hw / 2 - 1, y: hy - 250, w: 12, h: 108, r: 5}, {x: hx + hw / 2 + 1, y: hy - 200, w: 12, h: 160, r: 5}], farbe: '#6B6E76', deckt: 1, rand: 5, schatten: 0});
    m.glas({formen: [rahmen(0, 104)], farbe: '#8A8D96', deckt: 1, rand: 13, hoch: 90, schatten: 0.85, glanz: 1.3});
    m.glas({formen: [rahmen(12, 98)], farbe: '#08080A', deckt: 1, rand: 5, schatten: 0, glanz: 0.35});
    // Bildschirm: erst dunkel, der Kontakt schaltet das Bewertungsfeld ein
    const hell = lauf(f, T.kontakt, T.kontakt + 16, EASE.out); const l = hx - 286; const o = hy - 604;
    m.glas({formen: [rahmen(34, 87)], rand: 3, dicke: 4, deckt: 0, saum: 0, glanz: 0.2, schatten: 0, durch: (c) => {
      const g = c.createLinearGradient(0, o, 0, o + 1208); g.addColorStop(0, '#17171C'); g.addColorStop(1, '#0B0B0E'); c.fillStyle = g; c.fillRect(l - 40, o - 40, 660, 1300);
      const auf = feder(f - T.kontakt - 4, 13, 0.8); c.save(); c.globalAlpha = hell; c.translate(0, 700 * (1 - auf));
      kasten(c, hx, hy + 60, 572, 1100, 60); c.fillStyle = '#F6F5F3'; c.fill();
      c.save(); c.beginPath(); c.arc(hx, hy - 330, 74, 0, 7); c.clip(); fuelle(c, bild(P.cafe), hx, hy - 330, 150, 150, {oy: 0.6}); c.restore();
      wort(c, 'Morgenduft', hx, hy - 210, 46, '#17130F', {w: 400, fam: 'Instrument Serif', spur: -0.02}); wort(c, 'Wie war dein Besuch?', hx, hy - 130, 42, '#17130F', {w: 600, spur: -0.035}); c.restore(); }});
    const sf = lauf(f, T.kontakt + 14, T.kontakt + 30) * (1 - lauf(f, T.danke - 4, T.danke + 10));
    T.sterne.forEach((at, i) => { const sx = hx + (i - 2) * 100; const sy = hy + 10; const vp = feder(f - at, 20, 0.45); const v = klemme((f - at) / 5);
      if (sf > 0) m.malen((c) => { c.lineJoin = 'round'; stern(c, sx, sy, 36 + 7 * vp * (f > at ? 1 : 0)); c.fillStyle = c.strokeStyle = farbmix('#DAD7D2', '#FF8A3D', v); c.lineWidth = 9; c.stroke(); c.fill(); }, {alpha: sf});
      const nach = fenster(f, at, at + 10, 4, 20); if (nach > 0) m.scheine([{x: sx, y: sy, r: 90, farbe: GLUT, a: 0.5 * nach}]); });
    const kp = feder(f - T.sterne[4] - 10, 15, 0.62); const dr = 1 - 0.07 * fenster(f, T.senden - 6, T.senden, 6, 8);
    if (kp > 0.01 && f < T.danke - 6) { m.glas({formen: [{x: hx, y: hy + 176, w: 440 * kp * dr, h: 118 * kp * dr}], farbe: '#17130F', deckt: 0.92, rand: 30, hoch: 20, schatten: 0.35}); m.malen((c) => wort(c, 'Bewertung senden', hx, hy + 176, 42, W, {w: 600, spur: -0.03}), {alpha: klemme(kp * 2 - 1)}); }
    m.glas({formen: [{x: hx, y: hy - 566, w: 172, h: 48}], farbe: '#050506', deckt: 1, rand: 3, schatten: 0, glanz: 0.2});
    // Spiegelung wandert über das Glas
    m.malen((c) => { kasten(c, hx, hy, hw - 34, hh - 34, 87); c.clip(); const sp = misch(-700, 900, lauf(f, T.handy + 10, T.senden)); const g = c.createLinearGradient(hx + sp - 260, hy - 300, hx + sp + 200, hy + 60); g.addColorStop(0, deck(W, 0)); g.addColorStop(0.5, deck(W, 0.1)); g.addColorStop(0.52, deck(W, 0.03)); g.addColorStop(1, deck(W, 0)); c.fillStyle = g; c.fillRect(hx - 400, hy - 700, 800, 1400); });
    const at = T.senden; const tp = rein(f, at - 12, 12); const tq = rein(f, at, 24); if (f > at - 12 && tq < 1) m.malen((c) => { c.lineWidth = 5; c.strokeStyle = deck(W, 0.9 * tp * (1 - tq)); c.fillStyle = deck(W, 0.35 * tp * (1 - tq)); const d = 110 * (1.4 - 0.5 * tp + 0.9 * tq); kasten(c, hx + 60, hy + 176, d, d, 200); c.fill(); c.stroke(); });
  }
  // Kontakt: Licht läuft um das Handy
  const ko = fenster(f, T.kontakt - 2, T.kontakt + 8, 6, 44); if (ko > 0) m.glas({formen: [{x: M, y: 1210, w: 612, h: 1248, r: 108}], ring: 2, rand: 2, deckt: 0, schatten: 0, glanz: 0, kante: GLUT, kantenlicht: 7 * ko, kantenwinkel: -1.57 + (f - T.kontakt) / 9, kantenlaenge: 0.75});
  // Danke: der Knopf wird zur Glaspille mit Haken
  if (f > T.danke - 6 && f < T.reihe + 6) { const p = feder(f - T.danke, 13, 0.6); const e = lauf(f, T.reihe - 28, T.reihe, EASE.in); const w = misch(440, 330, p) * (1 - e); const y = misch(1412, 960, feder(f - T.danke, 11, 0.8)); m.scheine([{x: M, y, r: 560, farbe: GLUT, a: 0.22 * p * (1 - e)}]); m.glas({formen: [{x: M, y, w, h: misch(118, 330, p) * (1 - e)}], rand: 70, dicke: 130, saum: 0.6, farbe: '#FF8A55', deckt: 0.24, hoch: 60, schatten: 0.5, kante: GLUT, kantenlicht: 2.2 * (1 - e), kantenwinkel: f / 14, kantenlaenge: 0.5}); m.malen((c) => haken(c, M, y, 190 * (1 - e), W, lauf(f, T.danke + 12, T.danke + 34, EASE.out), 0.1)); }

  // ── Drei Ausführungen: Karussell aus echten Körpern ──
  const oS = 226; const [bf, ba, bv] = ['F', 'A', 'V'].map((k) => breite(k, oS, 600, 0)); const o = oS * 0.84; const eng = oS * 0.07; const oX = M - (bf + o + ba + bv + eng * 2) / 2 + bf + eng + o / 2;
  if (f > T.reihe - 8) {
    const ein = feder(f - T.reihe + 4, 9, 0.85); const wahl = zug(f, [[0, 0], [T.wahl[1], 1], [T.wahl[2], 2]], 9, 0.86); const mk = feder(f - T.marke, 11, 0.9);
    const teile = [{...google}, {name: 'weiss', druck: druck(bild, P.weiss, '#F6F6F5', 1.05), koerper: '#F4F4F3'}, {name: 'schwarz', druck: druck(bild, P.schwarz, '#1C1B1E', 1.09), koerper: '#1B1B1E'}];
    teile.map((t, i) => { const a = (i - wahl) * 2.094 + (1 - ein) * 2.6; const zt = Math.cos(a); return {t, i, a, zt}; }).sort((u, v) => u.zt - v.zt).forEach(({t, i, a, zt}) => {
      const vorn = i === 2; const s = misch(0.42, 1, (zt + 1) / 2); const x = M + Math.sin(a) * 430; const y = 1000 - (1 - zt) * 95; const e = vorn ? mk : mk * 1; const r = 345 * s * ein;
      if (!vorn && mk > 0.98) return;
      m.scheibe({x: misch(x, vorn ? oX : x + Math.sign(Math.sin(a)) * 700, e), y: misch(y, 900, vorn ? e : 0), r: misch(r, vorn ? o / 2 : r * 0.6, e), dreh: [0.16 + 0.1 * Math.sin(f / 31 + i) - 0.1 * e, -a * 0.95 + 0.22 * Math.sin(f / 34) * (1 - e) + (vorn ? Math.PI * 2 * mk : 0), 0], ...(vorn && mk > 0.27 ? {name: 'leer', koerper: '#1B1B1E', druck: (c: Ctx) => { c.fillStyle = '#19191C'; c.fillRect(0, 0, 1024, 1024); }} : t), kante: vorn ? EIS : GLUT, kantenlicht: 2.8, hell: misch(0.25, 0.95, (zt + 1) / 2), schwenk: 0.8 * Math.sin(f / 42), alpha: 1 - (vorn ? lauf(f, T.los - 6, T.los + 10) : 0)});
    });
  }
  if (f > T.marke) {
    const p = feder(f - T.marke - 6, 13, 0.75) * (1 - lauf(f, T.los - 4, T.los + 16, EASE.in));
    m.malen((c) => { ([['F', oX - o / 2 - eng - bf / 2], ['A', oX + o / 2 + eng + ba / 2], ['V', oX + o / 2 + eng + ba + bv / 2]] as const).forEach(([k, wo]) => { c.save(); c.globalAlpha = klemme(p * 1.6 - 0.4); wort(c, k, misch(oX, wo, p), 900, oS, W, {spur: 0}); c.restore(); }); });
    const kl = fenster(f, T.marke + 14, T.los - 10, 24, 14); if (kl > 0) { const d = o + 26; m.glas({formen: [{x: oX, y: 900, w: d, h: d}], ring: 2, rand: 2, deckt: 0, schatten: 0, glanz: 0, kante: '#FF9A6E', kantenlicht: 1.6 * kl, kantenlaenge: 9}); m.glas({formen: [{x: oX, y: 900, w: d, h: d}], ring: 2, rand: 2, deckt: 0, schatten: 0, glanz: 0, kante: '#FFB08A', kantenlicht: 4 * kl, kantenwinkel: f / 13, kantenlaenge: 0.6}); }
    // Schleife: Im O steht wieder das Café
    if (f > T.los - 8) { const d = misch(o, 2900, los); const x = misch(oX, M, los); const y = misch(900, 960, los); m.glas({formen: [{x, y, w: d, h: d}], durch: (c) => { c.save(); const z = klemme(d / 1010, 0.18, 1); c.translate(x, y); c.scale(z, z); c.translate(-M, -960); cafe(c); c.fillStyle = deck('#0B0B0E', 0.34); c.fillRect(-300, -300, 1700, 2600); wort(c, 'Alle zufrieden.', M, 470, Math.min(150, (150 * 800) / breite('Alle zufrieden.', 150)), W); c.restore(); }, rand: misch(30, 80, los), dicke: 90 * (1 - los), saum: 0.5, deckt: 0, glanz: 1 - los, hoch: 20, schatten: 0.3 * (1 - los), alpha: lauf(f, T.los - 8, T.los + 6)}); }
  }
};
export const plattenFilm: LichtFilm = {zeichne: zeichnePlatte, bilder: (f) => { const a: string[] = []; if (f < T.danke + 60 || f > T.los - 14) a.push(P.cafe); if (f > T.dreh - 20) a.push(P.google); if (f > T.reihe - 14) a.push(P.weiss, P.schwarz); return a; }};
export const Platte: React.FC = () => <Buehne film={plattenFilm} />;
