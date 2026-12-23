import React from 'react';
import {EASE, LVOR} from '../../tokens/foav-motion-tokens';
import {Buehne, LichtFilm, type Bilder} from '../Buehne';
import type {Ctx, Motor} from '../motor';
import {deck, feder, kasten, klemme, lauf, misch} from '../werkzeug';
import {LICHT, LICHT_NACHT, TIEF, druck, lichtMarke, lichtzeilen, tafel, zeiger, zeile} from './vor';
import {M, W, bahnBilder, griff, klip, pendel, schatten, status, type Bahn} from './welt';

/** Vorführung „Werbevideo“: Auf dem Handyfoto leuchtet ein Play-Zeichen. Ein Druck, das Foto lebt. Jede Szene öffnet sich als Play-Dreieck, dann fliegt ein Filmband durch den Raum und landet auf dem Handy. */
const T = LVOR.spiel; const FOTO = 'photos/haus/handyfoto.jpg';
/** Play-Dreieck mit runden Ecken, Mitte im Schwerpunkt, r = Umkreis. */
const dreieck = (c: Ctx, x: number, y: number, r: number, w = 0, rund = 0.2) => { const p = [0, 1, 2].map((i) => { const a = w + (i * Math.PI * 2) / 3; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }); const e = r * rund; c.beginPath(); c.moveTo((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2); [1, 2, 0].forEach((i) => c.arcTo(p[i][0], p[i][1], p[(i + 1) % 3][0], p[(i + 1) % 3][1], e)); c.closePath(); };
const vollbild = (c: Ctx, b: ImageBitmap, z = 1, x = M, y = 960) => { c.save(); c.translate(x, y); c.scale(z, z); c.drawImage(b, -540, -960, 1080, 1920); c.restore(); };
type Szene = {readonly at: number; readonly bis: number; readonly bild: (f: number) => string; readonly z: (f: number) => number; readonly dreh: number};
const SZENEN: readonly Szene[] = [
  {at: T.druck + 2, bis: T.milch + 50, bild: (f) => klip('lebt', (f - T.druck) * 0.8, 155), z: (f) => 1.02 + 0.1 * lauf(f, T.druck, T.milch + 40), dreh: 0},
  {at: T.milch, bis: T.makro + 50, bild: (f) => klip('milch', 20 + (f - T.milch) * 1.05, 184), z: (f) => 1.1 - 0.06 * lauf(f, T.milch, T.makro + 40), dreh: 1.4},
  {at: T.makro, bis: T.band + 40, bild: (f) => klip('makro', (f - T.makro) * 1.0, 155), z: (f) => 1.03 + 0.1 * lauf(f, T.makro, T.band + 30), dreh: -1.4}];
const BAND = ['lebt', 'milch', 'makro', 'fahrt', 'milch', 'lebt', 'makro', 'milch', 'fahrt'] as const; const MAX = {lebt: 155, milch: 184, makro: 155, fahrt: 151} as const;
const bandBild = (i: number, f: number) => pendel(BAND[i], Math.round((f * 0.5 + i * 37) / 2) * 2, MAX[BAND[i]]);
const reel = (f: number) => { const t = (f - T.handy + 20) % 270; return t < 90 ? klip('milch', 24 + t * 1.4, 184) : t < 180 ? klip('makro', t - 90, 155) : klip('lebt', (t - 180) * 1.2, 155); };
const handy = (f: number): Bahn => { const an = feder(f - T.handy + 14, 8, 0.86); return {reihe: 'handy-dreh', p: misch(0.12, 0.54, lauf(f, T.handy - 14, T.handy + 60, EASE.out)) + 0.05 * Math.sin((f - T.handy) / 45), x: M, y: misch(2900, 1150, an) + 8 * Math.sin(f / 40), h: 1420, da: f > T.handy - 14 && f < T.sog + 28}; };
const kopf = (c: Ctx, a: number, unten = false) => { const g = unten ? c.createLinearGradient(0, 1920, 0, 1150) : c.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(12,8,6,${0.8 * a})`); g.addColorStop(0.5, `rgba(12,8,6,${0.48 * a})`); g.addColorStop(1, 'rgba(12,8,6,0)'); c.fillStyle = g; c.fillRect(0, unten ? 1120 : 0, 1080, 800); };
const PX = 552; const PY = 1010; const PR = 190;

const zeichne: LichtFilm['zeichne'] = (m, f, bild) => {
  m.stil({gluehen: 0.55, vignette: 0.1, korn: 1.3}); m.grund(TIEF); const zeit = f / 60; const end = f > T.zurueck - 1;
  const anfang = (t: number, o = 1) => { m.malen((c) => { c.globalAlpha = o; vollbild(c, bild(FOTO), 1.02 + 0.02 * lauf(t, 0, T.druck, (v) => v)); kopf(c, 1); }); const d = druck(t, T.druck); const puls = 1 + 0.035 * Math.sin(t / 9);
    m.malen((c) => { c.globalAlpha = 0.55 * o; c.filter = 'blur(46px)'; c.fillStyle = '#0B0608'; dreieck(c, PX, PY + 40, PR * 1.1); c.fill(); }); m.lichtschrift((c) => { c.globalAlpha = o; c.fillStyle = W; dreieck(c, PX, PY, PR * puls * (1 - 0.16 * d)); c.fill(); }, {zeit: zeit * 1.7, farben: LICHT, skala: 300, tiefe: 20}); };
  if (f < T.druck + 46) anfang(f);
  // ── Szenen öffnen sich als Play-Dreieck mit leuchtendem Rand ──
  if (f < T.band + 40) SZENEN.forEach((s, i) => { if (f < s.at || f > s.bis) return; const q = lauf(f, s.at, s.at + 44, EASE.inOut); const r = (i ? 0 : PR * 0.84) + 2700 * q ** 1.5; const [x, y] = i ? [M, 960] : [PX, PY]; const w = s.dreh * (1 - q); if (q < 0.98) m.lichtschrift((c) => { c.fillStyle = W; dreieck(c, x, y, r + 26 + 110 * q, w); c.fill(); }, {zeit: zeit * 2 + i, farben: LICHT_NACHT, skala: 420, tiefe: 26}); m.malen((c) => { if (q < 1) { dreieck(c, x, y, r, w); c.clip(); } vollbild(c, bild(s.bild(f)), s.z(f) + 0.25 * (1 - q)); if (i === 0) kopf(c, lauf(f, T.satz2 - 10, T.satz2 + 14)); }); });
  // ── Filmband im Raum ──
  if (f >= T.band && f < T.handy + 40) { const an = lauf(f, T.band, T.band + 46, EASE.inOut); const weg = lauf(f, T.handy - 12, T.handy + 30, EASE.in); if (an > 0) { m.malen((c) => { c.globalAlpha = an; c.fillStyle = TIEF; c.fillRect(0, 0, 1080, 1920); }); m.scheine([{x: 820, y: 700, r: 900, farbe: '#2F62FF', a: 0.4 * an * (1 - weg)}, {x: 240, y: 1500, r: 620, farbe: '#FF7A45', a: 0.18 * an * (1 - weg)}]); }
    const R = 1500; const fahrt = misch(0, 3.4, lauf(f, T.band, T.handy + 30, EASE.inOut)); const L = [...BAND.keys()].map((i) => { let a = ((i * Math.PI * 2) / 9 - fahrt + Math.PI * 9) % (Math.PI * 2) - Math.PI; if (i === 0 && f < T.band + 60) a = -fahrt; return {i, a, z: Math.cos(a) * R - R + 200}; }).sort((p, q) => p.z - q.z);
    L.forEach(({i, a, z}) => { const tief = klemme((z + 2 * R) / (2 * R)); const alpha = klemme(tief * 1.9) * (1 - weg) * (i === 0 ? 1 : lauf(f, T.band + 20, T.band + 50)); if (alpha < 0.02) return; const gross = i === 0 ? misch(1.55, 1, an) : 1; const b = bandBild(i, f); m.flaeche({name: `band${i}`, w: 720, h: 1280, stand: b, alpha, hell: 0.25 + 0.8 * tief, ecken: tafel(720, 1280, z * an, 0.1 * Math.sin(f / 60) * an, (0.13 - 0.06 * Math.sin(f / 70)) * an, {x: Math.sin(a) * R * 0.92, y: (Math.sin(a * 1 + 0.4) * 150 + 230) * an, eigen: -a * 0.9, s: gross * misch(1, 0.78, an) * (1 + 0.5 * weg)}), malt: (c) => { c.beginPath(); c.roundRect(0, 0, 720, 1280, 44); c.clip(); c.drawImage(bild(b), 0, 0, 720, 1280); }}); }); }
  // ── Handy ──
  const h = handy(f); if (h.da) { const e = lauf(f, T.sog, T.sog + 26, EASE.in); const an = lauf(f, T.handy - 6, T.handy + 40) * (1 - lauf(f, T.sog + 4, T.sog + 28)); m.kugel({x: M, y: 1130, r: 485 * (1 - 0.9 * e), zeit: zeit * 1.5, farben: LICHT, hof: 0.4, hofWarm: 0, flach: 1, alpha: 0.95 * an}); const hh = {...h, y: misch(h.y, 960, e), h: h.h * (1 - 0.97 * e), dreh: 0.5 * e}; if (e < 1) { schatten(m, hh, {a: 0.55, weich: 60, dx: 10, dy: 70}); m.geraet({...hh, bild, spiegel: 0.16, licht: 1.15, schirm: (c) => { const b = bild(reel(f)); const s = 2170 / 1920; c.drawImage(b, 500 - 540 * s, 0, 1080 * s, 2170); const g = c.createLinearGradient(0, 1700, 0, 2170); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = g; c.fillRect(0, 1650, 1000, 520); c.fillStyle = 'rgba(255,255,255,.3)'; kasten(c, 500, 2020, 860, 10, 5); c.fill(); const t = ((f - T.handy + 20) % 270) / 270; c.fillStyle = W; kasten(c, 70 + 430 * t, 2020, 860 * t, 10, 5); c.fill(); c.beginPath(); c.arc(70 + 860 * t, 2020, 17, 0, 7); c.fill(); status(c, W); griff(c, W); }}); } }
  // ── Schrift ──
  if (!end) { m.malen((c) => { zeile(c, f + 60, ['Nur ein', 'Handyfoto.'], {at: 0, out: T.druck + 2, y: 290, size: 170, farbe: W, w: 700}); zeile(c, f, ['Jetzt ein'], {at: T.satz2, out: T.milch - 6, y: 290, size: 170, farbe: W, w: 700}); }); lichtzeilen(m, f, ['Werbevideo.'], {at: T.satz2 + 10, out: T.milch - 4, y: 470, size: 180}); m.malen((c) => zeile(c, f, ['Alles nur', 'aus Fotos.'], {at: T.satz3, out: T.handy - 14, y: 250, size: 150, farbe: W, w: 700})); m.malen((c) => zeile(c, f, ['Fertig für'], {at: T.satz4, out: T.sog - 8, y: 220, size: 130, farbe: W, w: 700})); lichtzeilen(m, f, ['Instagram & TikTok.'], {at: T.satz4 + 12, out: T.sog - 6, y: 360, size: 130}); }
  // Zeiger
  const za = lauf(f, 34, 48) * (1 - lauf(f, T.druck + 8, T.druck + 20)); if (za > 0 && !end) m.malen((c) => { const p = lauf(f, 34, T.druck - 8, EASE.inOut); zeiger(c, misch(940, PX + 18, p), misch(1560, PY + 24, p), za, druck(f, T.druck), 1.35); });
  // ── FOAV: das Play-Zeichen dreht sich zum A ──
  if (end) { const q = lauf(f, T.zurueck, T.zurueck + 40, EASE.inOut); if (q > 0) { const r = 2700 * q ** 1.5; m.lichtschrift((c) => { c.fillStyle = W; dreieck(c, PX, 960, r + 30 + 90 * q, 0); c.fill(); }, {zeit: zeit * 2, farben: LICHT_NACHT, skala: 420, tiefe: 26, alpha: q < 0.99 ? 1 : 0}); m.malen((c) => { dreieck(c, PX, 960, r, 0); c.clip(); vollbild(c, bild(FOTO), 1.02); kopf(c, 1); }); const p = feder(f - T.zurueck - 34, 10, 0.7); if (p > 0) m.lichtschrift((c) => { c.fillStyle = W; dreieck(c, PX, PY, PR * p); c.fill(); }, {zeit: zeit * 1.7, farben: LICHT, skala: 300, tiefe: 20}); m.malen((c) => zeile(c, f, ['Nur ein', 'Handyfoto.'], {at: T.zurueck + 32, y: 290, size: 170, farbe: W, w: 700})); } }
  lichtMarke(m, f, T.marke, T.zurueck - 14, {i: 2, b: 0.8, malt: (c, p) => { dreieck(c, 0, 0.11, 0.47, -Math.PI / 2 * lauf(p, 0.2, 1), 0.12); c.fill(); }});
};
export const spiel: LichtFilm = {zeichne, bilder: (f) => [...(f < T.druck + 48 || f > T.zurueck - 4 ? [FOTO] : []), ...SZENEN.flatMap((s) => (f > s.at - 3 && f < s.bis + 3 ? [s.bild(f)] : [])), ...(f > T.band - 3 && f < T.handy + 42 ? BAND.map((_, i) => bandBild(i, f)) : []), ...(handy(f).da || handy(f + 2).da ? [reel(f)] : []), ...bahnBilder(handy(f))]};
export const Spiel: React.FC = () => <Buehne film={spiel} />;
void ({} as Motor); void ({} as Bilder); void deck;
