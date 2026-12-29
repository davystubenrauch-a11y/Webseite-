import {EASE, LVOR} from '../../tokens/foav-motion-tokens';
import {H, Motor, W, hex, type Farbe, type Kreis, type Schrift} from './motor';

/** „Stopp“ (KI-Werbevideos): Der blaue Punkt ist Daumen, Satzpunkt, Ball, Kugel, Play-Knopf, Abspielkopf und am Ende der Punkt hinter FOAV. */
export const T = LVOR.stopp;
export const WEISS = hex('#FAFAFA'), DUNKEL = hex('#0A0B0E'), GRAU = hex('#6E6E73'), HELL = hex('#F4F5F7'), LINIE = hex('#2A2C33');
export const PI = Math.PI;
export const kl = (v: number) => Math.min(1, Math.max(0, v)); export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const lauf = (f: number, a: number, b: number, e: (t: number) => number = EASE.out) => e(kl((f - a) / (b - a)));
/** Feder von 0 auf 1: hz = Schwingungen pro Sekunde, d = Dämpfung (1 = kein Überschwingen). */
export const feder = (f: number, a: number, hz = 2.6, d = 0.55) => { const t = (f - a) / 60; if (t <= 0) return 0; const w = hz * 2 * PI; if (d >= 1) return 1 - Math.exp(-w * t) * (1 + w * t); const wd = w * Math.sqrt(1 - d * d); return 1 - Math.exp(-d * w * t) * (Math.cos(wd * t) + (d * w / wd) * Math.sin(wd * t)); };
/** Stoß, der ausschwingt. */
export const stoss = (f: number, a: number, ab = 8, w = 3) => (f <= a ? 0 : Math.exp(-(f - a) / ab) * Math.sin((f - a) / w));
export const hopp = (p: number) => 4 * p * (1 - p);

export const pfad = (clip: string, n: number) => `studio/stopp/${clip}/${String(Math.round(n)).padStart(3, '0')}.jpg`;
const FILM0 = 606; const nF = (f: number) => Math.min(303, Math.max(1, Math.floor(f) - FILM0 + 1));
export const nM = (f: number) => Math.min(368, Math.max(1, 20 + Math.floor(f) - T.k2));
export const nK = (f: number) => Math.min(158, Math.max(1, 6 + Math.floor(f) - T.k3));
export const FEST = [...Array.from({length: 24}, (_, k) => pfad('ring', k + 1)), pfad('fahrt', 1)];
export const bilderFuer = (f: number) => [...(f >= FILM0 - 8 && f < T.k2 + 45 ? [pfad('fahrt', nF(f))] : []), ...(f >= T.k2 - 2 && f < T.marke + 4 ? [pfad('milch', nM(f))] : []), ...(f >= T.k3 - 2 && f < T.voll + 40 ? [pfad('makro', nK(f))] : [])];

export type B = {ch: string; x: number; w: number};
export type Satz = {b: B[]; px: number; py: number; pr: number; gr: number; y: number; breite: number};
export type Dot = {x: number; y: number; r: number; sx?: number; sy?: number; rz?: number};

export class Film {
  /** Stellschrauben für Filme, die Szenen von hier übernehmen (siehe `gedreht.ts`). */
  protected knopf = true; protected idx(f: number) { return nF(f); }
  protected einstieg(f: number) { const g = feder(f, FILM0 - 12, 1.9, .7); return {y: mix(860, 780, g), w: 600 * mix(.26, 1, g), h: 1066 * mix(.26, 1, g), r: 46}; }
  protected saetze = new Map<string, Satz>(); private zeiger: WebGLTexture; private dreieck: WebGLTexture;
  constructor(protected m: Motor) {
    const c = document.createElement('canvas'); c.width = 240; c.height = 300; const x = c.getContext('2d')!; const pf = new Path2D('M30 20 L30 226 L78 182 L112 262 L150 246 L116 168 L182 164 Z');
    x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 16; x.shadowOffsetY = 8; x.lineJoin = 'round'; x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 24; x.stroke(pf); x.shadowColor = 'transparent'; x.fillStyle = '#0A0B0E'; x.fill(pf); this.zeiger = m.textur(c);
    const d = document.createElement('canvas'); d.width = d.height = 200; const y = d.getContext('2d')!; y.fillStyle = y.strokeStyle = '#fff'; y.lineJoin = 'round'; y.lineWidth = 26; const p = new Path2D('M72 52 L72 148 L154 100 Z'); y.stroke(p); y.fill(p); this.dreieck = m.textur(d);
  }
  /** Wort mittig setzen, der blaue Punkt gehört zur Breite. */
  protected satz(t: string, gr: number, y: number, o: {mitte?: number; punkt?: number; schrift?: Schrift} = {}): Satz {
    const k = [t, gr, y, o.mitte, o.punkt, o.schrift].join('|'); const da = this.saetze.get(k); if (da) return da;
    const pr = gr * 0.104, luecke = o.punkt ?? gr * 0.045 + pr * 2, br = this.m.breite(t, gr, o.schrift), x0 = (o.mitte ?? 540) - (br + luecke) / 2;
    const b = [...t].map((ch, i) => { const a = this.m.breite(t.slice(0, i), gr, o.schrift) + (/[tf][.,]$/.test(t.slice(0, i + 1)) ? gr * .04 : 0), e = this.m.breite(t.slice(0, i + 1), gr, o.schrift); return {ch, x: x0 + a, w: e - a}; });
    const s = {b, px: x0 + br + luecke - pr, py: y - pr, pr, gr, y, breite: br}; this.saetze.set(k, s); return s;
  }
  protected punkt(d: Dot, z: number, alpha = 1, kreis?: Kreis) { this.m.kasten({x: d.x, y: d.y, w: d.r * 2, h: d.r * 2, r: d.r, sx: d.sx, sy: d.sy, rz: d.rz, seide: 1, kugel: 1, zeit: z, alpha, kreis}); }
  /** Buchstaben klappen von unten herein bzw. nach oben hinaus. */
  protected klapp(s: Satz, f: number, ein: number, aus: number, farbe: Farbe, o: {kreis?: Kreis; stufe?: number; schrift?: Schrift; seide?: number; von?: number; bis?: number} = {}) {
    const st = o.stufe ?? 1.7;
    s.b.forEach((b, i) => { if (i < (o.von ?? 0) || i >= (o.bis ?? 99)) return; const a = feder(f, ein + i * st, 2.9, 0.62), w = lauf(f, aus + i * st * .7, aus + i * st * .7 + 13, EASE.in); if (f < ein + i * st || w >= 1) return;
      this.m.zeichen(b.ch, s.gr, {x: b.x, y: s.y + (1 - a) * s.gr * .72 - w * s.gr * .7, rx: (1 - a) * 1.25 - w * 1.35, alpha: kl((f - ein - i * st) / 7) * (1 - w * w), farbe, kreis: o.kreis, schrift: o.schrift, seide: o.seide, zeit: f / 60}); });
  }
  protected grund(farbe: Farbe, kreis?: Kreis) { this.m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, farbe, kreis}); }
  protected zeigen(x: number, y: number, druck: number, alpha: number) { const s = .46 * (1 - druck * .18); this.m.stempel(this.zeiger, 240, 300, {x: x + 90 * s, y: y + 130 * s, sx: s, sy: s, alpha}); }

  /** Standbilder gibt es nicht: Die Kamera kriecht immer ein wenig. */
  protected atem(f: number, a: number, b: number, um = 960) { this.m.kam = {x: 540, y: um, zoom: 1 + .055 * lauf(f, a, b, EASE.drift) * (1 - lauf(f, b, b + 22, EASE.inOut)), rz: 0}; }

  zeichne(f: number) {
    if (f < T.warum) this.feed(f);
    else if (f >= T.wisch) this.feed(f - T.frames);
    else if (f < T.bew + 120) this.fragen(f);
    else if (f < T.film - 24) this.foto(f);
    else if (f < T.voll) this.film(f);
    else this.schluss(f);
  }

  /** 0–2,5 s: Wörter im Feed. Zeile −1 ist FOAV, damit die Schleife schließt. */
  protected feed(f: number) {
    const m = this.m, A = 420, ZIEL = 10; const zeile = (k: number) => (k === -1 ? this.satz('FOAV', 300, 0) : k >= ZIEL ? this.satz('Stopp', 290, 0) : this.satz('Weiter', 280, 0));
    const wisch = [[-14, 1], [20, 1], [40, 2]] as const; let s = -1; for (const [a, n] of wisch) s += n * lauf(f, a, a + 24);
    s += (ZIEL - 3) * Math.pow(kl((f - 60) / (T.stopp - 60)), 1.7) + .16 * stoss(f, T.stopp, 6, 3.6);
    const daumen = wisch.reduce((v, [a]) => v + (f > a - 5 ? hopp(kl((f - a + 5) / 22)) : 0), 0);
    const kreis: Kreis = {x: this.satz('Stopp', 290, 0).px, y: 1020, r: lauf(f, T.stopp + 1, T.stopp + 34, EASE.inOut) * 1750, weich: 14}; const kipp = f > T.stopp + 1;
    this.grund(WEISS); if (kipp) this.grund(DUNKEL, {...kreis, innen: true});
    const nachbar = lauf(f, -14, -6); if (f > T.stopp) this.atem(f, T.stopp, T.bew - 14, 1000);
    for (let k = -1; k <= ZIEL + 2; k++) {
      const d = k - s; if (Math.abs(d) > 3.2 || (k > ZIEL && kipp)) continue; const q = zeile(k), y = 1040 + d * A, nah = 1 - lauf(Math.abs(d), .1, .75, EASE.inOut), al = (k === -1 ? nah : mix(.13 * nachbar, 1, nah));
      q.b.forEach((b, i) => { const fern = (q.b.length - 1 - i), z = k === ZIEL && f > T.stopp ? stoss(f, T.stopp + fern * 1.6, 7, 2.7) : 0;
        const l = {x: b.x + z * 16, y: y - Math.abs(z) * 46, rx: d * -.42, rz: z * .10, alpha: al, z: -Math.abs(d) * 60};
        if (kipp && k === ZIEL) { m.zeichen(b.ch, q.gr, {...l, farbe: DUNKEL, kreis}); m.zeichen(b.ch, q.gr, {...l, farbe: HELL, kreis: {...kreis, innen: true}}); } else m.zeichen(b.ch, q.gr, {...l, farbe: DUNKEL, kreis: kipp ? kreis : undefined}); });
      if (k === -1) this.unterzeile(y + 132, 9999, nah);
    }
    const k0 = Math.floor(kl((s + 1) / 11.999) * 11.999) - 1, p = kl(s - k0), a = zeile(Math.min(ZIEL, k0)), b = zeile(Math.min(ZIEL, k0 + 1)); const px = mix(a.px, b.px, p), r = mix(a.pr, b.pr, p);
    // Vor dem Aufprall holt der Punkt aus und fällt genau auf Stopp
    const fall = f > 62 ? (f < T.stopp ? 1 - Math.pow(kl((f - 72) / (T.stopp - 72)), 2.4) : 0) * lauf(f, 62, 74) : 0, platt = f > T.stopp ? Math.exp(-(f - T.stopp) / 5) * Math.cos((f - T.stopp) / 2.6) : 0;
    const y = 1040 - r - daumen * 300 - fall * 620; const st = Math.min(.5, daumen * .28 + (f > 74 && f < T.stopp ? .4 : 0));
    this.punkt({x: px, y: y + Math.max(0, platt) * r * .4, r, sx: 1 - st * .5 + platt * .55, sy: 1 + st - platt * .42}, f / 60);
  }
  protected unterzeile(y: number, f: number, alpha = 1, farbe = GRAU) { const t = 'Aus deinem Foto wird ein Film.', s = this.satz(t, 58, y, {punkt: 0}); let w = 0; s.b.forEach((b) => { const a = feder(f, w * 3.5, 2.2, .8); this.m.zeichen(b.ch, 58, {x: b.x, y: y + (1 - a) * 46, alpha: alpha * kl((f - w * 3.5) / 9), farbe}); if (b.ch === ' ') w++; }); }

  /** Fragezeichen wächst aus dem Punkt heraus. */
  protected frage(x: number, y: number, gr: number, p: number, z: number, kreis?: Kreis) {
    if (p <= 0) return; const N = 150, R = gr * .175, cy = -gr * .545; const pt = (t: number): [number, number] => { if (t < .16) return [0, -gr * mix(.19, .27, t / .16)]; if (t < .34) { const u = (t - .16) / .18, a = 52 * PI / 180, e = [R * Math.cos(a), cy + R * Math.sin(a)], s = -gr * .27, c = [0, -gr * .355]; return [2 * u * (1 - u) * c[0] + u * u * e[0], (1 - u) * (1 - u) * s + 2 * u * (1 - u) * c[1] + u * u * e[1]]; } const a = mix(52, -188, (t - .34) / .66) * PI / 180; return [R * Math.cos(a), cy + R * Math.sin(a)]; };
    for (let i = 0; i <= N * p; i++) { const [dx, dy] = pt(i / N), q = i / N; this.m.kasten({x: x + dx, y: y + dy, w: gr * .13, h: gr * .13, r: gr, farbe: [mix(.006, .10, q), mix(.09, .42, q), mix(.85, 1, q)], zeit: z, kreis}); }
  }

  /** 2,5–5,5 s: „Warum?“ und der Ball, der „Bewegung“ schreibt. */
  protected fragen(f: number) {
    const m = this.m, st = this.satz('Stopp', 290, 1040), wa = this.satz('Warum', 226, 1030, {punkt: 226 * .46}), wx = wa.b[4].x + wa.b[4].w + 226 * .235, be = this.satz('Bewegung', 188, 1030); const S0 = T.bew + 15, SCH = 10;
    const kreis: Kreis = {x: wx, y: wa.py, r: lauf(f, T.bew - 4, T.bew + 26, EASE.inOut) * 1750, weich: 14}; const hell = f > T.bew - 4;
    this.grund(DUNKEL); if (hell) this.grund(WEISS, {...kreis, innen: true});
    if (f < T.bew + 20) this.atem(f, T.stopp, T.bew - 14, 1000);
    this.klapp(st, f, -99, T.warum, HELL);
    // Warum: am Ende saugt der Punkt die Buchstaben ein
    wa.b.forEach((b, i) => { const ein = T.warum + 5 + i * 2.2; if (f < ein) return; const a = feder(f, ein, 2.8, .58), sog = lauf(f, T.bew - 12 + (4 - i) * 1.6, T.bew + 2 + (4 - i) * 1.6, EASE.in); if (sog >= 1) return;
      m.zeichen(b.ch, wa.gr, {x: mix(b.x, wx - b.w / 2, sog), y: wa.y + (1 - a) * 170 - sog * 20, rx: (1 - a) * 1.3, sx: 1 - sog * .9, sy: 1 - sog * .8, alpha: kl((f - ein) / 6), farbe: HELL}); });
    const fp = lauf(f, T.warum + 16, T.warum + 36, EASE.inOut) * (1 - lauf(f, T.bew - 12, T.bew, EASE.in)); const wank = stoss(f, T.warum + 34, 9, 3.2) * .1; this.frage(wx + wank * 40, wa.py, wa.gr, fp, f / 60);
    // Ball: springt nach vorn und schlägt jeden Buchstaben ins Bild
    const oben = (i: number) => be.y - be.gr * (i === 0 ? .715 : .53) - be.pr; const halt = [...be.b.map((b, i) => ({t: S0 + i * SCH, x: b.x + b.w / 2, y: oben(i)})), {t: S0 + 8 * SCH, x: be.px, y: be.py}];
    be.b.forEach((b, i) => { const t0 = halt[i].t - 2; if (f < t0) return; const a = feder(f, t0, 4.2, .42), welle = f > S0 + 82 ? Math.sin(kl((f - S0 - 82 - i * 2) / 16) * PI) : 0; const weg = lauf(f, T.gross - 2, T.gross + 20, EASE.in), rx = b.x + b.w / 2 - 540;
      m.zeichen(b.ch, be.gr, {x: b.x + weg * rx * 1.5, y: be.y + (1 - a) * 88 - welle * 34, sy: .25 + .75 * a, sx: 1.25 - .25 * a, rz: weg * rx * .0014, alpha: kl((f - t0) / 3) * (1 - weg), farbe: DUNKEL}); });
    let d: Dot = {x: wx, y: wa.py, r: wa.pr};
    if (f < T.warum + 14) { const p = lauf(f, T.warum - 1, T.warum + 14, EASE.inOut); d = {x: mix(st.px, wx, p), y: mix(st.py, wa.py, p) - hopp(p) * 150, r: mix(st.pr, wa.pr, p)}; }
    else if (f >= T.bew - 2) { const q = [{t: T.bew - 2, x: wx, y: wa.py}, ...halt]; let i = 0; while (i < q.length - 2 && f >= q[i + 1].t) i++; const a = q[i], b = q[i + 1], p = kl((f - a.t) / (b.t - a.t)), hoch = i === 0 ? 330 : i === q.length - 2 ? 130 : 96; const nahe = Math.min(p, 1 - p), pl = Math.max(0, 1 - nahe * 9) * .34 * (i === 0 && p < .5 ? 0 : 1);
      d = {x: mix(a.x, b.x, p), y: mix(a.y, b.y, p) - hopp(p) * hoch, r: mix(wa.pr, be.pr, lauf(f, T.bew, T.bew + 15)), sx: 1 + pl * .8, sy: 1 - pl}; const e = f - halt[8].t; if (e > 0) { const g = Math.exp(-e / 5) * Math.cos(e / 2.6); d.sx = 1 + g * .4; d.sy = 1 - g * .34; } }
    if (f >= T.gross - 8) { const p = feder(f, T.gross - 2, 1.75, .66), aus = lauf(f, T.gross - 8, T.gross - 2); m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, seide: 1, ton: 1, zeit: f / 90, alpha: lauf(f, T.gross - 2, T.gross + 26, EASE.inOut)}); // Nebel
      const alt = be; alt.b.forEach((b, i) => { const weg = lauf(f, T.gross - 2, T.gross + 20, EASE.in), rx = b.x + b.w / 2 - 540; if (f > T.gross - 2) m.zeichen(b.ch, alt.gr, {x: b.x + weg * rx * 1.5, y: alt.y, rz: weg * rx * .0014, alpha: 1 - weg, farbe: DUNKEL}); void i; });
      d = {x: mix(be.px, 540, p), y: mix(be.py, 800, p), r: mix(be.pr * (1 - aus * .25 * (1 - kl(p * 4))), 330, p)}; this.wellen(f, lauf(f, T.gross + 14, T.gross + 34)); if (p > .4) m.schatten({x: d.x, y: d.y, w: d.r * 1.8, h: d.r * 1.8, r: d.r}, .35 * kl(p * 2 - .8), 90, 90); }
    this.punkt(d, f / 60);
  }

  protected wellen(f: number, a: number) { if (a > .01) for (let k = 0; k < 5; k++) { const p: [number, number][] = []; for (let i = 0; i <= 60; i++) { const u = i / 60, h = Math.sin(u * PI); p.push([u * 1120 - 20, 800 + (k - 2) * 16 * h + Math.sin(u * 6 + f / 22 + k * .28) * 74 * (.3 + h) + Math.sin(u * 11 - f / 31 + k * .5) * 26]); } this.m.linie(p, 2.2, [.02, .09, .55], a * (.5 - Math.abs(k - 2) * .13)); } }

  protected fenster(o: {x: number; y: number; w: number; h: number; r: number; bild: string; seide?: number; kugel?: number; mix?: number; f: number; ry?: number; rz?: number; schatten?: number; rand?: number; kreis?: Kreis; fokus?: [number, number]; zoom?: number}) {
    if (!o.kreis && (o.schatten ?? .4) > 0) this.m.schatten({x: o.x, y: o.y, w: o.w * .94, h: o.h * .96, r: o.r, ry: o.ry, rz: o.rz}, o.schatten ?? .4, 80, 56);
    this.m.kasten({x: o.x, y: o.y, w: o.w, h: o.h, r: o.r, seide: o.seide ?? 0, kugel: o.kugel ?? 0, zeit: o.f / 60, bild: o.bild, bildMix: o.mix ?? 1, ry: o.ry, rz: o.rz, rand: o.rand, kreis: o.kreis, fokus: o.fokus, zoom: o.zoom});
  }

  /** 5,5–10 s: Kugel, Foto, Klick, Bilderrad. */
  protected foto(f: number) {
    const m = this.m, FW = 600, FH = 1066, FY = 780; const p = feder(f, T.foto, 2.1, .6), k = T.klick; const s = this.satz('Ein Foto', 200, 1530), z = this.satz('24 Bilder', 200, 1530);
    m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, seide: 1, ton: 1, zeit: f / 90}); this.wellen(f, 1 - lauf(f, T.foto + 40, T.klick, EASE.inOut) * .6);
    const kreis: Kreis = {x: 540, y: FY, r: lauf(f, k + 2, k + 36, EASE.inOut) * 1750, weich: 14}; if (f > k + 2) this.grund(DUNKEL, {...kreis, innen: true});
    if (f > k) m.kasten({x: 540, y: FY, w: 1900, h: 1500, r: 700, farbe: [.004, .05, .5], weich: 520, alpha: .5 * lauf(f, k + 30, k + 70), kreis: {...kreis, innen: true}});
    // Schrift
    for (const [fa, kr] of [[DUNKEL, f > k + 2 ? kreis : undefined], [HELL, {...kreis, innen: true}]] as [Farbe, Kreis | undefined][]) { if (kr?.innen && f <= k + 2) continue; this.klapp(s, f, T.foto + 14, k + 6, fa, {kreis: kr}); }
    if (f > k + 12) { const n = Math.round(mix(1, 24, lauf(f, k + 16, k + 66, EASE.inOut))), t = String(n).padStart(2, ' '); this.klapp(z, f, k + 14, T.film - 14, HELL, {von: 2}); [0, 1].forEach((i) => { const a = feder(f, k + 14 + i * 1.7, 2.9, .62), w = lauf(f, T.film - 14, T.film - 1, EASE.in), b = z.b[i], bw = m.breite(t[i], 200); m.zeichen(t[i], 200, {x: b.x + b.w - bw, y: z.y + (1 - a) * 144 - w * 140, rx: (1 - a) * 1.25 - w * 1.35, alpha: kl((f - k - 14) / 7) * (1 - w * w), farbe: HELL}); }); }
    // Bilderrad: 24 Bilder des Films als Kranz, das vorderste war eben noch das Foto
    const auf = lauf(f, k + 9, k + 62, EASE.inOut), klein = lauf(f, k + 5, k + 46, EASE.inOut), dreh = .0055 * Math.max(0, f - k - 16) + (f > k + 56 ? .0024 * Math.pow(f - k - 56, 2) : 0), weit = lauf(f, FILM0 - 14, FILM0 + 12, EASE.in);
    if (f < k + 6) {
      const heb = f > T.foto + 20 ? Math.sin((f - T.foto) / 24) * 5 : 0, druck = Math.exp(-Math.pow((f - k - 1) / 3.2, 2)); const g = 1 - druck * .035;
      this.fenster({x: 540, y: mix(800, FY, p) + heb, w: mix(660, FW, p) * g, h: mix(660, FH, p) * g, r: mix(330, 46, kl(p)), seide: 1 - lauf(f, T.foto + 4, T.foto + 24), kugel: 1 - lauf(f, T.foto, T.foto + 12), mix: lauf(f, T.foto + 3, T.foto + 24, EASE.inOut), bild: pfad('fahrt', 1), f, ry: (1 - kl(p)) * lauf(f, T.foto, T.foto + 6) * .9, rz: stoss(f, T.foto + 4, 8, 4) * .05, zoom: 1 + .12 * (1 - lauf(f, T.foto, T.foto + 60))});
    } else {
      const R = 520 * (1 + weit * 2.2), kippen = .62 * auf * (1 - weit * .6), kw = mix(FW, 138, klein), kh = mix(FH, 245, klein), yM = FY + 20; const karten = Array.from({length: 24}, (_, i) => { const a = ((i / 24) * 2 * PI) * auf + dreh, zt = Math.cos(a) * R * auf - R * auf + (klein * 200), xt = Math.sin(a) * R * auf; return {i, a, x: 540 + xt, z: zt * Math.cos(kippen) , y: yM + (zt - klein * 200 + R * auf) * Math.sin(kippen) * .62}; });
      karten.sort((a, b) => a.z - b.z || b.i - a.i); for (const c of karten) { const hinten = Math.cos(c.a) < 0; if (auf < .01 && c.i > 0) continue; m.kasten({x: c.x, y: c.y + Math.sin(c.i * 1.7 + f / 14) * 7 * auf, z: c.z, w: kw, h: kh, r: mix(46, 16, klein), ry: c.a, rx: kippen * .35, bild: pfad('ring', c.i + 1), dunkel: (hinten ? .62 : .3 * (1 - Math.max(0, Math.cos(c.a)))) * auf, rand: .5 * klein, alpha: 1 - weit}); }
      if (f >= FILM0 - 12) { const g = feder(f, FILM0 - 12, 1.9, .7); this.fenster({x: 540, y: mix(yM + 60, FY, g), w: FW * mix(.26, 1, g), h: FH * mix(.26, 1, g), r: 46 * mix(.4, 1, g), bild: pfad('fahrt', this.idx(f)), f, mix: 1, rand: .5}); }
    }
    // Punkt: Satzpunkt, Play-Knopf, wieder Satzpunkt
    if (!this.knopf) return;
    const ein = T.foto + 32, sp = k - 34; let d: Dot = {x: s.px, y: s.py, r: s.pr};
    if (f < sp) { if (f > ein) { const t = f - ein, q = kl(t / 9); d.y -= (1 - q * q) * 260; const g = t > 9 ? Math.exp(-(t - 9) / 5) * Math.cos((t - 9) / 2.6) : 0; d.sx = 1 + g * .4; d.sy = 1 - g * .34; this.punkt(d, f / 60, kl(t / 4)); } }
    else if (f < k + 8) { const q = lauf(f, sp, sp + 17, EASE.inOut), gr = feder(f, sp + 10, 2.6, .5), druck = Math.exp(-Math.pow((f - k - 1) / 3.2, 2)); d = {x: mix(s.px, 540, q), y: mix(s.py, FY, q) - hopp(q) * 110, r: mix(s.pr, 82, kl(gr) + Math.max(0, gr - 1)) * (1 - .2 * druck)}; if (q > .8) m.schatten({x: d.x, y: d.y, w: d.r * 2, h: d.r * 2, r: d.r}, .4, 40, 22); this.punkt(d, f / 60); const tg = feder(f, sp + 16, 3, .55); m.stempel(this.dreieck, 200, 200, {x: d.x, y: d.y, sx: d.r / 118 * tg, sy: d.r / 118 * tg, alpha: kl(tg * 2)}); }
    else { const q = lauf(f, k + 8, k + 28, EASE.inOut), e = f - k - 28, g = e > 0 ? Math.exp(-e / 5) * Math.cos(e / 2.6) : 0; d = {x: mix(540, z.px, q), y: mix(FY, z.py, q) - hopp(q) * 60, r: mix(66, z.pr, q), sx: 1 + g * .4, sy: 1 - g * .34}; this.punkt(d, f / 60); }
    if (f > k - 30 && f < k + 22) { const a = lauf(f, k - 30, k - 6, EASE.inOut), w = lauf(f, k + 8, k + 22, EASE.in); this.zeigen(mix(980, 566, a) + w * 260, mix(1500, FY + 26, a) + Math.sin(a * PI) * 40 + w * 380, Math.exp(-Math.pow((f - k) / 3, 2)), kl((f - k + 30) / 6) * (1 - w)); }
  }

  /** 10–15 s: laufender Film, Zeitleiste, Formate. */
  protected film(f: number) {
    const m = this.m, FY = 780, a2 = feder(f, T.k2 + 1, 2.3, .62), a3 = feder(f, T.k3 + 1, 2.3, .62), e0 = this.einstieg(f); const px = [345, 540, 735], PY = 1690;
    const k2: Kreis = {x: px[1], y: PY, r: lauf(f, T.k2 + 1, T.k2 + 34, EASE.inOut) * 2200, weich: 14}, k3: Kreis = {x: px[2], y: PY, r: lauf(f, T.k3 + 1, T.k3 + 34, EASE.inOut) * 2200, weich: 14}; const z2 = f > T.k2 + 1, z3 = f > T.k3 + 1;
    this.grund(DUNKEL); m.kasten({x: 540, y: FY, w: 1900, h: 1500, r: 700, farbe: [.004, .05, .5], weich: 520, alpha: .5}); if (z2) this.grund(WEISS, {...k2, innen: true}); if (z3) m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, seide: 1, zeit: f / 80 + 4, kreis: {...k3, innen: true}});
    const b = mix(mix(600, 820, a2), 960, a3), h = mix(mix(1066, 820, a2), 540, a3), r = 46, y = mix(mix(FY, 800, a2), 830, a3); const rz = stoss(f, T.k2 + 2, 8, 4) * .035 - stoss(f, T.k3 + 2, 8, 4) * .035, ry = stoss(f, T.k2 + 2, 10, 5) * .22 - stoss(f, T.k3 + 2, 10, 5) * .22;
    const w0 = {x: 540, y: f < T.k2 ? e0.y : y, w: f < T.k2 ? e0.w : b, h: f < T.k2 ? e0.h : h, r: f < T.k2 ? e0.r : r, f, rz, ry, rand: .5}; const o2 = lauf(f, T.k2 + 3, T.k2 + 30, EASE.inOut) * 1050, o3 = lauf(f, T.k3 + 3, T.k3 + 30, EASE.inOut) * 1050; const mi = {x: 540, y: w0.y + h / 2, weich: 5};
    this.fenster({...w0, bild: f < T.k2 + 34 ? pfad('fahrt', this.idx(f)) : pfad('milch', nM(f)), fokus: [.5, .55]});
    if (z2 && f < T.k2 + 34) this.fenster({...w0, bild: pfad('milch', nM(f)), fokus: [.5, .62], kreis: {...mi, r: o2, innen: true}});
    else if (z2 && f < T.k3 + 34) this.fenster({...w0, bild: pfad('milch', nM(f)), fokus: [.5, .62], schatten: 0});
    if (z3) this.fenster({...w0, bild: pfad('makro', nK(f)), fokus: [.5, .6], kreis: f < T.k3 + 34 ? {...mi, r: o3, innen: true} : undefined, schatten: 0});
    // Schrift: Ein Film → Für Reels / Beiträge / Websites
    const e1 = this.satz('Ein', 200, 1530), eB = m.breite('Ein ', 200), fB = m.breite('Film', 236, 'serif'), ges = eB + fB + 200 * .045 + 200 * .208, x0 = 540 - ges / 2; const ein: Satz = {...e1, b: e1.b.map((q) => ({...q, x: q.x - e1.b[0].x + x0}))}, fi0 = this.satz('Film', 236, 1530, {schrift: 'serif', punkt: 0}), fi: Satz = {...fi0, b: fi0.b.map((q) => ({...q, x: q.x - fi0.b[0].x + x0 + eB}))}, fpx = x0 + ges - 20.8;
    this.klapp(ein, f, T.film - 6, T.format - 2, HELL); this.klapp(fi, f, T.film - 1, T.format, HELL, {schrift: 'serif', stufe: 2.4});
    const wort = (t: string, a: number, w: number, fa: Farbe, kr?: Kreis) => { const s = this.satz(t, 150, 1500, {punkt: 0}); this.klapp(s, f, a, w, fa, {kreis: kr, stufe: 1.1}); };
    wort('Für Reels', T.format + 6, T.k2, HELL, z2 ? k2 : undefined); wort('Für Beiträge', T.k2 + 8, T.k3, DUNKEL, z3 ? k3 : undefined); wort('Für Websites', T.k3 + 8, T.voll - 2, WEISS);
    // Zeitleiste wird zur Pille mit drei Formaten
    const zl = lauf(f, T.film + 8, T.film + 30), pi = feder(f, T.format - 4, 2.5, .68), weg = lauf(f, T.voll - 10, T.voll + 6, EASE.in), hellP = lauf(f, T.k2 + 6, T.k2 + 22, EASE.inOut) * (1 - lauf(f, T.k3 + 4, T.k3 + 18, EASE.inOut));
    if (zl > 0) { const yy = mix(1660, PY, kl(pi)) + weg * 260; const fa: Farbe = [mix(LINIE[0], .8, hellP), mix(LINIE[1], .8, hellP), mix(LINIE[2], .82, hellP)]; m.kasten({x: 540, y: yy, w: mix(600 * zl, 640, pi), h: mix(8, 104, pi), r: 60, farbe: z3 && hellP < .5 ? [.004, .02, .16] : fa, alpha: mix(1, .92, pi)});
      if (pi < .6) for (let i = 0; i < 25; i++) m.kasten({x: 240 + i * 25, y: yy + 34, w: 3, h: i % 6 ? 12 : 24, r: 2, farbe: GRAU, alpha: lauf(f, T.film + 12 + i, T.film + 24 + i) * (1 - kl(pi * 3))});
      if (pi > .2) { const pos = mix(mix(px[0], px[1], a2), px[2], a3), zieh = Math.abs(a2 * (1 - a2)) * 60 + Math.abs(a3 * (1 - a3)) * 60; m.kasten({x: pos, y: yy, w: (186 + zieh) * kl(pi), h: 84 * kl(pi), r: 50, farbe: hellP > .5 ? DUNKEL : WEISS}); ['9:16', '1:1', '16:9'].forEach((t, i) => { const an = Math.max(0, 1 - Math.abs(pos - px[i]) / 110), s = this.satz(t, 44, yy + 15, {mitte: px[i] + 14 * an, punkt: 0}); const grund = hellP > .5 ? [DUNKEL, WEISS] : [HELL, DUNKEL]; s.b.forEach((q) => m.zeichen(q.ch, 44, {x: q.x, y: yy + 15, farbe: an > .5 ? grund[1] : grund[0], alpha: kl(pi * 2 - .8) * (an > .5 ? 1 : .7)})); }); } }
    // Punkt: vom Satzpunkt zum Abspielkopf, dann Marke in der Pille
    const z = this.satz('24 Bilder', 200, 1530), an = lauf(f, T.film - 6, T.film + 6, EASE.inOut), zu = lauf(f, T.film + 14, T.film + 32, EASE.inOut); const lx = 240 + 600 * kl((f - T.film - 26) / 110), p2 = lauf(f, T.format - 2, T.format + 14, EASE.inOut), pos = mix(mix(px[0], px[1], a2), px[2], a3);
    let d: Dot = {x: mix(z.px, fpx, an), y: z.py, r: 20.8}; d = {x: mix(d.x, lx, zu), y: mix(d.y, 1660, zu) - hopp(zu) * 40, r: mix(20.8, 21, zu)}; d = {x: mix(d.x, pos - 64, p2), y: mix(d.y, PY + weg * 260, p2), r: mix(d.r, 9, p2)}; this.punkt(d, f / 60);
    if (f > T.k2 - 26) { const q1 = lauf(f, T.k2 - 26, T.k2 - 4, EASE.inOut), q2 = lauf(f, T.k3 - 26, T.k3 - 5, EASE.inOut), w = lauf(f, T.k3 + 12, T.k3 + 30, EASE.in), dr = Math.exp(-Math.pow((f - T.k2) / 3, 2)) + Math.exp(-Math.pow((f - T.k3) / 3, 2)); this.zeigen(mix(mix(1000, px[1] + 16, q1), px[2] + 16, q2) + w * 200, mix(1960, PY + 12, q1) - hopp(q2) * 26 + w * 260, dr, 1 - w); }
  }

  /** 15–20 s: Bildschirmfüllend, „Du bist noch da.“, alles fällt in den Punkt, FOAV. */
  protected schluss(f: number) {
    const m = this.m, v = lauf(f, T.voll, T.voll + 34, EASE.inOut), zu = lauf(f, T.punkt, T.punkt + 34, EASE.inOut); const z1 = this.satz('Du bist', 236, 900, {punkt: 0}), z2 = this.satz('noch da', 236, 1130);
    const kr: Kreis = {x: z2.px, y: z2.py, r: mix(2100, z2.pr, zu), innen: true, weich: mix(14, 1.2, zu)}; this.grund(WEISS);
    if (f < T.punkt + 34) {
      const kreis = f > T.punkt ? kr : undefined; if (v < 1) m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, seide: 1, zeit: f / 80 + 4});
      const L = {x: 540, y: mix(830, 960, v), w: mix(960, W + 6, v), h: mix(540, H + 6, v), r: 46 * (1 - v)}; if (v < 1) m.kasten({...L, bild: pfad('makro', nK(f)), fokus: [.5, .6]});
      const oo = lauf(f, T.voll + 2, T.voll + 34, EASE.inOut) * 1300; const dk = .42 * lauf(f, T.voll + 10, T.voll + 40); m.kasten({...L, bild: pfad('milch', nM(f)), dunkel: dk, zoom: 1.12 - .1 * lauf(f, T.voll, T.punkt + 30, EASE.drift), kreis: kreis ?? (v < 1 ? {x: 540, y: L.y, r: oo, innen: true, weich: 5} : undefined)});
      if (kreis) m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, seide: 1, zeit: f / 60, alpha: lauf(zu, .5, .95, EASE.inOut), kreis});
      this.klapp(z1, f, T.voll + 18, T.punkt + 2, WEISS, {kreis}); this.klapp(z2, f, T.voll + 40, T.punkt + 2, WEISS, {kreis});
      const e = f - (T.voll + 66); if (e > 0 && f < T.punkt + 30) { const q = kl(e / 9), g = e > 9 ? Math.exp(-(e - 9) / 5) * Math.cos((e - 9) / 2.6) : 0; this.punkt({x: z2.px, y: z2.py - (1 - q * q) * 420, r: z2.pr, sx: 1 + g * .4, sy: 1 - g * .34}, f / 60, kl(e / 4)); }
    }
    if (f >= T.punkt + 30) this.marke(f, T.marke + 2, T.punkt + 30, {x: z2.px, y: z2.py, r: z2.pr});
  }
  /** Punkt fährt los und zieht FOAV hinter sich her. */
  protected marke(f: number, S: number, von: number, ab: {x: number; y: number; r: number}) {
    const m = this.m, mk = this.satz('FOAV', 300, 1040), li = mk.b[0].x - mk.pr, p0 = lauf(f, von, S, EASE.inOut), p1 = lauf(f, S, S + 26, EASE.inOut), tempo = Math.sin(p1 * PI); const x = p1 > 0 ? mix(li, mk.px, p1) : mix(ab.x, li, p0), e = f - S - 26, g = e > 0 ? Math.exp(-e / 5) * Math.cos(e / 2.6) : 0;
    mk.b.forEach((b, i) => { const t0 = S + 26 * (.22 + .19 * i); if (f < t0) return; const a = feder(f, t0, 3, .5); m.zeichen(b.ch, mk.gr, {x: b.x + (1 - a) * 90, y: mk.y, rz: 0, sx: .55 + .45 * a, alpha: kl((f - t0) / 5), farbe: DUNKEL}); });
    if (f > S + 34) this.unterzeile(mk.y + 132, f - S - 34);
    this.punkt({x, y: mix(ab.y, mk.py, p0) - (p1 > 0 ? hopp(p1) * 0 : hopp(p0) * 90), r: mk.pr * mix(ab.r / mk.pr, 1, p0), sx: 1 + tempo * .7 + g * .3, sy: 1 - tempo * .3 - g * .3}, f / 60);
  }
}
/** Zwischenbilder je Bild: schnelle Stellen brauchen mehr, sonst sieht man einzelne Kopien. */
export const feinheit = (f: number) => (f < 34 || f > 1180 ? 20 : f < 96 ? 28 : f > T.klick + 56 && f < FILM0 + 12 ? 20 : 10);
