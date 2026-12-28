import {Buehne, EASE, F, gross, hex, kl, klein, lauf, mix, raus, rein, rund, type Farbe, type Plan} from './basis';

/** „Näher“ (Websites): ein einziger Zoom. In jedem Satzpunkt steckt das nächste Wort. Am Ende passt sich die Seite selbst an, niemand muss zoomen. */
const BLAU = hex('#1F5BFF'), HELL = hex('#FAFAFA'), NACHT = hex('#0A0B0E'), SEITE = 'screens/klar/neu.jpg', BREIT = 'screens/klar/desktop.jpg';
type Ebene = {zeilen: [string, number, number][]; punkt: [number, number, number]; grund: Farbe; schrift: Farbe; ab: number};
/** ab = Bild, in dem der Sturz in den Punkt dieser Ebene beginnt. */
const E: Ebene[] = [
  {zeilen: [['Was steht', 200, 800]], punkt: [540, 1010, 26], grund: HELL, schrift: NACHT, ab: 54},
  {zeilen: [['Näher', 330, 1020]], punkt: [985, 988, 34], grund: NACHT, schrift: HELL, ab: 100},
  {zeilen: [['Noch', 330, 900], ['näher', 330, 1190]], punkt: [975, 1158, 34], grund: BLAU, schrift: HELL, ab: 146},
  {zeilen: [['So liest', 260, 900], ['man', 330, 1170]], punkt: [860, 1137, 34], grund: HELL, schrift: NACHT, ab: 198},
  {zeilen: [['deine', 330, 900], ['Website', 262, 1160]], punkt: [1005, 1134, 28], grund: NACHT, schrift: HELL, ab: 256},
];
const DAUER = 30, VOLL = 1240, KETTE = 286;
const T = {spreiz: 330, zurueck: 392, bau: 432, tipp: 498, wort: 540, marke: 618, ende: 744};
// Seite: Ausschnitte im Bildschirmfoto des Computers (3024 × 1964) und des Handys (1170 × 2532)
const FOTO_B = [1597, 300, 1277, 1518] as const, TEXT_B = [140, 670, 1300, 610] as const;

class Naeher extends Buehne {
  constructor(m: ConstructorParameters<typeof Buehne>[0]) { super(m); E.forEach((e, k) => { if (!k) return; const [t, gr, y] = e.zeilen[e.zeilen.length - 1], r = gr * .104; e.punkt = [510 + m.breite(t, gr) / 2 + r + gr * .045, y - r, r]; }); }
  zeichne(f0: number) {
    const f = f0 >= T.ende ? f0 - 780 : f0;
    if (f < KETTE) this.kette(f); else if (f < T.wort + 30) this.seite(f);
    if (f >= T.wort - 4) this.ende(f);
  }
  /** Eine Ähnlichkeitsabbildung: Der Punkt wandert in die Mitte und wächst, bis er das Bild füllt. */
  private kette(f: number) {
    let k = 0; while (k < E.length - 1 && f >= E[k].ab + DAUER) k++;
    const e = E[k], [px, py, pr] = e.punkt, Q = VOLL / pr; const kriech = .011 * lauf(f, (k ? E[k - 1].ab : -30) + DAUER * .7, e.ab + 6, EASE.drift), t = kl((f - e.ab) / DAUER), p = kriech + (1 - kriech) * (t < .5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4);
    const z = Math.pow(Q, p), w = (z - 1) / (Q - 1), cx = px + (540 - px) * w, cy = py + (960 - py) * w; const kam = (x: number, y: number, zoom: number, sx: number, sy: number) => this.kam(x - (sx - 540) / zoom, y - (sy - 960) / zoom, zoom);
    kam(px, py, z, cx, cy); this.flach(e.grund); this.ebene(e, f, k);
    const n = E[k + 1], farbe = n ? n.grund : HELL; this.rundes(px, py, pr, farbe, {weich: .6 / z});
    // Das nächste Bild steckt winzig im Punkt; es ist wirklich schon da
    const q = z / Q, an = kl((pr * z - 90) / 200); if (an <= 0) return; this.m.maske = {x: cx, y: cy, r: pr * z, innen: true, weich: 1.5}; kam(540, 960, q, cx, cy);
    if (n) { this.ebene(n, f, k + 1); this.rundes(n.punkt[0], n.punkt[1], n.punkt[2], E[k + 2]?.grund ?? HELL); } else this.breiteSeite(0); this.m.maske = undefined;
  }
  private ebene(e: Ebene, f: number, k: number) { e.zeilen.forEach(([t, gr, y], i) => { const s = this.w(t, gr, y, {mitte: k === 0 ? 540 : 510}); if (k === 0) s.b.forEach((b) => this.m.zeichen(b.ch, gr, {x: b.x, y, farbe: e.schrift})); else this.mittig(t, 510, y, gr, e.schrift); void i; }); if (k === 0) { this.mittig('da?', 540, 1330, 330, e.schrift); const r = 1 + .25 * Math.pow(Math.max(0, Math.sin((f + 12) / 9.55)), 6); this.ring(540, 1010, 26 * r + 26, 5, BLAU, .55); } }

  /** Computer-Seite auf dem Handy: winzig, oben im Bild. */
  private bx(x: number) { return x * 1080 / 3024; } private readonly by0 = 560;
  private breiteSeite(p: number) { this.m.kasten({x: 540, y: this.by0 + 351, w: 1080, h: 701, bild: BREIT, farbe: HELL, alpha: 1 - p}); }
  private stueck(bild: string, bw: number, bh: number, a: readonly number[], x: number, y: number, w: number, h: number, r = 0, alpha = 1) { this.m.kasten({x: x + w / 2, y: y + h / 2, w, h, r, bild, uv: [a[0] / bw, a[1] / bh, a[2] / bw, a[3] / bh], alpha}); }
  private seite(f: number) {
    this.flach(HELL); const auf = raus(f, T.spreiz, 40), zu = rund(f, T.zurueck, 30), b = gross(f, T.bau), z = 1 + 2.1 * auf * (1 - zu), fx = this.bx(500), fy = this.by0 + 340 - 30;
    if (f < T.bau + 1) {
      const dx = f > T.spreiz + 24 ? 60 * rund(f, T.spreiz + 22, 26) * (1 - zu) : 0; this.kam(mix(540, fx + 125 + dx, auf * (1 - zu)), mix(960, fy + 40, auf * (1 - zu)), z); this.breiteSeite(0); this.kam(540, 960, 1);
      // Zwei Finger ziehen auseinander
      const a = raus(f, T.spreiz - 22, 18) * (1 - lauf(f, T.spreiz + 44, T.spreiz + 54)), d = mix(70, 420, auf), w = -.9; if (a > 0) for (const s of [-1, 1]) this.rundes(540 + Math.cos(w) * d * s, 960 + Math.sin(w) * d * s, 58, BLAU, {alpha: .8 * a});
      const wd = f < T.spreiz - 22 ? raus(f, KETTE + 6, 20) : 1 - lauf(f, T.spreiz - 24, T.spreiz - 14); if (f < T.spreiz) this.mittig('Winzig.', 540, 1510, 230, NACHT, {alpha: wd});
      return;
    }
    // Umbau: dieselben Teile fahren an ihren Platz fürs Handy
    const sch = f > T.bau + 40 ? 1 + .02 * lauf(f, T.bau + 40, T.wort, EASE.drift) : 1; this.kam(540, 960, sch); const t = gross(f, T.bau + 5), k = gross(f, T.bau + 12), S = 1080 / 1170;
    const X = this.bx(FOTO_B[0]), Y = this.by0 + this.bx(FOTO_B[1]), W0 = this.bx(FOTO_B[2]), H0 = this.bx(FOTO_B[3]);
    // Kopfzeile geht
    this.m.schere({x: 0, y: this.by0, w: 1080, h: 110 * (1 - b)}); this.breiteSeite(0); this.m.schere(null);
    const nf = lauf(f, T.bau + 3, T.bau + 12); const fw = mix(W0, 1080, b), fh = mix(H0, 1318 * S, b), fxx = mix(X, 0, b), fyy = mix(Y, -20, b); this.stueck(BREIT, 3024, 1964, FOTO_B, fxx, fyy, fw, fh, 24 * (1 - b)); this.stueck(SEITE, 1170, 2532, [0, 0, 1170, 1318], fxx, fyy, fw, fh, 24 * (1 - b), nf);
    const tw = mix(this.bx(TEXT_B[2]), 980, t), th = tw * 280 / 980, tx = mix(this.bx(TEXT_B[0]), 60, t), ty = mix(this.by0 + this.bx(TEXT_B[1]), 1395, t); void th;
    const alt = 1 - lauf(f, T.bau + 6, T.bau + 13); if (alt > 0) this.stueck(BREIT, 3024, 1964, TEXT_B, mix(this.bx(TEXT_B[0]), 60, t), ty, mix(this.bx(TEXT_B[2]), 900, t), mix(this.bx(TEXT_B[3]), 420, t), 0, alt); void tw; void tx;
    const gr = mix(48, 124, t); if (alt < 1) { this.wort('Frisch gebacken.', mix(50, 62, t), mix(this.by0 + 340, 1420, t), gr, NACHT, {alpha: 1 - alt}); this.wort('Jeden Morgen.', mix(50, 62, t), mix(this.by0 + 392, 1556, t), gr, NACHT, {alpha: 1 - alt}); }
    const dr = Math.exp(-Math.pow((f - T.tipp) / 5, 2)), ok = lauf(f, T.tipp + 4, T.tipp + 12), kx = mix(145, 330, k), ky = mix(this.by0 + 640, 1700, k); this.m.kasten({x: kx, y: ky, w: mix(172, 536, k) * (1 - dr * .05), h: mix(50, 140, k) * (1 - dr * .06), r: 70, farbe: ok > .5 ? BLAU : NACHT}); this.mittig('Tisch reservieren', kx, ky + mix(6, 20, k), mix(17, 54, k), HELL, {alpha: 1 - ok}); if (ok > 0) this.m.form(this.haken, 120 * klein(f, T.tipp + 5), 120 * klein(f, T.tipp + 5), {x: kx, y: ky, farbe: HELL});
    this.finger(f, T.tipp, kx + 90, ky + 14);
  }
  private ende(f: number) {
    const m = this.m, r = rund(f, T.wort - 2, 26);
    if (f < T.marke + 26) { m.maske = {x: 330, y: 1700, r: r * 2000, innen: true, weich: 3}; this.flach(BLAU); this.kam(540, 960, 1 + .03 * lauf(f, T.wort, T.marke, EASE.drift)); this.scharf(this.w('Passt', 300, 900), f, T.wort + 12, T.marke - 2, HELL); this.scharf(this.w('von selbst.', 196, 1130), f, T.wort + 26, T.marke, HELL); this.kam(540, 960, 1); m.maske = undefined; }
    if (f < T.marke) return; const zu = rund(f, T.marke, 26); if (zu < 1) m.maske = {x: 540, y: 960, r: zu * 1300, innen: true, weich: 3}; this.flach(HELL);
    this.foav(f, T.marke + 10, 'Websites, die jeder lesen kann.', NACHT, F.grau, T.ende - 14); this.kam(540, 960, 1);
    // Der Punkt hinter FOAV wird wieder der winzige Punkt vom Anfang
    const p = klein(f, T.marke + 34), v = rund(f, T.ende - 22, 34), s = this.w('FOAV', 300, 1010); if (f > T.marke + 34) this.rundes(mix(s.b[3].x + s.b[3].w + 40, 540, v), mix(982, 1010, v) - 90 * Math.sin(v * Math.PI), 26 * p, NACHT); m.maske = undefined; void rein; void raus;
  }
}
export const plan: Plan = {art: Naeher, bilder: () => [SEITE, BREIT], fest: [SEITE, BREIT], frames: 780, fein: (f) => (f < 300 ? 16 : 12)};
