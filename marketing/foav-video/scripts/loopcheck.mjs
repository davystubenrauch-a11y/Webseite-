// npm run loopcheck -- <CompositionId> [--ignore=x0,y0,x1,y1]
// Rendert ersten und letzten Frame (ohne Korn) und gibt die mittlere Pixelabweichung aus.
// --ignore lässt ein Rechteck aus (z. B. das erste Wort, das in Frame 0 schon ankommt):
// Dann wird zusätzlich gemessen, ob Bühne, Lichtfleck und Watermark außerhalb davon passen.
import {renderStill} from '@remotion/renderer';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {PNG} from 'pngjs';
import {ROOT, browserExecutable, chromiumOptions, ensureDir, parseArgs, prepare} from './lib.mjs';

const {id, flags} = parseArgs('npm run loopcheck -- <CompositionId> [--ignore=x0,y0,x1,y1]');
const box = typeof flags.ignore === 'string' ? flags.ignore.split(',').map(Number) : null;
const inputProps = {grain: false};
const {serveUrl, browser, composition, close} = await prepare(id, inputProps);
const dir = ensureDir(path.join(ROOT, 'out/stills', id));
const last = composition.durationInFrames - 1;

const shots = {};
for (const [name, frame] of [['loop-first', 0], ['loop-last', last]]) {
  const output = path.join(dir, `${name}.png`);
  await renderStill({composition, serveUrl, output, frame, inputProps, imageFormat: 'png', puppeteerInstance: browser, browserExecutable, chromiumOptions, overwrite: true, logLevel: 'error'});
  shots[name] = PNG.sync.read(readFileSync(output));
}
await close();

const a = shots['loop-first'].data;
const b = shots['loop-last'].data;
const width = shots['loop-first'].width;
let sum = 0;
let max = 0;
let changed = 0;
let outsideSum = 0;
let outsideMax = 0;
let outsideCount = 0;
for (let i = 0; i < a.length; i += 4) {
  const d = (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3;
  sum += d;
  if (d > max) max = d;
  if (d > 2) changed++;
  if (box) {
    const x = (i / 4) % width;
    const y = Math.floor(i / 4 / width);
    if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) {
      outsideSum += d;
      outsideCount++;
      if (d > outsideMax) outsideMax = d;
    }
  }
}
const pixels = a.length / 4;
const mean = sum / pixels;
console.log(`${id}: Frame 0 gegen Frame ${last} (ohne Korn)`);
console.log(`mittlere Abweichung: ${mean.toFixed(3)} von 255 (${((mean / 255) * 100).toFixed(2)} %)`);
console.log(`größte Abweichung:   ${max.toFixed(1)} von 255`);
console.log(`Pixel mit sichtbarem Unterschied: ${((changed / pixels) * 100).toFixed(2)} %`);
if (box) {
  const outside = outsideSum / outsideCount;
  console.log(`außerhalb von x ${box[0]}–${box[2]}, y ${box[1]}–${box[3]}: mittlere Abweichung ${outside.toFixed(3)}, größte ${outsideMax.toFixed(1)}`);
  console.log(outside < 1 && outsideMax < 8 ? 'Loop passt: Außerhalb des ausgelassenen Rechtecks sind Anfang und Ende gleich.' : 'Loop passt NICHT: Auch außerhalb des Rechtecks unterscheiden sich Anfang und Ende.');
} else {
  console.log(mean < 1 ? 'Loop passt: Der Sprung vom Ende zum Anfang ist nicht sichtbar.' : 'Loop passt NICHT: Anfang und Ende unterscheiden sich sichtbar.');
}
