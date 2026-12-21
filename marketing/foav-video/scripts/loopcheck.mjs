// npm run loopcheck -- <CompositionId>
// Rendert ersten und letzten Frame (ohne Korn) und gibt die mittlere Pixelabweichung aus.
import {renderStill} from '@remotion/renderer';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {PNG} from 'pngjs';
import {ROOT, browserExecutable, chromiumOptions, ensureDir, parseArgs, prepare} from './lib.mjs';

const {id} = parseArgs('npm run loopcheck -- <CompositionId>');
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
let sum = 0;
let max = 0;
let changed = 0;
for (let i = 0; i < a.length; i += 4) {
  const d = (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3;
  sum += d;
  if (d > max) max = d;
  if (d > 2) changed++;
}
const pixels = a.length / 4;
const mean = sum / pixels;
console.log(`${id}: Frame 0 gegen Frame ${last} (ohne Korn)`);
console.log(`mittlere Abweichung: ${mean.toFixed(3)} von 255 (${((mean / 255) * 100).toFixed(2)} %)`);
console.log(`größte Abweichung:   ${max.toFixed(1)} von 255`);
console.log(`Pixel mit sichtbarem Unterschied: ${((changed / pixels) * 100).toFixed(2)} %`);
console.log(mean < 1 ? 'Loop passt: Der Sprung vom Ende zum Anfang ist nicht sichtbar.' : 'Loop passt NICHT: Anfang und Ende unterscheiden sich sichtbar.');
