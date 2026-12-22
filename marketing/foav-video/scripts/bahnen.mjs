// node scripts/bahnen.mjs <web> <ziel.json>: Kamera- und Gerätebahnen je Frame für Blender (dieselbe Rechnung wie `Hell` in reels/geraete.tsx).
import {build} from 'esbuild';
import {mkdtempSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const [reel, ziel] = process.argv.slice(2);
const dir = mkdtempSync(path.resolve('node_modules/.bahnen-'));
const mod = path.join(dir, 't.mjs');
await build({entryPoints: ['src/tokens/foav-motion-tokens.ts'], bundle: true, format: 'esm', platform: 'node', packages: 'external', outfile: mod});
const {REEL, EASE} = await import(pathToFileURL(mod));
const {interpolate} = await import('remotion');
const {rmSync} = await import('node:fs');
rmSync(dir, {recursive: true});
const N = REEL[reel];
const H = N.hell;
const b = (f, k, i = -1) => interpolate(f, k.map((x) => x[0]), k.map((x) => (i < 0 ? x[1] : x[1][i])), {easing: EASE.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const b3 = (f, k) => [0, 1, 2].map((i) => b(f, k, i));
const r = (f, a, z) => interpolate(f, [a, z], [0, 1], {easing: EASE.inOut, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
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
    laptop: {pos: b3(f, H.laptop.pos), rot: [lr[0], lr[1] + Math.sin(t / 90) * 0.03, lr[2]], auf: b(f, H.laptop.auf), hell: b(f, H.laptop.hell), mass: b(f, H.laptop.mass)},
    handy: {pos: [hp[0], hp[1] + Math.sin(t / 41) * 0.015 * d, hp[2]], rot: [hr[0] + Math.sin(t / 37) * 0.015 * d, hr[1] + Math.sin(t / 45) * 0.035 * d, hr[2]], mass: b(f, H.handy.mass)},
  });
}
writeFileSync(ziel, JSON.stringify(alle));
