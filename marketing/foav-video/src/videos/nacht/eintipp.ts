import {Buehne, EASE, gross, hex, kl, klein, lauf, mix, raus, rein, rund, H, W, type Plan} from './basis';
import {platte, reihe} from './platte';

/** „EinTipp“ (NFC): Jede Bewertung ist ein Turm aus Schritten. Er kippt. Mit der Platte bleibt ein einziger Tipp übrig. */
const ROT = hex('#B3123F'), CREME = hex('#FBF4F1'), TINTE = hex('#2A0713'), SCHWEB = (n: string) => `photos/platte-dreh/schweb-${n}.webp`, HAND = (n: string) => `photos/platte-dreh/hand-${n}.jpg`;
const STUFEN = ['App öffnen', 'Namen suchen', 'Den richtigen finden', 'Anmelden', 'Runterscrollen', 'Sterne antippen'];
const T = {turm: 66, takt: 20, kipp: 200, fall: 222, vergessen: 244, hell: 306, oder: 314, tipp: 414, gross: 444, an: 522, fertig: 534, marke: 600, ende: 744};
const KH = 212, BODEN = 1560;

class EinTipp extends Buehne {
  zeichne(f0: number) { const f = f0 >= T.ende ? f0 - 780 : f0; if (f < T.hell + 30) this.turm(f); if (f >= T.hell) this.eins(f); }
  private turm(f: number) {
    const m = this.m; this.flach(ROT); this.knall(this.w('Kurz', 380, 900), f, -34, T.turm - 8, CREME); this.hebe(this.w('bewerten?', 204, 1140), f, -22, T.turm - 10, CREME, {stufe: 1.5});
    // Karten fallen aufeinander; mit jeder wird der Turm schiefer
    const schief = STUFEN.reduce((s, _, i) => s + (i % 2 ? -1 : 1) * .010 * (i + 1) * klein(f, T.turm + i * T.takt + 10), 0), kipp = rein(f, T.kipp, T.fall - T.kipp + 8) * .34, stoss = STUFEN.reduce((s, _, i) => s + Math.exp(-Math.pow((f - T.turm - i * T.takt - 11) / 3, 2)), 0);
    if (f >= T.turm - 4) { this.kam(540, 960 - stoss * 5, 1 + stoss * .008);
      STUFEN.forEach((t, i) => {
        const t0 = T.turm + i * T.takt; if (f < t0) return; const p = kl((f - t0) / 11), y0 = BODEN - i * (KH + 10), y = mix(-300, y0, p * p), nach = f > t0 + 11 ? Math.exp(-Math.pow((f - t0 - 15) / 4, 2)) * .10 : 0, last = STUFEN.reduce((s, _, k) => s + (k > i ? Math.exp(-Math.pow((f - T.turm - k * T.takt - 13) / 4, 2)) : 0), 0) * .035;
        const w = (schief + kipp) * (i + .5) * .55, fp = Math.max(0, f - T.fall - (5 - i) * 2.2), dreh = w + fp * .012 * (1 + i * .35) * (i === 2 ? -1 : 1), dx = Math.sin(schief + kipp) * i * KH * 1.1 + fp * (5 + i * 5.2) * (i === 2 ? -.8 : 1), dy = fp * fp * (.26 + i * .015) - fp * (2 + i * 1.6), b = {x: 540 + (i % 2 ? 14 : -12) + dx, y: y + dy, w: 900 * (1 + nach), h: KH * (1 - nach - last), r: 44, rz: dreh};
        if (b.y > H + 700) return; m.schatten(b, .28, 34, 16); m.kasten({...b, farbe: CREME}); this.karteText(t, i, b.x, b.y, dreh);
      }); this.kam(540, 960, 1); }
    this.knall(this.w('Vergessen.', 192, 1010), f, T.vergessen, T.hell + 6, CREME);
  }
  private karteText(t: string, i: number, x: number, y: number, rz: number) {
    const gr = 82, c = Math.cos(rz), s = Math.sin(rz), punkt = (dx: number, dy: number) => ({x: x + dx * c - dy * s, y: y + dx * s + dy * c}), nr = punkt(-370, 0); this.rundes(nr.x, nr.y, 42, ROT); const setz = (txt: string, g: number, x0: number, farbe: typeof ROT) => { let xx = x0; for (const ch of txt) { const b = this.m.breite(ch, g), q = punkt(xx + b / 2, 0), l = {x: q.x - b / 2, y: q.y + g * .34}; this.m.zeichen(ch, g, {...l, farbe, rz}); xx += b; } };
    setz(String(i + 1), 54, -370 - this.m.breite(String(i + 1), 54) / 2, CREME); setz(t, gr, -290, TINTE);
  }
  private eins(f: number) {
    const m = this.m, auf = rund(f, T.hell, 28), zu = rein(f, T.marke, 26); if (auf < 1) m.maske = {x: 540, y: 1700, r: auf * 2100, innen: true, weich: 3}; this.flach(CREME);
    const p = gross(f, T.oder + 4), groesser = rund(f, T.gross, 30), an = f - T.tipp, druck = Math.exp(-Math.pow((an - 1) / 5, 2)), k = 1 + .03 * lauf(f, T.oder, T.gross, EASE.drift);
    this.hebe(this.w('Oder', 210, 430), f, T.oder, T.tipp - 24, TINTE); this.hebe(this.w('ein Tipp.', 262, 670), f, T.oder + 10, T.tipp - 22, ROT);
    // Platte dreht sich ein, wird angetippt und taucht ab
    const px = mix(540, 400, lauf(f, T.tipp - 34, T.tipp)), py = mix(1230, 1330, lauf(f, T.tipp - 34, T.tipp)) + (1 - p) * 1100 + groesser * 1100; for (let i = 0; i < 3; i++) { const r = raus(f, T.tipp + 2 + i * 7, 44); if (r > 0 && r < 1) this.ring(px, py, 380 + r * 620, 16 * (1 - r), ROT, .55 * (1 - r)); }
    if (groesser < 1) platte(this, 'w', mix(-78, 6, raus(f, T.oder + 4, 46)) - 6 * lauf(f, T.oder + 50, T.tipp), px, py + druck * 10, 860 * k * (1 - druck * .025), {schatten: .24});
    // Handy kommt von rechts oben, berührt, wird groß
    const hin = rund(f, T.tipp - 36, 36), hx = mix(mix(1500, 770, hin), 540, groesser), hy = mix(mix(-500, 760, hin) + druck * 16, 990, groesser), hh = mix(1180, 2700, groesser), hz = mix(mix(.75, .34, hin), 0, groesser);
    if (f > T.tipp - 38 && f < T.gross + 22) {
      const l = {x: hx, y: hy, rz: hz}, hw = hh * .5625; m.schatten({...l, w: hw * .74, h: hh * .88, r: hw * .11}, .34, 60, 40); m.ausschnitt(SCHWEB('schwarz'), hw, hh, l); const a = lauf(f, T.tipp + 2, T.tipp + 12); if (a > 0) m.ausschnitt(SCHWEB('aus'), hw, hh, {...l, alpha: a});
    }
    // Im Sprung nach vorn wird aus dem Studio-Handy das echte Foto; am Ende geht es durch den Bildschirm in die Farbe
    if (f >= T.gross + 22 && f < T.marke + 28) {
      const zur = rund(f, T.gross + 22, 40), s = mix(2.32, 1.17, zur) * (1 + .035 * lauf(f, T.gross + 62, T.marke, EASE.drift)) * mix(1, 5.2, zu), pw = 1080 * s, ph = 1935 * s, fx = mix(.5035, .50, zu), fy = mix(.511, .70, zu), b = {x: 540 + (.5 - fx) * pw, y: mix(mix(990, 940, zur), 960, zu) + (.5 - fy) * ph, w: pw, h: ph}; m.kasten({...b, bild: HAND('aus')}); const an2 = lauf(f, T.an, T.an + 6); if (an2 > 0) m.kasten({...b, bild: HAND('an'), alpha: an2}); if (zu > .3) m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, farbe: ROT, alpha: kl((zu - .3) / .6)});
    }
    m.maske = undefined; if (f >= T.marke + 27) this.flach(ROT);
    this.finger(f, T.an, 690, 940, CREME);
    if (f >= T.marke + 14) this.foav(f, T.marke + 16, 'NFC-Platten für Bewertungen.', CREME, hex('#F0B9C8'), T.ende - 22); this.kam(540, 960, 1);
  }
}
export const plan: Plan = {art: EinTipp, bilder: () => [], fest: [...reihe('w'), SCHWEB('schwarz'), SCHWEB('aus'), HAND('aus'), HAND('an')], frames: 780, fein: () => 10};
