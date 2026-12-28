import {Buehne, EASE, F, PI, gross, hex, kl, lauf, mix, raus, rein, rund, H, W, type Plan} from './basis';

/** „Quadrat“ (Renderings): Eine einzelne Fliese. Aus ihr wird eine Wand, aus der Wand ein Bad, und jede Fliese kann sich umdrehen. */
const P = 'photos/haus/bad-', ALT = P + 'vorher.jpg', NEU = P + 'nachher.jpg', DUNKEL = P + 'schiefer.jpg';
const PETROL = hex('#0B4A50'), KERAMIK = hex('#F1EEE7'), CREME = hex('#F7F5F0'), TINTE = hex('#0A2A2E');
const SP = 8, ZE = 14, TW = W / SP, TH = H / ZE, U0 = .1484, UW = .7031; // Fotos 4:5, mittig auf 9:16 beschnitten
const CS = 3, CZ = 6, CX = (CS + .5) * TW, CY = (CZ + .5) * TH;
const T = {wand: 78, alt: 126, heute: 152, tipp: 222, neu: 232, morgen: 272, tipp2: 344, dunkel: 352, oder: 384, zu: 450, erst: 474, dann: 516, marke: 594, ende: 720};

class Quadrat extends Buehne {
  zeichne(f0: number) {
    const f = f0 >= T.ende ? f0 - 750 : f0; this.flach(PETROL); const fern = f < T.wand ? 0 : gross(f, T.wand), zu = rund(f, T.zu, 30), z = mix(mix(3.5, 1, fern), 3.5, zu), sch = .03 * lauf(f, T.alt, T.zu, EASE.drift) * (1 - zu), atmen = f < T.wand ? .05 * (1 - Math.pow(1 - kl((f + 30) / 110), 2)) : 0;
    const kx = mix(mix(CX, 540, fern), CX, zu), ky = mix(mix(CY + 34, 960, fern), CY - 58, zu); if (f < T.marke + 30) { this.kam(kx, ky, z * (1 + atmen) + sch); this.fliesen(f, fern, zu); }
    this.kam(540, 960, 1); this.texte(f); if (f >= T.marke) this.schluss2(f);
  }
  private fliesen(f: number, fern: number, zu: number) {
    const m = this.m, r0 = 1;
    for (let i = 0; i < SP; i++) for (let j = 0; j < ZE; j++) {
      const ich = i === CS && j === CZ, d = Math.hypot(i - CS, j - CZ), da = ich ? r0 : gross(f, T.wand + d * 2.2) * (1 - rein(f, T.zu + 16 - d * 1.6, 12)); if (da < .02) continue;
      const x = (i + .5) * TW, y = (j + .5) * TH;
      // Drei Wellen: Keramik → altes Bad (von der Mitte), altes → neues (vom Tipp unten), neues → Schiefer (von der Seite)
      const a1 = rund(f, T.alt + d * 3.2, 26), a2 = rund(f, T.neu + Math.hypot(i - 3.5, j - 9.5) * 4, 28), a3 = rund(f, T.dunkel + (SP - i) * 5 + j * 1.6, 26), a4 = ich ? rund(f, T.dann - 4, 28) : 0;
      const stufe = a4 > 0 ? 3 + a4 : a3 > 0 ? 2 + a3 : a2 > 0 ? 1 + a2 : a1, s = Math.floor(Math.min(stufe, 3.9999)), p = stufe - s, bilder = ['', ALT, NEU, DUNKEL, ''], vorn = p < .5, bild = stufe >= 4 ? '' : bilder[vorn ? s : s + 1], w = p * PI, fuge = bild ? (p > .01 && p < .99 ? 3 : 0) : 7, quer = s % 2 === 0;
      const k = da * (1 - .10 * Math.sin(p * PI)), b = {x, y, w: (TW - fuge) * k + (fuge ? 0 : .8), h: (TH - fuge) * k + (fuge ? 0 : .8), r: bild ? (fuge ? 5 : 0) : 9, z: Math.sin(w) * 70, ...(quer ? {ry: vorn ? w : w - PI} : {rx: vorn ? w : w - PI})};
      if (ich && (fern < .4 || zu > .6)) m.schatten({...b}, .4, 26, 12);
      if (bild) m.kasten({...b, bild, uv: ich && zu > 0 ? [mix(U0 + UW * i / SP, 0, zu), mix(j / ZE, .12, zu), mix(UW / SP, 1, zu), mix(1 / ZE, .82, zu)] : [U0 + UW * i / SP, j / ZE, UW / SP, 1 / ZE], dunkel: .25 * Math.sin(p * PI)}); else { m.kasten({...b, farbe: KERAMIK}); this.glanz(f, x, y, b.w, b.h, da, i + j); }
    }
  }
  /** Licht wandert über die Keramik. */
  private glanz(f: number, x: number, y: number, w: number, h: number, da: number, n: number) { const t = kl((f - 20 - n * 1.5) / 60), al = Math.sin(t * PI) * .5 * da; if (al > .02) this.m.kasten({x: x + mix(-.3, .3, t) * w, y: y - h * .1, w: w * .22, h: h * .62, r: w * .1, farbe: F.weiss, alpha: al, weich: 14}); }
  private texte(f: number) {
    this.hebe(this.w('Was ist', 220, 500), f, -20, T.wand - 8, CREME, {stufe: 1.5}); this.hebe(this.w('das?', 300, 1530), f, -4, T.wand - 6, CREME, {stufe: 2});
    const feld = (a: number, b: number, t: string, g: string) => { const e = raus(f, a, 26), w = rein(f, b, 12); if (f < a || w >= 1) return; this.m.kasten({x: 540, y: 1440, w: W + 40, h: 560, farbe: TINTE, alpha: .52 * e * (1 - w), weich: 260}); this.hebe(this.w(t, 170, 1370), f, a, b, CREME); this.hebe(this.w(g, 260, 1590), f, a + 8, b, CREME); };
    feld(T.heute, T.tipp - 2, 'Dein Bad', 'heute.'); feld(T.morgen, T.tipp2 - 6, 'Dein Bad', 'morgen.'); feld(T.oder, T.zu - 10, 'Oder', 'dunkel.');
    this.finger(f, T.tipp, 540, 1300, CREME); this.finger(f, T.tipp2, 900, 900, CREME);
    this.knall(this.w('Erst sehen.', 200, 480), f, T.erst, T.marke - 6, CREME); this.knall(this.w('Dann fliesen.', 172, 1530), f, T.dann, T.marke - 4, CREME);
  }
  /** Die Fliese dreht sich noch einmal um und ist die Fläche, auf der FOAV steht. */
  private schluss2(f: number) {
    const m = this.m, a = gross(f, T.marke), aus = rund(f, T.ende - 24, 26), g = a * (1 - aus), x = 540, y = mix(f < T.ende - 40 ? 1163 : 841, 960, g); if (f < T.ende + 4) { m.kasten({x, y, w: mix(448, W + 60, g), h: mix(455, H + 60, g), r: mix(32, 0, kl(g)), farbe: KERAMIK}); }
    this.foav(f, T.marke + 14, 'Renderings aus Plan oder Foto.', TINTE, F.grau, T.ende - 34); this.kam(540, 960, 1);
  }
}
export const plan: Plan = {art: Quadrat, bilder: () => [ALT, NEU, DUNKEL], fest: [ALT, NEU, DUNKEL], frames: 750, fein: () => 8};
