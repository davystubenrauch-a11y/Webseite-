import {Buehne, type Station, bahn, misch, type Karte, berg, dehn, huepf, EASE, F, PI, gross, hex, kl, lauf, mix, raus, rein, rund, stoss, H, W, type Plan} from './basis';

/** „Noch nicht“ (Renderings): Eine Linie liegt auf der Wiese, zeichnet das Haus, zieht es hoch und wird am Ende der Strich unter FOAV. */
const P = (n: string) => `photos/neubau/hoch-${n}`, GRUND = P('grund.jpg'), TAG = P('tag.jpg'), ABEND = P('abend.jpg'), NACHT = P('nacht.jpg'), LIN = P('linien.png');
const HELL = hex('#FAFAF7'), PLAN = hex('#0F2742'), TINTE = hex('#10151C');
const BODEN = 1314; // Bodenlinie des Hauses im Bild
const T = {noch: 90, linie: 120, plan: 135, haus: 240, so: 285, abend: 360, nacht: 420, karte: 480, vor: 495, marke: 600, ende: 720};

/** Echte Bilder rund um FOAV im Schluss. */
const KARTEN: Karte[] = [{bild: 'photos/ring/villa.jpg', x: 250, y: 400, w: 400, h: 310, t: 1, rz: -0.04}, {bild: 'photos/ring/haus-nacht.jpg', x: 800, y: 470, w: 420, h: 320, t: 1.15, rz: 0.05}, {bild: 'photos/ring/bad.jpg', x: 170, y: 1480, w: 270, h: 350, t: 1.1, rz: 0.04}, {bild: 'photos/ring/cafe-2.jpg', x: 540, y: 1400, w: 360, h: 230, t: 0.75, rz: -0.02}, {bild: 'photos/ring/wohnung.jpg', x: 910, y: 1500, w: 270, h: 430, t: 1, rz: -0.05}];
/** Die Drohne kreist flach über dem Bauplan; während die Linien stehen, richtet sie sich auf. */
const FLUG: Station[] = [[T.plan - 2, {}], [T.plan + 30, {x: 560, y: 1160, rx: 1.02, rz: .55, nah: 760, linse: 38}], [T.plan + 72, {x: 520, y: 900, rx: .84, rz: -.38, nah: 420, linse: 30}], [T.haus + 2, {}]];
class NochNicht extends Buehne {
  zeichne(f0: number) {
    const f = f0 >= T.ende ? f0 - 750 : f0, m = this.m; const ende = f >= T.marke;
    if (!ende || f < T.marke + 26) {
      const k = gross(f, T.karte), z = 1.02 + .05 * lauf(f, -24, T.plan, EASE.drift) * (1 - rund(f, T.plan, 30)) + .06 * lauf(f, T.haus, T.karte, EASE.drift) * (1 - k), zg = 1.02 + .20 * lauf(f, -34, T.plan + 16, EASE.drift); this.flach(HELL); this.kam(540, 960, 1);
      const bw = mix(W, 760, k), bh = mix(H, 900, k), by = mix(960, 1130, k), bild = (p: string, kr?: {x: number; y: number; r: number; weich: number}, al = 1) => m.kasten({x: 540, y: by, w: bw + 4 * (1 - k), h: bh + 4 * (1 - k), r: 40 * k, bild: p, zoom: p === GRUND && !ende && f < T.haus ? zg : z, fokus: [.5, mix(.5, .62, k)], alpha: al, kreis: kr ? {...kr, innen: true} : undefined});
      const auf = rund(f, T.haus, 50);
      const flieg = bahn(f, FLUG); if (f < T.haus + 60) bild(GRUND, undefined, flieg ? 1 - lauf(f, T.plan + 4, T.plan + 14) : 1); if (flieg) { this.flach(misch(PLAN, HELL, .02), undefined); if (f < T.plan + 14) bild(GRUND, undefined, 1 - lauf(f, T.plan + 4, T.plan + 14)); m.flug = flieg; }
      // Bauplan: das Foto wird dunkelblau, die Linie zeichnet
      const pl = lauf(f, T.plan - 6, T.plan + 16) * (1 - lauf(f, T.haus + 34, T.haus + 54)); if (pl > 0 && f < T.haus + 60) { if (!flieg) m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, farbe: misch(PLAN, HELL, .02), alpha: mix(1, .86, lauf(f, T.haus + 2, T.haus + 20)) * pl}); if (flieg) for (let i = -14; i < 24; i++) { if (i < 0 || i > 8) m.kasten({x: i * 135, y: 960, w: 2, h: 5400, farbe: HELL, alpha: .10 * pl}); m.kasten({x: 540, y: 120 + (i - 4) * 210 + (i > 3 && i < 13 ? 9999 : 0), w: 4900, h: 2, farbe: HELL, alpha: .10 * pl}); } for (let i = 0; i < 9; i++) { const g = raus(f, T.plan + i * 3, 30); m.kasten({x: 540, y: 120 + i * 210, w: W * g, h: 2, farbe: HELL, alpha: .10 * pl}); m.kasten({x: i * 135, y: 960, w: 2, h: H * g, farbe: HELL, alpha: .10 * pl}); }
        const teil = lauf(f, T.plan + 4, T.haus - 14, EASE.inOut); m.zeichnung({x: 540, y: 960, w: W * z, h: H * z, bild: LIN, teil, farbe: HELL, alpha: pl});
        // Maßlinien fahren aus, wie auf einem echten Plan
        for (const [t, x, y, l, hoch] of [[178, 540, 1450, 900, 0], [186, 120, 860, 820, 1], [194, 540, 230, 620, 0]] as number[][]) { const e = raus(f, t, 26) * l, a = pl * kl((f - t) / 6); if (f < t) continue; m.kasten({x, y, w: hoch ? 6 : e, h: hoch ? e : 6, farbe: HELL, alpha: a}); for (const s of [-1, 1]) m.kasten({x: x + (hoch ? 0 : s * e / 2), y: y + (hoch ? s * e / 2 : 0), w: hoch ? 54 : 6, h: hoch ? 6 : 54, rz: .5, farbe: HELL, alpha: a}); }
      }
      this.fliege();
      // Das Haus steigt aus der Linie: unten Bild, oben noch Zeichnung
      const yL = mix(960 + (BODEN - 960) * z, -20, auf);
      if (f >= T.haus) { m.schere({x: -20, y: yL, w: W + 40, h: H + 60 - yL}); if (auf < 1 || f < T.nacht + 60) { if (auf >= 1) m.schere(null); bild(TAG, undefined, lauf(f, T.haus, T.haus + 16)); } m.schere(null); }
      if (f >= T.abend) { const r = rund(f, T.abend, 46); bild(ABEND, r < 1 ? {x: 455, y: 960 + (880 - 960) * z, r: r * 1500, weich: 220} : undefined); }
      if (f >= T.nacht) { const r = rund(f, T.nacht, 46); bild(NACHT, r < 1 ? {x: 540, y: 1560, r: r * 1700, weich: 220} : undefined); }
      // Linie
      const lg = raus(f, T.linie, 30), y0 = 960 + (BODEN - 960) * z; if (f >= T.linie && yL > -10) { const wank = stoss(f, T.linie + 6, 8, 3) * 10; m.flug = flieg; m.kasten({x: 540, y: mix(y0, yL, f >= T.haus ? 1 : 0) + wank, w: flieg ? 5000 : mix(20, W + 40, lg), h: 9, r: 4, farbe: HELL}); this.fliege(); }
      // Das Haus in der Karte dreht sich durch: Grundstück, Tag, Abend, Nacht
      if (f >= T.karte + 34) { const KF = [NACHT, GRUND, TAG, ABEND, NACHT]; let i = 0; while (i < 3 && f >= T.karte + 34 + (i + 1) * 20) i++; const p = rund(f, T.karte + 34 + i * 20, 19), b0 = {x: 540, y: by, w: bw, h: bh}; this.flach(HELL); m.schatten({...b0, w: bw * Math.abs(Math.cos(p * PI)), r: 40}, .26, 60, 40); m.kasten({...b0, r: 40, bild: KF[p < .5 ? i : i + 1], zoom: z, fokus: [.5, .62], ry: (p < .5 ? p : p - 1) * PI, z: 120 * Math.sin(p * PI)}); }
      this.kam(540, 960, 1); this.texte(f, k);
    }
    if (f >= T.marke) this.schluss2(f);
  }
  private texte(f: number, k: number) {
    // Die Buchstaben stehen auf der Wiese
    const a = this.w('Hier steht', 200, 700), b = this.w('nichts.', 300, 960); this.tat = huepf(f, 20, 60, 2.5); this.hebe(a, f, -22, T.noch - 8, HELL, {stufe: 1.5}); this.tat = dehn(f, 44, .4, 4); this.hebe(b, f, -8, T.noch - 6, HELL, {stufe: 1.5});
    this.knall(this.w('Noch.', 380, 900), f, T.noch, T.plan - 4, HELL);
    this.hebe(this.w('Bald so.', 250, 1530), f, T.so, T.abend + 20, HELL); this.hebe(this.w('Oder so.', 250, 1530), f, T.abend + 34, T.karte - 12, HELL);
    if (k > .01) { this.hebe(this.w('Sehen, bevor', 160, 380), f, T.vor, T.marke - 8, TINTE); this.hebe(this.w('gebaut wird.', 172, 570), f, T.vor + 10, T.marke - 6, TINTE); }
  }
  private schluss2(f: number) {
    const m = this.m, zu = rund(f, T.marke, 24), aus = rund(f, T.ende - 28, 28); m.schere({x: -20, y: H * (1 - zu), w: W + 40, h: H * zu + 40}); this.flach(HELL); m.schere(null); if (zu < 1) m.kasten({x: 540, y: H * (1 - zu), w: W + 40, h: 9, farbe: TINTE});
    const us = rund(f, T.marke + 56, 34), ua = rund(f, T.marke + 84, 20), q0 = this.w('FOAV', 300, 1010), xa = q0.b[0].x, xe = q0.b[3].x + q0.b[3].w, li = mix(xa, xe, ua), re = mix(xa, xe, us); if (re > li + 1) m.kasten({x: (li + re) / 2, y: 1052, w: re - li, h: 14, r: 5, farbe: TINTE}); this.tat = (i) => { const b2 = q0.b[i], g = berg(re, b2.x + b2.w / 2, 90) * (us > 0 && us < 1 ? 1 : 0); return {dy: -8 * g, unscharf: 14 * g}; };
    this.umkreis(f, T.marke + 26, T.ende - 26, KARTEN, 'vorbei'); this.foav(f, T.marke + 14, 'Renderings aus Plan oder Foto.', TINTE, F.grau, T.ende - 14); this.kam(540, 960, 1); if (aus > 0) { const y = H * (1 - aus) - 10; m.schere({x: -20, y, w: W + 40, h: H + 40}); m.kasten({x: 540, y: 960, w: W + 4, h: H + 4, bild: GRUND, zoom: 1.02, fokus: [.5, .5]}); m.schere(null); m.kasten({x: 540, y, w: W + 40, h: 9, farbe: TINTE, alpha: 1 - rein(f, T.ende - 6, 6)}); } void PI; void kl; void rein;
  }
}
export const plan: Plan = {art: NochNicht, bilder: () => [GRUND, TAG, ABEND, NACHT, LIN], fest: [...KARTEN.map((k) => k.bild), GRUND, TAG, ABEND, NACHT, LIN], frames: 750, fein: (f) => (f > 130 && f < 244 ? 24 : f > 600 ? 14 : f > 250 && f < 320 ? 12 : 8)};
