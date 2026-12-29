import {Buehne, type Station, PI, berg, dehn, huepf, EASE, F, gross, hex, kl, lauf, mix, pfad, raus, rein, rund, H, W, type Plan} from './basis';

/** „BewegDich“ (KI-Werbevideo): Ein stehendes Foto. Nur in einem Rahmen bewegt es sich, dann sprengt der Rahmen das Bild. */
const DUNKEL = hex('#1A110C'), CREME = hex('#F6EFE4'), MILCH0 = 150;
const T = {frage: -20, leben: 60, hier: 90, cup: 135, alles: 180, karte: 270, war: 282, drei: 360, w1: 390, w2: 420, w3: 450, reicht: 510, marke: 600, ende: 720};
const nM = (f: number) => Math.round(Math.min(368, MILCH0 + Math.max(0, f - T.leben) * .95 - (f >= T.karte ? (f - T.karte) * .95 : 0) + (f >= T.drei ? (f - T.drei) * 1 : 0))), nF = (f: number) => Math.round(Math.min(302, 60 + Math.max(0, f - T.drei) * 1.05)), nK = (f: number) => Math.round(Math.min(159, 1 + Math.max(0, f - T.drei) * .75));
const FEST0 = pfad('milch', MILCH0);

/** Schräg an den drei Filmtafeln entlang, bis sie zu einem Bild zusammenrücken. */
const FLUG: Station[] = [[T.drei - 1, {ry: .9, rx: .2, nah: -500, linse: 60}], [T.drei, {ry: .9, rx: .2, rz: -.1, nah: -500, linse: 60}], [T.drei + 20, {x: 480, y: 900, ry: .62, rx: .30, rz: -.10, nah: 260, linse: 60}], [T.w1 + 10, {}]];
class BewegDich extends Buehne {
  zeichne(f0: number) {
    const f = f0 >= T.ende ? f0 - 750 : f0;
    if (f < T.karte) this.rahmenbild(f); else if (f < T.drei + 24) this.karte(f); if (f >= T.drei) this.drei(f); if (f >= T.marke) this.schluss2(f);
  }
  /** Außen steht das Foto still, im Rahmen läuft der Film. */
  private rahmenbild(f: number) {
    const m = this.m, zoom = 1.06 + .05 * lauf(f, -24, T.karte, EASE.drift), c = rund(f, T.cup, 40), al = gross(f, T.alles), puls = 1 + .03 * Math.exp(-Math.pow((f - T.leben - 6) / 8, 2)), hol = rein(f, T.alles - 12, 12) * (1 - kl((f - T.alles) / 4)) * .08;
    const an = .5 + .5 * lauf(f, T.leben, T.leben + 20); m.kasten({x: 540, y: 960, w: W + 8, h: H + 14, bild: FEST0, zoom, dunkel: .62 * (.8 + .2 * lauf(f, T.leben - 6, T.leben + 24)) * (1 - kl(al))}); void an;
    let x = mix(mix(560, 500, c), 540, al), y = mix(mix(830, 1130, c), 960, al), w = mix(mix(560, 760, c), W + 90, al) * puls * (1 - hol), h = mix(mix(560, 620, c), H + 90, al) * puls * (1 - hol);
    { // Der Rahmen sucht das Bild ab, wird schmal um den Milchstrahl, dann breit um die Tasse
      const u = rund(f, 2, 56), s = rund(f, 98, 22) * (1 - c); x += 230 * Math.sin(PI * 2 * u) - 60 * s; y += 190 * Math.sin(PI * u) + 20 * s; w -= (90 * Math.sin(PI * 2 * u) + 270 * s) * (1 - kl(al)); h += 90 * s; }
    m.schere({x: x - w / 2, y: y - h / 2, w, h}); m.kasten({x: 540, y: 960, w: W + 8, h: H + 14, bild: pfad('milch', nM(f)), zoom}); m.schere(null);
    if (al < .99) for (const [dx, dy, bw, bh] of [[0, -h / 2, w + 12, 12], [0, h / 2, w + 12, 12], [-w / 2, 0, 12, h], [w / 2, 0, 12, h]]) m.kasten({x: x + dx, y: y + dy, w: bw, h: bh, r: 2, farbe: CREME});
    this.tat = huepf(f, 26, 60, 2); this.hebe(this.w('Bewegt sich', 172, 420), f, T.frage, T.leben + 12, CREME, {stufe: 1.4}); this.tat = dehn(f, 10, .35, 4); this.hebe(this.w('das?', 300, 1500), f, T.frage + 8, T.leben + 14, CREME, {stufe: 1.4});
    this.scharf(this.w('Nur hier.', 230, 440), f, T.hier, T.alles - 8, CREME); this.tat = dehn(f, T.alles + 34, .4, 3.4); this.knall(this.w('Alles.', 370, 460), f, T.alles + 4, T.karte - 10, DUNKEL);
  }
  /** Der Film hält an, der Rahmen zieht sich zur Fotokarte zusammen: Das war ein Foto. */
  private karte(f: number) {
    const m = this.m, k = gross(f, T.karte), v = rein(f, T.drei - 14, 16), blitz = Math.exp(-Math.pow((f - T.karte - 1) / 2.2, 2)); this.flach(DUNKEL);
    const w = mix(W + 8, 640, k), h = mix(H + 14, 800, k), y = mix(960, 1080, k) , rz = -.05 * k * (1 - v), b = {x: 540, y, w: w * (1 + .02 * lauf(f, T.karte + 20, T.drei, EASE.drift)), h: h * (1 + .02 * lauf(f, T.karte + 20, T.drei, EASE.drift)), rz};
    m.schatten({...b, w: b.w + 56 * k, h: b.h + 56 * k}, .6 * k, 60, 40); m.kasten({...b, w: b.w + 56 * k, h: b.h + 56 * k, r: 10 * k, farbe: CREME}); m.kasten({...b, r: 4 * k, bild: pfad('milch', nM(T.karte)), zoom: 1.11, fokus: [.5, mix(.5, .42, k)]}); if (blitz > .03) m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, farbe: CREME, alpha: blitz * .55});
    this.hebe(this.w('Das war', 190, 390), f, T.war, T.drei - 12, CREME); this.hebe(this.w('ein Foto.', 210, 600), f, T.war + 8, T.drei - 10, CREME);
  }
  /** Drei Streifen, drei Filme; jeder wächst für sein Wort. */
  private drei(f: number) {
    const m = this.m, zu = rund(f, T.marke, 28); if (zu >= 1) return; const g = [T.w1, T.w2, T.w3].map((t, i, a) => gross(f, t) * (1 - (i < 2 ? gross(f, a[i + 1]) : gross(f, T.reicht)))), s = g.map((x) => 1 + 2.6 * Math.max(0, x)), su = s[0] + s[1] + s[2], bilder = [pfad('fahrt', nF(f)), pfad('makro', nK(f)), pfad('milch', nM(f))]; let y = 0; if (f > T.drei + 22) this.flach(DUNKEL);
    const alt = m.maske; this.fliege(f, FLUG);
    s.forEach((q, i) => { const h = H * q / su, e = gross(f, T.drei - 2 + i * 4), dx = (1 - e) * (i % 2 ? -1 : 1) * 1500, tief = 1 - rund(f, T.w1 - 16, 26); m.kasten({x: 540 + dx, y: y + h / 2, w: W + 8, h: h - 10, bild: bilder[i], dunkel: .3 * kl(g[i]), fokus: [.5, [.42, .45, .6][i]], zoom: 1.04 + .05 * lauf(f, T.drei, T.marke, EASE.drift), z: tief * (1 - i) * 520}); y += h; }); this.fliege();
    ([['Dampf.', T.w1, T.w2], ['Krümel.', T.w2, T.w3], ['Milch.', T.w3, T.reicht]] as [string, number, number][]).forEach(([t, a, b], i) => { let yy = 0; for (let k = 0; k < i; k++) yy += H * s[k] / su; const h = H * s[i] / su; this.knall(this.w(t, this.passt(t, 860, 330), yy + h / 2 + 100), f, a + 3, b - 7, CREME); });
    const d = lauf(f, T.reicht, T.reicht + 14); if (d > 0) { m.kasten({x: 540, y: 960, w: W + 40, h: H + 40, farbe: DUNKEL, alpha: .5 * d}); this.hebe(this.w('Ein Foto', 240, 900), f, T.reicht + 4, T.marke - 6, CREME); this.hebe(this.w('reicht.', 330, 1180), f, T.reicht + 14, T.marke - 4, CREME); }
    m.maske = alt; void rein; void kl; void raus; void F;
  }
  private schluss2(f: number) {
    const m = this.m, a = rund(f, T.marke, 28), aus = rund(f, T.ende - 28, 28); // Der Rahmen schließt sich um die Marke und geht am Ende wieder auf
    const w = mix(W + 60, 940, a), h = mix(H + 60, 600, a); m.schere(null); if (a < 1) { for (const [x, y, bw, bh] of [[540, (960 - h / 2) / 2, W + 40, 960 - h / 2], [540, 1920 - (960 - h / 2) / 2, W + 40, 960 - h / 2], [(540 - w / 2) / 2, 960, 540 - w / 2, H], [1080 - (540 - w / 2) / 2, 960, 540 - w / 2, H]]) if (bw > 0 && bh > 0) m.kasten({x, y, w: bw + 2, h: bh + 2, farbe: DUNKEL}); m.kasten({x: 540, y: 960, w, h, farbe: DUNKEL, alpha: lauf(f, T.marke + 6, T.marke + 26)}); } else this.flach(DUNKEL);
    if (aus > 0) { const v3 = this.w('FOAV', 300, 1010).b[3], iw = mix(v3.w + 56, W + 80, aus), ih = mix(320, H + 80, aus), ix = mix(v3.x + v3.w / 2, 540, aus), iy = mix(903, 960, aus); m.schere({x: ix - iw / 2, y: iy - ih / 2, w: iw, h: ih}); m.kasten({x: 540, y: 960, w: W + 8, h: H + 14, bild: FEST0, zoom: 1.06, dunkel: .496}); m.schere(null); }
    // Der Rahmen springt von Buchstabe zu Buchstabe: Was darin steht, bewegt sich
    const q0 = this.w('FOAV', 300, 1010); let ex = 540, ew = w, ey = 960, eh = h; q0.b.forEach((b, i) => { const p = rund(f, T.marke + 50 + i * 10, 11); ex = mix(ex, b.x + b.w / 2, p); ew = mix(ew, b.w + 56, p); ey = mix(ey, 903, p); eh = mix(eh, 320, p); });
    { const p = rund(f, T.marke + 48, 14) * (1 - lauf(f, T.ende - 30, T.ende - 20)), v = Math.max(0, f - T.marke - 40); if (p > .01) m.kasten({x: ex, y: ey, w: ew, h: eh, bild: pfad('milch', 170 + Math.round(v * .95)), dunkel: .38, zoom: 1.5, fokus: [.45, .62], alpha: p}); } const rw = mix(ew, 560, aus), rh = mix(eh, 560, aus), rx = mix(ex, 560, aus), ry = mix(ey, 830, aus); for (const [dx, dy, bw, bh] of [[0, -rh / 2, rw + 12, 12], [0, rh / 2, rw + 12, 12], [-rw / 2, 0, 12, rh], [rw / 2, 0, 12, rh]]) m.kasten({x: rx + dx, y: ry + dy, w: bw, h: bh, r: 2, farbe: CREME});
    this.tat = (i) => { const g = berg(f, T.marke + 60 + i * 10, 5); return {dy: -6 * g}; }; if (f < T.ende - 8) this.foav(f, T.marke + 16, 'Videos aus einem Foto.', CREME, hex('#C9B8A3'), T.ende - 34); this.kam(540, 960, 1);
  }
}
export const plan: Plan = {art: BewegDich, bilder: (f0) => { const f = f0 >= T.ende ? f0 - 750 : f0; return [...(f < T.drei + 26 ? [pfad('milch', f >= T.karte ? nM(T.karte) : nM(f))] : []), ...(f >= T.karte && f < T.karte + 4 ? [pfad('milch', nM(T.karte))] : []), ...(f >= T.drei - 2 && f < T.marke + 30 ? [pfad('fahrt', nF(f)), pfad('makro', nK(f)), pfad('milch', nM(f))] : []), ...(f >= T.marke + 38 && f < T.ende ? [pfad('milch', 170 + Math.round(Math.max(0, f - T.marke - 40) * .95))] : [])]; }, fest: [FEST0], frames: 750, fein: (f) => (f > 356 && f < 402 ? 20 : 10)};
