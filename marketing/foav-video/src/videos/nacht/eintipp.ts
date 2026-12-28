import {Buehne, type Station, PI, berg, dehn, huepf, misch, EASE, gross, hex, kl, klein, lauf, mix, raus, rein, rund, H, W, type Plan} from './basis';
import {platte, reihe} from './platte';

/** „EinTipp“ (NFC): Jede Bewertung ist ein Turm aus Schritten. Er kippt. Mit der Platte bleibt ein einziger Tipp übrig. */
const ROT = hex('#B3123F'), CREME = hex('#FBF4F1'), TINTE = hex('#2A0713'), SCHWEB = (n: string) => `photos/platte-dreh/schweb-${n}.webp`, HAND = (n: string) => `photos/platte-dreh/hand-${n}.jpg`;
const STUFEN = ['App öffnen', 'Namen suchen', 'Den richtigen finden', 'Anmelden', 'Runterscrollen', 'Sterne antippen'];
const T = {turm: 60, takt: 15, kipp: 180, fall: 210, vergessen: 240, hell: 300, oder: 308, tipp: 420, gross: 450, an: 525, fertig: 537, marke: 600, ende: 750};
const KH = 212, BODEN = 1560;

/** x, y, Größe, Logo, Winkel der Platten im Schluss. */
const PLATTEN: [number, number, number, string | undefined, number][] = [[230, 430, 470, undefined, 24], [830, 410, 400, 'kruste', -28], [190, 1500, 420, 'steinwerk', 30], [800, 1520, 520, 'altbau', -22]];
/** Aus dem Bildschirm heraus flach über das Handy, dann in die Hand. */
const FLUG: Station[] = [[T.gross + 10, {}], [T.gross + 40, {x: 500, y: 1080, rx: .90, rz: -.36, nah: 420, linse: 34}], [T.gross + 58, {x: 540, y: 960, rx: .62, rz: .12, nah: 180, linse: 26}], [T.an - 1, {}]];
/** Blick am Turm hinauf: Er wächst der Kamera über den Kopf und kippt auf sie zu. */
const UNTEN: Station[] = [[T.turm - 4, {}], [T.turm + 60, {y: 1200, rx: -.34, ry: .16, nah: -120, linse: 0}], [T.kipp, {y: 1100, rx: -.46, ry: -.14, nah: -40, linse: 0}], [T.fall + 10, {y: 1060, rx: -.30, ry: -.2, nah: 160, linse: 0}], [T.hell + 20, {}]];
/** Volle Umdrehung mit der Vorderseite auf beiden Seiten. */
const dreh2 = (a: number) => ((a + 90) % 180 + 180) % 180 - 90;
class EinTipp extends Buehne {
  zeichne(f0: number) { const f = f0 >= T.ende ? f0 - 780 : f0; if (f < T.hell + 30) this.turm(f); if (f >= T.hell) this.eins(f); }
  private turm(f: number) {
    const m = this.m; this.flach(ROT); // „Kurz“ zieht sich in die Länge und schnalzt zurück; darunter fünf leere Sterne
    const lang = rund(f, 6, 30) * (1 - raus(f, 40, 12)); void lang; this.tat = huepf(f, 14, 60, 4);
    for (let i = 0; i < 5; i++) { const e = gross(f, 2 + i * 4) * (1 - rein(f, T.turm - 14 + i, 10)), h = berg(f, 32 + i * 4, 6); if (f > 2 + i * 4 && e > .02) m.form(this.stern, 170 * e * (1 + .25 * h), 170 * e * (1 + .25 * h), {x: 540 + (i - 2) * 172, y: 1400 - 40 * h, rz: (1 - e) * 1.2, farbe: misch(hex('#8E0B31'), CREME, h)}); }
    this.knall(this.w('Kurz', 380, 900), f, -34, T.turm - 8, CREME); this.hebe(this.w('bewerten?', 204, 1140), f, -22, T.turm - 10, CREME, {stufe: 1.5});
    // Karten fallen aufeinander; mit jeder wird der Turm schiefer
    const schief = STUFEN.reduce((s, _, i) => s + (i % 2 ? -1 : 1) * .010 * (i + 1) * klein(f, T.turm + i * T.takt + 10), 0), kipp = rein(f, T.kipp, T.fall - T.kipp + 8) * .34, stoss = STUFEN.reduce((s, _, i) => s + Math.exp(-Math.pow((f - T.turm - i * T.takt - 11) / 3, 2)), 0);
    if (f >= T.turm - 4) { this.kam(540, 960 - stoss * 5, 1 + stoss * .008); this.fliege(f, UNTEN);
      STUFEN.forEach((t, i) => {
        const t0 = T.turm + i * T.takt; if (f < t0) return; const p = kl((f - t0) / 11), y0 = BODEN - i * (KH + 10), y = mix(-300, y0, p * p), nach = f > t0 + 11 ? Math.exp(-Math.pow((f - t0 - 15) / 4, 2)) * .10 : 0, last = STUFEN.reduce((s, _, k) => s + (k > i ? Math.exp(-Math.pow((f - T.turm - k * T.takt - 13) / 4, 2)) : 0), 0) * .035;
        const w = (schief + kipp) * (i + .5) * .55, fp = Math.max(0, f - T.fall - (5 - i) * 2.2), dreh = w + fp * .012 * (1 + i * .35) * (i === 2 ? -1 : 1), dx = Math.sin(schief + kipp) * i * KH * 1.1 + fp * (5 + i * 5.2) * (i === 2 ? -.8 : 1), dy = fp * fp * (.26 + i * .015) - fp * (2 + i * 1.6), b = {x: 540 + (i % 2 ? 14 : -12) + dx, y: y + dy, w: 900 * (1 + nach), h: KH * (1 - nach - last), r: 44, rz: dreh};
        if (b.y > H + 700) return; m.schatten(b, .28, 34, 16); m.kasten({...b, farbe: CREME}); this.karteText(t, i, b.x, b.y, dreh);
      }); this.kam(540, 960, 1); this.fliege(); }
    // Das Wort wird selbst vergessen: Buchstabe um Buchstabe fällt heraus
    this.tat = (i) => { const p = kl((f - T.vergessen - 28 - [5, 1, 7, 3, 9, 0, 4, 8, 2, 6][i] * 3) / 26); return {dy: 1300 * p * p, rz: (i % 2 ? 1 : -1) * 1.1 * p, alpha: 1 - kl(p * 1.6 - .5)}; };
    this.knall(this.w('Vergessen.', 192, 1010), f, T.vergessen, T.hell + 6, CREME);
  }
  private karteText(t: string, i: number, x: number, y: number, rz: number) {
    const gr = 77, c = Math.cos(rz), s = Math.sin(rz), punkt = (dx: number, dy: number) => ({x: x + dx * c - dy * s, y: y + dx * s + dy * c}), nr = punkt(-370, 0); this.m.kasten({x: nr.x, y: nr.y, w: 100, h: 100, r: 28, rz, farbe: ROT}); const S6 = [this.symbol.kacheln, this.symbol.lupe, this.symbol.nadel, this.symbol.schloss, this.symbol.runter, this.stern]; this.m.form(S6[i], 70, 70, {x: nr.x, y: nr.y, rz, farbe: CREME}); const setz = (txt: string, g: number, x0: number, farbe: typeof ROT) => { let xx = x0; for (const ch of txt) { const b = this.m.breite(ch, g), q = punkt(xx + b / 2, 0), l = {x: q.x - b / 2, y: q.y + g * .34}; this.m.zeichen(ch, g, {...l, farbe, rz}); xx += b; } };
    setz(t, gr, -290, TINTE);
  }
  private eins(f: number) {
    const m = this.m, auf = rund(f, T.hell, 28), zu = rein(f, T.marke, 26); if (auf < 1) m.maske = {x: 540, y: 1700, r: auf * 2100, innen: true, weich: 3}; this.flach(CREME);
    const p = gross(f, T.oder + 4), groesser = rund(f, T.gross, 30), an = f - T.tipp, druck = Math.exp(-Math.pow((an - 1) / 5, 2)), k = 1 + .03 * lauf(f, T.oder, T.gross, EASE.drift);
    this.tat = huepf(f, T.oder + 40, 60, 3); this.hebe(this.w('Oder', 210, 430), f, T.oder, T.tipp - 24, TINTE); this.tat = dehn(f, T.oder + 52, .3, 2.5); this.hebe(this.w('ein Tipp.', 262, 670), f, T.oder + 10, T.tipp - 22, ROT);
    // Platte dreht sich ein, wird angetippt und taucht ab
    const px = mix(540, 400, lauf(f, T.tipp - 34, T.tipp)), py = mix(1230, 1330, lauf(f, T.tipp - 34, T.tipp)) + (1 - p) * 1100 + groesser * 1100; for (let i = 0; i < 3; i++) { const r = raus(f, T.tipp + 2 + i * 7, 44); if (r > 0 && r < 1) this.ring(px, py, 380 + r * 620, 16 * (1 - r), ROT, .55 * (1 - r)); }
    if (groesser < 1) platte(this, 'w', dreh2(mix(-78, 6, raus(f, T.oder + 4, 46)) - 6 * lauf(f, T.oder + 50, T.tipp) + 360 * rund(f, T.oder + 34, 44)), px, py + druck * 10, 860 * k * (1 - druck * .025), {schatten: .24});
    // Handy kommt von rechts oben, berührt, wird groß
    const hin = rund(f, T.tipp - 36, 36), hx = mix(mix(1500, 770, hin), 540, groesser), hy = mix(mix(-500, 760, hin) + druck * 16, 990, groesser), hh = mix(1180, 2700, groesser), hz = mix(mix(.75, .34, hin), 0, groesser);
    if (f > T.tipp - 38 && f < T.gross + 22) {
      const l = {x: hx, y: hy, rz: hz}, hw = hh * .5625; m.schatten({...l, w: hw * .74, h: hh * .88, r: hw * .11}, .34, 60, 40); m.ausschnitt(SCHWEB('schwarz'), hw, hh, l); const a = lauf(f, T.tipp + 2, T.tipp + 12); if (a > 0) m.ausschnitt(SCHWEB('aus'), hw, hh, {...l, alpha: a});
    }
    // Im Sprung nach vorn wird aus dem Studio-Handy das echte Foto; am Ende geht es durch den Bildschirm in die Farbe
    if (f >= T.gross + 22 && f < T.marke + 28) {
      const zur = rund(f, T.gross + 22, 40), s = mix(2.32, 1.17, zur) * (1 + .035 * lauf(f, T.gross + 62, T.marke, EASE.drift)) * mix(1, 5.2, zu), pw = 1080 * s, ph = 1935 * s, fx = mix(.5035, .50, zu), fy = mix(.511, .70, zu), b = {x: 540 + (.5 - fx) * pw, y: mix(mix(990, 940, zur) + 150 * gross(f, T.fertig - 4), 960, zu) + (.5 - fy) * ph, w: pw, h: ph}; this.fliege(f, FLUG); if (m.flug) b.w += 0; m.kasten({...b, bild: HAND('aus'), weich: m.flug ? 120 : undefined}); const an2 = lauf(f, T.an, T.an + 6); if (an2 > 0) m.kasten({...b, bild: HAND('an'), alpha: an2, weich: m.flug ? 120 : undefined}); this.fliege(); // Fünf Sterne springen aus dem Bildschirm nach vorn
      if (f > T.fertig) for (let i = 0; i < 5; i++) { const e = gross(f, T.fertig + 5 + i * 4), w = rein(f, T.marke - 14 + i, 14), bo = Math.sin(kl((f - T.fertig - 5 - i * 4) / 26) * PI), h = berg(f, T.fertig + 40 + i * 3, 6), gs = mix(66, 210, e) * (1 + .15 * h); if (f < T.fertig + 5 + i * 4) continue; m.form(this.stern, gs, gs, {x: mix(690, 540 + (i - 2) * 186, e), y: mix(1090, 330 + Math.abs(i - 2) * 26, e) - 60 * bo - w * 700, rz: (1 - e) * 1.6 + (i - 2) * .07, farbe: ROT}); }
      if (zu > .3) m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, farbe: ROT, alpha: kl((zu - .3) / .6)});
    }
    m.maske = undefined; if (f >= T.marke + 27) this.flach(ROT);
    this.finger(f, T.an, 690, 940, CREME);
    // Echte Platten schweben um die Marke
    PLATTEN.forEach(([x, y, gr, logo, wi], i) => { const t0 = T.marke + 24 + i * 5, e = gross(f, t0), w = rein(f, T.ende - 26 + i * 1.5, 16), p = e * (1 - w), dr = (f - T.marke) / 60; if (f < t0 || w >= 1) return; platte(this, 'w', mix(wi > 0 ? -76 : 76, wi + 16 * Math.sin(dr * 1.1 + i * 1.7), raus(f, t0, 52)), 540 + (x - 540) * p + 14 * Math.sin(dr + i), 900 + (y - 900) * p + 16 * Math.sin(dr * 1.3 + i * 2.1), gr * mix(.2, 1 + .03 * dr, p), {logo, alpha: kl((f - t0) / 5) * (1 - kl(w * 1.4 - .4)), schatten: .3, rz: (i % 2 ? .10 : -.12) * p}); });
    if (f >= T.marke + 14) this.foav(f, T.marke + 16, 'NFC-Platten für Bewertungen.', CREME, hex('#F0B9C8'), T.ende - 22); this.kam(540, 960, 1);
  }
}
export const plan: Plan = {art: EinTipp, bilder: () => [], fest: [...reihe('w'), ...reihe('w', 'kruste'), ...reihe('w', 'steinwerk'), ...reihe('w', 'altbau'), SCHWEB('schwarz'), SCHWEB('aus'), HAND('aus'), HAND('an')], frames: 780, fein: (f) => (f > 462 && f < 526 ? 22 : f < 230 ? 12 : 10)};
