import React from 'react';
import {EASE, LNEU} from '../../tokens/foav-motion-tokens';
import {Buehne, LichtFilm, type Bilder} from '../Buehne';
import type {Ctx, Motor} from '../motor';
import {deck, feder, fuelle, haken, hops, kasten, klemme, kurve, lauf, misch, raus, rein, schaerfe, schnitt, steigt, wort} from '../werkzeug';
import {APRIKOSE, BLAU, D, HELLBLAU, M, TEAL, W, bahnBilder, marke, pendel, schatten, seite, seitenBilder, status, griff, type Bahn} from './welt';

/** FOAV allgemein: Ein Punkt stellt scharf. Er springt durch eine Liste, jede Zeile öffnet ihren Raum mit einem echten Gegenstand. */
const T = LNEU.fokus;
const P = {cafe: 'photos/cafe-nachher.png', leer: 'photos/wohnung-vorher-licht.jpg', voll: 'photos/wohnung-nachher-licht.jpg', google: 'photos/nfc-google.png', schwarz: 'photos/nfc-logo-schwarz.png'} as const;
const LISTE = ['Website', 'Werbefilm', 'Rendering', 'NFC-Platte'] as const;
const RAUM = [HELLBLAU, APRIKOSE, BLAU, TEAL] as const;
const SATZ = [['Gefunden.', D], ['Angeschaut.', D], ['Vorgestellt.', W], ['Bewertet.', W]] as const;
const HELL = '#F5F4F1';
const milch = (f: number) => pendel('milch', (f - T.punkte[1]) * 0.46, 184);
const fahrt = (f: number) => pendel('fahrt', (f - T.punkte[1]) * 0.4, 151);
const ende = (i: number) => (i < 3 ? T.punkte[i + 1] - 34 : T.familie - 6);
const Y = (i: number) => 960 + (i - 1.5) * 236;

const mac = (f: number): Bahn => { const at = T.punkte[0]; const p = feder(f - at - 26, 10, 0.84); const e = feder(f - T.familie - 4, 11, 0.82); const weg = lauf(f, ende(0) - 4, ende(0) + 20, EASE.in); const fam = f > T.familie - 4;
  return fam ? {reihe: 'laptop-fahrt', p: 0.38 + 0.12 * lauf(f, T.familie, T.marke), x: M + 10, y: misch(-900, 960, e) - 1900 * lauf(f, T.marke - 4, T.marke + 16, EASE.in), h: 960, da: f < T.marke + 18} : {reihe: 'laptop-fahrt', p: kurve(f, [[at + 20, 0], [ende(0), 0.92]]), x: M - 180 * (0.5 - kurve(f, [[at + 20, 0], [ende(0), 0.92]])), y: misch(2700, 1240, p) + 1700 * weg, h: 1180, da: f > at + 22 && f < ende(0) + 22}; };
const tel = (f: number): Bahn => { const at = T.punkte[1]; const p = feder(f - at - 26, 10, 0.84); const e = feder(f - T.familie - 14, 11, 0.8); const weg = lauf(f, ende(1) - 4, ende(1) + 20, EASE.in); const fam = f > T.familie - 4;
  return fam ? {reihe: 'handy-dreh', p: 0.66 - 0.1 * lauf(f, T.familie, T.marke), x: misch(1700, 800, e) + 1300 * lauf(f, T.marke - 2, T.marke + 18, EASE.in), y: 1330, h: 800, dreh: 0.05, da: f > T.familie && f < T.marke + 20} : {reihe: 'handy-dreh', p: kurve(f, [[at + 20, 0], [at + 74, 0.6], [ende(1), 0.4]]), x: M, y: misch(2900, 1220, p) + 1900 * weg, h: 1420, dreh: 0.04 * Math.sin(f / 30), da: f > at + 22 && f < ende(1) + 22}; };
const platte = (m: Motor, f: number, bild: Bilder, foto: string, dunkel: boolean, x: number, y: number, r: number, w: number, a = 0.36) => { if (r < 2) return; const v = ((w + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); const vorn = v < Math.PI; const p = vorn ? v / Math.PI : v / Math.PI - 1; const k = dunkel ? '#1B1B1E' : '#F4F4F3'; const z = dunkel ? 1.09 : 1.03;
  m.malen((c) => { c.filter = `blur(${r * 0.14}px)`; c.globalAlpha = a; c.fillStyle = '#060A18'; c.beginPath(); c.ellipse(x + r * 0.08, y + r * 0.26, Math.max(2, r * 0.96 * Math.abs(Math.cos(w))), r * 0.96, 0, 0, 7); c.fill(); });
  m.geraet({reihe: 'platte', p, x, y, h: (2 * r) / 0.945, bild, licht: 1.12, druck: vorn ? {name: foto, koerper: k, malt: (c) => { c.fillStyle = dunkel ? '#1C1B1E' : '#F2F2F3'; c.fillRect(0, 0, 1024, 1024); c.drawImage(bild(foto), 512 - 512 * z, 512 - 512 * z, 1024 * z, 1024 * z); }} : {name: `leer${k}`, koerper: k, malt: (c) => { c.fillStyle = k; c.fillRect(0, 0, 1024, 1024); }}}); };
const seiteBreit = (c: Ctx, f: number, bild: Bilder) => { // 1600 × 1039
  const roll = 560 * lauf(f, T.punkte[0] + 90, ende(0) - 10); c.fillStyle = HELL; c.fillRect(0, 0, 1600, 1039); c.save(); c.translate(0, -roll); c.fillStyle = APRIKOSE; c.fillRect(0, 0, 1600, 1039); c.save(); c.beginPath(); c.arc(1210, 600, 430, 0, 7); c.clip(); fuelle(c, bild('photos/clip-makro.jpg'), 1210, 600, 880, 880, {z: 1.1}); c.restore(); wort(c, 'Kruste', 80, 96, 50, D, {aus: 'left', w: 700}); wort(c, 'Brot     Kuchen     Laden', 1520, 96, 32, D, {aus: 'right', w: 500, spur: -0.01}); wort(c, 'Noch', 66, 390, 300, D, {aus: 'left', w: 800, spur: -0.06}); wort(c, 'warm.', 66, 640, 300, D, {aus: 'left', w: 800, spur: -0.06}); c.fillStyle = D; kasten(c, 270, 880, 380, 110, 55); c.fill(); wort(c, 'Vorbestellen', 270, 880, 42, W);
  c.fillStyle = HELL; c.fillRect(0, 1039, 1600, 900); [['photos/cafe-nachher.png', 'Laden'], ['photos/clip-milch.jpg', 'Kaffee'], ['photos/clip-makro.jpg', 'Brot']].forEach(([p, t], i) => { c.save(); kasten(c, 290 + i * 510, 1390, 470, 600, 40); c.clip(); fuelle(c, bild(p), 290 + i * 510, 1390, 470, 600, {z: 1.08}); c.restore(); wort(c, t, 290 + i * 510, 1390, 92, W); }); c.restore(); };
const vergleich = (c: Ctx, f: number, bild: Bilder, x: number, y: number, w: number, h: number, q: number, r = 60) => { c.save(); c.shadowColor = 'rgba(14,18,34,.34)'; c.shadowBlur = 80; c.shadowOffsetY = 40; c.fillStyle = '#ccc'; kasten(c, x, y, w, h, r); c.fill(); c.shadowColor = 'transparent'; c.clip(); fuelle(c, bild(P.leer), x, y, w, h, {z: 1.08}); c.beginPath(); const g = x - w / 2 + w * q; c.rect(x - w / 2 - 5, y - h / 2 - 5, w * q + 5, h + 10); c.clip(); fuelle(c, bild(P.voll), x, y, w, h, {z: 1.08}); c.restore(); if (q > 0.01 && q < 0.99) { c.fillStyle = W; c.fillRect(g - 4, y - h / 2, 8, h); c.beginPath(); c.arc(g, y + h * 0.1, 46, 0, 7); c.fill(); c.strokeStyle = D; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(g + s * 10, y + h * 0.1 - 13); c.lineTo(g + s * 23, y + h * 0.1); c.lineTo(g + s * 10, y + h * 0.1 + 13); c.stroke(); } } };

const zeichne: LichtFilm['zeichne'] = (m, f, bild) => {
  m.stil({gluehen: 0.35, vignette: 0.04, korn: 1.5}); m.grund(HELL); const end = f > T.zurueck - 4;
  // 1 Unscharfer Laden, das Scharfe schrumpft zum Punkt
  if (f < T.kreis + 44 || end) m.malen((c) => {
    const u = end ? 0 : 30 * lauf(f, 24, 58); c.fillStyle = HELL; c.fillRect(-60, -60, 1200, 2100); const zu = end ? 1 - lauf(f, T.zurueck, T.zurueck + 30) : lauf(f, T.kreis, T.kreis + 34);
    c.beginPath(); c.arc(misch(M, 138, end ? 0 : lauf(f, T.kreis + 16, T.kreis + 40)), misch(960, Y(0), end ? 0 : lauf(f, T.kreis + 16, T.kreis + 40)), Math.max(26, 1150 * (1 - zu)), 0, 7); c.clip(); c.save(); c.filter = `blur(${u}px)`; fuelle(c, bild(P.cafe), M, 960, 1080, 1920, {z: end ? 1.1 : 1.1 + 0.1 * lauf(f, 0, T.kreis + 30, (q) => q)}); c.restore(); c.fillStyle = deck(D, 0.34); c.fillRect(-60, -60, 1200, 2100); if (!end || zu > 0) { c.fillStyle = deck(BLAU, end ? zu : lauf(f, T.kreis + 8, T.kreis + 26)); c.fillRect(-60, -60, 1200, 2100); } });
  // 2 Liste mit Punkt, dann öffnet sich die Zeile zum Raum
  if (f > T.kreis + 30 && f < T.familie + 30) {
    const nr = T.punkte.filter((at) => f >= at - 34).length - 1; const i = Math.max(0, nr); const at = T.punkte[i]; const auf = lauf(f, at + 6, at + 30, EASE.inOut); const zu = i < 3 ? 1 : 1; const vor = i > 0 ? i - 1 : -1; const da = lauf(f, i ? at - 34 : T.liste, (i ? at - 34 : T.liste) + 14);
    const von = vor >= 0 ? RAUM[vor] : HELL;
    m.malen((c) => { c.fillStyle = von; c.fillRect(-60, -60, 1200, 2100); if (vor >= 0) { c.fillStyle = HELL; const q = lauf(f, at - 34, at - 18); c.fillRect(-60, 1980 - 2040 * q, 1200, 2100); }
      // Zeilen
      LISTE.forEach((t, k) => { const p = feder(f - (i ? at - 30 : T.liste) - k * 3, 16, 0.74); if (p <= 0 || auf >= 1) return; const an = k === i ? 1 : 0; c.save(); c.globalAlpha = klemme(p) * (k === i ? 1 : 0.24 + 0.1 * (1 - da)); wort(c, t, 210 + 24 * an * lauf(f, at - 8, at + 4) + (1 - p) * 160, Y(k), 152, D, {aus: 'left', w: 700, spur: -0.055}); c.restore(); });
      // Punkt springt zur Zeile und wächst zum Raum
      const j = i ? lauf(f, at - 20, at - 2, EASE.inOut) : 1; const y = misch(Y(vor >= 0 ? vor : 0), Y(i), j); if ((i || f > T.kreis + 42) && zu) { const r = misch(26 * (i ? feder(f - at + 32, 15, 0.7) : 1), 2100, auf ** 2.2); c.fillStyle = auf > 0 ? RAUM[i] : BLAU; if (auf > 0 && auf < 0.25) c.fillStyle = BLAU; c.beginPath(); c.ellipse(138, y, r, r * (1 + 0.5 * Math.sin(Math.PI * j) * (i ? 1 : 0) * (1 - auf)), 0, 0, 7); c.fill(); if (auf >= 0.25) { c.fillStyle = RAUM[i]; c.beginPath(); c.arc(138, y, r * 0.985, 0, 7); c.fill(); } }
    });
    if (f > at + 14) m.malen((c) => { const [t, farbe] = SATZ[i]; const o = {at: at + 24, out: ende(i) - 12, size: 210, y: 390, farbe, max: 860}; if (i === 0) schaerfe(c, f, [t], o); if (i === 1) hops(c, f, [t], o); if (i === 2) steigt(c, f, [t], o); if (i === 3) schnitt(c, f, [t], o); });
  }
  const l = mac(f); const h = tel(f); const fam = f > T.familie - 4;
  if (fam && f < T.zurueck) m.malen((c) => { const q = lauf(f, T.familie - 4, T.familie + 16); c.fillStyle = '#E9ECF3'; c.fillRect(-60, 1980 - 2040 * q, 1200, 2100); if (f > T.marke) { c.fillStyle = HELL; c.fillRect(-60, -60, 1200, 2040 * lauf(f, T.marke - 2, T.marke + 14)); } });
  if (l.da) { m.malen((c) => { c.filter = 'blur(38px)'; c.globalAlpha = 0.42; c.fillStyle = '#0A0F22'; c.beginPath(); c.ellipse(M + 20, l.y + l.h * 0.29, l.h * 0.36, l.h * 0.04, 0, 0, 7); c.fill(); }); m.geraet({...l, bild, spiegel: 0.16, licht: 1.15, schirm: (c) => seiteBreit(c, fam ? T.punkte[0] : f, bild)}); }
  // 3 Raum: Karte mit Schieber
  if (f > T.punkte[2] + 20 && f < ende(2) + 24) m.malen((c) => { const p = feder(f - T.punkte[2] - 24, 11, 0.8); const weg = lauf(f, ende(2) - 4, ende(2) + 18, EASE.in); const q = kurve(f, [[T.punkte[2] + 50, 0.02], [T.punkte[2] + 92, 0.82], [T.punkte[2] + 116, 0.6], [ende(2) - 8, 1]]); c.translate(M, misch(2600, 1170, p) - 2300 * weg); c.rotate((1 - p) * 0.16); vergleich(c, f, bild, 0, 0, 860, 1240, q); });
  // 4 Platte
  if (f > T.punkte[3] + 18 && f < ende(3) + 22) { const at = T.punkte[3]; const p = feder(f - at - 24, 9, 0.8); const weg = lauf(f, ende(3) - 6, ende(3) + 14, EASE.in); platte(m, f, bild, P.google, false, M, misch(2500, 1120, p), 400 * (1 - weg), kurve(f, [[at + 20, -Math.PI * 3], [at + 84, 0.25], [at + 118, -0.2], [ende(3), Math.PI * 2]])); }
  if (f > T.familie && f < T.marke + 20) { const w = lauf(f, T.marke - 2, T.marke + 16, EASE.in); m.malen((c) => { const p = feder(f - T.familie - 18, 11, 0.8); c.translate(misch(-700, 270, p) - 1100 * w, 1380); c.rotate(-0.05); vergleich(c, f, bild, 0, 0, 380, 560, lauf(f, T.familie + 30, T.marke - 10), 36); }); }
  if (h.da) { schatten(m, h, {a: 0.36, dx: 24, dy: 90, weich: 60}); m.geraet({...h, bild, spiegel: 0.28, schirm: (c) => { fuelle(c, bild((fam ? fahrt : milch)(f)), 500, 1085, 1000, 2170, {z: 1.05}); status(c, W); griff(c, W); }}); }
  if (f > T.familie + 14 && f < T.marke + 20) { const p = feder(f - T.familie - 22, 10, 0.72); platte(m, f, bild, P.google, false, 560, misch(2300, 1560, p) + 900 * lauf(f, T.marke, T.marke + 18, EASE.in), 150, -Math.PI * 2 * (1 - lauf(f, T.familie + 20, T.familie + 66, EASE.out)) + 0.16 * Math.sin(f / 20)); }
  // Sätze
  m.malen((c) => {
    if (f < T.kreis + 10) { hops(c, f + 60, ['Guter Laden.'], {at: 0, out: 1e5, size: 190, y: 820, farbe: W, max: 860}); steigt(c, f, ['Sieht keiner.'], {at: 34, out: T.frage[1] - 12, size: 190, y: 1010, farbe: W, max: 860}); if (f > T.kreis - 8) { c.fillStyle = 'rgba(0,0,0,0)'; } }
    if (fam && f < T.marke + 6) steigt(c, f, ['Jetzt sehen', 'sie dich.'], {at: T.familie + 16, out: T.marke - 14, size: 170, y: 290, farbe: D, max: 860});
    marke(c, f, T.marke + 10, T.zurueck - 10, D); if (end) hops(c, f, ['Guter Laden.'], {at: T.zurueck + 14, size: 190, y: 820, farbe: W, max: 860}, 4);
  });
};
export const fokus2: LichtFilm = {zeichne, bilder: (f) => { const a: string[] = [...bahnBilder(mac(f)), ...bahnBilder(tel(f))]; if (f < T.kreis + 48 || f > T.zurueck - 8 || mac(f).da) a.push(P.cafe); if (mac(f).da) a.push('photos/clip-makro.jpg', 'photos/clip-milch.jpg'); if (tel(f).da) a.push(milch(f), fahrt(f)); if (f > T.punkte[2] && f < T.marke + 24) a.push(P.leer, P.voll, P.google); if (f > T.punkte[3]) for (let i = 0; i < 31; i++) for (const r of ['platte-weiss', 'platte-schwarz']) a.push(`studio/pose/${r}/${String(i).padStart(2, '0')}.webp`); return a; }};
export const Fokus2: React.FC = () => <Buehne film={fokus2} />;
void [seite, seitenBilder, haken, raus, rein];
