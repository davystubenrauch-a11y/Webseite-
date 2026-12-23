// npm run stills -- <CompositionId> [zusätzliche Frames …] [--guides] [--only] [--scale=0.5]
// Standbilder bei Frame 0, 6, 12, 30, 60, 90 und danach alle 10 % der Länge
// nach out/stills/<CompositionId>/. --guides blendet die Safe-Zonen ein,
// --only rendert nur die angegebenen Frames, --nograin lässt das Korn weg (zum Messen).
import {renderStill} from '@remotion/renderer';
import path from 'node:path';
import {ROOT, browserExecutable, chromiumOptions, ensureDir, pad, parseArgs, prepare} from './lib.mjs';

const {id, numbers, flags} = parseArgs('npm run stills -- <CompositionId> [Frames …] [--guides] [--only] [--scale=0.5]');
const inputProps = {...(flags.guides ? {showGuides: true} : {}), ...(flags.nograin ? {grain: false} : {})};
const {serveUrl, browser, composition, close} = await prepare(id, inputProps);

const last = composition.durationInFrames - 1;
const standard = [0, 6, 12, 30, 60, 90, ...Array.from({length: 10}, (_, i) => Math.round(((i + 1) / 10) * last))];
const frames = [...new Set([...(flags.only ? [] : standard), ...numbers])].filter((f) => f <= last).sort((a, b) => a - b);

const dir = ensureDir(path.join(ROOT, 'out/stills', id));
for (const frame of frames) {
  const output = path.join(dir, `f${pad(frame)}${flags.guides ? '-guides' : ''}.png`);
  await renderStill({
    composition,
    serveUrl,
    output,
    frame,
    inputProps,
    imageFormat: 'png',
    scale: flags.scale ? Number(flags.scale) : 1,
    puppeteerInstance: browser,
    browserExecutable,
    chromiumOptions,
    overwrite: true, logLevel: 'error', ...(flags.entwurf ? {inputProps: {schnell: true}} : {}),
  });
  console.log(path.relative(ROOT, output));
}
await close();
console.log(`${frames.length} Standbilder von ${id} (${composition.durationInFrames} Frames)`);
