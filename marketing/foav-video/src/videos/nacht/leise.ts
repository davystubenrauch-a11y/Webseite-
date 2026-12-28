import {Buehne, EASE, F, PI, gross, hex, kl, klein, lauf, mix, raus, rein, rund, H, W, type Farbe, type Plan} from './basis';

/** „Leise“ (FOAV): Wer alles auf einmal ruft, wird überhört. Aus dem Lärm bleibt ein Punkt, der Punkt wird der Fokusring und am Ende das O in FOAV. */
const S = hex('#0B0B0D'), P = hex('#F5F4F1'), BUNT = [hex('#E5281E'), hex('#1F5BFF'), S, hex('#0E8F62'), P, hex('#FF7AB8'), hex('#1F5BFF'), S, hex('#E5281E')];
const RUF: [string, number][] = [['NEU!', -36], ['JETZT!', 26], ['MEGA!', 48], ['WOW!', 66], ['ALLES!', 82], ['SOFORT!', 96], ['HIER!', 108], ['MEHR!', 119], ['LOS!', 129]];
const T = {still: 148, psst: 162, wer: 234, ueber: 268, eine: 342, sache: 356, wolke: 420, halt: 520, marke: 606, ende: 744};
const WOLKE: [string, number, number, number][] = [['Angebote', 220, 470, 120], ['Aktuelles', 800, 420, 110], ['Über uns', 330, 700, 130], ['Galerie', 860, 690, 120], ['Partner', 150, 930, 110], ['Downloads', 860, 1240, 110], ['Philosophie', 250, 1230, 120], ['Presse', 880, 960, 120], ['Newsletter', 300, 1470, 120], ['Archiv', 820, 1480, 130]];

class Leise extends Buehne {
  zeichne(f0: number) {
    const f = f0 >= T.ende ? f0 - 780 : f0;
    if (f < T.still + 14) this.laerm(f);
    if (f >= T.still && f < T.eine + 24) this.stille(f);
    if (f >= T.eine - 6) this.eine(f);
  }
  /** Jeder Ruf drückt die anderen zusammen, bis neun gleichzeitig schreien. */
  private laerm(f: number) {
    this.flach(S); const g = RUF.map(([, t], i) => (i ? gross(f, t) : 1)), su = g.reduce((a, b) => a + b, 0); const zu = rein(f, T.still - 2, 13), HOCH = (H + 8) * (1 - zu); let y = 960 - HOCH / 2;
    const druck = RUF.reduce((s, [, t]) => s + Math.exp(-Math.pow((f - t - 3) / 5, 2)), 0) * .02; this.kam(540, 960, 1 + druck);
    // Der neueste Ruf steht immer in der Mitte: abwechselnd oben und unten angefügt
    const reihe = RUF.map((_, i) => i).sort((a, b) => (a % 2 ? -a : a) - (b % 2 ? -b : b));
    for (const i of reihe) {
      const [t, t0] = RUF[i], h = HOCH * g[i] / su; if (f < t0 && i) continue; const c = BUNT[i], hell = c === P || i === 5; this.m.kasten({x: 540, y: y + h / 2, w: W + 40, h: h + 1, farbe: c, weich: .6});
      const gr = this.passt(t, 1010, 900, 'fett'), kap = gr * .71, e = klein(f, t0), sy = Math.min(1.9, h * .8 / kap) * mix(1.5, 1, e), b = this.m.breite(t, gr, 'fett'); let x = 540 - b / 2; const mitte = y + h / 2;
      this.m.schere({x: -40, y, w: W + 80, h}); [...t].forEach((ch, k) => { const w = this.m.breite(t.slice(0, k + 1), gr, 'fett') - this.m.breite(t.slice(0, k), gr, 'fett'); this.m.zeichen(ch, gr, {x, y: mitte + kap / 2 + (1 - e) * 60, sy, farbe: hell ? S : P, schrift: 'fett'}); x += w; }); this.m.schere(null); y += h;
    }
    this.kam(540, 960, 1);
  }
  private stille(f: number) {
    if (f > T.still + 10) this.flach(S); const m = this.m; const d = 1 - lauf(f, T.still + 6, T.still + 20);
    // Der Rest des Lärms: ein Strich, der zum Punkt schrumpft
    if (f > T.still + 9) m.kasten({x: 540, y: 960, w: mix(30, 1100, d * d), h: mix(30, 8, d), r: 15, farbe: P, alpha: f < T.eine + 10 ? 1 : 0, ...(f > T.wer - 8 ? {y: mix(960, 1240, gross(f, T.wer - 8))} : {})});
    const p = this.w('Psst', 96, 990, {mitte: 505 - this.m.breite('Psst', 96) / 2}); if (f < T.wer) { const w = rein(f, T.wer - 12, 10); p.b.forEach((b, i) => { const e = raus(f, T.psst + i * 5, 34); m.zeichen(b.ch, 96, {x: b.x, y: 990, farbe: P, alpha: kl((f - T.psst - i * 5) / 18) * (1 - w), unscharf: (1 - e) * 16}); }); }
    if (f >= T.wer) { this.scharf(this.w('Wer schreit,', 176, 800), f, T.wer, T.eine - 10, P); // „überhört“: wird mit jedem Buchstaben leiser
      const s = this.w('wird überhört', 160, 1050); s.b.forEach((b, i) => { const t0 = T.ueber + i * 1.6, e = raus(f, t0, 22), l = i > 4 ? (i - 4) / 9 : 0, w = rein(f, T.eine - 12, 9), l2 = l * lauf(f, T.ueber + 24, T.ueber + 60); if (f < t0) return; m.zeichen(b.ch, 160, {x: b.x, y: 1050 + (1 - e) * 60, sx: 1 - l2 * .35, sy: 1 - l2 * .35, farbe: P, alpha: e * (1 - l2 * .82) * (1 - w), unscharf: l2 * 14}); }); }
  }
  /** Heller Raum: ein Punkt, eine Sache; der Punkt öffnet sich zum Ring. */
  private eine(f: number) {
    const m = this.m, auf = rund(f, T.eine - 6, 28); if (auf < 1) m.maske = {x: 540, y: 1240, r: 15 + auf * 1700, innen: true, weich: 3}; this.flach(P); const ringO = gross(f, T.marke), wo = gross(f, T.wolke), Rg = 330;
    if (f < T.wolke + 20) { this.kam(540, 960, 1 + .03 * lauf(f, T.eine, T.wolke, EASE.drift)); this.scharf(this.w('Zeig', 300, 760), f, T.eine + 8, T.wolke - 4, S); this.scharf(this.w('eine Sache', 200, 1010), f, T.sache + 4, T.wolke - 2, S); this.kam(540, 960, 1); }
    // Bahn des Rings über die unscharfe Wolke
    const such = f - T.wolke - 22, pf = lauf(f, T.wolke + 20, T.halt, EASE.inOut), wx = 540 + 250 * Math.sin(pf * PI * 2) * (1 - pf * .2), wy = mix(1240, 960, pf) - 330 * Math.sin(pf * PI) * Math.cos(pf * 3); void such;
    const fs = this.w('FOAV', 300, 1010), ox = fs.b[1].x + fs.b[1].w / 2, oy = 1010 - 107; const x = mix(mix(540, wx, wo), ox, ringO), y = mix(mix(1240, wy, wo), oy, ringO), r = mix(mix(24, Rg, wo), 107.5, ringO), d = mix(r, mix(26, 39, ringO), kl(wo * 1.4)); const p0 = klein(f, T.sache + 14);
    if (f > T.wolke - 4 && f < T.marke + 16) {
      const w = rein(f, T.marke - 6, 14), al = raus(f, T.wolke, 30) * (1 - w), schn = lauf(f, T.halt - 14, T.halt + 14);
      for (const [t, wx2, wy2, gr] of WOLKE) { const drift = (f - T.wolke) * .12 * (gr / 120); this.mittig(t, wx2 + drift, wy2 + 40, gr, S, {alpha: al * mix(.42, .14, schn), unscharf: 26}); }
      // Im Ring ist alles scharf
      const alt = m.maske; m.maske = {x, y, r: Math.max(0, r - d / 2), innen: true, weich: 1.5}; this.flach(P); for (const [t, wx2, wy2, gr] of WOLKE) { const drift = (f - T.wolke) * .12 * (gr / 120); this.mittig(t, wx2 + drift, wy2 + 40, gr, S, {alpha: al * (1 - schn)}); }
      const dg = raus(f, T.halt - 6, 26); this.mittig('Dich.', 540, 1034, 226, S, {alpha: dg * (1 - w), unscharf: (1 - dg) * 24}); m.maske = alt;
    }
    if (f > T.sache + 14 && f < 780) { const st = 1 + .06 * Math.exp(-Math.pow((f - T.halt - 4) / 6, 2)); this.ring(x, y, r * p0 * st, d * p0, S); if (d >= r - .5) this.rundes(x, y, r * p0, S); }
    if (f >= T.marke) {
      const aus = rein(f, T.ende - 16, 14); fs.b.forEach((b, i) => { if (i === 1) return; const e = raus(f, T.marke + 14 + i * 3, 30), v = i < 1 ? -1 : 1; m.zeichen(b.ch, 300, {x: b.x + (1 - e) * 320 * v, y: 1010, farbe: S, alpha: kl((f - T.marke - 14 - i * 3) / 7) * (1 - aus), unscharf: (1 - e) * 20}); });
      const z = 'Focus on Aesthetic Value', gr = 62, q = this.w(z, gr, 1150); let wo2 = 0; for (const b of q.b) { const t0 = T.marke + 34 + wo2 * 5, e = raus(f, t0, 26); if (f >= t0) m.zeichen(b.ch, gr, {x: b.x, y: 1150 + (1 - e) * 36, farbe: F.grau, alpha: kl((f - t0) / 9) * (1 - aus)}); if (b.ch === ' ') wo2++; }
      // Durch das O hindurch zurück in den Lärm
    }
    m.maske = undefined;
  }
}
export const plan: Plan = {art: Leise, bilder: () => [], fest: [], frames: 780, fein: () => 12};
export type {Farbe};
