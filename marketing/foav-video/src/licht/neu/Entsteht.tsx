import React from 'react';
import {EASE, LVOR} from '../../tokens/foav-motion-tokens';
import {Buehne, LichtFilm, type Bilder} from '../Buehne';
import type {Ctx} from '../motor';
import {breite, deck, farbmix, feder, fuelle, haken, kasten, klemme, kurve, lauf, misch, raus, rein, wort} from '../werkzeug';
import {HELL, TIEF, TINTE, druck, hof, inhalt, koerper, lage, tint, zeiger, zeile, type Zustand} from './vor';
import {APRIKOSE, BLAU, HELLBLAU, M, TEAL, W, bahnBilder, griff, marke, schatten, status, type Bahn} from './welt';

/** Vorführung „Website“: Das Foto eines Cafés wird Name, Leiste, Seite, Uhrzeit, Handy, MacBook. Ein Ding, kein Schnitt, keine Werbesprüche. */
const T = LVOR.entsteht;
const RAUM = 'photos/cafe-nachher.png'; const TASSE = 'photos/clip-milch.jpg'; const TEIG = 'photos/clip-makro.jpg';
const SERIF = 'Instrument Serif'; const NAME = 'Morgenrot';
type Kleid = {readonly bg: string; readonly t: string; readonly kb: string; readonly kt: string};
const KLEIDER: readonly Kleid[] = [{bg: '#F7F1E8', t: '#1C1714', kb: '#1C1714', kt: '#F7F1E8'}, {bg: '#D9693F', t: '#FFF4E8', kb: '#FFF4E8', kt: '#7E3216'}, {bg: '#BCD0EE', t: '#13233F', kb: '#13233F', kt: '#EAF1FC'}, {bg: '#1D3B33', t: '#F4ECDD', kb: '#F4ECDD', kt: '#1D3B33'}];
const SCHNITTE = [{w: 700, spur: -0.055, fam: undefined, gross: false}, {w: 300, spur: -0.06, fam: undefined, gross: false}, {w: 800, spur: -0.05, fam: undefined, gross: true}, {w: 400, spur: -0.03, fam: SERIF, gross: false}] as const;
const [KW, KH, KS, KY] = [1000, 1540, 0.7, 800] as const; const KNOPF = 1400;

const welches = (f: number, st: readonly number[]) => st.filter((a) => f >= a).length;
const titel = (c: Ctx, x: number, y: number, max: number, farbe: string, f: number, aus: 'left' | 'center' = 'left') => {
  const i = welches(f, T.schrift); const at = i ? T.schrift[i - 1] : T.titel;
  const eins = (n: number, a: number, dy: number, u: number) => { if (a <= 0.01) return; const s = SCHNITTE[n]; const text = s.gross ? NAME.toUpperCase() : NAME; const size = Math.min(s.fam ? 300 : 250, (260 * max) / breite(text, 260, s.w, s.spur, s.fam)); c.save(); c.globalAlpha *= a; if (u > 0.5) c.filter = `blur(${u.toFixed(1)}px)`; wort(c, text, x, y + dy, size, farbe, {aus, w: s.w, spur: s.spur, fam: s.fam}); c.restore(); };
  const p = lauf(f, at, at + 16, EASE.out); if (i) eins(i - 1, 1 - lauf(f, at, at + 9), -70 * p, 14 * p); eins(i, p, (1 - p) * 90, (1 - p) * 14);
};
/** Die Seite des erfundenen Cafés, 1000 breit. bau: Teile kommen nacheinander, sonst fertig. */
const seite = (c: Ctx, f: number, bild: Bilder, k: Kleid, o: {bau?: boolean; oben?: number; knopf?: boolean} = {}) => {
  const an = (at: number, d = 20) => (o.bau ? lauf(f, at, at + d, EASE.out) : 1); const y0 = o.oben ?? 0; c.save(); c.translate(0, y0);
  const block = (x: number, y: number, w: number, h: number, r: number, n: number, weg: number) => { if (!o.bau) return; const p = feder(f - T.seite - 4 - n * 3, 15, 0.7); const a = klemme(p * 1.4) * (1 - weg); if (a <= 0.01) return; c.fillStyle = deck(k.t, 0.09 * a); kasten(c, x, y + (1 - p) * 90, w, h, r); c.fill(); };
  const [pf, pt, pk] = [o.bau && f < T.seite + 24 ? 0 : 1, an(T.titel), an(T.knopf)];
  c.save(); c.globalAlpha *= an(T.seite + 6); wort(c, NAME, 64, 86, 46, k.t, {aus: 'left', w: 600}); wort(c, 'Karte', 936, 86, 38, k.t, {aus: 'right', w: 500, spur: -0.01}); c.restore();
  block(500, 520, 920, 720, 48, 0, pf); block(400, 1030, 672, 190, 40, 1, pt); block(330, 1210, 530, 44, 22, 2, pt); block(290, 1270, 450, 44, 22, 3, pt); block(500, KNOPF, 872, 150, 75, 4, pk);
  if (pf > 0) { c.save(); kasten(c, 500, 520, 920, 720 * pf + 0.1, 48); c.clip(); fuelle(c, bild(RAUM), 500, 520, 920, 720, {z: 1.1, oy: 0.56}); c.restore(); }
  if (pt > 0) titel(c, 58, 1030, 880, k.t, f);
  [['Kaffee, Kuchen und ein', 1206], ['Platz am Fenster.', 1266]].forEach(([t, y], i) => { const p = an(T.titel + 8 + i * 4); if (p <= 0) return; c.save(); c.globalAlpha *= p * 0.72; wort(c, t as string, 64, (y as number) + (1 - p) * 40, 48, k.t, {aus: 'left', w: 450, spur: -0.02}); c.restore(); });
  if (pk > 0 && o.knopf !== false) { c.save(); c.translate(500, KNOPF); c.scale(0.8 + 0.2 * pk, 0.8 + 0.2 * pk); c.globalAlpha *= pk; c.fillStyle = k.kb; kasten(c, 0, 0, 872, 150, 75); c.fill(); wort(c, 'Tisch reservieren', 0, 0, 54, k.kt); c.restore(); }
  if (!o.bau) { [TASSE, TEIG].forEach((p, i) => { c.save(); kasten(c, 270 + i * 460, 1810, 440, 540, 40); c.clip(); fuelle(c, bild(p), 270 + i * 460, 1810, 440, 540, {z: 1.1}); c.restore(); }); wort(c, 'Heute bis 18 Uhr', 64, 2240, 84, k.t, {aus: 'left', w: 400, spur: -0.02, fam: SERIF}); wort(c, 'Samstag bis 16 Uhr', 64, 2340, 84, deck(k.t, 0.5), {aus: 'left', w: 400, spur: -0.02, fam: SERIF}); }
  c.restore();
};
/** Seite in der aktuellen Farbe, die neue wächst als Kreis aus dem gedrückten Farbpunkt. */
const farbSeite = (c: Ctx, f: number, bild: Bilder, o: {bau?: boolean; oben?: number; knopf?: boolean; hoch: number}) => {
  const i = welches(f, T.farbe); const mal = (n: number) => { c.fillStyle = KLEIDER[n].bg; c.fillRect(-10, -10, 1020, o.hoch + 20); seite(c, f, bild, KLEIDER[n], o); };
  const q = i ? lauf(f, T.farbe[i - 1], T.farbe[i - 1] + 26) : 1; if (q < 1) mal(i - 1); if (q >= 1) mal(i); else { c.save(); c.beginPath(); c.arc(360 + i * 90, o.hoch + 60, 2000 * q, 0, 7); c.clip(); mal(i); c.restore(); }
};
const breitSeite = (c: Ctx, f: number, bild: Bilder) => { const k = KLEIDER[3]; c.fillStyle = k.bg; c.fillRect(0, 0, 1600, 1039); const p = lauf(f, T.laptop + 14, T.laptop + 60, EASE.out);
  c.save(); kasten(c, 1170, 560, 780, 850, 44); c.clip(); fuelle(c, bild(RAUM), 1170, 560, 780, 850, {z: 1.3 - 0.2 * p, oy: 0.55}); c.restore(); wort(c, NAME, 64, 76, 40, k.t, {aus: 'left'}); wort(c, 'Karte      Zeiten      Weg', 1540, 76, 30, k.t, {aus: 'right', w: 500, spur: -0.01});
  wort(c, NAME, 58, 440, 210, k.t, {aus: 'left', w: 400, spur: -0.03, fam: SERIF}); ['Kaffee, Kuchen und ein', 'Platz am Fenster.'].forEach((t, i) => wort(c, t, 66, 620 + i * 50, 40, deck(k.t, 0.72), {aus: 'left', w: 450, spur: -0.02})); c.fillStyle = k.kb; kasten(c, 266, 830, 400, 110, 55); c.fill(); wort(c, 'Tisch reservieren', 266, 830, 38, k.kt); };

/** Das Ding: Foto → Zeichen im Text → Leiste → Seite. Danach löst sich der Knopf und wird Uhrzeit und Zusage. */
const FOTO: readonly Zustand[] = [{at: -1, y: 960, w: 1090, h: 1930, r: 0, farbe: tint('#FFFFFF')}, {at: 10, y: 1030, w: 660, h: 820, r: 72, farbe: tint('#FFFFFF')}, {at: T.klein, y: 960, w: 150, h: 150, r: 42, farbe: tint('#FFFFFF')}];
const NAH = {s: 0.96, y: 960 - (KNOPF - KH / 2) * 0.96};
const WAHL: readonly Zustand[] = [{at: 0, y: 960, w: 872 * NAH.s, h: 150 * NAH.s, r: 75 * NAH.s, farbe: tint(KLEIDER[3].kb)}, {at: T.wahl, y: 960, w: 660, h: 700, r: 96, farbe: tint('#0F1014')}, {at: T.ok, y: 960, w: 740, h: 200, r: 100, farbe: tint('#17191F')}];

const SEITE: readonly Zustand[] = [{at: T.seite - 1, y: 960, w: 950, h: 214, r: 107, farbe: tint(KLEIDER[0].bg)}, {at: T.seite, y: KY, w: KW * KS, h: KH * KS, r: 56, farbe: tint(KLEIDER[0].bg)}];
const handy = (f: number): Bahn => { const an = feder(f - T.handy, 8.5, 0.86); const seit = lauf(f, T.laptop - 6, T.laptop + 50); return {reihe: 'handy-dreh', p: kurve(f, [[T.handy, 0.08], [T.flug[1], 0.42], [T.roll[1], 0.58], [T.laptop + 60, 0.7], [T.sog + 20, 0.62]]), x: M + 250 * seit, y: misch(2900, 1080, an) + 330 * seit + 8 * Math.sin(f / 40), h: misch(1640, 1040, seit), da: f > T.handy && f < T.marke + 6}; };
const mac = (f: number): Bahn => { const an = feder(f - T.laptop, 8, 0.88); return {reihe: 'laptop-auf', p: lauf(f, T.laptop + 8, T.laptop + 62, EASE.inOut), x: misch(-700, 520, an) + 14 * Math.sin(f / 60), y: 800, h: 980, da: f > T.laptop && f < T.marke + 6}; };

const zeichne: LichtFilm['zeichne'] = (m, f, bild) => {
  m.stil({gluehen: 0.4, vignette: 0.05, korn: 1.1}); m.grund(HELL); const end = f > T.zurueck;
  m.malen((c) => { const g = c.createRadialGradient(M, 800, 100, M, 960, 1250); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#E9EAEF'); c.fillStyle = g; c.fillRect(-60, -60, 1200, 2100); });
  // Farbhof hinter der Seite, wächst mit den Farben
  const fi = welches(f, T.farbe); const hofA = lauf(f, T.farbe[0] - 4, T.farbe[0] + 40) * (1 - lauf(f, T.nah + 4, T.nah + 40)); if (hofA > 0) hof(m, f, M, KY, 720, fi <= 1 ? [APRIKOSE, '#F6C9B2', '#F2A38C'] : fi === 2 ? [HELLBLAU, '#BFD2F5', BLAU] : [TEAL, '#A9D8C8', HELLBLAU], 0.5 * hofA);

  // 1 Foto, Name, Leiste
  const anfang = () => m.malen((c) => {
    const t = end ? f - T.zurueck - 6 : 1e3; const l = lage(f, FOTO, 13, 0.72); if (end) { const p = lauf(t, 0, 44); Object.assign(l, {w: misch(8, 1090, p), h: misch(8, 1930, p), y: 960, r: misch(4, 0, p) + 150 * Math.sin(p * Math.PI), dreh: 0, x: M}); if (t <= 0) return; }
    const size = 156; const nb = breite(NAME, size, 600); const da = feder(f - T.name, 14, 0.8); const lp = end ? 0 : feder(f - T.leiste, 13, 0.7); const gross = lauf(f, T.seite - 2, T.seite + 22); const klickt = druck(f, T.klick);
    // Leiste legt sich um das Zeichen und den Namen
    if (!end && f > T.leiste) { const g = lage(f, [{at: T.leiste, y: 960, w: 300, h: 150, r: 75, farbe: tint('#FFFFFF', 0.2)}, {at: T.leiste + 1, y: 960, w: 950, h: 214, r: 107, farbe: tint('#FFFFFF')}, {at: T.seite, y: KY, w: KW * KS, h: KH * KS, r: 56, farbe: tint(KLEIDER[0].bg)}], 13, 0.72); c.save(); c.translate(g.x, g.y); c.rotate(g.dreh); c.scale(1 - 0.03 * klickt, 1 - 0.03 * klickt); koerper(c, g); c.restore(); }
    const reihe = M - (150 + 34 + nb) / 2 + 75; const s1 = misch(1, 0.74, lp); const flug = lauf(f, T.seite, T.seite + 24); const ziel = misch(misch(M, reihe, da), 162, lp); if (!end && gross >= 1) return;
    if (end || flug <= 0) { c.save(); c.translate(end ? l.x : ziel, l.y); c.rotate(l.dreh); if (!end) c.scale(s1, s1); koerper(c, l, {schatten: 1 - lp}); kasten(c, 0, 0, l.w, l.h, l.r); c.clip(); fuelle(c, bild(RAUM), 0, 0, l.w, l.h, {z: end ? 1.12 : 1.12 + 0.1 * lauf(f, 0, T.klein, (v) => v), oy: 0.55}); const voll = klemme((l.w - 700) / 300); if (voll > 0) { const g = c.createLinearGradient(0, -960, 0, 200); g.addColorStop(0, deck('#1A120C', 0.62 * voll)); g.addColorStop(0.55, deck('#1A120C', 0.42 * voll)); g.addColorStop(1, deck('#1A120C', 0)); c.fillStyle = g; c.fillRect(-560, -980, 1120, 1960); } c.restore(); }
    if (da > 0 && !end) { c.save(); const x = misch(reihe + 75 + 34, 238, lp); const sz = misch(size, 104, lp); [...NAME].forEach((k, i) => { const p = feder(f - T.name - i * 1.6, 17, 0.6); const w0 = breite(NAME.slice(0, i), sz, 600); const q = lauf(f, T.klick, T.seite + 5); if (p <= 0 || q >= 1) return; c.save(); c.globalAlpha = klemme(p * 1.6) * (1 - q); const u = (1 - klemme(p)) * 14 + q * 14; if (u > 0.5) c.filter = `blur(${u.toFixed(1)}px)`; wort(c, k, x + w0, 960 + (1 - p) * 90, sz, TINTE, {aus: 'left', w: 600}); c.restore(); }); c.restore(); }
    if (lp > 0 && gross < 1) { const p = feder(f - T.leiste - 12, 14, 0.62); const s = klemme(p, 0, 1.3) * (1 - 0.12 * klickt) * (1 - lauf(f, T.klick + 1, T.seite + 3)); if (s > 0.02) { c.save(); c.translate(misch(M, 912, lp), 960); c.scale(s, s); c.fillStyle = TINTE; c.beginPath(); c.arc(0, 0, 76, 0, 7); c.fill(); c.strokeStyle = W; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.moveTo(3, -23); c.lineTo(26, 0); c.lineTo(3, 23); c.stroke(); c.restore(); } }
  });
  if (f < T.seite + 26) anfang();
  // 2 Seite entsteht, bekommt Schrift und Farbe, die Kamera fährt an den Knopf
  if (f >= T.seite && f < T.wahl + 24) { const n = lauf(f, T.nah - 10, T.nah + 30); const s = misch(KS, NAH.s, n); const y = misch(KY, NAH.y, n); const weg = lauf(f, T.tipp + 2, T.tipp + 20, EASE.in); const l = lage(f, SEITE, 13, 0.72); const stups = [...T.schrift, ...T.farbe].reduce((a, at) => a + 0.012 * Math.exp(-Math.max(0, f - at) / 9) * (f >= at ? Math.sin((f - at) / 4) : 0), 0);
    m.malen((c) => { if (weg >= 1) return; c.globalAlpha = 1 - weg; if (weg > 0) c.filter = `blur(${(weg * 26).toFixed(1)}px)`; const [w, h] = [n > 0 ? KW * s : l.w, n > 0 ? KH * s : l.h]; c.translate(M, n > 0 ? y : l.y); c.rotate(l.dreh * 0.6); c.scale(1 + stups - 0.04 * weg, 1 + stups - 0.04 * weg); koerper(c, {...l, w, h, r: l.r * (s / KS)}); kasten(c, 0, 0, w, h, l.r * (s / KS)); c.clip(); const k = Math.max(w / KW, 0.1); c.translate(-w / 2, -KH * s / 2 + Math.min(0, (KH * s - h) / 2)); c.scale(k, k); farbSeite(c, f, bild, {bau: true, hoch: KH, knopf: f < T.nah + 30}); });
    // Werkzeugleiste unter der Seite: erst Schriften, dann Farben
    m.malen((c) => { const an = feder(f - T.schrift[0] + 34, 14, 0.68); const ab = lauf(f, T.nah - 14, T.nah + 4, EASE.in); if (an <= 0 || ab >= 1) return; const zu = feder(f - T.farbe[0] + 26, 14, 0.7); const w = misch(540, 480, zu); c.translate(M, misch(1200, 1462, an) + 200 * ab); c.globalAlpha = klemme(an * 1.5) * (1 - ab); const l2 = {x: 0, y: 0, w, h: 148, r: 74, dreh: 0, farbe: '#FFFFFF'}; koerper(c, l2);
      const si = Math.max(0, welches(f, T.schrift) - 1); const sx = T.schrift.slice(1).reduce((a, at) => a + 160 * feder(f - at, 16, 0.72), -160); inhalt(c, f, T.schrift[0] - 30, T.farbe[0] - 26, () => { const p = feder(f - T.schrift[0], 16, 0.7); if (p > 0) { c.fillStyle = '#ECEDF1'; kasten(c, sx, 0, 148 * klemme(p, 0, 1.1), 112 * klemme(p, 0, 1.1), 56); c.fill(); } SCHNITTE.slice(1).forEach((q, i) => wort(c, q.gross ? 'AA' : 'Aa', (i - 1) * 160, 0, q.fam ? 76 : 66, deck(TINTE, f >= T.schrift[0] && i === si ? 1 : 0.45), {w: q.w, spur: -0.02, fam: q.fam})); });
      const zi = fi - 1; const cx = T.farbe.slice(1).reduce((a, at) => a + 140 * feder(f - at, 16, 0.72), -140); inhalt(c, f, T.farbe[0] - 20, T.nah + 20, () => { KLEIDER.slice(1).forEach((q, i) => { const p = feder(f - T.farbe[0] + 18 - i * 3, 16, 0.6); c.fillStyle = q.bg; c.beginPath(); c.arc((i - 1) * 140, 0, 44 * klemme(p, 0, 1.2) * (i === zi ? 0.86 : 1), 0, 7); c.fill(); }); if (f >= T.farbe[0]) { c.strokeStyle = TINTE; c.lineWidth = 6; c.beginPath(); c.arc(cx, 0, 54 * klemme(feder(f - T.farbe[0], 16, 0.6), 0, 1.2), 0, 7); c.stroke(); } }); });
  }
  // Das Foto fliegt aus der Leiste an seinen Platz in der Seite
  const flug = lauf(f, T.seite, T.seite + 24); if (flug > 0 && flug < 1) m.malen((c) => { const L = lage(f, SEITE, 13, 0.72); const k = L.w / KW; const zy = L.y + (-KH * KS / 2 + Math.min(0, (KH * KS - L.h) / 2) + 520 * k); const [w, h] = [misch(111, 920 * k, flug), misch(111, 720 * k, flug)]; c.translate(misch(162, M, flug), misch(960, zy, flug) + 70 * Math.sin(flug * Math.PI)); c.rotate(-0.08 * Math.sin(flug * Math.PI)); kasten(c, 0, 0, w, h, misch(31, 48 * KS, flug)); c.clip(); fuelle(c, bild(RAUM), 0, 0, w, h, {z: misch(1.2, 1.1, flug), oy: 0.56}); });
  // 3 Es wird Nacht: Der Raum wächst dunkel aus dem Haken
  const nacht = lauf(f, T.nacht, T.nacht + 30) ; if (f >= T.nacht) { m.malen((c) => { c.fillStyle = TIEF; { c.beginPath(); c.arc(M - 270, 960, 1500 * nacht, 0, 7); c.fill(); } }); if (!end) { const a = 0.5 * lauf(f, T.handy, T.handy + 50) * (1 - lauf(f, T.sog - 6, T.sog + 22)); m.scheine([TEAL, BLAU, APRIKOSE].map((farbe, i) => { const w = f / 46 + i * 2.094; return {x: M + Math.cos(w) * 350, y: 1000 + Math.sin(w * 1.13) * 420, r: 640 + 60 * Math.sin(f / 31 + i * 2), farbe, a: a * 0.6}; })); } }
  // 4 Geräte
  const e = lauf(f, T.sog, T.sog + 26, EASE.in); const zieh = (b: Bahn): Bahn => ({...b, x: misch(b.x, M, e), y: misch(b.y, 960, e), h: b.h * (1 - 0.97 * e), dreh: (b.dreh ?? 0) + 0.5 * e});
  const l = mac(f); if (l.da && e < 1) m.geraet({...zieh(l), bild, spiegel: 0.22, licht: 1.1, schirm: (c) => breitSeite(c, f, bild)});
  const h = handy(f); if (h.da && e < 1) { const hh = zieh(h); if (l.da) schatten(m, hh, {a: 0.6, weich: 50, dx: 10, dy: 60}); const roll = 820 * lauf(f, T.roll[0], T.roll[1]) - 820 * lauf(f, T.laptop - 6, T.laptop + 40); m.geraet({...hh, bild, spiegel: 0.24, licht: 1.1, schirm: (c) => { const k = KLEIDER[3]; c.fillStyle = k.bg; c.fillRect(0, 0, 1000, 2170); c.save(); c.translate(0, -roll); seite(c, f, bild, k, {oben: 130}); c.restore(); const g = c.createLinearGradient(0, 0, 0, 170); g.addColorStop(0.6, k.bg); g.addColorStop(1, deck(k.bg, 0)); c.fillStyle = g; c.fillRect(0, 0, 1000, 170); status(c, k.t, '9:41'); griff(c, k.t); if (f >= T.flug[1]) zusage(c, 500, 236 - 420 * lauf(f, T.roll[0] - 14, T.roll[0] + 6, EASE.in), 930, f); }}); }
  // Knopf → Uhrzeit → Zusage → fliegt als Mitteilung ins Handy
  if (f >= T.nah + 30 && f < T.flug[1]) m.malen((c) => { const q = lauf(f, T.flug[0], T.flug[1]); const v = lage(f, WAHL, 13, 0.7); const dk = druck(f, T.tipp) + druck(f, T.ok - 2); let [x, y, s, d] = [M, v.y, 1 - 0.05 * dk, v.dreh];
    if (q > 0) { const ec = m.ecken(h); const w = Math.hypot(ec[1][0] - ec[0][0], ec[1][1] - ec[0][1]); const t = 236 / 2170; const mx = (ec[0][0] + ec[1][0]) / 2; const my = (ec[0][1] + ec[1][1]) / 2; const ux = (ec[2][0] + ec[3][0]) / 2; const uy = (ec[2][1] + ec[3][1]) / 2; x = misch(M, misch(mx, ux, t), q); y = misch(v.y, misch(my, uy, t), q) - 90 * Math.sin(q * Math.PI); s = misch(1, (w * 0.93) / 740, q); d = misch(d, Math.atan2(ec[1][1] - ec[0][1], ec[1][0] - ec[0][0]), q); }
    c.translate(x, y); c.rotate(d); c.scale(s, s); koerper(c, v, {schatten: 1.2, kante: f > T.nacht ? `rgba(255,255,255,${0.12 * nacht})` : undefined}); kasten(c, 0, 0, v.w, v.h, v.r); c.clip();
    inhalt(c, f, 0, T.wahl - 2, () => wort(c, 'Tisch reservieren', 0, 0, 54 * NAH.s, KLEIDER[3].kt)); inhalt(c, f, T.wahl + 5, T.ok - 1, () => rad(c, f)); inhalt(c, f, T.ok + 3, 1e6, () => zusageInnen(c, f)); });
  if (end) anfang();
  // 5 Schrift: nur sagen, was man sieht
  m.malen((c) => {
    if (!end) zeile(c, f + 60, ['Ein Café.', 'Noch ohne Website.'], {at: 0, out: T.klein + 52, y: 380, size: 100, max: 800, farbe: farbmix(W, TINTE, lauf(f, 13, 21))}); else zeile(c, f, ['Ein Café.', 'Noch ohne Website.'], {at: T.zurueck + 40, y: 380, size: 100, max: 800, farbe: W, schritt: 4});
    if (f < T.zurueck + 14) marke(c, f, T.marke, T.zurueck - 14, W, 960, 150);
  });
  // Zeiger
  m.malen((c) => { const X = kurve(f, [[160, 1180], [T.klick - 8, 930], [T.klick + 20, 950], [T.schrift[0] - 6, 396], [T.schrift[1] - 6, 556], [T.schrift[2] - 6, 716], [T.farbe[0] - 6, 416], [T.farbe[1] - 6, 556], [T.farbe[2] - 6, 696], [T.nah + 24, 700], [T.tipp - 6, 700], [T.dreh[0], 690], [T.ok - 8, 640], [T.ok + 16, 760]]); const Y = kurve(f, [[160, 1500], [T.klick - 8, 982], [T.klick + 20, 1200], [T.schrift[0] - 6, 1488], [T.schrift[2] - 6, 1488], [T.farbe[0] - 6, 1484], [T.farbe[2] - 6, 1484], [T.nah + 24, 1010], [T.tipp - 6, 1000], [T.dreh[0], 1130], [T.ok - 8, 1190], [T.ok + 16, 1400]]);
    const a = rein(f, 160, 14) * (1 - raus(f, T.ok + 4, 12)); const d = [T.klick, ...T.schrift, ...T.farbe, T.tipp, T.ok - 2].reduce((v, at) => v + druck(f, at), 0); zeiger(c, X, Y, a, klemme(d)); });
};
const STUNDEN = ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'] as const;
/** Zeitrad wie auf dem Handy, dreht sich auf 19:30. */
const rad = (c: Ctx, f: number) => { wort(c, 'Samstag', 0, -262, 58, 'rgba(255,255,255,.62)', {w: 500, spur: -0.02}); c.fillStyle = 'rgba(255,255,255,.10)'; kasten(c, 0, 20, 560, 132, 44); c.fill(); const z = misch(0.6, 5, lauf(f, T.dreh[0], T.dreh[1], EASE.inOut));
  STUNDEN.forEach((t, i) => { const w = (i - z) * 0.52; if (Math.abs(w) > 1.45) return; const y = 20 + Math.sin(w) * 236; const s = Math.cos(w); c.save(); c.translate(0, y); c.scale(1, s); c.globalAlpha *= s ** 3; wort(c, t, 0, 0, 96, W, {w: 500, spur: -0.03}); c.restore(); }); };
const zusageInnen = (c: Ctx, f: number) => { const p = feder(f - T.ok - 6, 15, 0.58); c.fillStyle = TEAL; c.beginPath(); c.arc(-270, 0, 62 * klemme(p, 0, 1.2), 0, 7); c.fill(); haken(c, -270, 0, 86, W, lauf(f, T.ok + 12, T.ok + 26), 0.13); wort(c, 'Tisch reserviert', -178, -30, 58, W, {aus: 'left'}); wort(c, 'Samstag, 19:30', -178, 38, 44, 'rgba(255,255,255,.6)', {aus: 'left', w: 450, spur: -0.02}); };
const zusage = (c: Ctx, x: number, y: number, w: number, f: number) => { if (y < -200) return; const s = w / 740; c.save(); c.translate(x, y); c.scale(s, s); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 50; c.shadowOffsetY = 20; c.fillStyle = '#17191F'; kasten(c, 0, 0, 740, 200, 100); c.fill(); c.shadowColor = 'transparent'; zusageInnen(c, f); c.restore(); };
export const entsteht: LichtFilm = {zeichne, bilder: (f) => [RAUM, ...(f > T.handy - 4 && f < T.marke + 8 ? [TASSE, TEIG] : []), ...bahnBilder(handy(f)), ...bahnBilder(mac(f))]};
export const Entsteht: React.FC = () => <Buehne film={entsteht} />;
