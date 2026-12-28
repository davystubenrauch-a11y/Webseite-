import {Buehne, type Karte, type Station, berg, dehn, huepf, EASE, F, PI, gross, hex, kl, lauf, mix, raus, rein, rund, H, W, type Plan} from './basis';

/** „Quadrat“ (Renderings): Eine einzelne Fliese. Aus ihr wird eine Wand, aus der Wand ein Bad, und jede Fliese kann sich umdrehen. */
const P = 'photos/haus/bad-', ALT = P + 'vorher.jpg', NEU = P + 'nachher.jpg', DUNKEL = P + 'schiefer.jpg';
const PETROL = hex('#0B4A50'), KERAMIK = hex('#F1EEE7'), CREME = hex('#F7F5F0'), TINTE = hex('#0A2A2E');
const SP = 8, ZE = 14, TW = W / SP, TH = H / ZE, U0 = .1484, UW = .7031; // Fotos 4:5, mittig auf 9:16 beschnitten
const CS = 3, CZ = 6, CX = (CS + .5) * TW, CY = (CZ + .5) * TH;
const T = {wand: 75, alt: 120, heute: 150, tipp: 225, neu: 235, morgen: 270, tipp2: 345, dunkel: 353, oder: 390, zu: 450, erst: 480, dann: 510, marke: 600, ende: 720};

/** Tiefflug über den Fliesenboden; aus dem Boden wird die Wand des Bads. */
const FLUG: Station[] = [[T.wand - 2, {}], [T.wand + 24, {x: 560, y: 1240, rx: 1.06, rz: .50, nah: 1000, linse: 42}], [T.wand + 52, {x: 540, y: 900, rx: .90, rz: -.20, nah: 760, linse: 36}], [T.heute + 6, {}]];
/** Echte Räume rund um FOAV im Schluss, quadratisch wie die Fliese. */
const KARTEN: Karte[] = [{bild: NEU, x: 230, y: 420, w: 330, h: 330, t: 1, rz: -.05, fokus: [.5, .6]}, {bild: DUNKEL, x: 820, y: 400, w: 380, h: 380, t: 1.1, rz: .05, fokus: [.5, .6]}, {bild: 'photos/ring/cafe-2.jpg', x: 220, y: 1490, w: 370, h: 370, t: 1.1, rz: .04}, {bild: 'photos/ring/wohnung.jpg', x: 830, y: 1500, w: 330, h: 330, t: .95, rz: -.05}];
class Quadrat extends Buehne {
  zeichne(f0: number) {
    const f = f0 >= T.ende ? f0 - 750 : f0; this.flach(PETROL); const fern = f < T.wand ? 0 : gross(f, T.wand), zu = rund(f, T.zu, 30), z = mix(mix(3.5, 1, fern), 3.5, zu), sch = .03 * lauf(f, T.alt, T.zu, EASE.drift) * (1 - zu), atmen = f < T.wand ? .05 * (1 - Math.pow(1 - kl((f + 30) / 110), 2)) : 0;
    const kx = mix(mix(CX, 540, fern), CX, zu), ky = mix(mix(CY + 34, 960, fern), CY - 58, zu); if (f < T.marke + 30) { this.kam(kx, ky, z * (1 + atmen) + sch); this.fliege(f, FLUG); this.fliesen(f, fern, zu); this.fliege(); }
    this.kam(540, 960, 1); this.texte(f); if (f >= T.marke) this.schluss2(f);
  }
  private fliesen(f: number, fern: number, zu: number) {
    const m = this.m, r0 = 1; if (m.flug) for (let i = -7; i < SP + 7; i++) for (let j = -12; j < ZE + 7; j++) { if (i >= 0 && i < SP && j >= 0 && j < ZE) continue; const d = Math.hypot(i - CS, j - CZ), da = gross(f, T.wand + d * 2) * (1 - rein(f, T.alt + 4 + d * .6, 16)); if (da > .02) m.kasten({x: (i + .5) * TW, y: (j + .5) * TH, w: (TW - 7) * da, h: (TH - 7) * da, r: 9, farbe: KERAMIK}); }
    for (let i = 0; i < SP; i++) for (let j = 0; j < ZE; j++) {
      const ich = i === CS && j === CZ, d = Math.hypot(i - CS, j - CZ), da = ich ? r0 : gross(f, T.wand + d * 2.2) * (1 - rein(f, T.zu + 16 - d * 1.6, 12)); if (da < .02) continue;
      const x = (i + .5) * TW, y = (j + .5) * TH;
      // Drei Wellen: Keramik → altes Bad (von der Mitte), altes → neues (vom Tipp unten), neues → Schiefer (von der Seite)
      const a1 = rund(f, T.alt + d * 3.2, 26), a2 = rund(f, T.neu + Math.hypot(i - 3.5, j - 9.5) * 4, 28), a3 = rund(f, T.dunkel + (SP - i) * 5 + j * 1.6, 26), a4 = ich ? rund(f, T.dann - 4, 28) : 0;
      const stufe = a4 > 0 ? 3 + a4 : a3 > 0 ? 2 + a3 : a2 > 0 ? 1 + a2 : a1, s = Math.floor(Math.min(stufe, 3.9999)), p = stufe - s, bilder = ['', ALT, NEU, DUNKEL, ''], vorn = p < .5, bild = stufe >= 4 ? '' : bilder[vorn ? s : s + 1], w = p * PI, fuge = bild ? (p > .01 && p < .99 ? 3 : 0) : 7, quer = s % 2 === 0;
      const k = da * (1 - .10 * Math.sin(p * PI)), b: {x: number; y: number; w: number; h: number; r: number; z: number; rx?: number; ry?: number} = {x, y, w: (TW - fuge) * k + (fuge ? 0 : .8), h: (TH - fuge) * k + (fuge ? 0 : .8), r: bild ? (fuge ? 5 : 0) : 9, z: Math.sin(w) * 70, ...(quer ? {ry: vorn ? w : w - PI} : {rx: vorn ? w : w - PI})};
      if (ich && (fern < .4 || zu > .6)) m.schatten({...b}, .4, 26, 12);
      // Vorne: Die Fliese dreht sich einmal und verrät kurz, was dahinter steckt. Hinten: Sie probiert drei Oberflächen durch.
      const q0 = f < T.wand ? rund(f, 16, 44) : 0; if (ich && q0 > .25 && q0 < .75) { m.kasten({...b, w: TW - 7, h: TH - 7, r: 9, bild: NEU, uv: [0, .12, 1, .82], ry: (q0 * 2 - 1) * PI, z: 60}); continue; } if (ich && q0 > 0 && q0 < 1) b.ry = (q0 < .5 ? q0 : q0 - 1) * 2 * PI;
      if (ich && f >= 534) { const F3 = ['', NEU, DUNKEL, ALT, ''], n = Math.min(3, Math.floor((f - 534) / 16)), q = rund(f, 534 + n * 16, 15), bb = F3[q < .5 ? n : n + 1], l = {...b, w: (TW - 7) * (1 - .1 * Math.sin(q * PI)), h: (TH - 7) * (1 - .1 * Math.sin(q * PI)), r: 9, rx: 0, ry: (q < .5 ? q : q - 1) * PI, z: 60 * Math.sin(q * PI)}; if (bb) m.kasten({...l, bild: bb, uv: [0, .12, 1, .82]}); else m.kasten({...l, farbe: KERAMIK}); continue; }
      // Altes Bad: einzelne Fliesen lockern sich. Neues Bad: Licht läuft als Welle über die Wand.
      const zuf = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5) % 1; if (stufe === 1 && zuf < .34) { const t = f - (T.heute + 22 + zuf * 100), g = t > 0 ? Math.exp(-t / 16) * Math.sin(t / 3.2) : 0; Object.assign(b, {rz: g * .22, y: b.y + Math.abs(g) * 16, w: b.w * (1 - .07 * Math.abs(g)), h: b.h * (1 - .07 * Math.abs(g))}); }
      if (stufe === 2) { const g = berg(f, T.morgen + 24 + (i + j) * 2.6, 6); b.w *= 1 - .12 * g; b.h *= 1 - .12 * g; b.z = 90 * g; }
      if (bild) m.kasten({...b, bild, uv: ich && zu > 0 ? [mix(U0 + UW * i / SP, 0, zu), mix(j / ZE, .12, zu), mix(UW / SP, 1, zu), mix(1 / ZE, .82, zu)] : [U0 + UW * i / SP, j / ZE, UW / SP, 1 / ZE], dunkel: .25 * Math.sin(p * PI)}); else { m.kasten({...b, farbe: KERAMIK}); this.glanz(f, x, y, b.w, b.h, da, i + j); }
    }
  }
  /** Licht wandert über die Keramik. */
  private glanz(f: number, x: number, y: number, w: number, h: number, da: number, n: number) { const t = kl((f - 20 - n * 1.5) / 60), al = Math.sin(t * PI) * .5 * da; if (al > .02) this.m.kasten({x: x + mix(-.3, .3, t) * w, y: y - h * .1, w: w * .22, h: h * .62, r: w * .1, farbe: F.weiss, alpha: al, weich: 14}); }
  private texte(f: number) {
    this.tat = huepf(f, 40, 50, 2.4); this.hebe(this.w('Was ist', 220, 500), f, -20, T.wand - 8, CREME, {stufe: 1.5}); this.tat = dehn(f, 26, .4, 4); this.hebe(this.w('das?', 300, 1530), f, -4, T.wand - 6, CREME, {stufe: 2});
    const feld = (a: number, b: number, t: string, g: string) => { const e = raus(f, a, 26), w = rein(f, b, 12); if (f < a || w >= 1) return; this.m.kasten({x: 540, y: 1440, w: W + 40, h: 560, farbe: TINTE, alpha: .52 * e * (1 - w), weich: 260}); this.hebe(this.w(t, 170, 1370), f, a, b, CREME); this.hebe(this.w(g, 260, 1590), f, a + 8, b, CREME); };
    feld(T.heute, T.tipp - 2, 'Dein Bad', 'heute.'); feld(T.morgen, T.tipp2 - 6, 'Dein Bad', 'morgen.'); feld(T.oder, T.zu - 10, 'Oder', 'dunkel.');
    this.finger(f, T.tipp, 540, 1300, CREME); this.finger(f, T.tipp2, 900, 900, CREME);
    this.knall(this.w('Erst sehen.', 200, 480), f, T.erst, T.marke - 6, CREME); this.knall(this.w('Dann fliesen.', 164, 1560), f, T.dann, T.marke - 4, CREME);
  }
  /** Die Fliese dreht sich noch einmal um und ist die Fläche, auf der FOAV steht. */
  private schluss2(f: number) {
    const m = this.m, a = gross(f, T.marke), aus = rund(f, T.ende - 24, 26), g = a * (1 - aus), x = 540, y = mix(f < T.ende - 40 ? 1163 : 841, 960, g); if (f < T.ende + 4) { m.kasten({x, y, w: mix(448, W + 60, g), h: mix(455, H + 60, g), r: mix(32, 0, kl(g)), farbe: KERAMIK}); }
    // Fliesenwelle läuft von der Mitte über die Fläche
    if (f > T.marke + 48 && f < T.ende - 24) for (let i = 0; i < SP; i++) for (let j = 0; j < ZE; j++) { const p = rund(f, T.marke + 50 + Math.hypot(i - 3.5, j - 6.5) * 2.6, 24); if (p <= 0 || p >= 1) continue; const xx = (i + .5) * TW, yy = (j + .5) * TH; m.kasten({x: xx, y: yy, w: TW + 1, h: TH + 1, farbe: hex('#9CC4C2')}); m.kasten({x: xx, y: yy, w: TW * (1 - .08 * Math.sin(p * PI)), h: TH * (1 - .08 * Math.sin(p * PI)), r: 8, farbe: KERAMIK, ry: (p < .5 ? p : p - 1) * PI, z: 70 * Math.sin(p * PI)}); }
    this.umkreis(f, T.marke + 22, T.ende - 34, KARTEN, 'seite'); this.tat = (i) => { const g = berg(f, T.marke + 58 + Math.abs(i - 1.5) * 8, 7); return {dy: -8 * g, unscharf: 12 * g}; }; this.foav(f, T.marke + 14, 'Renderings aus Plan oder Foto.', TINTE, F.grau, T.ende - 34); this.kam(540, 960, 1);
  }
}
export const plan: Plan = {art: Quadrat, bilder: () => [ALT, NEU, DUNKEL], fest: [ALT, NEU, DUNKEL, 'photos/ring/cafe-2.jpg', 'photos/ring/wohnung.jpg'], frames: 750, fein: (f) => (f > 72 && f < 158 ? 26 : 8)};
