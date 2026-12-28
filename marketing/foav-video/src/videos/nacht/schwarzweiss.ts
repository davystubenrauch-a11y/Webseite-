import {Buehne, PI, dehn, huepf, EASE, gross, hex, kl, lauf, mix, raus, rein, rund, H, W, type Farbe, type Plan, type Satz} from './basis';
import {platte, reihe} from './platte';

/** „SchwarzWeiss“ (NFC mit Logo): Die Platte ist eine Münze. Sie wird geworfen, bleibt auf der Kante stehen, und die Kante teilt das Bild. */
const S = hex('#0C0C0E'), P = hex('#F2F0EB'), LOGOS = ['', 'kruste', 'steinwerk', 'altbau'];
const T = {schwarz: 60, ent: 120, wurf: 150, kante: 255, beide: 285, logo: 360, d: [390, 420, 450, 480, 510], deins: 510, marke: 555, ende: 690};

const L = (i: number) => (i ? LOGOS[1 + (i - 1) % 3] : '');
class SchwarzWeiss extends Buehne {
  zeichne(f0: number) { const f = f0 >= T.ende ? f0 - 720 : f0; if (f < T.kante) this.muenze(f); else this.geteilt(f); }
  /** Schrift, die auf jeder Seite die Gegenfarbe hat. */
  private zweifarbig(x: number, male: (c: Farbe) => void) { const m = this.m, k = m.kam; m.kam = {x: 540, y: 960, zoom: 1, rz: 0}; m.schere({x: -20, y: -20, w: x + 20, h: H + 40}); m.kam = k; male(S); m.schere(null); }
  private muenze(f: number) {
    const m = this.m; // Winkel: erst Ruhe, dann eine Wende, dann der Wurf, am Ende genau auf der Kante (90 Grad)
    const wende = rund(f, T.schwarz - 12, 30) * 180, wt = kl((f - T.wurf) / (T.kante - T.wurf)), wurf = (1 - Math.pow(1 - wt, 2.4)) * (360 * 4 + 90), a = 8 * Math.sin((f + 30) / 34) * (1 - lauf(f, T.wurf - 20, T.wurf)) * (f < T.schwarz - 12 ? 1 : .7) + 360 * rund(f, 6, 38) + wende + wurf;
    const seite = Math.floor((a + 90) / 180) % 2, w = ((a + 90) % 180 + 180) % 180 - 90, hoch = Math.sin(kl((f - T.wurf + 6) / (T.kante - T.wurf + 6)) * Math.PI), y = 1090 - hoch * 260 - 130 * lauf(f, T.wurf, T.kante), gr = 860 * (1 + .18 * hoch) * (1 + .03 * lauf(f, -30, T.wurf, EASE.drift)) - 60 * lauf(f, T.wurf, T.kante);
    // Hintergrund: Weiß, dann läuft Schwarz aus der Wende; am Ende teilt die Kante das Bild
    this.flach(P); const k = rund(f, T.schwarz, 24); if (k > 0) this.flach(S, k < 1 ? {x: 540, y: 1090, r: k * 1500, innen: true, weich: 3} : undefined); const t = rund(f, T.kante - 40, 40); if (t > 0) m.kasten({x: 540 * t / 2, y: 960, w: 540 * t, h: H + 40, farbe: P});
    this.tat = huepf(f, 16, 80, 4); this.knall(this.w('Weiß?', 330, 520, {schrift: 'fett'}), f, -26, T.schwarz - 12, S, {schrift: 'fett'}); this.tat = dehn(f, T.schwarz + 26, .4, 2.5); this.knall(this.w('Schwarz?', 205, 500, {schrift: 'fett'}), f, T.schwarz + 4, T.ent - 8, P, {schrift: 'fett'});
    this.scharf(this.w('Entscheide', 196, 420), f, T.ent, T.kante - 34, P); this.scharf(this.w('dich.', 196, 1640), f, T.ent + 10, T.kante - 34, P);
    platte(this, seite ? 's' : 'w', w, 540, y, gr, {schatten: seite ? 0 : .22});
  }
  private geteilt(f: number) {
    const m = this.m, weg = rund(f, T.ende - 30, 30), pendel = Math.sin(PI * 2 * rund(f, T.marke + 48, 56)) * 330, tx = mix(540, W + 30, weg) + pendel; this.flach(S); m.kasten({x: tx / 2 - 20, y: 960, w: tx + 40, h: H + 40, farbe: P});
    const beide = (s: Satz, a: number, b: number) => { this.knall(s, f, a, b, P); this.zweifarbig(tx, (c) => this.knall(s, f, a, b, c)); };
    // Die Kamera fliegt durch das erste o von „Logo.“; dahinter steht FOAV
    const lo = this.w('Logo.', 330, 1600).b[1], sturz = rein(f, T.marke - 20, 32), zs = Math.pow(26, sturz), hin = kl(sturz * 9), O = {x: lo.x + lo.w / 2, y: 1600 - 330 * .262}; if (sturz > 0) this.kam(mix(540, O.x, hin), mix(960, O.y, hin), zs);
    // Beide Platten klappen aus der Kante heraus
    const raus1 = 0, h = 1 + .04 * lauf(f, T.beide, T.marke, EASE.drift);
    const kreis = rund(f, T.beide + 10, 54); // die Platten kreisen einmal umeinander
    if (f < T.marke + 13) for (const [farbe, r] of (kreis > .5 ? [['w', 1], ['s', -1]] : [['s', -1], ['w', 1]]) as ['s' | 'w', number][]) {
      const auf = gross(f, T.kante + (r > 0 ? 3 : 0)); let win = mix(r * 88, r * -7, auf), logo = '';
      T.d.forEach((t, i) => { const p = rund(f, t - 13 + (r > 0 ? 3 : 0), 26); if (p <= 0) return; logo = p >= .5 ? L(i + 1) : L(i); const d = p * 180 * r, g = p < .5 ? d : d - 180 * r; if (p < 1) win = g + r * -7 * Math.abs(1 - 2 * p); });
      const th = kreis * PI * 2, x = 540 + r * mix(6, 268, auf) * Math.cos(th) + r * raus1 * 700, y = mix(960, 980 + r * 120 * Math.cos(th), auf) + r * 40 * Math.sin(th); platte(this, farbe, win, x, y, mix(800, 660, auf) * h * (1 - r * .16 * Math.sin(th)), {logo, schatten: farbe === 's' ? .3 : 0});
    }
    if (f < T.kante + 16) m.kasten({x: 540, y: 960, w: 10, h: 800 * (1 - rein(f, T.kante, 14)), r: 5, farbe: hex('#8D8C89')});
    beide(this.w('Beides.', 270, 460), T.beide, T.logo - 8); if (f < T.marke + 13) { beide(this.w('Dein', 250, 440), T.logo, T.marke + 20); beide(this.w('Logo.', 330, 1600), T.logo + 8, T.marke + 20); } this.kam(540, 960, 1);
    if (f >= T.marke) {
      const s = this.w('FOAV', 300, 1010), zeig = (c: Farbe) => { this.scharf(s, f, T.marke + 6, T.ende - 34, c, {stufe: 2}); const e = raus(f, T.marke + 30, 28), w = rein(f, T.ende - 38, 10); this.mittig('NFC-Platten mit deinem Logo', 540, 1150 + (1 - e) * 40, 60, c, {alpha: kl((f - T.marke - 30) / 12) * (1 - w) * .72}); };
      this.kam(540, 960, mix(.12, 1, raus(f, T.marke - 6, 50)) * (1 + .03 * lauf(f, T.marke, T.ende, EASE.drift) * (1 - weg))); for (const [fa, x, y, gr, wi, d, logo] of [['s', 250, 470, 430, 26, 0, 'kruste'], ['w', 835, 440, 370, -24, 5, 'altbau'], ['s', 215, 1490, 380, 30, 10, 'altbau'], ['w', 810, 1500, 470, -20, 15, 'steinwerk']] as ['s' | 'w', number, number, number, number, number, string][]) { // vier Platten schwingen aus der Tiefe herein und drehen sich langsam
        const t0 = T.marke + 24 + d, e = raus(f, t0, 44), w2 = rein(f, T.ende - 44 + d * .5, 16), dr = (f - T.marke) / 60; if (f < t0 || w2 >= 1) continue; platte(this, fa, mix(wi > 0 ? 78 : -78, wi - Math.sign(wi) * 34 * EASE.inOut(kl((f - t0 - 20) / 90)), e), x + (x < 540 ? -1 : 1) * (520 * (1 - e) + 700 * w2), y + 14 * Math.sin(dr * 1.3 + d), gr * (1 + .04 * dr), {logo, schatten: fa === 'w' ? 0 : .28, alpha: kl((f - t0) / 6)}); }
      zeig(P); this.zweifarbig(tx, zeig); this.kam(540, 960, 1);
      if (weg > .3) { const p = gross(f, T.ende - 22); platte(this, 'w', mix(-88, 0, p), 540, 1090, 860 * mix(.8, 1, p), {schatten: .22 * p, alpha: 1}); }
    }
  }
}
export const plan: Plan = {art: SchwarzWeiss, bilder: () => [], fest: [...reihe('w'), ...reihe('s'), ...['kruste', 'steinwerk', 'altbau'].flatMap((l) => [...reihe('w', l), ...reihe('s', l)])], frames: 720, fein: (f) => ((f > 140 && f < 300) || (f > 370 && f < 480) ? 16 : f > 530 && f < 600 ? 24 : 10)};
