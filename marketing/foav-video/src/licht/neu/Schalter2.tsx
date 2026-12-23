import React from 'react';
import {EASE, LNEU} from '../../tokens/foav-motion-tokens';
import {Buehne, LichtFilm, type Bilder} from '../Buehne';
import type {Ctx} from '../motor';
import {deck, farbmix, feder, fenster, fuelle, haken, hops, kasten, klemme, kurve, lauf, misch, raus, rein, schnitt, steigt, walze, wort} from '../werkzeug';
import {APRIKOSE, BLAU, D, HELLBLAU, M, NACHT, TEAL, W, bahnBilder, druckpunkt, griff, marke, mitteilung, morgenduft, reihen, schatten, seitenBilder, seitenkarte, status, type Bahn, strasse} from './welt';

/** Website-Film: Der Rollladen fällt, die Website bleibt offen. Handy bucht, MacBook geht auf wie der Morgen, der Rollladen fährt wieder hoch. */
const T = LNEU.schalter;
const CAFE = 'photos/cafe-nachher.png';
const POST = [['Tisch für zwei', 'Morgen, 9:30', TEAL], ['Torte bestellt', 'Abholung Samstag', APRIKOSE], ['Neue Anfrage', 'Feier für zwölf', BLAU], ['Tisch für vier', 'Morgen, 10:00', TEAL], ['Neue Anfrage', 'Kaffee fürs Büro', BLAU]] as const;
const ZEITEN = ['8:00', '8:30', '9:00', '9:30', '10:00', '10:30', '11:00', '11:30'];

/** Lamellen eines Rollladens. unten = Unterkante, zug = wie weit der Panzer verschoben ist. */
const rollladen = (c: Ctx, unten: number, licht: number, wo?: number) => {
  if (unten <= -100) return; const h = 128; c.save(); c.beginPath(); c.rect(-60, -200, 1200, unten + 200); c.clip();
  for (let y = unten - 34; y > -h - 200; y -= h) {
    const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, '#0C111D'); g.addColorStop(0.05, farbmix('#4A556E', '#8FA6D6', licht)); g.addColorStop(0.2, farbmix('#2B3447', '#3E4F78', licht)); g.addColorStop(0.72, '#1C2333'); g.addColorStop(0.96, '#111725'); g.addColorStop(1, '#05070C'); c.fillStyle = g; c.fillRect(-60, y - h, 1200, h + 1);
    c.fillStyle = 'rgba(0,0,0,.55)'; for (let x = 34; x < 1080; x += 92) { kasten(c, x, y - 7, 34, 6, 3); c.fill(); }
  }
  const g = c.createLinearGradient(0, unten - 34, 0, unten); g.addColorStop(0, '#5B6680'); g.addColorStop(0.3, '#39435A'); g.addColorStop(1, '#10151F'); c.fillStyle = g; c.fillRect(-60, unten - 34, 1200, 34); c.restore();
  if (wo !== undefined) { const q = c.createLinearGradient(wo - 420, 0, wo + 420, 300); q.addColorStop(0, 'rgba(190,212,255,0)'); q.addColorStop(0.5, 'rgba(190,212,255,.20)'); q.addColorStop(1, 'rgba(190,212,255,0)'); c.fillStyle = q; c.fillRect(-60, -60, 1200, unten + 60); }
  const s = c.createLinearGradient(0, unten, 0, unten + 90); s.addColorStop(0, 'rgba(0,0,0,.5)'); s.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = s; c.fillRect(-60, unten, 1200, 90);
};
const wann = (c: Ctx, f: number) => {
  c.fillStyle = '#F6F1E7'; c.fillRect(0, 0, 1000, 2170); status(c, D, '22:47'); wort(c, 'Wann?', 72, 330, 190, D, {aus: 'left', w: 400, spur: -0.03, fam: 'Instrument Serif'});
  const l0 = 7 - 4 * lauf(f, T.dreh[0], T.dreh[1], EASE.out); const wahl = lauf(f, T.dreh[1] - 6, T.dreh[1] + 6);
  c.fillStyle = farbmix('#E7DECD', TEAL, wahl); kasten(c, 500, 1060, 856, 250, 80); c.fill();
  c.save(); c.beginPath(); c.rect(0, 470, 1000, 1180); c.clip(); ZEITEN.forEach((z, i) => { const l = i - l0; const na = Math.abs(l); if (na > 3) return; c.save(); c.globalAlpha = klemme(1 - na * 0.34); c.translate(500, 1060 + l * 226); c.scale(1 - 0.12 * na, 1 - 0.12 * na); wort(c, z, 0, 0, 150, farbmix(D, W, wahl * klemme(1 - na * 2))); c.restore(); }); c.restore();
  const d = 1 - 0.05 * fenster(f, T.ok - 8, T.ok, 8, 10); c.save(); c.translate(500, 1910); c.scale(d, d); c.fillStyle = D; kasten(c, 0, 0, 856, 176, 88); c.fill(); wort(c, 'Reservieren', 0, 0, 64, W); c.restore(); griff(c, D);
};
const fertig = (c: Ctx, f: number) => {
  c.fillStyle = TEAL; c.fillRect(0, 0, 1000, 2170); status(c, W, '22:47'); const p = feder(f - T.ok - 8, 14, 0.6); c.fillStyle = W; c.beginPath(); c.arc(500, 850, 190 * p, 0, 7); c.fill(); haken(c, 500, 850, 250, TEAL, lauf(f, T.ok + 14, T.ok + 32, EASE.out), 0.13);
  wort(c, 'Reserviert.', 500, 1210 + (1 - p) * 80, 150, deck(W, p)); wort(c, 'Morgen, 9:30', 500, 1350 + (1 - p) * 120, 70, deck(W, 0.8 * p), {w: 450, spur: -0.02}); griff(c, W);
};
const kalender = (c: Ctx, f: number, w: number, h: number) => {
  c.fillStyle = '#FBFBFC'; c.fillRect(0, 0, w, h); c.fillStyle = '#F0F1F4'; c.fillRect(0, 0, 330, h); wort(c, 'Morgenduft', 54, 96, 54, D, {aus: 'left', w: 400, spur: -0.02, fam: 'Instrument Serif'});
  ['Heute', 'Woche', 'Gäste', 'Karte'].forEach((t, i) => { if (!i) { c.fillStyle = W; kasten(c, 165, 220, 270, 74, 22); c.fill(); } wort(c, t, 60, 220 + i * 84, 34, deck(D, i ? 0.5 : 1), {aus: 'left'}); });
  wort(c, 'Heute', 384, 104, 84, D, {aus: 'left', w: 700}); wort(c, 'Alles über Nacht gekommen', 1546, 108, 32, deck(D, 0.5), {aus: 'right', w: 500, spur: -0.02});
  ['9:00', '10:00', '11:00', '12:00'].forEach((t, i) => { const y = 226 + i * 200; wort(c, t, 384, y, 28, deck(D, 0.45), {aus: 'left', w: 500, spur: -0.01}); c.fillStyle = deck(D, 0.08); c.fillRect(480, y, w - 534, 2); });
  ([[0, 0.5, 1, 'Tisch für zwei', TEAL], [1, 1, 1.4, 'Tisch für vier', BLAU], [2, 0, 0.9, 'Kaffee fürs Büro', APRIKOSE], [0, 2, 1.2, 'Feier für zwölf', HELLBLAU], [2, 1.7, 1.2, 'Tisch für zwei', TEAL], [1, 2.9, 0.8, 'Torte, Abholung', APRIKOSE]] as const).forEach(([s, z, d, t, k], i) => { const p = feder(f - T.auf[1] - 8 - i * 7, 17, 0.68); if (p <= 0) return; const [bw, bh] = [334, 200 * d - 14]; const [x, y] = [492 + s * 352 + bw / 2, 226 + z * 200 + 8 + bh / 2]; c.save(); c.globalAlpha = klemme(p * 1.4); c.translate(x, y - (1 - p) * 170); c.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p); c.fillStyle = k; kasten(c, 0, 0, bw, bh, 24); c.fill(); wort(c, t, -bw / 2 + 26, -bh / 2 + 46, 34, k === TEAL || k === BLAU ? W : D, {aus: 'left'}); c.restore(); });
};

const handy = (f: number): Bahn => {
  const p = kurve(f, [[T.handy, 0], [T.handy + 60, 0.42], [T.reihen - 14, 0.6], [T.reihen + 6, 0.5], [T.tipp, 0.62], [T.ok, 0.36], [T.post[0], 0.46], [T.sog, 0.56]]);
  const y = kurve(f, [[T.handy, 2900], [T.handy + 44, 1600], [T.reihen - 8, 1560], [T.reihen + 26, 1010], [T.ok + 14, 1000], [T.post[0] + 8, 1720], [T.sog, 1740], [T.sog + 26, 3100]]);
  const h = kurve(f, [[T.handy, 1500], [T.reihen - 8, 1640], [T.reihen + 30, 1560], [T.ok + 14, 1700], [T.post[0] + 8, 1620], [T.sog, 1600]]);
  return {reihe: 'handy-dreh', p, x: M + 40 * Math.sin((f - T.handy) / 40) * lauf(f, T.reihen, T.reihen + 40) * (1 - lauf(f, T.ok, T.post[0])), y, h, dreh: 0.05 * Math.sin((f - T.handy) / 36), da: f > T.handy - 2 && f < T.sog + 28};
};
const laptop = (f: number): Bahn => {
  const v = lauf(f, T.voll[0], T.voll[1]); const s = 11 ** v; const h = 1040 * (1 + 0.07 * lauf(f, T.auf[0], T.voll[0], (q) => q));
  const [bx, by] = [M - 127, 1062]; // Punkt, in den die Kamera fährt: erste Buchung
  const y = misch(2300, 1200, feder(f - T.laptop, 11, 0.85));
  return {reihe: 'laptop-auf', p: lauf(f, T.auf[0], T.auf[1], EASE.inOut), x: misch(bx, M, v) + (M - 26 - bx) * s, y: misch(by, 960, v) + (y - by) * s, h: h * s, da: f > T.laptop - 2 && f < T.voll[1] + 2};
};
/** Farbfläche schiebt sich von einer Seite über das ganze Bild. */
const flut = (c: Ctx, f: number, at: number, farbe: string, von: 0 | 1 | 2 | 3, d = 16) => { const p = lauf(f, at, at + d); if (p <= 0) return; c.fillStyle = farbe; if (von === 0) c.fillRect(-60, 1980 - 2040 * p, 1200, 2100); if (von === 1) c.fillRect(-60, -60, 1200, 2040 * p); if (von === 2) c.fillRect(-60, -60, 1200 * p, 2100); if (von === 3) c.fillRect(1140 - 1200 * p, -60, 1200, 2100); };

const zeichne: LichtFilm['zeichne'] = (m, f, bild) => {
  const fahr = f < 400 ? lauf(f, T.zu[0], T.zu[1], EASE.in) : f < T.hoch[0] ? lauf(f, T.runter[0], T.runter[1], EASE.in) : 1 - lauf(f, T.hoch[0], T.hoch[1], EASE.inOut);
  const stoss = 9 * Math.exp(-Math.max(0, f - T.zu[1]) / 5) * Math.sin((f - T.zu[1]) * 1.1) * (f > T.zu[1] && f < T.zu[1] + 40 ? 1 : 0);
  const unten = misch(-60, 2010, fahr) + stoss; const cafe = f < T.zu[1] + 2 || f > T.hoch[0] - 2;
  m.stil({gluehen: 0.5, vignette: f > T.reihen + 14 && f < T.sog ? 0.02 : 0.12, korn: 1.5});
  const wd = f >= T.wand - 6 && f < T.runter[1] + 2;
  if (wd) m.kamera({kippX: -0.42 + 0.1 * lauf(f, T.wand, T.nie[1]), kippY: misch(0.3, -0.22, lauf(f, T.wand, T.nie[1])), s: misch(1.5, 1.02, lauf(f, T.wand - 6, T.wand + 40, EASE.out))});
  m.grund(NACHT);

  // Café im Tageslicht
  if (cafe) m.malen((c) => { fuelle(c, bild(CAFE), M, 960, 1080, 1920, {z: 1.05 + 0.05 * (f < 400 ? lauf(f, -40, 90, EASE.inOut) : lauf(f, T.frames - 130, T.frames + 90, EASE.inOut) * 0 + lauf(0, -40, 90, EASE.inOut) + 0.6 * (1 - lauf(f, T.hoch[0], T.frames - 2, EASE.out)))}); const g = c.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, deck('#1A120C', 0.62)); g.addColorStop(0.55, deck('#1A120C', 0.34)); g.addColorStop(1, deck('#1A120C', 0)); c.fillStyle = g; c.fillRect(-60, -60, 1200, 2100); });
  // Rollladen, vom Handy angeleuchtet
  if ((f < T.reihen + 20 || f > T.runter[0]) && !wd) m.malen((c) => rollladen(c, unten, 0.55 * lauf(f, T.handy + 10, T.handy + 60) * (f < 400 ? 1 : 0), misch(-500, 1700, lauf(f, T.zu[1] - 6, T.nicht[0] + 50))));
  if (f > T.handy && f < T.reihen + 16) m.scheine([{x: M, y: 1400, r: 760, farbe: '#7FA0E8', a: 0.2 * lauf(f, T.handy + 10, T.handy + 60)}]);

  // Farbräume
  if (f > T.reihen - 2 && f < T.laptop + 40) m.malen((c) => {
    const r = lauf(f, T.reihen, T.reihen + 26) * 1300; c.fillStyle = TEAL; c.beginPath(); c.arc(M, 1180, r, 0, 7); c.fill();
    flut(c, f, T.wann, BLAU, 0); flut(c, f, T.ok + 2, '#F3F1EA', 2); flut(c, f, T.kopf[1] - 6, HELLBLAU, 1); flut(c, f, T.kopf[2] - 6, APRIKOSE, 3); flut(c, f, T.sog, NACHT, 1, 22);
  });
  if (f > T.reihen && f < T.post[0] + 6) m.malen((c) => {
    const an = (i: number) => rein(f, T.reihen + 6 + Math.abs(i - 3.5) * 3, 20); const farbe = f > T.ok + 10 ? deck(D, 0.94) : W;
    reihen(c, f < T.wann + 8 ? 'OFFEN' : f < T.ok + 8 ? '22:47' : 'FREI', farbe, {y: 960, size: 330, n: 8, lauf: (f - T.reihen) * 7 + 500 * lauf(f, T.tipp, T.wann + 24), an, dicht: (i) => (i % 2 ? 0.3 : 0.95)});
  }, {alpha: 1 - raus(f, T.post[0] - 12, 14)});

  // Sätze
  m.malen((c) => {
    if (f < 220) { hops(c, f + 60, ['Dein Laden'], {at: 0, out: T.nicht[0] - 10 + 60, size: 168, y: 410, farbe: W}); walze(c, f + 60, [[0, 'hat offen.'], [T.zu[1] + 56, 'hat zu.']], {out: T.nicht[0] - 8 + 60, size: 200, y: 590, farbe: W, max: 830}); steigt(c, f, ['Deine Website', 'nicht.'], {at: T.nicht[0], out: T.nicht[1] - 14, size: 150, y: 400, farbe: W}); }
    if (f > T.hoch[0]) { hops(c, f, ['Dein Laden'], {at: T.hoch[0] + 22, size: 168, y: 410, farbe: W}, 4); walze(c, f, [[T.hoch[0] + 32, 'hat offen.']], {size: 200, y: 590, farbe: W, max: 830}); }
    if (f > T.kopf[0] - 2 && f < T.sog + 40) walze(c, f, [[T.kopf[0], 'Gebucht.'], [T.kopf[1], 'Bestellt.'], [T.kopf[2], 'Gefragt.']], {out: T.sog - 2, size: 210, y: 400, farbe: D});
  });

  // Handy
  const h = handy(f);
  if (h.da) {
    schatten(m, h, {a: f < T.reihen ? 0.5 : 0.32, dx: 60 * (0.5 - h.p) * 4, dy: 110, weich: 70});
    m.geraet({...h, bild, licht: f < T.reihen ? 0.8 : 1.05, spiegel: 0.4, schirm: (c) => {
      const a = lauf(f, T.wann - 2, T.wann + 18); const b = lauf(f, T.ok, T.ok + 16);
      if (a < 1) { c.save(); c.translate(-300 * a, 0); morgenduft(c, f, bild, {an: rein(f, T.handy + 24, 40), tipp: fenster(f, T.tipp - 8, T.tipp, 8, 8), zeit: '22:47'}); c.fillStyle = deck(D, 0.5 * a); c.fillRect(0, 0, 1400, 2170); c.restore(); druckpunkt(c, 560, 1910, f, T.tipp, W, 86); }
      if (a > 0) { c.save(); c.translate(1000 * (1 - a), 0); wann(c, f); c.restore(); druckpunkt(c, 540, 1910, f, T.ok - 2, W, 86); }
      if (b > 0) { c.save(); c.beginPath(); c.arc(500, 1910, 2400 * b, 0, 7); c.clip(); fertig(c, f); c.restore(); }
    }});
  }
  // Mitteilungen steigen aus dem Handy
  if (f > T.post[0] && f < T.sog + 30) m.malen((c) => POST.forEach(([t, u, k], i) => { const p = feder(f - T.post[i], 15, 0.7); if (p <= 0) return; const s = lauf(f, T.sog - 4 + (4 - i) * 2, T.sog + 18 + (4 - i) * 2, EASE.in); const hoch = T.post.slice(i + 1).reduce((a, at) => a + feder(f - at, 15, 0.75), 0); const tief = hoch > 2.4 ? klemme(1 - (hoch - 2.4) / 0.6) : 1; mitteilung(c, M, misch(1500, 990 - hoch * 192, p) + 1500 * s, 830, t, u, k, p * tief); }));

  // MacBook geht auf, das Licht kommt aus dem Bildschirm
  const l = laptop(f); const hell = lauf(f, T.auf[0] + 8, T.auf[1] + 20);
  if (l.da) {
    m.raum([farbmix(NACHT, '#A9C6F2', hell), farbmix(NACHT, '#FBE3D0', hell), farbmix('#05070E', '#F4A877', hell)], [{x: M, y: 1050, r: 200 + 900 * hell, farbe: '#FFF4E8', a: 0.9 * hell}, {x: 1000, y: 1500, r: 700, farbe: APRIKOSE, a: 0.5 * hell}, {x: 60, y: 420, r: 700, farbe: HELLBLAU, a: 0.5 * hell}]);
    if (f < T.voll[0] + 12) { m.malen((c) => { c.filter = 'blur(34px)'; c.globalAlpha = 0.5; c.fillStyle = '#0A0C18'; c.beginPath(); c.ellipse(M, l.y + l.h * 0.265, 470, 46, 0, 0, 7); c.fill(); }); }
    m.geraet({...l, bild, spiegel: misch(0.9, 0.12, hell), licht: misch(0.55, 1.15, hell), hell: 0.98, schirm: (c, w, hh) => { c.save(); kalender(c, f, w, hh); const g = 1 - lauf(f, T.auf[1] - 22, T.auf[1] + 8); c.fillStyle = deck('#FFE9D6', g); c.fillRect(0, 0, w, hh); c.restore(); }});
    m.malen((c) => { schnitt(c, f, ['Guten Morgen.'], {at: T.morgen[0], out: T.morgen[1] - 18, size: 150, y: 420, farbe: D, max: 830}); }, {fest: true});
  }
  // Wand aus Websites
  if (wd) {
    const auf = lauf(f, T.wand - 6, T.wand + 20); m.grund(farbmix(TEAL, '#0D1220', auf));
    m.malen((c) => { for (let s = 0; s < 4; s++) { const x = M + (s - 1.5) * 372; const v = (s % 2 ? -1 : 1) * (kurve(f, [[T.wand - 6, 0], [T.wand + 60, 900], [T.runter[1], 1500]])); for (let r = -3; r < 4; r++) { const y = 960 + r * 790 + ((v % 790) + 790) % 790 - 400; if (y < -900 || y > 2800) continue; const nr = ((((s * 7) % 6) * 2 + (s % 2 ? 3 : 0) + r - Math.floor(v / 790)) % 6 + 6) % 6; seitenkarte(c, nr, f, bild, x, y, 346, {r: 40, a: rein(f, T.wand - 4 + s * 3, 16)}); } } c.fillStyle = deck('#0A0E1A', 0.74 * lauf(f, T.nie[0] - 10, T.nie[0] + 16)); c.fillRect(-900, -900, 2900, 3800); });
  }
};
/** Text über der Wand und der Schluss liegen nicht in der gekippten Kamera: eigene Ebene mit Gegenkippung wäre unscharf, deshalb zweiter Film darüber. */
const oben: LichtFilm['zeichne'] = (m, f) => {
  const fahr = f < T.hoch[0] ? lauf(f, T.runter[0], T.runter[1], EASE.in) : 1 - lauf(f, T.hoch[0], T.hoch[1], EASE.inOut); const unten = misch(-60, 2010, fahr);
  if (f > T.nie[0] - 2 && f < T.hoch[1] + 4) m.malen((c) => {
    if (f < T.runter[1] + 2) schnitt(c, f, ['Deine Website', 'schläft nie.'], {at: T.nie[0], out: 1e5, size: 160, y: 800, farbe: W, max: 850});
    if (f < T.hoch[0]) rollladen(c, unten, 0.25, misch(-500, 1700, lauf(f, T.marke, T.hoch[0] + 6)));
    c.save(); c.translate(0, f < T.hoch[0] ? 0 : unten - 2010); marke(c, f, T.marke, 1e6, W); c.restore();
  });
};
export const schalter2: LichtFilm = {zeichne, oben, bilder: (f) => [...(f < T.zu[1] + 4 || f > T.hoch[0] - 4 ? [CAFE] : []), ...(f > T.handy - 4 && f < T.wann + 22 ? [strasse(f / 3)] : []), ...(f > T.wand - 8 && f < T.runter[1] + 4 ? seitenBilder(f) : []), ...bahnBilder(handy(f)), ...bahnBilder(laptop(f))]};
export const Schalter2: React.FC = () => <Buehne film={schalter2} />;
export type {Bilder};
