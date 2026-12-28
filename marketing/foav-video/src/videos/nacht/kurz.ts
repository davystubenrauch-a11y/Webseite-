import {Buehne, F, PI, gross, hex, hopp, kl, klein, lauf, mix, raus, rein, rund, stoss, EASE, W, type Plan} from './basis';

/** „Kurz“ (Websites): Drei Wörter reichen. Der rote Balken ist Cursor, Marker, Satzpunkt und Knopf. */
const ROT = hex('#E5281E'), PAPIER = hex('#F6F4F0'), TINTE = hex('#141210'), BILD = 'photos/satz-croissant.jpg';
const T = {frage: 78, eben: 150, wand: 204, marker: [222, 237, 252], loesch: 282, satz: 300, seite: 402, tipp: 474, drei: 540, reichen: 564, marke: 630, ende: 756};
const TEXT = ['Herzlich willkommen auf unserer', 'Internetseite! Wir freuen uns sehr,', 'dass Sie den Weg zu uns gefunden', 'haben. Als traditionsreicher Betrieb', 'mit Leidenschaft und Herzblut ist es', 'uns ein besonderes Anliegen, Ihnen', 'jeden Tag aufs Neue ein Höchstmaß', 'an Qualität, Service und Frische zu', 'bieten. Ob Brot, Brötchen, Kuchen', 'oder Croissants, bei uns stehen Sie', 'als Kundin oder Kunde stets im', 'Mittelpunkt unseres Handelns. Unser', 'kompetentes und freundliches Team', 'berät Sie gerne und umfassend zu', 'unserem vielfältigen Sortiment, das', 'wir laufend für Sie erweitern. Egal', 'ob am Morgen, am Mittag oder am', 'Nachmittag, wir nehmen uns gerne', 'Zeit für Ihre individuellen Wünsche', 'und Vorstellungen. Überzeugen Sie', 'sich selbst und besuchen Sie uns in', 'unseren Räumlichkeiten. Weitere', 'Informationen finden Sie auf den', 'folgenden Unterseiten sowie in', 'unserem aktuellen Prospekt.'];
const GR = 60, ZH = 84, X0 = 54, Y0 = 0, OBEN = 960 - (TEXT.length * ZH) / 2 + 60;
const FUND = [{t: 'jeden', z: 6, vor: ''}, {t: 'Morgen', z: 16, vor: 'ob am '}, {t: 'Croissants', z: 9, vor: 'oder '}];
const ZIEL = ['Jeden', 'Morgen', 'Croissants'];

class Kurz extends Buehne {
  zeichne(f0: number) {
    const f = f0 >= T.ende ? f0 - 780 : f0;
    if (f < T.eben + 24) this.wand(f);
    if (f >= T.eben && f < T.wand + 14) this.eben(f);
    if (f >= T.wand) this.kuerzen(f);
    if (f >= T.drei) this.schluss(f);
  }
  private zy(i: number) { return OBEN + i * ZH + Y0; }
  /** Zeile i ist zu diesem Anteil geschrieben; jede Zeile geht schneller als die vorige. */
  private an(f: number, i: number) { const s = (n: number) => 92 * Math.pow(n / TEXT.length, .52) - 16; return kl((f - s(i)) / (s(i + 1) - s(i) + 1)); }
  private wand(f: number) {
    this.flach(PAPIER); const nah = 1 - rund(f, 4, 76); const zoom = mix(.9, 2.5, nah);
    this.kam(mix(540, X0 + 205, nah), mix(960, this.zy(0) - 20, Math.pow(nah, .7)), zoom * (1 - .03 * lauf(f, T.frage, T.eben, EASE.drift)), 0);
    const leise = lauf(f, T.frage - 2, T.frage + 6); const tief = mix(1, .1, leise); let cx = X0, cy = this.zy(0);
    TEXT.forEach((t, i) => { const a = this.an(f, i); if (a <= 0) return; const b = this.zeileB(t, GR), y = this.zy(i); if (a < 1) this.m.schere({x: X0 - 10, y: y - 80, w: 10 + b * a, h: 110}); this.zeile(t, X0, y, GR, TINTE, tief); this.m.schere(null); if (a > 0) { cx = X0 + b * a; cy = y; } });
    if (f < T.frage) this.m.kasten({x: cx + 12, y: cy - 20, w: 9, h: 66, r: 3, farbe: ROT});
    this.kam(540, 960, 1);
    this.knall(this.w('Liest du', 250, 930), f, T.frage, T.eben - 1, TINTE); this.knall(this.w('das?', 330, 1220), f, T.frage + 8, T.eben - 1, ROT);
  }
  private eben(f: number) {
    const r = rund(f, T.eben, 22) * 1300; this.m.maske = {x: 540, y: 1110, r, innen: true, weich: 3}; this.flach(TINTE); const s = this.w('Eben', 360, 1070, {punkt: 90});
    this.hebe(s, f, T.eben + 7, T.wand - 6, PAPIER, {stufe: 2}); const p = klein(f, T.eben + 22), w = rein(f, T.wand - 7, 10);
    this.rundes(s.px + 10, 1070 - 37 - hopp(kl((f - T.eben - 14) / 16)) * 200 * (1 - p * .2), 38 * kl((f - T.eben - 14) / 4), ROT, {alpha: 1}); void w; this.m.maske = undefined;
  }
  /** Zurück in die Wand: der Marker findet drei Wörter, der Rest wird gelöscht. */
  private kuerzen(f: number) {
    if (f > T.drei + 26) return; const auf = rund(f, T.wand, 22), m = this.m; const e = this.w('Eben', 360, 1070, {punkt: 90}); m.maske = auf < 1 ? {x: e.px + 10, y: 1033, r: 38 + auf * 1500, innen: true, weich: 3} : undefined;
    this.flach(PAPIER); const atem = 1 + .03 * lauf(f, T.wand, T.loesch, EASE.drift); this.kam(540, 960, .9 * atem);
    if (f < T.loesch + 40) TEXT.forEach((t, i) => { const w = rein(f, T.loesch + (TEXT.length - i) * .7, 12); if (w >= 1) return; const b = this.zeileB(t, GR), y = this.zy(i); m.schere({x: X0 - 10, y: y - 80, w: 10 + b * (1 - w), h: 110}); this.zeile(t, X0, y, GR, TINTE, mix(1, .34, lauf(f, T.marker[0], T.marker[0] + 10))); m.schere(null); if (w > 0 && w < 1) m.kasten({x: X0 + b * (1 - w) + 6, y: y - 20, w: 8, h: 62, farbe: ROT}); });
    // Die drei Wörter: gefunden, markiert, gewachsen
    const zs = .9 * atem; this.kam(540, 960, 1); const s = rund(f, T.seite, 30), GS = [250, 250, 200], YS = [770, 1010, 1210];
    FUND.forEach((w, i) => {
      const t0 = T.marker[i]; const xa = 540 + (X0 + this.zeileB(w.vor, GR) + (w.vor ? 4 : 0) - 540) * zs, ya = 960 + (this.zy(w.z) - 960) * zs, ga = GR * zs; if (f < t0) return;
      const gg = gross(f, T.satz + i * 4), zb = this.m.breite(ZIEL[i], GS[i]), xe = 540 - zb / 2, S = [128, 128, 128][i], xs = 84, ys = [1130, 1256, 1382][i];
      const x = mix(mix(xa, xe, gg), xs, s), y = mix(mix(ya, YS[i], gg) - hopp(kl((f - T.satz - i * 4) / 26)) * 60, ys, s), gr = mix(mix(ga * 1.06, GS[i], gg), S, s); const an = raus(f, t0, 12), ab = lauf(f, T.satz + i * 4, T.satz + 14 + i * 4), t = f < T.satz + i * 4 + 6 ? w.t : ZIEL[i], br = this.m.breite(t, gr);
      if (ab < 1) m.kasten({x: x - 8 + (br + 16) * an / 2, y: y - gr * .3, w: (br + 16) * an, h: gr * 1.2 * (1 - ab), r: 8, farbe: ROT});
      this.wort(t, x, y, gr, ab < .5 ? PAPIER : TINTE);
    });
    // Satzpunkt fällt, wird Knopf
    const px = 540 + this.m.breite(ZIEL[2], 200) / 2 + 28, fall = kl((f - T.satz - 22) / 16), py = 1210 - 21 - (1 - fall * fall) * 900, st = f > T.satz + 38 ? Math.abs(stoss(f, T.satz + 38, 6, 3)) : 0;
    if (f > T.satz + 22) {
      // Foto entrollt sich von oben, der Punkt wird der Bestellknopf
      const fo = gross(f, T.seite + 4); if (fo > .01) m.kasten({x: 540, y: 470 * fo - 470 + 470, w: W + 4, h: 980, bild: BILD, zoom: 1.18 - .12 * raus(f, T.seite + 4, 70) - .05 * lauf(f, T.seite + 60, T.drei, EASE.drift), fokus: [.5, .45], kreis: {x: 540, y: 480, r: fo * 1100, innen: true, weich: 2}, farbe: PAPIER});
      if (fo > .01) { m.kasten({x: 540, y: 1460, w: W + 4, h: 984, farbe: PAPIER}); FUND.forEach((_, i) => this.wort(ZIEL[i], mix(540 - this.m.breite(ZIEL[i], GS[i]) / 2, 84, s), mix(YS[i], [1130, 1256, 1382][i], s), mix(GS[i], 128, s), TINTE)); }
      const b = gross(f, T.seite + 10), dr = Math.exp(-Math.pow((f - T.tipp) / 5, 2)), ok = lauf(f, T.tipp + 4, T.tipp + 14);
      const bx = mix(px, 84 + 230, b), by = mix(py, 1510, b); m.kasten({x: bx, y: by, w: mix(42, 460, b) * (1 + st * .5 - dr * .05), h: mix(42, 130, b) * (1 - st * .35 - dr * .06), r: 65, farbe: ROT});
      if (b > .6) { this.mittig('Vorbestellen', bx, by + 19, 54, PAPIER, {alpha: kl((b - .6) * 4) * (1 - ok)}); if (ok > 0) this.m.form(this.haken, 110 * klein(f, T.tipp + 6), 110 * klein(f, T.tipp + 6), {x: bx, y: by, farbe: PAPIER}); }
      this.finger(f, T.tipp, bx + 60, by + 20);
    }
    m.maske = undefined;
  }
  protected override schluss(f: number) {
    // Der Knopf füllt das Bild
    const r = rund(f, T.drei - 8, 26); if (f < T.marke + 26) { this.m.maske = {x: 314, y: 1510, r: 20 + r * 1900, innen: true, weich: 3}; if (f >= T.drei - 8) { this.flach(ROT); this.scharf(this.w('Drei Wörter', 178, 940), f, T.drei + 8, T.marke - 4, PAPIER); this.scharf(this.w('reichen.', 270, 1190), f, T.reichen + 6, T.marke - 2, PAPIER); } this.m.maske = undefined; }
    if (f < T.marke) return; const zu = 1 - rund(f, T.marke, 24); if (zu > 0) this.m.maske = {x: 540, y: 1000, r: 1300 * (1 - zu), innen: true, weich: 3}; this.flach(PAPIER);
    const s = this.foav(f, T.marke + 8, 'Websites, die man versteht.', TINTE, F.grau, T.ende - 14); this.m.maske = undefined; const c = 1 - rein(f, T.ende - 12, 12);
    this.m.kasten({x: s.b[3].x + s.b[3].w + 34, y: 1010 - 108, w: 26 * raus(f, T.marke + 26, 12) * c, h: 226, r: 4, farbe: ROT, alpha: Math.floor((f - T.marke) / 30) % 2 && f > T.marke + 60 ? 0 : 1});
  }
}
void PI;
export const plan: Plan = {art: Kurz, bilder: () => [BILD], fest: [BILD], frames: 780, fein: (f) => (f < 100 || (f > 280 && f < 440) ? 16 : 10)};
