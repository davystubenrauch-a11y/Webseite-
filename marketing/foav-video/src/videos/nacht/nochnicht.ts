import {Buehne, EASE, F, PI, gross, hex, kl, lauf, mix, raus, rein, rund, stoss, H, W, type Plan} from './basis';

/** „Noch nicht“ (Renderings): Eine Linie liegt auf der Wiese, zeichnet das Haus, zieht es hoch und wird am Ende der Strich unter FOAV. */
const P = (n: string) => `photos/neubau/hoch-${n}`, GRUND = P('grund.jpg'), TAG = P('tag.jpg'), ABEND = P('abend.jpg'), NACHT = P('nacht.jpg'), LIN = P('linien.png');
const HELL = hex('#FAFAF7'), PLAN = hex('#0F2742'), TINTE = hex('#10151C');
const BODEN = 1314; // Bodenlinie des Hauses im Bild
const T = {noch: 90, linie: 118, plan: 142, haus: 240, so: 288, abend: 354, nacht: 414, karte: 480, vor: 498, marke: 600, ende: 726};

class NochNicht extends Buehne {
  zeichne(f0: number) {
    const f = f0 >= T.ende ? f0 - 750 : f0, m = this.m; const ende = f >= T.marke;
    if (!ende || f < T.marke + 26) {
      const k = gross(f, T.karte), z = 1.02 + .05 * lauf(f, -24, T.plan, EASE.drift) * (1 - rund(f, T.plan, 30)) + .06 * lauf(f, T.haus, T.karte, EASE.drift) * (1 - k); this.flach(HELL);
      const bw = mix(W, 760, k), bh = mix(H, 900, k), by = mix(960, 1130, k), bild = (p: string, kr?: {x: number; y: number; r: number; weich: number}, al = 1) => m.kasten({x: 540, y: by, w: bw + 4 * (1 - k), h: bh + 4 * (1 - k), r: 40 * k, bild: p, zoom: z, fokus: [.5, mix(.5, .62, k)], alpha: al, kreis: kr ? {...kr, innen: true} : undefined});
      const auf = rund(f, T.haus, 50);
      if (f < T.haus + 60) bild(GRUND);
      // Bauplan: das Foto wird dunkelblau, die Linie zeichnet
      const pl = lauf(f, T.plan - 6, T.plan + 16) * (1 - lauf(f, T.haus + 34, T.haus + 54)); if (pl > 0 && f < T.haus + 60) { m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, farbe: PLAN, alpha: .86 * pl}); for (let i = 0; i < 9; i++) { const g = raus(f, T.plan + i * 3, 30); m.kasten({x: 540, y: 120 + i * 210, w: W * g, h: 2, farbe: HELL, alpha: .10 * pl}); m.kasten({x: i * 135, y: 960, w: 2, h: H * g, farbe: HELL, alpha: .10 * pl}); }
        const teil = lauf(f, T.plan + 4, T.haus - 14, EASE.inOut); m.zeichnung({x: 540, y: 960, w: W * z, h: H * z, bild: LIN, teil, farbe: HELL, alpha: pl}); }
      // Das Haus steigt aus der Linie: unten Bild, oben noch Zeichnung
      const yL = mix(960 + (BODEN - 960) * z, -20, auf);
      if (f >= T.haus) { m.schere({x: -20, y: yL, w: W + 40, h: H + 60 - yL}); if (auf < 1 || f < T.nacht + 60) { if (auf >= 1) m.schere(null); bild(TAG); } m.schere(null); }
      if (f >= T.abend) { const r = rund(f, T.abend, 46); bild(ABEND, r < 1 ? {x: 455, y: 960 + (880 - 960) * z, r: r * 1500, weich: 220} : undefined); }
      if (f >= T.nacht) { const r = rund(f, T.nacht, 46); bild(NACHT, r < 1 ? {x: 540, y: 1560, r: r * 1700, weich: 220} : undefined); }
      // Linie
      const lg = raus(f, T.linie, 30), y0 = 960 + (BODEN - 960) * z; if (f >= T.linie && yL > -10) { const wank = stoss(f, T.linie + 6, 8, 3) * 10; m.kasten({x: 540, y: mix(y0, yL, f >= T.haus ? 1 : 0) + wank, w: mix(20, W + 40, lg), h: 9, r: 4, farbe: HELL}); }
      this.texte(f, k);
    }
    if (f >= T.marke) this.schluss2(f);
  }
  private texte(f: number, k: number) {
    // Die Buchstaben stehen auf der Wiese
    const a = this.w('Hier steht', 200, 700), b = this.w('nichts.', 300, 960); this.hebe(a, f, -22, T.noch - 8, HELL, {stufe: 1.5}); this.hebe(b, f, -8, T.noch - 6, HELL, {stufe: 1.5});
    this.knall(this.w('Noch.', 380, 900), f, T.noch, T.plan - 4, HELL);
    this.hebe(this.w('Bald so.', 250, 1530), f, T.so, T.abend + 20, HELL); this.hebe(this.w('Oder so.', 250, 1530), f, T.abend + 34, T.karte - 12, HELL);
    if (k > .01) { this.hebe(this.w('Sehen, bevor', 160, 380), f, T.vor, T.marke - 8, TINTE); this.hebe(this.w('gebaut wird.', 172, 570), f, T.vor + 10, T.marke - 6, TINTE); }
  }
  private schluss2(f: number) {
    const m = this.m, zu = rund(f, T.marke, 24), aus = rund(f, T.ende - 28, 28); m.schere({x: -20, y: H * (1 - zu), w: W + 40, h: H * zu + 40}); this.flach(HELL); m.schere(null); if (zu < 1) m.kasten({x: 540, y: H * (1 - zu), w: W + 40, h: 9, farbe: TINTE});
    this.foav(f, T.marke + 14, 'Renderings aus Plan oder Foto.', TINTE, F.grau, T.ende - 14); this.kam(540, 960, 1); if (aus > 0) { const y = H * (1 - aus) - 10; m.schere({x: -20, y, w: W + 40, h: H + 40}); m.kasten({x: 540, y: 960, w: W + 4, h: H + 4, bild: GRUND, zoom: 1.02, fokus: [.5, .5]}); m.schere(null); m.kasten({x: 540, y, w: W + 40, h: 9, farbe: TINTE, alpha: 1 - rein(f, T.ende - 6, 6)}); } void PI; void kl; void rein;
  }
}
export const plan: Plan = {art: NochNicht, bilder: () => [GRUND, TAG, ABEND, NACHT, LIN], fest: [GRUND, TAG, ABEND, NACHT, LIN], frames: 750, fein: (f) => (f > 250 && f < 320 ? 12 : 8)};
