import {EASE, LVOR} from '../../tokens/foav-motion-tokens';
import {DUNKEL, Film, HELL, PI, T as A, WEISS, feder, hopp, kl, lauf, mix, nK, nM, pfad, stoss, type Dot} from './film';
import {H, W, type Kreis} from './motor';

/** „Gedreht“ (KI-Werbevideos): Frage ab Bild 0, drei falsche Antworten, „Gar nicht.“, Rücklauf bis zum Foto, die Linse weckt es auf, Vorher neben Nachher, „Und dein Foto?“. */
const G = LVOR.gedreht; const FY = 780, KX = 540, KY = 660, KB = 520, KH = 924;
const grenze = (n: number, bis: number) => Math.min(bis, Math.max(1, Math.floor(n)));
const hMilch = (f: number) => grenze(60 + f, 368), hMakro = (f: number) => grenze(70 + f - 24, 158), hFahrt = (f: number) => grenze(30 + f - 56, 303);
const lF = (f: number) => grenze(f - G.linse + 8, 303), vF = (f: number) => grenze(110 + (f - G.vergleich) * 1.2, 303);
/** Bild der Kamerafahrt zu jeder Filmzeit; ab `rueck` läuft sie rückwärts bis zum ersten Bild. */
const nr = (f: number) => (f < G.nein + 4 ? hFahrt(f) : f < G.rueck ? grenze(224 + f - G.karte, 303) : f < G.linse ? grenze(250 * (1 - (f - G.rueck) / 36), 303) : f < G.vergleich - 5 ? lF(f) : vF(f));
export const bilderGedreht = (g: number) => { const f = g >= G.wisch - 2 ? g - G.frames : g; return [
  ...(f < 42 ? [pfad('milch', hMilch(f))] : []), ...(f >= 20 && f < 82 ? [pfad('makro', hMakro(f))] : []), ...((f >= 54 && f < G.nein + 14) || (f >= G.karte - 2 && f < G.rueck + 40) || (f >= G.linse && f < A.k2 + 45) || (f >= G.vergleich - 5 && f < G.dein + 40) ? [pfad('fahrt', nr(f))] : []),
  ...(f >= A.k2 - 2 && f < A.voll ? [pfad('milch', nM(f))] : []), ...(f >= A.k3 - 2 && f < G.vergleich + 40 ? [pfad('makro', nK(f))] : [])]; };
export const feinheitGedreht = (f: number) => (f < 80 || (f > G.linse && f < G.film + 24) || f > G.wisch ? 16 : f >= G.rueck && f < G.foto ? 20 : 12);

export class GedrehtFilm extends Film {
  protected override knopf = false; private echt = 0;
  protected override idx() { return nr(this.echt); }
  protected override einstieg(f: number) { const p = feder(f, G.film, 1.7, .68); return {y: mix(960, FY, p), w: mix(W + 8, 600, p), h: mix(H + 14, 1066, p), r: mix(0, 46, kl(p))}; }

  override zeichne(f: number) {
    this.echt = f;
    if (f < G.q1) this.hook(f);
    else if (f < G.nein) this.raten(f);
    else if (f < G.rueck) this.nein(f);
    else if (f < G.film) this.wecken(f);
    else if (f < G.vergleich) this.film(f);
    else if (f < G.wisch) this.ergebnis(f);
    else { this.ergebnis(f); const s = this.satz('FOAV', 300, 1040); this.hook(f - G.frames, {x: s.px, y: s.py, r: mix(s.pr, 1900, lauf(f, G.wisch, G.frames - 1, EASE.inOut)), innen: true, weich: 10}); }
  }

  /** 0–1,5 s: drei Einstellungen auf den Schlag, die Frage steht ab Bild 0. */
  private hook(f: number, kreis?: Kreis) {
    const m = this.m, voll = (bild: string, y: number, zoom: number) => m.kasten({x: 540, y, w: W + 8, h: H + 14, bild, zoom, dunkel: .36, kreis});
    const p1 = lauf(f, 22, 38, EASE.inOut), stossz = (a: number) => .10 * Math.exp(-Math.max(0, f - a) / 9);
    if (p1 < 1) voll(pfad('milch', hMilch(f)), 960 - p1 * H, 1.04 + Math.max(-20, f) * .002 + stossz(0));
    if (p1 > 0 && f < 78) voll(pfad('makro', hMakro(f)), 960 + (1 - p1) * H, 1.05 + (f - 22) * .003);
    const a = this.satz('Wie wurde', 196, 900, {punkt: 0}), b = this.satz('das gedreht', 166, 1090, {punkt: 166 * .4}), fx = b.b[10].x + b.b[10].w + 166 * .225;
    if (f > 56) { const r = lauf(f, 56, 76, EASE.inOut) * 1800; m.kasten({x: 540, y: 960, w: W + 8, h: H + 14, bild: pfad('fahrt', hFahrt(f)), zoom: 1.25 - .2 * lauf(f, 56, 90), dunkel: .36, kreis: {x: fx, y: b.py, r, innen: true, weich: 10}}); }
    const puls = stoss(f, 28, 7, 3) + stoss(f, 60, 7, 3);
    for (const s of [a, b]) s.b.forEach((q, i) => { const w = feder(f, G.q1 - 8 - (s === a ? 2 : 0) + i * .3, 3, 1), z = Math.sin(i * 1.9) * puls; m.zeichen(q.ch, s.gr, {x: q.x, y: s.y - z * 34 - w * 420, rz: z * .07, rx: -w * 1.2, alpha: 1 - kl(w * 1.6), farbe: WEISS, kreis}); });
    const weg = lauf(f, G.q1 - 12, G.q1, EASE.inOut); this.frage(fx, b.py, 166, 1 - weg, f / 60, kreis); this.punkt({x: fx, y: b.py - Math.abs(puls) * 60, r: b.pr}, f / 60, 1, kreis);
  }

  /** 1,5–3,75 s: Kamera? fällt. Drohne? fliegt weg. Filmteam? rennt davon. */
  private raten(f: number) {
    const m = this.m; this.grund(WEISS); const p = feder(f, G.q1, 2, .68), GR = 184, Y = 1440;
    const y0 = 1090 - 166 * .104, h0 = this.satz('das gedreht', 166, 1090, {punkt: 166 * .4}), hx = h0.b[10].x + h0.b[10].w + 166 * .225;
    const ab = G.q2 - 11, hoch = G.q3 - 13, weg = G.nein - 13; const kipp = stoss(f, ab + 3, 9, 3.4) * .09, heb = Math.sin(lauf(f, hoch, hoch + 26) * PI), ruck = stoss(f, weg + 2, 8, 3) * .06;
    this.fenster({x: KX, y: mix(960, KY, p) - heb * 60, w: mix(W + 8, KB, p), h: mix(H + 14, KH, p), r: mix(0, 42, kl(p)), bild: pfad('fahrt', hFahrt(f)), f, rz: kipp + ruck + heb * .035, ry: heb * .35 + (1 - kl(p)) * .3 * kl(p * 4), schatten: .5 * kl(p)});
    const woerter: [string, number, number][] = [['Kamera', G.q1 + 5, ab], ['Drohne', G.q2, hoch], ['Filmteam', G.q3, weg]]; const pos = woerter.map(([t]) => { const s = this.satz(t, t === 'Filmteam' ? 170 : GR, Y, {punkt: 184 * .46}), l = s.b[s.b.length - 1]; return {s, x: l.x + l.w + s.gr * .24}; });
    woerter.forEach(([, ein, aus], k) => { const {s} = pos[k]; if (f < ein) return; s.b.forEach((b, i) => {
      const e = feder(f, ein + i * 1.3, 3, .56), t = Math.max(0, f - aus - (k === 0 ? (i * 7) % 5 : i * .9)) / 60; let x = b.x, y = Y + (1 - e) * 150, rz = 0, sx = 1, al = kl((f - ein - i * 1.3) / 5);
      if (k === 0) { y += 5200 * t * t; rz = t * 5 * (i % 2 ? 1 : -1); x += t * 260 * (i - 2.5); }                                   // fällt zu Boden
      if (k === 1) { y -= 9000 * t * t; rz = Math.sin(f / 2 + i) * .05 * kl(t * 9); x += Math.sin(t * 14 + i) * 26 * kl(t * 6); }    // hebt ab
      if (k === 2) { const r = (i % 2 ? 1 : -1); x += r * 14000 * t * t; sx = 1 + kl(t * 6) * .3; rz = r * kl(t * 9) * -.2; }        // rennt auseinander
      m.zeichen(b.ch, s.gr, {x, y, rz, sx, rx: (1 - e) * 1.2, alpha: al, farbe: DUNKEL}); }); });
    // Fragezeichen bleibt, nur das Wort davor wechselt
    const j1 = lauf(f, G.q1, G.q1 + 18, EASE.inOut), j2 = lauf(f, G.q2 - 4, G.q2 + 12, EASE.inOut), j3 = lauf(f, G.q3 - 4, G.q3 + 12, EASE.inOut), zu = lauf(f, G.nein - 14, G.nein, EASE.inOut); const nn = this.satz('Gar nicht', 220, 1030);
    const x = mix(mix(mix(mix(hx, pos[0].x, j1), pos[1].x, j2), pos[2].x, j3), nn.px, zu), y = mix(mix(y0, pos[0].s.py, j1), nn.py, zu) - (hopp(j1) * 60 + hopp(j2) * 70 + hopp(j3) * 70);
    this.frage(x, y, GR, lauf(f, G.q1 + 10, G.q1 + 24, EASE.inOut) * (1 - lauf(f, G.nein - 18, G.nein - 6, EASE.in)), f / 60); this.punkt({x, y, r: pos[0].s.pr, sx: 1 + (hopp(j2) + hopp(j3)) * .3}, f / 60);
    if (f > G.nein - 7) this.grund(DUNKEL, {x: nn.px, y: nn.py, r: lauf(f, G.nein - 7, G.nein + 12, EASE.inOut) * 1800, innen: true, weich: 14});
  }

  /** 3,75–4,6 s: „Gar nicht.“ schlägt ein, danach wächst der Film aus dem Punkt. */
  private nein(f: number) {
    const m = this.m, s = this.satz('Gar nicht', 220, 1030); if (f < G.nein + 14) { this.grund(WEISS); this.fenster({x: KX, y: KY, w: KB, h: KH, r: 42, bild: pfad('fahrt', hFahrt(f)), f, schatten: .5}); }
    this.grund(DUNKEL, f < G.nein + 14 ? {x: s.px, y: s.py, r: lauf(f, G.nein - 7, G.nein + 12, EASE.inOut) * 1800, innen: true, weich: 14} : undefined);
    m.kasten({x: 540, y: FY, w: 1900, h: 1500, r: 700, farbe: [.004, .05, .5], weich: 520, alpha: .5 * lauf(f, G.karte, G.rueck)});
    s.b.forEach((b, i) => { const t0 = G.nein - 4 + i * .8, e = feder(f, t0, 3.2, .5), w = lauf(f, G.karte + 4 + i, G.karte + 16 + i, EASE.in); if (f < t0 || w >= 1) return; m.zeichen(b.ch, s.gr, {x: b.x, y: s.y - w * 200, z: (1 - e) * 900, rx: -w * 1.35, alpha: kl((f - t0) / 4) * (1 - w * w), farbe: HELL}); });
    const z = this.satz('24 Bilder', 200, 1530), q = lauf(f, G.karte, G.rueck, EASE.inOut); this.punkt({x: mix(s.px, z.px, q), y: mix(s.py, z.py, q), r: mix(s.pr, z.pr, q)}, f / 60);
    const g = lauf(f, G.karte, G.rueck, EASE.out); if (g > 0) this.fenster({x: 540, y: mix(1500, FY, g), w: 600 * mix(.1, 1, g), h: 1066 * mix(.1, 1, g), r: 46 * mix(.3, 1, g), bild: pfad('fahrt', nr(f)), f, rand: .5, ry: (1 - g) * 1.2});
  }

  /** 4,6–10,2 s: alles läuft rückwärts bis zum einen Foto; dann geht eine Linse darüber und es lebt. */
  private wecken(f: number) {
    const m = this.m, s = this.satz('Ein Foto', 200, 1530), z = this.satz('24 Bilder', 200, 1530); this.foto(Math.max(446, 630 - (f - G.rueck)));
    const L = G.linse, q = lauf(f, G.foto - 34, G.foto - 12, EASE.inOut);
    if (f < L) { const e = f - G.foto + 12, g = e > 0 ? Math.exp(-e / 5) * Math.cos(e / 2.6) : 0; this.punkt({x: mix(z.px, s.px, q), y: s.py - hopp(q) * 70, r: s.pr, sx: 1 + g * .4, sy: 1 - g * .34}, f / 60); return; }
    // Linse: innen läuft der Film, außen steht das Foto
    const auf = feder(f, L + 14, 2.1, .55), an = lauf(f, L, L + 18, EASE.inOut), wand = lauf(f, L + 26, G.gross - 4, EASE.inOut), gr = lauf(f, G.gross, G.gross + 32, EASE.inOut);
    const bx = mix(470, 640, wand), by = mix(890, 560, wand) + Math.sin(wand * PI) * -40, x = mix(mix(s.px, bx, an), 540, gr), y = mix(mix(s.py, by, an) - hopp(an) * 160, 960, gr), r = mix(s.pr, 188, auf) + gr * 1250;
    if (auf > .05) m.schatten({x, y, w: r * 2, h: r * 2, r}, .5 * (1 - gr), 60, 34); this.punkt({x, y, r: r + 11 * kl(auf)}, f / 60);
    if (auf > 0) { const lupe = mix(1.16, 1, gr), w = mix(600, W + 8, gr), h = mix(1066, H + 14, gr), k: Kreis = {x, y, r: Math.max(0, r - 9 * kl(auf)) * kl(auf * 1.2), innen: true, weich: 2}; // Vergrößerung bleibt unter der Linse
      m.kasten({x: x + (540 - x) * lupe, y: y + (mix(FY, 960, gr) - y) * lupe, w: w * lupe, h: h * lupe, r: 46 * (1 - gr), bild: pfad('fahrt', nr(f)), kreis: k, alpha: kl(auf * 3)}); }
    if (gr > .6) this.punkt({x: z.px, y: z.py, r: 20.8}, f / 60, kl(gr * 2.5 - 1.5));
  }

  /** 15–20 s: Vorher neben Nachher, die Frage an den Zuschauer, FOAV. */
  private ergebnis(f: number) {
    const m = this.m, V = G.vergleich, D = G.dein; const v = this.satz('Vorher', 104, 1460, {mitte: 290, punkt: 0}), n = this.satz('Nachher', 104, 1460, {mitte: 790});
    if (f < D + 40) {
      const kr = lauf(f, V, V + 30, EASE.inOut) * 1900; if (f < V + 32) m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, seide: 1, zeit: f / 80 + 4}); this.grund(WEISS, f < V + 32 ? {x: 671, y: 1690, r: kr, innen: true, weich: 14} : undefined);
      const p = feder(f, V + 1, 1.9, .66), a = feder(f, V + 18, 2, .62), schlag = feder(f, V + 58, 2.2, .5), z1 = lauf(f, D - 10, D + 8, EASE.in), z2 = lauf(f, D - 4, D + 16, EASE.in);
      // Foto kommt hinter dem Film hervor
      if (a > 0 && z1 < 1) this.fenster({x: mix(790, 290, a) - z1 * 700, y: 840 + z1 * 120, w: mix(430, 462, a) * (1 - .1 * schlag), h: mix(764, 821, a) * (1 - .1 * schlag), r: 40, bild: pfad('fahrt', 1), f, ry: .16 * a + z1 * 1.1, rz: -.02 * a, schatten: .35});
      const g = 1 + .1 * schlag, w = mix(960, 462, p) * g * (1 - z2), h = mix(540, 821, p) * g * (1 - z2), x = mix(mix(540, 790, p), 720, z2), y = mix(mix(830, 840, p), 1050, z2), o = {x, y, w, h, r: 42 * (1 - z2), f, ry: -.16 * kl(p) + z2 * .9, rz: .02 * p};
      if (z2 < 1) { const oo = lauf(f, V + 2, V + 30, EASE.inOut) * 1050; if (f < V + 30) this.fenster({...o, bild: pfad('makro', nK(f)), fokus: [.5, .6]}); this.fenster({...o, bild: pfad('fahrt', nr(f)), fokus: [.5, .55], schatten: f < V + 30 ? 0 : .5, kreis: f < V + 30 ? {x, y, r: oo, innen: true, weich: 5} : undefined}); }
      this.klapp(v, f, V + 22, D - 12, DUNKEL); this.klapp(n, f, V + 40, D - 10, DUNKEL);
    }
    const a = this.satz('Und dein', 236, 900, {punkt: 0}), b = this.satz('Foto', 236, 1130, {punkt: 236 * .46}), l = b.b[3], fx = l.x + l.w + 236 * .24, M = G.marke; const dk: Kreis = {x: fx, y: b.py, r: lauf(f, D, D + 28, EASE.inOut) * 1800, innen: true, weich: 14};
    if (f > D) this.grund(DUNKEL, f < D + 30 ? dk : undefined); if (f > M - 6) this.grund(WEISS, f < M + 24 ? {x: fx, y: b.py, r: lauf(f, M - 6, M + 22, EASE.inOut) * 1800, innen: true, weich: 14} : undefined);
    if (f < M + 24) { this.klapp(a, f, D + 10, M - 14, HELL); this.klapp(b, f, D + 22, M - 12, HELL); const w = feder(f, D + 46, 3, .5); this.frage(fx, b.py, 236, lauf(f, D + 28, D + 44, EASE.inOut) * (1 - lauf(f, M - 16, M - 4, EASE.in)), f / 60); void w; }
    // Punkt: Marke in der Leiste, Satzpunkt hinter „Nachher“, Punkt des Fragezeichens
    if (f < M) { const q0 = lauf(f, V + 12, V + 50, EASE.inOut), q1 = lauf(f, D - 6, D + 18, EASE.inOut); const d: Dot = {x: mix(mix(671, n.px, q0), fx, q1), y: mix(mix(1690, n.py, q0), b.py, q1) - hopp(q0) * 120 - hopp(q1) * 160, r: mix(mix(9, n.pr, q0), b.pr, q1)}; this.punkt(d, f / 60); }
    else this.marke(f, M + 14, M, {x: fx, y: b.py, r: b.pr});
  }
}
