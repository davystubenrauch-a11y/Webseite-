import React from 'react';
import {EASE, LSUCHE as T, SPIEL} from '../tokens/foav-motion-tokens';
import {Buehne, LichtFilm} from './Buehne';
import type {Ctx, Form, Motor} from './motor';
import {breite, deck, feder, fenster, fuelle, haken, kasten, klemme, kurve, lauf, misch, rein, steigt, wort, zug} from './werkzeug';

/** Website-Film: „Such dich mal.“ Alle Cafés sind da, nur deins nicht. Dann füllt sich die Lücke. */
const M = 540;
const W = '#FFFFFF';
const FRAGE = 'Café in der Nähe';
const RAUM = 'photos/cafe-nachher.png';
const NAMEN = ['Café Lindgrün', 'Kaffee Ida', 'Rösterei Elf', 'Café Zwölf', '', 'Kleine Pause', 'Café Himmelblau', 'Kaffee Elsa'] as const;
const raumclip = (f: number) => `screens/morgenduft/raum-${String(klemme(1 + Math.round((f - T.seite - 16) * 0.24), 1, 64)).padStart(2, '0')}.jpg`;
/** Vier Farben laufen um eine Form. */
const farblauf = (m: Motor, form: Form, staerke: number, winkel: number, dick = 2) => { if (staerke <= 0.01) return; SPIEL.forEach((k, i) => m.glas({formen: [form], ring: dick, rand: dick, deckt: 0, schatten: 0, glanz: 0, kante: k, kantenlicht: staerke, kantenwinkel: winkel + (i * Math.PI) / 2, kantenlaenge: 0.52})); };
/** Läuft in der Schleife ohne Sprung weiter. */
const kreis = (f: number) => (f * 24 * Math.PI) / T.frames;
/** Schrift wächst und schrumpft mit ihrem Knopf. */
const um = (c: Ctx, y: number, s: number) => { c.translate(M, y); c.scale(s, s); c.translate(-M, -y); };
const PITCH = 172; const RH = 146; const RW = 880;

export const zeichneSuche: LichtFilm['zeichne'] = (m, f, bild) => {
  const ruhig = 1 - lauf(f, T.los - 20, T.frames - 4);
  m.kamera({x: M + 6 * ruhig * Math.sin(f / 47), y: 960 + 6 * ruhig * Math.sin(f / 41), s: 1.02 + 0.03 * fenster(f, T.luecke, T.voll, 80, 30), kippX: 0.03 * ruhig * Math.sin(f / 45) + 0.16 * fenster(f, T.liste, T.luecke, 40, 40) + 0.06 * fenster(f, T.schau, T.marke, 40, 30), kippY: 0.05 * ruhig * Math.sin(f / 37) + 0.13 * Math.sin((f - T.seite) / 34) * fenster(f, T.seite, T.marke, 30, 24)});
  m.stil({licht: -2 + 0.5 * Math.sin(f / 53), himmel: '#D6E2F4', boden: '#1A222C', gluehen: 0.95, vignette: 0.2, korn: 1.8});
  const puls = fenster(f, T.senden, T.senden + 24, 8, 60) + fenster(f, T.voll - 6, T.voll + 24, 10, 60) + fenster(f, T.ok, T.ok + 20, 8, 60); const leer = fenster(f, T.luecke, T.licht, 40, 30); const g = (0.34 + 0.5 * puls) * (1 - 0.75 * leer);
  m.raum(['#0A0B0F', '#0C0E13', '#07080A'], [{x: 120 + 60 * ruhig * Math.sin(f / 70), y: 520, r: 700, farbe: '#123F63', a: g}, {x: 980, y: 900 + 80 * ruhig * Math.sin(f / 62), r: 720, farbe: '#0E5B58', a: g}, {x: 300, y: 1640, r: 760, farbe: '#24458C', a: g}, {x: 900, y: 1720 - 60 * ruhig * Math.sin(f / 66), r: 560, farbe: '#8A4428', a: g * 0.9}]);
  if (puls > 0) farblauf(m, {x: M, y: 960, w: 1062, h: 1896, r: 120}, 2.4 * puls, f / 26, 3);

  // ── Worte ──
  m.malen((c) => {
    steigt(c, f + 60, ['Such dich', 'mal.'], {at: 0, out: T.senden + 60, size: 210, y: 420, farbe: W});
    steigt(c, f, ['Alle da.'], {at: T.liste + 30, out: T.luecke - 24, size: 150, y: 470, farbe: W});
    steigt(c, f, ['Nur du nicht.'], {at: T.luecke, out: T.licht + 8, size: 150, y: 470, farbe: W});
    steigt(c, f, ['Jetzt schon.'], {at: T.voll + 4, out: T.tipp - 6, size: 150, y: 470, farbe: W});
    steigt(c, f, ['Gefunden.'], {at: T.seite + 14, out: T.schau - 16, size: 170, y: 340, farbe: W});
    steigt(c, f, ['Angeschaut.'], {at: T.schau + 6, out: T.buch - 14, size: 170, y: 340, farbe: W});
    steigt(c, f, ['Reserviert.'], {at: T.ok + 2, out: T.marke - 16, size: 170, y: 340, farbe: W});
  });

  // ── Suchleiste aus Glas ──
  const hoch = feder(f - T.liste, 10, 0.85); const fort = lauf(f, T.tipp + 4, T.tipp + 26, EASE.in); const los = feder(f - T.los, 10, 0.95);
  const oS = 226; const [bf, ba, bv] = ['F', 'A', 'V'].map((k) => breite(k, oS, 600, 0)); const o = oS * 0.82; const eng = oS * 0.07; const oX = M - (bf + o + ba + bv + eng * 2) / 2 + bf + eng + o / 2; const OY = 900;
  const leiste = (bx: number, by: number, bw: number, bh: number, licht: number, text: string, a: number, cursor: number) => {
    const form: Form = {x: bx, y: by, w: bw, h: bh};
    m.glas({formen: [form], rand: Math.min(46, bh / 2.4), dicke: 120, matt: 12, saum: 0.5, farbe: '#DCE8FF', deckt: 0.1, hoch: 44, schatten: 0.7, glanz: 1.25});
    farblauf(m, form, licht, kreis(f));
    const s = bh / 150; if (a > 0) m.malen((c) => { const lx = bx - bw / 2 + 74 * s; c.lineCap = 'round'; c.lineWidth = 8 * s; c.strokeStyle = W; c.beginPath(); c.arc(lx - 5 * s, by - 5 * s, 20 * s, 0, 7); c.moveTo(lx + 10 * s, by + 10 * s); c.lineTo(lx + 24 * s, by + 24 * s); c.stroke(); wort(c, text, lx + 60 * s, by, 66 * s, W, {aus: 'left', w: 500, spur: -0.035}); c.fillStyle = deck('#9CC6FF', cursor); c.fillRect(lx + (66 * s) + breite(text, 66 * s, 500, -0.035), by - 38 * s, 5 * s, 76 * s); }, {alpha: a});
  };
  if (f < T.tipp + 30) {
    const text = FRAGE.slice(0, Math.floor(klemme((f - T.tippen[0]) / (T.tippen[1] - T.tippen[0])) * (FRAGE.length + 0.99))); const dr = 1 - 0.04 * fenster(f, T.senden - 5, T.senden, 5, 9);
    leiste(M, misch(930, 306, hoch) - 500 * fort, misch(880, 800, hoch) * dr, misch(156, 112, hoch) * dr, 3.4 * (1 - 0.9 * lauf(f, T.liste + 20, T.liste + 60)), text, 1 - lauf(f, T.tipp + 4, T.tipp + 20), f < T.senden ? (Math.floor(f / 18) % 2 ? 0.25 : 1) : 0);
  }

  // ── Treffer ──
  const scroll = 2 * PITCH * feder(f - T.scroll, 7, 0.95); const yv = (i: number) => 650 + i * PITCH - scroll; const auf = feder(f - T.seite, 9.5, 0.9);
  if (f > T.liste && f < T.seite + 40) {
    const formen: Form[] = []; const texte: (() => void)[] = []; const weg = lauf(f, T.tipp + 6, T.tipp + 34, EASE.in);
    NAMEN.forEach((n, i) => {
      if (i === 4) return; const p = feder(f - T.liste - 6 - i * 5, 11, 0.82); const y = yv(i) + (1 - p) * 700 + (i < 4 ? -1 : 1) * 260 * weg; const a = klemme(p * 1.4) * klemme((y - 585) / 60) * (1 - weg) * (1 - 0.45 * fenster(f, T.luecke, T.tipp, 40, 10)); if (a <= 0.02 || y > 2050) return;
      formen.push({x: M, y, w: RW, h: RH, r: 46}); const ton = SPIEL[i % 4];
      texte.push(() => m.malen((c) => { const x0 = M - RW / 2; kasten(c, x0 + 78, y, 98, 98, 30); const gr = c.createLinearGradient(x0 + 30, y - 50, x0 + 126, y + 50); gr.addColorStop(0, deck(ton, 0.95)); gr.addColorStop(1, deck(ton, 0.5)); c.fillStyle = gr; c.fill(); wort(c, n.replace(/^(Café|Kaffee) /, '')[0], x0 + 78, y, 52, W, {w: 600}); wort(c, n, x0 + 158, y - 24, 52, W, {aus: 'left'}); wort(c, 'Jetzt geöffnet', x0 + 158, y + 32, 35, deck(W, 0.6), {aus: 'left', w: 450, spur: -0.02}); }, {alpha: a}));
    });
    // jede Zeile für sich, damit sie einzeln verblassen kann
    formen.forEach((fo, k) => { const a = klemme((fo.y - 585) / 60) * (1 - weg); m.glas({formen: [fo], rand: 30, dicke: 60, matt: 10, saum: 0.3, farbe: W, deckt: 0.07, hoch: 24, schatten: 0.4, glanz: 0.9, alpha: a}); texte[k](); });
  }
  // Die Lücke: eine leere Mulde, das Licht läuft hinein, sie wird zur Karte und zur Website
  if (f > T.liste + 20 && f < T.marke + 20) {
    const p = feder(f - T.liste - 26, 11, 0.82); const voll = feder(f - T.voll, 12, 0.62); const ende = feder(f - T.marke + 6, 11, 0.95); const y4 = yv(4) + (1 - p) * 700; const dr = 1 - 0.04 * fenster(f, T.tipp - 5, T.tipp, 5, 8);
    const w = misch(misch(RW * (1 + 0.05 * voll) * dr, 860, auf), 60, ende); const h = misch(misch(RH * (1 + 0.24 * voll) * dr, 1130, auf), 60, ende); const x = misch(M, oX, ende); const y = misch(misch(y4, 1060, auf), OY, ende); const r = misch(misch(50, 74, auf), 30, ende); const a = klemme(p * 1.4) * klemme((y4 - 520) / 110 + auf) * (1 - lauf(ende, 0.85, 1));
    const form: Form = {x, y, w, h, r};
    if (voll < 0.98) m.glas({formen: [form], rand: 26, farbe: '#05060A', deckt: 0.55, mulde: 1, schatten: 0.5, glanz: 0.5, alpha: a * (1 - klemme(voll))});
    if (voll < 0.5 && f > T.luecke - 20) m.malen((c) => { const q = rein(f, T.luecke - 10, 20); c.setLineDash([20, 16]); c.lineDashOffset = -f * 0.7; c.lineWidth = 4; c.strokeStyle = deck(W, 0.6 * q); kasten(c, x, y, w - 8, h - 8, r); c.stroke(); wort(c, 'Dein Café?', x, y, 54, deck(W, 0.75 * q), {w: 500}); }, {alpha: 1 - klemme(voll * 2)});
    if (voll > 0.01) {
      m.glas({formen: [form], rand: 26, dicke: 30, saum: 0.3, deckt: 0, hoch: 70, schatten: 0.8, glanz: 0.9, alpha: a * klemme(voll * 1.5), durch: (c: Ctx) => {
        c.fillStyle = '#F7F4EF'; c.fillRect(x - w, y - h, w * 2, h * 2); const q = klemme(auf);
        // Karte in der Liste
        if (q < 1) { c.save(); c.globalAlpha = 1 - klemme(q * 2.4); const x0 = x - w / 2; c.save(); kasten(c, x0 + 98, y, 128, 128, 36); c.clip(); fuelle(c, bild(RAUM), x0 + 98, y, 130, 130, {oy: 0.62}); c.restore(); wort(c, 'Café Morgenduft', x0 + 192, y - 28, 58, '#17130F', {aus: 'left'}); wort(c, 'Heute noch Plätze frei', x0 + 192, y + 36, 38, '#7A6F64', {aus: 'left', w: 450, spur: -0.02}); c.restore(); }
        // Website
        if (q > 0) { c.save(); c.globalAlpha = klemme(q * 2.2 - 0.5); const s = w / 860; c.translate(x, y); c.scale(s, s); const ro = 300 * lauf(f, T.schau, T.schau + 60, EASE.inOut);
          fuelle(c, bild(f < T.seite + 14 ? RAUM : raumclip(f)), 0, -ro * 0.35, 990, 1420); const gr = c.createLinearGradient(0, -570, 0, 570); gr.addColorStop(0, deck('#120C08', 0.55)); gr.addColorStop(0.4, deck('#120C08', 0.05)); gr.addColorStop(1, deck('#120C08', 0.72)); c.fillStyle = gr; c.fillRect(-460, -640, 920, 1300);
          wort(c, 'Morgenduft', -372, -496, 50, W, {aus: 'left', w: 400, fam: 'Instrument Serif', spur: -0.02}); wort(c, 'Karte', 372, -496, 34, W, {aus: 'right', w: 500});
          const t1 = feder(f - T.seite - 22, 12, 0.9); c.globalAlpha *= klemme(t1 * 1.4); wort(c, 'Dein Platz', -372, 130 + 60 * (1 - t1) - ro * 0.8, 150, W, {aus: 'left', w: 400, fam: 'Instrument Serif', spur: -0.03}); wort(c, 'ist frei.', -372, 264 + 90 * (1 - t1) - ro * 0.8, 150, W, {aus: 'left', w: 400, fam: 'Instrument Serif', spur: -0.03}); c.restore(); }
      }});
      farblauf(m, form, 3 * fenster(f, T.voll, T.tipp, 6, 30), f / 12);
    }
    farblauf(m, form, 4 * fenster(f, T.licht, T.voll, 16, 12), -1.57 + f / 10);
    // Tag-Wahl und Knopf schweben über der Seite
    const kn = feder(f - T.seite - 34, 13, 0.62) * (1 - lauf(f, T.marke - 14, T.marke + 2, EASE.in));
    // schrumpft die Seite, wandern die Knöpfe mit zu ihrer Mitte
    const mit = f > T.marke - 14 ? klemme(form.w / 860) : 1; const yt = misch(form.y, 1310, mit); const yk = misch(form.y, 1474, mit);
    if (kn > 0.02) {
      const tage = ['Heute', 'Morgen', 'Samstag']; const wahl = zug(f, [[0, 0], [T.schau + 26, 1], [T.schau + 58, 2]], 13, 0.72); const ta = feder(f - T.schau - 4, 13, 0.68) * (1 - lauf(f, T.marke - 14, T.marke + 2, EASE.in));
      if (ta > 0.02) { m.glas({formen: [{x: M, y: yt, w: 760 * ta, h: 118 * ta}], rand: 34, dicke: 110, matt: 9, saum: 0.5, farbe: W, deckt: 0.12, hoch: 40, schatten: 0.5, glanz: 1.1}); m.glas({formen: [{x: M + (wahl - 1) * 246 * ta, y: yt, w: 244 * ta, h: 94 * ta}], rand: 24, farbe: W, deckt: 0.95, hoch: 12, schatten: 0.4}); m.malen((c) => { um(c, yt, ta); tage.forEach((t, i) => wort(c, t, M + (i - 1) * 246, yt, 42, klemme(1 - Math.abs(wahl - i)) > 0.5 ? '#17130F' : W, {w: 550, spur: -0.03})); }, {alpha: klemme(ta * 2 - 1)}); }
      const ok = feder(f - T.ok, 14, 0.7); const d2 = 1 - 0.07 * fenster(f, T.ok - 5, T.ok, 5, 9); const kf: Form = {x: M, y: yk, w: misch(760, 520, ok) * kn * d2, h: 132 * kn * d2};
      m.glas({formen: [kf], rand: 36, dicke: 90, saum: 0.4, farbe: ok > 0.5 ? SPIEL[0] : '#FFFFFF', deckt: 0.93, hoch: 46, schatten: 0.55, glanz: 1.1}); farblauf(m, kf, 3 * fenster(f, T.ok, T.ok + 30, 6, 40), f / 10);
      m.malen((c) => { um(c, yk, kn * d2); if (ok > 0.5) { haken(c, M - 160, yk, 58, W, lauf(f, T.ok + 8, T.ok + 26, EASE.out), 0.14); wort(c, 'Bis Samstag', M + 38, yk, 50, W, {w: 600, spur: -0.035}); } else wort(c, 'Platz reservieren', M, yk, 52, '#17130F', {w: 600, spur: -0.035}); }, {alpha: klemme(kn * 2 - 1)});
    }
    // Finger
    for (const [at, fx, fy] of [[T.tipp, M + 120, y4], [T.ok, M + 90, 1474]] as const) { const tp = rein(f, at - 13, 12); const tq = rein(f, at, 22); if (f > at - 13 && tq < 1) m.malen((c) => { const d = 112 * (1.4 - 0.5 * tp + 0.9 * tq); const k = '#6F7C8C'; c.lineWidth = 5; c.strokeStyle = deck(k, 0.95 * tp * (1 - tq)); c.fillStyle = deck(k, 0.4 * tp * (1 - tq)); kasten(c, fx, fy, d, d, 200); c.fill(); c.stroke(); }); }
  }

  // ── Die Lupe: sucht die Liste ab, wird am Schluss zum O ──
  if (f > T.liste + 14 && f < T.voll + 20) {
    const a0 = T.liste + 14; const p = feder(f - a0, 11, 0.7); const w2 = lauf(f, T.licht + 6, T.voll + 6, EASE.in);
    const x = kurve(f, [[a0, 300], [a0 + 34, 760], [a0 + 66, 360], [T.scroll + 22, 740], [T.luecke, 520], [T.luecke + 22, 560], [T.luecke + 50, 800], [T.licht, 770]]) + 900 * w2; const y = kurve(f, [[a0, 640], [a0 + 34, 800], [a0 + 66, 990], [T.scroll + 22, 1130], [T.luecke, yv(4)], [T.luecke + 22, yv(4) + 10], [T.luecke + 50, yv(4) + 250], [T.licht, yv(4) + 230]]) + 300 * w2; const d = 330 * p; const al = klemme(p * 2);
    const wi = 0.8 + 0.1 * Math.sin(f / 20); const [hx, hy] = [x + Math.cos(wi) * d * 0.86, y + Math.sin(wi) * d * 0.86];
    m.glas({formen: [{x: hx, y: hy, w: d * 0.66, h: d * 0.15, dreh: wi}], rand: 24, farbe: '#1C1F26', deckt: 1, hoch: 50, schatten: 0.6, glanz: 1.4, alpha: al});
    m.glas({formen: [{x, y, w: d, h: d}], rand: 46, dicke: 90, lupe: 0.34, saum: 0.55, deckt: 0.015, hoch: 60, schatten: 0.5, glanz: 1.1, alpha: al});
    m.glas({formen: [{x, y, w: d + 22, h: d + 22}], ring: 13, rand: 13, farbe: '#C9D0DA', deckt: 1, hoch: 10, schatten: 0.4, glanz: 1.6, alpha: al});
  }

  // ── FOAV, das O ist die Lupe; sie zieht sich wieder zur Suchleiste ──
  if (f > T.marke - 8) {
    const p = feder(f - T.marke - 4, 13, 0.75) * (1 - lauf(f, T.los - 8, T.los + 10, EASE.in)); const k = feder(f - T.marke + 6, 12, 0.62);
    m.malen((c) => { ([['F', oX - o / 2 - eng - bf / 2], ['A', oX + o / 2 + eng + ba / 2], ['V', oX + o / 2 + eng + ba + bv / 2]] as const).forEach(([b, wo]) => { c.save(); c.globalAlpha = klemme(p * 1.6 - 0.4); wort(c, b, misch(oX, wo, p), OY, oS, W, {spur: 0}); c.restore(); }); });
    if (los < 0.03) { const d = Math.max(12, o * k); m.scheine([{x: oX, y: OY, r: 300, farbe: '#3F74D9', a: 0.3 * k}]); m.glas({formen: [{x: oX, y: OY, w: d, h: d}], rand: 40, dicke: 100, saum: 0.6, farbe: '#DCE8FF', deckt: 0.1, hoch: 26, schatten: 0.5, glanz: 1.3}); farblauf(m, {x: oX, y: OY, w: d, h: d}, 3.4, kreis(f), 5); }
    else { leiste(misch(oX, M, los), misch(OY, 930, los), misch(o, 880, los), misch(o, 156, los), 3.4, '', lauf(f, T.los + 24, T.los + 44), 1); m.malen((c) => steigt(c, f, ['Such dich', 'mal.'], {at: T.los + 20, size: 210, y: 420, farbe: W})); }
  }
};
export const sucheFilm: LichtFilm = {zeichne: zeichneSuche, bilder: (f) => { const a: string[] = []; if (f > T.voll - 4 && f < T.marke + 24) a.push(RAUM, raumclip(f)); return a; }};
export const Suche: React.FC = () => <Buehne film={sucheFilm} />;
