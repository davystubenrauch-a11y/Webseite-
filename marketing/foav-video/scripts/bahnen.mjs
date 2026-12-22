// node scripts/bahnen.mjs <web> <ziel.json>: Kamera- und Gerätebahnen je Frame für Blender (dieselbe Rechnung wie `Hell` in reels/geraete.tsx).
import {build} from 'esbuild';
import {mkdtempSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const [reel, ziel] = process.argv.slice(2);
const dir = mkdtempSync(path.resolve('node_modules/.bahnen-'));
const mod = path.join(dir, 't.mjs');
await build({stdin: {contents: "export * from './src/tokens/foav-motion-tokens'; export {WEB_KARTEN} from './src/videos/reels/web-karten';", resolveDir: process.cwd(), loader: 'ts'}, bundle: true, format: 'esm', platform: 'node', packages: 'external', outfile: mod});
const {REEL, EASE, WEB_KARTEN} = await import(pathToFileURL(mod));
const {interpolate} = await import('remotion');
const {rmSync} = await import('node:fs');
rmSync(dir, {recursive: true});
const N = REEL[reel];
const H = N.hell;
const b = (f, k, i = -1) => interpolate(f, k.map((x) => x[0]), k.map((x) => (i < 0 ? x[1] : x[1][i])), {easing: EASE.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const b3 = (f, k) => [0, 1, 2].map((i) => b(f, k, i));
const r = (f, a, z) => interpolate(f, [a, z], [0, 1], {easing: EASE.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const rampe = (f, a, z, e) => interpolate(f, [a, z], [0, 1], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
/** Karten am Handy, dieselbe Rechnung wie `Karte` in reels/schilder.tsx. `da` = Deckkraft, null = nicht zu sehen. */
const karte = (f, {s, bis, flucht}) => {
  if (f < s.at - 1 || f > bis + 22) return null;
  const p = rampe(f, s.at, s.at + 24, EASE.out);
  const weg = rampe(f, bis, bis + 20, EASE.in);
  const k = 0.35 + 0.65 * p;
  const [ox, oy, oz] = s.ort;
  const w = weg * flucht;
  return {
    pos: [ox * k * (1 + w), (oy * k + Math.sin((f - s.at) / 29 + ox * 5) * 0.025) * (1 + w), 0.12 + (oz - 0.12) * p + w * 1.2],
    rot: [(1 - p) * -0.9, (1 - p) * (ox > 0 ? -1.1 : 1.1) - ox * 0.12, (s.dreh ?? 0) * p],
    mass: (0.5 + 0.5 * p) * (flucht ? 1 : 1 - weg),
    da: Math.min(1, p * 3) * (1 - (flucht ? rampe(f, bis + 12, bis + 20, EASE.in) : 0)),
  };
};
const seite = (f) => {
  const W = N.wegflug;
  if (f < N.t.weg - 1 || f > N.t.weg + W.dauer + 1) return null;
  const p = rampe(f, N.t.weg, N.t.weg + W.dauer, EASE.ramp);
  return {pos: [W.ziel[0] * p, W.ziel[1] * p + Math.sin(p * Math.PI) * 0.25, 0.1 + W.ziel[2] * p], rot: W.dreh.map((d) => d * p), mass: W.mass * 1.376, da: f < N.t.weg || f > N.t.weg + W.dauer ? 0 : 1};
};
const alle = [];
for (let f = 0; f <= N.frames; f++) {
  const t = f - H.start;
  const d = H.ruhe ? r(f, H.ruhe[0], H.ruhe[0] + 60) * (1 - r(f, H.ruhe[1] - 60, H.ruhe[1])) : 1;
  const p = b3(f, H.kamera.pos);
  const lr = b3(f, H.laptop.rot);
  const hr = b3(f, H.handy.rot);
  const hp = b3(f, H.handy.pos);
  alle.push({
    kamera: [p[0] + Math.sin(t / 70) * 0.14 * d, p[1] + Math.sin(t / 53) * 0.06 * d, p[2] + (Math.cos(t / 70) - 1) * 0.12 * d],
    ziel: b3(f, H.kamera.ziel),
    fov: b(f, H.kamera.fov),
    vorn: b(f, N.schaerfe) / 9,
    studio: f < N.t.schnitt ? 0 : 1 - r(f, N.t.zurueck[0], N.t.zurueck[1] - 4),
    licht: {kuehl: b(f, N.licht.kuehl), warm: b(f, N.licht.warm)},
    karten: WEB_KARTEN.map((k) => karte(f, k)),
    seite: seite(f),
    laptop: {pos: b3(f, H.laptop.pos), rot: [lr[0], lr[1] + Math.sin(t / 90) * 0.03, lr[2]], auf: b(f, H.laptop.auf), hell: b(f, H.laptop.hell), mass: b(f, H.laptop.mass)},
    handy: {pos: [hp[0], hp[1] + Math.sin(t / 41) * 0.015 * d, hp[2]], rot: [hr[0] + Math.sin(t / 37) * 0.015 * d, hr[1] + Math.sin(t / 45) * 0.035 * d, hr[2]], mass: b(f, H.handy.mass)},
  });
}
const formen = WEB_KARTEN.map(({s}) => ({w: s.breite ?? 1.15, h: ((s.breite ?? 1.15) * (s.knopf ? 190 : 116)) / 440, anteil: (s.knopf ? 190 : 116) / 190}));
writeFileSync(ziel, JSON.stringify({frames: alle, karten: formen}));
