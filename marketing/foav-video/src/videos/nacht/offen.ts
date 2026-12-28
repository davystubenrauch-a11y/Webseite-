import {Buehne, EASE, F, PI, gross, hex, kl, klein, lauf, mix, raus, rein, rund, wippe, type Farbe, type Plan} from './basis';

/** „Offen“ (Websites): Ein Kreis trägt den Film: Sonne, Mond, Schalterknopf, Meldung, Sonne. Deine Seite hat offen, während du schläfst. */
const TAG = hex('#DCEBFA'), ABEND = hex('#5B7FB8'), NACHT = hex('#0B1230'), SONNE = hex('#FFF6E3'), HELL = hex('#F7F8FA'), TINTE = hex('#0B1230'), GRUEN = hex('#1E7A5A'), KARTE = hex('#FFFFFF');
const T = {uhr: 6, nacht: 78, such: 96, zu: 162, schlaf: 228, seite: 294, um: 348, karte: 408, karte2: 446, morgen: 510, guten: 548, marke: 630, ende: 756};
const farbe = (a: Farbe, b: Farbe, p: number): Farbe => [mix(a[0], b[0], p), mix(a[1], b[1], p), mix(a[2], b[2], p)];

class Offen extends Buehne {
  zeichne(f0: number) {
    const f = f0 >= T.ende ? f0 - 780 : f0, m = this.m; const nacht = kl((f - 10) / 62), hell = rund(f, T.morgen, 60);
    const himmel = hell > 0 ? (hell < .45 ? farbe(NACHT, ABEND, hell / .45) : farbe(ABEND, TAG, (hell - .45) / .55)) : nacht < .5 ? farbe(TAG, ABEND, nacht * 2) : farbe(ABEND, NACHT, nacht * 2 - 1); this.flach(himmel);
    const an = gross(f, T.um); // Schalter kippt: Farbe läuft vom Knopf aus
    if (f >= T.um && f < T.morgen + 24) this.flach(GRUEN, {x: 700, y: 1010, r: rund(f, T.um + 4, 26) * 1500 * (1 - rund(f, T.morgen - 6, 28)), innen: true, weich: 3});
    // Der Kreis
    const s0 = rund(f, 2, 74), sch = gross(f, T.seite - 8), weg = rein(f, T.karte - 14, 14), auf = raus(f, T.morgen + 2, 66), marke = gross(f, T.marke);
    let x = 540, y = mix(640, 2160, s0), r = 250, al = 1, fr = SONNE;
    if (f >= T.nacht && f < T.morgen) { const mo = raus(f, T.nacht, 46), a = mix(PI * .93, PI * .5, mo); x = mix(540 + Math.cos(a) * 620, mix(380, 700, an), sch); y = mix(1080 - Math.sin(a) * 620, 1010, sch); r = mix(120, 118, sch); al = 1 - weg; if (weg >= 1) r = 0; }
    if (f >= T.morgen) { const fall = marke; y = mix(mix(2200, 560, auf), 640, fall); r = 250; }
    if (f >= T.morgen) r = 250 * (1 + .03 * Math.sin((f - T.morgen) / 30 * PI)) ; if (r > 0 && !(f >= T.seite - 8 && f < T.karte)) this.kugel(x, y, r, al, fr);
    if (f < T.nacht + 90) this.uhr(f, 1080, 18, 0, 23, 47, T.uhr, T.such + 58, farbe(TINTE, HELL, kl(nacht * 2 - .4)));
    this.hebe(this.w('Jemand', 200, 1360), f, T.such, T.zu - 8, HELL); this.hebe(this.w('sucht dich.', 168, 1540), f, T.such + 10, T.zu - 6, HELL);
    if (f >= T.zu - 6 && f < T.schlaf + 14) this.schild(f);
    // „Du schläfst.“: Die Buchstaben legen sich hin
    if (f >= T.schlaf && f < T.seite + 16) {
      this.hebe(this.w('Du', 300, 830), f, T.schlaf, T.seite - 6, HELL); const s = this.w('schläfst', 236, 1120, {punkt: 40}), atem = Math.sin((f - T.schlaf) / 11);
      s.b.forEach((b, i) => { const e = raus(f, T.schlaf + 8 + i * 2, 24), l = wippe(f, T.schlaf + 26 + (7 - i) * 2.4), w = rein(f, T.seite - 6 + i, 10); if (f < T.schlaf + 8 + i * 2) return; m.zeichen(b.ch, 236, {x: b.x, y: s.y + (1 - e) * 140 + 20 * l * atem * .35 + w * 160, rz: 0, sy: mix(1, .46 + .05 * atem, l), sx: mix(1, 1.05, l), farbe: HELL, alpha: e * (1 - w)}); });
    }
    if (f >= T.seite - 8 && f < T.karte + 12) {
      const w = T.karte - 12; this.scharf(this.w('Deine', 230, 560), f, T.seite + 8, w - 2, HELL); this.scharf(this.w('Website', 260, 800), f, T.seite + 16, w, HELL);
      const g = gross(f, T.seite + 10) * (1 - weg), k0 = 1 - weg; if (k0 > .02) { const b = 640 * g, h = 300 * g; m.kasten({x: 540, y: 1010, w: b, h, r: h / 2, farbe: farbe(hex('#2A3357'), HELL, kl(an * 1.2))}); const st = 1 + .25 * Math.sin(kl((f - T.um) / 16) * PI); m.schatten({x, y, w: r * 2 * k0 * st, h: r * 2 * k0, r: 130}, .3 * g, 30, 14); m.kasten({x, y, w: r * 2 * k0 * st, h: r * 2 * k0 / Math.sqrt(st), r: 130, farbe: farbe(SONNE, GRUEN, kl(an * 1.2))}); }
      this.hebe(this.w('nicht.', 300, 1450), f, T.um + 8, w, HELL);
      this.finger(f, T.um, 400, 1030, HELL);
    }
    // Anfragen kommen, während alles schläft
    if (f >= T.karte && f < T.morgen + 20) { const k2 = gross(f, T.karte2), ab = rein(f, T.morgen - 8, 14); this.kam(540, 960, 1 + .03 * lauf(f, T.karte, T.morgen, EASE.drift));
      this.meldung(f, T.karte, mix(900, 760, k2), mix(1, .94, k2), 'Tisch für vier?', '23:48', ab); this.meldung(f, T.karte2, 1040, 1, 'Samstag noch frei?', '00:12', ab); this.kam(540, 960, 1); }
    if (f >= T.morgen && f < T.marke + 20) { this.uhr(f, 1130, 0, 12, 7, 0, T.morgen + 4, T.marke - 8, farbe(HELL, TINTE, kl(hell * 2.4 - .9))); this.hebe(this.w('Guten', 220, 1380), f, T.guten, T.marke - 8, TINTE); this.hebe(this.w('Morgen.', 220, 1590), f, T.guten + 8, T.marke - 6, TINTE); }
    if (f >= T.marke) { this.foav(f, T.marke + 10, 'Websites, die nachts offen haben.', TINTE, hex('#41527A'), T.ende - 12, 1190); this.kam(540, 960, 1); }
  }
  private kugel(x: number, y: number, r: number, al: number, c: Farbe) { this.rundes(x, y, r * 1.9, c, {alpha: .16 * al, weich: r * 1.5}); this.rundes(x, y, r, c, {alpha: al}); }
  /** Rollende Ziffern: Minuten schnell, Stunden träge; jede Ziffer rastet federnd ein. */
  private uhr(f: number, y: number, h0: number, m0: number, h1: number, m1: number, a: number, aus: number, c: Farbe) {
    const gr = 330, br = 190, w = rein(f, aus, 12); if (w >= 1) return; const p = lauf(f, a, a + 66, EASE.inOut), nach = f > a + 60 ? Math.sin(kl((f - a - 60) / 12) * PI) * .04 * (1 - kl((f - a - 60) / 24)) : 0; const min0 = h0 * 60 + m0, min1 = h1 * 60 + m1, mi = mix(min0, min1, p); void nach;
    const st = (n: number, d: number) => { const v = mi / d, u = Math.floor(v), rest = v - u, gleit = d === 1 ? rest : kl((rest - (1 - 1 / d * (d === 10 ? 1 : 1))) * d); void n; return u + (p >= 1 ? 0 : gleit); };
    const zif = [[st(0, 600), (h: number) => Math.floor(h / 1)], [0, 0], [0, 0], [0, 0]]; void zif; const H = Math.floor(mi / 60), M = Math.floor(mi) % 60, fm = p >= 1 ? 0 : mi % 1, fz = M % 10 === 9 ? fm : 0, fh = M === 59 ? fm : 0;
    const rolle = (x: number, z: number, next: number, t: number) => { this.m.schere({x: x - br / 2 - 10, y: y - 268, w: br + 20, h: 300}); const g = EASE.inOut(t), yo = y - w * 330; if (g < 1) this.mittig(String(z), x, yo - g * 310, gr, c); if (g > 0) this.mittig(String(next), x, yo + (1 - g) * 310, gr, c); this.m.schere(null); };
    const xs = [540 - 345, 540 - 155, 540 + 155, 540 + 345]; rolle(xs[0], Math.floor(H / 10), Math.floor(((H + 1) % 24) / 10), H % 10 === 9 || H === 23 ? fh : 0); rolle(xs[1], H % 10, ((H + 1) % 24) % 10, fh); rolle(xs[2], Math.floor(M / 10), Math.floor(((M + 1) % 60) / 10), fz); rolle(xs[3], M % 10, (M + 1) % 10, fm);
    for (const d of [-62, 62]) this.rundes(540, y - 118 + d, 24, c, {alpha: 1 - w});
  }
  /** Ladenschild an zwei Schnüren: fällt ins Bild und pendelt aus. */
  private schild(f: number) {
    const t = Math.max(0, f - T.zu + 6), fall = gross(f, T.zu - 6), w = rein(f, T.schlaf - 6, 14), a = Math.exp(-t / 34) * Math.sin(t / 7.5) * .16, L = 760, px = 540, py = -60 - w * 1500 - (1 - fall) * 900; const cx = px - Math.sin(a) * L, cy = py + Math.cos(a) * L + 260; const c = Math.cos(a), s = Math.sin(a), pt = (x: number, y: number): [number, number] => [cx + x * c - y * s, cy + x * s + y * c];
    this.m.linie([[px, py], pt(-300, -190)], 7, HELL, .8); this.m.linie([[px, py], pt(300, -190)], 7, HELL, .8); this.m.kasten({x: cx, y: cy, w: 860, h: 420, r: 56, rz: a, farbe: HELL}); const gr = 290, b = this.m.breite('Zu.', gr); let x = -b / 2; for (const ch of 'Zu.') { const bw = this.m.breite(ch, gr), [gx, gy] = pt(x + bw / 2, 100); this.m.zeichen(ch, gr, {x: gx - bw / 2, y: gy, rz: a, farbe: TINTE}); x += bw; }
  }
  private meldung(f: number, a: number, y: number, sk: number, t: string, zeit: string, ab: number) { const g = gross(f, a); if (f < a) return; const x = 540, w = mix(236, 900, g) * sk, h = mix(236, 236, g) * sk, yy = mix(y + 500, y, g) - ab * 1300; this.m.schatten({x, y: yy, w, h, r: 60}, .28, 60, 30); this.m.kasten({x, y: yy, w, h, r: 60, farbe: KARTE}); const l = kl((g - .7) * 4); this.rundes(x - w / 2 + 110 * sk, yy, 52 * sk * klein(f, a + 12), GRUEN); this.m.form(this.haken, 66 * sk, 66 * sk, {x: x - w / 2 + 110 * sk, y: yy, farbe: KARTE, alpha: l}); this.wort(t, x - w / 2 + 196 * sk, yy - 4 * sk, 68 * sk, TINTE, {alpha: l}); this.wort(zeit, x - w / 2 + 196 * sk, yy + 66 * sk, 56 * sk, F.grau, {alpha: l}); }
}
export const plan: Plan = {art: Offen, bilder: () => [], fest: [], frames: 780, fein: () => 12};
