import {EASE} from '../../tokens/foav-motion-tokens';
import {Film, PI, feder, kl, lauf, mix, type Satz} from '../stopp/film';
import {H, W, hex, type Farbe, type Flug, type Kreis, type Motor, type Schrift} from '../stopp/motor';

/** Bausteine der Nachtfilme (28.12.). Regeln: MOTION-REGELN.md. Takt: 120 BPM, ein Schlag = 30 Bilder. */
export {EASE, PI, feder, kl, lauf, mix, H, W, hex};
export {hopp, stoss, pfad} from '../stopp/film';
export type {Farbe, Kreis, Satz, Schrift};
export const F = {weiss: hex('#FAFAFA'), schwarz: hex('#0A0B0E'), grau: hex('#6E6E73'), hell: hex('#F4F5F7'), blau: hex('#1F5BFF'), nebel: hex('#E6E7EA')};
/** Große Formen: Steifigkeit 180, Dämpfung 24. Kleine: 380 / 26 (Werte der Gründer, Masse 1). */
const fed = (k: number, c: number) => { const w = Math.sqrt(k), d = c / (2 * w); return (f: number, a: number) => feder(f, a, w / (2 * PI), d); };
export const gross = fed(180, 24), klein = fed(380, 26), wippe = fed(420, 17);
/** Schnell los, weich ankommen. */
export const raus = (f: number, a: number, d = 26) => { const t = kl((f - a) / d); return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t) * (1 - t); };
export const rein = (f: number, a: number, d = 12) => { const t = kl((f - a) / d); return t * t * t; };
export const rund = (f: number, a: number, d = 26) => lauf(f, a, a + d, EASE.inOut);

/** Aktion eines Buchstabens, während das Wort steht. Wird mit `this.tat = …` gesetzt und gilt für das nächste Wort. */
export type Zug = {dx?: number; dy?: number; sx?: number; sy?: number; rz?: number; ry?: number; farbe?: Farbe; alpha?: number; unscharf?: number};
export type Tat = (i: number, n: number) => Zug;
/** Station eines Flugs: Bild, dann Lage der Drohne (fehlt = frontal). */
export type Station = [number, Partial<Flug>];
const GERADE: Flug = {x: 540, y: 960, z: 0, rx: 0, ry: 0, rz: 0, nah: 0, linse: 0};
/** Weiche Bahn durch alle Stationen ohne Halt; vor der ersten und nach der letzten steht die Kamera frontal. */
export const bahn = (f: number, st: Station[]): Flug | undefined => {
  const n = st.length; if (f <= st[0][0] || f >= st[n - 1][0]) return undefined; const v = st.map(([, s]) => ({...GERADE, ...s})); let i = 0; while (f >= st[i + 1][0]) i++;
  const d = st[i + 1][0] - st[i][0], t = (f - st[i][0]) / d, h1 = 2 * t ** 3 - 3 * t ** 2 + 1, h2 = t ** 3 - 2 * t ** 2 + t, h3 = 1 - h1, h4 = t ** 3 - t ** 2;
  const an = (k: keyof Flug, j: number) => { if (j === 0 || j === n - 1) return 0; const l = (v[j][k] - v[j - 1][k]) / (st[j][0] - st[j - 1][0]), r = (v[j + 1][k] - v[j][k]) / (st[j + 1][0] - st[j][0]); return l * r <= 0 ? 0 : 2 * l * r / (l + r); };
  return Object.fromEntries((Object.keys(GERADE) as (keyof Flug)[]).map((k) => [k, h1 * v[i][k] + h2 * d * an(k, i) + h3 * v[i + 1][k] + h4 * d * an(k, i + 1)])) as Flug;
};
export const berg = (f: number, t: number, d = 7) => Math.exp(-Math.pow((f - t) / d, 2));
export const misch = (a: Farbe, b: Farbe, p: number): Farbe => [mix(a[0], b[0], p), mix(a[1], b[1], p), mix(a[2], b[2], p)];
/** Welle: Buchstaben strecken sich der Reihe nach in die Höhe. */
export const dehn = (f: number, t: number, k = .45, st = 3): Tat => (i) => { const g = berg(f, t + i * st, 9); return {sy: 1 + k * .38 * g}; };
/** Schärfewelle: Der Fokus läuft durch das Wort (Vorbilder: ruhige Schrift, kein Hüpfen). */
export const huepf = (f: number, t: number, h = 80, st = 3): Tat => (i) => { const g = berg(f, t + 8 + i * st * 1.4, 7); return {dy: -h * .10 * g, unscharf: 20 * g}; };
/** Buchstaben drehen sich um die Hochachse, auf der Rückseite in anderer Farbe. */
export const wende = (f: number, t: number, farbe: Farbe, st = 3): Tat => (i) => { const p = rund(f, t + i * st, 24); return {ry: (p < .5 ? p : p - 1) * PI, farbe: p > .5 ? farbe : undefined}; };
/** Domino: Buchstaben kippen und richten sich wieder auf. */
export const domino = (f: number, t: number, w = .3, st = 3): Tat => (i) => { const g = berg(f, t + i * st, 8); return {rz: w * g, dx: 26 * g}; };
export const plus = (...t: Tat[]): Tat => (i, n) => t.map((x) => x(i, n)).reduce((a, b) => ({dx: (a.dx ?? 0) + (b.dx ?? 0), dy: (a.dy ?? 0) + (b.dy ?? 0), sx: (a.sx ?? 1) * (b.sx ?? 1), sy: (a.sy ?? 1) * (b.sy ?? 1), rz: (a.rz ?? 0) + (b.rz ?? 0), ry: (a.ry ?? 0) + (b.ry ?? 0), farbe: b.farbe ?? a.farbe, alpha: (a.alpha ?? 1) * (b.alpha ?? 1), unscharf: (a.unscharf ?? 0) + (b.unscharf ?? 0)}));

/** Karte im Raum um den Text. t = Nähe (1 = Bildebene, größer = weiter vorn). */
export type Karte = {bild: string; x: number; y: number; w: number; h: number; t?: number; rz?: number; fokus?: [number, number]};
type WortO = {schrift?: Schrift; stufe?: number; kreis?: Kreis; z?: number; mitte?: number; alpha?: number};
export type {Plan} from '../Stopp';
export abstract class Buehne extends Film {
  /** Eigene Symbole (400er Raster): zeigen als Bild, was der Satz sagt. */
  protected readonly symbol: Record<'kacheln' | 'lupe' | 'nadel' | 'schloss' | 'runter', WebGLTexture>;
  protected readonly stern: WebGLTexture; protected readonly haken: WebGLTexture;
  constructor(m: Motor) {
    super(m); const neu = (n: number, male: (x: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d')!; x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = x.lineCap = 'round'; male(x); return m.textur(c); };
    this.stern = neu(512, (x) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 98 : 214; x.lineTo(256 + Math.cos(a) * r, 268 + Math.sin(a) * r); } x.closePath(); x.lineWidth = 34; x.stroke(); x.fill(); });
    const sym = (male: (x: CanvasRenderingContext2D) => void) => neu(400, (x) => { x.lineWidth = 40; male(x); });
    this.symbol = {
      kacheln: sym((x) => { for (const [a, b] of [[62, 62], [214, 62], [62, 214], [214, 214]]) { x.beginPath(); x.roundRect(a, b, 124, 124, 34); x.fill(); } }),
      lupe: sym((x) => { x.beginPath(); x.arc(176, 176, 104, 0, PI * 2); x.stroke(); x.beginPath(); x.moveTo(254, 254); x.lineTo(338, 338); x.stroke(); }),
      nadel: sym((x) => { x.beginPath(); x.moveTo(200, 356); x.bezierCurveTo(130, 262, 78, 220, 78, 158); x.arc(200, 158, 122, PI, 0); x.bezierCurveTo(322, 220, 270, 262, 200, 356); x.closePath(); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(200, 160, 48, 0, PI * 2); x.fill(); }),
      schloss: sym((x) => { x.beginPath(); x.roundRect(84, 176, 232, 172, 36); x.fill(); x.beginPath(); x.moveTo(132, 180); x.lineTo(132, 134); x.arc(200, 134, 68, PI, 0); x.lineTo(268, 180); x.stroke(); }),
      runter: sym((x) => { for (const y of [98, 208]) { x.beginPath(); x.moveTo(98, y); x.lineTo(200, y + 96); x.lineTo(302, y); x.stroke(); } }),
    };
    this.haken = neu(400, (x) => { x.lineWidth = 46; x.beginPath(); x.moveTo(92, 212); x.lineTo(172, 290); x.lineTo(312, 122); x.stroke(); });
  }
  protected tat?: Tat;
  private nimm() { const t = this.tat; this.tat = undefined; return t; }
  /** Buchstabe mit Aktion; gestreckt wird von der Grundlinie aus. */
  private mitTat(t: Tat | undefined, i: number, n: number, ch: string, gr: number, l: Parameters<Motor['zeichen']>[2]) {
    if (!t) { this.m.zeichen(ch, gr, l); return; } const z = t(i, n), hoch = /[acemnorsuvwxzgpqy.,]/.test(ch) ? .26 : .355, sy = z.sy ?? 1;
    this.m.zeichen(ch, gr, {...l, x: l.x + (z.dx ?? 0), y: l.y + (z.dy ?? 0) - (sy - 1) * gr * hoch, sx: (l.sx ?? 1) * (z.sx ?? 1), sy: (l.sy ?? 1) * sy, rz: (l.rz ?? 0) + (z.rz ?? 0), ry: (l.ry ?? 0) + (z.ry ?? 0), farbe: z.farbe ?? l.farbe, alpha: (l.alpha ?? 1) * (z.alpha ?? 1), unscharf: (l.unscharf ?? 0) + (z.unscharf ?? 0)});
  }
  /** Schlauch: rund wirkender Strang aus drei Lagen (Schatten, Farbe, Glanz). */
  protected schlauch(p: [number, number][], d: number, c: Farbe, alpha = 1, z = 0) {
    const strich = (dk: number, off: number, farbe: Farbe, al: number) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); this.m.kasten({x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 + off, z, w: l + dk * .9, h: dk, r: dk / 2, rz: Math.atan2(b[1] - a[1], b[0] - a[0]), farbe, alpha: al}); } };
    strich(d, 0, misch(c, F.schwarz, .5), alpha); strich(d * .74, -d * .10, c, alpha); strich(d * .16, -d * .27, misch(c, F.weiss, .72), alpha);
  }
  /** Offener Rahmen aus vier Strichen. */
  protected rahmen(x: number, y: number, w: number, h: number, d: number, farbe: Farbe, alpha = 1) { for (const [dx, dy, bw, bh] of [[0, -h / 2, w + d, d], [0, h / 2, w + d, d], [-w / 2, 0, d, h], [w / 2, 0, d, h]]) this.m.kasten({x: x + dx, y: y + dy, w: bw, h: bh, r: 2, farbe, alpha}); }
  get motor() { return this.m; }
  abstract override zeichne(f: number): void;
  protected w(t: string, gr: number, y: number, o: {mitte?: number; punkt?: number; schrift?: Schrift} = {}) { return this.satz(t, gr, y, {punkt: 0, ...o}); }
  /** Größte Schrift, mit der der Text in die Breite passt (Hauptwörter ab 200 px). */
  protected passt(t: string, breite: number, max: number, schrift: Schrift = 'geist') { return Math.min(max, breite / this.m.breite(t, 1, schrift)); }
  protected kam(x: number, y: number, zoom: number, rz = 0) { this.m.kam = {x, y, zoom, rz}; }
  /** Wort steigt Buchstabe für Buchstabe aus einer Kante und geht nach oben hinaus. */
  protected hebe(s: Satz, f: number, ein: number, aus: number, farbe: Farbe, o: WortO = {}) {
    const tat = this.nimm(); if (f < ein || f > aus + 20 + s.b.length * 1.2) return; const st = o.stufe ?? 2; const frei = tat && f > ein + 30 + s.b.length * st && f < aus; if (!frei) this.m.schere({x: -20, y: s.y - s.gr * .98, w: W + 40, h: s.gr * 1.24});
    s.b.forEach((b, i) => { const a = raus(f, ein + i * st, 30), w = rein(f, aus + i * 1, 11); if (f < ein + i * st || w >= 1) return; this.mitTat(tat, i, s.b.length, b.ch, s.gr, {x: b.x, y: s.y + (1 - a) * s.gr * 1.15 - w * s.gr * 1.2, farbe, kreis: o.kreis, schrift: o.schrift, alpha: o.alpha}); });
    this.m.schere(null);
  }
  /** Wort kommt unscharf und etwas zu groß, rastet scharf ein; geht genauso schnell wieder. */
  protected scharf(s: Satz, f: number, ein: number, aus: number, farbe: Farbe, o: WortO = {}) {
    const tat = this.nimm(); if (f < ein || f > aus + 8) return; const a = raus(f, ein, 24), w = rein(f, aus, 8), st = o.stufe ?? .8, mx = o.mitte ?? 540, my = s.y - s.gr * .34;
    s.b.forEach((b, i) => { const e = raus(f, ein + i * st, 22), k = 1 + (1 - a) * .16 - w * .1; if (f < ein + i * st) return; this.mitTat(tat, i, s.b.length, b.ch, s.gr, {x: mx + (b.x + b.w / 2 - mx) * k - b.w / 2, y: my + (s.y - my) * k, sx: k, sy: k, farbe, unscharf: (1 - e) * 30 + w * 22, alpha: kl((f - ein - i * st) / 5) * (1 - w) * (o.alpha ?? 1), kreis: o.kreis, schrift: o.schrift}); });
  }
  /** Wort schlägt ein: kommt von vorn, staucht und federt. */
  protected knall(s: Satz, f: number, ein: number, aus: number, farbe: Farbe, o: WortO = {}) {
    const tat = this.nimm(); if (f < ein || f > aus + 9) return; const e = klein(f, ein), w = rein(f, aus, 9), k = mix(1.5, 1, e) * (1 - w * .35), mx = o.mitte ?? 540, my = s.y - s.gr * .34;
    s.b.forEach((b, i) => this.mitTat(tat, i, s.b.length, b.ch, s.gr, {x: mx + (b.x + b.w / 2 - mx) * k - b.w / 2, y: my + (s.y - my) * k, sx: k, sy: k, farbe, alpha: kl((f - ein) / 3) * (1 - w) * (o.alpha ?? 1), schrift: o.schrift, kreis: o.kreis}));
  }
  /** Tippen mit Cursor. Gibt die x-Stelle des Cursors zurück. */
  protected tippe(s: Satz, f: number, ein: number, takt: number, farbe: Farbe, o: WortO & {weg?: number; cursor?: Farbe} = {}) {
    let n = Math.min(s.b.length, Math.max(0, Math.floor((f - ein) / takt))); if (o.weg !== undefined && f > o.weg) n = Math.max(0, s.b.length - Math.floor((f - o.weg) / 1.6));
    s.b.forEach((b, i) => { if (i < n) this.m.zeichen(b.ch, s.gr, {x: b.x, y: s.y, farbe, schrift: o.schrift, kreis: o.kreis}); });
    const x = n ? s.b[n - 1].x + s.b[n - 1].w + s.gr * .06 : s.b[0].x; const tippt = f - ein < s.b.length * takt + 4 && f > ein; if (o.cursor && (tippt || Math.floor(f / 30) % 2 === 0)) this.m.kasten({x, y: s.y - s.gr * .34, w: Math.max(4, s.gr * .06), h: s.gr * .94, r: 3, farbe: o.cursor}); return x;
  }
  /** Drohne einschalten (Bahn) oder frontal stellen (ohne Angabe). */
  protected fliege(f = 0, st?: Station[]) { this.m.flug = st ? bahn(f, st) : undefined; return this.m.flug; }
  protected flach(farbe: Farbe, kreis?: Kreis) { const fl = this.m.flug; this.m.flug = undefined; this.flaeche(farbe, kreis); this.m.flug = fl; }
  private flaeche(farbe: Farbe, kreis?: Kreis) { const {x, y, zoom} = this.m.kam; this.m.kasten({x, y, w: (W + 60) / zoom, h: (H + 60) / zoom, farbe, kreis});
    // Kräftige Farben bekommen Studiolicht: oben heller, unten tiefer, gleicher Farbton
    if (Math.max(...farbe) - Math.min(...farbe) > .06) { this.m.kasten({x: x - 200 / zoom, y: y - 620 / zoom, w: 700 / zoom, h: 500 / zoom, r: 250 / zoom, weich: 620 / zoom, farbe: misch(farbe, F.weiss, .30), alpha: .55, kreis}); this.m.kasten({x: x + 160 / zoom, y: y + 1010 / zoom, w: 900 / zoom, h: 260 / zoom, r: 130 / zoom, weich: 560 / zoom, farbe: misch(farbe, [0, 0, 0], .6), alpha: .6, kreis}); } }
  /** Echte Bilder schweben um die Marke: springen aus der Mitte in den Raum, treiben, werden zurückgesogen. */
  protected umkreis(f: number, a: number, weg: number, k: Karte[], art: 'mitte' | 'vorbei' | 'seite' = 'mitte') { const zx = 540, zy = 900;
    k.map((q, i) => ({q, i})).sort((p, q) => (p.q.t ?? 1) - (q.q.t ?? 1)).forEach(({q, i}) => { const t0 = a + i * 4, e = gross(f, t0), w = rein(f, weg + i * 1.5, 16), t = q.t ?? 1; if (f < t0 || w >= 1) return; if (art !== 'mitte') { this.anflug(f, a, q, i, w, art); return; } const p = e * (1 - w), dr = (f - a) / 60, wi = .045 * t * dr, dx = q.x - zx, dy = q.y - zy, x = zx + (dx * Math.cos(wi) - dy * Math.sin(wi)) * p, y = zy + (dx * Math.sin(wi) + dy * Math.cos(wi)) * p + Math.sin(dr * 1.5 + i * 1.9) * 12 * t * p, s = mix(.12, 1 + .04 * t * dr, p);
      const b = {x, y, w: q.w * s, h: q.h * s, r: 30 * s, rz: (q.rz ?? 0) * p + (1 - e) * .5 * (i % 2 ? 1 : -1), ry: -(x - 540) / 540 * .42 * p, rx: (y - 960) / 960 * .22 * p, alpha: kl((f - t0) / 5) * (1 - kl(w * 1.4 - .4))}; this.m.schatten(b, .26, 50 * t, 34 * t); this.m.kasten({...b, bild: q.bild, fokus: q.fokus, unscharf: t > 1.2 ? 7 : t < .8 ? 5 : 0}); }); }
  /** vorbei: Karte kommt an der Kamera vorbei von hinten ins Bild. seite: Karte schwingt von außen herein. */
  private anflug(f: number, a: number, q: Karte, i: number, w: number, art: 'vorbei' | 'seite') {
    const t = q.t ?? 1, e = raus(f, a - 6 + i * 5, 46), dr = (f - a) / 60, r = 1 - e, s = i % 2 ? 1 : -1, v = art === 'vorbei', x = q.x + (q.x - 540) * (v ? 1.5 * r : 0) + (v ? 0 : (q.x < 540 ? -1100 : 1100) * r) + Math.sin(dr * 1.2 + i * 2) * 10 * t, y = q.y + (q.y - 960) * (v ? .5 * r : 0) + (v ? 0 : 260 * r * s) + Math.sin(dr * 1.5 + i * 1.9) * 12 * t;
    const b = {x: mix(x, x + (x - 540) * 1.6, w), y: mix(y, y + (y - 960) * .7, w), z: v ? 2000 * r + 900 * w : 500 * r + 900 * w, w: q.w * (1 + .03 * dr * t), h: q.h * (1 + .03 * dr * t), r: 30, rz: (q.rz ?? 0) + r * .5 * s, ry: -(q.x - 540) / 540 * .42 + (v ? r * .9 * s : -(q.x < 540 ? -1 : 1) * r * 1.3), rx: (q.y - 960) / 960 * .22 + (v ? r * .7 : 0), alpha: 1 - kl(w * 1.5 - .5)}; if (f < a - 6 + i * 5) return;
    this.m.schatten({...b, z: b.z - 40}, .26 * e, 50 * t, 34 * t); this.m.kasten({...b, bild: q.bild, fokus: q.fokus, unscharf: r * 26 + (t > 1.2 ? 7 : t < .8 ? 4 : 0)});
  }
  protected rundes(x: number, y: number, r: number, farbe: Farbe, o: {sx?: number; sy?: number; alpha?: number; kreis?: Kreis; weich?: number} = {}) { this.m.kasten({x, y, w: r * 2, h: r * 2, r, farbe, ...o}); }
  /** FOAV mit kleinem Satz darunter: der Punkt kommt vom Film, die Buchstaben schließen zu ihm auf. */
  protected foav(f: number, a: number, zeile: string, farbe: Farbe, klein2: Farbe, weg = 9999, y = 1010) {
    this.kam(540, y - 60, 1 + .035 * lauf(f, a, a + 190, EASE.drift) * (1 - rund(f, weg - 24, 24))); const s = this.satz('FOAV', 300, y); this.hebe(s, f, a, weg, farbe, {stufe: 3}); const gr = Math.min(62, this.passt(zeile, 860, 62)), z = this.w(zeile, gr, y + 140); let wort = 0;
    for (const b of z.b) { const t0 = a + 20 + wort * 5, e = raus(f, t0, 28); if (f >= t0) this.m.zeichen(b.ch, gr, {x: b.x, y: z.y + (1 - e) * 40 - rein(f, weg - 4, 10) * 60, farbe: klein2, alpha: kl((f - t0) / 10) * (1 - rein(f, weg - 4, 9))}); if (b.ch === ' ') wort++; }
    return s;
  }
  /** Freies Wort: linke Kante, Grundlinie, Größe (für Wörter, die wandern). */
  protected wort(t: string, x: number, y: number, gr: number, farbe: Farbe, o: {schrift?: Schrift; alpha?: number; unscharf?: number; kreis?: Kreis} = {}) { [...t].forEach((ch, i) => this.m.zeichen(ch, gr, {x: x + this.m.breite(t.slice(0, i), gr, o.schrift), y, farbe, ...o})); }
  protected mittig(t: string, x: number, y: number, gr: number, farbe: Farbe, o: {schrift?: Schrift; alpha?: number; unscharf?: number; kreis?: Kreis} = {}) { this.wort(t, x - this.m.breite(t, gr, o.schrift) / 2, y, gr, farbe, o); }
  private zeilen = new Map<string, {t: WebGLTexture; w: number; h: number}>();
  /** Ganze Zeile als eine Fläche (für lange Texte). y = Grundlinie. */
  protected zeile(t: string, x: number, y: number, gr: number, farbe: Farbe, alpha = 1, stil = '500') {
    const k = stil + t; let z = this.zeilen.get(k); if (!z) { const c = document.createElement('canvas'), g = c.getContext('2d')!, N = 110; g.font = `${stil} ${N}px Geist`.replace('Geist', this.m.familie); const w = Math.ceil(g.measureText(t).width) + 20; c.width = w; c.height = 160; g.font = `${stil} ${N}px Geist`.replace('Geist', this.m.familie); g.fillStyle = '#fff'; g.fillText(t, 10, 116); z = {t: this.m.textur(c), w, h: 160}; this.zeilen.set(k, z); }
    const s = gr / 110; this.m.form(z.t, z.w * s, z.h * s, {x: x + (z.w / 2 - 10) * s, y: y - 36 * s, farbe, alpha}); return (z.w - 20) * s;
  }
  protected zeileB(t: string, gr: number, stil = '500') { this.zeile(t, 0, 0, gr, F.weiss, 0, stil); return (this.zeilen.get(stil + t)!.w - 20) * gr / 110; }
  /** Fingertipp: Kreis legt sich auf, Ring läuft weg. */
  protected finger(f: number, t: number, x: number, y: number, farbe: Farbe = F.schwarz) { const a = raus(f, t - 16, 16), w = lauf(f, t + 8, t + 22), d = Math.exp(-Math.pow((f - t) / 5, 2)); if (f < t - 16 || f > t + 34) return; this.rundes(x, y + (1 - a) * 90, 46 * (1 - d * .22), farbe, {alpha: .28 * a * (1 - w)}); const r = raus(f, t, 30); if (f > t) { this.ring(x, y, 46 + r * 130, 10 * (1 - r), farbe, .4 * (1 - r)); } }
  /** Ring: außen r, Strichdicke d. */
  protected ring(x: number, y: number, r: number, d: number, farbe: Farbe, alpha = 1) { if (d < .3) return; this.m.kasten({x, y, w: r * 2, h: r * 2, r, farbe, alpha, hohl: d}); }
}
