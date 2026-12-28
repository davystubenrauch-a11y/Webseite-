import {EASE} from '../../tokens/foav-motion-tokens';
import {Film, PI, feder, kl, lauf, mix, type Satz} from '../stopp/film';
import {H, W, hex, type Farbe, type Kreis, type Motor, type Schrift} from '../stopp/motor';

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

type WortO = {schrift?: Schrift; stufe?: number; kreis?: Kreis; z?: number; mitte?: number; alpha?: number};
export type {Plan} from '../Stopp';
export abstract class Buehne extends Film {
  protected readonly stern: WebGLTexture; protected readonly haken: WebGLTexture;
  constructor(m: Motor) {
    super(m); const neu = (n: number, male: (x: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d')!; x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = x.lineCap = 'round'; male(x); return m.textur(c); };
    this.stern = neu(512, (x) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 98 : 214; x.lineTo(256 + Math.cos(a) * r, 268 + Math.sin(a) * r); } x.closePath(); x.lineWidth = 34; x.stroke(); x.fill(); });
    this.haken = neu(400, (x) => { x.lineWidth = 46; x.beginPath(); x.moveTo(92, 212); x.lineTo(172, 290); x.lineTo(312, 122); x.stroke(); });
  }
  get motor() { return this.m; }
  abstract override zeichne(f: number): void;
  protected w(t: string, gr: number, y: number, o: {mitte?: number; punkt?: number; schrift?: Schrift} = {}) { return this.satz(t, gr, y, {punkt: 0, ...o}); }
  /** Größte Schrift, mit der der Text in die Breite passt (Hauptwörter ab 200 px). */
  protected passt(t: string, breite: number, max: number, schrift: Schrift = 'geist') { return Math.min(max, breite / this.m.breite(t, 1, schrift)); }
  protected kam(x: number, y: number, zoom: number, rz = 0) { this.m.kam = {x, y, zoom, rz}; }
  /** Wort steigt Buchstabe für Buchstabe aus einer Kante und geht nach oben hinaus. */
  protected hebe(s: Satz, f: number, ein: number, aus: number, farbe: Farbe, o: WortO = {}) {
    if (f < ein || f > aus + 20 + s.b.length * 1.2) return; const st = o.stufe ?? 2; this.m.schere({x: -20, y: s.y - s.gr * .98, w: W + 40, h: s.gr * 1.24});
    s.b.forEach((b, i) => { const a = raus(f, ein + i * st, 30), w = rein(f, aus + i * 1, 11); if (f < ein + i * st || w >= 1) return; this.m.zeichen(b.ch, s.gr, {x: b.x, y: s.y + (1 - a) * s.gr * 1.15 - w * s.gr * 1.2, farbe, kreis: o.kreis, schrift: o.schrift, alpha: o.alpha}); });
    this.m.schere(null);
  }
  /** Wort kommt unscharf und etwas zu groß, rastet scharf ein; geht genauso schnell wieder. */
  protected scharf(s: Satz, f: number, ein: number, aus: number, farbe: Farbe, o: WortO = {}) {
    if (f < ein || f > aus + 8) return; const a = raus(f, ein, 24), w = rein(f, aus, 8), st = o.stufe ?? .8, mx = o.mitte ?? 540, my = s.y - s.gr * .34;
    s.b.forEach((b, i) => { const e = raus(f, ein + i * st, 22), k = 1 + (1 - a) * .16 - w * .1; if (f < ein + i * st) return; this.m.zeichen(b.ch, s.gr, {x: mx + (b.x + b.w / 2 - mx) * k - b.w / 2, y: my + (s.y - my) * k, sx: k, sy: k, farbe, unscharf: (1 - e) * 30 + w * 22, alpha: kl((f - ein - i * st) / 5) * (1 - w) * (o.alpha ?? 1), kreis: o.kreis, schrift: o.schrift}); });
  }
  /** Wort schlägt ein: kommt von vorn, staucht und federt. */
  protected knall(s: Satz, f: number, ein: number, aus: number, farbe: Farbe, o: WortO = {}) {
    if (f < ein || f > aus + 9) return; const e = klein(f, ein), w = rein(f, aus, 9), k = mix(1.5, 1, e) * (1 - w * .35), mx = o.mitte ?? 540, my = s.y - s.gr * .34;
    for (const b of s.b) this.m.zeichen(b.ch, s.gr, {x: mx + (b.x + b.w / 2 - mx) * k - b.w / 2, y: my + (s.y - my) * k, sx: k, sy: k, farbe, alpha: kl((f - ein) / 3) * (1 - w) * (o.alpha ?? 1), schrift: o.schrift, kreis: o.kreis});
  }
  /** Tippen mit Cursor. Gibt die x-Stelle des Cursors zurück. */
  protected tippe(s: Satz, f: number, ein: number, takt: number, farbe: Farbe, o: WortO & {weg?: number; cursor?: Farbe} = {}) {
    let n = Math.min(s.b.length, Math.max(0, Math.floor((f - ein) / takt))); if (o.weg !== undefined && f > o.weg) n = Math.max(0, s.b.length - Math.floor((f - o.weg) / 1.6));
    s.b.forEach((b, i) => { if (i < n) this.m.zeichen(b.ch, s.gr, {x: b.x, y: s.y, farbe, schrift: o.schrift, kreis: o.kreis}); });
    const x = n ? s.b[n - 1].x + s.b[n - 1].w + s.gr * .06 : s.b[0].x; const tippt = f - ein < s.b.length * takt + 4 && f > ein; if (o.cursor && (tippt || Math.floor(f / 30) % 2 === 0)) this.m.kasten({x, y: s.y - s.gr * .34, w: Math.max(4, s.gr * .06), h: s.gr * .94, r: 3, farbe: o.cursor}); return x;
  }
  protected flach(farbe: Farbe, kreis?: Kreis) { this.m.kasten({x: this.m.kam.x, y: this.m.kam.y, w: (W + 60) / this.m.kam.zoom, h: (H + 60) / this.m.kam.zoom, farbe, kreis}); }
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
  protected ring(x: number, y: number, r: number, d: number, farbe: Farbe, alpha = 1) { if (d < .3) return; this.m.kasten({x, y, w: r * 2, h: r * 2, r, farbe, alpha, kreis: {x: 540 + (x - this.m.kam.x) * this.m.kam.zoom, y: 960 + (y - this.m.kam.y) * this.m.kam.zoom, r: Math.max(0, r - d) * this.m.kam.zoom, weich: 1.2}}); }
}
