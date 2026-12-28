// npm run final -- <CompositionId> [--range=0-119] [--scale=4/3] [--name=probe] [--crf=14]
// --scale rendert größer (oder für Proben kleiner), --name legt die Datei unter anderem Namen ab.
// Rendert nach out/final/<CompositionId>.mp4: H.264, CRF 16, yuv420p, AAC 320 kbit/s.
// Erst ausführen, wenn die Standbilder freigegeben sind.
import {renderMedia} from '@remotion/renderer';
import {rmSync} from 'node:fs';
import path from 'node:path';
import {RENDER, ROOT, browserExecutable, chromiumOptions, ensureDir, parseArgs, prepare} from './lib.mjs';

const {id, flags} = parseArgs('npm run final -- <CompositionId> [--range=0-119]');
const {serveUrl, browser, composition, close} = await prepare(id);
const range = typeof flags.range === 'string' ? flags.range.split('-').map(Number) : null;
const name = typeof flags.name === 'string' ? flags.name : range ? `${id}-test-${range[0]}-${range[1]}` : id;
const outputLocation = path.join(ensureDir(path.join(ROOT, 'out/final')), `${name}.mp4`);

let shown = -1;
await renderMedia({
  composition,
  serveUrl,
  outputLocation,
  ...RENDER,
  ...(flags.png ? {imageFormat: 'png', jpegQuality: undefined} : {}), // verlustfreie Zwischenbilder: saubere Verläufe
  crf: flags.crf ? Number(flags.crf) : RENDER.crf,
  frameRange: range,
  concurrency: flags.kerne ? Number(flags.kerne) : undefined,
  scale: flags.scale === '4/3' ? 4 / 3 : flags.scale ? Number(flags.scale) : 1, // 4/3 = 2560×1600 beim Film im Querformat
  puppeteerInstance: browser,
  browserExecutable,
  chromiumOptions,
  overwrite: true,
  logLevel: 'error',
  onProgress: ({progress}) => {
    const step = Math.floor(progress * 10);
    if (step > shown) {
      shown = step;
      console.log(`${step * 10} %`);
    }
  },
});
await close();
rmSync(serveUrl, {recursive: true, force: true});
console.log(path.relative(ROOT, outputLocation));
