import React from 'react';
import {EASE, LSCHALTER as T} from '../tokens/foav-motion-tokens';
import {Buehne, LichtFilm} from './Buehne';
import type {Ctx, Form, Motor} from './motor';
import {breite, deck, farbmix, fenster, feder, fuelle, haken, hops, kasten, klemme, lauf, misch, passend, raus, rein, schaerfe, schein, walze, wort, zug} from './werkzeug';

/** Website-Film: Der Laden macht zu, die Website nicht. Ein Glaskörper trägt alles: Schalter, Mond, Suchleiste, Website, Uhrzeit, Buchung, Sonne, Satzpunkt, O. */
const M = 540;
const D = '#0B0D12';
const W = '#FFFFFF';
const GRUEN = '#1FC47A';
const BLAU = '#3F7BFF';
const POST = [['Tisch für zwei', 'Morgen, 9:30'], ['Torte bestellt', 'Abholung Samstag'], ['Neue Anfrage', 'Feier für zwölf'], ['Tisch für vier', 'Morgen, 10:00'], ['Neue Anfrage', 'Kaffee fürs Büro'], ['Tisch für zwei', 'Morgen, 11:15']] as const;
const IKON = [GRUEN, '#F29A66', BLAU, GRUEN, BLAU, GRUEN];
const ZEITEN = ['8:00', '8:15', '8:30', '8:45', '9:00', '9:15', '9:30', '9:45', '10:00'];
const FRAGE = 'Frühstück morgen?';
const NIE = ['Deine Website', 'schläft nie'] as const;
const PH = 156;

const nachtAnteil = (f: number) => lauf(f, T.nacht[0], T.nacht[1]) * (1 - lauf(f, T.sonne - 6, T.sonne + 64));
const raum = (m: Motor, f: number, n: number) => {
  const tag = f > T.sonne - 10 ? lauf(f, T.sonne - 6, T.sonne + 60) : 1;
  const warm = f > T.sonne - 10 ? 1 - lauf(f, T.sonne + 40, T.sonne + 110) : 0;
  m.raum([farbmix(farbmix('#F4F5F7', '#8FB4F2', warm), '#060914', n), farbmix(farbmix('#E9EBEF', '#FFD9BD', warm), '#0A1128', n), farbmix(farbmix('#D3D7DF', '#FFB182', warm), '#04060D', n)], [
    {x: 240 + 120 * Math.sin(f / 70), y: 560 + 70 * Math.cos(f / 55), r: 900, farbe: '#1C4FD8', a: 0.6 * n},
    {x: 900 + 90 * Math.cos(f / 62), y: 1230 + 90 * Math.sin(f / 80), r: 820, farbe: '#0E8F86', a: 0.46 * n},
    {x: 560, y: 1900, r: 900, farbe: '#2A2F9E', a: 0.38 * n},
  ]);
  // Tageslicht fällt schräg durch ein Fenster
  const licht = tag * (1 - n) * (1 - warm);
  if (licht > 0.01) m.malen((c) => { c.filter = 'blur(46px)'; c.globalAlpha = 0.85 * licht; c.fillStyle = W; c.translate(M + 60 * Math.sin(f / 90) * (1 - lauf(f, T.zurueck - 10, T.frames - 4)), 700); c.rotate(-0.42); for (let i = 0; i < 4; i++) c.fillRect(-900 + i * 420, -1500, 260, 3000); });
};
/** Glühende Füllung: weiche Farbwolken wandern im Körper. */
const glut = (c: Ctx, x: number, y: number, b: number, f: number, a: number) => {
  c.globalAlpha = a; const g = c.createLinearGradient(0, y - b / 2, 0, y + b / 2); g.addColorStop(0, '#FFB27A'); g.addColorStop(0.55, '#FF7A3D'); g.addColorStop(1, '#F2542D'); c.fillStyle = g; c.fillRect(x - b, y - b, 2 * b, 2 * b);
  schein(c, x + Math.cos(f / 23) * b * 0.24, y - b * 0.2 + Math.sin(f / 19) * b * 0.12, b * 0.52, '#FFE3CC', 0.95); schein(c, x - Math.sin(f / 27) * b * 0.3, y + b * 0.3, b * 0.45, '#E8386B', 0.6); schein(c, x + Math.sin(f / 21) * b * 0.36, y + b * 0.16, b * 0.34, '#FFA060', 0.8);
};

export const zeichneSchalter: LichtFilm['zeichne'] = (m, f, bild) => {
  const n = nachtAnteil(f);
  const satzG = passend(NIE, 140, 790);
  const fg = 226; const [bf, ba, bv] = ['F', 'A', 'V'].map((k) => breite(k, fg, 600, 0)); const o = fg * 0.8; const eng = fg * 0.06;
  const oX = M - (bf + o + ba + bv + eng * 2) / 2 + bf + eng + o / 2;
  const TY = 1010; const [SB, SH] = [600, 288];
  // Kamera: atmet, taucht in Knopf und Karte, kippt
  const taucht = fenster(f, T.los - 4, T.mond[1] - 4, 26, 24);
  const ruhig = 1 - lauf(f, T.zurueck - 10, T.frames - 4); // Schwünge laufen vor der Schleife aus
  m.kamera({eng: false, x: M + 7 * ruhig * Math.sin(f / 47), y: 960 - 60 * taucht, s: 1.02 + 0.012 * ruhig * Math.sin(f / 60) + 0.16 * taucht + 0.05 * lauf(f, 2, T.um, EASE.inOut) * (1 - lauf(f, T.los, T.los + 30)) + 0.06 * lauf(f, T.seite + 10, T.tipp) * (1 - lauf(f, T.rad, T.rad + 24)) + 0.07 * lauf(f, T.marke + 10, T.zurueck) * (1 - lauf(f, T.zurueck, T.zurueck + 30)),
    kippX: 0.05 * ruhig * Math.sin(f / 52) + 0.16 * fenster(f, T.leiste, T.senden, 40, 20) - 0.1 * fenster(f, T.stapel[0], T.sammeln, 40, 26), kippY: 0.06 * ruhig * Math.sin(f / 41) + 0.17 * Math.sin((f - T.seite) / 26) * fenster(f, T.seite, T.rad, 24, 20)});
  m.stil({licht: -1.95 + 0.5 * ruhig * Math.sin(f / 70), himmel: farbmix('#EEF2F8', '#5F7FC8', n), boden: farbmix('#8D93A0', '#0A1022', n), gluehen: misch(0.35, 1.05, n), vignette: misch(0.06, 0.3, n)});
  raum(m, f, n);

  const hell = farbmix(D, W, klemme((n - 0.42) * 7));
  const ende = f > T.zurueck - 20;
  // Kopfzeile am Anfang und im Schluss
  if (f < 130 || ende) m.malen((c) => {
    if (!ende) { hops(c, f + 60, ['Dein Laden hat'], {at: 0, out: T.los + 60, size: 104, y: 480, farbe: hell}); walze(c, f + 60, [[0, 'offen.'], [T.um + 62, 'zu.']], {out: T.los + 66, size: 250, y: 672, farbe: hell}); }
    else { hops(c, f, ['Dein Laden hat'], {at: T.schiene - 4, size: 104, y: 480, farbe: hell}, 4); walze(c, f, [[T.schiene + 10, 'offen.']], {size: 250, y: 672, farbe: hell}); }
  });

  // Schiene des Schalters
  const auf = f > T.zurueck ? feder(f - T.schiene, 15, 0.66) : 1; const weg = f < 400 ? raus(f, T.los, 18) : 0;
  if (f < T.los + 20 || f > T.schiene) {
    const an = f < 400 ? 1 - lauf(f, T.um + 2, T.um + 20) : 1;
    m.glas({formen: [{x: M, y: TY, w: SB * auf, h: SH * auf}], farbe: farbmix(farbmix('#C3C8D2', '#2A3146', n), GRUEN, an), deckt: 1, mulde: 1, rand: 30, hoch: 30, schatten: 0.5, glanz: 0.7, alpha: 1 - weg});
  }

  // ── Der Körper ──
  const kn = SH - 30;
  const x = zug(f, [[0, M + 116], [T.um, M - 116], [T.los, M], [T.punkt, M + breite(NIE[1], satzG) / 2 + satzG * 0.17], [T.marke, oX], [T.zurueck, M + 116]], 15, 0.72);
  const py = (i: number) => 1150 - T.stapel.slice(i).reduce((a, at) => a + 180 * feder(f - at, 17, 0.7), 0);
  const y = f >= T.stapel[0] && f < T.sammeln ? py(0) : zug(f, [[0, TY], [T.los, 700], [T.faellt, 1000], [T.seite, 910], [T.rad, 860], [T.ok, 1150], [T.sammeln, 960], [T.sonne, 730], [T.landen - 20, 880 + satzG * 1.04 + satzG * 0.28], [T.marke, 900], [T.zurueck, TY]], 14, 0.72);
  const druck = fenster(f, T.druck, T.um + 26, 10, 22);
  const b = zug(f, [[0, 338], [T.los, 330], [T.faellt, 150], [T.leiste, 850], [T.seite, 740], [T.rad, 640], [T.ok, 620], [T.stapel[0], 850], [T.sammeln, 196], [T.sonne, 420], [T.punkt, satzG * 0.2], [T.marke, o], [T.zurueck, 338]], 16, 0.68) + 74 * druck;
  const h = zug(f, [[0, kn], [T.los, 330], [T.faellt, 150], [T.leiste, 178], [T.seite, 1120], [T.rad, 620], [T.ok, 178], [T.stapel[0], PH], [T.sammeln, 196], [T.sonne, 420], [T.punkt, satzG * 0.2], [T.marke, o], [T.zurueck, kn]], 13, 0.66) + 44 * druck;
  const r = zug(f, [[0, 200], [T.leiste, 90], [T.seite, 84], [T.rad, 90], [T.ok, 100], [T.sammeln, 240]], 16, 0.95);
  const porz = (f < 200 ? 1 - lauf(f, T.druck, T.druck + 12) * (1 - lauf(f, T.um + 24, T.um + 44)) : 0) * (f < T.los + 30 ? 1 : 0) + lauf(f, T.zurueck + 4, T.zurueck + 26);
  const mond = lauf(f, T.mond[0], T.mond[1] - 8) * (1 - lauf(f, T.faellt, T.leiste + 6));
  const sonne = lauf(f, T.sammeln + 14, T.sonne + 6) * (1 - lauf(f, T.zurueck - 4, T.zurueck + 14));
  const seite = f >= T.seite - 2 && f < T.ok + 12;
  const foto = lauf(f, T.seite, T.seite + 12) * (1 - lauf(f, T.ok, T.ok + 10));
  const gebucht = lauf(f, T.ok - 2, T.ok + 6) * (1 - lauf(f, T.stapel[0], T.stapel[0] + 10));
  const nr = 1 + (Math.floor(f / 4) % 36);
  const ring = f > T.marke ? misch(o / 2, o * 0.12, feder(f - T.marke - 8, 14, 0.7)) + (o / 2) * 0.99 * lauf(f, T.zurueck - 6, T.zurueck + 8) : 0;
  const blinzel = 1 - 0.88 * (rein(f, T.marke + 70, 5) - rein(f, T.marke + 76, 9));

  if (mond > 0.01) m.scheine([{x, y, r: 560, farbe: '#6F95FF', a: 0.26 * mond}]);
  if (sonne > 0.01 && f < T.punkt + 40) m.scheine([{x, y, r: 360 + b, farbe: '#FF9A5E', a: 0.6 * sonne * (1 - lauf(f, T.punkt, T.punkt + 30))}]);

  // weitere Buchungen: Glas über Farblicht
  if (f > T.stapel[0] && f < T.sonne + 2) {
    const e = feder(f - T.sammeln, 13, 0.95);
    const formen: Form[] = []; const texte: (() => void)[] = [];
    [0, 1, 2, 3, 4, 5].forEach((i) => {
      const at = i ? T.stapel[i - 1] : T.stapel[0]; if (f < at || f > T.sammeln + 40) return;
      const p = i ? feder(f - at, 17, 0.62) : 1; if (p < 0.05) return; const w = (i ? Math.max(8, 850 * p) : b) * (1 - e) + 120 * e; const hh = (i ? Math.max(8, PH * Math.min(1, p * 1.6)) : h) * (1 - e) + 120 * e;
      const yy = (py(i) + (1 - p) * 360) * (1 - e) + (960 + 26 * Math.sin(i * 2 + f / 6)) * e; const xx = M + 60 * Math.sin(i * 2.1) * e * (1 - e) * 4;
      formen.push({x: xx, y: yy, w, h: hh, r: 58});
      const a = klemme((f - at - 3) / 9) * (1 - lauf(f, T.sammeln - 4, T.sammeln + 8));
      texte.push(() => { if (a > 0) m.malen((c) => { wort(c, POST[i][0], xx - 262, yy - 27, 53, W, {aus: 'left'}); wort(c, POST[i][1], xx - 262, yy + 33, 38, deck(W, 0.62), {aus: 'left', w: 450, spur: -0.02}); }, {alpha: a}); if (a > 0.02) { m.glas({formen: [{x: xx - 344, y: yy, w: 96 * p, h: 96 * p, r: 34}], farbe: IKON[i], deckt: 0.92, rand: 22, hoch: 14, schatten: 0.35, alpha: a}); m.malen((c) => haken(c, xx - 344, yy, 78, W, lauf(f, at + 8, at + 26, EASE.out)), {alpha: a}); } });
    });
    if (formen.length) { m.glas({formen, fluss: 10 + 130 * klemme(e * 2) * (1 - lauf(f, T.sammeln + 8, T.sonne - 6)), rand: 34, dicke: 110, matt: 16, saum: 0.35, deckt: 0.12, farbe: farbmix(W, '#FF9A55', lauf(f, T.sammeln + 8, T.sonne)), strahlt: 1.4 * lauf(f, T.sammeln + 14, T.sonne), hoch: 44, schatten: 0.4, alpha: 1}); if (gebucht > 0) m.glas({formen: [formen[0]], rand: 34, farbe: GRUEN, deckt: 0.8, hoch: 2, schatten: 0, alpha: gebucht}); texte.forEach((t) => t()); }
  }
  if (f < T.stapel[0] || f > T.sonne - 12) {
    const dunkel = lauf(f, T.rad, T.rad + 20);
    m.glas({
      formen: [{x, y: y - (f > T.landen ? 42 * Math.max(0, Math.sin(((f - T.landen - 14) / 18) * Math.PI)) * (f > T.landen + 14 && f < T.landen + 32 ? 1 : 0) : 0), w: b, h: h * (f > T.marke && f < T.zurueck ? blinzel : 1), r}],
      alpha: f > T.sammeln && f < T.sonne + 4 ? lauf(f, T.sonne - 12, T.sonne) : 1,
      ring, rand: ring ? 30 : seite ? 40 : f < T.los + 10 || f > T.zurueck ? 86 : 48, dicke: seite ? 70 : 120, saum: 0.45,
      matt: f > T.leiste - 4 && f < T.seite ? 10 : 0,
      farbe: sonne > 0 ? '#FF8A3C' : gebucht > 0 ? GRUEN : W, deckt: Math.max(porz, sonne * 0.04, gebucht * 0.8, f > T.leiste && f < T.seite ? 0.1 : 0.03),
      strahlt: sonne * (0.1 - 0.1 * lauf(f, T.punkt, T.punkt + 20)), kugel: mond, kugelwinkel: misch(0.1, 0.98, lauf(f, T.mond[0], T.schlaf[1])), narben: 0.5,
      hoch: ring ? 26 : sonne > 0.5 && f < T.punkt ? 1 : 46, schatten: (mond > 0.5 ? 0 : 0.36) * (sonne > 0.5 && f < T.marke ? 0 : 1),
      kante: '#8DB4FF', kantenlicht: 5 * fenster(f, T.leiste + 6, T.senden, 20, 14), kantenwinkel: f / 11, kantenlaenge: 0.34,
      durch: foto > 0.02 ? (c) => { c.fillStyle = '#0B1330'; c.fillRect(-300, -300, 1680, 2520); c.globalAlpha = foto; fuelle(c, bild(`screens/morgenduft/platz-${String(nr).padStart(2, '0')}.jpg`), x, y, b + 60, h + 60, {oy: 0.7, z: 1.22 - 0.16 * rein(f, T.seite, 90)}); const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, deck(D, 0.62)); g.addColorStop(0.5, deck(D, 0.05 + 0.6 * dunkel)); g.addColorStop(1, deck(D, 0.4 + 0.2 * dunkel)); c.fillStyle = g; c.fillRect(x - b, y - h, 2 * b, 2 * h); } : sonne > 0.02 ? (c) => glut(c, x, y, b, f, sonne) : undefined,
    });
  }

  // Suchleiste
  const imFeld = fenster(f, T.leiste + 6, T.senden, 14, 8);
  if (imFeld > 0) {
    m.malen((c) => { const t = FRAGE.slice(0, Math.floor(klemme((f - T.tippen[0]) / (T.tippen[1] - T.tippen[0])) * (FRAGE.length + 0.99))); wort(c, t, x - b / 2 + 58, y, 62, W, {aus: 'left', w: 500, spur: -0.035}); c.fillStyle = '#9CC0FF'; c.fillRect(x - b / 2 + 66 + breite(t, 62, 500, -0.035), y - 34, 5, 68); }, {alpha: imFeld});
    const p = feder(f - T.tippen[0] - 6, 17, 0.6); const dr = 1 - 0.12 * fenster(f, T.senden - 6, T.senden, 6, 10);
    m.glas({formen: [{x: x + b / 2 - 89, y, w: 128 * p * dr, h: 128 * p * dr}], farbe: BLAU, deckt: 0.86, rand: 40, hoch: 14, schatten: 0.35, strahlt: 0.12, alpha: imFeld});
    m.malen((c) => { c.strokeStyle = W; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; const [ax, ay] = [x + b / 2 - 89, y]; c.beginPath(); c.moveTo(ax, ay + 26); c.lineTo(ax, ay - 26); c.moveTo(ax - 22, ay - 5); c.lineTo(ax, ay - 27); c.lineTo(ax + 22, ay - 5); c.stroke(); }, {alpha: imFeld * p});
  }

  // Website
  const an = fenster(f, T.seite + 8, T.rad, 18, 10);
  if (an > 0) {
    m.malen((c) => {
      const l = x - b / 2 + 56; const oben = y - h / 2; wort(c, 'Morgenduft', l, oben + 74, 50, W, {aus: 'left', w: 400, spur: -0.02, fam: 'Instrument Serif'}); wort(c, 'Karte', x + b / 2 - 56, oben + 76, 28, W, {aus: 'right', w: 500, spur: -0.01});
      ['Draußen Regen.', 'Drinnen Kuchen.'].forEach((z, i) => { const p = feder(f - T.seite - 12 - i * 6, 15, 0.72); c.globalAlpha = klemme(p * 1.3); wort(c, z, l, oben + 218 + i * 112 + (1 - p) * 90, 120, W, {aus: 'left', w: 400, spur: -0.035, fam: 'Instrument Serif'}); });
    }, {alpha: an});
    const p = feder(f - T.seite - 22, 16, 0.62); const dr = 1 - 0.06 * fenster(f, T.tipp - 8, T.tipp, 8, 12);
    m.glas({formen: [{x, y: y + h / 2 - 116 + (1 - p) * 120, w: (b - 96) * dr, h: 146 * dr}], matt: 12, rand: 38, dicke: 120, saum: 0.45, deckt: 0.16, hoch: 30, schatten: 0.4, alpha: an * klemme(p), kante: W, kantenlicht: 2.2 * fenster(f, T.tipp - 8, T.tipp + 2, 8, 14), kantenlaenge: 2});
    m.malen((c) => wort(c, 'Platz wählen', x, y + h / 2 - 116 + (1 - p) * 120, 52, W), {alpha: an * klemme(p)});
  }
  // Uhrzeit unter der Lupe
  const zeit = fenster(f, T.rad + 6, T.ok - 5, 14, 7);
  if (zeit > 0) {
    m.malen((c) => ZEITEN.forEach((z, i) => { const l = i - 6 * lauf(f, T.dreh[0], T.dreh[1], EASE.out); const na = 1 - Math.abs(l) / 2.6; if (na <= 0) return; c.save(); c.globalAlpha = na ** 1.5; c.translate(x, y + Math.sin(l * 0.55) * 300); c.scale(0.76 + 0.24 * na, (0.76 + 0.24 * na) * Math.cos(l * 0.5)); wort(c, z, 0, 0, 104, W); c.restore(); }), {alpha: zeit});
    const p = feder(f - T.rad - 10, 16, 0.62); const dr = 1 - 0.05 * fenster(f, T.ok - 12, T.ok - 4, 8, 8);
    m.glas({formen: [{x, y, w: (b + 60) * p * dr, h: 178 * p * dr}], lupe: 0.12, rand: 26, dicke: 46, saum: 0.6, deckt: 0.02, hoch: 40, schatten: 0.45, alpha: zeit, kante: GRUEN, kantenlicht: 4 * lauf(f, T.ok - 12, T.ok - 4), kantenlaenge: 2});
  }
  if (gebucht > 0) m.malen((c) => { haken(c, x - 178, y, 96, W, lauf(f, T.ok + 6, T.ok + 24, EASE.out)); wort(c, 'Reserviert', x + 44, y, 74, W); }, {alpha: gebucht * rein(f, T.ok + 6, 14)});

  // Sätze
  m.malen((c) => {
    schaerfe(c, f, ['Du schläfst.'], {at: T.schlaf[0], out: T.schlaf[1], size: 160, y: 1080, farbe: W});
    hops(c, f, ['Deine Website', 'nicht.'], {at: T.nicht[0], out: T.nicht[1], size: 150, y: 560, farbe: W});
    walze(c, f, [[T.ok + 4, 'Gebucht.'], [T.stapel[1], 'Bestellt.'], [T.stapel[2], 'Gefragt.']], {out: T.stapel[3] - 6, size: 180, y: 380, farbe: W});
    schaerfe(c, f, ['Guten Morgen.'], {at: T.morgen[0], out: T.morgen[1], size: 160, y: 1110, farbe: D});
    hops(c, f, NIE, {at: T.nie[0], out: T.nie[1], size: satzG, y: 880, farbe: D, max: 790}, 8);
    if (f > T.marke && f < T.zurueck + 30) (['F', 'A', 'V'] as const).forEach((k, i) => { const p = feder(f - T.marke - 8 - i * 4, 14, 0.7) - feder(f - T.zurueck + 6, 18, 1); const wo = [oX - o / 2 - eng - bf / 2, oX + o / 2 + eng + ba / 2, oX + o / 2 + eng + ba + bv / 2][i]; c.save(); c.globalAlpha = klemme(p * 1.5 - 0.3); c.translate(misch(oX, wo, p), 900); c.scale(0.4 + 0.6 * p, 0.4 + 0.6 * p); wort(c, k, 0, 0, fg, D, {spur: 0}); c.restore(); });
  });
  // Fingertipp
  ([[T.tipp, 1356], [T.ok - 6, 860]] as const).forEach(([at, ty]) => { const p = rein(f, at - 12, 12); const q = rein(f, at, 26); if (f > at - 12 && q < 1) m.malen((c) => { c.lineWidth = 5; c.strokeStyle = deck(W, 0.9 * p * (1 - q)); c.fillStyle = deck(W, 0.4 * p * (1 - q)); kasten(c, M + 80, ty, 120 * (1.4 - 0.5 * p + 0.9 * q), 120 * (1.4 - 0.5 * p + 0.9 * q), 200); c.fill(); c.stroke(); }); });
};
export const schalterFilm: LichtFilm = {zeichne: zeichneSchalter, bilder: (f) => (f > T.seite - 6 && f < T.ok + 14 ? [`screens/morgenduft/platz-${String(1 + (Math.floor(f / 4) % 36)).padStart(2, '0')}.jpg`] : [])};
export const Schalter: React.FC = () => <Buehne film={schalterFilm} />;
