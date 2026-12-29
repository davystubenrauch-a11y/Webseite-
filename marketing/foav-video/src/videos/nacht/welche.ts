import {Buehne, type Station, dehn, wende, EASE, F, PI, gross, hex, kl, lauf, mix, raus, rein, rund, stoss, H, W, type Plan} from './basis';

/** „Welche“ (Websites): Eine Wand aus lauter gleichen Seiten. Eine Kachel reißt sich los, dreht sich um, und mit ihr die ganze Wand. */
const S = hex('#0C0D10'), P = hex('#EDEEF0'), WEISS = hex('#FAFAFA'), LILA = hex('#1F5BFF');
const GLEICH = 'screens/klar/alt.jpg', SEITE = ['cafe', 'altbau', 'haus', 'bad', 'back'].map((n) => `screens/nacht/${n}.jpg`);
const T = {frage: 60, lauf: 150, alle: 165, stopp: 240, los: 255, dreh: 270, voll: 300, zurueck: 375, welle: 390, zwei: 480, deine: 495, marke: 600, ende: 750};
const KW = 300, KH = 533, LX = 336, LY = 569, N = 9, M = 9;

/** Start in einer Seite, dann flach über die endlose Wand; im Rennen der Spalten legt sich die Kamera auf die andere Seite. */
const FLUG: Station[] = [[8, {}], [44, {y: 980, rx: .86, rz: .52, nah: 500, linse: 70}], [120, {y: 900, rx: .74, rz: .34, nah: 340, linse: 60}], [198, {y: 940, rx: .80, rz: -.46, nah: 620, linse: 60}], [T.los - 8, {}]];
class Welche extends Buehne {
  private jetzt = 0;
  zeichne(f0: number) {
    const f = f0 >= T.ende ? f0 - 780 : f0; this.jetzt = f;
    if (f < T.marke + 26) {
      this.flach(P); const zurueck = rund(f, T.zurueck, 34), voll = gross(f, T.voll);
      // Kamera: ganz nah an einer Seite, dann die Wand, später noch einmal in eine andere hinein
      const nah = 1 - rund(f, 4, 60), hin = rund(f, T.zwei, 36), z = mix(mix(.9, 3.6, nah), 3.9 + .1 * lauf(f, T.zwei + 30, T.marke, EASE.drift), hin), kx = mix(540, 540 + LX, hin), ky = mix(960, 960 - LY, hin); const kipp = -.10 * Math.sin(kl((f - T.zurueck) / 110) * PI) * (1 - hin);
      const still = 1 + .03 * lauf(f, T.frage, T.lauf, EASE.drift) * (1 - lauf(f, T.lauf, T.lauf + 20)); this.kam(kx, ky, z * still, kipp); const flieg = this.fliege(f, FLUG);
      const dunkel = .78 * lauf(f, T.los - 14, T.los) * (1 - lauf(f, T.welle, T.welle + 24)), frage = lauf(f, T.frage - 22, T.frage + 8, EASE.inOut) * (1 - lauf(f, T.los - 12, T.los));
      for (let i = 0; i < N; i++) {
        // Spalten rasen gegeneinander und rasten wieder genau ein
        const s = i - 4, richt = s % 2 ? 1 : -1, ruck = richt * LY * 6 * lauf(f, T.lauf + Math.abs(s) * 3, T.stopp + Math.abs(s) * 2, EASE.inOut) - richt * LY * 3 * lauf(f, T.frage - 6, T.lauf + 4, EASE.inOut);
        for (let j = 0; j < M; j++) {
          const span = LY * M; let y = (j - 4) * LY + ruck; y = ((y + span / 2) % span + span) % span - span / 2; const x = 540 + s * LX, yy = 960 + y; if (!flieg && Math.abs((x - kx) * z) > 540 + KW * z || !flieg && Math.abs((yy - ky) * z) > 960 + KH * z) continue; const mitte = s === 0 && Math.abs(y) < 5; if (mitte && f >= T.los - 14) continue;
          const zeile = Math.round(y / LY), w = T.welle + Math.hypot(s, zeile) * 9, d = raus(f, w, 34), n = ((s + zeile * 2) % 5 + 5) % 5; this.kachel(x, yy, d, SEITE[(s === 1 && zeile === -1) ? 4 : n], dunkel);
        }
      }
      if (f >= T.los - 14) { // die eine
        const zit = f < T.los + 14 ? Math.sin(f * 1.9) * .035 * kl((f - T.los + 14) / 16) : 0, heb = gross(f, T.los), d = raus(f, T.dreh, 34), v = voll * (1 - zurueck); const kz = mix(1 + .16 * heb * (1 - zurueck), 1, 0); this.kachel(540, 960, d, SEITE[2], 0, kz, v, zit, heb * (1 - zurueck), z);
      }
      this.kam(540, 960, 1); this.fliege();
      if (frage > 0) this.m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, farbe: P, alpha: frage * mix(.70, .64, lauf(f, T.lauf, T.lauf + 20))});
    }
    this.schrift(f); if (f >= T.marke) this.foavSchluss(f);
  }
  private kachel(x: number, y: number, d: number, seite: string, dunkel: number, kz = 1, voll = 0, rz = 0, heb = 0, z = 1) {
    voll = Math.min(1, voll * 1.045); // füllt das Bild früher ganz, sonst blitzt die Wand am Rand durch
    const a = d * PI, vorn = d < .5, w = mix(KW * kz, W / z + 2, voll), h = mix(KH * kz, H / z + 2, voll), r = mix(16, 0, voll); if (heb > 0) this.m.schatten({x, y, w: w * Math.abs(Math.cos(a)), h, r}, .5 * heb, 46, 34);
    this.m.kasten({x, y, w, h, r, rz, ry: vorn ? a : a - PI, z: Math.sin(a) * 160, bild: vorn ? GLEICH : seite, dunkel, farbe: WEISS, fokus: [.95, .62], zoom: voll > 0 ? 1 + .05 * voll * lauf(this.jetzt, T.voll, T.zurueck + 20, EASE.drift) : 1});
  }
  private schrift(f: number) {
    const zeig = (s: ReturnType<Welche['w']>, a: number, b: number, c: typeof S) => this.scharf(s, f, a, b, c);
    zeig(this.w('Welche ist', 196, 930), T.frage, T.lauf - 4, S); this.tat = wende(f, T.frage + 38, S, 3); zeig(this.w('deine?', 330, 1200), T.frage + 8, T.lauf - 2, LILA);
    zeig(this.w('Alle', 330, 900), T.alle, T.los - 18, S); this.tat = dehn(f, T.alle + 40, .35, 3); zeig(this.w('gleich.', 300, 1170), T.alle + 12, T.los - 16, LILA);
    if (f >= T.deine - 8 && f < T.marke + 6) { const al = lauf(f, T.deine - 8, T.deine + 10); // Hinter dem Satz rollen ganze Seiten durch
      [2, 1, 3, 0, 4].forEach((n, k) => { const t = T.deine + 22 + k * 13, p = raus(f, t, 20); if (f < t || raus(f, t + 13, 20) >= 1) return; this.m.kasten({x: 540, y: 960 + (1 - p) * 2080, w: 1170, h: 2079, bild: SEITE[n], zoom: 1.12 - .12 * raus(f, t, 40)}); }); this.m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, farbe: S, alpha: .60 * al}); this.scharf(this.w('Deine', 330, 930), f, T.deine, T.marke - 4, WEISS); this.scharf(this.w('nicht.', 330, 1230), f, T.deine + 24, T.marke - 2, WEISS); }
  }
  private foavSchluss(f: number) {
    const a = rund(f, T.marke, 26), zu = rund(f, T.ende - 26, 26); if (a < 1) this.m.maske = {x: 540, y: 960, r: a * 1300, innen: true, weich: 3}; this.flach(P); // Jeder Buchstabe dreht sich um und ist kurz eine Website
    const t0 = T.marke + 56, hin = (i: number) => rund(f, t0 + i * 5, 20), her = (i: number) => rund(f, t0 + 46 + i * 5, 20); this.tat = (i) => { const p = hin(i), q = her(i); return p <= 0 || q >= 1 ? {} : p < .5 ? {ry: p * PI} : q > .5 ? {ry: (q - 1) * PI} : {alpha: 0}; };
    const s = this.foav(f, T.marke + 12, 'Websites, die nur zu dir passen.', S, F.grau, T.ende - 12); s.b.forEach((b, i) => { const p = hin(i), q = her(i); if (p < .5 || q > .5) return; const k = {x: b.x + b.w / 2, y: 900, w: 206, h: 330, r: 18, ry: p < 1 ? (p - 1) * PI : q * PI, z: 60 * Math.sin((p < 1 ? p : q) * PI)}; this.m.schatten({...k, w: 206 * Math.cos(k.ry)}, .28, 34, 18); this.m.kasten({...k, bild: SEITE[[0, 2, 4, 1][i]], fokus: [.5, .2]}); }); this.kam(540, 960, 1); this.m.maske = undefined; if (zu > 0) this.m.kasten({x: 540, y: 960 + (H + 60) * (1 - zu), w: W + 4, h: H + 4, r: 50 * (1 - zu), bild: GLEICH}); void rein; void stoss;
  }
}
export const plan: Plan = {art: Welche, bilder: () => [GLEICH, ...SEITE], fest: [GLEICH, ...SEITE], frames: 780, fein: (f) => (f > 130 && f < 250 ? 20 : f < 252 ? 18 : 10)};
