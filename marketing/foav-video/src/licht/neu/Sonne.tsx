import React from 'react';
import {EASE, LVOR} from '../../tokens/foav-motion-tokens';
import {Buehne, LichtFilm, type Bilder} from '../Buehne';
import type {Ctx, Lichtfarben, Motor} from '../motor';
import {breite, deck, farbmix, feder, kasten, klemme, kurve, lauf, misch, wort} from '../werkzeug';
import {druck, zeiger} from './vor';
import {M, W, bahnBilder, griff, schatten, status, type Bahn} from './welt';

/**
 * Vorführung „Website“, Lichtkugel: Sie ist der Punkt hinter „Alle gleich.“, fällt heraus, füllt „Deine nicht.“ mit Licht,
 * wird die Sonne über einer bildschirmfüllenden Website, geht unter, im Haus gehen die Lichter an, die Seite fächert sich im Raum auf und landet auf Handy und MacBook.
 */
const T = LVOR.sonne; const TINTE = '#101116'; const HELL = '#F3F4F7'; const NACHT = '#05070F';
const LICHT: Lichtfarben = {tief: '#1B46D8', mitte: '#4F8DFF', warm: '#FF7A45', weiss: '#EAF3FF'};
const HAUS = ['tag', 'abend', 'dunkel', 'nacht'].map((n) => `photos/haus/quer-${n}.webp`);
/** Von Blau nach Orange über ein helles Sandlicht, nie über Violett. */
const drei = (a: string, b: string, c: string, t: number) => (t < 0.5 ? farbmix(a, b, klemme(t * 2)) : farbmix(b, c, klemme(t * 2 - 1)));
type P3 = readonly [number, number, number];
/** Punkt im Raum → Bühne. Drehung um y, dann x, Abstand der Kamera 2600. */
const raum = ([x, y, z]: P3, dy: number, dx: number, ox = M, oy = 960, s = 1): [number, number] => { const a = x * Math.cos(dy) + z * Math.sin(dy); const b = -x * Math.sin(dy) + z * Math.cos(dy); const c = y * Math.cos(dx) - b * Math.sin(dx); const d = y * Math.sin(dx) + b * Math.cos(dx); const k = (2600 / (2600 - d)) * s; return [ox + a * k, oy + c * k]; };
const tafel = (w: number, h: number, z: number, dy: number, dx: number, o: {x?: number; y?: number; ox?: number; oy?: number; s?: number} = {}) => ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => raum([(o.x ?? 0) + (i * w) / 2, (o.y ?? 0) + (j * h) / 2, z], dy, dx, o.ox, o.oy, o.s));

// ── Wand aus gleichen Seiten ──
const SP = {w: 780, karte: 1120, h: 4480};
/** Acht Betriebe, achtmal derselbe Baukasten: Menü, Bild mit „Herzlich willkommen“, Knopf, drei Kästchen. */
const GLEICH = [['Bäckerei', 'kuchen', '#B4632B'], ['Hausbau', 'haus', '#2B6CB0'], ['Restaurant', 'essen', '#A3312E'], ['Badstudio', 'bad', '#2F8F83'], ['Café', 'cafe', '#7A5A3A'], ['Garten', 'garten', '#3E8E41'], ['Immobilien', 'wohnung', '#B07D2B'], ['Feinkost', 'laden', '#5B6B3A']] as const;
const GLEICH_BILDER = GLEICH.map(([, b]) => `photos/gleich/${b}.jpg`);
const KASTEN = [['Qualität', 'Service', 'Team'], ['Beratung', 'Erfahrung', 'Vertrauen']] as const;
const spalte = (n: number, bild: Bilder) => (c: Ctx) => { for (let i = 0; i < 4; i++) { const [name, foto, farbe] = GLEICH[(i + n * 3) % 8]; c.save(); c.translate(20, i * SP.karte + 20); c.shadowColor = 'rgba(20,26,50,.26)'; c.shadowBlur = 50; c.shadowOffsetY = 22; c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(0, 0, 740, 1070, 24); c.fill(); c.shadowColor = 'transparent'; c.clip();
  c.fillStyle = '#E4E7EC'; c.fillRect(0, 0, 740, 62); ['#C6CBD4', '#C6CBD4', '#C6CBD4'].forEach((k, j) => { c.fillStyle = k; c.beginPath(); c.arc(34 + j * 28, 31, 9, 0, 7); c.fill(); }); c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(130, 12, 560, 38, 19); c.fill(); wort(c, `Startseite · ${name}`, 410, 32, 20, '#6A7180', {w: 500, spur: 0});
  wort(c, name, 34, 108, 36, farbe, {aus: 'left', w: 700, spur: -0.02}); ['Kontakt', 'Über uns', 'Start'].forEach((t, j) => wort(c, t, 706 - [0, 96, 206][j], 108, 21, '#4A5060', {aus: 'right', w: 500, spur: 0}));
  c.drawImage(bild(`photos/gleich/${foto}.jpg`), 0, 152, 740, 390); c.fillStyle = 'rgba(10,12,20,.46)'; c.fillRect(0, 152, 740, 390); wort(c, 'Herzlich willkommen', 370, 300, 62, W, {w: 700, spur: -0.02}); wort(c, `Ihr Partner für ${name}`, 370, 362, 27, W, {w: 400, spur: 0}); c.fillStyle = farbe; c.beginPath(); c.roundRect(270, 412, 200, 60, 8); c.fill(); wort(c, 'Mehr erfahren', 370, 443, 24, W, {w: 600, spur: 0});
  wort(c, 'Unsere Leistungen', 370, 606, 38, '#23262E', {w: 700, spur: -0.02}); KASTEN[(i + n) % 2].forEach((k, j) => { const x = 134 + j * 236; c.fillStyle = '#F2F3F6'; c.beginPath(); c.roundRect(x - 104, 654, 208, 236, 12); c.fill(); c.fillStyle = farbe; c.beginPath(); c.arc(x, 712, 34, 0, 7); c.fill(); c.strokeStyle = W; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 13, 712); c.lineTo(x - 3, 722); c.lineTo(x + 14, 702); c.stroke(); wort(c, k, x, 784, 26, '#23262E', {w: 700, spur: 0}); c.fillStyle = '#CDD1D9'; [0, 1, 2].forEach((q) => { c.beginPath(); c.roundRect(x - [78, 70, 46][q], 818 + q * 20, [156, 140, 92][q], 8, 4); c.fill(); }); });
  c.fillStyle = farbe; c.fillRect(0, 940, 740, 130); wort(c, 'Jetzt anrufen', 370, 1005, 34, W, {w: 600, spur: 0}); c.restore(); } };

// ── Die Website: Himmel, Sonne, Wort, Haus, Leiste ──
/** z: 0 Tag · 1 Abend · 2 Dunkel. lampen 0…1 je Licht. */
type Stand = {readonly z: number; readonly lampen: readonly number[]; readonly f: number};
const HIMMEL = [['#5E9BDD', '#A9CDF1', '#E4EFFA'], ['#5D6FB4', '#E39A92', '#FFCF9C'], ['#040817', '#0B1738', '#1B2F63']] as const;
const himmelFarbe = (z: number, i: number) => { const n = Math.min(1, Math.floor(z)); return farbmix(HIMMEL[n][i], HIMMEL[n + 1][i], klemme(z - n)); };
const himmel = (c: Ctx, w: number, h: number, dach: number, s: Stand) => { const g = c.createLinearGradient(0, 0, 0, dach * 1.35); [0, 1, 2].forEach((i) => g.addColorStop([0, 0.55, 1][i], himmelFarbe(s.z, i))); c.fillStyle = g; c.fillRect(0, 0, w, h); };
/** Mond, zieht nach Einbruch der Dunkelheit auf. */
const mond = (c: Ctx, x: number, y: number, r: number, a: number) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; const g = c.createRadialGradient(x, y, r * 0.8, x, y, r * 4.5); g.addColorStop(0, 'rgba(190,210,255,.34)'); g.addColorStop(1, 'rgba(120,150,240,0)'); c.fillStyle = g; c.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); const k = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); k.addColorStop(0, '#FFFFFF'); k.addColorStop(1, '#C9D8FF'); c.fillStyle = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); };
const LAMPEN = [[1075, 250, 150], [1420, 250, 190], [750, 700, 330], [1240, 640, 260], [430, 640, 190], [900, 1130, 560]] as const;
let nachtBlatt: OffscreenCanvas | null = null;
/** Haus 1800 × 1350, linke obere Ecke x/y, Maßstab k. */
const haus = (c: Ctx, x: number, y: number, k: number, s: Stand, bild: Bilder) => {
  c.save(); c.translate(x, y); c.scale(k, k); const wasser = (im: CanvasImageSource, a: number) => { c.globalAlpha = a; c.drawImage(im, 0, 0, 1800, 1350); // Becken: Streifen schaukeln gegeneinander
    c.save(); c.beginPath(); c.moveTo(640, 962); c.lineTo(1052, 962); c.lineTo(1300, 1350); c.lineTo(20, 1350); c.closePath(); c.clip(); for (let yy = 962; yy < 1350; yy += 6) { const t = (yy - 962) / 388; const d = Math.sin(yy * 0.16 + s.f * 0.075) * (1 + 6 * t) + Math.sin(yy * 0.051 - s.f * 0.043) * 5 * t; c.drawImage(im, 0, yy, 1800, 7, d, yy, 1800, 7); } c.restore(); };
  const [t, a, d] = [bild(HAUS[0]), bild(HAUS[1]), bild(HAUS[2])]; if (s.z < 1) { wasser(t, 1); if (s.z > 0.002) wasser(a, s.z); } else { if (s.z < 1.998) wasser(a, 1); wasser(d, klemme(s.z - 1)); }
  if (s.lampen.some((l) => l > 0.005)) { const alle = s.lampen.every((l) => l >= 0.999); if (alle) wasser(bild(HAUS[3]), 1); else { const b = (nachtBlatt ??= new OffscreenCanvas(900, 675)); const n = b.getContext('2d') as Ctx; n.reset(); n.scale(0.5, 0.5); LAMPEN.forEach(([lx, ly, r], i) => { const l = s.lampen[i]; if (l <= 0) return; const R = r * (1.1 + 1.6 * l); const g = n.createRadialGradient(lx, ly, 0, lx, ly, R); g.addColorStop(0, `rgba(0,0,0,${l})`); g.addColorStop(0.5, `rgba(0,0,0,${l * 0.94})`); g.addColorStop(1, 'rgba(0,0,0,0)'); n.fillStyle = g; n.fillRect(0, 0, 1800, 1350); }); n.fillStyle = `rgba(0,0,0,${lauf(s.f, T.licht[5], T.licht[5] + 40)})`; n.fillRect(0, 0, 1800, 1350); n.globalCompositeOperation = 'source-in'; n.drawImage(bild(HAUS[3]), 0, 0, 1800, 1350); c.globalAlpha = 1; c.drawImage(b, 0, 0, 1800, 1350); } }
  c.restore(); };
const WORTE = ['Tag', 'Abend', 'Nacht'] as const; const WECHSEL = [0.52, 1.5] as const;
/** Riesiges Wort hinter dem Dach. an: kommt hoch. Beim Wechsel sinkt das alte hinter das Haus, das neue steigt auf. */
const wortHinten = (c: Ctx, x: number, y: number, max: number, q: number, an: number, farbe = '#FFFFFF') => WORTE.forEach((t, i) => { const size = (260 * max * [0.86, 1, 1][i]) / breite(t, 260, 700, -0.055); const da = i === 0 ? an : klemme((q - WECHSEL[i - 1]) / 0.2); const weg = i < 2 ? klemme((q - WECHSEL[i] + 0.12) / 0.2) : 0; if (da <= 0 || weg >= 1) return; const [a, b] = [EASE.out(da), EASE.in(weg)]; c.save(); c.globalAlpha *= klemme(da * 3); [...t].forEach((k, n) => { const d = (1 - EASE.out(klemme(da * 1.6 - n * 0.12))) * size * 1.1 + b * size * 1.15; wort(c, k, x - breite(t, size, 700, -0.055) / 2 + breite(t.slice(0, n), size, 700, -0.055), y + d, size, farbe, {aus: 'left', w: 700, spur: -0.055}); }); c.restore(); void a; });
const leiste = (c: Ctx, w: number, y: number, k: number, a: number) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(0, y - 40 * (1 - a) * k); c.fillStyle = W; c.beginPath(); c.arc(76 * k, 0, 17 * k, 0, 7); c.fill(); wort(c, 'Häuser', 112 * k, 0, 36 * k, W, {aus: 'left', w: 600, spur: -0.02}); ['Kontakt', 'Büro'].forEach((t, i) => wort(c, t, w - 64 * k - i * 172 * k, 0, 32 * k, W, {aus: 'right', w: 500, spur: -0.01})); c.restore(); };
const DACH = 700; const HK = 1.13; const HX = -650; // Haus auf der Hochkant-Seite
const nachtWort = 2;
/** Seite 1080 × 1920 auf eine Leinwand (Handy, Fächer, Ferne). */
const seiteHoch = (c: Ctx, s: Stand, bild: Bilder, teil: 'alles' | 'himmel' | 'wort' | 'haus' | 'leiste' = 'alles', gross = 1) => { const an = teil === 'alles'; if (an || teil === 'himmel') { himmel(c, 1080, 1920, DACH + 80, s); sonneFlach(c, s.z, 1, 0, 0); mond(c, 838, 300, 46, lauf(s.z, 1.75, 2)); } if (an || teil === 'wort') wortHinten(c, M, 560, 960, s.z, 1); if (an || teil === 'haus') haus(c, M - 1053 * HK * gross, DACH - 95, HK * gross, s, bild); if (an || teil === 'leiste') { leiste(c, 1080, 170, 1, 1); } };
const bahnSonne = (z: number): [number, number] => { const t = klemme(z / 1.55); return [misch(250, 905, t) , 330 + 40 * Math.sin(t * 3) + 640 * t ** 2.1]; };
const sonneFlach = (c: Ctx, z: number, k: number, ox: number, oy: number) => { if (z > 1.6) return; const [x, y] = bahnSonne(z); const [X, Y, r] = [ox + x * k, oy + y * k, 120 * k]; const g = c.createRadialGradient(X, Y, 0, X, Y, r * 3); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.3, farbmix('#FFF6E4', '#FFD0A0', klemme(z))); g.addColorStop(0.345, deck(farbmix('#FFE9C8', '#FF9A66', klemme(z)), 0.5)); g.addColorStop(1, deck('#FFB07A', 0)); c.fillStyle = g; c.fillRect(X - r * 3, Y - r * 3, r * 6, r * 6); };
const seiteQuer = (c: Ctx, s: Stand, bild: Bilder) => { himmel(c, 1600, 1039, 420, s); sonneFlach(c, s.z, 0.62, 560, 10); mond(c, 1330, 190, 34, lauf(s.z, 1.75, 2)); wortHinten(c, 800, 330, 1060, s.z, 1); haus(c, -20, 280, 0.92, s, bild); leiste(c, 1600, 74, 0.72, 1); };

const stand = (f: number): Stand => ({f, z: kurve(f, [[T.griff, 0], [T.abend, 1], [T.abend + 14, 1.04], [T.dunkel, nachtWort]]), lampen: T.licht.map((at) => { const t = f - at; return t <= 0 ? 0 : klemme(t < 5 ? t / 7 : t < 8 ? 0.35 : 0.35 + (t - 8) / 14); })});
/** Auf den Geräten läuft der Tag noch einmal im Zeitraffer durch. */
const geraeteStand = (f: number): Stand => { const u = f - T.mac - 34; return {f, z: u < 0 ? 2 : u < 20 ? 0 : 2 * EASE.inOut(klemme((u - 20) / 66)), lampen: LAMPEN.map(() => (u < 0 ? 1 : lauf(u, 72, 96)))}; };

const lauter = (m: Motor, f: number) => { // heller Raum mit Farbtiefe
  m.malen((c) => { const g = c.createRadialGradient(M, 820, 60, M, 960, 1250); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#E6E8EF'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }, {fest: true}); void f; };

const zeichne: LichtFilm['zeichne'] = (m, f, bild) => {
  const s = stand(f); m.stil({gluehen: 0.5, vignette: 0.06, korn: 1.2}); m.grund(HELL); const zeit = f / 60;
  // ── 1 Wand ──
  if (f < T.auf + 40 || f > T.zurueck - 2) { const ff = f > T.zurueck - 2 ? f - T.frames : f; lauter(m, ff);
    const weg = lauf(ff, T.fall + 4, T.land + 16, EASE.in); if (weg < 1) { const dy = -0.34 + 0.05 * Math.sin(ff / 70); const dx = 0.42 - 0.3 * weg; [-1, 0, 1].forEach((i) => { const zug = (ff + 300) * (i % 2 ? 3.6 : -3.6) + 380 * i; const y = ((zug % SP.karte) + SP.karte) % SP.karte - SP.karte / 2; m.flaeche({name: `wand${i}`, w: SP.w, h: SP.h, stand: 'fest', malt: spalte(i + 1, bild), alpha: 1 - weg, ecken: tafel(SP.w, SP.h, -500 * weg, dy, dx, {x: i * 800, y: y + 900 * weg, s: 0.86}), nebel: [-400, 160]}); });
      // Licht hinter der Schrift, damit sie ruhig steht
      m.malen((c) => { const g = c.createLinearGradient(0, 470, 0, 1420); ([[0, 0], [0.2, 0.9], [0.34, 0.96], [0.68, 0.96], [0.82, 0.88], [1, 0]] as const).forEach(([p, a]) => g.addColorStop(p, `rgba(246,247,250,${a})`)); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920); }, {alpha: 1 - weg}); }
    // „Alle Websites sehen gleich aus.“ – der Punkt ist die Kugel
    const size = 176; const zeilen = ['Alle Websites', 'sehen', 'gleich aus']; const x0 = 78; const Y = [760, 936, 1112]; const ab = (n: number) => lauf(ff, T.fall + n * 0.8, T.fall + 20 + n * 0.8, EASE.in); let n = 0;
    if (ff < T.land + 24) m.malen((c) => zeilen.forEach((z, r) => [...z].forEach((k, i) => { const q = ab(n++); if (q >= 1) return; c.save(); c.globalAlpha = 1 - q; if (q > 0) c.filter = `blur(${(q * 18).toFixed(1)}px)`; const sz = r ? size : 150; wort(c, k, x0 + breite(z.slice(0, i), sz, 700, -0.055), Y[r] - q * 130, sz, TINTE, {aus: 'left', w: 700, spur: -0.055}); c.restore(); })));
    const punkt = {x: x0 + breite('gleich aus', size, 700, -0.055) + 34, y: 1162, r: 27};
    // ── 2 Kugel fällt, landet, die Buchstaben füllen sich mit Licht ──
    const D = 234; const wd = 'Deine'; const LX = 76; const nx = LX + breite('nicht', D, 800, -0.05); const ruhe = {x: nx + 50, y: 1244};
    const p = lauf(ff, T.fall - 4, T.land, EASE.in); const auf = feder(ff - T.nicht + 6, 11, 0.72); const steigt = lauf(ff, T.auf - 26, T.auf + 8, EASE.inOut); const [sx, sy] = bahnSonne(0);
    let [kx, ky, kr] = [punkt.x, misch(punkt.y, 1290, p), punkt.r]; const puls = ff > T.land ? feder(ff - T.land, 13, 0.55) : 0;
    if (ff > T.land) { kx = misch(punkt.x, M, klemme(puls * 1.1)); ky = misch(1290, 960, puls); kr = misch(27, 236, puls); }
    if (ff > T.nicht - 6) { kx = misch(kx, ruhe.x, auf); ky = misch(ky, ruhe.y, auf); kr = misch(kr, 46, auf); }
    if (steigt > 0) { kx = misch(ruhe.x, sx, steigt); ky = misch(ruhe.y, sy, steigt) - 150 * Math.sin(steigt * Math.PI); kr = misch(46, 122, steigt); }
    if (ff > T.nicht - 14 && ff < T.auf + 30) { const hin = lauf(ff, T.auf - 16, T.auf + 14, EASE.in);
      m.lichtschrift((c) => { c.fillStyle = W; [...wd].forEach((k, i) => { const t = ff - T.nicht + 14 - i * 2; const q = feder(t, 12, 0.66); if (t <= 0) return; c.save(); c.globalAlpha = klemme(q * 1.5) * (1 - hin); const bx = LX + breite(wd.slice(0, i), D, 800, -0.05); wort(c, k, bx, 742 + (1 - q) * 260 - hin * (240 + 60 * i), D, W, {aus: 'left', w: 800, spur: -0.05}); c.restore(); }); [...'Website'].forEach((k, i) => { const t = ff - T.nicht + 6 - i * 2; const q = feder(t, 12, 0.66); if (t <= 0) return; c.save(); c.globalAlpha = klemme(q * 1.5) * (1 - hin); wort(c, k, LX + breite('Website'.slice(0, i), D, 800, -0.05), 960 + (1 - q) * 260 - hin * (240 + 50 * i), D, W, {aus: 'left', w: 800, spur: -0.05}); c.restore(); }); }, {zeit: zeit * 1.5, farben: LICHT, skala: 330, tiefe: 17});
      m.malen((c) => { [...'nicht'].forEach((k, i) => { const t = ff - T.nicht - 8 - i * 3; const q = feder(t, 13, 0.7); if (t <= 0) return; c.save(); c.globalAlpha = klemme(q * 1.6) * (1 - hin); wort(c, k, LX + breite('nicht'.slice(0, i), D, 800, -0.05), 1178 + (1 - q) * 240 - hin * (200 + 40 * i), D, TINTE, {aus: 'left', w: 800, spur: -0.05}); c.restore(); }); }); }
    if (f < T.auf + 40 || ff > -T.frames) { const an = ff < 0 ? lauf(ff, -(T.frames - T.zurueck) + 4, -(T.frames - T.zurueck) + 40) : 1; m.kugel({x: kx, y: ky, r: kr * an, zeit: zeit * 1.1, farben: LICHT, hof: 0.32}); }
  }
  // ── 3 Website öffnet sich als Kreis aus der Sonne ──
  if (f >= T.auf && f < T.raus) { const kreis = lauf(f, T.auf, T.auf + 44, EASE.inOut); const h = feder(f - T.haus, 7.5, 0.82); const nah = lauf(f, T.nah, T.weit - 6, EASE.inOut) - lauf(f, T.weit, T.raus, EASE.inOut); const [sx, sy] = bahnSonne(s.z); const treib = Math.sin(f / 90) * 7;
    const rund = (c: Ctx, male: () => void) => { if (kreis < 1) { const [ax, ay] = bahnSonne(0); c.beginPath(); c.arc(ax, ay, 122 + 2100 * kreis, 0, 7); c.clip(); } male(); }; const cam = (k: number) => m.kamera({x: M + 20 * nah * k, y: 960 + 210 * nah, s: 1 + (0.12 + 0.62 * k) * nah});
    cam(0.1); m.malen((c) => rund(c, () => { c.save(); c.translate(-60, -80); c.scale(1.12, 1.12); himmel(c, 1080, 1920, DACH + 80, s); c.restore(); mond(c, 838, 300 + 380 * (1 - lauf(f, T.dunkel - 30, T.dunkel + 60)), 46, lauf(s.z, 1.7, 2)); }));
    if (s.z < 1.7) m.kugel({x: sx, y: sy, r: 122 + 16 * klemme(s.z), zeit: zeit * 1.1, farben: {tief: drei('#1B46D8', '#E8B49A', '#D8431F', s.z * 1.3), mitte: drei('#4F8DFF', '#FFD9BE', '#FF6A3C', s.z * 1.3), warm: farbmix('#FF7A45', '#FFB45E', klemme(s.z)), weiss: farbmix('#EAF3FF', '#FFE8C8', klemme(s.z))}, hof: 0.32 + 0.5 * klemme(s.z)});
    cam(0.45); m.malen((c) => rund(c, () => wortHinten(c, M - treib * 1.4, 560, 960, s.z, klemme((f - T.wort) / 34))));
    cam(1); m.malen((c) => rund(c, () => haus(c, HX + treib, DACH - 95 + (1 - h) * 1400, HK, s, bild)));
    // Bahn der Sonne, während der Zeiger sie zieht
    m.kamera({}); m.malen((c) => { leiste(c, 1080, 170, 1, lauf(f, T.haus + 22, T.haus + 50) * (1 - klemme(nah * 5))); const a = lauf(f, T.griff - 22, T.griff) * (1 - lauf(f, T.abend + 40, T.dunkel - 6)); if (a > 0) { c.save(); c.globalAlpha = a * 0.55; c.strokeStyle = W; c.lineWidth = 3; c.setLineDash([2, 15]); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = bahnSonne((i / 60) * 1.5); if (y > DACH - 40) break; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); c.restore(); }
      const zu = lauf(f, T.zeiger, T.griff - 6, EASE.inOut); const los = lauf(f, T.dunkel - 14, T.dunkel + 16, EASE.inOut); const za = lauf(f, T.zeiger, T.zeiger + 12) * (1 - los); zeiger(c, misch(misch(960, 262, zu), sx + 12, klemme((f - T.griff + 6) / 6)) + 160 * los, misch(misch(1500, 350, zu), sy + 18, klemme((f - T.griff + 6) / 6)) + 200 * los, za, f > T.griff && f < T.dunkel - 12 ? 1 : druck(f, T.griff), 1.15); });
  }
  // ── 4 Die Seite löst sich vom Bild und fächert sich im Raum auf ──
  if (f >= T.raus - 1 && f < T.sog + 40) { const klein = lauf(f, T.raus - 1, T.raus + 34, EASE.inOut); const auf = feder(f - T.teile, 7.5, 0.85) * (1 - lauf(f, T.zu, T.zu + 26, EASE.inOut)); const geraet = lauf(f, T.zu + 12, T.geraete + 18, EASE.inOut); m.grund(NACHT);
    const g = lauf(f, T.geraete - 20, T.geraete + 40);
    if (g > 0) m.raum([farbmix(NACHT, '#0B1A52', g), farbmix(NACHT, '#3D79F2', g), farbmix(NACHT, '#FFB48E', g)], [['#8FB8FF', 0], ['#FF7A45', 2.1], ['#EAF3FF', 4.2]].map(([farbe, w]) => ({x: M + Math.cos(f / 55 + (w as number)) * 420, y: 1000 + Math.sin(f / 47 + (w as number)) * 620, r: 760, farbe: farbe as string, a: 0.55 * g})));
    m.scheine([{x: 760, y: 900, r: 900, farbe: '#2C5BFF', a: 0.34 * klein * (1 - g)}, {x: 230, y: 1500, r: 700, farbe: '#FF7A45', a: 0.16 * klein * (1 - g)}]);
    if (geraet < 1) { const dreh = (-0.8 + 0.24 * lauf(f, T.teile, T.zu, EASE.inOut)) * auf; const dx = 0.2 * auf; const sk = misch(1, 0.6, klein) * (1 - 0.06 * auf); const st: Stand = {f, z: 2, lampen: LAMPEN.map(() => 1)}; const oy = misch(960, 1030, klein); const ox = M - 75 * auf; const ecke = (c: Ctx) => { const r = 70 * klein; c.beginPath(); c.roundRect(0, 0, 1080, 1920, r); c.clip(); };
      m.malen((c) => { const e = tafel(1080, 1920, -760 * auf, dreh, dx, {ox, s: sk, oy}); c.filter = 'blur(60px)'; c.globalAlpha = 0.34 * klein * (1 - geraet); c.fillStyle = '#16203F'; c.beginPath(); e.forEach(([x, y], i) => (i ? c.lineTo(x + 20, y + 90) : c.moveTo(x + 20, y + 90))); c.fill(); });
      (['himmel', 'wort', 'haus', 'leiste'] as const).forEach((teil, i) => { const z = [-760, -260, 230, 480][i] * auf; if (i) m.malen((c) => { if (auf < 0.05) return; const e = tafel(teil === 'leiste' ? 1080 : 1000, i === 1 ? 420 : i === 2 ? 1180 : 110, z - 150 * auf, dreh, dx, {ox, s: sk, oy, y: i === 1 ? -400 : i === 2 ? 330 : -580}); c.filter = 'blur(34px)'; c.globalAlpha = 0.2 * auf; c.fillStyle = '#050A1E'; c.beginPath(); e.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill(); });
        const glas = teil === 'leiste' && auf > 0.02; m.flaeche({name: `teil-${teil}`, w: 1080, h: 1920, stand: teil === 'haus' ? `${Math.round(f * 2)}` : `${klein.toFixed(3)}-${glas ? auf.toFixed(2) : 0}`, alpha: 1 - lauf(geraet, 0.75, 1), ecken: tafel(1080, 1920, z, dreh, dx, {ox, y: teil === 'wort' ? -150 * auf : teil === 'leiste' ? 210 * auf : 0, s: sk * (1 - 0.13 * geraet), oy: misch(oy, 1040, geraet)}), malt: (c) => { ecke(c); if (glas) { c.fillStyle = `rgba(150,180,255,${0.26 * auf})`; kasten(c, M, 170, 1010, 124, 62); c.fill(); c.strokeStyle = `rgba(255,255,255,${0.7 * auf})`; c.lineWidth = 3; c.stroke(); } seiteHoch(c, st, bild, teil); }}); });
      m.malen((c) => { const t = f - T.satz; const q = lauf(f, T.zu - 10, T.zu + 8, EASE.in); if (t <= 0 || q >= 1) return; ['Kein', 'Baukasten.'].reduce((x, k, i) => { const p = feder(t - i * 6, 13, 0.76); const b = breite(k, 118, 700, -0.045); if (t - i * 6 > 0) { c.save(); c.globalAlpha = klemme(p * 1.5) * (1 - q); const u = (1 - klemme(p)) * 16 + q * 14; if (u > 0.5) c.filter = `blur(${u.toFixed(1)}px)`; wort(c, k, x, 268 + (1 - p) * 70 - q * 50, 118, W, {aus: 'left', w: 700, spur: -0.045}); c.restore(); } return x + b + 30; }, M - (breite('Kein', 118, 700, -0.045) + 30 + breite('Baukasten.', 118, 700, -0.045)) / 2); }); }
    // ── 5 Handy und MacBook ──
    const e = lauf(f, T.sog, T.sog + 26, EASE.in); if (e < 1) { const zieh = (b: Bahn): Bahn => ({...b, x: misch(b.x, M, e), y: misch(b.y, 960, e), h: b.h * (1 - 0.97 * e), dreh: 0.5 * e}); const gs = geraeteStand(f); const l = mac(f); if (l.da) m.geraet({...zieh(l), bild, spiegel: 0.16, licht: 1.15, schirm: (c) => seiteQuer(c, gs, bild)}); const h = handy(f); if (h.da) { const hh = zieh(h); const a = lauf(geraet, 0.35, 0.8); schatten(m, hh, {a: 0.4 * a, weich: 60, dx: 14, dy: 70}); m.geraet({...hh, alpha: a, bild, spiegel: 0.18, licht: 1.15, schirm: (c) => { c.save(); c.scale(1000 / 1080, 1000 / 1080); c.translate(0, 60); c.save(); c.translate(0, -60); himmel(c, 1080, 2400, DACH + 80, gs); c.restore(); seiteHoch(c, gs, bild, 'alles', 1.15); c.restore(); status(c, W, '9:41'); griff(c, W); }}); } } }
  // ── 6 FOAV, das O ist die Kugel ──
  if (f >= T.sog + 8 && f < T.zurueck + 34) { const d = lauf(f, T.sog + 8, T.sog + 34); const offen = 1300 * lauf(f, T.zurueck, T.zurueck + 32, EASE.inOut); m.malen((c) => { c.fillStyle = '#05070F'; c.globalAlpha = d; c.beginPath(); c.rect(0, 0, 1080, 1920); if (offen > 0) { c.moveTo(M - 108 + offen, 960); c.arc(M - 108, 960, offen, 0, Math.PI * 2, true); } c.fill('evenodd'); }, {fest: true});
    const S = 210; const ziel = ['F', 'O', 'A', 'V']; const lue = 20; const b = ziel.map((k, i) => (i === 1 ? 160 : breite(k, S, 800, -0.02))); const ges = b.reduce((x, y) => x + y, 0) + lue * 3; const q = lauf(f, T.zurueck - 16, T.zurueck + 6, EASE.in); const kommt = feder(f - T.sog - 18, 9, 0.7); const links = M - ges / 2; const ox = links + b[0] + lue + b[1] / 2;
    m.lichtschrift((c) => { let x = links; ziel.forEach((k, i) => { const p = feder(f - T.marke - Math.abs(i - 1) * 5, 11, 0.74); if (i !== 1 && f > T.marke) { c.save(); c.globalAlpha = klemme(p * 1.5) * (1 - q); wort(c, k, misch(ox - b[i] / 2, x, p), 960, S, W, {aus: 'left', w: 800, spur: -0.02}); c.restore(); } x += b[i] + lue; }); }, {zeit: zeit * 1.4, farben: {...LICHT, tief: '#4D7BFF', mitte: '#8FB6FF'}, skala: 260, tiefe: 11});
    const p = feder(f - T.marke, 11, 0.74); m.kugel({x: misch(M, ox, p), y: 960, r: (misch(190, 76, p) * kommt) * (1 - q), zeit: zeit * 1.2, farben: LICHT, hof: 0.7}); }
};
const handy = (f: number): Bahn => { const seit = lauf(f, T.mac - 6, T.mac + 50); return {reihe: 'handy-dreh', p: 0.5 + 0.12 * seit + 0.02 * Math.sin(f / 50), x: M + 262 * seit, y: 1040 + 330 * seit + 8 * Math.sin(f / 40), h: misch(1330, 1010, seit), da: f > T.zu + 10 && f < T.sog + 28}; };
const mac = (f: number): Bahn => { const an = feder(f - T.mac, 8, 0.88); return {reihe: 'laptop-auf', p: lauf(f, T.mac + 6, T.mac + 58, EASE.inOut), x: misch(-700, 520, an) + 12 * Math.sin(f / 60), y: 790, h: 980, da: f > T.mac && f < T.sog + 28}; };
export const sonne: LichtFilm = {zeichne, bilder: (f) => [...(f < T.land + 24 || f > T.zurueck - 4 ? GLEICH_BILDER : []), ...(f > T.auf - 4 && f < T.sog + 34 ? HAUS : []), ...bahnBilder(handy(f)), ...bahnBilder(mac(f))]};
export const Sonne: React.FC = () => <Buehne film={sonne} />;
